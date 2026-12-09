# E-mails do Supabase (português, com a marca NaFazenda)

Onde colar: Supabase → projeto **simuladores-nafazenda** → **Authentication → Emails → Templates**.
Em cada modelo, troque o **Subject** e cole o HTML inteiro do arquivo no campo **Message body (Source)**.

| Modelo no Supabase | Arquivo | Assunto (Subject) |
|---|---|---|
| Confirm signup | `confirmar-cadastro.html` | Confirme seu cadastro nos Simuladores NaFazenda |
| Reset password | `redefinir-senha.html` | Crie uma nova senha — Simuladores NaFazenda |
| Change email address | `alterar-email.html` | Confirme seu novo e-mail — Simuladores NaFazenda |
| Invite user | `convite.html` | Seu acesso aos Simuladores NaFazenda está liberado |

Os modelos **Reset password** e **Invite user** apontam para `/auth/confirmar?token_hash=...` (e não para `{{ .ConfirmationURL }}`).
Assim o link funciona tanto quando a própria pessoa pede uma nova senha quanto quando o e-mail é enviado pelo painel admin.

O logo vem de `https://simuladores.nafazenda.com/logo-nafazenda.png` (arquivo `public/logo-nafazenda.png` deste repositório).

Remetente: enquanto o Supabase usar o envio de e-mail padrão, o remetente aparece como "Supabase Auth <noreply@mail.app.supabase.io>".
Para aparecer "NaFazenda <nao-responda@nafazenda.com>", configure um SMTP próprio em Authentication → Emails → SMTP Settings.
