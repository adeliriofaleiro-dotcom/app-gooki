"use strict";
var assert = require("assert");
var fs = require("fs");
var crypto = require("crypto");
var G = require("./dispositivos.js");

assert.strictEqual(G.sha256("abc"), crypto.createHash("sha256").update("abc").digest("hex"));
assert.strictEqual(G.sha256(""), crypto.createHash("sha256").update("").digest("hex"));
assert.strictEqual(G.sha256("Olá, Gooki"), crypto.createHash("sha256").update("Olá, Gooki").digest("hex"));

["adm@amogooki.com", "Usuario@AmoGooki.COM", "a.b+c@amogooki.com", "  ariane@amogooki.com  "].forEach(function (email) {
  assert.strictEqual(G.emailAmogooki(email), true, email);
});
["a@gmail.com", "a@amogooki.com.br", "a@amogooki.com.evil.com", "@amogooki.com", "amogooki.com", "", "a @amogooki.com", "Ariane <a@amogooki.com>", "a@AMOGOOKI.com.br"].forEach(function (email) {
  assert.strictEqual(G.emailAmogooki(email), false, email);
});
assert.strictEqual(G.normalizarEmail("  Usuario@AmoGooki.COM "), "usuario@amogooki.com");

assert.strictEqual(G.lojaVazia().protecao, false);
assert.strictEqual(G.valorLigado(undefined), false);
assert.strictEqual(G.valorLigado("false"), false);
assert.strictEqual(G.valorLigado("FALSE"), false);
assert.strictEqual(G.valorLigado(""), false);
assert.strictEqual(G.valorLigado(true), true);

var vazioSheet = G.lojaDeTabelas([], [], []);
assert.strictEqual(vazioSheet.protecao, false);
assert.strictEqual(vazioSheet.dispositivos.length, 0);
var falsoSheet = G.lojaDeTabelas([["chave", "valor"], ["protecao", "FALSE"]], [], []);
assert.strictEqual(falsoSheet.protecao, false);
var checarVazio = G.executar("checar_dispositivo", {}, { perfil: "cozinha" }, {
  ler: function () { return G.lojaVazia(); },
  gravar: function () { throw new Error("não era para gravar"); }
});
assert.strictEqual(checarVazio.result.protecao, false);
assert.strictEqual(checarVazio.result.autorizado, true);

function memoria(opt) {
  opt = opt || {};
  var box = { t: Date.UTC(2026, 0, 1), loja: G.lojaVazia(), n: 0 };
  var enviados = [];
  var tokens = ["tok-ariane-1", "tok-cozinha-1", "tok-ariane-2"];
  var codigos = ["654321", "111222", "333444", "555666"];
  return {
    enviados: enviados,
    box: box,
    agora: function () { return box.t; },
    random: function () { box.n += 1; return box.n / 100; },
    codigo: function () { return codigos.length ? codigos.shift() : "999999"; },
    token: function () { return tokens.length ? tokens.shift() : "tok-extra"; },
    revelarCodigo: false,
    enviarEmail: function (email, assunto, corpo) {
      if (opt.falhaEmail) throw new Error("smtp");
      enviados.push({ email: email, assunto: assunto, corpo: corpo });
    },
    ler: function () { return JSON.parse(JSON.stringify(box.loja)); },
    gravar: function (g) { box.loja = JSON.parse(JSON.stringify(g)); }
  };
}

function pedir(deps, email, nome, perfil, ctx) {
  return G.executar("solicitar_codigo_dispositivo", { email: email, nome_dispositivo: nome, perfil: perfil }, ctx || { perfil: perfil }, deps);
}
function validar(deps, email, codigo, ctx) {
  return G.executar("validar_codigo_dispositivo", { email: email, codigo: codigo }, ctx || { perfil: "ariane" }, deps);
}

var deps = memoria();
var gmail = pedir(deps, "ariane@gmail.com", "iPhone Ariane", "ariane", { perfil: "ariane" });
assert.strictEqual(gmail.ok, false);
assert.strictEqual(gmail.code, "EMAIL");
assert.ok(gmail.error.indexOf("@amogooki.com") >= 0);
assert.strictEqual(deps.enviados.length, 0);
assert.strictEqual(deps.box.loja.codigos.length, 0);

var pedido = pedir(deps, "Usuario@AmoGooki.COM", "iPhone Ariane", "ariane", { perfil: "ariane" });
assert.strictEqual(pedido.ok, true);
assert.strictEqual(pedido.result.codigo, undefined);
assert.strictEqual(pedido.result.enviado, true);
assert.strictEqual(deps.enviados.length, 1);
assert.strictEqual(deps.enviados[0].email, "usuario@amogooki.com");
assert.ok(deps.enviados[0].assunto.indexOf("Gooki") >= 0);
assert.ok(deps.enviados[0].corpo.indexOf("654321") >= 0);
assert.ok(deps.enviados[0].corpo.indexOf("iPhone Ariane") >= 0);
assert.strictEqual(deps.box.loja.codigos.length, 1);
assert.strictEqual(deps.box.loja.codigos[0].codigo_hash, G.sha256("654321"));
assert.ok(deps.box.loja.codigos[0].codigo_hash.indexOf("654321") < 0);
assert.strictEqual(deps.box.loja.protecao, false);

var ruim = validar(deps, "usuario@amogooki.com", "000000", { perfil: "ariane" });
assert.strictEqual(ruim.code, "CODIGO");
assert.strictEqual(deps.box.loja.dispositivos.length, 0);
var certoDepois = validar(deps, "usuario@amogooki.com", "654321", { perfil: "ariane" });
assert.strictEqual(certoDepois.ok, true, ruim.error);

var dev = certoDepois.result.dispositivo;
assert.strictEqual(dev.nome, "iPhone Ariane");
assert.strictEqual(dev.email, "usuario@amogooki.com");
assert.strictEqual(dev.perfil, "ariane");
assert.strictEqual(dev.ativo, true);
assert.strictEqual(dev.token_hash, undefined);
assert.strictEqual(dev.expira_em, undefined);
assert.strictEqual(dev.validade, undefined);
assert.strictEqual(certoDepois.result.device_token, "tok-ariane-1");
assert.strictEqual(deps.box.loja.dispositivos[0].token_hash, G.sha256("tok-ariane-1"));
assert.ok(JSON.stringify(deps.box.loja).indexOf("tok-ariane-1") < 0);
assert.strictEqual(deps.box.loja.dispositivos[0].ativo, true);

var deNovo = validar(deps, "usuario@amogooki.com", "654321", { perfil: "ariane" });
assert.strictEqual(deNovo.ok, false);
assert.strictEqual(deps.box.loja.dispositivos.length, 1);

deps.box.t = Date.UTC(2026, 0, 1);
var curto = pedir(deps, "adm@amogooki.com", "Tablet Cozinha", "ariane", { perfil: "cozinha" });
assert.strictEqual(curto.ok, true);
assert.strictEqual(deps.box.loja.codigos[deps.box.loja.codigos.length - 1].perfil, "cozinha");
deps.box.t = Date.UTC(2026, 0, 1) + 10 * 60 * 1000 - 1;
var noPrazo = validar(deps, "adm@amogooki.com", "111222", { perfil: "cozinha" });
assert.strictEqual(noPrazo.ok, true);
assert.strictEqual(noPrazo.result.dispositivo.perfil, "cozinha");
assert.strictEqual(noPrazo.result.device_token, "tok-cozinha-1");

deps.box.t = Date.UTC(2026, 0, 1);
pedir(deps, "adm@amogooki.com", "Outro", "cozinha", { perfil: "cozinha" });
deps.box.t = Date.UTC(2026, 0, 1) + 10 * 60 * 1000;
var venceu = validar(deps, "adm@amogooki.com", "333444", { perfil: "cozinha" });
assert.strictEqual(venceu.code, "EXPIRADO");

var ligadoCedo = G.executar("alternar_protecao_dispositivos", { ligada: "1", dt: "tok-cozinha-1" }, { perfil: "ariane" }, deps);
assert.strictEqual(ligadoCedo.code, "LOCKOUT");
assert.strictEqual(deps.box.loja.protecao, false);
var cozinhaLiga = G.executar("alternar_protecao_dispositivos", { ligada: "1", dt: "tok-ariane-1" }, { perfil: "cozinha" }, deps);
assert.strictEqual(cozinhaLiga.code, "AUTH");
assert.strictEqual(deps.box.loja.protecao, false);
var listaCozinha = G.executar("listar_dispositivos", { dt: "tok-ariane-1" }, { perfil: "cozinha" }, deps);
assert.strictEqual(listaCozinha.code, "AUTH");
assert.strictEqual(listaCozinha.result, undefined);

var ligado = G.executar("alternar_protecao_dispositivos", { ligada: "1", dt: "tok-ariane-1" }, { perfil: "ariane" }, deps);
assert.strictEqual(ligado.ok, true);
assert.strictEqual(ligado.result.protecao, true);
assert.strictEqual(deps.box.loja.protecao, true);

var semToken = G.executar("checar_dispositivo", {}, { perfil: "cozinha" }, deps);
assert.strictEqual(semToken.result.protecao, true);
assert.strictEqual(semToken.result.autorizado, false);
var comToken = G.executar("checar_dispositivo", { dt: "tok-ariane-1" }, { perfil: "ariane" }, deps);
assert.strictEqual(comToken.result.autorizado, true);
var cozinhaOk = G.executar("checar_dispositivo", { dt: "tok-cozinha-1" }, { perfil: "cozinha" }, deps);
assert.strictEqual(cozinhaOk.result.autorizado, true);

deps.box.t = Date.UTC(2026, 0, 1) + 400 * 86400000;
var daqui = G.executar("checar_dispositivo", { dt: "tok-ariane-1" }, { perfil: "ariane" }, deps);
assert.strictEqual(daqui.result.autorizado, true);
assert.strictEqual(daqui.result.protecao, true);
assert.strictEqual(deps.box.loja.dispositivos[0].expira_em, undefined);

var bloqueio = G.avaliarAcesso(deps.box.loja, "list", {}, deps);
assert.strictEqual(bloqueio.permitir, false);
assert.strictEqual(bloqueio.resposta.code, "DEVICE");
var helloLivre = G.avaliarAcesso(deps.box.loja, "hello", {}, deps);
assert.strictEqual(helloLivre.permitir, true);
var listaOk = G.avaliarAcesso(deps.box.loja, "list", { dt: "tok-ariane-1" }, deps);
assert.strictEqual(listaOk.permitir, true);
assert.strictEqual(listaOk.atualizar, true);

var lista = G.executar("listar_dispositivos", { dt: "tok-ariane-1" }, { perfil: "supervisor" }, deps);
assert.strictEqual(lista.ok, true);
assert.strictEqual(lista.result.protecao, true);
assert.ok(lista.result.dispositivos.length >= 2);
lista.result.dispositivos.forEach(function (d) {
  assert.strictEqual(d.token_hash, undefined);
  assert.strictEqual(d.device_token, undefined);
  assert.ok(d.id && d.nome && d.email && d.perfil && d.criado_em);
  assert.strictEqual(typeof d.ativo, "boolean");
});
assert.ok(lista.result.dispositivos.some(function (d) { return d.este && d.perfil === "ariane"; }));
assert.ok(JSON.stringify(lista.result).indexOf("tok-ariane-1") < 0);

var idCozinha = deps.box.loja.dispositivos.filter(function (d) { return d.perfil === "cozinha" && d.ativo; })[0].id;
var idAriane = deps.box.loja.dispositivos.filter(function (d) { return d.perfil === "ariane" && d.ativo; })[0].id;
var offCozinha = G.executar("desconectar_dispositivo", { id: idCozinha }, { perfil: "cozinha" }, deps);
assert.strictEqual(offCozinha.code, "AUTH");
assert.strictEqual(deps.box.loja.dispositivos.filter(function (d) { return d.id === idCozinha; })[0].ativo, true);

var offUltima = G.executar("desconectar_dispositivo", { id: idAriane }, { perfil: "ariane" }, deps);
assert.strictEqual(offUltima.code, "LOCKOUT");
assert.strictEqual(deps.box.loja.dispositivos.filter(function (d) { return d.id === idAriane; })[0].ativo, true);
assert.strictEqual(deps.box.loja.protecao, true);

var offTablet = G.executar("desconectar_dispositivo", { id: idCozinha }, { perfil: "ariane" }, deps);
assert.strictEqual(offTablet.ok, true);
assert.strictEqual(offTablet.result.ativo, false);
var tabletMorto = G.executar("checar_dispositivo", { dt: "tok-cozinha-1" }, { perfil: "cozinha" }, deps);
assert.strictEqual(tabletMorto.result.autorizado, false);
var arianeViva = G.executar("checar_dispositivo", { dt: "tok-ariane-1" }, { perfil: "ariane" }, deps);
assert.strictEqual(arianeViva.result.autorizado, true);

var desliga = G.executar("alternar_protecao_dispositivos", { ligada: "0" }, { perfil: "ariane" }, deps);
assert.strictEqual(desliga.result.protecao, false);
assert.strictEqual(deps.box.loja.protecao, false);
var livreDeNovo = G.executar("checar_dispositivo", {}, { perfil: "cozinha" }, deps);
assert.strictEqual(livreDeNovo.result.autorizado, true);
assert.strictEqual(livreDeNovo.result.protecao, false);

var ida = G.tabelasDeLoja(deps.box.loja);
assert.strictEqual(ida.config[1][0], "protecao");
assert.strictEqual(ida.config[1][1], false);
assert.deepStrictEqual(ida.dispositivos[0], ["id", "nome", "email", "perfil", "token_hash", "criado_em", "ultimo_acesso", "ativo"]);
var volta = G.lojaDeTabelas(ida.config, ida.dispositivos, ida.codigos);
assert.strictEqual(volta.protecao, false);
assert.strictEqual(volta.dispositivos.length, deps.box.loja.dispositivos.length);
assert.strictEqual(volta.dispositivos.filter(function (d) { return d.id === idCozinha; })[0].ativo, false);
assert.strictEqual(volta.dispositivos.filter(function (d) { return d.id === idAriane; })[0].ativo, true);

var emailRuim = memoria({ falhaEmail: true });
var naoEnviou = pedir(emailRuim, "adm@amogooki.com", "iPhone Ariane", "ariane", { perfil: "ariane" });
assert.strictEqual(naoEnviou.code, "EMAIL_ENVIO");
assert.strictEqual(emailRuim.box.loja.codigos.length, 0);

var indefinida = { dispositivos: [], codigos: [] };
var acessoSolto = G.avaliarAcesso(indefinida, "list", {}, deps);
assert.strictEqual(acessoSolto.permitir, true);

var htmlOff = G.htmlModalDispositivos({
  protecao: false,
  podeAtivar: false,
  demo: true,
  dispositivos: [
    { id: "d1", nome: "iPhone Ariane", email: "adm@amogooki.com", perfil: "ariane", ultimo_acesso: "2026-12-17T21:24:00.000Z", ativo: true, este: true },
    { id: "d2", nome: "Tablet Cozinha", email: "cozinha@amogooki.com", perfil: "cozinha", ultimo_acesso: "2026-12-17T21:24:00.000Z", ativo: true },
    { id: "d3", nome: "Velho", email: "velho@amogooki.com", perfil: "ariane", ultimo_acesso: "2026-12-17T21:24:00.000Z", ativo: false }
  ]
});
assert.ok(htmlOff.indexOf("Proteção por aparelho: Desativada") >= 0);
assert.ok(htmlOff.indexOf("Desconectar") >= 0);
assert.ok(htmlOff.indexOf(">Ariane<") >= 0);
assert.ok(htmlOff.indexOf(">Cozinha<") >= 0);
assert.ok(htmlOff.indexOf("17/12/2026 18:24") >= 0);
assert.ok(htmlOff.indexOf("Velho") < 0);
assert.ok(htmlOff.indexOf("Ativar proteção") >= 0);
assert.ok(htmlOff.indexOf("Modo local") >= 0);
assert.ok(htmlOff.indexOf("R$") < 0);
assert.ok(htmlOff.toLowerCase().indexOf("fornecedor") < 0);
assert.ok(htmlOff.indexOf("btnDispositivos") < 0);

var htmlOn = G.htmlModalDispositivos({ protecao: true, podeAtivar: true, dispositivos: [] });
assert.ok(htmlOn.indexOf("Proteção por aparelho: Ativada") >= 0);
assert.ok(htmlOn.indexOf("Desativar proteção") >= 0);
assert.ok(htmlOn.indexOf("Não vence sozinho") >= 0);

var auth = G.htmlAutorizacao({ etapa: "form", perfil: "cozinha", demo: true, erro: "Use um e-mail @amogooki.com." });
assert.ok(auth.indexOf("@amogooki.com") >= 0);
assert.ok(auth.indexOf("Tablet Cozinha") >= 0);
assert.ok(auth.indexOf("Enviar código") >= 0);
assert.ok(auth.indexOf("btnDispositivos") < 0);
assert.ok(auth.indexOf(">Dispositivos<") < 0);
assert.ok(auth.indexOf("Centro de Comando") < 0);
assert.ok(auth.indexOf("R$") < 0);
assert.ok(auth.toLowerCase().indexOf("fornecedor") < 0);
assert.ok(auth.indexOf("Desativar teste local") >= 0);
var authReal = G.htmlAutorizacao({ etapa: "codigo", email: "adm@amogooki.com", demo: false });
assert.ok(authReal.indexOf("Desativar teste local") < 0);
assert.ok(authReal.indexOf("adm@amogooki.com") >= 0);

var sizes = G.CSS.match(/font-size:(\d+)px/g);
assert.ok(sizes && sizes.length >= 5);
sizes.forEach(function (s) { assert.ok(Number(s.replace(/\D/g, "")) >= 12, s); });
assert.strictEqual(G.CSS.split("color:#fff").length, 2);
assert.ok(G.CSS.indexOf(".disp-btn.ink{background:#3A2412;color:#fff}") >= 0);
["#F58444", "#F2B140", "#ABC743", "#FFFBF6", "#3A2412", "Josefin Sans"].forEach(function (cor) {
  assert.ok(G.CSS.indexOf(cor) >= 0, cor);
});

var gs = fs.readFileSync("apps-script/Dispositivos.gs", "utf8");
assert.ok(gs.indexOf("MailApp.sendEmail") >= 0);
assert.strictEqual(gs.indexOf("function doGet"), -1);
assert.strictEqual(gs.indexOf("function doPost"), -1);
assert.ok(gs.indexOf('action === "hello"') >= 0);
assert.ok(gs.indexOf("DispositivosConfig") >= 0);
assert.ok(gs.indexOf("catch (e)") >= 0);
assert.ok(gs.indexOf("return null") >= 0);
assert.ok(gs.indexOf("proteção padrão") >= 0 || gs.indexOf("NASCE DESLIGADA") >= 0);
["solicitar_codigo_dispositivo", "validar_codigo_dispositivo", "listar_dispositivos", "desconectar_dispositivo", "alternar_protecao_dispositivos", "checar_dispositivo"].forEach(function (acao) {
  assert.ok(fs.readFileSync("dispositivos.js", "utf8").indexOf(acao) >= 0, acao);
});

function storageDe(mem) {
  return {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
    setItem: function (k, v) { mem[k] = String(v); },
    removeItem: function (k) { delete mem[k]; }
  };
}

var memLocal = {};
memLocal[G.DEMO_KEY] = JSON.stringify({ protecao: true, dispositivos: [], codigos: [] });
var clienteServidor = G.criarCliente({
  exec: "https://script.google.com/macros/s/x/exec",
  k: "chave",
  perfil: "ariane",
  storage: storageDe(memLocal),
  fetch: function () {
    return Promise.resolve({ json: function () { return Promise.resolve({ ok: true, result: { protecao: false, autorizado: true, dispositivo: null } }); } });
  }
});
var memDemo = {};
var clienteDemo = G.criarCliente({
  exec: "https://script.google.com/macros/s/x/exec",
  k: "chave",
  perfil: "ariane",
  storage: storageDe(memDemo),
  fetch: function () {
    return Promise.resolve({ json: function () { return Promise.resolve({ ok: false, error: "Ação desconhecida" }); } });
  }
});
var memEmail = {};
var clienteEmail = G.criarCliente({
  exec: "https://script.google.com/macros/s/x/exec",
  k: "chave",
  perfil: "ariane",
  storage: storageDe(memEmail),
  fetch: function () {
    return Promise.resolve({ json: function () { return Promise.resolve({ ok: false, error: "Use um e-mail @amogooki.com.", code: "EMAIL" }); } });
  }
});

Promise.all([
  clienteServidor.checar().then(function (r) {
    assert.strictEqual(r.protecao, false);
    assert.strictEqual(r.autorizado, true);
    assert.notStrictEqual(r.demo, true);
  }),
  clienteDemo.checar().then(function (r) {
    assert.strictEqual(r.protecao, false);
    assert.strictEqual(r.autorizado, true);
    assert.strictEqual(r.demo, true);
  }),
  clienteEmail.solicitar({ email: "a@gmail.com", nome_dispositivo: "iPhone Ariane", perfil: "ariane" }).then(function () {
    throw new Error("aceitou Gmail");
  }, function (e) {
    assert.strictEqual(e.code, "EMAIL");
    assert.strictEqual(memEmail[G.DEMO_KEY], undefined);
  })
]).then(function () {
  console.log("dispositivos.test.js ok");
}).catch(function (e) {
  console.error(e);
  process.exit(1);
});
