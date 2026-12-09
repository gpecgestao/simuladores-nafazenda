-- Painel administrativo de assinaturas (/admin)
-- Todas as funções conferem se quem chama é admin (perfis.tipo = 'admin').

create or replace function privado.eh_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.perfis
    where id = (select auth.uid()) and tipo = 'admin'
  )
$$;
revoke all on function privado.eh_admin() from public;

-- Lista: uma linha por e-mail, com a assinatura mais recente e os dados da conta
create or replace function public.admin_assinantes()
returns table (
  email text,
  nome text,
  telefone text,
  tem_conta boolean,
  conta_confirmada boolean,
  ultimo_login timestamptz,
  status text,
  plano text,
  acesso_ate timestamptz,
  ultimo_pagamento_em timestamptz,
  ultimo_evento text,
  ultimo_evento_em timestamptz,
  plano_nome text,
  recorrencia_meses int,
  origem text,
  desde timestamptz
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not privado.eh_admin() then
    raise exception 'apenas_admin' using errcode = '42501';
  end if;
  return query
  with ult as (
    select distinct on (lower(a.email)) a.*
    from public.assinaturas a
    order by lower(a.email),
             (a.status in ('ativa','cancelada') and a.acesso_ate > now()) desc,
             a.acesso_ate desc nulls last
  ),
  inicio as (
    select lower(a.email) e, min(a.criado_em) desde
    from public.assinaturas a group by 1
  )
  select
    lower(u.email),
    coalesce(nullif(p.nome, ''), (
      select ev.payload->'Data'->'Buyer'->>'Name' from privado.lastlink_eventos ev
      where ev.email = lower(u.email) and ev.payload->'Data'->'Buyer'->>'Name' is not null
      order by ev.recebido_em desc limit 1)),
    coalesce(p.telefone, (
      select ev.payload->'Data'->'Buyer'->>'PhoneNumber' from privado.lastlink_eventos ev
      where ev.email = lower(u.email) and ev.payload->'Data'->'Buyer'->>'PhoneNumber' is not null
      order by ev.recebido_em desc limit 1)),
    au.id is not null,
    au.email_confirmed_at is not null,
    au.last_sign_in_at,
    case when u.status in ('ativa','cancelada') and u.acesso_ate <= now() then 'expirada' else u.status end,
    coalesce(p.plano, 'gratuito'),
    u.acesso_ate,
    u.ultimo_pagamento_em,
    u.ultimo_evento,
    u.ultimo_evento_em,
    u.plano_nome,
    u.recorrencia_meses,
    case when u.chave like 'manual:%' then 'manual' else 'lastlink' end,
    i.desde
  from ult u
  join inicio i on i.e = lower(u.email)
  left join auth.users au on lower(au.email) = lower(u.email)
  left join public.perfis p on p.id = au.id
  order by u.ultimo_evento_em desc nulls last;
end $$;

-- Números do painel
create or replace function public.admin_resumo()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  if not privado.eh_admin() then
    raise exception 'apenas_admin' using errcode = '42501';
  end if;
  with por_email as (
    select lower(email) e,
           bool_or(status = 'ativa' and acesso_ate > now()) ativa,
           bool_or(status = 'cancelada' and acesso_ate > now()) cancelada
    from public.assinaturas group by 1
  ),
  ev as (
    select * from privado.lastlink_eventos
    where not is_test and recebido_em > now() - interval '30 days'
  )
  select jsonb_build_object(
    'ativos', (select count(*) from por_email where ativa),
    'cancelados_com_acesso', (select count(*) from por_email where cancelada and not ativa),
    'sem_acesso', (select count(*) from por_email where not ativa and not cancelada),
    'sem_conta', (select count(*) from por_email pe
                  where (pe.ativa or pe.cancelada)
                    and not exists (select 1 from auth.users au where lower(au.email) = pe.e)),
    'novos_30d', (select count(*) from ev where evento = 'Purchase_Order_Confirmed'),
    'renovacoes_30d', (select count(*) from ev where evento = 'Recurrent_Payment'),
    'cancelamentos_30d', (select count(*) from ev where evento = 'Subscription_Canceled'),
    'reembolsos_30d', (select count(*) from ev where evento in ('Payment_Refund','Payment_Chargeback')),
    'receita_30d', (select coalesce(sum((payload->'Data'->'Purchase'->'Price'->>'Value')::numeric), 0)
                    from ev where evento in ('Purchase_Order_Confirmed','Recurrent_Payment'))
  ) into r;
  return r;
end $$;

-- Histórico de um assinante (eventos da Lastlink e ações do painel)
create or replace function public.admin_historico(p_email text)
returns table (evento text, resultado text, is_test boolean, recebido_em timestamptz, valor numeric, detalhe text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not privado.eh_admin() then
    raise exception 'apenas_admin' using errcode = '42501';
  end if;
  return query
  select ev.evento, ev.resultado, ev.is_test, ev.recebido_em,
         (ev.payload->'Data'->'Purchase'->'Price'->>'Value')::numeric,
         coalesce(ev.payload->>'detalhe',
                  ev.payload->'Data'->'Subscriptions'->0->>'CancellationReason',
                  ev.payload->'Data'->'Plan'->>'Name')
  from privado.lastlink_eventos ev
  where ev.email = lower(btrim(p_email))
  order by ev.recebido_em desc
  limit 200;
end $$;

-- Liberar (cortesia/suporte) ou bloquear manualmente
create or replace function public.admin_definir_acesso(p_email text, p_liberar boolean, p_ate timestamptz default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_admin text;
begin
  if not privado.eh_admin() then
    raise exception 'apenas_admin' using errcode = '42501';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'email_invalido' using errcode = '22023';
  end if;
  select coalesce(nullif(nome, ''), email) into v_admin from public.perfis where id = (select auth.uid());

  if p_liberar then
    if p_ate is not null and p_ate <= now() then
      raise exception 'data_no_passado' using errcode = '22023';
    end if;
    insert into public.assinaturas (chave, email, status, acesso_ate, plano_nome, ultimo_evento, ultimo_evento_em)
    values ('manual:' || v_email, v_email, 'ativa', coalesce(p_ate, now() + interval '100 years'),
            'Liberação manual', 'Liberado no painel', now())
    on conflict (chave) do update set
      status = 'ativa',
      acesso_ate = excluded.acesso_ate,
      ultimo_evento = excluded.ultimo_evento,
      ultimo_evento_em = now();
  else
    update public.assinaturas set
      status = 'expirada',
      acesso_ate = least(coalesce(acesso_ate, now()), now()),
      ultimo_evento = 'Bloqueado no painel',
      ultimo_evento_em = now()
    where lower(email) = v_email and status in ('ativa','cancelada');
  end if;

  insert into privado.lastlink_eventos (id, evento, email, is_test, payload, resultado)
  values ('painel:' || gen_random_uuid(),
          case when p_liberar then 'Painel_Liberar' else 'Painel_Bloquear' end,
          v_email, false,
          jsonb_build_object('admin', v_admin, 'ate', p_ate,
                             'detalhe', 'por ' || v_admin ||
                               case when p_liberar then
                                 case when p_ate is null then ' (sem prazo)' else ' até ' || to_char(p_ate at time zone 'America/Sao_Paulo', 'DD/MM/YYYY') end
                               else '' end),
          case when p_liberar then 'liberado' else 'bloqueado' end);

  perform privado.sincronizar_perfil(v_email);
  return case when p_liberar then 'liberado' else 'bloqueado' end;
end $$;

-- Usado pela função de reenvio de e-mail para registrar no histórico
create or replace function public.admin_registrar_envio(p_email text, p_tipo text, p_admin uuid)
returns void language sql security definer set search_path = '' as $$
  insert into privado.lastlink_eventos (id, evento, email, is_test, payload, resultado)
  select 'painel:' || gen_random_uuid(), 'Painel_Email', lower(btrim(p_email)), false,
         jsonb_build_object('detalhe', p_tipo || ' enviado por ' || coalesce(nullif(p.nome, ''), p.email)),
         p_tipo
  from public.perfis p where p.id = p_admin
$$;

revoke all on function public.admin_assinantes() from public, anon;
revoke all on function public.admin_resumo() from public, anon;
revoke all on function public.admin_historico(text) from public, anon;
revoke all on function public.admin_definir_acesso(text, boolean, timestamptz) from public, anon;
grant execute on function public.admin_assinantes() to authenticated;
grant execute on function public.admin_resumo() to authenticated;
grant execute on function public.admin_historico(text) to authenticated;
grant execute on function public.admin_definir_acesso(text, boolean, timestamptz) to authenticated;
revoke all on function public.admin_registrar_envio(text, text, uuid) from public, anon, authenticated;
grant execute on function public.admin_registrar_envio(text, text, uuid) to service_role;
