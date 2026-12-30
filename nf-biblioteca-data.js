/* Biblioteca de NF-e emitidas pela Gooki (CNPJ 48.080.107/0001-13).
 * Arquivos (DANFE PDF e XML) ficam apenas no Google Drive privado da Gooki — nunca neste repositório.
 * Pasta raiz no Drive: Gooki – Operação / Notas fiscais (id 1cx5zDV5TSXhb0IjzZ9QbxEs35RMarKpt)
 *
 * COMO ADICIONAR UMA NOVA NF-e EMITIDA:
 * 1. Suba o DANFE PDF e o XML na subpasta do mês (AAAA-MM) dentro de "Notas fiscais" no Drive da Gooki.
 * 2. Insira um novo objeto no TOPO do array NOTAS abaixo (mais recente primeiro) com pdfId e xmlId do Drive.
 * 3. Rode: node nf-biblioteca.test.js && node painel.test.js
 */
(function (root) {
  "use strict";

  var DRIVE_FOLDER_ID = "1cx5zDV5TSXhb0IjzZ9QbxEs35RMarKpt";
  var DRIVE_FOLDER_URL = "https://drive.google.com/drive/folders/" + DRIVE_FOLDER_ID;
  var DRIVE_SUBFOLDERS = {
    "2026-11": "https://drive.google.com/drive/folders/1kJ9XZ-2K1A_bC2VPCINtuSLRW8coxYF-",
    "2026-12": "https://drive.google.com/drive/folders/1Sr3Cn9eTKMwNu9_Fbw8UYoaZWtR7Tb7D"
  };
  var UPDATED_AT = "30/12/2026";

  var NOTAS = [
  {
    "numero": 280,
    "serie": "1",
    "data": "30/12/2026",
    "dataIso": "2026-12-30",
    "mes": "2026-12",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 1073.81,
    "itens": 7,
    "status": "gerada",
    "chave": "29261248080107000113550010000002801300002507",
    "pdfId": "1fLPZ_mOIcr86fog60riDi0Gj5slxRKaC",
    "xmlId": "1m3qt39XMRfQy6Sjy1QqW1wCZSYOF3yNj",
    "obs": ""
  },
  {
    "numero": 279,
    "serie": "1",
    "data": "29/12/2026",
    "dataIso": "2026-12-29",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 2671.59,
    "itens": 10,
    "status": "gerada",
    "chave": "29261248080107000113550010000002791300002492",
    "pdfId": "12pTEHEy-zriy_xmstJvi8nfZi2yqyMMK",
    "xmlId": "1XWbA8Gw8QDvr1uhYvWi5ObSG5Tb58tTi",
    "obs": ""
  },
  {
    "numero": 278,
    "serie": "1",
    "data": "28/12/2026",
    "dataIso": "2026-12-28",
    "mes": "2026-12",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 1261.54,
    "itens": 11,
    "status": "gerada",
    "chave": "29261248080107000113550010000002781300002487",
    "pdfId": "1mmylpO5RekG9--D4fFH0uLl1Anz8B2mF",
    "xmlId": "1LUf6mrQCzAhq2fNEoonzO8G3PbKnAEG3",
    "obs": ""
  },
  {
    "numero": 277,
    "serie": "1",
    "data": "24/12/2026",
    "dataIso": "2026-12-24",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 74.7,
    "itens": 1,
    "status": "gerada",
    "chave": "29261248080107000113550010000002771300002471",
    "pdfId": "1lWIX9ryIX8PNSDXtFcmPoCedutSnROhj",
    "xmlId": "1Se5URuYPM8JkUirHqeTG4wRhG96iuK2C",
    "obs": ""
  },
  {
    "numero": 276,
    "serie": "1",
    "data": "24/12/2026",
    "dataIso": "2026-12-24",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 149.4,
    "itens": 2,
    "status": "gerada",
    "chave": "29261248080107000113550010000002761300002466",
    "pdfId": "1eVUuitalJVRDkmUmEGMI6sq9Hokmbp_I",
    "xmlId": "18ycUxw4_5i7Sdi3qT0fpEdX1v9bAlS4z",
    "obs": ""
  },
  {
    "numero": 275,
    "serie": "1",
    "data": "23/12/2026",
    "dataIso": "2026-12-23",
    "mes": "2026-12",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 3231.89,
    "itens": 15,
    "status": "gerada",
    "chave": "29261248080107000113550010000002751300002450",
    "pdfId": "1DbZuIvzAVkmPLMqaevzPA3x6pP1_DDa8",
    "xmlId": "1im9SZ9S_Xvgj3aIsDOp_3KTuH9kHM0cZ",
    "obs": ""
  },
  {
    "numero": 274,
    "serie": "1",
    "data": "23/12/2026",
    "dataIso": "2026-12-23",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 174.3,
    "itens": 2,
    "status": "gerada",
    "chave": "29261248080107000113550010000002741300002445",
    "pdfId": "1rvUrD8N--M2c2-yzeVU396ZD4ovzCzby",
    "xmlId": "181hWGPGLJ6J1RIfdcmYGLhaYIHGmsNjT",
    "obs": ""
  },
  {
    "numero": 273,
    "serie": "1",
    "data": "22/12/2026",
    "dataIso": "2026-12-22",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 174.3,
    "itens": 2,
    "status": "cancelada",
    "chave": "29261248080107000113550010000002731300002430",
    "pdfId": "1zgE6rjN5aiVvCVDBFF0l7IM-E_7kaa7y",
    "xmlId": "1DTwb2YtGzyxxfO6utEPvID7bNunJ7wXl",
    "obs": "Cancelada e substituída pela NF 274 em 23/12/2026."
  },
  {
    "numero": 272,
    "serie": "1",
    "data": "22/12/2026",
    "dataIso": "2026-12-22",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 3262.18,
    "itens": 15,
    "status": "gerada",
    "chave": "29261248080107000113550010000002721300002424",
    "pdfId": "1oFtjGtQintIRPi7uloi_e-B-qRpi_fcK",
    "xmlId": "1lnxEBa6-cObDrU9zmKh8pnvLWfUvlgHm",
    "obs": ""
  },
  {
    "numero": 271,
    "serie": "1",
    "data": "22/12/2026",
    "dataIso": "2026-12-22",
    "mes": "2026-12",
    "cliente": "Poke Boss Paseo Itaigara",
    "grupo": "Poke Boss",
    "cnpj": "51.934.795/0001-46",
    "valor": 237,
    "itens": 1,
    "status": "gerada",
    "chave": "29261248080107000113550010000002711300002419",
    "pdfId": "1ut1H7cioRroV8jBO6UjgYssmlyPp8fHt",
    "xmlId": "1coAvb9ZiUVA8yiHte0FQ0YdiVG0sxL7Q",
    "obs": ""
  },
  {
    "numero": 270,
    "serie": "1",
    "data": "21/12/2026",
    "dataIso": "2026-12-21",
    "mes": "2026-12",
    "cliente": "Poke Boss Pituba",
    "grupo": "Poke Boss",
    "cnpj": "61.271.512/0001-87",
    "valor": 237,
    "itens": 1,
    "status": "gerada",
    "chave": "29261248080107000113550010000002701300002403",
    "pdfId": "12CFpEQeEaha72ZqXMuH9kfvr6EC-VzRh",
    "xmlId": "155OWWBGbEN1tdXGKYfenzil0kr44gJyQ",
    "obs": ""
  },
  {
    "numero": 269,
    "serie": "1",
    "data": "21/12/2026",
    "dataIso": "2026-12-21",
    "mes": "2026-12",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 2088.05,
    "itens": 11,
    "status": "gerada",
    "chave": "29261248080107000113550010000002691300002399",
    "pdfId": "1jzHdyn83K8xSnyRJeh5HvSEn6ZZ3ZWuP",
    "xmlId": "17j9ukr8jgn44zZyszZU76OwSI0suIpL0",
    "obs": ""
  },
  {
    "numero": 268,
    "serie": "1",
    "data": "18/12/2026",
    "dataIso": "2026-12-18",
    "mes": "2026-12",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 662.01,
    "itens": 4,
    "status": "gerada",
    "chave": "29261248080107000113550010000002681300002383",
    "pdfId": "16xrMk5mtt5cn8fProP29kRvmUqQzxvcx",
    "xmlId": "11A-sp3usqPTRJ3r548PhT85tXWhV-fxX",
    "obs": ""
  },
  {
    "numero": 267,
    "serie": "1",
    "data": "17/12/2026",
    "dataIso": "2026-12-17",
    "mes": "2026-12",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 3304.19,
    "itens": 13,
    "status": "enviada",
    "chave": "29261248080107000113550010000002671300002378",
    "pdfId": "1lYxSCL17eWEQ7LsH1zB6mnSTeOLL5a6W",
    "xmlId": "1dMhahnJvrIxIBN8MkdmPdvUXNf4bIlgV",
    "obs": ""
  },
  {
    "numero": 266,
    "serie": "1",
    "data": "16/12/2026",
    "dataIso": "2026-12-16",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 2960.83,
    "itens": 12,
    "status": "enviada",
    "chave": "29261248080107000113550010000002661300002362",
    "pdfId": "1rh1lfqfxrQd-fI-VUu3sfZktggFtU0ze",
    "xmlId": "1T0xW3cJ8r1pi0miVBR1tU8tXXvQ1vtR_",
    "obs": ""
  },
  {
    "numero": 265,
    "serie": "1",
    "data": "16/12/2026",
    "dataIso": "2026-12-16",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 3250.33,
    "itens": 13,
    "status": "cancelada",
    "chave": "29261248080107000113550010000002651300002349",
    "pdfId": "1DG-JlATGfg2ACviMWnnCNYx3ypdCZdkV",
    "xmlId": "1-297OvX8KEmFNh_NE8jRXf-xh5w6hKbA",
    "obs": "Cancelada e substituída pela NF 266 em 16/12/2026."
  },
  {
    "numero": 264,
    "serie": "1",
    "data": "15/12/2026",
    "dataIso": "2026-12-15",
    "mes": "2026-12",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 2016.11,
    "itens": 12,
    "status": "enviada",
    "chave": "29261248080107000113550010000002641100300063",
    "pdfId": "12eZ9NCMM3mR5JqY5iTme1LwLE4gV9R9t",
    "xmlId": "1COgaqpjDt-sSVixQ7Gmpugiya5b7Ye2v",
    "obs": ""
  },
  {
    "numero": 263,
    "serie": "1",
    "data": "10/12/2026",
    "dataIso": "2026-12-10",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 3065.84,
    "itens": 13,
    "status": "enviada",
    "chave": "29261248080107000113550010000002631300002328",
    "pdfId": "1nPzPKntdEqi8lb__w5FqmRbvBfWt_KbM",
    "xmlId": "10KLRnJ-EKTt202umPvTlYQl8cpIw_hCa",
    "obs": ""
  },
  {
    "numero": 256,
    "serie": "1",
    "data": "08/12/2026",
    "dataIso": "2026-12-08",
    "mes": "2026-12",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 3879.63,
    "itens": 17,
    "status": "enviada",
    "chave": "29261248080107000113550010000002561300002315",
    "pdfId": "1iO2wIALkBtMbmZadsDUum05NDBunzXfg",
    "xmlId": "18KJYXXV-t4VQmKfjqxToFljET7ZwzVVq",
    "obs": ""
  },
  {
    "numero": 255,
    "serie": "1",
    "data": "04/12/2026",
    "dataIso": "2026-12-04",
    "mes": "2026-12",
    "cliente": "Poke Boss Paseo Itaigara",
    "grupo": "Poke Boss",
    "cnpj": "51.934.795/0001-46",
    "valor": 237,
    "itens": 1,
    "status": "enviada",
    "chave": "29261248080107000113550010000002551300002300",
    "pdfId": "1uBkg6N1ymplCRP9RLbKlmUl0s7EP6V4u",
    "xmlId": "1GQPX7sWXDfdT-YLUJYe6e06wkmlVZI4l",
    "obs": ""
  },
  {
    "numero": 254,
    "serie": "1",
    "data": "04/12/2026",
    "dataIso": "2026-12-04",
    "mes": "2026-12",
    "cliente": "Poke Boss Pituba",
    "grupo": "Poke Boss",
    "cnpj": "61.271.512/0001-87",
    "valor": 237,
    "itens": 1,
    "status": "enviada",
    "chave": "29261248080107000113550010000002541300002299",
    "pdfId": "1MMgsj5oywxxUx0-_3jRFt08jGBMAb-0Q",
    "xmlId": "1y7_Fwpshr2R8CctQ4wdBGB-n59QjGVrG",
    "obs": ""
  },
  {
    "numero": 253,
    "serie": "1",
    "data": "03/12/2026",
    "dataIso": "2026-12-03",
    "mes": "2026-12",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 3195.6,
    "itens": 15,
    "status": "enviada",
    "chave": "29261248080107000113550010000002531300002283",
    "pdfId": "1YbYupKX8k7yeUuVRVJWOYXdO16W565lM",
    "xmlId": "1LOroUgi4mIgKnyHxnLyOEx37S6bqfN-l",
    "obs": ""
  },
  {
    "numero": 252,
    "serie": "1",
    "data": "03/12/2026",
    "dataIso": "2026-12-03",
    "mes": "2026-12",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 2253.41,
    "itens": 13,
    "status": "enviada",
    "chave": "29261248080107000113550010000002521300002278",
    "pdfId": "1phg8qAqarZL26CPVl0I28iPrNGH-EWfV",
    "xmlId": "1hMe6cAG3v6Xi4C6SbJ2BtPcwOAqy-1mr",
    "obs": ""
  },
  {
    "numero": 251,
    "serie": "1",
    "data": "01/12/2026",
    "dataIso": "2026-12-01",
    "mes": "2026-12",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 4387.94,
    "itens": 16,
    "status": "enviada",
    "chave": "29261248080107000113550010000002511300002262",
    "pdfId": "1uvQMxYS54gwjLJ6wWzO1gH0ITYNpOX-T",
    "xmlId": "1ViI8Sfma2G20H2gL3TMoawZobXfsY42F",
    "obs": ""
  },
  {
    "numero": 250,
    "serie": "1",
    "data": "27/11/2026",
    "dataIso": "2026-11-27",
    "mes": "2026-11",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 1219.98,
    "itens": 5,
    "status": "enviada",
    "chave": "29261148080107000113550010000002501300002253",
    "pdfId": "16MJUS7Wz5O-abrmUro1YGFdkgEer83tB",
    "xmlId": "1GC0ffswNIpRi49LpTquHOB_oLKrr99pL",
    "obs": ""
  },
  {
    "numero": 249,
    "serie": "1",
    "data": "26/11/2026",
    "dataIso": "2026-11-26",
    "mes": "2026-11",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 2314.99,
    "itens": 13,
    "status": "enviada",
    "chave": "29261148080107000113550010000002491300002244",
    "pdfId": "1ZjFWFnwJW-oRt80xRkCq5QoDOl8jF8pv",
    "xmlId": "1z3sGPAnMPQIoXXOlDqVncKVft5RdMPRT",
    "obs": ""
  },
  {
    "numero": 248,
    "serie": "1",
    "data": "26/11/2026",
    "dataIso": "2026-11-26",
    "mes": "2026-11",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 2608.37,
    "itens": 9,
    "status": "enviada",
    "chave": "29261148080107000113550010000002481300002239",
    "pdfId": "1qkgBAam9bX5P2GUZZLaU5RoCR59reMFJ",
    "xmlId": "1iacGMQY2pWrxCOiHZWvdQxqtd56wx3Fa",
    "obs": ""
  },
  {
    "numero": 247,
    "serie": "1",
    "data": "25/11/2026",
    "dataIso": "2026-11-25",
    "mes": "2026-11",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 3202.14,
    "itens": 14,
    "status": "enviada",
    "chave": "29261148080107000113550010000002471300002223",
    "pdfId": "1WE1sJa86b51YUMU2vl2KBkEythlg22t2",
    "xmlId": "1WBSgjpJtVRExSRcgrPnojZDN02GBvjJd",
    "obs": ""
  },
  {
    "numero": 246,
    "serie": "1",
    "data": "18/11/2026",
    "dataIso": "2026-11-18",
    "mes": "2026-11",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 2282.71,
    "itens": 15,
    "status": "enviada",
    "chave": "29261148080107000113550010000002461300002218",
    "pdfId": "1DZ7v949xb6VoM004BcaBBxI-JWNxtepg",
    "xmlId": "1CZwf5KCqtsHLJtjKjAepoQBMR90YdAcJ",
    "obs": ""
  },
  {
    "numero": 245,
    "serie": "1",
    "data": "18/11/2026",
    "dataIso": "2026-11-18",
    "mes": "2026-11",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 3983.06,
    "itens": 17,
    "status": "enviada",
    "chave": "29261148080107000113550010000002451300002202",
    "pdfId": "1o2eKkWdWGbanEfiAlJCnncdazAEPV3JT",
    "xmlId": "1AbSjHUaCmQjWqrqFmg6W0-fIBRWVYHAK",
    "obs": ""
  },
  {
    "numero": 244,
    "serie": "1",
    "data": "17/11/2026",
    "dataIso": "2026-11-17",
    "mes": "2026-11",
    "cliente": "Poke Boss Paseo Itaigara",
    "grupo": "Poke Boss",
    "cnpj": "51.934.795/0001-46",
    "valor": 237,
    "itens": 1,
    "status": "enviada",
    "chave": "29261148080107000113550010000002441300002191",
    "pdfId": "1c2YXSTAI_a_7SbKVTc-kkTr7GAfdmbEP",
    "xmlId": "1ULMkucNg8thrIB8O9kJdCvd9DlzNTD41",
    "obs": ""
  },
  {
    "numero": 243,
    "serie": "1",
    "data": "17/11/2026",
    "dataIso": "2026-11-17",
    "mes": "2026-11",
    "cliente": "Poke Boss Pituba",
    "grupo": "Poke Boss",
    "cnpj": "61.271.512/0001-87",
    "valor": 237,
    "itens": 1,
    "status": "enviada",
    "chave": "29261148080107000113550010000002431300002186",
    "pdfId": "1V88cXBJTVQqjiwJBRPifG4ROsxhECjJh",
    "xmlId": "1u1ds6d3GBREbx76nVD7z6XHB0NUXzxU4",
    "obs": ""
  },
  {
    "numero": 242,
    "serie": "1",
    "data": "16/11/2026",
    "dataIso": "2026-11-16",
    "mes": "2026-11",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 2071.32,
    "itens": 17,
    "status": "enviada",
    "chave": "29261148080107000113550010000002421300002170",
    "pdfId": "15Z2lUHf1TnL24EVCRPC3ug7dMIUTiCJ4",
    "xmlId": "1nTmodB6dbave4sFEWeeIe2xwumFB9B28",
    "obs": ""
  },
  {
    "numero": 241,
    "serie": "1",
    "data": "16/11/2026",
    "dataIso": "2026-11-16",
    "mes": "2026-11",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 2337.36,
    "itens": 18,
    "status": "enviada",
    "chave": "29261148080107000113550010000002411300002165",
    "pdfId": "1qZjItTaukuSFT8598vBAPtgHoxgUDZ65",
    "xmlId": "1REG_PWGTQN6GPUgWIKOHDWzEPadUWIRh",
    "obs": ""
  },
  {
    "numero": 240,
    "serie": "1",
    "data": "13/11/2026",
    "dataIso": "2026-11-13",
    "mes": "2026-11",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 2346.89,
    "itens": 15,
    "status": "enviada",
    "chave": "29261148080107000113550010000002401300002150",
    "pdfId": "1l-5nr5uDv10h2HfyVrJbTZoa0hLxQihG",
    "xmlId": "1iZxBM-vteYTOAMW_Q-OX4GMhkPqDwF7z",
    "obs": ""
  },
  {
    "numero": 239,
    "serie": "1",
    "data": "13/11/2026",
    "dataIso": "2026-11-13",
    "mes": "2026-11",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 2244.39,
    "itens": 15,
    "status": "enviada",
    "chave": "29261148080107000113550010000002391300002140",
    "pdfId": "1ITRg50s_VVIn1G2rzhYICFDvNcqs85FV",
    "xmlId": "1Jl6aHXOmgYrFfaLaSMycPXGj3SphJ4Yv",
    "obs": ""
  },
  {
    "numero": 238,
    "serie": "1",
    "data": "11/11/2026",
    "dataIso": "2026-11-11",
    "mes": "2026-11",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 2167.36,
    "itens": 16,
    "status": "enviada",
    "chave": "29261148080107000113550010000002381300002135",
    "pdfId": "1JxxQG8xqYekq_IITKlz8qqEncRramNUN",
    "xmlId": "1-lpGyl09lPfeaGZD1-tRotvlyovEbAZw",
    "obs": ""
  },
  {
    "numero": 237,
    "serie": "1",
    "data": "10/11/2026",
    "dataIso": "2026-11-10",
    "mes": "2026-11",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 1798,
    "itens": 12,
    "status": "enviada",
    "chave": "29261148080107000113550010000002371300002120",
    "pdfId": "1yE6_duaWXMDhEjMgs8JFYDXuJXAqJ4nX",
    "xmlId": "1-GNz0XKUucspshpdu3jdbEAYv-IRwSAs",
    "obs": ""
  },
  {
    "numero": 236,
    "serie": "1",
    "data": "07/11/2026",
    "dataIso": "2026-11-07",
    "mes": "2026-11",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 1491.78,
    "itens": 11,
    "status": "enviada",
    "chave": "29261148080107000113550010000002361300002114",
    "pdfId": "1pJlaiJbanQO4LcQqmESO29VlzqtUl1Ic",
    "xmlId": "1Wjeqq4rUnRBgpJYgeugmuF4HYsBYfWHL",
    "obs": ""
  },
  {
    "numero": 235,
    "serie": "1",
    "data": "05/11/2026",
    "dataIso": "2026-11-05",
    "mes": "2026-11",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 620.64,
    "itens": 3,
    "status": "enviada",
    "chave": "29261148080107000113550010000002351300002109",
    "pdfId": "17NGcqWxU_U_hGVTCtJAqlbiv74UC3PsI",
    "xmlId": "1HEJj5o3PxlEb90MEZ1fPUv5n2lI7YbzI",
    "obs": ""
  },
  {
    "numero": 234,
    "serie": "1",
    "data": "05/11/2026",
    "dataIso": "2026-11-05",
    "mes": "2026-11",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 214.56,
    "itens": 2,
    "status": "enviada",
    "chave": "29261148080107000113550010000002341300002098",
    "pdfId": "1mCzmBWHqeso54BHJlllzuWqPfRMsidLC",
    "xmlId": "1R92AE7_Yb2lPDJKhiWSaYwUJBuxgRPME",
    "obs": ""
  },
  {
    "numero": 233,
    "serie": "1",
    "data": "05/11/2026",
    "dataIso": "2026-11-05",
    "mes": "2026-11",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 174.56,
    "itens": 2,
    "status": "enviada",
    "chave": "29261148080107000113550010000002331300002082",
    "pdfId": "1z4-MVuEYGIWQJwWhyM7DvPcYeVHFSsfT",
    "xmlId": "11B2KfqXytozzRt2wTmPfV9FQZpentBdc",
    "obs": ""
  },
  {
    "numero": 232,
    "serie": "1",
    "data": "04/11/2026",
    "dataIso": "2026-11-04",
    "mes": "2026-11",
    "cliente": "Nutrimaster Alphaville",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0004-05",
    "valor": 2545.69,
    "itens": 14,
    "status": "enviada",
    "chave": "29261148080107000113550010000002321300002077",
    "pdfId": "1OTPaCYP7nPfPJXbi9sx83tRMfrmFOMIc",
    "xmlId": "1MXknW8uWSHGjo465imYGPxDatuuzq49y",
    "obs": ""
  },
  {
    "numero": 231,
    "serie": "1",
    "data": "04/11/2026",
    "dataIso": "2026-11-04",
    "mes": "2026-11",
    "cliente": "Nutrimaster Barra",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0002-43",
    "valor": 1406.27,
    "itens": 9,
    "status": "enviada",
    "chave": "29261148080107000113550010000002311300002061",
    "pdfId": "1y83l05DQHU-6sB7843igT2Gotw69HT4V",
    "xmlId": "1GY1XXezjhJHEDo7IaFlW0XzDHpjRX8Bo",
    "obs": ""
  },
  {
    "numero": 230,
    "serie": "1",
    "data": "03/11/2026",
    "dataIso": "2026-11-03",
    "mes": "2026-11",
    "cliente": "Nutrimaster Pituba",
    "grupo": "Nutrimaster",
    "cnpj": "13.784.362/0001-62",
    "valor": 1426.24,
    "itens": 8,
    "status": "enviada",
    "chave": "29261148080107000113550010000002301300002056",
    "pdfId": "1h_pyHRVc1sKt1lD5sz5VkbxbPfSX7lWJ",
    "xmlId": "1311VdI9o-n1DSXZtuSXTaT0k39iOPiYi",
    "obs": ""
  }
];

  function pdfViewUrl(id) {
    return id ? "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/view" : "";
  }
  function pdfDownloadUrl(id) {
    return id ? "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(id) : "";
  }
  function xmlDownloadUrl(id) {
    return id ? "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(id) : "";
  }
  function norm(s) {
    return String(s == null ? "" : s)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }
  function mesNome(mes) {
    var m = { "2026-11": "novembro nov 11/2026", "2026-12": "dezembro dez 12/2026" };
    return m[mes] || String(mes || "");
  }
  function bateCliente(nota, filtro) {
    if (!filtro || filtro === "todas") return true;
    var c = norm(nota.cliente);
    if (filtro === "alphaville") return c.indexOf("alphaville") >= 0;
    if (filtro === "pituba") return c.indexOf("nutrimaster pituba") >= 0;
    if (filtro === "barra") return c.indexOf("nutrimaster barra") >= 0;
    if (filtro === "outros") return c.indexOf("nutrimaster") < 0;
    return true;
  }
  function buscar(lista, query, filtroCliente) {
    var q = norm(query).trim();
    return (lista || NOTAS).filter(function (n) {
      if (!bateCliente(n, filtroCliente)) return false;
      if (!q) return true;
      var valBr = Number(n.valor || 0).toFixed(2).replace(".", ",");
      var hay = norm([
        "nf " + n.numero,
        String(n.numero),
        n.cliente,
        n.data,
        n.mes,
        mesNome(n.mes),
        valBr,
        n.status,
        n.cnpj,
        n.obs
      ].join(" "));
      return q.split(/\s+/).every(function (tok) { return hay.indexOf(tok) >= 0; });
    });
  }
  function achar(numero) {
    var num = Number(numero);
    for (var i = 0; i < NOTAS.length; i++) {
      if (Number(NOTAS[i].numero) === num) return NOTAS[i];
    }
    return null;
  }
  function resumo(lista) {
    var arr = lista || NOTAS;
    var ativas = 0, canceladas = 0, valorAtivo = 0;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].status === "cancelada") {
        canceladas++;
      } else {
        ativas++;
        valorAtivo += Number(arr[i].valor || 0);
      }
    }
    return {
      total: arr.length,
      ativas: ativas,
      canceladas: canceladas,
      valorAtivo: Math.round(valorAtivo * 100) / 100
    };
  }

  root.GookiNFBiblioteca = {
    DRIVE_FOLDER_ID: DRIVE_FOLDER_ID,
    DRIVE_FOLDER_URL: DRIVE_FOLDER_URL,
    DRIVE_SUBFOLDERS: DRIVE_SUBFOLDERS,
    UPDATED_AT: UPDATED_AT,
    NOTAS: NOTAS,
    pdfViewUrl: pdfViewUrl,
    pdfDownloadUrl: pdfDownloadUrl,
    xmlDownloadUrl: xmlDownloadUrl,
    buscar: buscar,
    achar: achar,
    resumo: resumo
  };
})(typeof window !== "undefined" ? window : globalThis);
