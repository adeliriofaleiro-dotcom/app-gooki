/* Gooki — Pedidos dos clientes no Gestão (só a Ariane).
   Lista os pedidos da planilha de pedidos (mesma API do painel da cozinha) e junta os cancelamentos
   guardados em https://pedidos-cancel.gooki.com.br. Cancelar NUNCA apaga o pedido: ele fica no histórico
   com o status "Pedido cancelado" e o registro de quem cancelou e quando.
   Só cancela quando a tela é o Gestão da Ariane (perfil "ariane") e o servidor confere a chave dela. */
(function (root) {
  "use strict";
  var CANCEL_URL = "https://pedidos-cancel.gooki.com.br";
  var PEDIDOS_EXEC = "https://script.google.com/macros/s/AKfycbxgQk31HbV_E6fc6Ldl3mjHWRLzOANIelYwfl35gKe9ZR702TQFNluqBTXtvz3Bs8URXQ/exec";
  var PEDIDOS_KEY = "VROapo6G6XRgLhs6n7trUpNS"; // chave do painel de pedidos (a mesma que já vai no link "Pedidos")
  var STATUS = { recebido: "Recebido", producao: "Em produção", pronto: "Pronto", entregue: "Entregue", cancelado: "Pedido cancelado" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function p2(n) { return ("0" + n).slice(-2); }

  function formatarBahia(iso) {
    var d = iso ? new Date(iso) : null;
    if (!d || isNaN(d)) return "";
    try {
      var p = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Bahia", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
      var g = function (t) { var x = p.filter(function (y) { return y.type === t; })[0]; return x ? x.value : ""; };
      var hh = g("hour") === "24" ? "00" : g("hour");
      return g("day") + "/" + g("month") + "/" + g("year") + " " + hh + ":" + g("minute");
    } catch (e) {
      var b = new Date(d.getTime() - 3 * 3600000);
      return p2(b.getUTCDate()) + "/" + p2(b.getUTCMonth() + 1) + "/" + b.getUTCFullYear() + " " + p2(b.getUTCHours()) + ":" + p2(b.getUTCMinutes());
    }
  }
  function partesBR(br) { var m = String(br || "").match(/^(\d{2}\/\d{2}\/\d{4})\s+(\d{2}:\d{2})/); return m ? { data: m[1], hora: m[2] } : null; }

  function mapaCancelados(lista) {
    var m = {};
    (lista || []).forEach(function (c) { if (c && c.id) m[String(c.id)] = c; });
    return m;
  }
  function ehCancelado(o, mapa) { return !!(o && (o.status === "cancelado" || (mapa && mapa[String(o.id)]))); }

  /** Junta pedidos + cancelamentos. Pedido cancelado continua na lista, com status "cancelado". */
  function juntar(pedidos, cancelamentos) {
    var mapa = mapaCancelados(cancelamentos);
    return (pedidos || []).map(function (o) {
      var c = mapa[String(o.id)];
      var novo = {};
      for (var k in o) novo[k] = o[k];
      novo.status_original = o.status;
      if (c || o.status === "cancelado") {
        novo.status = "cancelado";
        novo.cancelado_por = (c && c.cancelado_por) || o.cancelado_por || "Ariane Faleiro";
        novo.cancelado_em = (c && c.cancelado_em) || o.cancelado_em || "";
        novo.cancelado_em_br = (c && c.cancelado_em_br) || formatarBahia(novo.cancelado_em);
        novo.motivo_cancelamento = (c && c.motivo_cancelamento) || o.motivo_cancelamento || "";
        novo.historico = (c && Array.isArray(c.historico) && c.historico.length) ? c.historico : (Array.isArray(o.historico) ? o.historico : []);
      } else {
        novo.historico = Array.isArray(o.historico) ? o.historico : [];
      }
      return novo;
    });
  }

  function rotuloStatus(s) { return STATUS[s] || String(s || ""); }

  function textoCancelamento(o) {
    var p = partesBR(o.cancelado_em_br || formatarBahia(o.cancelado_em));
    if (!p) return "Cancelado por " + (o.cancelado_por || "Ariane Faleiro");
    return "Cancelado por " + (o.cancelado_por || "Ariane Faleiro") + " em " + p.data + " às " + p.hora;
  }

  /** Totais: cancelados não entram nos pedidos ativos nem na produção. */
  function totais(lista) {
    var t = { ativos: 0, cancelados: 0, total: 0, recebido: 0, producao: 0, pronto: 0, entregue: 0 };
    (lista || []).forEach(function (o) {
      t.total++;
      if (o.status === "cancelado") { t.cancelados++; return; }
      t.ativos++;
      if (t[o.status] != null) t[o.status]++;
    });
    return t;
  }

  function filtrar(lista, filtro) {
    lista = lista || [];
    if (filtro === "historico") return lista.slice();
    if (filtro === "cancelados") return lista.filter(function (o) { return o.status === "cancelado"; });
    return lista.filter(function (o) { return o.status !== "cancelado"; });
  }

  /** Regra de permissão: só o Gestão da Ariane (perfil ariane, sem perfil=cozinha) mostra/executa o cancelamento. */
  function podeCancelar(ctx) {
    ctx = ctx || {};
    if (ctx.perfil !== "ariane") return false;
    if (ctx.cozinha) return false;
    if (ctx.tela && ctx.tela !== "gestao") return false;
    return true;
  }

  function podeCancelarPedido(o, ctx) {
    return podeCancelar(ctx) && !!o && o.status !== "cancelado";
  }

  /** Monta o registro local do cancelamento (o servidor grava o oficial). */
  function registroCancelamento(id, motivo, agora) {
    var d = agora || new Date();
    var iso = d.toISOString(), br = formatarBahia(iso);
    motivo = String(motivo || "").trim().slice(0, 300);
    return {
      id: String(id), status: "cancelado", status_label: "Pedido cancelado", cancelado_por: "Ariane Faleiro",
      cancelado_em: iso, cancelado_em_br: br, motivo_cancelamento: motivo,
      historico: [{ evento: "cancelado", status: "cancelado", por: "Ariane Faleiro", em: iso, em_br: br, motivo: motivo }]
    };
  }

  /** Cancela: bloqueia quem não é a Ariane ANTES de chamar o servidor. Não apaga nada. */
  function cancelar(id, motivo, ctx, enviar) {
    if (!podeCancelar(ctx)) {
      var e = new Error("Só a Ariane pode cancelar pedidos.");
      e.code = "ROLE";
      return Promise.reject(e);
    }
    if (!id) return Promise.reject(new Error("Pedido inválido."));
    return enviar(String(id), String(motivo || "").trim().slice(0, 300));
  }

  function entregaTxt(o) {
    if (!o.entrega) return "Entrega: sem data";
    var m = String(o.entrega).split(/[-T:]/);
    return "Entrega: " + m[2] + "/" + m[1] + (o.semHora ? "" : " · " + m[3] + ":" + m[4]);
  }
  function itensTxt(o) {
    return (o.itens || []).map(function (i) { return esc(i.nome) + (i.qtd ? " × " + esc(i.qtd) : ""); }).join(", ");
  }
  function ordemEntrega(a, b) { return String(a.entrega || "9999").localeCompare(String(b.entrega || "9999")); }

  function selo(o) {
    if (o.status === "cancelado") return '<span class="pc-selo pc-selo-cancelado"><i class="pc-ponto" aria-hidden="true"></i>Pedido cancelado</span>';
    var cls = o.status === "entregue" ? "pc-selo-ok" : o.status === "pronto" ? "pc-selo-ok" : "pc-selo-info";
    return '<span class="pc-selo ' + cls + '">' + esc(rotuloStatus(o.status)) + "</span>";
  }

  function cartao(o, ctx) {
    var canc = o.status === "cancelado";
    var h = '<article class="pc-card' + (canc ? " pc-cancelado" : "") + '" data-act="pc-ver" data-id="' + esc(o.id) + '" role="button" tabindex="0">';
    h += '<div class="pc-topo"><strong class="pc-nome">' + esc(o.cliente || "Sem nome") + "</strong>" + selo(o) + "</div>";
    h += '<p class="pc-itens">' + itensTxt(o) + "</p>";
    h += '<p class="pc-meta">' + esc(entregaTxt(o)) + (o.forma ? " · " + esc(o.forma) : "") + "</p>";
    if (canc) h += '<p class="pc-meta pc-quando">' + esc(textoCancelamento(o)) + "</p>";
    if (podeCancelarPedido(o, ctx)) h += '<button type="button" class="pc-btn pc-btn-cancelar" data-act="pc-cancelar" data-id="' + esc(o.id) + '">Cancelar pedido</button>';
    return h + "</article>";
  }

  function chip(filtro, atual, nome, n) {
    return '<button type="button" class="pill pc-chip' + (filtro === atual ? " on" : "") + '" data-act="pc-filtro" data-qual="' + filtro + '" aria-pressed="' + (filtro === atual) + '">' + nome + " (" + n + ")</button>";
  }

  /** HTML da parte Pedidos dentro de Operação. ctx: { perfil, pedidosCli, cancelamentos, filtroPed, erroPed, carregandoPed } */
  function html(ctx) {
    ctx = ctx || {};
    var ariane = podeCancelar(ctx);
    var h = '<section class="pc" aria-label="Pedidos dos clientes">';
    h += '<div class="pc-cab"><h2 class="pc-titulo">Pedidos dos clientes</h2>';
    if (ctx.pedidosUrl) h += '<a class="pill" href="' + esc(ctx.pedidosUrl) + '" target="_blank" rel="noopener noreferrer">Abrir painel da cozinha</a>';
    h += "</div>";
    if (ctx.erroPed) h += '<p class="pc-aviso">' + esc(ctx.erroPed) + "</p>";
    if (!ctx.pedidosCli) return h + '<p class="pc-meta">' + (ctx.carregandoPed ? "Carregando pedidos…" : "") + "</p></section>";
    var lista = juntar(ctx.pedidosCli, ctx.cancelamentos).sort(ordemEntrega);
    var t = totais(lista);
    var filtro = ctx.filtroPed || "ativos";
    h += '<div class="pc-kpis"><div class="pc-kpi"><b>' + t.ativos + '</b><span>ativos</span></div>' +
      '<div class="pc-kpi"><b>' + (t.recebido + t.producao + t.pronto) + '</b><span>a produzir ou entregar</span></div>' +
      '<div class="pc-kpi pc-kpi-cancel"><b>' + t.cancelados + '</b><span>cancelados</span></div></div>';
    h += '<div class="chips" role="group" aria-label="Mostrar">' + chip("ativos", filtro, "Ativos", t.ativos) + chip("cancelados", filtro, "Cancelados", t.cancelados) + chip("historico", filtro, "Histórico completo", t.total) + "</div>";
    var vis = filtrar(lista, filtro);
    if (!vis.length) h += '<p class="pc-meta">' + (filtro === "cancelados" ? "Nenhum pedido cancelado." : "Nenhum pedido aqui.") + "</p>";
    h += '<div class="pc-lista">' + vis.map(function (o) { return cartao(o, ctx); }).join("") + "</div>";
    if (ariane) h += '<p class="pc-nota">Só você pode cancelar pedidos. O pedido cancelado não é apagado: fica no histórico com data, hora e motivo.</p>';
    return h + "</section>";
  }

  function achar(ctx, id) {
    return juntar(ctx.pedidosCli || [], ctx.cancelamentos).filter(function (o) { return String(o.id) === String(id); })[0] || null;
  }

  function htmlDetalhe(o, ctx) {
    if (!o) return '<p class="pc-meta">Pedido não encontrado.</p>';
    var h = '<div class="pc-det">' + selo(o);
    h += '<p class="pc-itens">' + itensTxt(o) + "</p>";
    h += '<p class="pc-meta">' + esc(entregaTxt(o)) + (o.forma ? " · " + esc(o.forma) : "") + "</p>";
    if (o.contato) h += '<p class="pc-meta">' + esc(o.contato) + "</p>";
    if (o.status === "cancelado") {
      h += '<div class="pc-registro"><strong>' + esc(textoCancelamento(o)) + "</strong>";
      if (o.motivo_cancelamento) h += "<span>Motivo: " + esc(o.motivo_cancelamento) + "</span>";
      h += "<span>Antes do cancelamento: " + esc(rotuloStatus(o.status_original)) + "</span></div>";
    }
    var hist = o.historico || [];
    if (hist.length) {
      h += '<p class="pc-meta"><b>Histórico</b></p><ul class="pc-hist">';
      hist.forEach(function (x) {
        var p = partesBR(x.em_br || formatarBahia(x.em));
        h += "<li>" + esc(x.evento === "cancelado" ? "Pedido cancelado" : x.evento) + " por " + esc(x.por || "") + (p ? " em " + p.data + " às " + p.hora : "") + (x.motivo ? " · " + esc(x.motivo) : "") + "</li>";
      });
      h += "</ul>";
    }
    if (podeCancelarPedido(o, ctx)) h += '<button type="button" class="pc-btn pc-btn-cancelar" data-act="pc-cancelar" data-id="' + esc(o.id) + '">Cancelar pedido</button>';
    return h + "</div>";
  }

  function htmlConfirmar(o) {
    if (!o) return '<p class="pc-meta">Pedido não encontrado.</p>';
    return '<div class="pc-det"><p class="pc-pergunta">Cancelar o pedido de <strong>' + esc(o.cliente || "") + "</strong>?</p>" +
      '<p class="pc-itens">' + itensTxt(o) + "</p>" +
      '<p class="pc-meta">O pedido não será apagado. Ele fica no histórico como <b>Pedido cancelado</b> e a cozinha vê o aviso em vermelho.</p>' +
      '<label class="pc-label" for="pcMotivo">Motivo (opcional)</label>' +
      '<textarea id="pcMotivo" class="pc-motivo" rows="2" maxlength="300" placeholder="Ex.: cliente desistiu"></textarea>' +
      '<p class="pc-erro oculto" id="pcErro" role="alert"></p>' +
      '<div class="pc-acoes"><button type="button" class="pc-btn" data-act="pc-voltar">Voltar</button>' +
      '<button type="button" class="pc-btn pc-btn-cancelar" data-act="pc-confirmar" data-id="' + esc(o.id) + '">Confirmar cancelamento</button></div></div>';
  }

  function carregarPedidos(f) {
    f = f || fetch;
    return f(PEDIDOS_EXEC + "?action=list&k=" + encodeURIComponent(PEDIDOS_KEY) + "&t=" + Date.now(), { cache: "no-store", redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "Erro"); return j.result || []; });
  }
  function carregarCancelamentos(f) {
    f = f || fetch;
    return f(CANCEL_URL + "/cancelamentos?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error("Erro"); return j.cancelamentos || []; });
  }
  function enviarCancelamento(chaveAriane, f) {
    f = f || fetch;
    return function (id, motivo) {
      return f(CANCEL_URL + "/cancelamentos", {
        method: "POST", cache: "no-store",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + chaveAriane },
        body: JSON.stringify({ id: id, motivo: motivo })
      }).then(function (r) { return r.json().then(function (j) { if (!r.ok || !j || !j.ok) { var e = new Error((j && j.error) || "Não salvou."); e.code = j && j.code; throw e; } return j; }); });
    };
  }

  root.GookiPedidosClientes = {
    CANCEL_URL: CANCEL_URL, STATUS: STATUS,
    formatarBahia: formatarBahia, juntar: juntar, totais: totais, filtrar: filtrar, ehCancelado: ehCancelado,
    podeCancelar: podeCancelar, podeCancelarPedido: podeCancelarPedido, registroCancelamento: registroCancelamento,
    cancelar: cancelar, textoCancelamento: textoCancelamento, rotuloStatus: rotuloStatus,
    html: html, htmlDetalhe: htmlDetalhe, htmlConfirmar: htmlConfirmar, achar: achar,
    carregarPedidos: carregarPedidos, carregarCancelamentos: carregarCancelamentos, enviarCancelamento: enviarCancelamento
  };
})(typeof window !== "undefined" ? window : global);
