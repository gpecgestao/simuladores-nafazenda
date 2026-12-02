-- Palavra-chave obrigatória para criar conta.
-- A conferência acontece no banco (gatilho em auth.users), então vale também para quem
-- tentar cadastrar por fora do site. A palavra fica guardada só como hash e é retirada
-- dos dados da conta depois de conferida. Maiúsculas/minúsculas e espaços nas pontas não importam.

create extension if not exists pgcrypto with schema extensions;

create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create table if not exists privado.config (
  chave text primary key,
  valor text not null,
  atualizado_em timestamptz not null default now()
);
revoke all on privado.config from public, anon, authenticated;

create or replace function privado.hash_palavra(p text)
returns text language sql immutable set search_path = '' as $$
  select encode(extensions.digest(lower(btrim(coalesce(p, ''))), 'sha256'), 'hex')
$$;

-- para o site avisar "palavra-chave incorreta" antes de tentar criar a conta
create or replace function public.conferir_palavra_chave(p text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from privado.config
    where chave = 'palavra_chave_cadastro' and valor = privado.hash_palavra(p)
  )
$$;
revoke all on function public.conferir_palavra_chave(text) from public;
grant execute on function public.conferir_palavra_chave(text) to anon, authenticated;

create or replace function privado.exigir_palavra_chave()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.conferir_palavra_chave(new.raw_user_meta_data ->> 'palavra_chave') then
    raise exception 'palavra_chave_invalida' using errcode = 'P0001';
  end if;
  new.raw_user_meta_data := new.raw_user_meta_data - 'palavra_chave';
  return new;
end;
$$;

drop trigger if exists exigir_palavra_chave on auth.users;
create trigger exigir_palavra_chave
  before insert on auth.users
  for each row execute function privado.exigir_palavra_chave();
