-- Simuladores NaFazenda — estrutura inicial
-- perfis: um por usuário (criado automaticamente no cadastro)
-- simulacoes: cenários salvos por usuário (usado na próxima etapa)

create table public.perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text,
  email text,
  telefone text,
  tipo text not null default 'cliente' check (tipo in ('aluno', 'cliente', 'admin')),
  plano text not null default 'gratuito' check (plano in ('gratuito', 'pago')),
  plano_expira_em timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

alter table public.perfis enable row level security;

-- Cada usuário lê o próprio perfil
create policy "perfil: ler o próprio" on public.perfis
  for select to authenticated using ((select auth.uid()) = id);

-- Cada usuário altera o próprio perfil, mas só nome e telefone
-- (tipo e plano só mudam pelo painel/admin ou pelo sistema de cobrança)
create policy "perfil: alterar o próprio" on public.perfis
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
revoke update on public.perfis from authenticated;
grant update (nome, telefone) on public.perfis to authenticated;

-- Cria o perfil automaticamente quando alguém se cadastra
create or replace function public.criar_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (id, nome, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nome', ''), new.email);
  return new;
end;
$$;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil();

-- Simulações salvas
create table public.simulacoes (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  tipo text not null check (tipo in ('recria', 'engorda')),
  nome text not null,
  premissas jsonb not null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);

create index simulacoes_usuario_idx on public.simulacoes (usuario_id, tipo);

alter table public.simulacoes enable row level security;

create policy "simulacoes: ler as próprias" on public.simulacoes
  for select to authenticated using ((select auth.uid()) = usuario_id);
create policy "simulacoes: criar as próprias" on public.simulacoes
  for insert to authenticated with check ((select auth.uid()) = usuario_id);
create policy "simulacoes: alterar as próprias" on public.simulacoes
  for update to authenticated using ((select auth.uid()) = usuario_id) with check ((select auth.uid()) = usuario_id);
create policy "simulacoes: apagar as próprias" on public.simulacoes
  for delete to authenticated using ((select auth.uid()) = usuario_id);

-- Mantém atualizado_em em dia
create or replace function public.tocar_atualizado_em()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

create trigger perfis_atualizado before update on public.perfis
  for each row execute function public.tocar_atualizado_em();
create trigger simulacoes_atualizado before update on public.simulacoes
  for each row execute function public.tocar_atualizado_em();
