# 110: os lembretes novos, e como não se perdem

## O registo

Cada lembrete é um registo próprio, `k: 'rem'`, com o nome do medicamento escrito nele. Não depende da lista de medicamentos: apagar o medicamento não apaga o lembrete.

| Campo | O que é |
|---|---|
| `id` | `r-` e um número ao acaso |
| `name`, `dose` | o que a pessoa escreveu; a app não sugere nada |
| `mid` | o medicamento da lista, se houver |
| `type` | `horas` (com `hs`: `['08:00', '20:00']`), `cada` (com `ev`, em minutos, e `ini`, a primeira) ou `uma` (com `ini`) |
| `fim` | o último momento em que ainda toca; sem ele, não acaba |
| `sk` | a última hora que alguém saltou |
| `nd` | os dias que a pessoa escreveu em «Até quando» |
| `u`, `by`, `vt`, `x` | como em todos os registos; `x` é apagado |

Na toma (`k: 'med'`), `rh` é a hora a que ela pertence, quando a app teve de perguntar. As versões antigas guardam-no sem o usar.

## Versões 104 a 108 na mesma família

- **Não os conhecem e não os apagam.** Ao recebê-los, deixam-nos de fora sem erro nem aviso, e nunca os enviam de volta.
- **No telemóvel ficam na chave `rem`**, fora de `b:` e da lista `buckets`. Guardados com os outros registos, a versão antiga dizia «não se conseguiu ler» a quem voltasse atrás. Foi visto no ensaio, com a 108 verdadeira.
- **Quem vem de uma versão antiga lê a família toda uma vez.** `remSeen` guarda o ponto (`csince`) até onde uma 110 leu. Se esse ponto foi mudado por outra versão, ou se nunca houve 110 neste telemóvel, os dois não coincidem e lê-se do princípio.
- **Falhar a meio é seguro.** `remSeen` só se escreve no fim de uma leitura inteira e já gravada. O que se leu fica, e a leitura repete-se do princípio na vez seguinte.
- **Nada apagado volta.** A releitura junta como sempre: ganha a mudança mais recente, e um apagado ainda por enviar continua apagado.

## Cópia de segurança

- A cópia leva os lembretes duas vezes: como registos, e dentro das definições (`rems`).
- As versões antigas deitam fora os registos que não conhecem, mas guardam as definições inteiras. Ao voltar à 110, os lembretes saem de lá, gravam-se logo no sítio deles e seguem para a família.
- Uma cópia feita pela versão antiga depois disso ainda os leva.
- Repor uma cópia não traz de volta um lembrete apagado depois dela.
- Uma cópia de outro bebé não traz os lembretes dele, tal como não traz a lista de medicamentos.

## Quando toca

- **De X em X horas** conta a partir da última toma registada, por quem quer que seja, e acerta-se nos dois telemóveis.
- **Um atrasado fica à vista** no Hoje até ser dado ou saltado. Saltar nunca grava uma toma.
- **«Dado»**, na app ou no aviso, abre a toma por confirmar. Só «Guardar» grava.
- **«Daqui a 10 min»** volta a tocar sem abrir a app.
- **Android:** um alarme próprio (`Reminders.java`), sempre para o próximo, volta a ser marcado quando o telemóvel reinicia, muda de hora ou recebe uma versão nova. Precisa da autorização «Alarmes e lembretes»: a app explica porquê e abre essa página. Sem ela, toca, mas pode atrasar-se.
- **Com turnos:** os lembretes novos tocam sempre em todos os telemóveis, esteja quem estiver de turno. Os lembretes diários de sempre continuam a seguir o turno. Quando alguém regista a toma, o aviso sai dos outros assim que a app deles sincroniza.
- **Apagado ou saltado no outro telemóvel com a folha aberta neste:** guardar não traz o lembrete de volta nem desfaz o «saltar».
- **Uma toma conta só para uma hora**, também quando o mesmo medicamento está em vários lembretes:
  - havendo uma hora por dar, é dessa, e a seguinte toca na mesma;
  - havendo várias para trás, é da mais recente, e as anteriores deixam de estar à vista;
  - não havendo nenhuma por dar, é da seguinte só se faltar menos de 1 hora (e menos de metade do intervalo entre as duas); senão, não é de nenhuma;
  - com uma por dar e a seguinte a menos de 1 hora, a app guarda a toma e pergunta «Foi a das 08:00 ou a das 12:00?». Sem resposta, fica na que estava por dar, e a seguinte toca.
- **«Última: 10:05, há 1h 55m»** aparece no aviso, no cartão do Hoje e na folha da toma. Nunca diz se já se pode dar outra. No aviso, é o telemóvel que faz a conta na hora em que toca.
- **«Durante N dias» são dias completos desde a primeira toma.** A folha mostra a última antes de guardar: «Última toma: 4/1 às 23:00». De X em X horas, se a primeira for dada mais tarde, o fim vai com ela. Mudar os dias de um lembrete que já começou conta desde a primeira toma dele; se com isso já tivesse acabado, conta a partir da próxima.
- **iPhone e navegador:** a app não avisa fechada, e di-lo na folha.

## Decisões do dono (30/12/2026)

| Decisão | Porquê | O que mudou nos ensaios |
|---|---|---|
| Os lembretes novos tocam sempre nos dois telemóveis | Se o telemóvel de turno confirmasse e depois se desligasse ou perdesse os avisos, o outro ficava calado até 2 dias | As cenas dos turnos em `t110-avisos` esperam agora que toque sempre |
| Uma toma conta só para uma hora | A das 8:00 dada às 10:05 fazia passar em silêncio a das 12:00 | `t110-hora`, novo |
| «Durante 5 dias» são dias completos desde a primeira toma | Contados pelo calendário, às 8 e às 20 com a primeira às 20, davam 9 tomas em vez de 10: faltava a última | `t110-folha`, cena `horas`: o fim passou de 27/12 às 23:59 para 28/12 às 19:59 |
| O cartão do Hoje mostra a última toma | Quem vai dar tem de saber quando foi a anterior | Dois textos do cartão em `t109-hoje` levam agora «Última: sem registo» |

Dois ensaios falhavam às vezes por medirem mal o tempo, sem erro na app. `t107-atualizar`: a 104 lê o relógio duas vezes ao começar o peito, e a conta podia diferir 1 ms; compara-se agora com o início do registo, que é a regra da app, e a igualdade continua exata. `t109-hoje`: esperava 80 ms fixos pelo ecrã novo; espera agora que as quatro linhas voltem, com limite, e confirma que ficam.

## Pedir por voz ou por escrito

- `remSaid` lê a frase nas cinco línguas: «de 6 em 6 horas», «às 8 e às 20 durante 5 dias», «daqui a duas horas», «sexta às 10», «depois de amanhã às 9».
- Abre sempre a folha, com o que se ouviu no topo, por confirmar. Só fica preenchido o que foi dito. Nunca grava uma toma.
- O resto da frase segue para os registos, também por confirmar.
- Um relato («dei às 8 e às 14»), uma pergunta, uma compra ou outra tarefa não são um pedido.

## Limites

- Um telemóvel com a 104 a 108 não mostra nem toca os lembretes novos. A 110 avisa ao criar um.
- Com a app fechada, o telemóvel não sabe que o outro já registou a toma. O aviso toca na mesma, e a «Última» que mostra é a última que este telemóvel conhece. Ao abrir a app, ou ao tocar em «Dado», sincroniza: o aviso desaparece e a app diz quem já registou.
- Sem abrir a app, o telemóvel tem marcados os próximos 8 dias dos lembretes «às horas», até 100 avisos por bebé. Com quatro lembretes de 6 horas por dia, chega para cerca de 4 dias. Abrir a app marca os seguintes.
- Por voz, «cancela o lembrete do paracetamol» e «não me lembres do paracetamol» ainda propõem uma toma por confirmar, como na 109.
- «Forçar paragem», nas definições do Android, cala os lembretes até a app voltar a ser aberta. É assim para todas as apps.
- A sincronização antiga por GitHub, que já não se pode ligar, não tem a releitura única.

## Ensaio

`t110-motor` (quando toca), `t110-hora` (uma toma para uma só hora, e os dois telemóveis com um sem internet ou desligado), `t110-folha` (a folha e o Hoje), `t110-avisos` (o que o telemóvel recebe), `t110-voz` (as frases) e a parte 8 de `tests/emulador/correr.js` (o alarme num Android, com o atraso medido).

`node tests/assistente/t110-dados.test.js`, com a 104, 105, 106, 107 e 108 verdadeiras: na família, a atualizar, com a releitura a falhar a meio, a recuar e com a cópia de segurança.

## Atraso medido no Android

Emulador com Android 16, autorização para alarmes exatos dada, commit `547fd60`. Limite do ensaio: 60 s.

| Caso | Atraso |
|---|---|
| App fechada | 0,2 s |
| Ecrã bloqueado | 0,2 s |
| Poupança de bateria | 0,2 s |
| Bloqueado, poupança de bateria e sono profundo, tudo junto | 0,1 s |
| Telemóvel reiniciado, por desbloquear | menos de 0,1 s |
| «Daqui a 10 min» | menos de 0,1 s |

Não prova os telemóveis de cada marca, que podem ter poupanças de bateria próprias. A app avisa o Android de cada alteração 3 segundos depois, ou logo que se sai dela.
