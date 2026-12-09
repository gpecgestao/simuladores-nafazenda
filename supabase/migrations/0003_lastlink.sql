-- =========================================================
-- Integração Lastlink: assinaturas, log de eventos e regras
-- (aplicada no Supabase em 09/12/2026 como lastlink_assinaturas,
--  lastlink_cron_expirar_acessos e lastlink_token_webhook)
-- =========================================================

-- 1) Assinaturas (uma linha por assinatura da Lastlink)
create table public.assinaturas (
  id uuid primary key default gen_random_uuid(),
  chave text not null unique,              -- ID da assinatura na Lastlink (ou chave alternativa)
  email text not null,
  usuario_id uuid references auth.users(id) on delete set null,
  produto_id text,
  produto_nome text,
  plano_nome text,
  recorrencia_meses int,
  status text not null default 'expirada'
    check (status in ('ativa','cancelada','expirada','reembolsada','estornada')),
  acesso_ate timestamptz,
  ultimo_pagamento_em timestamptz,
  ultimo_evento text,
  ultimo_evento_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index assinaturas_email_idx on public.assinaturas (lower(email));
create index assinaturas_usuario_idx on public.assinaturas (usuario_id);
alter table public.assinaturas enable row level security;
create policy "assinaturas: ler as próprias" on public.assinaturas
  for select to authenticated using ((select auth.uid()) = usuario_id);
create trigger assinaturas_atualizado before update on public.assinaturas
  for each row execute function public.tocar_atualizado_em();

-- 2) Log de eventos recebidos (schema privado, não exposto pela API)
create table privado.lastlink_eventos (
  id text primary key,                     -- "Id" do evento (evita processar duplicado)
  evento text not null,
  email text,
  is_test boolean not null default false,
  payload jsonb not null,
  resultado text,
  recebido_em timestamptz not null default now()
);
alter table privado.lastlink_eventos enable row level security;

-- 3) Trava extra: usuário não pode alterar plano, validade ou tipo do próprio perfil
--    (a permissão de coluna da 0001 já impede; isto é uma segunda camada)
create or replace function privado.proteger_campos_perfil()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated','anon') and (
       new.plano is distinct from old.plano
    or new.plano_expira_em is distinct from old.plano_expira_em
    or new.tipo is distinct from old.tipo) then
    raise exception 'campo_protegido'
      using errcode = '42501',
            hint = 'plano, plano_expira_em e tipo só podem ser alterados pelo sistema';
  end if;
  return new;
end $$;
create trigger perfis_proteger before update on public.perfis
  for each row execute function privado.proteger_campos_perfil();

-- 4) Assinatura ativa para um e-mail?
create or replace function privado.tem_assinatura_ativa(p_email text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.assinaturas
    where lower(email) = lower(btrim(coalesce(p_email,'')))
      and status in ('ativa','cancelada')
      and acesso_ate > now()
  )
$$;

-- 5) Aplica no perfil o resultado das assinaturas de um e-mail
create or replace function privado.sincronizar_perfil(p_email text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid;
  v_ate timestamptz;
begin
  select id into v_uid from auth.users where lower(email) = lower(p_email) limit 1;
  if v_uid is null then return; end if;

  update public.assinaturas set usuario_id = v_uid
   where lower(email) = lower(p_email) and usuario_id is distinct from v_uid;

  select max(acesso_ate) into v_ate from public.assinaturas
   where lower(email) = lower(p_email)
     and status in ('ativa','cancelada') and acesso_ate > now();

  if v_ate is not null then
    update public.perfis set plano = 'pago', plano_expira_em = v_ate where id = v_uid;
  else
    update public.perfis
       set plano = 'gratuito',
           plano_expira_em = (select max(acesso_ate) from public.assinaturas
                               where lower(email) = lower(p_email))
     where id = v_uid and tipo <> 'admin';
  end if;
end $$;

-- 6) Processa um evento do webhook da Lastlink
--    Compra/renovação: libera por 1 ciclo do plano + 3 dias de tolerância.
--    Cancelamento: mantém até o fim do período pago.
--    Expiração, fim de acesso, reembolso, estorno: bloqueia na hora.
create or replace function public.processar_evento_lastlink(p jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  c_tolerancia constant interval := interval '3 days';
  d jsonb := coalesce(p->'Data', '{}'::jsonb);
  v_id text := p->>'Id';
  v_evento text := p->>'Event';
  v_teste boolean := coalesce((p->>'IsTest')::boolean, false);
  v_email text;
  v_chave text;
  v_meses int;
  v_quando timestamptz;
  v_pago_em timestamptz;
  v_acao text;
  v_res text;
  v_rows int;
  a public.assinaturas%rowtype;
begin
  if v_id is null or v_evento is null then
    return 'invalido';
  end if;

  v_email := nullif(lower(btrim(coalesce(d->'Buyer'->>'Email', d->'Member'->>'Email', ''))), '');

  insert into privado.lastlink_eventos (id, evento, email, is_test, payload)
  values (v_id, v_evento, v_email, v_teste, p)
  on conflict (id) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    return 'duplicado';
  end if;

  v_acao := case v_evento
    when 'Purchase_Order_Confirmed' then 'pagamento'
    when 'Recurrent_Payment'        then 'pagamento'
    when 'Product_Access_Started'   then 'liberar'
    when 'Subscription_Canceled'    then 'cancelar'
    when 'Subscription_Expired'     then 'expirar'
    when 'Product_Access_Ended'     then 'expirar'
    when 'Payment_Refund'           then 'reembolso'
    when 'Payment_Chargeback'       then 'estorno'
    when 'Subscription_Product_Access' then
      case d->>'Action' when 'Add' then 'liberar' when 'Remove' then 'expirar' end
    else null end;

  if v_teste then
    v_res := 'teste_registrado';
  elsif v_acao is null then
    v_res := 'evento_ignorado';
  elsif v_email is null then
    v_res := 'sem_email';
  else
    v_chave := coalesce(
      d->'Subscriptions'->0->>'Id',
      d->'Subscription'->>'Id',
      d->>'SubscriptionId',
      'avulso:' || (d->'Purchase'->>'PaymentId'),
      'email:' || v_email);
    v_meses := coalesce(
      nullif((d->'Plan'->>'Recurrency')::int, 0),
      nullif((d->'Purchase'->>'Recurrency')::int, 0),
      1);
    v_quando := coalesce((p->>'CreatedAt')::timestamp at time zone 'UTC', now());
    v_pago_em := coalesce((d->'Purchase'->>'PaymentDate')::timestamptz, v_quando);

    insert into public.assinaturas (chave, email) values (v_chave, v_email)
    on conflict (chave) do nothing;
    select * into a from public.assinaturas where chave = v_chave for update;

    update public.assinaturas set
      email = v_email,
      produto_id = coalesce(d->'Products'->0->>'Id', d->'Product'->>'Id', produto_id),
      produto_nome = coalesce(d->'Products'->0->>'Name', d->'Product'->>'Name', produto_nome),
      plano_nome = coalesce(d->'Plan'->>'Name', plano_nome),
      recorrencia_meses = v_meses,
      ultimo_evento = v_evento,
      ultimo_evento_em = v_quando
    where id = a.id;

    if v_acao = 'pagamento' then
      update public.assinaturas set
        status = 'ativa',
        acesso_ate = greatest(coalesce(a.acesso_ate, '-infinity'),
                              v_pago_em + make_interval(months => v_meses) + c_tolerancia),
        ultimo_pagamento_em = greatest(coalesce(a.ultimo_pagamento_em, '-infinity'), v_pago_em)
      where id = a.id;
      v_res := 'liberado';

    elsif v_acao = 'liberar' then
      update public.assinaturas set
        status = 'ativa',
        acesso_ate = greatest(coalesce(a.acesso_ate, '-infinity'),
                              v_quando + make_interval(months => v_meses) + c_tolerancia)
      where id = a.id;
      v_res := 'liberado';

    elsif v_quando < coalesce(a.ultimo_pagamento_em, '-infinity') then
      -- evento de bloqueio mais antigo que o último pagamento: chegou fora de ordem
      v_res := 'revogacao_antiga_ignorada';

    elsif v_acao = 'cancelar' then
      update public.assinaturas set status = 'cancelada'
       where id = a.id and status = 'ativa';
      v_res := 'cancelado_mantem_ate_fim_do_periodo';

    else -- expirar, reembolso, estorno
      update public.assinaturas set
        status = case v_acao when 'reembolso' then 'reembolsada'
                             when 'estorno' then 'estornada'
                             else 'expirada' end,
        acesso_ate = least(coalesce(a.acesso_ate, now()), now())
      where id = a.id;
      v_res := 'bloqueado';
    end if;

    perform privado.sincronizar_perfil(v_email);
  end if;

  update privado.lastlink_eventos set resultado = v_res where id = v_id;
  return v_res;
end $$;

revoke all on function public.processar_evento_lastlink(jsonb) from public, anon, authenticated;
grant execute on function public.processar_evento_lastlink(jsonb) to service_role;
revoke all on function privado.sincronizar_perfil(text) from public;
revoke all on function privado.tem_assinatura_ativa(text) from public;

-- 7) Cadastro: quem tem assinatura ativa entra sem palavra-chave
create or replace function privado.exigir_palavra_chave()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.conferir_palavra_chave(new.raw_user_meta_data ->> 'palavra_chave')
     and not privado.tem_assinatura_ativa(new.email) then
    raise exception 'palavra_chave_invalida' using errcode = 'P0001';
  end if;
  new.raw_user_meta_data := new.raw_user_meta_data - 'palavra_chave';
  return new;
end $$;

-- 8) Ao criar o perfil, já aplica a assinatura que existir para o e-mail
create or replace function public.criar_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nome', ''), new.email);
  perform privado.sincronizar_perfil(new.email);
  return new;
end $$;

-- 9) Expira acessos vencidos (rede de segurança, roda de hora em hora)
create or replace function privado.expirar_acessos()
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.assinaturas set status = 'expirada'
   where status in ('ativa','cancelada') and acesso_ate < now();
  update public.perfis set plano = 'gratuito'
   where plano = 'pago' and plano_expira_em is not null
     and plano_expira_em < now() and tipo <> 'admin';
end $$;
revoke all on function privado.expirar_acessos() from public;

create extension if not exists pg_cron;
select cron.schedule('expirar-acessos', '17 * * * *', $$select privado.expirar_acessos()$$);

-- 10) Token do webhook (a URL configurada na Lastlink leva ?token=...).
--     O valor real NÃO fica no repositório; só o hash fica no banco:
--     insert into privado.config (chave, valor)
--     values ('lastlink_webhook_token', privado.hash_palavra('<token>'))
--     on conflict (chave) do update set valor = excluded.valor;
create or replace function public.validar_token_lastlink(t text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from privado.config
    where chave = 'lastlink_webhook_token'
      and length(coalesce(t,'')) >= 32
      and valor = privado.hash_palavra(t)
  )
$$;
revoke all on function public.validar_token_lastlink(text) from public, anon, authenticated;
grant execute on function public.validar_token_lastlink(text) to service_role;
