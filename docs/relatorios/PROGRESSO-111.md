# Progresso da 111: a voz

Pedido inteiro em `docs/111-PEDIDO.md`. Quem retomar começa aqui.

## 110
- `guarda-110`: `e0d5ab585c300d1df6214350011dd554d4f4347b`. Verificador: aprovado no `57cf334`; o commit a mais só acrescenta uma linha à lista das ações (a pergunta «a das 8 ou a das 16» só se responde com o dedo) e o documento gerado dela.
- «Verificar tudo» no `57cf334` (52821601001): falhou só na zona `voz`, por essa linha em falta. `t108-voz-frases` falhou por tempo e passou sozinho.
- «Verificar tudo» no `e0d5ab5`: 52829789159, a correr. O emulador arranca a seguir.
- `ccr-live-110`: por fazer (juntar o `guarda-110` e correr `docs/live/publicar.sh`, só no ramo).

## Medidas da 111
1500 frases novas de 10 pessoas inventadas; 748 de trabalho, o resto selado. «Certas» conta também as que fazem a pergunta certa.

| Frases de trabalho | 110: certas | 110: à primeira | 111 agora: certas | 111 agora: à primeira |
|---|---|---|---|---|
| pt-PT (448) | 62,7 | 46,4 | 95,8 | 91,5 |
| pt-BR (75) | 54,7 | 40,0 | 94,7 | 92,0 |
| en (75) | 56,0 | 44,0 | 98,7 | 90,7 |
| es (75) | 46,7 | 33,3 | 93,3 | 86,7 |
| fr (75) | 56,0 | 38,7 | 97,3 | 92,0 |

Erros graves nas frases de trabalho, 110: 16 perigos sem 112, 10 valores errados dados como certos, 5 gravações sem confirmação. 111 agora: 0, 1 e 0.

Estes números são das frases que se usaram para corrigir. Só valem como prova os das frases seladas, ainda por abrir.

## Acertos no medidor (não são melhorias da app)
- Folha da consulta, gráficos e títulos das folhas noutras línguas passaram a ser reconhecidos.
- Parar um cronómetro a falar guarda-o, como o botão: já não conta como gravação sem confirmação.
- Nome de medicamento vazio não é inventado: a folha pede-o.
- A linha pequena «Não percebi nenhum medicamento nesta frase» já não conta como pergunta falhada.

## O que falta
1. Regressões nos ensaios antigos: a primeira passagem encontrou água e chá lidos como leite, «metade», notas de perigo perdidas e ordens com o nome do registo. Corrigidas, a confirmar.
2. Metades seladas; aprender com o uso; ecrã «O que aprendi»; «Copiar frases que falharam»; botões já preenchidos quando não há ideia.
3. Ensaio das palavras pequenas, som, verificador e fecho.

## Agentes
Nenhum saiu.
