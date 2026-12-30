/* Psiconutrição — Plano PDCA. Números e fontes da pesquisa de 30/12/2026.
   Nenhum número desta página foi inventado: cada KPI aponta para a fonte. */
(function (root) {
  "use strict";

  var FONTES = {
    cfp: { nome: "CFP — Quantos somos (08/12/2026)", url: "https://www2.cfp.org.br/infografico/quantos-somos/" },
    inep2025: { nome: "INEP — Microdados Censo da Educação Superior 2025", url: "https://download.inep.gov.br/microdados/microdados_censo_educacao_superior_2025.zip" },
    inep2023: { nome: "INEP — Microdados Censo da Educação Superior 2023", url: "https://download.inep.gov.br/microdados/microdados_censo_da_educacao_superior_2023.zip" },
    inep2024: { nome: "INEP — Sinopse Educação Superior 2024", url: "https://download.inep.gov.br/informacoes_estatisticas/sinopses_estatisticas/sinopses_educacao_superior/sinopse_educacao_superior_2024.zip" },
    censoPsi1: { nome: "CFP — CensoPsi vol. 1 (2021–2022)", url: "https://site.cfp.org.br/wp-content/uploads/2022/12/Censo_psicologia_Vol1_WEB.pdf" },
    censoPsi2: { nome: "CFP — CensoPsi vol. 2 (2021–2022)", url: "https://site.cfp.org.br/wp-content/uploads/2022/12/Censo_psicologia_Vol2_WEB.pdf" },
    ibge: { nome: "IBGE SIDRA — tabela 10063", url: "https://sidra.ibge.gov.br/tabela/10063" },
    cfnCamara: { nome: "CFN na Câmara — audiência 07/04/2026 (Manuela Dolinsky)", url: "https://www2.camara.leg.br/atividade-legislativa/comissoes/comissoes-permanentes/casp/apresentacoes-em-audiencias-publicas/2026/audiencia-publica-07-04-2026-manuela-dolinsky" },
    msCamara: { nome: "Ministério da Saúde na Câmara — audiência 07/04/2026", url: "https://www2.camara.leg.br/atividade-legislativa/comissoes/comissoes-permanentes/casp/apresentacoes-em-audiencias-publicas/2026/audiencia-publica-07-04-2026-livia-angela-silva" },
    cfnPlanilha: { nome: "CFN — Quadro estatístico 2º trim. 2024", url: "https://cfn.org.br/wp-content/uploads/2024/07/Quadro-Estatistico-2-trim-2024.xlsx" },
    trafius: { nome: "Trafius — CPM médio Facebook Ads Brasil 2026", url: "https://trafius.com.br/blog/cpm-medio-facebook-ads-brasil-2026" },
    cactus: { nome: "Paraíba Business — 9,1% já usaram chatbot para simular terapia (2026)", url: "https://paraibabusiness.com.br/saude-mental-91-dos-brasileiros-ja-usaram-chatbots-para-simular-terapia-diz-panorama/" },
    cetic: { nome: "O Tempo / Cetic.br — IA como conselheira emocional (2026)", url: "https://www.otempo.com.br/brasil/2026/8/31/confidente-mais-da-metade-dos-brasileiros-ja-usa-ia-como-conselheira-emocional" },
    cnn: { nome: "CNN Brasil — 7 em cada 10 usam IA para dúvidas de saúde (2026)", url: "https://www.cnnbrasil.com.br/tecnologia/7-em-cada-10-brasileiros-usam-ia-para-tirar-duvidas-de-saude-aponta-estudo/" },
    exame: { nome: "Exame — Dieta com ChatGPT (2026)", url: "https://exame.com/inteligencia-artificial/dieta-com-chatgpt-ate-que-ponto-e-seguro-pedir-um-plano-alimentar-a-ia/" },
    pwc: { nome: "PwC via UOL — brasileiros, IA e dúvidas de saúde (2026)", url: "https://blog.publicidade.uol.com.br/insights/brasileiros-ia-duvidas-saude-pwc/" },
    ticSaude: { nome: "Cetic.br — TIC Saúde 2025, IA nos estabelecimentos", url: "https://cetic.br/noticia/uso-de-inteligencia-artificial-avanca-na-saude-brasileira-mas-ainda-se-concentra-em-tarefas-operacionais/" },
    apaDez: { nome: "APA — psicólogos cautelosos com chatbots (dez/2026)", url: "https://www.apa.org/news/press/releases/2026/12/psychologists-wary-chatbots" },
    apaJun: { nome: "APA — pacientes, chatbots e saúde mental (jun/2026)", url: "https://www.apa.org/news/press/releases/2026/06/patients-chatbots-mental-health" },
    trends: { nome: "Google Trends — comparação pendente (Brasil, 12 meses)", url: "https://trends.google.com.br/trends/explore?date=today%2012-m&geo=BR&q=ChatGPT%20terapia,IA%20psic%C3%B3logo,nutricionista%20IA,plano%20alimentar%20com%20IA,dieta%20ChatGPT" },
    latam: { nome: "LATAM (2025) — 113 estudantes brasileiros; 92% já usaram IA", url: "https://revistalatam.redilat.org/index.php/lt/article/view/4390" },
    conedu: { nome: "CONEDU (2026) — 69,8% de 96 estudantes usavam IA ao menos semanalmente", url: "https://editorarealize.com.br/editora/anais/conedu/2026/TRABALHO_COMPLETO_EV233_ID17244_TB8936_21102026153717.pdf" },
    apaEarly: { nome: "APA Monitor (2025) — IA e psicólogos em início de carreira", url: "https://www.apa.org/monitor/2025/11-12/ai-use-early-career-psychologists" },
    doctoralia: { nome: "Doctoralia (2026) — motivos de uso de IA em saúde no Brasil", url: "https://medicinasa.com.br/ia-ansiedade/" },
    apaPrat: { nome: "APA (2025) — relatório de prática profissional", url: "https://www.apa.org/pubs/reports/practitioner/2025" },
    g1Psi: { nome: "G1/BBC (2025) — psicólogos que usam IA no trabalho", url: "https://g1.globo.com/tecnologia/noticia/2025/12/09/os-psicologos-que-usam-ia-como-ferramenta-de-trabalho-e-os-riscos-dessa-pratica-na-terapia.ghtml" },
    oglobo: { nome: "O Globo (2026) — IA, medo e sessões de terapia", url: "https://oglobo.globo.com/saude/noticia/2026/09/27/ia-em-analise-avanco-tecnologico-causa-medo-conflitos-e-desafia-sessoes-de-terapia.ghtml" },
    npr: { nome: "NPR (2023) — chatbot Tessa e transtornos alimentares", url: "https://www.npr.org/sections/health-shots/2023/06/08/1180838096/an-eating-disorders-chatbot-offered-dieting-advice-raising-fears-about-ai-in-hea" },
    springer: { nome: "Springer (2026) — estudantes de Nutrição no México e percepção da IA", url: "https://link.springer.com/chapter/10.1007/978-981-95-4423-3_46" },
    ufv: { nome: "UFV (2025) — privacidade entre estudantes de Enfermagem e Nutrição", url: "https://www3.dti.ufv.br/sia/vicosa/2025/trabalhos/22492" },
    mbaNutri: { nome: "Pesquisa MBA USP/Esalq noticiada em 2026 — IA na Nutrição", url: "https://mundial.fm.br/egressa-da-unijui-desenvolve-pesquisa-sobre-o-uso-de-inteligencia-artificial-na-nutricao/" },
    crn10: { nome: "CRN-10 (2026) — nota técnica sobre IA na atuação do nutricionista", url: "https://crn10.org.br/wp-content/uploads/2026/04/Nota-Tecnica-CRN-10-Uso-de-Inteligencia-Artificial-na-Atuacao-do-Nutricionista.pdf" },
    leiNutri: { nome: "Lei 6.583/1978 — exercício da Nutrição", url: "https://www.legisweb.com.br/legislacao/htm/lei_00065831978" },
    leiPsi: { nome: "Lei 5.766/1971 — exercício da Psicologia", url: "https://modeloinicial.com.br/lei/L-5766-1971/exercicio-profissao-das-inscricoes-@____IV" },
    cfpIa: { nome: "CFP — posicionamento sobre IA na prática psicológica (jul/2025)", url: "https://site.cfp.org.br/cfp-divulga-posicionamento-sobre-inteligencia-artificial-no-contexto-da-pratica-psicologica/" },
    cfpNota: { nome: "CFP — nota SEI (set/2025)", url: "https://site.cfp.org.br/wp-content/uploads/2025/09/SEI_CFP-2402857-Nota.pdf" },
    cfpGuias: { nome: "CFP — cartilhas de IA na Psicologia (dez/2025)", url: "https://site.cfp.org.br/cfp-lanca-cartilhas-destacando-a-inteligencia-artificial-na-psicologia/" },
    cfp924: { nome: "Resolução CFP 9/2024 — atendimento mediado por tecnologia", url: "https://psinotaai.com/resolucao-cfp-09-2024" },
    cfn856: { nome: "CFN — atualização do código de ética e IA (2026)", url: "https://cfn.org.br/cfn-atualiza-codigo-de-etica-e-reforca-protecao-ao-paciente-e-a-pratica-profissional-na-nutricao/" },
    g1Cfn: { nome: "G1 (2026) — nutricionistas e IA no novo código", url: "https://g1.globo.com/saude/noticia/2026/04/28/nutricionistas-passam-a-ser-proibidos-de-usar-ia-para-simular-resultados-veja-o-que-muda-com-novo-codigo.ghtml" },
    cfn156: { nome: "Resolução CFN 156/2026 — vigência adiada para 23/01/2027", url: "https://www.legisweb.com.br/legislacao/?id=498532" },
    cfn599: { nome: "Resolução CFN 599/2018", url: "https://cfn.org.br/wp-content/uploads/2026/04/RESOLUCAO-CFN-No-599_2018.pdf" },
    eticaPsi: { nome: "Código de Ética do Psicólogo — divulgação profissional", url: "https://crppr.org.br/orientacoes/divulgacao-profissional/" },
    lgpd: { nome: "LGPD — Lei 13.709/2018", url: "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm" },
    cbs: { nome: "CBS News (2025) — processo contra a OpenAI", url: "https://www.cbsnews.com/news/openai-changes-will-be-made-chatgpt-after-parents-of-teen-who-died-by-suicide-sue/" }
  };

  var NUMEROS = {
    psiRegistrados: 616817,
    psiEstudantes: 410342,
    psiFormados: { 2023: 42706, 2024: 49065, 2025: 44231 },
    psiPublico: 1027159,
    nutriRegistradas: 264695,
    nutriEstudantes: 207008,
    nutriEadPct: 55.5,
    nutriFormados: { 2023: 22383, 2024: 22419, 2025: 24363 },
    nutriPublico: 471703,
    clinicaPsi: 371028,
    clinicaNutri: 144788,
    clinicaAprox: 516000,
    total: 1498862,
    preco: 100,
    conversaoOtimista: 0.01,
    conversaoCautela: 0.001,
    custoImposto: 0.5,
    psiBruto1: 1027159,
    nutriBruto1: 471703,
    vendas1: 14989,
    bruto1: 1498862,
    liquido1: 749431,
    bruto01: 149886,
    liquido01: 74943,
    metaVendas: 500,
    metaBruto: 50000,
    cpm: 38,
    ads: {
      c1: { conv: 0.01, impressoes: 50000, gasto: 1900, cpa: 3.8, lucro: 23100, roi: 12.2, roiTipo: "x", nivel: "verde" },
      c01: { conv: 0.001, impressoes: 500000, gasto: 19000, cpa: 38, lucro: 6000, roi: 32, roiTipo: "pct", nivel: "amarelo" },
      c003: { conv: 0.0003, impressoes: 1667000, gasto: 63300, cpa: 127, lucro: -38300, roi: -61, roiTipo: "pct", nivel: "vermelho" }
    }
  };

  var SUBGRUPOS = [
    { id: "psi-reg", area: "Psicologia", nome: "Registrados no CFP/CRPs", valor: 616817, quando: "08/12/2026", fontes: ["cfp"] },
    { id: "psi-est", area: "Psicologia", nome: "Estudantes de bacharelado", valor: 410342, quando: "INEP 2025", extra: "92,8% em instituições privadas (380.659)", fontes: ["inep2025"] },
    { id: "psi-f23", area: "Psicologia", nome: "Concluintes 2023", valor: 42706, quando: "2023", fontes: ["inep2023"] },
    { id: "psi-f24", area: "Psicologia", nome: "Concluintes 2024", valor: 49065, quando: "2024", fontes: ["inep2024"] },
    { id: "psi-f25", area: "Psicologia", nome: "Concluintes 2025", valor: 44231, quando: "2025", fontes: ["inep2025"] },
    { id: "nut-reg", area: "Nutrição", nome: "Registradas no CFN/CRNs", valor: 264695, quando: "1º tri/2026", extra: "O Ministério da Saúde informou 220.152 ativos em 2025. O salto não foi explicado nas fontes.", fontes: ["cfnCamara", "msCamara"] },
    { id: "nut-est", area: "Nutrição", nome: "Estudantes de bacharelado", valor: 207008, quando: "INEP 2025", extra: "55,5% em EaD (114.949); 91,5% em instituições privadas (189.391)", fontes: ["inep2025"] },
    { id: "nut-f23", area: "Nutrição", nome: "Concluintes 2023", valor: 22383, quando: "2023", fontes: ["inep2023"] },
    { id: "nut-f24", area: "Nutrição", nome: "Concluintes 2024", valor: 22419, quando: "2024", fontes: ["inep2024"] },
    { id: "nut-f25", area: "Nutrição", nome: "Concluintes 2025", valor: 24363, quando: "2025", fontes: ["inep2025"] },
    { id: "clinica", area: "Clínica", nome: "Área clínica estimada", valor: 516000, quando: "Estimativa", extra: "Cerca de 371 mil psicólogos (73% dos que atuam) + cerca de 144,8 mil nutricionistas (54,7%). Estimativa B e C da pesquisa.", fontes: ["censoPsi2", "cfnCamara"], estimativa: true }
  ];

  var DORES = [
    { id: "chatbot", valor: "9,1%", titulo: "Já usaram chatbot para simular terapia", detalhe: "9,1% das 4.601 pessoas ouvidas pelo Instituto Cactus e pela AtlasIntel já usaram chatbots para simular terapia.", fontes: ["cactus"], nivel: "amarelo" },
    { id: "ia-saude", valor: "54% · 46,8%", titulo: "Nutrição e saúde mental na IA", detalhe: "Em pesquisa da Olá Doutor com 500 adultos, 54% buscaram informações de nutrição e alimentação na IA e 46,8% buscaram sobre saúde mental.", fontes: ["cnn"], nivel: "amarelo" },
    { id: "ia-errada", valor: "47%", titulo: "Orientação de IA errada ou arriscada", detalhe: "Entre quem levou uma orientação de IA a um profissional, 47% souberam que ela estava errada ou era arriscada.", fontes: ["doctoralia"], nivel: "vermelho" },
    { id: "ia-primeiro", valor: "69% · 66%", titulo: "IA primeiro; profissional ainda influencia", detalhe: "A PwC apurou que 69% dos brasileiros recorrem primeiro à IA diante de uma dúvida de saúde, mas os profissionais de saúde continuam sendo a maior influência nas decisões, citados por 66%.", fontes: ["pwc"], nivel: "azul" },
    { id: "apa", valor: ">40%", titulo: "Psicólogos dos EUA temem substituição", detalhe: "Mais de 40% dos 1.083 psicólogos ouvidos nos EUA temem que a IA substitua parte ou todas as suas funções. 43% a usam ao menos mensalmente para trabalhar. Não há pesquisa nacional representativa equivalente no Brasil.", fontes: ["apaDez"], nivel: "amarelo" }
  ];

  var HIPOTESES = [
    { id: "h-inativos", texto: "Psicólogos não atuantes podem sentir insegurança para voltar ao mercado por estarem desatualizados em IA. Não há dados sobre esse grupo." },
    { id: "h-recem", texto: "Recém-formados podem perder os primeiros pacientes para chatbots. Não há dado específico para esse grupo." },
    { id: "h-perda", texto: "Psicólogos e nutricionistas brasileiros podem já estar perdendo pacientes por causa da IA. Os dados mostram uso da IA pela população, não perda efetiva de pacientes nem redução de faturamento." },
    { id: "h-clinica", texto: "Uma campanha sobre comportamento alimentar e IA, ligando ansiedade e alimentação, conversaria com as duas profissões. É uma inferência." },
    { id: "h-nutri-est", texto: "Estudantes de nutrição no Brasil podem temer ficar sem espaço no mercado. Não há estudo brasileiro específico sobre esse medo." },
    { id: "h-trends", texto: "Não se sabe quais termos de busca crescem nem quais têm mais interesse, porque o Google Trends não retornou dados." }
  ];

  var PRODUTOS = [
    { id: "estagio", nome: "Do estágio ao 1º paciente", nicho: "Estudantes e recém-formados", seguro: true, lider: "André e Ariane, como formandos", nota: "Produto para estudantes: o mais seguro enquanto não há CRP/CRN." },
    { id: "plano", nome: "Plano Alimentar na Prática", nicho: "Estudantes e início de carreira em Nutrição", seguro: true, lider: "Ariane, formanda em Nutrição", nota: "Material de estudo e organização. Sem apresentar-se como nutricionista." },
    { id: "consultorio", nome: "Consultório do Zero", nicho: "Recém-formados", seguro: true, lider: "Os dois, como formandos", nota: "Organização, agenda e primeiros passos. Sem protocolo clínico." },
    { id: "agenda", nome: "Agenda cheia sem convênio", nicho: "Autônomos e recém-ingressantes", seguro: false, lider: "Os dois, como formandos", nota: "Captação e rotina. Evitar promessa de resultado." },
    { id: "digital", nome: "Da clínica ao digital", nicho: "Profissionais em atuação", seguro: false, lider: "Os dois, como formandos", nota: "Presença digital e organização. Sem título profissional." },
    { id: "volta", nome: "Volta à clínica em 90 dias", nicho: "Psicólogos não atuantes", seguro: false, lider: "André, formando em Psicologia", nota: "Hipótese sem validação para este grupo." },
    { id: "biblioteca", nome: "Biblioteca de materiais para pacientes", nicho: "Nutricionistas atuantes", seguro: false, lider: "Ariane, formanda em Nutrição", nota: "O mais pronto da lista. Materiais educativos; revisão de nutricionista registrado quando o conteúdo for clínico." },
    { id: "carro", nome: "Comer emocional na prática clínica", nicho: "Área clínica (as duas profissões)", seguro: false, lider: "Os dois, com revisão de um CRN e um CRP", nota: "Curso conjunto carro-chefe. Conteúdo clínico para profissionais deve esperar os registros ou ter coautoria efetiva de profissionais registrados.", carroChefe: true },
    { id: "guia-estudo", nome: "Guia de estudo crítico com IA", nicho: "Estudantes de psicologia", seguro: true, lider: "André", nota: "Conferir respostas da IA, citar o uso dela e exercitar raciocínio com casos fictícios." },
    { id: "kit-inicio", nome: "Kit de organização do início do consultório", nicho: "Psicólogos recém-formados", seguro: true, lider: "André, com revisão de psicólogo registrado", nota: "Modelos de agenda, consentimento e revisão de textos gerados por IA." },
    { id: "rotina-ia", nome: "Rotina administrativa com IA", nicho: "Psicólogos atuantes", seguro: false, lider: "André, com revisão de psicólogo registrado", nota: "Transcrição somente com consentimento, anonimização e revisão humana." },
    { id: "guia-clinica-ia", nome: "Guia para acolher o que o paciente traz da IA", nicho: "Área clínica", seguro: false, lider: "Os dois, com revisão de um CRN e um CRP", nota: "Organizar a conversa sobre o que o paciente trouxe da IA e a diferença entre orientação automática e acompanhamento humano." },
    { id: "casos-nutri", nome: "Casos fictícios: planos alimentares gerados por IA", nicho: "Estudantes de nutrição", seguro: true, lider: "Ariane", nota: "Comparar e corrigir planos alimentares gerados por IA, só com casos fictícios." },
    { id: "check-ia", nome: "Checklist para revisar rascunhos da IA", nicho: "Nutricionistas atuantes", seguro: false, lider: "Ariane, com revisão de nutricionista registrado", nota: "Biblioteca de materiais educativos e checklist de revisão." }
  ];

  var CAMPANHAS = [
    {
      id: "est-psi", nome: "Estudantes de psicologia",
      dor: "Uso frequente de IA nos estudos e receio de estudo superficial e desvalorização.",
      produto: "Do estágio ao 1º paciente · Guia de estudo crítico com IA",
      gancho: "Estudar com IA é saber conferir o que ela responde.",
      formato: "Carrossel colega a colega, com um caso fictício.",
      fontes: ["latam", "conedu"]
    },
    {
      id: "recem-psi", nome: "Psicólogos recém-formados",
      dor: "Começar com carga administrativa e aprender a usar IA sem errar.",
      produto: "Consultório do Zero · Kit de organização do início do consultório",
      gancho: "Do estágio ao primeiro paciente: o que organizar antes da primeira sessão.",
      formato: "Reel curto + checklist para salvar.",
      fontes: ["apaEarly", "doctoralia"]
    },
    {
      id: "psi-atu", nome: "Psicólogos atuantes",
      dor: "Temor de vazamento de dados e de respostas incorretas; tempo gasto com escrita e burocracia.",
      produto: "Da clínica ao digital · Rotina administrativa com IA",
      gancho: "Menos tempo com tarefas repetitivas, mais atenção à pessoa.",
      formato: "Post estático com 3 cuidados: consentimento, anonimização, revisão humana.",
      fontes: ["apaPrat", "g1Psi", "apaDez"]
    },
    {
      id: "psi-nao", nome: "Psicólogos não atuantes",
      dor: "Sem evidência específica encontrada. Hipótese: insegurança para voltar, inclusive por IA.",
      produto: "Volta à clínica em 90 dias",
      gancho: "Voltar à clínica pede um plano, não um salto.",
      formato: "Série de 3 stories com perguntas, sem dado inventado.",
      fontes: ["censoPsi1", "apaEarly"],
      hipotese: true
    },
    {
      id: "clinica", nome: "Área clínica (as duas profissões)",
      dor: "Pacientes levam à consulta conclusões, autodiagnósticos e dietas geradas por IA.",
      produto: "Comer emocional na prática clínica · Guia para acolher o que o paciente traz da IA",
      gancho: "Seu paciente já conversa com a IA. Saiba acolher o que ele traz para a consulta.",
      formato: "Vídeo conjunto Ariane + André, 45–60 s, sem caso real.",
      fontes: ["oglobo", "exame", "doctoralia", "npr"]
    },
    {
      id: "est-nut", nome: "Estudantes de nutrição",
      dor: "Dúvida sobre a confiabilidade das respostas da IA; preocupação com privacidade.",
      produto: "Plano Alimentar na Prática · Casos fictícios de planos gerados por IA",
      gancho: "O plano da IA parece pronto. O estudo começa quando você confere.",
      formato: "Carrossel com um plano fictício e 4 pontos de checagem.",
      fontes: ["springer", "ufv"]
    },
    {
      id: "nut-atu", nome: "Nutricionistas atuantes",
      dor: "Pacientes chegam com dietas da IA, às vezes muito restritivas.",
      produto: "Biblioteca de materiais para pacientes · Checklist para revisar rascunhos da IA",
      gancho: "Seu paciente já conversa com a IA. Saiba acolher o que ele traz para a consulta.",
      formato: "Post com um material educativo de exemplo, marcado como rascunho.",
      fontes: ["exame", "mbaNutri", "crn10"]
    }
  ];

  var FUNIL = [
    { id: "gratis", nome: "Conteúdo gratuito", texto: "Posts e vídeos que esquentam o público, sem oferta." },
    { id: "lista", nome: "Lista ou comunidade", texto: "Quem se interessa entra numa lista ou comunidade." },
    { id: "isca", nome: "Isca", texto: "Material gratuito útil, alinhado à dor do subgrupo." },
    { id: "oferta", nome: "Oferta", texto: "Só então o produto pago, depois do aquecimento." }
  ];

  var CHECK_CAMPOS = [
    { id: "conversao", nome: "Taxa de conversão real" },
    { id: "cac", nome: "CAC / CPA" },
    { id: "cpm", nome: "CPM real" },
    { id: "roi", nome: "ROI" },
    { id: "receita", nome: "Receita" },
    { id: "lucro", nome: "Lucro líquido" },
    { id: "leads", nome: "Leads" }
  ];

  var ACT_ITENS = [
    { id: "manter", nome: "Manter, ajustar ou pausar cada campanha" },
    { id: "produto", nome: "Revisar o produto (promessa, público, ética)" },
    { id: "verba", nome: "Realocar a verba conforme o CHECK" },
    { id: "fontes", nome: "Conferir se algum número ou fonte mudou" }
  ];

  var FUTURO = [
    { id: "produtos", nome: "Definição de produtos" },
    { id: "campanhas", nome: "Campanhas" },
    { id: "investimento", nome: "Investimento" },
    { id: "retorno", nome: "Retorno" }
  ];

  root.GookiPsicoDados = {
    FONTES: FONTES,
    NUMEROS: NUMEROS,
    SUBGRUPOS: SUBGRUPOS,
    DORES: DORES,
    HIPOTESES: HIPOTESES,
    PRODUTOS: PRODUTOS,
    CAMPANHAS: CAMPANHAS,
    FUNIL: FUNIL,
    CHECK_CAMPOS: CHECK_CAMPOS,
    ACT_ITENS: ACT_ITENS,
    FUTURO: FUTURO,
    ANGULO: "Seu paciente já conversa com a IA. Saiba acolher o que ele traz para a consulta.",
    EVITAR: "quem usa IA substitui quem não usa",
    DATA_PLANO: "30/12/2026",
    CFN_VIGENCIA: "23/01/2027"
  };
})(typeof window !== "undefined" ? window : globalThis);
