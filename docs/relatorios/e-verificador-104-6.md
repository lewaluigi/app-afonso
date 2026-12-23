# Verificador independente da 104, sexta ronda

Verificado: 87cec28 (`web-beta/`) contra a 103; nas frases dos defeitos, também a 102 e a 104 anterior (9abb063). Chromium, Europe/Lisbon, relógio fixo em 22/12/2026 às 00:30, 03:00, 08:00, 15:00 e 21:00, dados inventados, pedidos para fora bloqueados. A app e os testes não foram alterados. Guiões, frases e saídas em `docs/relatorios/e-verificador-104-6/`.

## Veredicto: REPROVADA

Oito defeitos novos graves. Em todos, a 103 fazia melhor ou perguntava. Dois (E1 e E4) são o reverso de correções anteriores: a recusa dita antes da toma, e os sinais de alarme com a dose dita.

| | Frase (hora do relógio) | Esperado | 104 | 103 | Desde |
|---|---|---|---|---|---|
| E1 | «não quis jantar, dei brufen 3 ml às 19h» (21:00) | Brufen 3 ml às 19:00 | só uma **nota**: a toma perde-se | Brufen 3 ml às 19:00 | já em 9abb063 |
| E2 | «gave nurofen 2 ml at 1pm and had to give calpol 3 ml at 3pm» (21:00) | as duas tomas | Nurofen; o Calpol fica numa **nota** | as duas tomas | **esta versão** |
| E3 | «às 22h bebeu 120 ml e vomitou 20 ml, às 23h dei 3 ml de ben-u-ron» (00:30 ou 08:00) | biberão e Ben-u-ron 3 ml às 23:00 de ontem | biberão; o Ben-u-ron fica numa **nota** | Ben-u-ron 3 ml às 23:00 de ontem (e um biberão de 20 ml a mais) | incompleto: às 21:00 fica certo |
| E4 | «tem febre e manchas vermelhas, dei ben-u-ron 3 ml» (15:00) | sinais de alarme primeiro | grava a toma e um sintoma, **sem aviso nenhum** | página de ajuda (112, SNS 24) | **esta versão** |
| E5 | «está mal disposto, dei 3 ml de ben-u-ron» (21:00) | Ben-u-ron 3 ml | abre a **lista de registos antigos**, como se fosse uma correção | Ben-u-ron 3 ml | parte já em 9abb063, muito alargado agora |
| E6 | «dei antibiótico 5 ml de 12 em 12 horas às 8h30 da manhã» (21:00) | 08:30 | **21:00**, sem perguntar | 08:30 | **esta versão** |
| E7 | «dei ben-u-ron 3 ml e brufen 2 ml às 14h», **em conversa contínua** (15:00) | os dois às 14:00 | Ben-u-ron às **15:00**, sem perguntar | os dois às 14:00, e pergunta | já em 9abb063 |
| E8 | «dei brufen 5 ml às 19h e às 7h» (21:00) | 19:00 e 07:00, ou perguntar | **duas tomas às 19:00**, sem perguntar | uma às 19:00, e pergunta a hora | já em 9abb063 |

E1, E2, E3, E5, E6, E7 e E8 foram confirmados a gravar e a recarregar (`r-confirmado-21.json`, `r-mnconf-00.json`, `r-talk1-15.json`); E4 com duas frases (`r-alarme3-15.json`). Na 102, E1, E2, E5 e E6 ficam bem e E8 fica como na 103 (`r-conf102-21.json`).

Os seis defeitos da ronda anterior (D1 a D6), nas frases em que foram descritos, estão resolvidos às 21:00. D2 volta a falhar às 08:00 e às 15:00: é o E3 (`r-dant.txt`).

## Contagem

O esperado foi escrito antes de ler código, testes ou relatórios anteriores (`frases-med.txt`, 192; `frases-outras.txt`, 183; resumo e hora em `md5-antes-de-ler.txt`). O juiz (`juiz.py`) é automático e grosseiro: serve para comparar as duas versões. Li à mão todos os casos em que pôs a 104 pior do que a 103.

| Ensaio | Hora | 104: certo / pergunta / errado | 103: certo / pergunta / errado |
|---|---|---|---|
| 192 de medicamentos | 08:00 | 141 / 30 / 21 | 93 / 52 / 47 |
| | 15:00 | 141 / 31 / 20 | 93 / 55 / 44 |
| | 21:00 | 115 / 37 / 40 | 71 / 55 / 66 |
| | 03:00 | 115 / 37 / 40 | 71 / 53 / 68 |
| 183 do resto | 08:00 | 130 / 46 / 7 | 106 / 64 / 13 |
| | 15:00 | 131 / 46 / 6 | 107 / 64 / 12 |
| | 21:00 | 110 / 58 / 15 | 89 / 74 / 20 |
| | 03:00 | 109 / 58 / 16 | 88 / 74 / 21 |
| As 375 em conversa contínua (`lgTalk`) | 15:00 | 240 / 8 / 127 | 178 / 4 / 193 |
| | 21:00 | 193 / 8 / 174 | 138 / 4 / 233 |

- «Errado» às 21:00 e às 03:00 inclui muitas horas da manhã sem «da manhã» («às 7h» fica 19:00), iguais nas duas versões.
- Na conversa contínua, o juiz quase não reconhece as perguntas, que vêm noutro formato: contam aí como erradas.
- Nas 375 frases cegas, só E7 apareceu. Os outros sete vieram de 171 frases escritas depois de ler o diff (`frases-zonas.txt`) e de 95 variações (`frases-defeitos.txt`).
- Zero erros de JavaScript em 4438 leituras da 104.
- Método: `rapido.js` lê a folha e o rascunho sem gravar. Conferi-o contra gravar e recarregar (`corre6.js`) nas 375 frases às 08:00. As 10 diferenças em 750 leituras não são da interpretação: um registo igual a outro do diário de ensaio, a forma como «acordou» e uma refeição sem tipo são gravados, e uma frase às 6h igual a um registo do diário.

## Defeitos novos graves

**E1. A recusa dita antes da toma transforma a toma em nota.** O mais provável.
Também se perdem: «não quis dormir, dei ben-u-ron 3 ml»; «não quis almoçar, tomou 3 ml de ben-u-ron às 13h»; «não quis comer e dei ben-u-ron 3 ml às 14h»; «hoje não quis lanchar mas tomou o antibiótico 5 ml às 17h»; pt-BR «ela não quis jantar, dei dipirona 6 gotas às 19h»; «she didn't sleep so I gave calpol 3 ml at 2am»; «she didn't have lunch, gave calpol 3 ml at 2pm»; «no quiso cenar, le di dalsy 3 ml»; «il n'a pas voulu dîner, j'ai donné doliprane 3 ml». Igual por voz e em conversa contínua. Ficam certas com «mamar», «o biberão» e «não dei banho».
Causa provável: `ledger.js` 1370. A regra da dose negada procura «não quis» em qualquer sítio, e `lgGivenFirst` (1194), a exceção nova, só salva quando a toma vem **antes** da recusa. Em «she didn't sleep so I gave...» é provável que seja `A.refuse`, em `scAfter`, que só separa a recusa da toma quando há vírgula ou «but».

**E2. Uma segunda toma dita com «to give», «para dar» ou «para darle» vai para a nota.**
Também: «calpol 3 ml at 1pm, had to give nurofen 2 ml at 3pm»; «dei brufen 2 ml às 13h e a avó voltou para dar ben-u-ron 3 ml às 15h»; «le di dalsy 2 ml a las 13h y volví para darle apiretal 3 ml a las 15h». A primeira toma ganha palavras a mais no nome («Brufen avó voltou»). Com «tive de dar» e «tuve que dar» fica certo.
Causa: `SC_TALK.later` passou a incluir «para dar», «to give» e «para darle» soltos, e `scAfter` põe tudo o que vem depois numa nota.

**E3. O que vem depois de «vomitou 20 ml» ou «não quis mamar» só se salva se for de hoje.**
Também: «dei brufen 3 ml às 22h e não quis mamar, às 23h dei ben-u-ron 3 ml» às 00:30 perde o Ben-u-ron, sem pergunta nenhuma; igual em en, es e fr. Acontece a quem regista depois da meia-noite ou na manhã seguinte.
Causa: em `rest()` (`corrigir.js` 588), a condição `day0(r.ts) < day0(now)` deita fora os registos de ontem.

**E4. Febre com outro sinal e uma dose dita: o aviso desapareceu.**
Em 16 frases de febre com outro sinal e uma dose, a 103 e a 9abb063 mostravam a página de ajuda em 15; a 104 em **0** (`r-alarme2.txt`). Entre elas: «she has a fever and is very sleepy, gave calpol 3 ml»; «tem febre e está muito sonolento...»; «está com febre e muito parado...»; «está com febre há 4 dias...»; «tem febre e já vomitou 5 vezes...»; «tiene fiebre y no quiere comer nada...»; «il a de la fièvre et des boutons...». Com um bebé de 5 semanas, «tem febre, dei ben-u-ron 2 ml» também já não mostra «Com menos de 3 meses, 38,0 °C ou mais precisa sempre de avaliação médica rápida», nem antes nem depois de guardar.
Continuam a abrir a ajuda: muito mole, convulsão, dificuldade em respirar, prostrado, moleirinha inchada, lábios azuis. A 103 mostrava a ajuda mas não gravava a toma: o melhor é fazer as duas coisas.
Causa: `given()` em `lgRoute` (`ledger.js` 1867) apaga a palavra «febre» e volta a avaliar. Sem ela, estes sinais já não contam como alarme. A idade não é vista.

**E5. Uma toma verdadeira abre a lista, como se fosse conversa sobre um registo.** Nada fica gravado enquanto não se tocar em «É um registo novo»; quem fechar perde a toma.
Também: «dei brufen 3 ml às 14h e ficou mal»; «ficou mal, dei brufen 3 ml»; «o nariz está mal, dei ben-u-ron 3 ml às 14h»; «dei brufen 3 ml, tosse repetida»; «dei ben-u-ron 3 ml às 14h, tem vómitos repetidos»; «dei ben-u-ron 3 ml e não ibuprofeno»; «gave calpol 3 ml, threw it up twice»; «gave the calpol 3 ml, he is off his milk»; «gave 5 ml of calpol by mistake at 2pm»; «le di apiretal 3 ml, está mal»; «le di 3 ml de dalsy por error»; «donné doliprane 3 ml par erreur». No resto: «bebeu 120 ml e ficou mal disposto»; «bottle 120 ml, he is off colour»; «troquei o lado, mamou 10 min à esquerda»; «esse biberão foi de 100 ml».
Causa: `SC_BUILT` (`corrigir.js` 516): `wrong` («está mal», «is off», «by mistake»), `twice` («it twice») e `neg` («e não X»), mais «repetido» em `SC_TALK.of`. Nenhum vê se a frase tem uma toma com dose e verbo no passado.

**E6. A hora dita no fim perde-se, e a toma fica agora, sem perguntar.**
- Depois da frequência (novo nesta versão): «dei antibiótico 5 ml, é de 8 em 8 horas, às 14h»; «gave amoxicillin 5 ml, every 8 hours, at 2pm»; «donné doliprane 3 ml toutes les 6 heures à 14h». Todas ficam às 21:00; a 103 dava a hora certa.
- Depois da recusa: «dei 4 ml de brufen mas não quis jantar, isto às 19h»; «dei ben-u-ron 3 ml e não quis mamar, às 17h»; «gave calpol 3 ml but she didn't want dinner, at 7pm»; «le di dalsy 3 ml y no quiso cenar, a las 20h». Ficam às 21:00; na 103, à hora dita.
- Depois de bolsar: «bebeu 100 ml e bolsou 10 ml às 14h» grava o biberão às 21:00; na 103 às 14:00 (com um biberão de 10 ml a mais). Igual em en, es e fr.

Causa: o corte faz-se antes da hora, que fica na nota. Em `scAfter` nada a devolve ao registo, nem pergunta.

**E7. Conversa contínua: dois medicamentos e uma hora no fim.** O primeiro fica agora. Em pt, pt-BR, en, es e fr. Pela barra, a mesma frase pergunta «Também foi às 14:00?»; em `lgTalk`, não.

**E8. Duas horas em que a segunda é menor.** Também «às 20h e às 8h» (duas às 20:00), «ben-u-ron 3 ml às 18h e às 9h» (18:00 e 21:00), e igual em es e fr. Com «da noite» e «da manhã» fica certo. Causa: a regra nova (`corrigir.js` 606) só corrige listas que sobem.

## Gravidade 2, novos

- «Ainda não foi dado?» para tomas feitas: «managed to give calpol 3 ml at 2pm», «got up at 2am to give calpol 3 ml», «levantei-me às 3h para dar ben-u-ron 3 ml», «me levanté a las 3h para darle apiretal 3 ml», «ben-u-ron 3 ml, vou dar uma volta», «brufen 5 ml de 8 em 8 horas, última às 14h». A 103 gravava, embora as de «às 3h» ficassem às 15:00.
- «esta mañana a las 7 tomó 90»: nenhuma das duas percebe, mas a 103 ainda perguntava de que registo é a hora.
- «mañana a las 8 darle el antibiótico 5 ml» e «doctor said give 5 ml amoxicillin twice a day» gravam uma toma; a 103 gravava um biberão de 5 ml.

## Já existia na 103 (não conta para o veredicto)

- **Gravidade 1**: «dei ben-u-ron 3 ml, a próxima é às 23h» fica às 23:00 de ontem. «don't forget calpol at 9pm», «mamie va donner le doliprane à 16h» e «se tiver febre dar ben-u-ron 3 ml» criam uma toma. «ben-u-ron 3 ml mas não tomou nem uma gota», «calpol 3 ml but she wouldn't take it at all», «apiretal 3 ml pero no quiso nada» e «preparei 3 ml de ben-u-ron mas não consegui dar» também. «tomou o leite todo mas não tomou a vitamina D» grava vitamina D. «dei 5 ml de brufen mas só tomou metade» grava 5 ml. «às 7h» escrito às 21:00 fica 19:00, sem perguntar.
- «brufen que dei às 7h», «ben-u-ron 3 ml das 7h»: a hora não é lida. «bolsou 20 ml e dei ben-u-ron 2 ml»: biberão de 20 ml.
- Sinais de alarme que nenhuma das duas reconhece: «febre 39 e está a respirar muito depressa», «febre e pescoço rígido», «febre 39 e manchas na pele que não desaparecem», «febre e gemidos», «febre e está cinzento», «fever 39 and won't wake up», «fever and a rash that doesn't fade».
- Corrigir: em 41 frases novas, às 09:00 e às 21:00, a 104 abre a lista em 25 e lê 14 como registo novo, como a 103 (que lê 39). Por exemplo, «muda o ben-u-ron para 4 ml» e «a última fralda era só xixi».
- Chile, setembro: 10 diferenças de dias, do mesmo género das 8 da ronda anterior. Não as pude confirmar na 103, porque o guião não serve para o ecrã dela.

## O que ficou certo

| Área | Comando | Saída |
|---|---|---|
| Períodos, médias, resumo, PDF | `node numeros.js 24 660091` (semente nova) | 24 conjuntos, 3900 comparações, 10 diferenças, todas do Chile |
| Medicação, PDF, Saúde, cinco línguas | `node saude.js` (não usa semente) | 5595 verificações, 0 falhas |
| 102 e 103 para a 104, volta à 102, outra vez 104 | `node dados.js 102,103` | 940 a 944 registos, 0 em falta, 0 mudados, 0 erros |
| Atualização a meio | `node meio.js 6 660091` | 1.ª abertura boa 5, com aviso 1; 2.ª boa 6; más 0 |
| Registos antigos | 397 frases gravadas de verdade | nenhum mudado nem apagado |

Também certos: números por extenso (62,5; 125; 140; 37,5; 90, 80 e 75 em francês), 1200 mg pergunta, dois medicamentos e duas doses com «vitamina D», «às 8h e às 16h» às 21:00, «14h mamou 12 min», «10h esta noite» como sono.

## Erros de propósito

13 novos, um de cada vez, numa cópia (`python3 erros6.py <cópia>`). Sem erros passam os quatro testes: corrigir-guardado 458/458, doses 1217/1217, medicamentos 3130/3130, percebe 418/418. **13 de 13 apanhados** (`r-erros6.txt`): 11 por corrigir-guardado e 2 por doses.

Aviso: `medicamentos` e `percebe` não leem a variável `PARA`. Testam sempre a app da sua própria pasta, por isso numa cópia mudada noutro sítio nunca apanham nada. Os 13 foram apanhados pelos outros dois. O guião da ronda anterior tinha essa limitação.

## Não testado

- Android real, APK, microfone, leitura em voz alta, Gemini Nano. A conversa contínua foi `lgTalk(texto)`.
- Dois telemóveis ligados, cópias cifradas, ligação para o pediatra, dados da 101, unidades imperiais, aspeto visual.
- Os botões da lista e «Já foi dado» (não repeti `fluxos.js` da ronda anterior), e responder às perguntas: carreguei sempre no botão principal.
- As outras partes de `tools/verificar.js`.

## Repetir

Em `docs/relatorios/e-verificador-104-6/`: `. ./amb.sh; node rapido.js 104,103 frases-defeitos.txt 21:00,15:00 def; python3 ver.py def` (`TALK=1` para a conversa contínua, `VOZ=1` por voz, `DOB=2026-11-15` para outra idade). Para gravar de verdade: `bash lote.sh confirmado confirmar.txt 104,103 21:00`.
