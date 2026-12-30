"use strict";
var assert = require("assert");
var fs = require("fs");
require("./psiconutricao-dados.js");
require("./psiconutricao.js");

var D = global.GookiPsicoDados;
var R = global.GookiPsicoRegras;
var n = D.NUMEROS;

assert.strictEqual(n.psiRegistrados, 616817);
assert.strictEqual(n.psiEstudantes, 410342);
assert.strictEqual(n.psiFormados[2023], 42706);
assert.strictEqual(n.psiFormados[2024], 49065);
assert.strictEqual(n.psiFormados[2025], 44231);
assert.strictEqual(n.psiPublico, 616817 + 410342);
assert.strictEqual(n.nutriRegistradas, 264695);
assert.strictEqual(n.nutriEstudantes, 207008);
assert.strictEqual(n.nutriEadPct, 55.5);
assert.strictEqual(n.nutriFormados[2023], 22383);
assert.strictEqual(n.nutriFormados[2024], 22419);
assert.strictEqual(n.nutriFormados[2025], 24363);
assert.strictEqual(n.nutriPublico, 264695 + 207008);
assert.strictEqual(n.clinicaPsi, 371028);
assert.strictEqual(n.clinicaNutri, 144788);
assert.strictEqual(n.total, 1498862);
assert.strictEqual(n.total, n.psiPublico + n.nutriPublico);
assert.strictEqual(n.psiBruto1, 1027159);
assert.strictEqual(n.nutriBruto1, 471703);
assert.strictEqual(n.vendas1, 14989);
assert.strictEqual(n.bruto1, 1498862);
assert.strictEqual(n.liquido1, 749431);
assert.strictEqual(n.bruto01, 149886);
assert.strictEqual(n.liquido01, 74943);
assert.strictEqual(n.cpm, 38);
assert.strictEqual(n.ads.c1.impressoes, 50000);
assert.strictEqual(n.ads.c1.gasto, 1900);
assert.strictEqual(n.ads.c1.cpa, 3.8);
assert.strictEqual(n.ads.c1.lucro, 23100);
assert.strictEqual(n.ads.c1.roi, 12.2);
assert.strictEqual(n.ads.c01.impressoes, 500000);
assert.strictEqual(n.ads.c01.gasto, 19000);
assert.strictEqual(n.ads.c01.lucro, 6000);
assert.strictEqual(n.ads.c003.lucro, -38300);
assert.strictEqual(n.ads.c003.roi, -61);
assert.strictEqual(n.ads.c003.nivel, "vermelho");
assert.strictEqual(n.ads.c1.nivel, "verde");

assert.strictEqual(R.milhar(616817), "616.817");
assert.strictEqual(R.milhar(1498862), "1.498.862");
assert.strictEqual(R.moeda(749431), "R$ 749.431,00");
assert.strictEqual(R.moeda(-38300), "−R$ 38.300,00");
assert.strictEqual(R.moeda(3.8), "R$ 3,80");

var htmlPlan = R.htmlAba("plan", R.vazio());
assert.ok(htmlPlan.indexOf("1.498.862") >= 0);
assert.ok(htmlPlan.indexOf("616.817") < 0);
assert.ok(htmlPlan.indexOf("~516 mil") >= 0);
assert.ok(htmlPlan.indexOf("R$ 749.431,00") >= 0);
assert.ok(htmlPlan.indexOf("R$ 74.943,00") >= 0);
assert.ok(htmlPlan.indexOf("1.027.159") >= 0);
assert.ok(htmlPlan.indexOf("471.703") >= 0);
assert.ok(htmlPlan.indexOf("9,1%") >= 0);
assert.ok(htmlPlan.indexOf("54%") >= 0);
assert.ok(htmlPlan.indexOf("46,8%") >= 0);
assert.ok(htmlPlan.indexOf("47%") >= 0);
assert.ok(htmlPlan.indexOf("69%") >= 0);
assert.ok(htmlPlan.indexOf("66%") >= 0);
assert.ok(htmlPlan.indexOf("&gt;40%") >= 0);
assert.ok(htmlPlan.indexOf("Hipóteses sem validação") >= 0);
assert.ok(htmlPlan.indexOf("Google Trends") >= 0);
assert.ok(htmlPlan.indexOf("Comer emocional na prática clínica") >= 0);
assert.ok(htmlPlan.indexOf("Biblioteca de materiais para pacientes") >= 0);
assert.ok(htmlPlan.indexOf("Do estágio ao 1º paciente") >= 0);
assert.ok(htmlPlan.indexOf("23/01/2027") >= 0);
assert.ok(htmlPlan.indexOf("Conteúdo gratuito") >= 0);
assert.ok(htmlPlan.indexOf("Lista ou comunidade") >= 0);
assert.ok(htmlPlan.indexOf("Isca") >= 0);
assert.ok(htmlPlan.indexOf("Oferta") >= 0);
assert.ok(htmlPlan.indexOf("R$ 1.500") >= 0);
assert.strictEqual((htmlPlan.match(/ponto-alerta pulso/g) || []).length, 2);
assert.ok(htmlPlan.indexOf("granola") < 0);

var popTotal = R.popup("total", R.vazio());
assert.ok(popTotal.corpo.indexOf("616.817") >= 0);
assert.ok(popTotal.corpo.indexOf("410.342") >= 0);
assert.ok(popTotal.corpo.indexOf("264.695") >= 0);
assert.ok(popTotal.corpo.indexOf("207.008") >= 0);
assert.ok(popTotal.corpo.indexOf("42.706") >= 0);
assert.ok(popTotal.corpo.indexOf("https://www2.cfp.org.br/infografico/quantos-somos/") >= 0);
assert.ok(popTotal.corpo.indexOf("https://download.inep.gov.br/microdados/microdados_censo_educacao_superior_2025.zip") >= 0);
assert.ok(popTotal.corpo.indexOf("https://www2.camara.leg.br/atividade-legislativa/comissoes/comissoes-permanentes/casp/apresentacoes-em-audiencias-publicas/2026/audiencia-publica-07-04-2026-manuela-dolinsky") >= 0);

var popAds = R.popup("ads-003", R.vazio());
assert.ok(popAds.corpo.indexOf("1,667") >= 0);
assert.ok(popAds.corpo.indexOf("R$ 63.300,00") >= 0);
assert.ok(popAds.corpo.indexOf("−R$ 38.300,00") >= 0);
assert.ok(popAds.corpo.indexOf("https://trafius.com.br/blog/cpm-medio-facebook-ads-brasil-2026") >= 0);
assert.strictEqual(popAds.nivel, "vermelho");

var popDor = R.popup("dor-chatbot", R.vazio());
assert.ok(popDor.corpo.indexOf("9,1%") >= 0);
assert.ok(popDor.corpo.indexOf("4.601") >= 0);
assert.ok(popDor.corpo.indexOf("https://paraibabusiness.com.br/saude-mental-91-dos-brasileiros-ja-usaram-chatbots-para-simular-terapia-diz-panorama/") >= 0);

var popHip = R.popup("hipoteses", R.vazio());
assert.ok(popHip.corpo.indexOf("Hipóteses sem validação") >= 0);
assert.ok(popHip.corpo.indexOf("não retornou dados") >= 0);

var popEtica = R.popup("etica", R.vazio());
assert.ok(popEtica.corpo.indexOf("formandos") >= 0);
assert.ok(popEtica.corpo.indexOf("23/01/2027") >= 0);
assert.ok(popEtica.corpo.indexOf("https://cfn.org.br/cfn-atualiza-codigo-de-etica-e-reforca-protecao-ao-paciente-e-a-pratica-profissional-na-nutricao/") >= 0);

var htmlDo = R.htmlAba("do", R.vazio());
assert.ok(htmlDo.indexOf("Rascunho a definir") >= 0);
assert.ok(htmlDo.indexOf("Estudantes de psicologia") >= 0);
assert.ok(htmlDo.indexOf("Psicólogos recém-formados") >= 0);
assert.ok(htmlDo.indexOf("Psicólogos atuantes") >= 0);
assert.ok(htmlDo.indexOf("Psicólogos não atuantes") >= 0);
assert.ok(htmlDo.indexOf("Área clínica") >= 0);
assert.ok(htmlDo.indexOf("Estudantes de nutrição") >= 0);
assert.ok(htmlDo.indexOf("Nutricionistas atuantes") >= 0);
assert.ok(htmlDo.indexOf("Seu paciente já conversa com a IA") >= 0);
assert.ok(htmlDo.indexOf("quem usa IA substitui quem não usa") >= 0);
assert.strictEqual(D.CAMPANHAS.length, 7);

var popCamp = R.popup("camp-clinica", R.vazio());
assert.ok(popCamp.corpo.indexOf("Rascunho a definir") >= 0);
assert.ok(popCamp.corpo.indexOf("Saiba acolher o que ele traz para a consulta") >= 0);
assert.ok(popCamp.corpo.indexOf("https://") >= 0);

var htmlCheck = R.htmlAba("check", R.vazio());
assert.ok(htmlCheck.indexOf("Taxa de conversão real") >= 0);
assert.ok(htmlCheck.indexOf("CAC / CPA") >= 0);
assert.ok(htmlCheck.indexOf("CPM real") >= 0);
assert.ok(htmlCheck.indexOf("Lucro líquido") >= 0);
assert.ok(htmlCheck.indexOf("A preencher") >= 0);
assert.ok(htmlCheck.indexOf("Calculadora no navegador") >= 0);
assert.ok(htmlCheck.indexOf('class="grade"') >= 0);

var calc = R.calcular({ investimento: "1900", cpm: "38", conversao: "1", preco: "100" });
assert.strictEqual(calc.ok, true);
assert.strictEqual(Math.round(calc.impressoes), 50000);
assert.strictEqual(Math.round(calc.vendas), 500);
assert.strictEqual(Math.round(calc.cac * 100) / 100, 3.8);
assert.strictEqual(Math.round(calc.lucro), 23100);
assert.ok(calc.roi > 12);
assert.ok(R.htmlCalcOut(calc).indexOf("12,2x") >= 0);

var htmlAct = R.htmlAba("act", R.vazio());
assert.ok(htmlAct.indexOf("revisão quinzenal") >= 0);
assert.ok(htmlAct.indexOf("Manter, ajustar ou pausar") >= 0);
assert.ok(htmlAct.indexOf("Realocar a verba") >= 0);
assert.ok(htmlAct.indexOf("Construir a venda de conteúdos de psiconutrição") >= 0);
assert.ok(htmlAct.indexOf("30/12/2026") >= 0);
assert.ok(htmlAct.indexOf("A definir") >= 0);
assert.ok(htmlAct.indexOf("Definição de produtos") >= 0);

var mem = {};
var storage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
  setItem: function (k, v) { mem[k] = String(v); }
};
var st = R.vazio();
st.check["est-psi"] = { conversao: "0,4%", cac: "R$ 20", cpm: "R$ 35", roi: "2x", receita: "R$ 1.000", lucro: "R$ 200", leads: "40" };
st.act.manter = true;
st.futuro.produtos = "Lista curta de estudantes";
R.salvarStore(storage, st);
var deNovo = R.lerStore(storage);
assert.strictEqual(deNovo.check["est-psi"].leads, "40");
assert.strictEqual(deNovo.act.manter, true);
assert.strictEqual(deNovo.futuro.produtos, "Lista curta de estudantes");

var html = fs.readFileSync("psiconutricao.html", "utf8");
assert.ok(html.indexOf("Psiconutrição — Plano PDCA") >= 0);
assert.ok(html.indexOf("#FFFBF6") >= 0);
assert.ok(html.indexOf("#3A2412") >= 0);
assert.ok(html.indexOf("#7A5A3C") >= 0);
assert.ok(html.indexOf("#F58444") >= 0);
assert.ok(html.indexOf("#F2B140") >= 0);
assert.ok(html.indexOf("#D41B62") >= 0);
assert.ok(html.indexOf("icons/icon.svg") >= 0);
assert.ok(html.indexOf("psiconutricao-dados.js") >= 0);
assert.ok(html.indexOf("psiconutricao.js") >= 0);
assert.ok(html.indexOf("Josefin Sans") >= 0);
assert.strictEqual(html.indexOf("font-weight:700"), -1);
assert.strictEqual(html.indexOf("font-weight:800"), -1);
assert.ok(html.indexOf("font-weight:600") >= 0);
assert.ok(html.indexOf("min-height:44px") >= 0);
assert.ok(html.indexOf("font-size:16px") >= 0);

["psiconutricao.html", "psiconutricao.js", "psiconutricao-dados.js"].forEach(function (f) {
  var t = fs.readFileSync(f, "utf8");
  assert.strictEqual(t.toLowerCase().indexOf("granola"), -1, f);
  assert.ok(!/sem açúcar(?! refinado)/i.test(t), f);
  assert.strictEqual(t.indexOf("font-weight:700"), -1, f);
});

var painel = fs.readFileSync("painel.js", "utf8");
assert.ok(painel.indexOf("psiconutricao.html?k=") >= 0);
assert.ok(painel.indexOf("Psiconutrição — Plano PDCA") >= 0);
assert.ok(fs.readFileSync("painel.html", "utf8").indexOf("painel.js?v=20261230b") >= 0);

Object.keys(D.FONTES).forEach(function (id) {
  assert.ok(/^https:\/\//.test(D.FONTES[id].url), id);
});

console.log("psiconutricao.test.js ok");
