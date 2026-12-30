/* Automação com IA para Pequenos Negócios — Plano PDCA.
   Fonte única: pesquisa de 30/12/2026. Nenhum número foi inventado. */
(function (root) {
  "use strict";

  var FONTES = {
    sebrae246: { nome: "Agência Sebrae / DC News — 24,6 milhões de pequenos negócios (18/12/2026)", url: "https://agenciadcnews.com.br/publicacao/s/numero-de-pequenos-negocios-em-atividade-alcanca-24-6-milhoes-no-pais" },
    mapaBol: { nome: "Mapa de Empresas — boletim 2º quadrimestre/2026", url: "https://www.gov.br/empresas-e-negocios/pt-br/mapa-de-empresas/boletins/boletim-mapa-de-empresas-2o-quadrimestre-2026.pdf/@@display-file/file" },
    mapaHome: { nome: "Mapa de Empresas — página inicial (consulta 30/12/2026)", url: "https://www.gov.br/empresas-e-negocios/pt-br/mapa-de-empresas" },
    cnpj: { nome: "cnpj.ia.br — dados da Receita, dez/2026", url: "https://cnpj.ia.br/quantas-empresas-existem-no-brasil" },
    cfoEmp: { nome: "CFO — quantas empresas existem no Brasil, dez/2026", url: "https://cfo.com.br/quantas-empresas-existem-brasil" },
    cfoReg: { nome: "CFO — regimes tributários, dez/2026", url: "https://cfo.com.br/regime-tributario-empresas-brasil" },
    meiGov: { nome: "gov.br — requisitos do MEI", url: "https://www.gov.br/pt-br/servicos/realizar-registro-como-microempreendedor-individual-mei" },
    lc238: { nome: "LC 238/2026", url: "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp238.htm" },
    lc123: { nome: "LC 123/2006", url: "https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm" },
    sebraeEmp: { nome: "Sebrae — Panorama do Emprego, mai/2026", url: "https://datasebrae.com.br/wp-content/uploads/2026/06/Relatorio_panorama_emprego_vf.pdf" },
    sebraeIa: { nome: "Sebrae/Meta — Transformação Digital 2026", url: "https://datasebrae.com.br/wp-content/uploads/2026/08/4-Relatorio-Completo-v2.pdf" },
    ceticH9: { nome: "Cetic.br TIC Empresas 2025 — H9", url: "https://cetic.br/pt/tics/pesquisa/2025/empresas/H9/" },
    ceticDiv: { nome: "Cetic.br — IA nas empresas chega a 17% (15/06/2026)", url: "https://cetic.br/noticia/uso-de-inteligencia-artificial-por-empresas-brasileiras-avanca-e-atinge-17-aponta-pesquisa-do-cetic-br/" },
    ceticH10: { nome: "Cetic.br TIC Empresas 2025 — H10", url: "https://www.cetic.br/pt/tics/pesquisa/2025/empresas/H10/" },
    nu: { nome: "Nu Empresas / Bridge Research — 9 h/semana com burocracia (08/10/2026)", url: "https://revistapegn.globo.com/empreendedorismo/noticia/2026/10/pequenos-negocios-gastam-468-horas-por-ano-com-burocracia-financeira-diz-pesquisa.ghtml" },
    exameNu: { nome: "Exame — burocracia financeira toma 9 horas por semana", url: "https://exame.com/negocios/burocracia-financeira-toma-9-horas-por-semana-dos-pequenos-empreendedores-aponta-estudo/" },
    zap: { nome: "Sebrae Pulso 12ª ed. — WhatsApp lidera vendas digitais (23/04/2026)", url: "https://www.segs.com.br/seguros/445623-whatsapp-lidera-vendas-digitais-e-supera-canais-tradicionais/serv/segs-pac" },
    pulso14: { nome: "Sebrae Pulso 14ª ed., dez/2026", url: "https://datasebrae.com.br/wp-content/uploads/2026/12/Pulso-dos-Peq-Neg-14-ed_Principais-Resultados-v4.pdf" },
    perfilMpe: { nome: "Sebrae — Perfil da MPE 2026", url: "https://datasebrae.com.br/wp-content/uploads/2026/10/Infografico_PerfilMPE.2026VF2-compactado.pdf" },
    iob: { nome: "IOB/CFC/Fenacon — 78% dos contadores usam IA toda semana", url: "https://paraibabusiness.com.br/ia-na-contabilidade-78-dos-contadores-a-usam-toda-semana-68-nao-tem-treinamento/" },
    ceticH13: { nome: "Cetic.br TIC Empresas 2025 — H13", url: "https://www.cetic.br/pt/tics/pesquisa/2025/empresas/H13/" },
    indM: { nome: "Inddex — CNAE M, consulta 30/12/2026", url: "https://inddex.com.br/atividades/profissionais-tecnicas" },
    indJ: { nome: "Inddex — CNAE J, consulta 30/12/2026", url: "https://inddex.com.br/atividades/informacao-comunicacao" },
    indL: { nome: "Inddex — CNAE L, consulta 30/12/2026", url: "https://inddex.com.br/atividades/imobiliarias" },
    indN: { nome: "Inddex — CNAE N, consulta 30/12/2026", url: "https://inddex.com.br/atividades/administrativas" },
    indG: { nome: "Inddex — CNAE G, consulta 30/12/2026", url: "https://inddex.com.br/atividades/comercio" },
    ibgeCempre: { nome: "IBGE CEMPRE 2024 — apresentação", url: "https://agenciadenoticias.ibge.gov.br/media/com_mediaibge/arquivos/e1be87301fe780c6ccf8aeab200e71ea.pdf" },
    receitaSimples: { nome: "Receita Federal — solicitações do Simples para 2027 (nov/2026)", url: "https://www.gov.br/fazenda/pt-br/assuntos/noticias/2026/novembro/receita-federal-divulga-quantidade-de-solicitacoes-de-opcoes-pelo-simples-nacional-e-pelo-regime-regular-do-ibs-e-da-cbs" }
  };

  var NUMEROS = {
    sebraeMi: 24.6,
    sebraeMeiPct: 56,
    mapaAtivas: 25547207,
    mapaMei: 13691148,
    receitaMe: 23185558,
    receitaEpp: 1643805,
    simples: 21560785,
    iaSebrae: 52,
    iaCetic1049: 15,
    horasBuro: 9,
    zapPct: 82,
    meta: 100000,
    cenario197: { preco: 197, clientes: 508, fat: 100076, pctM: 0.028 },
    cenario497: { preco: 497, clientes: 202, fat: 100394, pctM: 0.011 },
    cenario997: { preco: 997, clientes: 101, fat: 100697, pctM: 0.006 },
    soImplantacao: { preco: 2000, novos: 50, fat: 100000, pctM: 0.003 },
    impl497Mes: { novos: 41, fat: 102377, pctM: 0.002 },
    impl497Media: { clientes: 151, fat: 100213.67, pctM: 0.008 },
    servicosM: 1820876,
    infoJ: 763530,
    imobL: 232910,
    admN: 2013050,
    epp: 1643805,
    contab: 112867
  };

  var DEFINICOES = [
    { id: "mei", nome: "MEI", texto: "Até R$ 81.000 em 2026. R$ 110.000 em 2027 e R$ 140.000 a partir de 2028. No máximo 1 empregado. MEI caminhoneiro: R$ 251.600.", fontes: ["meiGov", "lc238", "sebraeEmp"] },
    { id: "me", nome: "Microempresa", texto: "Receita bruta anual igual ou inferior a R$ 360.000. O MEI é uma subcategoria da microempresa.", fontes: ["lc123"] },
    { id: "epp", nome: "Empresa de pequeno porte", texto: "Receita bruta anual superior a R$ 360.000 e igual ou inferior a R$ 4.800.000.", fontes: ["lc123"] },
    { id: "emprego", nome: "Critério Sebrae/IBGE por empregados", texto: "Comércio e serviços: micro até 9; pequena 10 a 49; média 50 a 99; grande 100 ou mais. Indústria e construção: micro até 19; pequena 20 a 99; média 100 a 499; grande 500 ou mais.", fontes: ["sebraeEmp"] }
  ];

  var VOLUMES = [
    { id: "sebrae", nome: "Pequenos negócios (Sebrae)", valor: "24,6 milhões", extra: "3º trimestre de 2026. MEI = 56%.", fontes: ["sebrae246"] },
    { id: "mapa", nome: "Empresas ativas (Mapa)", valor: "25.547.207", extra: "31/08/2026. MEIs: 13.691.148 (53,6%).", fontes: ["mapaBol"] },
    { id: "me", nome: "ME incluindo MEI (Receita)", valor: "23.185.558", extra: "Estabelecimentos, dez/2026.", fontes: ["cnpj"] },
    { id: "epp", nome: "EPP (Receita)", valor: "1.643.805", extra: "Estabelecimentos, dez/2026.", fontes: ["cnpj"] },
    { id: "simples", nome: "Optantes do Simples", valor: "21.560.785", extra: "Matrizes ativas, dez/2026. 14.121.404 MEIs e 7.439.381 não MEIs.", fontes: ["cfoReg"] }
  ];

  var DIVERGENCIAS = [
    "Mapa de Empresas: 25,5 milhões em 31/08/2026. Receita de dezembro: 27,6 milhões de matrizes. Datas e filtros diferentes.",
    "Sebrae: 24,6 milhões no 3º tri/2026 e 24,7 milhões citados na Pulso 14, com universo de março/2026.",
    "Adoção de IA: 17% no Cetic.br (empresas com 10 ou mais pessoas) e 52% no Sebrae (pequenos negócios). Perguntas e universos diferentes.",
    "Porte é autodeclarado e pode não refletir o faturamento atual. CNPJ ativo não garante negócio em operação: 92% dos MEIs e 97% das MPE."
  ];

  var GRUPOS = [
    { id: "mei", grupo: "Porte", nome: "MEI", volume: "14.121.404 matrizes", aderencia: "media", dor: "8 h/semana com burocracia; aumento de custos (35%).", fontes: ["cfoEmp", "sebraeIa", "nu", "pulso14"] },
    { id: "me", grupo: "Porte", nome: "Microempresas sem MEI", volume: "cerca de 9,06 milhões (estimativa)", aderencia: "media", dor: "MPE: 10 h/semana com burocracia; mão de obra é a dificuldade nº 1 (19,9%).", fontes: ["cnpj", "sebraeIa", "nu", "perfilMpe"] },
    { id: "epp", grupo: "Porte", nome: "Empresas de pequeno porte", volume: "1.643.805 estabelecimentos", aderencia: "alta", dor: "MPE: 10 h/semana com burocracia; dívidas com impostos (11%).", fontes: ["cnpj", "sebraeIa", "nu", "pulso14"] },
    { id: "simples", grupo: "Regime", nome: "Simples Nacional, sem MEI", volume: "7.439.381 matrizes", aderencia: "sem", dor: "Obrigações fiscais citadas por 43% dos pequenos empreendedores em geral.", fontes: ["cfoReg", "nu"] },
    { id: "serv", grupo: "Setor amplo", nome: "Serviços", volume: "quase 14 milhões (56%)", aderencia: "alta", dor: "Aumento de custos e falta de clientes (33% cada).", fontes: ["sebrae246", "sebraeIa", "pulso14"] },
    { id: "com", grupo: "Setor amplo", nome: "Comércio", volume: "cerca de 7 milhões (27%)", aderencia: "media", dor: "11 h/semana com burocracia, o maior tempo medido.", fontes: ["sebrae246", "sebraeIa", "nu"] },
    { id: "ind", grupo: "Setor amplo", nome: "Indústria", volume: "cerca de 2,2 milhões (estimativa, 9%)", aderencia: "baixa", dor: "Construção/indústria: 33% usaram IA; 67% usam computador.", fontes: ["sebrae246", "sebraeIa"] },
    { id: "const", grupo: "Setor amplo", nome: "Construção", volume: "cerca de 1,7 milhão (estimativa, 7%)", aderencia: "baixa", dor: "Fibra óptica em 61%, abaixo dos 93% gerais da TIC Empresas.", fontes: ["sebrae246", "sebraeIa", "ceticH9", "ceticDiv"] },
    { id: "cnaeM", grupo: "CNAE M", nome: "Serviços profissionais, inclusive contabilidade", volume: "1.820.876 ME/EPP", aderencia: "alta", dor: "Contabilidade: retrabalho manual (34%) e falta de tempo para análise (20%).", fontes: ["indM", "ceticH9", "iob", "exameNu"] },
    { id: "cnaeJ", grupo: "CNAE J", nome: "Informação e comunicação", volume: "763.530 ME/EPP", aderencia: "alta", dor: "Entre as que não usam IA, custos altos são o obstáculo mais citado: 29%.", fontes: ["indJ", "ceticH9", "ceticH13"] },
    { id: "cnaeL", grupo: "CNAE L", nome: "Atividades imobiliárias", volume: "232.910 ME/EPP", aderencia: "alta", dor: "Sem dado específico encontrado. Aderência pelo grupo de 24% na TIC Empresas.", fontes: ["indL", "ceticH9"] },
    { id: "cnaeN", grupo: "CNAE N", nome: "Atividades administrativas", volume: "2.013.050 ME/EPP", aderencia: "alta", dor: "Sem dado específico; dor geral: obrigações fiscais e controle de caixa.", fontes: ["indN", "ceticH9", "nu"] },
    { id: "cnaeG", grupo: "CNAE G", nome: "Comércio e reparação de veículos", volume: "6.447.142 ME/EPP", aderencia: "media", dor: "11 h/semana com burocracia.", fontes: ["indG", "sebraeIa", "ceticH9", "nu"] }
  ];

  var ADOCAO = [
    { id: "ia52", valor: "52%", titulo: "Pequenos negócios usaram IA", detalhe: "52% usaram IA nas duas semanas anteriores à pesquisa Sebrae/Meta 2026. MEI 47%, microempresa 58%, EPP 61%.", fontes: ["sebraeIa"], nivel: "verde" },
    { id: "cetic15", valor: "15%", titulo: "Cetic.br · 10 a 49 pessoas", detalhe: "Na TIC Empresas 2025, 15% das empresas com 10 a 49 pessoas ocupadas usavam IA (10% em 2024). O total da pesquisa é 17%.", fontes: ["ceticH9", "ceticDiv"], nivel: "amarelo" },
    { id: "horas", valor: "9 h", titulo: "Burocracia financeira por semana", detalhe: "Média de 9 horas por semana (468 horas por ano). MEI: 8 h; MPE: 10 h; comércio: 11 h. Pesquisa com 1,2 mil empreendedores.", fontes: ["nu", "exameNu"], nivel: "amarelo" },
    { id: "zap", valor: "82%", titulo: "WhatsApp como canal principal", detalhe: "82% dos pequenos negócios apontam o WhatsApp como principal canal de comunicação e vendas. Instagram: 57%. 73% vendem on-line.", fontes: ["zap"], nivel: "azul" }
  ];

  var SEGMENTOS = [
    { id: "prof", nome: "Serviços profissionais / contabilidade", volume: "1.820.876 ME/EPP na seção M; 112.867 empresas de contabilidade", porque: "24% no grupo ampliado da TIC Empresas; 78% dos contadores usam IA semanalmente. Único subgrupo com dor operacional medida: retrabalho manual.", fontes: ["indM", "ceticH9", "iob"] },
    { id: "info", nome: "Informação e comunicação", volume: "763.530 pequenas empresas", porque: "Maior adoção: 49% na TIC Empresas 2025.", fontes: ["indJ", "ceticH9"] },
    { id: "imob", nome: "Atividades imobiliárias", volume: "232.910 pequenas empresas", porque: "Grupo com 24% de adoção. Maior proporção de EPPs entre os setores analisados (14,2%).", fontes: ["indL", "ceticH9"] },
    { id: "adm", nome: "Atividades administrativas", volume: "2.013.050 pequenas empresas", porque: "Mesmo grupo de 24% de adoção na TIC Empresas.", fontes: ["indN", "ceticH9"] },
    { id: "epp", nome: "EPPs de qualquer setor", volume: "1.643.805 estabelecimentos", porque: "61% usaram IA e 95% usam computador.", fontes: ["cnpj", "sebraeIa"] }
  ];

  var HIPOTESES = [
    "Que clínicas, salões, escolas e restaurantes tenham alta ou baixa disposição para pagar por automação de agenda e atendimento. Não há dado específico suficiente.",
    "Que pequenas empresas gastem muitas horas por semana respondendo WhatsApp, e que automatizar esse canal gere economia mensurável.",
    "Que empresas de informação e comunicação prefiram desenvolver as próprias automações.",
    "Que EPPs e serviços profissionais aceitem pagar R$ 497 ou R$ 997 por mês, ou R$ 2.000 de implantação.",
    "Que escritórios de contabilidade possam atuar como canal de revenda.",
    "Que a automação reduza custos dos clientes o bastante para justificar os preços simulados.",
    "Taxas reais de conversão, cancelamento, custo de aquisição e retorno. Nenhuma pesquisa mede disposição de pagar."
  ];

  var CAMPANHAS = [
    { id: "prof", nome: "Serviços profissionais / contabilidade", dor: "Retrabalho manual (34%) e falta de tempo para análise (20%). 68% sem treinamento em IA.", oferta: "Automatizar o negócio com IA: rotina fiscal, documentos e atendimento.", gancho: "A IA já está no escritório. Falta tempo para analisar, não para retrabalhar.", formato: "Carrossel com 3 tarefas repetidas e um fluxo de revisão humana.", fontes: ["iob", "exameNu"] },
    { id: "info", nome: "Informação e comunicação", dor: "Custos altos citados por 29% das que não usam IA.", oferta: "Automatizar o negócio com IA, sem montar time interno.", gancho: "O setor que mais usa IA ainda trava no custo de começar.", formato: "Post curto com o dado de 49% e um convite para diagnóstico.", fontes: ["ceticH9", "ceticH13"] },
    { id: "imob", nome: "Atividades imobiliárias", dor: "Sem dado específico. Aderência pelo grupo de 24%.", oferta: "Automatizar o negócio com IA: atendimento e organização.", gancho: "Imóvel parado no WhatsApp é tempo que a equipe não recupera.", formato: "Reel de 30 s, rascunho, sem caso real.", fontes: ["ceticH9", "indL"] },
    { id: "adm", nome: "Atividades administrativas", dor: "Obrigações fiscais e controle de caixa, dor geral dos pequenos negócios.", oferta: "Automatizar o negócio com IA nas tarefas administrativas.", gancho: "Processo administrativo repetido é o primeiro lugar para a IA.", formato: "Checklist de 5 tarefas, marcado como rascunho.", fontes: ["ceticH9", "nu"] },
    { id: "epp", nome: "EPPs de qualquer setor", dor: "10 h/semana com burocracia; 61% já usaram IA.", oferta: "Automatizar o negócio com IA, no porte que já usa computador (95%).", gancho: "A EPP já usa computador. O próximo passo é tirar a burocracia da semana.", formato: "E-mail ou WhatsApp de abordagem, rascunho a definir.", fontes: ["sebraeIa", "nu"] }
  ];

  var CHECK_CAMPOS = [
    { id: "ativos", nome: "Clientes ativos" },
    { id: "mrr", nome: "MRR vs meta de R$ 100 mil" },
    { id: "cac", nome: "CAC" },
    { id: "churn", nome: "Churn" },
    { id: "ticket", nome: "Ticket médio" },
    { id: "conversao", nome: "Conversão" },
    { id: "roi", nome: "ROI" }
  ];

  var ACT_ITENS = [
    { id: "segmento", nome: "Manter, ajustar ou pausar o segmento" },
    { id: "preco", nome: "Revisar preço e implantação" },
    { id: "entrega", nome: "Revisar horas de entrega" },
    { id: "verba", nome: "Realocar esforço comercial" }
  ];

  var FUTURO = [
    { id: "segmento", nome: "Segmento inicial" },
    { id: "oferta", nome: "Oferta e preço" },
    { id: "campanhas", nome: "Campanhas" },
    { id: "meta", nome: "Caminho até a meta" }
  ];

  root.GookiAutoDados = {
    FONTES: FONTES, NUMEROS: NUMEROS, DEFINICOES: DEFINICOES, VOLUMES: VOLUMES,
    DIVERGENCIAS: DIVERGENCIAS, GRUPOS: GRUPOS, ADOCAO: ADOCAO, SEGMENTOS: SEGMENTOS,
    HIPOTESES: HIPOTESES, CAMPANHAS: CAMPANHAS, CHECK_CAMPOS: CHECK_CAMPOS,
    ACT_ITENS: ACT_ITENS, FUTURO: FUTURO,
    PROPOSTA: "automatizar o negócio com IA",
    DATA_PLANO: "30/12/2026"
  };
})(typeof window !== "undefined" ? window : globalThis);
