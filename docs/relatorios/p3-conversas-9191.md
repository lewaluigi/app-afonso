# Gravação contínua simulada

Gerado por `node tests/voz/conversas.js --n 2000 --semente 9191 --motivos --relatorio /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v99-conv9191.md`: 2000 conversas por língua (1 a 5 minutos, 2 a 10 ações, 16242 pares de ações do mesmo tipo seguidas), cortadas em sessões do reconhecedor e juntadas pela app.

| Língua | Conversas | Ações | Sessões | Sessões só com parcial | Palavras perdidas | Palavras a mais | Registos perdidos | A mais sem destaque | A mais a amarelo ("pode ser o mesmo") | A mais com a hora a amarelo | Inventados | Valores trocados sem destaque | Hora errada sem amarelo | Fora dos limites | Horas a amarelo | Não percebi | Conversas certas |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| pt | 2000 | 13479 | 9145 | 1573 | 0 | 0 | 20 | 14 | 107 | 23 | 1 | 37 | 65 | 0 | 3613 | 59 | 67,8% |
| pt-BR | 2000 | 13512 | 9221 | 1547 | 0 | 0 | 30 | 10 | 164 | 30 | 1 | 90 | 91 | 0 | 3655 | 68 | 65,9% |
| en | 2000 | 13788 | 9241 | 1578 | 0 | 0 | 22 | 31 | 426 | 68 | 1 | 81 | 100 | 0 | 3869 | 419 | 53,0% |
| es | 2000 | 13571 | 9274 | 1657 | 0 | 0 | 18 | 14 | 144 | 27 | 0 | 75 | 95 | 0 | 3797 | 454 | 56,5% |
| fr | 2000 | 13416 | 9097 | 1568 | 0 | 0 | 70 | 15 | 266 | 59 | 3 | 80 | 157 | 0 | 3958 | 402 | 51,3% |

**Todos os invariantes que bloqueiam cumpridos** (nenhuma palavra perdida ou a mais entre sessões, valores nos limites, sem erros).


### Por resolver (não bloqueia; `--estrito` para bloquear)

Frases de várias sessões que a app ainda junta ou separa mal. Cada uma aparece na confirmação, onde se corrige antes de guardar.

- pt: 20 registos perdidos em 13479 ações (0,15%)
- pt: 14 registos a mais em 13479 ações (0,10%)
- pt: 1 valores inventados em 13479 ações (0,01%)
- pt: 37 valores trocados sem destaque em 13479 ações (0,27%)
- pt: 65 horas erradas sem amarelo em 13479 ações (0,48%)
- pt-BR: 30 registos perdidos em 13512 ações (0,22%)
- pt-BR: 10 registos a mais em 13512 ações (0,07%)
- pt-BR: 1 valores inventados em 13512 ações (0,01%)
- pt-BR: 90 valores trocados sem destaque em 13512 ações (0,67%)
- pt-BR: 91 horas erradas sem amarelo em 13512 ações (0,67%)
- en: 22 registos perdidos em 13788 ações (0,16%)
- en: 31 registos a mais em 13788 ações (0,22%)
- en: 1 valores inventados em 13788 ações (0,01%)
- en: 81 valores trocados sem destaque em 13788 ações (0,59%)
- en: 100 horas erradas sem amarelo em 13788 ações (0,73%)
- es: 18 registos perdidos em 13571 ações (0,13%)
- es: 14 registos a mais em 13571 ações (0,10%)
- es: 75 valores trocados sem destaque em 13571 ações (0,55%)
- es: 95 horas erradas sem amarelo em 13571 ações (0,70%)
- fr: 70 registos perdidos em 13416 ações (0,52%)
- fr: 15 registos a mais em 13416 ações (0,11%)
- fr: 3 valores inventados em 13416 ações (0,02%)
- fr: 80 valores trocados sem destaque em 13416 ações (0,60%)
- fr: 157 horas erradas sem amarelo em 13416 ações (1,17%)

## Primeiras falhas

- fr · 17:09: «A dormi une heure. A mangé banane il y a une heure et demie ensuite a mange un peu de poire vers 17h 30. a mangé. purée de carottes de nouveau»
  - esperado: `[{"t":"sleep","min":60},{"t":"solid","food":"banane","ago":90},{"t":"solid","food":"poire","at":"17:30"},{"t":"solid","food":"purée de carottes"}]`
  - obtido: `[{"k":"feed","m":"solid","food":"poire","t":"17:30","hq":"fut"},{"k":"feed","m":"solid","food":"banane","t":"15:39"},{"k":"sleep","t":"16:09"},{"k":"feed","t":"17:09"},{"k":"feed","m":"solid","food":"purée carotte nouveau","t":"17:09"}]`
  - 1 registo(s) a mais
- fr · 01:11: «A mangé poire. change de couche et aussi euh il y a quarante-cinq minutes j'ai tire soixante-dix ml au tire-lait pendant vingt minutes et tire 80 ml a goche il. y a un moment de nouveau. elle poids 3,5 kg et aussi j'ai tire cent bah vingt mls au tire-lait vers genre 6 heures vingt. voyons à 7h45 a pris un biberon de ben quatre-vingt-dix ml de lait maternel temps sur le ventre 20 minutes et sur le ventrependant 5 minutes il y y y a genre une demi-heure hum encore»
  - esperado: `[{"t":"solid","food":"poire"},{"t":"nappy"},{"t":"pump","ml":70,"min":20,"ago":45},{"t":"pump","ml":80,"side":"L"},{"t":"weight","kg":3.5},{"t":"pump","ml":120,"at":"6:20","h12":true},{"t":"bottle","ml":90,"milk":"breast","at":"7:45","h12":true},{"t":"tummy","min":20,"at":"7:45","h12":true},{"t":"tummy","min":5,"ago":30}]`
  - obtido: `[{"k":"pump","ml":120,"t":"18:20"},{"k":"feed","m":"bottle","ml":90,"t":"19:45"},{"k":"pump","ml":70,"t":"00:26","hq":"which"},{"k":"tummy","t":"00:41","hq":"noise"},{"k":"feed","m":"solid","food":"poire","t":"01:11"},{"k":"nappy","w":0,"d":0,"t":"01:11","hq":"which"},{"k":"pump","ml":80,"t":"01:11"},{"k":"growth","kg":3.5,"t":"01:11"}]`
  - perdido: tummy
- fr · 06:57: «a pris un biberon de 70 ml de lait infantile. après a 10 heures du matin biberon de soixante m l delait en poudre, a pris un biberon de 40 ml encore. temperature 39,5 puis a fait bah pipi après couche genre sale ben, ensuite a fait kaka mou»
  - esperado: `[{"t":"bottle","ml":70,"milk":"formula"},{"t":"bottle","ml":60,"milk":"formula","at":"10:00"},{"t":"bottle","ml":40},{"t":"temp","c":39.5},{"t":"nappy","wet":true},{"t":"nappy","dirty":true},{"t":"nappy","dirty":true,"cons":"soft"}]`
  - obtido: `[{"k":"feed","m":"bottle","ml":60,"t":"10:00","hq":"fut"},{"k":"feed","m":"bottle","ml":40,"t":"10:00","hq":"fut"},{"k":"temp","c":39.5,"t":"10:00","hq":"fut"},{"k":"nappy","w":0,"d":1,"t":"10:00","hq":"fut","hv":"dup"},{"k":"feed","m":"bottle","ml":70,"t":"06:57"},{"k":"nappy","w":1,"d":1,"t":"06:57","hq":"rel","hv":"dup"}]`
  - dirty de outra ação em nappy: true; perdido: nappy
- fr · 21:50: «alors a beaucoup pleuré, après a eu des coliques à 16h 5. après sur le ventre 10 minutes a 1h10 du matin sur le ventre pendant cinq min il y a 5 minutes minutes de nouveau temps sur le euh ventre pendant dix minutes encore. voyons j'ai donné le sein à 19h30 les deux seins environ dix minutes, ensuite 2 ml de paracétamol et ensuite bah a genre pris du doliprane et ensuite jelui ai donne 4 mls de ibuprofene»
  - esperado: `[{"t":"symptom"},{"t":"symptom","at":"16:05"},{"t":"tummy","min":10,"at":"1:10"},{"t":"tummy","min":5,"ago":5},{"t":"tummy","min":10},{"t":"breast","side":"B","min":10,"at":"19:30"},{"t":"med","med":"paracétamol","dose":"2 ml"},{"t":"med","med":"Doliprane"},{"t":"med","med":"ibuprofène","dose":"4 ml"}]`
  - obtido: `[{"k":"sym","t":"16:05"},{"k":"feed","m":"breast","lm":5,"rm":5,"t":"19:30"},{"k":"med","name":"Paracétamol","dose":"2 ml","t":"19:40","hq":"then"},{"k":"tummy","t":"21:35","hq":"noise"},{"k":"sym","t":"21:50"},{"k":"med","name":"Doliprane","t":"21:50"},{"k":"med","name":"Ibuprofene","dose":"4 ml","t":"21:50"}]`
  - perdido: tummy; perdido: tummy
- fr · 01:19: «A fait une sieste de deux heures. Temps sur le ventre et il y a deux heures sur le ventre pendant 10 minutes de nouveau. voyons j'ai donné le sein environ 15 minutes à gauche ben taille 75 cm»
  - esperado: `[{"t":"sleep","min":120},{"t":"tummy"},{"t":"tummy","min":10,"ago":120},{"t":"breast","side":"L","min":15},{"t":"height","cm":75}]`
  - obtido: `[{"k":"sleep","t":"23:19"},{"k":"tummy","t":"23:19"},{"k":"feed","m":"breast","lm":15,"rm":0,"t":"01:04"},{"k":"growth","cm":75,"t":"01:19"}]`
  - perdido: tummy
- fr · 16:52: «A mangé compote vers 19 heures 40, biberon de 150 ml de lait artificiel tout à l'heure sur le ventre il y a une heure et demie pendant trois minutes temps sur le ventre pendant cinq minutes vers 12h15 encore»
  - esperado: `[{"t":"solid","food":"compote","at":"19:40"},{"t":"bottle","ml":150,"milk":"formula"},{"t":"tummy","min":3,"ago":90},{"t":"tummy","min":5,"at":"12:15","h12":true}]`
  - obtido: `[{"k":"feed","m":"solid","food":"compote","t":"19:40","hq":"fut"},{"k":"tummy","t":"15:22","hq":"noise"},{"k":"feed","m":"bottle","ml":150,"t":"16:52"}]`
  - perdido: tummy
- fr · 07:09: «alors s'est réveillé il y a dix minutes, aussi a bu deux cents ml. poids sept virgule sept kg kg couche sale bah aussi change de couche change de couche tout à l'heure encore»
  - esperado: `[{"t":"woke","ago":10},{"t":"bottle","ml":200},{"t":"weight","kg":7.7},{"t":"nappy","dirty":true},{"t":"nappy"},{"t":"nappy"}]`
  - obtido: `[{"t":"01:09"},{"k":"feed","m":"bottle","ml":200,"t":"07:09"},{"k":"growth","kg":7.7,"t":"07:09"},{"k":"nappy","w":0,"d":1,"t":"07:09"},{"k":"nappy","w":0,"d":0,"t":"07:09"}]`
  - perdido: nappy
- fr · 21:37: «alors a mangé compote de pomme et a tété 10 minutes au sein bah gauche et puis a dormi de 14 heures à 14h45 genre. bon bébé a faitkaka marron et dur et il y a peu couche avec caca jaune grumeleux de nouveau. A fait caca pâteux, ensuite poids 7,3 kg, aussi taille 53 cm»
  - esperado: `[{"t":"solid","food":"compote de pomme"},{"t":"breast","side":"L","min":10},{"t":"sleep","from":"14:00","to":"14:45"},{"t":"nappy","dirty":true,"color":"brown","cons":"hard"},{"t":"nappy","dirty":true,"color":"yellow","cons":"seedy"},{"t":"nappy","dirty":true,"cons":"soft"},{"t":"weight","kg":7.3},{"t":"height","cm":53}]`
  - obtido: `[{"k":"sleep","t":"14:00"},{"k":"feed","m":"breast","lm":10,"rm":0,"t":"21:27"},{"k":"feed","m":"solid","food":"alors compote pomme","t":"21:37"},{"k":"nappy","w":0,"d":1,"t":"21:37"},{"k":"nappy","w":0,"d":1,"t":"21:37"},{"k":"growth","kg":7.3,"t":"21:37"},{"k":"growth","cm":53,"t":"21:37"}]`
  - perdido: nappy
- fr · 16:13: «a pris son bain à sept heures15 et à sept heures 25 était très content a genre mangé riz a mange compote de de pomme hum il y a 5 minutes de nouveau aussi il a mangé purée de carottes il y a 40 minutes. alors a 7h05 du matin a fait une sieste de une demi-heure ensuite temperature de trente-huit virgule huit il y a deux heures. après température 37,9 à 18h 5. alors à minuit et quelques couche sale après elle a bu un biberon de cent ml»
  - esperado: `[{"t":"bath","at":"7:15","h12":true},{"t":"note","at":"7:25","h12":true},{"t":"solid","food":"riz"},{"t":"solid","food":"compote de pomme","ago":5},{"t":"solid","food":"purée de carottes","ago":40},{"t":"sleep","min":30,"at":"7:05"},{"t":"temp","c":38.8,"ago":120},{"t":"temp","c":37.9,"at":"18:05"},{"t":"nappy","dirty":true,"at":"0:00"},{"t":"bottle","ml":100}]`
  - obtido: `[{"k":"temp","c":37.9,"t":"18:05","hq":"fut"},{"k":"nappy","w":0,"d":1,"t":"00:00"},{"k":"feed","m":"bottle","ml":100,"t":"00:00"},{"k":"sleep","t":"07:05"},{"k":"note","t":"07:15"},{"k":"note","t":"07:25"},{"k":"temp","c":38.8,"t":"14:13","hq":"which"},{"k":"feed","m":"solid","food":"purée carotte","t":"15:33"},{"k":"feed","m":"solid","food":"compote pomme nouveau","t":"16:08"},{"k":"feed","m":"solid","food":"riz","t":"16:13"}]`
  - hora de bottle: 00:00
- fr · 04:42: «bon le bebe. a bu 240 millilitres il hum y genre a une demi-heure de lait en poudre aussi biberon de 200ml de lait artificiel. après bébé a pris un biberon de 230ml à trois. heures du du matin. donne du doliprane il y a 45 minutes et puis couche mouillee a 17 heures 50 et pese dix virgule. quatre quatre kilos. c'est fait»
  - esperado: `[{"t":"bottle","ml":240,"milk":"formula","ago":30},{"t":"bottle","ml":200,"milk":"formula"},{"t":"bottle","ml":230,"at":"3:00"},{"t":"med","med":"Doliprane","ago":45},{"t":"nappy","wet":true,"at":"17:50"},{"t":"weight","kg":10.4}]`
  - obtido: `[{"k":"nappy","w":1,"d":0,"t":"17:50","hq":"which"},{"k":"feed","m":"bottle","ml":230,"t":"03:00","hq":"then"},{"k":"med","name":"Doliprane","t":"03:57"},{"k":"feed","m":"bottle","ml":240,"t":"04:12","hv":"dup"},{"k":"feed","m":"bottle","ml":200,"t":"04:42","hv":"dup"},{"k":"growth","kg":10,"t":"04:42"},{"k":"growth","kg":4,"t":"04:42"},{"k":"note","_unk":1,"t":"04:42"}]`
  - kg de weight: 10 em vez de 10.4; valor sem destaque: kg de weight; 1 registo(s) a mais
- fr · 15:00: «A été sur le ventre 20 minutes vers 16 heures 50. A pris du paracétamol vers 17h05, aussi a pris le sein à droite après tétée huit min j'ai donné le sein côté droit dix min à 9 heures 10 du matin encore»
  - esperado: `[{"t":"tummy","min":20,"at":"16:50"},{"t":"med","med":"paracétamol","at":"17:05"},{"t":"breast","side":"R"},{"t":"breast","min":8},{"t":"breast","side":"R","min":10,"at":"9:10"}]`
  - obtido: `[{"k":"tummy","t":"16:50","hq":"fut"},{"k":"med","name":"Paracétamol","t":"17:05","hq":"fut"},{"k":"feed","m":"breast","lm":0,"rm":10,"t":"09:10"},{"k":"feed","m":"breast","lm":0,"rm":8,"t":"14:52","hq":"rel"},{"k":"feed","m":"breast","t":"14:52","hq":"nonum"}]`
  - min de outra ação em breast: 8
- fr · 21:04: «voyons a 39,7 de fievre vers dix-neuf heures quarante. alors bébé a régurgité il y a 15 minutes et biberon de 180 ml de lait artificiel tout à l'heure et après a bu un biberon de 60 ml de lait artificiel à 20 heures 10. ensuite à 15 heures a des boutons puis a fait pipi il y a 5 minutes, ensuite a dormi de 15 heures 55 à 17h25. alors après couche mouillée. A tété côté gauche. après bah euh tetee il ya 20 minutes environ 5 minutes a gauche»
  - esperado: `[{"t":"temp","c":39.7,"at":"19:40"},{"t":"symptom","ago":15},{"t":"bottle","ml":180,"milk":"formula"},{"t":"bottle","ml":60,"milk":"formula","at":"20:10"},{"t":"symptom","at":"15:00"},{"t":"nappy","wet":true,"ago":5},{"t":"sleep","from":"15:55","to":"17:25"},{"t":"nappy","wet":true},{"t":"breast","side":"L"},{"t":"breast","side":"L","min":5,"ago":20}]`
  - obtido: `[{"k":"sym","t":"15:00"},{"k":"sleep","t":"15:55"},{"k":"temp","c":39.7,"t":"19:40"},{"k":"feed","m":"bottle","ml":60,"t":"20:10"},{"k":"feed","m":"breast","lm":5,"rm":0,"t":"20:44"},{"k":"sym","t":"20:49","hq":"which"},{"k":"nappy","w":1,"d":0,"t":"20:59"},{"k":"nappy","w":1,"d":0,"t":"20:59","hq":"rel"},{"k":"feed","m":"bottle","ml":180,"t":"21:04"}]`
  - perdido: breast
- fr · 10:12: «bebe a dormi quarante-cinq minutes a 9h et demie pardon a 10h30 et puis a tete environ 5 min a 10h40. ensuite a mangé un peu de compote il y a 45. minutes et aussi biberon de 70 millilitres il y a 5 minutes de lait maternel. a eu des coliques et aussi il y a trois heures a mange compote de pomme. a tete pendant trente min utes. aux deux seins il genre y a vingt minutes et a des boutons il y ben a 10 minutes»
  - esperado: `[{"t":"sleep","min":45,"at":"10:30","h12":true},{"t":"breast","min":5,"at":"10:40","h12":true},{"t":"solid","food":"compote","ago":45},{"t":"bottle","ml":70,"milk":"breast","ago":5},{"t":"symptom"},{"t":"solid","food":"compote de pomme","ago":180},{"t":"breast","side":"B","min":30,"ago":20},{"t":"symptom","ago":10}]`
  - obtido: `[{"k":"sleep","t":"22:30"},{"k":"feed","m":"breast","t":"22:40"},{"k":"feed","m":"solid","food":"compote pomme","t":"07:12","hq":"which"},{"k":"feed","m":"solid","food":"compote","t":"09:27"},{"k":"feed","m":"breast","t":"09:42"},{"k":"feed","m":"breast","t":"09:52"},{"k":"sym","t":"10:02"},{"k":"feed","m":"bottle","ml":70,"t":"10:07"},{"k":"sym","t":"10:12","hq":"which"}]`
  - falta side em breast; falta min em breast; 1 registo(s) a mais
- fr · 03:34: «alors le bebe a mange puree de carottes a fait caca aussi a pris un bi beron de 240 ml. ensuite biberon de 30ml de lait maternel. après biberon de lait maternel»
  - esperado: `[{"t":"solid","food":"purée de carottes"},{"t":"nappy","dirty":true},{"t":"bottle","ml":240},{"t":"bottle","ml":30,"milk":"breast"},{"t":"bottle","milk":"breast"}]`
  - obtido: `[{"k":"feed","m":"solid","food":"alors le bebe puree carotte","t":"03:34"},{"k":"nappy","w":0,"d":1,"t":"03:34"},{"k":"feed","m":"bottle","ml":240,"t":"03:34","hv":"dup"},{"k":"feed","m":"bottle","ml":30,"t":"03:34","hq":"rel","hv":"dup"}]`
  - perdido: bottle
- fr · 23:58: «A fait une sieste de à 12 heures et quart soixante-quinze minutes et aussi a pris son bain. vers 11 heures 50 et aussi il y a une heure et demie a pris du Advil c'est fait. après a pris du paracétamol à 14h 30. 4 gouttes de paracétamol il y a une heure et demie, aussi a le hoquet c'est fait. bon il y a cinq minutes euh couche mouillée. c'est fait. voyons ensuite fievre a 39,6 vers 19h05 il y a vingt minutes a 37,3 de fièvre encore»
  - esperado: `[{"t":"sleep","min":75,"at":"12:15","h12":true},{"t":"bath","at":"11:50","h12":true},{"t":"med","med":"Advil","ago":90},{"t":"med","med":"paracétamol","at":"14:30"},{"t":"med","med":"paracétamol","dose":"4 gouttes","ago":90},{"t":"symptom"},{"t":"nappy","wet":true,"ago":5},{"t":"temp","c":39.6,"at":"19:05"},{"t":"temp","c":37.3,"ago":20}]`
  - obtido: `[{"k":"sleep","t":"12:15"},{"k":"med","name":"Paracétamol","t":"14:30"},{"k":"med","name":"Advil c'","t":"22:28"},{"k":"med","name":"Paracétamol","dose":"4 gouttes","t":"22:28","hq":"which"},{"k":"temp","c":39.6,"t":"23:38","hq":"noise"},{"k":"note","t":"23:50"},{"k":"nappy","w":1,"d":0,"t":"23:53"},{"k":"sym","t":"23:58","hq":"which"}]`
  - perdido: temp
- fr · 10:34: «change de couche a l'instant, après couche avec pipi et caca il y a dix minutes. après couche sale il y y a unquart quart d'heure. alors 39,7 degrés et après température 39,8 vers 10h10 il y a un quart d'heure fièvre à 37,4 de nouveau. A 37 de fièvre vers une heure 10 et a tété à droite. couche avec pipi il y a 10 minutes a le hoquet»
  - esperado: `[{"t":"nappy"},{"t":"nappy","wet":true,"dirty":true,"ago":10},{"t":"nappy","dirty":true,"ago":15},{"t":"temp","c":39.7},{"t":"temp","c":39.8,"at":"10:10","h12":true},{"t":"temp","c":37.4,"ago":15},{"t":"temp","c":37,"at":"1:10","h12":true},{"t":"breast","side":"R"},{"t":"nappy","wet":true,"ago":10},{"t":"symptom"}]`
  - obtido: `[{"k":"temp","c":37,"t":"01:10","hq":"which"},{"k":"nappy","w":0,"d":1,"t":"10:19","hq":"which"},{"k":"temp","c":39.7,"t":"10:19","hq":"same"},{"k":"temp","c":39.8,"t":"10:19","hq":"noise"},{"k":"nappy","w":1,"d":1,"t":"10:24"},{"k":"nappy","w":1,"d":0,"t":"10:24"},{"k":"feed","m":"breast","t":"10:34"},{"k":"sym","t":"10:34"},{"k":"temp","c":37.4,"t":"10:34","hq":"nonum"}]`
  - perdido: nappy
- fr · 20:57: «elle a mangecompote. aussi a mangé riz. s'est endormi il hum genre ya 3 heures A été sur le ventre vers 12h05 cinq minutes. voyons il a mangé hum pêche pêche à onze heures. c'est fait. le bebe a mange banane tout a l'heure de nouveau. ensuite a mangé un peu de pêche à 6 heures 45»
  - esperado: `[{"t":"solid","food":"compote"},{"t":"solid","food":"riz"},{"t":"sleep","ago":180},{"t":"tummy","min":5,"at":"12:05","h12":true},{"t":"solid","food":"pêche","at":"11:00","h12":true},{"t":"solid","food":"banane"},{"t":"solid","food":"pêche","at":"6:45","h12":true}]`
  - obtido: `[{"k":"feed","m":"solid","food":"voyons pêche","t":"11:00"},{"k":"note","_unk":1,"t":"20:57"},{"k":"tummy","t":"12:05"},{"k":"feed","m":"solid","food":"pêche","t":"18:45","hv":"dup"},{"k":"feed","m":"solid","food":"compote","t":"20:57"},{"k":"feed","m":"solid","food":"riz","t":"20:57"},{"k":"sleep","t":"20:57"},{"k":"feed","m":"solid","food":"banane nouveau","t":"20:57"}]`
  - hora de sleep: 20:57
- fr · 21:18: «A bu 130 ml vers 6h et demie. ensuite a trente-neuf virgule deux de fievre Il y a 3 heures a pris le sein à droite un quart d'heure, aussi a fait la sieste une demi-heure il y a 2 heures. après biberon de 110 ml à 2 heures15 a fait pipi et aussi vers deux heures 40 j'ai tiré 40 ml»
  - esperado: `[{"t":"bottle","ml":130,"at":"6:30","h12":true},{"t":"temp","c":39.2},{"t":"breast","side":"R","min":15,"ago":180},{"t":"sleep","min":30,"ago":120},{"t":"bottle","ml":110,"at":"2:15","h12":true},{"t":"nappy","wet":true},{"t":"pump","ml":40,"at":"2:40","h12":true}]`
  - obtido: `[{"k":"pump","ml":40,"t":"14:40","hq":"which"},{"k":"temp","c":39.2,"t":"18:18"},{"k":"feed","m":"bottle","ml":130,"t":"18:30","hv":"dup"},{"k":"sleep","t":"19:18","hq":"noise"},{"k":"feed","m":"breast","lm":0,"rm":15,"t":"21:03"},{"k":"nappy","w":1,"d":0,"t":"21:18","hq":"which"},{"k":"feed","m":"bottle","ml":110,"t":"21:18","hq":"rel","hv":"dup"}]`
  - hora de temp: 18:18; hora de breast: 21:03
- fr · 03:02: «vers 14 heures 45 j'ai. tire cent bah trente ml a 15 heures 15 temperature 39,7 aussi a 39,4 defievre. après euh temper ature hum 38,5 a 37 de fièvre vers 1h encore»
  - esperado: `[{"t":"pump","ml":130,"at":"14:45"},{"t":"temp","c":39.7,"at":"15:15"},{"t":"temp","c":39.4},{"t":"temp","c":38.5},{"t":"temp","c":37,"at":"1:00","h12":true}]`
  - obtido: `[{"k":"pump","ml":130,"t":"14:45","hq":"fut"},{"k":"temp","c":39.7,"t":"14:45","hq":"fut","hv":"dup"},{"k":"temp","c":39.4,"t":"14:45","hq":"fut","hv":"dup"},{"k":"temp","c":38.5,"t":"01:00","hq":"noise"}]`
  - perdido: temp
- fr · 05:14: «a été sur le ventre un quart d'heure. A mangé riz et aussi était très calme à 20 heures 50. c'est fait. a dix-sept. heures tetee hum bah a droite huit min. aussi à 11 heures 40 a ben pris le sain à euh droite environ vingt min et aussi a pris le sein 15 minutes»
  - esperado: `[{"t":"tummy","min":15},{"t":"solid","food":"riz"},{"t":"note","at":"20:50"},{"t":"breast","side":"R","min":8,"at":"17:00"},{"t":"breast","side":"R","min":20,"at":"11:40","h12":true},{"t":"breast","min":15}]`
  - obtido: `[{"k":"feed","m":"breast","lm":0,"rm":8,"t":"17:00","hq":"fut"},{"k":"note","t":"20:50"},{"k":"note","_unk":1,"t":"05:14"},{"k":"feed","m":"breast","lm":0,"rm":20,"t":"23:40"},{"k":"feed","m":"breast","t":"23:40"},{"k":"tummy","t":"04:59"},{"k":"feed","m":"solid","food":"riz","t":"05:14"}]`
  - hora de breast: 23:40
- fr · 09:09: «a fait pipis aussi a tete a 7h10 du matin a droite 8 min. ensuite a a 12h05 de l'apres-midi il a tete environ ben 10 mi nutes cote cote goche bah et tétée à droite à 6 heures30 de nouveau. Je l'ai allaité environ 25. minutes à gauche. huit gouttes de ibuprofène»
  - esperado: `[{"t":"nappy","wet":true},{"t":"breast","side":"R","min":8,"at":"7:10"},{"t":"breast","side":"L","min":10,"at":"12:05"},{"t":"breast","side":"R","at":"6:30","h12":true},{"t":"breast","side":"L","min":25},{"t":"med","med":"ibuprofène","dose":"8 gouttes"}]`
  - obtido: `[{"k":"feed","m":"breast","lm":5,"rm":5,"t":"12:05","hq":"fut"},{"k":"med","name":"Ibuprofène","dose":"8 gouttes","t":"12:05","hq":"fut"},{"k":"feed","m":"breast","lm":25,"rm":0,"t":"06:30"},{"k":"feed","m":"breast","t":"06:30"},{"k":"feed","m":"breast","lm":0,"rm":8,"t":"07:10","hv":"dup"},{"k":"feed","m":"breast","lm":25,"rm":0,"t":"08:44","hq":"nonum","hv":"dup"},{"k":"nappy","w":1,"d":0,"t":"09:09"}]`
  - side de breast: B em vez de L; valor sem destaque: side de breast; 1 registo(s) a mais
- fr · 12:37: «trente-six virgule sept sept degrés vers 7 heures 05 tempér ature de trente-six virgule cinq encore»
  - esperado: `[{"t":"temp","c":36.7,"at":"7:05","h12":true},{"t":"temp","c":36.5}]`
  - obtido: `[{"k":"temp","c":36.7,"t":"07:05","hq":"noise"}]`
  - perdido: temp
- fr · 00:20: «Biberon il y a 2 heures de lait artificiel et puis couche mouillée. Il y a peu a 37,4 de fièvre et puis il y a dix minutes a bu un biberon de 40ml de lait infantile, ensuite je lui ai donné le bain à l'instant. tranquille. alors ensuite a 5h20 a eu des coliques bain il y a 5 minutes a ete sur le ventre pendant cinq min c'est fait»
  - esperado: `[{"t":"bottle","milk":"formula","ago":120},{"t":"nappy","wet":true},{"t":"temp","c":37.4},{"t":"bottle","ml":40,"milk":"formula","ago":10},{"t":"bath"},{"t":"symptom","at":"5:20","h12":true},{"t":"bath","ago":5},{"t":"tummy","min":5,"at":"5:20","h12":true}]`
  - obtido: `[{"k":"sym","t":"17:20"},{"k":"feed","m":"bottle","t":"22:20"},{"k":"nappy","w":1,"d":0,"t":"22:20","hq":"then"},{"k":"feed","m":"bottle","ml":40,"t":"00:10"},{"k":"note","t":"00:15"},{"k":"tummy","t":"00:15"},{"k":"temp","c":37.4,"t":"00:20"},{"k":"note","t":"00:20"}]`
  - hora de tummy: 00:15
- fr · 21:51: «voyons est euh reveille. c'est fait a 9h05 du matin j'ai changela couche a fait la sieste de 9h25 a neuf heures 55. il y a a une heure et demie a tété côté droit il a pris le saint pendant 25 minutes lesdeux seins encore. ensuite bebe a bah ben tete au saint droit 20 min»
  - esperado: `[{"t":"woke"},{"t":"nappy","at":"9:05"},{"t":"sleep","from":"9:25","to":"9:55","h12":true},{"t":"breast","side":"R","ago":90},{"t":"breast","side":"B","min":25},{"t":"breast","side":"R","min":20}]`
  - obtido: `[{"k":"feed","m":"breast","t":"20:21"},{"k":"feed","m":"breast","lm":12.5,"rm":12.5,"t":"20:21"},{"k":"feed","m":"breast","lm":0,"rm":20,"t":"20:21","hq":"same"},{"k":"sleep","t":"21:25"},{"t":"15:51"},{"k":"nappy","w":0,"d":0,"t":"21:51"},{"k":"note","_unk":1,"t":"09:05"}]`
  - hora de breast: 20:21
- fr · 14:35: «a mange riz a 5 heures 50 du matin sur le ventre il y a un moment 10 minutes tetee cote droit il y a euh 3 heures. aussi a tété à gauche environ 20 min. le bebe a fait pipi et caca verdatre. a cinq heures tetee environ vingt-cinq min au sein droit a dormi quarante-cinq minutes genre. Bain à 19h. c'est fait. ensuite a tete tete pendant 30 minutes. Tiré 140 ml à droite»
  - esperado: `[{"t":"solid","food":"riz","at":"5:50"},{"t":"tummy","min":10},{"t":"breast","side":"R","ago":180},{"t":"breast","side":"L","min":20},{"t":"nappy","wet":true,"dirty":true,"color":"green","at":"5:00","h12":true},{"t":"breast","side":"R","min":25},{"t":"sleep","min":45},{"t":"bath","at":"19:00"},{"t":"breast","min":30},{"t":"pump","ml":140,"side":"R"}]`
  - obtido: `[{"k":"note","t":"19:00","hq":"fut"},{"k":"note","_unk":1,"t":"05:00"},{"k":"feed","m":"breast","lm":0,"rm":25,"t":"05:00"},{"k":"sleep","t":"05:00"},{"k":"feed","m":"breast","t":"05:00","hq":"same"},{"k":"pump","ml":140,"t":"05:00","hq":"same"},{"k":"feed","m":"solid","food":"riz","t":"05:50","hq":"which"},{"k":"feed","m":"breast","t":"11:35"},{"k":"feed","m":"breast","lm":20,"rm":0,"t":"14:15"},{"k":"tummy","t":"14:25"},{"k":"nappy","w":1,"d":1,"t":"14:35"}]`
  - hora de nappy: 14:35; hora de breast: 05:00; hora de sleep: 05:00
- fr · 00:12: «bébé bébé je l'ai couché a fait caca rouge. couche avec pipi et caca encore. biberon biberon de lait maternel puis a genre mange peche il y a quarante-cinq quarante-cinq minutes aussi temps bah sur le ventre 10 minutes sur ben le bahventre il ya 15 minutes 10 min encore»
  - esperado: `[{"t":"sleep"},{"t":"nappy","dirty":true,"color":"red"},{"t":"nappy","wet":true,"dirty":true},{"t":"bottle","milk":"breast"},{"t":"solid","food":"pêche","ago":45},{"t":"tummy","min":10},{"t":"tummy","min":10,"ago":15}]`
  - obtido: `[{"k":"feed","m":"solid","food":"peche","t":"23:27"},{"k":"tummy","t":"23:57","hq":"noise"},{"k":"sleep","t":"00:12"},{"k":"nappy","w":0,"d":1,"t":"00:12"},{"k":"nappy","w":1,"d":1,"t":"00:12"},{"k":"feed","m":"bottle","t":"00:12"}]`
  - perdido: tummy
- fr · 06:17: «alors a mangé un peu de compote de pomme et à 2 heures 05 du matin a bu 80ml de lait infantile, ensuite a régurgité à 2 heures 25. aussi a le nez. bouché à 17h. a beaucoup pleuré de nouveau. Je l'ai allaité, ensuite sur le ventre à 13h30 sur le ventre pendant 5 minutes de nouveau»
  - esperado: `[{"t":"solid","food":"compote de pomme"},{"t":"bottle","ml":80,"milk":"formula","at":"2:05"},{"t":"symptom","at":"2:25","h12":true},{"t":"symptom","at":"17:00"},{"t":"symptom"},{"t":"breast"},{"t":"tummy","at":"13:30"},{"t":"tummy","min":5}]`
  - obtido: `[{"k":"tummy","t":"13:30","hq":"fut"},{"k":"sym","t":"17:00","hq":"fut"},{"k":"feed","m":"bottle","ml":80,"t":"02:05","hq":"which"},{"k":"sym","t":"02:25"},{"k":"feed","m":"solid","food":"alors peu compote pomme","t":"06:17","hq":"which"},{"k":"sym","t":"06:17"},{"k":"feed","m":"breast","t":"06:17"}]`
  - perdido: tummy
- fr · 18:24: «a pris le sein environ quinze min. aussi à 8h tétée pendant une demi-heure au sein gauche. Il a pris le sein cinq minutes il y a 45 minutes, vers 19 heures 25 j'ai tiré 120 ml. aussi j'ai tiré quatre-vingt-dix ml hum vers deux heures 10. Fièvre à 36,8. Il y a 5 minutes je l'ai allaité environ 25 minutes au sein droit et a mangé purée de carottes vers une heure 55 de l'après-midi. tranquille après a mangé banane. aussi ben le le bebe a ben mange pureede carottes»
  - esperado: `[{"t":"breast","min":15},{"t":"breast","side":"L","min":30,"at":"8:00","h12":true},{"t":"breast","min":5,"ago":45},{"t":"pump","ml":120,"at":"19:25"},{"t":"pump","ml":90,"at":"2:10","h12":true},{"t":"temp","c":36.8},{"t":"breast","side":"R","min":25,"ago":5},{"t":"solid","food":"purée de carottes","at":"13:55"},{"t":"solid","food":"banane"},{"t":"solid","food":"purée de carottes"}]`
  - obtido: `[{"k":"pump","ml":120,"t":"19:25","hq":"fut"},{"k":"feed","m":"breast","lm":30,"rm":0,"t":"08:00"},{"k":"temp","c":36.8,"t":"08:00","hq":"same"},{"k":"feed","m":"solid","food":"purée carotte l' tranquille","t":"13:55","hv":"dup"},{"k":"feed","m":"solid","food":"purée carotte","t":"13:55","hv":"dup"},{"k":"pump","ml":90,"t":"14:10"},{"k":"feed","m":"breast","t":"17:39"},{"k":"feed","m":"breast","lm":0,"rm":25,"t":"17:54","hq":"noise"},{"k":"feed","m":"breast","t":"18:09"},{"k":"feed","m":"solid","food":"banane","t":"18:19","hq":"same","hv":"dup"},{"k":"feed","m":"solid","food":"puree carotte","t":"18:19","hq":"same"},{"k":"feed","m":"solid","food":"tranquille banane","t":"18:24","hq":"nonum","hv":"dup"}]`
  - hora de solid: 13:55
- fr · 17:56: «bebe a tete vingt-cinq minutes cote ben droit euh il ya une demi-heure demi-heure s'est endormie. je crois que température de 38,4 vers 22h 30, ensuite a mangé compote de pomme. J'ai donné le sein les deux seins dix minutes puis tiré 60 ml pendant 20 minutes à droite à 12 heures et demie mesure 62 cm. c'est fait. après a bu un biberon de soixante-dix millilitres de lait infantile a 13 heures. alors température de 36,7 il y a cinq minutes couche avec pipi. et caca pâle il y a vingt minutes genre»
  - esperado: `[{"t":"breast","side":"R","min":25},{"t":"sleep","ago":30},{"t":"temp","c":38.4,"at":"22:30"},{"t":"solid","food":"compote de pomme"},{"t":"breast","side":"B","min":10},{"t":"pump","ml":60,"side":"R","min":20,"at":"12:30","h12":true},{"t":"height","cm":62},{"t":"bottle","ml":70,"milk":"formula","at":"13:00"},{"t":"temp","c":36.7,"ago":5},{"t":"nappy","wet":true,"dirty":true,"color":"white","ago":20}]`
  - obtido: `[{"k":"temp","c":38.4,"t":"22:30","hq":"fut"},{"k":"feed","m":"solid","food":"compote pomme","t":"22:30","hq":"then"},{"k":"pump","ml":60,"t":"12:30"},{"k":"feed","m":"bottle","ml":70,"t":"13:00"},{"k":"feed","m":"breast","lm":0,"rm":25,"t":"17:26"},{"k":"nappy","w":0,"d":1,"t":"17:36","hv":"dup"},{"k":"feed","m":"breast","lm":5,"rm":5,"t":"17:46"},{"k":"temp","c":36.7,"t":"17:51","hq":"which"},{"k":"sleep","t":"17:56"},{"k":"growth","cm":62,"t":"17:56"},{"k":"nappy","w":1,"d":0,"t":"17:56","hq":"which","hv":"dup"},{"k":"note","_unk":1,"t":"17:56"}]`
  - hora de breast: 17:26; hora de sleep: 17:56; falta wet em nappy
- fr · 19:57: «Biberon de lait en poudre à 11 heures. Je l'ai allaité pendant 8 min à droite bain il y a 5 minutes. Donné trois ml de Advil. c'est fait et ensuite bébé a pris du vitamine D à 8 heures après j'ai change lacouche a 13h20 donne 2 ml de ibuprofene 3 ml de ibuprofène à onze heures de nouveau. ensuite a 16 heuresle bebe a pris du paracetamol»
  - esperado: `[{"t":"bottle","milk":"formula","at":"11:00","h12":true},{"t":"breast","side":"R","min":8},{"t":"bath","ago":5},{"t":"med","med":"Advil","dose":"3 ml"},{"t":"med","med":"vitamine D","at":"8:00","h12":true},{"t":"nappy","at":"13:20"},{"t":"med","med":"ibuprofène","dose":"2 ml"},{"t":"med","med":"ibuprofène","dose":"3 ml","at":"11:00","h12":true},{"t":"med","med":"paracétamol","at":"16:00"}]`
  - obtido: `[{"k":"feed","m":"bottle","t":"11:00"},{"k":"med","name":"Ibuprofene ibuprofène","dose":"2 ml","t":"11:00"},{"k":"note","_unk":1,"t":"11:00"},{"k":"nappy","w":0,"d":0,"t":"13:20"},{"k":"med","name":"Paracetamol","t":"16:00"},{"k":"feed","m":"breast","lm":0,"rm":8,"t":"19:49"},{"k":"note","t":"19:52"},{"k":"med","name":"Advil","dose":"3 ml","t":"19:57"},{"k":"med","name":"Vitamine","t":"19:57"},{"k":"note","_unk":1,"t":"19:57"}]`
  - não percebido: med; dose de med: 2 ml em vez de 3 ml; valor sem destaque: dose de med
