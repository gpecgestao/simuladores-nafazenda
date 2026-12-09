-- Várias palavras-chave, cada uma com o seu prazo de acesso gratuito (09/12/2026):
--   FAZENDA27 -> 3 meses | XRPEC27 -> 12 meses | COMBO27 -> 12 meses
-- Só o hash fica no banco (maiúsculas/minúsculas e espaços nas pontas não importam).
-- A antiga linha 'palavra_chave_cadastro' em privado.config deixa de ser usada.

create table privado.palavras_chave (
  hash text primary key,
  meses int not null check (meses > 0),
  descricao text,
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);
alter table privado.palavras_chave enable row level security;

insert into privado.palavras_chave (hash, meses, descricao) values
  (privado.hash_palavra('FAZENDA27'), 3,  'Cadastro gratuito geral'),
  (privado.hash_palavra('XRPEC27'),   12, 'Alunos xR Pec'),
  (privado.hash_palavra('COMBO27'),   12, 'Compradores do combo')
on conflict (hash) do update set meses = excluded.meses, descricao = excluded.descricao, ativa = true;

-- Usada pela tela de cadastro para avisar logo se a palavra está errada
create or replace function public.conferir_palavra_chave(p text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from privado.palavras_chave
    where ativa and hash = privado.hash_palavra(p)
  )
$$;

create or replace function privado.meses_palavra_chave(p text)
returns int language sql stable security definer set search_path = '' as $$
  select max(meses) from privado.palavras_chave
  where ativa and hash = privado.hash_palavra(p)
$$;
revoke all on function privado.meses_palavra_chave(text) from public;

-- Cadastro: a palavra-chave define quantos meses de acesso gratuito a pessoa ganha
create or replace function privado.exigir_palavra_chave()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_meses int := privado.meses_palavra_chave(new.raw_user_meta_data ->> 'palavra_chave');
begin
  if v_meses is not null then
    new.raw_app_meta_data := coalesce(new.raw_app_meta_data, '{}'::jsonb)
      || jsonb_build_object('acesso_gratuito', true, 'meses_gratuito', v_meses);
  elsif not privado.tem_assinatura_ativa(new.email) then
    raise exception 'palavra_chave_invalida' using errcode = 'P0001';
  end if;
  new.raw_user_meta_data := new.raw_user_meta_data - 'palavra_chave';
  return new;
end $$;

-- Perfil: prazo da palavra-chave (ou 12 meses se o e-mail estiver na lista de compradores, o que for maior)
create or replace function public.criar_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_gratuito boolean := coalesce((new.raw_app_meta_data ->> 'acesso_gratuito')::boolean, false);
  v_meses int := greatest(
    coalesce((new.raw_app_meta_data ->> 'meses_gratuito')::int, 3),
    case when exists (select 1 from privado.acesso_12_meses l where l.email = lower(new.email)) then 12 else 0 end);
begin
  insert into public.perfis (id, nome, email, acesso_gratuito, acesso_gratuito_ate, tipo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', ''),
    new.email,
    v_gratuito,
    case when v_gratuito then now() + make_interval(months => v_meses) end,
    case when exists (select 1 from privado.admins_previstos a where a.email = lower(new.email))
         then 'admin' else 'cliente' end
  );
  perform privado.sincronizar_perfil(new.email);
  return new;
end $$;
