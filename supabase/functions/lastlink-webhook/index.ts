// Recebe os webhooks da Lastlink e libera/bloqueia o acesso aos simuladores.
// Na compra confirmada, se o e-mail ainda não tem conta, envia o convite para criar a senha.
// Autenticação: token secreto na URL (?token=...), validado contra o hash em privado.config.
// ?acao=pendentes (com o token): envia o convite a todos que têm acesso e ainda não têm conta
// (usado pela rotina de hora em hora, como rede de segurança).
import { createClient } from "npm:@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const EVENTOS_DE_COMPRA = new Set(["Purchase_Order_Confirmed", "Product_Access_Started"]);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Envia o convite se o e-mail ainda não tem conta. Devolve o que aconteceu. */
async function convidar(email: string, nome?: string | null): Promise<string> {
  const { error } = await supabase.auth.admin.inviteUserByEmail(email, {
    data: nome ? { nome } : undefined,
  });
  if (!error) {
    await supabase.rpc("registrar_envio_automatico", { p_email: email, p_tipo: "Convite" });
    return "convite_enviado";
  }
  const msg = (error.message || "").toLowerCase();
  if (error.code === "email_exists" || /already.*(registered|exists)/.test(msg)) return "ja_tem_conta";
  console.error("convite falhou", email, error.code, error.message);
  return "convite_falhou";
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ erro: "metodo_nao_permitido" }, 405);

  const url = new URL(req.url);
  const token = url.searchParams.get("token") ?? "";
  const { data: valido, error: erroToken } = await supabase.rpc("validar_token_lastlink", { t: token });
  if (erroToken) {
    console.error("erro ao validar token", erroToken.message);
    return json({ erro: "falha_interna" }, 500);
  }
  if (!valido) return json({ erro: "nao_autorizado" }, 401);

  // Rotina: convida quem pagou e ainda não tem conta
  if (url.searchParams.get("acao") === "pendentes") {
    const { data: lista, error } = await supabase.rpc("pendentes_sem_conta");
    if (error) return json({ erro: "falha_lista", detalhe: error.message }, 500);
    const resultado: Record<string, string> = {};
    for (const p of (lista ?? []) as { email: string; nome: string | null }[]) {
      resultado[p.email] = await convidar(p.email, p.nome);
    }
    console.log("pendentes", resultado);
    return json({ ok: true, resultado });
  }

  let corpo: Record<string, any>;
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

  // Compra confirmada: convite para criar a senha, se ainda não tem conta
  let convite: string | null = null;
  const comprador = corpo.Data?.Buyer ?? corpo.Data?.Member ?? {};
  const email = String(comprador.Email ?? "").trim().toLowerCase();
  if (data === "liberado" && !corpo.IsTest && EVENTOS_DE_COMPRA.has(corpo.Event) && email) {
    convite = await convidar(email, comprador.Name ?? null);
  }

  console.log("lastlink", corpo.Event, corpo.Id, data, convite ?? "");
  return json({ ok: true, resultado: data, convite });
});
