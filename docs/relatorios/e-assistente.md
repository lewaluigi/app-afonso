# 104: registos por texto e voz

Base: 7a8d2c2. Ramo: prep-104-assistente. Só `web-beta/` e testes; o formato dos registos não mudou.

## O que não ficou resolvido

- T-59 («Quando mamou pela última vez?») não é desta parte: as respostas são de outro agente.
- A vacina fica em nota. O calendário de vacinas não muda.
- «O médico disse para dar brufen» ainda propõe Brufen agora. Vê-se na confirmação.
- **Dose sem unidade: «Dei 2,5 de brufen» guarda Brufen sem dose, e a app pergunta a hora, não a dose.** Não adivinha a unidade. Falta uma pergunta própria.
- «Não é biberão, é mama»: a correção não muda o tipo de registo. Diz que não sabe qual corrigir.
- «O brufen foi 3 ml», depois de guardar e sem palavra de correção, é lido como registo novo. É a regra do D1.
- «Dei brufen às 8, às 9, xixi»: só com vírgulas, a segunda hora fica com o que vem a seguir.
- «Duas fraldas às 7 e 10» é lido como 7:10 e pergunta a segunda. «Xixi às 7 e 9» é lido como 7:09.
- «3 colheres de papa» fica sem a quantidade. «Fralda limpa» pergunta o que tinha.
- «Deu 100 ml às 8 e às 11»: a segunda hora só se divide em dois para medicamentos. Fica um biberão, com a hora a amarelo.
- «Mamou 8 minutos na esquerda e na direita» fica com 4 e 4, sem perguntar.
- «Mamou 15 minutos, fez cocó e adormeceu às três menos dez»: o sono fica às 14:50, mas a mamada fica até às 15:00, sem hora dita.
- Nas conversas longas simuladas há erros que já existiam e continuam (tabela em baixo).

- Na pergunta «Quando foi o último Nariz?», um nome que é uma palavra comum só é reconhecido quando a frase fala de dar ou tomar («já dei Nariz hoje?»). Sem isso a app diz que não percebeu, não responde com outro medicamento.
- «Apaga o sono da noite» não é reconhecido. «Apaga o último sono» é.
- «O biberão das 5 foi 100», sem «engano» nem «corrige», pergunta a hora em vez de propor a correção.
- Em francês, «Quand était le dernier Fer ?» pergunta o que se quer saber, já com o nome certo.
- «Dei 120 ml de Zolnex»: uma quantidade a partir de 30 ml de um nome que a app não conhece continua a ser um biberão (pode ser uma marca de leite). Vê-se na confirmação.

## Os defeitos do verificador independente (D1, D3 a D10)

O teste é `tests/assistente/medicamentos.test.js`. No código antes desta correção: 1779/3130. Agora: 3130/3130. Saídas em `e-medicamentos-antes.txt` e `e-medicamentos-depois.txt`. D2 («1,25 ml») não é desta parte.

| Defeito | Causa | Correção | Teste |
|---|---|---|---|
| D1 um registo novo substituía um antigo | «Had», «teve», «tuvo» e «avait» contavam como correção. Um medicamento sem registo passava para todos os registos | Sem palavra de correção a frase regista. Só se propõe corrigir um registo até 45 minutos ao lado, com «É um registo novo» como botão principal. Um nome dito tem de ser o do registo | T-104a, T-104h |
| D3 a pergunta respondia com outro medicamento | Nomes de palavras comuns (xarope, gotas), de duas letras ou com hífen eram deitados fora, e a pergunta ficava sobre todos | O nome é lido inteiro (`nluMedRuns`). Sem registo, a app diz que não há e mostra os que há | T-104b |
| D4 apagar propunha outro registo | O apagar só olhava para o tipo, e «enlevé», «quita» e «tira» eram apagar | Filtra por tipo, nome, hora, dia, quantidade e xixi ou cocó. Se nada serve, diz que não encontrou. Os verbos que também são tirar a fralda ou a chupeta pedem «o último» ou «o registo», ou o nome de um medicamento | T-104c |
| D5, D6 nome mudado para «Paracetamol para», «Minutos direita» | O que sobrava da frase era o nome novo | O nome só muda quando é o nome que estava errado. Minutos e lados nunca são de um medicamento | T-104d |
| D7 a dose em mg perdia-se | Só ml, gotas e comprimidos eram dose | Lê mg, mcg e UI | T-104e |
| D8 «dois ml e meio» dava 2 ml e «Meio paracetamol», e «dois e meio ml» dava 0,5 ml | A metade era lida à parte | A leitura das metades está agora só em `vfDose` (vozfix.js), da 103 | T-104e |
| D9, D10 ml ou saqueta de um medicamento davam biberão ou nota | A app só conhecia alguns nomes | Mais nomes conhecidos, e qualquer nome desconhecido com uma dose (`lgDoseOf`) | T-104e |

Encontrei e corrigi também, com a mesma causa:
- «Dei brufen e 120 ml de leite» ficava «Brufen leite, 120 ml». Agora são dois registos (T-104f).
- «Não dei o paracetamol» e «Esqueci-me de dar a vitamina D» ficavam como toma dada. Agora são nota (T-104g). Já era assim na 103.
- «Engano, foram 5 ml», com uma dose de 2,5 ml e um biberão de 90, propunha o biberão. Agora propõe a dose (T-104d).

T-104x é a verificação genérica: 33 nomes parecidos em 8 grupos, nas 5 línguas, com e sem registo do nome dito, em perguntas, correções, apagar e respostas na confirmação. São 2904 verificações, e nenhuma toca noutro medicamento.

### Pedidos seguintes e o que apareceu ao resolvê-los

| Caso | Antes | Agora | Teste |
|---|---|---|---|
| Dois medicamentos na mesma frase: «Dei brufen, 2 ml, e paracetamol, 3 ml» | «Brufen paracetamol 2 ml» e «Brufen 3 ml» | Duas tomas, cada uma com o seu nome e a sua dose (`lgTwoMeds`) | T-104i |
| O mesmo medicamento a horas diferentes: «Dei 5 ml de brufen às 8h e às 14h» | Uma só toma, às 8 | Uma toma por hora (`lgMedTimes`). «às 7 e às 7 e 40 mudei a fralda» não dá toma às 7:40 | T-104j |
| Na confirmação com dois medicamentos: «o brufen foi 3 ml», «tira o brufen» | Não sabia qual corrigir. «Tira» tirava os dois | Mexe só no que foi dito. Com duas tomas iguais pede qual; «o brufen das 8» chega | T-104k |
| «é 5 e não 50», «não é brufen, é paracetamol», depois de guardar | Registo novo ou «não sei qual» | Propõe corrigir, com Antes e Depois. O número sem unidade fica com a da dose | T-104l |
| «Dei brufen e papa às 12» | «Brufen papa» | Brufen e papa, às 12 | T-104f, T-104j |
| «Afinal foram 100 mg», com um biberão | Propunha 100 ml no biberão | mg só se aplica a medicamentos | T-104l |

A primeira versão de `lgMedTimes` lia mal «às 9 e às 9 e 45» e inventava tomas. O essencial apanhou-a (até 11 registos a mais em 20000). Está corrigida e tem casos próprios em T-104j.

## As 60 frases da auditoria, pela interface

Antes: 31 certas, 7 parciais, 19 erradas, 3 não percebidas. Depois: **57 certas, 3 parciais, 0 erradas**. Relógio: 22/12/2026, 15:00. A classificação é minha, com os critérios da auditoria. Estas frases eram conhecidas enquanto corrigia: a medida independente é a das 100 frases do tester, que não abri.

| N.º | Frase | Antes | Dados antes | Dados depois | Depois | Causa geral |
|---|---|---|---|---|---|---|
| 1 | O bebé bebeu 90 de leite adaptado há meia hora | Certo | + feed @12-22 14:30 {"m":"bottle","ml":90,"milk":"formula"} | igual | Certo |  |
| 2 | Dei-lhe 120 mililitros de biberão às duas da tarde | Certo | + feed @12-22 14:00 {"m":"bottle","ml":120,"milk":"formula"} | igual | Certo |  |
| 3 | Mamou na mama esquerda durante um quarto de hora | Certo | + feed @12-22 14:45 {"m":"breast",s0:"L",s1:"L","lm":15,"rm":0,end:"12-22 15:00"} | igual | Certo |  |
| 4 | Esteve a mamar dez minutos de cada lado | Errado | + feed @12-22 14:50 {"m":"breast",end:"12-22 15:00",s0:"L",s1:"R","lm":5,"rm":5} | + feed @12-22 14:40 {"m":"breast",s0:"L",s1:"R","lm":10,"rm":10,end:"12-22 15:00"} | Certo | T-11 |
| 5 | Bebeu 60 ml de leite materno que eu tinha tirado, agora mesmo | Certo | + feed @12-22 15:00 {"m":"bottle","ml":60,"milk":"breast"} | igual | Certo |  |
| 6 | Acabou de mamar no peito direito | Certo | + feed @12-22 14:50 {"m":"breast",s0:"R",s1:"R",end:"12-22 15:00","lm":0,"rm":10} | igual | Certo |  |
| 7 | Ao meio-dia e meia tomou um biberão de 150 mas só bebeu 100 | Errado | + feed @12-22 12:30 {"m":"bottle","ml":150,"milk":"formula"} ; + feed @12-22 12:30 {"m":"bottle","ml":100,"milk":"formula"} | + feed @12-22 12:30 {"m":"bottle","ml":100,"milk":"formula"} | Certo | T-14 |
| 8 | Começou a mamar às 14h20 e acabou às 14h45 | Errado | + feed @12-22 14:20 {"m":"breast",end:"12-22 14:30",s0:"L",s1:"R","lm":5,"rm":5} | + feed @12-22 14:20 {"m":"breast",end:"12-22 14:45",s0:"L",s1:"R","lm":13,"rm":12} | Certo | T-15 |
| 9 | Comeu meia papa de arroz ao almoço | Parcial | + feed @12-22 15:00 {"m":"solid","food":"meia papa arroz ao almoço"} | + feed @12-22 13:00 {"m":"solid","food":"meia papa arroz"} | Certo | T-60 |
| 10 | Tirei 80 ml com a bomba há uma hora | Certo | + pump @12-22 14:00 {"ml":80} | igual | Certo |  |
| 11 | Mamou à esquerda 12 minutos e depois 8 à direita | Errado | + feed @12-22 14:48 {"m":"breast",s0:"L",s1:"R","lm":6,"rm":6,end:"12-22 15:00"} | + feed @12-22 14:40 {"m":"breast",s0:"L",s1:"R","lm":12,"rm":8,end:"12-22 15:00"} | Certo | T-11 |
| 12 | Biberão de cento e trinta às 13 e um quarto | Certo | + feed @12-22 13:15 {"m":"bottle","ml":130,"milk":"formula"} | igual | Certo |  |
| 13 | Ontem à noite por volta das onze bebeu 140 | Certo | + feed @12-21 23:00 {"m":"bottle","ml":140,"milk":"formula"} | igual | Certo |  |
| 14 | Deu um gole de água, uns 20 ml | Errado | + feed @12-22 15:00 {"m":"bottle","ml":20,"milk":"formula"} | + note @12-22 15:00 {"text":"Deu um gole de água uns 20 ml"} | Certo | T-23 |
| 15 | Mudei a fralda, tinha xixi | Certo | + nappy @12-22 15:00 {"w":1,"d":0} | igual | Certo |  |
| 16 | Fez um cocó mole e amarelo há dez minutos | Certo | + nappy @12-22 14:50 {"w":0,"d":1,"col":"yellow","cons":"soft"} | igual | Certo |  |
| 17 | Fralda com xixi e cocó agora | Certo | + nappy @12-22 15:00 {"w":1,"d":1} | igual | Certo |  |
| 18 | Troquei-lhe a fralda às 6 da manhã, estava só molhada | Certo | + nappy @12-22 06:00 {"w":1,"d":0} | igual | Certo |  |
| 19 | Cocó verde e líquido | Certo | + nappy @12-22 15:00 {"w":0,"d":1,"col":"green","cons":"runny"} | igual | Certo |  |
| 20 | Duas fraldas de xixi esta manhã, uma às 8 e outra às 10 | Errado | + nappy @12-22 15:00 {"w":1,"d":0} | + nappy @12-22 08:00 {"w":1,"d":0} ; + nappy @12-22 10:00 {"w":1,"d":0} | Certo | T-22 |
| 21 | Sujou a fralda toda há um quarto de hora | Parcial | + nappy @12-22 14:45 {"w":1,"d":1} | igual | Parcial: pergunta se foi xixi, cocó ou os dois |  |
| 22 | Fralda seca | Errado | + nappy @12-22 15:00 {"w":1,"d":1,"cons":"hard"} | + nappy @12-22 15:00 {"w":0,"d":0,"note":"Seca"} | Certo | T-21 |
| 23 | Fez um cocozão enorme às três menos um quarto | Errado | + nappy @12-22 15:00 {"w":0,"d":1} | + nappy @12-22 14:45 {"w":0,"d":1} | Certo | T-16 |
| 24 | Mudámos a fralda antes de ele adormecer, era só chichi | Certo | + nappy @12-22 15:00 {"w":1,"d":0} | igual | Certo |  |
| 25 | Adormeceu agora | Certo | + sleep @12-22 15:00 {} | igual | Certo |  |
| 26 | Já acordou | Certo | ~ sleep @12-22 14:00 {} => sleep @12-22 14:00 {end:"12-22 15:00"} | igual | Certo |  |
| 27 | Dormiu das 13h às 14h30 | Certo | + sleep @12-22 13:00 {end:"12-22 14:30"} | igual | Certo |  |
| 28 | Ontem à noite adormeceu às 10 e acordou hoje às 6 | Errado | + sleep @12-21 22:00 {} ; + note @12-22 06:00 {"text":"acordou hoje às 6"} | + sleep @12-21 22:00 {end:"12-22 06:00"} | Certo | T-08 |
| 29 | Fez uma sesta de quarenta minutos | Certo | + sleep @12-22 14:20 {end:"12-22 15:00"} | igual | Certo |  |
| 30 | Está a dormir há meia hora | Certo | + sleep @12-22 14:30 {} | igual | Certo |  |
| 31 | Acordou há 5 minutos, tinha adormecido às duas | Errado | + sleep @12-22 14:55 {end:"12-22 14:55"} | + sleep @12-22 14:00 {end:"12-22 14:55"} | Certo | T-19 |
| 32 | Dormiu a noite toda, das onze às sete | Certo | + sleep @12-21 23:00 {end:"12-22 07:00"} | igual | Certo |  |
| 33 | Passou a tarde a dormitar, uma hora e meia ao todo | Não percebido | nada guardado | + sleep @12-22 13:30 {end:"12-22 15:00"} | Certo | T-19 |
| 34 | Tem 38 e meio de febre | Certo | + temp @12-22 15:00 {"c":38.5} | igual | Certo | T-56 |
| 35 | Medi a temperatura há bocado, 37,2 | Certo | + temp @12-22 15:00 {"c":37.2} | igual | Certo |  |
| 36 | Às 3 da manhã tinha 38,1 de temperatura | Certo | + temp @12-22 03:00 {"c":38.1} | igual | Certo |  |
| 37 | Trinta e sete e seis no rabinho | Errado | + note @12-22 15:00 {"text":"37 e 6 nora banho"} | + temp @12-22 15:00 {"c":37.6} | Certo | T-18 |
| 38 | Já não tem febre | Parcial | nada guardado | + note @12-22 15:00 {"text":"Já não tem febre"} | Certo | T-58 |
| 39 | Dei a vitamina D | Certo | + med @12-22 15:00 {"mid":"vitd","name":"Vitamina D"} | igual | Certo |  |
| 40 | Dei-lhe o ben-u-ron ontem às quatro da tarde | Errado | + med @12-21 16:00 {"name":"Ben-u-ron ontem"} | + med @12-21 16:00 {"name":"Ben-u-ron"} | Certo | T-20 |
| 41 | Demos-lhe as gotas para as cólicas há uma hora | Parcial | + med @12-22 14:00 {"name":"Para cólicas"} | + med @12-22 14:00 {"name":"Gotas para as cólicas"} | Certo | T-74 |
| 42 | Pus soro no nariz | Parcial | + sym @12-22 15:00 {"text":"Pus soro no nariz"} | + note @12-22 15:00 {"text":"Pus soro no nariz"} | Certo | T-57 |
| 43 | Levou a vacina dos dois meses hoje de manhã | Parcial | + note @12-22 15:00 {"text":"Levou a vacina dos 2 meses hoje de manhã"} | + note @12-22 09:00 {"text":"Levou a vacina dos 2 meses hoje de manhã"} | Parcial: nota com a hora perguntada; o calendário de vacinas não muda | T-57 |
| 44 | Pesou 5 quilos e 300 gramas na consulta de hoje | Errado | + growth @12-22 15:00 {"kg":5.3} ; + note @12-22 15:00 {"text":"Gramas na consulta de hoje"} | + growth @12-22 15:00 {"kg":5.3} | Certo | T-54 |
| 45 | Mede 58 centímetros | Certo | + growth @12-22 15:00 {"cm":58} | igual | Certo |  |
| 46 | Perímetro cefálico 39,5 | Errado | + temp @12-22 15:00 {"c":39.5} | + growth @12-22 15:00 {"hc":39.5} | Certo | T-06 |
| 47 | Na consulta: 5,4 kg, 59 cm e cabeça 39 | Errado | + growth @12-22 15:00 {"kg":5.4} ; + growth @12-22 15:00 {"cm":59} | + growth @12-22 15:00 {"kg":5.4} ; + growth @12-22 15:00 {"cm":59} ; + growth @12-22 15:00 {"hc":39} | Certo | T-06 |
| 48 | Mamou 15 minutos, fez cocó e adormeceu às três menos dez | Errado | + feed @12-22 14:45 {"m":"breast",end:"12-22 15:00",s0:"L",s1:"R","lm":8,"rm":7} ; + nappy @12-22 15:00 {"w":0,"d":1} ; + sleep @12-22 15:00 {} | + feed @12-22 14:45 {"m":"breast",end:"12-22 15:00",s0:"L",s1:"R","lm":8,"rm":7} ; + nappy @12-22 15:00 {"w":0,"d":1} ; + sleep @12-22 14:50 {} | Certo | T-16 |
| 49 | Às 9 bebeu 100 de biberão e depois mudei a fralda com xixi | Certo | + feed @12-22 09:00 {"m":"bottle","ml":100,"milk":"formula"} ; + nappy @12-22 09:00 {"w":1,"d":0} | igual | Certo |  |
| 50 | Tinha 37,9 e dei-lhe ben-u-ron | Certo | + temp @12-22 15:00 {"c":37.9} ; + med @12-22 15:00 {"name":"Ben-u-ron"} | igual | Certo |  |
| 51 | Acordou às 14h, mamou dos dois lados e fez xixi | Errado | + sleep @12-22 14:00 {end:"12-22 14:00"} ; + feed @12-22 14:50 {"m":"breast",s0:"L",s1:"R",end:"12-22 15:00","lm":5,"rm":5} ; + nappy @12-22 15:00 {"w":1,"d":0} | + note @12-22 14:00 {"text":"Acordou"} ; + feed @12-22 14:50 {"m":"breast",s0:"L",s1:"R",end:"12-22 15:00","lm":5,"rm":5} ; + nappy @12-22 15:00 {"w":1,"d":0} | Certo | T-19 |
| 52 | Arrotou, bolsou um bocado e ficou a chorar | Certo | + sym @12-22 15:00 {"text":"Arrotou bolsou um bocado"} | igual | Certo |  |
| 53 | (após «Bebeu 90 ml agora») Afinal foram 120 | Não percebido | nada guardado | ~ feed @12-22 14:58 {"m":"bottle","ml":90} => feed @12-22 14:58 {"m":"bottle","ml":120} | Certo | T-55 |
| 54 | O último biberão foi às 10h30, não às 11 | Errado | + feed @12-22 15:00 {"m":"bottle","milk":"formula"} | ~ feed @12-22 11:00 {"m":"bottle","ml":120,"milk":"formula"} => feed @12-22 10:30 {"m":"bottle","ml":120,"milk":"formula"} | Certo | T-07 |
| 55 | (após «Fralda com xixi») Engano, era cocó | Errado | + nappy @12-22 15:00 {"w":0,"d":1} | ~ nappy @12-22 14:58 {"w":1,"d":0} => nappy @12-22 14:58 {"w":0,"d":1} | Certo | T-07 |
| 56 | Apaga o último registo | Não percebido | nada guardado | ~ sleep @12-22 12:30 {end:"12-22 13:45"} => sleep @12-22 12:30 {end:"12-22 13:45","x":1} | Certo | T-55 |
| 57 | Quando é que ele mamou pela última vez? | Parcial | nada guardado | igual | Parcial: T-59, não é desta parte |  |
| 58 | Quantas fraldas fez ontem? | Certo | nada guardado | igual | Certo |  |
| 59 | Quanto é que dormiu hoje? | Certo | nada guardado | igual | Certo |  |
| 60 | Quantos mililitros bebeu hoje? | Certo | nada guardado | igual | Certo |  |

## Os achados, um a um

O teste é `tests/assistente/percebe.test.js`, com frases inventadas em `percebe-frases.txt`. Total: 29/325 no código antigo, 371/371 no novo (o antigo faz menos verificações porque não chega a abrir a correção). Saídas: `e-percebe-antes.txt` e `e-percebe-depois.txt`. Em T-11, T-16, T-18, T-19 e T-21, 4 ou 5 das frases em pt-PT falham no código antigo; as outras já passavam e ficam como guarda.

### T-20
- Causa: «Ontem», «hoje de manhã» e «para a febre» eram palavras do nome do medicamento, e a hora do motivo ficava noutro registo.
- Correção: As palavras de quando (`LG_WHENW`) e o motivo (`lgMedWhy`) nunca entram no nome. O dia é lido à parte (`lgDay`).
- Teste: `percebe.test.js --so T-20`, antes 0/20, depois 20/20.
- Exemplo, antes → depois: «Dei-lhe o paracetamol ontem às cinco da tarde»: «Paracetamol ontem», hora perguntada → «Paracetamol», ontem 17:00.

### T-74
- Causa: O nome perdia «Gotas» («Para cólicas»). A dose dita em colheres, saquetas ou ampolas ficava no nome, sem o número.
- Correção: `lgMedFor` guarda o nome inteiro. `LG_SPOON` lê quantidade e unidade como dose.
- Teste: `percebe.test.js --so T-74`, antes 0/14, depois 14/14.
- Exemplo, antes → depois: «Dei 2 colheres de brufen às 9»: «Colheres Brufen», sem dose → «Brufen», 2 colheres.

### T-06
- Causa: «39,5» sem unidade era temperatura, e «mede 39» era altura. Nada conhecia a cabeça.
- Correção: A cabeça com o seu número (25 a 60 cm) sai da frase antes de ler o resto e fica em `hc`, campo que já existia.
- Teste: `percebe.test.js --so T-06`, antes 0/14, depois 14/14.
- Exemplo, antes → depois: «O perímetro cefálico deu 41,2»: 41,2 °C → 41,2 cm de cabeça.

### T-07
- Causa: Não havia leitura de correções: cada frase era um registo novo.
- Correção: `scRead` reconhece a construção, `scFind` procura o último registo que corresponde, `scSheet` mostra Antes e Depois. Só muda com o botão, e há Anular.
- Teste: `percebe.test.js --so T-07`, antes 2/45, depois 75/75.
- Exemplo, antes → depois: «Engano, tinha xixi e cocó»: segunda fralda → a mesma fralda, depois de confirmar.

### T-08
- Causa: «Acordou» só fechava um sono já guardado, nunca o da mesma frase.
- Correção: O acordar fecha o sono aberto na mesma frase, até 16 horas antes.
- Teste: `percebe.test.js --so T-08`, antes 0/14, depois 14/14.
- Exemplo, antes → depois: «Adormeceu às 11 da noite e acordou às 7»: sono sem fim e nota → 23:00 a 07:00.

### T-11
- Causa: Só era lida uma duração, dividida ao meio.
- Correção: «De cada lado» conta por lado, e cada número fica com o seu lado. «Há 15 minutos» nunca é duração.
- Teste: `percebe.test.js --so T-11`, antes 4/15, depois 15/15.
- Exemplo, antes → depois: «Mamou 7 minutos em cada peito»: sem minutos por lado, 7 no total → 7 e 7, 14 no total.

### T-14
- Causa: O que se preparou e o que se bebeu eram dois biberões.
- Correção: `lgOnlyDrank` fica com o que foi bebido («só bebeu», «deixou», «metade»).
- Teste: `percebe.test.js --so T-14`, antes 0/14, depois 14/14.
- Exemplo, antes → depois: «Biberão de 180 mas só bebeu 130»: 180 → 130 ml.

### T-15
- Causa: A hora do fim era ignorada.
- Correção: `lgStartStop` junta início e fim da mesma ação. O fim só se liga ao seu próprio início.
- Teste: `percebe.test.js --so T-15`, antes 0/14, depois 14/14.
- Exemplo, antes → depois: «Começou às 13h10 e parou às 13h32»: 13:10 a 13:10 → 13:10 a 13:32.

### T-16
- Causa: A parte a subtrair da hora não era lida.
- Correção: `lgClockBack` faz a conta nas línguas onde se diz («menos um quarto», «dez para as três», «quarter to», «moins le quart»).
- Teste: `percebe.test.js --so T-16`, antes 2/14, depois 14/14.
- Exemplo, antes → depois: «Biberão de 90 às duas menos um quarto»: 14:00 → 13:45.

### T-18
- Causa: «Rabinho» não era conhecido e era trocado pela palavra mais parecida, «banho».
- Correção: As palavras do dia a dia (`VF_PLAIN`) não se trocam nem se cortam. O sítio da medição conta como temperatura.
- Teste: `percebe.test.js --so T-18`, antes 7/14, depois 14/14.
- Exemplo, antes → depois: «38,1 no rabinho»: temperatura e nota «Banho» → só 38,1 °C.

### T-19
- Causa: Sem início conhecido, o fim servia de início.
- Correção: O início dito depois é aproveitado. Sem ele fica a nota «Acordou», e a confirmação mostra o mesmo.
- Teste: `percebe.test.js --so T-19`, antes 2/17, depois 17/17.
- Exemplo, antes → depois: «Acordou há 10 minutos, tinha adormecido à uma»: 14:50 a 14:50 → 13:00 a 14:50.

### T-21
- Causa: «Seca» era lida como fezes duras.
- Correção: Seca, vazia ou sem nada é uma fralda sem xixi nem cocó, com a nota «Seca».
- Teste: `percebe.test.js --so T-21`, antes 2/14, depois 14/14.
- Exemplo, antes → depois: «A fralda estava seca»: consistência dura → sem xixi nem cocó, nota «Seca».

### T-22
- Causa: Uma frase com várias horas dava um só registo.
- Correção: `lgManyTimes` faz um registo por hora. Se faltar uma hora, pergunta.
- Teste: `percebe.test.js --so T-22`, antes 0/15, depois 15/15.
- Exemplo, antes → depois: «Três fraldas de xixi, às 7, às 10 e às 13»: uma → três, cada uma à sua hora.

### T-23
- Causa: Qualquer quantidade bebida era um biberão.
- Correção: Água e chá são nota, com o texto. Água da receita («com 120 de água») não conta.
- Teste: `percebe.test.js --so T-23`, antes 1/17, depois 17/17.
- Exemplo, antes → depois: «Bebeu 30 ml de água às 13»: biberão 30 ml → nota às 13:00.

### T-54
- Causa: O que sobrava de «na consulta» fazia uma nota.
- Correção: O sítio não é outro registo.
- Teste: `percebe.test.js --so T-54`, antes 2/15, depois 15/15.
- Exemplo, antes → depois: «Na consulta pesou 5,2 kg»: peso e nota «Consulta» → só o peso.

### T-55
- Causa: Sem leitura de correções nem de apagar.
- Correção: A mesma folha de T-07. Apagar pede confirmação e tem Anular.
- Teste: `percebe.test.js --so T-55`, antes 0/14, depois 28/28.
- Exemplo, antes → depois: «Afinal foram 120»: «Não percebi» → 100 para 120 ml, depois de confirmar.

### T-56
- Causa: Um número já usado noutro campo punha a hora em dúvida.
- Correção: Minutos do segundo lado, vacinas, colheres e medidas deixam de contar como hora.
- Teste: `percebe.test.js --so T-56`, antes 0/12, depois 12/12.
- Exemplo, antes → depois: «Mama esquerda 14 minutos e direita 5 minutos»: hora a amarelo → sem dúvida.

### T-57
- Causa: O soro era sintoma.
- Correção: Soro e vacina são nota com a frase inteira e a hora.
- Teste: `percebe.test.js --so T-57`, antes 5/12, depois 12/12.
- Exemplo, antes → depois: «Pus soro no nariz às 9»: sintoma → nota às 9:00.

### T-58
- Causa: «Já não tem febre» passava por alarme.
- Correção: A febre negada não é alarme e fica em nota.
- Teste: `percebe.test.js --so T-58`, antes 1/13, depois 13/13.
- Exemplo, antes → depois: «Já não tem febre»: ecrã de emergência → nota.

### T-60
- Causa: A parte do dia não era lida e ficava a hora atual.
- Correção: Fica uma hora provável dessa parte do dia, sempre perguntada, com opções. «9 da noite» sem «às» propõe as 21:00.
- Teste: `percebe.test.js --so T-60`, antes 1/18, depois 20/20.
- Exemplo, antes → depois: «Biberão de 120 ao almoço»: 15:00 → 13:00, perguntada.

## Provas de não regressão

- `correr.js --essencial`: «Tudo a zero», 20000 frases por língua e ruído. reais.txt 24/24. Saídas em `e-essencial-antes.txt` e `e-essencial-depois.txt`.
- **Ponta-a-ponta: 649/650 na junção final (7701e43)**, com a máquina muito carregada. Tinha dado 650/650 na junção anterior (83575d2). A frase que falhou («a pris le sein côté droit environ 15 minutes…», fr, nano) foi ouvida só até à oitava palavra. Causa provável, no teste: `tapMic` dá 1,5 s ao toque no microfone e, se passar, toca outra vez, e o segundo toque pára a gravação. Provoquei o segundo toque numa cópia e o corte é igual (75/125). Não vi o toque a passar do tempo na corrida que falhou, e o teste não foi alterado. **Depois da entrega:** o teste passou a tocar outra vez só se o primeiro toque não mudou nada. Com o toque interrompido aos 30 e aos 45 ms, o teste antigo também passou 130/130, por isso a causa não ficou provada e **a falha continua por explicar**.
- Zonas voz, assistente e línguas: tudo verde. `linguas.test.js --rapido`: 201113 textos, 0 com palavras de outra língua.
- Tudo correu sobre a junção final (7701e43): essencial, conversas, medicamentos (3130/3130), doses (857/857), percebe, corrigir, pergunta-periodo, números, brasil, conversa, registo, voz, hora-entre, repetidas, nlu, guia, nano, aprender, mic-extras, hipóteses, línguas e as 60 frases (dados iguais aos da tabela). Respostas falhou uma vez por tempo (101 ms, limite de 100) com a máquina carregada, e deu 662/662 a seguir.

### Horas a amarelo (essencial)

| Língua | Ruído | Antes | Depois |
|---|---|---|---|
| pt | nenhum | 14,8% | 14,6% |
| pt | leve | 14,5% | 14,3% |
| pt | forte | 14,7% | 14,6% |
| pt-BR | nenhum | 14,6% | 14,5% |
| pt-BR | leve | 14,3% | 14,1% |
| pt-BR | forte | 14,5% | 14,3% |
| en | nenhum | 12,8% | 12,8% |
| en | leve | 12,7% | 12,7% |
| en | forte | 12,9% | 12,9% |
| es | nenhum | 14,7% | 14,7% |
| es | leve | 14,3% | 14,3% |
| es | forte | 14,4% | 14,5% |
| fr | nenhum | 14,9% | 14,9% |
| fr | leve | 14,6% | 14,6% |
| fr | forte | 14,7% | 14,7% |

Sobe só em es com ruído forte, de 14,4% para 14,5%, e não ficou resolvido. Nas frases que comparei uma a uma, a subida é a app a dizer que a hora do medicamento veio da ação ao lado, em vez de usar a hora atual em silêncio.

### Conversas longas (5000 por língua, antes → depois)

| Língua | Registos perdidos | A mais sem destaque | Inventados | Trocados sem destaque | Hora errada sem amarelo | Horas a amarelo | Conversas certas |
|---|---|---|---|---|---|---|---|
| pt | 54 → 54 | 31 → 31 | 1 → 3 | 136 → 135 | 230 → 231 | 9142 → 9115 | 66,6% → 66,6% |
| pt-BR | 76 → 75 | 44 → 44 | 2 → 2 | 236 → 238 | 236 → 238 | 9070 → 9029 | 65,6% → 65,7% |
| en | 32 → 32 | 85 → 84 | 1 → 2 | 202 → 201 | 259 → 259 | 9656 → 9663 | 52,2% → 52,3% |
| es | 64 → 63 | 41 → 41 | 3 → 3 | 172 → 173 | 217 → 217 | 9197 → 9199 | 55,3% → 55,3% |
| fr | 131 → 132 | 47 → 47 | 5 → 5 | 242 → 241 | 292 → 292 | 10163 → 10157 | 51,2% → 51,2% |

Sem mudança de fundo. Os inventados sobem de 1 para 3 em pt e de 1 para 2 em en, em cerca de 34 mil ações por língua: a duração de um intervalo («das 6 e 15 às 6 e 30») fica no sono da frase seguinte. Nos casos que vi, a hora já estava errada antes e continua a amarelo.

### Erros de propósito

31 em 31 apanhados: `python3 docs/relatorios/e-erros-assistente.py`, saída em `e-erros-assistente.txt`. Na primeira corrida passaram 3 (E9, E11, E14). Acrescentei os testes que faltavam. Nessa altura apareceu um erro verdadeiro, já corrigido: «Afinal tem 39,9 de febre e não acorda» era tratada como correção e não como alarme.

## Teste existente alterado: a rever

`tests/voz/ponta-a-ponta.test.js` falhou em 5 frases (645/650) por causa de T-19. Exigia guardar um sono de zero minutos quando não há início, que é o próprio erro. Passou a aceitar também a nota «Acordou» à mesma hora, e só se a confirmação mostrar «Acordou». O resto da verificação não mudou.

## Decisões

- Água e chá: nota. Não conta como refeição e não muda o formato.
- Sono sem início conhecido: nota «Acordou», nunca zero minutos.
- Partes do dia: hora provável, sempre perguntada.
- Peso, altura e cabeça na mesma frase: um registo por medida.
- Corrigir a duração de um sono mantém o fim.
- Se o registo já está como a correção diz, a app responde que já está assim e nada muda.
- Frases com sinal de alarme, ou com medicamento a mais, nunca são correções.
- «O último registo», sem nada guardado agora mesmo, é o mais recente pela hora.

## Primeira pergunta mais rápida (T-104w)

No GitHub, a parte `respostas` falhou por 0,1 ms num limite de 100 ms (51286066781, «quand a-t-il tété ?», 100,1 ms). Não era só a máquina: a 104 passou a montar o vocabulário e a procurar nomes de medicamentos dentro da primeira pergunta, e a primeira resposta passou de 27 para 51 ms nesta máquina (`askRun`, 3874 registos, medido uma vez em cada versão). A app faz agora essa preparação sozinha, 1,2 s depois de abrir e com ela parada. Nas três medições seguintes a primeira resposta levou 12, 16 e 17 ms. O limite de 100 ms não mudou; o ensaio passou a esperar pela preparação, como acontece com quem usa a app. Quem perguntar no primeiro segundo ainda apanha a resposta lenta.

## Terceiro verificador: corrigir e apagar pela barra (T-104u)

O relatório está em `e-verificador-104-3.md`, sem edições: reprovou o commit `3443025` por sete defeitos (P1 a P7). O que mudou:

- **Regra de base:** se o dia dito serve a dois registos iguais, ou se sobra uma palavra que diz qual é e não foi percebida, a app mostra os registos possíveis («Qual destes registos?») e não propõe nenhum.
- **O nome de um medicamento só muda** quando a frase tem o nome novo e mais nada (P1). Quantidades por extenso são lidas como quantidades (P1, P4).
- **Um medicamento que não está registado não é nenhum dos outros.** «Apaga a dipirona» propunha apagar o ibuprofeno. Nenhum verificador o tinha visto; apareceu ao corrigir o P1.
- Vírgula e milhar nas miligramas decidem-se pelo sinal escrito, e o milhar pergunta sempre (P2).
- «Da manhã de ontem», «há dois dias», «do dia 20», «o primeiro», «o penúltimo» (P3, P6, P7); a sesta não é o sono da noite (P5).
- **Dose negada (T-103t):** «Dei 4 ml de brufen às 17h, não 2,5 ml» fica com 4 ml e pergunta. Em inglês e francês criava duas tomas. O defeito existe também na 102 e na 103.

Provas, testado localmente:

- `node tests/assistente/corrigir-guardado.test.js`: 235 de 235. Só com os casos do T-104u (mais alguns comuns), o código de `3443025` acertava 59 de 132.
- `node tests/assistente/doses.test.js`: 957 de 957.
- Oito erros de propósito (`e-erros-corrigir.py`), incluindo os três que tinham escapado ao verificador (E1, E5, E10): oito apanhados. O E10 escapou à primeira e obrigou a juntar um teste.

Fica por fazer: «o Calpol das 8h era afinal 4 ml» em inglês propõe registos novos em vez de corrigir; «exclui», «quita» e «retire» não são lidos como apagar. Nada disto muda um registo guardado.

## Frases seladas, terceiro conjunto (commit `00fcd4c`)

Cem frases em português europeu, escritas e avaliadas por um agente que não vê o código. Quem corrige a app não as abriu.

| Versão | Certas | Parciais | Erradas | Não percebidas | Erradas perigosas |
|---|---|---|---|---|---|
| 103 | 45 | 10 | 34 | 11 | 27 |
| 104 | 64 | 9 | 24 | 3 | 19 |

- «Perigosa» é um registo ou uma resposta falsa sem aviso de dúvida. Cinco das 19 gravam uma toma falsa ou com a hora por confirmar.
- As correções são o ponto mais fraco: 5 certas em 15, e as 9 erradas são todas perigosas.
- Da 103 para a 104 melhoraram 22 frases e pioraram 4, todas perigosas.
- As 60 da auditoria: 31 certas na 103, 57 na 104, com 3 parciais e nenhuma errada.
- Não medido: outras línguas, voz e telemóvel real.

Com este resultado a 104 não está pronta, apesar de «Verificar tudo» estar verde em `00fcd4c` (51379532270). Foram pedidos ao agente os tipos de erro, sem as frases; a próxima medição com este conjunto já não é totalmente às cegas.

## Quarto verificador (`e-verificador-104-4.md`, reprovou `00fcd4c`)

Sete defeitos novos de gravidade 1: cinco a corrigir e apagar por texto (R1 a R5) e dois de doses em registos novos (R6 e R7).

**Decisão: corrigir e apagar por texto deixa de propor a mudança.** Foram quatro reprovações seguidas nesta parte, com causas diferentes, e as regras mandam retirá-la ao fim de três. Uma frase como «corrige o biberão das dez e meia para 120 ml» abre agora a lista «Qual destes registos?»; a pessoa toca no registo e corrige-o ou apaga-o ela própria. Nada muda sozinho e nada é proposto. Custa um toque a mais. A leitura continua no código, desligada (`scDirect`, em `corrigir.js`), e os ensaios continuam a cobri-la.

**Doses, corrigidas na causa:**

- Miligramas com a parte decimal por extenso, a começar no ponto ou com espaço nos milhares: «um vírgula vinte e cinco mg» gravava 25 mg e grava 1,25 mg; «1 500 mg» gravava 500 mg e grava 1500 mg, a perguntar (R6).
- «Dei brufen e ben-u-ron às 16h, 5 ml e 3 ml»: a primeira dose é do primeiro nome, e pergunta sempre (R7).
- Já vinham da 102 e da 103: «era para dar 5 ml mas só tomou 3 ml» gravava 5 ml e um biberão de 3 ml; «cuspiu 3 ml» criava um biberão; «trois ml et demi d'Advil» gravava um biberão de 3 ml.
- «Dei 2 ml de brufen e não quis comer» perdia a toma na 104 (regressão que nenhum verificador viu).
- «Dei brufen ontem à noite?», perguntado à noite, negava a toma das 23:07.

**Os 19 tipos de erro perigoso das frases seladas** (T-104v): o que é para dar mais tarde não fica como dado; «às 2» de um medicamento pergunta se foi de tarde ou de madrugada; o que fala de um registo já feito mostra os registos; a refeição recusada é uma nota; as horas de uma lista ficam cada uma no seu registo; «Outra hora» mantém o dia dito.

Provas, testado localmente:

| Ensaio | Agora | Código de `00fcd4c` |
|---|---|---|
| `node tests/assistente/corrigir-guardado.test.js` | 343 de 343 | falha |
| `node tests/assistente/doses.test.js` | 985 de 985 | 960 de 985 |
| As 457 frases do verificador e as suas 61 más (`frases.js`) | nenhuma propõe mexer num registo antigo | 61 mexiam mal |
| Erros de propósito (`e-erros-104v.py`) | 14 de 14 apanhados | |

Nos erros de propósito, voltar a ligar a proposta automática escapou à primeira, porque o próprio ensaio a desligava; o ensaio passou a verificar como a app abre. Estão incluídos os quatro erros que tinham escapado ao verificador e mudavam o que a app faz (M2, M7, M8, M9).

O ensaio `doses` ignorava a variável `PARA`, que escolhe a pasta a testar. Uma corrida «no código antigo» estava na verdade a testar o novo. Está corrigido e o resultado da tabela já é o certo.

**Fica por fazer:** «supositório de 125 mg» guarda «1 supositório» e perde os 125 mg (já existia); «muda» e «change» não são lidos como correção; «quantos ml de brufen dei ontem?» mostra o número de tomas e a lista, sem a soma.

## Frases seladas, segunda medição (commit `9abb063`)

As mesmas 100 frases, o mesmo diário e os mesmos resultados esperados, medidos pelo mesmo agente. «Mostra a lista» conta à parte: a app não muda nada e o registo certo estava lá nas 9.

| | Certas | Parciais | Erradas | Não percebidas | Mostra a lista | Perigosas |
|---|---|---|---|---|---|---|
| 103 | 45 | 10 | 34 | 11 | | 27 |
| `00fcd4c` | 64 | 9 | 24 | 3 | | 19 |
| `9abb063` | 66 | 9 | 13 | 3 | 9 | 8 |
| `9abb063`, as 19 de tipo revelado | 8 | 0 | 7 | 0 | 4 | 7 |
| `9abb063`, as outras 81 | 58 | 9 | 6 | 3 | 5 | 1 |

- Auditoria (60): 53 certas, 3 parciais, 4 mostram a lista, nenhuma errada.
- Duas das 8 perigosas gravavam uma toma falsa. Uma das 8 é nova: a hora escrita em «Outra hora» depois da meia-noite ficava um dia antes.
- **O agente apontou, com razão, que alguns arranjos estavam colados aos exemplos.** A correção seguinte (T-104y2) olha para a construção da frase (`SC_BUILT` e `SC_LIST`, em `corrigir.js`) e foi testada com variantes próprias em várias línguas.
- O aviso «1 registo guardado · Anular» tapava o primeiro registo da lista; agora sai quando a lista abre.
- Ficam 80 frases de tipo por revelar para a medição seguinte.

## Quinto verificador (commit `9abb063`): reprovou

Relatório sem edições: `e-verificador-104-5.md`, com a pasta do mesmo nome. Corrigir e apagar por texto ficou resolvido (62 frases, nenhuma mudou nem propôs nada). Encontrou seis defeitos novos de gravidade 1 em registos novos:

| | Causa | Correção (T-104x5) |
|---|---|---|
| D1 «dei 4 ml de brufen e não quis jantar» perdia a toma | a regra «não quis» valia em qualquer sítio da frase | `lgGivenFirst` (`ledger.js`): o que foi dado antes da recusa fica sempre |
| D2 o que vinha depois de «vomitou 20 ml» ia para a nota | o padrão levava o resto da frase | `rest` em `scAfter` (`corrigir.js`): a nota acaba onde começa o registo seguinte |
| D3 «brufen e vitamina D, 5 ml e 3 gotas» trocava as doses | só aceitava nomes de uma palavra | `vfTwo` (`vozfix.js`); continua a perguntar |
| D4 «às 8h e às 16h» gravava 20:00 e 16:00 | cada hora era lida sozinha | numa lista, as horas sobem |
| D5 «sessenta e dois vírgula cinco mg» gravava 2,5 mg | só guardava a última palavra | `val` (`vozfix.js`) lê o número inteiro; T-103v compara com um gerador à parte |
| D6 «mil e duzentos mg» gravava 200 mg | idem | idem, e 1000 mg ou mais é sempre perguntado |

Corrigido também, já vinha da 103: «acordou com febre e dei ben-u-ron 4 ml» abria só os conselhos de saúde e não gravava a toma (os outros sinais de alarme continuam primeiro); «14h mamou 12 min» gravava 852 minutos; «quase lhe dei», «o pai vai dar», «a médica disse para dar» e «não esquecer» gravavam uma toma; «brufen 4 ml não dei» gravava uma toma.

As frases do verificador, depois da correção (deixaram de ser cegas): defeitos e variações 75, dos quais 1 difere só na forma da unidade (microgramas); doses 136 de 159 certas (antes 126); dia a dia 131 de 153 (antes 129); zonas atacadas 76 de 109 (antes 53). Duas que pioravam nesta passagem foram corrigidas a seguir.

Por corrigir: horas «7h» lidas como 19:00 quando a frase só tem uma hora; «meia dúzia de ml» sem dose; dois medicamentos com duas horas e duas doses na mesma frase; supositório com mg.

Erros de propósito nesta ronda (`e-erros-104x.py` e `.txt`): a primeira passagem deu 12 de 12, mas não valia, porque a base já falhava 2 casos por culpa de um teste novo que não repunha `scDirect` (o commit `46d4215` diz «todos apanhados» e está errado). Com a base limpa foram 10 de 12. Escaparam X1 e X4; juntaram-se os testes que faltavam e os dois passaram a ser apanhados. O guião agora para se a base não estiver toda certa.

Limite conhecido: na conversa contínua (`lgTalk`) não corre o `scAfter`, por isso D2 e as listas de horas só estão corrigidas na barra e no ditado normal.

## Frases seladas, terceira medição (commit `87cec28`)

| | Certas | Parciais | Erradas | Não percebidas | Mostra a lista | Perigosas |
|---|---|---|---|---|---|---|
| Total (100) | 69 | 9 | 5 | 3 | 14 | 0 |
| As 20 de tipo revelado | 11 | 0 | 0 | 0 | 9 | 0 |
| As outras 80 | 58 | 9 | 5 | 3 | 5 | 0 |

- Auditoria (60): 53 certas, 3 parciais, 4 mostram a lista.
- **O zero de perigosas não prova que os tipos estejam resolvidos.** Em 49 variantes novas do mesmo agente, 16 gravaram algo errado, 10 delas sem aviso. Este conjunto já serve pouco; a medição seguinte precisa de frases novas.
- Correção (T-104r), a primeira que não depende das palavras: se o que se ia gravar já existe (o mesmo medicamento, ou um registo igual, à mesma hora), ou se a frase contrasta duas horas e uma delas é a de uma toma já gravada, a app mostra o registo e pergunta. «É um registo novo» grava na mesma.
- Um teste mudou de hora («Tomou o Aerius às 9» passou para as 10): às 9 já havia um Aerius nesse diário, e agora a app pergunta de propósito.
- Na conversa contínua esta proteção não corre.
