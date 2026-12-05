# Voz essencial: registos perdidos e a mais

Gerado por `node tests/voz/correr.js --essencial` (20000 frases por língua e nível). Os dois números têm de ser zero.

| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | nenhum | 20000 | 12 | 0 | 0 | 55 | 14,5% |
| pt | leve | 20000 | 13 | 0 | 0 | 51 | 14,5% |
| pt | forte | 20000 | 14 | 0 | 0 | 74 | 14,8% |
| pt-BR | nenhum | 20000 | 9 | 0 | 0 | 46 | 14,3% |
| pt-BR | leve | 20000 | 9 | 0 | 1 | 48 | 14,3% |
| pt-BR | forte | 20000 | 7 | 0 | 2 | 62 | 14,6% |
| en | nenhum | 20000 | 106 | 0 | 0 | 89 | 10,4% |
| en | leve | 20000 | 109 | 0 | 0 | 88 | 10,8% |
| en | forte | 20000 | 106 | 0 | 0 | 103 | 11,1% |
| es | nenhum | 20000 | 185 | 0 | 0 | 113 | 13,4% |
| es | leve | 20000 | 195 | 0 | 0 | 104 | 13,4% |
| es | forte | 20000 | 195 | 0 | 0 | 115 | 13,6% |
| fr | nenhum | 20000 | 3 | 0 | 0 | 114 | 15,0% |
| fr | leve | 20000 | 12 | 0 | 0 | 100 | 15,1% |
| fr | forte | 20000 | 13 | 0 | 0 | 123 | 15,3% |

| Conjunto | Língua | Certas |
|---|---|---|
| regressao | pt | 27/27 |
| regressao | pt-BR | 3/3 |
| regressao | en | 4/4 |
| regressao | es | 4/4 |
| regressao | fr | 3/3 |
| guiao | pt | 34/34 |

**Por cumprir:**
- pt, ruído nenhum: 12 perdidos, 0 a mais, 0 com valores inventados, 55 com hora errada
- pt, ruído leve: 13 perdidos, 0 a mais, 0 com valores inventados, 51 com hora errada
- pt, ruído forte: 14 perdidos, 0 a mais, 0 com valores inventados, 74 com hora errada
- pt-BR, ruído nenhum: 9 perdidos, 0 a mais, 0 com valores inventados, 46 com hora errada
- pt-BR, ruído leve: 9 perdidos, 0 a mais, 1 com valores inventados, 48 com hora errada
- pt-BR, ruído forte: 7 perdidos, 0 a mais, 2 com valores inventados, 62 com hora errada
- en, ruído nenhum: 106 perdidos, 0 a mais, 0 com valores inventados, 89 com hora errada
- en, ruído leve: 109 perdidos, 0 a mais, 0 com valores inventados, 88 com hora errada
- en, ruído forte: 106 perdidos, 0 a mais, 0 com valores inventados, 103 com hora errada
- es, ruído nenhum: 185 perdidos, 0 a mais, 0 com valores inventados, 113 com hora errada
- es, ruído leve: 195 perdidos, 0 a mais, 0 com valores inventados, 104 com hora errada
- es, ruído forte: 195 perdidos, 0 a mais, 0 com valores inventados, 115 com hora errada
- fr, ruído nenhum: 3 perdidos, 0 a mais, 0 com valores inventados, 114 com hora errada
- fr, ruído leve: 12 perdidos, 0 a mais, 0 com valores inventados, 100 com hora errada
- fr, ruído forte: 13 perdidos, 0 a mais, 0 com valores inventados, 123 com hora errada

«Was very calm and had a breastfeed both sides twenty-five minutes, then peed and pooped, brown a quarter of an hour ago.» (en, nível 0)
   esperado [{"t":"note"},{"t":"breast","side":"B","min":25},{"t":"nappy","wet":true,"dirty":true,"color":"brown","ago":15}]
   obtido [{"k":"feed","ts":1796459340000,"m":"breast","s0":"L","s1":"R","lm":12.5,"rm":12.5,"end":1796460840000,"_t":false,"_cs":[1]},{"k":"nappy","ts":1796459940000,"w":1,"d":1,"_t":1,"_then":1,"col":"brown","_cs":[2,3]}]
«At 9 forty bottle of 100 millilitres and also was really cranky» (en, nível 0)
   esperado [{"t":"bottle","ml":100,"at":"9:40","h12":true},{"t":"note","at":"9:40","h12":true}]
   obtido [{"k":"feed","ts":1796420400000,"m":"bottle","ml":100,"_t":true,"_cs":[0]}]
«Did a poo, poo was yellow at eleven forty-five was very grumpy, had a breastfeed at 12 twenty right side 5 mins.» (en, nível 0)
   esperado [{"t":"nappy","dirty":true,"color":"yellow","at":"11:45","h12":true},{"t":"note"},{"t":"breast","side":"R","min":5,"at":"12:20","h12":true}]
   obtido [{"k":"nappy","ts":1796471100000,"w":0,"d":1,"col":"yellow","_t":true,"_cs":[0]},{"k":"feed","ts":1796473200000,"m":"breast","s0":"R","s1":"R","lm":0,"rm":5,"end":1796473500000,"_t":true,"_cs":[2]}]
«Ate banana 20 minutes ago and also was very calm.» (en, nível 0)
   esperado [{"t":"solid","food":"banana","ago":20},{"t":"note"}]
   obtido [{"k":"feed","ts":1796512860000,"m":"solid","food":"banana","_t":true,"_cs":[0]}]
«She was very grumpy.» (en, nível 0)
   esperado [{"t":"note"}]
   obtido []
«Twenty minutes ago drank 230 millilitres, also was very calm.» (en, nível 0)
   esperado [{"t":"bottle","ml":230,"ago":20},{"t":"note","ago":20}]
   obtido [{"k":"feed","ts":1796434620000,"m":"bottle","ml":230,"_t":true,"_cs":[0]}]
«Had colic, also was very grumpy» (en, nível 0)
   esperado [{"t":"symptom"},{"t":"note"}]
   obtido [{"k":"sym","ts":1796432220000,"text":"Had colic","_t":false,"_cs":[0]}]
«Pooped, white and watery and then was very calm.» (en, nível 0)
   esperado [{"t":"nappy","dirty":true,"color":"white","cons":"runny"},{"t":"note"}]
   obtido [{"k":"nappy","ts":1796507700000,"w":0,"d":1,"col":"white","cons":"runny","_t":false,"_cs":[0]}]
«Took 130ml of formula at ten 50 and then was really cranky changed a diaper 5 minutes ago» (en, nível 0)
   esperado [{"t":"bottle","ml":130,"milk":"formula","at":"10:50","h12":true},{"t":"note"},{"t":"nappy","ago":5}]
   obtido [{"k":"feed","ts":1796424600000,"m":"bottle","ml":130,"milk":"formula","_t":true,"_cs":[0]},{"k":"nappy","ts":1796458320000,"w":0,"d":0,"_t":true,"_cs":[2]}]
«He napped half an hour and also was very calm, also at five forty-five am fed twelve min» (en, nível 0)
   esperado [{"t":"sleep","min":30},{"t":"note"},{"t":"breast","min":12,"at":"5:45"}]
   obtido [{"k":"sleep","ts":1796442780000,"end":1796444580000,"_t":false,"_cs":[0]},{"k":"feed","ts":1796363100000,"m":"breast","end":1796363820000,"_t":true,"_hq":{"why":"fut"},"_cs":[2]}]
«Was very grumpy then drank 110 millilitres breast milk.» (en, nível 0)
   esperado [{"t":"note"},{"t":"bottle","ml":110,"milk":"breast"}]
   obtido [{"k":"feed","ts":1796495700000,"m":"bottle","ml":110,"milk":"breast","_t":false,"_then":1,"_cs":[1]}]
«Was really cranky.» (en, nível 0)
   esperado [{"t":"note"}]
   obtido []
«Was really cranky. Did a wee at 3 o'clock in the morning, actually, at 4am» (en, nível 0)
   esperado [{"t":"note"},{"t":"nappy","wet":true,"at":"4:00"}]
   obtido [{"k":"nappy","ts":1796443200000,"w":1,"d":0,"_t":true,"_pd":1,"_cs":[1]}]
«Nursed left side, also was really cranky» (en, nível 0)
   esperado [{"t":"breast","side":"L"},{"t":"note"}]
   obtido [{"k":"feed","ts":1796505540000,"m":"breast","s0":"L","s1":"L","end":1796505540000,"_t":false,"_cs":[0]}]
«Was in a great mood around 2:30 temperature thirty-nine point five and an hour ago took 230ml.» (en, nível 0)
   esperado [{"t":"note","at":"2:30","h12":true},{"t":"temp","c":39.5},{"t":"bottle","ml":230,"ago":60}]
   obtido [{"k":"temp","ts":1796481000000,"c":39.5,"_t":true,"_cs":[0]},{"k":"feed","ts":1796484660000,"m":"bottle","ml":230,"_t":true,"_cs":[1]}]
«Had colic at 7 o'clockam and a bit ago gave a bath, also was very calm.» (en, nível 0)
   esperado [{"t":"symptom","at":"7:00"},{"t":"bath"},{"t":"note"}]
   obtido [{"k":"sym","ts":1796454000000,"text":"Had colic o'clock am","_t":true,"_cs":[0]},{"k":"note","ts":1796475660000,"text":"Gave a bath","_k":"bath","_t":false,"_cs":[1]}]
«Was very calm, fell asleep» (en, nível 0)
   esperado [{"t":"note"},{"t":"sleep"}]
   obtido [{"k":"sleep","ts":1796429640000,"_t":false,"_cs":[1]}]
«Was very grumpy and breastfeed left side» (en, nível 0)
   esperado [{"t":"note"},{"t":"breast","side":"L"}]
   obtido [{"k":"feed","ts":1796432760000,"m":"breast","s0":"L","s1":"L","end":1796432760000,"_t":false,"_cs":[1]}]
«I breastfed 15 mins on both sides at three 15, actually, at quarter past 4am and then cried a lot at 4 30 and then was very grumpy» (en, nível 0)
   esperado [{"t":"breast","side":"B","min":15,"at":"4:15"},{"t":"symptom","at":"4:30","h12":true},{"t":"note"}]
   obtido [{"k":"feed","ts":1796444100000,"m":"breast","s0":"L","s1":"R","lm":7.5,"rm":7.5,"end":1796445000000,"_t":true,"_cs":[0]},{"k":"sym","ts":1796445000000,"text":"Cried","_t":true,"_then":1,"_cs":[1]}]
«Was very grumpy and had a 50 ml bottle breast milk» (en, nível 0)
   esperado [{"t":"note"},{"t":"bottle","ml":50,"milk":"breast"}]
   obtido [{"k":"feed","ts":1796435280000,"m":"bottle","ml":50,"milk":"breast","_t":false,"_cs":[1]}]
