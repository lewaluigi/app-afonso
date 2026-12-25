# Verificador independente da 104, quinta ronda

Verificado: 9abb063 (`web-beta/`) contra a 103 e, nas frases dos defeitos, a 102. Chromium, Europe/Lisbon, relógio fixo em 22/12/2026 às 20:00 (terça-feira), dados inventados, pedidos para fora bloqueados. A app não foi alterada. Guiões, frases e saídas em `docs/relatorios/e-verificador-104-5/`.

## Veredicto: REPROVADA

Seis defeitos novos de gravidade 1, todos em registos novos. Em todos, a 103 fazia melhor ou perguntava.

| | Frase | Esperado | Obtido na 104 | 103 |
|---|---|---|---|---|
| D1 | «dei 4 ml de brufen e não quis jantar» | Brufen 4 ml | só uma **nota**: a toma perde-se | Brufen 4 ml |
| D2 | «às 16h bebeu 120 ml e vomitou 20 ml, às 17h dei 5 ml de brufen» | biberão e Brufen 5 ml às 17:00 | biberão e uma nota com o resto: a toma perde-se | Brufen 5 ml às 17:00 (e um biberão de 20 ml a mais) |
| D3 | «brufen e vitamina D às 14h, 5 ml e 3 gotas» | Brufen 5 ml, vitamina D 3 gotas, às 14:00 | Brufen sem dose às **20:00**, vitamina D **5 ml** | um registo «Brufen vitamina D» de 5 ml às 14:00 |
| D4 | «dei brufen 5 ml às 8h e às 16h» | 08:00 e 16:00 | **20:00** e 16:00, sem perguntar | um registo às 20:00, mas pergunta «Foi às 20:00?» |
| D5 | «dei sessenta e dois vírgula cinco mg de paracetamol» | 62,5 mg | **2,5 mg**, só pergunta a hora | sem dose, pergunta a hora |
| D6 | «paracetamol mil e duzentos miligramas» | 1200 mg | **200 mg**, sem perguntar | sem dose, pergunta a hora |

Corrigir e apagar por texto está resolvido: em 62 frases nada mudou e nada foi proposto. Números, PDF, Saúde, dados e volta à 102 passaram.

## Contagem

| Ensaio (comando) | 104 | 103 |
|---|---|---|
| Doses, 159 frases naturais escritas antes de ver resultados (`corre.sh r-doses doses.txt 104,103`) | 126 certas, 33 a ver | 62 certas |
| Dia a dia, 153 frases, idem (`corre.sh r-diario diario.txt 104,103`) | 129 certas, 24 a ver | 113 certas |
| As mesmas 312 por voz (`VOZ=1 corre.sh ...`) | 126 e 129, iguais às escritas | 62 e 113 |
| 109 frases para atacar as zonas mudadas, escritas depois de ler o código (`zonas.txt`) | 53 certas | 42 certas |
| Variações dos defeitos, 35 + 20 + 20 (`g1.txt`, `v-mg.txt`, `g2.txt`) | 7, 3 e 4 certas | 8, 2 e 14 certas |
| Corrigir e apagar, 62 frases (`node corr.js 104 corr.txt`) | 0 mudaram, 0 propostas; 48 com o registo certo na lista, 1 com a lista sem ele, 13 lidas como registo novo | 57 lidas como registo novo, 5 outras |
| Botões da lista e de «Ainda não foi dado?» (`node fluxos.js`) | 31 certos, 3 falhas, que a 103 já tinha (ver «Já existia») | não se aplica |
| Perguntas, 76, guião da ronda anterior (`perguntas.js 104,103`) | 7 a ver, 0 respondem sobre outro medicamento | 54 a ver, 7 respondem sobre outro |

Nas 159 frases de doses escritas às cegas, 7 mostram D1, D3, D4 ou D5. Nessas e nas do dia a dia, só 4 ficaram piores do que na 103: uma de D1, duas de «próxima dose» (es, fr) e «enganei a fome». Zero erros de JavaScript em 817 leituras da 104.

## Defeitos novos de gravidade 1

Para repetir: escrever a frase na barra, Enter, e carregar sempre no botão principal até a folha fechar.

**D1. Uma toma dada vira nota se a frase disser que o bebé não quis outra coisa.** O mais provável e o mais perigoso: a toma não aparece em «quando dei», e pode ser repetida.
Perdem-se: «e não quis jantar», «lanchar», «almoçar», «ir dormir», «mas não quis água», «tomou 4 ml de brufen e não quis mais nada», «le di 4 ml de Dalsy y no quiso cenar», «a las 17h le di 3 ml de Apiretal y no quiso merendar», «j'ai donné 4 ml de Doliprane et il n'a pas voulu dîner». A folha mostra «Nota» e não avisa. Com «comer», «mamar», «a sopa» fica certo, e em inglês também. A 103 grava a toma com a dose certa em todas estas.
Causa: `ledger.js`, linha 1364. A regra da dose negada procura «nao quis», «no quiso» ou «n'a pas voulu» em qualquer sítio da frase com um medicamento. `scAfter` só salva uma lista curta de verbos (`SC_AFTER.then`). Já estava em 00fcd4c; não está em f72eac4 (103).

**D2. Depois de «cuspiu», «bolsou» ou «vomitou N ml», tudo o que vem a seguir vai para a nota.**
Perdem-se: «às 16h brufen 5 ml e cuspiu 2 ml, às 18h ben-u-ron 3 ml» (perde o Ben-u-ron); «drank 100 ml and spat up 10 ml, gave him 3 ml of Calpol»; «bebeu 100 ml e vomitou 30 ml, depois bebeu mais 60 ml» (perde 60 ml); «bebeu 120 ml e bolsou 10 ml, fralda com cocó às 19h»; «bebeu 100 ml e bolsou uns 10 ml, dormiu das 17h às 18h30»; igual em es e fr.
Causa: em `scAfter`, o padrão do cuspir acaba em `.*$` e o resto não volta a ser lido.
Do mesmo género, com o que é para dar mais tarde: «dei 4 ml de brufen às 14h e tenho de dar outra vez às 22h, fralda com xixi às 15h» perde a fralda (a 103 grava as duas coisas).

**D3. Dois medicamentos e duas doses, quando um nome tem duas palavras («vitamina D»).** A dose do primeiro passa para o segundo.
«às 15h dei brufen e vitamina D, 3 ml e 2 gotas»: Brufen sem dose e vitamina D 3 ml. «dei vitamina D e brufen, 2 gotas e 4 ml»: **Brufen 2 gotas**. «vitamina D e ferro, 2 gotas e 0,6 ml»: Ferro 2 gotas. Igual em en, es e fr; em pt-BR já era assim na 103. Se a hora vier a seguir aos nomes, o primeiro perde-a e fica agora. A folha diz «1 parte ficou por perceber: «2»», mas não pergunta a dose. A 103, na maioria destas frases, juntava os dois nomes e perguntava «Foi 3 ml?».
Causa: `vfTwo` (`vozfix.js`) só aceita nomes de uma palavra. «brufen e ben-u-ron às 14h e às 16h, 5 ml e 3 ml» também falha: cinco registos.

**D4. Duas horas para o mesmo medicamento: a primeira muda 12 horas, sem perguntar.**
«amoxicilina 5 ml às 8h e às 16h» grava 20:00 e 16:00; «dei 4 ml de brufen às 7h e às 15h» grava 19:00 e 15:00; «ben-u-ron 3 ml às 6h, às 12h e às 18h» grava duas às 18:00; pt-BR «às 7h e às 19h» grava duas às 19:00. Igual em es e fr, e em «at 8:00 and 14:00». Com «8am and 4pm» fica certo. As horas veem-se na folha, mas nada pergunta. Ler «8h» como 20:00 já vinha da 103; o que é novo é perder a pergunta. Também em fraldas, em es: «caca a las 8h, pis a las 10h» grava cocó às 20:00.
A ordem dita (8 antes de 16) chega para decidir.

**D5. Miligramas por extenso com dezenas e unidades: só fica a última palavra.**
37,5 fica 7,5; 22,5 fica 2,5; 187,5 fica 7,5; 125,5 fica 5,5; vitamina D 37,5 mcg fica 7,5. Igual em pt-BR, en («sixty two point five»), es e fr («trente-sept virgule cinq»). «Trezentos e doze vírgula cinco», «62,5 mg» em algarismos e ml por extenso ficam certos.
Causa: `vfMg` só guarda uma palavra antes de «vírgula». É o R6 da ronda anterior, resolvido para «um vírgula vinte e cinco» mas não para estes.

**D6. «Mil e» desaparece dos miligramas.** «dei mil e quinhentos mg de paracetamol» grava 500 mg; «mil e duzentos» grava 200; «mil quinientos» e «one thousand five hundred» gravam 500. Improvável num bebé. Em quase todas o nome fica «Paracetamol mil», o que dá uma pista.

## Gravidade 2, novos

- **Uma toma dada sem verbo e algo a seguir abre «Ainda não foi dado?»**: «ben-u-ron 3 ml às 18h, agora vou dar banho», «brufen 5 ml às 16h, amanhã vai ao médico», «brufen 5 ml às 16h, tem de tomar de 8 em 8 horas», «ben-u-ron 3 ml às 18h, vamos dar jantar», «Dalsy 5 ml a las 14h, próxima dosis a las 22h», «Doliprane 5 ml à 14h, prochaine dose à 20h». A 103 gravava bem. O botão principal é «Guardar como nota»: quem carregar sem ler perde a toma. «Já foi dado» grava bem (7 em 7).
- «dei 5 ml de brufen e só dei 3 ml de ben-u-ron» junta os dois num «Brufen Ben-u-ron» de 3 ml. Pergunta a dose, mas a do Brufen perde-se. A 103 acertava. Igual em en, es e com amoxicilina.
- «18 125 mg de ben-u-ron» lê 18125 mg e «tinha 38 120 mg» lê 38120 mg (pergunta a dose; na 103 ficava sem dose). «era para dar 5 ml de brufen às 14h mas só dei 3 ml às 16h» fica às 14:00 (pergunta a hora).

## Gravidade 3, novos

- «a consulta já está marcada para dia 5» e «enganei a fome dele com 100 ml de leite» abrem a lista em vez de gravar. «É um registo novo» continua lá.
- «troquei os medicamentos, o das 19h10 era ben-u-ron»: a lista só tem os Ben-u-ron, falta o das 19:10.
- Depois de abrir pela lista e corrigir, não há «Anular» (o ecrã de edição nunca teve). Depois de apagar há, e funciona.

## Já existia na 103 (não conta para o veredicto)

- **Gravidade 1**: «14h mamou 12 min à esquerda, 14h15 fralda com xixi» grava uma mamada de **852 minutos**. «durmió de 14h a 15h» grava das 06:00 às 20:00. «mama às 7h15» e «extração às 7h» ficam às 19. «ontem à noite, às dez e meia, brufen 4 ml» fica hoje às 20:00. «a médica disse para dar 5 ml de brufen de 8 em 8 horas», «quase lhe dei 5 ml...» e «o pai vai dar 5 ml de brufen às 21h» criam uma toma. «preparei 5 ml de brufen e dei só 4 ml» grava 5 ml e um biberão de 4. pt-BR: «era pra dar 5 ml... ele só tomou 3 ml» idem; «dei Alivium 2,5 ml» grava um biberão.
- «anula o brufen, ele cuspiu tudo», «registei mal o brufen, foi às 18h40» e «muda a hora do ben-u-ron para as 10h45» criam uma toma de Brufen ou de Ben-u-ron. «exclui o Alivium das 13h40» não é percebido, nem para apagar. As 13 frases de corrigir lidas como registo novo na 104 também o são na 103.
- «biberões: 100 às 8h, 120 às 12h e 130 às 16h» e «cocó às 9h e xixi às 13h» gravam só um registo (com pergunta).
- Chile, dia da mudança da hora: 8 diferenças em 3922.

## O que ficou certo

| Área | Comando | Saída |
|---|---|---|
| Períodos, resumo, PDF, assistente | `node numeros.js 24 771204` | 24 conjuntos, 3922 comparações, 8 diferenças, todas do Chile |
| Medicação, PDF, Saúde, cinco línguas | `node saude.js` (não usa semente) | 5595 verificações, 0 falhas |
| 102 e 103 para a 104, volta à 102, outra vez 104 | `node dados.js 102,103` | 940 a 944 registos, 0 em falta, 0 mudados, 0 erros |
| Atualização a meio | `node meio.js 10 771204` | 1.ª abertura boa 10, 2.ª boa 10, más 0; numa mistura houve um erro ao andar pela app na 1.ª («pdDayAdd is not defined»), que passou na 2.ª |
| Lista: abrir, corrigir e recarregar (4 línguas); apagar e Anular (4 línguas); cancelar; por voz | `node fluxos.js` | certos |

Também certos: «só tomou 3 ml» com medicamento e com leite (exceto pt-BR com «ele»), «brufen e ben-u-ron às 17h, 5 ml e 4 ml», «às 2» e «às 4» perguntam, «foi a segunda toma» não é segunda-feira, «isto foi no domingo», «ontem à noite» nas perguntas, «1 500 mg», «,75 mg».

«É um registo novo» grava o registo novo e não mexe nos antigos (4 frases). Numa delas a leitura já era má na 103: «O biberão das 18h foi de 120 ml» grava 120 ml às 20:00 e outro de **18 ml**.

## Erros de propósito

14 erros novos, um de cada vez, numa cópia (`python3 erros.py <cópia>`), com 4 testes: corrigir-guardado, doses, medicamentos, percebe. Sem erros passam os quatro (343/343, 985/985, 3130/3130, 418/418). Apanhados 10, passaram 4. O teste `respostas` falha sozinho porque precisa de um servidor que não abri: não conta, e em `r-erros.txt` o «APANHADO» que só cita `respostas` é um que passou.

| Erro | Resultado |
|---|---|
| N2 «cuspiu 3 ml» deixa de perguntar a dose | **passou** |
| N10 «mas foi ontem» deixa de mudar o dia | **passou** |
| N13 «Guardar como nota» diz que guardou e não guarda nada | **passou** |
| N15 «daqui a 8 horas dou outra vez»: a nota perde-se | **passou** |
| N5, N6, N7, N18 (doses); N9, N11, N16, N17, N19, N20 (corrigir-guardado) | apanhados |

N2, N10 e N15 mudam mesmo o que a app faz (`mutefeito.py`). N13 não medi na app: o erro tira a gravação da nota.

## Não testado

- Android real, APK, microfone, mãos livres (`lgTalk`), Gemini Nano, leitura em voz alta. «Por voz» foi `lgSubmit(texto, true)`.
- Dois telemóveis ligados, cópias cifradas, ligação para o pediatra, dados da 101, unidades imperiais, aspeto visual.
- Outras horas do dia: tudo às 20:00. D4 depende da hora a que se escreve.
- Lista com muitos registos ou registos com mais de 7 dias.
- As restantes partes de `tools/verificar.js`, e se os erros de propósito são apanhados por outros testes.
- Com a 102 só comparei `g1.txt` e `g3.txt` (iguais à 103).

## Repetir

Em `docs/relatorios/e-verificador-104-5/`: `NODE_PATH=/opt/node-tools/node_modules V104=<104>/web-beta V103=<103>/web-beta V102=<102>/web node correr.js 104,103 g2.txt` (e `doses`, `diario`, `zonas`, `g1`, `g3`, `v-mg`; `VOZ=1` por voz; `FILTRO=<texto>` para uma frase). Saídas nos `r-*.txt`; `python3 ler.py r-doses 300` mostra só as que não ficaram certas. `escritas-em.txt` tem a hora e o resumo SHA-256 das duas listas escritas às cegas.
