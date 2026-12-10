-- Acesso gratuito com prazo (pedido em 09/12/2026):
--   - quem está nas planilhas de vendas da Lastlink (venda aprovada): 12 meses a partir do cadastro;
--   - os demais cadastrados com palavra-chave: 3 meses a partir do cadastro.
-- Ao vencer, o site mostra o pop-up de renovação (checkout da Lastlink).

alter table public.perfis add column acesso_gratuito_ate timestamptz;

create table privado.acesso_12_meses (
  email text primary key,
  origem text,
  incluido_em timestamptz not null default now()
);
alter table privado.acesso_12_meses enable row level security;

-- A lista de e-mails (compradores das planilhas da Lastlink) foi carregada direto no banco
-- e NÃO fica no repositório, por ser dado pessoal. Para incluir alguém:
--   insert into privado.acesso_12_meses (email, origem) values ('email@exemplo.com', 'motivo');

update public.perfis p
   set acesso_gratuito_ate = p.criado_em + case
         when exists (select 1 from privado.acesso_12_meses l join auth.users u on lower(u.email) = l.email where u.id = p.id)
         then interval '12 months' else interval '3 months' end
 where p.acesso_gratuito and p.tipo <> 'admin';

create or replace function privado.proteger_campos_perfil()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated','anon') and (
       new.plano is distinct from old.plano
    or new.plano_expira_em is distinct from old.plano_expira_em
    or new.tipo is distinct from old.tipo
    or new.acesso_gratuito is distinct from old.acesso_gratuito
    or new.acesso_gratuito_ate is distinct from old.acesso_gratuito_ate) then
    raise exception 'campo_protegido'
      using errcode = '42501',
            hint = 'campos de plano e acesso só podem ser alterados pelo sistema';
  end if;
  return new;
end $$;

-- Novos cadastros com palavra-chave: 12 meses se o e-mail estiver na lista, senão 3 meses
create or replace function public.criar_perfil()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_gratuito boolean := coalesce((new.raw_app_meta_data ->> 'acesso_gratuito')::boolean, false);
begin
  insert into public.perfis (id, nome, email, acesso_gratuito, acesso_gratuito_ate, tipo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', ''),
    new.email,
    v_gratuito,
    case when v_gratuito then now() + case
           when exists (select 1 from privado.acesso_12_meses l where l.email = lower(new.email))
           then interval '12 months' else interval '3 months' end
    end,
    case when exists (select 1 from privado.admins_previstos a where a.email = lower(new.email))
         then 'admin' else 'cliente' end
  );
  perform privado.sincronizar_perfil(new.email);
  return new;
end $$;
