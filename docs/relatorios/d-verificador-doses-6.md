# Verificador das doses, sexta ronda (T-103q)

Código novo: db53040. Comparado com 9096195 e 4964dbc. Veredicto confirmado em 4f41de6. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `-2.md` a `-5.md`.

## Veredicto: REPROVADA

Uma falha, na regra do frasco de `vfDose`: em frases normais com «100 mg/5 ml» e outra quantidade perto, **o medicamento fica sem dose e sem aviso**. Em 9096195 ficavam os 5 ml, com aviso da hora. Acontece nas cinco línguas, também em 4f41de6 e no ecrã até ao registo guardado.

Resolvidos da quinta ronda: a resposta à pergunta («.5», «à 1», «à uma»), «dei 100 mg/5 ml de brufen e bebeu 120 ml», a unidade nova na correção, «no, it was 3 ml, not 5 ml» e os minutos iguais a ml. Não encontrei nenhuma resposta normal à pergunta que guarde outra dose.

## 1. A falha: «mg/5 ml» com outra quantidade

**Frases normais**

| Frase | 9096195 | db53040 e 4f41de6 |
|---|---|---|
| «brufen 100 mg/5 ml e bebeu 120 ml», «brufen 100 mg/5 ml, bebeu 120 ml» (as cinco línguas) | brufen 5 ml | **brufen sem dose** |
| «bebeu 120 ml depois dei 100 mg/5 ml de brufen», e a ordem contrária; «then», «después», «puis» | 5 ml | **sem dose** |
| «dei 100 mg/5 ml de brufen às 9 bebeu 120 ml às 10» (ditado, sem vírgula) | 5 ml | **sem dose** |
| «dei 100 mg/5 ml de brufen mas só bebeu 60 ml» | 5 ml | **sem dose** |
| «tirei 60 ml dei 100 mg/5 ml de brufen» | 5 ml | **sem dose** |
| «dei 100 mg/5 ml de brufen e meio ml de vitamina D» (pt, pt-BR) | brufen 5 ml e vitamina D 0,5 ml | **só a vitamina D: o brufen desaparece** |
| «dei 100 mg/5 ml de brufen e meio ml de paracetamol», «le di 100 mg/5 ml de dalsy y medio ml de apiretal» | dois medicamentos, 5 ml e 0,5 ml | **um só, «Brufen meio paracetamol», 0,5 ml** |

Em 9096195 todos os 5 ml vinham com «Não percebi bem a hora». Agora a folha diz só «Brufen · dado» e não pergunta nada. O leite está sempre certo.

Estas frases já falhavam em 4964dbc: a correção resolveu uma parte da falha da quinta ronda, não toda.

**Há três causas, todas na mesma função:**

1. **O corte perde o sinal.** A expressão que apanha o frasco leva também o espaço e a vírgula que vêm a seguir (`\s*[,;]?`). O resto começa em «e bebeu 120 ml» ou «bebeu 120 ml», e o corte, que precisa de um espaço antes do «e» ou da própria vírgula, já não acontece. Por isso falha com o nome antes do frasco («brufen 100 mg/5 ml e…») e acerta com o nome depois («100 mg/5 ml de brufen e…»), que é a única ordem que o ensaio tem.
2. **Só cortam a pontuação e «e».** «depois», «then», «mas» ou uma frase ditada sem ligação deixam os 120 ml do leite na mesma parte.
3. **«e meio» não corta**, para não partir «dois ml e meio». Mas «e meio ml de…» é outra quantidade.

No gerador, seis formas (nome e frasco com «e» ou vírgula, «depois» nas duas ordens, sem ligação, «mas só») falham em 35 de 35 frases, em cada uma de duas sementes; a de «e meio ml de» falha em 20 de 31 e 17 de 30. No modo de conversa, as formas com «depois» mantêm os 5 ml.

## 2. O caso que pediste: «paracetamol 40 mg/ml, e dei 2,5 ml»

Continua errado: **paracetamol sem dose e um biberão de 2,5 ml**. O mesmo com «brufen 100 mg/5 ml, dei 3 ml», «calpol 120 mg/5 ml, gave 2.5 ml», em es e em fr: falham todas as geradas.

Não o contei para o veredicto. O biberão falso é igual em 9096195 e já lá não tinha aviso sobre os ml. Mas há uma perda: 9096195 mostrava «Não percebi bem a hora» no medicamento, e agora não há aviso nenhum. **Se contares esse aviso, é uma segunda razão para reprovar.** É uma frase normal e o resultado é mau.

## 3. O frasco: o que ficou certo e o que piorou

**Certo, em todas as frases geradas (23 a 35 por forma e por semente):**

- «paracetamol 40 mg/ml, 2,5 ml», com a hora antes ou depois da dose; «brufen 100 mg/5 ml, 2,5 ml»; «120mg/5ml» colado; mL.
- A dose antes do frasco: «dei 2,5 ml de brufen 100 mg/5 ml», com e sem vírgula, com hora, ditada.
- Dois medicamentos, cada um com o seu frasco e a sua dose: com «e», com vírgulas, com horas, com a dose antes. Com o frasco antes da dose, em 9096195 estavam todos errados.
- Frasco e dose com temperatura; gotas com 100 mg/ml.

**Pior do que em 4964dbc, igual a 9096195** (não reprova):

| Frase | 9096195 | 4964dbc | db53040 |
|---|---|---|---|
| «brufen 100 mg/5 ml às 9, 2,5 ml» (as cinco línguas) | 5 ml, aviso da hora | 2,5 ml | **5 ml**, aviso da hora |
| «brufen (100 mg/5 ml), 3 ml» | 5 ml, sem aviso | 3 ml | **5 ml, sem aviso** |

A vírgula antes da dose separa-a do frasco. São frases normais com a dose errada, e a segunda não avisa. Convém tratá-las na mesma correção.

**Com duas leituras**

- «brufen 100 mg/5 ml, paracetamol 3 ml», «calpol 120 mg/5 ml and ibuprofen 3 ml» → um só registo, «Brufen paracetamol», 3 ml, sem aviso. 9096195 já juntava os dois, com 5 ml e aviso da hora.
- «dei brufen 20 mg/ml e paracetamol 40 mg/ml 2,5 ml» → um só registo de 2,5 ml. O aviso da hora desapareceu.
- «dei 100 mg/5 ml de brufen com 3 gotas de vitamina D» → só a vitamina D, como em 9096195, mas sem o aviso da hora.

## 4. A resposta à pergunta da dose (`lgDoseHeard`)

- As 4046 respostas da quarta ronda, faladas e escritas: 5584 certas, 1916 com aviso, 592 sem resposta única, **0 erradas**.
- As 813 enganadoras da quinta e 1299 novas (870 e 429 combinações de pergunta e resposta), faladas e escritas: nenhuma frase normal guarda outra dose.

**Com duas leituras**

- «only half», «just a half», «meio», «dei meio», «media» a uma pergunta de 30 ml → 0,5 ml. Pode querer dizer metade de 30.
- «foi 10.30», «it was 10.30» → 10,3 ml. Pode ser a hora com ponto. «5:30» e «10h30» deixam o aviso.
- «sim, 21», «eram 21» → 21 ml. Pode ser a hora.
- «sim,5 ml», «foram,5 ml», escrito sem espaço, a uma pergunta de 0,5 ml → 5 ml. Pode ser «sim, 5 ml» ou «sim ,5 ml». Uma dose dez vezes maior merecia ficar em dúvida.

**Que ninguém diria**: «3 ml não», «3, mas não», «foi o 3», «foi 3 mas não é ml», «não ,3 ml», «it was.5 ml», «à quinze».

**Não percebe e deixa o aviso** (não reprova): «dei-lhe 3 ml», «a dose foi 3 ml», «foram 3 ml de brufen», «nope, 3 ml», «it's 3 ml», «non, c'est 3 ml», «no, eran 3 ml», «j'ai donné 3 ml», «eu dei 3 ml», «vírgula cinco», «foram ,5 ml às 9». São muito normais; vale a pena aceitá-las um dia.

## 5. A correção falada na confirmação (`vfAnswer`)

330 correções, 139 delas novas. Nenhuma frase normal ficou pior do que em 9096195 sem perguntar. Certas agora: «não foram 5 ml, foram 10 gotas», «foi 1 comprimido», «foram ,5 ml». «no, it was 3 ml, not 5 ml» pergunta qual é.

**Pior do que em 4964dbc, igual a 9096195** (não reprova):

- «não, não foram 5 ml, foram 3 ml» com leite de 120 ml e brufen de 5 ml → **o leite passa a 5 ml**, o brufen fica com 5, e diz «Corrigido.». Em 4964dbc estava certo.
- Só com o brufen, a mesma frase e «não, 5 ml não, foram 3 ml» dizem «Corrigido.» e não mudam nada. «no, not 5, 3» e «non, pas 5 ml, 3 ml» estragam o nome e deixam 5 ml.
- Causa: a expressão deixou de aceitar uma vírgula depois do primeiro «não». É uma frase normal.

**Que ninguém diria**: com leite de 120 ml, «não foram 120 ml, foram 10 gotas» → leite de 10 ml.

## 6. Já estava errado em 9096195 e continua

- Com leite e brufen, «foram 3 ml, não 5 ml», «it was 3 ml, not 5 ml» → o leite passa a 3 ml.
- «não foram 5 ml, foram 3 ml às 9» → muda a hora e deixa 5 ml. «não foram 5 ml, foi meio comprimido», «foram 2 colheres» → estraga o nome e deixa 5 ml.
- «não foi às 9:30, foi às 10:30» → «Corrigido.», e a hora não muda.
- «no, it wasn't 5 ml, it was 3 ml» → deixa 5 ml e estraga o nome.
- «amoxicilina 250 mg/5 ml, 4 ml», «clamoxyl 250 mg/5ml 3,5ml», «zyrtec 1 mg/ml 2,5 ml» → leite. O nome não é reconhecido como medicamento.
- «calpol 120mg in 5ml, 2.5ml» → dois registos, 5 ml e 2,5 ml, com aviso da hora.
- «calpol at 9.5 ml», «gave about 7.5 ml of calpol» → sem dose (antes 5 ml).

## 7. O commit 4f41de6

O veredicto é o mesmo. 9938 frases, com todas as francesas das quatro sementes e 1524 novas de hora, duração e dose: 169 diferentes de db53040, nenhuma do gerador.

- Nenhuma dose, leite ou temperatura muda.
- As diferenças que li são o que o commit promete: «à 8 heures 1 heure» deixa de ser 8:01 e passa a 8:00, e o sono e a mamada perdem uma pergunta de que já não precisam. Com medicamento, leite ou fralda, a pergunta da hora mantém-se.
- As frases dos pontos 1 a 3 e os 36 casos do ecrã dão o mesmo resultado.
- `doses.test.js` 726/726 e `hora-entre.test.js` 23/23.

## 8. Números

| Comando | Resultado |
|---|---|
| `node massa.js 6060606 5`, `node massa.js 987001 5` | 4187 e 4155 frases, com 28 famílias novas do frasco: 0 doses perdidas, 2 com pergunta («,5 ml») |
| `node massa.js 1231231 7` | 6060 frases, com mais 8 famílias: 1661 passaram a certas, **230 perderam a dose sem aviso** (ponto 1), 1 com pergunta |
| `node massa.js 446688 7` | 6028 frases: 1642 passaram a certas, **227 perderam a dose sem aviso** (ponto 1), 1 com pergunta |
| `node resp.js`, `resp5.js`, `resp6.js`, `resp7.js` | ponto 4 |
| `conf.js`, `conf5.js`, `conf6.js`, `conf7.js` | 100, 91, 79 e 60 correções |
| `node ecra5.js`, `node ecra6.js` | 34 e 36 casos no ecrã até ao registo guardado, 0 erros de JavaScript |
| `node voz.js`, `node corpus.js` | 4664 e 666 frases: 4 e 9 diferenças para 9096195, como nas rondas anteriores |
| `mao.js` a `mao14.js` | à mão; as três novas têm o frasco |
| `node tests/assistente/doses.test.js` | 726/726. Não apanha os casos do ponto 1 |

As falhas do ponto 1 são poucas formas de frase repetidas com valores diferentes. Os 230 e 227 medem o meu ataque, não a frequência na vida real.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h6/` (pasta temporária, fora do commit).

## 9. O que não testei

- Áudio e microfone reais. A voz foi texto entregue a `lgwHear` e `vfAnswer`.
- Em 4f41de6 não repeti as respostas nem as correções em massa: o commit só muda a hora em francês.
- Mais de dois medicamentos em dúvida, e a pergunta com o Gemini Nano.
- O resto dos testes do projeto, Safari, Firefox e o APK.
