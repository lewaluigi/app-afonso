REPROVADA, SHA 1f276b012553be39ddc10cd09e9f593bc45878c5

O que reprovei no 23182e9 está resolvido, e já não encontro nenhum perigo que a aabb025 mostrasse e que agora se cale. Fica uma perda de registos, mais estreita: um sinal pedido, colado a outro registo sem «e» nem vírgula, engole esse registo. Vem quase toda do a4dbe80 e devia tê-la apanhado na primeira ronda. O SHA é o do ficheiro `v7/SHA`; `relatorio.js` é igual ao do a4dbe80, byte a byte.

## O que reprova: o registo colado ao sinal perde-se

O 112 aparece, e bem. Ao tocar em registar, a frase inteira fica numa nota e o biberão, a fralda, o sono ou a temperatura deixam de contar nos totais e no relatório. O texto não se perde.

| Frase, escrita e em conversa | aabb025 grava | 1f276b0 grava |
|---|---|---|
| «as mãos estão roxas bebeu 80 ml às 11» | biberão de 80 ml | só uma nota |
| «a moleirinha está afundada bebeu 80 ml às 11» | biberão de 80 ml e sintoma | só uma nota |
| «olhos fechados e mole bebeu 80 ml às 11» | biberão de 80 ml e nota | só uma nota |
| «os lábios também estão azuis bebeu 80 ml às 11» | biberão de 80 ml | só uma nota |
| «as mãos estão roxas tem febre de 39,8» | temperatura 39,8 | só uma nota |
| «temperatura 39,8 às 10 a moleirinha está afundada» | temperatura 39,8 | só uma nota |
| «his soft spot is sunken he drank 80 ml at 11» | biberão de 80 ml | só uma nota |
| «las manos están moradas tomó 80 ml a las 11» | biberão de 80 ml | só uma nota |
| «ses mains sont violettes il a dormi de 13h à 14h» | sono | só uma nota |

Contagem, com sinais que o pedido trouxe:

| | Casos | Perdiam na aabb025 | Perdem na nova | Perda introduzida |
|---|---|---|---|---|
| Sinal primeiro, registo colado a seguir | 172 | 26 | 166 | **140** |
| Registo primeiro, sinal colado a seguir | 172 | 20 | 32 | **12** (todos com temperatura) |

- **Com «e» ou vírgula não se perde nada:** 400 casos com «e» entre o sinal e o registo, zero perdas em relação à aabb025. «As mãos estão roxas, bebeu 80 ml às 11» também grava os dois.
- **A toma de medicamento está protegida:** em «as mãos estão roxas dei paracetamol 2,5 ml às 14» a app pergunta «Falta uma toma?» antes de gravar.
- **É igual na aabb025 para os sinais antigos:** «os lábios estão azuis bebeu 80 ml às 11» já ficava só em nota. O trabalho alargou esse defeito às mãos, aos pés, à moleirinha e aos olhos fechados.
- **Porque reprova:** o critério é perda de dados introduzida, e o pedido é justamente para sinais ditos a meio de outra frase. A voz escreve muitas vezes sem pontuação. Se o dono aceitar que, nestes casos com o 112 à vista, a frase fique em nota, como já acontece com os lábios, não tenho mais nada que impeça.
- **Onde mexer:** no sítio que guarda como nota a parte do sinal. A nota devia acabar onde acaba o sinal, e o resto ser lido como registo. Resolvia também os sinais antigos.

## O que ficou resolvido

- **Registos perdidos no 23182e9:** nos 326 casos de d4, d5 e d6, onde a ronda anterior encontrou as perdas, zero perdas. Em 384 casos novos com corpo, registo e uma coisa azul, roxa ou cinzenta, com e sem pontuação, zero perdas e zero alarmes novos.
- **Atualização a meio:** não resta nenhuma chamada sem guarda, num ficheiro novo, a uma função que a aabb025 não tem. São só duas entre ficheiros, `lgFeverHtml` e `nluHues`, e todas têm guarda. Corri as 64 misturas possíveis dos seis ficheiros mudados, com 22 passagens cada: nenhum erro e os mesmos registos em todas, tomas incluídas. O mesmo ensaio no 23182e9 rebenta com «lgFeverHtml is not defined», por isso apanha o defeito.
- **Tempo, 6000 letras:** o bloqueio desapareceu. O texto repetitivo que demorava mais de 15 s demora 2,6 s em português e 0,3 s em inglês, com a máquina ocupada; na aabb025, 4,2 s e 1,5 s. Com mais seis textos repetitivos, o pior foi 3,9 s. Texto verosímil: de 0,5 a 1,8 s nas duas versões.

## Perigos

| Casos com 112 | aabb025 | 23182e9 | 1f276b0 |
|---|---|---|---|
| Ação e objeto antes da cor (928) | 636 | 700 | **746** |
| Negações e comparações (188) | 139 | 128 | **142** |
| Palavras pelo meio, novas (600) | 217 | 509 | **544** |
| Palavras pelo meio, c6 (972) | 514 | 972 | **972** |
| Ataque às regras, c3 (412) | 294 | 326 | **326** |

- **Perdidos em relação à aabb025: nenhum verdadeiro.** Os 43 da ronda anterior voltaram todos. Só se cala «found him in the blue cot», que é um berço azul.
- **148 casos novos meus:** 112 com aviso na aabb025, 118 na nova, nenhum perdido.
- O `t108-sinais` dá 780 de 780.

## Listas em frases sem sinal

Não mudou nenhuma, fora duas frases. «Comeu banana mole de olhos fechados às 12» passa a dar alarme e a comida fica «banana» em vez de «banana mole». «He ate blueberries and his hands are purple from them» fica com a comida certa, «blueberries».

## Notas para a próxima versão

- Em conversa, sem aviso nas duas versões: «os lábios têm um tom azul», «os lábios à volta estão azuis», «os lábios por dentro estão roxos», «não estava roxo e ficou», «his hands look alarmingly blue», «los labios tienen un tono azul». Escritas, mostram o 112.
- «His face has gone a funny grey» não mostra o 112 em lado nenhum, escrito ou em conversa, nas duas versões.
- Alarmes a mais novos, 4 em 224: «pintei as unhas de roxo», «a moleirinha para dentro não está» e a banana, duas vezes.

## O que correu e o que não testei

Corri os 4990 casos c1 a c8, os 2042 de d1, d4, d5 e d6, e 1738 novos (d7 a d10), nas cinco línguas, escritos e em conversa. Não testei o relatório do pediatra, microfone, voz lida, mãos livres, telemóvel verdadeiro, emulador nem «Verificar tudo». As misturas de versões correram só em português e sem o serviço que guarda os ficheiros em cache.

Ensaios em `P/v5/verificador/`: `corre7.js`, `corre27.js`, `d7.js` a `d10.js`, `mistura.js`, `perf2.js` e `perf4.js`; resultados em `v3/`.
