# Verificador das doses, nona ronda (T-103q)

Código novo: 3b95277. Comparado com 9096195, d99c2c7 e f524191. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `-2.md` a `-8.md`.

## Veredicto: REPROVADA, por uma falha

A regra nova resolve todas as frases da oitava ronda: cada uma fica certa ou com pergunta e aviso, até ao registo guardado. A pergunta «Qual foi a dose?» não aceita «sim» em nenhum caminho.

Falta um caso, que já vinha de f524191 e me escapou na oitava ronda. **Um medicamento que a app não conhece, com o seu frasco, ao lado de um que ela conhece, vira biberão sem aviso nesse registo:**

- «amoxicilina 250 mg/5 ml, 4 ml, e brufen 3 ml» → **biberão de 4 ml** e brufen 3 ml. A amoxicilina desaparece.

Em 9096195 também saía um biberão falso (5 ml), mas com «Não percebi bem a hora» nesse registo. Agora o único aviso é no brufen, que está certo. Respondida essa pergunta, a folha não mostra aviso nenhum.

## 1. A falha

| Frase | 9096195 | f524191 | 3b95277 |
|---|---|---|---|
| «amoxicilina 250 mg/5 ml, 4 ml, e brufen 3 ml» (também pt-BR, en, es, fr) | biberão de 5 ml **com aviso**; brufen 3 ml | biberão de 4 ml sem aviso | **biberão de 4 ml sem aviso**; pergunta só o brufen |
| «brufen 3 ml e amoxicilina 250 mg/5 ml, 4 ml» | dois registos de brufen, com aviso | igual ao novo | **brufen 3 ml com pergunta, biberão de 4 ml sem aviso** |
| «dei amoxicilina 250 mg/5 ml, 4 ml às 9 e brufen 3 ml às 10» | biberão de 5 ml com aviso, e outro de 4 ml | igual ao novo | **biberão de 4 ml às 9, sem aviso** |
| «clavamox 400 mg/5 ml, 4 ml às 9. Ben-u-ron 40 mg/ml, 3 ml às 10» | biberão de 5 ml com aviso | igual ao novo | **biberão de 4 ml às 9, sem aviso** |

- Confirmada no ecrã nas cinco línguas, até ao registo guardado, por texto e em conversa (`ecra15.js`, `ecra16.js`). A primeira frase já saía assim em d99c2c7.
- **Causa** (`vozfix.js`, `vfDose`): o texto do frasco é retirado quando há um medicamento conhecido na frase inteira (`med`). Aqui esse medicamento é o brufen, e retira-se também o frasco da amoxicilina. Sem «250 mg/5 ml», fica «amoxicilina, 4 ml», que a app lê como leite sem dúvida nenhuma.
- **Sozinha está bem:** «amoxicilina 250 mg/5 ml, 4 ml» mantém o texto e o aviso, como em 9096195.
- **Com a amoxicilina na lista de medicamentos da família não falha:** ficam os dois medicamentos certos e com pergunta. A falha é para quem não a tem na lista.
- Sem dizer o frasco, «amoxicilina 4 ml e brufen 3 ml» já dava o biberão falso sem aviso em 9096195.

## 2. A pergunta «Qual foi a dose?»

Nas cinco línguas, no ecrã, até ao registo guardado (`ecra12.js`, 145 casos, 0 errados):

| Resposta | O que acontece |
|---|---|
| «3 ml» por voz, escrito com «Saltar», com «Guardar já» ou com Enter | grava 3 ml |
| «sim», «yes», «sí», «oui», por voz ou escrito | não aceita; a pergunta ou o aviso ficam |
| «Saltar», «Guardar já», «não sei» | sem dose, com «Falta a dose. Confirma antes de guardar» |
| «Deixar sem dose» | sem dose, sem aviso, como pedido |
| Dois medicamentos, cada um com a sua resposta | cada dose no seu registo |
| Conversa | aparece a pergunta e o aviso; só tem o botão «Deixar sem dose» |

- 4046 respostas do gerador, por voz e por texto: **0 erradas**. 2588 certas, 1162 continuam com aviso, 296 sem resposta única.
- Mais 199 respostas à mão, incluindo «às 9», «40 mg/ml», «a de sempre», «3 ou 4 ml», «5 ml de paracetamol», «não dei»: nenhuma grava. A pergunta fica.

**Três pontos para decidires** (não reprovam):

1. **Em conversa, responder «3 ml» muda o leite.** Com «brufen 100 mg/5 ml e biberão de 120 ml», a folha pergunta a dose. Quem toca em «Corrigir a falar» e diz «3 ml» fica com o **biberão de 120 ml a 3 ml**, e lê «Corrigido.». O brufen continua com aviso. «o brufen foi 3 ml» funciona. É igual em 9096195, mas agora há uma pergunta no ecrã que convida a esta resposta, e não há lá campo para escrever a dose. **É o que mais convém tratar a seguir.**
2. **Meia dose vira 0,5 ml.** «half», «a half», «media» (es) e «meio» gravam 0,5 ml sem aviso. À pergunta «What was the dose?», «half» também pode ser meia dose. «meia» e «metade» em português não gravam.
3. **Em conversa a pergunta aparece em português** nas outras línguas («Qual foi a dose?»), tal como já acontecia a «Que leite?». O aviso no registo está traduzido.

Outros: «1000» e «120» gravam 1000 ml e 120 ml sem aviso. «não 3 ml», sem vírgula, grava 3 ml: tem duas leituras.

## 3. As frases da oitava ronda

Todas no ecrã até ao registo guardado (`ecra10.js`, `ecra11.js`).

| Frase | Agora |
|---|---|
| «benuron 100 mg/5 ml, dei 3 ml»; «brufem», «brufene», «bem uron», «neurofen» | sem dose, com pergunta e aviso (mais o biberão falso de 3 ml, conhecido) |
| «brufen 100 mg/5 ml, dei 3 ml. Paracetamol 120 mg/5 ml, dei 4 ml» (também en) | pergunta nos dois |
| «dei vitamina D e brufen 100 mg/5 ml, 3 ml», com «40 mg/ml», e sem frasco | «Vitamina D 3 ml» com pergunta |
| «brufen 40 mg/ml, só 3 ml e biberão de 120 ml», «cerca de», «uns», «about», «solo», «seulement» | certo, com pergunta |
| «paracetamol 40 mg/ml, 38,5 graus, 3 ml» | sem dose, com pergunta e aviso |
| «paracetamol 100 mg/ml, 15 ml de leite materno», «60 ml de leite» | leite certo, paracetamol com pergunta |

- Com «quase», «no máximo», «mais ou menos» em espanhol e francês, «roughly», «tipo»: sem dose e com aviso.
- Em «vitamina D e brufen», quem responder «Sim, 3 ml» fica com a vitamina a 3 ml e sem brufen. O nome está à vista na pergunta.

**Diferente do que descreveste:** a vírgula não conta para «dois medicamentos num registo». «dei brufen, paracetamol 3 ml» e «brufen 3 ml, vitamina D» continuam num só registo, sem pergunta. É igual em 9096195, por isso não reprova. Com «e», «mais» ou «com», pergunta.

## 4. Leite com aviso, mas perdido

- «brufen 40 mg/ml, 120 ml leite», «120 ml de Aptamil», «100 ml de sopa» → 120 ml como dose do brufen, com pergunta. Em 9096195 ficava o biberão certo.
- «brufen 40 mg/ml, 3 ml, 120 ml de leite» → dois registos de brufen, 3 ml e 120 ml, os dois com pergunta.

## 5. Conhecidos e já errados em 9096195

- «brufen 40 mg/ml, dei 3 ml», e com «e dei», «tomou» → biberão falso de 3 ml, a teu pedido. A dose agora é perguntada, mas depois de respondida o biberão falso fica sem aviso.
- Na confirmação em conversa, dizer só «sim» em «Corrigir a falar» muda o nome do medicamento para «Brufen sim» e não guarda. Acontece em todas as versões e com qualquer medicamento.
- «dei 3 gotas de vitamina D e 3 ml de brufen» → perde o brufen, com «Não percebi: «e 3»» e agora também com pergunta.

## 6. Números

| Comando | Resultado |
|---|---|
| `node massa.js 272829 5`, `node massa.js 303132 5` | 5531 e 5562 frases, com 12 famílias novas: 0 doses certas perdidas em silêncio, 0 avisos perdidos |
| `OM=1 M10=1 node massa.js 333435 4` | 4502 frases contra f524191: nenhuma pior |
| `OM=1 M9=1 node massa.js 363738 4` | 4489 frases contra d99c2c7: nenhuma pior |
| `resp9.js`, `resp9c.js` | 4046 e 199 respostas a «Qual foi a dose?» |
| `resp.js`, `resp5.js` a `resp7.js` | 4046, 813, 870 e 429 respostas: saídas iguais às da oitava ronda |
| `conf.js`, `conf5.js` a `conf8.js` | 366 correções: iguais às de f524191 à mesma hora |
| `ecra6.js` a `ecra16.js` | no ecrã até ao registo guardado, 0 erros de JavaScript |
| `mao13.js` a `mao23.js` | à mão, com f524191 ao lado |
| `voz.js`, `corpus.js` | 4664 e 670 frases: 4 e 12 diferenças para 9096195, como antes |
| `doses.test.js`, `hora-entre.test.js` | 774/774 e 23/23. Não apanham a falha do ponto 1 |

O gerador só usa medicamentos conhecidos, por isso não apanha a falha do ponto 1. Conta os avisos por frase, não por registo.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h9/` (pasta temporária, fora do commit).

## 7. O que não testei

- Áudio e microfone reais, e a leitura em voz alta (mãos livres). A voz foi texto entregue a `lgwHear` e `vfAnswer`.
- Uma correção para a falha: a causa vem da leitura do código e das frases.
- A pergunta com o Gemini Nano, o resto dos testes do projeto, Safari, Firefox e o APK.
