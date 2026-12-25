/* Painel de Entregas dentro do App Gooki.
   A cozinha usa o mesmo link do tablet: alto contraste, botões grandes, sem PIN.
   Entrada, Comprar e fornecedores continuam só no link privado da Ariane.
   Checklist de 4 campos (itens, entrega, pagamento, painel) fica neste aparelho. */
(function (root) {
  "use strict";

  var COLS = [
    { id: "recebido", nome: "Recebido", acao: "Iniciar produção", prox: "producao" },
    { id: "producao", nome: "Em produção", acao: "Marcar pronto", prox: "pronto", volta: "recebido" },
    { id: "pronto", nome: "Pronto", acao: "Marcar entregue", prox: "entregue", volta: "producao" },
    { id: "entregue", nome: "Entregue", nota: "só as entregas de hoje", volta: "pronto" }
  ];
  var CHECK_KEY = "gooki_entregas_check_v1";
  var PAGAMENTOS = { pago: "Pago", pendente: "Pendente", conferir: "A conferir" };
  var PEDIDOS_EXEC = "https://script.google.com/macros/s/AKfycbxgQk31HbV_E6fc6Ldl3mjHWRLzOANIelYwfl35gKe9ZR702TQFNluqBTXtvz3Bs8URXQ/exec";
  var PEDIDOS_KEY = "VROapo6G6XRgLhs6n7trUpNS";
  var CANCEL_URL = "https://pedidos-cancel.gooki.com.br";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function p2(n) { return ("0" + n).slice(-2); }
  function entregaDate(o) {
    if (!o || !o.entrega) return null;
    var m = String(o.entrega).split(/[-T:]/);
    if (m.length < 3) return null;
    return new Date(+m[0], +m[1] - 1, +m[2], +(m[3] || 0), +(m[4] || 0));
  }
  function fmtEntrega(o) {
    var d = entregaDate(o);
    if (!d || isNaN(d)) return "Entrega: sem data";
    return "Entrega: " + p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + (o.semHora ? " · sem horário" : " · " + p2(d.getHours()) + ":" + p2(d.getMinutes()));
  }
  function sameDay(a, b) { return a && b && a.toDateString() === b.toDateString(); }
  function isLate(o, agora) {
    var d = entregaDate(o);
    agora = agora || new Date();
    return (o.status === "recebido" || o.status === "producao") && !!d && d < agora;
  }
  function deliveredAt(o) { return o.entregueEm ? new Date(o.entregueEm) : entregaDate(o); }
  function byEntrega(a, b) {
    var x = entregaDate(a), y = entregaDate(b);
    if (!x && !y) return 0;
    if (!x) return 1;
    if (!y) return -1;
    return x - y;
  }
  function itensTxt(o) {
    return (o.itens || []).map(function (i) { return (i.nome || "") + (i.qtd ? " × " + i.qtd : ""); }).join(", ");
  }
  function ehCancelado(o, mapa) {
    return !!(o && (o.status === "cancelado" || (mapa && mapa[String(o.id)])));
  }
  function mapaCancelados(lista) {
    var m = {};
    (lista || []).forEach(function (c) { if (c && c.id) m[String(c.id)] = c; });
    return m;
  }
  function pagamentoDe(o, check) {
    var c = check && check[String(o.id)];
    if (c && PAGAMENTOS[c.pagamento]) return c.pagamento;
    if (o && PAGAMENTOS[o.pagamento]) return o.pagamento;
    if (o && /pago|pix|recebido/i.test(String(o.pagamento || o.pago || ""))) return "pago";
    if (o && /pendente|aberto/i.test(String(o.pagamento || ""))) return "pendente";
    return "conferir";
  }
  function rotuloPagamento(st) { return PAGAMENTOS[st] || "A conferir"; }
  function nivelPagamento(st) {
    if (st === "pago") return "verde";
    if (st === "pendente") return "vermelho";
    return "amarelo";
  }
  function checkVazio() {
    return { itens: false, entrega: false, pagamento: "conferir", painel: false };
  }
  function lerChecks(storage) {
    try {
      var j = JSON.parse((storage || root.localStorage).getItem(CHECK_KEY) || "{}");
      return j && typeof j === "object" ? j : {};
    } catch (e) { return {}; }
  }
  function salvarChecks(storage, checks) {
    try { (storage || root.localStorage).setItem(CHECK_KEY, JSON.stringify(checks || {})); } catch (e) {}
    return checks;
  }
  function checkDe(checks, id) {
    var c = (checks || {})[String(id)] || {};
    return {
      itens: !!c.itens,
      entrega: !!c.entrega,
      pagamento: PAGAMENTOS[c.pagamento] ? c.pagamento : "conferir",
      painel: !!c.painel
    };
  }
  function marcarCheck(checks, id, campo, valor) {
    var next = {};
    Object.keys(checks || {}).forEach(function (k) { next[k] = checks[k]; });
    var atual = checkDe(next, id);
    if (campo === "pagamento") atual.pagamento = PAGAMENTOS[valor] ? valor : "conferir";
    else if (campo === "itens" || campo === "entrega" || campo === "painel") atual[campo] = !!valor;
    next[String(id)] = atual;
    return next;
  }
  function checklistCompleto(c) {
    c = c || checkVazio();
    return !!(c.itens && c.entrega && c.painel && c.pagamento === "pago");
  }
  function colunaDe(o, col, hoje) {
    if (o.status !== col.id) return false;
    if (col.id === "entregue") {
      var d = deliveredAt(o);
      return !!(d && sameDay(d, hoje || new Date()));
    }
    return true;
  }
  function agrupar(pedidos, cancelamentos, hoje) {
    var mapa = mapaCancelados(cancelamentos);
    var ativos = [], cancelados = [];
    (pedidos || []).forEach(function (o) {
      if (ehCancelado(o, mapa)) cancelados.push(o);
      else ativos.push(o);
    });
    var cols = COLS.map(function (col) {
      var list = ativos.filter(function (o) { return colunaDe(o, col, hoje); });
      if (col.id === "entregue") list.sort(function (a, b) { return deliveredAt(b) - deliveredAt(a); });
      else list.sort(byEntrega);
      return { col: col, lista: list, atrasados: list.filter(function (o) { return isLate(o, hoje); }).length };
    });
    return { cols: cols, cancelados: cancelados, ativos: ativos };
  }
  function pulsosUrgentes(agrupado, checks, agora) {
    var ids = [];
    (agrupado.ativos || []).forEach(function (o) {
      if (ids.length >= 2) return;
      var pag = pagamentoDe(o, checks);
      if (isLate(o, agora) || pag === "pendente") ids.push(String(o.id));
    });
    return ids.slice(0, 2);
  }

  function seloPagamento(st) {
    return '<span class="en-selo en-' + nivelPagamento(st) + '">' + esc(rotuloPagamento(st)) + "</span>";
  }
  function htmlChecklist(o, checks) {
    var c = checkDe(checks, o.id);
    var pag = pagamentoDe(o, checks);
    function campo(id, ok, rotulo) {
      return '<button type="button" class="en-check' + (ok ? " on" : "") + '" data-act="check" data-id="' + esc(o.id) + '" data-campo="' + id + '" aria-pressed="' + (ok ? "true" : "false") + '">' +
        (ok ? "✓ " : "") + rotulo + "</button>";
    }
    var h = '<div class="en-checklista" aria-label="Checklist do pedido">';
    h += campo("itens", c.itens, "Itens");
    h += campo("entrega", c.entrega, "Entrega");
    h += '<div class="en-pag">';
    h += '<span class="en-pag-lab">Pagamento</span>' + seloPagamento(pag);
    h += '<div class="en-pag-btns">';
    ["pago", "pendente", "conferir"].forEach(function (st) {
      h += '<button type="button" class="en-pag-btn' + (pag === st ? " on" : "") + '" data-act="pag" data-id="' + esc(o.id) + '" data-qual="' + st + '">' + rotuloPagamento(st) + "</button>";
    });
    h += "</div></div>";
    h += campo("painel", c.painel, "Painel");
    h += "</div>";
    return h;
  }
  function htmlCard(o, col, opts) {
    opts = opts || {};
    var late = isLate(o, opts.agora);
    var pulsa = (opts.pulsos || []).indexOf(String(o.id)) >= 0;
    var cls = "en-card" + (late ? " late" : "") + (opts.next ? " next" : "");
    var h = '<article class="' + cls + '" data-id="' + esc(o.id) + '">';
    if (late) h += '<span class="en-atraso">' + (pulsa ? '<i class="en-pulso" aria-hidden="true"></i>' : "") + "Atrasado</span>";
    else if (opts.next) h += '<span class="en-proximo">Próximo</span>';
    h += '<h2 class="en-who">' + esc(o.cliente || "Sem nome") + "</h2>";
    h += '<p class="en-itens">' + esc(itensTxt(o) || "Sem itens") + "</p>";
    h += '<p class="en-meta">' + esc(fmtEntrega(o)) + (o.forma ? " · " + esc(o.forma) : "") + "</p>";
    h += htmlChecklist(o, opts.checks);
    if (col.prox) h += '<button type="button" class="en-btn en-btn-' + col.id + '" data-act="avanca" data-id="' + esc(o.id) + '" data-to="' + col.prox + '">' + col.acao + "</button>";
    else h += '<div class="en-status">Entregue</div>';
    if (col.volta) h += '<button type="button" class="en-volta" data-act="volta" data-id="' + esc(o.id) + '" data-to="' + col.volta + '">Voltar etapa</button>';
    h += "</article>";
    return h;
  }
  function htmlCancelado(o, mapa) {
    var c = (mapa && mapa[String(o.id)]) || {};
    var quando = c.cancelado_em_br || "";
    return '<article class="en-card cancelado" data-id="' + esc(o.id) + '">' +
      '<span class="en-selo en-vermelho">' + (quando ? "" : "") + "Pedido cancelado</span>" +
      '<h2 class="en-who">' + esc(o.cliente || "Sem nome") + "</h2>" +
      '<p class="en-itens">' + esc(itensTxt(o)) + "</p>" +
      '<p class="en-meta">' + esc(fmtEntrega(o)) + "</p>" +
      '<p class="en-cancel">' + esc(quando ? ("Cancelado por " + (c.cancelado_por || "Ariane Faleiro") + " em " + quando) : "Cancelado pela Ariane") + "</p>" +
      '<div class="en-status">Não produzir nem entregar</div></article>';
  }
  function htmlPainel(ctx) {
    ctx = ctx || {};
    var agora = ctx.agora || new Date();
    var agrupado = agrupar(ctx.pedidos || [], ctx.cancelamentos || [], agora);
    var checks = ctx.checks || {};
    var pulsos = pulsosUrgentes(agrupado, checks, agora);
    var mapa = mapaCancelados(ctx.cancelamentos);
    var h = '<div class="en-board">';
    if (ctx.erro) h += '<p class="en-aviso">' + esc(ctx.erro) + "</p>";
    if (ctx.carregando && !(ctx.pedidos && ctx.pedidos.length)) h += '<p class="en-vazio">Carregando pedidos…</p>';
    h += '<div class="en-cols">';
    agrupado.cols.forEach(function (bloco) {
      h += '<section class="en-col en-col-' + bloco.col.id + '"><header class="en-col-h"><span>' + esc(bloco.col.nome) + '</span><b>' + bloco.lista.length + "</b></header>";
      if (bloco.col.nota) h += '<p class="en-col-nota">' + esc(bloco.col.nota) + "</p>";
      h += '<div class="en-cards">';
      if (!bloco.lista.length) h += '<p class="en-vazio">Nenhum pedido</p>';
      bloco.lista.forEach(function (o, i) {
        h += htmlCard(o, bloco.col, { agora: agora, checks: checks, pulsos: pulsos, next: bloco.col.id !== "entregue" && i === 0 });
      });
      h += "</div></section>";
    });
    if (agrupado.cancelados.length) {
      h += '<section class="en-col en-col-cancelado"><header class="en-col-h"><span>Pedido cancelado</span><b>' + agrupado.cancelados.length + "</b></header>";
      h += '<p class="en-col-nota">Cancelado pela Ariane. Fica no histórico.</p><div class="en-cards">';
      agrupado.cancelados.forEach(function (o) { h += htmlCancelado(o, mapa); });
      h += "</div></section>";
    }
    h += "</div></div>";
    return h;
  }

  function chavePedidos(pedidosUrl) {
    var m = /[?&]k=([^&]+)/.exec(String(pedidosUrl || ""));
    return m ? decodeURIComponent(m[1]) : PEDIDOS_KEY;
  }
  function carregarPedidos(f, chave) {
    f = f || fetch;
    return f(PEDIDOS_EXEC + "?action=list&k=" + encodeURIComponent(chave || PEDIDOS_KEY) + "&t=" + Date.now(), { cache: "no-store", redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "Erro"); return j.result || []; });
  }
  function carregarCancelamentos(f) {
    f = f || fetch;
    return f(CANCEL_URL + "/cancelamentos?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error("Erro"); return j.cancelamentos || []; });
  }
  function mudarStatus(id, status, f, chave) {
    f = f || fetch;
    return f(PEDIDOS_EXEC + "?action=setStatus&k=" + encodeURIComponent(chave || PEDIDOS_KEY) + "&id=" + encodeURIComponent(id) + "&status=" + encodeURIComponent(status) + "&t=" + Date.now(), { cache: "no-store", redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "Não salvou"); return j.result || []; });
  }

  root.GookiEntregas = {
    COLS: COLS, CHECK_KEY: CHECK_KEY, PAGAMENTOS: PAGAMENTOS,
    PEDIDOS_EXEC: PEDIDOS_EXEC, PEDIDOS_KEY: PEDIDOS_KEY, CANCEL_URL: CANCEL_URL,
    entregaDate: entregaDate, fmtEntrega: fmtEntrega, isLate: isLate, deliveredAt: deliveredAt,
    itensTxt: itensTxt, ehCancelado: ehCancelado, pagamentoDe: pagamentoDe, rotuloPagamento: rotuloPagamento,
    nivelPagamento: nivelPagamento, lerChecks: lerChecks, salvarChecks: salvarChecks, checkDe: checkDe,
    marcarCheck: marcarCheck, checklistCompleto: checklistCompleto, agrupar: agrupar, pulsosUrgentes: pulsosUrgentes,
    htmlPainel: htmlPainel, htmlCard: htmlCard, chavePedidos: chavePedidos,
    carregarPedidos: carregarPedidos, carregarCancelamentos: carregarCancelamentos, mudarStatus: mudarStatus
  };

  if (typeof document === "undefined") return;

  var estado = { pedidos: [], cancelamentos: [], checks: {}, erro: "", carregando: true, chave: PEDIDOS_KEY, k: "" };
  function $(id) { return document.getElementById(id); }
  function net(ok) {
    var n = $("net");
    if (!n) return;
    n.textContent = ok ? "Online" : "Sem conexão";
    n.className = ok ? "en-net" : "en-net off";
  }
  function toast(t) {
    var d = $("toast");
    if (!d) return;
    d.textContent = t;
    d.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { d.hidden = true; }, 5000);
  }
  function render() {
    var box = $("board");
    if (!box) return;
    box.innerHTML = htmlPainel({
      pedidos: estado.pedidos, cancelamentos: estado.cancelamentos, checks: estado.checks,
      erro: estado.erro, carregando: estado.carregando, agora: new Date()
    });
  }
  function atualizar() {
    estado.carregando = true;
    return Promise.all([
      carregarPedidos(fetch, estado.chave).then(function (l) { estado.pedidos = l; estado.erro = ""; net(true); }, function () {
        estado.erro = "Não consegui ler os pedidos agora. Tente de novo.";
        net(false);
      }),
      carregarCancelamentos(fetch).then(function (l) { estado.cancelamentos = l; }, function () {})
    ]).then(function () {
      estado.carregando = false;
      render();
    });
  }
  function previewPedidos() {
    return [
      { id: "prev-1", cliente: "Iara Lima", itens: [{ nome: "Kit mini coxinha de frango 20 un", qtd: 1 }, { nome: "Chocotone 200g", qtd: 4 }], entrega: "2026-12-24T10:00", forma: "Retirada", status: "pronto" },
      { id: "prev-2", cliente: "Marcia", itens: [{ nome: "Kit mini pastel 20 un", qtd: 1 }, { nome: "Panetone 200 g", qtd: 2 }], entrega: "2026-12-24T12:00", forma: "Retirada", status: "pronto" },
      { id: "prev-3", cliente: "Poke Paseo", itens: [{ nome: "Brownie Funcional sem açúcar refinado", qtd: 30 }], entrega: "2026-12-26T12:00", forma: "Motoboy", status: "producao" },
      { id: "prev-4", cliente: "Helena Bomtorin", itens: [{ nome: "Cookie de baunilha assado", qtd: 10 }], entrega: "2026-12-25T16:00", forma: "Retirada", status: "recebido" }
    ];
  }
  function start() {
    var qs = new URLSearchParams(location.search);
    estado.k = qs.get("k") || "";
    estado.checks = lerChecks(localStorage);
    if (qs.get("preview") === "1") {
      estado.pedidos = previewPedidos();
      estado.carregando = false;
      estado.checks = marcarCheck(estado.checks, "prev-4", "pagamento", "pendente");
      net(true);
      render();
      var aviso = $("prevAviso");
      if (aviso) aviso.hidden = false;
      return;
    }
    if (!estado.k) {
      $("board").innerHTML = '<p class="en-aviso">Link inválido. Peça o link atualizado para a Ariane.</p>';
      return;
    }
    var EXEC = (root.APP_GOOKI_CONFIG && root.APP_GOOKI_CONFIG.exec) || "";
    function seguir() {
      atualizar();
      setInterval(atualizar, 15000);
    }
    if (!EXEC) { seguir(); return; }
    fetch(EXEC + "?action=hello&k=" + encodeURIComponent(estado.k), { cache: "no-store", redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.ok && j.result && j.result.pedidosUrl) estado.chave = chavePedidos(j.result.pedidosUrl);
        seguir();
      }, function () { seguir(); });
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-act]");
    if (!t) return;
    var a = t.getAttribute("data-act"), id = t.getAttribute("data-id");
    if (a === "check") {
      var campo = t.getAttribute("data-campo");
      var atual = checkDe(estado.checks, id);
      estado.checks = marcarCheck(estado.checks, id, campo, !atual[campo]);
      salvarChecks(localStorage, estado.checks);
      render();
      return;
    }
    if (a === "pag") {
      estado.checks = marcarCheck(estado.checks, id, "pagamento", t.getAttribute("data-qual"));
      salvarChecks(localStorage, estado.checks);
      render();
      return;
    }
    if (a === "avanca" || a === "volta") {
      var to = t.getAttribute("data-to");
      var o = (estado.pedidos || []).filter(function (x) { return String(x.id) === String(id); })[0];
      if (!o) return;
      if (ehCancelado(o, mapaCancelados(estado.cancelamentos))) { toast("Pedido cancelado pela Ariane. Não produzir nem entregar."); return; }
      var prev = o.status;
      o.status = to;
      if (to === "entregue") o.entregueEm = new Date().toISOString();
      render();
      if (new URLSearchParams(location.search).get("preview") === "1") return;
      mudarStatus(id, to, fetch, estado.chave).then(function (lista) {
        if (Array.isArray(lista) && lista.length) estado.pedidos = lista;
        render();
      }, function (e) {
        o.status = prev;
        render();
        toast("Não salvou: " + ((e && e.message) || "tente de novo."));
      });
    }
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})(typeof window !== "undefined" ? window : globalThis);
