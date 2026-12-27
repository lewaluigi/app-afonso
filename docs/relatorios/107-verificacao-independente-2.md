# 107, segunda volta da verificação independente (commit 20d75d7)

**APROVADA.** Não encontrei registos perdidos ou misturados, medicamento gravado sem confirmação, dose errada sem aviso, falha de privacidade, nem app que não abre.

**Na minha opinião, pode ser publicada nos testes.** As duas falhas que me faziam hesitar (V-3 e V-4, quantidade de leite errada por voz) estão corrigidas, e os ensaios que estavam vermelhos ou instáveis (V-1, V-2 e V-12) passaram. O que sobra são frases que a app não percebe ou percebe mal, com aviso, pergunta ou Anular. Corrigiria primeiro a N-1, mas não esperaria por ela.

Trabalhei numa cópia limpa do commit `20d75d7a404a9f830cf8b805c690f64f72b97f43`, com a rede fechada, dados inventados e no navegador de ensaio. Não alterei a app. Os erros de propósito foram feitos noutra cópia.

## As falhas da primeira volta

| Falha | Estado | Prova (comando e saída) |
| --- | --- | --- |
| V-1 atualização a meio em «Só ver» | Corrigida | `sw-meia2.js`, service worker verdadeiro: de 104, 105 e 106 para 107 abre sem rede, sem erros. `so104.js`: abre com o `app.js` das três. `t107-dados-meia` 52/52 |
| V-2 `t107-voz-hora` vermelho | Corrigida | `t107-voz-hora` 50/50; as três frases que falhavam passam |
| V-3 onças | Corrigida | `oz.js`: «four» grava 118,29 ml; «four and a half» 133,08 ml; «4 oz» e «four ounces» percebidos |
| V-4 emenda na resposta | Corrigida | `quanto.js`: «cento e vinte, não, noventa» grava 90, em português, espanhol e francês. Em inglês volta a perguntar. «bebeu 120 e deixou 30» pergunta |
| V-5 «para o peito» | Corrigida | `frases.js n1.txt`: «para o peito» termina; «para o peito direito», «para o outro» e «passa para o peito direito» trocam de lado |
| V-6 quantidade dita ao terminar | Corrigida, com restos | «acabou, bebeu 90», «acabou o biberão, 90 ml, não, 80» e «parei de tirar leite, 60 ml» gravam certo. Restos em N-2 |
| V-7 «troca de mama» | Corrigida | «troca de mama», «muda de mama», «mama» e «agora a mama esquerda» não mudam quem regista; «sou a mamã» muda |
| V-8 450 ml por voz | Corrigida | «quatrocentos e cinquenta», 401, 520 e 900: «É mesmo … ml?», nada gravado antes da resposta. 400 grava logo |
| V-9 «gave undefined» | Corrigida | `dose2.js`: «mark the vitamin D as given, 4 drops» dá «gave Vitamina D, 4 drops» e pede a dose |
| V-10 «o céu está estrelado» | Corrigida | Não muda o tema; «tema céu estrelado» muda |
| V-11 outras frases | Quase toda corrigida | `bulk.js`: das 281 leituras, mudaram 23, todas para melhor. Restos em N-3 |
| V-12 `t107-hoje` instável | Corrigida | 5 corridas seguidas, 193/193 em todas |
| V-13 relógio acertado para trás | Mantém-se | `relogio.js`: o toque continua a ser ignorado em silêncio. Igual à 106; nada se perde |
| V-14 erros de propósito que escapavam | Corrigida | Os cinco (4, 7, 8, 13 e 17) são agora apanhados, por `t107-crono`, `t107-toques` (dois), `t107-voz-confirma` e `dois-bebes` |

## Variações novas

- **Resposta à quantidade** (`quanto2.js`, 49 respostas em cinco línguas, em ml e em onças): 43 como eu esperava. Nas outras 6 a app não percebeu, não gravou nada e voltou a perguntar. **Nenhuma gravou uma quantidade errada.**
- **Leite e medicamento na mesma frase** (`resp2.js`, `resp3.js`): «acabou o biberão e deu-lhe 5 ml de paracetamol» não põe os 5 ml no biberão e deixa o medicamento por confirmar. O mesmo em inglês, espanhol e francês. «noventa e dei-lhe 5 ml de paracetamol» grava 90 ml de leite e pede a confirmação do medicamento.
- **Medicamentos** (`meds.js`, `dose2.js`): nenhum ficou gravado antes de «Confirmar toma». Dizer «guardar», «sim» ou «confirma» sem dose escolhida não grava. Com «1 gota» na lista e «4 gotas» ditas, a app mostra e grava 4 gotas; sem dose dita, não preenche nenhuma.
- **Negações, perguntas e recados** (`n2.txt` a `n4.txt`, cinco línguas): só as frases de N-3 fizeram alguma coisa que não foi pedida.

## O que ficou por resolver

Nada disto reprova.

- **N-1 (média, já existia em 1840740).** A folha pode mostrar «Quanto bebeu?» e, por baixo, um medicamento por confirmar.
  - **Passos:** biberão a contar; «acabou o biberão, 2,5 ml de ben-u-ron»; responder «noventa ml».
  - **Vi:** a resposta vai para o medicamento, que passa a 90 ml no rascunho, com o aviso «Corrigido.». O biberão continua por responder.
  - **O que protege:** nada se grava. Ao guardar, a app diz «A dose não ficou clara. Escreve a que foi dada.», mostra os 2,5 ml e não deixa confirmar sem escrever a dose.
  - **Esperado:** a resposta ir para a pergunta. «noventa», sem «ml», também não é aceite: «Falta a dose. Escolhe-a no ecrã.»
- **N-2 (baixa).** Com o biberão a contar, «pronto, já bebeu tudo, foram 110» e «parou o biberão, 90 ml de fórmula» propõem um segundo biberão e deixam o primeiro a contar. Quem guardar os dois fica com a mamada repetida.
- **N-3 (baixa).** Frases ainda mal percebidas:
  - começam um cronómetro sem pedido: «disse à avó que ia começar o cronómetro» e «vai dormir agora mas não quer»;
  - em francês, «il va dormir, non, finalement il va téter» começa o sono e não o cancela;
  - «bebeu 60 ml de leite materno e vai dormir» não começa o sono nem o diz (já era assim na 106);
  - «esquece o biberão, vai dormir» não cancela o biberão nem começa o sono;
  - «põe o timer do sono, mas eu não quero o de peito» começa o sono, bem, mas propõe também uma mamada;
  - à pergunta «De que lado?», «os dois» e «los dos» não são percebidos; «os dois lados», «ambos» e «both» são. Com essa pergunta aberta, «parei de tirar leite, 70 ml» também não é percebido.
- **N-4 (baixa).** Em inglês, à quantidade, não percebe «one twenty», «one fifty», «a hundred and ten», «about ninety» nem «half an ounce». Volta a perguntar.
- **N-5 (baixa, cobertura).** Três erros de propósito meus no código novo escaparam aos ensaios que corri para cada um: o que se diz a mais na resposta perder-se («noventa e fez cocó» ficar sem o cocó); aceitar uma resposta com duas quantidades; e, com biberão e tirar leite a contar, uma quantidade sem nome ir para o primeiro. A app faz bem as três coisas; faltam ensaios que as guardem.

## O que mudou nos ensaios

- **Nenhum resultado esperado foi afrouxado** no que vi do diff. Quase tudo são ensaios novos. Em `t107-hoje` só entrou uma espera de 1 s entre dois toques no mesmo botão, que é a causa que medi na primeira volta.
- **`t107-voz-hora`, passos «via»: a regra ficou mais apertada.** Antes havia uma lista fixa de ecrãs aceites para qualquer frase; agora só valem os passos escritos na linha da própria ação. Fiz a app abrir também o resumo ao copiar a caixa negra: o ensaio novo apanhou-o, e `summary` estava na lista aceite pelo antigo.
- **Limite dessa regra:** o caminho aceite é lido da própria app. Se o caminho estiver mal escrito na tabela, este ensaio aceita-o. O antigo também não o via se o ecrã errado estivesse na lista fixa.
- **`IGUAL`:** a única entrada nova é `campo:qtext` com `addq` (escrever a pergunta e guardá-la). É razoável e só vale para essa frase.
- **`acoes-avaliar-2` e `-3`:** correm agora com 629/650 e 91/93. O LEIA-ME diz que já foram lidos para corrigir e que à primeira deram 409/650 e 70/87. Os números de agora não medem frases novas, como lá está escrito.
- **Erros de propósito no código novo:** de 8 meus, 5 apanhados (acima de 400 sem perguntar, «e deixou 30» ignorado, gotas perdidas, «o céu está» a mudar o tema, cor da barra aos poucos) e 3 escaparam (N-5).

## Regressão

| Ensaio | Resultado |
| --- | --- |
| `t107-voz`, `-voz-acoes`, `-voz-sono` | 70/70, 119/119, 82/82 |
| `t107-voz-confirma`, `-voz-quanto` | 326/326, 317/317 |
| `t107-cores`, `-toques`, `-crono`, `-semana` | 129/129, 203/203, 65/65, 37/37 |
| `t107-dados-sinc`, `-dados-temp`, `-dois`, `-morta` | 122/122, 30/30, 409/409, 44/44 |
| `t107-atualizar`, `-hora`, `-inventario`, `dois-bebes` | 54/54, 22/22, 217/217, 23/23 |
| `dose-ouvida`, `doses` | 638/638, 1303/1303 |
| `linguas`, `numeros` | 0 textos noutra língua em 772 213; 195/195 |
| `cronometros.js` (listas) | 251/251 e 95/95 |
| Os meus: `ida.js`, `dados.js`, `fuzz.js` (semente 777) | sem falhas: ida e volta entre versões, dois bebés, privacidade e famílias ao acaso com versões misturadas |
| `mistura.js`, ficheiros de duas versões | com 106, 0 mal em 100; com 105, 0 em 104; com 104, 4 em 164 |

Os 4 da 104 são o erro `CX_KEY is not defined`, com a app aberta e a funcionar, já descrito na primeira volta. Os 3 que eram V-1 desapareceram.

## O que não consegui provar

- **Telemóvel e voz verdadeiros.** Tudo correu no Chromium, com o texto entregue à app como se tivesse sido ouvido. Não provei o que o microfone percebe, nem iPhone, nem a app Android instalada.
- **Gravação contínua.** Não fiz guião meu; conto com os casos ao vivo de `t107-voz-quanto`.
- **Servidor verdadeiro.** A partilha foi testada com um servidor imitado.
- **Rapidez.** Não medi tempos, por isso não confirmo nem desminto os 15% da decisão 22 nem as medições da mudança de cor. Só confirmei que a cor muda de uma vez.
- **«Verificar tudo» completo.** Corri os ensaios listados acima, não a lista toda.
- **Frases novas.** As minhas são algumas centenas, escritas por mim; não dizem quantas falhas terá uma família a falar à sua maneira.
