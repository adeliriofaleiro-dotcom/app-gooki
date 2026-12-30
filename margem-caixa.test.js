"use strict";
var assert = require("assert");
var fs = require("fs");
require("./nf-biblioteca-data.js");
require("./margem-caixa.js");
require("./comando.js");

var M = global.GookiMargemCaixa;
var C = global.GookiComandoRegras;
var B = global.GookiNFBiblioteca;

var dez = M.faturamentoMes("2026-12");
var ativas = B.NOTAS.filter(function (n) { return n.mes === "2026-12" && n.status !== "cancelada"; });
var soma = Math.round(ativas.reduce(function (s, n) { return s + n.valor; }, 0) * 100) / 100;
assert.strictEqual(dez.valor, soma, "faturamento de dezembro sai da Biblioteca de NFs");
assert.strictEqual(dez.ativas, ativas.length);
assert.ok(dez.valor > 0);
assert.strictEqual(M.META_DEZ, 36000);

var meta = M.metaDezembro();
assert.strictEqual(meta.faturamento.valor, soma);
assert.strictEqual(meta.falta, Math.max(0, Math.round((36000 - soma) * 100) / 100));
assert.strictEqual(meta.bateu, soma >= 36000);
assert.ok(meta.pct > 90);

var store = M.vazio();
var m = M.margemProduto(store, "panetone-120", "b2b");
assert.strictEqual(m.preco, 24.9);
assert.strictEqual(m.custoPadrao, true);
assert.strictEqual(m.margemRs, Math.round((24.9 - 12) * 100) / 100);
assert.ok(m.margemPct > 0);
assert.ok(m.equilibrio > 0);

store = M.atualizarProduto(store, "panetone-120", { custo: "10,00", precoB2B: "24,90", precoVarejo: "32,00" });
assert.strictEqual(store.produtos["panetone-120"].custoPadrao, false);
var varejo = M.margemProduto(store, "panetone-120", "varejo");
assert.strictEqual(varejo.preco, 32);
assert.strictEqual(varejo.margemRs, 22);

var apertada = M.atualizarProduto(M.vazio(), "pao", { custo: "9", precoB2B: "10" });
var pao = M.margemProduto(apertada, "pao", "b2b");
assert.strictEqual(pao.apertada, true);

var proj = M.projecao(M.vazio());
assert.strictEqual(proj.atualMensal, soma);
assert.strictEqual(proj.metaAnual2027, 1000000);
assert.strictEqual(proj.despesas, 33900.59);
assert.strictEqual(proj.caixaReal, null);
assert.strictEqual(proj.reserva, null);

var html = M.html({ store: M.vazio() });
assert.ok(html.indexOf("Margem &amp; Caixa") >= 0);
assert.ok(html.indexOf("Simulador de margem por produto") >= 0);
assert.ok(html.indexOf("B2B") >= 0 && html.indexOf("Varejo") >= 0);
assert.ok(html.indexOf("custo padrão editável") >= 0);
assert.ok(html.indexOf("ficha técnica") >= 0);
assert.ok(html.indexOf("Ponto de equilíbrio") >= 0);
assert.ok(html.indexOf("Projeção de caixa") >= 0);
assert.ok(html.indexOf("R$ 1 milhão/ano") >= 0 || html.indexOf("1 milhão") >= 0);
assert.ok(html.indexOf(M.moeda(soma)) >= 0);
assert.ok(html.indexOf("Biblioteca de NFs") >= 0);
assert.ok(html.indexOf("NutriMaster é cliente") >= 0);
assert.ok(html.indexOf("sem açúcar refinado") >= 0);
assert.strictEqual(html.toLowerCase().indexOf("granola"), -1);
assert.ok(!/sem açúcar(?! refinado)/i.test(html));
assert.strictEqual((html.match(/ponto-alerta pulso/g) || []).length <= 1, true);

var aba = C.htmlAba("operacao", { sub: "margem", margem: M.vazio() });
assert.ok(aba.indexOf('data-qual="margem"') >= 0);
assert.ok(aba.indexOf("Margem &amp; Caixa") >= 0);
assert.ok(aba.indexOf("Simulador de margem") >= 0);

var pop = M.htmlPopupMeta();
assert.ok(pop.indexOf(M.moeda(soma)) >= 0);
assert.ok(pop.indexOf("Biblioteca de NFs") >= 0);

["margem-caixa.js", "painel.html"].forEach(function (f) {
  var t = fs.readFileSync(f, "utf8");
  assert.strictEqual(t.toLowerCase().indexOf("granola"), -1, f);
});
assert.ok(fs.readFileSync("painel.html", "utf8").indexOf("margem-caixa.js") >= 0);

var mem = {};
var storage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
  setItem: function (k, v) { mem[k] = String(v); }
};
M.salvarStore(storage, store);
assert.strictEqual(M.lerStore(storage).produtos["panetone-120"].custo, 10);

console.log("margem-caixa.test.js ok (" + dez.ativas + " NFs de dezembro, " + M.moeda(soma) + ")");
