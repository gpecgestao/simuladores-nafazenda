// Painel admin: reenvia o e-mail de acesso de um assinante.
// - Sem conta ainda: envia o CONVITE (a pessoa cria a senha pelo link).
// - Já tem conta: envia o link para CRIAR NOVA SENHA.
// Só usuários com perfis.tipo = 'admin' podem chamar.
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_SB = Deno.env.get("SUPABASE_URL")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ erro: "metodo_nao_permitido" }, 405);

  // 1. Quem está chamando é admin?
  const authHeader = req.headers.get("Authorization") ?? "";
  const comoUsuario = createClient(URL_SB, ANON, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });
  const { data: { user } } = await comoUsuario.auth.getUser();
  if (!user) return json({ erro: "nao_autenticado" }, 401);

  const servico = createClient(URL_SB, SERVICO, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: perfil } = await servico.from("perfis").select("tipo").eq("id", user.id).maybeSingle();
  if (perfil?.tipo !== "admin") return json({ erro: "apenas_admin" }, 403);

  // 2. Dados do pedido
  let corpo: { email?: string; nome?: string };
  try {
    corpo = await req.json();
  } catch {
    return json({ erro: "json_invalido" }, 400);
  }
  const email = (corpo.email ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ erro: "email_invalido" }, 400);

  // 3. Tenta o convite (só funciona para quem ainda não tem conta)
  const { error: erroConvite } = await servico.auth.admin.inviteUserByEmail(email, {
    data: corpo.nome ? { nome: corpo.nome } : undefined,
  });

  if (!erroConvite) {
    await servico.rpc("admin_registrar_envio", { p_email: email, p_tipo: "Convite", p_admin: user.id });
    return json({ ok: true, enviado: "convite" });
  }

  const msg = (erroConvite.message || "").toLowerCase();
  const jaTemConta = erroConvite.code === "email_exists" || /already.*(registered|exists)/.test(msg);

  if (!jaTemConta) {
    console.error("convite falhou", email, erroConvite.code, erroConvite.message);
    // o banco recusa criar conta sem assinatura ativa (nem palavra-chave)
    if (/database error/.test(msg)) return json({ erro: "sem_assinatura" }, 409);
    if (/rate limit|too many/.test(msg)) return json({ erro: "limite_envio" }, 429);
    return json({ erro: "falha_envio", detalhe: erroConvite.message }, 500);
  }

  // 4. Já tem conta: link para criar nova senha
  const { error: erroSenha } = await servico.auth.resetPasswordForEmail(email);
  if (erroSenha) {
    console.error("link de senha falhou", email, erroSenha.message);
    if (/rate limit|too many|seconds/i.test(erroSenha.message)) return json({ erro: "limite_envio" }, 429);
    return json({ erro: "falha_envio", detalhe: erroSenha.message }, 500);
  }
  await servico.rpc("admin_registrar_envio", { p_email: email, p_tipo: "Link de nova senha", p_admin: user.id });
  return json({ ok: true, enviado: "link_senha" });
});
