# Simuladores NaFazenda

Sistema com login para os simuladores de **Recria** e **Engorda nas Águas**.

**No ar:** https://simuladores.nafazenda.com (também em https://simuladores-nafazenda.vercel.app). Cada push na `main` publica automaticamente pela Vercel.

- **Next.js 15** (React + TypeScript) — telas e rotas
- **Supabase** — login/cadastro (Auth) e banco PostgreSQL com regras de acesso por usuário (RLS)
- **Vercel** — hospedagem

## Telas

| Rota | O que é |
|---|---|
| `/login` | Entrar, criar conta e recuperar senha |
| `/` | Início: cartões “Simular Recria” e “Simular Engorda” |
| `/recria` | Simulador de Recria (só logado) |
| `/engorda` | Simulador de Engorda (só logado) |
| `/redefinir-senha` | Nova senha, a partir do link enviado por e-mail |
| `/admin` | Painel de assinaturas (só `tipo = admin`) |
| `/assine` | Página de vendas (pública): planos e checkout da Lastlink |
| `/auth/confirmar` | Recebe os links de convite e de nova senha (`token_hash`) |

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # preencha com URL e chave pública do Supabase
npm run dev                  # http://localhost:3000
```

## Onde mexer

- **Contas dos simuladores:** `simuladores/recria.html` e `simuladores/engorda.html` (função `model()`).
  No build, o script `scripts/gerar-simuladores.mjs` transforma esses arquivos num módulo servido só para quem está logado.
- **Quem pode usar os simuladores:** `src/lib/acesso.ts`. Admin sempre; quem se cadastrou com palavra-chave tem acesso gratuito por 12 meses (e-mails em `privado.acesso_12_meses`, compradores das planilhas da Lastlink) ou 3 meses (demais), contados do cadastro; novos cadastros ganham o prazo da palavra-chave usada (`perfis.acesso_gratuito_ate`). Ao vencer, aparece o pop-up de renovação; 15 dias antes, um aviso; os demais precisam de assinatura ativa (`plano = 'pago'` dentro da validade). Links do checkout (geral, mensal e anual): `src/lib/assinatura.ts` ou variáveis `NEXT_PUBLIC_LINK_ASSINATURA[_MENSAL|_ANUAL]` na Vercel. Imagens da página de vendas: `public/vendas/` (prints do exemplo do treinamento).
- **Banco:** `supabase/migrations/0001_inicial.sql`
  - `perfis` — um por usuário, criado automaticamente no cadastro. Campos `tipo` (aluno, cliente, admin) e `plano` (gratuito, pago) + `plano_expira_em`. O usuário só consegue alterar nome e telefone.
  - `simulacoes` — cenários salvos por usuário (próxima etapa).

## Assinaturas (Lastlink)

- A Lastlink envia os eventos para a Edge Function `lastlink-webhook` (`supabase/functions/lastlink-webhook`).
  A URL leva `?token=...`; o token fica só no painel da Lastlink, e o banco guarda apenas o hash (`privado.config`).
- `public.assinaturas` guarda o status de cada assinante; `privado.lastlink_eventos` guarda tudo que chegou.
- Compra/renovação libera por 1 ciclo do plano + 3 dias. Cancelamento mantém até o fim do período pago.
  Expiração, reembolso e estorno bloqueiam na hora. Uma rotina de hora em hora rebaixa quem venceu.
- Quem tem assinatura ativa cria conta **sem palavra-chave**, com o mesmo e-mail da compra.
- Regras no banco: `supabase/migrations/0003_lastlink.sql`.

## Painel admin (`/admin`)

- Lista de assinantes, números do mês, histórico de cada um, exportar planilha.
- **Enviar convite / link de senha:** Edge Function `admin-acesso`. Sem conta → convite; com conta → link de nova senha.
- **Liberar / bloquear manual:** cortesia, parceiro ou suporte (`supabase/migrations/0004_painel_admin.sql`).
- Para alguém virar admin: `update public.perfis set tipo = 'admin' where email = '...';` (no SQL Editor do Supabase).
  Para um e-mail que ainda não tem conta: `insert into privado.admins_previstos (email) values ('...');` — vira admin ao se cadastrar.
- **Palavras-chave de cadastro** (tabela `privado.palavras_chave`, só o hash; os textos não ficam no repositório): uma de 3 meses e duas de 12 meses.
  Para criar outra: `insert into privado.palavras_chave (hash, meses, descricao) values (privado.hash_palavra('NOVA'), 6, '...');`
  Para desativar: `update privado.palavras_chave set ativa = false where hash = privado.hash_palavra('NOVA');`
- Para um novo cadastro com palavra-chave ganhar 12 meses: `insert into privado.acesso_12_meses (email, origem) values ('...', 'motivo');` antes do cadastro.

## Configuração no Supabase (Authentication > URL Configuration)

- **Site URL:** `https://simuladores.nafazenda.com`
- **Redirect URLs:** `https://simuladores.nafazenda.com/auth/callback`, `https://simuladores-nafazenda.vercel.app/auth/callback` e `http://localhost:3000/auth/callback`

## Logo

Arquivos em `public/`: `logo-nafazenda.webp` (texto branco, para fundo verde), `logo-nafazenda-escura.webp` (texto verde-escuro, para fundo claro), `favicon.png`, `apple-touch-icon.png` e `icone-512.png`. Componente: `src/app/marca.tsx`.

## Variáveis na Vercel

`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (a chave pública `sb_publishable_...`).

## Próximas etapas

1. Salvar, abrir e comparar simulações (tabela `simulacoes` já criada)
