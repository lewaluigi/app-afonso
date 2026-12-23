# Verificador das doses (T-103q)

Código novo: f41ada4. Código antigo: 9096195. Só verificação, nada foi corrigido.

## Veredicto: REPROVADA

A correção arranja o que prometia (1,25 ml deixa de ficar 25 ml, «dois ml e meio» fica 2,5 ml), mas muda para errado frases que o código antigo lia bem. O pior caso: «febre de 38 vírgula 5 e 5 ml de brufen» guardava 38,5 °C e 5 ml; agora guarda **38,55 ml de Brufen**, perde a temperatura e não pergunta nada.

## Regressões introduzidas (certas em 9096195, erradas agora)

Todas vêm de `vfDose` em `web-beta/vozfix.js`. «Ecrã» quer dizer escrito na caixa do início, guardado com o botão e lido nos registos guardados.

| # | Frase | Antes | Agora | Avisa? | Línguas |
|---|---|---|---|---|---|
| 1 | «febre de 38 vírgula 5 e 5 ml de brufen» | 38,5 °C e 5 ml | 38,55 ml, sem temperatura | não (ecrã) | as cinco |
| 1 | «febre de trinta e oito vírgula cinco e cinco ml de brufen» | 38,5 °C e 5 ml | 8,55 ml (fr: leite de 8,55 ml) | só pergunta a hora do sintoma | as cinco |
| 1 | «pesa cinco vírgula dois e cinco ml de paracetamol» | 5,2 kg e 5 ml | 5,25 ml, sem peso | não (ecrã) | as cinco |
| 1 | «mede 62 vírgula 5 e 5 gotas de vitamina D» | 62,5 cm e 5 gotas | 62,55 gotas, sem altura | não | pt e en à mão |
| 2 | «vinte e dois vírgula cinco ml de paracetamol» | 22,5 ml | 2,5 ml | só pergunta a hora (ecrã) | pt, pt-BR, en, es (31 em diante), fr |
| 2 | «dix-sept virgule cinq ml de doliprane» | 17,5 ml | 7,5 ml, nome «Dix-7,5 Doliprane» | não (ecrã) | fr |
| 2 | «biberão de noventa e cinco vírgula cinco ml» | 95,5 ml | 5,5 ml | só pergunta a hora | as cinco |
| 2 | «quatre-vingt-dix ml et demi de lait» | 90 ml | 10,5 ml | não | fr |
| 2 | «vinte e duas gotas e meia de dipirona» | 22 gotas | 2,5 gotas | só pergunta a hora | pt-BR à mão |
| 3 | «leite ,90 ml» (espaço antes da vírgula) | 90 ml | 0,9 ml | só a pergunta do leite | as cinco |
| 3 | «brufen ,5 ml» | 5 ml | 0,5 ml | não (ecrã) | as cinco |
| 4 | «vitamina D3, 5 ml» | 5 ml | 3,5 ml | não (ecrã) | as cinco |
| 4 | «vitamina K2, 5 ml» | 5 ml, «Vitamina K2» | 2,5 ml, «Vitamina D» | não | pt à mão |
| 5 | «mudei a fralda às 10 e 5, 5 ml de brufen» | 10:05 e 5 ml | 10:00 e 5,5 ml | pt, pt-BR e es perguntam a quem pertence a hora; fr («à 8h5, 5 ml») não | pt, pt-BR, es, fr |
| 5 | «at 3 oh 5, 5 ml of calpol», «pañal a la 1, 5 ml de apiretal» | 5 ml | 5.5 ml; 1,5 ml | não quanto à dose | en, es |
| 6 | «pañal a la una y media gota de vitamina D» | 13:00 e 0,5 gota | 15:00 e 1,5 gota | não | es |
| 6 | «a la una y medio comprimido de ibuprofeno» | 0,5 comprimido | sem dose | dose vazia | es |
| 7 | «hoje de manhã 10 e meio comprimido de brufen» | 0,5, com pergunta | 10,5 comprimidos | não | pt |
| 7 | «dia 3 1/2 comprimido de brufen» | 2, com pergunta | 3,5 comprimidos | não | pt (já era errada, perdeu o aviso) |
| 8 | «fed at quarter past 8 and half a tablet of ibuprofen» | mamada às 08:15 | mamada à hora atual | não | en (hora, não dose) |

Nas linhas «só pergunta a hora», o ecrã mostra «Não percebi bem a hora. Foi às 06:37?». Não fala da dose: na prática a dose errada passa sem aviso.

Causas, pela ordem da tabela:

1. A regra do «vírgula» por extenso aceita até mais três palavras antes da unidade e salta o «e». Junta as casas decimais de um valor à quantidade seguinte.
2. O número antes de «vírgula», «ml e meio» ou «e meio ml» é uma só palavra. De «vinte e dois» ou «dix-sept» só apanha o fim.
3. «,5 ml» vira sempre 0,5, também no leite e quando a vírgula é pontuação com o espaço trocado. O T-103q exige 0,5 em «dei ,5 ml de brufen»: há duas leituras e devia perguntar.
4. e 5. «N, 5 ml» com nome de medicamento vira «N,5 ml». Não vê a letra antes do número (D3, K2), nem os minutos («10 e 5», «8h5»), nem «a la 1».
6. A lista de palavras antes da hora tem «las» mas não tem «la».
7. Sem «às» antes, a hora ou o dia passa a dose. Perdeu-se o aviso que havia.
8. «half a tablet» é lido como metade do número anterior.

Há ainda frases com duas leituras em que o antigo perguntava e o novo escolhe: «calpol 3, 5 ml», «le di apiretal 2, 5 ml», «mudei a fralda 2, 5 ml de brufen». Antes: 5 ml com pergunta. Agora: 3,5 ou 2,5 ml sem pergunta (em «mamou 9, 5 ml de brufen» o antigo também não perguntava).

## Doses erradas sem aviso que restam (já existiam em 9096195)

- Hora com «vírgula» dita antes da dose: «fralda às 8 e 30 vírgula 5 ml de brufen» → 30,5 ml (pt, pt-BR, es; em fr com «huit heures trente virgule cinq ml»).
- «temperatura 38 vírgula 5 ml de brufen» → 38,5 ml; «bebeu 90 vírgula 5 ml de brufen» → 90,5 ml. Têm duas leituras e nenhuma é perguntada.
- «half a tablet», «a quarter of a tablet» → 1 tablet.
- «calpol point five ml», «nought point five ml» → 5 ml.
- «at half past 6 6 ml of calpol» → 30 ml (ecrã). Acontece quando a hora e a dose são o mesmo número.
- «dei 2-3 ml» → 3 ml; «a las 2 o 3 ml» → 3 ml.
- «gave 5 ml calpol and a half» → 5 ml; «veintisiete ml y medio de ibuprofeno» → leite de 27 ml e medicamento sem dose.
- «brufen 5 ml às 10 e meia, gotas de vitamina D» → 0,5 gotas, e perde-se o Brufen.
- «pesa 4½ kg» → 4 kg (peso, não dose).

## Números

Gerador próprio, com números por extenso e resultado esperado calculados fora da app, na página real e às 15:00. Cada frase passa por `ledgerParse`, `lgPlan` e `lgPlan` com `{talk:true}`. As famílias foram escolhidas para procurar falhas: as percentagens **não** dizem com que frequência os pais as encontram.

| Comando | Frases | Passaram a certas | Certas que ficaram com valor errado | Dessas, sem pergunta de hora nem de registo |
|---|---|---|---|---|
| `node massa.js 7 30` | 5243 | 1253 | 989 | 731 |
| `node massa.js 4242 20` | 3630 | 847 | 720 | 533 |

Os números são de `lgPlan`; com `{talk:true}` são iguais. Com `ledgerParse` sozinho, sem as perguntas, os sem aviso são 791 e 576.

Por família, primeira execução (certas antes → certas agora):

| Família | n | Antes | Agora |
|---|---|---|---|
| Decimal em algarismos | 150 | 81 | 150 |
| Hora e meia ao lado de dose decimal | 148 | 80 | 148 |
| «N ml e meio» até 14 | 118 | 0 | 118 |
| Frações | 94 | 0 | 94 |
| Gotas; comprimidos | 138; 146 | 138; 146 | 138; 146 |
| Leite em algarismos, com hora ou «e meia hora depois» | 438 | 438 | 438 |
| Temperatura em algarismos e dose | 150 | 150 | 150 |
| Temperatura ditada «e» dose | 296 | 296 | **0** |
| Peso ditado «e» dose | 149 | 149 | **0** |
| Decimal por extenso acima de 20 | 137 | 137 | **22** |
| Leite por extenso com decimal | 150 | 150 | **17** |
| «Vitamina D3, 5 ml» | 50 | 50 | **0** |
| Vírgula colada à dose; ao leite | 95; 60 | 95; 60 | **0; 0** |

Sem regressões:

- `node corpus.js`: 664 frases tiradas dos testes do projeto, 0 diferenças entre antigo e novo.
- `node voz.js`: 4664 frases (gerador de voz do projeto com 4000, mais `afinar`, `regressao` e `falado-pt`), 1 diferença, para melhor.
- `node tests/assistente/doses.test.js`: passa todo. Nenhum destes conjuntos tem as frases da tabela de regressões, por isso não as apanham.
- À mão: `mao.js` e `mao2.js`, 282 frases. «às 2 e meia 5 ml», «e meia hora depois», datas, correções («2,5 ml, não, 3,5 ml») e listas ficaram iguais ou melhores, fora o que está acima.
- `node ecra.js`: 14 frases pelo ecrã, no código antigo e no novo.

Os programas e as saídas estão em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h/` (pasta temporária, fora do commit).

## O que não testei

- Áudio verdadeiro e o microfone (Android, Vosk, Nano). A voz foi só texto passado por `lgPlan` com `{talk:true}`. Não sei com que frequência cada reconhecedor escreve «38 vírgula 5» em vez de «38,5»: com «38,5» a frase sai certa.
- A correção falada na confirmação e as respostas às perguntas.
- Colheres: a app não guarda dose em colheres, antes ou agora. Só vi que a dose fica vazia.
- No ecrã, as frases que abrem uma pergunta não foram guardadas; vi a pergunta numa imagem (caso dos 22,5 ml).
- O resto dos testes do projeto, Safari, Firefox e o APK.
