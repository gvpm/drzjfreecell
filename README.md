# DRZJ FreeCell

FreeCell estatico para GitHub Pages, feito para desktop e celular em landscape.

## Como publicar

1. Envie os arquivos para o repositorio GitHub.
2. No GitHub, abra `Settings > Pages`.
3. Selecione deploy da branch `main` e pasta `/root`.

## Funcionalidades

- Jogo FreeCell classico com 4 free cells, 4 fundacoes e 8 colunas.
- Timer, recorde local e estado salvo em `localStorage`.
- O tempo pausa quando o app esta fechado ou em segundo plano.
- Funciona sem internet depois da primeira abertura completa (baixa cerca de 5,5 MB).
- Desfazer movimentos.
- Auto-promocao opcional.
- Modo noturno em toda a interface, incluindo menus e tela de vitoria.
- Deck tradicional em SVG dentro de `assets/decks/traditional`.
- Estrutura preparada para deck personalizado em `assets/decks/custom`.

Tudo roda no navegador. Nao ha backend, login nem banco de dados.

Ao mudar `styles.css` ou `app.js`, suba o numero `?v=` no `index.html`. Se mudar as cartas, suba o `?v=` em `cardAsset`, no `app.js`. E assim que os aparelhos recebem a versao nova.
