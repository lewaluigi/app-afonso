# Verificador das doses, décima ronda (T-103q)

Código novo: d096ce6. Comparado com 9096195 e 3b95277. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `-2.md` a `-9.md`.

## Veredicto: REPROVADA, por duas falhas

1. **O medicamento desconhecido continua a virar biberão sem aviso quando a frase usa só vírgulas.** «amoxicilina 250 mg/5 ml, 4 ml, brufen 3 ml» dá um biberão de 4 ml. Com «e», «e» depois de vírgula, ponto, «;» ou «depois», ficou resolvido.
2. **A resposta a «Quanto tempo mamou?» grava-se como dose.** Em «mamou à esquerda e dei brufen 40 mg/ml, 3 ml», quem diz «15» fica com **brufen 15 ml**, sem aviso. É uma falha nova, do ponto 2 desta correção.

As frases da nona ronda ligadas por «e» ou por ponto estão resolvidas. O leite já não muda com «3 ml», e as perguntas em conversa estão traduzidas.

## 1. Falha: medicamento desconhecido separado por vírgula

| Frase | 9096195 | 3b95277 | d096ce6 |
|---|---|---|---|
| «amoxicilina 250 mg/5 ml, 4 ml, brufen 3 ml» (também pt-BR, en, es, fr) | biberão de 5 ml **com pergunta e aviso na hora**; brufen 3 ml | biberão de 4 ml sem aviso | **biberão de 4 ml sem aviso**; pergunta só o brufen |
| «amoxicilina 250 mg/5 ml, 4 ml às 9, brufen 3 ml às 10» | biberão de 5 ml com aviso na hora | igual ao novo | **biberão de 4 ml às 9, sem aviso** |
| «brufen 3 ml, amoxicilina 250 mg/5 ml, 4 ml» (cinco línguas) | dois registos de medicamento, um com aviso | igual ao novo | brufen 3 ml com pergunta, **biberão de 4 ml sem aviso** |
| «novalgina 50 mg/ml, 3 ml, paracetamol 4 ml» | biberão de 3 ml com aviso na hora | igual ao novo | **biberão de 3 ml sem aviso** |

- É a mesma falha da nona ronda, com outra ligação. Já vinha de 3b95277.
- Confirmada no ecrã, por texto e em conversa, até ao registo guardado: a primeira frase nas cinco línguas, a segunda por texto em português e a terceira em português (`ecra17.js`). Respondida a pergunta do brufen, a folha não mostra aviso nenhum.
- **Causa** (`vozfix.js`): a frase é cortada em «;», ponto, «e» e palavras como «depois», mas não na vírgula. O brufen fica na mesma parte do frasco da amoxicilina, conta como medicamento conhecido, e o texto do frasco é retirado.
- **Com a amoxicilina na lista da família não falha:** os dois medicamentos ficam certos e com pergunta (`fam2.js`).

Contagem com o aviso visto registo a registo (`desc.js`, 1728 frases, cinco línguas, por texto). Conta as frases com um biberão falso sem dúvida nesse registo:

| Ordem e ligação | Frases | 9096195 | 3b95277 | d096ce6 |
|---|---|---|---|---|
| desconhecido **,** conhecido | 120 | 72 | 120 | **120** (48 tinham aviso em 9096195) |
| conhecido **,** desconhecido | 120 | 64 | 60 | **60** (30 estavam sem biberão mudo em 9096195) |
| desconhecido «e» conhecido (pt e pt-BR) | 64 | 16 | 64 | 0 |
| desconhecido, «e» conhecido (pt e pt-BR) | 64 | 36 | 64 | 8, já assim em 9096195 |
| desconhecido **.** conhecido | 120 | 72 | 120 | 24, já assim em 9096195 |
| conhecido **.** desconhecido | 120 | 64 | 60 | 8, já assim em 9096195 |

**Caso raro, com três medicamentos:** «brufen 40 mg/ml, 3 ml e zyrtec 1 mg/ml, 4 ml e ben-u-ron 5 ml» dá agora um biberão de 4 ml sem aviso nesse registo. Em 3b95277 não aparecia, e em 9096195 era «Não percebi». Só acontece com o desconhecido em «N mg/ml» no meio e com frasco no primeiro. Pouca gente o diz assim, por isso não o conto como falha à parte.

## 2. Falha: a resposta a outra pergunta passa a dose

A folha mostra duas perguntas ao mesmo tempo: «Foi 3 ml?» e «Quanto tempo mamou?». Por baixo está «Corrigir a falar».

| Frase | Resposta | 9096195 | 3b95277 | d096ce6 |
|---|---|---|---|---|
| «mamou à esquerda e dei brufen 40 mg/ml, 3 ml» | «15» | medicamento «Gotas 15» sem dose, com aviso na hora | «Gotas 15» 3 ml, com aviso | **Brufen 15 ml, sem aviso** |
| a mesma | «foram 10» | «Gotas 10» sem dose, com aviso na hora | «Gotas 10» 3 ml, com aviso | **Brufen 10 ml, sem aviso** |
| «mamou à esquerda às 9 e dei brufen 30 ml às 10» | «10» | «Gotas 10» 30 ml, sem aviso | «Gotas 10» 30 ml, com aviso | **Brufen 10 ml, sem aviso** |
| «acordou às 8 e dei brufen 40 mg/ml, 3 ml» («A que horas adormeceu?») | «7» | «Gotas 7» sem dose, com aviso na hora | «Gotas 7» 3 ml, com aviso | **Brufen 7 ml, sem aviso** |

- Igual em pt-BR, en («it was 10»), es e fr. Confirmada no ecrã até ao registo guardado (`ecra18.js`).
- A dose estava certa (3 ml). A resposta troca-a, apaga a dúvida, diz «Corrigido.», e a pergunta «Quanto tempo mamou?» continua no ecrã.
- Já era mau antes: o nome virava «Gotas 15». Mas a dose nunca passava a 15 ml, e em 3b95277 o aviso ficava.
- **Causa** (`corrigir.js`, `vfAnswer`): a regra nova só se afasta quando há uma pergunta de `ml` por responder. Não olha para as de tempo de mama (`min`) nem de hora (`when`).
- «15 minutos», «10 min» e «às 7» não falham: avisa ou corrige a hora.
- Com «tirei leite» ou «bebeu» sem quantidade, a pergunta dos ml protege: não toca na dose.

## 3. Ponto 2, o resto

**Funciona:** com «brufen 100 mg/5 ml e biberão de 120 ml», «3 ml», «3», «foram 3 ml», «não, 3 ml», «sim, 3 ml», «dei 3 ml» e «5 gotas» mudam o brufen e o leite fica em 120 ml. «90 ml», «bebeu 90 ml» e «o leite foi 12 ml» mudam o leite. «tirei 10 ml» e «a bomba foi 10 ml» mudam a extração. «38,5» não vira dose.

**Em mãos livres, com dois medicamentos em dúvida, a app cala-se.** Depois de «5 ml», o aviso «Não sei qual registo corrigir» aparece só escrito e o microfone não volta a abrir. Em 3b95277 dizia-o em voz alta e voltava a ouvir (`maos.js`). Não grava nada, por isso não reprova, mas é uma perda desta correção.

**Continua a mudar o leite, igual a 9096195:** «não 3 ml» (sem vírgula), «3 ml às 9», «tomou 3 ml», «leva 3 ml», «acho que foram 3 ml». O leite passa a 3 ml, e o brufen fica com o aviso.

**Duas leituras, para decidires** (não contam como falha). Uma quantidade sozinha também pode corrigir outro registo, e agora vai sempre para o medicamento, sem aviso:

| Frase | Resposta | 3b95277 | d096ce6 |
|---|---|---|---|
| «pesa 5,2 kg e brufen 40 mg/ml, 3 ml» | «5,4» | «Não sei qual registo corrigir» | Brufen 5,4 ml |
| «tirei 12 ml e dei brufen 40 mg/ml, 3 ml» | «foram 10 ml» | «Não sei qual registo corrigir» | Brufen 10 ml |
| «brufen 40 mg/ml, 3 ml e bebeu 15 ml de leite» | «foram 12 ml» | leite 12 ml | Brufen 12 ml |
| «brufen 30 ml às 9 e paracetamol 4 ml às 10» | «5 ml» | «Não sei qual registo corrigir» | Brufen 5 ml |
| «amoxicilina 250 mg/5 ml, 4 ml, e brufen 3 ml» | «4 ml» | biberão falso de 4 ml | Brufen 4 ml |
| «dei brufen 100 mg/5 ml depois do banho» | «9» (hora) | «Gotas 9» com aviso | Brufen 9 ml; fica só a dúvida da hora |

As duas primeiras são as que mais me preocupam: o número está muito mais perto do peso ou da extração do que da dose. Em 9096195 o rascunho destas frases já saía errado, exceto na de «brufen 30 ml», onde a resposta dava «Não sei qual».

## 4. Pontos 3 e 4

- **«meio» sozinho, sem dose à vista:** deixa a dúvida em «meio», «só meio», «half», «a half», «it was half», «medio», «media» e «demi». «meio ml» e «um e meio» continuam a contar. Ficam por apanhar «sim, meio», «yes, half», «sí, media» e «the half», que gravam 0,5 ml. Pouca gente responde assim a «Qual foi a dose?».
- Em conversa, «meio» deixa a dúvida, mas muda o nome para «Brufen meio». Já era assim em 9096195.
- **Perguntas em conversa:** 66 frases em pt-BR, en, es e fr (`perg.js`). Todas as perguntas e botões traduzidos, também as agrupadas («Which milk in both bottles?»), sem tradução dupla.

## 5. Certo em 3b95277 e agora só com aviso

O corte no «e» apanha também as horas e o «e era». Não reprova, porque a dose é perguntada e em 9096195 já saía assim, mas são frases normais que pioraram:

| Frase | 3b95277 | d096ce6 |
|---|---|---|
| «dei brufen às nove e trinta, 40 mg/ml, 3 ml», «às 9 e 15», es «a las nueve y cuarto», fr «à 9h et demie» | brufen 3 ml, com pergunta | brufen sem dose, com pergunta, e biberão falso de 3 ml com dúvida na hora |
| «dei brufen às 9 e um quarto, 100 mg/5 ml, 3 ml» | «Foi 3 ml?» | «Foi 5 ml?» |
| «dei brufen. 100 mg/5 ml, 3 ml» | «Foi 3 ml?» | «Foi 5 ml?» |
| «dei brufen e era o de 40 mg/ml, 3 ml», «dei brufen mas o de 40 mg/ml, 3 ml» | brufen 3 ml, com pergunta | brufen sem dose, com pergunta, e **biberão falso de 3 ml sem aviso, igual a 9096195** |

«às 9 e meia» continua bem em português e espanhol.

## 6. Já era assim em 9096195

- «zyrtec 1 mg/ml, 2,5 ml, brufen 3 ml»: biberão falso sem aviso nas três versões. O mesmo com «domperidona 1 mg/ml, 2 ml antes de mamar».
- «amoxicilina 250 mg/5 ml, 4 ml e brufen 3 ml» (sem vírgula antes do «e»): brufen com 250 ml. Agora pergunta «Foi 250 ml?», antes ficava calado.
- «o brufen está em casa. O frasco diz 40 mg/ml e dei 3 ml»: dois biberões falsos.
- Dizer «sim» na confirmação muda o nome para «Brufen sim» e não guarda. Em mãos livres, com um medicamento no rascunho, **«sim» à pergunta «Guardo?» nunca guardou nestes ensaios, em nenhuma versão**.
- Conhecido, a teu pedido: «brufen 40 mg/ml, dei 3 ml» dá um biberão falso.

## 7. Números

| Comando | Resultado |
|---|---|
| `node massa.js 464748 5` | 5562 frases contra 9096195: 0 doses certas perdidas em silêncio, 0 avisos perdidos |
| `OM=1 M11=1 node massa.js 495051 5` | 5588 frases contra 3b95277: nenhuma pior |
| `desc.js` | 1728 frases com medicamento desconhecido: tabela do ponto 1 |
| `mao24.js`, `mao25.js`, `vfa.js`, `vfa2.js`, `maos.js` | 55 e 47 frases, perto de 240 respostas na confirmação, 16 conversas em mãos livres |
| `resp9.js` | 4046 respostas a «Qual foi a dose?»: só mudou «half», que agora deixa a dúvida |
| `resp.js`, `resp5.js` a `resp7.js` | saídas iguais às da nona ronda |
| `conf.js`, `conf5.js` a `conf8.js` | 366 correções: iguais às de 3b95277 à mesma hora |
| `ecra6.js` a `ecra12.js` | totais iguais aos da nona ronda, 0 erros de JavaScript |
| `mao13.js` a `mao23.js` | nenhum aviso de 9096195 perdido por frase |
| `voz.js`, `corpus.js` | 4664 e 671 frases: 4 e 12 diferenças para 9096195, como antes |
| `doses.test.js`, `hora-entre.test.js` | 783/783 e 23/23. Não apanham as duas falhas |

O `massa.js` só usa medicamentos conhecidos e conta os avisos por frase, por isso não vê a falha 1.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h10/` (pasta temporária, fora do commit).

## 8. O que não testei

- Áudio e microfone reais. Em mãos livres, a leitura em voz alta e o microfone foram simulados com texto.
- Uma correção para as falhas: as causas vêm da leitura do código e das frases.
- O Gemini Nano, o resto dos testes do projeto, Safari, Firefox e o APK.
