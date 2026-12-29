REPROVADA 2375f188c55bfc23d513862ab7d4458484e070c8

# Verificação independente, 4.ª ronda

Motivo: o corte novo resolve as frases da ronda anterior, mas só quando o registo começa por uma palavra da lista. Com formas de falar muito comuns («dei-lhe 80 ml às 11», «mudei a fralda às 9», «I gave him 80 ml at 11», «j'ai donné 80 ml à 11h») o registo continua a desaparecer. A versão velha (aabb025) grava-o. A nova guarda só uma nota com a frase toda ou, com medicamentos, pára na pergunta «Falta uma toma?».

Há também um perigo que não apanhei antes: em conversa, mãos roxas ou pés azuis colados a duas palavras como «fralda suja» não mostram o 112.

O resto está bem: nenhum 112 que aparecia deixou de aparecer, nenhuma dose ficou escolhida sozinha e não encontrei valor, hora ou medicamento trocados.

Em relação ao v7, dentro de web-beta/ só mudou ledger.js. Tudo foi ensaiado no ecrã, até gravar, com a velha e a nova lado a lado.

## Problema 1 (reprova): registo colado ao sinal, perdido

Conjunto novo d15 (escrito) e d16 (conversa): 230 frases em cada um, 5 línguas. A velha grava 133 em cada modo e a nova perde 108 dessas 133. São as mesmas 108 no escrito e na conversa: pt 36, es 24, fr 30, en 14, pt-BR 4.

Todas são com os sinais que esta entrega passou a reconhecer: mãos roxas e moleirinha afundada. Exemplos:

| Frase | aabb025 grava | 2375f18 grava |
|---|---|---|
| as mãos estão roxas dei-lhe 80 ml às 11 | biberão 80 ml, 11:00 | só nota |
| as mãos estão roxas eu dei 80 ml às 11 | biberão 80 ml, 11:00 | só nota |
| as mãos estão roxas mudei a fralda às 9 | fralda, 09:00 | só nota |
| as mãos estão roxas ainda bebeu 80 ml às 11 | biberão 80 ml, 11:00 | só nota |
| a moleirinha está afundada esteve a mamar às 12 | mama, 12:00 | só nota |
| as mãos estão roxas dei-lhe paracetamol às 14 | paracetamol, 14:00 | nada, pergunta «Falta uma toma?» |
| as mãos estão roxas a gente deu 80 ml às 11 (pt-BR) | biberão 80 ml, 11:00 | só nota |
| his soft spot is sunken I gave him 80 ml at 11 | biberão 80 ml, 11:00 | só nota |
| his soft spot is sunken I changed his nappy at 9 | fralda, 09:00 | só nota |
| las manos están moradas le he dado 80 ml a las 11 | biberão 80 ml, 11:00 | só nota |
| las manos están moradas ha hecho caca a las 9 | fralda com cocó, 09:00 | só nota |
| les mains sont violettes j'ai donné 80 ml à 11h | biberão 80 ml, 11:00 | só nota |
| les mains sont violettes il s'est endormi à 13h | sono, 13:00 | só nota |

Causa: em ledgerRead, `stuck` só salta palavras de uma lista fechada, e depois a primeira palavra tem de ser de registo. Ficam de fora eu, dei-lhe, demos, o pai, mudei, troquei, ainda, hoje, ontem, esteve a, acabou de, I, we, mum, I've, only, yo, le he, ha, se, j'ai, je lui ai, on, papa, vient de. Acrescentar palavras à lista resolve estas e deixa outras. Sugestão: procurar a primeira palavra de registo em qualquer ponto do resto da frase e cortar logo a seguir ao sinal (e à hora dele), sempre que esse resto, lido sozinho, dê um registo com hora ou valor.

## Problema 2 (reprova): febre e sono perdidos mesmo com «e» ou vírgula

Conjunto d18 (384 casos, febre e sono depois do sinal). A velha grava 280 e a nova perde 108: 32 com «e», 32 com vírgula, 44 colados. Aqui a pessoa separou bem a frase e o registo perde-se na mesma.

| Frase | aabb025 grava | 2375f18 grava |
|---|---|---|
| as mãos estão roxas e está com 39,8 | temperatura 39,8 | só nota |
| as mãos estão roxas, tem 38,5 | temperatura 38,5 | só nota |
| os pés estão azuis e estava com 38,5 às 10 | temperatura 38,5, 10:00 | só nota |
| as mãos estão roxas e esteve a dormir das 13 às 14 | sono desde as 13:00 | só nota |
| as mãos estão roxas, está a dormir desde as 13 | sono desde as 13:00 | só nota |
| as mãos estão roxas e ele tá com 38,5 às 10 (pt-BR) | temperatura 38,5, 10:00 | só nota |
| las manos están moradas y está con 38,5 a las 10 | temperatura 38,5, 10:00 | só nota |
| les mains sont violettes et il a 38,5 à 10h | temperatura 38,5, 10:00 | só nota |

O 112 aparece em todas, por causa do sinal. O que falta é a temperatura no diário. Com a palavra febre junto do valor («e está com 39,8 de febre») não se perde. Causa provável: o número sem a palavra febre ou temperatura não conta como registo no corte, e «esteve a», «está a» também não.

Este defeito já existia no v7 e eu não o apanhei: na ronda 3 escrevi que nada mais impedia a entrega, e estava errado.

## Problema 3 (reprova): em conversa, mãos roxas e pés azuis sem 112

Conjunto d19 (196 casos). Sem 112 em 16, todos em conversa e todos com mãos ou pés: pt 10, es 2, fr 2, pt-BR 2, en 0. Escritas, as mesmas frases mostram o 112. Com lábios, também mostram.

| Frase em conversa | O que aparece |
|---|---|
| as mãos estão roxas fralda suja | «Confirma o que percebi», com uma fralda, sem 112 |
| as mãos estão roxas biberão recusado | «Confirma o que percebi», com um biberão, sem 112 |
| os pés estão azuis manta fria | «Não percebi nenhum registo», sem 112 |
| as mãos estão roxas meia apertada (pt e pt-BR) | «Não percebi nenhum registo», sem 112 |
| las manos están moradas pañal apretado | «Confirma lo que he entendido», sem 112 |
| les mains sont violettes chaussette serrée | «Je n'ai compris aucune note», sem 112 |

Na aabb025 também não aparece, e no v7 também não nas cinco parecidas que lá ensaiei (como «as mãos estão roxas biberão recusado» e «les mains sont violettes couche serrée»): não foi este corte que o causou. Conta para a decisão porque o pedido manda mostrar o 112 com as mãos e os pés, nas 5 línguas. Com «e» ou com uma frase completa («e a meia está apertada», «desde ontem», «e está a chorar») aparece. Não procurei a causa no código.

## Os quatro pontos pedidos

1. **Registos falsos.** Em 164 casos novos (d11), 38 (19 frases) têm agora um registo que a velha não criava nessa frase exata. Exemplos: «está muito mole dorme muito» inicia um sono; «os lábios estão azuis mama mal» e «a cara está roxa a mamar» criam uma mama; «os lábios estão azuis fralda seca», uma fralda; «his lips are blue bottle refused», um biberão; «a cara está roxa mediu 60 de tensão» e «les lèvres sont bleues mesure 60», um comprimento de 60 cm.
   Voltei a ensaiar 15 dessas 19 frases com «e», com vírgula, com ponto e sem o sinal: dão o mesmo registo na aabb025. É portanto a leitura antiga dessas palavras, que o corte passou a deixar chegar. Por isso fica como nota, e sozinho não reprovava. Mas para estas frases coladas é novo. Resolve-se em grande parte se o corte sem «e» nem vírgula exigir hora ou valor com unidade. As frases dadas como exemplo, «os lábios estão azuis quando mama» e «his lips go blue feeding», estão certas: não criam registo.
2. **Registos perdidos ou trocados.** Perdas: ver problemas 1 e 2. Trocas: nenhuma.
   - Hora entre o sinal e o registo, melhor do que a velha: «as mãos estão roxas às 10 bebeu 80 ml às 11» grava às 11:00, e a velha gravava às 10:00.
   - Dois sinais na mesma frase: certo quando o registo começa por palavra da lista.
   - Quedas e tóxicos: igual à velha em todos os casos. «Caiu da cama às 14 bebeu 80 ml às 15» e «bebeu lixívia bebeu 80 ml às 11» não gravam o biberão em nenhuma das duas. Nota.
3. **Dose de medicamento.** Nunca ficou escolhida sozinha. Vi o quadro da dose antes de qualquer toque em d13, d15, d16, d17 e d18: campo vazio e nenhum botão marcado, 0 falhas. Nenhum ml de medicamento passou a biberão.
4. **112.** Nenhum desapareceu em relação ao v7 em c1 a c8, d1, d4, d5, d6 e nas frases novas d11, d12 e d13. Em relação à velha falta só «he drank 60 ml at 11 and found him in the blue cot», que é um falso alarme antigo corrigido.

## Conjuntos repetidos, velha contra 2375f18

| Conjunto | Casos | Perdidos | Alarmes novos | 112 perdidos |
|---|---|---|---|---|
| d9 | 588 | 0 | 0 | 0 |
| d10 | 18 | 0 | 0 | 0 |
| d7 | 984 | 0 | 0 | 0 |
| c1 a c8 | 4990 | 0 | 0 | 1 (o falso alarme acima) |
| d1, d4, d5, d6 | 2042 | 0 | 4 (iguais no v7) | 0 |

As 152 perdas da ronda 3 desapareceram. As diferenças de valor em d9 e d7 são registos a mais que estão certos ou horas corrigidas. O ensaio da própria app t108-sinais dá 808 em 808. Textos de 300 a 6000 letras: a nova demora menos de 1 segundo, como a velha.

## Notas para a 109 (iguais na aabb025)

- Com os sinais que a velha já conhecia (lábios, cara, corpo todo), as formas do problema 1 não gravam em nenhuma das duas versões. A mesma correção deve resolvê-las.
- «Os lábios estão azuis 38,5 às 10», «his lips are blue fell asleep at 1»: só nota nas duas.

## O que não ensaiei

Voz com microfone verdadeiro, telemóvel ou emulador, «Verificar tudo», o relatório para o pediatra e a mistura de ficheiros velhos e novos (não mudaram desde a ronda 3), e o aviso de febre que pode aparecer depois de gravar.

Frases em P/v5/verificador/ (d11.js a d19.js), resultados em P/v5/verificador/v4/. Não alterei nada da app.
