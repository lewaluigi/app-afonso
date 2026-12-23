# Verificador das doses, terceira ronda (T-103q)

Código novo: fd14995. Comparado com 9096195 e 8e0bafa. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `d-verificador-doses-2.md`.

## Veredicto: REPROVADA

Os quatro grupos da segunda ronda estão resolvidos. Mas há horas certas em 9096195 que passam a erradas sem aviso, com a temperatura perdida, e a resposta falada à nova pergunta da dose guarda por vezes uma dose diferente da que foi dita.

## 1. Certas em 9096195, erradas ou perdidas agora, sem aviso

| # | Frase | 9096195 | fd14995 | Línguas |
|---|---|---|---|---|
| A | «às 9h37 graus de febre», «temp at 9:38 degrees» (ecrã) | 09:00 e 37 °C; 38 °C | **09:37; 09:38, só um sintoma, sem temperatura** | as cinco |
| B | «at two oh five five ml of calpol», «calpol at two oh five five ml» | 14:00 e 5 ml | 14:05 e **sem dose** | en |
| C | «às 9:55 cm», «length at 9:55 cm» | 09:00 e 55 cm | 09:55, só uma nota | pt, en, es, fr |

- **A** é a mais importante. «às nove trinta e sete graus» pode chegar do reconhecedor como «9:37 graus». Os minutos 36 a 39 antes de «graus» são a temperatura, e o código antigo tinha uma exceção para isso. A nova leitura das horas em «às HH:MM» anula-a também para graus e cm. No gerador falham 43 em 43. Com espaço («às 9h 37 graus») e por extenso sai certo. Não sei com que frequência um reconhecedor real junta os dois números.
- **B** acontece quando os minutos e a dose são o mesmo número. A hora ficou melhor, a dose perdeu-se. Em «at 2:05 5 ml» sai certo.

Com duas leituras, e por isso à parte. Nestas a hora muda e a dose fica vazia, sem pergunta:

- «às 9h15 ml de brufen», «à 9h15 ml de doliprane»: 09:00 e 15 ml → 09:15 e sem dose.
- «vitamina D às 9h10 gotas», «at 9:10 drops»: 09:00 e 10 gotas → 09:10 e sem dose. Foi a mudança pedida para «às 10:30 gotas».

Com «ml» escrito a seguir, a hipótese de falta de espaço é forte. Convém perguntar, como já se faz no leite: «bebeu às 8h30 ml» pergunta quantos ml e «mamou às 8h20 minutos» pergunta a hora.

## 2. A pergunta da dose: resposta diferente da guardada

Tocar em «Sim», «Deixar sem dose», «Saltar» e «Guardar já» funciona, nas cinco línguas, com dois medicamentos e no modo de conversa. O registo certo muda, o outro não, e o que se salta fica com o aviso na confirmação. Uma dose escrita em algarismos («3», «2,5», «2.5», «2,5 ml») fica certa. Uma resposta não percebida diz que não percebeu e deixa o aviso.

**A resposta falada guarda outra dose, sem aviso** (partindo de «brufen 30 ml» ou igual; função `lgwHear`):

| Dito | Guardado | Línguas em que falhou |
|---|---|---|
| «um vírgula cinco», «uno coma cinco», «un virgule cinq» | **5 ml** (devia 1,5) | pt, pt-BR, es, fr |
| «zero vírgula cinco», «dois vírgula 5» | **5 ml** (devia 0,5 e 2,5) | pt |
| «two and a half», «two point five», «dos y medio» | **2 ml** (devia 2,5) | en, es |
| «não foram 30 ml, foram 3 ml», «not 30 ml, 3 ml» | **30 ml** (devia 3) | as cinco |
| «sim, foram 3», «yes, 3», «oui, 3» | **30 ml** (devia 3) | as cinco |

Com «ml» no fim, os decimais simples saem certos («um vírgula cinco ml» dá 1,5). A causa é que, sem unidade, a app usa o primeiro número que encontra; com duas quantidades usa a primeira; e um «sim» ganha a qualquer número. Quem responde a uma pergunta curta não costuma dizer a unidade. Depois a confirmação mostra a dose guardada, mas já sem aviso.

**No campo escrito**, o que não é algarismo fica guardado como texto: «cinco» fica «cinco», «um vírgula cinco» fica «um vírgula cinco», e «1/2» e «,5» ficam sem unidade. Não muda o valor. Mas «não» e «sim» ficam guardados como a dose («Brufen não»), e «0» fica «0 ml».

«Sem dose» ou «deixar sem dose», ditos em voz alta, não são percebidos: a dose fica, com o aviso.

## 3. Pior do que em 8e0bafa, igual a 9096195

- «tinha febre e dei um vírgula cinco ml de brufen» → **5 ml** sem aviso (ecrã). 8e0bafa dava 1,5. Acontece nas cinco línguas quando «febre», «pesa», «temperatura» ou «medicamento» vêm até três palavras antes da dose: «medicamento um vírgula cinco ml de brufen», «pesa seis quilos e dei um vírgula cinco ml». É uma frase muito normal. A proteção do peso apanha também a dose seguinte. Falha com «um»; «dois vírgula cinco» sai certo.

## 4. Os quatro grupos e os efeitos menores da segunda ronda

| Frase | Agora |
|---|---|
| «pesa cinco vírgula dois cinco ml de brufen» (ecrã), «pesa 7 vírgula 20 e 9 ml» | certas nas cinco línguas |
| «at that point 5 ml», «at this point 5 ml» (ecrã) | 5 ml |
| «às 10 e meia gotas de vitamina D» (ecrã) | 10:30, sem dose |
| «brufen 5 ml às 10 e meia, gotas de vitamina D» | Brufen 5 ml às 10:30, e a vitamina D numa parte por perceber |
| «bebeu ,50 ml e brufen 5 ml» (leitura no ecrã), «biberão ,75 ml, brufen 5 ml» | leite 50 e 75 ml |
| «at one point 5 ml of calpol» | 5 ml |
| «às nove dois ml e meio», «hoje dois ml e meio», «ce matin deux ml et demi» (ecrã na primeira) | 2,5 ml |
| «brufen ,5 ml», «às 8 e 30 vírgula 5 ml» (ecrã) | pergunta «Não percebi bem a dose. Foi 0,5 ml?» e «30,5 ml?» |

## 5. Já estava errado em 9096195 e continua, sem aviso

- «às dez dois ml e meio de brufen» → 2 ml (ecrã); «às 10:30 dois ml e meio» → 2 ml, com pergunta só da hora. Falha depois de um número redondo (dez, vinte, trinta). Às nove sai certo. Em inglês, «at ten two and a half ml» dá 0.5 ml, só com pergunta da hora.
- «brufen 40 mg/ml 2,5 ml» → medicamento sem dose e um leite de 2,5 ml, nas cinco línguas. Pergunta a hora, não a dose. É como os frascos vêm escritos.
- «às 8:30 um vírgula cinco ml» → 08:00 e sem dose (antes 30,5 ml).
- «afinal foram 3 ml» na mesma frase → fica a primeira dose. Dito na confirmação, funciona.
- Na confirmação, «não foram 5 ml, foram 3 ml» → a app diz «Corrigido.» e **ficam 5 ml** (pt, en). Com dois medicamentos, «o paracetamol foram 3 ml» → «Não sei qual registo corrigir».
- «quarenta e quatro ml e meio de paracetamol» → leite de 44 ml.
- Duas linhas sem pontuação, leite e depois paracetamol → um medicamento de 168 ml, com pergunta.

## 6. Números

| Comando | Frases | Passaram a certas | Certas → valor errado sem aviso | Certas → erradas com pergunta | Certas → sem valor |
|---|---|---|---|---|---|
| `node massa.js 31337 9` | 4021 | 1031 | 0 | 5 | 0 |
| `node massa.js 80808 10` | 4526 | 1119 | 0 | 7 | 43 |

- As 43 são todas do grupo A; a família foi junta depois de o encontrar à mão. As «com pergunta» são «brufen ,5 ml».
- 30 famílias novas, com a hora esperada verificada (módulo 12 horas): leite, mama e temperatura com «às 8h 30 ml», «às 8:30 90 ml», «às 8h 20 min»; gotas e ml depois de H:MM; febre e dose; medicamento; maiúsculas; sem acentos; linhas separadas; mg e mg/ml; há meia hora; às 10 da noite; intervalo; água; dia e hora.
- Aqui, na dose, só conta como aviso a pergunta da dose. Numa hora, a da hora ou do registo. Com `{talk:true}` as que pioraram são as mesmas.
- `node dialogo.js` e `dialogo2.js`: 290 respostas à pergunta da dose e correções na confirmação, nas cinco línguas.
- `node corpus.js`: 666 frases dos testes, 9 diferenças para 9096195. São todas doses acima de 25 gotas, agora com pergunta e com o mesmo valor.
- `node voz.js`: 4664 frases, 4 diferenças: 3 com a nova pergunta da dose e a que já estava melhor na primeira ronda.
- `node tests/assistente/doses.test.js`: 450/450. Não tem as frases dos grupos A e B nem as respostas faladas que falham.
- À mão: `mao.js` a `mao7.js`. Pelo ecrã: `ecra3.js`, 14 frases em fd14995 e 12 em 9096195 (parou por limite de tempo).

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h/` (pasta temporária, fora do commit).

## 7. O que não testei

- Áudio e microfone reais. As respostas faladas foram texto entregue à função que recebe a voz (`lgwHear`, `vfAnswer`).
- No ecrã, guardar as frases que perguntam o tipo de leite.
- A pergunta da dose com o Gemini Nano, e mais de dois medicamentos com dose em dúvida.
- O resto dos testes do projeto, Safari, Firefox e o APK.
