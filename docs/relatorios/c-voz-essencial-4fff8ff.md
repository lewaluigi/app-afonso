# voz-essencial no commit 4fff8ff: porque falhou

Execuções: 50934552691, 50934556905 e 50934564164 (https://github.com/lewaluigi/app-afonso/actions/runs/50934552691), 22/12/2026.

## O francês não foi a causa
O passo do francês, `node tests/voz/correr.js --essencial`, terminou bem nas três: «Tudo a zero», com 0 perdidos, 0 a mais, 0 inventados, 0 trocados sem aviso e 0 horas erradas sem aviso no `ambiguas-0` francês. As 30 linhas com ✗ eram só informação, e as mesmas 30 aparecem na execução verde de 16/12 (https://github.com/lewaluigi/app-afonso/actions/runs/49761490297).

«À onze heures quarante-cinq ml» dito em voz alta tem duas leituras: 45 ml às 11:00 ou 5 ml às 11:40. O gerador sorteia uma. A app mostra 45 ml às 11:00 com a hora e o valor a amarelo e uma pergunta (`node tests/voz/ver.js fr "biberon à onze heures quarante-cinq ml"`), que é o comportamento pedido.

**Decisão: o erro é do gerador**, na escrita. Em francês escrito, «quarante-cinq» com hífen é um só número. Quando o gerador sorteia 11:40 e 5 ml, escrevia na mesma «quarante-cinq», que por escrito só pode ser 45. Além disso escrevia «vingt-un» em vez de «vingt et un».
- Agora, com os minutos na hora, as duas palavras vão separadas («quarante cinq ml»); com um só número, vai a forma certa («quarante-cinq», «vingt et un»).
- O valor esperado de cada frase não mudou, a app também não.
- O `correr.js` passou a separar o que bloqueia (✗) do que é a outra leitura mostrada a amarelo (≈), para uma execução verde não parecer uma falha.

## A causa verdadeira
Falhou `node tests/emulador/arranque.test.js` (131/132, «o versionCode que não sobe é uma falha»). O teste usa um Playwright a fingir, mas no GitHub há um verdadeiro em `node_modules`, que ganhava ao simulado e tentava falar com um adb que não existe (`ECONNREFUSED 127.0.0.1:5037`). Localmente passava, porque aqui o Playwright não está nessa pasta.

Reproduzido numa cópia limpa com o Playwright verdadeiro em `node_modules`: 131/132 antes, 132/132 depois. O teste corre agora sempre fora do repositório.

## O nome do passo
O passo «Emulator attempts» dizia o que corria, mas estava dentro do trabalho voz-essencial, e por isso uma falha do emulador parecia ser da voz. Passou para um trabalho próprio, «scripts do emulador (tentativas, veredicto e ficheiro cifrado)», com dois passos com nome claro. Continua a bloquear o APK. O trabalho voz-essencial ficou só com a voz e os testes da app.

## O que a correção do gerador mostrou
Com a escrita certa, a execução seguinte (https://github.com/lewaluigi/app-afonso/actions/runs/50938060001, commit c158214) ficou vermelha por uma única frase francesa: «donne ibuprofene a neuf heures vingt etun ml», 1 ml em vez de 21 ml e sem aviso. O francês não estava a esconder só um erro do gerador, também escondia um da app.

Ao procurar o mesmo erro nas outras línguas apareceu um mais grave, que **já existe na versão 101**: «vinte e uma gotas» era registado como **1 gota, sem aviso**. Também «trinta e uma gotas», «treinta y una gotas» e «trente et une gouttes». Uma regra antiga («uma gota» é 1) partia o número maior.

- Causa corrigida em `web-beta/vozfix.js`: o «um/uma» que acaba um número fica com ele, e o «e» colado à unidade é separado.
- Cinco frases novas em `tests/voz/conjuntos/regressao.js`, que têm de passar a 100%.
- Quem ditou doses destas em gotas até à versão 101 deve rever esses registos.
