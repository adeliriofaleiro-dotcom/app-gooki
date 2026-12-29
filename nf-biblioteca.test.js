/* Testes da Biblioteca de NFs emitidas da Gooki (nf-biblioteca-data.js + integração comando.js) */
"use strict";
var assert = require("assert");
require("./nf-biblioteca-data.js");
require("./comando.js");

var B = globalThis.GookiNFBiblioteca;
var C = globalThis.GookiComandoRegras;

assert.ok(B, "GookiNFBiblioteca deve existir");
assert.ok(Array.isArray(B.NOTAS) && B.NOTAS.length >= 30, "Deve haver NFs catalogadas");
assert.ok(/^https:\/\/drive\.google\.com\/drive\/folders\//.test(B.DRIVE_FOLDER_URL), "Pasta raiz do Drive válida");

var vistos = {};
for (var i = 0; i < B.NOTAS.length; i++) {
  var n = B.NOTAS[i];
  assert.ok(Number.isInteger(n.numero) && n.numero > 0, "NF numero válido: " + n.numero);
  assert.ok(!vistos[n.numero], "NF duplicada: " + n.numero);
  vistos[n.numero] = true;
  assert.ok(typeof n.cliente === "string" && n.cliente.length > 2, "Cliente válido na NF " + n.numero);
  assert.ok(!/ecovila|bougainville/i.test(n.cliente), "Jamais incluir cliente fora da Gooki");
  assert.ok(/^\d{2}\/\d{2}\/\d{4}$/.test(n.data), "Data DD/MM/AAAA válida na NF " + n.numero);
  assert.ok(typeof n.valor === "number" && n.valor > 0, "Valor positivo na NF " + n.numero);
  assert.ok(typeof n.pdfId === "string" && n.pdfId.length >= 15, "pdfId Drive válido na NF " + n.numero);
  assert.ok(typeof n.xmlId === "string" && n.xmlId.length >= 15, "xmlId Drive válido na NF " + n.numero);
  assert.ok(B.pdfViewUrl(n.pdfId).indexOf("https://drive.google.com/file/d/") === 0);
  assert.ok(B.xmlDownloadUrl(n.xmlId).indexOf("https://drive.google.com/uc?export=download&id=") === 0);
  if (i > 0) {
    assert.ok(B.NOTAS[i - 1].numero > n.numero, "Ordenado da mais recente para a mais antiga");
  }
}

// NF 265 deve estar marcada como cancelada e excluída do valor ativo
var nf265 = B.achar(265);
assert.ok(nf265 && nf265.status === "cancelada", "NF 265 deve constar como cancelada");
var res = B.resumo(B.NOTAS);
assert.strictEqual(res.total, B.NOTAS.length);
// NF 273 também cancelada (substituída pela NF 274 em 23/12/2026)
var nf273 = B.achar(273);
assert.ok(nf273 && nf273.status === "cancelada", "NF 273 deve constar como cancelada");
assert.strictEqual(res.canceladas, 2);
assert.strictEqual(res.ativas, B.NOTAS.length - 2);

// Filtros e busca
assert.ok(B.buscar(B.NOTAS, "267", "todas").some(function (x) { return Number(x.numero) === 267; }));
assert.ok(B.buscar(B.NOTAS, "", "alphaville").every(function (x) { return /alphaville/i.test(x.cliente); }));
assert.ok(B.buscar(B.NOTAS, "", "pituba").every(function (x) { return /nutrimaster pituba/i.test(x.cliente); }));
assert.ok(B.buscar(B.NOTAS, "", "barra").every(function (x) { return /nutrimaster barra/i.test(x.cliente); }));
assert.ok(B.buscar(B.NOTAS, "", "outros").every(function (x) { return /poke/i.test(x.cliente); }));

// Integração HTML com comando.js
var html = C.htmlAba("operacao", { sub: "nfs" });
assert.ok(html.indexOf("Biblioteca de NFs emitidas") >= 0, "Título da biblioteca renderizado");
assert.ok(html.indexOf("PDF / Reimprimir") >= 0, "Botão PDF / Reimprimir renderizado");
assert.ok(html.indexOf("NF 267") >= 0, "NF 267 renderizada");
var pop = C.htmlPopupNFDetalhe(B.achar(267));
assert.ok(pop.indexOf("Baixar XML") >= 0 && pop.indexOf("Abrir / Reimprimir PDF") >= 0, "Pop-up de detalhe com links Drive");

console.log("nf-biblioteca.test.js ok (" + B.NOTAS.length + " NFs verificadas)");
