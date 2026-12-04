# Relatório do registo por voz e texto

Gerado por `node tests/voz/correr.js --selados` em 2026-12-04 04:50 (255 s). Semente 2026, 20000 frases geradas por língua.

**Limites por cumprir: 44.**

- pt, sem ruído: invariantes
- pt, ruído leve: invariantes
- pt, ruído forte: invariantes
- pt, ruído forte: 1465 frases erradas sem pergunta
- selado-1 pt: invariantes
- selado-1 pt: errado com confiança 6,7%
- selado-2 pt: invariantes
- selado-2 pt: errado com confiança 3,3%
- pt-BR, sem ruído: invariantes
- pt-BR, ruído leve: invariantes
- pt-BR, ruído forte: invariantes
- pt-BR, ruído forte: 1639 frases erradas sem pergunta
- afinar pt-BR: invariantes
- selado-1 pt-BR: invariantes
- selado-1 pt-BR: errado com confiança 3,3%
- selado-2 pt-BR: invariantes
- selado-2 pt-BR: errado com confiança 6,7%
- en, sem ruído: invariantes
- en, ruído leve: invariantes
- en, ruído forte: invariantes
- en, ruído forte: 1808 frases erradas sem pergunta
- afinar en: invariantes
- selado-1 en: invariantes
- selado-1 en: errado com confiança 10,0%
- selado-2 en: invariantes
- selado-2 en: errado com confiança 6,7%
- es, sem ruído: invariantes
- es, ruído leve: invariantes
- es, ruído forte: invariantes
- es, ruído forte: 1655 frases erradas sem pergunta
- afinar es: invariantes
- selado-1 es: invariantes
- selado-1 es: errado com confiança 6,7%
- selado-2 es: invariantes
- selado-2 es: errado com confiança 8,3%
- fr, sem ruído: invariantes
- fr, ruído leve: invariantes
- fr, ruído forte: invariantes
- fr, ruído forte: 1446 frases erradas sem pergunta
- afinar fr: invariantes
- selado-1 fr: invariantes
- selado-1 fr: errado com confiança 10,0%
- selado-2 fr: invariantes
- selado-2 fr: errado com confiança 8,3%

## Gerador combinatório

Campo a campo: tipo, hora e cada campo dito, certos à primeira (sem contar as respostas às perguntas). "Perguntado" é um campo que faltava e é perguntado. "Sem pergunta" são frases com algum erro que não acabam numa pergunta.

| Língua | Ruído | Campo a campo | Frases certas | Perguntado | Invariantes | Errado com confiança | Sem pergunta |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 99,9% | 99,8% | 0,0% | não (10 perdidos, 20 com hora errada) | 0,1% | 18 |
| pt | leve | 99,2% | 97,2% | 0,4% | não (29 perdidos, 58 a mais, 185 com hora errada) | 1,1% | 202 |
| pt | forte | 96,3% | 87,8% | 0,6% | não (335 perdidos, 168 a mais, 26 com valores inventados, 1138 com hora errada) | 7,0% | 1465 |
| pt-BR | nenhum | 99,9% | 99,8% | 0,0% | não (5 perdidos, 22 com hora errada) | 0,1% | 23 |
| pt-BR | leve | 99,1% | 96,9% | 0,4% | não (21 perdidos, 56 a mais, 8 com valores inventados, 236 com hora errada, 1 fora dos limites) | 1,3% | 232 |
| pt-BR | forte | 95,8% | 86,6% | 0,6% | não (379 perdidos, 196 a mais, 29 com valores inventados, 1261 com hora errada, 3 fora dos limites) | 7,8% | 1639 |
| en | nenhum | 99,8% | 99,3% | 0,0% | não (18 perdidos, 1 a mais, 73 com hora errada) | 0,4% | 75 |
| en | leve | 98,8% | 96,2% | 0,4% | não (54 perdidos, 1 a mais, 379 com hora errada, 10 fora dos limites) | 2,3% | 365 |
| en | forte | 94,9% | 85,4% | 0,6% | não (552 perdidos, 43 a mais, 23 com valores inventados, 1267 com hora errada, 26 fora dos limites) | 8,3% | 1808 |
| es | nenhum | 99,9% | 99,7% | 0,0% | não (10 perdidos, 28 com hora errada) | 0,2% | 30 |
| es | leve | 99,2% | 97,6% | 0,4% | não (33 perdidos, 10 a mais, 4 com valores inventados, 173 com hora errada) | 1,1% | 164 |
| es | forte | 95,9% | 86,6% | 0,6% | não (370 perdidos, 141 a mais, 18 com valores inventados, 1231 com hora errada) | 7,6% | 1655 |
| fr | nenhum | 99,6% | 98,2% | 0,2% | não (17 perdidos, 35 com hora errada, 1 fora dos limites) | 0,3% | 62 |
| fr | leve | 98,9% | 96,1% | 0,6% | não (43 perdidos, 18 a mais, 3 com valores inventados, 163 com hora errada, 3 fora dos limites) | 1,2% | 213 |
| fr | forte | 95,3% | 87,4% | 0,8% | não (572 perdidos, 69 a mais, 27 com valores inventados, 712 com hora errada, 9 fora dos limites) | 5,2% | 1446 |

### Por tipo de ação (frases com essa ação, todas certas)

| Ação | Sem ruído | Leve | Forte |
|---|---|---|---|
| bath | 99,4% | 96,2% | 86,0% |
| bottle | 99,4% | 96,5% | 87,7% |
| breast | 98,5% | 95,2% | 84,5% |
| height | 99,3% | 96,6% | 87,9% |
| med | 99,0% | 94,9% | 83,0% |
| nappy | 99,4% | 96,4% | 87,4% |
| note | 98,5% | 94,4% | 82,4% |
| pump | 99,4% | 96,2% | 85,7% |
| sleep | 99,3% | 95,9% | 85,0% |
| solid | 99,6% | 96,8% | 87,7% |
| symptom | 99,5% | 96,6% | 83,1% |
| temp | 98,9% | 94,8% | 84,8% |
| tummy | 99,5% | 96,0% | 83,9% |
| weight | 99,2% | 95,8% | 86,8% |
| woke | 99,5% | 96,6% | 86,7% |

## Conjuntos escritos

| Conjunto | Língua | Frases | Certas | Campo a campo | Errado com confiança | Invariantes |
|---|---|---|---|---|---|---|
| afinar | pt | 60 | 100,0% | 100,0% | 0,0% | sim |
| afinar | pt-BR | 60 | 88,3% | 94,3% | 5,0% | não (1 perdidos, 1 a mais, 2 com hora errada) |
| afinar | en | 60 | 96,7% | 98,0% | 1,7% | não (1 perdidos, 1 a mais, 1 com hora errada) |
| afinar | es | 60 | 95,0% | 97,7% | 3,3% | não (1 perdidos, 1 a mais, 1 com hora errada) |
| afinar | fr | 60 | 95,0% | 97,7% | 1,7% | não (1 perdidos, 1 a mais) |
| regressao | pt | 18 | 100,0% | 100,0% | 0,0% | sim |
| regressao | pt-BR | 3 | 100,0% | 100,0% | 0,0% | sim |
| regressao | en | 3 | 100,0% | 100,0% | 0,0% | sim |
| regressao | es | 3 | 100,0% | 100,0% | 0,0% | sim |
| regressao | fr | 3 | 100,0% | 100,0% | 0,0% | sim |
| selado-1 | pt | 60 | 78,3% | 91,2% | 6,7% | não (7 perdidos, 3 a mais, 3 com hora errada) |
| selado-1 | pt-BR | 60 | 88,3% | 96,9% | 3,3% | não (1 perdidos, 3 a mais, 1 com valores inventados, 2 com hora errada) |
| selado-1 | en | 60 | 80,0% | 94,2% | 10,0% | não (3 perdidos, 4 a mais, 3 com hora errada) |
| selado-1 | es | 60 | 83,3% | 91,7% | 6,7% | não (6 perdidos, 1 a mais, 1 com hora errada) |
| selado-1 | fr | 60 | 81,7% | 93,3% | 10,0% | não (4 perdidos, 1 a mais, 1 com valores inventados, 2 com hora errada, 1 fora dos limites) |
| selado-2 | pt | 60 | 90,0% | 96,2% | 3,3% | não (1 perdidos, 4 a mais, 1 com valores inventados, 2 com hora errada) |
| selado-2 | pt-BR | 60 | 83,3% | 96,4% | 6,7% | não (1 perdidos, 3 a mais, 3 com hora errada) |
| selado-2 | en | 60 | 85,0% | 93,6% | 6,7% | não (4 perdidos, 7 a mais, 3 com hora errada) |
| selado-2 | es | 60 | 80,0% | 91,7% | 8,3% | não (3 perdidos, 3 a mais, 1 com valores inventados, 3 com hora errada) |
| selado-2 | fr | 60 | 83,3% | 92,7% | 8,3% | não (2 perdidos, 6 a mais, 3 com hora errada) |

## Tempo por frase (processador 4 vezes mais lento, sem Gemini Nano)

| Língua | Mediana | Percentil 99 | Máximo |
|---|---|---|---|
| pt | 4.4 ms | 31.9 ms | 60.3 ms |
| pt-BR | 3.6 ms | 25.1 ms | 32.2 ms |
| en | 3.6 ms | 16.4 ms | 20.6 ms |
| es | 3.4 ms | 12.6 ms | 21.0 ms |
| fr | 3.7 ms | 15.5 ms | 32.0 ms |

## Ponta a ponta

581/581 verificações.

## As 20 piores falhas do gerador

- pt · forte: «pelas seis e cinquenta da manha jantoubanana mamou uns dez minutos nas duas maminhas ha uma hora e tambem esteve de brucos 5 minutos»
  - esperado: `[{"t":"solid","food":"banana","at":"6:50"},{"t":"breast","side":"B","min":10,"ago":60},{"t":"tummy","min":5,"at":"6:50"}]`
  - obtido: `[{"t":"breast","side":"B","min":10},{"t":"tummy","min":5}]`
  - tipo breast em vez de solid; hora de solid: 07:44; falta food em solid; tipo tummy em vez de breast; hora de breast: 08:39; falta side em breast; min de breast: 5 em vez de 10; perdido: tummy
- pt-BR · forte: «fez cocô preto agora há pouco mamadas às 7 e 40 quinze minutos dolado esquerdo é hum fez uma sesta das 7 e 50 às 8 e 50»
  - esperado: `[{"t":"nappy","dirty":true,"color":"black"},{"t":"breast","side":"L","min":15,"at":"7:40","h12":true},{"t":"sleep","from":"7:50","to":"8:50","h12":true}]`
  - obtido: `[{"t":"breast","side":"L","min":15},{"t":"sleep","min":60}]`
  - tipo breast em vez de nappy; hora de nappy: 07:40; falta dirty em nappy; falta color em nappy; tipo sleep em vez de breast; hora de breast: 07:50; falta side em breast; min de breast: 60 em vez de 15; perdido: sleep
- fr · forte: «tire 150 ml pendant 10 minutes il y a 15 minutes ensuite j'ai donnele saint cote gauche environ 10 minutes a une heure 55 puis il y a une demi-heure a dormi 30 minutes»
  - esperado: `[{"t":"pump","ml":150,"min":10,"ago":15},{"t":"breast","side":"L","min":10,"at":"1:55","h12":true},{"t":"sleep","min":30,"ago":30}]`
  - obtido: `[{"t":"pump","ml":150,"side":"L","min":70},{"t":"sleep","min":30}]`
  - min de pump: 70 em vez de 10; tipo sleep em vez de breast; hora de breast: 14:59; falta side em breast; min de breast: 30 em vez de 10; perdido: sleep
- pt · sem ruído: «Está com 3,3 quilos biberão de 220 de leite artificial às 11 e trinta e cinco da manhã, esteve a mamar doze min na esquerda às onze e 50.»
  - esperado: `[{"t":"weight","kg":3.3},{"t":"bottle","ml":220,"milk":"formula","at":"11:35"},{"t":"breast","side":"L","min":12,"at":"11:50","h12":true}]`
  - obtido: `[{"t":"bottle","ml":220,"milk":"formula"},{"t":"breast","side":"L","min":12}]`
  - tipo bottle em vez de weight; hora de weight: 11:35; falta kg em weight; tipo breast em vez de bottle; hora de bottle: 23:50; falta ml em bottle; falta milk em bottle; perdido: breast
- es · sem ruído: «Sonrió pañal con pis y caca con mocos hace hora y media y también saqué 150 ml del derecho, digo, del izquierdo.»
  - esperado: `[{"t":"note"},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy","ago":90},{"t":"pump","ml":150,"side":"L"}]`
  - obtido: `[{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy"},{"t":"pump","ml":150,"side":"L"}]`
  - tipo nappy em vez de note; hora de note: 22:42; tipo pump em vez de nappy; hora de nappy: 00:12; falta wet em nappy; falta dirty em nappy; falta cons em nappy; perdido: pump
- pt · leve: «esta com 3,3 quilos biberao de 220 de leite artificial as 11 e trinta e cinco da manha esteve a mamar doze min na esquerda as onze e 50»
  - esperado: `[{"t":"weight","kg":3.3},{"t":"bottle","ml":220,"milk":"formula","at":"11:35"},{"t":"breast","side":"L","min":12,"at":"11:50","h12":true}]`
  - obtido: `[{"t":"bottle","ml":220,"milk":"formula"},{"t":"breast","side":"L","min":12}]`
  - tipo bottle em vez de weight; hora de weight: 11:35; falta kg em weight; tipo breast em vez de bottle; hora de bottle: 23:50; falta ml em bottle; falta milk em bottle; perdido: breast
- es · leve: «sonrio panal con pis y caca con mocos hace hora y media y tambien saque 150 ml del derecho digo del izquierdo»
  - esperado: `[{"t":"note"},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy","ago":90},{"t":"pump","ml":150,"side":"L"}]`
  - obtido: `[{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy"},{"t":"pump","ml":150,"side":"L"}]`
  - tipo nappy em vez de note; hora de note: 22:42; tipo pump em vez de nappy; hora de nappy: 00:12; falta wet em nappy; falta dirty em nappy; falta cons em nappy; perdido: pump
- pt · forte: «dormiupelas 17h15 uma hora às 17h45 tem 39,8 de febre e dep ois fez cocó branco duro às 18 horas»
  - esperado: `[{"t":"sleep","min":60,"at":"17:15"},{"t":"temp","c":39.8,"at":"17:45"},{"t":"nappy","dirty":true,"color":"white","cons":"hard","at":"18:00"}]`
  - obtido: `[{"t":"temp","c":39.8},{"t":"nappy","dirty":true,"color":"white","cons":"hard"}]`
  - tipo temp em vez de sleep; hora de sleep: 17:45; falta min em sleep; tipo nappy em vez de temp; hora de temp: 18:00; falta c em temp; perdido: nappy
- pt · forte: «ela jantou papa de aveia e mamadas pelas onze e 15 da noite quinze min na esquerda e bebeu 60 mlno beberao de leite artificial»
  - esperado: `[{"t":"solid","food":"papa de aveia"},{"t":"breast","side":"L","min":15,"at":"23:15"},{"t":"bottle","ml":60,"milk":"formula"}]`
  - obtido: `[{"t":"breast","side":"L","min":15},{"t":"bottle","ml":60,"milk":"formula"}]`
  - tipo breast em vez de solid; hora de solid: 23:15; falta food em solid; tipo bottle em vez de breast; hora de breast: 18:36; falta side em breast; falta min em breast; perdido: bottle
- es · forte: «panal con caca dura ledi el pecho cinco minutos del lado izquierdo mejor dicho del lado derecho alas 10 y 15 y tomo un biberon de 170ml»
  - esperado: `[{"t":"nappy","dirty":true,"cons":"hard"},{"t":"breast","side":"R","min":5,"at":"10:15","h12":true},{"t":"bottle","ml":170}]`
  - obtido: `[{"t":"breast","side":"R","min":5},{"t":"bottle","ml":170}]` e pergunta milk
  - tipo breast em vez de nappy; hora de nappy: 22:15; falta dirty em nappy; falta cons em nappy; tipo bottle em vez de breast; hora de breast: 00:03; falta side em breast; falta min em breast; perdido: bottle
- es · forte: «sonrio pa nal con pis y caca con mocos hace hora y media y tambien saque 150 ml del derecho digo del izquierdo»
  - esperado: `[{"t":"note"},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy","ago":90},{"t":"pump","ml":150,"side":"L"}]`
  - obtido: `[{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy"},{"t":"pump","ml":150,"side":"L"}]`
  - tipo nappy em vez de note; hora de note: 22:42; tipo pump em vez de nappy; hora de nappy: 00:12; falta wet em nappy; falta dirty em nappy; falta cons em nappy; perdido: pump
- en · forte: «uh she nurse 12 minutes both sides then uh pooped soft two hours ago and ate ate banana»
  - esperado: `[{"t":"breast","side":"B","min":12},{"t":"nappy","dirty":true,"cons":"soft","ago":120},{"t":"solid","food":"banana"}]`
  - obtido: `[{"t":"nappy","dirty":true,"cons":"soft"},{"t":"solid","food":"banana"}]`
  - tipo nappy em vez de breast; hora de breast: 10:55; falta side em breast; falta min em breast; tipo solid em vez de nappy; hora de nappy: 12:55; falta dirty em nappy; falta cons em nappy; perdido: solid
- es · sem ruído: «Mide cincuenta y dos cm temperatura de 37 hace cinco minutos después saqué 170 ml del izquierdo»
  - esperado: `[{"t":"height","cm":52},{"t":"temp","c":37,"ago":5},{"t":"pump","ml":170,"side":"L"}]`
  - obtido: `[{"t":"temp","c":37},{"t":"pump","ml":170,"side":"L"}]`
  - tipo temp em vez de height; hora de height: 23:48; falta cm em height; tipo pump em vez de temp; hora de temp: 23:53; falta c em temp; perdido: pump
- es · leve: «mide cincuenta y dos cm temperatura de de 37 hace cinco minutos despues saque 170 ml del izquierdo»
  - esperado: `[{"t":"height","cm":52},{"t":"temp","c":37,"ago":5},{"t":"pump","ml":170,"side":"L"}]`
  - obtido: `[{"t":"temp","c":37},{"t":"pump","ml":170,"side":"L"}]`
  - tipo temp em vez de height; hora de height: 23:48; falta cm em height; tipo pump em vez de temp; hora de temp: 23:53; falta c em temp; perdido: pump
- pt · forte: «o bebétem o nariz entupido e mamadas 12 min do lado esquerdo pelas 20h55 fez uma sesta das 9 e 40 da noite às 22h»
  - esperado: `[{"t":"symptom"},{"t":"breast","side":"L","min":12,"at":"20:55"},{"t":"sleep","from":"21:40","to":"22:00"}]`
  - obtido: `[{"t":"breast","side":"L","min":12},{"t":"sleep","min":20}]`
  - tipo breast em vez de symptom; hora de symptom: 20:55; tipo sleep em vez de breast; hora de breast: 21:40; falta side em breast; min de breast: 20 em vez de 12; perdido: sleep
- pt · forte: «fez coco e xixi e deide mamar durante doze minutos na maminha direita ha uma hora e olhou para o mobil muito tempo»
  - esperado: `[{"t":"nappy","wet":true,"dirty":true},{"t":"breast","side":"R","min":12,"ago":60},{"t":"note"}]`
  - obtido: `[{"t":"breast","side":"R","min":12},{"t":"note"}]`
  - tipo breast em vez de nappy; hora de nappy: 20:51; falta wet em nappy; falta dirty em nappy; tipo note em vez de breast; hora de breast: 21:51; falta side em breast; falta min em breast; perdido: note
- pt · forte: «tomou banho às 21 horas e há 2 horas mamadas durante um quarto de hora também fez xixi e cocó com muco às dez e cinco da noite»
  - esperado: `[{"t":"bath","at":"21:00"},{"t":"breast","min":15,"ago":120},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy","at":"22:05"}]`
  - obtido: `[{"t":"breast","min":1275},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy"}]` e pergunta side
  - tipo breast em vez de bath; hora de bath: 06:50; tipo nappy em vez de breast; hora de breast: 22:05; falta min em breast; perdido: nappy
- es · forte: «mide cincuenta y dos cm temperatura de 37 hace cinco minutos eh despues saque ciento setenta ml del izq uierdo em»
  - esperado: `[{"t":"height","cm":52},{"t":"temp","c":37,"ago":5},{"t":"pump","ml":170,"side":"L"}]`
  - obtido: `[{"t":"temp","c":37},{"t":"pump","ml":170,"side":"L"}]`
  - tipo temp em vez de height; hora de height: 23:48; falta cm em height; tipo pump em vez de temp; hora de temp: 23:53; falta c em temp; perdido: pump
- es · forte: «la la ninadurmio 20 minutos tambien se tomo 190 ml a las 13 y 30 y tambien mamo de ambos pechos 8 minutos hace un ratito ratito»
  - esperado: `[{"t":"sleep","min":20},{"t":"bottle","ml":190,"at":"13:30"},{"t":"breast","side":"B","min":8}]`
  - obtido: `[{"t":"bottle","ml":190},{"t":"breast","side":"B","min":8}]` e pergunta milk
  - tipo bottle em vez de sleep; hora de sleep: 13:30; falta min em sleep; tipo breast em vez de bottle; hora de bottle: 02:36; falta ml em bottle; perdido: breast
- es · forte: «hace un ratitosaque cien mil del derecho y 37,4 grados a la una luego hizo kaka hace cuarenta y cinco minutos»
  - esperado: `[{"t":"pump","ml":100,"side":"R"},{"t":"temp","c":37.4,"at":"1:00","h12":true},{"t":"nappy","dirty":true,"ago":45}]`
  - obtido: `[{"t":"temp","c":37.4},{"t":"nappy","dirty":true}]`
  - tipo temp em vez de pump; hora de pump: 13:00; falta side em pump; falta ml em pump; tipo nappy em vez de temp; hora de temp: 16:24; falta c em temp; perdido: nappy

## Falhas nos conjuntos escritos (sem os selados)

- pt-BR · afinar: «fez coco amarelo bem molinho»
  - esperado: `[{"t":"nappy","dirty":true,"color":"yellow","cons":"soft"}]`
  - obtido: `[{"t":"nappy","dirty":true,"color":"yellow"}]`
  - falta cons em nappy
- pt-BR · afinar: «Olha, minha filha, a nenê mamou bastante no peitinho esquerdo e depois fez um xixizinho.»
  - esperado: `[{"t":"breast","side":"L"},{"t":"nappy","wet":true}]`
  - obtido: `[{"t":"note"},{"t":"breast","side":"L"},{"t":"nappy","wet":true}]` e pergunta min
  - 1 registo(s) a mais
- pt-BR · afinar: «banho às 18 30, mamou no peito esquerdo e dormiu às 19»
  - esperado: `[{"t":"bath","at":"18:30"},{"t":"breast","side":"L"},{"t":"sleep","at":"19:00"}]`
  - obtido: `[{"t":"bath"},{"t":"breast","side":"L"},{"t":"sleep"}]` e pergunta min
  - hora de bath: 18:00
- pt-BR · afinar: «febre 38 e 7 dei dipirona 10 gotas e as 3 da manha tava 37 e meio»
  - esperado: `[{"t":"temp","c":38.7},{"t":"med","med":"dipirona","dose":"10 gotas"},{"t":"temp","c":37.5,"at":"03:00"}]`
  - obtido: `[{"t":"temp","c":38.7},{"t":"med","med":"dipirona","dose":"10 gotas"},{"t":"note"}]`
  - tipo note em vez de temp; falta c em temp
- pt-BR · afinar: «levei no pediatra, pesou 6 quilos e mediu 62 centímetros»
  - esperado: `[{"t":"note"},{"t":"weight","kg":6},{"t":"height","cm":62}]`
  - obtido: `[{"t":"weight","kg":6},{"t":"height","cm":62}]`
  - tipo weight em vez de note; tipo height em vez de weight; falta kg em weight; perdido: height
- pt-BR · afinar: «acordou de madrugada umas 3 horas e tomou 150 de leite materno»
  - esperado: `[{"t":"woke","at":"03:00"},{"t":"bottle","ml":150,"milk":"breast"}]`
  - obtido: `[{"t":"woke"},{"t":"note"}]`
  - hora de woke: 23:54; tipo note em vez de bottle; falta ml em bottle; falta milk em bottle
- pt-BR · afinar: «acordou as 2 e 15 tomou 90 de formula e dormiu de novo as 2 e 45»
  - esperado: `[{"t":"woke","at":"2:15","h12":true},{"t":"bottle","ml":90,"milk":"formula"},{"t":"sleep","at":"2:45","h12":true}]`
  - obtido: `[{"t":"woke"},{"t":"note"},{"t":"sleep"}]` e pergunta whom
  - tipo note em vez de bottle; falta ml em bottle; falta milk em bottle
- es · afinar: «siesta de cuatro a cinco menos cuarto»
  - esperado: `[{"t":"sleep","from":"4:00","to":"4:45","h12":true}]`
  - obtido: `[{"t":"sleep","min":60}]`
  - hora de sleep: 04:00
- es · afinar: «Mire usted, el niño tiene 38 y medio de fiebre, se la acabo de tomar»
  - esperado: `[{"t":"temp","c":38.5}]`
  - obtido: `[{"t":"temp","c":38.5},{"t":"note"}]`
  - 1 registo(s) a mais
- es · afinar: «revisión de los dos meses pesa 4 kilos 800 y mide 56 cm»
  - esperado: `[{"t":"note"},{"t":"weight","kg":4.8},{"t":"height","cm":56}]`
  - obtido: `[{"t":"weight","kg":4.8},{"t":"height","cm":56}]`
  - tipo weight em vez de note; tipo height em vez de weight; falta kg em weight; perdido: height
- en · afinar: «bottle of expressed breast milk 60 ml at midnight»
  - esperado: `[{"t":"bottle","milk":"breast","ml":60,"at":"00:00"}]`
  - obtido: `[{"t":"bottle"},{"t":"bottle","ml":60,"milk":"breast"}]` e pergunta ml, milk
  - hora de bottle: 22:33; 1 registo(s) a mais
- en · afinar: «fell asleep half an hour ago after nursing on the right»
  - esperado: `[{"t":"sleep","ago":30},{"t":"breast","side":"R"}]`
  - obtido: `[{"t":"sleep"}]`
  - perdido: breast
- fr · afinar: «Bonsoir. Je voudrais noter que la petite s'est endormie à neuf heures et demie du soir.»
  - esperado: `[{"t":"sleep","at":"21:30"}]`
  - obtido: `[{"t":"note"},{"t":"sleep"}]`
  - 1 registo(s) a mais
- fr · afinar: «Figurez-vous que la petite a tété au sein gauche une vingtaine de minutes, puis elle s'est assoupie dans mes bras.»
  - esperado: `[{"t":"breast","side":"L","min":20},{"t":"sleep"}]`
  - obtido: `[{"t":"breast","side":"L"},{"t":"sleep"}]` e pergunta min
  - 
- fr · afinar: «visite des deux mois il pèse 4 kilos 800 et mesure 56 cm»
  - esperado: `[{"t":"note"},{"t":"weight","kg":4.8},{"t":"height","cm":56}]`
  - obtido: `[{"t":"weight","kg":4.8},{"t":"height","cm":56}]`
  - tipo weight em vez de note; tipo height em vez de weight; falta kg em weight; perdido: height
