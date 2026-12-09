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

insert into privado.acesso_12_meses (email, origem) values
  ('alexandrealcantara9@yahoo.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('alvesferreiragerson@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('andradebernal@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('andre@leitepeu.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('andreipereiraneves@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('andrelazavet@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('antonio@hlts.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('arliheimer@yahoo.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('beniciomapa@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('betobarreto2701@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('brunoluiz140404@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('cassiano.zuca21@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('cassiomanzoni@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('chicohsimoes@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('christianovet@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('deurilson.sampaio@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('dr.laurohlm@icloud.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('duaraxa@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('edilsonmastelaro@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('eduardo@maximumequipe.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('el.barreto@outlook.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('elias@outlook.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('elias@usinaseresta.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('eltonrochazootecnista@outlook.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('emmanuelehbo@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('eurivansantos@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('fazenda.mafagafos@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('fazenda.mafgafos@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('fcmoretti65@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('gessica.cerqueira@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('giovani-queiroz@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('groupi@uol.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('guilhermenassif12@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('gustavo.gianluppi@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('j.eneascortes@uol.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('jaimegabriel_28@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('jfabio.s@bol.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('joao.engefica@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('joaopaulo_sm@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('jp.d.bordin@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('julioxnabeiro@outlook.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('lb.ferreira@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('librelonluiz@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('liliamota78@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('lincolnbraga1988@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('luciquegami@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('manomalta@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('mateussilbueno@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('murilo.princi@unesp.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('natallyapt@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('natallyapt@hotmsil.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('nilson.cardoso11@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('nilsonccarvalho42@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('pantaleao288@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('partelliafonso@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('pradosamuel947@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('reisdeco@bol.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('ricardo@ricardoandrade.adv.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('ricomagal3008@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('sergio70felex@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('ulisses.t@hotmail.com.br', 'planilha de vendas Lastlink (09/12/2026)'),
  ('vitorfagundes_@hotmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('vmarcalmendes@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('welsonxsantos@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('wiliandatilo@gmail.com', 'planilha de vendas Lastlink (09/12/2026)'),
  ('fazendacumbe71@gmail.com', 'mesmo comprador com outro e-mail'),
  ('partelliafonso@gmail.com', 'mesmo comprador com outro e-mail')
on conflict (email) do nothing;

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
