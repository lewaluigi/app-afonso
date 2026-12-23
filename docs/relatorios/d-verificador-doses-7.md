# Verificador das doses, sétima ronda (T-103q)

Código novo: d99c2c7. Comparado com 9096195, db53040 e 4f41de6. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `-2.md` a `-6.md`.

## Veredicto: REPROVADA

Uma falha, nova nesta versão e fácil de localizar. Com a concentração em **mg/ml**, uma vírgula, a dose e «e biberão…», o medicamento **fica sem dose e a dose vira um biberão, sem nenhum aviso**:

- «brufen 40 mg/ml, 3 ml e biberão de 120 ml» → brufen sem dose, biberão de 3 ml, biberão de 120 ml.

Em 9096195 também saía mal, mas com dois avisos. Em db53040 saía certo. Acontece nas cinco línguas e confirmei no ecrã até ao registo guardado.

O resto está bom: as formas que falharam na sexta ronda já não perdem a dose em silêncio, a resposta à pergunta não guarda outra dose em nenhuma frase normal, e as correções melhoraram.

## 1. A falha

**Frases normais**

| Frase | 9096195 | db53040 | d99c2c7 |
|---|---|---|---|
| «brufen 40 mg/ml, 3 ml e biberão de 120 ml» (e pt-BR, en, es, fr) | brufen sem dose, biberão de 3 ml; avisa «Não percebi bem a hora» e «Não percebi: «40 mg/ml»» | certo | os mesmos registos errados, **sem aviso nenhum** |
| «paracetamol 40 mg/ml, 2,5 ml e bebeu leite» | igual, com os dois avisos | certo | **sem aviso** |
| «brufen 40 mg/ml, 3 ml no biberão», «calpol 24 mg/ml, 3 ml in his bottle» | igual, com os dois avisos | certo | **sem aviso** |

No gerador, a primeira forma falha em 35 de 35 frases, sete por língua: todas com aviso em 9096195, nenhuma agora.

**Da mesma causa, mas com algum aviso** (não reprovam sozinhas):

- «brufen 40 mg/ml, 3 ml e bebeu 120 ml» (pt, en, e pt-BR com «bebeu») → brufen sem dose, biberão de 3 ml, e **os 120 ml perdem-se**. A folha só diz «Não percebi: «3»». Certo em db53040.
- «brufen 100 mg/5 ml, 3 ml e bebeu 120 ml», «… e biberão de 120 ml» → pergunta «Foi 5 ml?» e cria um biberão de 3 ml sem aviso próprio. Certo em db53040. Com «sim», fica 5 em vez de 3.

**Causa:** a expressão que apanha o frasco deixou de levar a vírgula que vem a seguir (o `\s*[,;]?` da ronda anterior). Fica «brufen , 3 ml e biberão…», e a vírgula separa a dose do nome. Sem frasco, «brufen, 3 ml e biberão de 120 ml» já dá o mesmo erro em 9096195.

**Confirmação da causa:** numa cópia minha, fora do ramo, deixei a expressão levar a vírgula só quando o que vem a seguir é um algarismo (`(?:\s*,(?=\s*\d))?`). As oito frases com frasco que levei ao ecrã ficaram certas. Só provei estas oito: não é uma correção ensaiada, e uma dose por extenso («três ml») precisa de atenção própria.

## 2. As formas da sexta ronda

Repetidas com três sementes novas e à mão. **Nenhuma dose perdida em silêncio.**

- «brufen 100 mg/5 ml e bebeu 120 ml», com vírgula, «depois», «then», «después», «puis», «mas só», sem ligação, «e meio ml de…»: ficam os 5 ml, com a pergunta, e o leite certo.
- «brufen 100 mg/5 ml às 9, 2,5 ml» e «brufen (100 mg/5 ml), 3 ml»: certas, com pergunta.
- A dose antes do frasco e dois medicamentos cada um com o seu frasco: certos.

## 3. As perguntas novas

**Sem frasco não há perguntas a mais.** Em 4367 frases do gerador sem «mg/N ml», nenhuma pergunta uma dose que db53040 não perguntasse.

**A pergunta conta para a frase toda, e não só para o medicamento do frasco:**

| Frase | O que pergunta |
|---|---|
| «dei vitamina D. Às 10 brufen 100 mg/5 ml, 3 ml» | **«Foi 5 ml?» para a vitamina D**, que não teve dose dita, e outra para o brufen |
| «às 9 brufen 100 mg/5 ml, 3 ml, às 14 brufen, às 20 brufen» (conversa) | 5 ml para os brufens das 14 e das 20 |
| «dei 4 ml de paracetamol e 3 ml de brufen 100 mg/5 ml» | também o paracetamol, que era claro |
| «bebeu 120 ml com 4 g por 30 ml e dei brufen às 9» | **«Foi 30 ml?» para o brufen**: é a medida do leite em pó |

- Em todas há pergunta, e com «Guardar já» a folha avisa «Não percebi bem a dose: ficou 5 ml. Confirma antes de guardar». Por isso não reprovam.
- Mas a vitamina D fica com 5 ml que ninguém disse, e a pergunta sugere-os. Em 9096195 ficava sem dose. **É o ponto que mais convém tratar a seguir**: VF_BOTTLE devia valer só para o medicamento da mesma parte da frase, e «g por ml» não é um frasco de medicamento.
- Com «brufen 100 mg/5 ml» há duas perguntas seguidas, primeiro a da hora («Foi às 08:58?») e depois a da dose. A da hora já existia em 9096195. Quem responder «3 ml» à primeira ouve «Não percebi»; nada fica errado.

## 4. A resposta à pergunta e as correções

- **Respostas:** as 4046, 813, 870 e 429 das rondas anteriores dão os mesmos totais. Nas 4046, 0 erradas.
- **Resposta à pergunta que parte do frasco:** «sim», «5 ml», «3 ml», «foram 2,5 ml», «não, 3 ml», «não foram 5 ml, foram 3 ml» e «sem dose» certas, faladas e escritas. «sim, 100 mg/5 ml», «100 mg», «os 5 ml», «2,5 ml às 9» deixam o aviso.
- **Correções:** 366, 36 delas novas. Nenhuma frase normal pior do que em 9096195 sem perguntar, nem pior do que em db53040 nas 151 que comparei com ele. «não, não foram 5 ml, foram 3 ml» está certa nas cinco línguas, tal como «no, it wasn't 5 ml, it was 3 ml» e «non, pas 5 ml, 3 ml».

**Com duas leituras:** com brufen 5 ml e leite de 120 ml, «foram 3 ml» muda o leite para 3 ml. A dose continua com aviso.

## 5. Conhecidos e já errados em 9096195

- **Conhecido, a teu pedido:** «paracetamol 40 mg/ml, e dei 2,5 ml» → biberão falso. Com «e dei» voltou o aviso da hora de 9096195. Com «, dei» continua sem aviso.
- «brufen 100 mg/5 ml, tomou 3 ml», «had», «tomó», «a pris» → biberão de 3 ml, e pergunta 5 ml para o brufen.
- «dei 3 gotas de vitamina D e 3 ml de brufen» → o brufen não é registado; a folha diz «Não percebi: «e 3»». Com «100 mg/5 ml» ou «40 mg/ml» no fim, 9096195 registava os dois. Agora perde o brufen como na frase simples, com esse aviso. Já era assim em db53040 e escapou-me na sexta ronda.
- «dei paracetamol às 9 e brufen 100 mg/5 ml às 10» → um só registo, com perguntas.
- «brufen cem miligramas por cinco mililitros, dois ml e meio», por extenso → dois registos, 5 ml e 2,5 ml, com aviso da hora.
- «não, foram 3 ml, não foram 5 ml», «não, afinal não foram 5 ml, foram 3 ml» → muda o leite. «não, não foram 5 ml», sem dizer o valor certo → o leite passa a 5 ml. «não, não bebeu 120 ml, bebeu 90 ml» e «no, no eran 120 ml, eran 90 ml» → «Corrigido.», e nada muda.

## 6. Números

| Comando | Resultado |
|---|---|
| `node massa.js 700701 7`, `node massa.js 900907 7` | 6519 e 6544 frases, com 13 famílias novas: 0 doses certas perdidas, 4 com pergunta («,5 ml») |
| `node massa2.js 616263 7` | 6717 frases, com mais 6 famílias: 3 com pergunta («,5 ml»), e a falha do ponto 1 |
| `OM=1 node massa.js 515253 6` | 5653 frases contra db53040: **36 certas passaram a erradas**, todas «frasco, dose e bebeu» do ponto 1 |
| `resp.js`, `resp5.js`, `resp6.js`, `resp7.js` | ponto 4 |
| `conf.js`, `conf5.js` a `conf8.js` | 100, 91, 79, 60 e 36 correções |
| `ecra6.js` a `ecra9.js` | 36, 60, 48 e 9 casos no ecrã até ao registo guardado, 0 erros de JavaScript |
| `mao13.js` a `mao18.js` | à mão, com db53040 ao lado |
| `voz.js`, `corpus.js` | 4664 e 670 frases: 4 e 12 diferenças para 9096195. As 3 a mais no corpus são da hora em francês (T-103s) |
| `doses.test.js`, `hora-entre.test.js` | 748/748 e 23/23. Não apanham a falha do ponto 1 |

O gerador não conta sozinho a falha do ponto 1 como regressão, porque em 9096195 a frase já saía errada: o que se perdeu foi o aviso. Contei os avisos à parte.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h7/` (pasta temporária, fora do commit).

## 7. O que não testei

- Áudio e microfone reais. A voz foi texto entregue a `lgwHear` e `vfAnswer`.
- 4f41de6 em separado: usei db53040 como base, e a sexta ronda já tinha mostrado que entre os dois só muda a hora em francês.
- A pergunta com o Gemini Nano, o resto dos testes do projeto, Safari, Firefox e o APK.
