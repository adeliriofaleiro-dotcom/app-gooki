"use strict";
var assert = require("assert");
var fs = require("fs");
require("./entregas.js");
var E = global.GookiEntregas;

var agora = new Date(2026, 11, 25, 15, 0);
var pedidos = [
  { id: "p1", cliente: "Iara Lima", itens: [{ nome: "Chocotone 200g", qtd: 4 }], entrega: "2026-12-24T10:00", forma: "Retirada", status: "pronto" },
  { id: "p2", cliente: "Helena", itens: [{ nome: "Cookie", qtd: 10 }], entrega: "2026-12-25T10:00", forma: "Retirada", status: "recebido" },
  { id: "p3", cliente: "Poke Paseo", itens: [{ nome: "Brownie Funcional sem açúcar refinado", qtd: 30 }], entrega: "2026-12-26T12:00", forma: "Motoboy", status: "producao" },
  { id: "p4", cliente: "Joselita", itens: [{ nome: "Cuca de banana", qtd: 1 }], entrega: "2026-12-08T16:00", forma: "Retirada", status: "entregue", entregueEm: "2026-12-08T20:01:34.058Z" },
  { id: "p5", cliente: "Hoje", itens: [{ nome: "Panetone 200 g", qtd: 1 }], entrega: "2026-12-25T09:00", forma: "Retirada", status: "entregue", entregueEm: "2026-12-25T11:00:00.000Z" },
  { id: "p6", cliente: "Cancelado", itens: [{ nome: "Muffin", qtd: 2 }], entrega: "2026-12-25T18:00", forma: "Retirada", status: "recebido" }
];
var cancelamentos = [{ id: "p6", cancelado_por: "Ariane Faleiro", cancelado_em_br: "25/12/2026 09:30" }];

assert.strictEqual(E.isLate(pedidos[1], agora), true, "recebido com hora passada atrasa");
assert.strictEqual(E.isLate(pedidos[0], agora), false, "pronto não entra como atraso de produção");
assert.strictEqual(E.rotuloPagamento("pago"), "Pago");
assert.strictEqual(E.nivelPagamento("pendente"), "vermelho");
assert.strictEqual(E.nivelPagamento("conferir"), "amarelo");
assert.strictEqual(E.nivelPagamento("pago"), "verde");

var checks = {};
checks = E.marcarCheck(checks, "p2", "itens", true);
checks = E.marcarCheck(checks, "p2", "entrega", true);
checks = E.marcarCheck(checks, "p2", "painel", true);
checks = E.marcarCheck(checks, "p2", "pagamento", "pendente");
assert.strictEqual(E.checkDe(checks, "p2").itens, true);
assert.strictEqual(E.pagamentoDe(pedidos[1], checks), "pendente");
assert.strictEqual(E.checklistCompleto(E.checkDe(checks, "p2")), false);
checks = E.marcarCheck(checks, "p2", "pagamento", "pago");
assert.strictEqual(E.checklistCompleto(E.checkDe(checks, "p2")), true);

var agrupado = E.agrupar(pedidos, cancelamentos, agora);
assert.strictEqual(agrupado.ativos.length, 5);
assert.strictEqual(agrupado.cancelados.length, 1);
assert.strictEqual(agrupado.cols.filter(function (c) { return c.col.id === "entregue"; })[0].lista.length, 1, "Entregue só mostra as entregas de hoje");
assert.strictEqual(agrupado.cols.filter(function (c) { return c.col.id === "entregue"; })[0].lista[0].id, "p5");
assert.ok(agrupado.cols.filter(function (c) { return c.col.id === "recebido"; })[0].atrasados >= 1);

var pulsos = E.pulsosUrgentes(agrupado, checks, agora);
assert.ok(pulsos.length <= 2, "no máximo 2 pulsos urgentes");
assert.ok(pulsos.indexOf("p2") >= 0);

var html = E.htmlPainel({ pedidos: pedidos, cancelamentos: cancelamentos, checks: checks, agora: agora });
assert.ok(html.indexOf("Recebido") >= 0 && html.indexOf("Em produção") >= 0 && html.indexOf("Pronto") >= 0 && html.indexOf("Entregue") >= 0);
assert.ok(html.indexOf("Itens") >= 0 && html.indexOf("Entrega") >= 0 && html.indexOf("Pagamento") >= 0 && html.indexOf("Painel") >= 0);
assert.ok(html.indexOf("Pago") >= 0 && html.indexOf("Pendente") >= 0 && html.indexOf("A conferir") >= 0);
assert.ok(html.indexOf("Voltar etapa") >= 0);
assert.ok(html.indexOf("só as entregas de hoje") >= 0);
assert.ok(html.indexOf("Pedido cancelado") >= 0);
assert.ok(html.indexOf("Não produzir nem entregar") >= 0);
assert.ok(html.indexOf("Helena") >= 0);
assert.ok(html.indexOf("Joselita") < 0, "entrega antiga não aparece na coluna Entregue");
assert.ok(html.toLowerCase().indexOf("granola") < 0);
assert.ok(html.indexOf("fornecedor") < 0);

var page = fs.readFileSync("entregas.html", "utf8");
assert.ok(page.indexOf("#FFFBF6") >= 0);
assert.ok(page.indexOf("#3A2412") >= 0);
assert.ok(page.indexOf("#7A5A3C") >= 0);
assert.ok(page.indexOf("min-height:44px") >= 0);
assert.ok(page.indexOf("font-weight:700") < 0);
assert.ok(page.indexOf("font-weight:800") < 0);
assert.ok(page.indexOf("sem PIN") >= 0);
assert.ok(page.indexOf("entregas.js") >= 0);

var index = fs.readFileSync("index.html", "utf8");
var home = index.split("function homeHtml")[1].split("function itemBtn")[0];
assert.ok(home.indexOf("Entregas") >= 0);
assert.ok(home.indexOf("Entrada") < 0);
assert.ok(home.indexOf("Comprar") < 0);
assert.ok(home.indexOf("fornecedor") < 0);
assert.ok(index.indexOf("entregas.html?k=") >= 0);
assert.ok(index.indexOf("if(S.perfil!=='ariane' || !S.paired)") >= 0);

var src = fs.readFileSync("entregas.js", "utf8");
assert.ok(src.indexOf("setStatus") >= 0);
assert.ok(src.indexOf("pedidos-cancel.gooki.com.br") >= 0);
assert.strictEqual(src.toLowerCase().indexOf("granola"), -1);

console.log("entregas.test.js ok");
