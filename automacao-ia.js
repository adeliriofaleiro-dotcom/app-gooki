/* Automação com IA para Pequenos Negócios — Plano PDCA.
   CHECK, ACT e cronograma ficam neste celular. A calculadora não envia dados. */
(function (root) {
  "use strict";

  var STORE_KEY = "gooki_auto_pdca_v1";
  var ABAS = [
    { id: "plan", nome: "PLAN" },
    { id: "do", nome: "DO" },
    { id: "check", nome: "CHECK" },
    { id: "act", nome: "ACT" }
  ];

  function D() { return root.GookiAutoDados; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function milhar(n) {
    if (n == null || !isFinite(Number(n))) return "—";
    var v = Math.round(Number(n));
    var neg = v < 0;
    var s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "−" : "") + s;
  }
  function moeda(n) {
    if (n == null || n === "" || !isFinite(Number(n))) return "A preencher";
    var v = Math.round(Number(n) * 100) / 100, neg = v < 0, cents, inteiro, s;
    v = Math.abs(v);
    inteiro = Math.floor(v + 1e-8);
    cents = Math.round((v - inteiro) * 100);
    if (cents === 100) { inteiro += 1; cents = 0; }
    s = String(inteiro).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "−" : "") + "R$ " + s + "," + (cents < 10 ? "0" : "") + cents;
  }
  function parseNum(s) {
    s = String(s == null ? "" : s).trim().replace(/\s/g, "").replace(/^R\$/i, "").replace("%", "");
    if (!s) return null;
    if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
    var n = Number(s);
    return isFinite(n) ? n : null;
  }
  function fontesDe(ids) {
    var F = D().FONTES, out = [], i, f;
    for (i = 0; i < (ids || []).length; i++) {
      f = F[ids[i]];
      if (f) out.push(f);
    }
    return out;
  }
  function htmlFontes(ids) {
    var lista = fontesDe(ids), h = "", i;
    if (!lista.length) return "";
    h += '<div class="fontes-lista"><span class="fontes-tt">Fontes</span>';
    for (i = 0; i < lista.length; i++) {
      h += '<a href="' + esc(lista[i].url) + '" target="_blank" rel="noopener noreferrer">' + esc(lista[i].nome) + " ↗</a>";
    }
    return h + "</div>";
  }
  function vazio() {
    return { check: {}, act: {}, futuro: {}, calc: { preco: "497", implantacao: "0", churn: "0", novos: "" } };
  }
  function normalizar(j) {
    var b = vazio(), k;
    if (!j || typeof j !== "object") return b;
    if (j.check && typeof j.check === "object") b.check = j.check;
    if (j.act && typeof j.act === "object") b.act = j.act;
    if (j.futuro && typeof j.futuro === "object") b.futuro = j.futuro;
    if (j.calc && typeof j.calc === "object") {
      for (k in b.calc) if (Object.prototype.hasOwnProperty.call(j.calc, k)) b.calc[k] = String(j.calc[k] == null ? "" : j.calc[k]);
    }
    return b;
  }
  function lerStore(storage) {
    try { return normalizar(JSON.parse((storage || {}).getItem ? storage.getItem(STORE_KEY) || "null" : "null")); }
    catch (e) { return vazio(); }
  }
  function salvarStore(storage, store) {
    var limpo = normalizar(store);
    try { storage.setItem(STORE_KEY, JSON.stringify(limpo)); } catch (e) {}
    return limpo;
  }

  /* Mês a mês: aplica churn na base, soma os novos, fatura mensalidade da base
     e implantação só dos novos. Para no primeiro mês com faturamento ≥ R$ 100 mil. */
  function calcular(entrada) {
    var preco = parseNum(entrada && entrada.preco);
    var impl = parseNum(entrada && entrada.implantacao);
    var churn = parseNum(entrada && entrada.churn);
    var novos = parseNum(entrada && entrada.novos);
    var meta = D().NUMEROS.meta;
    if (preco == null || impl == null || churn == null || novos == null) {
      return { ok: false, erro: "Preencha preço, implantação, churn e novos clientes por mês." };
    }
    if (preco < 0 || impl < 0 || churn < 0 || churn > 100 || !(novos > 0)) {
      return { ok: false, erro: "Novos clientes precisa ser maior que zero. Churn fica entre 0 e 100." };
    }
    if (preco === 0 && impl === 0) return { ok: false, erro: "Informe preço ou implantação." };
    var churnFrac = churn / 100;
    var ativos = 0, mes, fat, hist = [];
    for (mes = 1; mes <= 120; mes++) {
      ativos = ativos * (1 - churnFrac) + novos;
      fat = ativos * preco + novos * impl;
      hist.push({ mes: mes, ativos: ativos, fat: fat });
      if (fat >= meta) {
        return { ok: true, meses: mes, ativos: ativos, fat: fat, meta: meta, hist: hist };
      }
    }
    return { ok: true, meses: null, ativos: ativos, fat: fat, meta: meta, hist: hist, erro: "Em 120 meses a meta não fecha com esses números." };
  }

  function pulsosPlan() { return ["meta", "hipoteses"]; }
  function nivelAderencia(a) {
    if (a === "alta") return "verde";
    if (a === "media") return "amarelo";
    if (a === "baixa") return "vermelho";
    return "azul";
  }
  function rotuloAderencia(a) {
    if (a === "alta") return "Alta";
    if (a === "media") return "Média";
    if (a === "baixa") return "Baixa";
    return "Sem dado";
  }

  function htmlAbas(ativa) {
    return ABAS.map(function (a) {
      var on = ativa === a.id;
      return '<button type="button" class="aba' + (on ? " on" : "") + '" data-act="aba" data-qual="' + a.id + '" role="tab" aria-selected="' + (on ? "true" : "false") + '">' + a.nome + "</button>";
    }).join("");
  }
  function kpi(id, titulo, valor, sub, nivel, pulsa) {
    return '<button type="button" class="tcard nv-' + esc(nivel || "azul") + '" data-act="pop" data-id="' + esc(id) + '">' +
      '<span class="tt">' + (pulsa ? '<span class="ponto-alerta pulso" aria-hidden="true"></span>' : "") + esc(titulo) + "</span>" +
      '<span class="grande">' + esc(valor) + "</span>" +
      '<span class="linha">' + esc(sub) + "</span></button>";
  }

  function barrasAdocao() {
    var itens = [
      { nome: "EPP", pct: 61 },
      { nome: "Microempresa", pct: 58 },
      { nome: "Pequenos negócios", pct: 52 },
      { nome: "MEI", pct: 47 },
      { nome: "Cetic 10–49", pct: 15 }
    ];
    var h = '<div class="faixas"><p class="faixas-tt">Uso de IA</p>', i;
    for (i = 0; i < itens.length; i++) {
      h += '<div class="faixa-item"><div class="faixa-top"><span>' + esc(itens[i].nome) + "</span><b>" + itens[i].pct + "%</b></div>";
      h += '<div class="trilho" aria-hidden="true"><i style="width:' + itens[i].pct + '%;background:' + (itens[i].pct >= 50 ? "#F58444" : "#F2B140") + '"></i></div></div>';
    }
    return h + '<p class="faixa-det">Sebrae/Meta 2026 e Cetic.br 2025. Universos diferentes. Toque nos cards de adoção.</p></div>';
  }

  function htmlPlan() {
    var n = D().NUMEROS, h = "";
    h += '<section><h2>PLAN · mercado e meta</h2>';
    h += '<p class="nota">Proposta: ' + esc(D().PROPOSTA) + ". Toque para o detalhe e as fontes. Pesquisa de " + esc(D().DATA_PLANO) + ".</p>";
    h += '<div class="quatro">';
    h += kpi("meta", "Meta mensal", "R$ 100 mil", "Faturamento bruto · cenários", "amarelo", true);
    h += kpi("sebrae", "Pequenos negócios", "24,6 mi", "Sebrae · 56% MEI", "azul", false);
    h += kpi("ia52", "Usaram IA", "52%", "Sebrae/Meta 2026", "verde", false);
    h += kpi("c197", "A R$ 197", "508", "Clientes ativos para a meta", "amarelo", false);
    h += "</div>";
    h += barrasAdocao();
    h += '<h3 class="sub-sec">Cenários da meta</h3>';
    h += '<div class="grade">';
    h += '<button type="button" class="scard nv-amarelo" data-act="pop" data-id="c197"><span class="selo swot">R$ 197/mês</span><span class="tt">508 clientes ativos</span><span class="sub">0,028% dos serviços profissionais</span></button>';
    h += '<button type="button" class="scard nv-amarelo" data-act="pop" data-id="c497"><span class="selo swot">R$ 497/mês</span><span class="tt">202 clientes ativos</span><span class="sub">0,011% dos serviços profissionais</span></button>';
    h += '<button type="button" class="scard nv-amarelo" data-act="pop" data-id="c997"><span class="selo swot">R$ 997/mês</span><span class="tt">101 clientes ativos</span><span class="sub">0,006% dos serviços profissionais</span></button>';
    h += '<button type="button" class="scard nv-azul" data-act="pop" data-id="cimpl"><span class="selo swot">Implantação</span><span class="tt">50 novos/mês a R$ 2.000</span><span class="sub">Com R$ 497: 41 no mês · 151 na média de 12 meses</span></button>';
    h += "</div></section>";

    h += '<section><h2>Definições e volumes</h2>';
    h += '<p class="nota">As fontes divergem. Toque para o aviso.</p>';
    h += '<div class="grade">';
    D().DEFINICOES.forEach(function (d) {
      h += '<button type="button" class="scard nv-azul" data-act="pop" data-id="def-' + d.id + '"><span class="tt">' + esc(d.nome) + '</span><span class="sub">' + esc(d.texto) + "</span></button>";
    });
    D().VOLUMES.forEach(function (v) {
      h += '<button type="button" class="scard nv-azul" data-act="pop" data-id="vol-' + v.id + '"><span class="tt">' + esc(v.nome) + '</span><span class="grande nome">' + esc(v.valor) + '</span><span class="sub">' + esc(v.extra) + "</span></button>";
    });
    h += "</div>";
    h += '<button type="button" class="scard nv-amarelo" data-act="pop" data-id="diverg"><span class="tt">Divergências entre as fontes</span><span class="sub">Não somar bases diferentes.</span></button>';
    h += "</section>";

    h += '<section><h2>Adoção e tempo</h2><div class="grade">';
    D().ADOCAO.forEach(function (a) {
      h += '<button type="button" class="scard nv-' + a.nivel + '" data-act="pop" data-id="ado-' + a.id + '"><span class="grande nome">' + esc(a.valor) + '</span><span class="tt">' + esc(a.titulo) + "</span></button>";
    });
    h += "</div></section>";

    h += '<section><h2>Grupos e aderência</h2>';
    h += '<p class="nota">Alta, média ou baixa. Os grupos se sobrepõem e não devem ser somados.</p><div class="grade">';
    D().GRUPOS.forEach(function (g) {
      h += '<button type="button" class="scard nv-' + nivelAderencia(g.aderencia) + '" data-act="pop" data-id="gru-' + g.id + '">';
      h += '<span class="selo swot">' + esc(rotuloAderencia(g.aderencia)) + " · " + esc(g.grupo) + "</span>";
      h += '<span class="tt">' + esc(g.nome) + "</span>";
      h += '<span class="sub">' + esc(g.volume) + "</span></button>";
    });
    h += "</div></section>";

    h += '<section><h2>Segmentos mais aderentes</h2><div class="grade">';
    D().SEGMENTOS.forEach(function (s) {
      h += '<button type="button" class="scard nv-verde" data-act="pop" data-id="seg-' + s.id + '"><span class="tt">' + esc(s.nome) + '</span><span class="sub">' + esc(s.volume) + "</span></button>";
    });
    h += "</div>";
    h += '<button type="button" class="scard nv-amarelo" data-act="pop" data-id="hipoteses"><span class="tt"><span class="ponto-alerta pulso" aria-hidden="true"></span>Hipóteses sem validação</span><span class="sub">Nenhuma pesquisa mede disposição de pagar.</span></button>';
    h += "</section>";
    return h;
  }

  function htmlDo() {
    var h = '<section><h2>DO · campanhas por segmento aderente</h2>';
    h += '<p class="nota">Cada card é um rascunho a definir. Oferta: ' + esc(D().PROPOSTA) + ".</p><div class=\"grade\">";
    D().CAMPANHAS.forEach(function (c) {
      h += '<button type="button" class="scard nv-azul" data-act="pop" data-id="camp-' + c.id + '">';
      h += '<span class="selo swot">Rascunho a definir</span>';
      h += '<span class="tt">' + esc(c.nome) + "</span>";
      h += '<span class="sub">' + esc(c.dor) + "</span></button>";
    });
    return h + "</div></section>";
  }

  function htmlCheck(store) {
    store = normalizar(store);
    var m = store.check.geral || {};
    var h = '<section><h2>CHECK · o que acompanhar</h2>';
    h += '<p class="nota">Campos vazios. Meta de MRR: R$ 100 mil. Fica neste celular.</p>';
    h += '<button type="button" class="scard nv-azul" data-act="pop" data-id="check-geral"><span class="tt">Métricas da oferta</span>';
    D().CHECK_CAMPOS.forEach(function (c) {
      h += '<span class="sub">' + esc(c.nome) + ": " + esc(m[c.id] ? m[c.id] : "A preencher") + "</span>";
    });
    h += "</button></section>";
    h += htmlCalc(store);
    return h;
  }

  function htmlCalc(store) {
    var c = normalizar(store).calc;
    var h = '<section><h2>Calculadora no navegador</h2>';
    h += '<p class="nota">Preço, implantação, churn e novos clientes por mês. Estima os meses até R$ 100 mil.</p>';
    h += '<div class="box-suave">';
    h += '<label class="campo">Preço mensal (R$)<input id="calc-preco" inputmode="decimal" value="' + esc(c.preco) + '" placeholder="497"></label>';
    h += '<label class="campo">Implantação (R$)<input id="calc-impl" inputmode="decimal" value="' + esc(c.implantacao) + '" placeholder="0"></label>';
    h += '<label class="campo">Churn mensal (%)<input id="calc-churn" inputmode="decimal" value="' + esc(c.churn) + '" placeholder="0"></label>';
    h += '<label class="campo">Novos clientes por mês<input id="calc-novos" inputmode="decimal" value="' + esc(c.novos) + '" placeholder="A preencher"></label>';
    h += '<button type="button" class="pill pri" data-act="calcular">Calcular</button>';
    h += '<div id="calc-out"></div></div></section>';
    return h;
  }

  function htmlCalcOut(r) {
    if (!r || !r.ok) return '<p class="aviso-bloco">' + esc((r && r.erro) || "Preencha os campos.") + "</p>";
    if (r.meses == null) return '<p class="aviso-bloco">' + esc(r.erro) + "</p>";
    var h = '<div class="lin"><span>Meses até R$ 100 mil</span><b>' + r.meses + "</b></div>";
    h += '<div class="lin"><span>Clientes ativos nesse mês</span><b>' + (Math.round(r.ativos * 10) / 10).toString().replace(".", ",") + "</b></div>";
    h += '<div class="lin"><span>Faturamento desse mês</span><b>' + moeda(r.fat) + "</b></div>";
    h += '<p class="nota">Cenário aritmético. Sem impostos, CAC nem capacidade de entrega.</p>';
    return h;
  }

  function htmlAct(store) {
    store = normalizar(store);
    var h = '<section><h2>ACT · revisão periódica</h2>';
    h += '<p class="nota">Checklist da revisão. A marcação fica neste celular.</p><div class="grade">';
    D().ACT_ITENS.forEach(function (it) {
      var on = !!store.act[it.id];
      h += '<button type="button" class="scard nv-' + (on ? "verde" : "amarelo") + '" data-act="act-toggle" data-id="' + it.id + '">';
      h += '<span class="tt">' + (on ? "Feito · " : "") + esc(it.nome) + "</span>";
      h += '<span class="sub">' + (on ? "Marcado nesta revisão" : "Toque para marcar") + "</span></button>";
    });
    h += "</div></section>";
    h += '<section><h2>Planejamento futuro</h2>';
    h += '<p class="nota">Cronograma a desenhar em ' + esc(D().DATA_PLANO) + ".</p><div class=\"fluxo\">";
    D().FUTURO.forEach(function (et, i) {
      if (i) h += '<span class="seta" aria-hidden="true">→</span>';
      h += '<button type="button" class="fpasso" data-act="pop" data-id="futuro-' + et.id + '"><span class="tt">' + esc(et.nome) + '</span><span class="sub">' + esc(store.futuro[et.id] || "A definir") + "</span></button>";
    });
    return h + "</div></section>";
  }

  function htmlAba(aba, store) {
    if (aba === "do") return htmlDo();
    if (aba === "check") return htmlCheck(store);
    if (aba === "act") return htmlAct(store);
    return htmlPlan();
  }

  function achar(lista, id) {
    var i;
    for (i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    return null;
  }

  function popup(id, store) {
    store = normalizar(store);
    var n = D().NUMEROS, h, d, v, g, a, s, c, et, m;
    if (id === "meta") {
      h = '<p class="lead">Meta: R$ 100 mil por mês de faturamento.</p>';
      h += '<p class="obs">Cenários aritméticos, não previsões. Faturamento bruto, antes de impostos, ferramentas, aquisição, suporte e cancelamentos.</p>';
      h += '<div class="lin"><span>R$ 197 · clientes</span><b>508 · ' + moeda(n.cenario197.fat) + "</b></div>";
      h += '<div class="lin"><span>R$ 497 · clientes</span><b>202 · ' + moeda(n.cenario497.fat) + "</b></div>";
      h += '<div class="lin"><span>R$ 997 · clientes</span><b>101 · ' + moeda(n.cenario997.fat) + "</b></div>";
      h += '<div class="lin"><span>Só implantação R$ 2.000</span><b>50 novos/mês</b></div>';
      h += '<div class="lin"><span>Implantação + R$ 497 · mês inicial</span><b>41 novos · ' + moeda(n.impl497Mes.fat) + "</b></div>";
      h += '<div class="lin"><span>Implantação + R$ 497 · média 12 meses</span><b>151 · ' + moeda(n.impl497Media.fat) + "</b></div>";
      h += '<p class="nota">Referência: serviços profissionais (CNAE M), ' + milhar(n.servicosM) + " ME/EPP.</p>";
      h += htmlFontes(["sebraeIa", "cnpj", "indM"]);
      return { titulo: "Meta de R$ 100 mil", corpo: h, nivel: "amarelo" };
    }
    if (id === "sebrae") {
      h = '<p class="lead">24,6 milhões de pequenos negócios ativos.</p>';
      h += "<p>Sebrae, 3º trimestre de 2026. MEI = 56%. As outras bases estão nos cards de volume.</p>";
      h += htmlFontes(["sebrae246"]);
      return { titulo: "Pequenos negócios", corpo: h, nivel: "azul" };
    }
    if (id === "ia52" || id === "ado-ia52") {
      a = achar(D().ADOCAO, "ia52");
      return { titulo: a.titulo, corpo: '<p class="lead">' + esc(a.valor) + "</p><p>" + esc(a.detalhe) + "</p>" + htmlFontes(a.fontes), nivel: a.nivel };
    }
    if (id === "c197" || id === "c497" || id === "c997" || id === "cimpl") {
      h = '<p class="lead">Cenário da meta de R$ 100 mil</p>';
      if (id === "c197") {
        h += '<div class="lin"><span>Clientes ativos</span><b>508</b></div><div class="lin"><span>Faturamento</span><b>' + moeda(n.cenario197.fat) + "</b></div>";
        h += '<div class="lin"><span>% serviços profissionais</span><b>0,028%</b></div><div class="lin"><span>% informação e comunicação</span><b>0,067%</b></div><div class="lin"><span>% de todas as EPPs</span><b>0,031%</b></div>';
      } else if (id === "c497") {
        h += '<div class="lin"><span>Clientes ativos</span><b>202</b></div><div class="lin"><span>Faturamento</span><b>' + moeda(n.cenario497.fat) + "</b></div>";
        h += '<div class="lin"><span>% serviços profissionais</span><b>0,011%</b></div><div class="lin"><span>% informação e comunicação</span><b>0,026%</b></div><div class="lin"><span>% de todas as EPPs</span><b>0,012%</b></div>';
      } else if (id === "c997") {
        h += '<div class="lin"><span>Clientes ativos</span><b>101</b></div><div class="lin"><span>Faturamento</span><b>' + moeda(n.cenario997.fat) + "</b></div>";
        h += '<div class="lin"><span>% serviços profissionais</span><b>0,006%</b></div><div class="lin"><span>% informação e comunicação</span><b>0,013%</b></div><div class="lin"><span>% de todas as EPPs</span><b>0,006%</b></div>';
      } else {
        h += '<div class="lin"><span>Só implantação R$ 2.000</span><b>50 novos por mês · ' + moeda(100000) + "</b></div>";
        h += '<div class="lin"><span>Mês inicial · R$ 2.000 + R$ 497</span><b>41 novos · ' + moeda(n.impl497Mes.fat) + "</b></div>";
        h += '<div class="lin"><span>Média de 12 meses · R$ 2.000 + R$ 497</span><b>151 clientes · ' + moeda(n.impl497Media.fat) + "</b></div>";
        h += '<p class="obs">A implantação não se repete. Para meta mensal recorrente, a base precisa estar nas mensalidades.</p>';
      }
      h += '<p class="nota">Percentuais do segmento de referência. Não há dado de conversão real.</p>';
      return { titulo: "Cenário da meta", corpo: h, nivel: "amarelo" };
    }
    if (id.indexOf("def-") === 0) {
      d = achar(D().DEFINICOES, id.slice(4));
      if (!d) return { titulo: "Definição", corpo: '<p class="aviso-bloco">Não encontrada.</p>', nivel: "azul" };
      return { titulo: d.nome, corpo: '<p class="lead">' + esc(d.nome) + "</p><p>" + esc(d.texto) + "</p>" + htmlFontes(d.fontes), nivel: "azul" };
    }
    if (id.indexOf("vol-") === 0) {
      v = achar(D().VOLUMES, id.slice(4));
      if (!v) return { titulo: "Volume", corpo: '<p class="aviso-bloco">Não encontrado.</p>', nivel: "azul" };
      h = '<p class="lead">' + esc(v.valor) + "</p><p>" + esc(v.extra) + "</p>" + htmlFontes(v.fontes);
      return { titulo: v.nome, corpo: h, nivel: "azul" };
    }
    if (id === "diverg") {
      h = '<p class="lead">Divergências entre as fontes</p><ul class="swot-lista">';
      D().DIVERGENCIAS.forEach(function (t) { h += "<li>" + esc(t) + "</li>"; });
      h += "</ul>" + htmlFontes(["mapaBol", "cfoEmp", "cnpj", "sebrae246", "pulso14", "sebraeIa", "ceticDiv"]);
      return { titulo: "Divergências", corpo: h, nivel: "amarelo" };
    }
    if (id.indexOf("ado-") === 0) {
      a = achar(D().ADOCAO, id.slice(4));
      if (!a) return { titulo: "Adoção", corpo: '<p class="aviso-bloco">Não encontrada.</p>', nivel: "azul" };
      return { titulo: a.titulo, corpo: '<p class="lead">' + esc(a.valor) + "</p><p>" + esc(a.detalhe) + "</p>" + htmlFontes(a.fontes), nivel: a.nivel };
    }
    if (id.indexOf("gru-") === 0) {
      g = achar(D().GRUPOS, id.slice(4));
      if (!g) return { titulo: "Grupo", corpo: '<p class="aviso-bloco">Não encontrado.</p>', nivel: "azul" };
      h = '<p class="lead">' + esc(g.nome) + "</p>";
      h += '<div class="lin"><span>Volume</span><b>' + esc(g.volume) + "</b></div>";
      h += '<div class="lin"><span>Aderência</span><b>' + esc(rotuloAderencia(g.aderencia)) + "</b></div>";
      h += '<p class="obs">' + esc(g.dor) + "</p>" + htmlFontes(g.fontes);
      return { titulo: g.nome, corpo: h, nivel: nivelAderencia(g.aderencia) };
    }
    if (id.indexOf("seg-") === 0) {
      s = achar(D().SEGMENTOS, id.slice(4));
      if (!s) return { titulo: "Segmento", corpo: '<p class="aviso-bloco">Não encontrado.</p>', nivel: "azul" };
      h = '<p class="lead">' + esc(s.nome) + "</p><p>" + esc(s.porque) + "</p>";
      h += '<div class="lin"><span>Volume</span><b>' + esc(s.volume) + "</b></div>" + htmlFontes(s.fontes);
      return { titulo: s.nome, corpo: h, nivel: "verde" };
    }
    if (id === "hipoteses") {
      h = '<p class="lead">Hipóteses sem validação</p><ul class="swot-lista">';
      D().HIPOTESES.forEach(function (t) { h += "<li>" + esc(t) + "</li>"; });
      h += "</ul><p class=\"nota\">Separadas dos dados medidos.</p>";
      return { titulo: "Hipóteses sem validação", corpo: h, nivel: "amarelo" };
    }
    if (id.indexOf("camp-") === 0) {
      c = achar(D().CAMPANHAS, id.slice(5));
      if (!c) return { titulo: "Campanha", corpo: '<p class="aviso-bloco">Não encontrada.</p>', nivel: "azul" };
      h = '<p class="lead">Rascunho a definir · ' + esc(c.nome) + "</p>";
      h += '<div class="lin"><span>Dor</span><b>' + esc(c.dor) + "</b></div>";
      h += '<div class="lin"><span>Oferta</span><b>' + esc(c.oferta) + "</b></div>";
      h += '<div class="lin"><span>Gancho</span><b>' + esc(c.gancho) + "</b></div>";
      h += '<div class="lin"><span>Formato</span><b>' + esc(c.formato) + "</b></div>" + htmlFontes(c.fontes);
      return { titulo: c.nome, corpo: h, nivel: "azul" };
    }
    if (id === "check-geral") {
      m = store.check.geral || {};
      h = '<p class="lead">Métricas da oferta</p><p class="nota">Em branco = ainda não medido. Meta de MRR: R$ 100 mil.</p>';
      D().CHECK_CAMPOS.forEach(function (campo) {
        h += '<label class="campo">' + esc(campo.nome) + '<input id="chk-' + campo.id + '" value="' + esc(m[campo.id] || "") + '" placeholder="A preencher"></label>';
      });
      h += '<button type="button" class="pill pri" data-act="salvar-check" data-id="geral">Salvar neste celular</button>';
      return { titulo: "CHECK", corpo: h, nivel: "azul" };
    }
    if (id.indexOf("futuro-") === 0) {
      et = achar(D().FUTURO, id.slice(7));
      if (!et) return { titulo: "Planejamento", corpo: '<p class="aviso-bloco">Não encontrado.</p>', nivel: "azul" };
      h = '<p class="lead">' + esc(et.nome) + " · a definir</p>";
      h += '<label class="campo">A definir<textarea id="fut-txt" maxlength="400">' + esc(store.futuro[et.id] || "") + "</textarea></label>";
      h += '<button type="button" class="pill pri" data-act="salvar-futuro" data-id="' + esc(et.id) + '">Salvar neste celular</button>';
      return { titulo: et.nome, corpo: h, nivel: "amarelo" };
    }
    return { titulo: "Detalhe", corpo: '<p class="aviso-bloco">Não achei este detalhe.</p>', nivel: "azul" };
  }

  root.GookiAutoRegras = {
    STORE_KEY: STORE_KEY, milhar: milhar, moeda: moeda, parseNum: parseNum, calcular: calcular,
    vazio: vazio, lerStore: lerStore, salvarStore: salvarStore,
    htmlAbas: htmlAbas, htmlAba: htmlAba, htmlCalcOut: htmlCalcOut, popup: popup, pulsosPlan: pulsosPlan
  };

  if (typeof document === "undefined") return;

  var estado = { aba: "plan", store: lerStore(localStorage), modal: null };
  try {
    var abaSalva = sessionStorage.getItem("gooki_auto_aba");
    if (["plan", "do", "check", "act"].indexOf(abaSalva) >= 0) estado.aba = abaSalva;
  } catch (e0) {}

  function $(id) { return document.getElementById(id); }
  function kAtual() {
    try { return new URLSearchParams(location.search).get("k") || ""; } catch (e) { return ""; }
  }
  function hrefPainel() {
    var k = kAtual();
    return "painel.html" + (k ? "?k=" + encodeURIComponent(k) : "");
  }
  function renderNav() {
    var k = kAtual();
    var q = k ? "?k=" + encodeURIComponent(k) : "";
    var links = [
      [hrefPainel(), "Painel", false],
      ["psiconutricao.html" + q, "Psiconutrição", false],
      ["automacao-ia.html" + q, "Automação IA", true]
    ];
    $("nav").innerHTML = links.map(function (L) {
      return '<a class="pill' + (L[2] ? " on" : "") + '" href="' + esc(L[0]) + '">' + esc(L[1]) + "</a>";
    }).join("");
  }
  function render() {
    renderNav();
    $("abas").innerHTML = htmlAbas(estado.aba);
    $("app").innerHTML = htmlAba(estado.aba, estado.store);
    if (estado.aba === "check") {
      var out = $("calc-out");
      if (out && estado.store.calc.novos) out.innerHTML = htmlCalcOut(calcular(estado.store.calc));
    }
  }
  function abrirModal(titulo, corpo, nivel) {
    estado.modal = titulo;
    $("modalTop").className = "modal-top nv-" + (nivel || "amarelo");
    $("modalTop").innerHTML = '<strong id="modalTitulo">' + esc(titulo) + '</strong><button type="button" class="fechar" data-act="fechar" aria-label="Fechar">✕</button>';
    $("modalCorpo").innerHTML = corpo;
    $("modal").classList.remove("oculto");
    document.body.classList.add("travado");
    var b = $("modal").querySelector(".fechar");
    if (b) b.focus();
  }
  function fecharModal() {
    estado.modal = null;
    $("modal").classList.add("oculto");
    $("modalCorpo").innerHTML = "";
    document.body.classList.remove("travado");
  }
  function campo(id) { var n = $(id); return n ? n.value : ""; }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-act]");
    if (ev.target.id === "modal") { fecharModal(); return; }
    if (!t) return;
    var a = t.getAttribute("data-act");
    if (a === "fechar") { fecharModal(); return; }
    if (a === "aba") {
      var qual = t.getAttribute("data-qual");
      if (["plan", "do", "check", "act"].indexOf(qual) < 0) return;
      estado.aba = qual;
      try { sessionStorage.setItem("gooki_auto_aba", qual); } catch (e) {}
      fecharModal();
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (a === "pop") {
      var pop = popup(t.getAttribute("data-id"), estado.store);
      abrirModal(pop.titulo, pop.corpo, pop.nivel);
      return;
    }
    if (a === "calcular") {
      estado.store.calc = {
        preco: campo("calc-preco"),
        implantacao: campo("calc-impl"),
        churn: campo("calc-churn"),
        novos: campo("calc-novos")
      };
      estado.store = salvarStore(localStorage, estado.store);
      var box = $("calc-out");
      if (box) box.innerHTML = htmlCalcOut(calcular(estado.store.calc));
      return;
    }
    if (a === "salvar-check") {
      var linha = {};
      D().CHECK_CAMPOS.forEach(function (c) { linha[c.id] = String(campo("chk-" + c.id) || "").trim(); });
      estado.store.check.geral = linha;
      estado.store = salvarStore(localStorage, estado.store);
      fecharModal();
      render();
      return;
    }
    if (a === "act-toggle") {
      estado.store.act[t.getAttribute("data-id")] = !estado.store.act[t.getAttribute("data-id")];
      estado.store = salvarStore(localStorage, estado.store);
      render();
      return;
    }
    if (a === "salvar-futuro") {
      estado.store.futuro[t.getAttribute("data-id")] = String(campo("fut-txt") || "").trim();
      estado.store = salvarStore(localStorage, estado.store);
      fecharModal();
      render();
    }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") fecharModal();
  });
  render();
})(typeof window !== "undefined" ? window : globalThis);
