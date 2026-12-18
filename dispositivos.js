/* Proteção por aparelho — padrão DESLIGADA.
   Um aparelho liberado permanece até a Ariane tocar em Desconectar.
   O código de e-mail vale 10 minutos. O aparelho não vence sozinho.
   Cole este arquivo no Apps Script como DispositivosRegras.gs (junto de Dispositivos.gs). */
(function (root) {
  "use strict";

  var DOMINIO = "@amogooki.com";
  var DEZ_MIN = 10 * 60 * 1000;
  var TOKEN_KEY = "gooki_device_token";
  var DEMO_KEY = "gooki_dispositivos_demo_v1";
  var ACOES = {
    solicitar_codigo_dispositivo: 1,
    validar_codigo_dispositivo: 1,
    listar_dispositivos: 1,
    desconectar_dispositivo: 1,
    alternar_protecao_dispositivos: 1,
    checar_dispositivo: 1
  };
  var CODIGOS = { EMAIL: 1, NOME: 1, PERFIL: 1, CODIGO: 1, EXPIRADO: 1, LOCKOUT: 1, AUTH: 1, DEVICE: 1, ID: 1, EMAIL_ENVIO: 1 };
  var K256 = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }
  function hex32(n) {
    var s = "", i;
    for (i = 7; i >= 0; i--) s += "0123456789abcdef".charAt((n >>> (i * 4)) & 15);
    return s;
  }
  function utf8Bytes(str) {
    var out = [], i, c, c2, u;
    str = String(str);
    for (i = 0; i < str.length; i++) {
      c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        c2 = str.charCodeAt(++i);
        u = ((c & 0x3ff) << 10) + (c2 & 0x3ff) + 0x10000;
        out.push(0xf0 | (u >> 18), 0x80 | ((u >> 12) & 0x3f), 0x80 | ((u >> 6) & 0x3f), 0x80 | (u & 0x3f));
      } else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }
  function sha256(str) {
    var bytes = utf8Bytes(str), bitLen = bytes.length * 8, i, t, off;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    var hi = Math.floor(bitLen / 0x100000000), lo = bitLen >>> 0;
    for (i = 3; i >= 0; i--) bytes.push((hi >>> (i * 8)) & 0xff);
    for (i = 3; i >= 0; i--) bytes.push((lo >>> (i * 8)) & 0xff);
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    for (off = 0; off < bytes.length; off += 64) {
      var W = [];
      for (t = 0; t < 16; t++) {
        W[t] = ((bytes[off + t * 4] << 24) | (bytes[off + t * 4 + 1] << 16) | (bytes[off + t * 4 + 2] << 8) | bytes[off + t * 4 + 3]) >>> 0;
      }
      for (t = 16; t < 64; t++) {
        var s0 = (rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3)) >>> 0;
        var s1 = (rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10)) >>> 0;
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
        var ch = ((e & f) ^ ((~e) & g)) >>> 0;
        var temp1 = (h + S1 + ch + K256[t] + W[t]) >>> 0;
        var S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
        var maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
        var temp2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + temp1) >>> 0; d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
      H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
    }
    return hex32(H[0]) + hex32(H[1]) + hex32(H[2]) + hex32(H[3]) + hex32(H[4]) + hex32(H[5]) + hex32(H[6]) + hex32(H[7]);
  }

  function hashTexto(texto, deps) {
    if (deps && typeof deps.hash === "function") return deps.hash(String(texto));
    return sha256(String(texto));
  }
  function agoraDe(deps) { return deps && typeof deps.agora === "function" ? deps.agora() : Date.now(); }
  function aleatorio(deps) { return deps && typeof deps.random === "function" ? deps.random() : Math.random(); }
  function novoId(prefixo, deps, agora) {
    return prefixo + agora.toString(36) + Math.floor(aleatorio(deps) * 1e9).toString(36);
  }
  function novoCodigo(deps) {
    if (deps && typeof deps.codigo === "function") return String(deps.codigo());
    return ("000000" + Math.floor(aleatorio(deps) * 1000000)).slice(-6);
  }
  function novoToken(deps) {
    if (deps && typeof deps.token === "function") return String(deps.token());
    var s = "", i;
    for (i = 0; i < 32; i++) s += Math.floor(aleatorio(deps) * 16).toString(16);
    return s;
  }
  function ok(result) { return { ok: true, result: result }; }
  function falha(msg, code) { return { ok: false, error: msg, code: code }; }
  function lojaVazia() { return { protecao: false, dispositivos: [], codigos: [] }; }
  function valorLigado(v) {
    if (v === true || v === 1) return true;
    var s = String(v == null ? "" : v).trim().toLowerCase();
    return s === "true" || s === "1" || s === "sim" || s === "on" || s === "ativada" || s === "ligada";
  }
  function normalizarEmail(email) { return String(email == null ? "" : email).trim().toLowerCase(); }
  function emailAmogooki(email) {
    return /^[a-z0-9._%+\-]+@amogooki\.com$/.test(normalizarEmail(email));
  }
  function limparNome(nome) {
    var s = String(nome == null ? "" : nome).replace(/[\r\n\t]+/g, " ").replace(/[<>]/g, "").trim();
    if (s.length < 2 || s.length > 40) return "";
    return s;
  }
  function perfilCtx(ctx) { return String(ctx && ctx.perfil || "").trim().toLowerCase(); }
  function ehGestor(ctx) {
    var p = perfilCtx(ctx);
    return p === "ariane" || p === "supervisor";
  }
  function perfilDoPedido(pedido, ctx) {
    if (perfilCtx(ctx) === "cozinha") return "cozinha";
    var p = String(pedido || perfilCtx(ctx) || "").trim().toLowerCase();
    if (p === "supervisor") p = "ariane";
    if (p !== "ariane" && p !== "cozinha") return "";
    return p;
  }
  function exigirGestor(ctx) {
    if (ehGestor(ctx)) return null;
    return falha("Só a Ariane pode fazer isso.", "AUTH");
  }
  function normalizarLoja(loja) {
    var base = loja && typeof loja === "object" ? loja : lojaVazia();
    var i, d, c, disp = [], cod = [];
    if (Array.isArray(base.dispositivos)) {
      for (i = 0; i < base.dispositivos.length; i++) {
        d = base.dispositivos[i];
        if (!d || !d.id) continue;
        disp.push({
          id: String(d.id),
          nome: limparNome(d.nome) || "Aparelho",
          email: normalizarEmail(d.email),
          perfil: d.perfil === "cozinha" ? "cozinha" : "ariane",
          token_hash: String(d.token_hash || ""),
          criado_em: d.criado_em || "",
          ultimo_acesso: d.ultimo_acesso || "",
          ativo: valorLigado(d.ativo)
        });
      }
    }
    if (Array.isArray(base.codigos)) {
      for (i = 0; i < base.codigos.length; i++) {
        c = base.codigos[i];
        if (!c || !c.codigo_hash) continue;
        cod.push({
          id: String(c.id || ""),
          email: normalizarEmail(c.email),
          nome: limparNome(c.nome) || "Aparelho",
          perfil: c.perfil === "cozinha" ? "cozinha" : "ariane",
          codigo_hash: String(c.codigo_hash),
          expira_em: Number(c.expira_em) || 0,
          usado: valorLigado(c.usado)
        });
      }
    }
    return { protecao: valorLigado(base.protecao), dispositivos: disp, codigos: cod };
  }
  function clonar(loja) { return normalizarLoja(JSON.parse(JSON.stringify(loja || lojaVazia()))); }
  function publico(d) {
    return {
      id: d.id, nome: d.nome, email: d.email, perfil: d.perfil,
      criado_em: d.criado_em, ultimo_acesso: d.ultimo_acesso, ativo: d.ativo === true
    };
  }
  function acharPorToken(loja, token, deps) {
    if (!token) return null;
    var h = hashTexto(String(token), deps), i, lista = loja.dispositivos || [];
    for (i = 0; i < lista.length; i++) if (lista[i].token_hash && lista[i].token_hash === h) return lista[i];
    return null;
  }
  function acharPorId(loja, id) {
    var i, lista = loja.dispositivos || [];
    for (i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    return null;
  }
  function arianeAtivos(loja, menosId) {
    return (loja.dispositivos || []).filter(function (d) {
      return d.ativo === true && d.perfil === "ariane" && d.id !== menosId;
    });
  }
  function pularCabecalho(rows, chave) {
    if (!rows || !rows.length) return [];
    if (String(rows[0][0] || "").trim().toLowerCase() === chave) return rows.slice(1);
    return rows;
  }
  function lojaDeTabelas(cfg, disp, cod) {
    var loja = lojaVazia(), i, row, d;
    cfg = pularCabecalho(cfg || [], "chave");
    for (i = 0; i < cfg.length; i++) {
      if (String(cfg[i][0] || "").trim().toLowerCase() === "protecao") loja.protecao = valorLigado(cfg[i][1]);
    }
    disp = pularCabecalho(disp || [], "id");
    for (i = 0; i < disp.length; i++) {
      row = disp[i];
      if (!row || !String(row[0] || "").trim()) continue;
      loja.dispositivos.push({
        id: String(row[0]),
        nome: String(row[1] || ""),
        email: String(row[2] || ""),
        perfil: String(row[3] || ""),
        token_hash: String(row[4] || ""),
        criado_em: String(row[5] || ""),
        ultimo_acesso: String(row[6] || ""),
        ativo: row[7]
      });
    }
    cod = pularCabecalho(cod || [], "id");
    for (i = 0; i < cod.length; i++) {
      row = cod[i];
      if (!row || !String(row[4] || "").trim()) continue;
      loja.codigos.push({
        id: String(row[0] || ""),
        email: String(row[1] || ""),
        nome: String(row[2] || ""),
        perfil: String(row[3] || ""),
        codigo_hash: String(row[4] || ""),
        expira_em: row[5],
        usado: row[6]
      });
    }
    d = normalizarLoja(loja);
    d.protecao = valorLigado(loja.protecao);
    return d;
  }
  function tabelasDeLoja(loja) {
    loja = normalizarLoja(loja);
    var disp = [["id", "nome", "email", "perfil", "token_hash", "criado_em", "ultimo_acesso", "ativo"]];
    var cod = [["id", "email", "nome", "perfil", "codigo_hash", "expira_em", "usado"]];
    var i, d, c;
    for (i = 0; i < loja.dispositivos.length; i++) {
      d = loja.dispositivos[i];
      disp.push([d.id, d.nome, d.email, d.perfil, d.token_hash, d.criado_em, d.ultimo_acesso, d.ativo === true]);
    }
    for (i = 0; i < loja.codigos.length; i++) {
      c = loja.codigos[i];
      cod.push([c.id, c.email, c.nome, c.perfil, c.codigo_hash, c.expira_em, c.usado === true]);
    }
    return {
      config: [["chave", "valor"], ["protecao", loja.protecao === true]],
      dispositivos: disp,
      codigos: cod
    };
  }
  function corpoEmail(codigo, nome) {
    return "Olá,\n\nO código para liberar o aparelho Gooki é " + codigo + ".\n\nAparelho: " + nome + "\nVale por 10 minutos e pode ser usado uma vez.\n\nSe você não pediu este código, ignore esta mensagem.\n";
  }
  function solicitar(loja, params, ctx, deps) {
    var email = normalizarEmail(params.email);
    if (!emailAmogooki(email)) {
      return { resposta: falha("Use um e-mail @amogooki.com. Outros e-mails, como Gmail, não recebem o código.", "EMAIL") };
    }
    var nome = limparNome(params.nome_dispositivo);
    if (!nome) return { resposta: falha("Diga o nome deste aparelho.", "NOME") };
    var perfil = perfilDoPedido(params.perfil, ctx);
    if (!perfil) return { resposta: falha("O perfil tem de ser Ariane ou Cozinha.", "PERFIL") };
    var codigo = novoCodigo(deps);
    if (!/^\d{6}$/.test(codigo)) return { resposta: falha("Não consegui gerar o código. Tente de novo.", "CODIGO") };
    var agora = agoraDe(deps);
    loja.codigos = (loja.codigos || []).filter(function (c) {
      if (c.email === email && !c.usado) return false;
      if (c.expira_em && c.expira_em < agora - 86400000) return false;
      return true;
    });
    loja.codigos.push({
      id: novoId("c", deps, agora),
      email: email,
      nome: nome,
      perfil: perfil,
      codigo_hash: hashTexto(codigo, deps),
      expira_em: agora + DEZ_MIN,
      usado: false
    });
    try {
      (deps.enviarEmail || function () {})(email, "Código para liberar o aparelho Gooki", corpoEmail(codigo, nome));
    } catch (e) {
      loja.codigos.pop();
      return { resposta: falha("Não consegui enviar o e-mail. Tente de novo.", "EMAIL_ENVIO") };
    }
    var result = { enviado: !deps.revelarCodigo, expira_em: agora + DEZ_MIN, email: email };
    if (deps.revelarCodigo) {
      result.demo = true;
      result.enviado = false;
      result.codigo = codigo;
    }
    return { loja: loja, resposta: ok(result) };
  }
  function validar(loja, params, ctx, deps) {
    var email = normalizarEmail(params.email);
    if (!emailAmogooki(email)) return { resposta: falha("Use um e-mail @amogooki.com.", "EMAIL") };
    var codigo = String(params.codigo || "").replace(/\D/g, "");
    if (!/^\d{6}$/.test(codigo)) return { resposta: falha("O código tem 6 números.", "CODIGO") };
    var agora = agoraDe(deps), hash = hashTexto(codigo, deps), i, achou = null;
    for (i = loja.codigos.length - 1; i >= 0; i--) {
      if (loja.codigos[i].email === email && loja.codigos[i].codigo_hash === hash && !loja.codigos[i].usado) {
        achou = loja.codigos[i];
        break;
      }
    }
    if (!achou) return { resposta: falha("Código incorreto. Peça outro.", "CODIGO") };
    if (agora >= achou.expira_em) return { resposta: falha("Este código venceu. Peça outro. Ele vale 10 minutos.", "EXPIRADO") };
    achou.usado = true;
    var token = novoToken(deps);
    var iso = new Date(agora).toISOString();
    var disp = {
      id: novoId("d", deps, agora),
      nome: achou.nome,
      email: achou.email,
      perfil: achou.perfil,
      token_hash: hashTexto(token, deps),
      criado_em: iso,
      ultimo_acesso: iso,
      ativo: true
    };
    loja.dispositivos.push(disp);
    return { loja: loja, resposta: ok({ device_token: token, dispositivo: publico(disp) }) };
  }
  function listar(loja, params, ctx, deps) {
    var neg = exigirGestor(ctx);
    if (neg) return { resposta: neg };
    var este = acharPorToken(loja, params.dt, deps);
    var lista = (loja.dispositivos || []).map(function (d) {
      var p = publico(d);
      p.este = !!(este && este.id === d.id);
      return p;
    });
    lista.sort(function (a, b) { return String(b.criado_em).localeCompare(String(a.criado_em)); });
    return {
      resposta: ok({
        protecao: loja.protecao === true,
        pode_ativar: !!(este && este.ativo === true && este.perfil === "ariane"),
        dispositivos: lista
      })
    };
  }
  function desconectar(loja, params, ctx) {
    var neg = exigirGestor(ctx);
    if (neg) return { resposta: neg };
    var id = String(params.id || "").trim();
    var alvo = acharPorId(loja, id);
    if (!alvo) return { resposta: falha("Não achei este aparelho.", "ID") };
    if (alvo.ativo && alvo.perfil === "ariane" && loja.protecao === true && !arianeAtivos(loja, alvo.id).length) {
      return { resposta: falha("Este é o último aparelho da Ariane. Desative a proteção antes de desconectar, para você não ficar de fora.", "LOCKOUT") };
    }
    alvo.ativo = false;
    return { loja: loja, resposta: ok({ id: id, ativo: false }) };
  }
  function alternar(loja, params, ctx, deps) {
    var neg = exigirGestor(ctx);
    if (neg) return { resposta: neg };
    var ligar = valorLigado(params.ligada);
    if (!ligar) {
      loja.protecao = false;
      return { loja: loja, resposta: ok({ protecao: false }) };
    }
    var d = acharPorToken(loja, params.dt, deps);
    if (!d || d.ativo !== true || d.perfil !== "ariane") {
      return { resposta: falha("Libere este aparelho da Ariane antes de ativar. A proteção continua desligada.", "LOCKOUT") };
    }
    loja.protecao = true;
    return { loja: loja, resposta: ok({ protecao: true }) };
  }
  function checar(loja, params, ctx, deps) {
    var d = acharPorToken(loja, params.dt, deps);
    var mudou = false;
    if (d && d.ativo === true) {
      d.ultimo_acesso = new Date(agoraDe(deps)).toISOString();
      mudou = true;
    }
    var autorizado = loja.protecao !== true || !!(d && d.ativo === true);
    return {
      loja: mudou ? loja : null,
      resposta: ok({
        protecao: loja.protecao === true,
        autorizado: autorizado,
        dispositivo: d && d.ativo === true ? publico(d) : null
      })
    };
  }
  function executar(action, params, ctx, deps) {
    if (!ACOES[action]) return null;
    params = params || {};
    ctx = ctx || {};
    deps = deps || {};
    try {
      var bruto = typeof deps.ler === "function" ? deps.ler() : lojaVazia();
      var loja = clonar(bruto);
      var efeito;
      if (action === "solicitar_codigo_dispositivo") efeito = solicitar(loja, params, ctx, deps);
      else if (action === "validar_codigo_dispositivo") efeito = validar(loja, params, ctx, deps);
      else if (action === "listar_dispositivos") efeito = listar(loja, params, ctx, deps);
      else if (action === "desconectar_dispositivo") efeito = desconectar(loja, params, ctx, deps);
      else if (action === "alternar_protecao_dispositivos") efeito = alternar(loja, params, ctx, deps);
      else efeito = checar(loja, params, ctx, deps);
      if (efeito.loja && typeof deps.gravar === "function") deps.gravar(efeito.loja);
      return efeito.resposta;
    } catch (e) {
      return falha((e && e.message) || "Não consegui gravar agora.", "FALHA");
    }
  }
  function avaliarAcesso(loja, action, params, deps) {
    loja = normalizarLoja(loja);
    params = params || {};
    if (action === "hello" || action === "solicitar_codigo_dispositivo" || action === "validar_codigo_dispositivo" || action === "checar_dispositivo") {
      return { permitir: true, atualizar: false, loja: loja };
    }
    if (action === "alternar_protecao_dispositivos" && !valorLigado(params.ligada)) {
      return { permitir: true, atualizar: false, loja: loja };
    }
    if (loja.protecao !== true) return { permitir: true, atualizar: false, loja: loja };
    var d = acharPorToken(loja, params.dt, deps);
    if (!d || d.ativo !== true) {
      return { permitir: false, atualizar: false, loja: loja, resposta: falha("Este aparelho não está liberado.", "DEVICE") };
    }
    d.ultimo_acesso = new Date(agoraDe(deps)).toISOString();
    return { permitir: true, atualizar: true, loja: loja };
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtBahia(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    var b = new Date(d.getTime() - 3 * 3600000);
    function z(n) { return (n < 10 ? "0" : "") + n; }
    return z(b.getUTCDate()) + "/" + z(b.getUTCMonth() + 1) + "/" + b.getUTCFullYear() + " " + z(b.getUTCHours()) + ":" + z(b.getUTCMinutes());
  }
  var CSS = [
    ".disp{--am:#F2B140;--verde:#ABC743;color:#3A2412;background:#F5EDE2;font-family:'Josefin Sans','Century Gothic','Trebuchet MS',sans-serif;font-size:16px;font-weight:400;line-height:1.55;display:flex;flex-direction:column;gap:12px;text-align:left}",
    ".disp h2{margin:0;font-size:20px;color:#3A2412;font-weight:600}",
    ".disp-lead{margin:0;font-size:17px;font-weight:500;color:#3A2412}",
    ".disp-nota{margin:0;font-size:15px;font-weight:400;color:#6E4F34}",
    ".disp-aviso,.disp-erro,.disp-ok{margin:0;border-radius:12px;padding:12px;font-size:16px;font-weight:400;color:#3A2412;background:#EDE2D3;border:1px solid rgba(58,36,18,.08)}",
    ".disp-aviso{background:#EFF5FB;color:#1F5B8C;border-color:#BDD3EA}",
    ".disp-ok{background:#F2F8EA;color:#3E6B12;border-color:#C2D99B}",
    ".disp-erro{background:#FDF2F0;color:#B8382B;border-color:#E8B4AD}",
    ".disp-campo{display:flex;flex-direction:column;gap:6px;font-weight:400;font-size:15px;color:#6E4F34}",
    ".disp-campo input{font:inherit;font-size:16px;font-weight:400;color:#3A2412;background:#fff;border:1px solid rgba(58,36,18,.08);border-radius:12px;padding:10px 12px;min-height:44px;width:100%}",
    ".disp-btn{font:inherit;font-size:16px;font-weight:500;color:#3A2412;background:#fff;border:1px solid #F58444;border-radius:999px;min-height:44px;padding:10px 18px;cursor:pointer;width:100%}",
    ".disp-btn.sec{background:#EDE2D3;border-color:rgba(58,36,18,.08)}",
    ".disp-btn.verde{background:#fff;border-color:#F58444}",
    ".disp-btn.ink{background:#3A2412;color:#fff}",
    ".disp-btn:disabled{opacity:.55;cursor:default}",
    ".disp-btn:focus,.disp-campo input:focus{outline:2px solid #3A2412;outline-offset:2px}",
    ".disp-codigo{margin:0;background:#EDE2D3;color:#3A2412;border-radius:12px;padding:12px;font-size:26px;font-weight:600;letter-spacing:4px;text-align:center}",
    ".disp-lista{display:flex;flex-direction:column;gap:10px}",
    ".disp-item{background:#fff;border:1px solid rgba(58,36,18,.08);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:6px;align-items:flex-start;width:100%}",
    ".disp-nome{font-size:16px;font-weight:500;color:#3A2412}",
    ".disp-meta{font-size:14px;font-weight:400;color:#6E4F34}",
    ".disp-badge{display:inline-flex;align-items:center;border-radius:999px;padding:3px 10px;font-size:14px;font-weight:500;color:#6E4F34;background:#EDE2D3}",
    ".disp-badge.cozinha,.disp-badge.ariane{background:#EDE2D3;color:#6E4F34}",
    ".disp-este{font-size:14px;font-weight:500;background:#EDE2D3;color:#6E4F34;border-radius:999px;padding:2px 8px}",
    "@media(max-width:799px){.disp h2{font-size:19px}.disp-codigo{font-size:24px}}"
  ].join("");

  function injetarEstilo() {
    if (typeof document === "undefined") return;
    if (!document.getElementById("gooki-disp-fonte")) {
      var link = document.createElement("link");
      link.id = "gooki-disp-fonte";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@400;500;600&display=swap";
      document.head.appendChild(link);
    }
    if (document.getElementById("gooki-disp-estilo")) return;
    var st = document.createElement("style");
    st.id = "gooki-disp-estilo";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function htmlAutorizacao(s) {
    s = s || {};
    var ph = s.perfil === "cozinha" ? "Tablet Cozinha" : "iPhone Ariane";
    var h = '<div class="disp" id="disp-auth">';
    h += "<h2>Liberar este aparelho</h2>";
    h += '<p class="disp-nota">A proteção por aparelho está ativada. Informe um e-mail @amogooki.com e o nome deste aparelho. O código chega nesse e-mail e vale 10 minutos.</p>';
    if (s.demo) h += '<p class="disp-aviso">Teste só neste navegador. Os outros links, inclusive o tablet da cozinha, seguem abrindo.</p>';
    if (s.erro) h += '<p class="disp-erro" role="alert">' + esc(s.erro) + "</p>";
    if (s.etapa === "codigo") {
      h += '<p class="disp-lead">Digite os 6 números' + (s.demo ? " deste teste." : " enviados para " + esc(s.email) + ".") + "</p>";
      if (s.demo && s.codigoDemo) {
        h += '<p class="disp-codigo">' + esc(s.codigoDemo) + "</p>";
        h += '<p class="disp-nota">O e-mail ainda não sai daqui. Publique o Apps Script para enviar de verdade.</p>';
      }
      h += '<label class="disp-campo">Código<input id="disp-codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label>';
      h += '<button type="button" class="disp-btn" data-auth="validar"' + (s.ocupado ? " disabled" : "") + ">" + (s.ocupado ? "Liberando…" : "Liberar") + "</button>";
      h += '<button type="button" class="disp-btn sec" data-auth="outro">Pedir outro código</button>';
    } else {
      h += '<label class="disp-campo">E-mail @amogooki.com<input id="disp-email" type="email" autocomplete="username" inputmode="email" placeholder="adm@amogooki.com" value="' + esc(s.email || "") + '"></label>';
      h += '<label class="disp-campo">Nome do aparelho<input id="disp-nome" maxlength="40" placeholder="' + esc(ph) + '" value="' + esc(s.nome || "") + '"></label>';
      h += '<button type="button" class="disp-btn" data-auth="enviar"' + (s.ocupado ? " disabled" : "") + ">" + (s.ocupado ? "Enviando…" : "Enviar código") + "</button>";
    }
    if (s.demo) h += '<button type="button" class="disp-btn sec" data-auth="demo-off">Desativar teste local</button>';
    return h + "</div>";
  }
  function htmlModalDispositivos(s) {
    s = s || {};
    var h = '<div class="disp" id="disp-modal">';
    h += '<p class="disp-lead">Proteção por aparelho: ' + (s.protecao ? "Ativada" : "Desativada") + "</p>";
    if (s.protecao) h += '<p class="disp-nota">Cada aparelho liberado entra direto e permanece até você tocar em Desconectar. Não vence sozinho.</p>';
    else h += '<p class="disp-nota">A proteção nasce desligada. O link com ?k= abre direto neste celular e no tablet da cozinha até você ativar.</p>';
    if (s.demo) h += '<p class="disp-aviso">Modo local: o Apps Script ainda não tem estes comandos. Vale só neste navegador. A cozinha segue no link.</p>';
    if (s.erro) h += '<p class="disp-erro" role="alert">' + esc(s.erro) + "</p>";
    if (s.aviso) h += '<p class="disp-ok" role="status">' + esc(s.aviso) + "</p>";
    if (s.protecao) {
      h += '<button type="button" class="disp-btn sec" data-disp="alternar" data-ligada="0"' + (s.ocupado ? " disabled" : "") + ">Desativar proteção</button>";
    } else if (s.podeAtivar) {
      h += '<button type="button" class="disp-btn verde" data-disp="alternar" data-ligada="1"' + (s.ocupado ? " disabled" : "") + ">Ativar proteção</button>";
    } else {
      h += '<button type="button" class="disp-btn verde" disabled>Ativar proteção</button>';
      h += '<p class="disp-nota">Libere este aparelho da Ariane antes de ativar. Assim você não fica de fora.</p>';
    }
    if (s.etapa === "codigo") {
      h += '<p class="disp-lead">Código para ' + esc(s.nome || "este aparelho") + "</p>";
      if (s.demo && s.codigoDemo) {
        h += '<p class="disp-codigo">' + esc(s.codigoDemo) + "</p>";
        h += '<p class="disp-nota">O e-mail ainda não sai daqui. Use o código acima para testar.</p>';
      } else h += '<p class="disp-nota">Enviado para ' + esc(s.email) + ". Vale 10 minutos.</p>";
      h += '<label class="disp-campo">Código<input id="disp-codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label>';
      h += '<button type="button" class="disp-btn" data-disp="validar"' + (s.ocupado ? " disabled" : "") + ">" + (s.ocupado ? "Liberando…" : "Liberar este aparelho") + "</button>";
      h += '<button type="button" class="disp-btn sec" data-disp="formar">Pedir outro código</button>';
    } else if (s.etapa === "form") {
      h += '<label class="disp-campo">E-mail @amogooki.com<input id="disp-email" type="email" autocomplete="username" inputmode="email" placeholder="adm@amogooki.com" value="' + esc(s.email || "") + '"></label>';
      h += '<label class="disp-campo">Nome do aparelho<input id="disp-nome" maxlength="40" placeholder="iPhone Ariane" value="' + esc(s.nome || "") + '"></label>';
      h += '<button type="button" class="disp-btn" data-disp="enviar"' + (s.ocupado ? " disabled" : "") + ">" + (s.ocupado ? "Enviando…" : "Enviar código") + "</button>";
      h += '<button type="button" class="disp-btn sec" data-disp="lista">Voltar</button>';
    } else {
      h += '<button type="button" class="disp-btn" data-disp="formar">Liberar este aparelho</button>';
    }
    h += '<div class="disp-lista">';
    if (s.carregando) h += '<p class="disp-nota">Buscando aparelhos…</p>';
    else if (!s.dispositivos || !s.dispositivos.length) h += '<p class="disp-nota">Nenhum aparelho liberado ainda.</p>';
    else {
      var ativos = s.dispositivos.filter(function (d) { return d.ativo !== false; });
      if (!ativos.length) h += '<p class="disp-nota">Nenhum aparelho liberado ainda.</p>';
      ativos.forEach(function (d) {
        var badge = d.perfil === "cozinha" ? "cozinha" : "ariane";
        var rotulo = d.perfil === "cozinha" ? "Cozinha" : "Ariane";
        h += '<article class="disp-item">';
        h += '<div class="disp-nome">' + esc(d.nome) + (d.este ? ' <span class="disp-este">este aparelho</span>' : "") + "</div>";
        h += '<span class="disp-badge ' + badge + '">' + rotulo + "</span>";
        h += '<div class="disp-meta">' + esc(d.email) + "</div>";
        h += '<div class="disp-meta">Último acesso: ' + esc(fmtBahia(d.ultimo_acesso)) + "</div>";
        if (s.confirmarId === d.id) {
          h += '<p class="disp-nota">Desconectar ' + esc(d.nome) + " agora?</p>";
          h += '<button type="button" class="disp-btn ink" data-disp="desconectar" data-id="' + esc(d.id) + '">Desconectar agora</button>';
          h += '<button type="button" class="disp-btn sec" data-disp="cancelar-off">Cancelar</button>';
        } else {
          h += '<button type="button" class="disp-btn ink" data-disp="pedir-off" data-id="' + esc(d.id) + '">Desconectar</button>';
        }
        h += "</article>";
      });
    }
    return h + "</div></div>";
  }

  function lerValor(id) {
    var n = typeof document !== "undefined" ? document.getElementById(id) : null;
    return n ? n.value : "";
  }
  function erroDe(e) { return (e && e.message) || "Não consegui agora. Tente de novo."; }

  function criarCliente(opts) {
    opts = opts || {};
    var storage = opts.storage;
    function token() {
      try { return storage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; }
    }
    function salvarToken(t) {
      try {
        if (t) storage.setItem(TOKEN_KEY, t);
        else storage.removeItem(TOKEN_KEY);
      } catch (e) {}
    }
    function depsLocais() {
      return {
        agora: function () { return Date.now(); },
        random: Math.random,
        revelarCodigo: true,
        enviarEmail: function () {},
        ler: function () {
          try {
            var j = JSON.parse(storage.getItem(DEMO_KEY) || "null");
            if (j && typeof j === "object") return j;
          } catch (e) {}
          return lojaVazia();
        },
        gravar: function (loja) {
          try { storage.setItem(DEMO_KEY, JSON.stringify(loja)); } catch (e2) {}
        }
      };
    }
    function local(action, params) {
      var res = executar(action, params, { perfil: opts.perfil || "" }, depsLocais());
      if (res && res.ok && res.result) res.result.demo = true;
      return res || falha("Não consegui no modo local.", "FALHA");
    }
    function remoto(action, params) {
      var u = opts.exec + "?action=" + encodeURIComponent(action) + "&k=" + encodeURIComponent(opts.k || "");
      Object.keys(params || {}).forEach(function (chave) {
        if (params[chave] == null) return;
        u += "&" + encodeURIComponent(chave) + "=" + encodeURIComponent(params[chave]);
      });
      return Promise.resolve(opts.fetch(u, { redirect: "follow", cache: "no-store" })).then(function (r) {
        return r.json();
      }).then(function (j) {
        if (!j || typeof j !== "object" || Array.isArray(j)) return { ausente: true };
        if (!j.ok) {
          if (j.code && CODIGOS[j.code]) return { ok: false, error: j.error || "Não deu.", code: j.code };
          return { ausente: true };
        }
        if (!j.result || typeof j.result !== "object") return { ausente: true };
        if (action === "checar_dispositivo" && typeof j.result.protecao !== "boolean") return { ausente: true };
        if (action === "listar_dispositivos" && !Array.isArray(j.result.dispositivos)) return { ausente: true };
        return { ok: true, result: j.result };
      });
    }
    function desembrulhar(res) {
      if (!res || res.ausente) return null;
      if (!res.ok) {
        var er = new Error(res.error || "Não deu.");
        er.code = res.code;
        throw er;
      }
      return res.result;
    }
    function chamar(action, params) {
      var envio = {};
      Object.keys(params || {}).forEach(function (chave) { envio[chave] = params[chave]; });
      if (!envio.dt) envio.dt = token();
      params = envio;
      if (!opts.exec || typeof opts.fetch !== "function") return Promise.resolve(desembrulhar(local(action, params)));
      return remoto(action, params).then(function (res) {
        if (res && res.ausente) return desembrulhar(local(action, params));
        if (res && res.code === "DEVICE") recusar();
        return desembrulhar(res);
      }, function () {
        return desembrulhar(local(action, params));
      });
    }
    return {
      token: token,
      salvarToken: salvarToken,
      checar: function () { return chamar("checar_dispositivo", {}); },
      listar: function () { return chamar("listar_dispositivos", {}); },
      solicitar: function (p) { return chamar("solicitar_codigo_dispositivo", p); },
      validar: function (p) {
        return chamar("validar_codigo_dispositivo", p).then(function (r) {
          if (r && r.device_token) salvarToken(r.device_token);
          return r;
        });
      },
      desconectar: function (id) { return chamar("desconectar_dispositivo", { id: id }); },
      alternar: function (ligada) { return chamar("alternar_protecao_dispositivos", { ligada: ligada ? "1" : "0" }); },
      desligarTesteLocal: function () {
        var deps = depsLocais();
        var loja = normalizarLoja(deps.ler());
        loja.protecao = false;
        deps.gravar(loja);
      }
    };
  }

  var recusaAtual = function () {};
  var bloqueado = false;
  function definirRecusa(fn) { recusaAtual = typeof fn === "function" ? fn : function () {}; }
  function recusar() { bloqueado = true; try { recusaAtual(); } catch (e) {} }
  function estaBloqueado() { return bloqueado; }

  function ligarCaixa(id, onClick) {
    var raiz = document.getElementById(id);
    if (!raiz) return;
    raiz.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest("[data-auth],[data-disp]") : null;
      if (!t || !raiz.contains(t)) return;
      ev.preventDefault();
      ev.stopPropagation();
      onClick(t.getAttribute("data-auth") || t.getAttribute("data-disp"), t);
    });
    raiz.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter") return;
      var alvo = ev.target && ev.target.id;
      if (alvo === "disp-email" || alvo === "disp-nome") onClick(id === "disp-auth" ? "enviar" : "enviar");
      if (alvo === "disp-codigo") onClick(id === "disp-auth" ? "validar" : "validar");
    });
  }

  function vigiar(opts) {
    opts = opts || {};
    injetarEstilo();
    var cliente = criarCliente(opts);
    var estado = { etapa: "form", email: "", nome: "", codigoDemo: "", demo: false, erro: "", ocupado: false, perfil: opts.perfil || "" };
    var feito = false;
    function desenhar() {
      if (typeof opts.montar === "function") opts.montar(htmlAutorizacao(estado));
      ligarCaixa("disp-auth", clicar);
      var campo = document.getElementById(estado.etapa === "codigo" ? "disp-codigo" : "disp-email");
      if (campo) campo.focus();
    }
    function seguir() {
      if (feito) return;
      feito = true;
      bloqueado = false;
      if (typeof opts.continuar === "function") opts.continuar();
    }
    function clicar(acao) {
      if (estado.ocupado) return;
      if (acao === "outro" || acao === "formar") {
        estado.etapa = "form";
        estado.erro = "";
        estado.codigoDemo = "";
        desenhar();
        return;
      }
      if (acao === "demo-off") {
        cliente.desligarTesteLocal();
        seguir();
        return;
      }
      if (acao === "enviar") {
        estado.email = lerValor("disp-email").trim();
        estado.nome = lerValor("disp-nome").trim();
        estado.ocupado = true;
        estado.erro = "";
        desenhar();
        cliente.solicitar({ email: estado.email, nome_dispositivo: estado.nome, perfil: opts.perfil || "ariane" }).then(function (r) {
          estado.ocupado = false;
          estado.etapa = "codigo";
          estado.demo = !!(r && r.demo);
          estado.codigoDemo = r && r.codigo ? r.codigo : "";
          desenhar();
        }, function (e) {
          estado.ocupado = false;
          estado.erro = erroDe(e);
          desenhar();
        });
        return;
      }
      if (acao === "validar") {
        var codigoDigitado = lerValor("disp-codigo");
        estado.ocupado = true;
        estado.erro = "";
        desenhar();
        cliente.validar({ email: estado.email, codigo: codigoDigitado, perfil: opts.perfil || "ariane" }).then(function () {
          estado.ocupado = false;
          seguir();
        }, function (e) {
          estado.ocupado = false;
          estado.erro = erroDe(e);
          desenhar();
        });
      }
    }
    definirRecusa(function () { bloqueado = true; desenhar(); });
    return cliente.checar().then(function (r) {
      if (r && r.protecao === true && r.autorizado === false) {
        bloqueado = true;
        estado.demo = !!r.demo;
        desenhar();
        return { liberado: false, demo: !!r.demo };
      }
      bloqueado = false;
      return { liberado: true, demo: !!(r && r.demo), protecao: !!(r && r.protecao) };
    }, function () {
      bloqueado = false;
      return { liberado: true, demo: true, protecao: false };
    });
  }

  var modalEstado = null;
  function fecharModal() { modalEstado = null; }
  function controlarModal(opts) {
    opts = opts || {};
    injetarEstilo();
    var cliente = criarCliente(opts);
    modalEstado = {
      protecao: false, podeAtivar: false, dispositivos: [], carregando: true, etapa: "lista",
      email: "", nome: "", codigoDemo: "", demo: false, erro: "", aviso: "", ocupado: false, confirmarId: null
    };
    function desenhar(primeiro) {
      if (!modalEstado) return;
      opts.desenhar("Dispositivos conectados", htmlModalDispositivos(modalEstado), modalEstado.protecao ? "verde" : "amarelo", !primeiro);
      ligarCaixa("disp-modal", clicar);
      if (modalEstado.etapa === "form" || modalEstado.etapa === "codigo") {
        var campo = document.getElementById(modalEstado.etapa === "codigo" ? "disp-codigo" : "disp-email");
        if (campo) campo.focus();
      }
    }
    function aplicar(r) {
      if (!modalEstado) return;
      modalEstado.carregando = false;
      modalEstado.protecao = !!(r && r.protecao);
      modalEstado.podeAtivar = !!(r && r.pode_ativar);
      modalEstado.dispositivos = (r && r.dispositivos) || [];
      modalEstado.demo = !!(r && r.demo);
      modalEstado.ocupado = false;
    }
    function atualizar() {
      return cliente.listar().then(function (r) {
        if (!modalEstado) return;
        var etapa = modalEstado.etapa, confirmarId = modalEstado.confirmarId;
        var email = modalEstado.email, nome = modalEstado.nome, codigoDemo = modalEstado.codigoDemo;
        var aviso = modalEstado.aviso;
        aplicar(r);
        modalEstado.etapa = etapa;
        modalEstado.confirmarId = confirmarId;
        modalEstado.email = email;
        modalEstado.nome = nome;
        modalEstado.codigoDemo = codigoDemo;
        modalEstado.aviso = aviso;
        desenhar(false);
      }, function (e) {
        if (!modalEstado) return;
        modalEstado.carregando = false;
        modalEstado.ocupado = false;
        modalEstado.erro = erroDe(e);
        desenhar(false);
      });
    }
    function clicar(acao, t) {
      if (!modalEstado || modalEstado.ocupado) return;
      if (acao === "formar") {
        modalEstado.etapa = "form";
        modalEstado.erro = "";
        modalEstado.aviso = "";
        modalEstado.codigoDemo = "";
        desenhar(false);
        return;
      }
      if (acao === "lista" || acao === "cancelar-off") {
        modalEstado.etapa = "lista";
        modalEstado.confirmarId = null;
        modalEstado.erro = "";
        desenhar(false);
        return;
      }
      if (acao === "pedir-off") {
        modalEstado.confirmarId = t.getAttribute("data-id");
        modalEstado.erro = "";
        desenhar(false);
        return;
      }
      if (acao === "enviar") {
        modalEstado.email = lerValor("disp-email").trim();
        modalEstado.nome = lerValor("disp-nome").trim();
        modalEstado.ocupado = true;
        modalEstado.erro = "";
        desenhar(false);
        cliente.solicitar({ email: modalEstado.email, nome_dispositivo: modalEstado.nome, perfil: "ariane" }).then(function (r) {
          if (!modalEstado) return;
          modalEstado.ocupado = false;
          modalEstado.etapa = "codigo";
          modalEstado.demo = !!(r && r.demo);
          modalEstado.codigoDemo = r && r.codigo ? r.codigo : "";
          desenhar(false);
        }, function (e) {
          if (!modalEstado) return;
          modalEstado.ocupado = false;
          modalEstado.erro = erroDe(e);
          desenhar(false);
        });
        return;
      }
      if (acao === "validar") {
        var codigoDigitado = lerValor("disp-codigo");
        modalEstado.ocupado = true;
        modalEstado.erro = "";
        desenhar(false);
        cliente.validar({ email: modalEstado.email, codigo: codigoDigitado, perfil: "ariane" }).then(function () {
          if (!modalEstado) return;
          modalEstado.etapa = "lista";
          modalEstado.aviso = "Este aparelho está liberado.";
          modalEstado.codigoDemo = "";
          return atualizar();
        }, function (e) {
          if (!modalEstado) return;
          modalEstado.ocupado = false;
          modalEstado.erro = erroDe(e);
          desenhar(false);
        });
        return;
      }
      if (acao === "alternar") {
        var ligar = t.getAttribute("data-ligada") === "1";
        modalEstado.ocupado = true;
        modalEstado.erro = "";
        desenhar(false);
        cliente.alternar(ligar).then(function () {
          if (!modalEstado) return;
          modalEstado.aviso = ligar ? "Proteção ativada." : "Proteção desativada. Os links voltam a abrir direto.";
          return atualizar();
        }, function (e) {
          if (!modalEstado) return;
          modalEstado.ocupado = false;
          modalEstado.erro = erroDe(e);
          desenhar(false);
        });
        return;
      }
      if (acao === "desconectar") {
        var id = t.getAttribute("data-id");
        modalEstado.ocupado = true;
        modalEstado.erro = "";
        desenhar(false);
        cliente.desconectar(id).then(function () {
          if (!modalEstado) return;
          modalEstado.confirmarId = null;
          modalEstado.aviso = "Aparelho desconectado.";
          return atualizar();
        }, function (e) {
          if (!modalEstado) return;
          modalEstado.ocupado = false;
          modalEstado.confirmarId = null;
          modalEstado.erro = erroDe(e);
          desenhar(false);
        });
      }
    }
    desenhar(true);
    atualizar();
  }

  var API = {
    DOMINIO: DOMINIO,
    TOKEN_KEY: TOKEN_KEY,
    DEMO_KEY: DEMO_KEY,
    CSS: CSS,
    sha256: sha256,
    emailAmogooki: emailAmogooki,
    normalizarEmail: normalizarEmail,
    lojaVazia: lojaVazia,
    valorLigado: valorLigado,
    lojaDeTabelas: lojaDeTabelas,
    tabelasDeLoja: tabelasDeLoja,
    executar: executar,
    avaliarAcesso: avaliarAcesso,
    ehAcao: function (action) { return !!ACOES[action]; },
    htmlAutorizacao: htmlAutorizacao,
    htmlModalDispositivos: htmlModalDispositivos,
    criarCliente: criarCliente,
    vigiar: vigiar,
    controlarModal: controlarModal,
    fecharModal: fecharModal,
    recusar: recusar,
    estaBloqueado: estaBloqueado,
    injetarEstilo: injetarEstilo
  };
  root.GookiDispositivos = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof globalThis !== "undefined" ? globalThis : this);
