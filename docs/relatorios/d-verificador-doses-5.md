# Verificador das doses, quinta ronda (T-103q)

Código novo: 4964dbc. Comparado com 9096195 e f0900ae. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md`, `-2.md`, `-3.md` e `-4.md`.

## Veredicto: REPROVADA

São quatro falhas, todas com frases normais:

1. À pergunta da dose, «it was .5 ml» ou «foram ,5 ml» guarda **5 ml** em vez de 0,5, sem aviso.
2. À mesma pergunta, «sim, à 1» ou «sí, a la una» guarda **1 ml**: a hora ainda é lida como a dose.
3. Na confirmação, «não foram 5 ml, foram 10 gotas» guarda **10 ml**; e em inglês e francês, com dois medicamentos, «no, it was 3 ml, not 5 ml» muda o medicamento errado.
4. «dei 100 mg/5 ml de brufen e bebeu 120 ml» perde os 5 ml do brufen, sem aviso.

As respostas da quarta ronda estão resolvidas: das 4046, repetidas faladas e escritas, **nenhuma guarda agora um número errado** (eram 432). Os casos que falham agora são de frases novas.

Critério: o da quarta ronda. Nos pontos 1 a 3 separo as frases normais das que ninguém diria. Só as normais contam para o veredicto.

## 1. A resposta à pergunta da dose (`lgDoseHeard`)

Falada ou escrita, dá o mesmo. Todas as linhas estavam iguais em f0900ae. Não há comparação com 9096195, que não fazia a pergunta.

**Frases normais**

| Pergunta | Resposta | Guardado | Devia | Línguas |
|---|---|---|---|---|
| 0,5 ml? | «it was .5 ml», «yes, .5 ml», «just .5 ml», «foram ,5 ml», «só ,5 ml», «fueron ,5 ml», «c'était ,5 ml» | **5 ml** | 0,5 ml | as cinco, no ecrã em pt, en, es, fr |
| qualquer | «it was .25 ml», «only .75 ml» | **25 ml, 75 ml** | 0,25 e 0,75 | en |
| 0,5 ml? | «sim, à 1», «sim, foi à uma», «sí, a la una», «sí, a la 1» | **1 ml** | 0,5 ml | pt, pt-BR, es, no ecrã |
| 0,5 ml? | «foi à uma», «fue a la una» | **1 ml** | não perceber | pt, pt-BR, es |

- **«.5» é o mais grave.** A pergunta aparece justamente a quem escreve «,5 ml», e quem o escreve assim tende a repetir. O zero só é acrescentado quando a vírgula ou o ponto é o primeiro sinal da resposta: «,5 ml» sozinho está certo, com uma palavra antes perde-se a vírgula e a dose fica dez vezes maior.
- **«à 1» e «à uma»** passam porque «a» e «la» estão em `LG_DOSE_OK` e o acento é tirado antes. «sim, às 5», «sim, à 1 e meia» e «yes, at one» já deixam o aviso.

**Possíveis, com duas leituras** (não contam para o veredicto)

- «não foram 3 ml», «it was not 3 ml», «pas 3 ml» → guarda **3 ml**, a dose que a pessoa nega. Está assim de propósito no código («não: 3 ml»), mas com o verbo é uma negação. Só acontece se a pessoa negar um valor diferente do da pergunta.
- «dei uma», «só uma», «I gave one», «solo una» → 1 ml. Pode ser uma dose, uma toma ou um comprimido. «dei uma dose» já deixa o aviso.
- «sete e meia» → 7,5 ml. Pode ser a hora.
- «foi a dose 2», «la dosis 2», «c'était la dose 2» → 2 ml. Pode ser a segunda toma.
- «sim, e meio» a uma pergunta de 30 ml → 0,5 ml.

**Que ninguém diria**

- «oui, à 5» sem «heures» → 5 ml; «na 2», «é a 3», «le 2» → o número; «the only one», «no one» → 1 ml; «não é só 3 ml» → 3 ml; «1.000 ml» → 1 ml; «foi 05 ml» → 5 ml.

**Não percebe e deixa o aviso** (não reprova): «vinte e quatro e meio», «3 not 30», «30 não, 3», «foram dez, não onze», «um de 5 ml», «dei-lhe 3», «ah sim», «foi isso», «c'est ça», «meia dose». «sim», «certo», «isso», «sim, foi», «yes it was», «foi 3, não foi?» e «não foram 30, foram 3» estão certas.

## 2. Doses, horas e medidas certas em 9096195

**Frases normais**

| Frase | 9096195 | f0900ae | 4964dbc |
|---|---|---|---|
| «dei 100 mg/5 ml de brufen e bebeu 120 ml» (ecrã, pt e en) | 5 ml e leite de 120 ml, com pergunta da hora | igual a agora | **brufen sem dose, sem pergunta**; leite certo |
| «gave 120 mg per 5 ml of calpol and 3 drops of vitamin D», «donné 120 mg par 5 ml de doliprane et 3 gouttes» | um medicamento com 5 ml, com pergunta da hora | igual a agora | um medicamento com **3 gotas**, sem pergunta |

- Já era assim em f0900ae e escapou-me na quarta ronda. A regra do frasco procura outra quantidade na frase toda, e serve-lhe a do leite ou a de outro medicamento. No gerador falham 70 em 70, nas cinco línguas («mg/N ml» e depois o leite). Com «100 mg em 5 ml» está certo, 70 em 70.
- Na segunda linha, 9096195 já perdia um dos dois medicamentos. Agora perde o outro valor e a pergunta.
- «dei 100 mg/5 ml de brufen e 120 ml de leite», sem verbo no leite, dá um medicamento de 120 ml, mas com a pergunta da dose.

**Que ninguém diria**

- «brufen 100 mg/5 ml em gotas» → sem dose (antes 5 ml, com pergunta da hora). «em gotas» conta como outra quantidade.

**Está certo**

- «às 9,5 ml», «às 10,5 ml de brufen», «às 9,10 gotas», «bebeu às 9,90 ml», «at 4 oh 5, 5 ml», «dei 100 mg em 5 ml», «100 mg/5 ml de brufen» sozinho.
- Temperatura e altura, depois de saírem da proteção do peso: «temperatura 38 graus, um vírgula cinco ml», «mede 55,2 cm e dei um vírgula cinco ml», «febre um vírgula cinco ml de brufen» (antes 5 ml). «temperatura trinta e oito vírgula cinco cinco ml» é perguntada.
- Fora da linha da tabela e de «brufen ,5 ml» (com pergunta), nenhuma dose, hora, temperatura, peso, altura ou leite certo passou a errado ou desapareceu nas duas sementes.

## 3. A correção falada na confirmação (`vfAnswer`)

191 correções, 100 da quarta ronda e 91 novas. O caso pedido está certo: com leite de 120 ml e brufen de 5 ml, «não foram 5 ml, foram 3 ml» muda só o brufen, em pt, pt-BR, es e fr.

**Frases normais**

| Registos | Correção | 9096195 | 4964dbc |
|---|---|---|---|
| brufen 5 ml | «não foram 5 ml, foram 10 gotas» (pt no ecrã, es) | 10 gotas, com o nome estragado | **10 ml**, diz «Corrigido.» |
| calpol 5 ml e ibuprofen 3 ml | «no, it was 3 ml, not 5 ml» (en, fr, no ecrã) | não muda nada e pergunta qual | **ibuprofen passa de 3 para 5 ml** e o calpol fica com 5 |

- Na primeira, só o número é trocado e a unidade fica a antiga. O contrário também: «não foram 5 gotas, foram 3 ml» guarda 3 gotas (9096195 deixava 5 gotas, f0900ae dava 3 ml). «não foi 1 comprimido, foram 5 ml» guarda «5 comprimido».
- Na segunda, o primeiro «no» é uma resposta e o valor negado vem no fim. O código toma o 3 como o negado. Em pt e es pergunta, como antes.

**Com duas leituras**

- «mamou 10 minutos» e «brufen 10 ml», e a mãe diz «não foram 10, foram 15» → muda o brufen para 15 ml sem perguntar. 9096195 deixava 10 ml. Os minutos não entram na procura de valores iguais.

**Pior, mas pergunta** (não reprova)

- «no, it was 90 ml, not 120 ml», «não, foram 3 ml, 3 ml» → «Não sei qual registo corrigir». Em 9096195 corrigia.

## 4. Já estava errado em 9096195 e continua

- «não foi às 5, foi às 3» → «Corrigido.», e a hora não muda (pt, en, es). Em francês estraga o nome.
- «não foram 5 ml de brufen, foram 3 ml», «não bebeu 120 ml, bebeu 90 ml» → «Corrigido.», e não muda.
- «não foram 5 ml, foram ,5 ml», «not 5 ml, .5 ml» → «Corrigido.», e ficam 5 ml.
- «brufen 100 mg/5 ml e dei 2,5 ml» → medicamento sem dose e leite de 2,5 ml.
- «dei 2,5 ml, 40 mg, de paracetamol» → leite de 2,5 ml.
- «calpol at 9.5 ml», «gave about 7.5 ml of calpol» → sem dose, à hora do primeiro número (antes 5 ml).
- «brufen 100 mg/5 ml às 9 e paracetamol 3 ml às 10» → um só medicamento, com pergunta da hora.

## 5. Números

| Comando | Resultado |
|---|---|
| `node massa.js 555001 7` | 4826 frases; 1285 passaram a certas; 35 perderam a dose sem aviso (ponto 2); 7 com pergunta («,5 ml») |
| `node massa.js 7654321 7` | 4813 frases; 1161 passaram a certas; 35 perderam a dose sem aviso (ponto 2); 5 com pergunta («,5 ml») |
| `node resp.js` | 4046 respostas da quarta ronda, faladas e escritas: 5758 certas, 1742 com aviso, 0 erradas, 592 sem resposta única |
| `node resp5.js` | 813 respostas novas, de propósito enganadoras, faladas e escritas: 186 certas, 783 com aviso, 180 com dose errada, 471 que deviam ficar em dúvida e mudaram, 6 mantidas |
| `node conf.js`, `N5=1 node conf5.js` | 191 correções na confirmação |
| `node ecra5.js` | 34 casos no ecrã até ao registo guardado, 0 erros de JavaScript |
| `node voz.js`, `node corpus.js` | 4664 e 666 frases: 4 e 9 diferenças para 9096195, os mesmos totais da quarta ronda |
| `node tests/assistente/doses.test.js` | 630/630. Não apanha os casos dos pontos 1 a 3 |

- Os 651 maus do `resp5.js` são poucas frases repetidas com três perguntas e dois modos. O número mede o meu ataque, não a frequência na vida real.
- O gerador tem todas as famílias anteriores e 23 novas, 15 delas com mg e ml juntas.
- À mão: `mao11.js`, 57 frases.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h5/` (pasta temporária, fora do commit).

## 6. O que não testei

- Áudio e microfone reais. A voz foi texto entregue a `lgwHear` e `vfAnswer`. Não sei se um reconhecedor escreve «.5» ou «0.5».
- As respostas em massa pararam na folha de confirmação; 34 casos foram até ao registo guardado.
- Mais de dois medicamentos em dúvida, e a pergunta com o Gemini Nano.
- O resto dos testes do projeto, Safari, Firefox e o APK.
