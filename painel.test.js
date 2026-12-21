"use strict";
var assert = require("assert");
var fs = require("fs");
require("./comando.js");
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

var C = global.GookiComandoRegras;
assert.strictEqual(C.moeda(null), "A preencher");
assert.strictEqual(C.moeda(468.7), "R$ 468,70");
assert.strictEqual(C.moeda(36000), "R$ 36.000,00");
assert.strictEqual(C.medidor(C.vazio()).competencia, null);
assert.strictEqual(C.medidor(C.vazio()).alvo, 36000);

var marcas = C.filtrarMarcas([
  { id: "9014316", nome: "Gooki" },
  { id: "999", nome: "MarcaProibidaX" },
  { id: "9014755", nome: "@arianefaleiro" }
]);
assert.strictEqual(marcas.length, 2);
assert.ok(JSON.stringify(marcas).indexOf("MarcaProibidaX") < 0);
assert.ok(JSON.stringify(marcas).indexOf("999") < 0);
assert.deepStrictEqual(marcas.map(function (m) { return m.id; }), ["9014316", "9014755"]);

var op = C.textoOperacao({ baixo: 2, atencao: 1 }, { abertos: 4 });
assert.ok(op.dado.indexOf("2") >= 0);
assert.ok(op.dado.indexOf("4") >= 0);
assert.ok(op.dado.indexOf("NutriMaster") >= 0);
assert.strictEqual(op.nivel, "amarelo");
var lista0 = C.montarSugestoes(C.vazio(), { baixo: 2, atencao: 0 }, { abertos: 1 });
var sem = C.semaforo(lista0);
assert.strictEqual(sem.filter(function (s) { return s.eixo === "Vendas"; })[0].nivel, "vermelho");
assert.strictEqual(sem.filter(function (s) { return s.eixo === "Finanças"; })[0].nivel, "vermelho");
assert.strictEqual(sem.filter(function (s) { return s.eixo === "Digital"; })[0].nivel, "vermelho");
assert.strictEqual(sem.filter(function (s) { return s.eixo === "Operação"; })[0].nivel, "vermelho");
var pulsos = C.pulsosSugestao(lista0);
assert.deepStrictEqual(pulsos, ["teto", "caixa"]);
assert.deepStrictEqual(lista0.map(function (s) { return s.id; }), ["teto", "caixa", "ofensiva", "grade", "medicao", "alertas"]);

function porId(id) { return lista0.filter(function (s) { return s.id === id; })[0]; }
var popTeto = C.htmlPopupSugestao(porId("teto"));
assert.ok(popTeto.indexOf("Force Login") >= 0);
assert.ok(popTeto.indexOf("wa.me/5571999331838") >= 0);
assert.ok(popTeto.indexOf("R$ 468,70") >= 0);
assert.ok(popTeto.indexOf("Cláudia") >= 0 && popTeto.indexOf("Estrategista") >= 0 && popTeto.indexOf("Digi") >= 0);
assert.ok(popTeto.indexOf("Aprovar") >= 0 && popTeto.indexOf("Adiar") >= 0 && popTeto.indexOf("Descartar") >= 0);
var popCaixa = C.htmlPopupSugestao(porId("caixa"));
assert.ok(popCaixa.indexOf("R$ 2.099,41") >= 0);
assert.ok(popCaixa.indexOf("R$ 33.900,59") >= 0);
assert.ok(popCaixa.indexOf("R$ 3.304,19") >= 0);
assert.ok(popCaixa.indexOf("R$ 3.250,33") >= 0);
assert.ok(popCaixa.indexOf("Lucra Gooki") >= 0);
var popOfensiva = C.htmlPopupSugestao(porId("ofensiva"));
assert.ok(popOfensiva.indexOf("cliente NutriMaster") >= 0);
assert.ok(popOfensiva.indexOf("sem açúcar refinado") >= 0);
assert.ok(popOfensiva.indexOf("0 de 13") >= 0);
assert.ok(popOfensiva.indexOf("21/01/2027") >= 0);
assert.ok(popOfensiva.indexOf("3 dias da véspera") >= 0);
assert.ok(popOfensiva.indexOf("16,5%") >= 0);
assert.ok(popOfensiva.indexOf("612 views") >= 0);
assert.ok(popOfensiva.indexOf("alcance 624") >= 0);
assert.ok(popOfensiva.indexOf("69 e 70 impressões") >= 0);
assert.ok(popOfensiva.indexOf("432") >= 0);
assert.ok(popOfensiva.indexOf("Barra, Alphaville e Pituba") >= 0);
assert.ok(popOfensiva.indexOf("teto de produção") >= 0);
assert.ok(popOfensiva.indexOf("Atualizar modo de preparo dos produtos da Nutrimaster") >= 0);
assert.ok(popOfensiva.indexOf("mala de férias") >= 0);
assert.ok(popOfensiva.indexOf("kit de férias") >= 0);
assert.ok(popOfensiva.indexOf("10h–12h") >= 0);
assert.ok(popOfensiva.indexOf("0 posts agendados") >= 0);
assert.ok(popOfensiva.indexOf("23/12") >= 0);
assert.ok(C.htmlPopupSugestao(porId("teto")).indexOf("21/01/2027") >= 0);
assert.ok(C.htmlPopupSugestao(porId("teto")).indexOf("16,5%") >= 0);
assert.ok(C.htmlPopupSugestao(porId("teto")).indexOf("6.944") >= 0);
assert.ok(C.htmlPopupSugestao(porId("grade")).indexOf("BarTender") >= 0);
assert.ok(C.htmlPopupSugestao(porId("grade")).indexOf("Cláudia") >= 0);
assert.ok(C.htmlPopupSugestao(porId("medicao")).indexOf("GA4") >= 0);
assert.ok(C.htmlPopupSugestao(porId("medicao")).indexOf("6.944") >= 0);
assert.ok(C.htmlPopupSugestao(porId("medicao")).indexOf("7.657") >= 0);
var popAlertas = C.htmlPopupSugestao(porId("alertas"));
assert.ok(popAlertas.indexOf("Alertas sinceros") >= 0);
assert.ok(popAlertas.indexOf("R$ 2.099,41") >= 0);
assert.ok(popAlertas.indexOf("WhatsApp") >= 0);
assert.ok(popAlertas.indexOf("21–24/12") >= 0);
assert.ok(popAlertas.indexOf(">Aprovar<") < 0);

var memC = {};
var storageC = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(memC, k) ? memC[k] : null; },
  setItem: function (k, v) { memC[k] = String(v); }
};
var evs = [];
global.GOOKI_SYNC_PLANILHA = function (ev) { evs.push(ev); };
var decidida = C.registrarDecisao(C.vazio(), porId("teto"), "aprovada");
C.salvarStore(storageC, decidida, { tipo: "decisao", resumo: "Aprovou a sugestão do site trancado" });
assert.strictEqual(evs.length, 1);
var deNovo = C.lerStore(storageC);
assert.strictEqual(C.montarSugestoes(deNovo, null, null).filter(function (s) { return s.id === "teto"; })[0].status, "aprovada");
var pendentes = C.filtrarSugestoes(C.montarSugestoes(deNovo, null, null), { status: "pendente", eixo: "todos", swot: "todas" });
assert.ok(!pendentes.some(function (s) { return s.id === "teto"; }));

var ex = C.sinaisExemplo()[0];
var enviado = C.enviarParaSugestoes(C.vazio(), ex);
assert.strictEqual(enviado.ja, false);
assert.ok(enviado.store.novas[0].titulo.indexOf("Mairoca") >= 0);
var deNovoEnv = C.enviarParaSugestoes(enviado.store, ex);
assert.strictEqual(deNovoEnv.ja, true);
assert.strictEqual(deNovoEnv.store.novas.length, 1);
var comSinal = C.montarSugestoes(enviado.store, null, null);
assert.ok(comSinal.some(function (s) { return s.id === enviado.id; }));

var nfs = C.vazio();
nfs = C.registrarNF(nfs, { numero: "10", cliente: "NutriMaster Pituba", valor: "10,50", data: "17/12/2026", status: "gerada", link: "", obs: "" }).store;
nfs = C.registrarNF(nfs, { numero: "11", cliente: "NutriMaster Barra", valor: "20", data: "17/12/2026", status: "enviada", link: "", obs: "" }).store;
nfs = C.registrarNF(nfs, { numero: "12", cliente: "NutriMaster Alphaville", valor: "5", data: "17/12/2026", status: "cancelada", link: "", obs: "" }).store;
assert.strictEqual(C.filtrarNFs(nfs.nfs, "geradas").length, 1);
assert.strictEqual(C.filtrarNFs(nfs.nfs, "enviadas").length, 1);
assert.strictEqual(C.filtrarNFs(nfs.nfs, "pendentes").length, 1);
assert.strictEqual(C.filtrarNFs(nfs.nfs, "geradas")[0].cliente, "NutriMaster Pituba");
var ruimNF = C.registrarNF(C.vazio(), { numero: "", cliente: "X", valor: "1", data: "17/12/2026", status: "gerada" });
assert.strictEqual(ruimNF.ok, false);

var ver = C.registrarVersao(C.vazio(), "pao", { versao: "2", nota: "Ajustou a farinha", data: "17/12/2026" });
assert.strictEqual(ver.ok, true);
assert.strictEqual(C.versoesDe(ver.store, "pao").length, 1);
assert.ok(ver.store.atividades[0].texto.indexOf("Pão Multigrãos sem açúcar refinado") >= 0);

var ctxSug = { store: C.vazio(), eixo: "todos", swot: "todas", status: "pendente", estoque: { baixo: 1, atencao: 0 }, pedidos: { abertos: 2, lojas: [] } };
var htmlSug = C.htmlAba("sugestoes", ctxSug);
assert.strictEqual((htmlSug.match(/ponto-alerta pulso/g) || []).length, 2);
assert.ok(htmlSug.indexOf("Forças") >= 0);
assert.ok(htmlSug.indexOf("1ª Rodada de Consenso da Equipe Gooki") >= 0);
assert.ok(htmlSug.indexOf("Alertas sinceros da equipe") >= 0);
var htmlRedes = C.htmlAba("redes", { store: C.vazio(), marca: "999" });
assert.ok(htmlRedes.indexOf("MarcaProibidaX") < 0);
assert.ok(htmlRedes.indexOf("9014316") >= 0);
assert.ok(htmlRedes.indexOf("amo.gooki") >= 0);
assert.strictEqual((htmlRedes.match(/ponto-alerta pulso/g) || []).length, 1);
assert.ok(htmlRedes.indexOf("A coletar na próxima leitura") < 0);
assert.ok(htmlRedes.indexOf("21/12/2026") >= 0);
assert.ok(htmlRedes.indexOf("21/01/2027") >= 0);
assert.ok(htmlRedes.indexOf("21–27/12") >= 0);
assert.ok(htmlRedes.indexOf("3 dias da véspera") >= 0);
assert.ok(htmlRedes.indexOf("20h, depois 18h, depois 19h") >= 0);
assert.ok(htmlRedes.indexOf("12h é janela secundária") >= 0);
assert.ok(htmlRedes.indexOf("não recoletado") >= 0);
assert.ok(htmlRedes.indexOf("Seguidores: 4.140") >= 0);
assert.ok(htmlRedes.indexOf("0 pageviews, 0 visitas, 0 visitantes (20/12)") >= 0);
var htmlAri = C.htmlAba("redes", { store: C.vazio(), marca: "9014755" });
assert.ok(htmlAri.indexOf("@arianefaleiro") >= 0);
assert.ok(htmlAri.indexOf("A coletar na próxima leitura") < 0);
assert.ok(htmlAri.indexOf("10h, depois 11h, depois 12h") >= 0);
assert.ok(htmlAri.indexOf("Pico pela manhã") >= 0);
assert.ok(htmlAri.indexOf("Seguidores: 571") >= 0);
assert.ok(htmlAri.indexOf("Facebook") < 0);
var metBase = C.metricasDe(C.vazio(), "9014316");
assert.strictEqual(metBase.seguidores, "4.140");
assert.strictEqual(metBase.alcance, "3.623 soma diária · 7.657 views");
assert.strictEqual(metBase.base, true);
assert.ok(metBase.resumo.indexOf("4.139") >= 0);
assert.ok(metBase.resumo.indexOf("1.416 views") >= 0);
assert.ok(metBase.resumo.indexOf("alcance 624") >= 0);
assert.ok(metBase.resumo.indexOf("843 views") >= 0);
assert.ok(metBase.resumo.indexOf("612 views") >= 0);
assert.ok(metBase.resumo.indexOf("16,5%") >= 0);
assert.ok(metBase.resumo.indexOf("antes 409 views e 15,2%") >= 0);
assert.ok(metBase.resumo.indexOf("6.944") >= 0);
assert.ok(metBase.resumo.indexOf("7.657") >= 0);
assert.ok(metBase.resumo.indexOf("3.623") >= 0);
assert.ok(metBase.resumo.indexOf("3.051") >= 0);
assert.ok(metBase.resumo.indexOf("soma diária, não alcance de período") >= 0);
assert.ok(metBase.resumo.indexOf("3 seguidores e 0 vídeos") >= 0);
assert.ok(metBase.resumo.indexOf("DhGm_5zx7a3") >= 0);
assert.ok(metBase.resumo.indexOf("21/01/2027") >= 0);
assert.ok(metBase.resumo.indexOf("cliente NutriMaster") >= 0);
var metAri = C.metricasDe(C.vazio(), "9014755");
assert.strictEqual(metAri.seguidores, "571");
assert.strictEqual(metAri.alcance, "20/12: 101 · 231 views");
assert.ok(metAri.resumo.indexOf("814 views") >= 0);
assert.ok(metAri.resumo.indexOf("28 seguidores") >= 0);
assert.ok(metAri.resumo.indexOf("953 views") >= 0);
assert.ok(metAri.resumo.indexOf("59 contas engajadas") >= 0);
assert.ok(metAri.resumo.indexOf("antes 913 e 58") >= 0);
assert.ok(metAri.resumo.indexOf("0 conteúdos publicados") >= 0);
var popMet = C.htmlPopupMetricas("9014316", C.vazio());
assert.ok(popMet.indexOf("Leitura verificada de 21/12/2026") >= 0);
assert.ok(popMet.indexOf("16,5%") >= 0);
assert.ok(popMet.indexOf('value="4.140"') >= 0);
var salvoMet = C.salvarMetricas(C.vazio(), "9014316", { alcance: "10", seguidores: "20", cliques: "3", nota: "anotação da Ariane" });
assert.strictEqual(C.metricasDe(salvoMet.store, "9014316").seguidores, "20");
assert.ok(!C.metricasDe(salvoMet.store, "9014316").base);
assert.ok(C.htmlAba("redes", { store: salvoMet.store, marca: "9014316" }).indexOf("Seguidores: 20") >= 0);
assert.ok(C.htmlPopupMetricas("9014316", salvoMet.store).indexOf("não inventa alcance") >= 0);
var htmlMerc = C.htmlAba("mercado", { store: C.vazio() });
assert.ok(htmlMerc.indexOf("Atualizado em 21/12/2026") >= 0);
assert.ok(htmlMerc.indexOf("Radar diário ativo") >= 0);
assert.ok(htmlMerc.indexOf("Mairoca") >= 0);
assert.ok(htmlMerc.indexOf("Caco &amp; Tal") >= 0);
assert.ok(htmlMerc.indexOf("Doce Equilíbrio") >= 0);
assert.ok(htmlMerc.indexOf("Free Bakery") >= 0);
assert.ok(htmlMerc.indexOf("Amoane") >= 0);
assert.ok(htmlMerc.indexOf("cliente") >= 0);
assert.strictEqual((htmlMerc.match(/ponto-alerta pulso/g) || []).length, 2);
var popMairoca = C.htmlPopupSinal(C.acharSinal(C.vazio(), "merc-mairoca"), C.vazio());
assert.ok(popMairoca.indexOf("https://") >= 0);
assert.ok(popMairoca.indexOf("Corredor da Vitória") >= 0);
assert.ok(popMairoca.indexOf("R$ 135") >= 0);
assert.ok(popMairoca.indexOf("R$ 180") >= 0);
assert.ok(popMairoca.indexOf("R$ 235") >= 0);
assert.ok(popMairoca.indexOf("9130-panetones-veganos") >= 0);
assert.ok(popMairoca.indexOf("cliente NutriMaster") >= 0);
var popSsa = C.htmlPopupSinal(C.acharSinal(C.vazio(), "merc-salvador-natal"), C.vazio());
assert.ok(popSsa.indexOf("Healthy por Victoria Cintra") >= 0);
assert.ok(popSsa.indexOf("sem açúcar refinado") >= 0);
assert.ok(popSsa.indexOf("R$ 34") >= 0);
assert.ok(popSsa.indexOf("R$ 110") >= 0);
assert.ok(popSsa.indexOf("R$ 89,90") >= 0);
assert.ok(popSsa.indexOf("R$ 15") >= 0);
assert.ok(popSsa.indexOf("R$ 75–R$ 135") >= 0);
assert.ok(popSsa.indexOf("≤0,1 g/100 g") >= 0);
var popIff = C.htmlPopupSinal(C.acharSinal(C.vazio(), "merc-valor-iff-2027"), C.vazio());
assert.ok(popIff.indexOf("R$ 1,36 bilhão") >= 0);
assert.ok(popIff.indexOf("+3% a +5%") >= 0);
assert.ok(popIff.indexOf("2 marcas") >= 0);
assert.ok(popIff.indexOf("valor.globo.com") >= 0);
assert.ok(popIff.indexOf("vidamoderna.com.br") >= 0);
assert.ok(htmlMerc.indexOf("merc-salvador-natal") >= 0);
assert.ok(htmlMerc.indexOf("merc-valor-iff-2027") >= 0);
assert.ok(htmlMerc.indexOf("merc-cnn-sp-brownie-guirlanda") >= 0);
assert.ok(htmlMerc.indexOf("Brownie Guirlanda") >= 0);
assert.ok(htmlMerc.indexOf("faixa R$ 15 – R$ 235") >= 0);
assert.strictEqual(C.acharSinal(C.vazio(), "merc-cnn-sp-brownie-guirlanda").prioridade, false);
assert.strictEqual(C.acharSinal(C.vazio(), "merc-cnn-sp-brownie-guirlanda").onde, "Nacional");
var popCnn = C.htmlPopupSinal(C.acharSinal(C.vazio(), "merc-cnn-sp-brownie-guirlanda"), C.vazio());
assert.ok(popCnn.indexOf("cnnbrasil.com.br") >= 0);
assert.ok(popCnn.indexOf("54% cacau") >= 0);
assert.ok(popCnn.indexOf("Brownie Funcional sem açúcar refinado") >= 0);
assert.ok(popCnn.indexOf("Ano Novo") >= 0);
assert.ok(htmlMerc.indexOf("merc-estadao-degustacao-panetones") >= 0);
assert.strictEqual(C.acharSinal(C.vazio(), "merc-estadao-degustacao-panetones").prioridade, false);
assert.strictEqual(C.acharSinal(C.vazio(), "merc-estadao-degustacao-panetones").onde, "Nacional");
assert.strictEqual(C.acharSinal(C.vazio(), "merc-estadao-degustacao-panetones").coleta, "21/12/2026");
var popEstadao = C.htmlPopupSinal(C.acharSinal(C.vazio(), "merc-estadao-degustacao-panetones"), C.vazio());
assert.ok(popEstadao.indexOf("estadao.com.br/paladar/comida/sem-gluten-sem-lactose-sem-acucar-mas-com-sabor-assista-ao-video-da-degustacao-as-cegas/") >= 0);
assert.ok(popEstadao.indexOf("Chris Campos") >= 0);
assert.ok(popEstadao.indexOf("R$ 49,90") >= 0);
assert.ok(popEstadao.indexOf("R$ 280") >= 0);
assert.ok(popEstadao.indexOf("R$ 99") >= 0);
assert.ok(popEstadao.indexOf("R$ 89,90") >= 0);
assert.ok(popEstadao.indexOf("R$ 13,90") >= 0);
assert.ok(popEstadao.indexOf("presépio") >= 0);
assert.ok(popEstadao.indexOf("um pouco quebradiça") >= 0);
assert.ok(popEstadao.indexOf("nota 10") >= 0);
assert.ok(popEstadao.indexOf("sem açúcar refinado") >= 0);
assert.ok(popEstadao.indexOf("ponto-alerta pulso") < 0);
assert.ok(C.htmlPopupSwot(C.acharSwot("forcas")).indexOf("4.133") >= 0);
assert.ok(C.htmlPopupSwot(C.acharSwot("fraquezas")).indexOf("21/01/2027") >= 0);
assert.ok(C.htmlPopupSwot(C.acharSwot("fraquezas")).indexOf("3 dias da véspera") >= 0);
assert.ok(C.htmlPopupSwot(C.acharSwot("fraquezas")).indexOf("612 views") >= 0);
assert.ok(C.htmlPopupSwot(C.acharSwot("oportunidades")).indexOf("alcance 624") >= 0);
assert.ok(C.htmlPopupSwot(C.acharSwot("oportunidades")).indexOf("18 potenciais parceiros") >= 0);
assert.ok(C.htmlPopupSwot(C.acharSwot("oportunidades")).indexOf("kit de férias/viagem") >= 0);
assert.ok(C.htmlPopupSwot(C.acharSwot("oportunidades")).indexOf("cliente NutriMaster") >= 0);
var htmlFin = C.htmlAba("operacao", { store: C.vazio(), sub: "financeiro" });
assert.ok(htmlFin.indexOf("R$ 36.000,00") >= 0);
assert.ok(htmlFin.indexOf("A preencher") >= 0);
assert.ok(htmlFin.indexOf("18/12/2026") >= 0);
assert.strictEqual((htmlFin.match(/ponto-alerta pulso/g) || []).length, 1);
var htmlOp = C.htmlAba("operacao", { store: C.vazio(), sub: "operacional", estoque: { ok: 3, atencao: 1, baixo: 2, semMinimo: 0 }, pedidos: { abertos: 1, lojas: [{ loja: "Pituba", na: 0, total: 2, texto: "0 de 2 na caixa" }] } });
assert.ok(htmlOp.indexOf("Pão Multigrãos sem açúcar refinado") >= 0);
assert.ok(htmlOp.indexOf("Brownie Funcional sem açúcar refinado") >= 0);
assert.ok(htmlOp.indexOf("POP Higienização") >= 0);
assert.strictEqual((htmlOp.match(/ponto-alerta pulso/g) || []).length, 1);

assert.strictEqual(R.rotuloClique("aba:sugestoes"), "Abriu a aba Sugestões estratégicas");
assert.strictEqual(R.rotuloClique("decisao:aprovada:site"), "Aprovou a sugestão do site trancado");
assert.strictEqual(R.rotuloClique("copiar:Barra"), "Copiou o lembrete da loja Barra");
["aba:redes", "decisao:adiada:natal", "fluxo:etiquetas", "receita:pao", "enviou-sinal"].forEach(function (id) {
  var t = R.rotuloClique(id);
  assert.ok(t && t.indexOf(":") < 0, t || id);
});

["comando.js", "painel.js", "painel.html"].forEach(function (f) {
  var t = fs.readFileSync(f, "utf8");
  assert.strictEqual(t.toLowerCase().indexOf("granola"), -1, f);
  assert.ok(!/sem açúcar(?! refinado)/i.test(t), f);
  assert.strictEqual(t.toLowerCase().indexOf("fornecedor"), -1, f);
});
var htmlPainel = fs.readFileSync("painel.html", "utf8");
assert.ok(htmlPainel.indexOf("Neste momento") >= 0);
assert.ok(htmlPainel.indexOf("Recompra das lojas") >= 0);
assert.ok(htmlPainel.indexOf("comando.js") >= 0);
assert.ok(htmlPainel.indexOf('id="abas"') >= 0);
var startPainel = src.split("function start()")[1].split("function carregar")[0];
assert.ok(startPainel.indexOf("perfil=cozinha") >= 0);
assert.ok(startPainel.indexOf("perfil=cozinha") < startPainel.indexOf('api("hello")'));
var antesHello = startPainel.split('api("hello")')[0];
assert.ok(antesHello.indexOf("return") >= 0);
assert.ok(antesHello.indexOf("showApp") < 0);
assert.ok(antesHello.indexOf("btnDispositivos") < 0);
var showApp = src.split("function showApp()")[1].split("function carregar")[0];
assert.ok(showApp.indexOf("btnDispositivos") >= 0);
assert.ok(showApp.indexOf('classList.remove("oculto")') >= 0);
assert.ok(src.indexOf("controlarModal") >= 0);
assert.ok(src.indexOf('estado.perfil !== "ariane"') >= 0);
var startIndex = index.split("function start()")[1].split("function invalid")[0];
assert.ok(startIndex.indexOf("perfil=cozinha") < startIndex.indexOf("entrarApp"));
assert.ok(index.indexOf("if(S.perfil==='ariane') aplicarHashAriane") >= 0);
var entrar = index.split("function entrarApp()")[1].split("function aplicarHashAriane")[0];
assert.ok(entrar.indexOf("if(S.perfil==='ariane') aplicarHashAriane") >= 0);
assert.ok(home.indexOf("R$") < 0);
assert.ok(home.indexOf("Centro de Comando") < 0);
assert.ok(home.indexOf("Dispositivos") < 0);
assert.ok(home.indexOf("btnDispositivos") < 0);
var navFn = index.split("function nav()")[1].split("function render()")[0];
assert.ok(navFn.indexOf("btnDispositivos") < 0);
assert.ok(navFn.indexOf("Dispositivos") < 0);
assert.ok(index.indexOf('id="btnDispositivos"') < 0);
assert.ok(index.indexOf("controlarModal") < 0);
assert.ok(nutri.indexOf('id="btnDispositivos"') < 0);
assert.ok(nutri.indexOf(">Dispositivos<") < 0);
assert.ok(nutri.indexOf("controlarModal") < 0);
assert.ok(htmlPainel.indexOf('class="uso oculto" id="btnDispositivos"') >= 0);
assert.ok(htmlPainel.indexOf("<title>Gestão</title>") >= 0);
assert.ok(htmlPainel.indexOf("<h1>Gestão<small>Centro de Comando</small></h1>") >= 0);
assert.ok(src.indexOf('document.title = "Gestão"') >= 0);
assert.ok(startPainel.indexOf('document.title = "App Gooki"') >= 0);
assert.ok(index.indexOf("<h1>App Gooki</h1>") >= 0);
assert.ok(index.indexOf("<title>App Gooki</title>") >= 0);

["painel.html", "index.html"].forEach(function (f) {
  var t = fs.readFileSync(f, "utf8");
  assert.strictEqual(t.indexOf("font-weight:700"), -1, f + " ainda usa 700");
  assert.strictEqual(t.indexOf("font-weight:800"), -1, f + " ainda usa 800");
  assert.ok(t.indexOf("font-weight:600") >= 0, f + " sem o peso 600 do título");
  assert.ok(t.indexOf("#F5EDE2") >= 0, f);
  assert.ok(t.indexOf("#EDE2D3") >= 0, f);
  assert.ok(t.indexOf("rgba(58,36,18,.10)") >= 0 || t.indexOf("rgba(58, 36, 18, .10)") >= 0, f);
});
var cssPainel = htmlPainel.split("<style>")[1].split("</style>")[0];
assert.ok(cssPainel.indexOf("#FDF2F0") >= 0);
assert.ok(cssPainel.indexOf("#FEF8E7") >= 0);
assert.ok(cssPainel.indexOf("#F2F8EA") >= 0);
assert.ok(cssPainel.indexOf("#EFF5FB") >= 0);
assert.ok(cssPainel.indexOf("#B8382B") >= 0);
assert.ok(cssPainel.indexOf("#9A6B00") >= 0);
assert.ok(cssPainel.indexOf("#3E6B12") >= 0);
assert.ok(cssPainel.indexOf("#1F5B8C") >= 0);
assert.ok(cssPainel.indexOf("#6E4F34") >= 0);
assert.ok(cssPainel.indexOf("prefers-reduced-motion") >= 0);
assert.ok(cssPainel.indexOf(":has(.pulso)") >= 0);
assert.strictEqual(cssPainel.indexOf("font-weight:700"), -1);
assert.ok(htmlPainel.indexOf('href="manifest.webmanifest"') >= 0);
assert.strictEqual(JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8")).start_url, undefined);

// Sinais vivos do mercado (Cloudflare KV + foto + urgência)
var formSinal = C.htmlFormSinal();
assert.ok(formSinal.indexOf('id="sinal-foto"') >= 0);
assert.ok(formSinal.indexOf('accept="image/*"') >= 0);
assert.ok(formSinal.indexOf('data-qual="urgent"') >= 0);
assert.ok(formSinal.indexOf('data-qual="normal"') >= 0);
var sinalRemoto = { id: "sig-test-1", title: "Concorrente lançou kit Natal", where: "Salvador/BA", text: "Vi na vitrine hoje", urgency: "urgent", has_photo: true, created_at: "2026-12-17T20:00:00.000Z" };
var htmlMercVivo = C.htmlAba("mercado", { store: C.vazio(), sinaisRemotos: [sinalRemoto] });
assert.ok(htmlMercVivo.indexOf("Concorrente lançou kit Natal") >= 0);
assert.ok(htmlMercVivo.indexOf("Foto anexada") >= 0);
assert.ok(htmlMercVivo.indexOf("sinal-vivo") >= 0);
assert.strictEqual((htmlMercVivo.match(/ponto-alerta pulso/g) || []).length, 3);
var popVivo = C.htmlPopupSinalVivo(sinalRemoto, C.vazio());
assert.ok(popVivo.indexOf('id="sinalFotoWrap"') >= 0);
assert.ok(popVivo.indexOf("Urgente") >= 0);
assert.strictEqual(C.acharSinal(C.vazio(), "sig-test-1", [sinalRemoto]).titulo, "Concorrente lançou kit Natal");

console.log("painel.test.js ok");
