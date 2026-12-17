# App Gooki (estoque de matéria-prima)
Página estática (GitHub Pages) que conversa com uma API do Google Apps Script (`?action=hello|list|saida|entrada|undo|movs&k=CHAVE`).
As chaves de acesso NÃO ficam neste repositório: a chave vai no link (`?k=...`).
- `config.js`: URL /exec da API.
- Proteção por aparelho nasce **desligada**. `dispositivos.js` guarda as regras. `apps-script/Dispositivos.gs` é o trecho novo para colar no Apps Script já publicado, sem apagar as ações atuais. Enquanto essa versão não for implantada, o link segue abrindo e o painel da Ariane usa um modo local só naquele navegador.
