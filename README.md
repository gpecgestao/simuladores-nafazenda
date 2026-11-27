# Simuladores NaFazenda

Sistema com login para os simuladores de **Recria nas Águas** e **Engorda nas Águas**.

**No ar:** https://simuladores-nafazenda.vercel.app (cada push na `main` publica automaticamente pela Vercel).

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

## Rodar no computador

```bash
npm install
cp .env.example .env.local   # preencha com URL e chave pública do Supabase
npm run dev                  # http://localhost:3000
```

## Onde mexer

- **Contas dos simuladores:** `simuladores/recria.html` e `simuladores/engorda.html` (função `model()`).
  No build, o script `scripts/gerar-simuladores.mjs` transforma esses arquivos num módulo servido só para quem está logado.
- **Quem pode usar cada simulador:** `src/lib/acesso.ts`. Hoje todo cadastrado usa os dois; quando a cobrança entrar, a regra muda só ali.
- **Banco:** `supabase/migrations/0001_inicial.sql`
  - `perfis` — um por usuário, criado automaticamente no cadastro. Campos `tipo` (aluno, cliente, admin) e `plano` (gratuito, pago) + `plano_expira_em`. O usuário só consegue alterar nome e telefone.
  - `simulacoes` — cenários salvos por usuário (próxima etapa).

## Configuração no Supabase (Authentication > URL Configuration)

- **Site URL:** `https://simuladores-nafazenda.vercel.app` (trocar quando houver domínio próprio)
- **Redirect URLs:** `https://simuladores-nafazenda.vercel.app/auth/callback` e `http://localhost:3000/auth/callback`

## Variáveis na Vercel

`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (a chave pública `sb_publishable_...`).

## Próximas etapas

1. Salvar, abrir e comparar simulações (tabela `simulacoes` já criada)
2. Painel admin: usuários, tipo e plano
3. Cobrança (Asaas, Stripe ou Hotmart) atualizando `perfis.plano`
