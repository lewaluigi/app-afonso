# O APK só sai com a página deste commit

Pedido do dono a 26/12. A app não muda: só o ensaio do emulador, a espera pelo site e o veredicto.

| Pedido | O que faz | Erros de propósito |
|---|---|---|
| 1. Comparar o commit, e não só o `APP_VER` | `pagina.js` compara cada script que a página está a correr, o `index.html` e o CSS com os ficheiros do commit. Um só ficheiro diferente bloqueia, e a mensagem diz qual. Se não se conseguir ler, também bloqueia | Z1, Z9, Z14, Z15 |
| 2. Esperar pelo site, com limite | `espera-site.sh` espera até 25 minutos que o site tenha os ficheiros deste commit. Se a publicação do site falhar, para logo. O emulador não arranca, e a mensagem é «O site não saiu» | Z10, Z11, Z13, Z16 a Z19, Z21 |
| 3. Emulador que não arranca | Ao fim de três tentativas bloqueia, no Android 6 e no 16, e a mensagem diz que decide o dono | Z2, Z12, Z20 |

A marca única é o próprio conteúdo dos ficheiros. Não foi preciso acrescentar um número à app, e dois commits com a mesma página contam como iguais.

## Testado localmente

- `node tests/emulador/pagina.test.js`: 16/16, com um browser e um service worker verdadeiros.
- `node tests/emulador/arranque.test.js`: 185/185.
- Com a app verdadeira no Chromium: a 105 contra a 105 dá igual; a 104 contra a 105, e a 105 com um só ficheiro mudado (`nlu.js` ou `app.css`), dão diferente.

## Testado no emulador do GitHub (26/12)

- Execução 52023524442, commit `1d4e65e`, Android 16 (API 36), WebView 133: «a página é a deste commit? igual». 72 de 74 verificações passaram e 2 não se puderam verificar. A app deste commit é a mesma que está nos testes (105).

## Por testar

- No mesmo emulador, uma página diferente da do commit, que tem de bloquear. Faz-se com a 106, que ainda não está publicada, depois do «Verificar tudo» verde e antes do primeiro push para o main.
- A espera pelo site (`espera-site.sh`) só corre numa publicação. Está provada localmente, não no GitHub.

## Erros de propósito

`TRABALHOS=4 python3 docs/relatorios/c-erros-de-proposito.py docs/relatorios/c-mutacoes-atual.txt`: 133 de 134 apanhados. O 8b deu «NÃO APLICADO», porque a linha dele mudou nesta correção. Foi atualizado e corrido à parte: apanhado. A zona `publicacao` passou, 5 de 5 partes.
