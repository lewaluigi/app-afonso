# Relatório do registo por voz e texto

Gerado por `node tests/voz/correr.js --antes --relatorio tests/voz/RELATORIO-antes.md` em 2026-12-04 02:29 (37 s). **Versão antes das correções.** Semente 2026, 20000 frases geradas por língua.

**Limites por cumprir: 50.**

- pt, sem ruído: invariantes
- pt, sem ruído: 60,9% campo a campo (mínimo 99%)
- pt, ruído leve: invariantes
- pt, ruído leve: 44,0% campo a campo (mínimo 97%)
- pt, ruído forte: invariantes
- pt, ruído forte: 38,1% campo a campo (mínimo 90%)
- pt, ruído forte: 14157 frases erradas sem pergunta
- afinar pt: invariantes
- regressao pt: invariantes
- regressao pt: 0/18
- pt-BR, sem ruído: invariantes
- pt-BR, sem ruído: 58,3% campo a campo (mínimo 99%)
- pt-BR, ruído leve: invariantes
- pt-BR, ruído leve: 42,0% campo a campo (mínimo 97%)
- pt-BR, ruído forte: invariantes
- pt-BR, ruído forte: 37,4% campo a campo (mínimo 90%)
- pt-BR, ruído forte: 14125 frases erradas sem pergunta
- afinar pt-BR: invariantes
- regressao pt-BR: invariantes
- regressao pt-BR: 0/3
- en, sem ruído: invariantes
- en, sem ruído: 60,1% campo a campo (mínimo 99%)
- en, ruído leve: invariantes
- en, ruído leve: 42,4% campo a campo (mínimo 97%)
- en, ruído forte: invariantes
- en, ruído forte: 38,3% campo a campo (mínimo 90%)
- en, ruído forte: 14546 frases erradas sem pergunta
- afinar en: invariantes
- regressao en: invariantes
- regressao en: 0/3
- es, sem ruído: invariantes
- es, sem ruído: 62,0% campo a campo (mínimo 99%)
- es, ruído leve: invariantes
- es, ruído leve: 44,1% campo a campo (mínimo 97%)
- es, ruído forte: invariantes
- es, ruído forte: 39,6% campo a campo (mínimo 90%)
- es, ruído forte: 14393 frases erradas sem pergunta
- afinar es: invariantes
- regressao es: invariantes
- regressao es: 0/3
- fr, sem ruído: invariantes
- fr, sem ruído: 58,7% campo a campo (mínimo 99%)
- fr, ruído leve: invariantes
- fr, ruído leve: 41,9% campo a campo (mínimo 97%)
- fr, ruído forte: invariantes
- fr, ruído forte: 38,5% campo a campo (mínimo 90%)
- fr, ruído forte: 14248 frases erradas sem pergunta
- afinar fr: invariantes
- regressao fr: invariantes
- regressao fr: 0/3

## Gerador combinatório

Campo a campo: tipo, hora e cada campo dito, certos à primeira (sem contar as respostas às perguntas). "Perguntado" é um campo que faltava e é perguntado. "Sem pergunta" são frases com algum erro que não acabam numa pergunta.

| Língua | Ruído | Campo a campo | Frases certas | Perguntado | Invariantes | Errado com confiança | Sem pergunta |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 60,9% | 18,3% | 0,8% | não (4522 perdidos, 1574 a mais, 4855 com valores inventados, 9386 com hora errada, 17 fora dos limites) | 60,3% | 14197 |
| pt | leve | 44,0% | 13,1% | 1,1% | não (9827 perdidos, 245 a mais, 3564 com valores inventados, 9505 com hora errada, 31 fora dos limites) | 65,8% | 14322 |
| pt | forte | 38,1% | 10,4% | 1,3% | não (11136 perdidos, 264 a mais, 3066 com valores inventados, 9757 com hora errada, 32 fora dos limites) | 68,0% | 14157 |
| pt-BR | nenhum | 58,3% | 16,6% | 0,8% | não (4597 perdidos, 1530 a mais, 4779 com valores inventados, 9925 com hora errada, 24 fora dos limites) | 62,6% | 14365 |
| pt-BR | leve | 42,0% | 11,9% | 1,1% | não (9895 perdidos, 258 a mais, 3506 com valores inventados, 9831 com hora errada, 33 fora dos limites) | 67,5% | 14412 |
| pt-BR | forte | 37,4% | 9,6% | 1,4% | não (11030 perdidos, 252 a mais, 3141 com valores inventados, 10022 com hora errada, 32 fora dos limites) | 68,7% | 14125 |
| en | nenhum | 60,1% | 18,8% | 0,4% | não (4165 perdidos, 2971 a mais, 4779 com valores inventados, 9816 com hora errada, 1 fora dos limites) | 62,0% | 14647 |
| en | leve | 42,4% | 13,5% | 0,7% | não (10085 perdidos, 233 a mais, 3452 com valores inventados, 9687 com hora errada, 3 fora dos limites) | 67,1% | 14845 |
| en | forte | 38,3% | 11,5% | 0,8% | não (10665 perdidos, 217 a mais, 2843 com valores inventados, 9872 com hora errada, 7 fora dos limites) | 68,4% | 14546 |
| es | nenhum | 62,0% | 20,8% | 0,7% | não (4849 perdidos, 1559 a mais, 4692 com valores inventados, 8553 com hora errada, 1 fora dos limites) | 58,6% | 13714 |
| es | leve | 44,1% | 14,2% | 0,9% | não (10169 perdidos, 263 a mais, 3445 com valores inventados, 8922 com hora errada) | 65,5% | 14217 |
| es | forte | 39,6% | 11,5% | 1,0% | não (11013 perdidos, 197 a mais, 3251 com valores inventados, 9732 com hora errada, 5 fora dos limites) | 69,7% | 14393 |
| fr | nenhum | 58,7% | 19,6% | 0,7% | não (4912 perdidos, 1608 a mais, 4665 com valores inventados, 8703 com hora errada, 100 fora dos limites) | 60,8% | 13885 |
| fr | leve | 41,9% | 13,8% | 0,9% | não (10331 perdidos, 236 a mais, 3322 com valores inventados, 8960 com hora errada, 143 fora dos limites) | 66,4% | 14134 |
| fr | forte | 38,5% | 11,9% | 1,1% | não (10821 perdidos, 172 a mais, 2935 com valores inventados, 9454 com hora errada, 125 fora dos limites) | 67,9% | 14248 |

### Por tipo de ação (frases com essa ação, todas certas)

| Ação | Sem ruído | Leve | Forte |
|---|---|---|---|
| bath | 23,9% | 17,3% | 13,5% |
| bottle | 8,2% | 4,7% | 2,9% |
| breast | 7,1% | 4,3% | 2,8% |
| height | 23,0% | 12,5% | 12,4% |
| med | 7,5% | 5,2% | 4,3% |
| nappy | 11,9% | 8,5% | 6,8% |
| note | 22,9% | 16,2% | 14,2% |
| pump | 6,2% | 3,2% | 2,1% |
| sleep | 17,0% | 11,0% | 8,6% |
| solid | 9,3% | 4,5% | 3,7% |
| symptom | 22,7% | 16,1% | 13,6% |
| temp | 19,9% | 10,7% | 10,0% |
| tummy | 5,5% | 3,1% | 1,6% |
| weight | 19,8% | 10,5% | 10,8% |
| woke | 23,2% | 16,8% | 13,4% |

## Conjuntos escritos

| Conjunto | Língua | Frases | Certas | Campo a campo | Errado com confiança | Invariantes |
|---|---|---|---|---|---|---|
| afinar | pt | 60 | 20,0% | 69,2% | 48,3% | não (10 perdidos, 18 a mais, 15 com valores inventados, 14 com hora errada) |
| afinar | pt-BR | 60 | 21,7% | 64,1% | 40,0% | não (14 perdidos, 12 a mais, 15 com valores inventados, 13 com hora errada) |
| afinar | en | 60 | 21,7% | 59,3% | 41,7% | não (22 perdidos, 8 a mais, 14 com valores inventados, 14 com hora errada) |
| afinar | es | 60 | 18,3% | 60,2% | 51,7% | não (20 perdidos, 9 a mais, 14 com valores inventados, 14 com hora errada) |
| afinar | fr | 60 | 25,0% | 53,6% | 50,0% | não (28 perdidos, 4 a mais, 11 com valores inventados, 11 com hora errada) |
| regressao | pt | 18 | 0,0% | 79,1% | 22,2% | não (1 perdidos, 17 com valores inventados, 4 com hora errada) |
| regressao | pt-BR | 3 | 0,0% | 85,7% | 0,0% | não (3 com valores inventados) |
| regressao | en | 3 | 0,0% | 81,0% | 33,3% | não (3 com valores inventados, 1 com hora errada) |
| regressao | es | 3 | 0,0% | 85,7% | 0,0% | não (3 com valores inventados) |
| regressao | fr | 3 | 0,0% | 85,7% | 0,0% | não (3 com valores inventados) |

## Tempo por frase (processador 4 vezes mais lento, sem Gemini Nano)

| Língua | Mediana | Percentil 99 | Máximo |
|---|---|---|---|
| pt | 0.4 ms | 10.0 ms | 13.3 ms |
| pt-BR | 0.5 ms | 13.0 ms | 31.5 ms |
| en | 0.6 ms | 6.4 ms | 15.9 ms |
| es | 0.7 ms | 10.2 ms | 14.5 ms |
| fr | 0.8 ms | 6.2 ms | 7.7 ms |

## As 20 piores falhas do gerador

- en · sem ruído: «At 2 fifteen did a poo, it was green and with mucus and then I breastfed at 1:35am, no, at 2 thirty-five on the right 8 minutes, then has a fever of thirty-eight point four 40 minutes ago.»
  - esperado: `[{"t":"nappy","dirty":true,"color":"green","cons":"mucousy","at":"2:15","h12":true},{"t":"breast","side":"R","min":8,"at":"2:35","h12":true},{"t":"temp","c":38.4,"ago":40}]`
  - obtido: `[{"t":"nappy","dirty":true},{"t":"note"},{"t":"breast","side":"L","min":1},{"t":"note"},{"t":"note"},{"t":"symptom"}]`
  - hora de nappy: 14:00; falta color em nappy; falta cons em nappy; hora de breast: 01:35; side de breast: L em vez de R; min de breast: 1 em vez de 8; tipo note em vez de temp; hora de temp: 02:00; falta c em temp; 3 registo(s) a mais
- en · sem ruído: «Changed a nappy around 5 oh fivepm, also took seventy ml of breast milk then I breastfed on the left, no, on the right.»
  - esperado: `[{"t":"nappy","at":"17:05"},{"t":"bottle","ml":70,"milk":"breast"},{"t":"breast","side":"R"}]`
  - obtido: `[{"t":"nappy","wet":true},{"t":"note"},{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"note"}]`
  - hora de nappy: 17:00; tipo note em vez de bottle; hora de bottle: 17:00; falta ml em bottle; falta milk em bottle; hora de breast: 17:00; side de breast: L em vez de R; 2 registo(s) a mais
- en · sem ruído: «Pooped, poo was hard at 11, no, at just after midnight then length seventy-seven centimetres, had a breastfeed for about a quarter of an hour on both breasts.»
  - esperado: `[{"t":"nappy","dirty":true,"cons":"hard","at":"0:00"},{"t":"height","cm":77},{"t":"breast","side":"B","min":15}]`
  - obtido: `[{"t":"nappy","dirty":true},{"t":"nappy","dirty":true},{"t":"note"},{"t":"note"},{"t":"note"},{"t":"breast","side":"L","min":60}]`
  - hora de nappy: 09:21; falta cons em nappy; tipo nappy em vez de height; hora de height: 23:00; falta cm em height; hora de breast: 23:00; side de breast: L em vez de B; min de breast: 60 em vez de 15; 3 registo(s) a mais
- en · sem ruído: «Nursed a quarter of an hour both sides at 11 forty, then drank 160, I mean, 180 ml formula at 11:55, diaper with poo, it was green and runny.»
  - esperado: `[{"t":"breast","side":"B","min":15,"at":"11:40","h12":true},{"t":"bottle","ml":180,"milk":"formula","at":"11:55","h12":true},{"t":"nappy","dirty":true,"color":"green","cons":"runny"}]`
  - obtido: `[{"t":"breast","side":"L","min":60},{"t":"bottle","ml":160,"milk":"formula"},{"t":"note"},{"t":"bottle","ml":180,"milk":"formula"},{"t":"nappy","dirty":true},{"t":"symptom"}]`
  - hora de breast: 11:00; side de breast: L em vez de B; min de breast: 60 em vez de 15; hora de bottle: 23:00; ml de bottle: 160 em vez de 180; hora de nappy: 11:55; falta color em nappy; falta cons em nappy; 3 registo(s) a mais
- en · sem ruído: «At 11 o'clock temp was thirty-seven point four, also at 11:15 fed on the left, then at 11 twenty-five drank 60, actually, 80 millilitres»
  - esperado: `[{"t":"temp","c":37.4,"at":"11:00","h12":true},{"t":"breast","side":"L","at":"11:15","h12":true},{"t":"bottle","ml":80,"at":"11:25","h12":true}]`
  - obtido: `[{"t":"note"},{"t":"breast","side":"L","min":10},{"t":"bottle","ml":60,"milk":"formula"},{"t":"note"},{"t":"note"}]`
  - tipo note em vez de temp; hora de temp: 11:00; falta c em temp; hora de breast: 11:15; hora de bottle: 23:00; ml de bottle: 60 em vez de 80; 2 registo(s) a mais
- en · sem ruído: «Did a wee and a poo, green and hard at eight, had a 150 ml bottle an hour and a half ago and fed left side, I mean, right side.»
  - esperado: `[{"t":"nappy","wet":true,"dirty":true,"color":"green","cons":"hard","at":"8:00","h12":true},{"t":"bottle","ml":150,"ago":90},{"t":"breast","side":"R"}]`
  - obtido: `[{"t":"nappy","wet":true,"dirty":true},{"t":"note"},{"t":"bottle","ml":150,"milk":"formula"},{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"note"}]`
  - hora de nappy: 03:47; falta color em nappy; falta cons em nappy; hora de breast: 02:17; side de breast: L em vez de R; 3 registo(s) a mais
- en · sem ruído: «At 2 fiftyam pumped 120 ml and then did tummy time around 3 ten, then napped at 2:40am, no, around 3 40 twenty mins»
  - esperado: `[{"t":"pump","ml":120,"at":"2:50"},{"t":"tummy","at":"3:10","h12":true},{"t":"sleep","min":20,"at":"3:40","h12":true}]`
  - obtido: `[{"t":"pump","ml":120,"side":"B","min":1},{"t":"tummy","min":0},{"t":"sleep","min":1},{"t":"note"},{"t":"note"}]`
  - hora de pump: 02:00; hora de tummy: 02:55; hora de sleep: 14:40; min de sleep: 1 em vez de 20; 2 registo(s) a mais
- fr · sem ruído: «J'ai donné le sein il y a un quart d'heure, aussi a pris un biberon de 40, non, 60 ml à 10h et quart, aussi a fait pipi»
  - esperado: `[{"t":"breast","ago":15},{"t":"bottle","ml":60,"at":"10:15","h12":true},{"t":"nappy","wet":true}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"bottle","ml":40,"milk":"formula"},{"t":"note"},{"t":"bottle","ml":60,"milk":"formula"},{"t":"nappy","wet":true}]`
  - hora de breast: 17:18; hora de bottle: 17:18; ml de bottle: 40 em vez de 60; hora de nappy: 10:00; 2 registo(s) a mais
- es · sem ruído: «A las cuatro y 40 tomó un biberón y después mamó en los dos pechos un cuarto de hora. Tiempo boca abajo 3 min sobre las 4 y 25 de la madrugada, mejor dicho, a las 5 y 25.»
  - esperado: `[{"t":"bottle","at":"4:40","h12":true},{"t":"breast","side":"B","min":15,"at":"4:40","h12":true},{"t":"tummy","min":3,"at":"5:25","h12":true}]`
  - obtido: `[{"t":"bottle","ml":40,"milk":"formula"},{"t":"breast","side":"L","min":10},{"t":"tummy","min":3},{"t":"note"},{"t":"note"}]`
  - hora de bottle: 11:40; hora de breast: 11:40; side de breast: L em vez de B; min de breast: 10 em vez de 15; hora de tummy: 04:25; 2 registo(s) a mais
- fr · sem ruído: «Temps sur le ventre pendant 5 min à 20 heures quarante-cinq, pardon, à 21h45, à 21 heures 55 a bu un biberon, aussi couche avec pipi et caca blanc.»
  - esperado: `[{"t":"tummy","min":5,"at":"21:45"},{"t":"bottle","at":"21:55"},{"t":"nappy","wet":true,"dirty":true,"color":"white"}]`
  - obtido: `[{"t":"tummy","min":5},{"t":"note"},{"t":"note"},{"t":"bottle","ml":55,"milk":"formula"},{"t":"sleep"}]`
  - hora de tummy: 20:00; hora de bottle: 21:00; tipo note em vez de nappy; hora de nappy: 20:00; falta wet em nappy; falta dirty em nappy; falta color em nappy; 2 registo(s) a mais
- es · sem ruído: «El bebé tomó un biberón de 130 ml sobre las 12 y saqué doscientos ml durante quince minutos, luego le di el pecho del lado derecho sobre las doce, digo, sobre las 13»
  - esperado: `[{"t":"bottle","ml":130,"at":"12:00","h12":true},{"t":"pump","ml":200,"min":15},{"t":"breast","side":"R","at":"13:00"}]`
  - obtido: `[{"t":"bottle","ml":130,"milk":"formula"},{"t":"symptom"},{"t":"breast","side":"R","min":10},{"t":"note"},{"t":"note"}]`
  - hora de bottle: 12:00; tipo symptom em vez de pump; hora de pump: 00:00; falta min em pump; falta ml em pump; hora de breast: 00:00; 2 registo(s) a mais
- pt-BR · sem ruído: «Fralda com xixi e cocô amarelo com muco pelas 9 e 15 da manhã, não, às 10 e um quarto da manhã, faz 10 minutos dei mama 5 minutos, também tirei 120 ml com a bomba durante 15 min faz 40 minutos»
  - esperado: `[{"t":"nappy","wet":true,"dirty":true,"color":"yellow","cons":"mucousy","at":"10:15"},{"t":"breast","min":5,"ago":10},{"t":"pump","ml":120,"min":15,"ago":40}]`
  - obtido: `[{"t":"nappy","wet":true,"dirty":true},{"t":"note"},{"t":"note"},{"t":"breast","side":"L","min":10},{"t":"pump","ml":120,"side":"B","min":15}]`
  - hora de nappy: 09:15; falta color em nappy; falta cons em nappy; hora de breast: 10:05; min de breast: 10 em vez de 5; hora de pump: 10:15; 2 registo(s) a mais
- fr · sem ruído: «A bu un biberon de soixante-dix ml à 10h15 et puis couche avec pipi et caca glaireux tout à l'heure, ensuite a tété au sein gauche, non, au sein droit environ 15 min.»
  - esperado: `[{"t":"bottle","ml":70,"at":"10:15","h12":true},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy"},{"t":"breast","side":"R","min":15}]`
  - obtido: `[{"t":"note"},{"t":"sleep"},{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"breast","side":"R","min":15}]`
  - tipo note em vez de bottle; falta ml em bottle; tipo sleep em vez de nappy; hora de nappy: 10:15; falta wet em nappy; falta dirty em nappy; falta cons em nappy; hora de breast: 10:15; side de breast: L em vez de R; min de breast: 10 em vez de 15; 2 registo(s) a mais
- fr · sem ruído: «Il a tété au sein droite, non, au sein gauche, ensuite donné 5 ml de ibuprofène il y a 10 minutes, aussi a pris un biberon de 90 millilitres tout à l'heure.»
  - esperado: `[{"t":"breast","side":"L"},{"t":"med","med":"ibuprofène","dose":"5 ml","ago":10},{"t":"bottle","ml":90}]`
  - obtido: `[{"t":"breast","side":"R","min":10},{"t":"note"},{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"bottle","ml":90,"milk":"formula"}]`
  - side de breast: R em vez de L; tipo note em vez de med; hora de med: 13:40; falta med em med; falta dose em med; hora de bottle: 13:30; 2 registo(s) a mais
- fr · leve: «tiré cent vingt ml temps sur le ventre pendant 10 minutes à 5h10 à cinq heures 40 du matin couche avec caca pâle et dur dur»
  - esperado: `[{"t":"pump","ml":120},{"t":"tummy","min":10,"at":"5:10","h12":true},{"t":"nappy","dirty":true,"color":"white","cons":"hard","at":"5:40"}]`
  - obtido: `[{"t":"pump","ml":40,"side":"B","min":10}]`
  - hora de pump: 05:10; ml de pump: 40 em vez de 120; perdido: tummy; perdido: nappy
- es · forte: «a las 9 y veintede la manana saque 180 m l le di teta en el derecho unos diez minutos a las 10 y 5 tambien 5 m l de apiretal»
  - esperado: `[{"t":"pump","ml":180,"at":"9:20"},{"t":"breast","side":"R","min":10,"at":"10:05","h12":true},{"t":"med","med":"Apiretal","dose":"5 ml","at":"9:20"}]`
  - obtido: `[{"t":"pump","ml":10,"side":"R","min":180}]`
  - hora de pump: 09:00; ml de pump: 10 em vez de 180; perdido: breast; perdido: med
- es · sem ruído: «Tomó un biberón a las ocho y 15 de la tarde, quiero decir, a las 9 y cuarto de la noche después mamó de los dos lados»
  - esperado: `[{"t":"bottle","at":"21:15"},{"t":"breast","side":"B"}]`
  - obtido: `[{"t":"bottle","ml":15,"milk":"formula"},{"t":"note"},{"t":"note"},{"t":"breast","side":"L","min":10}]`
  - hora de bottle: 02:48; hora de breast: 21:15; side de breast: L em vez de B; 2 registo(s) a mais
- pt · sem ruído: «Dei de mamar do lado esquerdo, digo, do lado direito e tomou 4 ml de ibuprofeno há 3 horas, tomou o biberão à uma e cinquenta e cinco.»
  - esperado: `[{"t":"breast","side":"R"},{"t":"med","med":"ibuprofeno","dose":"4 ml","ago":180},{"t":"bottle","at":"1:55","h12":true}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"note"},{"t":"note"},{"t":"note"}]`
  - side de breast: L em vez de R; tipo note em vez de med; hora de med: 16:13; falta med em med; falta dose em med; tipo note em vez de bottle; hora de bottle: 16:13; 2 registo(s) a mais
- pt · sem ruído: «Mamada pelas 4 e quarenta e cinco e biberão de 190, ou melhor, 220 às 4 e 55 da madrugada»
  - esperado: `[{"t":"breast","at":"4:45","h12":true},{"t":"bottle","ml":220,"at":"4:55"}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"bottle","ml":190,"milk":"formula"},{"t":"note"},{"t":"note"}]`
  - hora de breast: 04:00; hora de bottle: 04:00; ml de bottle: 190 em vez de 220; 2 registo(s) a mais
- pt · sem ruído: «Tirei duzentos ml às 15h, depois dei ibuprofeno às 15:35, ou melhor, pelas 16:35 e tomou um biberão de 150 ml às 16 horas»
  - esperado: `[{"t":"pump","ml":200,"at":"15:50"},{"t":"med","med":"ibuprofeno","at":"16:35"},{"t":"bottle","ml":150,"at":"16:45"}]`
  - obtido: `[{"t":"note"},{"t":"note"},{"t":"note"},{"t":"note"},{"t":"bottle","ml":150,"milk":"formula"}]`
  - tipo note em vez de pump; hora de pump: 15:00; falta ml em pump; tipo note em vez de med; hora de med: 15:35; falta med em med; hora de bottle: 16:00; 2 registo(s) a mais

## Falhas nos conjuntos escritos (sem os selados)

- pt-BR · afinar: «mamou no peito esquerdo às 14h»
  - esperado: `[{"t":"breast","side":"L","at":"14:00"}]`
  - obtido: `[{"t":"breast","side":"L","min":10}]` e pergunta min
  - hora de breast: 23:24
- pt-BR · afinar: «fez coco amarelo bem molinho»
  - esperado: `[{"t":"nappy","dirty":true,"color":"yellow","cons":"soft"}]`
  - obtido: `[{"t":"nappy","dirty":true}]`
  - falta color em nappy; falta cons em nappy
- pt-BR · afinar: «dei 8 gotas de dipirona as 2 da manha»
  - esperado: `[{"t":"med","med":"dipirona","dose":"8 gotas","at":"02:00"}]`
  - obtido: `[{"t":"med","med":"dei 8 gotas de dipirona as 2 da manha"}]`
  - falta dose em med
- pt-BR · afinar: «Bom dia. Gostaria de anotar que o meu netinho está pesando 7 quilos e 450 gramas.»
  - esperado: `[{"t":"weight","kg":7.45}]`
  - obtido: `[{"t":"note"},{"t":"weight","kg":7}]`
  - kg de weight: 7 em vez de 7.45; 1 registo(s) a mais
- pt-BR · afinar: «ele tá com 65 centímetros»
  - esperado: `[{"t":"height","cm":65}]`
  - obtido: `[{"t":"note"}]`
  - tipo note em vez de height; falta cm em height
- pt-BR · afinar: «dei banho nele às oito da noite»
  - esperado: `[{"t":"bath","at":"20:00"}]`
  - obtido: `[{"t":"bath"}]`
  - hora de bath: 12:11
- pt-BR · afinar: «ficou de bruços uns 20 minutos»
  - esperado: `[{"t":"tummy","min":20}]`
  - obtido: `[{"t":"tummy","min":0}]`
  - min de tummy: 0 em vez de 20
- pt-BR · afinar: «golfou bastante»
  - esperado: `[{"t":"symptom"}]`
  - obtido: `[{"t":"note"}]`
  - tipo note em vez de symptom
- pt-BR · afinar: «tirei 150 ml na bomba»
  - esperado: `[{"t":"pump","ml":150}]`
  - obtido: `[{"t":"pump","ml":150,"side":"B"}]`
  - 
- pt-BR · afinar: «comeu papinha de banana»
  - esperado: `[{"t":"solid","food":"papinha de banana"}]`
  - obtido: `[{"t":"solid"}]` e pergunta food, refused
  - 
- pt-BR · afinar: «mamou nos dois peitos, uns 25 minutos»
  - esperado: `[{"t":"breast","side":"B","min":25}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"note"}]`
  - side de breast: L em vez de B; min de breast: 10 em vez de 25; 1 registo(s) a mais
- pt-BR · afinar: «tipo, é... mamadeira de leite materno, 90 ml, faz uma hora»
  - esperado: `[{"t":"bottle","milk":"breast","ml":90,"ago":60}]`
  - obtido: `[{"t":"note"},{"t":"note"},{"t":"bottle","ml":90,"milk":"formula"},{"t":"note"}]`
  - hora de bottle: 15:05; milk de bottle: formula em vez de breast; 3 registo(s) a mais
- pt-BR · afinar: «dei vitamina D duas gotas»
  - esperado: `[{"t":"med","med":"vitamina d","dose":"2 gotas"}]`
  - obtido: `[{"t":"med","med":"Vitamina D"}]`
  - falta dose em med
- pt-BR · afinar: «cocô com muco esverdeado»
  - esperado: `[{"t":"nappy","dirty":true,"cons":"mucousy","color":"green"}]`
  - obtido: `[{"t":"nappy","dirty":true}]`
  - falta color em nappy; falta cons em nappy
- pt-BR · afinar: «dei tylenol 3 ml faz meia hora»
  - esperado: `[{"t":"med","med":"tylenol","dose":"3 ml","ago":30}]`
  - obtido: `[{"t":"note"}]`
  - tipo note em vez de med; hora de med: 20:51; falta med em med; falta dose em med
- pt-BR · afinar: «A nenê deu a primeira risadinha hoje, uma gracinha»
  - esperado: `[{"t":"note"}]`
  - obtido: `[{"t":"note"},{"t":"note"}]`
  - 1 registo(s) a mais
- pt-BR · afinar: «mamou no peito direito e fez cocô»
  - esperado: `[{"t":"breast","side":"R"},{"t":"nappy","dirty":true}]`
  - obtido: `[{"t":"breast","side":"R","min":10},{"t":"nappy","dirty":true}]`
  - 
- pt-BR · afinar: «às 15 tomou mamadeira de 120 e dormiu»
  - esperado: `[{"t":"bottle","ml":120,"at":"15:00"},{"t":"sleep","at":"15:00"}]`
  - obtido: `[{"t":"bottle","ml":120,"milk":"formula"},{"t":"sleep"}]`
  - 
- pt-BR · afinar: «febre de 37,9 dei dipirona 6 gotas»
  - esperado: `[{"t":"temp","c":37.9},{"t":"med","med":"dipirona","dose":"6 gotas"}]`
  - obtido: `[{"t":"temp","c":37.9}]`
  - perdido: med
- pt-BR · afinar: «comeu papinha de abóbora ao meio-dia e depois mamou»
  - esperado: `[{"t":"solid","food":"papinha de abóbora","at":"12:00"},{"t":"breast"}]`
  - obtido: `[{"t":"solid","food":"comeu papinha de abóbora ao meio-dia"},{"t":"breast","side":"L","min":10}]`
  - hora de breast: 12:00
- pt-BR · afinar: «tirei 100 ml do peito esquerdo e ele tomou 60 na mamadeira»
  - esperado: `[{"t":"pump","side":"L","ml":100},{"t":"bottle","ml":60}]`
  - obtido: `[{"t":"pump","ml":100,"side":"L"}]`
  - perdido: bottle
- pt-BR · afinar: «ficou de bruços 10 minutos e depois banho»
  - esperado: `[{"t":"tummy","min":10},{"t":"bath"}]`
  - obtido: `[{"t":"tummy","min":0},{"t":"bath"}]`
  - min de tummy: 0 em vez de 10
- pt-BR · afinar: «pesou 5 quilos e 200 e tá com 60 cm»
  - esperado: `[{"t":"weight","kg":5.2},{"t":"height","cm":60}]`
  - obtido: `[{"t":"weight","kg":5}]`
  - kg de weight: 5 em vez de 5.2; perdido: height
- pt-BR · afinar: «Olha, minha filha, a nenê mamou bastante no peitinho esquerdo e depois fez um xixizinho.»
  - esperado: `[{"t":"breast","side":"L"},{"t":"nappy","wet":true}]`
  - obtido: `[{"t":"note"},{"t":"note"},{"t":"breast","side":"L","min":10},{"t":"nappy","wet":true}]`
  - 2 registo(s) a mais
- pt-BR · afinar: «dei ad-til duas gotas e ela golfou»
  - esperado: `[{"t":"med","med":"ad-til","dose":"2 gotas"},{"t":"symptom"}]`
  - obtido: `[{"t":"med","med":"dei ad-til duas gotas e ela golfou"}]`
  - falta dose em med; perdido: symptom
- pt-BR · afinar: «coco verde as 4 e 10 e mamou as 4 e meia nos dois»
  - esperado: `[{"t":"nappy","dirty":true,"color":"green","at":"4:10","h12":true},{"t":"breast","side":"B","at":"4:30","h12":true}]`
  - obtido: `[{"t":"nappy","dirty":true},{"t":"breast","side":"L","min":10}]`
  - falta color em nappy; side de breast: L em vez de B
- pt-BR · afinar: «comeu purê de batata doce e fez cocô durinho em bolinhas»
  - esperado: `[{"t":"solid","food":"purê de batata doce"},{"t":"nappy","dirty":true,"cons":"hard"}]`
  - obtido: `[{"t":"solid","food":"comeu purê de batata doce"},{"t":"nappy","wet":true,"dirty":true}]`
  - falta cons em nappy
- pt-BR · afinar: «ele dormiu faz 40 minutos depois de tomar a mamadeira»
  - esperado: `[{"t":"sleep","ago":40},{"t":"bottle"}]`
  - obtido: `[{"t":"sleep","min":40},{"t":"note"}]`
  - tipo note em vez de bottle
- pt-BR · afinar: «mamou no direito, é... no esquerdo... não, direito mesmo, 15 minutos, e dormiu»
  - esperado: `[{"t":"breast","side":"R","min":15},{"t":"sleep"}]`
  - obtido: `[{"t":"breast","side":"R","min":10},{"t":"note"},{"t":"note"},{"t":"note"},{"t":"note"},{"t":"sleep"}]`
  - min de breast: 10 em vez de 15; 4 registo(s) a mais
- pt-BR · afinar: «fralda molhada e dei tylenol 2 ml às 23h»
  - esperado: `[{"t":"nappy","wet":true},{"t":"med","med":"tylenol","dose":"2 ml","at":"23:00"}]`
  - obtido: `[{"t":"nappy","wet":true},{"t":"note"}]`
  - tipo note em vez de med; falta med em med; falta dose em med
- pt-BR · afinar: «mamadeira de 120 golfou e dormiu»
  - esperado: `[{"t":"bottle","ml":120},{"t":"symptom"},{"t":"sleep"}]`
  - obtido: `[{"t":"bottle","ml":120,"milk":"formula"},{"t":"sleep"}]`
  - tipo sleep em vez de symptom; perdido: sleep
- pt-BR · afinar: «banho às 18 30, mamou no peito esquerdo e dormiu às 19»
  - esperado: `[{"t":"bath","at":"18:30"},{"t":"breast","side":"L"},{"t":"sleep","at":"19:00"}]`
  - obtido: `[{"t":"bath"},{"t":"breast","side":"L","min":10},{"t":"sleep"}]`
  - hora de bath: 18:00; hora de breast: 18:00
- pt-BR · afinar: «febre 38 e 7 dei dipirona 10 gotas e as 3 da manha tava 37 e meio»
  - esperado: `[{"t":"temp","c":38.7},{"t":"med","med":"dipirona","dose":"10 gotas"},{"t":"temp","c":37.5,"at":"03:00"}]`
  - obtido: `[{"t":"temp","c":38}]`
  - hora de temp: 03:00; c de temp: 38 em vez de 38.7; perdido: med; perdido: temp
- pt-BR · afinar: «A pequena hoje almoçou uma papinha de legumes com frango, depois tirou um cochilo de quarenta minutos, e depois a mãe deu o peito.»
  - esperado: `[{"t":"solid","food":"papinha de legumes com frango"},{"t":"sleep","min":40},{"t":"breast"}]`
  - obtido: `[{"t":"note"},{"t":"note"},{"t":"breast","side":"L","min":10}]`
  - tipo note em vez de solid; falta food em solid; tipo note em vez de sleep; falta min em sleep
- pt-BR · afinar: «tirei leite 20 minutos na bomba, ele mamou o direito e troquei a fralda»
  - esperado: `[{"t":"pump","min":20},{"t":"breast","side":"R"},{"t":"nappy"}]`
  - obtido: `[{"t":"note"},{"t":"breast","side":"R","min":10},{"t":"nappy","wet":true}]`
  - tipo note em vez de pump; falta min em pump
- pt-BR · afinar: «xixi coco mamou dormiu»
  - esperado: `[{"t":"nappy","wet":true,"dirty":true},{"t":"breast"},{"t":"sleep"}]`
  - obtido: `[{"t":"nappy","wet":true}]` e pergunta what
  - perdido: breast; perdido: sleep
- pt-BR · afinar: «levei no pediatra, pesou 6 quilos e mediu 62 centímetros»
  - esperado: `[{"t":"note"},{"t":"weight","kg":6},{"t":"height","cm":62}]`
  - obtido: `[{"t":"note"},{"t":"weight","kg":6}]`
  - perdido: height
- pt-BR · afinar: «dei vitamina d de manhã, depois banho e de bruços uns 5 minutos»
  - esperado: `[{"t":"med","med":"vitamina d"},{"t":"bath"},{"t":"tummy","min":5}]`
  - obtido: `[{"t":"med","med":"Vitamina D"},{"t":"tummy","min":0}]`
  - tipo tummy em vez de bath; perdido: tummy
- pt-BR · afinar: «comeu mamão as 10 da manhã fez cocô amarelo e dormiu meia hora»
  - esperado: `[{"t":"solid","food":"mamão","at":"10:00"},{"t":"nappy","dirty":true,"color":"yellow"},{"t":"sleep","min":30}]`
  - obtido: `[{"t":"nappy","dirty":true},{"t":"sleep","min":30}]`
  - tipo nappy em vez de solid; falta food em solid; tipo sleep em vez de nappy; hora de nappy: 09:30; falta dirty em nappy; falta color em nappy; perdido: sleep
- pt-BR · afinar: «ontem às 22 mamou nos dois, fez xixi e dormiu»
  - esperado: `[{"t":"breast","side":"B","yday":true,"at":"22:00"},{"t":"nappy","wet":true,"yday":true,"at":"22:00"},{"t":"sleep","yday":true,"at":"22:00"}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"nappy","wet":true},{"t":"sleep"}]`
  - side de breast: L em vez de B
