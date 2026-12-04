# Relatório do registo por voz e texto

Gerado por `node tests/voz/correr.js --antes --raiz <cópia da versão 14442b2>/web-beta --relatorio tests/voz/RELATORIO-antes.md` em 2026-12-04 04:22 (76 s). **Versão antes das correções.** Semente 2026, 20000 frases geradas por língua.

**Limites por cumprir: 50.**

- pt, sem ruído: invariantes
- pt, sem ruído: 53,8% campo a campo (mínimo 99%)
- pt, ruído leve: invariantes
- pt, ruído leve: 38,8% campo a campo (mínimo 97%)
- pt, ruído forte: invariantes
- pt, ruído forte: 33,8% campo a campo (mínimo 90%)
- pt, ruído forte: 14323 frases erradas sem pergunta
- afinar pt: invariantes
- regressao pt: invariantes
- regressao pt: 0/18
- pt-BR, sem ruído: invariantes
- pt-BR, sem ruído: 51,7% campo a campo (mínimo 99%)
- pt-BR, ruído leve: invariantes
- pt-BR, ruído leve: 37,6% campo a campo (mínimo 97%)
- pt-BR, ruído forte: invariantes
- pt-BR, ruído forte: 33,3% campo a campo (mínimo 90%)
- pt-BR, ruído forte: 14427 frases erradas sem pergunta
- afinar pt-BR: invariantes
- regressao pt-BR: invariantes
- regressao pt-BR: 0/3
- en, sem ruído: invariantes
- en, sem ruído: 48,0% campo a campo (mínimo 99%)
- en, ruído leve: invariantes
- en, ruído leve: 34,4% campo a campo (mínimo 97%)
- en, ruído forte: invariantes
- en, ruído forte: 31,3% campo a campo (mínimo 90%)
- en, ruído forte: 15123 frases erradas sem pergunta
- afinar en: invariantes
- regressao en: invariantes
- regressao en: 0/3
- es, sem ruído: invariantes
- es, sem ruído: 52,8% campo a campo (mínimo 99%)
- es, ruído leve: invariantes
- es, ruído leve: 38,1% campo a campo (mínimo 97%)
- es, ruído forte: invariantes
- es, ruído forte: 34,4% campo a campo (mínimo 90%)
- es, ruído forte: 14725 frases erradas sem pergunta
- afinar es: invariantes
- regressao es: invariantes
- regressao es: 0/3
- fr, sem ruído: invariantes
- fr, sem ruído: 50,8% campo a campo (mínimo 99%)
- fr, ruído leve: invariantes
- fr, ruído leve: 36,6% campo a campo (mínimo 97%)
- fr, ruído forte: invariantes
- fr, ruído forte: 33,6% campo a campo (mínimo 90%)
- fr, ruído forte: 14543 frases erradas sem pergunta
- afinar fr: invariantes
- regressao fr: invariantes
- regressao fr: 0/3

## Gerador combinatório

Campo a campo: tipo, hora e cada campo dito, certos à primeira (sem contar as respostas às perguntas). "Perguntado" é um campo que faltava e é perguntado. "Sem pergunta" são frases com algum erro que não acabam numa pergunta.

| Língua | Ruído | Campo a campo | Frases certas | Perguntado | Invariantes | Errado com confiança | Sem pergunta |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 53,8% | 17,4% | 0,8% | não (8942 perdidos, 1397 a mais, 4350 com valores inventados, 7573 com hora errada, 2 fora dos limites) | 49,9% | 14461 |
| pt | leve | 38,8% | 12,5% | 1,0% | não (13732 perdidos, 31 a mais, 3197 com valores inventados, 7797 com hora errada, 7 fora dos limites) | 55,3% | 14518 |
| pt | forte | 33,8% | 10,1% | 1,3% | não (14889 perdidos, 60 a mais, 2784 com valores inventados, 7975 com hora errada, 7 fora dos limites) | 57,1% | 14323 |
| pt-BR | nenhum | 51,7% | 16,2% | 0,8% | não (9114 perdidos, 1321 a mais, 4250 com valores inventados, 7911 com hora errada, 14 fora dos limites) | 51,5% | 14607 |
| pt-BR | leve | 37,6% | 11,9% | 1,0% | não (13776 perdidos, 18 a mais, 3178 com valores inventados, 7930 com hora errada, 14 fora dos limites) | 55,9% | 14617 |
| pt-BR | forte | 33,3% | 9,9% | 1,2% | não (14895 perdidos, 53 a mais, 2817 com valores inventados, 8012 com hora errada, 14 fora dos limites) | 57,0% | 14427 |
| en | nenhum | 48,0% | 15,6% | 0,4% | não (11229 perdidos, 2356 a mais, 3993 com valores inventados, 7457 com hora errada, 2 fora dos limites) | 47,9% | 15384 |
| en | leve | 34,4% | 11,5% | 0,6% | não (15874 perdidos, 2897 com valores inventados, 7444 com hora errada, 2 fora dos limites) | 51,8% | 15416 |
| en | forte | 31,3% | 10,0% | 0,8% | não (16257 perdidos, 6 a mais, 2421 com valores inventados, 7572 com hora errada, 8 fora dos limites) | 53,6% | 15123 |
| es | nenhum | 52,8% | 18,7% | 0,7% | não (9906 perdidos, 1319 a mais, 4060 com valores inventados, 6965 com hora errada, 2 fora dos limites) | 48,4% | 14289 |
| es | leve | 38,1% | 13,4% | 0,8% | não (14453 perdidos, 2999 com valores inventados, 7297 com hora errada, 1 fora dos limites) | 53,9% | 14593 |
| es | forte | 34,4% | 10,9% | 1,0% | não (15233 perdidos, 3 a mais, 2887 com valores inventados, 7859 com hora errada, 10 fora dos limites) | 57,5% | 14725 |
| fr | nenhum | 50,8% | 17,7% | 0,7% | não (9585 perdidos, 1348 a mais, 4078 com valores inventados, 7162 com hora errada, 68 fora dos limites) | 51,2% | 14307 |
| fr | leve | 36,6% | 13,0% | 0,9% | não (14346 perdidos, 2932 com valores inventados, 7410 com hora errada, 113 fora dos limites) | 55,6% | 14390 |
| fr | forte | 33,6% | 11,2% | 1,0% | não (14819 perdidos, 5 a mais, 2564 com valores inventados, 7732 com hora errada, 93 fora dos limites) | 56,6% | 14543 |

### Por tipo de ação (frases com essa ação, todas certas)

| Ação | Sem ruído | Leve | Forte |
|---|---|---|---|
| bath | 22,3% | 16,4% | 12,6% |
| bottle | 7,9% | 4,5% | 2,8% |
| breast | 7,1% | 4,2% | 2,8% |
| height | 22,3% | 11,5% | 12,5% |
| med | 7,9% | 5,7% | 4,6% |
| nappy | 11,3% | 8,2% | 6,7% |
| note | 21,8% | 15,7% | 13,6% |
| pump | 5,5% | 2,8% | 1,9% |
| sleep | 15,6% | 10,0% | 8,1% |
| solid | 8,9% | 4,5% | 3,9% |
| symptom | 21,1% | 15,3% | 13,1% |
| temp | 7,9% | 5,5% | 4,9% |
| tummy | 5,4% | 3,0% | 1,6% |
| weight | 20,3% | 15,7% | 14,6% |
| woke | 21,4% | 15,8% | 12,8% |

## Conjuntos escritos

| Conjunto | Língua | Frases | Certas | Campo a campo | Errado com confiança | Invariantes |
|---|---|---|---|---|---|---|
| afinar | pt | 60 | 20,0% | 64,9% | 43,3% | não (17 perdidos, 16 a mais, 14 com valores inventados, 13 com hora errada) |
| afinar | pt-BR | 60 | 20,0% | 60,4% | 38,3% | não (21 perdidos, 12 a mais, 13 com valores inventados, 12 com hora errada) |
| afinar | en | 60 | 20,0% | 54,8% | 36,7% | não (30 perdidos, 7 a mais, 13 com valores inventados, 13 com hora errada) |
| afinar | es | 60 | 18,3% | 56,3% | 41,7% | não (29 perdidos, 6 a mais, 13 com valores inventados, 11 com hora errada) |
| afinar | fr | 60 | 26,7% | 50,3% | 41,7% | não (35 perdidos, 3 a mais, 11 com valores inventados, 8 com hora errada) |
| regressao | pt | 18 | 0,0% | 79,1% | 22,2% | não (1 perdidos, 17 com valores inventados, 4 com hora errada) |
| regressao | pt-BR | 3 | 0,0% | 85,7% | 0,0% | não (3 com valores inventados) |
| regressao | en | 3 | 0,0% | 57,1% | 0,0% | não (2 perdidos, 2 com valores inventados) |
| regressao | es | 3 | 0,0% | 85,7% | 0,0% | não (3 com valores inventados) |
| regressao | fr | 3 | 0,0% | 85,7% | 0,0% | não (3 com valores inventados) |

## Tempo por frase (processador 4 vezes mais lento, sem Gemini Nano)

| Língua | Mediana | Percentil 99 | Máximo |
|---|---|---|---|
| pt | 1.7 ms | 16.5 ms | 43.4 ms |
| pt-BR | 1.0 ms | 17.2 ms | 19.8 ms |
| en | 3.0 ms | 14.9 ms | 22.7 ms |
| es | 1.8 ms | 13.7 ms | 15.6 ms |
| fr | 2.9 ms | 13.4 ms | 13.6 ms |

## As 20 piores falhas do gerador

- pt-BR · sem ruído: «Às sete e 45 tirei 90 ml com a bomba das duas e depois mamou e depois faz uma hora mamadeira de 70, quer dizer, 50.»
  - esperado: `[{"t":"pump","ml":90,"side":"B","at":"7:45","h12":true},{"t":"breast","at":"7:45","h12":true},{"t":"bottle","ml":50,"ago":60}]`
  - obtido: `[{"t":"pump","ml":45,"side":"B"},{"t":"breast","side":"L","min":10},{"t":"bottle","ml":70,"milk":"formula"},{"t":"note"},{"t":"note"}]`
  - hora de pump: 09:46; ml de pump: 45 em vez de 90; hora de breast: 09:46; hora de bottle: 09:46; ml de bottle: 70 em vez de 50; 2 registo(s) a mais
- pt-BR · sem ruído: «Mudei a fralda às 12 e 40 da tarde, não, à 1 e 40. Mamou durante cinco minutos e tirei sessenta ml de leite»
  - esperado: `[{"t":"nappy","at":"1:40","h12":true},{"t":"breast","min":5},{"t":"pump","ml":60}]`
  - obtido: `[{"t":"nappy","wet":true},{"t":"note"},{"t":"note"},{"t":"breast","side":"L","min":10},{"t":"note"}]`
  - hora de nappy: 12:40; hora de breast: 01:40; min de breast: 10 em vez de 5; tipo note em vez de pump; hora de pump: 12:40; falta ml em pump; 2 registo(s) a mais
- pt-BR · sem ruído: «Pelas três e cinco dei seis ml de tylenol. Troquei a fralda, depois mamadeira de 170, aliás, 140 de leite materno pelas quinze e 35»
  - esperado: `[{"t":"med","med":"tylenol","dose":"6 ml","at":"3:05","h12":true},{"t":"nappy","at":"3:05","h12":true},{"t":"bottle","ml":140,"milk":"breast","at":"15:35"}]`
  - obtido: `[{"t":"note"},{"t":"nappy","wet":true},{"t":"bottle","ml":170,"milk":"formula"},{"t":"note"},{"t":"note"}]`
  - tipo note em vez de med; hora de med: 03:34; falta med em med; falta dose em med; hora de nappy: 03:34; hora de bottle: 03:34; ml de bottle: 170 em vez de 140; milk de bottle: formula em vez de breast; 2 registo(s) a mais
- fr · sem ruído: «Il a tété à droite, enfin, à gauche il y a peu, aussi couche avec pipi et caca marron dur à 7h05, ensuite a bu 70 ml.»
  - esperado: `[{"t":"breast","side":"L"},{"t":"nappy","wet":true,"dirty":true,"color":"brown","cons":"hard","at":"7:05","h12":true},{"t":"bottle","ml":70}]`
  - obtido: `[{"t":"breast","side":"R","min":10},{"t":"note"},{"t":"note"},{"t":"sleep"},{"t":"bottle","ml":70,"milk":"formula"}]`
  - side de breast: R em vez de L; tipo note em vez de nappy; hora de nappy: 05:06; falta wet em nappy; falta dirty em nappy; falta color em nappy; falta cons em nappy; hora de bottle: 19:05; 2 registo(s) a mais
- fr · sem ruído: «Tétée vers 4h, je veux dire, à 5h 15 min et puis a bu 90 ml, j'ai changé la couche.»
  - esperado: `[{"t":"breast","min":15,"at":"5:00","h12":true},{"t":"bottle","ml":90},{"t":"nappy"}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"note"},{"t":"bottle","ml":90,"milk":"formula"},{"t":"nappy","wet":true}]`
  - hora de breast: 16:00; min de breast: 10 em vez de 15; hora de bottle: 17:15; hora de nappy: 17:15; 2 registo(s) a mais
- en · sem ruído: «Around six in the evening nappy with poo, poo was black and with mucus, then at 6 thirty in the evening expressed 200 ml and took 170 ml at 6 fifteen in the evening, sorry, around 7 15»
  - esperado: `[{"t":"nappy","dirty":true,"color":"black","cons":"mucousy","at":"18:00"},{"t":"pump","ml":200,"at":"18:30"},{"t":"bottle","ml":170,"at":"7:15","h12":true}]`
  - obtido: `[{"t":"nappy","dirty":true},{"t":"nappy","dirty":true},{"t":"pump","ml":200,"side":"B"},{"t":"bottle","ml":170,"milk":"formula"},{"t":"note"},{"t":"note"}]`
  - hora de nappy: 19:00; falta color em nappy; falta cons em nappy; hora de pump: 18:00; hora de bottle: 18:00; 3 registo(s) a mais
- en · sem ruído: «At 11 o'clock temp was thirty-seven point four, also at 11:15 fed on the left, then at 11 twenty-five drank 60, actually, 80 millilitres»
  - esperado: `[{"t":"temp","c":37.4,"at":"11:00","h12":true},{"t":"breast","side":"L","at":"11:15","h12":true},{"t":"bottle","ml":80,"at":"11:25","h12":true}]`
  - obtido: `[{"t":"note"},{"t":"breast","side":"L","min":10},{"t":"bottle","ml":60,"milk":"formula"},{"t":"note"},{"t":"note"}]`
  - tipo note em vez de temp; hora de temp: 11:00; falta c em temp; hora de breast: 11:15; hora de bottle: 23:00; ml de bottle: 60 em vez de 80; 2 registo(s) a mais
- pt-BR · sem ruído: «Dei mama às seis na maminha esquerda, digo, na maminha direita e depois bolsou às 6 e quinze da manhã, também pesa 9 quilos e 800.»
  - esperado: `[{"t":"breast","side":"R","at":"6:00","h12":true},{"t":"symptom","at":"6:15"},{"t":"weight","kg":9.8}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"note"},{"t":"note"},{"t":"weight","kg":9}]`
  - hora de breast: 10:55; side de breast: L em vez de R; tipo note em vez de symptom; hora de symptom: 10:55; hora de weight: 06:00; kg de weight: 9 em vez de 9.8; 2 registo(s) a mais
- fr · sem ruído: «Vers 23 heures 30 a mangé un peu de compote et a tété côté droite, je veux dire, côté gauche une demi-heure vers 11h50 du soir, aussi couche avec pipi et caca verdâtre liquide vers 23 heures 50»
  - esperado: `[{"t":"solid","food":"compote","at":"23:30"},{"t":"breast","side":"L","min":30,"at":"23:50"},{"t":"nappy","wet":true,"dirty":true,"color":"green","cons":"runny","at":"23:50"}]`
  - obtido: `[{"t":"solid","food":"Vers 23 heures 30 a mangé un peu de compote"},{"t":"breast","side":"R","min":10},{"t":"note"},{"t":"note"},{"t":"sleep"}]`
  - hora de solid: 23:00; hora de breast: 23:00; side de breast: R em vez de L; min de breast: 10 em vez de 30; tipo note em vez de nappy; hora de nappy: 23:00; falta wet em nappy; falta dirty em nappy; falta color em nappy; falta cons em nappy; 2 registo(s) a mais
- en · sem ruído: «Took a bottle at twelve 20 and changed a diaper, breastfeed on the right, actually, on the left.»
  - esperado: `[{"t":"bottle","at":"12:20","h12":true},{"t":"nappy"},{"t":"breast","side":"L"}]`
  - obtido: `[{"t":"bottle","ml":20,"milk":"formula"},{"t":"nappy","wet":true},{"t":"breast","side":"R","min":10},{"t":"note"},{"t":"note"}]`
  - hora de bottle: 19:12; side de breast: R em vez de L; 2 registo(s) a mais
- en · sem ruído: «Changed a diaper at 10 45 at night, sorry, at 11:45, also fed around 11 50 in the evening for about 20 mins, around 11:50 at night took 30 millilitres formula»
  - esperado: `[{"t":"nappy","at":"11:45","h12":true},{"t":"breast","min":20,"at":"23:50"},{"t":"bottle","ml":30,"milk":"formula","at":"23:50"}]`
  - obtido: `[{"t":"nappy","wet":true},{"t":"note"},{"t":"note"},{"t":"breast","side":"L","min":20},{"t":"note"}]`
  - hora de nappy: 22:00; hora de breast: 23:00; tipo note em vez de bottle; hora de bottle: 22:00; falta ml em bottle; falta milk em bottle; 2 registo(s) a mais
- es · forte: «a las 9 y veintede la manana saque 180 m l le di teta en el derecho unos diez minutos a las 10 y 5 tambien 5 m l de apiretal»
  - esperado: `[{"t":"pump","ml":180,"at":"9:20"},{"t":"breast","side":"R","min":10,"at":"10:05","h12":true},{"t":"med","med":"Apiretal","dose":"5 ml","at":"9:20"}]`
  - obtido: `[{"t":"pump","ml":10,"side":"R","min":180}]`
  - hora de pump: 09:00; ml de pump: 10 em vez de 180; perdido: breast; perdido: med
- pt · sem ruído: «Biberão de 140 há 15 minutos depois extraí cento e sessenta ml da esquerda, também mamou na maminha esquerda, quer dizer, na maminha direita durante vinte min há bocado.»
  - esperado: `[{"t":"bottle","ml":140,"ago":15},{"t":"pump","ml":160,"side":"L"},{"t":"breast","side":"R","min":20}]`
  - obtido: `[{"t":"bottle","ml":140,"milk":"formula"},{"t":"note"},{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"note"}]`
  - tipo note em vez de pump; hora de pump: 09:48; falta side em pump; falta ml em pump; hora de breast: 09:48; side de breast: L em vez de R; min de breast: 10 em vez de 20; 2 registo(s) a mais
- pt · sem ruído: «Às oito e 10 da noite bebeu oitenta ml no biberão. Mamou na maminha esquerda há 5 minutos depois tirei 180 ml de leite da esquerda, aliás, da direita durante dez minutos»
  - esperado: `[{"t":"bottle","ml":80,"at":"20:10"},{"t":"breast","side":"L","ago":5},{"t":"pump","ml":180,"side":"R","min":10,"at":"20:10"}]`
  - obtido: `[{"t":"bottle","ml":10,"milk":"formula"},{"t":"breast","side":"L","min":10},{"t":"pump","ml":180,"side":"L"},{"t":"note"},{"t":"note"}]`
  - hora de bottle: 08:31; ml de bottle: 10 em vez de 80; hora de pump: 08:26; side de pump: L em vez de R; falta min em pump; 2 registo(s) a mais
- pt · sem ruído: «Mamada pelas 4 e quarenta e cinco e biberão de 190, ou melhor, 220 às 4 e 55 da madrugada»
  - esperado: `[{"t":"breast","at":"4:45","h12":true},{"t":"bottle","ml":220,"at":"4:55"}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"bottle","ml":190,"milk":"formula"},{"t":"note"},{"t":"note"}]`
  - hora de breast: 04:00; hora de bottle: 04:00; ml de bottle: 190 em vez de 220; 2 registo(s) a mais
- pt · sem ruído: «Às 9 e 20 esteve a mamar no peito direito, quer dizer, no peito esquerdo 8 minutos depois ficou de bruços pelas 9 e 35 da manhã depois tirei 110 ml de leite durante dez minutos.»
  - esperado: `[{"t":"breast","side":"L","min":8,"at":"9:20","h12":true},{"t":"tummy","at":"9:35"},{"t":"pump","ml":110,"min":10,"at":"9:20","h12":true}]`
  - obtido: `[{"t":"breast","side":"R","min":10},{"t":"note"},{"t":"breast","side":"L","min":8},{"t":"tummy","min":5},{"t":"pump","ml":110,"side":"B"}]`
  - hora de breast: 09:20; side de breast: R em vez de L; min de breast: 10 em vez de 8; hora de pump: 09:35; falta min em pump; 2 registo(s) a mais
- es · sem ruído: «Tomó un biberón a las ocho y 15 de la tarde, quiero decir, a las 9 y cuarto de la noche después mamó de los dos lados»
  - esperado: `[{"t":"bottle","at":"21:15"},{"t":"breast","side":"B"}]`
  - obtido: `[{"t":"bottle","ml":15,"milk":"formula"},{"t":"note"},{"t":"note"},{"t":"breast","side":"L","min":10}]`
  - hora de bottle: 02:48; hora de breast: 21:15; side de breast: L em vez de B; 2 registo(s) a mais
- es · sem ruído: «Tomó un biberón de 230, mejor dicho, 200 mililitros a las 10 y media de la noche después le di teta»
  - esperado: `[{"t":"bottle","ml":200,"at":"22:30"},{"t":"breast"}]`
  - obtido: `[{"t":"bottle","ml":230,"milk":"formula"},{"t":"note"},{"t":"bottle","ml":200,"milk":"formula"},{"t":"breast","side":"L","min":10}]`
  - hora de bottle: 03:17; ml de bottle: 230 em vez de 200; hora de breast: 22:30; 2 registo(s) a mais
- pt-BR · sem ruído: «Comeu sopa de legumes às 12, também amamentei pelas 10 e 50, ou melhor, às onze e 50 da noite durante 20 min depois tomou cinco ml de dipirona às onze e cinquenta.»
  - esperado: `[{"t":"solid","food":"sopa de legumes","at":"12:00","h12":true},{"t":"breast","min":20,"at":"23:50"},{"t":"med","med":"dipirona","dose":"5 ml","at":"11:50","h12":true}]`
  - obtido: `[{"t":"solid","food":"Comeu sopa de legumes às 12"},{"t":"breast","side":"L","min":10},{"t":"note"},{"t":"note"},{"t":"note"}]`
  - hora de solid: 12:00; hora de breast: 22:50; min de breast: 10 em vez de 20; tipo note em vez de med; hora de med: 22:50; falta med em med; falta dose em med; 2 registo(s) a mais
- pt-BR · sem ruído: «Amamentei às 5 e trinta da tarde. Mamadeira de 100, digo, 120 ml às 17h50»
  - esperado: `[{"t":"breast","at":"17:30"},{"t":"bottle","ml":120,"at":"17:50"}]`
  - obtido: `[{"t":"breast","side":"L","min":10},{"t":"bottle","ml":100,"milk":"formula"},{"t":"note"},{"t":"bottle","ml":120,"milk":"formula"}]`
  - hora de breast: 17:00; hora de bottle: 17:00; ml de bottle: 100 em vez de 120; 2 registo(s) a mais

## Falhas nos conjuntos escritos (sem os selados)

- pt-BR · afinar: «mamou no peito esquerdo às 14h»
  - esperado: `[{"t":"breast","side":"L","at":"14:00"}]`
  - obtido: `[{"t":"breast","side":"L","min":10}]` e pergunta min
  - hora de breast: 23:24
- pt-BR · afinar: «fez coco amarelo bem molinho»
  - esperado: `[{"t":"nappy","dirty":true,"color":"yellow","cons":"soft"}]`
  - obtido: `[{"t":"nappy","dirty":true}]`
  - falta color em nappy; falta cons em nappy
- pt-BR · afinar: «a temperatura deu 38,5»
  - esperado: `[{"t":"temp","c":38.5}]`
  - obtido: `[]`
  - perdido: temp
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
  - obtido: `[]`
  - perdido: sleep; perdido: bottle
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
  - obtido: `[]`
  - perdido: temp; perdido: med; perdido: temp
- pt-BR · afinar: «A pequena hoje almoçou uma papinha de legumes com frango, depois tirou um cochilo de quarenta minutos, e depois a mãe deu o peito.»
  - esperado: `[{"t":"solid","food":"papinha de legumes com frango"},{"t":"sleep","min":40},{"t":"breast"}]`
  - obtido: `[]`
  - perdido: solid; perdido: sleep; perdido: breast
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
