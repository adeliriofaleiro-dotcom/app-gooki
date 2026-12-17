/**
 * Proteção por aparelho da Gooki — cole junto do arquivo dispositivos.js
 * (no Apps Script, salve esse outro arquivo como DispositivosRegras.gs).
 *
 * A proteção NASCE DESLIGADA. Sem a aba DispositivosConfig, ou com
 * protecao = false, os links ?k= seguem abrindo como hoje.
 * Um aparelho liberado não vence sozinho: só sai quando a Ariane desconecta.
 *
 * NÃO apague o doGet/doPost que já existe. Não troque hello, list, saida,
 * entrada, undo, movs nem as ações da NutriMaster. Só acrescente o gancho
 * abaixo, usando o mesmo jeito de responder JSON {ok, result} / {ok:false, error, code}
 * e o perfil que a chave k já resolve (ariane ou cozinha).
 *
 *   var respDisp = null;
 *   try {
 *     var bloqueioDisp = gookiDispositivosBloqueio(action, e.parameter, { perfil: perfil });
 *     if (bloqueioDisp) return json(bloqueioDisp);
 *     respDisp = gookiDispositivosTratar(action, e.parameter, { perfil: perfil });
 *   } catch (erroDisp) {
 *     respDisp = null; // falha aqui não tranca a cozinha: segue o fluxo antigo
 *   }
 *   if (respDisp) return json(respDisp);
 *
 * Publique uma nova versão do mesmo /exec (Implantar > Gerenciar implantações > Nova versão).
 * Na primeira execução, autorize o envio de e-mail (MailApp).
 * A planilha ganha as abas Dispositivos, DispositivosCodigos e DispositivosConfig.
 */
function gookiDispositivosDeps_() {
  return {
    agora: function () { return Date.now(); },
    hash: gookiHash_,
    random: function () { return Math.random(); },
    token: function () {
      return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
    },
    codigo: function () {
      return ("000000" + Math.floor(Math.random() * 1000000)).slice(-6);
    },
    revelarCodigo: false,
    enviarEmail: function (email, assunto, corpo) {
      MailApp.sendEmail({ to: email, subject: assunto, body: corpo });
    },
    ler: gookiLerLoja_,
    gravar: gookiGravarLoja_
  };
}

function gookiHash_(texto) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(texto), Utilities.Charset.UTF_8);
  var hex = "";
  for (var i = 0; i < raw.length; i++) {
    var b = raw[i];
    if (b < 0) b += 256;
    hex += (b < 16 ? "0" : "") + b.toString(16);
  }
  return hex;
}

function gookiPlanilha_() {
  var ss = SpreadsheetApp.getActive();
  if (ss) return ss;
  var id = PropertiesService.getScriptProperties().getProperty("GOOKI_PLANILHA_ID");
  if (id) return SpreadsheetApp.openById(id);
  throw new Error("Não achei a planilha do estoque.");
}

function gookiValores_(ss, nome) {
  var sh = ss.getSheetByName(nome);
  if (!sh) return [];
  var range = sh.getDataRange();
  if (!range) return [];
  return range.getValues() || [];
}

function gookiLerLoja_() {
  var ss = gookiPlanilha_();
  return GookiDispositivos.lojaDeTabelas(
    gookiValores_(ss, "DispositivosConfig"),
    gookiValores_(ss, "Dispositivos"),
    gookiValores_(ss, "DispositivosCodigos")
  );
}

function gookiEscreverAba_(ss, nome, linhas) {
  var sh = ss.getSheetByName(nome);
  if (!sh) sh = ss.insertSheet(nome);
  sh.clear();
  if (!linhas || !linhas.length) return;
  sh.getRange(1, 1, linhas.length, linhas[0].length).setValues(linhas);
}

function gookiGravarLoja_(loja) {
  var tabs = GookiDispositivos.tabelasDeLoja(loja);
  var ss = gookiPlanilha_();
  gookiEscreverAba_(ss, "DispositivosConfig", tabs.config);
  gookiEscreverAba_(ss, "Dispositivos", tabs.dispositivos);
  gookiEscreverAba_(ss, "DispositivosCodigos", tabs.codigos);
}

function gookiComTrava_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); }
  finally { lock.releaseLock(); }
}

function gookiDispositivosTratar(action, params, ctx) {
  if (typeof GookiDispositivos === "undefined" || !GookiDispositivos.ehAcao(action)) return null;
  return gookiComTrava_(function () {
    return GookiDispositivos.executar(action, params || {}, ctx || {}, gookiDispositivosDeps_());
  });
}

function gookiDispositivosBloqueio(action, params, ctx) {
  try {
    if (typeof GookiDispositivos === "undefined") return null;
    if (action === "hello" || GookiDispositivos.ehAcao(action)) return null;
    return gookiComTrava_(function () {
      var deps = gookiDispositivosDeps_();
      var loja = deps.ler();
      var acesso = GookiDispositivos.avaliarAcesso(loja, action, params || {}, deps);
      if (!acesso.permitir) return acesso.resposta;
      if (acesso.atualizar) deps.gravar(acesso.loja);
      return null;
    });
  } catch (e) {
    return null;
  }
}

/** Rode no editor antes de publicar. Não envia e-mail e não grava na planilha. */
function gookiDispositivosTesteLocal() {
  var r = GookiDispositivos.executar("checar_dispositivo", {}, { perfil: "cozinha" }, {
    ler: function () { return GookiDispositivos.lojaVazia(); },
    gravar: function () { throw new Error("não gravar"); },
    revelarCodigo: false,
    enviarEmail: function () { throw new Error("não enviar"); }
  });
  if (!r || !r.ok || r.result.protecao !== false || r.result.autorizado !== true) {
    throw new Error("A proteção padrão deixou de nascer desligada.");
  }
  Logger.log("OK: proteção desligada e o link segue liberado.");
}
