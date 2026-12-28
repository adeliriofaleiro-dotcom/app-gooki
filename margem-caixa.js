/* Margem & Caixa — Gestão da Ariane.
   Faturamento vem da Biblioteca de NFs. Custos padrão são editáveis e ficam
   marcados para a Ariane preencher da ficha técnica. Nada de histórico inventado. */
(function (root) {
  "use strict";

  var STORE_KEY = "gooki_margem_caixa_v1";
  var META_DEZ = 36000;
  var META_ANO_2027 = 1000000;
  var META_MES_2027 = Math.round((META_ANO_2027 / 12) * 100) / 100;
  var DESPESAS_LUCRO_REF = 33900.59;
  var PRECO_B2B_120 = 24.9;

  var PRODUTOS = [
    { id: "panetone-120", nome: "Panetone 120 g", unidade: "un", precoB2B: PRECO_B2B_120, precoVarejo: null, custo: 12, custoPadrao: true, fontePreco: "NF e consenso: R$ 24,90 na cliente NutriMaster" },
    { id: "chocotone-120", nome: "Chocotone 120 g", unidade: "un", precoB2B: PRECO_B2B_120, precoVarejo: null, custo: 12.5, custoPadrao: true, fontePreco: "NF e consenso: R$ 24,90 na cliente NutriMaster" },
    { id: "panetone-200", nome: "Panetone 200 g", unidade: "un", precoB2B: null, precoVarejo: null, custo: 16, custoPadrao: true, fontePreco: "A preencher" },
    { id: "chocotone-200", nome: "Chocotone 200 g", unidade: "un", precoB2B: null, precoVarejo: null, custo: 16.5, custoPadrao: true, fontePreco: "A preencher" },
    { id: "pao", nome: "Pão Multigrãos sem açúcar refinado", unidade: "un", precoB2B: null, precoVarejo: null, custo: 6, custoPadrao: true, fontePreco: "A preencher" },
    { id: "brownie", nome: "Brownie Funcional sem açúcar refinado", unidade: "un", precoB2B: null, precoVarejo: null, custo: 4.5, custoPadrao: true, fontePreco: "A preencher" },
    { id: "coxinha", nome: "Kit mini coxinha 20 un", unidade: "kit", precoB2B: null, precoVarejo: null, custo: 18, custoPadrao: true, fontePreco: "A preencher" },
    { id: "pastel", nome: "Kit mini pastel 20 un", unidade: "kit", precoB2B: null, precoVarejo: null, custo: 17, custoPadrao: true, fontePreco: "A preencher" },
    { id: "cuca", nome: "Cuca de banana", unidade: "un", precoB2B: null, precoVarejo: null, custo: 9, custoPadrao: true, fontePreco: "A preencher" }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function moeda(n) {
    if (n == null || n === "" || !isFinite(Number(n))) return "A preencher";
    var v = Math.round(Number(n) * 100) / 100, neg = v < 0, cents, inteiro, s;
    v = Math.abs(v);
    inteiro = Math.floor(v + 1e-8);
    cents = Math.round((v - inteiro) * 100);
    if (cents === 100) { inteiro += 1; cents = 0; }
    s = String(inteiro).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "-" : "") + "R$ " + s + "," + (cents < 10 ? "0" : "") + cents;
  }
  function parseValor(s) {
    s = String(s == null ? "" : s).trim().replace(/\s/g, "").replace(/^R\$/i, "");
    if (!s) return null;
    if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    var n = Number(s);
    if (!isFinite(n) || n < 0) return null;
    return Math.round(n * 100) / 100;
  }
  function pct(n) {
    if (n == null || !isFinite(n)) return "A preencher";
    return (Math.round(n * 10) / 10).toString().replace(".", ",") + "%";
  }
  function campoNum(n) {
    if (n == null || n === "" || !isFinite(Number(n))) return "";
    return (Math.round(Number(n) * 100) / 100).toFixed(2).replace(".", ",");
  }
  function bib() { return root.GookiNFBiblioteca || null; }
  function notasDoMes(mes) {
    var B = bib();
    if (!B) return [];
    return (B.NOTAS || []).filter(function (n) { return n.mes === mes; });
  }
  function faturamentoMes(mes) {
    var lista = notasDoMes(mes);
    var ativas = lista.filter(function (n) { return n.status !== "cancelada"; });
    var canceladas = lista.filter(function (n) { return n.status === "cancelada"; });
    var valor = ativas.reduce(function (s, n) { return s + Number(n.valor || 0); }, 0);
    valor = Math.round(valor * 100) / 100;
    var B = bib();
    return {
      mes: mes,
      total: lista.length,
      ativas: ativas.length,
      canceladas: canceladas.length,
      valor: valor,
      atualizado: B ? B.UPDATED_AT : "",
      fonte: "Biblioteca de NFs"
    };
  }
  function metaDezembro() {
    var fat = faturamentoMes("2026-12");
    var falta = Math.round((META_DEZ - fat.valor) * 100) / 100;
    return {
      faturamento: fat,
      meta: META_DEZ,
      falta: falta > 0 ? falta : 0,
      pct: META_DEZ ? Math.round(fat.valor / META_DEZ * 1000) / 10 : 0,
      bateu: fat.valor >= META_DEZ
    };
  }
  function vazio() {
    var produtos = {};
    PRODUTOS.forEach(function (p) {
      produtos[p.id] = {
        custo: p.custo,
        custoPadrao: true,
        precoB2B: p.precoB2B,
        precoVarejo: p.precoVarejo
      };
    });
    return {
      canal: "b2b",
      produtoId: "panetone-120",
      produtos: produtos,
      despesasFixas: DESPESAS_LUCRO_REF,
      despesasFonte: "Consenso Lucra Gooki 17/12/2026: despesas previstas R$ 33.900,59",
      reserva: null,
      caixaReal: null,
      cenarioMensal: null
    };
  }
  function normalizar(store) {
    var base = vazio(), s = store && typeof store === "object" ? store : {};
    var out = {
      canal: s.canal === "varejo" ? "varejo" : "b2b",
      produtoId: base.produtos[s.produtoId] ? s.produtoId : base.produtoId,
      produtos: {},
      despesasFixas: s.despesasFixas == null || s.despesasFixas === "" ? base.despesasFixas : Number(s.despesasFixas),
      despesasFonte: s.despesasFonte || base.despesasFonte,
      reserva: s.reserva == null || s.reserva === "" ? null : Number(s.reserva),
      caixaReal: s.caixaReal == null || s.caixaReal === "" ? null : Number(s.caixaReal),
      cenarioMensal: s.cenarioMensal == null || s.cenarioMensal === "" ? null : Number(s.cenarioMensal)
    };
    PRODUTOS.forEach(function (p) {
      var cur = (s.produtos && s.produtos[p.id]) || {};
      out.produtos[p.id] = {
        custo: cur.custo == null || cur.custo === "" ? p.custo : Number(cur.custo),
        custoPadrao: cur.custoPadrao !== false && (cur.custo == null || Number(cur.custo) === p.custo),
        precoB2B: cur.precoB2B == null || cur.precoB2B === "" ? p.precoB2B : Number(cur.precoB2B),
        precoVarejo: cur.precoVarejo == null || cur.precoVarejo === "" ? p.precoVarejo : Number(cur.precoVarejo)
      };
      if (cur.custoPadrao === false) out.produtos[p.id].custoPadrao = false;
    });
    if (!isFinite(out.despesasFixas) || out.despesasFixas < 0) out.despesasFixas = base.despesasFixas;
    return out;
  }
  function lerStore(storage) {
    try { return normalizar(JSON.parse((storage || root.localStorage).getItem(STORE_KEY) || "null")); }
    catch (e) { return vazio(); }
  }
  function salvarStore(storage, store) {
    var limpo = normalizar(store);
    try { (storage || root.localStorage).setItem(STORE_KEY, JSON.stringify(limpo)); } catch (e) {}
    return limpo;
  }
  function produtoPorId(id) {
    for (var i = 0; i < PRODUTOS.length; i++) if (PRODUTOS[i].id === id) return PRODUTOS[i];
    return null;
  }
  function precoDoCanal(cfg, canal) {
    return canal === "varejo" ? cfg.precoVarejo : cfg.precoB2B;
  }
  function margemProduto(store, id, canal) {
    store = normalizar(store);
    canal = canal || store.canal;
    var p = produtoPorId(id || store.produtoId);
    var cfg = p ? store.produtos[p.id] : null;
    if (!p || !cfg) return null;
    var preco = precoDoCanal(cfg, canal);
    var custo = cfg.custo;
    var margemRs = (preco == null || custo == null || !isFinite(preco) || !isFinite(custo)) ? null : Math.round((preco - custo) * 100) / 100;
    var margemPct = (margemRs == null || !preco) ? null : Math.round((margemRs / preco) * 1000) / 10;
    var equilibrio = (margemRs == null || margemRs <= 0 || store.despesasFixas == null) ? null : Math.ceil(store.despesasFixas / margemRs);
    var apertada = margemPct != null && margemPct < 25;
    var critica = margemRs != null && margemRs <= 0;
    return {
      produto: p, cfg: cfg, canal: canal, preco: preco, custo: custo,
      margemRs: margemRs, margemPct: margemPct, equilibrio: equilibrio,
      apertada: apertada, critica: critica, custoPadrao: !!cfg.custoPadrao
    };
  }
  function listaMargens(store, canal) {
    store = normalizar(store);
    return PRODUTOS.map(function (p) { return margemProduto(store, p.id, canal || store.canal); });
  }
  function atualizarProduto(store, id, campos) {
    store = normalizar(store);
    if (!store.produtos[id]) return store;
    var cur = store.produtos[id];
    if (campos.custo != null) {
      var c = parseValor(campos.custo);
      if (c != null) { cur.custo = c; cur.custoPadrao = false; }
    }
    if (campos.precoB2B != null) {
      var b = parseValor(campos.precoB2B);
      cur.precoB2B = campos.precoB2B === "" ? null : (b == null ? cur.precoB2B : b);
    }
    if (campos.precoVarejo != null) {
      var v = parseValor(campos.precoVarejo);
      cur.precoVarejo = campos.precoVarejo === "" ? null : (v == null ? cur.precoVarejo : v);
    }
    return store;
  }
  function projecao(store) {
    store = normalizar(store);
    var dez = metaDezembro();
    var atual = store.cenarioMensal == null ? dez.faturamento.valor : store.cenarioMensal;
    var despesas = store.despesasFixas;
    var reserva = store.reserva;
    var caixa = store.caixaReal;
    var sobraAtual = Math.round((atual - despesas) * 100) / 100;
    var sobraMeta = Math.round((META_MES_2027 - despesas) * 100) / 100;
    var meses = 12;
    var anualAtual = Math.round(atual * meses * 100) / 100;
    var faltaAno = Math.round((META_ANO_2027 - anualAtual) * 100) / 100;
    return {
      dezembro: dez,
      atualMensal: atual,
      metaMensal2027: META_MES_2027,
      metaAnual2027: META_ANO_2027,
      despesas: despesas,
      reserva: reserva,
      caixaReal: caixa,
      sobraAtual: sobraAtual,
      sobraMeta: sobraMeta,
      anualNoRitmoAtual: anualAtual,
      faltaAno: faltaAno > 0 ? faltaAno : 0,
      cobreDespesas: sobraAtual >= 0
    };
  }

  function html(ctx) {
    ctx = ctx || {};
    var store = normalizar(ctx.store || vazio());
    var dez = metaDezembro();
    var m = margemProduto(store, store.produtoId, store.canal);
    var proj = projecao(store);
    var pulsoMeta = !dez.bateu;
    var h = '<section class="mc" aria-label="Margem e Caixa">';
    h += "<h2>Margem &amp; Caixa</h2>";
    h += '<p class="nota">Números de faturamento vêm da Biblioteca de NFs. Custos padrão ficam marcados para você preencher da ficha técnica. A NutriMaster é cliente.</p>';

    h += '<div class="mc-kpis">';
    h += '<button type="button" class="mc-kpi' + (pulsoMeta ? " nv-amarelo" : " nv-verde") + '" data-act="mc-det" data-qual="meta">';
    h += '<span class="mc-lab">' + (pulsoMeta ? '<i class="ponto-alerta pulso" aria-hidden="true"></i>' : "") + "Dezembro/2026 vs meta</span>";
    h += '<b>' + moeda(dez.faturamento.valor) + "</b>";
    h += "<span>Meta " + moeda(META_DEZ) + " · " + pct(dez.pct) + (dez.falta ? " · faltam " + moeda(dez.falta) : " · meta alcançada") + "</span>";
    h += '<span class="mc-fonte">' + dez.faturamento.ativas + " NFs ativas · atualizado " + esc(dez.faturamento.atualizado) + "</span></button>";
    h += '<div class="mc-kpi nv-azul"><span class="mc-lab">Ritmo rumo a 2027</span><b>' + moeda(META_MES_2027) + '</b><span>Meta mensal para R$ 1 milhão/ano</span></div>';
    h += "</div>";

    h += '<div class="mc-bloco"><h3>Simulador de margem por produto</h3>';
    h += '<p class="nota">B2B vs varejo. Toque no produto para editar custo e preço. Margem apertada fica em amarelo; prejuízo, em vermelho.</p>';
    h += '<div class="chips" role="tablist" aria-label="Canal">';
    h += '<button type="button" class="chip' + (store.canal === "b2b" ? " on" : "") + '" data-act="mc-canal" data-qual="b2b">B2B</button>';
    h += '<button type="button" class="chip' + (store.canal === "varejo" ? " on" : "") + '" data-act="mc-canal" data-qual="varejo">Varejo</button>';
    h += "</div>";
    h += '<div class="mc-lista">';
    listaMargens(store, store.canal).forEach(function (item) {
      var nv = item.critica ? "nv-vermelho" : item.apertada ? "nv-amarelo" : (item.margemRs == null ? "nv-azul" : "nv-verde");
      h += '<button type="button" class="mc-item ' + nv + (store.produtoId === item.produto.id ? " on" : "") + '" data-act="mc-prod" data-id="' + esc(item.produto.id) + '">';
      h += '<span class="mc-nome">' + esc(item.produto.nome) + "</span>";
      h += "<span>Preço " + moeda(item.preco) + " · custo " + moeda(item.custo) + (item.custoPadrao ? " · custo padrão editável" : "") + "</span>";
      h += "<b>" + (item.margemRs == null ? "A preencher" : moeda(item.margemRs) + " · " + pct(item.margemPct)) + "</b>";
      if (item.apertada) h += '<span class="mc-alerta">Margem apertada</span>';
      if (item.critica) h += '<span class="mc-alerta">Sem margem de contribuição</span>';
      h += "</button>";
    });
    h += "</div>";

    if (m) {
      h += '<div class="mc-edit">';
      h += "<p class=\"lead\">" + esc(m.produto.nome) + " · " + (store.canal === "varejo" ? "Varejo" : "B2B") + "</p>";
      if (m.custoPadrao) h += '<p class="mc-flag">Custo padrão editável — preencher da ficha técnica.</p>';
      h += '<p class="nota">' + esc(m.produto.fontePreco) + "</p>";
      h += '<label class="campo">Custo unitário<input id="mc-custo" inputmode="decimal" value="' + esc(campoNum(m.custo)) + '"></label>';
      h += '<label class="campo">Preço B2B<input id="mc-b2b" inputmode="decimal" value="' + esc(campoNum(m.cfg.precoB2B)) + '" placeholder="A preencher"></label>';
      h += '<label class="campo">Preço varejo<input id="mc-varejo" inputmode="decimal" value="' + esc(campoNum(m.cfg.precoVarejo)) + '" placeholder="A preencher"></label>';
      h += '<div class="lin"><span>Margem de contribuição</span><b>' + (m.margemRs == null ? "A preencher" : moeda(m.margemRs) + " · " + pct(m.margemPct)) + "</b></div>";
      h += '<div class="lin"><span>Ponto de equilíbrio</span><b>' + (m.equilibrio == null ? "A preencher" : m.equilibrio + " " + esc(m.produto.unidade) + (m.equilibrio === 1 ? "" : "s") + " / mês") + "</b></div>";
      h += '<button type="button" class="pill pri" data-act="mc-salvar-prod" data-id="' + esc(m.produto.id) + '">Salvar custo e preços</button>';
      h += "</div>";
    }
    h += "</div>";

    h += '<div class="mc-bloco"><h3>Projeção de caixa &amp; meta 2027</h3>';
    h += '<p class="nota">Cenário atual usa o faturamento real de dezembro/2026 da Biblioteca de NFs, salvo se você informar outro valor. Caixa real e reserva ficam a preencher até você anotar.</p>';
    h += '<div class="mc-kpis">';
    h += '<div class="mc-kpi"><span class="mc-lab">Cenário atual (mês)</span><b>' + moeda(proj.atualMensal) + "</b><span>Sobra após despesas: " + moeda(proj.sobraAtual) + "</span></div>";
    h += '<div class="mc-kpi"><span class="mc-lab">Meta mensal 2027</span><b>' + moeda(proj.metaMensal2027) + "</b><span>Sobra após despesas: " + moeda(proj.sobraMeta) + "</span></div>";
    h += "</div>";
    h += '<label class="campo">Faturamento mensal do cenário<input id="mc-cenario" inputmode="decimal" value="' + esc(campoNum(store.cenarioMensal)) + '" placeholder="' + esc(moeda(dez.faturamento.valor)) + '"></label>';
    h += '<label class="campo">Despesas fixas mensais<input id="mc-desp" inputmode="decimal" value="' + esc(campoNum(store.despesasFixas)) + '"></label>';
    h += '<p class="nota">' + esc(store.despesasFonte) + "</p>";
    h += '<label class="campo">Reserva de caixa<input id="mc-reserva" inputmode="decimal" value="' + esc(campoNum(store.reserva)) + '" placeholder="A preencher"></label>';
    h += '<label class="campo">Caixa real (Banco Inter)<input id="mc-caixa" inputmode="decimal" value="' + esc(campoNum(store.caixaReal)) + '" placeholder="A preencher"></label>';
    h += '<div class="lin"><span>No ritmo atual, o ano fecharia em</span><b>' + moeda(proj.anualNoRitmoAtual) + "</b></div>";
    h += '<div class="lin"><span>Falta para R$ 1 milhão/ano</span><b>' + moeda(proj.faltaAno) + "</b></div>";
    h += '<div class="lin"><span>Reserva anotada</span><b>' + moeda(proj.reserva) + "</b></div>";
    h += '<div class="lin"><span>Caixa real anotado</span><b>' + moeda(proj.caixaReal) + "</b></div>";
    h += '<button type="button" class="pill pri" data-act="mc-salvar-caixa">Salvar projeção</button>';
    h += "</div></section>";
    return h;
  }

  function htmlPopupMeta() {
    var dez = metaDezembro();
    var fat = dez.faturamento;
    var h = '<p class="lead">Faturamento real de dezembro/2026</p>';
    h += '<div class="lin"><span>NFs ativas</span><b>' + fat.ativas + "</b></div>";
    h += '<div class="lin"><span>NFs canceladas no mês</span><b>' + fat.canceladas + "</b></div>";
    h += '<div class="lin"><span>Total faturado</span><b>' + moeda(fat.valor) + "</b></div>";
    h += '<div class="lin"><span>Meta do mês</span><b>' + moeda(META_DEZ) + "</b></div>";
    h += '<div class="lin"><span>Falta</span><b>' + moeda(dez.falta) + "</b></div>";
    h += '<p class="nota">Fonte: Biblioteca de NFs, atualizada em ' + esc(fat.atualizado) + ". Canceladas não entram no total.</p>";
    return h;
  }

  root.GookiMargemCaixa = {
    STORE_KEY: STORE_KEY, META_DEZ: META_DEZ, META_ANO_2027: META_ANO_2027, META_MES_2027: META_MES_2027,
    DESPESAS_LUCRO_REF: DESPESAS_LUCRO_REF, PRECO_B2B_120: PRECO_B2B_120, PRODUTOS: PRODUTOS,
    moeda: moeda, parseValor: parseValor, faturamentoMes: faturamentoMes, metaDezembro: metaDezembro,
    vazio: vazio, normalizar: normalizar, lerStore: lerStore, salvarStore: salvarStore,
    margemProduto: margemProduto, listaMargens: listaMargens, atualizarProduto: atualizarProduto,
    projecao: projecao, html: html, htmlPopupMeta: htmlPopupMeta, produtoPorId: produtoPorId
  };
})(typeof window !== "undefined" ? window : globalThis);
