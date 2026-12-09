// Recebe os webhooks da Lastlink e libera/bloqueia o acesso aos simuladores.
// Autenticação: token secreto na URL (?token=...), validado contra o hash em privado.config.
import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ erro: "metodo_nao_permitido" }, 405);

  const token = new URL(req.url).searchParams.get("token") ?? "";
  const { data: valido, error: erroToken } = await supabase.rpc("validar_token_lastlink", { t: token });
  if (erroToken) {
    console.error("erro ao validar token", erroToken.message);
    return json({ erro: "falha_interna" }, 500);
  }
  if (!valido) return json({ erro: "nao_autorizado" }, 401);

  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return json({ erro: "json_invalido" }, 400);
  }
  if (!corpo || typeof corpo !== "object" || !corpo.Id || !corpo.Event) {
    return json({ erro: "payload_invalido" }, 400);
  }

  const { data, error } = await supabase.rpc("processar_evento_lastlink", { p: corpo });
  if (error) {
    console.error("erro ao processar", corpo.Event, corpo.Id, error.message);
    return json({ erro: "falha_processamento" }, 500);
  }
  console.log("lastlink", corpo.Event, corpo.Id, data);
  return json({ ok: true, resultado: data });
});
