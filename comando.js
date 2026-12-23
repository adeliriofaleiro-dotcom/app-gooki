/* Centro de Comando da Ariane — regras e telas das abas além da Geral.
   A cozinha não chama este desenho: o painel só monta a página se o perfil for o dela.
   O que a Ariane registra fica neste celular (localStorage).
   Para sincronizar na planilha depois, atribuir:
   window.GOOKI_SYNC_PLANILHA = function (evento) {}
   evento = { tipo, quando, resumo, dados } */
(function (root) {
  "use strict";

  var STORE_KEY = "gooki_comando_v1";
  var META = 36000;
  var MARCAS = {
    "9014316": { id: "9014316", chave: "gooki", nome: "Gooki", arroba: "amo.gooki", redes: ["Instagram", "TikTok", "Facebook"] },
    "9014755": { id: "9014755", chave: "arianefaleiro", nome: "@arianefaleiro", arroba: "arianefaleiro", redes: ["Instagram", "TikTok"] }
  };
  var ORDEM_MARCAS = ["9014316", "9014755"];
  var LEITURA = "17/12/2026";
  var AGENDA_ATE = "17/01/2027";
  var HORARIOS_GOOKI = [20, 19, 18];
  var ESPECIALISTAS = ["Estrategista", "Cláudia", "Lucra Gooki", "Digi", "Tom Designer", "Renato Vale", "Renato Cozinha"];
  var EIXOS = ["Vendas", "Operação", "Finanças", "Digital"];
  var SWOTS = ["Forças", "Fraquezas", "Oportunidades", "Ameaças"];
  var RECEITAS = [
    { id: "pao", nome: "Pão Multigrãos sem açúcar refinado", tipo: "Ficha técnica" },
    { id: "brownie", nome: "Brownie Funcional sem açúcar refinado", tipo: "Ficha técnica" },
    { id: "higiene", nome: "POP Higienização", tipo: "POP" }
  ];
  var CONTAS_BASE = [
    { id: "inss-irrf", nome: "INSS/IRRF (matriz)", vencimento: "18/12/2026", origem: "HubNexxo" },
    { id: "13-inss", nome: "13º INSS (12/2026)", vencimento: "18/12/2026", origem: "HubNexxo" }
  ];
  var FLUXO = [
    { id: "pedidos", nome: "Pedidos" },
    { id: "producao", nome: "Produção" },
    { id: "estoque", nome: "Estoque e lote" },
    { id: "etiquetas", nome: "Etiquetas" },
    { id: "entregas", nome: "Entregas" },
    { id: "historico", nome: "Histórico" }
  ];
  var RADAR_ATUALIZADO = "Atualizado em 17/12/2026 · Radar diário ativo";
  var CONSENSO_ATUALIZADO = "Atualizado em 23/12/2026 · Consenso Semanal da Equipe Gooki";
  var SWOT_EQUIPE = [
    {
      id: "forcas", nome: "Forças", nivel: "verde", dono: "Estrategista · Lucra Gooki",
      resumo: "B2B recorrente forte, portfólio inclusivo e alcance aquecido no @arianefaleiro.",
      pontos: [
        "B2B recorrente forte: a cliente NutriMaster e o Poke Boss puxaram 89,4% da meta de dezembro (R$ 32.198,09 em 16 NFs válidas até 22/12, de uma meta de R$ 36.000).",
        "De 18 a 22/12 foram 6 NFs somando R$ 6.660,54 (cliente NutriMaster Pituba, Barra e Alphaville + Poke Boss Pituba e Paseo Itaigara).",
        "Portfólio 100% sem glúten, sem leite e sem açúcar refinado, com diferencial de textura e acabamento.",
        "@arianefaleiro manteve alcance aquecido mesmo sem postar (16–22/12): 573 seguidores (+5), 3.680 views e 753 de alcance diário somado, com 0 conteúdos."
      ]
    },
    {
      id: "fraquezas", nome: "Fraquezas", nivel: "vermelho", dono: "Lucra Gooki · Cláudia · Digi",
      resumo: "Caixa apertado, conciliação inacabada, WhatsApp sem fila única e 0 posts agendados.",
      pontos: [
        "Caixa apertado apesar do faturamento alto: no Banco Inter (01–22/12) as entradas foram R$ 25.786,22 e as saídas R$ 24.783,18, com saldo de R$ 1.171,83 em 22/12.",
        "Conciliação e Omie inacabados: diferença de R$ 762,27 de 30/11 e ajuste das NFs 264, 265 cancelada e 267.",
        "Gargalo operacional no fluxo WhatsApp → Painel de Pedidos; 3 clientes no WhatsApp aguardando retorno/Pix.",
        "0 posts agendados de 23 a 30/12 no @amo.gooki e no @arianefaleiro.",
        "Saturação de frentes: 9 cards em \"Esta semana\" no Trello; Projetos Ariane & Raquel e Sistema Gooki sem movimento desde 16/12."
      ]
    },
    {
      id: "oportunidades", nome: "Oportunidades", nivel: "amarelo", dono: "Estrategista · Digi",
      resumo: "Faltam R$ 3.801,91 da meta, com gancho de massa úmida e retomada em janeiro.",
      pontos: [
        "Fechar os R$ 3.801,91 restantes da meta de R$ 36.000 com reposições B2B pré-Réveillon e giro de pronta-entrega/encomendas.",
        "Explorar o gancho de massa úmida e acabamento nas redes: Estadão Paladar (20/12) fez degustação às cegas de panetones inclusivos (R$ 49,90 a R$ 280), valorizando massa úmida e acabamento.",
        "Retomar em janeiro o projeto Ariane & Raquel para liberar tempo da Ariane.",
        "Em Salvador, Mairoca e a vitrine de Natal seguem ativos; 0 sinais registrados em sinais.gooki.com.br."
      ]
    },
    {
      id: "ameacas", nome: "Ameaças", nivel: "amarelo", dono: "Lucra Gooki · Cláudia · Estrategista",
      resumo: "Janeiro sem caixa conciliado, pendência na cliente NutriMaster e pouca prova social de Natal.",
      pontos: [
        "Virar janeiro tomando decisões sem conciliação real do caixa.",
        "Perder tração na cliente NutriMaster por pendência operacional: o card \"Atualizar modo de preparo dos produtos da Nutrimaster\" venceu em 21/12.",
        "Começar janeiro sem prova social fresca das entregas de Natal.",
        "No @amo.gooki (16–22/12): 4.141 seguidores (+8), 4.385 views, 2.020 de alcance diário somado e 8 conteúdos (2 Reels, 6 Stories, 0 feed), com a agenda vazia de 23 a 30/12."
      ]
    }
  ];
  var FAIXAS_MERCADO = [
    {
      rotulo: "Panetones artesanais em Salvador (13 casas · 16/12/2026)",
      faixa: "R$ 38 – R$ 229",
      detalhe: "0 de 13 oferecem versão 100% sem glúten, sem leite e sem açúcar refinado",
      pct: 92, destaque: true
    },
    {
      rotulo: "Panetones nacionais com restrição (400g–500g · nov–dez/2026)",
      faixa: "R$ 44,90 – R$ 119,90",
      detalhe: "Mundo Verde R$ 44,90 · Belive R$ 74,90 · Di Mangiare R$ 74,95 · Biscoitê R$ 89,90 · Ofner R$ 119,90",
      pct: 64, destaque: false
    },
    {
      rotulo: "Fatia funcional sem glúten/lactose em Salvador (Doce Equilíbrio)",
      faixa: "R$ 28,90",
      detalhe: "Referência de ticket unitário para confeitaria funcional na capital baiana",
      pct: 32, destaque: false
    }
  ];
  var SINAIS_EXEMPLO = [
    {
      id: "merc-mairoca", exemplo: false, prioridade: true, onde: "Salvador/BA",
      coleta: "17/12/2026",
      titulo: "Mairoca — loja no Corredor da Vitória + ceia natalina",
      resumo: "100% sem glúten/lactose, nutricionista à frente, 23 itens de Natal e delivery na Pituba.",
      posicionamento: "Confeitaria e alimentação saudável 100% sem glúten, sem lactose e livre de contaminação cruzada, liderada pela nutricionista Maira Medeiros.",
      mix: "Doces, bolos, biscoitos, pães, quiches, sanduíches, tortas salgadas, congelados e cardápio de ceia natalina (23 itens, panetones recheados e latas presenteáveis em vidro).",
      precos: "Preços não publicados nas matérias; posicionamento de vitrine nobre (Corredor da Vitória) e embalagens presenteáveis em vidro.",
      canais: "Loja física no Corredor da Vitória (inaugurada em mar/2025) com café/brunch/almoço + delivery oficial na Pituba.",
      forcas: "Autoridade de nutricionista na curadoria, produção livre de contaminação cruzada e linha natalina presenteável estruturada.",
      lacuna: "Foco em loja própria e varejo direto de alto custo fixo; a Gooki tem escala fabril em Stella Maris e modelo B2B validado em múltiplos bairros (NutriMaster Pituba, Barra e Alphaville).",
      nota: "Concorrente direto em Salvador/BA com nutricionista à frente, loja física no Corredor da Vitória, delivery na Pituba e cardápio natalino de 23 itens sem contaminação cruzada.",
      fontes: [
        { nome: "Farol da Bahia — Loja Corredor da Vitória (28/03/2025)", url: "https://www.faroldabahia.com.br/noticia/corredor-da-vitoria-ganha-nova-opcao-de-alimentacao-saudavel-com-inauguracao-da-primeira-loja-mairoca" },
        { nome: "Anota Bahia — Ceias sem glúten e sem lactose", url: "https://anotabahia.com/mairoca-apresenta-ceias-de-final-de-ano-sem-gluten-e-sem-lactose/" },
        { nome: "Anota Bahia — Posicionamento Mairoca", url: "https://anotabahia.com/confeitaria-em-salvador-traz-produtos-sem-gluten-lactose-e-acucar/" }
      ]
    },
    {
      id: "merc-natal-ssa", exemplo: false, prioridade: true, onde: "Salvador/BA",
      coleta: "17/12/2026",
      titulo: "Vitrine de Natal 2026 em Salvador sem opção inclusiva",
      resumo: "13 confeitarias no BN Hall (16/12/2026) de R$ 38 a R$ 229 — 0 sem glúten e sem leite.",
      posicionamento: "Levantamento editorial do Bahia Notícias (16/12/2026) reunindo 13 confeitarias artesanais de Salvador para encomendas de última hora de panetones e chocotones.",
      mix: "Panetones tradicionais, trufados, brownietones e cookietones (Tortarelli, Isola, Coffeetown, Almacen Pepe, CamuCaju, Le Lapin, Priscilla Diniz, Craquelatto, entre outras).",
      precos: "R$ 38 a R$ 229 (Tortarelli R$ 38–159,90; Isola R$ 100–120/500g; Coffeetown R$ 74,90–219; Almacen Pepe chocotone R$ 149,90/kg e pão doce diet R$ 209,90/kg; Le Lapin R$ 120–185).",
      canais: "WhatsApp, sites próprios e retirada em loja; encomendas fecham entre 20/12 e 21/12/2026.",
      forcas: "Presença na imprensa local e pedidos abertos até 20–21/12 com entrega rápida.",
      lacuna: "Nenhuma das 13 casas listadas anuncia panetone/chocotone 100% sem glúten, sem leite e sem açúcar refinado — janela imediata para a Gooki publicar o Chocotone 380g e comunicar no Instagram.",
      nota: "Em 16/12/2026 o BN Hall listou 13 casas de panetone artesanal em Salvador (R$ 38 a R$ 229), nenhuma 100% sem glúten, sem leite e sem açúcar refinado. Encomendas fecham em 20–21/12.",
      fontes: [
        { nome: "Bahia Notícias / BN Hall — Panetones Natal 2026 Salvador (16/12/2026)", url: "https://www.bahianoticias.com.br/bnhall/noticia/11548-deixou-para-a-ultima-hora-confira-locais-para-encomendar-panetones-para-o-natal-em-salvador" }
      ]
    },
    {
      id: "merc-caco", exemplo: false, prioridade: false, onde: "Salvador/BA",
      coleta: "17/12/2026",
      titulo: "Caco & Tal — B2B em shoppings de Salvador",
      resumo: "Sem glúten, sem lácteos e sem açúcar refinado; já distribui na Tea Shop e Mundo Verde.",
      posicionamento: "Confeitaria funcional autoral em Salvador (Rua Alexandre Gusmão, 50), sem glúten, sem lácteos e sem açúcar refinado, com foco em substituições da confeitaria clássica.",
      mix: "Tortas, banoffes, eclairs, brigadeiros com biomassa de banana e quiches salgados.",
      precos: "Preços não publicados na matéria; posicionamento premium funcional.",
      canais: "Modelo híbrido B2B + B2C: distribui para Tea Shop (Salvador Shopping), Mundo Verde (Shopping Barra) e Comeliê Fit (Feira de Santana), além de delivery e retirada (seg–sex, 9h–18h).",
      forcas: "Presença consolidada em pontos B2B estratégicos dentro de shoppings de Salvador.",
      lacuna: "Não atua com panificação diária (pães multigrãos/caseiros) nem opera aos sábados; a Gooki pode avançar sobre a lista de 18 parceiros B2B com giro diário de pães, pizzas e brownies.",
      nota: "Concorrente direto em Salvador que já atua no B2B dentro do Salvador Shopping (Tea Shop) e Shopping Barra (Mundo Verde), focado em doces funcionais e quiches.",
      fontes: [
        { nome: "Jornal Correio — Cinco confeitarias saudáveis em Salvador", url: "https://www.correio24horas.com.br/colunistas/vanessa-brunt/cinco-confeitarias-de-salvador-com-lanches-saudaveis-0824" }
      ]
    },
    {
      id: "merc-doce-eq", exemplo: false, prioridade: false, onde: "Salvador/BA",
      coleta: "17/12/2026",
      titulo: "Doce Equilíbrio — iFood + fatia a R$ 28,90",
      resumo: "Caminho das Árvores; zero lactose, sem trigo e sem açúcar refinado (Stevia/Taumatina).",
      posicionamento: "Doceria funcional idealizada pela nutricionista integrativa Lívia Moreira, voltada a diabéticos e intolerantes.",
      mix: "Bolos com farinha de amêndoas e arroz, doces funcionais com Stevia/Taumatina ou açúcar de coco/mascavo, tortas festivas e bolos caseiros.",
      precos: "Fatia de bolo funcional (zero lactose, sem trigo e sem açúcar refinado) publicada a R$ 28,90 no Jornal Correio.",
      canais: "Retirada no Caminho das Árvores (seg–sáb), iFood e delivery próprio via WhatsApp (encomendas com 48h).",
      forcas: "Canal ativo no iFood e autoridade de nutricionista integrativa com preço unitário firme.",
      lacuna: "Operação focada em doces sob encomenda (48h), sem panificação diária nem rede B2B; valida que o público de Salvador paga R$ 28,90 por uma fatia funcional bem posicionada.",
      nota: "Doceria funcional no Caminho das Árvores com presença no iFood e fatia de bolo zero lactose/trigo/açúcar refinado publicada a R$ 28,90.",
      fontes: [
        { nome: "Jornal Correio — Cinco confeitarias saudáveis em Salvador", url: "https://www.correio24horas.com.br/colunistas/vanessa-brunt/cinco-confeitarias-de-salvador-com-lanches-saudaveis-0824" }
      ]
    },
    {
      id: "merc-panetone-br", exemplo: false, prioridade: false, onde: "Nacional",
      coleta: "17/12/2026",
      titulo: "Benchmark nacional de panetones com restrição (2026)",
      resumo: "R$ 44,90 a R$ 119,90 (Mundo Verde, Belive, Di Mangiare, Biscoitê, Ofner e Schär).",
      posicionamento: "Referências nacionais avaliadas no Folha Prova (26/11/2026) e varejo online de panetones para dietas com restrição alimentar.",
      mix: "Panetones e chocotones 400g–500g com restrições de glúten, lactose e/ou sem açúcar refinado (incluindo fermentação natural da Schär, destaque em 10/12/2026).",
      precos: "Mundo Verde R$ 44,90 (400g) · Belive R$ 74,90 (420g sem glúten/lactose/açúcar refinado) · Di Mangiare R$ 74,95 (500g sem glúten/leite) · Biscoitê R$ 89,90 (400g) · Ofner R$ 119,90 (500g, favorito da degustação).",
      canais: "Redes próprias, empórios funcionais, Amazon BR e e-commerce nacional.",
      forcas: "Distribuição nacional e referência clara de preço e qualidade sensorial (umidade da massa e equilíbrio do chocolate foram os critérios decisivos no Folha Prova).",
      lacuna: "A maioria das grandes marcas corta só 1 ou 2 alergênicos ou perde umidade na massa; a Gooki reúne os três pilares (sem glúten, sem leite e sem açúcar refinado) com produção artesanal fresca em Salvador.",
      nota: "Preços nacionais de panetones com restrição em nov–dez/2026 vão de R$ 44,90 (Mundo Verde) a R$ 119,90 (Ofner), com Belive (420g) a R$ 74,90 e Di Mangiare (500g) a R$ 74,95.",
      fontes: [
        { nome: "Guia Folha — Degustação Panetones com restrição (26/11/2026)", url: "https://guia.folha.uol.com.br/guloseimas/2026/11/panetones-sem-acucar-ou-lactose-surpreendem-no-sabor-e-disfarcam-restricoes-em-degustacao.shtml" },
        { nome: "Empório Quatro Estrelas — Belive 420g (R$ 74,90)", url: "https://www.emporioquatroestrelas.com.br/products/panettone-zero-acucar-sem-gluten-e-lactose-com-frutas-cristalizadas-420g-belive17988-1" },
        { nome: "Amazon BR — Di Mangiare 500g (R$ 74,95)", url: "https://www.amazon.com.br/Panetone-500g-Sem-Gl%C3%BAten-Leite/dp/B0CM7WJBLP" },
        { nome: "Curitiba Honesta — Panettone Schär (10/12/2026)", url: "https://curitibahonesta.com.br/panettone-sem-gluten-e-sem-lactose-da-schar-e-elaborado-com-fermentacao-natural/" }
      ]
    },
    {
      id: "merc-freebakery", exemplo: false, prioridade: false, onde: "Nacional",
      coleta: "17/12/2026",
      titulo: "Free Bakery (POA) — modelo fábrica + página de revenda B2B",
      resumo: "Padaria inclusiva sem glúten e sem leite com captação ativa de lojistas no site.",
      posicionamento: "Padaria inclusiva livre de glúten e leite, com opções veganas, focada em segurança alimentar e inclusão à mesa.",
      mix: "Pães de sementes e farinhas integrais + confeitaria inclusiva.",
      precos: "Catálogo sob consulta no WhatsApp e canal dedicado a revendedores.",
      canais: "Loja física, tele-entrega e bloco dedicado no site para captação de lojistas (“É lojista e gostaria de revender nossos produtos?”).",
      forcas: "Transforma o próprio site institucional em funil de novos clientes B2B sem depender só de prospecção ativa.",
      lacuna: "Modelo fácil de replicar assim que gooki.com.br for destrancado: colocar botão “Quero revender Gooki” conectado ao portfólio e à tabela regressiva.",
      nota: "Referência nacional em padaria inclusiva sem glúten/leite que usa o site institucional para captar lojistas e revendedores B2B.",
      fontes: [
        { nome: "Site oficial Free Bakery", url: "https://freebakery.com.br/" }
      ]
    },
    {
      id: "merc-amoane-life", exemplo: false, prioridade: false, onde: "Nacional",
      coleta: "17/12/2026",
      titulo: "Amoane & Empório Life — narrativa de cozinha 100% dedicada",
      resumo: "Posicionamento claro: validade curta como prova de comida de verdade, sem conservantes.",
      posicionamento: "Referências paulistas em panificação artesanal 100% sem glúten (Amoane também sem leite e principais alergênicos; Empório Life com mais de 300 produtos próprios).",
      mix: "Pães artesanais (arroz integral, grão-de-bico, castanha de caju, linhaça dourada), congelados, kits festa e doces sem açúcar refinado.",
      precos: "Cardápio digital estruturado por momento de consumo (café, almoço, lanche, congelados e kits festa).",
      canais: "Loja física, cardápio online e encomendas organizadas por ocasião.",
      forcas: "Transformam o que parece limite (validade curta, ausência de conservantes) no principal argumento de confiança e valor percebido.",
      lacuna: "A Gooki pode adotar essa mesma clareza na home destrancada e nos Reels do @amo.gooki: cozinha dedicada + rótulo limpo + validade curta como sinônimo de frescor real.",
      nota: "Referências nacionais que usam a narrativa de cozinha 100% dedicada e validade curta sem conservantes para elevar percepção de valor.",
      fontes: [
        { nome: "Amoane — Padaria sem glúten e sem leite", url: "https://www.amoane.com.br/" },
        { nome: "Empório Life Gourmet — Padaria artesanal sem glúten", url: "https://www.emporiolifegourmet.com.br/" }
      ]
    }
  ];
  var NOME_SUG = {
    meta: "da meta de dezembro",
    caixa: "da conciliação de dezembro e do Omie",
    kit: "do kit mínimo de 23–30/12",
    preparo: "do modo de preparo da cliente NutriMaster",
    frentes: "das frentes e do projeto Ariane & Raquel",
    alertas: "dos alertas sinceros da equipe",
    teto: "do teto de produção e do funil de Natal",
    ofensiva: "da ofensiva relâmpago de Natal",
    grade: "da grade única de produção",
    medicao: "da medição após liberar o site",
    site: "do site trancado",
    natal: "de Natal da loja",
    hubnexxo: "dos vencimentos da HubNexxo",
    operacao: "da operação",
    b2b: "da lista de 18 parceiros B2B",
    redes: "das redes",
    cozinha: "do pão caseiro e brigadeiro de proteína"
  };
  var SUGESTOES = [
    {
      id: "meta",
      selo: "Urgente",
      nivel: "vermelho",
      eixos: ["Vendas"],
      swot: "Oportunidades",
      impacto: "Alto",
      esforco: "Baixo",
      titulo: "1. Fechar os R$ 3.801,91 que faltam da meta de R$ 36.000",
      resumo: "Responder os 3 clientes no WhatsApp, fechar encomendas de 23–24/12 e oferecer reposição pré-Réveillon.",
      dado: "Consenso Semanal de 23/12/2026 (Estrategista, Lucra Gooki, Cláudia, Digi): o faturamento B2B chegou a R$ 32.198,09 em 16 NFs válidas até 22/12, 89,4% da meta de R$ 36.000. Faltam R$ 3.801,91. De 18 a 22/12 foram 6 NFs somando R$ 6.660,54 (cliente NutriMaster Pituba, Barra e Alphaville + Poke Boss Pituba e Paseo Itaigara). Há entregas previstas em 23–24/12 e 3 clientes no WhatsApp aguardando retorno/Pix.",
      acao: "Responder os 3 clientes no WhatsApp, fechar e cobrar as encomendas de 23–24/12 e oferecer reposição pré-Réveillon para a cliente NutriMaster e o Poke Boss.",
      passo: "Responder hoje os 3 clientes no WhatsApp e confirmar as encomendas de 23–24/12.",
      especialista: "Estrategista · Lucra Gooki · Cláudia · Digi",
      medir: "Os R$ 3.801,91 restantes da meta cobertos por pedidos confirmados, encomendas de 23–24/12 fechadas e reposições pré-Réveillon oferecidas."
    },
    {
      id: "caixa",
      selo: "Urgente",
      nivel: "vermelho",
      eixos: ["Finanças"],
      swot: "Fraquezas",
      impacto: "Alto",
      esforco: "Baixo",
      titulo: "2. Fechar conciliação de dezembro e Contas a Receber no Omie",
      resumo: "Saldo de R$ 1.171,83 em 22/12, mesmo com R$ 32.198,09 faturados.",
      dado: "Consenso Semanal de 23/12/2026 (Lucra Gooki): no Banco Inter, de 01 a 22/12, as entradas foram R$ 25.786,22 e as saídas R$ 24.783,18, com saldo de R$ 1.171,83 em 22/12. Há pendências no Omie: diferença de R$ 762,27 de 30/11 e ajuste das NFs 264, 265 cancelada e 267. Não dá para misturar faturado com dinheiro recebido.",
      acao: "Confirmar os itens do Banco Inter, checar a diferença de R$ 762,27 de 30/11 e ajustar as NFs 264, 265 e 267 no Omie antes de janeiro.",
      passo: "Conferir hoje o extrato do Banco Inter e as pendências das NFs 264, 265 e 267 no Omie.",
      especialista: "Lucra Gooki",
      medir: "Conciliação de dezembro fechada, diferença de R$ 762,27 de 30/11 conferida e NFs 264, 265 e 267 ajustadas no Omie."
    },
    {
      id: "kit",
      selo: "Prioridade",
      nivel: "amarelo",
      eixos: ["Digital"],
      swot: "Fraquezas",
      impacto: "Alto",
      esforco: "Baixo",
      titulo: "3. Evitar apagão de 23–30/12 no @amo.gooki com kit mínimo",
      resumo: "2–3 conteúdos leves de Natal e Réveillon, com CTA para WhatsApp e registro das entregas.",
      dado: "Consenso Semanal de 23/12/2026 (Digi, Estrategista): no @amo.gooki, de 16 a 22/12, foram 4.141 seguidores (+8), 4.385 views, 2.020 de alcance diário somado e 8 conteúdos (2 Reels, 6 Stories, 0 feed). No @arianefaleiro: 573 seguidores (+5), 3.680 views, 753 de alcance diário somado e 0 conteúdos. As duas marcas estão com 0 posts agendados de 23 a 30/12. O Estadão Paladar (20/12) valorizou massa úmida e acabamento na degustação às cegas de panetones inclusivos (R$ 49,90 a R$ 280).",
      acao: "Preparar 2–3 conteúdos leves (Natal/agradecimento + Réveillon com CTA para WhatsApp) destacando massa úmida e acabamento sem glúten, sem leite e sem açúcar refinado, e registrar fotos e vídeos curtos das entregas de Natal.",
      passo: "Montar o kit mínimo de 2–3 conteúdos e separar o registro das entregas de Natal.",
      especialista: "Digi · Estrategista",
      medir: "2–3 conteúdos leves publicados ou agendados de 23 a 30/12 no @amo.gooki, com CTA para WhatsApp e registro das entregas de Natal."
    },
    {
      id: "preparo",
      selo: "Prioridade",
      nivel: "amarelo",
      eixos: ["Operação"],
      swot: "Ameaças",
      impacto: "Alto",
      esforco: "Baixo",
      titulo: "4. Concluir modo de preparo da cliente NutriMaster e destravar operação",
      resumo: "Encerrar o card vencido em 21/12 e adotar em janeiro o checklist de 4 campos.",
      dado: "Consenso Semanal de 23/12/2026 (Cláudia, Estrategista): no Trello há 9 cards em \"Esta semana\", e o card \"Atualizar modo de preparo dos produtos da Nutrimaster\" venceu em 21/12. Há gargalo no fluxo WhatsApp → Painel de Pedidos e 3 clientes no WhatsApp aguardando retorno/Pix. Entregas previstas em 23–24/12.",
      acao: "Encerrar o card vencido em 21/12 para a cliente NutriMaster e adotar em janeiro um checklist único de 4 campos (itens, entrega, pagamento, painel) no fluxo WhatsApp → Painel de Pedidos.",
      passo: "Concluir o modo de preparo da cliente NutriMaster e anotar o checklist de 4 campos para janeiro.",
      especialista: "Cláudia · Estrategista",
      medir: "Card do modo de preparo da cliente NutriMaster concluído e checklist de 4 campos definido para janeiro."
    },
    {
      id: "frentes",
      selo: "Oportuno",
      nivel: "verde",
      eixos: ["Operação"],
      swot: "Fraquezas",
      impacto: "Médio",
      esforco: "Baixo",
      titulo: "5. Simplificar frentes agora e retomar Ariane & Raquel em janeiro",
      resumo: "Não abrir frente nova na última semana do ano; pente-fino de 15 min na virada.",
      dado: "Consenso Semanal de 23/12/2026 (Estrategista, Cláudia): Projetos Ariane & Raquel e Sistema Gooki estão sem movimento desde 16/12. Há 9 cards em \"Esta semana\" no Trello. A saturação de frentes compete com as entregas de 23–24/12 e com o caixa apertado.",
      acao: "Não abrir frente nova na última semana do ano; fazer pente-fino de 15 min nos cards sem prazo do Trello na virada e priorizar em janeiro o projeto Ariane & Raquel, que libera o tempo da Ariane.",
      passo: "Segurar frentes novas até a virada e marcar o pente-fino de 15 min no Trello.",
      especialista: "Estrategista · Cláudia",
      medir: "Nenhuma frente nova aberta até a virada, pente-fino de 15 min feito e projeto Ariane & Raquel priorizado em janeiro."
    },
    {
      id: "alertas",
      selo: "Alertas sinceros da equipe",
      nivel: "amarelo",
      eixos: ["Vendas", "Operação", "Finanças", "Digital"],
      swot: "Ameaças",
      impacto: "Alto",
      esforco: "—",
      alerta: true,
      titulo: "Alertas sinceros da equipe (23/12)",
      resumo: "4 avisos: meta a R$ 3.801,91, caixa em R$ 1.171,83, agenda vazia e card da cliente NutriMaster vencido.",
      dado: "1. Faltam R$ 3.801,91 da meta de R$ 36.000, com 3 clientes no WhatsApp aguardando retorno/Pix e entregas previstas em 23–24/12 (Estrategista, Lucra Gooki, Cláudia, Digi). 2. Saldo de R$ 1.171,83 em 22/12 mesmo com R$ 32.198,09 faturados; conciliação e Omie ainda pendentes, inclusive a diferença de R$ 762,27 de 30/11 (Lucra Gooki). 3. 0 posts agendados de 23 a 30/12 no @amo.gooki e no @arianefaleiro (Digi). 4. Card do modo de preparo da cliente NutriMaster vencido em 21/12, com Projetos Ariane & Raquel e Sistema Gooki parados desde 16/12 (Cláudia). Mercado: Estadão Paladar (20/12) valorizou massa úmida e acabamento; em Salvador, Mairoca e a vitrine de Natal seguem ativos; 0 sinais em sinais.gooki.com.br.",
      acao: "Resolver primeiro os dois itens Urgentes: fechar a meta restante e a conciliação de dezembro antes de janeiro.",
      passo: "Rever estes alertas no consenso semanal da equipe, às quartas-feiras.",
      especialista: "Estrategista · Lucra Gooki · Digi · Cláudia",
      medir: "Alertas resolvidos ou reavaliados na próxima rodada de consenso."
    }
  ];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function corta(s, n) { s = String(s || "").trim(); return s.length > n ? s.slice(0, n) : s; }
  function clonar(o) { return JSON.parse(JSON.stringify(o)); }
  function agoraIso() { return new Date().toISOString(); }
  function moeda(n) {
    if (n == null || n === "" || !isFinite(Number(n))) return "A preencher";
    var v = Math.round(Number(n) * 100) / 100, neg = v < 0, cents, inteiro, s;
    v = Math.abs(v);
    inteiro = Math.floor(v + 1e-8);
    cents = Math.round((v - inteiro) * 100);
    if (cents === 100) { inteiro += 1; cents = 0; }
    s = String(inteiro).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (neg ? "-" : "") + "R$ " + s + "," + (cents < 10 ? "0" : "") + cents;
  }
  function parseValor(s) {
    s = String(s == null ? "" : s).trim().replace(/\s/g, "").replace(/^R\$/i, "");
    if (!s) return null;
    if (s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    var n = Number(s);
    if (!isFinite(n) || n < 0) return null;
    return Math.round(n * 100) / 100;
  }
  function numeroOuNull(v) {
    if (v == null || v === "") return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }
  function dataOk(s) { return /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(String(s || "").trim()); }
  function vazio() {
    return {
      decisoes: {}, novas: [], receitas: {}, nfs: [],
      financeiro: { competencia: null, caixa: null, quando: null },
      contasPagas: {}, contasNovas: [], redes: {}, sinais: [], enviados: {}, atividades: []
    };
  }
  function marcaPermitida(id) { return !!MARCAS[String(id || "")]; }
  function normalizar(j) {
    var b = vazio(), i, k;
    if (!j || typeof j !== "object") return b;
    if (j.decisoes && typeof j.decisoes === "object") b.decisoes = j.decisoes;
    if (Array.isArray(j.novas)) b.novas = j.novas;
    if (j.receitas && typeof j.receitas === "object") b.receitas = j.receitas;
    if (Array.isArray(j.nfs)) b.nfs = j.nfs;
    if (j.financeiro && typeof j.financeiro === "object") {
      b.financeiro.competencia = numeroOuNull(j.financeiro.competencia);
      b.financeiro.caixa = numeroOuNull(j.financeiro.caixa);
      b.financeiro.quando = j.financeiro.quando || null;
    }
    if (j.contasPagas && typeof j.contasPagas === "object") b.contasPagas = j.contasPagas;
    if (Array.isArray(j.contasNovas)) b.contasNovas = j.contasNovas;
    if (j.redes && typeof j.redes === "object") {
      for (k in j.redes) if (Object.prototype.hasOwnProperty.call(j.redes, k) && marcaPermitida(k)) b.redes[k] = j.redes[k];
    }
    if (Array.isArray(j.sinais)) b.sinais = j.sinais;
    if (j.enviados && typeof j.enviados === "object") b.enviados = j.enviados;
    if (Array.isArray(j.atividades)) b.atividades = j.atividades.slice(0, 40);
    return b;
  }
  function lerStore(storage) {
    try { return normalizar(JSON.parse(storage.getItem(STORE_KEY) || "null")); }
    catch (e) { return vazio(); }
  }
  function salvarStore(storage, store, evento) {
    var limpo = normalizar(store);
    try { storage.setItem(STORE_KEY, JSON.stringify(limpo)); } catch (e) {}
    var hook = root.GOOKI_SYNC_PLANILHA;
    if (typeof hook === "function") {
      try { hook(evento || { tipo: "comando", quando: agoraIso(), resumo: "Atualizou o centro de comando" }); } catch (e2) {}
    }
    return limpo;
  }
  function atividade(store, area, texto) {
    var next = clonar(store);
    next.atividades = [{ quando: agoraIso(), area: area, texto: texto }].concat(next.atividades || []).slice(0, 40);
    return next;
  }
  function marcaOficial(entrada) {
    var id = String(entrada && (entrada.id || entrada.blogId || entrada) || "");
    return MARCAS[id] ? clonar(MARCAS[id]) : null;
  }
  function filtrarMarcas(lista) {
    var out = [], i, m;
    for (i = 0; i < (lista || []).length; i++) {
      m = marcaOficial(lista[i]);
      if (m && !out.some(function (x) { return x.id === m.id; })) out.push(m);
    }
    return out;
  }
  function marcasOficiais() { return ORDEM_MARCAS.map(function (id) { return clonar(MARCAS[id]); }); }

  function textoOperacao(est, ped) {
    var partes = [], baixo = est ? est.baixo : null, atencao = est ? est.atencao : null, abertos = ped ? ped.abertos : null, nivel;
    if (!est && !ped) {
      return { resumo: "Ainda buscando o estoque e os pedidos.", dado: "A preencher quando o App Gooki responder.", nivel: "amarelo" };
    }
    if (!est) partes.push("o estoque não respondeu agora");
    else if (!baixo && !atencao) partes.push("nenhum item acabando ou em atenção");
    else {
      partes.push(baixo + (baixo === 1 ? " item acabando" : " itens acabando") + (atencao ? " e " + atencao + (atencao === 1 ? " em atenção" : " em atenção") : ""));
    }
    if (!ped) partes.push("os pedidos NutriMaster não responderam agora");
    else if (!abertos) partes.push("nenhum pedido NutriMaster aberto");
    else partes.push(abertos + (abertos === 1 ? " pedido NutriMaster aberto" : " pedidos NutriMaster abertos"));
    nivel = (baixo > 0 || abertos > 0) ? "amarelo" : (!est || !ped ? "amarelo" : "verde");
    return {
      resumo: partes.join(" · "),
      dado: "Leitura ao vivo do App Gooki: " + partes.join("; ") + ". Entram Pituba, Barra e Alphaville, lojas da cliente NutriMaster.",
      nivel: nivel
    };
  }
  function montarSugestoes(store, est, ped) {
    var base = SUGESTOES.map(function (s) { return clonar(s); }), i, s, d, extra, op;
    store = normalizar(store);
    for (i = 0; i < base.length; i++) {
      s = base[i];
      if (s.dinamico) {
        op = textoOperacao(est, ped);
        s.resumo = op.resumo;
        s.dado = op.dado;
        s.nivel = op.nivel;
        s.selo = op.nivel === "verde" ? "No ritmo" : "Atenção";
      }
      d = store.decisoes[s.id];
      s.status = d && d.status ? d.status : "pendente";
      s.quando = d && d.quando ? d.quando : null;
    }
    extra = store.novas || [];
    for (i = 0; i < extra.length; i++) {
      s = clonar(extra[i]);
      if (!s || !s.id) continue;
      d = store.decisoes[s.id];
      s.status = d && d.status ? d.status : (s.status || "pendente");
      s.nivel = s.nivel || "amarelo";
      s.swot = s.swot || "Oportunidades";
      s.eixos = s.eixos && s.eixos.length ? s.eixos : ["Vendas"];
      s.selo = s.selo || (s.nivel === "vermelho" ? "Urgente" : s.nivel === "verde" ? "Oportunidade" : "Atenção");
      base.push(s);
    }
    return base;
  }
  function acharSugestao(lista, id) {
    var i;
    for (i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    return null;
  }
  function filtrarSugestoes(lista, filtro) {
    filtro = filtro || {};
    return (lista || []).filter(function (s) {
      if (filtro.status && filtro.status !== "todas" && s.status !== filtro.status) return false;
      if (filtro.eixo && filtro.eixo !== "todos" && (s.eixos || []).indexOf(filtro.eixo) < 0) return false;
      if (filtro.swot && filtro.swot !== "todas" && s.swot !== filtro.swot) return false;
      return true;
    });
  }
  function semaforo(lista) {
    var rank = { verde: 0, amarelo: 1, vermelho: 2 };
    return EIXOS.map(function (eixo) {
      var nivel = "verde", n = 0, i, s;
      for (i = 0; i < lista.length; i++) {
        s = lista[i];
        if (s.status !== "pendente") continue;
        if ((s.eixos || []).indexOf(eixo) < 0) continue;
        n++;
        if (rank[s.nivel] > rank[nivel]) nivel = s.nivel;
      }
      return { eixo: eixo, nivel: nivel, pendentes: n };
    });
  }
  function pulsosSugestao(visiveis) {
    return (visiveis || []).filter(function (s) { return s.nivel === "vermelho" && s.status === "pendente"; }).slice(0, 2).map(function (s) { return s.id; });
  }
  function registrarDecisao(store, sugestao, status) {
    var next = clonar(normalizar(store)), id = sugestao.id, verbos;
    if (["aprovada", "adiada", "descartada", "pendente"].indexOf(status) < 0) return next;
    next.decisoes[id] = { status: status, quando: agoraIso() };
    verbos = { aprovada: "Aprovou", adiada: "Adiou", descartada: "Descartou", pendente: "Devolveu para pendentes" };
    return atividade(next, "sugestao", verbos[status] + " a sugestão " + (sugestao.titulo || "em aberto") + ".");
  }
  function novaSugestao(store, campos) {
    var titulo = corta(campos.titulo, 120), dado = corta(campos.dado, 600), acao = corta(campos.acao, 400);
    var eixo = EIXOS.indexOf(campos.eixo) >= 0 ? campos.eixo : "";
    var swot = SWOTS.indexOf(campos.swot) >= 0 ? campos.swot : "";
    var nivel = { vermelho: 1, amarelo: 1, verde: 1 }[campos.nivel] ? campos.nivel : "";
    var esp = ESPECIALISTAS.indexOf(campos.especialista) >= 0 ? campos.especialista : "";
    if (!titulo || !dado || !acao || !eixo || !swot || !nivel || !esp) {
      return { ok: false, erro: "Preencha título, eixo, SWOT, prioridade, dado, ação e especialista.", store: normalizar(store) };
    }
    var next = clonar(normalizar(store));
    var item = {
      id: "nova-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      titulo: titulo, resumo: corta(campos.resumo, 160) || titulo,
      dado: dado, acao: acao, especialista: esp, medir: corta(campos.medir, 300) || "A Ariane revê esta sugestão na aba e decide de novo.",
      eixos: [eixo], swot: swot, nivel: nivel,
      selo: nivel === "vermelho" ? "Urgente" : nivel === "verde" ? "Oportunidade" : "Atenção",
      origem: "ariane"
    };
    next.novas = next.novas.concat([item]);
    next = atividade(next, "sugestao", "Registrou a sugestão “" + titulo + "”.");
    return { ok: true, store: next, item: item };
  }
  function receitaPorId(id) {
    var i;
    for (i = 0; i < RECEITAS.length; i++) if (RECEITAS[i].id === id) return RECEITAS[i];
    return null;
  }
  function versoesDe(store, id) {
    var lista = normalizar(store).receitas[id];
    return Array.isArray(lista) ? lista : [];
  }
  function registrarVersao(store, id, campos) {
    var rec = receitaPorId(id), versao = corta(campos.versao, 40), nota = corta(campos.nota, 400), data = corta(campos.data, 20);
    if (!rec) return { ok: false, erro: "Ficha não encontrada.", store: normalizar(store) };
    if (!versao || !nota || !dataOk(data)) return { ok: false, erro: "Preencha a versão, o que mudou e a data (dia/mês/ano).", store: normalizar(store) };
    var next = clonar(normalizar(store));
    var item = { versao: versao, nota: nota, data: data, quando: agoraIso() };
    next.receitas[id] = (next.receitas[id] || []).concat([item]);
    next = atividade(next, "operacional", "Registrou a versão " + versao + " de " + rec.nome + ".");
    return { ok: true, store: next, item: item };
  }
  function filtrarNFs(nfs, filtro) {
    return (nfs || []).filter(function (n) {
      if (filtro === "geradas") return n.status === "gerada";
      if (filtro === "enviadas") return n.status === "enviada";
      if (filtro === "pendentes") return n.status === "pendente" || n.status === "cancelada";
      return true;
    });
  }
  function registrarNF(store, campos) {
    var numero = corta(campos.numero, 40), cliente = corta(campos.cliente, 120), data = corta(campos.data, 20);
    var status = String(campos.status || ""), valor = parseValor(campos.valor);
    if (!numero || !cliente || !dataOk(data) || valor == null) {
      return { ok: false, erro: "Preencha número, cliente, valor e data (dia/mês/ano).", store: normalizar(store) };
    }
    if (["gerada", "enviada", "pendente", "cancelada"].indexOf(status) < 0) {
      return { ok: false, erro: "Escolha a situação da nota.", store: normalizar(store) };
    }
    var next = clonar(normalizar(store));
    var nf = {
      id: "nf-" + Date.now().toString(36), numero: numero, cliente: cliente, valor: valor, data: data, status: status,
      link: corta(campos.link, 300), obs: corta(campos.obs, 400), quando: agoraIso()
    };
    next.nfs = next.nfs.concat([nf]);
    next = atividade(next, "financeira", "Registrou a nota " + numero + " de " + cliente + ".");
    return { ok: true, store: next, nf: nf };
  }
  function medidor(store) {
    var f = normalizar(store).financeiro;
    return { alvo: META, competencia: f.competencia, caixa: f.caixa, quando: f.quando };
  }
  function atualizarValores(store, campos) {
    var comp = parseValor(campos.competencia), caixa = parseValor(campos.caixa);
    if (comp == null || caixa == null) return { ok: false, erro: "Preencha os dois valores. Use 0 só se o mês estiver realmente zerado.", store: normalizar(store) };
    var next = clonar(normalizar(store));
    next.financeiro = { competencia: comp, caixa: caixa, quando: agoraIso() };
    next = atividade(next, "financeira", "Atualizou os valores do mês: competência " + moeda(comp) + " e caixa " + moeda(caixa) + ".");
    return { ok: true, store: next };
  }
  function contasVisiveis(store) {
    store = normalizar(store);
    var lista = CONTAS_BASE.map(function (c) { return clonar(c); }).concat(store.contasNovas || []);
    return lista.map(function (c) {
      var p = store.contasPagas[c.id];
      c.pago = !!(p && p.pago);
      c.pagoEm = p && p.quando ? p.quando : null;
      return c;
    });
  }
  function marcarConta(store, id, pago) {
    var lista = contasVisiveis(store), c = null, i, next;
    for (i = 0; i < lista.length; i++) if (lista[i].id === id) c = lista[i];
    if (!c) return { ok: false, erro: "Conta não encontrada.", store: normalizar(store) };
    next = clonar(normalizar(store));
    next.contasPagas[id] = { pago: !!pago, quando: agoraIso() };
    next = atividade(next, "financeira", (pago ? "Marcou como paga a conta " : "Reabriu a conta ") + c.nome + ".");
    return { ok: true, store: next };
  }
  function novaConta(store, campos) {
    var nome = corta(campos.nome, 120), venc = corta(campos.vencimento, 20), obs = corta(campos.obs, 300);
    var valor = String(campos.valor || "").trim() ? parseValor(campos.valor) : null;
    if (!nome || !dataOk(venc)) return { ok: false, erro: "Preencha o nome e o vencimento (dia/mês/ano).", store: normalizar(store) };
    if (String(campos.valor || "").trim() && valor == null) return { ok: false, erro: "O valor não ficou claro. Deixe em branco se ainda não souber.", store: normalizar(store) };
    var next = clonar(normalizar(store));
    var item = { id: "conta-" + Date.now().toString(36), nome: nome, vencimento: venc, obs: obs, valor: valor, origem: "Anotação" };
    next.contasNovas = next.contasNovas.concat([item]);
    next = atividade(next, "financeira", "Adicionou o boleto " + nome + ".");
    return { ok: true, store: next, item: item };
  }
  function metricasDe(store, id) {
    if (!marcaPermitida(id)) return null;
    var m = normalizar(store).redes[String(id)];
    return m || null;
  }
  function salvarMetricas(store, id, campos) {
    if (!marcaPermitida(id)) return { ok: false, erro: "Esta marca não entra no painel.", store: normalizar(store) };
    var alcance = corta(campos.alcance, 40), seguidores = corta(campos.seguidores, 40), cliques = corta(campos.cliques, 80), nota = corta(campos.nota, 300);
    if (!alcance && !seguidores && !cliques && !nota) return { ok: false, erro: "Anote ao menos um número ou uma observação.", store: normalizar(store) };
    var next = clonar(normalizar(store));
    next.redes[String(id)] = { alcance: alcance, seguidores: seguidores, cliques: cliques, nota: nota, quando: agoraIso() };
    next = atividade(next, "redes", "Anotou as métricas da semana de " + MARCAS[id].nome + ".");
    return { ok: true, store: next };
  }
  function sinaisExemplo() { return SINAIS_EXEMPLO.map(function (s) { return clonar(s); }); }
  function registrarSinal(store, campos) {
    var titulo = corta(campos.titulo, 140), onde = campos.onde === "Nacional" ? "Nacional" : (campos.onde === "Salvador/BA" ? "Salvador/BA" : "");
    var nota = corta(campos.nota, 500);
    if (!titulo || !onde || !nota) return { ok: false, erro: "Preencha o sinal, o lugar e a anotação.", store: normalizar(store) };
    var next = clonar(normalizar(store));
    var item = { id: "anot-" + Date.now().toString(36), exemplo: false, titulo: titulo, onde: onde, nota: nota, quando: agoraIso() };
    next.sinais = next.sinais.concat([item]);
    next = atividade(next, "mercado", "Registrou um sinal de mercado: " + titulo + ".");
    return { ok: true, store: next, item: item };
  }
  function enviarParaSugestoes(store, sinal) {
    var next = clonar(normalizar(store)), idSug = "do-" + sinal.id;
    if (next.enviados[sinal.id] || next.novas.some(function (s) { return s.id === idSug; })) return { ok: true, ja: true, store: next };
    next.novas = next.novas.concat([{
      id: idSug,
      titulo: (sinal.exemplo ? "Exemplo · " : "") + sinal.titulo,
      resumo: sinal.onde + (sinal.exemplo ? " · ainda é exemplo" : " · anotação da equipe"),
      dado: sinal.nota,
      acao: "Confirmar se este sinal procede antes de mudar produção ou comunicação.",
      especialista: "Estrategista",
      medir: "A sugestão aparece em Sugestões estratégicas para aprovar, adiar ou descartar.",
      eixos: ["Vendas"], swot: "Oportunidades", nivel: "verde", selo: "Oportunidade",
      exemplo: !!sinal.exemplo, origem: "mercado"
    }]);
    next.enviados[sinal.id] = idSug;
    next = atividade(next, "mercado", "Enviou para Sugestões estratégicas: " + sinal.titulo + ".");
    return { ok: true, ja: false, store: next, id: idSug };
  }
  function nomeSugestao(id) {
    if (NOME_SUG[id]) return NOME_SUG[id];
    if (String(id).indexOf("do-") === 0) return "vinda do mercado";
    if (String(id).indexOf("nova-") === 0) return "criada neste celular";
    return "em aberto";
  }
  function rotuloExtra(id) {
    var p, verbos, marcasNome = { gooki: "Gooki", arianefaleiro: "@arianefaleiro" };
    if (!id) return "";
    if (id === "aba:geral") return "Abriu a aba Geral";
    if (id === "aba:sugestoes") return "Abriu a aba Sugestões estratégicas";
    if (id === "aba:operacao") return "Abriu a aba Operacional e financeiro";
    if (id === "aba:redes") return "Abriu a aba Redes sociais";
    if (id === "aba:mercado") return "Abriu a aba Mercado e tendências";
    if (id.indexOf("swot:") === 0) return "Abriu a leitura SWOT de " + id.slice(5);
    if (id.indexOf("sugestao:") === 0) return "Abriu a sugestão " + nomeSugestao(id.slice(9));
    if (id.indexOf("decisao:") === 0) {
      p = id.split(":");
      verbos = { aprovada: "Aprovou", adiada: "Adiou", descartada: "Descartou", pendente: "Devolveu para pendentes" };
      return (verbos[p[1]] || "Registrou") + " a sugestão " + nomeSugestao(p[2] || "");
    }
    if (id === "fluxo:pedidos") return "Abriu o passo Pedidos";
    if (id === "fluxo:producao") return "Abriu o passo Produção";
    if (id === "fluxo:estoque") return "Abriu o passo Estoque e lote";
    if (id === "fluxo:etiquetas") return "Abriu o passo Etiquetas";
    if (id === "fluxo:entregas") return "Abriu o passo Entregas";
    if (id === "fluxo:historico") return "Abriu o passo Histórico";
    if (id === "receita:pao") return "Abriu a ficha Pão Multigrãos sem açúcar refinado";
    if (id === "receita:brownie") return "Abriu a ficha Brownie Funcional sem açúcar refinado";
    if (id === "receita:higiene") return "Abriu o POP Higienização";
    if (id === "salvou-versao") return "Registrou uma versão de ficha";
    if (id === "financeiro:valores") return "Abriu os valores do mês";
    if (id === "salvou-valores") return "Atualizou os valores do mês";
    if (id === "contas:hub") return "Abriu as contas da HubNexxo";
    if (id === "pagou-conta") return "Marcou uma conta como paga";
    if (id === "reabriu-conta") return "Reabriu uma conta";
    if (id === "nova-conta") return "Abriu um boleto novo";
    if (id === "salvou-conta") return "Registrou um boleto";
    if (id === "nf:lista") return "Abriu o histórico de notas";
    if (id === "nova-nf") return "Abriu o registro de nota";
    if (id === "salvou-nf") return "Registrou uma nota";
    if (id === "marca:gooki") return "Trocou para a marca Gooki";
    if (id === "marca:arianefaleiro") return "Trocou para @arianefaleiro";
    if (id === "redes:metricas") return "Abriu as métricas da semana";
    if (id === "salvou-metricas") return "Anotou as métricas da semana";
    if (id === "nova-sugestao") return "Abriu uma sugestão nova";
    if (id === "salvou-sugestao") return "Registrou uma sugestão nova";
    if (id.indexOf("sinal:") === 0) return "Abriu um sinal de mercado";
    if (id === "enviou-sinal") return "Enviou um sinal para Sugestões";
    if (id === "novo-sinal") return "Abriu um sinal de mercado novo";
    if (id === "salvou-sinal") return "Registrou um sinal de mercado";
    if (id === "sub:operacional") return "Abriu a parte operacional";
    if (id === "sub:financeiro") return "Abriu a parte financeira";
    if (id === "sub:nfs") return "Abriu o histórico de notas";
    if (id === "trilha:operacional") return "Abriu a trilha operacional";
    if (id === "trilha:financeira") return "Abriu a trilha financeira";
    if (marcasNome[id]) return marcasNome[id];
    return "";
  }

  function ctxDe(ctx) {
    ctx = ctx || {};
    return {
      store: normalizar(ctx.store || vazio()),
      eixo: ctx.eixo || "todos",
      swot: ctx.swot || "todas",
      status: ctx.status || "pendente",
      sub: ctx.sub || "operacional",
      pc: ctx.pc || null,
      nfFiltro: ctx.nfFiltro || "geradas",
      nfBusca: String(ctx.nfBusca || ""),
      nfCliente: ctx.nfCliente || "todas",
      marca: marcaPermitida(ctx.marca) ? String(ctx.marca) : "9014316",
      estoque: ctx.estoque || null,
      pedidos: ctx.pedidos || null,
      estoqueErro: ctx.estoqueErro || "",
      nmErro: ctx.nmErro || "",
      sinaisRemotos: Array.isArray(ctx.sinaisRemotos) ? ctx.sinaisRemotos : [],
      sinaisErro: ctx.sinaisErro || "",
      links: ctx.links || { nm: "", estoque: "", pedidos: "" }
    };
  }
  function chip(acao, qual, texto, on, grupo) {
    return '<button type="button" class="chip' + (on ? " on" : "") + '" data-act="' + acao + '" data-qual="' + esc(qual) + '" role="tab" aria-selected="' + (on ? "true" : "false") + '">' + texto + "</button>";
  }
  function htmlAbas(ativa) {
    var itens = [["geral", "Geral"], ["sugestoes", "Sugestões"], ["operacao", "Operacional"], ["redes", "Redes"], ["mercado", "Mercado"]];
    return itens.map(function (it) {
      var on = ativa === it[0];
      return '<button type="button" class="aba' + (on ? " on" : "") + '" data-act="aba" data-qual="' + it[0] + '" role="tab" aria-selected="' + (on ? "true" : "false") + '">' + it[1] + "</button>";
    }).join("");
  }
  function htmlSemaforo(sem, eixoAtual) {
    return '<div class="semaf" role="group" aria-label="Semáforo">' + sem.map(function (s) {
      var on = eixoAtual === s.eixo ? " on" : "";
      return '<button type="button" class="sem nv-' + s.nivel + on + '" data-act="filtro-eixo" data-qual="' + esc(s.eixo) + '"><b>' + esc(s.eixo) + "</b><span>" + s.pendentes + (s.pendentes === 1 ? " pendente" : " pendentes") + "</span></button>";
    }).join("") + "</div>";
  }
  function acharSwot(id) {
    var i;
    for (i = 0; i < SWOT_EQUIPE.length; i++) if (SWOT_EQUIPE[i].id === id) return SWOT_EQUIPE[i];
    return null;
  }
  function htmlSwotResumo() {
    var h = '<div class="swot-grid" aria-label="SWOT sintético da equipe">';
    SWOT_EQUIPE.forEach(function (q) {
      h += '<button type="button" class="swot-card nv-' + esc(q.nivel) + '" data-act="swot" data-qual="' + esc(q.id) + '">';
      h += '<span class="swot-tt">' + esc(q.nome) + '</span>';
      h += '<span class="swot-sub">' + esc(q.resumo) + '</span>';
      h += '</button>';
    });
    return h + '</div>';
  }
  function htmlPopupSwot(q) {
    if (!q) return '<p class="aviso-bloco">Leitura SWOT não encontrada.</p>';
    var h = '<p class="lead">SWOT · ' + esc(q.nome) + ' · ' + esc(q.dono) + '</p>';
    h += '<p class="nota">' + esc(CONSENSO_ATUALIZADO) + '</p>';
    h += '<ul class="swot-lista">';
    (q.pontos || []).forEach(function (p) { h += '<li>' + esc(p) + '</li>'; });
    h += '</ul>';
    return h;
  }
  function htmlSugestoes(ctx) {
    var lista = montarSugestoes(ctx.store, ctx.estoque, ctx.pedidos);
    var vis = filtrarSugestoes(lista, { status: ctx.status, eixo: ctx.eixo, swot: ctx.swot });
    var pulsa = pulsosSugestao(vis), h = "", i, s;
    h += '<section><h2>Sugestões estratégicas</h2>';
    h += '<p class="radar-tag">' + esc(CONSENSO_ATUALIZADO) + '</p>';
    h += '<p class="nota">Toque na SWOT ou num card para abrir os dados completos. A decisão fica neste celular.</p>';
    h += htmlSwotResumo();
    h += htmlSemaforo(semaforo(lista), ctx.eixo);
    h += '<div class="chips" role="tablist" aria-label="Eixo">';
    h += chip("filtro-eixo", "todos", "Todos os eixos", ctx.eixo === "todos");
    EIXOS.forEach(function (e) { h += chip("filtro-eixo", e, esc(e), ctx.eixo === e); });
    h += '</div><div class="chips" role="tablist" aria-label="SWOT">';
    h += chip("filtro-swot", "todas", "Toda a SWOT", ctx.swot === "todas");
    SWOTS.forEach(function (e) { h += chip("filtro-swot", e, esc(e), ctx.swot === e); });
    h += '</div><div class="chips" role="tablist" aria-label="Decisão">';
    [["pendente", "Pendentes"], ["aprovada", "Aprovadas"], ["adiada", "Adiadas"], ["descartada", "Descartadas"]].forEach(function (p) {
      h += chip("filtro-status", p[0], p[1], ctx.status === p[0]);
    });
    h += '</div><div class="grade">';
    if (!vis.length) h += '<p class="aviso-bloco">Nada neste recorte. Forças e o que ainda não foi lido ficam a preencher.</p>';
    for (i = 0; i < vis.length; i++) {
      s = vis[i];
      h += '<button type="button" class="scard nv-' + esc(s.nivel) + '" data-act="abrir-sug" data-id="' + esc(s.id) + '">';
      h += '<span class="tt">' + (pulsa.indexOf(s.id) >= 0 ? '<span class="ponto-alerta pulso" aria-hidden="true"></span>' : "") + esc(s.titulo) + "</span>";
      h += '<span class="selo swot">' + esc(s.swot) + "</span>";
      h += '<span class="sub">' + esc(s.resumo || s.selo) + "</span></button>";
    }
    h += '</div><div class="row" style="justify-content:flex-start"><button type="button" class="pill pri" data-act="nova-sug">+ Nova sugestão</button></div></section>';
    return h;
  }
  function htmlPopupSugestao(s) {
    var h = '<p class="lead">' + esc(s.selo) + " · " + esc((s.eixos || []).join(" / ")) + "</p>";
    h += '<p class="obs">' + esc(s.dado) + "</p>";
    if (s.impacto || s.esforco) h += '<div class="lin"><span>Impacto · Esforço</span><b>' + esc((s.impacto || "—") + " · " + (s.esforco || "—")) + "</b></div>";
    h += '<div class="lin"><span>Ação recomendada</span><b>' + esc(s.acao) + "</b></div>";
    if (s.passo) h += '<div class="lin"><span>Próximo passo</span><b>' + esc(s.passo) + "</b></div>";
    h += '<div class="lin"><span>Especialista</span><b>' + esc(s.especialista) + "</b></div>";
    h += '<div class="lin"><span>Como medir</span><b>' + esc(s.medir) + "</b></div>";
    if (s.exemplo) h += '<p class="nota">Este card veio de um sinal marcado como exemplo. Confira antes de tratar como fato.</p>';
    if (s.alerta) { h += '<p class="nota">Leitura da equipe. Nada é enviado sozinho.</p>'; return h; }
    h += '<p class="nota">A decisão fica neste celular. Nada é enviado sozinho.</p>';
    h += '<div class="acoes">';
    h += '<button type="button" class="pill pri" data-act="decidir" data-status="aprovada" data-id="' + esc(s.id) + '">Aprovar</button>';
    h += '<button type="button" class="pill" data-act="decidir" data-status="adiada" data-id="' + esc(s.id) + '">Adiar</button>';
    h += '<button type="button" class="pill" data-act="decidir" data-status="descartada" data-id="' + esc(s.id) + '">Descartar</button>';
    h += "</div>";
    h += '<p id="formErro" class="aviso-bloco oculto"></p>';
    return h;
  }
  function htmlFormSugestao() {
    var h = '<p class="lead">Nova sugestão</p>';
    h += '<label class="campo">Título<input id="sug-titulo" maxlength="120"></label>';
    h += select("sug-eixo", "Eixo", EIXOS.map(function (e) { return [e, e]; }));
    h += select("sug-swot", "SWOT", SWOTS.map(function (e) { return [e, e]; }));
    h += select("sug-nivel", "Prioridade", [["vermelho", "Urgente"], ["amarelo", "Atenção"], ["verde", "Oportunidade"]]);
    h += '<label class="campo">Dado real ou anotação<textarea id="sug-dado" maxlength="600"></textarea></label>';
    h += '<label class="campo">Ação recomendada<textarea id="sug-acao" maxlength="400"></textarea></label>';
    h += select("sug-esp", "Especialista", ESPECIALISTAS.map(function (e) { return [e, e]; }));
    h += '<label class="campo">Como medir<input id="sug-medir" maxlength="300"></label>';
    h += '<p id="formErro" class="aviso-bloco oculto"></p>';
    h += '<button type="button" class="pill pri" data-act="salvar-sug">Salvar sugestão</button>';
    return h;
  }
  function select(id, label, opcoes) {
    var h = '<label class="campo">' + esc(label) + '<select id="' + id + '">';
    opcoes.forEach(function (o) { h += '<option value="' + esc(o[0]) + '">' + esc(o[1]) + "</option>"; });
    return h + "</select></label>";
  }
  function conic(partes) {
    var total = 0, i, acc = 0, bits = [];
    for (i = 0; i < partes.length; i++) total += partes[i].n;
    if (!total) return "background:#F3E6D4";
    for (i = 0; i < partes.length; i++) {
      var ate = acc + (partes[i].n / total) * 100;
      bits.push(partes[i].cor + " " + (Math.round(acc * 10) / 10) + "% " + (Math.round(ate * 10) / 10) + "%");
      acc = ate;
    }
    return "background:conic-gradient(" + bits.join(",") + ")";
  }
  function htmlOperacional(ctx) {
    var est = ctx.estoque, ped = ctx.pedidos, h = "", pulsaEstoque = !!(est && est.baixo > 0);
    h += '<section><h2>Operacional</h2><p class="nota">O fluxo abre no toque. Estoque e pedidos vêm do App Gooki.</p>';
    h += '<div class="fluxo">';
    FLUXO.forEach(function (p, i) {
      if (i) h += '<span class="seta" aria-hidden="true">→</span>';
      var pulso = p.id === "estoque" && pulsaEstoque;
      h += '<button type="button" class="fpasso" data-act="fluxo" data-qual="' + p.id + '"><span class="tt">' + (pulso ? '<span class="ponto-alerta pulso" aria-hidden="true"></span>' : "") + esc(p.nome) + "</span></button>";
    });
    h += "</div>";
    h += htmlResumoVivo(ctx);
    h += '<div class="grade">';
    RECEITAS.forEach(function (r) {
      var n = versoesDe(ctx.store, r.id).length;
      h += '<button type="button" class="scard nv-amarelo" data-act="receita" data-id="' + r.id + '"><span class="selo swot">' + esc(r.tipo) + '</span><span class="tt">' + esc(r.nome) + '</span><span class="sub">' + (n ? n + (n === 1 ? " versão registrada" : " versões registradas") : "Nenhuma versão · A preencher") + "</span></button>";
    });
    h += '</div><button type="button" class="pill" data-act="trilha" data-qual="operacional">Trilha operacional</button></section>';
    return h;
  }
  function htmlResumoVivo(ctx) {
    var h = '<div class="box-suave">', est = ctx.estoque, ped = ctx.pedidos;
    if (ctx.estoqueErro && !est) h += '<p class="aviso-bloco">' + esc(ctx.estoqueErro) + "</p>";
    else if (!est) h += '<p class="nota">Buscando o estoque…</p>';
    else {
      var partes = [
        { n: est.ok || 0, cor: "#C4B09A" },
        { n: est.atencao || 0, cor: "#E4D5C3" },
        { n: est.baixo || 0, cor: "#B8382B" },
        { n: est.semMinimo || 0, cor: "#F6F1EA" }
      ];
      h += '<div class="rosca-box"><div class="rosca" style="' + conic(partes) + '" role="img" aria-label="Situação do estoque"><span></span></div>';
      h += '<div><div class="lin"><span>Ok</span><b>' + (est.ok || 0) + '</b></div><div class="lin"><span>Atenção</span><b>' + (est.atencao || 0) + '</b></div><div class="lin"><span>Acabando</span><b>' + (est.baixo || 0) + "</b></div></div></div>";
    }
    if (ctx.nmErro && !ped) h += '<p class="aviso-bloco">' + esc(ctx.nmErro) + "</p>";
    else if (!ped) h += '<p class="nota">Buscando os pedidos NutriMaster…</p>';
    else {
      h += '<p class="lead">' + esc(ped.abertos) + (ped.abertos === 1 ? " pedido aberto" : " pedidos abertos") + "</p>";
      (ped.lojas || []).forEach(function (l) {
        var pct = l.total ? Math.round(l.na / l.total * 100) : 0;
        h += '<div class="barra-lin"><span>' + esc(l.loja) + "</span><span>" + esc(l.texto || "") + '</span></div><div class="trilho" aria-hidden="true"><i style="width:' + pct + '%;background:#ABC743"></i></div>';
      });
    }
    return h + "</div>";
  }
  function htmlPopupFluxo(id, ctx) {
    var links = (ctx && ctx.links) || {}, h = "";
    if (id === "pedidos") {
      h += '<p class="lead">Pedidos da cliente NutriMaster e do dia a dia.</p>';
      if (ctx && ctx.pedidos) h += "<p>" + esc(ctx.pedidos.abertos) + (ctx.pedidos.abertos === 1 ? " pedido NutriMaster ainda aberto." : " pedidos NutriMaster ainda abertos.") + "</p>";
      else h += '<p class="nota">A contagem ao vivo ainda não chegou.</p>';
      if (links.nm) h += '<a class="pill pri" data-ir="nm" href="' + esc(links.nm) + '">Abrir Pedidos NutriMaster</a>';
      if (links.pedidos) h += '<a class="pill" data-ir="pedidos" href="' + esc(links.pedidos) + '">Abrir pedidos dos clientes</a>';
      return h;
    }
    if (id === "producao") return '<p class="lead">Produção</p><p class="obs">A preencher. O app ainda não lê a produção sozinho. Quando a ficha estiver versionada, este passo mostra o que entrou no forno.</p>';
    if (id === "estoque") {
      h += '<p class="lead">Estoque e lote</p>';
      h += htmlResumoVivo(ctx || {});
      h += '<p class="nota">O número do lote fica a preencher. Ainda não há leitura automática de lote.</p>';
      if (links.estoque) h += '<a class="pill pri" data-ir="estoque" href="' + esc(links.estoque) + '">Abrir o estoque</a>';
      return h;
    }
    if (id === "etiquetas") return '<p class="lead">Etiquetas 100×80</p><p>Arquivo PaoMultigraos.btw no BarTender 2016, impressora ELGIN L42PRO. Abre no computador da produção, não neste celular.</p><p class="nota">A etiqueta em uso é a do Pão Multigrãos sem açúcar refinado. O texto de rotulagem é o que já está nesse arquivo.</p>';
    if (id === "entregas") return '<p class="lead">Entregas</p><p class="obs">O Painel de Entregas ainda vai para o tablet. Este passo não tem contagem automática. A preencher.</p>';
    return htmlTrilha((ctx && ctx.store && trilhaDe(ctx.store, "operacional")) || [], "Histórico operacional");
  }
  function htmlPopupReceita(id, store) {
    var rec = receitaPorId(id), versoes = versoesDe(store, id), h, i;
    if (!rec) return '<p class="aviso-bloco">Ficha não encontrada.</p>';
    h = '<p class="lead">' + esc(rec.nome) + "</p>";
    if (!versoes.length) h += '<p class="obs">Nenhuma versão registrada. A preencher.</p>';
    for (i = versoes.length - 1; i >= 0; i--) {
      h += '<div class="lin"><span>Versão ' + esc(versoes[i].versao) + " · " + esc(versoes[i].data) + "</span><b>" + esc(versoes[i].nota) + "</b></div>";
    }
    h += '<p class="lead">Registrar nova versão</p>';
    h += '<label class="campo">Versão<input id="ver-versao" maxlength="40" placeholder="Ex.: 2"></label>';
    h += '<label class="campo">Data<input id="ver-data" maxlength="20" placeholder="dia/mês/ano" inputmode="numeric"></label>';
    h += '<label class="campo">O que mudou<textarea id="ver-nota" maxlength="400"></textarea></label>';
    h += '<p id="formErro" class="aviso-bloco oculto"></p>';
    h += '<button type="button" class="pill pri" data-act="salvar-versao" data-id="' + esc(id) + '">Salvar versão</button>';
    return h;
  }
  function pct(valor, alvo) {
    if (valor == null || !alvo) return 0;
    return Math.max(0, Math.min(100, Math.round(valor / alvo * 100)));
  }
  function htmlFinanceiro(ctx) {
    var m = medidor(ctx.store), contas = contasVisiveis(ctx.store), abertas = contas.filter(function (c) { return !c.pago && CONTAS_BASE.some(function (b) { return b.id === c.id; }); });
    var h = '<section><h2>Financeiro</h2><p class="nota">A meta é R$ 36.000,00 no mês. Os dois valores só aparecem quando a Ariane atualiza. Nada aqui é chute.</p>';
    h += '<button type="button" class="scard nv-amarelo" data-act="valores">';
    h += '<span class="tt">Meta mensal ' + moeda(META) + "</span>";
    h += '<span class="sub">Competência (NF-e faturada): ' + moeda(m.competencia) + "</span>";
    h += '<div class="trilho" aria-hidden="true"><i style="width:' + pct(m.competencia, META) + '%;background:#ABC743"></i></div>';
    h += '<span class="sub">Caixa real (Banco Inter): ' + moeda(m.caixa) + "</span>";
    h += '<div class="trilho" aria-hidden="true"><i style="width:' + pct(m.caixa, META) + '%;background:#ABC743"></i></div>';
    h += '<span class="sub">Atualizar valores do mês</span></button>';
    h += '<button type="button" class="scard nv-amarelo" data-act="contas">';
    h += '<span class="tt">' + (abertas.length ? '<span class="ponto-alerta pulso" aria-hidden="true"></span>' : "") + "Contas a pagar · HubNexxo</span>";
    CONTAS_BASE.forEach(function (c) {
      var vis = contas.filter(function (x) { return x.id === c.id; })[0];
      h += '<span class="sub">' + esc(c.vencimento) + " · " + esc(c.nome) + (vis && vis.pago ? " · paga" : "") + "</span>";
    });
    if ((ctx.store.contasNovas || []).length) h += '<span class="sub">Mais ' + ctx.store.contasNovas.length + (ctx.store.contasNovas.length === 1 ? " boleto anotado" : " boletos anotados") + "</span>";
    h += "</button>";
    h += '<button type="button" class="pill" data-act="trilha" data-qual="financeira">Trilha financeira</button></section>';
    return h;
  }
  function htmlPopupValores(store) {
    var m = medidor(store);
    var h = '<p class="lead">Atualizar valores do mês</p>';
    h += '<p class="nota">Meta ' + moeda(META) + ". Competência é a NF-e faturada. Caixa real é o Banco Inter. Deixe o número que está na fonte. Use 0 só se estiver zerado de verdade.</p>";
    h += '<label class="campo">Competência (NF-e faturada)<input id="fin-comp" inputmode="decimal" placeholder="' + esc(m.competencia == null ? "A preencher" : moeda(m.competencia)) + '"></label>';
    h += '<label class="campo">Caixa real (Banco Inter)<input id="fin-caixa" inputmode="decimal" placeholder="' + esc(m.caixa == null ? "A preencher" : moeda(m.caixa)) + '"></label>';
    h += '<p id="formErro" class="aviso-bloco oculto"></p>';
    h += '<button type="button" class="pill pri" data-act="salvar-valores">Salvar valores</button>';
    return h;
  }
  function htmlPopupContas(store) {
    var contas = contasVisiveis(store), h = '<p class="lead">HubNexxo · vencimento 18/12/2026</p><p class="nota">O valor das guias não veio na leitura de 17/12/2026. A preencher, se quiser anotar.</p>';
    contas.forEach(function (c) {
      h += '<div class="lin"><span>' + esc(c.nome) + "</span><b>" + esc(c.vencimento) + (c.pago ? " · paga" : "") + "</b></div>";
      if (c.valor != null) h += '<p class="nota">' + moeda(c.valor) + "</p>";
      else if (c.obs) h += '<p class="nota">' + esc(c.obs) + "</p>";
      h += '<button type="button" class="pill" data-act="' + (c.pago ? "reabrir-conta" : "pagar-conta") + '" data-id="' + esc(c.id) + '">' + (c.pago ? "Desfazer pagamento" : "Marcar como pago") + "</button>";
    });
    h += '<p class="lead">Novo boleto</p>';
    h += '<label class="campo">Nome<input id="conta-nome" maxlength="120"></label>';
    h += '<label class="campo">Vencimento<input id="conta-venc" maxlength="20" placeholder="dia/mês/ano"></label>';
    h += '<label class="campo">Valor, se já souber<input id="conta-valor" inputmode="decimal" placeholder="A preencher"></label>';
    h += '<label class="campo">Observação<input id="conta-obs" maxlength="300"></label>';
    h += '<p id="formErro" class="aviso-bloco oculto"></p>';
    h += '<button type="button" class="pill pri" data-act="salvar-conta">Adicionar boleto</button>';
    return h;
  }
  function rotuloStatusNF(st) {
    if (st === "gerada") return "Gerada no Sebrae";
    if (st === "enviada") return "Enviada ao cliente";
    if (st === "cancelada") return "Cancelada";
    return "Pendente";
  }
  function nfBib() {
    return root.GookiNFBiblioteca || null;
  }
  function htmlListaNFsBiblioteca(busca, cliente) {
    var B = nfBib();
    if (!B) return '<p class="nota">Biblioteca de NFs não carregada neste navegador.</p>';
    var lista = B.buscar(B.NOTAS, busca || "", cliente || "todas");
    if (!lista.length) {
      return '<div class="box-suave"><p class="nota" style="margin:0">Nenhuma NF encontrada para esse filtro ou busca.</p></div>';
    }
    var h = "", i, n, pdfUrl, canc;
    for (i = 0; i < lista.length; i++) {
      n = lista[i];
      pdfUrl = B.pdfViewUrl(n.pdfId);
      canc = n.status === "cancelada";
      h += '<div class="nf-row">';
      h += '<button type="button" class="nf-row-main" data-act="ver-nf-bib" data-id="' + esc(String(n.numero)) + '">';
      h += '<span class="nf-row-top"><span>NF ' + esc(String(n.numero)) + ' · ' + esc(n.cliente) + '</span>';
      if (canc) h += '<span class="nf-badge canc">Cancelada</span>';
      h += '<span class="nf-row-val">' + moeda(n.valor) + '</span></span>';
      h += '<span class="nf-row-sub">' + esc(n.data) + ' · ' + esc(String(n.itens || 0)) + (n.itens === 1 ? ' item' : ' itens') + ' · Toque para detalhes e XML</span>';
      h += '</button>';
      if (pdfUrl) {
        h += '<a class="nf-btn-pdf" href="' + esc(pdfUrl) + '" target="_blank" rel="noopener noreferrer">PDF / Reimprimir</a>';
      }
      h += '</div>';
    }
    return h;
  }
  function htmlPopupNFDetalhe(nota) {
    var B = nfBib();
    if (!nota) return '<p class="obs">Nota não encontrada na biblioteca.</p>';
    var canc = nota.status === "cancelada";
    var pdfView = B ? B.pdfViewUrl(nota.pdfId) : "";
    var pdfDl = B ? B.pdfDownloadUrl(nota.pdfId) : "";
    var xmlDl = B ? B.xmlDownloadUrl(nota.xmlId) : "";
    var h = '<p class="lead">NF-e ' + esc(String(nota.numero)) + ' (Série ' + esc(nota.serie || "1") + ') · ' + esc(nota.cliente) + '</p>';
    h += '<div class="lin"><span>Data de emissão</span><b>' + esc(nota.data) + '</b></div>';
    h += '<div class="lin"><span>Valor total</span><b>' + moeda(nota.valor) + '</b></div>';
    h += '<div class="lin"><span>Situação</span><b>' + esc(rotuloStatusNF(nota.status)) + '</b></div>';
    if (nota.cnpj) h += '<div class="lin"><span>CNPJ do cliente</span><b>' + esc(nota.cnpj) + '</b></div>';
    if (nota.itens) h += '<div class="lin"><span>Itens na nota</span><b>' + esc(String(nota.itens)) + '</b></div>';
    if (nota.obs) h += '<p class="obs">' + esc(nota.obs) + '</p>';
    if (nota.chave) h += '<div class="nf-chave">Chave SEFAZ:<br>' + esc(nota.chave) + '</div>';
    h += '<div class="nf-acoes-pop">';
    if (pdfView) h += '<a class="pill pri" href="' + esc(pdfView) + '" target="_blank" rel="noopener noreferrer">Abrir / Reimprimir PDF</a>';
    if (pdfDl) h += '<a class="pill" href="' + esc(pdfDl) + '" target="_blank" rel="noopener noreferrer">Baixar PDF</a>';
    if (xmlDl) h += '<a class="pill" href="' + esc(xmlDl) + '" target="_blank" rel="noopener noreferrer">Baixar XML</a>';
    h += '</div>';
    h += '<p class="nota" style="margin-top:10px">Arquivos protegidos no Google Drive privado da Gooki (Notas fiscais).</p>';
    return h;
  }
  function htmlNFs(ctx) {
    var B = nfBib();
    var h = '<section><h2>Biblioteca de NFs emitidas</h2><p class="nota">NF-e da Gooki arquivadas no Google Drive privado para pesquisa, download e reimpressão.</p>';
    if (B) {
      var r = B.resumo(B.NOTAS);
      var cli = ctx.nfCliente || "todas";
      var busca = ctx.nfBusca || "";
      var filtradas = B.buscar(B.NOTAS, busca, cli);
      h += '<div class="nf-resumo">';
      h += '<div class="nf-kpi"><span class="nf-kpi-lab">NFs arquivadas</span><span class="nf-kpi-val">' + r.total + '</span><span class="nf-kpi-sub">' + r.ativas + ' ativas' + (r.canceladas ? ' · ' + r.canceladas + ' cancelada' : '') + '</span></div>';
      h += '<div class="nf-kpi"><span class="nf-kpi-lab">Total faturado</span><span class="nf-kpi-val">' + moeda(r.valorAtivo) + '</span><span class="nf-kpi-sub">Nov–Dez/2026 (ativas)</span></div>';
      h += '<div class="nf-drive-card"><div><div class="nf-kpi-lab">Arquivo privado no Google Drive</div><div class="nf-kpi-sub">Pasta Notas fiscais · atualizado ' + esc(B.UPDATED_AT) + '</div></div><a class="pill pri" href="' + esc(B.DRIVE_FOLDER_URL) + '" target="_blank" rel="noopener noreferrer">Abrir pasta no Drive ↗</a></div>';
      h += '</div>';
      h += '<div class="nf-busca-wrap"><label class="oculto" for="nf-busca">Buscar NF</label><input id="nf-busca" class="nf-busca" type="search" value="' + esc(busca) + '" placeholder="Buscar por nº da NF, cliente, mês ou valor…"></div>';
      h += '<div class="chips" role="tablist" aria-label="Filtrar por cliente">';
      h += chip("filtro-nf-cli", "todas", "Todas", cli === "todas");
      h += chip("filtro-nf-cli", "alphaville", "Nutrimaster Alphaville", cli === "alphaville");
      h += chip("filtro-nf-cli", "pituba", "Nutrimaster Pituba", cli === "pituba");
      h += chip("filtro-nf-cli", "barra", "Nutrimaster Barra", cli === "barra");
      h += chip("filtro-nf-cli", "outros", "Outros (Poke)", cli === "outros");
      h += '</div>';
      h += '<p class="nota" id="nf-contagem">' + filtradas.length + (filtradas.length === 1 ? ' nota encontrada' : ' notas encontradas') + ' · toque na linha para detalhes e XML.</p>';
      h += '<div class="nf-lista" id="nf-lista">' + htmlListaNFsBiblioteca(busca, cli) + '</div>';
    }
    var nfsManuais = ctx.store.nfs || [];
    h += '<div class="nf-rodape-man">';
    h += '<button type="button" class="pill" data-act="nova-nf">+ Registrar NF manual</button>';
    if (nfsManuais.length) {
      h += '<button type="button" class="pill" data-act="ver-nfs">Notas manuais (' + nfsManuais.length + ')</button>';
    }
    h += '</div></section>';
    return h;
  }
  function htmlPopupNFs(store, filtro) {
    var lista = filtrarNFs(store.nfs || [], filtro), h = '<p class="lead">' + lista.length + (lista.length === 1 ? " nota" : " notas") + "</p>", i, n;
    if (!lista.length) return h + '<p class="obs">Nenhuma nota neste filtro. Use Registrar NF quando a nota existir.</p>';
    for (i = lista.length - 1; i >= 0; i--) {
      n = lista[i];
      h += '<div class="lin"><span>' + esc(n.numero) + " · " + esc(n.cliente) + "</span><b>" + moeda(n.valor) + "</b></div>";
      h += '<p class="nota">' + esc(n.data) + " · " + esc(rotuloStatusNF(n.status)) + (n.obs ? " · " + esc(n.obs) : "") + "</p>";
      if (n.link) h += '<p class="nota">Link: ' + esc(n.link) + "</p>";
    }
    return h;
  }
  function htmlFormNF() {
    var h = '<p class="lead">Registrar NF</p>';
    h += '<label class="campo">Número da NF<input id="nf-numero" maxlength="40"></label>';
    h += '<label class="campo">Cliente<input id="nf-cliente" maxlength="120" placeholder="Ex.: NutriMaster Pituba"></label>';
    h += '<label class="campo">Valor<input id="nf-valor" inputmode="decimal"></label>';
    h += '<label class="campo">Data<input id="nf-data" maxlength="20" placeholder="dia/mês/ano"></label>';
    h += select("nf-status", "Situação", [["gerada", "Gerada (Sebrae)"], ["enviada", "Enviada ao cliente"], ["pendente", "Pendente"], ["cancelada", "Cancelada"]]);
    h += '<label class="campo">Link do Drive ou observação<input id="nf-link" maxlength="300"></label>';
    h += '<label class="campo">Observação<textarea id="nf-obs" maxlength="400"></textarea></label>';
    h += '<p id="formErro" class="aviso-bloco oculto"></p>';
    h += '<button type="button" class="pill pri" data-act="salvar-nf">Salvar nota</button>';
    return h;
  }
  function htmlRedes(ctx) {
    var marca = MARCAS[ctx.marca], met = metricasDe(ctx.store, ctx.marca), h = "";
    h += '<section><h2>Redes sociais</h2><p class="nota">Leitura de ' + LEITURA + ". Só a Gooki e @arianefaleiro.</p>";
    h += '<div class="chips" role="tablist" aria-label="Marca">';
    ORDEM_MARCAS.forEach(function (id) {
      var m = MARCAS[id];
      h += chip("marca", id, esc(m.nome), ctx.marca === id);
    });
    h += "</div>";
    h += '<div class="box-suave"><p class="lead">' + esc(marca.nome) + "</p>";
    h += '<p class="sub">Identificador ' + esc(marca.id) + " · " + esc(marca.arroba) + "</p>";
    h += '<p>Redes conectadas: ' + esc(marca.redes.join(", ")) + ".</p></div>";
    h += '<div class="scard nv-amarelo"><span class="tt"><span class="ponto-alerta pulso" aria-hidden="true"></span>0 posts agendados</span>';
    h += "<span class=\"sub\">De " + LEITURA + " a " + AGENDA_ATE + ".</span></div>";
    if (marca.id === "9014316") {
      h += '<div class="box-suave"><p class="lead">Melhores horários no Instagram · Bahia</p><div class="horas">';
      HORARIOS_GOOKI.forEach(function (hora, i) {
        var alt = [64, 44, 28][i], cor = ["#C4B09A", "#DDD0C2", "#EFE6DC"][i];
        h += '<div class="hora"><i style="height:' + alt + "px;background:" + cor + '"></i><span>' + hora + "h</span></div>";
      });
      h += '</div><p class="nota">A altura mostra só a ordem desta leitura (20h, depois 19h, depois 18h). Não é alcance.</p></div>';
    } else {
      h += '<div class="box-suave"><p class="lead">Melhores horários</p><p class="obs">A coletar na próxima leitura.</p></div>';
    }
    h += '<button type="button" class="scard nv-verde" data-act="metricas"><span class="tt">Métricas da semana</span>';
    h += '<span class="sub">Alcance: ' + esc(met && met.alcance ? met.alcance : "A preencher") + "</span>";
    h += '<span class="sub">Seguidores: ' + esc(met && met.seguidores ? met.seguidores : "A preencher") + "</span>";
    h += '<span class="sub">Cliques / UTM: ' + esc(met && met.cliques ? met.cliques : "A preencher") + "</span></button>";
    h += '<a class="pill pri" data-ir="metricool" href="https://app.metricool.com/" target="_blank" rel="noopener noreferrer">Abrir o Metricool</a></section>';
    return h;
  }
  function htmlPopupMetricas(id, store) {
    if (!marcaPermitida(id)) return '<p class="aviso-bloco">Esta marca não entra no painel.</p>';
    var m = MARCAS[id], met = metricasDe(store, id) || {};
    var h = '<p class="lead">Métricas da semana · ' + esc(m.nome) + "</p>";
    h += '<p class="nota">Anote o que você leu. O painel não inventa alcance nem seguidores.</p>';
    h += '<label class="campo">Alcance<input id="met-alcance" maxlength="40" value="' + esc(met.alcance || "") + '"></label>';
    h += '<label class="campo">Seguidores<input id="met-seguidores" maxlength="40" value="' + esc(met.seguidores || "") + '"></label>';
    h += '<label class="campo">Cliques ou UTM<input id="met-cliques" maxlength="80" value="' + esc(met.cliques || "") + '"></label>';
    h += '<label class="campo">Observação<textarea id="met-nota" maxlength="300">' + esc(met.nota || "") + "</textarea></label>";
    h += '<p id="formErro" class="aviso-bloco oculto"></p>';
    h += '<button type="button" class="pill pri" data-act="salvar-metricas" data-id="' + esc(id) + '">Salvar anotação</button>';
    return h;
  }
  function htmlMercado(ctx) {
    var todos = sinaisExemplo();
    var salvador = todos.filter(function (s) { return s.onde === "Salvador/BA"; });
    var nacional = todos.filter(function (s) { return s.onde === "Nacional"; });
    var h = '<section><h2>Mercado e concorrência</h2>';
    h += '<p class="radar-tag">' + esc(RADAR_ATUALIZADO) + '</p>';
    h += '<p class="nota">A NutriMaster é cliente e não entra como concorrente. Toque nos cards para preços, lacunas e fontes verificadas.</p>';
    h += '<div class="faixas" aria-label="Faixas de preço observadas">';
    h += '<p class="faixas-tt">Faixas de preço e lacunas verificadas</p>';
    FAIXAS_MERCADO.forEach(function (f) {
      h += '<div class="faixa-item">';
      h += '<div class="faixa-top"><span>' + esc(f.rotulo) + '</span><b>' + esc(f.faixa) + '</b></div>';
      h += '<div class="trilho"><i style="width:' + Number(f.pct) + '%;background:' + (f.destaque ? "#C4B09A" : "#E4D5C3") + '"></i></div>';
      h += '<span class="faixa-det">' + esc(f.detalhe) + '</span>';
      h += '</div>';
    });
    h += '</div>';
    h += '<h3 class="sub-sec">Salvador/BA · Concorrentes diretos e vitrine de Natal</h3><div class="grade">';
    salvador.forEach(function (s) {
      var nv = s.prioridade ? "vermelho" : "amarelo";
      h += '<button type="button" class="scard nv-' + nv + '" data-act="sinal" data-id="' + esc(s.id) + '">';
      h += '<span class="selo swot">' + (s.prioridade ? "Prioridade · " : "") + esc(s.onde) + '</span>';
      h += '<span class="tt">' + (s.prioridade ? '<span class="ponto-alerta pulso" aria-hidden="true"></span>' : "") + esc(s.titulo) + '</span>';
      h += '<span class="sub">' + esc(s.resumo || s.onde) + '</span></button>';
    });
    h += '</div><h3 class="sub-sec">Referências nacionais · Benchmarks Brasil</h3><div class="grade">';
    nacional.forEach(function (s) {
      h += '<button type="button" class="scard nv-verde" data-act="sinal" data-id="' + esc(s.id) + '">';
      h += '<span class="selo swot">' + esc(s.onde) + '</span>';
      h += '<span class="tt">' + esc(s.titulo) + '</span>';
      h += '<span class="sub">' + esc(s.resumo || s.onde) + '</span></button>';
    });
    h += '</div><h3 class="sub-sec">Seus sinais para a equipe</h3>';
    if (ctx.sinaisErro) h += '<p class="nota">' + esc(ctx.sinaisErro) + '</p>';
    var remotos = ctx.sinaisRemotos || [];
    var vistos = {};
    remotos.forEach(function (r) { if (r && r.id) vistos[r.id] = true; });
    var locais = (ctx.store.sinais || []).filter(function (s) { return s && !vistos[s.id]; });
    if (remotos.length || locais.length) {
      h += '<div class="grade">';
      remotos.forEach(function (r) {
        var urg = r.urgency === "urgent";
        var nv = urg ? "vermelho" : "verde";
        var selo = urg
          ? '<span class="selo urgente"><span class="ponto-alerta pulso" aria-hidden="true"></span>Urgente</span>'
          : (r.category === "oportuno" ? '<span class="selo oportuno">Oportuno</span>' : '<span class="selo">Normal · Semanal</span>');
        var meta = (r.where || "Salvador/BA") + (r.created_at ? " · " + formatarDataSinal(r.created_at) : "") + (r.has_photo ? " · Foto anexada" : "");
        h += '<button type="button" class="scard nv-' + nv + '" data-act="sinal-vivo" data-id="' + esc(r.id) + '">';
        h += selo;
        h += '<span class="tt">' + esc(r.title || (r.text || "").slice(0, 80)) + '</span>';
        h += '<span class="sub">' + esc(meta) + '</span></button>';
      });
      locais.slice().reverse().forEach(function (l) {
        h += '<button type="button" class="scard nv-verde" data-act="sinal" data-id="' + esc(l.id) + '">';
        h += '<span class="selo">Salvo neste celular</span>';
        h += '<span class="tt">' + esc(l.titulo) + '</span>';
        h += '<span class="sub">' + esc(l.onde || "Salvador/BA") + '</span></button>';
      });
      h += '</div>';
    } else {
      h += '<div class="box-suave" style="border-radius:14px;padding:14px"><p class="nota" style="margin:0">Nenhum sinal enviado ainda. Registre percepções, fotos ou prints abaixo para a revisão semanal ou alerta urgente da equipe.</p></div>';
    }
    h += '<div class="row" style="justify-content:flex-start;margin-top:12px"><button type="button" class="pill pri" data-act="novo-sinal">+ Registrar sinal do mercado</button></div></section>';
    return h;
  }
  function formatarDataSinal(iso) {
    if (!iso) return "";
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso).slice(0, 10);
      var dd = String(d.getDate()).padStart(2, "0");
      var mm = String(d.getMonth() + 1).padStart(2, "0");
      var hh = String(d.getHours()).padStart(2, "0");
      var mi = String(d.getMinutes()).padStart(2, "0");
      return dd + "/" + mm + " " + hh + ":" + mi;
    } catch (e) { return ""; }
  }
  function acharSinal(store, id, remotos) {
    var lista = sinaisExemplo().concat(normalizar(store).sinais || []), i;
    for (i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    if (Array.isArray(remotos)) {
      for (i = 0; i < remotos.length; i++) {
        if (remotos[i] && remotos[i].id === id) {
          var r = remotos[i];
          return {
            id: r.id,
            titulo: r.title || (r.text || "").slice(0, 80),
            onde: r.where || "Salvador/BA",
            nota: r.text || "",
            urgency: r.urgency || "normal",
            category: r.category || "",
            created_at: r.created_at || "",
            has_photo: !!r.has_photo,
            photo_url: r.photo_url || null,
            remoto: true
          };
        }
      }
    }
    return null;
  }
  function htmlPopupSinalVivo(sinal, store) {
    if (!sinal) return '<p class="aviso-bloco">Sinal não encontrado.</p>';
    var urg = sinal.urgency === "urgent";
    var ja = !!(normalizar(store).enviados || {})[sinal.id];
    var h = '<div class="selos">';
    h += urg
      ? '<span class="selo urgente"><span class="ponto-alerta pulso" aria-hidden="true"></span>Urgente · Equipe acionada</span>'
      : '<span class="selo informativo">Normal · Revisão semanal</span>';
    h += '<span class="selo">' + esc(sinal.where || sinal.onde || "Salvador/BA") + '</span>';
    if (sinal.created_at) h += '<span class="selo">' + esc(formatarDataSinal(sinal.created_at)) + '</span>';
    h += '</div>';
    h += '<p class="sinal-texto">' + esc(sinal.text || sinal.nota || "") + '</p>';
    if (sinal.has_photo) {
      h += '<div class="sinal-foto-wrap" id="sinalFotoWrap" data-foto-id="' + esc(sinal.id) + '"><p class="nota" style="margin:0">Carregando foto anexada…</p></div>';
    }
    if (ja) h += '<p class="obs">Já está em Sugestões estratégicas.</p>';
    else h += '<button type="button" class="pill pri" data-act="enviar-sinal" data-id="' + esc(sinal.id) + '">Enviar para Sugestões</button>';
    return h;
  }
  function htmlPopupSinal(sinal, store) {
    if (!sinal) return '<p class="aviso-bloco">Sinal não encontrado.</p>';
    var ja = !!(normalizar(store).enviados || {})[sinal.id];
    var tipo = sinal.exemplo ? "Exemplo" : (sinal.fontes ? "Pesquisa verificada" : "Anotação");
    var h = '<p class="lead">' + tipo + " · " + esc(sinal.onde) + (sinal.coleta ? " · " + esc(sinal.coleta) : "") + "</p>";
    if (sinal.posicionamento) {
      h += '<div class="lin"><span>Posicionamento</span><b>' + esc(sinal.posicionamento) + "</b></div>";
      if (sinal.mix) h += '<div class="lin"><span>Mix de produtos</span><b>' + esc(sinal.mix) + "</b></div>";
      if (sinal.precos) h += '<div class="lin"><span>Preços publicados</span><b>' + esc(sinal.precos) + "</b></div>";
      if (sinal.canais) h += '<div class="lin"><span>Canais (delivery / B2B)</span><b>' + esc(sinal.canais) + "</b></div>";
      if (sinal.forcas) h += '<div class="lin"><span>Forças</span><b>' + esc(sinal.forcas) + "</b></div>";
      if (sinal.lacuna) h += '<div class="lin"><span>Lacuna para a Gooki</span><b>' + esc(sinal.lacuna) + "</b></div>";
    } else {
      h += "<p>" + esc(sinal.nota) + "</p>";
    }
    if (sinal.fontes && sinal.fontes.length) {
      h += '<div class="fontes-lista"><span class="fontes-tt">Fontes verificadas</span>';
      sinal.fontes.forEach(function (f) {
        h += '<a href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">' + esc(f.nome) + ' ↗</a>';
      });
      h += '</div>';
    }
    h += '<p class="nota">A NutriMaster é cliente e não entra como concorrente.</p>';
    if (ja) h += '<p class="obs">Já está em Sugestões estratégicas.</p>';
    else h += '<button type="button" class="pill pri" data-act="enviar-sinal" data-id="' + esc(sinal.id) + '">Enviar para Sugestões</button>';
    return h;
  }
  function htmlPopupAnotacoes(store) {
    var lista = normalizar(store).sinais || [], h = '<p class="lead">Anotações da equipe</p>', i;
    if (!lista.length) return h + '<p class="obs">Nenhuma anotação ainda.</p>';
    for (i = lista.length - 1; i >= 0; i--) {
      h += '<button type="button" class="pill" data-act="sinal" data-id="' + esc(lista[i].id) + '">' + esc(lista[i].titulo) + "</button>";
    }
    return h;
  }
  function htmlFormSinal() {
    var h = '<p class="lead">Compartilhe uma percepção, ideia ou print para a equipe pesquisar.</p>';
    h += '<label class="campo">Resumo curto (opcional)<input id="sinal-titulo" maxlength="140" placeholder="Ex.: Concorrente lançou panetone sem açúcar refinado"></label>';
    h += select("sinal-onde", "Onde", [["Salvador/BA", "Salvador/BA"], ["Nacional", "Nacional"], ["Instagram / Redes", "Instagram / Redes"], ["Loja / Cliente", "Loja / Cliente"]]);
    h += '<label class="campo">O que você percebeu ou quer pesquisar<textarea id="sinal-nota" maxlength="1500" placeholder="Conte o que viu, preço, ideia ou dúvida para a equipe avaliar"></textarea></label>';
    h += '<div class="campo"><span>Quando a equipe deve agir</span>';
    h += '<input type="hidden" id="sinal-urgencia" value="normal">';
    h += '<div class="urg-toggle" role="group" aria-label="Prioridade do sinal">';
    h += '<button type="button" class="urg-pill on" data-act="set-urgencia" data-qual="normal" aria-pressed="true"><b>Normal</b><small>Revisão semanal (quartas)</small></button>';
    h += '<button type="button" class="urg-pill urg" data-act="set-urgencia" data-qual="urgent" aria-pressed="false"><b><span class="ponto-alerta pulso" aria-hidden="true"></span>Urgente</b><small>Mobilizar equipe agora</small></button>';
    h += '</div></div>';
    h += '<div class="campo"><span>Anexar foto ou print (opcional)</span>';
    h += '<label class="foto-box"><input type="file" id="sinal-foto" accept="image/*"><span class="foto-status" id="sinal-foto-status">Toque para escolher uma foto ou print do celular (comprimido automaticamente).</span></label>';
    h += '<img id="sinal-foto-prev" class="foto-prev oculto" alt="Prévia da foto anexada">';
    h += '<button type="button" class="pill oculto" id="sinal-foto-rm" data-act="remover-foto">Remover foto</button>';
    h += '</div>';
    h += '<p id="formErro" class="aviso-bloco oculto"></p>';
    h += '<button type="button" class="pill pri" id="btnSalvarSinal" data-act="salvar-sinal">Enviar sinal</button>';
    return h;
  }
  function trilhaDe(store, area) {
    return normalizar(store).atividades.filter(function (a) { return a.area === area; });
  }
  function htmlTrilha(itens, titulo) {
    var h = '<p class="lead">' + esc(titulo) + "</p>", i;
    if (!itens.length) return h + '<p class="obs">Nenhum registro ainda neste celular.</p>';
    for (i = 0; i < itens.length; i++) h += '<div class="lin"><span>' + esc(itens[i].texto) + "</span></div>";
    h += '<p class="nota">Estes registros ficam neste celular, com gancho pronto para a planilha.</p>';
    return h;
  }
  function htmlAba(aba, ctx) {
    ctx = ctxDe(ctx);
    if (aba === "sugestoes") return '<div class="aba-corpo">' + htmlSugestoes(ctx) + "</div>";
    if (aba === "operacao") {
      var sub = ctx.sub, chips = '<div class="chips" role="tablist" aria-label="Parte">';
      chips += chip("sub", "operacional", "Operacional", sub === "operacional");
      chips += chip("sub", "financeiro", "Financeiro", sub === "financeiro");
      chips += chip("sub", "nfs", "NF", sub === "nfs");
      chips += chip("sub", "pedidos", "Pedidos", sub === "pedidos");
      chips += "</div>";
      var miolo = sub === "financeiro" ? htmlFinanceiro(ctx) : sub === "nfs" ? htmlNFs(ctx) : sub === "pedidos" ? (root.GookiPedidosClientes ? root.GookiPedidosClientes.html(ctx.pc || {}) : "") : htmlOperacional(ctx);
      return '<div class="aba-corpo">' + chips + miolo + "</div>";
    }
    if (aba === "redes") return '<div class="aba-corpo">' + htmlRedes(ctx) + "</div>";
    if (aba === "mercado") return '<div class="aba-corpo">' + htmlMercado(ctx) + "</div>";
    return "";
  }

  root.GookiComandoRegras = {
    STORE_KEY: STORE_KEY, META: META, MARCAS: MARCAS, RECEITAS: RECEITAS, CONTAS_BASE: CONTAS_BASE,
    ESPECIALISTAS: ESPECIALISTAS, SUGESTOES: SUGESTOES, SWOT_EQUIPE: SWOT_EQUIPE, FAIXAS_MERCADO: FAIXAS_MERCADO, RADAR_ATUALIZADO: RADAR_ATUALIZADO, CONSENSO_ATUALIZADO: CONSENSO_ATUALIZADO, acharSwot: acharSwot, htmlPopupSwot: htmlPopupSwot,
    vazio: vazio, lerStore: lerStore, salvarStore: salvarStore, normalizar: normalizar,
    moeda: moeda, parseValor: parseValor, marcaPermitida: marcaPermitida, filtrarMarcas: filtrarMarcas, marcasOficiais: marcasOficiais,
    textoOperacao: textoOperacao, montarSugestoes: montarSugestoes, acharSugestao: acharSugestao, filtrarSugestoes: filtrarSugestoes,
    semaforo: semaforo, pulsosSugestao: pulsosSugestao, registrarDecisao: registrarDecisao, novaSugestao: novaSugestao,
    versoesDe: versoesDe, registrarVersao: registrarVersao, filtrarNFs: filtrarNFs, registrarNF: registrarNF,
    medidor: medidor, atualizarValores: atualizarValores, contasVisiveis: contasVisiveis, marcarConta: marcarConta, novaConta: novaConta,
    metricasDe: metricasDe, salvarMetricas: salvarMetricas, sinaisExemplo: sinaisExemplo, registrarSinal: registrarSinal,
    enviarParaSugestoes: enviarParaSugestoes, acharSinal: acharSinal, rotuloExtra: rotuloExtra, trilhaDe: trilhaDe,
    htmlAbas: htmlAbas, htmlAba: htmlAba, htmlPopupSugestao: htmlPopupSugestao, htmlFormSugestao: htmlFormSugestao,
    htmlPopupFluxo: htmlPopupFluxo, htmlPopupReceita: htmlPopupReceita, htmlPopupValores: htmlPopupValores,
    htmlPopupContas: htmlPopupContas, htmlPopupNFs: htmlPopupNFs, htmlFormNF: htmlFormNF, htmlListaNFsBiblioteca: htmlListaNFsBiblioteca, htmlPopupNFDetalhe: htmlPopupNFDetalhe,
    htmlPopupMetricas: htmlPopupMetricas, htmlPopupSinal: htmlPopupSinal, htmlPopupSinalVivo: htmlPopupSinalVivo, htmlPopupAnotacoes: htmlPopupAnotacoes,
    htmlFormSinal: htmlFormSinal, htmlTrilha: htmlTrilha
  };
})(typeof window !== "undefined" ? window : globalThis);
