# Verificador independente da 104, quarta ronda

Verificado: 00fcd4c (`web-beta/`) contra a 103 e a 102. Chromium, Europe/Lisbon, relógio fixo em 22/12/2026 às 20:00 (terça-feira), dados inventados, pedidos para fora bloqueados. A app não foi alterada. Guiões, frases e resultados em `docs/relatorios/e-verificador-104-4/`.

## Veredicto: REPROVADA

Há sete defeitos novos de gravidade 1. Os cinco primeiros são da barra (corrigir e apagar); os dois últimos são de doses em registos novos.

1. **R1**: «corrige o biberão das dez e meia para 120 ml» muda o das **18:15**. A hora dita por palavras, com minutos, é ignorada.
2. **R2**: «corrige o biberão de 140 para 120» muda o de **90 ml**. O valor antigo dito na frase é ignorado.
3. **R3**: «corrige o ben-u-ron, foi 1 ml a menos» grava **1 ml** em vez de 3 ml.
4. **R4**: «efface la nuit dernière» propõe apagar a **toma de Advil**; «apaga o sono da última noite» propõe a sesta da tarde.
5. **R5**: «apaga o brufen do almoço» propõe o das **19:10**.
6. **R6**: «dei um vírgula vinte e cinco mg» grava **25 mg**, «zero vírgula cinco mg» grava **5 mg**, «1 500 mg» grava **500 mg**, sem perguntar pela dose.
7. **R7**: «dei brufen e ben-u-ron às 16h, 5 ml e 3 ml» grava o Brufen sem dose e **duas** tomas de Ben-u-ron, de 5 e de 3 ml. Na 103 e na 102 ficava certo.

Em R1 a R5 o botão principal faz o errado. A folha mostra o registo que vai mudar, mas não avisa que não percebeu parte da frase; há «É outro registo?» e «Anular». Nas 61 frases em que a 104 mexe mal num registo antigo, a 103 e a 102 não mexem em nenhum: criam um registo a mais ou dizem que não percebem.

Os casos P1 a P7 da ronda anterior ficaram certos (`g1.json`: 68 frases, 6 fora do esperado, nenhuma por causa desses defeitos). Números, PDF, Saúde, dados e volta à 102 passaram.

## Contagem

| Ensaio | Resultado na 104 |
|---|---|
| Barra, 457 frases (13 já existiam nos testes ou relatórios) | 237 certas; 100 sem mudar nada (perguntou, ou não percebeu); 59 criaram um registo a mais ou errado; **61 propõem mexer num registo antigo errado ou com valor errado** |
| Doses em registos novos, 195 frases, nenhuma repetida | 127 certas; 14 sem dose gravada ou com pergunta; 54 assinaladas, incluindo 2 que afinal estão certas («0,500 mg» e «0,750 mg» gravados assim) (ver R6, R7 e «Já existia») |
| Perguntas, 76 | 0 responderam sobre outro medicamento; 13 não deram o que esperava (ver gravidade 2 e 3) |

Muitas frases da segunda leva foram escritas para atacar o que falhou na primeira, por isso as proporções não medem o uso normal. Na primeira leva (306 frases naturais, escritas antes de ver resultados) foram 13 em 306. Das 59 que criaram um registo a mais, 58 também criam um na 103.

## Defeitos novos de gravidade 1

O diário dos exemplos é `rico`, em `frases.js`: vários medicamentos, três tomas de Brufen, quatro biberões, dois peitos, sestas e noite no mesmo dia.

**R1. Hora por palavras, com minutos: muda o registo mais recente.** Provável em frases ditadas ou escritas por extenso.
Passos: biberões às 10:30 (130 ml), 14:20 (140 ml) e 18:15 (90 ml). «corrige o biberão das dez e meia para 120 ml», Enter, «Corrigir».
Esperado: o das 10:30 com 120 ml, ou uma pergunta. Obtido: o das 18:15 passa de 90 para 120 ml.
Igual nas cinco línguas: «das duas e vinte», «das sete menos um quarto», «half past ten», «ten thirty», «twenty past two», «las diez y media», «dix heures et demie»; e na temperatura («das oito e dez para 38,1» muda 37,2 das 19:00). O pior: «errei, a mamadeira das duas e vinte foi 120» grava **20 ml** no das 18:15. A apagar, a mesma hora por palavras acerta. Com «10h30» e «das oito da noite» acerta.
Do mesmo género, mas ambígua: «apaga o brufen das 8 de ontem», com um às 08:00 e outro às 20:00, propõe o das 20:00 sem mostrar o outro.
Causa provável: em `scWhich` (`corrigir.js`), o padrão `H` não aceita «10 e meia» nem «2 e 20»; como a hora não é reconhecida, desaparece em silêncio.

**R2. «De X para Y» ignora o X.** Provável: é a forma mais direta de corrigir.
Passos: o mesmo diário. «corrige o biberão de 140 para 120», Enter, «Corrigir».
Esperado: o de 140 ml com 120 ml. Obtido: o de 90 ml (18:15) passa a 120 ml.
Igual nas cinco línguas, em «correct the 140 ml bottle to 120 ml», em «correct the Nurofen from 2.5 ml to 3.5 ml» (muda o de 3 ml) e em «corrige a temperatura de 38,4 para 38,1» (muda o 37,2). «Corrige o brufen de 2,5 para 3 ml» responde «Já está assim», o que não é verdade.
Causa provável: o ramo `val` de `scRead` guarda «biberão de 140» como assunto e ninguém verifica o número que lá ficou.

**R3. «A menos» vira o valor.** Menos provável, mas dá uma dose errada no registo certo.
«corrige o ben-u-ron, foi 1 ml a menos», com 4 ml: esperado 3 ml ou pergunta; obtido **1 ml**. «Corrige o último biberão, bebeu menos 10 ml», com 90: **10 ml**. Igual nas cinco línguas no biberão, e em pt, es e fr no medicamento. «Correct the last bottle, she left 20 ml» grava 20 ml. «Mais 1 ml» diz que não sabe, o que é aceitável.

**R4. A noite de sono dita de outra forma.** Provável em francês.
«efface la nuit dernière», «supprime la dernière nuit» e «borra la última noche» propõem apagar a **última toma de medicamento** (Advil ou Dalsy das 19:10). «Apaga o sono da última noite» propõe a sesta das 15:00. «Corrige la nuit, elle s'est endormie à 22h» estica a sesta das 15:00 para 22:00 da véspera até às 16:20 (18 h 20 min), e «corrige la nuit, réveil à 7h» também muda a sesta. Em português «apaga a noite passada», em espanhol «borra la noche pasada» e em inglês «delete last night» não mexem em nada errado.
Causa provável: `Q.last` consome «dernière» ou «última» e o que sobra não tem tipo de registo; `scNaps` não conhece «nuit» sozinha.

**R5. Refeições como hora do dia.** Provável.
«apaga o brufen do almoço», «apaga o brufen da hora de almoço», «apaga o biberão do lanche», «borra el Dalsy del mediodía», «del desayuno», «supprime l'Advil de midi», «du petit-déjeuner» e «le biberon du goûter» propõem apagar o registo **mais recente** (19:10 ou 18:15). A corrigir: «corrige o biberão da hora do lanche para 100 ml», «corrige l'Advil de midi à 3,5 ml», «corrige el Dalsy del mediodía a 3,5 ml». «Do meio-dia» em português pergunta qual, e em inglês diz que não encontra: é o comportamento certo.
Causa provável: `scVague` não tem almoço, lanche, jantar, midi, mediodía, goûter; a palavra desconhecida não trava a proposta.

**R6. Miligramas com decimais por extenso, a começar por ponto, ou com espaço nos milhares.** Raro ao teclado, provável se o ditado escrever os números por extenso. É até 1000 vezes a dose.
Passos: sem registos, «Dei um vírgula vinte e cinco mg de prednisolona às 16h», Enter, confirmar, Guardar. Esperado: 1,25 mg ou pergunta. Obtido: «Vírgula prednisolona», **25 mg**, sem pergunta sobre a dose.

| Dito | Gravado |
|---|---|
| «zero vírgula cinco mg» (pt, es, en «zero point five», fr) | 5 mg |
| «um vírgula cinco mg» | 5 mg |
| «uno coma veinticinco mg», «un virgule vingt-cinq mg» | 25 mg |
| «.625 mg», «.125 mg», «,25 mg» | 625 mg, 125 mg, 25 mg |
| «1 500 mg», «1 000 mg» | 500 mg, «000 mg» |

Na 103 e na 102 estas frases não guardam dose nenhuma. Em mililitros ficam certas. «Dois vírgula cinco mg» fica certo.
Causa provável: em `ledger.js`, `LG_MG` só exclui um algarismo ou `p` imediatamente antes, e aceita o que sobra depois de «vírgula», de «.» ou do espaço dos milhares; a 104 passou a gravar os miligramas.

**R7. Dois medicamentos e depois as duas doses.** Provável: é uma forma natural de o dizer.
Passos: sem registos, «Dei brufen e ben-u-ron às 16h, 5 ml e 3 ml», Enter, «Guardar 3 registos», recarregar.
Esperado: Brufen 5 ml e Ben-u-ron 3 ml, como na 103 e na 102. Obtido: Brufen sem dose, Ben-u-ron 5 ml e Ben-u-ron 3 ml, sem pergunta sobre a dose. A dose de um medicamento fica no outro, que aparece dado duas vezes.
Igual nas cinco línguas, com ou sem hora (`d4.txt`: 10 de 11 frases erradas na 104, 10 de 11 certas na 103 e na 102). Já estava em 3443025; a ronda anterior não o viu. Causa não confirmada. Com cada dose junto do seu nome fica certo.

## Gravidade 2

- **«Já está assim» quando não está**: «enganei-me, o ben-u-ron foi quatro e meio» (com 4 ml), «corrige o último brufen para o dobro» em es e fr, «correct the Nurofen to a single ml» (com 5 ml). A pessoa fica convencida de que está certo. Novo.
- **«Dei brufen ontem à noite?»** responde «Num destes períodos ainda não havia registos», com Brufen ontem às 23:07; «Did I give Nurofen last night?» e «¿Le di Dalsy anoche?» respondem pela noite de **hoje** («sem registos neste período») e mostram a última toma, das 15:23. Pode levar a repetir uma dose. A 103 também não respondia bem (mostrava «4 · 0» ou nada), mas a frase que nega é nova.
- **Dois medicamentos na mesma ordem**: «apaga o brufen e o ben-u-ron» só apaga um; «corrige o ben-u-ron e o brufen para 5 ml» só muda o Brufen. A folha mostra um só, sem dizer que falta o outro. Novo. Igual em en, es, fr a apagar.
- «Quelle était la température la plus haute des 7 derniers jours ?» responde por hoje (37,3) em vez de 39,1. Com «sur les 7 derniers jours» acerta. A 103 perguntava. Novo.
- «Pus um supositório de paracetamol de 125 mg» guarda «1 supositório» e perde os 125 mg. Já existia.
- Atualização a meio: 1 mistura em 10 deu «pdDayAdd is not defined» ao andar pela app na primeira abertura; abriu bem nas duas vezes e nenhum registo mudou.

## Gravidade 3

- «Quantos ml de brufen dei ontem?» mostra «3» em grande (o número de tomas) e a lista, sem os 9 ml. Melhor do que a 103, que respondia com o leite.
- «Corrige o brufen para meio ml» e «não eram cinco ml, eram quatro» dizem que não sabem.
- «Segundo biberão de hoje» pergunta qual (a corrigir) ou diz que não encontra (a apagar).

## Já existia na 103 e na 102 (não conta para o veredicto)

- **Gravidade 1**: «Era para dar 5 ml de brufen mas só tomou 3 ml» grava 5 ml de medicamento e um biberão de 3 ml (cinco línguas); «dei 5 ml de brufen e cuspiu 3 ml» também cria o biberão. «J'ai donné trois ml et demi d'Advil» grava um biberão de 3 ml e Advil sem dose (com Doliprane fica certo). «Dei brufen, sem ser os 7,5 ml do costume» cria duas tomas.
- «Muda», «change», «fix», «move», «corrija», «exclui» não são lidas como correção e criam um medicamento com o nome «Muda o Brufen para». Em «change this morning's Nurofen to two and a half ml» fica 0.5 ml.
- «Não mudes o ben-u-ron», «don't change the Calpol», «não quero apagar o brufen das 13h40», «no cambies el biberón» propõem um registo novo.
- «A fralda das 17h30 foi só xixi», «a sesta da tarde acabou às 17h»: registo a mais, sem perguntar.
- Chile, dia aberto com «‹» antes da mudança da hora: contas de 01:00 a 01:00.

## O que ficou certo

| Área | Comando | Saída |
|---|---|---|
| Períodos, resumo, PDF, assistente | `node numeros.js 24 551203` | 24 conjuntos, 3896 comparações, 7 diferenças, todas do Chile |
| O mesmo, outra semente | `node numeros.js 40 90417` | interrompido pelo meu limite de tempo ao 32.º conjunto; todas as diferenças até aí são do Chile |
| Medicação, PDF, Saúde, cinco línguas | `node saude.js` (não usa semente) | 5595 verificações, 0 falhas |
| Dados da 102 e da 103 para a 104, volta à 102 e outra vez 104 | `node dados.js 102,103` | 940 a 944 registos, 0 em falta, 0 mudados, 0 erros |
| Atualização a meio | `node meio.js 10 90417` | 1.ª abertura boa 10, 2.ª boa 10, más 0 |
| Doses negadas («5 ml e não 3», «não foram 3, foram 5») | `node doses.js 104 d.txt` | nenhuma ficou com a dose negada, nas cinco línguas; a exceção é «5 ml of Nurofen, not the 3 ml Calpol», que cria também um «Not Calpol» de 3 ml, como na 103 |
| Dois medicamentos, medicamento e leite, com a dose junto do nome | `d.txt`, `d2.txt` | certos, exceto «dois e meio de brufen» sem unidade, que fica sem dose |
| Medicamento sem registo (corrigir, apagar, perguntar) | frases e perguntas | nunca caiu noutro medicamento |

Também ficaram certos: «de ontem», «de há 2 dias», «de domingo», «o primeiro de ontem», «o penúltimo», manhã de ontem, doses por extenso em ml ao corrigir («doze ml e meio», «um vírgula vinte e cinco»).

## Erros de propósito

12 erros novos, um de cada vez, numa cópia (`SAIDA=<pasta> python3 erros.py <cópia>`), só nas zonas mudadas. Sem erros, as 6 partes corridas passam. Apanhados 6, passaram 6.

| Erro | Resultado |
|---|---|
| M1 «há dois dias» lido como ontem | apanhado por corrigir-guardado |
| M2 «1.250 mg» deixa de ser perguntado | **passou** |
| M3 «o penúltimo» corrige o último | apanhado por corrigir-guardado |
| M4 a sesta volta a poder ser o sono da noite | apanhado por corrigir-guardado |
| M5 apagar na dúvida deixa de perguntar qual | apanhado por corrigir-guardado |
| M6 en e fr: a dose negada sai sem perguntar | apanhado por doses |
| M7 corrigir «o primeiro de ontem» muda o último | **passou** |
| M8 apagar «o primeiro de ontem» apaga o último | **passou** |
| M9 «mais leite do que ontem» volta a contar mamadas | **passou** |
| M10 «desta manhã» sem registo hoje vai buscar o de ontem | **passou** (não consegui mostrar que muda o resultado; não conta como falha certa dos testes) |
| M11 «às 7, não às 6» deixa de procurar o das 6 | **passou** (idem) |
| M12 «do dia 20» lido como dia 19 | apanhado por corrigir-guardado |

M2, M7, M8 e M9 mudam mesmo o que a app faz (`mutefeito.py`). Os testes passam com R1 a R6 presentes: faltam-lhes a hora por palavras a corrigir, «de X para Y» com vários registos, «a menos», «nuit dernière», refeições, miligramas decimais por extenso, e dois nomes seguidos de duas doses.

## Não testado

- Android real, APK, microfone, mãos livres, Gemini Nano, leitura em voz alta. As frases foram escritas na barra; não medi se o reconhecimento de voz escreve «10h30» ou «dez e meia».
- Dois telemóveis ligados, cópias cifradas, ligação para o pediatra.
- Abrir dados da 101, unidades imperiais, aspeto visual, letra grande, tema escuro.
- As restantes partes de `tools/verificar.js`.
- «Já existia» foi comparado com a 103 e, nas frases que mexem em registos antigos e nas doses de `d.txt`, `d2.txt` e `d4.txt`, também com a 102.

## Repetir

Em `docs/relatorios/e-verificador-104-4/`, com `NODE_PATH=/opt/node-tools/node_modules V104=<104>/web-beta V103=<103>/web-beta V102=<102>/web`:
`node frases.js 104 g1.txt` (as 61 frases más; com `104,103,102` compara), `node frases.js 104 a-pt.txt [filtro]` (e `a-br`, `a-en`, `a-es`, `a-fr`, `b`, `c`), `node doses.js 104,103,102 d3.txt` (e `d`, `d2`, `d4`), `node perguntas.js 104`. `TUDO=1` mostra também as certas. Tudo o que não ficou certo está em `resultado-barra-104.txt` e `resultado-doses.txt`.
