"use strict";
var assert = require("assert");
var fs = require("fs");
require("./painel.js");
var R = global.GookiPainelRegras;
var hoje = new Date(2026, 11, 17);

function pedido(loja, data, itens) {
  return { loja: loja, data: data, nf: "", pedido_id: loja + data, itens: itens };
}
function item(qtd, na) {
  return { pedido: qtd, na_caixa: !!na, produto: "Pão" };
}

var pedidos = [
  pedido("Pituba", "16/12/2026", [item(15000, false), item(0, false), item(25, false)]),
  pedido("Alphaville", "17/12/2026", [item(5000, false), item(4, true)]),
  pedido("Barra", "18/12/2026", [item(8000, false)])
];

var rec = R.resumoRecompra(pedidos, hoje);
function porLoja(lista, nome) {
  return lista.filter(function (l) { return l.loja === nome; })[0];
}
assert.strictEqual(rec.lojas.length, 3);
assert.strictEqual(porLoja(rec.lojas, "Pituba").nivel, "verde");
assert.strictEqual(porLoja(rec.lojas, "Pituba").dias, 1);
assert.strictEqual(porLoja(rec.lojas, "Pituba").media, null);
assert.strictEqual(porLoja(rec.lojas, "Alphaville").dias, 0);
assert.strictEqual(porLoja(rec.lojas, "Barra").futuro, true);
assert.strictEqual(porLoja(rec.lojas, "Barra").nivel, "verde");
assert.strictEqual(rec.grande, "3 de 3");
assert.strictEqual(rec.nivel, "verde");
assert.ok(R.textoQuando(porLoja(rec.lojas, "Pituba")).indexOf("ontem") >= 0);
assert.ok(R.textoQuando(porLoja(rec.lojas, "Barra")).indexOf("18/12/2026") >= 0);
assert.ok(R.textoMedia(porLoja(rec.lojas, "Pituba")).indexOf("ainda não dá") >= 0);

var antigo = R.ritmoLoja([pedido("Pituba", "01/12/2026", [item(1, false)])], "Pituba", hoje);
assert.strictEqual(antigo.dias, 16);
assert.strictEqual(antigo.nivel, "vermelho");
var atencao = R.ritmoLoja([pedido("Pituba", "08/12/2026", [item(1, false)])], "Pituba", hoje);
assert.strictEqual(atencao.dias, 9);
assert.strictEqual(atencao.nivel, "amarelo");
var ritmo = R.ritmoLoja([
  pedido("Pituba", "01/12/2026", [item(1, false)]),
  pedido("Pituba", "15/12/2026", [item(1, false)])
], "Pituba", hoje);
assert.strictEqual(ritmo.media, 14);
assert.strictEqual(ritmo.dias, 2);
assert.strictEqual(ritmo.nivel, "verde");
var atrasada = R.ritmoLoja([
  pedido("Barra", "01/12/2026", [item(1, false)]),
  pedido("Barra", "05/12/2026", [item(1, false)])
], "Barra", hoje);
assert.strictEqual(atrasada.media, 4);
assert.strictEqual(atrasada.nivel, "vermelho");

var ped = R.resumoPedidos(pedidos, hoje);
assert.strictEqual(ped.abertos, 3);
assert.strictEqual(ped.na, 1);
assert.strictEqual(ped.total, 5);
assert.strictEqual(ped.grande, "1 de 5");
assert.strictEqual(porLoja(ped.lojas, "Pituba").nivel, "vermelho");
assert.strictEqual(porLoja(ped.lojas, "Alphaville").nivel, "amarelo");
assert.strictEqual(porLoja(ped.lojas, "Barra").nivel, "verde");
assert.strictEqual(ped.nivel, "vermelho");
assert.strictEqual(R.caixaDe(pedidos[0]).total, 2);

var est = R.resumoEstoque([
  { status: "green", fornecedor: "NAO MOSTRAR", preco: 10 },
  { status: "yellow" },
  { status: "red" },
  { status: "red" },
  { status: "none" },
  { status: "estranho" }
]);
assert.strictEqual(est.ok, 1);
assert.strictEqual(est.atencao, 1);
assert.strictEqual(est.baixo, 2);
assert.strictEqual(est.olhar, 3);
assert.strictEqual(est.semMinimo, 1);
assert.strictEqual(est.outro, 1);
assert.strictEqual(est.nivel, "vermelho");
assert.strictEqual(JSON.stringify(est).indexOf("NAO MOSTRAR"), -1);

var msg = R.mensagemLoja(rec.lojas[0]);
assert.ok(msg.indexOf("NutriMaster Pituba") >= 0);
assert.ok(msg.indexOf("R$") < 0);
assert.ok(msg.toLowerCase().indexOf("fornecedor") < 0);
assert.ok(msg.indexOf("16/12/2026") >= 0);

assert.strictEqual(R.proximoMarco().id, "entregas");
assert.strictEqual(R.proximoMarco().agora, "Colocar no tablet");
var trinta = R.filtrarMapa(null, "30", "todas").map(function (m) { return m.id; });
assert.deepStrictEqual(trinta, ["entregas", "painel", "redes"]);
assert.deepStrictEqual(R.filtrarMapa(null, "espera", "Financeiro").map(function (m) { return m.id; }), ["omie"]);
assert.strictEqual(R.filtrarMapa(null, "30", "Vendas").length, 0);
assert.ok(R.filtrarMapa(null, "30", "Digital").some(function (m) { return m.id === "redes" && m.etapas[0] === "agora"; }));

var ctx = { k: "chave teste", pedidosUrl: "" };
assert.strictEqual(R.hrefSolucao(R.acharSolucao("pedidos"), ctx), "");
assert.ok(R.hrefSolucao(R.acharSolucao("lucra"), ctx).indexOf("aba=relatorio") >= 0);
assert.ok(R.hrefSolucao(R.acharSolucao("estoque"), ctx).indexOf("#inicio") >= 0);
assert.strictEqual(R.hrefSolucao(R.acharSolucao("metricool"), ctx), "https://app.metricool.com/");
assert.ok(R.hrefSolucao(R.acharSolucao("planilha"), ctx).indexOf("18TD6pMZ3z3mx8TwFOh45HhVIKK_Bq6vHaF3YDflSeFo") >= 0);
assert.ok(R.hrefSolucao(R.acharSolucao("sebrae"), ctx).indexOf("emissornfe.sebrae.com.br") >= 0);
assert.strictEqual(R.hrefSolucao(R.acharSolucao("bartender"), ctx), "");
assert.ok(R.acharSolucao("metricool").obs.indexOf("arianefaleiro") >= 0);
assert.ok(R.acharSolucao("hubnexxo").obs.indexOf("adm@amogooki.com") >= 0);
assert.ok(R.acharSolucao("bartender").obs.indexOf("PaoMultigraos.btw") >= 0);
assert.ok(R.acharSolucao("bartender").obs.indexOf("ELGIN L42PRO") >= 0);

var mem = {};
global.localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
  setItem: function (k, v) { mem[k] = String(v); }
};
var vistos = [];
global.GOOKI_SYNC_CLIQUES = function (ev) { vistos.push(ev); };
assert.strictEqual(global.GOOKI_PAINEL_CLIQUES.registrar("card:estoque"), 1);
assert.strictEqual(global.GOOKI_PAINEL_CLIQUES.registrar("card:estoque"), 2);
assert.strictEqual(vistos.length, 2);
assert.strictEqual(vistos[1].total, 2);
assert.strictEqual(global.GOOKI_PAINEL_CLIQUES.ler()["card:estoque"].n, 2);

var index = fs.readFileSync("index.html", "utf8");
var home = index.split("function homeHtml")[1].split("function itemBtn")[0];
assert.ok(home.indexOf("Baixar estoque") >= 0);
assert.ok(home.indexOf("Pedidos dos clientes") >= 0);
assert.ok(home.indexOf("Painel") < 0);
assert.ok(home.indexOf("fornecedor") < 0);
var navPos = index.indexOf("if(S.perfil!=='ariane' || !S.paired)");
var painelPos = index.indexOf("painel.html?k=");
assert.ok(navPos >= 0 && painelPos > navPos);
assert.ok(index.indexOf("if(S.perfil==='ariane') aplicarHashAriane") >= 0);

var nutri = fs.readFileSync("nutrimaster.html", "utf8");
var bloco = nutri.split("if (ehAriane()) {")[1].split("var cp")[0];
assert.ok(bloco.indexOf("painel.html?k=") >= 0);
assert.ok(nutri.indexOf('aba = ehAriane() ? "cruzamento" : "cozinha"') >= 0);
assert.ok(nutri.indexOf("function renderCozinha") >= 0);

var src = fs.readFileSync("painel.js", "utf8");
assert.strictEqual(src.toLowerCase().indexOf("fornecedor"), -1);
assert.strictEqual(src.indexOf("R$"), -1);

assert.strictEqual(R.rotuloClique("abrir:loja-Pituba"), "Abriu os pedidos da loja Pituba");
assert.strictEqual(R.rotuloClique("abrir:nm"), "Abriu Pedidos NutriMaster");
assert.strictEqual(R.rotuloClique("abrir:pedidos"), "Abriu Pedidos NutriMaster");
assert.strictEqual(R.rotuloClique("sol:metricool"), "Abriu o detalhe da ferramenta Metricool");
assert.strictEqual(R.rotuloClique("abrir:hubnexxo"), "Abriu o detalhe da ferramenta HubNexxo");
assert.strictEqual(R.rotuloClique("copiar:Barra"), "Copiou o lembrete da loja Barra");
assert.ok(R.rotuloClique("abrir:loja-Pituba").indexOf("loja-") < 0);
["abrir:nm", "abrir:loja-Pituba", "sol:metricool", "copiar:Barra"].forEach(function (id) {
  var t = R.rotuloClique(id);
  assert.ok(t.indexOf(":") < 0, t);
});

console.log("painel.test.js ok");
