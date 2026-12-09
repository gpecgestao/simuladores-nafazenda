-- Regra de acesso a partir de 09/12/2026:
--   - Quem se cadastrou COM palavra-chave tem acesso gratuito (perfis.acesso_gratuito = true).
--   - Os demais precisam de assinatura ativa (perfis.plano = 'pago' e dentro da validade).
--   - Admins sempre têm acesso.

alter table public.perfis add column acesso_gratuito boolean not null default false;

-- Todos os cadastros existentes entraram com palavra-chave (exigida desde 02/12)
-- ou são da equipe, que vira admin logo abaixo.
update public.perfis set acesso_gratuito = true;

update public.perfis p set tipo = 'admin'
  from auth.users u
 where u.id = p.id
   and lower(u.email) in ('william@lacodigital.com.br', 'matheus@nafazenda.com', 'leo@nafazenda.com');

-- E-mails que viram admin automaticamente quando criarem a conta
create table privado.admins_previstos (email text primary key);
alter table privado.admins_previstos enable row level security;
insert into privado.admins_previstos (email) values ('nafazenda.com@gmail.com');

-- Trava extra também para o novo campo
create or replace function privado.proteger_campos_perfil()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated','anon') and (
       new.plano is distinct from old.plano
    or new.plano_expira_em is distinct from old.plano_expira_em
    or new.tipo is distinct from old.tipo
    or new.acesso_gratuito is distinct from old.acesso_gratuito) then
    raise exception 'campo_protegido'
      using errcode = '42501',
            hint = 'plano, plano_expira_em, tipo e acesso_gratuito só podem ser alterados pelo sistema';
  end if;
  return new;
end $$;

-- Cadastro: palavra-chave certa marca o acesso gratuito; sem ela, só com assinatura ativa
create or replace function privado.exigir_palavra_chave()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.conferir_palavra_chave(new.raw_user_meta_data ->> 'palavra_chave') then
    new.raw_app_meta_data := coalesce(new.raw_app_meta_data, '{}'::jsonb) || '{"acesso_gratuito": true}'::jsonb;
  elsif not privado.tem_assinatura_ativa(new.email) then
    raise exception 'palavra_chave_invalida' using errcode = 'P0001';
  end if;
  new.raw_user_meta_data := new.raw_user_meta_data - 'palavra_chave';
  return new;
end $$;

-- Perfil já nasce com o acesso gratuito (se veio da palavra-chave) e como admin (se previsto)
create or replace function public.criar_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.perfis (id, nome, email, acesso_gratuito, tipo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', ''),
    new.email,
    coalesce((new.raw_app_meta_data ->> 'acesso_gratuito')::boolean, false),
    case when exists (select 1 from privado.admins_previstos a where a.email = lower(new.email))
         then 'admin' else 'cliente' end
  );
  perform privado.sincronizar_perfil(new.email);
  return new;
end $$;
