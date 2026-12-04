# Relatório do registo por voz e texto

Gerado por `node tests/voz/correr.js --relatorio tests/voz/RELATORIO.md` em 2026-12-04 11:30 (244 s). Semente 2026, 20000 frases geradas por língua.

**Limites por cumprir: 22.**

- pt, sem ruído: invariantes
- pt, ruído leve: invariantes
- pt, ruído forte: invariantes
- pt, ruído forte: 420 frases erradas sem pergunta
- pt-BR, sem ruído: invariantes
- pt-BR, ruído leve: invariantes
- pt-BR, ruído forte: invariantes
- pt-BR, ruído forte: 432 frases erradas sem pergunta
- afinar pt-BR: invariantes
- en, sem ruído: invariantes
- en, ruído leve: invariantes
- en, ruído forte: invariantes
- en, ruído forte: 479 frases erradas sem pergunta
- es, sem ruído: invariantes
- es, ruído leve: invariantes
- es, ruído forte: invariantes
- es, ruído forte: 430 frases erradas sem pergunta
- afinar es: invariantes
- fr, sem ruído: invariantes
- fr, ruído leve: invariantes
- fr, ruído forte: invariantes
- fr, ruído forte: 329 frases erradas sem pergunta

## Gerador combinatório

Campo a campo: tipo, hora e cada campo dito, certos à primeira (sem contar as respostas às perguntas). "Perguntado" é um campo que faltava e é perguntado. "Sem pergunta" são frases com algum erro que não acabam numa pergunta.

| Língua | Ruído | Campo a campo | Frases certas | Perguntado | Invariantes | Errado com confiança | Sem pergunta |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 99,9% | 99,8% | 0,0% | não (27 com hora errada) | 0,2% | 13 |
| pt | leve | 99,2% | 97,2% | 0,5% | não (191 com hora errada) | 1,1% | 137 |
| pt | forte | 98,2% | 94,0% | 0,8% | não (16 com valores inventados, 507 com hora errada) | 3,4% | 420 |
| pt-BR | nenhum | 99,9% | 99,7% | 0,0% | não (29 com hora errada) | 0,2% | 21 |
| pt-BR | leve | 99,1% | 96,9% | 0,5% | não (8 com valores inventados, 242 com hora errada, 1 fora dos limites) | 1,4% | 170 |
| pt-BR | forte | 97,8% | 93,2% | 1,1% | não (23 com valores inventados, 582 com hora errada) | 4,0% | 432 |
| en | nenhum | 99,8% | 99,2% | 0,1% | não (76 com hora errada) | 0,4% | 70 |
| en | leve | 98,8% | 96,2% | 0,5% | não (379 com hora errada, 10 fora dos limites) | 2,2% | 313 |
| en | forte | 98,2% | 94,3% | 0,8% | não (10 com valores inventados, 563 com hora errada, 29 fora dos limites) | 3,6% | 479 |
| es | nenhum | 99,9% | 99,7% | 0,0% | não (30 com hora errada) | 0,2% | 22 |
| es | leve | 99,2% | 97,7% | 0,4% | não (4 com valores inventados, 179 com hora errada) | 1,0% | 134 |
| es | forte | 98,6% | 94,4% | 0,6% | não (6 com valores inventados, 472 com hora errada) | 3,0% | 430 |
| fr | nenhum | 99,6% | 98,2% | 0,3% | não (34 com hora errada, 1 fora dos limites) | 0,3% | 45 |
| fr | leve | 99,0% | 96,2% | 0,7% | não (3 com valores inventados, 162 com hora errada, 3 fora dos limites) | 1,1% | 158 |
| fr | forte | 98,6% | 94,4% | 0,8% | não (4 com valores inventados, 315 com hora errada, 5 fora dos limites) | 2,3% | 329 |

### Registos perdidos e a mais, e o "Não percebi"

Perdidos e a mais têm de ser zero (trabalho `voz-essencial`). Uma parte que a app não percebeu aparece na confirmação como "Não percebi: …", com a opção de a transformar em registo: conta como perguntada, não como perdida. "Sem falta" são partes "Não percebi" em frases em que nenhum registo faltava.

| Língua | Ruído | Perdidos | A mais | Frases com "Não percebi" | Registos em "Não percebi" | Sem falta |
|---|---|---|---|---|---|---|
| pt | nenhum | 0 | 0 | 10 (0,1%) | 10 | 0 |
| pt | leve | 0 | 0 | 95 (0,5%) | 34 | 61 |
| pt | forte | 0 | 0 | 297 (1,5%) | 140 | 160 |
| pt-BR | nenhum | 0 | 0 | 6 (0,0%) | 6 | 1 |
| pt-BR | leve | 0 | 0 | 84 (0,4%) | 31 | 54 |
| pt-BR | forte | 0 | 0 | 399 (2,0%) | 206 | 201 |
| en | nenhum | 0 | 0 | 20 (0,1%) | 20 | 0 |
| en | leve | 0 | 0 | 67 (0,3%) | 57 | 11 |
| en | forte | 0 | 0 | 163 (0,8%) | 129 | 34 |
| es | nenhum | 0 | 0 | 10 (0,1%) | 10 | 0 |
| es | leve | 0 | 0 | 43 (0,2%) | 33 | 10 |
| es | forte | 0 | 0 | 174 (0,9%) | 52 | 122 |
| fr | nenhum | 0 | 0 | 21 (0,1%) | 17 | 4 |
| fr | leve | 0 | 0 | 68 (0,3%) | 45 | 23 |
| fr | forte | 0 | 0 | 124 (0,6%) | 69 | 55 |

### Por tipo de ação (frases com essa ação, todas certas)

| Ação | Sem ruído | Leve | Forte |
|---|---|---|---|
| bath | 99,4% | 96,2% | 93,7% |
| bottle | 99,4% | 96,5% | 93,7% |
| breast | 98,4% | 95,2% | 91,6% |
| height | 99,3% | 96,6% | 93,5% |
| med | 99,2% | 95,8% | 92,5% |
| nappy | 99,4% | 96,5% | 93,9% |
| note | 98,5% | 94,3% | 91,4% |
| pump | 99,3% | 96,2% | 93,3% |
| sleep | 99,2% | 95,8% | 92,5% |
| solid | 99,5% | 96,8% | 94,7% |
| symptom | 99,5% | 96,7% | 93,6% |
| temp | 98,9% | 94,8% | 91,3% |
| tummy | 99,4% | 96,0% | 93,4% |
| weight | 99,1% | 95,8% | 92,3% |
| woke | 99,5% | 96,6% | 94,1% |

## Conjuntos escritos

| Conjunto | Língua | Frases | Certas | Campo a campo | Errado com confiança | Invariantes |
|---|---|---|---|---|---|---|
| afinar | pt | 60 | 98,3% | 100,0% | 0,0% | sim |
| afinar | pt-BR | 60 | 85,0% | 91,9% | 6,7% | não (3 com hora errada) |
| afinar | en | 60 | 93,3% | 98,4% | 0,0% | sim |
| afinar | es | 60 | 90,0% | 96,1% | 5,0% | não (1 com hora errada) |
| afinar | fr | 60 | 95,0% | 97,7% | 1,7% | sim |
| regressao | pt | 18 | 100,0% | 100,0% | 0,0% | sim |
| regressao | pt-BR | 3 | 100,0% | 100,0% | 0,0% | sim |
| regressao | en | 3 | 100,0% | 100,0% | 0,0% | sim |
| regressao | es | 3 | 100,0% | 100,0% | 0,0% | sim |
| regressao | fr | 3 | 100,0% | 100,0% | 0,0% | sim |

## Tempo por frase (processador 4 vezes mais lento, sem Gemini Nano)

| Língua | Mediana | Percentil 99 | Máximo |
|---|---|---|---|
| pt | 2.6 ms | 18.8 ms | 41.5 ms |
| pt-BR | 3.1 ms | 21.5 ms | 34.4 ms |
| en | 3.1 ms | 20.7 ms | 37.8 ms |
| es | 3.3 ms | 20.7 ms | 35.3 ms |
| fr | 3.5 ms | 21.2 ms | 35.1 ms |

## Ponta a ponta

581/581 verificações.

## As 20 piores falhas do gerador

- pt-BR · forte: «fez cocô preto agora há pouco mamadas às 7 e 40 quinze minutos dolado esquerdo é hum fez uma sesta das 7 e 50 às 8 e 50»
  - esperado: `[{"t":"nappy","dirty":true,"color":"black"},{"t":"breast","side":"L","min":15,"at":"7:40","h12":true},{"t":"sleep","from":"7:50","to":"8:50","h12":true}]`
  - obtido: `[{"t":"breast","side":"L","min":15},{"t":"unk","text":"fez cocô preto agora há"},{"t":"sleep","min":60}]`
  - tipo breast em vez de nappy; hora de nappy: 07:40; falta dirty em nappy; falta color em nappy; tipo sleep em vez de breast; hora de breast: 07:50; falta side em breast; min de breast: 60 em vez de 15; não percebido: sleep
- pt · forte: «o bebétem o nariz entupido e mamadas 12 min do lado esquerdo pelas 20h55 fez uma sesta das 9 e 40 da noite às 22h»
  - esperado: `[{"t":"symptom"},{"t":"breast","side":"L","min":12,"at":"20:55"},{"t":"sleep","from":"21:40","to":"22:00"}]`
  - obtido: `[{"t":"breast","side":"L","min":12},{"t":"unk","text":"o bebé tem o nariz entupido"},{"t":"sleep","min":20}]`
  - tipo breast em vez de symptom; hora de symptom: 20:55; tipo sleep em vez de breast; hora de breast: 21:40; falta side em breast; min de breast: 20 em vez de 12; não percebido: sleep
- pt · sem ruído: «Está com 3,3 quilos biberão de 220 de leite artificial às 11 e trinta e cinco da manhã, esteve a mamar doze min na esquerda às onze e 50.»
  - esperado: `[{"t":"weight","kg":3.3},{"t":"bottle","ml":220,"milk":"formula","at":"11:35"},{"t":"breast","side":"L","min":12,"at":"11:50","h12":true}]`
  - obtido: `[{"t":"bottle","ml":220,"milk":"formula"},{"t":"unk","text":"Está com 3,3 quilos"},{"t":"breast","side":"L","min":12}]`
  - tipo bottle em vez de weight; hora de weight: 11:35; falta kg em weight; tipo breast em vez de bottle; hora de bottle: 23:50; falta ml em bottle; falta milk em bottle; não percebido: breast
- es · sem ruído: «Sonrió pañal con pis y caca con mocos hace hora y media y también saqué 150 ml del derecho, digo, del izquierdo.»
  - esperado: `[{"t":"note"},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy","ago":90},{"t":"pump","ml":150,"side":"L"}]`
  - obtido: `[{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy"},{"t":"unk","text":"Sonrió"},{"t":"pump","ml":150,"side":"L"}]`
  - tipo nappy em vez de note; hora de note: 22:42; tipo pump em vez de nappy; hora de nappy: 00:12; falta wet em nappy; falta dirty em nappy; falta cons em nappy; não percebido: pump
- pt · leve: «esta com 3,3 quilos biberao de 220 de leite artificial as 11 e trinta e cinco da manha esteve a mamar doze min na esquerda as onze e 50»
  - esperado: `[{"t":"weight","kg":3.3},{"t":"bottle","ml":220,"milk":"formula","at":"11:35"},{"t":"breast","side":"L","min":12,"at":"11:50","h12":true}]`
  - obtido: `[{"t":"bottle","ml":220,"milk":"formula"},{"t":"unk","text":"esta com 3,3 quilos"},{"t":"breast","side":"L","min":12}]`
  - tipo bottle em vez de weight; hora de weight: 11:35; falta kg em weight; tipo breast em vez de bottle; hora de bottle: 23:50; falta ml em bottle; falta milk em bottle; não percebido: breast
- es · leve: «sonrio panal con pis y caca con mocos hace hora y media y tambien saque 150 ml del derecho digo del izquierdo»
  - esperado: `[{"t":"note"},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy","ago":90},{"t":"pump","ml":150,"side":"L"}]`
  - obtido: `[{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy"},{"t":"unk","text":"sonrio"},{"t":"pump","ml":150,"side":"L"}]`
  - tipo nappy em vez de note; hora de note: 22:42; tipo pump em vez de nappy; hora de nappy: 00:12; falta wet em nappy; falta dirty em nappy; falta cons em nappy; não percebido: pump
- es · leve: «estuvo muy contento hace un rato toma de pecho unos ocho minutos a las 20:45 durmió de 9 y cuarto a diez y 45»
  - esperado: `[{"t":"note"},{"t":"breast","min":8,"at":"20:45"},{"t":"sleep","from":"9:15","to":"10:45","h12":true}]`
  - obtido: `[{"t":"breast","min":8},{"t":"unk","text":"contento hace un rato toma"},{"t":"sleep","min":90}]` e pergunta side
  - tipo breast em vez de note; hora de note: 20:45; tipo sleep em vez de breast; hora de breast: 21:15; min de breast: 90 em vez de 8; não percebido: sleep
- pt-BR · forte: «esteve de barriga é para baixodez minu tos também dormiu 20 minutos esteve a mamar pelas tipo 18h45 uns 5 minutos do lado direito»
  - esperado: `[{"t":"tummy","min":10},{"t":"sleep","min":20},{"t":"breast","side":"R","min":5,"at":"18:45"}]`
  - obtido: `[{"t":"unk","text":"esteve de barriga é para baixo 10 minutos"},{"t":"sleep","min":20},{"t":"breast","side":"R","min":5}]`
  - tipo sleep em vez de tummy; min de tummy: 20 em vez de 10; tipo breast em vez de sleep; hora de sleep: 18:45; min de sleep: 5 em vez de 20; não percebido: breast
- pt-BR · forte: «faz pouco fr alda com xixi e ahn mamadas pelas 10 e 40 do lado hum esquerdo 25 min teve febre de 39,2»
  - esperado: `[{"t":"nappy","wet":true},{"t":"breast","side":"L","min":25,"at":"10:40","h12":true},{"t":"temp","c":39.2}]`
  - obtido: `[{"t":"breast","side":"L","min":25},{"t":"unk","text":"pouco fralda com xixi"},{"t":"temp","c":39.2}]`
  - tipo breast em vez de nappy; hora de nappy: 22:40; falta wet em nappy; tipo temp em vez de breast; hora de breast: 03:09; falta side em breast; falta min em breast; não percebido: temp
- pt · forte: «esta com 3,3 quilos biberon de duzentos e vinte de leite artificial as onze e trinta e cinco da manha esteve a mamar doze min na esquerda asonze e cinquenta»
  - esperado: `[{"t":"weight","kg":3.3},{"t":"bottle","ml":220,"milk":"formula","at":"11:35"},{"t":"breast","side":"L","min":12,"at":"11:50","h12":true}]`
  - obtido: `[{"t":"bottle","ml":220,"milk":"formula"},{"t":"unk","text":"esta com 3,3 quilos"},{"t":"breast","side":"L","min":12}]`
  - tipo bottle em vez de weight; hora de weight: 11:35; falta kg em weight; tipo breast em vez de bottle; hora de bottle: 23:50; falta ml em bottle; falta milk em bottle; não percebido: breast
- pt · forte: «ela jantou papa de aveia e mamadas pelas onze e 15 da noite quinze min na esquerda e bebeu 60 mlno beberao de leite artificial»
  - esperado: `[{"t":"solid","food":"papa de aveia"},{"t":"breast","side":"L","min":15,"at":"23:15"},{"t":"bottle","ml":60,"milk":"formula"}]`
  - obtido: `[{"t":"breast","side":"L","min":15},{"t":"unk","text":"ela jantou papa de aveia"},{"t":"bottle","ml":60,"milk":"formula"}]`
  - tipo breast em vez de solid; hora de solid: 23:15; falta food em solid; tipo bottle em vez de breast; hora de breast: 18:36; falta side em breast; falta min em breast; não percebido: bottle
- es · forte: «sonrio pa nal con pis y caca con mocos hace hora y media y tambien saque 150 ml del derecho digo del izquierdo»
  - esperado: `[{"t":"note"},{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy","ago":90},{"t":"pump","ml":150,"side":"L"}]`
  - obtido: `[{"t":"nappy","wet":true,"dirty":true,"cons":"mucousy"},{"t":"unk","text":"sonrio"},{"t":"pump","ml":150,"side":"L"}]`
  - tipo nappy em vez de note; hora de note: 22:42; tipo pump em vez de nappy; hora de nappy: 00:12; falta wet em nappy; falta dirty em nappy; falta cons em nappy; não percebido: pump
- es · forte: «estuvo muy contento a se un rato toma de pecho unos 8 mi nutos a las 20:45 durmio de 9 y cuarto a diez y 45»
  - esperado: `[{"t":"note"},{"t":"breast","min":8,"at":"20:45"},{"t":"sleep","from":"9:15","to":"10:45","h12":true}]`
  - obtido: `[{"t":"breast","min":8},{"t":"unk","text":"contento hace un rato toma"},{"t":"sleep","min":90}]` e pergunta side
  - tipo breast em vez de note; hora de note: 20:45; tipo sleep em vez de breast; hora de breast: 21:15; min de breast: 90 em vez de 8; não percebido: sleep
- es · sem ruído: «Mide cincuenta y dos cm temperatura de 37 hace cinco minutos después saqué 170 ml del izquierdo»
  - esperado: `[{"t":"height","cm":52},{"t":"temp","c":37,"ago":5},{"t":"pump","ml":170,"side":"L"}]`
  - obtido: `[{"t":"temp","c":37},{"t":"unk","text":"Mide"},{"t":"pump","ml":170,"side":"L"}]`
  - tipo temp em vez de height; hora de height: 23:48; falta cm em height; tipo pump em vez de temp; hora de temp: 23:53; falta c em temp; não percebido: pump
- pt-BR · leve: «palrou imenso as oito e meia da noite mamadeira de 90 ahn ml de leite artificial ja acordou»
  - esperado: `[{"t":"note"},{"t":"bottle","ml":90,"milk":"formula","at":"20:30"},{"t":"woke"}]`
  - obtido: `[{"t":"bottle","ml":90,"milk":"formula"},{"t":"unk","text":"palrou imenso as 8 e meia da noite"},{"t":"woke"}]`
  - tipo bottle em vez de note; hora de note: 20:30; tipo woke em vez de bottle; hora de bottle: 20:09; falta ml em bottle; falta milk em bottle; não percebido: woke
- en · leve: «babbled a lot bottle of two hundred and forty ml at 10 20 in the evening formula peed»
  - esperado: `[{"t":"note"},{"t":"bottle","ml":240,"milk":"formula","at":"22:20"},{"t":"nappy","wet":true}]`
  - obtido: `[{"t":"bottle","ml":240,"milk":"formula"},{"t":"unk","text":"babbled"},{"t":"nappy","wet":true}]`
  - tipo bottle em vez de note; hora de note: 22:20; tipo nappy em vez de bottle; hora de bottle: 11:04; falta ml em bottle; falta milk em bottle; não percebido: nappy
- en · leve: «smiled bottle of 40 millilitres at 2:45 of formula ate peach»
  - esperado: `[{"t":"note"},{"t":"bottle","ml":40,"milk":"formula","at":"2:45","h12":true},{"t":"solid","food":"peach"}]`
  - obtido: `[{"t":"bottle","ml":40,"milk":"formula"},{"t":"unk","text":"smiled"},{"t":"solid","food":"peach"}]`
  - tipo bottle em vez de note; hora de note: 02:45; tipo solid em vez de bottle; hora de bottle: 11:41; falta ml em bottle; falta milk em bottle; não percebido: solid
- en · leve: «was very happy breastfeed for about 5 min from the left at eleven thirty in the morning and wet nappy»
  - esperado: `[{"t":"note"},{"t":"breast","side":"L","min":5,"at":"11:30"},{"t":"nappy","wet":true}]`
  - obtido: `[{"t":"breast","side":"L","min":5},{"t":"unk","text":"happy"},{"t":"nappy","wet":true}]`
  - tipo breast em vez de note; hora de note: 11:30; tipo nappy em vez de breast; hora de breast: 13:30; falta side em breast; falta min em breast; não percebido: nappy
- es · leve: «balbuceo o sea mucho a las 12 de la tarde panal con caca blanquecina y tambien toma de pecho a las doce y 20 del pecho derecho»
  - esperado: `[{"t":"note"},{"t":"nappy","dirty":true,"color":"white","at":"12:00"},{"t":"breast","side":"R","at":"12:20","h12":true}]`
  - obtido: `[{"t":"nappy","dirty":true,"color":"white"},{"t":"unk","text":"balbuceo mucho a las 12 de la tarde"},{"t":"breast","side":"R"}]` e pergunta min
  - tipo nappy em vez de note; hora de note: 12:00; tipo breast em vez de nappy; hora de nappy: 00:20; falta dirty em nappy; falta color em nappy; não percebido: breast
- es · leve: «mide cincuenta y dos cm temperatura de de 37 hace cinco minutos despues saque 170 ml del izquierdo»
  - esperado: `[{"t":"height","cm":52},{"t":"temp","c":37,"ago":5},{"t":"pump","ml":170,"side":"L"}]`
  - obtido: `[{"t":"temp","c":37},{"t":"unk","text":"mide"},{"t":"pump","ml":170,"side":"L"}]`
  - tipo temp em vez de height; hora de height: 23:48; falta cm em height; tipo pump em vez de temp; hora de temp: 23:53; falta c em temp; não percebido: pump

## Falhas nos conjuntos escritos (sem os selados)

- pt-BR · afinar: «fez coco amarelo bem molinho»
  - esperado: `[{"t":"nappy","dirty":true,"color":"yellow","cons":"soft"}]`
  - obtido: `[{"t":"nappy","dirty":true,"color":"yellow"}]`
  - falta cons em nappy
- pt-BR · afinar: «A nenê deu a primeira risadinha hoje, uma gracinha»
  - esperado: `[{"t":"note"}]`
  - obtido: `[{"t":"unk","text":"A nenê deu a primeira risadinha hoje uma gracinha"}]`
  - não percebido: note
- pt-BR · afinar: «Olha, minha filha, a nenê mamou bastante no peitinho esquerdo e depois fez um xixizinho.»
  - esperado: `[{"t":"breast","side":"L"},{"t":"nappy","wet":true}]`
  - obtido: `[{"t":"unk","text":"Olha minha filha"},{"t":"breast","side":"L"},{"t":"nappy","wet":true}]` e pergunta min
  - 
- pt-BR · afinar: «comeu purê de batata doce e fez cocô durinho em bolinhas»
  - esperado: `[{"t":"solid","food":"purê de batata doce"},{"t":"nappy","dirty":true,"cons":"hard"}]`
  - obtido: `[{"t":"solid","food":"purê batata doce"},{"t":"nappy","dirty":true,"cons":"hard"},{"t":"unk","text":"durinho em bolinhas"}]`
  - 
- pt-BR · afinar: «banho às 18 30, mamou no peito esquerdo e dormiu às 19»
  - esperado: `[{"t":"bath","at":"18:30"},{"t":"breast","side":"L"},{"t":"sleep","at":"19:00"}]`
  - obtido: `[{"t":"bath"},{"t":"breast","side":"L"},{"t":"sleep"}]` e pergunta min
  - hora de bath: 18:00
- pt-BR · afinar: «febre 38 e 7 dei dipirona 10 gotas e as 3 da manha tava 37 e meio»
  - esperado: `[{"t":"temp","c":38.7},{"t":"med","med":"dipirona","dose":"10 gotas"},{"t":"temp","c":37.5,"at":"03:00"}]`
  - obtido: `[{"t":"temp","c":38.7},{"t":"med","med":"dipirona","dose":"10 gotas"},{"t":"unk","text":"as 3 da manha tava 37 e meio"}]`
  - não percebido: temp
- pt-BR · afinar: «levei no pediatra, pesou 6 quilos e mediu 62 centímetros»
  - esperado: `[{"t":"note"},{"t":"weight","kg":6},{"t":"height","cm":62}]`
  - obtido: `[{"t":"weight","kg":6},{"t":"unk","text":"no pediatra"},{"t":"height","cm":62}]`
  - tipo weight em vez de note; tipo height em vez de weight; falta kg em weight; não percebido: height
- pt-BR · afinar: «acordou de madrugada umas 3 horas e tomou 150 de leite materno»
  - esperado: `[{"t":"woke","at":"03:00"},{"t":"bottle","ml":150,"milk":"breast"}]`
  - obtido: `[{"t":"woke"},{"t":"unk","text":"tomou 150 de leite materno"}]`
  - hora de woke: 23:54; não percebido: bottle
- pt-BR · afinar: «acordou as 2 e 15 tomou 90 de formula e dormiu de novo as 2 e 45»
  - esperado: `[{"t":"woke","at":"2:15","h12":true},{"t":"bottle","ml":90,"milk":"formula"},{"t":"sleep","at":"2:45","h12":true}]`
  - obtido: `[{"t":"woke"},{"t":"unk","text":"tomou 90 de formula"},{"t":"sleep"}]` e pergunta whom
  - tipo sleep em vez de bottle; hora de bottle: 14:45; falta ml em bottle; falta milk em bottle; não percebido: sleep
- en · afinar: «doctors appointment at 10am all good»
  - esperado: `[{"t":"note","at":"10:00"}]`
  - obtido: `[{"t":"unk","text":"doctors appointment at 10am all good"}]`
  - não percebido: note
- en · afinar: «Well now, the baby had a good long feed on the left breast, twenty minutes or so, and then she dozed off in my arms.»
  - esperado: `[{"t":"breast","side":"L","min":20},{"t":"sleep"}]`
  - obtido: `[{"t":"breast","side":"L","min":20},{"t":"unk","text":"long"},{"t":"sleep"}]`
  - 
- en · afinar: «fell asleep half an hour ago after nursing on the right»
  - esperado: `[{"t":"sleep","ago":30},{"t":"breast","side":"R"}]`
  - obtido: `[{"t":"sleep"},{"t":"unk","text":"nursing on the right"}]`
  - não percebido: breast
- en · afinar: «slept from 13:00 to 15:40 and woke up happy»
  - esperado: `[{"t":"sleep","from":"13:00","to":"15:40"},{"t":"woke"}]`
  - obtido: `[{"t":"sleep","min":160},{"t":"woke"},{"t":"unk","text":"happy"}]`
  - 
- pt · afinar: «Olhe, a minha neta está com 38 e meio de febre, medi agora mesmo»
  - esperado: `[{"t":"temp","c":38.5}]`
  - obtido: `[{"t":"temp","c":38.5},{"t":"unk","text":"Olhe a minha neta está com 38 e meio"}]`
  - 
- es · afinar: «Hoy mi nietecita ha sonreído por primera vez, qué ilusión»
  - esperado: `[{"t":"note"}]`
  - obtido: `[{"t":"unk","text":"Hoy mi nietecita ha sonreído por primera vez qué ilusión"}]`
  - não percebido: note
- es · afinar: «siesta de cuatro a cinco menos cuarto»
  - esperado: `[{"t":"sleep","from":"4:00","to":"4:45","h12":true}]`
  - obtido: `[{"t":"sleep","min":60}]`
  - hora de sleep: 04:00
- es · afinar: «Mire usted, el niño tiene 38 y medio de fiebre, se la acabo de tomar»
  - esperado: `[{"t":"temp","c":38.5}]`
  - obtido: `[{"t":"temp","c":38.5},{"t":"unk","text":"se la acaba de tomar"}]`
  - 
- es · afinar: «ayer por la noche le bañé y después se durmió»
  - esperado: `[{"t":"bath","yday":true},{"t":"sleep","yday":true}]`
  - obtido: `[{"t":"unk","text":"ayer por la noche le bañé"},{"t":"sleep"}]`
  - tipo sleep em vez de bath; não percebido: sleep
- es · afinar: «me saqué leche de los dos pechos 120 ml y su padre le dio un biberón de 80»
  - esperado: `[{"t":"pump","side":"B","ml":120},{"t":"bottle","ml":80}]`
  - obtido: `[{"t":"pump","ml":120,"side":"B"},{"t":"unk","text":"de los 2 pechos 120 ml"},{"t":"bottle","ml":80}]` e pergunta milk
  - 
- es · afinar: «revisión de los dos meses pesa 4 kilos 800 y mide 56 cm»
  - esperado: `[{"t":"note"},{"t":"weight","kg":4.8},{"t":"height","cm":56}]`
  - obtido: `[{"t":"weight","kg":4.8},{"t":"unk","text":"revisión de los 2 meses"},{"t":"height","cm":56}]`
  - tipo weight em vez de note; tipo height em vez de weight; falta kg em weight; não percebido: height
- fr · afinar: «Bonsoir. Je voudrais noter que la petite s'est endormie à neuf heures et demie du soir.»
  - esperado: `[{"t":"sleep","at":"21:30"}]`
  - obtido: `[{"t":"unk","text":"Bonsoir Je voudrais noter que la petite"},{"t":"sleep"}]`
  - 
- fr · afinar: «Figurez-vous que la petite a tété au sein gauche une vingtaine de minutes, puis elle s'est assoupie dans mes bras.»
  - esperado: `[{"t":"breast","side":"L","min":20},{"t":"sleep"}]`
  - obtido: `[{"t":"breast","side":"L"},{"t":"sleep"}]` e pergunta min
  - 
- fr · afinar: «visite des deux mois il pèse 4 kilos 800 et mesure 56 cm»
  - esperado: `[{"t":"note"},{"t":"weight","kg":4.8},{"t":"height","cm":56}]`
  - obtido: `[{"t":"weight","kg":4.8},{"t":"unk","text":"visite des 2 mois"},{"t":"height","cm":56}]`
  - tipo weight em vez de note; tipo height em vez de weight; falta kg em weight; não percebido: height
