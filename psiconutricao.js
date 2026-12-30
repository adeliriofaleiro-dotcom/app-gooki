/* Psiconutrição — Plano PDCA. Página estática da Gestão.
   Métricas, revisão e linha do tempo ficam neste celular (localStorage).
   A calculadora roda no navegador e não envia dados. */
(function (root) {
  "use strict";

  var STORE_KEY = "gooki_psico_pdca_v1";
  var ABAS = [
    { id: "plan", nome: "PLAN" },
    { id: "do", nome: "DO" },
    { id: "check", nome: "CHECK" },
    { id: "act", nome: "ACT" }
  ];

  function D() { return root.GookiPsicoDados; }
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
  function pctTxt(n, casas) {
    if (n == null || !isFinite(n)) return "A preencher";
    var c = casas == null ? 1 : casas;
    var f = Math.pow(10, c);
    return (Math.round(n * f) / f).toString().replace(".", ",") + "%";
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
    return { check: {}, act: {}, futuro: {}, calc: { investimento: "", cpm: "38", conversao: "", preco: "100" } };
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

  /* Calculadora: impressões = investimento / CPM × 1.000
     vendas = impressões × conversão; CAC = investimento / vendas
     lucro = 50% do bruto − anúncio; ROI = lucro / investimento */
  function calcular(entrada) {
    var inv = parseNum(entrada && entrada.investimento);
    var cpm = parseNum(entrada && entrada.cpm);
    var conv = parseNum(entrada && entrada.conversao);
    var preco = parseNum(entrada && entrada.preco);
    if (inv == null || cpm == null || conv == null || preco == null) {
      return { ok: false, erro: "Preencha investimento, CPM, conversão e preço." };
    }
    if (!(inv > 0) || !(cpm > 0) || !(preco > 0) || conv < 0) {
      return { ok: false, erro: "Use valores maiores que zero. A conversão pode ser 0." };
    }
    var convFrac = conv / 100;
    var impressoes = inv / cpm * 1000;
    var vendas = impressoes * convFrac;
    var bruto = vendas * preco;
    var cac = vendas > 0 ? inv / vendas : null;
    var lucro = bruto * 0.5 - inv;
    var roi = inv > 0 ? lucro / inv : null;
    return {
      ok: true,
      impressoes: impressoes,
      vendas: vendas,
      bruto: bruto,
      cac: cac,
      lucro: lucro,
      roi: roi,
      nivel: lucro < 0 ? "vermelho" : (roi != null && roi >= 1 ? "verde" : "amarelo")
    };
  }

  function pulsosPlan() { return ["teste-ads", "etica"]; }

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

  function barrasPublico() {
    var n = D().NUMEROS;
    var max = n.psiPublico;
    function barra(rotulo, valor, cor) {
      var pct = Math.round(valor / max * 100);
      return '<div class="faixa-item"><div class="faixa-top"><span>' + esc(rotulo) + "</span><b>" + milhar(valor) + "</b></div>" +
        '<div class="trilho" aria-hidden="true"><i style="width:' + pct + "%;background:" + cor + '"></i></div></div>';
    }
    return '<div class="faixas"><p class="faixas-tt">Público considerado</p>' +
      barra("Psicologia", n.psiPublico, "#F58444") +
      barra("Nutrição", n.nutriPublico, "#F2B140") +
      '<p class="faixa-det">Registrados + estudantes. Os subgrupos se sobrepõem. Toque nos KPIs para as fontes.</p></div>';
  }

  function barrasAds() {
    var a = D().NUMEROS.ads;
    function card(id, rotulo, item) {
      return '<button type="button" class="scard nv-' + item.nivel + '" data-act="pop" data-id="' + id + '">' +
        '<span class="selo swot">' + esc(rotulo) + "</span>" +
        '<span class="tt">Lucro ' + moeda(item.lucro) + "</span>" +
        '<span class="sub">CPA ' + moeda(item.cpa) + " · ROI " + (item.roiTipo === "x" ? String(item.roi).replace(".", ",") + "x" : pctTxt(item.roi, 0)) + "</span></button>";
    }
    return '<div class="grade">' +
      card("ads-1", "Conversão 1%", a.c1) +
      card("ads-01", "Conversão 0,1%", a.c01) +
      card("ads-003", "Conversão 0,03%", a.c003) +
      "</div>";
  }

  function htmlFunil() {
    var f = D().FUNIL, h = '<div class="fluxo" aria-label="Aquecer o público antes da venda">', i;
    for (i = 0; i < f.length; i++) {
      if (i) h += '<span class="seta" aria-hidden="true">→</span>';
      h += '<button type="button" class="fpasso" data-act="pop" data-id="funil-' + f[i].id + '"><span class="tt">' + esc(f[i].nome) + "</span></button>";
    }
    return h + "</div>";
  }

  function htmlPlan() {
    var n = D().NUMEROS, pulsa = pulsosPlan(), h = "";
    h += '<section><h2>PLAN · o público e a conta</h2>';
    h += '<p class="nota">Toque num card para ver o detalhe e as fontes. Números da pesquisa de ' + esc(D().DATA_PLANO) + ".</p>";
    h += '<div class="quatro">';
    h += kpi("total", "Público considerado", milhar(n.total), "Psicologia + Nutrição", "azul", false);
    h += kpi("clinica", "Área clínica", "~516 mil", "Estimativa · as duas profissões", "verde", false);
    h += kpi("fat-1", "1% · líquido", moeda(n.liquido1), "Otimista · produto R$ 100", "verde", false);
    h += kpi("fat-01", "0,1% · líquido", moeda(n.liquido01), "Cenário mais cauteloso", "amarelo", false);
    h += "</div>";
    h += barrasPublico();
    h += '<h3 class="sub-sec">Meta de 500 vendas · R$ 50 mil bruto</h3>';
    h += '<p class="nota">CPM médio R$ 38. Lucro = 50% do bruto menos o anúncio. Toque no cenário.</p>';
    h += barrasAds();
    h += '<button type="button" class="scard nv-amarelo" data-act="pop" data-id="teste-ads">';
    h += '<span class="tt"><span class="ponto-alerta pulso" aria-hidden="true"></span>Teste de R$ 1.500–2.000 antes de escalar</span>';
    h += '<span class="sub">Funil primeiro. 1% de conversão é otimista.</span></button>';
    h += "</section>";

    h += '<section><h2>Esquentar o público</h2>';
    h += '<p class="nota">Conteúdo gratuito, lista, isca, depois a oferta.</p>';
    h += htmlFunil();
    h += "</section>";

    h += '<section><h2>Dores com dado</h2>';
    h += '<p class="nota">Toque para a fonte. Hipóteses sem validação ficam no card seguinte.</p>';
    h += '<div class="grade">';
    D().DORES.forEach(function (d) {
      h += '<button type="button" class="scard nv-' + d.nivel + '" data-act="pop" data-id="dor-' + d.id + '">';
      h += '<span class="grande nome">' + esc(d.valor) + "</span>";
      h += '<span class="tt">' + esc(d.titulo) + "</span></button>";
    });
    h += "</div>";
    h += '<button type="button" class="scard nv-azul" data-act="pop" data-id="hipoteses"><span class="tt">Hipóteses sem validação</span><span class="sub">Separadas dos dados. Google Trends pendente.</span></button>';
    h += '<button type="button" class="scard nv-amarelo" data-act="pop" data-id="trends"><span class="tt">Google Trends · pendente</span><span class="sub">A consulta retornou bloqueio (HTTP 429). Sem volume de busca.</span></button>';
    h += "</section>";

    h += '<section><h2>Produtos por subnicho</h2>';
    h += '<p class="nota">Ariane, formanda em Nutrição, aguardando CRN. André Faleiro, formando em Psicologia, sem CRP.</p>';
    h += '<div class="grade">';
    D().PRODUTOS.forEach(function (p) {
      h += '<button type="button" class="scard nv-' + (p.carroChefe ? "verde" : p.seguro ? "azul" : "amarelo") + '" data-act="pop" data-id="prod-' + p.id + '">';
      h += '<span class="selo swot">' + (p.carroChefe ? "Carro-chefe" : p.seguro ? "Mais seguro agora" : "A definir") + "</span>";
      h += '<span class="tt">' + esc(p.nome) + "</span>";
      h += '<span class="sub">' + esc(p.nicho) + "</span></button>";
    });
    h += "</div>";
    h += '<button type="button" class="scard nv-vermelho" data-act="pop" data-id="etica">';
    h += '<span class="tt"><span class="ponto-alerta pulso" aria-hidden="true"></span>Antes de CRN e CRP: apresentar-se como formandos</span>';
    h += '<span class="sub">CFN 856/2026 vigora em ' + esc(D().CFN_VIGENCIA) + ". Informar uso de IA, sem simular resultados.</span></button>";
    h += "</section>";
    return h;
  }

  function htmlDo() {
    var h = '<section><h2>DO · campanhas por subgrupo</h2>';
    h += '<p class="nota">Cada card é um rascunho a definir. Ângulo sugerido: ' + esc(D().ANGULO) + "</p>";
    h += '<p class="obs">Evitar a frase “' + esc(D().EVITAR) + "”.</p>";
    h += '<div class="grade">';
    D().CAMPANHAS.forEach(function (c) {
      h += '<button type="button" class="scard nv-' + (c.hipotese ? "amarelo" : "azul") + '" data-act="pop" data-id="camp-' + c.id + '">';
      h += '<span class="selo swot">Rascunho a definir</span>';
      h += '<span class="tt">' + esc(c.nome) + "</span>";
      h += '<span class="sub">' + esc(c.dor) + "</span></button>";
    });
    h += "</div></section>";
    return h;
  }

  function htmlCheck(store) {
    store = normalizar(store);
    var h = '<section><h2>CHECK · o que acompanhar</h2>';
    h += '<p class="nota">Campos vazios para preencher com o número real. Fica neste celular.</p>';
    h += '<div class="grade">';
    D().CAMPANHAS.forEach(function (c) {
      var m = store.check[c.id] || {};
      h += '<button type="button" class="scard nv-azul" data-act="pop" data-id="check-' + c.id + '">';
      h += '<span class="tt">' + esc(c.nome) + "</span>";
      D().CHECK_CAMPOS.forEach(function (campo) {
        var v = m[campo.id];
        h += '<span class="sub">' + esc(campo.nome) + ": " + esc(v ? v : "A preencher") + "</span>";
      });
      h += "</button>";
    });
    h += "</div></section>";
    h += htmlCalc(store);
    return h;
  }

  function htmlCalc(store) {
    var c = normalizar(store).calc;
    var h = '<section><h2>Calculadora no navegador</h2>';
    h += '<p class="nota">Investimento, CPM, conversão e preço. Nada vai para o servidor.</p>';
    h += '<div class="box-suave">';
    h += '<label class="campo">Investimento (R$)<input id="calc-inv" inputmode="decimal" value="' + esc(c.investimento) + '" placeholder="A preencher"></label>';
    h += '<label class="campo">CPM (R$)<input id="calc-cpm" inputmode="decimal" value="' + esc(c.cpm) + '" placeholder="38"></label>';
    h += '<label class="campo">Conversão (%)<input id="calc-conv" inputmode="decimal" value="' + esc(c.conversao) + '" placeholder="Ex.: 1 ou 0,1"></label>';
    h += '<label class="campo">Preço (R$)<input id="calc-preco" inputmode="decimal" value="' + esc(c.preco) + '" placeholder="100"></label>';
    h += '<button type="button" class="pill pri" data-act="calcular">Calcular</button>';
    h += '<div id="calc-out"></div>';
    h += "</div></section>";
    return h;
  }

  function htmlCalcOut(r) {
    if (!r || !r.ok) return '<p class="aviso-bloco">' + esc((r && r.erro) || "Preencha os campos.") + "</p>";
    var h = '<div class="lin"><span>Impressões</span><b>' + milhar(Math.round(r.impressoes)) + "</b></div>";
    h += '<div class="lin"><span>Vendas</span><b>' + (Math.round(r.vendas * 100) / 100).toString().replace(".", ",") + "</b></div>";
    h += '<div class="lin"><span>Receita bruta</span><b>' + moeda(r.bruto) + "</b></div>";
    h += '<div class="lin"><span>CAC / CPA</span><b>' + (r.cac == null ? "—" : moeda(r.cac)) + "</b></div>";
    h += '<div class="lin"><span>Lucro líquido</span><b>' + moeda(r.lucro) + "</b></div>";
    h += '<div class="lin"><span>ROI</span><b>' + (r.roi == null ? "—" : (Math.abs(r.roi) >= 1 ? (Math.round(r.roi * 10) / 10).toString().replace(".", ",") + "x" : pctTxt(r.roi * 100, 1))) + "</b></div>";
    h += '<p class="nota">Lucro = 50% do bruto menos o investimento em anúncio.</p>';
    return h;
  }

  function htmlAct(store) {
    store = normalizar(store);
    var h = '<section><h2>ACT · revisão quinzenal</h2>';
    h += '<p class="nota">Checklist a cada 15 dias. A marcação fica neste celular.</p>';
    h += '<div class="grade">';
    D().ACT_ITENS.forEach(function (it) {
      var on = !!store.act[it.id];
      h += '<button type="button" class="scard nv-' + (on ? "verde" : "amarelo") + '" data-act="act-toggle" data-id="' + it.id + '">';
      h += '<span class="tt">' + (on ? "Feito · " : "") + esc(it.nome) + "</span>";
      h += '<span class="sub">' + (on ? "Marcado nesta revisão" : "Toque para marcar") + "</span></button>";
    });
    h += "</div></section>";
    h += '<section><h2>Planejamento futuro</h2>';
    h += '<p class="nota">Construir a venda de conteúdos de psiconutrição. Cronograma a desenhar em ' + esc(D().DATA_PLANO) + ".</p>";
    h += '<div class="fluxo">';
    D().FUTURO.forEach(function (et, i) {
      if (i) h += '<span class="seta" aria-hidden="true">→</span>';
      var txt = store.futuro[et.id] || "";
      h += '<button type="button" class="fpasso" data-act="pop" data-id="futuro-' + et.id + '">';
      h += '<span class="tt">' + esc(et.nome) + "</span>";
      h += '<span class="sub">' + esc(txt || "A definir") + "</span></button>";
    });
    h += "</div></section>";
    return h;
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
    var n = D().NUMEROS, s, d, p, c, f, h, m, et;
    if (id === "total") {
      h = '<p class="lead">Total considerado: ' + milhar(n.total) + "</p>";
      h += '<div class="lin"><span>Psicologia</span><b>' + milhar(n.psiPublico) + "</b></div>";
      h += '<div class="lin"><span>Nutrição</span><b>' + milhar(n.nutriPublico) + "</b></div>";
      h += '<p class="obs">Os subgrupos se sobrepõem. Técnicos em nutrição ficaram de fora. Pode haver profissional cursando uma segunda graduação.</p>';
      h += htmlSubgrupos();
      h += htmlFontes(["cfp", "inep2025", "cfnCamara", "inep2023", "inep2024"]);
      return { titulo: "Público considerado", corpo: h, nivel: "azul" };
    }
    if (id === "clinica") {
      h = '<p class="lead">Cerca de 516 mil na área clínica (estimativa).</p>';
      h += '<div class="lin"><span>Psicólogos clínicos</span><b>~371 mil</b></div>';
      h += '<div class="lin"><span>Nutricionistas clínicas</span><b>~144,8 mil</b></div>';
      h += '<p class="obs">Estimativa: 73% dos psicólogos que atuam (CensoPsi) e 54,7% das nutricionistas (pesquisa CFN). Não é cadastro atual da área.</p>';
      h += htmlFontes(["censoPsi2", "cfnCamara"]);
      return { titulo: "Área clínica", corpo: h, nivel: "verde" };
    }
    if (id === "fat-1" || id === "fat-01") {
      var um = id === "fat-1";
      h = '<p class="lead">' + (um ? "Cenário 1% · otimista" : "Cenário 0,1%") + "</p>";
      h += '<p class="obs">Produto a R$ 100, 50% de custo e imposto. Subgrupos se sobrepõem. 1% é otimista.</p>';
      if (um) {
        h += '<div class="lin"><span>Psicologia · bruto</span><b>' + moeda(n.psiBruto1) + "</b></div>";
        h += '<div class="lin"><span>Nutrição · bruto</span><b>' + moeda(n.nutriBruto1) + "</b></div>";
        h += '<div class="lin"><span>Vendas</span><b>~' + milhar(n.vendas1) + "</b></div>";
        h += '<div class="lin"><span>Bruto total</span><b>' + moeda(n.bruto1) + "</b></div>";
        h += '<div class="lin"><span>Líquido (50%)</span><b>' + moeda(n.liquido1) + "</b></div>";
      } else {
        h += '<div class="lin"><span>Bruto</span><b>' + moeda(n.bruto01) + "</b></div>";
        h += '<div class="lin"><span>Líquido (50%)</span><b>' + moeda(n.liquido01) + "</b></div>";
      }
      return { titulo: um ? "Faturamento a 1%" : "Faturamento a 0,1%", corpo: h, nivel: um ? "verde" : "amarelo" };
    }
    if (id === "ads-1" || id === "ads-01" || id === "ads-003") {
      var key = id === "ads-1" ? "c1" : id === "ads-01" ? "c01" : "c003";
      var ad = n.ads[key];
      var rot = id === "ads-1" ? "1%" : id === "ads-01" ? "0,1%" : "0,03%";
      h = '<p class="lead">Meta de 500 vendas · conversão ' + rot + "</p>";
      h += '<div class="lin"><span>Impressões</span><b>' + (id === "ads-003" ? "~1,667 milhão" : milhar(ad.impressoes)) + "</b></div>";
      h += '<div class="lin"><span>Investimento</span><b>' + (id === "ads-003" ? "~" : "") + moeda(ad.gasto) + "</b></div>";
      h += '<div class="lin"><span>CPA</span><b>' + (id === "ads-003" ? "~" : "") + moeda(ad.cpa) + "</b></div>";
      h += '<div class="lin"><span>Lucro líquido</span><b>' + moeda(ad.lucro) + "</b></div>";
      h += '<div class="lin"><span>ROI</span><b>' + (ad.roiTipo === "x" ? String(ad.roi).replace(".", ",") + "x" : pctTxt(ad.roi, 0)) + "</b></div>";
      h += '<p class="obs">CPM médio R$ 38. Benchmarks Trafius: infoprodutos R$ 18–32, saúde R$ 28–50. Lucro = 50% do bruto menos o anúncio.</p>';
      h += htmlFontes(["trafius"]);
      return { titulo: "Anúncios · " + rot, corpo: h, nivel: ad.nivel };
    }
    if (id === "teste-ads") {
      h = '<p class="lead">Funil e teste de R$ 1.500–2.000 antes de escalar.</p>';
      h += "<p>O cenário de 0,03% fica no prejuízo. Por isso o primeiro passo é um teste pequeno, com o público aquecido.</p>";
      h += htmlFontes(["trafius"]);
      return { titulo: "Teste antes de escalar", corpo: h, nivel: "amarelo" };
    }
    if (id.indexOf("funil-") === 0) {
      f = achar(D().FUNIL, id.slice(6));
      if (!f) return { titulo: "Funil", corpo: '<p class="aviso-bloco">Etapa não encontrada.</p>', nivel: "azul" };
      return { titulo: f.nome, corpo: '<p class="lead">' + esc(f.texto) + "</p>", nivel: "azul" };
    }
    if (id.indexOf("dor-") === 0) {
      d = achar(D().DORES, id.slice(4));
      if (!d) return { titulo: "Dor", corpo: '<p class="aviso-bloco">Dado não encontrado.</p>', nivel: "azul" };
      h = '<p class="lead">' + esc(d.valor) + " · " + esc(d.titulo) + "</p><p>" + esc(d.detalhe) + "</p>";
      h += htmlFontes(d.fontes);
      return { titulo: d.titulo, corpo: h, nivel: d.nivel };
    }
    if (id === "hipoteses") {
      h = '<p class="lead">Hipóteses sem validação</p><ul class="swot-lista">';
      D().HIPOTESES.forEach(function (x) { h += "<li>" + esc(x.texto) + "</li>"; });
      h += "</ul>";
      h += htmlFontes(["apaEarly", "trends"]);
      return { titulo: "Hipóteses sem validação", corpo: h, nivel: "azul" };
    }
    if (id === "trends") {
      h = '<p class="lead">Google Trends · pendente</p>';
      h += "<p>A consulta ao endpoint público, para o Brasil e os últimos 12 meses, retornou HTTP 429. Não há dados de 12 meses nem de 5 anos. Isso não significa falta de volume de busca: não foi possível saber.</p>";
      h += htmlFontes(["trends"]);
      return { titulo: "Google Trends pendente", corpo: h, nivel: "amarelo" };
    }
    if (id.indexOf("prod-") === 0) {
      p = achar(D().PRODUTOS, id.slice(5));
      if (!p) return { titulo: "Produto", corpo: '<p class="aviso-bloco">Produto não encontrado.</p>', nivel: "azul" };
      h = '<p class="lead">' + esc(p.nome) + "</p>";
      h += '<div class="lin"><span>Subnicho</span><b>' + esc(p.nicho) + "</b></div>";
      h += '<div class="lin"><span>Quem aparece</span><b>' + esc(p.lider) + "</b></div>";
      h += '<p class="obs">' + esc(p.nota) + "</p>";
      return { titulo: p.nome, corpo: h, nivel: p.carroChefe ? "verde" : "amarelo" };
    }
    if (id === "etica") {
      h = '<p class="lead">Antes de CRN e CRP, apresentar-se como formandos.</p>';
      h += "<p>Ariane: formanda em Nutrição, aguardando CRN. André Faleiro: formando em Psicologia, sem CRP. Sem os títulos de nutricionista e psicólogo.</p>";
      h += "<p>Produtos para estudantes são os mais seguros agora. A Resolução CFN 856/2026 vigora em 23/01/2027: informar o uso de IA e não simular resultados.</p>";
      h += htmlFontes(["leiNutri", "leiPsi", "cfn856", "g1Cfn", "cfn156", "cfn599", "cfpIa", "cfpNota", "cfpGuias", "cfp924", "eticaPsi", "lgpd", "crn10"]);
      return { titulo: "Alerta ético e regulatório", corpo: h, nivel: "vermelho" };
    }
    if (id.indexOf("camp-") === 0) {
      c = achar(D().CAMPANHAS, id.slice(5));
      if (!c) return { titulo: "Campanha", corpo: '<p class="aviso-bloco">Campanha não encontrada.</p>', nivel: "azul" };
      h = '<p class="lead">Rascunho a definir · ' + esc(c.nome) + "</p>";
      h += '<div class="lin"><span>Dor</span><b>' + esc(c.dor) + "</b></div>";
      h += '<div class="lin"><span>Produto</span><b>' + esc(c.produto) + "</b></div>";
      h += '<div class="lin"><span>Gancho</span><b>' + esc(c.gancho) + "</b></div>";
      h += '<div class="lin"><span>Formato</span><b>' + esc(c.formato) + "</b></div>";
      if (c.hipotese) h += '<p class="obs">Este subgrupo está em Hipóteses sem validação.</p>';
      h += '<p class="nota">Ângulo sugerido: ' + esc(D().ANGULO) + "</p>";
      h += htmlFontes(c.fontes);
      return { titulo: c.nome, corpo: h, nivel: c.hipotese ? "amarelo" : "azul" };
    }
    if (id.indexOf("check-") === 0) {
      c = achar(D().CAMPANHAS, id.slice(6));
      if (!c) return { titulo: "CHECK", corpo: '<p class="aviso-bloco">Campanha não encontrada.</p>', nivel: "azul" };
      m = store.check[c.id] || {};
      h = '<p class="lead">' + esc(c.nome) + "</p>";
      h += '<p class="nota">Preencha o número real. Em branco = ainda não medido.</p>';
      D().CHECK_CAMPOS.forEach(function (campo) {
        h += '<label class="campo">' + esc(campo.nome) + '<input id="chk-' + campo.id + '" value="' + esc(m[campo.id] || "") + '" placeholder="A preencher"></label>';
      });
      h += '<button type="button" class="pill pri" data-act="salvar-check" data-id="' + esc(c.id) + '">Salvar neste celular</button>';
      return { titulo: "CHECK · " + c.nome, corpo: h, nivel: "azul" };
    }
    if (id.indexOf("futuro-") === 0) {
      et = achar(D().FUTURO, id.slice(7));
      if (!et) return { titulo: "Planejamento", corpo: '<p class="aviso-bloco">Etapa não encontrada.</p>', nivel: "azul" };
      h = '<p class="lead">' + esc(et.nome) + " · a definir</p>";
      h += '<p class="nota">Cronograma desenhado em ' + esc(D().DATA_PLANO) + ". Escreva o combinado desta etapa.</p>";
      h += '<label class="campo">A definir<textarea id="fut-txt" maxlength="400">' + esc(store.futuro[et.id] || "") + "</textarea></label>";
      h += '<button type="button" class="pill pri" data-act="salvar-futuro" data-id="' + esc(et.id) + '">Salvar neste celular</button>';
      return { titulo: et.nome, corpo: h, nivel: "amarelo" };
    }
    if (id.indexOf("sub-") === 0) {
      s = achar(D().SUBGRUPOS, id.slice(4));
      if (!s) return { titulo: "Subgrupo", corpo: '<p class="aviso-bloco">Subgrupo não encontrado.</p>', nivel: "azul" };
      h = '<p class="lead">' + esc(s.nome) + "</p>";
      h += '<div class="lin"><span>Volume</span><b>' + milhar(s.valor) + (s.estimativa ? " · estimativa" : "") + "</b></div>";
      h += '<div class="lin"><span>Quando</span><b>' + esc(s.quando) + "</b></div>";
      if (s.extra) h += '<p class="obs">' + esc(s.extra) + "</p>";
      h += htmlFontes(s.fontes);
      return { titulo: s.area + " · " + s.nome, corpo: h, nivel: s.estimativa ? "amarelo" : "azul" };
    }
    return { titulo: "Detalhe", corpo: '<p class="aviso-bloco">Não achei este detalhe.</p>', nivel: "azul" };
  }

  function htmlSubgrupos() {
    var h = '<div class="grade">', i, s;
    for (i = 0; i < D().SUBGRUPOS.length; i++) {
      s = D().SUBGRUPOS[i];
      h += '<button type="button" class="scard nv-azul" data-act="pop" data-id="sub-' + s.id + '">';
      h += '<span class="selo swot">' + esc(s.area) + "</span>";
      h += '<span class="tt">' + esc(s.nome) + "</span>";
      h += '<span class="grande nome">' + milhar(s.valor) + "</span></button>";
    }
    return h + "</div>";
  }

  function htmlPagina(aba, store) {
    return htmlAba(aba || "plan", store);
  }

  root.GookiPsicoRegras = {
    STORE_KEY: STORE_KEY, ABAS: ABAS,
    milhar: milhar, moeda: moeda, parseNum: parseNum, calcular: calcular,
    vazio: vazio, lerStore: lerStore, salvarStore: salvarStore, normalizar: normalizar,
    htmlAbas: htmlAbas, htmlAba: htmlAba, htmlPagina: htmlPagina, htmlCalcOut: htmlCalcOut,
    popup: popup, pulsosPlan: pulsosPlan, fontesDe: fontesDe, htmlFontes: htmlFontes
  };

  if (typeof document === "undefined") return;

  var estado = { aba: "plan", store: lerStore(localStorage), modal: null };
  try {
    var abaSalva = sessionStorage.getItem("gooki_psico_aba");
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
    var k = encodeURIComponent(kAtual());
    var links = [
      [hrefPainel(), "Painel", false],
      ["psiconutricao.html" + (kAtual() ? "?k=" + k : ""), "Psiconutrição", true],
      ["automacao-ia.html" + (kAtual() ? "?k=" + k : ""), "Automação IA", false]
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
      if (out && estado.store.calc.investimento) {
        out.innerHTML = htmlCalcOut(calcular(estado.store.calc));
      }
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
      try { sessionStorage.setItem("gooki_psico_aba", qual); } catch (e) {}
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
        investimento: campo("calc-inv"),
        cpm: campo("calc-cpm"),
        conversao: campo("calc-conv"),
        preco: campo("calc-preco")
      };
      estado.store = salvarStore(localStorage, estado.store);
      var r = calcular(estado.store.calc);
      var box = $("calc-out");
      if (box) box.innerHTML = htmlCalcOut(r);
      return;
    }
    if (a === "salvar-check") {
      var cid = t.getAttribute("data-id");
      var linha = {};
      D().CHECK_CAMPOS.forEach(function (c) { linha[c.id] = String(campo("chk-" + c.id) || "").trim(); });
      estado.store.check[cid] = linha;
      estado.store = salvarStore(localStorage, estado.store);
      fecharModal();
      render();
      return;
    }
    if (a === "act-toggle") {
      var aid = t.getAttribute("data-id");
      estado.store.act[aid] = !estado.store.act[aid];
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
