# Relatório do registo por voz e texto

Gerado por `node tests/voz/correr.js --selados --selados-novos` em 2026-12-04 17:18 (355 s). Semente 2026, 20000 frases geradas por língua.

**Limites por cumprir: 53.**

- pt, ruído leve: invariantes
- pt, ruído forte: invariantes
- pt, ruído forte: 7 frases erradas sem pergunta
- selado-1 pt: invariantes
- selado-1 pt: errado com confiança 5,0%
- selado-2 pt: invariantes
- selado-3 pt: invariantes
- selado-3 pt: errado com confiança 3,3%
- selado-4 pt: invariantes
- pt-BR, ruído leve: invariantes
- pt-BR, ruído forte: invariantes
- pt-BR, ruído forte: 14 frases erradas sem pergunta
- afinar pt-BR: invariantes
- selado-1 pt-BR: invariantes
- selado-1 pt-BR: errado com confiança 3,3%
- selado-2 pt-BR: invariantes
- selado-2 pt-BR: errado com confiança 6,7%
- selado-3 pt-BR: invariantes
- selado-4 pt-BR: invariantes
- en, ruído leve: invariantes
- en, ruído forte: invariantes
- en, ruído forte: 12 frases erradas sem pergunta
- afinar en: invariantes
- selado-1 en: invariantes
- selado-1 en: errado com confiança 6,7%
- selado-2 en: invariantes
- selado-2 en: errado com confiança 6,7%
- selado-4 en: invariantes
- selado-4 en: errado com confiança 6,7%
- es, ruído leve: invariantes
- es, ruído forte: invariantes
- es, ruído forte: 8 frases erradas sem pergunta
- afinar es: invariantes
- selado-1 es: invariantes
- selado-1 es: errado com confiança 5,0%
- selado-2 es: invariantes
- selado-2 es: errado com confiança 8,3%
- selado-3 es: invariantes
- selado-3 es: errado com confiança 3,3%
- selado-4 es: invariantes
- selado-4 es: errado com confiança 8,3%
- fr, ruído leve: invariantes
- fr, ruído forte: invariantes
- fr, ruído forte: 16 frases erradas sem pergunta
- afinar fr: invariantes
- selado-1 fr: invariantes
- selado-1 fr: errado com confiança 6,7%
- selado-2 fr: invariantes
- selado-2 fr: errado com confiança 5,0%
- selado-3 fr: invariantes
- selado-3 fr: errado com confiança 5,0%
- selado-4 fr: invariantes
- selado-4 fr: errado com confiança 5,0%

## Gerador combinatório

Campo a campo: tipo, hora e cada campo dito, certos à primeira (sem contar as respostas às perguntas). "Perguntado" é um campo que faltava e é perguntado. "Sem pergunta" são frases com algum erro que não acabam numa pergunta.

| Língua | Ruído | Campo a campo | Frases certas | Perguntado | Invariantes | Errado com confiança | Sem pergunta |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 100,0% | 99,9% | 0,0% | sim | 0,0% | 1 |
| pt | leve | 99,6% | 98,6% | 0,4% | não (2 com hora errada) | 0,1% | 1 |
| pt | forte | 99,3% | 97,6% | 0,6% | não (26 com hora errada, 1 fora dos limites) | 0,3% | 7 |
| pt-BR | nenhum | 100,0% | 99,9% | 0,0% | sim | 0,0% | 0 |
| pt-BR | leve | 99,5% | 98,5% | 0,5% | não (8 com hora errada) | 0,1% | 0 |
| pt-BR | forte | 99,3% | 97,6% | 0,6% | não (1 com valores inventados, 23 com hora errada) | 0,2% | 14 |
| en | nenhum | 100,0% | 99,8% | 0,0% | sim | 0,0% | 1 |
| en | leve | 99,5% | 98,5% | 0,4% | não (2 com hora errada) | 0,1% | 2 |
| en | forte | 99,3% | 97,8% | 0,5% | não (18 com hora errada, 2 fora dos limites) | 0,4% | 12 |
| es | nenhum | 100,0% | 100,0% | 0,0% | sim | 0,0% | 2 |
| es | leve | 99,6% | 98,9% | 0,4% | não (5 com hora errada) | 0,0% | 3 |
| es | forte | 99,5% | 98,3% | 0,4% | não (15 com hora errada) | 0,1% | 8 |
| fr | nenhum | 99,7% | 98,5% | 0,3% | sim | 0,1% | 3 |
| fr | leve | 99,4% | 97,4% | 0,6% | não (3 com hora errada, 1 fora dos limites) | 0,1% | 6 |
| fr | forte | 99,3% | 96,9% | 0,6% | não (21 com hora errada, 1 fora dos limites) | 0,3% | 16 |

### Registos perdidos e a mais, e o "Não percebi"

Perdidos e a mais têm de ser zero (trabalho `voz-essencial`). Uma parte que a app não percebeu aparece na confirmação como "Não percebi: …", com a opção de a transformar em registo: conta como perguntada, não como perdida. "Sem falta" são partes "Não percebi" em frases em que nenhum registo faltava.

| Língua | Ruído | Perdidos | A mais | Frases com "Não percebi" | Registos em "Não percebi" | Sem falta |
|---|---|---|---|---|---|---|
| pt | nenhum | 0 | 0 | 0 (0,0%) | 0 | 0 |
| pt | leve | 0 | 0 | 7 (0,0%) | 1 | 6 |
| pt | forte | 0 | 0 | 41 (0,2%) | 22 | 19 |
| pt-BR | nenhum | 0 | 0 | 1 (0,0%) | 1 | 1 |
| pt-BR | leve | 0 | 0 | 18 (0,1%) | 11 | 8 |
| pt-BR | forte | 0 | 0 | 52 (0,3%) | 19 | 34 |
| en | nenhum | 0 | 0 | 2 (0,0%) | 2 | 0 |
| en | leve | 0 | 0 | 9 (0,0%) | 6 | 3 |
| en | forte | 0 | 0 | 50 (0,3%) | 33 | 17 |
| es | nenhum | 0 | 0 | 0 (0,0%) | 0 | 0 |
| es | leve | 0 | 0 | 6 (0,0%) | 0 | 6 |
| es | forte | 0 | 0 | 35 (0,2%) | 11 | 24 |
| fr | nenhum | 0 | 0 | 0 (0,0%) | 0 | 0 |
| fr | leve | 0 | 0 | 6 (0,0%) | 0 | 6 |
| fr | forte | 0 | 0 | 22 (0,1%) | 6 | 17 |

### Por tipo de ação (frases com essa ação, todas certas)

| Ação | Sem ruído | Leve | Forte |
|---|---|---|---|
| bath | 99,6% | 97,8% | 97,1% |
| bottle | 99,7% | 98,0% | 97,3% |
| breast | 98,8% | 97,2% | 96,4% |
| height | 99,8% | 98,3% | 97,7% |
| med | 99,7% | 98,2% | 97,1% |
| nappy | 99,7% | 98,1% | 97,6% |
| note | 99,6% | 97,7% | 96,8% |
| pump | 99,4% | 97,8% | 96,8% |
| sleep | 99,5% | 97,8% | 96,9% |
| solid | 99,7% | 98,1% | 97,6% |
| symptom | 99,7% | 98,0% | 97,1% |
| temp | 99,7% | 98,0% | 97,4% |
| tummy | 99,7% | 97,9% | 97,2% |
| weight | 99,6% | 97,7% | 97,0% |
| woke | 99,7% | 98,1% | 97,5% |

## Conjuntos escritos

| Conjunto | Língua | Frases | Certas | Campo a campo | Errado com confiança | Invariantes |
|---|---|---|---|---|---|---|
| afinar | pt | 60 | 96,7% | 100,0% | 0,0% | sim |
| afinar | pt-BR | 60 | 85,0% | 93,3% | 5,0% | não (2 com hora errada) |
| afinar | en | 60 | 93,3% | 97,7% | 1,7% | não (1 perdidos, 1 a mais, 1 com hora errada) |
| afinar | es | 60 | 88,3% | 96,4% | 3,3% | não (1 perdidos, 1 com hora errada) |
| afinar | fr | 60 | 93,3% | 97,7% | 0,0% | não (2 perdidos) |
| regressao | pt | 27 | 100,0% | 100,0% | 0,0% | sim |
| regressao | pt-BR | 3 | 100,0% | 100,0% | 0,0% | sim |
| regressao | en | 4 | 100,0% | 100,0% | 0,0% | sim |
| regressao | es | 4 | 100,0% | 100,0% | 0,0% | sim |
| regressao | fr | 3 | 100,0% | 100,0% | 0,0% | sim |
| guiao | pt | 28 | 100,0% | 100,0% | 0,0% | sim |
| selado-1 | pt | 60 | 78,3% | 93,1% | 5,0% | não (3 perdidos, 2 a mais) |
| selado-1 | pt-BR | 60 | 86,7% | 95,9% | 3,3% | não (3 perdidos, 2 a mais, 1 com valores inventados, 1 com hora errada) |
| selado-1 | en | 60 | 78,3% | 93,6% | 6,7% | não (2 perdidos, 2 a mais) |
| selado-1 | es | 60 | 86,7% | 92,6% | 5,0% | não (4 perdidos) |
| selado-1 | fr | 60 | 86,7% | 94,5% | 6,7% | não (2 perdidos, 1 com hora errada) |
| selado-2 | pt | 60 | 88,3% | 95,2% | 1,7% | não (1 perdidos, 1 a mais, 1 com valores inventados, 1 com hora errada) |
| selado-2 | pt-BR | 60 | 81,7% | 95,8% | 6,7% | não (1 perdidos, 2 a mais, 2 com hora errada) |
| selado-2 | en | 60 | 83,3% | 93,0% | 6,7% | não (3 perdidos, 3 a mais, 2 com hora errada) |
| selado-2 | es | 60 | 80,0% | 89,8% | 8,3% | não (2 perdidos, 3 a mais, 1 com valores inventados, 4 com hora errada) |
| selado-2 | fr | 60 | 85,0% | 94,6% | 5,0% | não (2 a mais, 2 com hora errada) |
| selado-3 | pt | 60 | 85,0% | 92,8% | 3,3% | não (3 perdidos) |
| selado-3 | pt-BR | 60 | 83,3% | 93,5% | 1,7% | não (1 perdidos, 1 a mais, 1 com valores inventados) |
| selado-3 | en | 60 | 95,0% | 97,7% | 1,7% | sim |
| selado-3 | es | 60 | 86,7% | 94,5% | 3,3% | não (1 perdidos, 2 com hora errada) |
| selado-3 | fr | 60 | 83,3% | 94,1% | 5,0% | não (2 perdidos, 1 a mais, 2 com hora errada) |
| selado-4 | pt | 60 | 93,3% | 96,2% | 1,7% | não (1 com valores inventados) |
| selado-4 | pt-BR | 60 | 86,7% | 92,9% | 1,7% | não (1 perdidos) |
| selado-4 | en | 60 | 88,3% | 96,6% | 6,7% | não (1 perdidos, 2 a mais, 1 com valores inventados) |
| selado-4 | es | 60 | 86,7% | 93,4% | 8,3% | não (1 a mais, 1 com hora errada) |
| selado-4 | fr | 60 | 91,7% | 97,2% | 5,0% | não (1 perdidos) |

## Tempo por frase (processador 4 vezes mais lento, sem Gemini Nano)

| Língua | Mediana | Percentil 99 | Máximo |
|---|---|---|---|
| pt | 3.8 ms | 24.8 ms | 43.8 ms |
| pt-BR | 4.2 ms | 20.6 ms | 34.5 ms |
| en | 4.1 ms | 18.1 ms | 27.9 ms |
| es | 4.3 ms | 28.8 ms | 45.4 ms |
| fr | 4.3 ms | 20.9 ms | 30.7 ms |

## Ponta a ponta

638/638 verificações.

## As 20 piores falhas do gerador

- pt · forte: «ele ele foi e dormir e tem 39,8 de febre pelas doze e e cinquenta e hum bolsou ha hora e meia»
  - esperado: `[{"t":"sleep"},{"t":"temp","c":39.8,"at":"12:50","h12":true},{"t":"symptom","ago":90}]`
  - obtido: `[{"t":"unk","text":"foi e dormir"},{"t":"temp","c":39.8},{"t":"symptom"}]`
  - tipo temp em vez de sleep; hora de sleep: 00:50; tipo symptom em vez de temp; hora de temp: 05:23; falta c em temp; não percebido: symptom
- pt · forte: «ha uma hora e meia tirei cento e quarenta mil e depois ja acordou as 6 e cinquenta da manha tambem esteve a mamar na maminha direita»
  - esperado: `[{"t":"pump","ml":140,"ago":90},{"t":"woke","at":"6:50"},{"t":"breast","side":"R","ago":90}]`
  - obtido: `[{"t":"unk","text":"tirei 140 mil"},{"t":"woke"},{"t":"breast","side":"R"}]` e pergunta min
  - tipo woke em vez de pump; hora de pump: 06:50; falta ml em pump; tipo breast em vez de woke; hora de woke: 15:52; não percebido: breast
- en · forte: «has a runny noseat quarter past 1 i pumped like 80 mil i uh breastfed for about 12 minutes around 2 o'clock»
  - esperado: `[{"t":"symptom","at":"1:15","h12":true},{"t":"pump","ml":80},{"t":"breast","min":12,"at":"2:00","h12":true}]`
  - obtido: `[{"t":"unk","text":"has a runny no seat quarter past 1 i"},{"t":"pump","ml":80},{"t":"breast","min":12}]` e pergunta side
  - tipo pump em vez de symptom; hora de symptom: 04:58; tipo breast em vez de pump; hora de pump: 02:00; falta ml em pump; não percebido: breast
- pt-BR · forte: «pegou é no sono pelas 6 e 45 e depois almoçou pera e tipo e fralda molhada àssete e 25»
  - esperado: `[{"t":"sleep","at":"6:45","h12":true},{"t":"solid","food":"pera"},{"t":"nappy","wet":true,"at":"7:25","h12":true}]`
  - obtido: `[{"t":"unk","text":"pegou é no sono"},{"t":"solid","food":"pera"},{"t":"nappy","wet":true}]`
  - tipo solid em vez de sleep; hora de sleep: 08:47; tipo nappy em vez de solid; hora de solid: 07:25; falta food em solid; não percebido: nappy
- pt-BR · forte: «esteve de barriga é para baixodez minu tos também dormiu 20 minutos esteve a mamar pelas tipo 18h45 uns 5 minutos do lado direito»
  - esperado: `[{"t":"tummy","min":10},{"t":"sleep","min":20},{"t":"breast","side":"R","min":5,"at":"18:45"}]`
  - obtido: `[{"t":"unk","text":"esteve de barriga é para baixo 10 minutos"},{"t":"sleep","min":20},{"t":"breast","side":"R","min":5}]` e pergunta when
  - tipo sleep em vez de tummy; min de tummy: 20 em vez de 10; tipo breast em vez de sleep; min de sleep: 5 em vez de 20; não percebido: breast
- pt · forte: «pelas onze e 45 sorriu biberao decento decento e quarentaml quarentaml as 12 e quinze e de pois dei mama pelas tipo 12 e ahn 25»
  - esperado: `[{"t":"note","at":"11:45","h12":true},{"t":"bottle","ml":140,"at":"12:15","h12":true},{"t":"breast","at":"12:25","h12":true}]`
  - obtido: `[{"t":"bottle","ml":140},{"t":"unk","text":"sorriu"},{"t":"breast"}]` e pergunta when, milk, side
  - tipo bottle em vez de note; tipo breast em vez de bottle; hora de bottle: 00:25; falta ml em bottle; não percebido: breast
- en · leve: «er took 90 millilitres 10 minutes ago 7 drops drops of vitamin d and also breastfeed 15 min right side»
  - esperado: `[{"t":"bottle","ml":90,"ago":10},{"t":"med","med":"vitamin D","dose":"7 drops"},{"t":"breast","side":"R","min":15}]`
  - obtido: `[{"t":"med","med":"vitamin d","dose":"90 ml"},{"t":"unk","text":"7"},{"t":"breast","side":"R","min":15}]`
  - tipo med em vez de bottle; falta ml em bottle; tipo breast em vez de med; falta med em med; falta dose em med; não percebido: breast
- fr · forte: «a une une heure temps sur le ventre pendant 5 minutes et s'est endormie temperature de trente-sept virgule sixil y a a 3 heures»
  - esperado: `[{"t":"tummy","min":5,"at":"1:00","h12":true},{"t":"sleep","at":"1:00","h12":true},{"t":"temp","c":37.6,"ago":180}]`
  - obtido: `[{"t":"tummy","min":65},{"t":"sleep"},{"t":"temp","c":37.6}]`
  - hora de tummy: 00:20; min de tummy: 65 em vez de 5; hora de sleep: 01:25
- en · forte: «took 90 millilitres 10 minutes ago 7 drops of vitamin d and also breastfeed breastfeed 15 min right side»
  - esperado: `[{"t":"bottle","ml":90,"ago":10},{"t":"med","med":"vitamin D","dose":"7 drops"},{"t":"breast","side":"R","min":15}]`
  - obtido: `[{"t":"med","med":"vitamin d","dose":"90 ml"},{"t":"unk","text":"7"},{"t":"breast","side":"R","min":15}]`
  - tipo med em vez de bottle; falta ml em bottle; tipo breast em vez de med; falta med em med; falta dose em med; não percebido: breast
- en · forte: «2 hours ago took forty mil and also i pumped 50 m l from the write half an hour ago»
  - esperado: `[{"t":"bottle","ml":40,"ago":120},{"t":"pump","ml":50,"side":"R","ago":30}]`
  - obtido: `[{"t":"unk","text":"took 40 mil"},{"t":"pump","ml":50,"side":"R"}]`
  - tipo pump em vez de bottle; hora de bottle: 21:09; ml de bottle: 50 em vez de 40; não percebido: pump
- en · leve: «breastfeed for twenty-five minutes is sixty-three cm long um and at seven 55am napped half an hour hour»
  - esperado: `[{"t":"breast","min":25},{"t":"height","cm":63},{"t":"sleep","min":30,"at":"7:55"}]`
  - obtido: `[{"t":"height","cm":63},{"t":"unk","text":"breastfeed for"},{"t":"sleep","min":30}]` e pergunta whom
  - tipo height em vez de breast; falta min em breast; tipo sleep em vez de height; falta cm em height; não percebido: sleep
- pt-BR · leve: «agorinha esteve de barriga para e baixo dez min e fralda com xixi depois pesa 3,6 quilos»
  - esperado: `[{"t":"tummy","min":10},{"t":"nappy","wet":true},{"t":"weight","kg":3.6}]`
  - obtido: `[{"t":"unk","text":"esteve de barriga para e baixo 10 min"},{"t":"nappy","wet":true},{"t":"weight","kg":3.6}]`
  - tipo nappy em vez de tummy; falta min em tummy; tipo weight em vez de nappy; falta wet em nappy; não percebido: weight
- en · forte: «breastfeed for twenty-five minutes is sixty-three cm long and at seven 55am napped half an hour»
  - esperado: `[{"t":"breast","min":25},{"t":"height","cm":63},{"t":"sleep","min":30,"at":"7:55"}]`
  - obtido: `[{"t":"height","cm":63},{"t":"unk","text":"breastfeed for"},{"t":"sleep","min":30}]` e pergunta whom
  - tipo height em vez de breast; falta min em breast; tipo sleep em vez de height; falta cm em height; não percebido: sleep
- pt-BR · forte: «tirei 130 ml com a bomba da di reitafaz 3 horas também dormiu uma hora»
  - esperado: `[{"t":"pump","ml":130,"side":"R","ago":180},{"t":"sleep","min":60}]`
  - obtido: `[{"t":"pump","ml":130,"min":180},{"t":"sleep","min":60}]`
  - hora de pump: 22:03; falta side em pump
- pt · sem ruído: «Pesa 6 quilos e 400 e 39,3 de temperatura dormiu uma sesta de 2 horas.»
  - esperado: `[{"t":"weight","kg":6.4},{"t":"temp","c":39.3},{"t":"sleep","min":120}]`
  - obtido: `[{"t":"weight","kg":6},{"t":"symptom"},{"t":"sleep","min":120}]` e pergunta when
  - kg de weight: 6 em vez de 6.4; tipo symptom em vez de temp; falta c em temp
- pt · leve: «pesa 6 quilos e 400 e 39,3 de temperatura dormiu uma sesta de 2 horas»
  - esperado: `[{"t":"weight","kg":6.4},{"t":"temp","c":39.3},{"t":"sleep","min":120}]`
  - obtido: `[{"t":"weight","kg":6},{"t":"symptom"},{"t":"sleep","min":120}]` e pergunta when
  - kg de weight: 6 em vez de 6.4; tipo symptom em vez de temp; falta c em temp
- pt-BR · leve: «esteve de barriga para é baixo à 1 5 minutos depois mamadeira de 190 há 45 minutos de de leite materno»
  - esperado: `[{"t":"tummy","min":5,"at":"1:00","h12":true},{"t":"bottle","ml":190,"milk":"breast","ago":45}]`
  - obtido: `[{"t":"unk","text":"esteve de barriga para é baixo 5 minutos"},{"t":"bottle","ml":190,"milk":"breast"}]`
  - tipo bottle em vez de tummy; hora de tummy: 05:57; falta min em tummy; não percebido: bottle
- es · forte: «tuvo fiebre de 39,2 y se tomo ciento setenta mil y de spues a se hora y media tiene hipo»
  - esperado: `[{"t":"temp","c":39.2},{"t":"bottle","ml":170},{"t":"symptom","ago":90}]`
  - obtido: `[{"t":"temp","c":39.2},{"t":"unk","text":"tomo 170 mil"},{"t":"symptom"}]`
  - tipo symptom em vez de bottle; hora de bottle: 01:54; falta ml em bottle; não percebido: symptom
- fr · forte: «j'ai tiré cent quatre-vingt-dix ml au tire-lait à gauche à 1h trente-neuf degrés à 1h et et demie du du matin»
  - esperado: `[{"t":"pump","ml":190,"side":"L","at":"1:00","h12":true},{"t":"temp","c":39,"at":"1:30"}]`
  - obtido: `[{"t":"pump","ml":190,"side":"L"},{"t":"symptom"}]`
  - hora de pump: 13:39; tipo symptom em vez de temp; falta c em temp
- pt · forte: «pesa 6 quilos e 400 e e 39,3 de temperatura dormiuuma sesta de 2 horas»
  - esperado: `[{"t":"weight","kg":6.4},{"t":"temp","c":39.3},{"t":"sleep","min":120}]`
  - obtido: `[{"t":"weight","kg":6},{"t":"symptom"},{"t":"sleep","min":120}]` e pergunta when
  - kg de weight: 6 em vez de 6.4; tipo symptom em vez de temp; falta c em temp

## Falhas nos conjuntos escritos (sem os selados)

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
  - obtido: `[{"t":"temp","c":38.5},{"t":"unk","text":"acaba de tomar"}]` e pergunta when
  - 
- es · afinar: «ayer por la noche le bañé y después se durmió»
  - esperado: `[{"t":"bath","yday":true},{"t":"sleep","yday":true}]`
  - obtido: `[{"t":"unk","text":"ayer por la noche le bañé"},{"t":"sleep"}]`
  - tipo sleep em vez de bath; não percebido: sleep
- es · afinar: «me saqué leche de los dos pechos 120 ml y su padre le dio un biberón de 80»
  - esperado: `[{"t":"pump","side":"B","ml":120},{"t":"bottle","ml":80}]`
  - obtido: `[{"t":"pump","ml":120,"side":"B"},{"t":"unk","text":"de los 2 pechos 120 ml"},{"t":"bottle","ml":80}]` e pergunta milk
  - 
- es · afinar: «mamó del derecho bueno del izquierdo y echó una bocanada»
  - esperado: `[{"t":"breast","side":"L"},{"t":"symptom"}]`
  - obtido: `[{"t":"breast","side":"L"},{"t":"unk","text":"echó una boca nada"}]` e pergunta min
  - não percebido: symptom
- es · afinar: «se durmió hace media hora después de mamar del derecho»
  - esperado: `[{"t":"sleep","ago":30},{"t":"breast","side":"R"}]`
  - obtido: `[{"t":"sleep"}]`
  - perdido: breast
- fr · afinar: «Bonsoir. Je voudrais noter que la petite s'est endormie à neuf heures et demie du soir.»
  - esperado: `[{"t":"sleep","at":"21:30"}]`
  - obtido: `[{"t":"unk","text":"Bonsoir Je voudrais noter que la petite"},{"t":"sleep"}]` e pergunta when
  - 
- fr · afinar: «Figurez-vous que la petite a tété au sein gauche une vingtaine de minutes, puis elle s'est assoupie dans mes bras.»
  - esperado: `[{"t":"breast","side":"L","min":20},{"t":"sleep"}]`
  - obtido: `[{"t":"breast","side":"L"},{"t":"sleep"}]` e pergunta when, min
  - 
- fr · afinar: «il s'est endormi il y a une demi-heure après la tétée à droite»
  - esperado: `[{"t":"sleep","ago":30},{"t":"breast","side":"R"}]`
  - obtido: `[{"t":"sleep"}]`
  - perdido: breast
- fr · afinar: «vitamine d, bain et après tétée de 25 minutes»
  - esperado: `[{"t":"med","med":"vitamine d"},{"t":"bath"},{"t":"breast","min":25}]`
  - obtido: `[{"t":"med","med":"vitamine"},{"t":"bath"}]` e pergunta when
  - perdido: breast
- pt · afinar: «Hoje a minha netinha sorriu pela primeira vez, que alegria»
  - esperado: `[{"t":"note"}]`
  - obtido: `[{"t":"unk","text":"Hoje a minha tinha"},{"t":"note"}]`
  - 
- pt · afinar: «Olhe, a minha neta está com 38 e meio de febre, medi agora mesmo»
  - esperado: `[{"t":"temp","c":38.5}]`
  - obtido: `[{"t":"temp","c":38.5},{"t":"unk","text":"Olhe a minha neta está com 38 e meio"}]` e pergunta when
  - 
- en · afinar: «doctors appointment at 10am all good»
  - esperado: `[{"t":"note","at":"10:00"}]`
  - obtido: `[{"t":"unk","text":"doctors appointment all good"}]`
  - não percebido: note
- en · afinar: «Well now, the baby had a good long feed on the left breast, twenty minutes or so, and then she dozed off in my arms.»
  - esperado: `[{"t":"breast","side":"L","min":20},{"t":"sleep"}]`
  - obtido: `[{"t":"breast","side":"L","min":20},{"t":"unk","text":"long"},{"t":"sleep"}]`
  - 
- en · afinar: «fell asleep half an hour ago after nursing on the right»
  - esperado: `[{"t":"sleep","ago":30},{"t":"breast","side":"R"}]`
  - obtido: `[{"t":"sleep"}]`
  - perdido: breast
- en · afinar: «slept from 13:00 to 15:40 and woke up happy»
  - esperado: `[{"t":"sleep","from":"13:00","to":"15:40"},{"t":"woke"}]`
  - obtido: `[{"t":"sleep","min":160},{"t":"note"},{"t":"note"}]`
  - tipo note em vez de woke; hora de woke: Inval; 1 registo(s) a mais
- pt-BR · afinar: «fez coco amarelo bem molinho»
  - esperado: `[{"t":"nappy","dirty":true,"color":"yellow","cons":"soft"}]`
  - obtido: `[{"t":"nappy","dirty":true,"color":"yellow"}]`
  - falta cons em nappy
- pt-BR · afinar: «A nenê deu a primeira risadinha hoje, uma gracinha»
  - esperado: `[{"t":"note"}]`
  - obtido: `[{"t":"unk","text":"deu a primeira risadinha hoje uma gracinha"}]`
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
  - obtido: `[{"t":"bath"},{"t":"breast","side":"L"},{"t":"sleep"}]` e pergunta when, when, min
  - 
- pt-BR · afinar: «febre 38 e 7 dei dipirona 10 gotas e as 3 da manha tava 37 e meio»
  - esperado: `[{"t":"temp","c":38.7},{"t":"med","med":"dipirona","dose":"10 gotas"},{"t":"temp","c":37.5,"at":"03:00"}]`
  - obtido: `[{"t":"temp","c":38.7},{"t":"med","med":"dipirona","dose":"10 gotas"},{"t":"unk","text":"tava 37 e meio"}]` e pergunta when
  - não percebido: temp
- pt-BR · afinar: «comeu mamão as 10 da manhã fez cocô amarelo e dormiu meia hora»
  - esperado: `[{"t":"solid","food":"mamão","at":"10:00"},{"t":"nappy","dirty":true,"color":"yellow"},{"t":"sleep","min":30}]`
  - obtido: `[{"t":"breast"},{"t":"nappy","dirty":true,"color":"yellow"},{"t":"sleep","min":30}]` e pergunta whom, side, min
  - tipo breast em vez de solid; falta food em solid
- pt-BR · afinar: «acordou de madrugada umas 3 horas e tomou 150 de leite materno»
  - esperado: `[{"t":"woke","at":"03:00"},{"t":"bottle","ml":150,"milk":"breast"}]`
  - obtido: `[{"t":"woke"},{"t":"unk","text":"tomou 150 de leite materno"}]`
  - hora de woke: 23:54; não percebido: bottle
- pt-BR · afinar: «acordou as 2 e 15 tomou 90 de formula e dormiu de novo as 2 e 45»
  - esperado: `[{"t":"woke","at":"2:15","h12":true},{"t":"bottle","ml":90,"milk":"formula"},{"t":"sleep","at":"2:45","h12":true}]`
  - obtido: `[{"t":"woke"},{"t":"unk","text":"tomou 90 de formula"},{"t":"sleep"}]` e pergunta whom
  - tipo sleep em vez de bottle; hora de bottle: 14:45; falta ml em bottle; falta milk em bottle; não percebido: sleep
