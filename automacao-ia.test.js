"use strict";
var assert = require("assert");
var fs = require("fs");
require("./automacao-ia-dados.js");
require("./automacao-ia.js");

var D = global.GookiAutoDados;
var R = global.GookiAutoRegras;
var n = D.NUMEROS;

assert.strictEqual(n.sebraeMi, 24.6);
assert.strictEqual(n.sebraeMeiPct, 56);
assert.strictEqual(n.mapaAtivas, 25547207);
assert.strictEqual(n.mapaMei, 13691148);
assert.strictEqual(n.receitaMe, 23185558);
assert.strictEqual(n.receitaEpp, 1643805);
assert.strictEqual(n.simples, 21560785);
assert.strictEqual(n.iaSebrae, 52);
assert.strictEqual(n.iaCetic1049, 15);
assert.strictEqual(n.horasBuro, 9);
assert.strictEqual(n.zapPct, 82);
assert.strictEqual(n.meta, 100000);
assert.strictEqual(n.cenario197.clientes, 508);
assert.strictEqual(n.cenario497.clientes, 202);
assert.strictEqual(n.cenario997.clientes, 101);
assert.strictEqual(n.soImplantacao.novos, 50);
assert.strictEqual(n.impl497Mes.novos, 41);
assert.strictEqual(n.impl497Media.clientes, 151);
assert.strictEqual(508 * 197, 100076);
assert.strictEqual(202 * 497, 100394);
assert.strictEqual(101 * 997, 100697);

assert.strictEqual(R.milhar(25547207), "25.547.207");
assert.strictEqual(R.milhar(13691148), "13.691.148");
assert.strictEqual(R.moeda(100000), "R$ 100.000,00");
assert.strictEqual(R.moeda(100076), "R$ 100.076,00");

var htmlPlan = R.htmlAba("plan", R.vazio());
assert.ok(htmlPlan.indexOf("R$ 100 mil") >= 0);
assert.ok(htmlPlan.indexOf("24,6 mi") >= 0);
assert.ok(htmlPlan.indexOf("52%") >= 0);
assert.ok(htmlPlan.indexOf("508") >= 0);
assert.ok(htmlPlan.indexOf("202 clientes") >= 0);
assert.ok(htmlPlan.indexOf("101 clientes") >= 0);
assert.ok(htmlPlan.indexOf("50 novos/mês") >= 0);
assert.ok(htmlPlan.indexOf("41 no mês") >= 0);
assert.ok(htmlPlan.indexOf("151 na média") >= 0);
assert.ok(htmlPlan.indexOf("automatizar o negócio com IA") >= 0);
assert.ok(htmlPlan.indexOf("R$ 81.000") >= 0);
assert.ok(htmlPlan.indexOf("R$ 110.000") >= 0);
assert.ok(htmlPlan.indexOf("R$ 140.000") >= 0);
assert.ok(htmlPlan.indexOf("R$ 360.000") >= 0);
assert.ok(htmlPlan.indexOf("R$ 4.800.000") >= 0);
assert.ok(htmlPlan.indexOf("25.547.207") >= 0);
assert.ok(htmlPlan.indexOf("13.691.148") >= 0);
assert.ok(htmlPlan.indexOf("23.185.558") >= 0);
assert.ok(htmlPlan.indexOf("1.643.805") >= 0);
assert.ok(htmlPlan.indexOf("21.560.785") >= 0);
assert.ok(htmlPlan.indexOf("15%") >= 0);
assert.ok(htmlPlan.indexOf("9 h") >= 0);
assert.ok(htmlPlan.indexOf("82%") >= 0);
assert.ok(htmlPlan.indexOf("Hipóteses sem validação") >= 0);
assert.ok(htmlPlan.indexOf("Serviços profissionais") >= 0);
assert.ok(htmlPlan.indexOf("Informação e comunicação") >= 0);
assert.ok(htmlPlan.indexOf("imobiliárias") >= 0);
assert.ok(htmlPlan.indexOf("administrativas") >= 0);
assert.ok(htmlPlan.indexOf("Alta") >= 0);
assert.ok(htmlPlan.indexOf("Média") >= 0);
assert.ok(htmlPlan.indexOf("Baixa") >= 0);
assert.strictEqual((htmlPlan.match(/ponto-alerta pulso/g) || []).length, 2);
assert.ok(htmlPlan.indexOf("granola") < 0);

var popMei = R.popup("def-mei", R.vazio());
assert.ok(popMei.corpo.indexOf("1 empregado") >= 0);
assert.ok(popMei.corpo.indexOf("https://www.gov.br/pt-br/servicos/realizar-registro-como-microempreendedor-individual-mei") >= 0);
assert.ok(popMei.corpo.indexOf("https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp238.htm") >= 0);

var popMapa = R.popup("vol-mapa", R.vazio());
assert.ok(popMapa.corpo.indexOf("25.547.207") >= 0);
assert.ok(popMapa.corpo.indexOf("13.691.148") >= 0);
assert.ok(popMapa.corpo.indexOf("https://www.gov.br/empresas-e-negocios/pt-br/mapa-de-empresas/boletins/boletim-mapa-de-empresas-2o-quadrimestre-2026.pdf") >= 0);

var popDiv = R.popup("diverg", R.vazio());
assert.ok(popDiv.corpo.indexOf("Divergências") >= 0);
assert.ok(popDiv.corpo.indexOf("52%") >= 0);
assert.ok(popDiv.corpo.indexOf("17%") >= 0);

var popMeta = R.popup("meta", R.vazio());
assert.ok(popMeta.corpo.indexOf("508") >= 0);
assert.ok(popMeta.corpo.indexOf("202") >= 0);
assert.ok(popMeta.corpo.indexOf("101") >= 0);
assert.ok(popMeta.corpo.indexOf("50 novos") >= 0);
assert.ok(popMeta.corpo.indexOf("41 novos") >= 0);
assert.ok(popMeta.corpo.indexOf("151") >= 0);
assert.ok(popMeta.corpo.indexOf("https://") >= 0);

var popHip = R.popup("hipoteses", R.vazio());
assert.ok(popHip.corpo.indexOf("disposição de pagar") >= 0);

var popGru = R.popup("gru-cnaeM", R.vazio());
assert.ok(popGru.corpo.indexOf("1.820.876") >= 0);
assert.ok(popGru.corpo.indexOf("Alta") >= 0);
assert.ok(popGru.corpo.indexOf("retrabalho manual") >= 0);
assert.ok(popGru.corpo.indexOf("https://") >= 0);

var htmlDo = R.htmlAba("do", R.vazio());
assert.ok(htmlDo.indexOf("Rascunho a definir") >= 0);
assert.strictEqual(D.CAMPANHAS.length, 5);
assert.ok(htmlDo.indexOf("contabilidade") >= 0);
assert.ok(htmlDo.indexOf("EPPs") >= 0);
var popCamp = R.popup("camp-prof", R.vazio());
assert.ok(popCamp.corpo.indexOf("Rascunho a definir") >= 0);
assert.ok(popCamp.corpo.indexOf("Automatizar o negócio com IA") >= 0);

var htmlCheck = R.htmlAba("check", R.vazio());
assert.ok(htmlCheck.indexOf("Clientes ativos") >= 0);
assert.ok(htmlCheck.indexOf("MRR vs meta de R$ 100 mil") >= 0);
assert.ok(htmlCheck.indexOf("CAC") >= 0);
assert.ok(htmlCheck.indexOf("Churn") >= 0);
assert.ok(htmlCheck.indexOf("Ticket médio") >= 0);
assert.ok(htmlCheck.indexOf("A preencher") >= 0);
assert.ok(htmlCheck.indexOf("Calculadora no navegador") >= 0);

var calc = R.calcular({ preco: "497", implantacao: "0", churn: "0", novos: "20" });
assert.strictEqual(calc.ok, true);
assert.strictEqual(calc.meses, 11);
assert.ok(calc.fat >= 100000);
var calc41 = R.calcular({ preco: "497", implantacao: "2000", churn: "0", novos: "41" });
assert.strictEqual(calc41.meses, 1);
assert.ok(R.htmlCalcOut(calc41).indexOf("1") >= 0);

var htmlAct = R.htmlAba("act", R.vazio());
assert.ok(htmlAct.indexOf("revisão periódica") >= 0);
assert.ok(htmlAct.indexOf("A definir") >= 0);
assert.ok(htmlAct.indexOf("Segmento inicial") >= 0);
assert.ok(htmlAct.indexOf("30/12/2026") >= 0);

var mem = {};
var storage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
  setItem: function (k, v) { mem[k] = String(v); }
};
var st = R.vazio();
st.check.geral = { ativos: "12", mrr: "6000", cac: "", churn: "", ticket: "497", conversao: "", roi: "" };
st.act.segmento = true;
st.futuro.segmento = "Serviços profissionais";
R.salvarStore(storage, st);
var deNovo = R.lerStore(storage);
assert.strictEqual(deNovo.check.geral.ativos, "12");
assert.strictEqual(deNovo.act.segmento, true);
assert.strictEqual(deNovo.futuro.segmento, "Serviços profissionais");

var html = fs.readFileSync("automacao-ia.html", "utf8");
assert.ok(html.indexOf("Automação com IA para Pequenos Negócios — Plano PDCA") >= 0);
assert.ok(html.indexOf("#FFFBF6") >= 0);
assert.ok(html.indexOf("#3A2412") >= 0);
assert.ok(html.indexOf("#7A5A3C") >= 0);
assert.ok(html.indexOf("#F58444") >= 0);
assert.ok(html.indexOf("#F2B140") >= 0);
assert.ok(html.indexOf("#D41B62") >= 0);
assert.ok(html.indexOf("icons/icon.svg") >= 0);
assert.ok(html.indexOf("automacao-ia-dados.js") >= 0);
assert.ok(html.indexOf("automacao-ia.js") >= 0);
assert.strictEqual(html.indexOf("font-weight:700"), -1);
assert.strictEqual(html.indexOf("font-weight:800"), -1);
assert.ok(html.indexOf("min-height:44px") >= 0);

["automacao-ia.html", "automacao-ia.js", "automacao-ia-dados.js"].forEach(function (f) {
  var t = fs.readFileSync(f, "utf8");
  assert.strictEqual(t.toLowerCase().indexOf("granola"), -1, f);
  assert.ok(!/sem açúcar(?! refinado)/i.test(t), f);
});

assert.ok(fs.readFileSync("painel.js", "utf8").indexOf("automacao-ia.html?k=") >= 0);
Object.keys(D.FONTES).forEach(function (id) {
  assert.ok(/^https:\/\//.test(D.FONTES[id].url), id);
});

console.log("automacao-ia.test.js ok");
