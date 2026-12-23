# Verificador das doses, décima primeira ronda (T-103q)

Código novo: f8b15bd. Comparado com 9096195 e d096ce6. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `-2.md` a `-10.md`.

## Veredicto: REPROVADA, por uma falha

**O aviso novo desaparece quando se diz «bebé» ou qualquer palavra de leite ao pé do medicamento.** «dei ao bebé amoxicilina 250 mg/5 ml, 4 ml, brufen 3 ml» grava um **biberão de 4 ml sem nenhum aviso**.

A app procura uma palavra de leite para saber se o biberão foi mesmo dito. Uma delas é «bebe», e «bebé», «bebê» e «bébé» ficam iguais a «bebe» quando se tiram os acentos.

As duas falhas da décima ronda estão resolvidas nas frases que lá apontei. O aviso aparece e aguenta tudo o que experimentei. As horas com «e» ficaram certas, com uma exceção em francês que continua só com aviso.

## 1. A falha

| Frase | 9096195 | d096ce6 | f8b15bd |
|---|---|---|---|
| «dei ao bebé amoxicilina 250 mg/5 ml, 4 ml, brufen 3 ml» | biberão de 5 ml **com pergunta e aviso na hora** | biberão de 4 ml sem aviso | **biberão de 4 ml sem aviso** |
| pt-BR «o bebê tomou amoxicilina 250 mg/5 ml, 4 ml, dipirona 3 ml» | igual, com aviso | sem aviso | **sem aviso** |
| es «el bebé tomó amoxicilina 250 mg/5 ml, 4 ml, apiretal 3 ml» | igual, com aviso | sem aviso | **sem aviso** |
| fr «bébé a pris amoxicilline 250 mg/5 ml, 4 ml, doliprane 3 ml» | igual, com aviso | sem aviso | **sem aviso** |
| «amoxicilina 250 mg/5 ml, 4 ml **com leite**, brufen 3 ml», «no biberão», «misturado no leite», «antes do leite» | biberão de 5 ml com aviso | sem aviso | **sem aviso** |
| en «amoxicillin 250 mg/5 ml, 4 ml **with milk**, calpol 3 ml», «in the bottle» | biberão de 5 ml com aviso | sem aviso | **sem aviso** |
| «**bebeu** 4 ml de amoxicilina 250 mg/5 ml, brufen 3 ml» | biberão de 4 ml com aviso | sem aviso | **sem aviso** |

- **É nova?** Já vinha de d096ce6. Em 9096195 havia aviso. A correção desta ronda devia tapá-la e não tapa.
- **Fica gravada sem aviso?** Sim. Confirmei no ecrã, por texto e em conversa, até ao registo guardado, em pt, pt-BR, es, fr e en (`ecra19.js`). Respondida a pergunta do brufen, a folha não mostra aviso nenhum.
- Em inglês «baby» não falha: só conta como leite nas outras línguas.
- **Causa** (`ledger.js`, a lista `MW`): basta uma palavra de leite na mesma parte da frase para o aviso não aparecer, mesmo que essa palavra não seja do valor. A lista tem «bebe», e o texto chega lá sem acentos.
- A exceção é «dei ao bebé amoxicilina 250 mg/5 ml, 4 ml» sozinha ou seguida de «, e brufen 3 ml»: aí mantém-se o aviso antigo na hora.

Contagem lida na folha (`desc2.js`, 138 frases com amoxicilina, zyrtec ou novalgina, em 5 línguas e 2 modos, 276 leituras). Conta os biberões falsos sem nenhum aviso escrito. Escolhi as frases para atacar a lista de palavras, por isso os números não são uma média do uso normal:

| Versão | Biberão falso sem aviso |
|---|---|
| 9096195 | 120 |
| d096ce6 | 224 |
| f8b15bd | **164**, dos quais 64 em leituras que em 9096195 tinham aviso |

Sem palavra de leite nem «bebé», o resultado é 0 em todas as ligações por vírgula. Aí a correção funciona, e até apanha «zyrtec 1 mg/ml, 2,5 ml, brufen 3 ml», que era mudo em 9096195.

## 2. O aviso novo

**Aparece onde não devia?** Sim, em leite dito de forma normal, mas sem mudar nenhum valor. Não conta como falha:

- «brufen 40 mg/ml, 3 ml. **Tomou 120 ml** às 10», «Dei 120 ml», «Fez 120 ml», «bebia 120 ml», «Comeu 120 ml», «um bibe de 120 ml», «suplemento de 30 ml», «60 ml de água».
- pt-BR «Tomou 120 ml»; en «Fed», «Had», «Took», «Finished 120 ml», «Feed of 120 ml»; es «Tomó 120 ml»; fr «Il a pris 120 ml».
- Numa conversa longa, basta um «mg/ml» para marcar um «tomou 120 ml» de outra hora. 120 ml não é dose de medicamento nenhum, por isso o aviso soa a falso.
- Com «bebeu», «biberão», «mamadeira», «leite», «fórmula», «drank», «bottle», «bebió» ou «a bu» não aparece, como deve ser.

**Sobrevive?** (`viva.js`, 34 ações)

| Ação | O aviso |
|---|---|
| Responder à dose do outro medicamento, ou a «Que leite?» | fica |
| Corrigir a falar: hora, quantidade, «o leite foi 90 ml», «não foram 4 ml, foram 5 ml» | fica |
| Abrir o registo e tocar em «OK», mudar a hora na linha, «Voltar a ler» | fica |
| Escolher «Fórmula», ou corrigir para «o leite foi 90 ml» | fica na mesma, apesar de já estar confirmado que é leite |
| Mãos livres | **não é lido em voz alta** |

- **Mãos livres:** com «zyrtec 1 mg/ml, 2,5 ml», a app diz «Biberão de 2.5 ml. Guardo?», e «sim» grava o leite. É igual em 9096195 e em d096ce6, por isso não reprova. O aviso está só escrito, e quem usa mãos livres não olha para o ecrã.
- Não há pergunta. Em «Falta saber» aparece só «Que leite?», que empurra para a resposta errada.
- «não era leite, era amoxicilina» muda o nome do **outro** medicamento para «Brufen leite amoxicilina». O biberão fica.

## 3. A quantidade dita sozinha

**Resolvido:** as respostas da décima ronda («15», «foram 10», «7», «5,4», «foram 10 ml», «5 ml») já não mudam a dose, nas cinco línguas. Com dois medicamentos em dúvida, em mãos livres, a app volta a falar e a ouvir.

**Mas ainda muda a dose quando o número pode ser de outro registo.** Dizem que só muda «quando não pode ser de outro registo», e não é bem assim:

| Frase | Resposta | 9096195 | d096ce6 e f8b15bd |
|---|---|---|---|
| «dormiu 2 horas e dei brufen 40 mg/ml, 3 ml» (também en, es, fr) | «foram 4» | «Gotas 4» sem dose, com aviso na hora | **Brufen 4 ml, sem aviso** |
| «dormiu das 9 às 11 e dei brufen 30 ml» | «foram 10» | «Gotas 10» 30 ml, sem aviso | Brufen 10 ml, sem aviso |
| «tirei 35 ml e dei brufen 40 mg/ml, 3 ml» | «foram 15 ml» | biberão de 15 ml | Brufen 15 ml, sem aviso |
| «bebeu 40 ml de leite e dei brufen 40 mg/ml, 3 ml» | «foram 10 ml» | «Não sei qual registo corrigir» | Brufen 10 ml, sem aviso |
| «bebeu 120 ml às 10 e dei brufen 40 mg/ml, 3 ml às 11» | «9» | «Gotas 9», com aviso na hora | Brufen 9 ml, sem aviso |

- Já vinham de d096ce6, não são novas. Ficam gravadas sem aviso.
- **Não reprovam**, pela mesma regra da décima ronda: têm duas leituras, a única pergunta sobre um número é a da dose, e a folha mostra a dose nova. **A do sono é a que mais me preocupa.** O sono foi deixado de fora de propósito no código (`r.k !== 'sleep'`).
- O leite e a extração só travam a mudança até 30 ml. Com 35 ou 40 ml no rascunho, «15 ml» vai para o medicamento.

**Preço da mudança:** «3», «três» e «2,5», sem dizer «ml», deixaram de responder à dose quando há dúvida na hora, como em «brufen 100 mg/5 ml e biberão de 120 ml». A app diz «Não sei qual registo corrigir». «3 ml» funciona, exceto com outro medicamento, ou com leite ou extração até 30 ml no rascunho.

Isto apanha um caso conhecido: em «brufen 40 mg/ml, dei 3 ml» há um biberão falso de 3 ml, e responder «3 ml» à pergunta da dose já não a preenche, nas cinco línguas. Em d096ce6 preenchia. A dúvida da dose mantém-se, por isso não conta como falha.

## 4. As horas com «e»

Certas agora, e antes só com aviso: «às nove e trinta», «9 e 15», «9 e um quarto», «nove e vinte e cinco», «9 e 15 da manhã», es «nueve y cuarto» e «9 y veinte», fr «9h et quart» e «9h et demie», pt-BR «nove e quinze».

**Não encontrei nenhuma frase certa em d096ce6 que ficasse errada sem aviso.** Três notas:

- fr «à neuf **heures** et quart» e «neuf heures et demie» continuam cortadas: sem dose e com biberão falso de 3 ml, os dois com aviso, como em 9096195.
- «brufen 3 ml às 9 e **um** zyrtec 1 mg/ml, 2,5 ml», ou «e **uma** amoxicilina» (também en, es, fr): o «um» passa por hora. Os dois medicamentos juntam-se num só registo, com pergunta na dose, e os 2,5 ml ficam em «Não percebi». Em d096ce6 já saía mal, com dois registos de brufen e aviso. Muda a forma do erro, não o torna mudo.
- «dei brufen às 9 e um biberão de 120 ml, 40 mg/ml, 3 ml» perde a dúvida na hora do biberão de 120 ml, que d096ce6 e 9096195 tinham. A frase é forçada e já saía com um biberão falso de 3 ml mudo.

## 5. Já era assim em 9096195

Biberão falso, mudo nas três versões. O aviso novo podia apanhá-los e não apanha, porque há uma palavra de leite na mesma parte da frase:

- «bebeu 120 ml, zyrtec 1 mg/ml, 2,5 ml»; «biberão de 120 ml e amoxicilina 250 mg/5 ml, 4 ml»; en «drank 120 ml, zyrtec 1 mg/ml, 2.5 ml». Na segunda, a hora do biberão de 120 ml tem aviso, o de 4 ml não. **São frases normais e juntam um biberão de 120 ml com outro de 2,5 ml.**
- «o bebé tomou zyrtec 1 mg/ml, 2,5 ml»; «zyrtec 1 mg/ml, 2.5 ml before the bottle» (en).

Sem «mg/ml» na frase, também igual: «amoxicilina 4 ml e brufen 3 ml» continua mudo. Dizer «sim» na confirmação continua a mudar o nome para «Brufen sim».

## 6. Números

| O quê | Resultado |
|---|---|
| Frases geradas contra 9096195 (`massa.js`, semente 575859) | 5551: certas 2803 antes, 5044 agora. 3 mudam de valor, «brufen ,5 ml» passa de 5 para 0,5 ml, sempre com pergunta |
| Frases geradas contra d096ce6 (semente 606162) | 5576: 5065 certas nas duas, nenhuma pior |
| Respostas à pergunta da dose (`resp*.js`) | iguais às da décima ronda |
| Correções na confirmação (`m_conf*.js`) | 366, com o mesmo resultado em d096ce6 |
| Frases sem frasco, iguais a 9096195 (`voz.js`, `corpus.js`) | 4 diferentes em 4664 e 12 em 671, como na décima ronda |
| Ecrã até ao registo guardado (`ecra6.js` a `ecra19.js`) | 0 erros de JavaScript. Nos `ecra6` a `ecra16`, que já existiam, a diferença que vi é a resposta «3 ml» descrita no ponto 3 |
| Testes do projeto | `doses.test.js` 849 de 849, `hora-entre.test.js` 23 de 23 |

As frases geradas não têm medicamentos desconhecidos com «bebé», por isso não apanham a falha do ponto 1. Os 849 testes do projeto também passam com ela.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h11/` (pasta temporária, fora do commit). O `lib.js` já conta o aviso novo. As tabelas dos pontos 1 e 2 leem o texto da folha, não o campo interno.

## 7. O que não testei

- Áudio e microfone reais. Em mãos livres, a fala e o microfone foram simulados com texto.
- A junção com o Gemini Nano. No código, uma discordância do Nano substitui o aviso novo pelo dele, e a resposta a essa pergunta apaga-o. Não consegui provocá-lo.
- Uma correção para a falha: a causa vem da leitura do código e das frases.
- O resto dos testes do projeto, Safari, Firefox e o APK.
