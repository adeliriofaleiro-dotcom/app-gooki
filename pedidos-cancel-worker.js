// Cloudflare Worker: pedidos-cancel-gooki (cancelamentos de pedidos dos clientes da Gooki)
// GET  /cancelamentos           -> lista pública só com id do pedido + registro do cancelamento (sem nome/telefone)
// POST /cancelamentos           -> só a Ariane: Authorization: Bearer <chave da Ariane do Gestão>; corpo {id, motivo}
// A chave é conferida no próprio App Gooki (action=hello), que responde perfil "ariane" só para a chave dela.
const ALLOWED_ORIGINS = new Set([
  "https://gestao.gooki.com.br",
  "https://adeliriofaleiro-dotcom.github.io"
]);
const STOCK_EXEC = "https://script.google.com/macros/s/AKfycbwQWKpR9EmHKvor8aeEHAs4WogzJvZHqQIzpyp-Oo0CUX1DXQ0qD252HxmP7Wi-BrW5nQ/exec";
const INDEX_KEY = "cancel:index";

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "";
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "https://gestao.gooki.com.br";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Gooki-Key",
    "Vary": "Origin",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "no-store"
  };
}
function json(request, data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(request) } });
}
function bahia(d) {
  const p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Bahia", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
  const g = (t) => (p.find((x) => x.type === t) || {}).value || "";
  const hh = g("hour") === "24" ? "00" : g("hour");
  return `${g("day")}/${g("month")}/${g("year")} ${hh}:${g("minute")}`;
}
async function ehAriane(token) {
  if (!token || token.length < 8 || token.length > 200) return false;
  try {
    const r = await fetch(STOCK_EXEC + "?action=hello&k=" + encodeURIComponent(token) + "&t=" + Date.now(), { redirect: "follow" });
    const j = await r.json();
    return !!(j && j.ok && j.result && j.result.perfil === "ariane");
  } catch (e) { return false; }
}
async function lerIndice(kv) {
  const raw = await kv.get(INDEX_KEY);
  try { const v = JSON.parse(raw || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(request) });

    if (request.method === "GET" && (path === "/" || path === "/cancelamentos")) {
      const lista = await lerIndice(env.GOOKI_PEDIDOS_CANCEL_KV);
      return json(request, { ok: true, cancelamentos: lista });
    }

    if (request.method === "POST" && path === "/cancelamentos") {
      const auth = request.headers.get("Authorization") || "";
      const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : (request.headers.get("X-Gooki-Key") || "").trim();
      if (!(await ehAriane(token))) return json(request, { ok: false, error: "Só a Ariane pode cancelar pedidos.", code: "ROLE" }, 403);
      let body = {};
      try { body = await request.json(); } catch (e) { body = {}; }
      const id = String((body && body.id) || "").trim();
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return json(request, { ok: false, error: "Pedido inválido." }, 400);
      const motivo = String((body && body.motivo) || "").trim().slice(0, 300);
      const kv = env.GOOKI_PEDIDOS_CANCEL_KV;
      const lista = await lerIndice(kv);
      const ja = lista.find((c) => c.id === id);
      if (ja) return json(request, { ok: true, cancelamento: ja, cancelamentos: lista, jaEstava: true });
      const agora = new Date();
      const br = bahia(agora);
      const reg = {
        id, status: "cancelado", status_label: "Pedido cancelado",
        cancelado_por: "Ariane Faleiro",
        cancelado_em: agora.toISOString(),
        cancelado_em_br: br,
        motivo_cancelamento: motivo,
        historico: [{ evento: "cancelado", status: "cancelado", por: "Ariane Faleiro", em: agora.toISOString(), em_br: br, motivo }]
      };
      lista.push(reg);
      await kv.put(INDEX_KEY, JSON.stringify(lista));
      return json(request, { ok: true, cancelamento: reg, cancelamentos: lista });
    }
    return json(request, { ok: false, error: "Não encontrado" }, 404);
  }
};
