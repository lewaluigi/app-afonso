# Verificador das doses, quarta ronda (T-103q)

Código novo: f0900ae. Comparado com 9096195 e fd14995. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md`, `-2.md` e `-3.md`.

## Veredicto: REPROVADA

Por duas razões do critério:

1. A resposta à pergunta da dose ainda guarda outra dose, sem aviso. Parte dos casos estava certa em fd14995 e piorou agora: «brufen ,5 ml» respondido com «sim, às 5» guarda **5 ml** em vez de 0,5.
2. Doses certas em 9096195 desaparecem sem aviso: «dei 100 mg em 5 ml de brufen» fica sem dose. Este caso é novo nesta versão.

O resto está muito melhor. Os pontos 1, 2 e 3 da terceira ronda estão resolvidos nas frases que tinham. Em duas sementes novas não houve nenhuma dose, hora, temperatura, peso, altura ou leite certo que passasse a errado sem aviso.

## 1. A resposta à pergunta guarda outra dose, sem aviso (`lgDoseHeard`)

Falada ou escrita, o resultado é o mesmo. As linhas sobre 0,5 ml, 22 ml, 30 ml e 31 gotas foram vistas no ecrã até ao registo guardado, pelo menos em português ou na língua do exemplo. As linhas sobre 33 ml, e as outras línguas onde o digo, só foram até à folha de confirmação.

| Pergunta sobre | Resposta | Guardado | Devia | fd14995 (falada) | Línguas |
|---|---|---|---|---|---|
| 0,5 ml | «sim, às 5», «yes at 5» | **5 ml** | 0,5 ml | certo | as cinco |
| 0,5 ml | «sim, há 2 horas» | **2 ml** | 0,5 ml | certo (pt) | pt no ecrã; en, es, fr só na folha |
| 30 ml | «às 5 da tarde» | **5 ml** | não perceber | não percebia, com aviso | pt no ecrã; as cinco na folha |
| 30 ml | «3 em vez de 30», «3 instead of 30» | **30 ml** | 3 ml | certo | en, fr no ecrã; pt, es só na folha |
| 30 ml | «3 a las 5» | **5 ml** | 3 ml | certo | es |
| 0,5 ou 30 ml | «dois e meio às 5 da tarde», «two and a half at 5 pm» | **5 ml** | 2,5 ml | pt com aviso, en 2 ml | as cinco |
| 31 gotas | «vinte e quatro e meio» | **0,5 gotas** | 24,5 | certo | pt no ecrã; as cinco na folha |
| 22 ml | «vinte e dois ml e meio» | **22 ml** | 22,5 ml | também errado | as cinco |
| 30 ml | «de 8 em 8 horas» | **8 ml** | não perceber | também errado | pt, en |
| 30 ml | «5 mg» | **5 ml** | não perceber, ou 5 mg | também errado | as cinco |
| 33 ml | «2 seringas», «2 pipetas», «2 spoonfuls» | **2 ml** | não perceber | não medido | pt, en, es, fr |
| 33 ml | «3 / 4 ml» | **4 ml** | 0,75 ml | não medido | as cinco |

- **As horas são o mais grave.** O algarismo de uma hora ou de um intervalo é lido como a dose, e ganha ao «sim». De 0,5 ml para 5 ml é dez vezes mais. Se a hora for por extenso («sim, às cinco da tarde») não percebe e deixa o aviso.
- **«N e meio» falha de 21 para cima**, e em francês já a partir de «dix-huit»: «vinte e quatro e meio ml» guarda 0,5 ml. Doses acima de 15 ml ou 25 gotas são justamente as que a app pergunta.
- Com dois medicamentos a resposta vai sempre para o certo. Mas «sim, às 5» na segunda pergunta também guarda 5 ml.

**O que está bem:** números por extenso de 1 a 30, com ou sem unidade; decimais até 20,5 («um vírgula cinco», «two point five», «zero vírgula cinco»); negações («não foram 33, foram 3», «not 33, 3», «ce n'était pas 33, c'était 3»); «sim, 3»; comprimidos; frações coladas (1/2, 1 1/2, ½); «2 ou 3 ml» não é aceite; «não» e «0» já não ficam guardados como dose. A colher escrita em algarismos fica «2 colheres»; falada, não é percebida e o aviso fica.

**Não percebe, mas deixa o aviso** (não reprova): «foram cinco e não 33», «às 5, 3 ml», «cinco por favor», «está certo», «that's right», «correct», «c'est ça», «nada», «não dei». As confirmações simples valia a pena aceitar.

## 2. Certas em 9096195, a dose desaparece agora sem aviso

| Frase | 9096195 | fd14995 | f0900ae |
|---|---|---|---|
| «dei 100 mg em 2,5 ml de brufen» | 2,5 ml, com pergunta da hora | igual | **sem dose, sem pergunta** |
| «dei 125 mg em 5 ml de paracetamol às 9», «le di 100 mg en 5 ml de apiretal», «donné 100 mg en 5 ml», «gave 120 mg per 5 ml of calpol» | 5 ml, com pergunta da hora | igual | **sem dose, sem pergunta** |
| «brufen às 9,5 ml», «às 10,5 ml de brufen», «apiretal a las 9,5 ml», «calpol at 9,5 ml» | 5 ml às 9 ou às 10 | sem dose | **sem dose, sem pergunta** |
| «at 4 oh 5, 5 ml of calpol», «calpol at 4 oh 5, 5 ml» | 04:05 e 5 ml | sem dose | **sem dose, sem pergunta** |

- **«100 mg em 5 ml»** é a mais importante e é desta versão. A regra que ignora o que vem no frasco («40 mg/ml») também tira a dose quando é a única quantidade em ml da frase. Também «dei 100 mg/5 ml de brufen às 9». Aí a leitura como frasco é possível, mas então devia perguntar a dose.
- **«às 9,5 ml»** é «às 9, 5 ml» sem o espaço depois da vírgula. Também pode ser lida como 9,5 ml, mas nas duas leituras há uma dose, e a app não regista nenhuma nem pergunta. Escapou-me nas rondas anteriores.
- **«4 oh 5, 5 ml»** só falha com os números em algarismos e a dose igual aos minutos. Por extenso («four oh five, five ml») e «4:05, 5 ml» saem certas. É rara.

À parte, porque foi a mudança pedida: «às 9:10 gotas de vitamina D» passa de 09:00 com 10 gotas para 09:10 sem dose e sem pergunta, igual a fd14995. «às 9h15 ml» voltou a dar 09:00 com 15 ml, como em 9096195.

## 3. Os pontos da terceira ronda, com frases novas

| Ponto | Resultado |
|---|---|
| 1. Hora colada a graus e cm: «tem febre, às 9h38 graus», «às 21h38 graus», «fièvre à 9h38 degrés», «altura às 10h60 cm», «peso às 9:05 kg», «bebeu às 9h50 ml» | certas, nas cinco línguas |
| 1. «at three oh five five ml of calpol» | 5 ml; resta «4 oh 5, 5 ml» (ponto 2) |
| 2. Resposta falada: decimais sem unidade, negações, «sim, 3» | certas; os casos novos do ponto 1 falham |
| 3. «estava com febre e dei um vírgula cinco ml», «pesa sete quilos dei um vírgula dois ml», «had a temperature and gave one point five ml» | certas, nas cinco línguas |
| 5. «às dez dois ml e meio» | 2,5 ml |
| 5. «brufen 40 mg/ml 2,5 ml», «calpol 120 mg/5 ml 2.5 ml» | certas |
| 5. «quarenta e quatro ml e meio», «às 8:30 um vírgula cinco ml» | erradas, agora com a pergunta da dose |

## 4. A correção falada na confirmação (`vfAnswer`)

100 correções em 9096195 e f0900ae. **Nenhuma que estava certa ficou errada.** 22 passaram a certas, 40 já o estavam. Entre elas: «não foram 5 ml, foram 3 ml», «na verdade foram dois ml e meio», «afinal foram 3 ml», «não foram 120 ml, foram 90 ml» e as formas simples em en, es e fr.

**Ainda pode mudar o registo errado**, mas já o fazia em 9096195:

- Leite de 120 ml e brufen de 5 ml, e a mãe diz «não foram 5 ml, foram 3 ml» → **o leite passa a 3 ml** e o brufen fica com 5 (antes o leite passava a 5). «afinal foram 3 ml» faz o mesmo. Com o nome («afinal o brufen foram 3 ml») muda o certo.
- «apaga o brufen», com dois medicamentos → apaga os dois.

Diz «Corrigido.» sem mudar o valor, ou muda só o nome (também antes):

- «não foram 5 ml mas 3 ml», «não foram cinco ml foram três ml» (sem vírgula), «não eram cinco ml, eram três ml», «não foram 5 ml. Foram 3 ml», «it was not 5 ml, it was 3 ml», «not 5 ml but 3 ml».
- «não foram 2,5 ml, foram 3,5 ml» → **fica 2,5 ml**. A vírgula do decimal engana o corte.
- «não era 38,5, era 37,5» e «não são 5,2 kg, são 5,4 kg» → não mudam.
- O nome estraga-se em «Brufen sim», «Calpol wasn' t», «Doliprane pas», «Apiretal sino» e «Gotas 3».

Com dois medicamentos, «o paracetamol foram 3 ml» → «Não sei qual registo corrigir». Não muda nada, e avisa.

## 5. Já estava errado em 9096195 e continua, sem aviso da dose

- «às vinte dois ml e meio de brufen», «às 10:30 dois ml e meio» → 2 ml, com pergunta só da hora.
- «febre um vírgula cinco ml de brufen», sem verbo entre os dois → 5 ml, em pt, en, es e fr.
- «calpol at 2.5 ml», «gave about 2.5 ml of calpol» → sem dose, às 14:00 (antes 5 ml, também errado).
- «a las 8:30 uno coma cinco ml de apiretal» → 5 ml.
- «paracetamol 120 mg em 5 ml, dei 4 ml» → medicamento sem dose e leite de 4 ml (antes 5 ml e leite de 4).
- «weighs about seven point two» → 2 kg às 07:00.
- «paracetamol 5 ml afinal foram 3 ml» → 5 ml.

## 6. Números

| Comando | Resultado |
|---|---|
| `node massa.js 424242 9` | 5061 frases; 1315 passaram a certas; 0 certas para errado ou sem valor sem aviso; 2 com pergunta («,5 ml») |
| `node massa.js 90909 8` | 4561 frases; 1186 passaram a certas; 0 certas para errado ou sem valor sem aviso; 4 com pergunta («,5 ml») |
| `node resp.js` | 4046 respostas, cada uma falada e escrita: 6754 certas, 306 com aviso, 440 diferentes do esperado, 592 sem resposta única (lidas à mão) |
| `node ecra4.js` | 43 casos no ecrã até ao registo guardado, 0 erros de JavaScript |
| `node conf.js` | 100 correções na confirmação |
| `node voz.js`, `node corpus.js` | 4664 e 666 frases: 4 e 9 diferenças para 9096195, os mesmos totais da terceira ronda |
| `node tests/assistente/doses.test.js` | 562/562. Não apanha os casos dos pontos 1 e 2 |

- Das 440 respostas, 8 são texto escrito guardado tal e qual («3 not 33»), 4 são «3 à 5 heures» do mesmo género, e as outras têm um número errado.
- O gerador tem todas as famílias anteriores e 23 novas: altura, peso, hora colada a graus, cm e ml, febre com dose, frasco e dose, sono e dose, gotas ditadas até 25. Não tinha «100 mg em 5 ml» sem outra dose nem «às 9,5 ml»; encontrei-as à mão.
- À mão: `mao.js` a `mao10.js`, mais `x.js` e `x2.js`.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h4/` (pasta temporária, fora do commit).

## 7. O que não testei

- Áudio e microfone reais. A voz foi texto entregue a `lgwHear` e `vfAnswer`.
- As respostas em massa pararam na folha de confirmação; só as 43 do `ecra4.js` foram até ao registo guardado.
- Números por extenso acima de 30, mais de dois medicamentos em dúvida, e a pergunta com o Gemini Nano.
- O resto dos testes do projeto, Safari, Firefox e o APK.
