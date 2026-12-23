# Verificador das doses, décima segunda ronda (T-103q)

Código novo: c6227d0. Comparado com 9096195 e f8b15bd. Só verificação, nada foi corrigido. Rondas anteriores: `d-verificador-doses.md` e `-2.md` a `-11.md`.

## Veredicto: REPROVADA, por duas falhas

1. **O aviso continua a faltar quando a palavra de leite vem mesmo antes da quantidade.** «amoxicilina 250 mg/5 ml **com leite 4 ml**, brufen 3 ml» grava um biberão de 4 ml sem aviso. Já vinha de f8b15bd.
2. **O limite dos 30 ml tirou o aviso ao soro oral.** «brufen 40 mg/ml, 3 ml e **soro oral 50 ml**» grava um biberão de 50 ml sem aviso. É nova.

As frases que reprovaram a décima primeira ronda estão todas certas: 0 biberões falsos sem aviso nas 138 frases, contra 164 em f8b15bd. O aviso é lido em mãos livres nas cinco línguas. A quantidade dita sozinha já não muda a dose com um sono ou um leite no rascunho.

## 1. Falha: «com leite 4 ml», «antes do biberão 4 ml»

| Frase | 9096195 | f8b15bd | c6227d0 |
|---|---|---|---|
| «amoxicilina 250 mg/5 ml com leite 4 ml, brufen 3 ml» | biberão de 5 ml **com aviso na hora** (e brufen de 250 ml) | biberão de 4 ml sem aviso | **biberão de 4 ml sem aviso** |
| «amoxicilina 250 mg/5 ml antes do biberão 4 ml, brufen 3 ml», «no biberão 4 ml» | biberão de 5 ml com aviso, brufen certo | sem aviso | **sem aviso** |
| pt-BR «amoxicilina 250 mg/5 ml antes da mamadeira 4 ml, dipirona 3 ml» | igual, com aviso | sem aviso | **sem aviso** |
| en «amoxicillin 250 mg/5 ml before the bottle 4 ml, calpol 3 ml», «mixed with milk 4 ml» | igual, com aviso | sem aviso | **sem aviso** |
| es «amoxicilina 250 mg/5 ml antes del biberón 4 ml, apiretal 1 ml», «con la leche 4 ml» | igual, com aviso | sem aviso | **sem aviso** |
| fr «amoxicilline 250 mg/5 ml avant le biberon 4 ml, doliprane 3 ml», «avec du lait 4 ml» | igual, com aviso | sem aviso | **sem aviso** |
| «dei no biberão 4 ml amoxicilina 250 mg/5 ml, brufen 3 ml» (sem «de») | biberão de 4 ml com aviso | sem aviso | **sem aviso** |

- **É nova?** Não, já vinha de f8b15bd e de rondas anteriores. Em 9096195 havia aviso.
- **Fica gravada sem aviso?** Sim. Confirmei no ecrã até ao registo guardado nas cinco línguas (`ecra20.js`). Em mãos livres, «zyrtec 1 mg/ml antes do biberão 2,5 ml» é lido «Biberão de 2.5 ml. Guardo?», sem o aviso.
- **Causa** (`ledger.js`, função `said`): «leite» ou «biberão» seguido de um número conta sempre como leite dito. Não olha para o que vem antes («com», «no», «antes do», «misturado com») nem para o medicamento que já foi dito na mesma parte.
- **A outra ordem está certa:** «4 ml com leite», «4 ml no biberão» e «dei no biberão 4 ml **de** amoxicilina» têm aviso.

Contagem na folha (`desc3.js`, 276 frases escolhidas para esta falha, 5 línguas e 2 modos, 552 leituras):

| Versão | Biberão falso sem aviso |
|---|---|
| 9096195 | 190 |
| f8b15bd | 394 |
| c6227d0 | **394**, dos quais 204 em leituras que em 9096195 tinham aviso |

Nesta ordem de palavras, a correção não mudou nada.

## 2. Falha: soro oral acima de 30 ml

| Frase | 9096195 | f8b15bd | c6227d0 |
|---|---|---|---|
| «brufen 40 mg/ml, 3 ml e soro oral 50 ml», «e bioral 50 ml», «soro oral 100 ml às 10» | biberão de 50 ml com aviso na hora | biberão de 50 ml **com o aviso novo** | **biberão de 50 ml sem aviso** |
| pt-BR «dipirona 50 mg/ml, 3 ml e soro caseiro 60 ml», «Pedialyte 60 ml» | igual, com aviso | com aviso | **sem aviso** |
| en «calpol 24 mg/ml, 3 ml and dioralyte 60 ml» | igual, com aviso | com aviso | **sem aviso** |
| es «apiretal 100 mg/ml, 1 ml y suero oral 50 ml» | igual, com aviso | com aviso | **sem aviso** |
| fr «doliprane 24 mg/ml, 3 ml et adiaril 60 ml» | igual, com aviso | com aviso | **sem aviso**, mas fica uma nota com o texto |

- **É nova.** O aviso de f8b15bd apanhava estas frases. Fica gravada sem aviso, confirmado no ecrã em português.
- **É menos grave do que a primeira.** A dose do brufen fica certa. O engano é contar o soro como leite, e «soro oral 50 ml» dito sozinho já dá um biberão sem aviso nas três versões. Em 9096195 o aviso era na hora, não no leite.
- Reprova pela regra: é uma frase normal, fica errada sem aviso e antes avisava. Se decidirem que o soro contado como leite é um problema à parte, só a falha 1 reprova.
- O mesmo limite cala «amoxicilina 250 mg/5 ml, **40 ml**, brufen 3 ml» (e 35 ml), que f8b15bd e 9096195 avisavam. Ninguém dá 40 ml, mas é o que sai de um «4» mal ouvido.

## 3. A regra «dito como leite»

**Certo (o leite sem aviso, o medicamento com ele):**

- «bebeu 5 ml de leite, amoxicilina 250 mg/5 ml, 5 ml» e «biberão de 5 ml e amoxicilina 250 mg/5 ml, 5 ml»: com duas quantidades iguais, só a do medicamento tem aviso.
- «bebeu quinze mililitros de leite», «25 ml de fórmula», «biberão com 25 ml de leite», «leite materno, 25 ml», «biberão de leite materno de 20 ml»: sem aviso, e bem.
- «amoxicilina 250 mg/5 ml, quatro ml, brufen três ml» e «bebeu quatro ml de amoxicilina»: com aviso, e bem.
- «brufen 40 mg/ml, 3 ml. Tomou 120 ml às 10»: já não tem o aviso a mais da ronda anterior.

**Aviso a mais em leite dito de forma normal** (valor certo, não é falha). Todos até 30 ml, ou iguais ao número do frasco:

- «bebeu 20 ml», «bebeu 30 ml às 10», «bebeu 20 ml **do biberão**», «biberão às 9 de 25 ml», «suplemento de 20 ml», «20 ml de colostro», «bebeu 30 de leite», en «20 ml of expressed milk». Em f8b15bd não o tinham, exceto o suplemento. Um recém-nascido bebe estas quantidades, por isso vai aparecer muitas vezes nas primeiras semanas.
- «tomou **100 ml**, brufen **100 mg**/5 ml, 3 ml» e en «took 120 ml, calpol 120 mg/5 ml, 3 ml»: 100 e 120 são frascos e biberões comuns. Com «bebeu» não aparece.

**Onças:** «drank 1 oz of milk» e «4 oz bottle» dão um biberão sem quantidade, nas três versões. O aviso não se aplica e não há valor errado.

**Força do frasco dita com «miligrama por mililitro»** (sem aviso, já era assim em 9096195, salvo o inglês):

- «zyrtec 1 miligrama por mililitro, 2,5 ml» e «domperidona 1 miligrama por mililitro, 2 mililitros» dão um biberão sem aviso nas três versões. «1 mg por ml» e «250 miligramas por 5 mililitros, 4 mililitros» têm aviso. **É assim que se fala, por isso o aviso falta em muitas frases ditadas.**
- en «zyrtec one milligram per ml, two and a half ml» grava um biberão de 2,5 ml sem aviso. Em 9096195 era um biberão sem quantidade, com aviso na hora. Já vinha de rondas antigas, desde pelo menos fd14995, e não a tinha apontado. Com a palavra inteira, «milliliter», há aviso na hora. Não a conto para o veredicto, porque o ditado costuma escrever algarismos, mas conto-a como risco.

## 4. Mãos livres

| O que se diz | O que acontece |
|---|---|
| «zyrtec 1 mg/ml, 2,5 ml» (5 línguas) | «Biberão de 2.5 ml. **Isto pode ser um medicamento, e não leite: confirma.** Guardo?» |
| «bebeu 120 ml, zyrtec 1 mg/ml, 2,5 ml» | o aviso é lido só no biberão de 2,5 ml |
| Dois medicamentos desconhecidos | lido duas vezes, uma por registo |
| «sim» | grava o biberão falso, depois de ouvido o aviso |
| «não», «não, é um medicamento» | não grava, e aparece «Não guardei. Corrige e toca em Guardar» |
| **«confirmo», «confirma», «é leite», «é um medicamento»** | **não grava, não diz nada e deixa de ouvir** |

A última linha merece atenção. O aviso acaba em «confirma», e quem responde «confirmo» fica a pensar que gravou. Não grava nada errado, por isso não é falha, mas perde-se o registo se ninguém olhar para o ecrã.

O «Não percebi bem a dose» continua a não ser lido em mãos livres, como em 9096195 e f8b15bd.

## 5. A quantidade dita sozinha

- **Resolvido:** todos os casos com duas leituras da décima primeira ronda («dormiu 2 horas…» com «foram 4», «tirei 35 ml…» com «foram 15 ml», «bebeu 40 ml de leite…» com «foram 10 ml», «bebeu 120 ml às 10…» com «9») dizem agora «Não sei qual registo corrigir» e a dose não muda. Também em en, es e fr.
- **Continua a funcionar:** «2 ml» e «2» respondem à dose quando não há dúvida, também com um leite de 120 ml no rascunho.
- **Preço:** com um sono no rascunho, «4» já não responde à dose, só «4 ml». Não grava nada errado.
- **Fica de fora, com duas leituras:** com «tirei leite 15 minutos à esquerda, 60 ml», «foram 10» muda o brufen para 10 ml. Já vinha de f8b15bd.

## 6. Números

| O quê | Resultado |
|---|---|
| As 138 frases da décima primeira ronda (`desc2.js`) | 276 leituras: 0 biberões falsos sem aviso (120 em 9096195, 164 em f8b15bd) |
| Frases geradas contra 9096195 (`massa.js`, semente 686970) | 5569: certas 2989 antes, 5062 agora. 3 mudam de valor, «calpol ,5 ml» passa de 5 para 0,5 ml, sempre com pergunta |
| Frases geradas contra f8b15bd (semente 717374) | 5595: 5086 certas nas duas, nenhuma pior |
| Respostas à pergunta da dose (`resp*.js`), frases sem frasco (`voz.js`, `corpus.js`) | iguais às da décima primeira ronda |
| Correções na confirmação (`m_conf*.js`) | 366, com o mesmo resultado em f8b15bd |
| Ecrã até ao registo guardado (`ecra6.js` a `ecra18.js`) | só muda «foram 3» com um sono, que agora diz «Não sei qual registo corrigir» |
| Testes do projeto | `doses.test.js` 874 de 874, `hora-entre.test.js` 23 de 23. Passam com as duas falhas |

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h12/` (pasta temporária, fora do commit).

## 7. O que não testei

- Áudio e microfone reais. Em mãos livres, a fala e o microfone foram simulados com texto.
- A junção com o Gemini Nano e uma correção para as falhas.
- A persistência do aviso depois de corrigir: foi testada na décima primeira ronda e esse código não mudou.
- O resto dos testes do projeto, Safari, Firefox e o APK.
