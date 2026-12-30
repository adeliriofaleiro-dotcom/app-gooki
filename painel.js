/* Painel Geral da Gooki — só a visão da Ariane.
   A cozinha não chega a desenhar estes números: se o perfil não for o dela,
   a página para no aviso e não pede estoque nem pedidos.
   Cliques ficam neste celular (localStorage). Para sincronizar depois,
   atribuir window.GOOKI_SYNC_CLIQUES = function (evento) {}. */
(function (root) {
  "use strict";

  var LOJAS = ["Pituba", "Barra", "Alphaville"];
  var ETAPAS = ["Planejado", "Revisado", "Executado", "Acompanhado"];
  var PRIO = { alta: 0, media: 1, seguinte: 2 };
  var COR = { verde: "#C4B09A", amarelo: "#E4D5C3", vermelho: "#B8382B", none: "#F6F1EA" };
  var CLICK_KEY = "gooki_painel_cliques_v1";

  function dia(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function diasEntre(a, b) { return Math.round((dia(b).getTime() - dia(a).getTime()) / 86400000); }
  function parseDataBR(s) {
    var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(s == null ? "" : s).trim());
    if (!m) {
      var iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s == null ? "" : s).trim());
      if (!iso) return null;
      m = [iso[0], iso[3], iso[2], iso[1]];
    }
    var d = new Date(+m[3], +m[2] - 1, +m[1]);
    if (d.getFullYear() !== +m[3] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[1]) return null;
    return dia(d);
  }
  function pior(niveis) {
    var rank = { verde: 0, amarelo: 1, vermelho: 2 }, best = "verde", i;
    for (i = 0; i < niveis.length; i++) if (rank[niveis[i]] > rank[best]) best = niveis[i];
    return best;
  }
  function caixaDe(p) {
    var itens = (p && p.itens) || [], i, total = 0, na = 0, ped;
    for (i = 0; i < itens.length; i++) {
      ped = Number(itens[i].pedido);
      if (!(ped > 0)) continue;
      total++;
      if (itens[i].na_caixa) na++;
    }
    return { total: total, na: na };
  }
  function ritmoLoja(pedidos, loja, hoje) {
    var ps = [], i, p, dt, datas = [], ultimo = null, dias, media = null, soma, nivel, rotulo, folga;
    for (i = 0; i < (pedidos || []).length; i++) {
      p = pedidos[i];
      if (!p || p.loja !== loja) continue;
      dt = parseDataBR(p.data);
      if (!dt) continue;
      ps.push(p);
    }
    ps.sort(function (a, b) { return parseDataBR(a.data) - parseDataBR(b.data); });
    if (!ps.length) {
      return { loja: loja, semPedido: true, nivel: "amarelo", rotulo: "Atenção", dias: null, futuro: false, media: null, ultimo: null, nDatas: 0 };
    }
    for (i = 0; i < ps.length; i++) {
      dt = parseDataBR(ps[i].data).getTime();
      if (datas.indexOf(dt) < 0) datas.push(dt);
    }
    ultimo = ps[ps.length - 1];
    dias = diasEntre(parseDataBR(ultimo.data), hoje);
    if (datas.length >= 2) {
      soma = 0;
      for (i = 1; i < datas.length; i++) soma += Math.round((datas[i] - datas[i - 1]) / 86400000);
      media = Math.round(soma / (datas.length - 1));
    }
    if (media != null && media > 0) {
      folga = Math.max(2, Math.round(media * 0.5));
      if (dias <= media) { nivel = "verde"; rotulo = "No ritmo"; }
      else if (dias <= media + folga) { nivel = "amarelo"; rotulo = "Atenção"; }
      else { nivel = "vermelho"; rotulo = "Atrasada"; }
    } else if (dias < 7) { nivel = "verde"; rotulo = "No ritmo"; }
    else if (dias < 14) { nivel = "amarelo"; rotulo = "Atenção"; }
    else { nivel = "vermelho"; rotulo = "Atrasada"; }
    return { loja: loja, semPedido: false, nivel: nivel, rotulo: rotulo, dias: dias, futuro: dias < 0, media: media, ultimo: ultimo, nDatas: datas.length };
  }
  function textoQuando(r) {
    if (!r || r.semPedido) return "Sem pedido neste histórico";
    if (r.futuro) return "Próximo pedido já lançado para " + r.ultimo.data;
    if (r.dias === 0) return "Pedido de hoje (" + r.ultimo.data + ")";
    if (r.dias === 1) return "Último pedido ontem (" + r.ultimo.data + ")";
    return "Último pedido há " + r.dias + " dias (" + r.ultimo.data + ")";
  }
  function textoMedia(r) {
    if (!r || r.semPedido) return "Intervalo médio: ainda não dá para calcular.";
    if (r.media == null) return "Intervalo médio: ainda não dá (só " + r.nDatas + (r.nDatas === 1 ? " pedido)." : " pedidos).");
    return "Intervalo médio: " + r.media + (r.media === 1 ? " dia." : " dias.");
  }
  function textoRegra(r) {
    if (r && r.media != null && r.media > 0) return "No ritmo até o intervalo médio. Atenção um pouco depois. Atrasada se passar disso.";
    return "Com um pedido só: no ritmo até 6 dias, atenção de 7 a 13, atrasada a partir de 14.";
  }
  function mensagemLoja(r) {
    var linha, pedido;
    if (!r || r.semPedido) linha = "Não achei um pedido recente de vocês no painel.";
    else if (r.futuro) linha = "O pedido de " + r.ultimo.data + " já está lançado.";
    else if (r.dias === 0) linha = "O pedido de hoje (" + r.ultimo.data + ") já está com a gente.";
    else if (r.dias === 1) linha = "O último pedido foi ontem (" + r.ultimo.data + ").";
    else linha = "O último pedido foi em " + r.ultimo.data + " (há " + r.dias + " dias).";
    pedido = r && r.nivel === "vermelho"
      ? "Se puderem, me respondam para combinarmos o próximo pedido."
      : "Quando quiserem o próximo, é só responder por aqui.";
    return "Oi, time da NutriMaster " + (r ? r.loja : "") + "! Aqui é a Ariane, da Gooki.\n" + linha + "\n" + pedido + "\nObrigada!";
  }
  function resumoEstoque(itens) {
    var c = { red: 0, yellow: 0, green: 0, none: 0 }, outro = 0, i, st, olhar, nivel;
    for (i = 0; i < (itens || []).length; i++) {
      st = itens[i] && itens[i].status;
      if (st === "red" || st === "yellow" || st === "green" || st === "none") c[st]++;
      else outro++;
    }
    olhar = c.red + c.yellow;
    nivel = c.red ? "vermelho" : (c.yellow || c.none || outro) ? "amarelo" : "verde";
    return { ok: c.green, atencao: c.yellow, baixo: c.red, semMinimo: c.none, outro: outro, olhar: olhar, nivel: nivel, total: (itens || []).length };
  }
  function resumoPedidos(pedidos, hoje) {
    var abertos = [], i, p, c, na = 0, total = 0, lojas = [], det, nivelLoja, dias, dt;
    pedidos = pedidos || [];
    for (i = 0; i < pedidos.length; i++) {
      c = caixaDe(pedidos[i]);
      if (c.total > 0 && c.na < c.total) abertos.push(pedidos[i]);
    }
    for (i = 0; i < abertos.length; i++) {
      c = caixaDe(abertos[i]);
      na += c.na;
      total += c.total;
    }
    for (i = 0; i < LOJAS.length; i++) {
      det = null;
      for (var j = 0; j < pedidos.length; j++) {
        if (pedidos[j].loja !== LOJAS[i]) continue;
        dt = parseDataBR(pedidos[j].data);
        if (!dt) continue;
        if (!det || dt > det.dt) det = { dt: dt, p: pedidos[j] };
      }
      if (!det) {
        lojas.push({ loja: LOJAS[i], nivel: "amarelo", texto: "Sem pedido neste histórico", na: 0, total: 0, data: "" });
        continue;
      }
      c = caixaDe(det.p);
      dias = diasEntre(det.dt, hoje);
      if (!c.total) { nivelLoja = "amarelo"; }
      else if (c.na >= c.total) nivelLoja = "verde";
      else if (dias > 0) nivelLoja = "vermelho";
      else if (dias === 0) nivelLoja = "amarelo";
      else nivelLoja = "verde";
      lojas.push({
        loja: LOJAS[i], nivel: nivelLoja, na: c.na, total: c.total, data: det.p.data || "",
        texto: !c.total ? "Sem quantidade neste pedido" : (c.na + " de " + c.total + " na caixa")
      });
    }
    if (!pedidos.length) {
      return { nivel: "amarelo", grande: "0", linha: "pedidos abertos", sub: "Nenhum pedido lançado", na: 0, total: 0, abertos: 0, lojas: lojas };
    }
    if (!abertos.length) {
      return { nivel: "verde", grande: "Tudo", linha: "na caixa", sub: pedidos.length + (pedidos.length === 1 ? " pedido fechado" : " pedidos fechados"), na: na, total: total, abertos: 0, lojas: lojas };
    }
    return {
      nivel: pior(lojas.map(function (l) { return l.nivel; })),
      grande: na + " de " + total,
      linha: "na caixa",
      sub: abertos.length + (abertos.length === 1 ? " pedido aberto" : " pedidos abertos"),
      na: na, total: total, abertos: abertos.length, lojas: lojas
    };
  }
  function resumoRecompra(pedidos, hoje) {
    var lojas = [], i, verdes = 0, amarelos = 0, vermelhos = 0, partes = [];
    for (i = 0; i < LOJAS.length; i++) lojas.push(ritmoLoja(pedidos, LOJAS[i], hoje));
    for (i = 0; i < lojas.length; i++) {
      if (lojas[i].nivel === "verde") verdes++;
      else if (lojas[i].nivel === "vermelho") vermelhos++;
      else amarelos++;
    }
    if (amarelos) partes.push(amarelos + (amarelos === 1 ? " atenção" : " atenções"));
    if (vermelhos) partes.push(vermelhos + (vermelhos === 1 ? " atrasada" : " atrasadas"));
    return {
      nivel: pior(lojas.map(function (l) { return l.nivel; })),
      grande: verdes + " de " + lojas.length,
      linha: "no ritmo",
      sub: partes.length ? partes.join(" · ") : "tudo certo",
      lojas: lojas
    };
  }

  var MAPA = [
    {
      id: "entregas", nome: "Painel de Entregas", horizonte: "30", area: "Operação", prioridade: "alta", marco: true,
      agora: "No tablet",
      porque: "A equipe abre Entregas no mesmo link do App Gooki, com checklist de itens, entrega, pagamento e painel.",
      etapas: ["feito", "feito", "feito", "agora"]
    },
    {
      id: "redes", nome: "Painel de Redes Sociais", horizonte: "30", area: "Digital", prioridade: "media",
      agora: "Em planejamento",
      porque: "Em planejamento. Vai mostrar o que a Gooki publica, só nas marcas Gooki e arianefaleiro.",
      etapas: ["agora", "espera", "espera", "espera"]
    },
    {
      id: "psiconutricao", nome: "Psiconutrição — Plano PDCA", horizonte: "30", area: "Digital", prioridade: "media",
      agora: "Em planejamento",
      porque: "Plano PDCA da venda de conteúdos de psiconutrição, com Ariane e André como formandos.",
      etapas: ["agora", "espera", "espera", "espera"]
    },
    {
      id: "automacao-ia", nome: "Automação com IA para Pequenos Negócios — Plano PDCA", horizonte: "30", area: "Digital", prioridade: "media",
      agora: "Em planejamento",
      porque: "Plano PDCA da oferta de automatizar o negócio com IA, com meta mensal de faturamento.",
      etapas: ["agora", "espera", "espera", "espera"]
    },
    {
      id: "painel", nome: "Painel Geral", horizonte: "30", area: "Operação", prioridade: "alta",
      agora: "Acompanhar o uso",
      porque: "A Ariane vê pedidos, estoque, recompra e o mapa num relance, no celular.",
      etapas: ["feito", "feito", "feito", "agora"]
    },
    {
      id: "loja", nome: "Pedidos do site no tablet", horizonte: "60", area: "Vendas", prioridade: "media",
      agora: "Ainda no plano",
      porque: "Os pedidos da loja online passam a cair no tablet da cozinha, junto com os de telefone.",
      etapas: ["feito", "espera", "espera", "espera"]
    },
    {
      id: "xml", nome: "Entrada pela nota", horizonte: "60", area: "Operação", prioridade: "media",
      agora: "Ainda no plano",
      porque: "A nota em arquivo entra no estoque depois de uma conferência, sem digitar item por item.",
      etapas: ["feito", "espera", "espera", "espera"]
    },
    {
      id: "ficha", nome: "Baixa pela receita", horizonte: "90", area: "Operação", prioridade: "seguinte",
      agora: "Fase seguinte",
      porque: "Quando um pedido for produzido, o estoque baixa pela ficha. Antes, as receitas precisam estar organizadas.",
      etapas: ["feito", "espera", "espera", "espera"]
    },
    {
      id: "custo", nome: "Custo de cada receita", horizonte: "90", area: "Financeiro", prioridade: "seguinte",
      agora: "Fase seguinte",
      porque: "Saber quanto custa produzir cada item, em cima do estoque que já funciona.",
      etapas: ["agora", "espera", "espera", "espera"]
    },
    {
      id: "recados", nome: "Recados e avaliações", horizonte: "90", area: "Clientes", prioridade: "seguinte",
      agora: "Fase seguinte",
      porque: "Recados de clientes e avaliações aparecem no painel, no clique, sem lista longa.",
      etapas: ["feito", "espera", "espera", "espera"]
    },
    {
      id: "omie", nome: "Sistema próprio no lugar do Omie", horizonte: "espera", area: "Financeiro", prioridade: "seguinte",
      agora: "Espera estratégica",
      porque: "O plano existe. Segue no Omie até ficar claro se a nota sai sozinha ou na mão.",
      etapas: ["feito", "espera", "espera", "espera"]
    }
  ];
  function proximoMarco(lista) {
    var i;
    for (i = 0; i < (lista || MAPA).length; i++) if ((lista || MAPA)[i].marco) return (lista || MAPA)[i];
    return null;
  }
  function filtrarMapa(lista, horizonte, area) {
    return (lista || MAPA).filter(function (m) {
      if (m.horizonte !== horizonte) return false;
      if (area && area !== "todas" && m.area !== area) return false;
      return true;
    }).sort(function (a, b) {
      return (PRIO[a.prioridade] - PRIO[b.prioridade]) || a.nome.localeCompare(b.nome, "pt-BR");
    });
  }
  function rotuloPrioridade(p) {
    if (p === "alta") return "Alta";
    if (p === "media") return "Média";
    return "🔵 Fase seguinte";
  }
  function rotuloEtapa(st) {
    if (st === "feito") return "Feito";
    if (st === "agora") return "Agora";
    return "Falta";
  }
  function rotuloClique(id) {
    var extra = root.GookiComandoRegras && root.GookiComandoRegras.rotuloExtra(id);
    if (extra) return extra;
    var mapa = {
      "card:pedidos": "Card de pedidos",
      "card:estoque": "Card de estoque",
      "card:recompra": "Card de recompra",
      "card:marco": "Card do próximo marco",
      uso: "Uso neste celular"
    }, resto, sol, i;
    if (mapa[id]) return mapa[id];
    if (id.indexOf("loja:") === 0) return "Loja " + id.slice(5);
    if (id.indexOf("copiar:") === 0) return "Copiou o lembrete da loja " + id.slice(7);
    if (id.indexOf("sol:") === 0) {
      sol = acharSolucao(id.slice(4));
      return sol ? "Abriu o detalhe da ferramenta " + sol.nome : "Abriu o detalhe de uma ferramenta";
    }
    if (id.indexOf("mapa:") === 0) {
      for (i = 0; i < MAPA.length; i++) if (MAPA[i].id === id.slice(5)) return MAPA[i].nome;
      return "Passo do mapa";
    }
    if (id.indexOf("abrir:") === 0) {
      resto = id.slice(6);
      if (resto.indexOf("loja-") === 0) return "Abriu os pedidos da loja " + resto.slice(5);
      if (resto === "nm" || resto === "pedidos") return "Abriu Pedidos NutriMaster";
      if (resto === "lucra") return "Abriu o Relatório Lucra";
      if (resto === "estoque") return "Abriu o Controle de Estoque";
      if (resto === "psiconutricao") return "Abriu Psiconutrição — Plano PDCA";
      if (resto === "automacao-ia") return "Abriu Automação com IA para Pequenos Negócios — Plano PDCA";
      sol = acharSolucao(resto);
      if (sol) return "Abriu o detalhe da ferramenta " + sol.nome;
      return "Abriu um link";
    }
    return "Toque no painel";
  }

  var SOLUCOES = [
    { id: "nm", nome: "Pedidos NutriMaster", status: "noar", tipo: "nm", quem: "A Ariane lança. A cozinha pesa e conta no tablet.", oQue: "Pedido de cada loja, peso ou quantidade recebida e o que já está na caixa.", dados: "Na planilha do estoque, na parte de pedidos da NutriMaster." },
    { id: "estoque", nome: "Controle de Estoque", status: "noar", tipo: "estoque", quem: "A Ariane vê o armário, a entrada e a compra. A cozinha só baixa o que pegou.", oQue: "Saldo do armário de matéria-prima, com o que está ok, em atenção ou acabando.", dados: "Na planilha do estoque, na aba de insumos." },
    { id: "pedidos", nome: "Pedidos dos Clientes", status: "noar", tipo: "pedidos", quem: "Cozinha e Ariane.", oQue: "Pedidos do dia a dia e o Painel de Entregas, no mesmo App Gooki do tablet.", dados: "Na planilha de pedidos. A tela de Entregas abre dentro do App Gooki." },
    { id: "lucra", nome: "Aba Relatório Lucra", status: "noar", tipo: "lucra", quem: "Só a Ariane. A cozinha não vê esta aba.", oQue: "Conferência do pedido com o que a cozinha registrou, para emitir a nota.", dados: "Nos mesmos pedidos da NutriMaster. Não aparece no tablet da cozinha." },
    { id: "planilha", nome: "Planilha Base", status: "noar", tipo: "url", url: "https://docs.google.com/spreadsheets/d/18TD6pMZ3z3mx8TwFOh45HhVIKK_Bq6vHaF3YDflSeFo", quem: "Ariane.", oQue: "A planilha que guarda o estoque e os pedidos da NutriMaster.", dados: "No Google Planilhas, na conta da Gooki." },
    { id: "plano", nome: "Plano Sistema Próprio Gooki", status: "andamento", tipo: "url", url: "https://docs.google.com/document/d/19v9NjxnGdR5LN7GNi83g3_NRWjL0AGvTwmW9Eq_eSSY", quem: "Ariane e quem constrói o sistema.", oQue: "O plano para o sistema da Gooki crescer, inclusive o que fica no lugar do Omie.", dados: "Num documento do Google, na conta da Gooki." },
    { id: "metricool", nome: "Metricool", status: "noar", tipo: "url", url: "https://app.metricool.com/", obs: "Usar apenas as marcas Gooki e arianefaleiro.", quem: "Quem cuida das redes da Gooki.", oQue: "Onde se programa e acompanha as publicações.", dados: "Na conta Metricool. Só as marcas Gooki e arianefaleiro." },
    { id: "hubnexxo", nome: "HubNexxo", status: "noar", tipo: "url", url: "https://hubnexxo.com.br/", obs: "E-mail de acesso: adm@amogooki.com", quem: "Ariane, com o escritório.", oQue: "Contabilidade e apoio da HubNexxo.", dados: "No site da HubNexxo. O acesso da Gooki usa o e-mail adm@amogooki.com." },
    { id: "bartender", nome: "BarTender e impressora", status: "noar", tipo: "local", obs: "Arquivo PaoMultigraos.btw, impressora ELGIN L42PRO. Abre no computador da produção, não no celular.", quem: "Quem imprime a etiqueta na produção.", oQue: "Etiqueta do pão multigrãos no programa BarTender 2016.", dados: "No computador da produção, no arquivo PaoMultigraos.btw." },
    { id: "sebrae", nome: "Emissor NF-e Sebrae", status: "noar", tipo: "url", url: "https://emissornfe.sebrae.com.br/", quem: "Ariane, na hora de emitir a nota.", oQue: "Onde a nota da NutriMaster é emitida, com os nomes do Relatório Lucra.", dados: "No emissor do Sebrae, na conta da empresa." },
    { id: "omie", nome: "Omie", status: "andamento", tipo: "url", url: "https://app.omie.com.br/", obs: "Ainda é o sistema de hoje. A troca está em espera, no mapa.", quem: "Ariane e o financeiro.", oQue: "O sistema que a Gooki usa hoje, enquanto o sistema próprio espera.", dados: "Na conta Omie da Gooki." },
    { id: "trello", nome: "Trello", status: "noar", tipo: "url", url: "https://trello.com/", quem: "Ariane e a equipe.", oQue: "Quadros de tarefas da Gooki.", dados: "Na conta Trello da Gooki." },
    { id: "psiconutricao", nome: "Psiconutrição — Plano PDCA", status: "andamento", tipo: "psico", quem: "Ariane e André.", oQue: "Plano PDCA da venda de conteúdos de psiconutrição: público, campanhas, métricas e revisão.", dados: "Nesta página estática da Gestão. Anotações de CHECK, ACT e cronograma ficam neste celular." },
    { id: "automacao-ia", nome: "Automação com IA para Pequenos Negócios — Plano PDCA", status: "andamento", tipo: "auto", quem: "Ariane.", oQue: "Plano PDCA da oferta de automatizar o negócio com IA: mercado, campanhas, métricas e revisão.", dados: "Nesta página estática da Gestão. Anotações de CHECK, ACT e cronograma ficam neste celular." }
  ];
  function acharSolucao(id) {
    var i;
    for (i = 0; i < SOLUCOES.length; i++) if (SOLUCOES[i].id === id) return SOLUCOES[i];
    return null;
  }
  function hrefSolucao(s, ctx) {
    ctx = ctx || {};
    var k = encodeURIComponent(ctx.k || "");
    if (!s) return "";
    if (s.tipo === "nm") return "nutrimaster.html?k=" + k + "&v=20261217a";
    if (s.tipo === "lucra") return "nutrimaster.html?k=" + k + "&aba=relatorio&v=20261217a";
    if (s.tipo === "estoque") return "index.html?k=" + k + "#inicio";
    if (s.tipo === "pedidos") return "entregas.html?k=" + k;
    if (s.tipo === "psico") return "psiconutricao.html?k=" + k;
    if (s.tipo === "auto") return "automacao-ia.html?k=" + k;
    if (s.tipo === "url") return s.url || "";
    return "";
  }

  function lerCliques() {
    try {
      var j = JSON.parse(localStorage.getItem(CLICK_KEY) || "{}");
      return j && typeof j === "object" ? j : {};
    } catch (e) { return {}; }
  }
  function registrarClique(id) {
    var all = lerCliques(), e = all[id] || { n: 0, ultimo: null };
    e.n += 1;
    e.ultimo = new Date().toISOString();
    all[id] = e;
    try { localStorage.setItem(CLICK_KEY, JSON.stringify(all)); } catch (err) {}
    var hook = (root.GOOKI_SYNC_CLIQUES || (root.GOOKI_PAINEL_CLIQUES && root.GOOKI_PAINEL_CLIQUES.sincronizar));
    if (typeof hook === "function") {
      try { hook({ id: id, total: e.n, ultimo: e.ultimo }); } catch (err2) {}
    }
    return e.n;
  }
  var Cliques = { chave: CLICK_KEY, ler: lerCliques, registrar: registrarClique, sincronizar: null };
  root.GOOKI_PAINEL_CLIQUES = Cliques;

  root.GookiPainelRegras = {
    LOJAS: LOJAS, MAPA: MAPA, SOLUCOES: SOLUCOES, ETAPAS: ETAPAS,
    parseDataBR: parseDataBR, diasEntre: diasEntre, caixaDe: caixaDe, ritmoLoja: ritmoLoja,
    textoQuando: textoQuando, textoMedia: textoMedia, textoRegra: textoRegra, mensagemLoja: mensagemLoja,
    resumoEstoque: resumoEstoque, resumoPedidos: resumoPedidos, resumoRecompra: resumoRecompra,
    proximoMarco: proximoMarco, filtrarMapa: filtrarMapa, hrefSolucao: hrefSolucao, acharSolucao: acharSolucao,
    rotuloPrioridade: rotuloPrioridade, rotuloClique: rotuloClique, pior: pior
  };

  if (typeof document === "undefined") return;

  var R = root.GookiPainelRegras;
  var EXEC = root.GOOKI_EXEC || (root.APP_GOOKI_CONFIG && root.APP_GOOKI_CONFIG.exec) || "";
  var SINAIS_URL = "https://sinais.gooki.com.br";
  var K = "";
  try { K = new URLSearchParams(location.search).get("k") || ""; } catch (e) { K = ""; }
  var estado = { perfil: null, pedidosUrl: "", nm: false, estoque: null, estoqueErro: null, estoqueAviso: null, pedidos: null, nmErro: null, nmAviso: null, filtroH: "30", filtroA: "todas", modal: null, carregando: false, aba: "geral", eixo: "todos", swot: "todas", stSug: "pendente", subOp: "operacional", nfFiltro: "geradas", nfBusca: "", nfCliente: "todas", marca: "9014316", store: null, margem: null, sinaisRemotos: [], sinaisErro: "", fotoPendente: null, fotoBlobUrls: [] };
  if (root.GookiMargemCaixa) estado.margem = root.GookiMargemCaixa.lerStore(localStorage);
  if (root.GookiComandoRegras) estado.store = root.GookiComandoRegras.lerStore(localStorage);
  try {
    var salvo = JSON.parse(sessionStorage.getItem("gooki_painel_filtro") || "null");
    if (salvo && ["30", "60", "90", "espera"].indexOf(salvo.h) >= 0) estado.filtroH = salvo.h;
    if (salvo && ["todas", "Vendas", "Clientes", "Financeiro", "Operação", "Digital"].indexOf(salvo.a) >= 0) estado.filtroA = salvo.a;
  } catch (e2) {}
  try {
    var abaSalva = sessionStorage.getItem("gooki_painel_aba");
    if (["geral", "sugestoes", "operacao", "redes", "mercado"].indexOf(abaSalva) >= 0) estado.aba = abaSalva;
    var subSalva = sessionStorage.getItem("gooki_painel_sub");
    if (["operacional", "financeiro", "nfs", "pedidos", "margem"].indexOf(subSalva) >= 0) estado.subOp = subSalva;
  } catch (e3) {}

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function tok() { try { return localStorage.getItem("ag_t_" + K) || ""; } catch (e) { return ""; } }
  function api(action, params) {
    var u = EXEC + "?action=" + encodeURIComponent(action) + "&k=" + encodeURIComponent(K);
    var t = tok();
    if (t) u += "&t=" + encodeURIComponent(t);
    try {
      var dt = localStorage.getItem("gooki_device_token") || "";
      if (dt) u += "&dt=" + encodeURIComponent(dt);
    } catch (e) {}
    Object.keys(params || {}).forEach(function (chave) {
      u += "&" + encodeURIComponent(chave) + "=" + encodeURIComponent(params[chave]);
    });
    return fetch(u, { redirect: "follow", cache: "no-store" }).then(function (r) { return r.json(); }, function () {
      var er = new Error("Sem conexão. Tente de novo.");
      er.rede = true;
      throw er;
    }).then(function (j) {
      if (!j || !j.ok) {
        if (j && j.code === "DEVICE" && root.GookiDispositivos) root.GookiDispositivos.recusar();
        var er = new Error((j && j.error) || "Não consegui atualizar agora.");
        er.code = j && j.code;
        throw er;
      }
      return j.result;
    });
  }
  function net(ok) {
    var n = $("net");
    if (!n) return;
    n.textContent = ok ? "Online" : "Sem conexão";
    n.className = ok ? "net" : "net off";
  }

  function barra(partes) {
    var h = '<div class="barra" aria-hidden="true">', i, p;
    for (i = 0; i < partes.length; i++) {
      p = partes[i];
      if (!(p.p > 0)) continue;
      h += '<i style="width:' + (Math.round(p.p * 1000) / 10) + "%;background:" + p.cor + '"></i>';
    }
    return h + "</div>";
  }
  function cardTopo(id, titulo, model, erro, aviso, pulsa) {
    var ponto = pulsa ? '<span class="ponto-alerta pulso" aria-hidden="true"></span>' : "";
    if (erro) {
      return '<button type="button" class="tcard aviso-card" data-abre="' + esc(id) + '"><span class="tt">' + esc(titulo) + '</span><span class="grande aviso-txt">Aviso</span><span class="linha">' + esc(erro) + "</span></button>";
    }
    if (!model) {
      return '<div class="tcard espera"><span class="tt">' + esc(titulo) + '</span><span class="grande">…</span><span class="linha">Buscando</span></div>';
    }
    var nome = model.grande && String(model.grande).length > 16 ? " grande nome" : " grande";
    return '<button type="button" class="tcard nv-' + esc(model.nivel) + '" data-abre="' + esc(id) + '">' +
      '<span class="tt">' + ponto + esc(titulo) + "</span>" +
      '<span class="' + nome.trim() + '">' + esc(model.grande) + "</span>" +
      '<span class="linha">' + esc(model.linha) + "</span>" +
      '<span class="sub">' + esc(model.sub) + "</span>" +
      (aviso ? '<span class="sub aviso-txt">' + esc(aviso) + "</span>" : "") +
      "</button>";
  }
  function quaisPulsam(ped, est, rec) {
    var ids = [];
    if (rec && rec.nivel === "vermelho") ids.push("recompra");
    if (ped && ped.nivel === "vermelho") ids.push("pedidos");
    if (est && est.nivel === "vermelho") ids.push("estoque");
    return ids.slice(0, 2);
  }

  function renderNav() {
    var k = encodeURIComponent(K);
    var links = [
      ["painel.html?k=" + k, "📊 Painel", true],
      ["psiconutricao.html?k=" + k, "Psiconutrição", false],
      ["automacao-ia.html?k=" + k, "Automação IA", false],
      ["index.html?k=" + k + "#inicio", "Estoque", false],
      ["index.html?k=" + k + "#entrada", "Entrada", false],
      ["index.html?k=" + k + "#comprar", "Comprar", false],
      ["index.html?k=" + k + "#saida", "Saída", false],
      ["nutrimaster.html?k=" + k + "&v=20261217a", "NutriMaster", false],
      ["nutrimaster.html?k=" + k + "&aba=relatorio&v=20261217a", "Relatório", false]
    ];
    if (estado.pedidosUrl) links.splice(5, 0, [estado.pedidosUrl, "Pedidos", false]);
    links.push(["index.html?k=" + k + "#aparelhos", "Aparelhos", false]);
    $("nav").innerHTML = links.map(function (L) {
      var ext = /^https?:/i.test(L[0]);
      return '<a class="pill' + (L[2] ? " on" : "") + '" href="' + esc(L[0]) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + esc(L[1]) + "</a>";
    }).join("");
  }

  function renderTopo() {
    var hoje = dia(new Date()), ped = null, est = null, rec = null, marco = null, avisos = [];
    if (estado.pedidos && !estado.nmErro) ped = resumoPedidos(estado.pedidos, hoje);
    if (estado.estoque && !estado.estoqueErro) est = modeloEstoque(estado.estoque);
    if (estado.pedidos && !estado.nmErro) rec = resumoRecompra(estado.pedidos, hoje);
    var m = proximoMarco(MAPA);
    if (m) marco = { nivel: m.etapas.indexOf("espera") >= 0 || m.etapas.indexOf("agora") >= 0 ? "amarelo" : "verde", grande: m.nome, linha: m.agora, sub: "30 dias" };
    if (estado.estoqueAviso) avisos.push(estado.estoqueAviso);
    if (estado.nmAviso) avisos.push(estado.nmAviso);
    var pulsa = estado.aba === "geral" ? quaisPulsam(ped, est, rec) : [];
    function acende(id) { return pulsa.indexOf(id) >= 0; }
    $("topo").innerHTML =
      cardTopo("pedidos", "Pedidos NutriMaster", ped, estado.nmErro, null, acende("pedidos")) +
      cardTopo("estoque", "Estoque", est, estado.estoqueErro, null, acende("estoque")) +
      cardTopo("recompra", "Recompra", rec, estado.nmErro, null, acende("recompra")) +
      cardTopo("marco", "Próximo marco", marco, null, null, false);
    var av = $("aviso-topo");
    av.textContent = avisos.join(" ");
    av.classList.toggle("oculto", !avisos.length);
  }
  function modeloEstoque(itens) {
    var r = resumoEstoque(itens);
    if (!r.total) return { nivel: "amarelo", grande: "0", linha: "itens", sub: "Nenhum item no armário", bruto: r };
    return { nivel: r.nivel, grande: String(r.olhar), linha: "para olhar", sub: r.ok + " ok", bruto: r };
  }

  function renderLojas() {
    var box = $("lojas"), hoje = dia(new Date()), i, r, lojas, h = "";
    if (estado.nmErro) {
      box.innerHTML = '<p class="aviso-bloco">' + esc(estado.nmErro) + "</p>";
      return;
    }
    if (!estado.pedidos) { box.innerHTML = '<p class="nota">Buscando as lojas…</p>'; return; }
    lojas = resumoRecompra(estado.pedidos, hoje).lojas;
    for (i = 0; i < lojas.length; i++) {
      r = lojas[i];
      h += '<button type="button" class="lcard nv-' + r.nivel + '" data-loja="' + esc(r.loja) + '">' +
        '<span class="tt">' + esc(r.loja) + "</span>" +
        '<span class="rotulo">' + esc(r.rotulo) + "</span>" +
        '<span class="quando">' + esc(textoQuando(r)) + "</span>" +
        '<span class="media">' + esc(textoMedia(r)) + "</span>" +
        barra(barraDias(r)) +
        "</button>";
    }
    box.innerHTML = h;
  }
  function barraDias() {
    return [{ p: 1, cor: "#E7D8C4" }];
  }

  function renderHub() {
    var h = "", i, s, href, st, ctx = { k: K, pedidosUrl: estado.pedidosUrl };
    for (i = 0; i < SOLUCOES.length; i++) {
      s = SOLUCOES[i];
      href = hrefSolucao(s, ctx);
      if (s.tipo === "pedidos" && !href) st = '<span class="selo aviso-selo">Link não veio</span>';
      else if (s.status === "andamento") st = '<span class="selo andamento">Em andamento</span>';
      else st = '<span class="selo noar">No ar</span>';
      h += '<button type="button" class="hcard" data-sol="' + esc(s.id) + '"><span class="hn">' + esc(s.nome) + "</span>" + st + "</button>";
    }
    $("hub").innerHTML = h;
  }

  function renderMapa() {
    var areas = ["todas", "Vendas", "Clientes", "Financeiro", "Operação", "Digital"];
    var horizontes = [["30", "30 dias"], ["60", "60 dias"], ["90", "90 dias"], ["espera", "Em espera"]];
    var fh = "", fa = "", i, lista, h = "";
    for (i = 0; i < horizontes.length; i++) {
      fh += '<button type="button" class="chip' + (estado.filtroH === horizontes[i][0] ? " on" : "") + '" data-fh="' + horizontes[i][0] + '">' + esc(horizontes[i][1]) + "</button>";
    }
    for (i = 0; i < areas.length; i++) {
      fa += '<button type="button" class="chip fino' + (estado.filtroA === areas[i] ? " on" : "") + '" data-fa="' + esc(areas[i]) + '">' + (areas[i] === "todas" ? "Todas" : esc(areas[i])) + "</button>";
    }
    $("filtros").innerHTML = '<div class="chips" role="group" aria-label="Prazo">' + fh + '</div><div class="chips" role="group" aria-label="Área">' + fa + "</div>";
    $("legenda-etapas").textContent = "Cada passo passa por: Planejado → Revisado → Executado → Acompanhado.";
    lista = filtrarMapa(MAPA, estado.filtroH, estado.filtroA);
    if (!lista.length) {
      $("mapa").innerHTML = '<p class="aviso-bloco">Nada neste recorte do mapa.</p>';
      return;
    }
    for (i = 0; i < lista.length; i++) h += cardMapa(lista[i]);
    $("mapa").innerHTML = h;
  }
  function cardMapa(m) {
    var h = '<button type="button" class="mcard" data-mapa="' + esc(m.id) + '">', j;
    h += '<span class="hn">' + esc(m.nome) + "</span>";
    h += '<span class="selos"><span class="selo prio">' + esc(rotuloPrioridade(m.prioridade)) + "</span><span class=\"selo area\">" + esc(m.area) + "</span></span>";
    h += '<span class="porque">' + esc(m.porque) + "</span>";
    h += '<span class="etapas">';
    for (j = 0; j < ETAPAS.length; j++) {
      if (j) h += '<span class="seta" aria-hidden="true">→</span>';
      h += '<span class="et ' + esc(m.etapas[j] || "espera") + '">' + esc(ETAPAS[j]) + "</span>";
    }
    return h + "</span></button>";
  }

  function ctxComando() {
    var hoje = dia(new Date());
    var C = root.GookiComandoRegras;
    var est = (estado.estoque && !estado.estoqueErro) ? resumoEstoque(estado.estoque) : null;
    var ped = (estado.pedidos && !estado.nmErro) ? resumoPedidos(estado.pedidos, hoje) : null;
    return {
      store: estado.store || (C ? C.vazio() : null),
      eixo: estado.eixo, swot: estado.swot, status: estado.stSug, sub: estado.subOp, pc: ctxPedidosClientes(), nfFiltro: estado.nfFiltro, nfBusca: estado.nfBusca, nfCliente: estado.nfCliente, marca: estado.marca,
      margem: estado.margem, k: K,
      estoque: est, pedidos: ped, estoqueErro: estado.estoqueErro || "", nmErro: estado.nmErro || "",
      sinaisRemotos: estado.sinaisRemotos || [], sinaisErro: estado.sinaisErro || "",
      links: {
        nm: hrefSolucao(acharSolucao("nm"), { k: K }),
        estoque: hrefSolucao(acharSolucao("estoque"), { k: K }),
        pedidos: estado.pedidosUrl || ""
      }
    };
  }
  function renderAbas() {
    var el = $("abas"), C = root.GookiComandoRegras;
    if (!el || !C) return;
    el.innerHTML = C.htmlAbas(estado.aba);
  }

  // ===== Pedidos dos clientes (Operação > Pedidos) — cancelamento só da Ariane =====
  function ctxPedidosClientes() {
    var cozinha = /[?&]perfil=cozinha(&|$)/.test(location.search);
    return {
      perfil: estado.perfil, cozinha: cozinha, tela: "gestao",
      pedidosCli: estado.pedidosCli || null, cancelamentos: estado.cancelamentosCli || [],
      filtroPed: estado.filtroPed || "ativos", erroPed: estado.erroPed || "", carregandoPed: !!estado.carregandoPed,
      pedidosUrl: estado.pedidosUrl || ""
    };
  }
  function carregarPedidosClientes() {
    var P = root.GookiPedidosClientes;
    if (!P || estado.perfil !== "ariane" || typeof fetch !== "function") return Promise.resolve();
    estado.carregandoPed = true;
    return Promise.all([
      P.carregarPedidos().then(function (l) { estado.pedidosCli = l; estado.erroPed = ""; }, function () { estado.erroPed = "Não consegui ler os pedidos agora. Tente de novo."; }),
      P.carregarCancelamentos().then(function (l) { estado.cancelamentosCli = l; }, function () { estado.erroPed = estado.erroPed || "Não consegui ler os cancelamentos agora."; })
    ]).then(function () {
      estado.carregandoPed = false;
      if (estado.aba === "operacao" && estado.subOp === "pedidos" && !estado.modal) render();
    });
  }
  function tratarPedidosClientes(a, t) {
    var P = root.GookiPedidosClientes;
    if (!P || a.indexOf("pc-") !== 0) return false;
    var ctx = ctxPedidosClientes(), id = t.getAttribute("data-id"), o;
    if (a === "pc-filtro") {
      var q = t.getAttribute("data-qual");
      estado.filtroPed = ["ativos", "cancelados", "historico"].indexOf(q) >= 0 ? q : "ativos";
      render(); return true;
    }
    if (a === "pc-ver") {
      o = P.achar(ctx, id);
      abrirModal("pc:ver:" + id, o ? (o.cliente || "Pedido") : "Pedido", P.htmlDetalhe(o, ctx), o && o.status === "cancelado" ? "vermelho" : "azul");
      return true;
    }
    if (a === "pc-cancelar") {
      if (!P.podeCancelar(ctx)) return true; // só a Ariane
      o = P.achar(ctx, id);
      if (!o || o.status === "cancelado") return true;
      abrirModal("pc:cancelar:" + id, "Cancelar pedido", P.htmlConfirmar(o), "vermelho");
      return true;
    }
    if (a === "pc-voltar") { fecharModal(); return true; }
    if (a === "pc-confirmar") {
      if (!P.podeCancelar(ctx)) { fecharModal(); return true; } // guarda também no tratador
      var motivo = campoValor("pcMotivo"), btn = t;
      btn.disabled = true; btn.textContent = "Cancelando…";
      P.cancelar(id, motivo, ctx, P.enviarCancelamento(K)).then(function (j) {
        estado.cancelamentosCli = (j && j.cancelamentos) || estado.cancelamentosCli || [];
        estado.filtroPed = "historico";
        estado.modal = null;
        o = P.achar(ctxPedidosClientes(), id);
        render();
        abrirModal("pc:cancelado:" + id, "Pedido cancelado", P.htmlDetalhe(o, ctxPedidosClientes()), "vermelho", true);
      }, function (e) {
        btn.disabled = false; btn.textContent = "Confirmar cancelamento";
        var er = $("pcErro");
        if (er) { er.textContent = "Não cancelou: " + ((e && e.message) || "tente de novo."); er.classList.remove("oculto"); }
      });
      return true;
    }
    return true;
  }
  function tratarMargem(a, t) {
    var M = root.GookiMargemCaixa;
    if (!M || String(a).indexOf("mc-") !== 0) return false;
    if (!estado.margem) estado.margem = M.lerStore(localStorage);
    if (a === "mc-canal") {
      estado.margem.canal = t.getAttribute("data-qual") === "varejo" ? "varejo" : "b2b";
      estado.margem = M.salvarStore(localStorage, estado.margem);
      render();
      return true;
    }
    if (a === "mc-prod") {
      estado.margem.produtoId = t.getAttribute("data-id") || estado.margem.produtoId;
      estado.margem = M.salvarStore(localStorage, estado.margem);
      render();
      return true;
    }
    if (a === "mc-salvar-prod") {
      estado.margem = M.atualizarProduto(estado.margem, t.getAttribute("data-id"), {
        custo: campoValor("mc-custo"),
        precoB2B: campoValor("mc-b2b"),
        precoVarejo: campoValor("mc-varejo")
      });
      estado.margem = M.salvarStore(localStorage, estado.margem);
      render();
      return true;
    }
    if (a === "mc-salvar-caixa") {
      var cen = M.parseValor(campoValor("mc-cenario"));
      var desp = M.parseValor(campoValor("mc-desp"));
      var res = M.parseValor(campoValor("mc-reserva"));
      var cx = M.parseValor(campoValor("mc-caixa"));
      estado.margem.cenarioMensal = campoValor("mc-cenario") ? cen : null;
      if (desp != null) estado.margem.despesasFixas = desp;
      estado.margem.reserva = campoValor("mc-reserva") ? res : null;
      estado.margem.caixaReal = campoValor("mc-caixa") ? cx : null;
      estado.margem = M.salvarStore(localStorage, estado.margem);
      render();
      return true;
    }
    if (a === "mc-det") {
      abrirModal("mc:meta", "Meta de dezembro", M.htmlPopupMeta(), M.metaDezembro().bateu ? "verde" : "amarelo");
      return true;
    }
    return true;
  }
  function render() {
    renderNav();
    renderAbas();
    var geral = estado.aba === "geral";
    var boxG = $("aba-geral"), boxO = $("aba-outras");
    if (boxG) boxG.classList.toggle("oculto", !geral);
    if (boxO) boxO.classList.toggle("oculto", geral);
    renderTopo();
    renderLojas();
    renderHub();
    renderMapa();
    if (!boxO) return;
    if (geral) boxO.innerHTML = "";
    else if (root.GookiComandoRegras) boxO.innerHTML = root.GookiComandoRegras.htmlAba(estado.aba, ctxComando());
  }
  function campoValor(id) { var n = $(id); return n ? n.value : ""; }
  function mostrarErro(msg) {
    var n = $("formErro");
    if (!n) return;
    n.textContent = msg;
    n.classList.remove("oculto");
  }
  function gravar(store, evento) {
    var C = root.GookiComandoRegras;
    estado.store = C.salvarStore(localStorage, store, evento);
    render();
  }
  function trocarAba(qual) {
    if (["geral", "sugestoes", "operacao", "redes", "mercado"].indexOf(qual) < 0) return;
    estado.aba = qual;
    try { sessionStorage.setItem("gooki_painel_aba", qual); } catch (e) {}
    registrarClique("aba:" + qual);
    fecharModal();
    render();
    if (qual === "mercado") carregarSinais();
    window.scrollTo(0, 0);
  }
  function tratarComando(a, t) {
    var C = root.GookiComandoRegras;
    if (!C) return false;
    var qual = t.getAttribute("data-qual"), id = t.getAttribute("data-id"), ctx, lista, sug, res, sinal;
    if (a === "aba") { trocarAba(qual); return true; }
    if (a === "filtro-eixo") { estado.eixo = qual || "todos"; render(); return true; }
    if (a === "filtro-swot") { estado.swot = qual || "todas"; render(); return true; }
    if (a === "filtro-status") { estado.stSug = qual || "pendente"; render(); return true; }
    if (a === "sub") {
      if (["operacional", "financeiro", "nfs", "pedidos", "margem"].indexOf(qual) < 0) return true;
      estado.subOp = qual;
      if (qual === "pedidos") carregarPedidosClientes();
      try { sessionStorage.setItem("gooki_painel_sub", qual); } catch (e) {}
      registrarClique("sub:" + qual);
      render();
      return true;
    }
    if (a === "filtro-nf") { estado.nfFiltro = qual || "geradas"; render(); return true; }
    if (a === "filtro-nf-cli") { estado.nfCliente = qual || "todas"; render(); return true; }
    if (a === "ver-nf-bib") { var B = root.GookiNFBiblioteca; var nb = B ? B.achar(id) : null; abrirModal("nf:bib:" + id, nb ? ("NF-e " + nb.numero) : "Nota Fiscal", C.htmlPopupNFDetalhe(nb), nb && nb.status === "cancelada" ? "vermelho" : "verde"); return true; }
    if (a === "marca") {
      if (!C.marcaPermitida(qual)) return true;
      estado.marca = qual;
      registrarClique(qual === "9014755" ? "marca:arianefaleiro" : "marca:gooki");
      render();
      return true;
    }
    if (a === "swot") {
      var qSwot = C.acharSwot(qual);
      if (!qSwot) return true;
      abrirModal("swot:" + qSwot.id, "SWOT · " + qSwot.nome, C.htmlPopupSwot(qSwot), qSwot.nivel);
      return true;
    }
    if (a === "abrir-sug") {
      ctx = ctxComando();
      sug = C.acharSugestao(C.montarSugestoes(ctx.store, ctx.estoque, ctx.pedidos), id);
      if (!sug) return true;
      abrirModal("sugestao:" + id, sug.titulo, C.htmlPopupSugestao(sug), sug.nivel);
      return true;
    }
    if (a === "nova-sug") { abrirModal("nova-sugestao", "Nova sugestão", C.htmlFormSugestao(), "amarelo"); return true; }
    if (a === "salvar-sug") {
      res = C.novaSugestao(estado.store, {
        titulo: campoValor("sug-titulo"), eixo: campoValor("sug-eixo"), swot: campoValor("sug-swot"), nivel: campoValor("sug-nivel"),
        dado: campoValor("sug-dado"), acao: campoValor("sug-acao"), especialista: campoValor("sug-esp"), medir: campoValor("sug-medir")
      });
      if (!res.ok) { mostrarErro(res.erro); return true; }
      gravar(res.store, { tipo: "sugestao", quando: new Date().toISOString(), resumo: "Registrou uma sugestão nova", dados: { id: res.item.id } });
      abrirModal("salvou-sugestao", "Sugestão salva", '<p class="lead">Ela entrou nas pendentes.</p><p class="nota">Ficou neste celular, com gancho pronto para a planilha.</p>', "verde");
      return true;
    }
    if (a === "decidir") {
      ctx = ctxComando();
      sug = C.acharSugestao(C.montarSugestoes(ctx.store, ctx.estoque, ctx.pedidos), id);
      if (!sug) { mostrarErro("Não achei esta sugestão."); return true; }
      gravar(C.registrarDecisao(estado.store, sug, t.getAttribute("data-status")), { tipo: "decisao", quando: new Date().toISOString(), resumo: C.rotuloExtra("decisao:" + t.getAttribute("data-status") + ":" + id), dados: { id: id, status: t.getAttribute("data-status") } });
      registrarClique("decisao:" + t.getAttribute("data-status") + ":" + id);
      mostrarErro("Decisão salva neste celular.");
      return true;
    }
    if (a === "fluxo") {
      ctx = ctxComando();
      abrirModal("fluxo:" + qual, ( { pedidos: "Pedidos", producao: "Produção", estoque: "Estoque e lote", etiquetas: "Etiquetas", entregas: "Entregas", historico: "Histórico" }[qual] || "Passo"), C.htmlPopupFluxo(qual, ctx), qual === "estoque" && ctx.estoque && ctx.estoque.baixo > 0 ? "vermelho" : "amarelo");
      return true;
    }
    if (a === "receita") { abrirModal("receita:" + id, "Ficha", C.htmlPopupReceita(id, estado.store), "amarelo"); return true; }
    if (a === "salvar-versao") {
      res = C.registrarVersao(estado.store, id, { versao: campoValor("ver-versao"), data: campoValor("ver-data"), nota: campoValor("ver-nota") });
      if (!res.ok) { mostrarErro(res.erro); return true; }
      gravar(res.store, { tipo: "versao", quando: new Date().toISOString(), resumo: "Registrou uma versão de ficha", dados: { id: id } });
      abrirModal("salvou-versao", "Versão salva", '<p class="lead">A versão ficou neste celular.</p>', "verde");
      return true;
    }
    if (a === "valores") { abrirModal("financeiro:valores", "Valores do mês", C.htmlPopupValores(estado.store), "amarelo"); return true; }
    if (a === "salvar-valores") {
      res = C.atualizarValores(estado.store, { competencia: campoValor("fin-comp"), caixa: campoValor("fin-caixa") });
      if (!res.ok) { mostrarErro(res.erro); return true; }
      gravar(res.store, { tipo: "valores", quando: new Date().toISOString(), resumo: "Atualizou os valores do mês", dados: {} });
      abrirModal("salvou-valores", "Valores atualizados", '<p class="lead">Competência e caixa real ficaram neste celular.</p>', "verde");
      return true;
    }
    if (a === "contas") { abrirModal("contas:hub", "Contas a pagar", C.htmlPopupContas(estado.store), "amarelo"); return true; }
    if (a === "pagar-conta" || a === "reabrir-conta") {
      res = C.marcarConta(estado.store, id, a === "pagar-conta");
      if (!res.ok) { mostrarErro(res.erro); return true; }
      gravar(res.store, { tipo: "conta", quando: new Date().toISOString(), resumo: a === "pagar-conta" ? "Marcou uma conta como paga" : "Reabriu uma conta", dados: { id: id } });
      registrarClique(a === "pagar-conta" ? "pagou-conta" : "reabriu-conta");
      abrirModal("contas:hub", "Contas a pagar", C.htmlPopupContas(estado.store), "amarelo", true);
      return true;
    }
    if (a === "salvar-conta") {
      res = C.novaConta(estado.store, { nome: campoValor("conta-nome"), vencimento: campoValor("conta-venc"), valor: campoValor("conta-valor"), obs: campoValor("conta-obs") });
      if (!res.ok) { mostrarErro(res.erro); return true; }
      gravar(res.store, { tipo: "boleto", quando: new Date().toISOString(), resumo: "Registrou um boleto", dados: { id: res.item.id } });
      abrirModal("salvou-conta", "Boleto anotado", '<p class="lead">Ele entrou nas contas a pagar.</p>', "verde");
      return true;
    }
    if (a === "ver-nfs") { abrirModal("nf:lista", "Notas", C.htmlPopupNFs(estado.store, estado.nfFiltro), "amarelo"); return true; }
    if (a === "nova-nf") { abrirModal("nova-nf", "Registrar NF", C.htmlFormNF(), "amarelo"); return true; }
    if (a === "salvar-nf") {
      res = C.registrarNF(estado.store, { numero: campoValor("nf-numero"), cliente: campoValor("nf-cliente"), valor: campoValor("nf-valor"), data: campoValor("nf-data"), status: campoValor("nf-status"), link: campoValor("nf-link"), obs: campoValor("nf-obs") });
      if (!res.ok) { mostrarErro(res.erro); return true; }
      gravar(res.store, { tipo: "nota", quando: new Date().toISOString(), resumo: "Registrou uma nota", dados: { numero: res.nf.numero } });
      abrirModal("salvou-nf", "Nota registrada", '<p class="lead">A nota ficou no histórico deste celular.</p>', "verde");
      return true;
    }
    if (a === "metricas") { abrirModal("redes:metricas", "Métricas da semana", C.htmlPopupMetricas(estado.marca, estado.store), "verde"); return true; }
    if (a === "salvar-metricas") {
      res = C.salvarMetricas(estado.store, id || estado.marca, { alcance: campoValor("met-alcance"), seguidores: campoValor("met-seguidores"), cliques: campoValor("met-cliques"), nota: campoValor("met-nota") });
      if (!res.ok) { mostrarErro(res.erro); return true; }
      gravar(res.store, { tipo: "metricas", quando: new Date().toISOString(), resumo: "Anotou as métricas da semana", dados: { marca: id || estado.marca } });
      abrirModal("salvou-metricas", "Métricas anotadas", '<p class="lead">Ficou neste celular, sem número inventado.</p>', "verde");
      return true;
    }
    if (a === "sinal") {
      sinal = C.acharSinal(estado.store, id, estado.sinaisRemotos);
      abrirModal("sinal:" + id, sinal ? sinal.titulo : "Sinal", C.htmlPopupSinal(sinal, estado.store), "amarelo");
      return true;
    }
    if (a === "sinal-vivo") {
      sinal = (estado.sinaisRemotos || []).filter(function (x) { return x && x.id === id; })[0] || null;
      abrirModal("sinal:" + id, sinal ? (sinal.title || "Sinal do mercado") : "Sinal", C.htmlPopupSinalVivo(sinal, estado.store), sinal && sinal.urgency === "urgent" ? "vermelho" : "verde");
      if (sinal && sinal.has_photo) carregarFotoSinal(sinal.id);
      return true;
    }
    if (a === "ver-anotacoes") { abrirModal("sinal:anotacoes", "Suas anotações", C.htmlPopupAnotacoes(estado.store), "verde"); return true; }
    if (a === "novo-sinal") {
      estado.fotoPendente = null;
      abrirModal("novo-sinal", "Registrar sinal do mercado", C.htmlFormSinal(), "amarelo");
      return true;
    }
    if (a === "set-urgencia") {
      var uVal = qual === "urgent" ? "urgent" : "normal";
      var inp = $("sinal-urgencia");
      if (inp) inp.value = uVal;
      var btns = document.querySelectorAll('[data-act="set-urgencia"]');
      for (var bi = 0; bi < btns.length; bi++) {
        var ativo = btns[bi].getAttribute("data-qual") === uVal;
        btns[bi].classList.toggle("on", ativo);
        btns[bi].setAttribute("aria-pressed", ativo ? "true" : "false");
      }
      return true;
    }
    if (a === "remover-foto") {
      estado.fotoPendente = null;
      var finp = $("sinal-foto"), fprev = $("sinal-foto-prev"), frm = $("sinal-foto-rm"), fst = $("sinal-foto-status");
      if (finp) finp.value = "";
      if (fprev) { fprev.src = ""; fprev.classList.add("oculto"); }
      if (frm) frm.classList.add("oculto");
      if (fst) fst.textContent = "Toque para escolher uma foto ou print do celular (comprimido automaticamente).";
      return true;
    }
    if (a === "salvar-sinal") {
      enviarSinalVivo();
      return true;
    }
    if (a === "enviar-sinal") {
      sinal = C.acharSinal(estado.store, id, estado.sinaisRemotos);
      if (!sinal) { mostrarErro("Não achei este sinal."); return true; }
      res = C.enviarParaSugestoes(estado.store, sinal);
      gravar(res.store, { tipo: "enviar-sinal", quando: new Date().toISOString(), resumo: "Enviou um sinal para Sugestões", dados: { id: id } });
      registrarClique("enviou-sinal");
      abrirModal("enviou-sinal", res.ja ? "Já estava em Sugestões" : "Enviado para Sugestões", '<p class="lead">' + (res.ja ? "Este sinal já virou um card." : "O card entrou nas pendentes de Sugestões estratégicas.") + "</p>", "verde", true);
      return true;
    }
    if (a === "trilha") {
      abrirModal(qual === "financeira" ? "trilha:financeira" : "trilha:operacional", qual === "financeira" ? "Trilha financeira" : "Trilha operacional", C.htmlTrilha(C.trilhaDe(estado.store, qual === "financeira" ? "financeira" : "operacional"), qual === "financeira" ? "Trilha financeira" : "Trilha operacional"), "amarelo");
      return true;
    }
    return false;
  }

  function abrirModal(idClique, titulo, corpo, nivel, jaContado) {
    var n = jaContado ? ((Cliques.ler()[idClique] || {}).n || 0) : registrarClique(idClique);
    estado.modal = idClique;
    $("modalTop").className = "modal-top nv-" + (nivel || "amarelo");
    $("modalTop").innerHTML = "<strong id=\"modalTitulo\">" + esc(titulo) + '</strong><button type="button" class="fechar" data-act="fechar" aria-label="Fechar">✕</button>';
    $("modalCorpo").innerHTML = corpo + '<p class="vezes">Aberto ' + n + (n === 1 ? " vez" : " vezes") + " neste celular.</p>";
    $("modal").classList.remove("oculto");
    document.body.classList.add("travado");
    var b = $("modal").querySelector(".fechar");
    if (b) b.focus();
  }
  function limparBlobUrls() {
    while (estado.fotoBlobUrls && estado.fotoBlobUrls.length) {
      try { URL.revokeObjectURL(estado.fotoBlobUrls.pop()); } catch (e) {}
    }
  }
  function fecharModal() {
    if (root.GookiDispositivos) root.GookiDispositivos.fecharModal();
    limparBlobUrls();
    estado.fotoPendente = null;
    estado.modal = null;
    $("modal").classList.add("oculto");
    $("modalCorpo").innerHTML = "";
    document.body.classList.remove("travado");
  }
  function sinaisHeaders(comJson) {
    var h = { Authorization: "Bearer " + K, "X-Gooki-Key": K };
    if (comJson) h["Content-Type"] = "application/json";
    return h;
  }
  function carregarSinais() {
    if (!K || typeof fetch !== "function") return Promise.resolve();
    return fetch(SINAIS_URL + "/signals", { headers: sinaisHeaders(false), cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        if (j && Array.isArray(j.signals)) {
          estado.sinaisRemotos = j.signals;
          estado.sinaisErro = "";
          if (estado.aba === "mercado") render();
        }
      }, function () {
        estado.sinaisErro = "Não consegui sincronizar os sinais na nuvem agora (mostrando os salvos).";
        if (estado.aba === "mercado") render();
      });
  }
  function carregarFotoSinal(id) {
    var wrap = $("sinalFotoWrap");
    if (!wrap || !K) return;
    fetch(SINAIS_URL + "/signals/" + encodeURIComponent(id) + "/photo", { headers: sinaisHeaders(false), cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.blob(); })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        estado.fotoBlobUrls.push(url);
        var alvo = $("sinalFotoWrap");
        if (!alvo || alvo.getAttribute("data-foto-id") !== id) return;
        alvo.innerHTML = "";
        var img = document.createElement("img");
        img.className = "foto-prev";
        img.alt = "Foto anexada ao sinal";
        img.src = url;
        alvo.appendChild(img);
      }, function () {
        var alvo = $("sinalFotoWrap");
        if (alvo && alvo.getAttribute("data-foto-id") === id) {
          alvo.innerHTML = '<p class="nota" style="margin:0">Não consegui carregar a foto agora.</p>';
        }
      });
  }
  function comprimirImagem(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("Não consegui ler a imagem.")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("Formato de imagem inválido.")); };
        img.onload = function () {
          function gerar(maxDim, qual) {
            var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            if (w > maxDim || h > maxDim) {
              if (w >= h) { h = Math.round(h * maxDim / w); w = maxDim; }
              else { w = Math.round(w * maxDim / h); h = maxDim; }
            }
            var c = document.createElement("canvas");
            c.width = Math.max(1, w);
            c.height = Math.max(1, h);
            var ctx = c.getContext("2d");
            ctx.drawImage(img, 0, 0, c.width, c.height);
            var dataUrl = c.toDataURL("image/jpeg", qual);
            var b64 = dataUrl.split(",")[1] || "";
            return { dataUrl: dataUrl, base64: b64, mime: "image/jpeg", kb: Math.round((b64.length * 3 / 4) / 1024) };
          }
          var out = gerar(1000, 0.78);
          if (out.base64.length > 380000) out = gerar(800, 0.62);
          if (out.base64.length > 395000) out = gerar(640, 0.5);
          if (out.base64.length > 400000) { reject(new Error("Foto ainda muito grande. Tente um print mais leve.")); return; }
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function enviarSinalVivo() {
    var C = root.GookiComandoRegras;
    var titulo = String(campoValor("sinal-titulo") || "").trim();
    var onde = String(campoValor("sinal-onde") || "Salvador/BA").trim() || "Salvador/BA";
    var nota = String(campoValor("sinal-nota") || "").trim();
    var urg = String(campoValor("sinal-urgencia") || "normal") === "urgent" ? "urgent" : "normal";
    if (!nota && !titulo) { mostrarErro("Escreva o que você percebeu ou viu antes de enviar."); return; }
    var textoFinal = nota || titulo;
    var tituloFinal = titulo || textoFinal.slice(0, 80);
    var btn = $("btnSalvarSinal");
    if (btn) { btn.disabled = true; btn.textContent = urg === "urgent" ? "Acionando equipe…" : "Enviando…"; }
    var payload = { title: tituloFinal, where: onde, text: textoFinal, urgency: urg };
    if (estado.fotoPendente && estado.fotoPendente.base64) {
      payload.photo_base64 = estado.fotoPendente.base64;
      payload.photo_mime = estado.fotoPendente.mime || "image/jpeg";
    }
    fetch(SINAIS_URL + "/signals", { method: "POST", headers: sinaisHeaders(true), body: JSON.stringify(payload) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j || !j.ok) throw new Error((j && j.error) || ("HTTP " + r.status)); return j; }); })
      .then(function (j) {
        estado.fotoPendente = null;
        if (j.signal) estado.sinaisRemotos = [j.signal].concat(estado.sinaisRemotos || []);
        registrarClique("salvou-sinal");
        render();
        if (urg === "urgent") {
          var msgU = j.webhook_sent
            ? '<p class="lead">Enviado como Urgente — equipe acionada agora!</p><p class="nota">Seu sinal' + (j.signal && j.signal.has_photo ? " com foto" : "") + " já disparou o alerta imediato para pesquisa e consenso da equipe.</p>"
            : '<p class="lead">Sinal urgente salvo na nuvem.</p><p class="nota">O sinal foi registrado com prioridade urgente, mas o alerta imediato não confirmou agora (status ' + esc(String(j.webhook_status || "erro")) + ").</p>";
          abrirModal("salvou-sinal", "Urgente enviado", msgU, "vermelho", true);
        } else {
          abrirModal("salvou-sinal", "Salvo para a revisão semanal", '<p class="lead">Salvo para a revisão semanal.</p><p class="nota">Seu sinal' + (j.signal && j.signal.has_photo ? " com foto" : "") + " entrou na pauta da revisão semanal das quartas-feiras.</p>", "verde", true);
        }
      }, function () {
        var res = C.registrarSinal(estado.store, { titulo: tituloFinal, onde: onde, nota: textoFinal });
        if (res.ok) gravar(res.store, { tipo: "sinal", quando: new Date().toISOString(), resumo: "Registrou um sinal de mercado (offline)", dados: { id: res.item.id } });
        estado.fotoPendente = null;
        abrirModal("salvou-sinal", "Salvo neste celular", '<p class="lead">Sem conexão com o servidor agora.</p><p class="nota">A anotação em texto ficou guardada neste celular para não perder sua ideia.</p>', "amarelo", true);
      });
  }
  function abrirDispositivos() {
    if (estado.perfil !== "ariane" || !root.GookiDispositivos) return;
    root.GookiDispositivos.controlarModal({
      exec: EXEC,
      k: K,
      perfil: "ariane",
      fetch: fetch,
      storage: localStorage,
      desenhar: function (titulo, html, nivel, manter) {
        if (manter && estado.modal === "dispositivos") {
          $("modalTop").className = "modal-top nv-" + (nivel || "amarelo");
          $("modalTop").innerHTML = "<strong id=\"modalTitulo\">" + esc(titulo) + '</strong><button type="button" class="fechar" data-act="fechar" aria-label="Fechar">✕</button>';
          $("modalCorpo").innerHTML = html;
          return;
        }
        abrirModal("dispositivos", titulo, html, nivel || "amarelo");
      }
    });
  }

  function popupPedidos() {
    if (estado.nmErro || !estado.pedidos) {
      abrirModal("card:pedidos", "Pedidos NutriMaster", '<p class="aviso-bloco">' + esc(estado.nmErro || "Ainda buscando.") + '</p><button type="button" class="pill pri" data-act="recarregar">Tentar de novo</button>', "amarelo");
      return;
    }
    var rec = resumoPedidos(estado.pedidos, dia(new Date())), h = "", i, L;
    h += '<p class="lead">' + esc(rec.sub) + (rec.total ? " · " + esc(rec.grande) + " na caixa." : "") + "</p>";
    for (i = 0; i < rec.lojas.length; i++) {
      L = rec.lojas[i];
      h += '<div class="lin"><span>' + esc(L.loja) + "</span><span>" + esc(L.texto) + (L.data ? " · " + esc(L.data) : "") + "</span></div>";
    }
    h += '<p class="nota">Conta só o que tem quantidade. O zero do cardápio não entra na caixa.</p>';
    h += '<a class="pill pri" data-ir="pedidos" href="' + esc(hrefSolucao(acharSolucao("nm"), { k: K })) + '">Abrir pedidos</a>';
    abrirModal("card:pedidos", "Pedidos NutriMaster", h, rec.nivel);
  }
  function popupEstoque() {
    if (estado.estoqueErro || !estado.estoque) {
      abrirModal("card:estoque", "Estoque", '<p class="aviso-bloco">' + esc(estado.estoqueErro || "Ainda buscando.") + '</p><button type="button" class="pill pri" data-act="recarregar">Tentar de novo</button>', "amarelo");
      return;
    }
    var r = resumoEstoque(estado.estoque), soma = r.ok + r.atencao + r.baixo + r.semMinimo, h = "";
    function pedaco(n) { return soma ? n / soma : 0; }
    h += barra([
      { p: pedaco(r.ok), cor: COR.verde },
      { p: pedaco(r.atencao), cor: COR.amarelo },
      { p: pedaco(r.baixo), cor: COR.vermelho },
      { p: pedaco(r.semMinimo), cor: COR.none }
    ]);
    h += '<div class="lin"><span>Ok</span><b>' + r.ok + "</b></div>";
    h += '<div class="lin"><span>Atenção</span><b>' + r.atencao + "</b></div>";
    h += '<div class="lin"><span>Acabando</span><b>' + r.baixo + "</b></div>";
    if (r.semMinimo) h += '<div class="lin"><span>⚪ Sem mínimo</span><b>' + r.semMinimo + "</b></div>";
    if (r.outro) h += '<p class="nota">Alguns itens vieram sem situação e não entraram na conta.</p>';
    h += '<p class="nota">Para olhar = atenção + acabando. O item em si abre no estoque.</p>';
    h += '<a class="pill pri" data-ir="estoque" href="' + esc(hrefSolucao(acharSolucao("estoque"), { k: K })) + '">Abrir o estoque</a>';
    abrirModal("card:estoque", "Estoque de matéria-prima", h, r.nivel);
  }
  function popupRecompra() {
    if (estado.nmErro || !estado.pedidos) {
      abrirModal("card:recompra", "Recompra", '<p class="aviso-bloco">' + esc(estado.nmErro || "Ainda buscando.") + '</p><button type="button" class="pill pri" data-act="recarregar">Tentar de novo</button>', "amarelo");
      return;
    }
    var rec = resumoRecompra(estado.pedidos, dia(new Date())), h = "", i;
    h += "<p class=\"lead\">" + esc(rec.grande) + " no ritmo. " + esc(rec.sub) + ".</p>";
    for (i = 0; i < rec.lojas.length; i++) {
      h += '<div class="lin"><span>' + esc(rec.lojas[i].loja) + "</span><span>" + esc(rec.lojas[i].rotulo) + "</span></div>";
    }
    h += '<p class="nota">Feche esta janela e toque na loja abaixo para ver o lembrete. Nada é enviado sozinho.</p>';
    abrirModal("card:recompra", "Recompra das 3 lojas", h, rec.nivel);
  }
  function popupMarco() {
    var m = proximoMarco(MAPA);
    if (!m) { abrirModal("card:marco", "Próximo marco", '<p class="aviso-bloco">O mapa não tem um marco de 30 dias.</p>', "amarelo"); return; }
    popupMapa(m, "card:marco");
  }
  function popupLoja(nome) {
    if (estado.nmErro || !estado.pedidos) return;
    var r = ritmoLoja(estado.pedidos, nome, dia(new Date())), c, h = "", msg;
    h += '<p class="lead">' + esc(r.rotulo) + "</p>";
    h += '<div class="lin"><span>Quando</span><b>' + esc(textoQuando(r)) + "</b></div>";
    h += '<div class="lin"><span>Intervalo</span><b>' + esc(textoMedia(r)) + "</b></div>";
    if (r.ultimo) {
      c = caixaDe(r.ultimo);
      h += '<div class="lin"><span>Último pedido</span><b>' + esc(r.ultimo.data || "—") + (r.ultimo.nf ? " · NF-e " + esc(r.ultimo.nf) : " · Sem NF-e") + "</b></div>";
      h += '<div class="lin"><span>Na caixa</span><b>' + (c.total ? c.na + " de " + c.total : "sem quantidade") + "</b></div>";
    }
    h += "<p class=\"nota\">" + esc(textoRegra(r)) + "</p>";
    msg = mensagemLoja(r);
    h += '<label class="campo">Lembrete para o WhatsApp<textarea id="zap" readonly>' + esc(msg) + "</textarea></label>";
    h += '<p class="nota">O botão só copia. Nada é enviado.</p>';
    h += '<button type="button" class="pill pri" data-act="copiar" data-loja-copia="' + esc(nome) + '">Copiar mensagem</button>';
    h += '<p id="copyMsg" class="copy" role="status"></p>';
    h += '<a class="pill" data-ir="loja-' + esc(nome) + '" href="' + esc(hrefSolucao(acharSolucao("nm"), { k: K })) + '">Abrir os pedidos</a>';
    abrirModal("loja:" + nome, nome, h, r.nivel);
  }
  function popupSol(id) {
    var s = acharSolucao(id), href, h, ctx = { k: K, pedidosUrl: estado.pedidosUrl };
    if (!s) return;
    href = hrefSolucao(s, ctx);
    h = "<p class=\"lead\">" + esc(s.oQue) + "</p>";
    h += '<div class="lin"><span>Quem usa</span><b>' + esc(s.quem) + "</b></div>";
    h += '<div class="lin"><span>Onde ficam os dados</span><b>' + esc(s.dados) + "</b></div>";
    if (s.obs) h += '<p class="obs">' + esc(s.obs) + "</p>";
    if (s.tipo === "pedidos" && !href) h += '<p class="aviso-bloco">O link dos pedidos não veio agora. Abra pelo tablet, como de costume.</p>';
    else if (s.tipo === "local") h += '<p class="aviso-bloco">Este programa abre no computador da produção, não aqui no celular.</p>';
    else h += '<a class="pill pri" data-ir="' + esc(s.id) + '" href="' + esc(href) + '"' + (/^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "") + ">Abrir</a>";
    abrirModal("sol:" + id, s.nome, h, s.status === "andamento" ? "amarelo" : "verde");
  }
  function popupMapa(m, idClique) {
    var h = "", j;
    h += '<p class="lead">' + esc(rotuloPrioridade(m.prioridade)) + " · " + esc(m.area) + "</p>";
    h += "<p>" + esc(m.porque) + "</p>";
    h += '<div class="etapas modal-et">';
    for (j = 0; j < ETAPAS.length; j++) {
      if (j) h += '<span class="seta" aria-hidden="true">→</span>';
      h += '<span class="et ' + esc(m.etapas[j] || "espera") + '"><b>' + esc(ETAPAS[j]) + "</b><small>" + esc(rotuloEtapa(m.etapas[j])) + "</small></span>";
    }
    h += "</div>";
    if (m.horizonte === "espera") h += '<p class="obs">Em espera estratégica. Não é o passo de agora.</p>';
    abrirModal(idClique || ("mapa:" + m.id), m.nome, h, m.prioridade === "alta" ? "verde" : "amarelo");
  }
  function popupUso() {
    registrarClique("uso");
    var all = Cliques.ler(), ids = Object.keys(all), h = "", i, nome;
    ids.sort(function (a, b) { return (all[b].n || 0) - (all[a].n || 0); });
    if (!ids.length) h = "<p>Ainda não há toques registrados neste celular.</p>";
    for (i = 0; i < ids.length; i++) {
      nome = rotuloClique(ids[i]);
      h += '<div class="lin"><span>' + esc(nome) + "</span><b>" + (all[ids[i]].n || 0) + "</b></div>";
    }
    h += "<p class=\"nota\">Estes números ficam só neste celular, por enquanto.</p>";
    abrirModal("uso", "Uso neste celular", h, "amarelo", true);
  }
  function acharMapa(id) {
    var i;
    for (i = 0; i < MAPA.length; i++) if (MAPA[i].id === id) return MAPA[i];
    return null;
  }
  function copiarMensagem(nome) {
    var r = ritmoLoja(estado.pedidos || [], nome, dia(new Date()));
    var t = mensagemLoja(r);
    registrarClique("copiar:" + nome);
    function ok() {
      var n = $("copyMsg");
      if (n) n.textContent = "Mensagem copiada. Agora cole no WhatsApp. Nada foi enviado.";
    }
    function manual() {
      var ta = $("zap");
      try {
        if (ta) { ta.focus(); ta.select(); if (document.execCommand("copy")) { ok(); return; } }
      } catch (e) {}
      var n = $("copyMsg");
      if (n) n.textContent = "Não consegui copiar aqui. Selecione o texto e copie à mão. Nada foi enviado.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, manual);
    else manual();
  }

  function showGate(html) {
    $("app").classList.add("oculto");
    $("nav").innerHTML = "";
    $("nav").style.display = "none";
    var outras = $("aba-outras"); if (outras) outras.innerHTML = "";
    $("gate").classList.remove("oculto");
    $("gate").innerHTML = html;
  }
  function showApp() {
    $("gate").classList.add("oculto");
    $("nav").style.display = "";
    $("app").classList.remove("oculto");
    var u = $("btnUso");
    if (u) u.classList.remove("oculto");
    var d = $("btnDispositivos");
    if (d) d.classList.remove("oculto");
  }

  function carregar() {
    carregarSinais();
    if (estado.carregando) return;
    estado.carregando = true;
    var fins = 0;
    function fim() { if (++fins === 2) { estado.carregando = false; net(true); render(); } }
    if (!estado.nm) {
      estado.nmErro = "Pedidos NutriMaster ainda não estão ligados.";
      fins++;
    } else {
      api("nm_relatorio").then(function (r) {
        if (!r || !Array.isArray(r.pedidos)) throw new Error("A resposta dos pedidos veio incompleta.");
        estado.pedidos = r.pedidos;
        estado.nmErro = null;
        estado.nmAviso = null;
      }, function (e) {
        if (e.code === "DEVICE") return;
        if (estado.pedidos) estado.nmAviso = "Não atualizei os pedidos agora.";
        else estado.nmErro = e.message || "Não consegui ver os pedidos.";
        if (e.rede) net(false);
      }).then(fim);
    }
    api("list").then(function (r) {
      if (!r || !Array.isArray(r.itens)) throw new Error("A resposta do estoque veio incompleta.");
      estado.estoque = r.itens;
      estado.estoqueErro = null;
      estado.estoqueAviso = null;
    }, function (e) {
      if (e.code === "DEVICE") return;
      if (estado.estoque) estado.estoqueAviso = "Não atualizei o estoque agora.";
      else estado.estoqueErro = e.message || "Não consegui ver o estoque.";
      if (e.rede) net(false);
    }).then(fim);
  }

  function start() {
    if (/[?&]perfil=cozinha(&|$)/.test(location.search)) {
      document.title = "App Gooki";
      showGate('<div class="so"><h2>Esta tela é só da Ariane</h2><p>A cozinha continua no tablet, como sempre.</p><a class="pill pri" href="index.html?k=' + encodeURIComponent(K) + '">Voltar para a cozinha</a></div>');
      var rede = $("net"); if (rede) rede.textContent = "";
      return;
    }
    if (!EXEC) { showGate("<h2>App ainda não ligado</h2><p>Falta publicar a conexão. Avise a Ariane.</p>"); net(false); return; }
    if (!K) { showGate("<h2>Link inválido</h2><p>Peça o link atualizado para a Ariane.</p>"); $("net").textContent = ""; return; }
    api("hello").then(function (r) {
      net(true);
      if (r && r.secure && !r.paired) { location.replace("index.html?k=" + encodeURIComponent(K)); return; }
      if (!r || r.perfil !== "ariane") {
        document.title = "App Gooki";
        showGate('<div class="so"><h2>Esta tela é só da Ariane</h2><p>A cozinha continua no tablet, como sempre.</p><a class="pill pri" href="index.html?k=' + encodeURIComponent(K) + '">Voltar para a cozinha</a></div>');
        return;
      }
      estado.perfil = "ariane";
      estado.pedidosUrl = r.pedidosUrl || "";
      estado.nm = !!r.nm;
      document.title = "Gestão";
      function abrir() {
        showApp();
        render();
        if (estado.aba === "operacao" && estado.subOp === "pedidos") carregarPedidosClientes();
        return carregar();
      }
      if (!root.GookiDispositivos) return abrir();
      return root.GookiDispositivos.vigiar({
        exec: EXEC,
        k: K,
        perfil: "ariane",
        fetch: fetch,
        storage: localStorage,
        montar: function (html) {
          var b = $("btnDispositivos"); if (b) b.classList.add("oculto");
          var usoBtn = $("btnUso"); if (usoBtn) usoBtn.classList.add("oculto");
          fecharModal();
          showGate(html);
        },
        continuar: abrir
      }).then(function (acesso) { if (acesso && acesso.liberado) return abrir(); });
    }, function (e) {
      net(false);
      showGate("<h2>Não consegui abrir</h2><p>" + esc(e.message || "Sem conexão.") + '</p><p><button type="button" class="pill pri" onclick="location.reload()">Tentar de novo</button></p>');
    });
    setInterval(function () {
      if (estado.perfil !== "ariane" || document.visibilityState !== "visible") return;
      if (root.GookiDispositivos && root.GookiDispositivos.estaBloqueado()) return;
      if (!$("modal").classList.contains("oculto")) return;
      carregar();
    }, 60000);
  }

  document.addEventListener("change", function (ev) {
    if (!ev.target || ev.target.id !== "sinal-foto") return;
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var fst = $("sinal-foto-status"), fprev = $("sinal-foto-prev"), frm = $("sinal-foto-rm");
    if (fst) fst.textContent = "Comprimindo foto…";
    comprimirImagem(file).then(function (img) {
      estado.fotoPendente = img;
      if (fprev) { fprev.src = img.dataUrl; fprev.classList.remove("oculto"); }
      if (frm) frm.classList.remove("oculto");
      if (fst) fst.textContent = "Foto pronta (" + img.kb + " KB).";
    }, function (err) {
      estado.fotoPendente = null;
      if (fst) fst.textContent = (err && err.message) || "Não consegui usar essa foto.";
    });
  });

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-abre],[data-loja],[data-sol],[data-mapa],[data-act],[data-fh],[data-fa],[data-ir]");
    if (ev.target.id === "modal") { fecharModal(); return; }
    if (!t) return;
    if (t.hasAttribute("data-fh")) {
      estado.filtroH = t.getAttribute("data-fh");
      try { sessionStorage.setItem("gooki_painel_filtro", JSON.stringify({ h: estado.filtroH, a: estado.filtroA })); } catch (e) {}
      renderMapa();
      return;
    }
    if (t.hasAttribute("data-fa")) {
      estado.filtroA = t.getAttribute("data-fa");
      try { sessionStorage.setItem("gooki_painel_filtro", JSON.stringify({ h: estado.filtroH, a: estado.filtroA })); } catch (e) {}
      renderMapa();
      return;
    }
    if (t.hasAttribute("data-act")) {
      var a = t.getAttribute("data-act");
      if (tratarPedidosClientes(a, t)) return;
      if (tratarMargem(a, t)) return;
      if (tratarComando(a, t)) return;
      if (a === "fechar") fecharModal();
      else if (a === "dispositivos") abrirDispositivos();
      else if (a === "uso") popupUso();
      else if (a === "copiar") copiarMensagem(t.getAttribute("data-loja-copia"));
      else if (a === "recarregar") { fecharModal(); carregar(); }
      return;
    }
    if (t.hasAttribute("data-ir")) registrarClique("abrir:" + t.getAttribute("data-ir"));
    if (t.hasAttribute("data-abre")) {
      var id = t.getAttribute("data-abre");
      if (id === "pedidos") popupPedidos();
      else if (id === "estoque") popupEstoque();
      else if (id === "recompra") popupRecompra();
      else if (id === "marco") popupMarco();
      return;
    }
    if (t.hasAttribute("data-loja")) { popupLoja(t.getAttribute("data-loja")); return; }
    if (t.hasAttribute("data-sol")) { popupSol(t.getAttribute("data-sol")); return; }
    if (t.hasAttribute("data-mapa")) { var mm = acharMapa(t.getAttribute("data-mapa")); if (mm) popupMapa(mm); }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") fecharModal();
  });
  root.addEventListener("online", function () { net(true); });
  root.addEventListener("offline", function () { net(false); });
  start();
})(typeof window !== "undefined" ? window : globalThis);
