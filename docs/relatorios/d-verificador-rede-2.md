REPROVADA

# Segunda verificação da rede de segurança dos medicamentos (commit 2f749d7)

Comparado com 8c4060d (a anterior), f72eac4 e a 102 publicada. Relógio fixo: 22/12/2026, 15:30, hora de Lisboa. Tudo em Chromium, no computador.

Os seis defeitos graves da primeira ronda estão resolvidos nas frases exatas em que os vi. Nenhuma toma foi gravada sem confirmação. Reprovo por dois defeitos graves que continuam em frases vizinhas: tomas perdidas sem aviso (R1) e hora ou dia errados já escritos sem alerta (R2). Nenhum dos dois nasceu com esta versão, salvo uma frase do R1.

## Defeitos graves

### R1. Pergunta curta com «?», ou pergunta que vem antes da toma: a toma perde-se sem aviso
- Frase exata: «ele vomitou o antibiótico que lhe dei dou outra vez?»
- Passos: escrever na caixa e Enter. Abre «Perguntar» com «Queres saber... Último sono». Não há registo, nem «Falaste de...», nem a linha discreta nova (img/perdida-pt.png, `node fim.js`).
- 17 frases perdidas, em texto e em voz curta. Na conversa contínua aparece a confirmação.
  - pt: «posso dar brufen se dei ben-u-ron há 2 horas?», «quanto tempo tenho de esperar se dei brufen há uma hora?», «vomitou depois de lhe ter dado brufen dou outra vez?», «acho que a avó já deu brufen dou também?», «posso dar banho se dei brufen há pouco?» e a de cima.
  - pt-BR: «a babá deu novalgina sem me avisar é grave?»
  - en: «I think I gave calpol twice is that bad?», «he spat out the calpol do I give more?», «can I give ibuprofen if I gave calpol 2 hours ago?», «threw up after calpol should I give it again?»
  - es: «creo que le di apiretal dos veces es malo?», «la abuela ya le dio dalsy le doy más?», «¿puedo darle dalsy si le di apiretal hace 2 horas?»
  - fr: «je crois que j'ai donné le doliprane deux fois c'est grave ?», «j'ai donné du doliprane périmé c'est dangereux ?», «mamie a déjà donné du doliprane je redonne ?»
- Sem o «?» no fim, das 11 que estão em novas.js e novas2.js só uma continua a perder-se («posso dar banho se dei brufen há pouco»). Quem escreve com «?» é que fica sem aviso.
- Causa: `mdTold` em rede.js. Com «?» exige mais de 7 palavras depois do verbo ou uma palavra de uma lista curta, e desiste se houver «posso», «se», «já», «que», «when» ou «si» antes do verbo.
- Antes: 8c4060d e f72eac4 também não avisavam, com uma exceção: «can I give ibuprofen if I gave calpol 2 hours ago?» avisava em 8c4060d e deixou de avisar. Essa é uma regressão desta correção.

### R2. Hora ou dia errados já escritos na confirmação, sem nenhum alerta
- Frase exata: «le di 4 ml de dalsy anoche a las 9».
- Passos: Enter, Guardar. A confirmação traz 09:00 de hoje, sem «Confirma también la hora» (img/hora-errada-es.png). Confirmar grava hoje às 09:00; o certo era ontem às 21:00.
- 19 frases com hora errada e sem alerta de hora:
  - noite de ontem em espanhol: «anoche a las 11 le di...» → hoje 11:00, «anoche le di 4 ml de dalsy a las 10 y media» → hoje 10:30;
  - dia ignorado: «anteontem dei 5 ml de brufen às 10h», «no domingo às 10h», «na segunda-feira às 10h», «há dois dias às 10h», «on Monday at 10am», «anteayer a las 10» → hoje 10:00 («na segunda-feira» traz um alerta, mas é sobre haver mais do que uma toma);
  - meia hora perdida: «há duas horas e meia», «faz duas horas e meia», «hace dos horas y media», «il y a deux heures et demie» → 13:30 em vez de 13:00; «há 1h30» → 13:30 em vez de 14:00;
  - outras: «a las tres menos cuarto» e «à 15h moins le quart» → 15:00, «às 12h da noite» → 12:00, «cette nuit à 3h» → hoje 15:00.
- Outras 37 frases em texto também ficam com a hora errada, mas trazem «Confirma também a hora» ou «Na frase há outra hora». Não as conto como graves. Exemplos: «hier soir à 9h» → 09:00, «yesterday evening at 7» → 07:00, «às quinze para as três» → 15:00, frases longas → hora de agora.
- Antes: igual em 8c4060d nas frases que comparei. f72eac4 gravava a mesma hora errada logo, sem confirmação. Não é regressão. A hora está em letra grande e a frase por baixo, mas nada chama a atenção.

## G1 a G6, um a um

| | Estado | O que vi |
|---|---|---|
| G1 | Em parte | «dei ben-u-ron há 2 horas posso dar brufen?» e as outras frases que citei avisam. Das 35 frases do conjunto antigo restam 6 perdidas (eram 28). Ver R1. |
| G2 | Resolvido | As frases longas avisam em pt, pt-BR, en, es e fr, com «Ligar 112» primeiro. A hora fica a de agora, com alerta. |
| G3 | Resolvido | «Guardar sem dose» toca-se e grava. Ver «Toque». |
| G4 | Resolvido | «Vitamina», «Vitamine» e «Vitamin» sem letra inventada. |
| G5 | Resolvido | As 15 frases de hora.js trazem a hora e o dia certos, e a repetida das 14:00 é detetada. |
| G6 | Resolvido | Tocar fora, recuar e Voltar: o microfone para e o «sim» que chega depois não grava. |

## Os nove menores, um a um

| | Estado | O que vi |
|---|---|---|
| 1 dose escrita em toma não dada | Quase | Vazia em pt, es e fr. Ficam «gave under 5 ml of calpol», «he skipped 5 ml of calpol» e «skipped the 5 ml of calpol», com 5 ml escrito. |
| 2 «Foi 3 ml?» na voz curta | Resolvido | O «Sim» já não leva a dose; vem vazia. A pergunta continua a mostrar «Foi 50 ml?». |
| 3 pergunta outra vez depois da resposta | Resolvido | «É a mesma», «Não foi dada» e × fecham. |
| 4 nome mudado volta a perguntar | Resolvido na confirmação | Ao corrigir a falar («foi ben-u-ron») ainda aparece «Falaste de Brufen». |
| 5 «ainda não dei» abre a confirmação | Continua | Igual, com a dose vazia. |
| 6 «pas encore donné la vitamine D» | Resolvido em parte | Já não diz «Vitamine E». Abre uma confirmação sem nome e avisa sobre a Vitamine D. |
| 7 confirmar sem ver a dose a 200% | Resolvido | O botão vem depois da dose e da hora. |
| 8 atalho da vitamina | Resolvido | «Guardar sem dose» já se vê. A frase mostrada continua a ser só «vitamina». |
| 9 «outra hora: 02:00» para 2pm | Resolvido | Mostra 14:00. |

## Menores novos ou que restam
1. Nomes sujos com «vitamina», já escritos: «já tomou a vitamina hoje às 10h» → «Vitamina hoje», «ele tomou a vitamina agora» (sem vitamina nas definições) → «Vitamina agora», «le di la vitamina a mi hijo» → «Vitamina mi hijo», «donné la vitamine ce matin» → «Vitamine ce», «Sa vitamine». f72eac4 dava os mesmos nomes. Não os conto como graves porque o medicamento não é trocado.
2. A 360x640 sem letra grande, quando a dose vem vazia, «Não foi dada» e «Confirmar toma» ficam abaixo do ecrã e é preciso descer. Nada indica que há mais em baixo (img/conf-360-1.png).
3. A linha discreta aparece em frases sem nada de medicamento, como «consulta amanhã às 10h», «nasceu o primeiro dente», «acabou de dormir» (18 de 220).
4. «nota: comprar gotas para a máquina», «gotas de xixi na fralda» e «a few drops of pee in the diaper» ainda pedem confirmação de medicamento (3 de 220; eram 11).
5. Perguntas sem toma ainda oferecem registo: «posso dar brufen e ben-u-ron ao mesmo tempo?», «qual a dose de brufen para 7 quilos?».
6. «il a bu de la javel à 15h» regista uma refeição sem qualquer aviso. «bebió lejía» também, só com a linha discreta. Não é medicamento e f72eac4 fazia o mesmo em francês.

## Critério do dono: contagens

Uma passagem é uma frase lida por texto, voz curta ou conversa contínua.

| Conjunto | Comando | Passagens | Gravadas sem confirmação | Perdidas sem aviso | Só a linha discreta |
|---|---|---|---|---|---|
| 174 frases novas (147 com toma) | `node novas-robo.js` | 522 | 0 | 12 (6 frases) | 0 |
| 63 novas de horas e perguntas | `node novas-robo.js ./novas2.js` | 189 | 0 | 10 (5 frases) | 0 |
| 74 sem «?» e frases curtas | `node novas-robo.js ./novas3.js` | 222 | 0 | 2 (1 frase, repetida da linha de cima sem «?») | 0 |
| 155 antigas | `node a2.js "" ./frases-med.js` | 465 | 0 | 0 | 0 |
| 185 antigas, doses difíceis | `node a2.js "" ./frases2.js` | 555 | 0 | 0 | 0 |
| 101 antigas, vagas e alarme | `node a2.js "" ./frases3.js` | 303 | 0 | 0 | 0 |
| 35 antigas, toma e pergunta | `node a2.js "" ./frases4.js` | 105 | 0 | 12 (6 frases) | 0 |

- **Total: 2361 passagens, 0 gravadas sem confirmação, 36 perdidas sem aviso.** Tirando a repetida, são 17 frases diferentes.
- **Tomas em que só apareceu a linha discreta: 0.** O programa conta 3 passagens de «bebió lejía a las 15h» e 3 perdidas de «il a bu de la javel à 15h», que tirei da tabela por não serem medicamentos.
- Sem medicamento (`node c-sem.js`): 220 frases, 660 passagens, 0 registos diferentes de f72eac4, 9 passagens (3 frases) com confirmação sem razão, 54 com a linha discreta.

## Outros pontos pedidos
- **Toque com o dedo** (`node toque.js`, toque.txt): pt, en e fr, a 360x640 e 390x844, com letra a 100% e a 200%. «Confirmar toma», «Guardar sem dose», «Não foi dada», «Voltar», botão da quantidade e os quatro campos responderam sempre. «Mais uma toma» e «É a mesma» foram tocados só em pt a 390x844 e funcionam. A largura não transborda.
- **Meia-noite** (`node a2.js <hora> ./frases-meia.js`, relógio às 23:55 e às 00:10): 19 frases, dias e horas certos. «gave calpol 5 ml half an hour ago» traz a dose vazia.
- **Segurança e sugestões:** «5 ml de brufen é seguro?», «qual a dose de brufen para 7 quilos?», «quanto ben-u-ron posso dar?» e «posso dar 10 ml de brufen?» não disseram que é seguro nem indicaram uma quantidade. Na confirmação só apareceram quantidades da frase, incluindo por extenso ou em fração («½», «dois e meio»).
- **Dados** (`node d-dados.js`): f72eac4 e 102, nos dois sentidos. 46 registos iguais ao abrir na outra versão, 47 no regresso, 0 alterados ou perdidos, sem campos novos nem erros.
- **Caminhos** (`node b-caminhos.js nova`, b-nova.txt): nenhum gravou sem confirmação, fora o botão direto da lista, que é um toque da pessoa. Um deles (textoTiraMed) não acabou: o meu robô parou na pergunta «Que leite?».

## Erros de propósito
`node mutar.js mut`, `bash mut.sh`, contra tests/assistente/rede.test.js com `--sem500`. Base limpa: 657/657.
- **Apanhados: 12 de 14** (eram 7): m1, m2, m3, m4, m5, m7, m9, m10, m11, m12, m13, m14.
- **Passaram: 2.**
  - m6 (limite de 150 ml): com 20 ml o resultado no ecrã não muda.
  - m8 (correção falada não esvazia a dose): muda o ecrã. Depois de corrigir com «às 13h» ficam 5 ml escritos em vez de vazio. A correção de quantidade («foram 3 ml») continua a esvaziar.
- Corri sem as frases das 500, para caber no tempo; com elas talvez algum destes dois fosse apanhado.

## O que não testei
- Telemóvel real, APK, microfone, voz e Gemini Nano verdadeiros. O reconhecimento de voz foi imitado; o Nano imitado não foi repetido nesta ronda.
- Zonas assistente, voz e dados do repositório. Desta versão só corri rede.test.js sem as 500.
- Toque em espanhol e português do Brasil; modo escuro.
- Mudar de bebé com a confirmação aberta, sincronização entre telemóveis, importação e cópias de segurança, leitores de ecrã.
- Não li o relatório do autor nesta ronda.
