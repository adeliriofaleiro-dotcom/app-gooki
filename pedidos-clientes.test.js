"use strict";
var assert = require("assert");
var fs = require("fs");
require("./pedidos-clientes.js");
require("./comando.js");
var P = global.GookiPedidosClientes;
var C = global.GookiComandoRegras;

var pedidos = [
  { id: "p1", cliente: "Ana", itens: [{ nome: "Panetone 200 g", qtd: 2 }], entrega: "2026-12-24T10:00", forma: "Retirada", status: "recebido" },
  { id: "p2", cliente: "Bruno", itens: [{ nome: "Chocotone 100 g", qtd: 1 }], entrega: "2026-12-23T15:00", forma: "Motoboy", status: "producao" },
  { id: "p3", cliente: "Carla", itens: [{ nome: "Cuca de banana", qtd: 1 }], entrega: "2026-12-22T09:00", forma: "Retirada", status: "entregue" }
];
var ariane = { perfil: "ariane", tela: "gestao", cozinha: false };
var cozinha = { perfil: "cozinha", tela: "cozinha" };

// 1) Ariane vê o botão, cancela, pedido continua no histórico, status e registro gravados
assert.strictEqual(P.podeCancelar(ariane), true);
var htmlA = P.html({ perfil: "ariane", tela: "gestao", pedidosCli: pedidos, cancelamentos: [] });
assert.ok(htmlA.indexOf("Cancelar pedido") >= 0, "Ariane vê Cancelar pedido");
assert.strictEqual((htmlA.match(/data-act="pc-cancelar"/g) || []).length, 3);

var enviados = [];
var servidor = [];
function enviarFake(id, motivo) {
  enviados.push([id, motivo]);
  var reg = P.registroCancelamento(id, motivo, new Date("2026-12-18T12:30:00Z"));
  servidor = servidor.concat([reg]);
  return Promise.resolve({ ok: true, cancelamento: reg, cancelamentos: servidor });
}
P.cancelar("p2", "cliente desistiu", ariane, enviarFake).then(function (j) {
  assert.deepStrictEqual(enviados, [["p2", "cliente desistiu"]]);
  var lista = P.juntar(pedidos, j.cancelamentos);
  assert.strictEqual(lista.length, 3, "pedido NÃO é apagado do histórico");
  var p2 = lista.filter(function (o) { return o.id === "p2"; })[0];
  assert.strictEqual(p2.status, "cancelado");
  assert.strictEqual(P.rotuloStatus(p2.status), "Pedido cancelado");
  assert.strictEqual(p2.cancelado_por, "Ariane Faleiro");
  assert.strictEqual(p2.cancelado_em, "2026-12-18T12:30:00.000Z");
  assert.strictEqual(p2.cancelado_em_br, "18/12/2026 09:30", "horário de America/Bahia");
  assert.strictEqual(p2.motivo_cancelamento, "cliente desistiu");
  assert.strictEqual(p2.historico.length, 1);
  assert.strictEqual(p2.historico[0].por, "Ariane Faleiro");
  assert.strictEqual(pedidos[1].status, "producao", "lista original intacta");

  var t = P.totais(lista);
  assert.strictEqual(t.ativos, 2, "cancelado não conta como ativo");
  assert.strictEqual(t.cancelados, 1);
  assert.strictEqual(t.total, 3);
  assert.strictEqual(P.filtrar(lista, "ativos").length, 2);
  assert.strictEqual(P.filtrar(lista, "historico").length, 3);
  assert.strictEqual(P.filtrar(lista, "cancelados").length, 1);

  var ctxH = { perfil: "ariane", tela: "gestao", pedidosCli: pedidos, cancelamentos: j.cancelamentos, filtroPed: "historico" };
  var hHist = P.html(ctxH);
  assert.ok(hHist.indexOf("Bruno") >= 0 && hHist.indexOf("Pedido cancelado") >= 0);
  assert.ok(hHist.indexOf("pc-cancelado") >= 0, "cartão cancelado com estilo vermelho");
  assert.ok(P.html({ perfil: "ariane", tela: "gestao", pedidosCli: pedidos, cancelamentos: j.cancelamentos }).indexOf("Bruno") < 0, "ativos escondem cancelado");
  var det = P.htmlDetalhe(P.achar(ctxH, "p2"), ctxH);
  assert.ok(det.indexOf("Cancelado por Ariane Faleiro em 18/12/2026 às 09:30") >= 0, det);
  assert.ok(det.indexOf("Motivo: cliente desistiu") >= 0);
  assert.ok(det.indexOf("data-act=\"pc-cancelar\"") < 0, "já cancelado não mostra cancelar de novo");
  var conf = P.htmlConfirmar(pedidos[0]);
  assert.ok(conf.indexOf("Confirmar cancelamento") >= 0 && conf.indexOf("pcMotivo") >= 0, "pop-up de confirmação com motivo");

  // 2) Cozinha / não-Ariane: sem botão e cancelamento bloqueado
  [cozinha, { perfil: null }, { perfil: "ariane", cozinha: true }, { perfil: "pedidos" }, { perfil: "ariane", tela: "cozinha" }].forEach(function (ctx) {
    assert.strictEqual(P.podeCancelar(ctx), false, JSON.stringify(ctx));
    var h = P.html({ perfil: ctx.perfil, cozinha: ctx.cozinha, tela: ctx.tela, pedidosCli: pedidos, cancelamentos: [] });
    assert.ok(h.indexOf("Cancelar pedido") < 0, "sem botão para " + JSON.stringify(ctx));
  });
  var chamou = false;
  return P.cancelar("p1", "", cozinha, function () { chamou = true; return Promise.resolve({}); }).then(function () {
    assert.fail("cozinha não pode cancelar");
  }, function (e) {
    assert.strictEqual(e.code, "ROLE");
    assert.strictEqual(chamou, false, "servidor nem é chamado");
  }).then(function () {
    // 3) Outros usuários veem o pedido cancelado com o selo
    var kitchen = fs.readFileSync(__dirname + "/../painel-pedidos-gooki/index.html", "utf8");
    ["index.html", "nutrimaster.html"].forEach(function (f) {
      var s = fs.readFileSync(__dirname + "/" + f, "utf8");
      assert.ok(s.indexOf("pc-cancelar") < 0 && s.indexOf("Cancelar pedido") < 0, f + " sem botão de cancelar");
    });
    assert.ok(kitchen.indexOf("pedidos-cancel.gooki.com.br") >= 0, "cozinha lê os cancelamentos");
    assert.ok(kitchen.indexOf("Pedido cancelado") >= 0 && kitchen.indexOf("selo-cancelado") >= 0, "cozinha mostra selo");
    assert.ok(kitchen.indexOf("Cancelar pedido") < 0 && kitchen.indexOf("POST") < 0, "cozinha não cancela");
    assert.ok(kitchen.indexOf("method:") < 0, "cozinha só faz leitura");

    // Gestão: aba Operação > Pedidos existe e arquivos ligados
    var aba = C.htmlAba("operacao", { sub: "pedidos", pc: ctxH });
    assert.ok(aba.indexOf('data-qual="pedidos"') >= 0 && aba.indexOf("Pedidos dos clientes") >= 0);
    var ph = fs.readFileSync(__dirname + "/painel.html", "utf8");
    assert.ok(ph.indexOf("pedidos-clientes.js") >= 0);
    var pj = fs.readFileSync(__dirname + "/painel.js", "utf8");
    assert.ok(pj.indexOf("PodeCancelar(ctx)) return true") < 0);
    assert.ok(pj.indexOf('if (!P.podeCancelar(ctx)) { fecharModal(); return true; }') >= 0, "tratador confere Ariane");
    console.log("pedidos-clientes.test.js ok");
  });
}).catch(function (e) { console.error(e); process.exit(1); });
