# Caça aos erros na 103: 30 dias simulados

App testada: `web-beta` no commit `7a8d2c2`. Em separado, no fim: `web-beta` do ramo `ccr-19acc4e3-t9x3ul` (commit `aeddb41`, só leitura) e o código do live (`web/`, 102, só leitura).
Nada da app foi alterado. Só foram criados `tests/assistente/caca/` e este relatório.

## 1. Erros confirmados, por gravidade

Não houve perda de registos nem mistura entre bebés na simulação. O erro C pode levar a pessoa a registar no bebé errado, e os erros A e D tocam em doses.
Cada erro tem um caso reduzido, com controlo, em `node tests/assistente/caca/casos.js web-beta [ABCD]`. Resultado na 103: 11/27, com 16 falhas nos 4 erros e todos os controlos certos.

### A. Hora de dose ou de registo errada, por texto ou na folha de confirmar, à volta da mudança da hora (grave)

«Ontem» é calculado com 24 horas fixas (`- 864e5`) em `ledger.js`, linhas 135, 136, 153, 163, 173, 1631, 1633 e 1887. No dia da mudança (25/10 e 29/03) e no dia seguinte, a hora fica errada.

| Agora | O que se faz | Devia ficar | Ficou |
|---|---|---|---|
| 25/10 00:10 | «dei paracetamol 2,5 ml às 23:40» | 24/10 23:40 | 25/10 00:10 |
| 25/10 10:00 | «dei paracetamol 2,5 ml às 23:40» | 24/10 23:40 | 25/10 00:40 |
| 29/03 00:10 e 10:00 | «dei paracetamol 2,5 ml às 23:40» | 28/03 23:40 | 28/03 22:40 |
| 29/03 10:00 | «dormiu das 22:30 às 23:50» | 28/03 22:30 | 28/03 21:30 |
| 25/10 00:10 | «dormiu das 22:30 às 23:50» | 24/10 22:30 | 23/10 23:30 |
| 30/03 00:10 | «biberão de 100 ml ontem às 22:00» | 29/03 22:00 | 28/03 22:00 |
| 25/10 00:10 | corrigir a hora para 23:40 na folha de confirmar | 24/10 23:40 | 24/10 00:40 |
| 29/03 10:00 | corrigir a hora para 23:40 na folha de confirmar | 28/03 23:40 | 28/03 22:40 |

As mesmas frases em noites normais ficam certas. O código do live (102) dá os mesmos resultados. `nano.js` linha 97 parece ter o mesmo padrão, mas não foi testado.
Correção sugerida: tirar um dia de calendário (`addDays(t, -1)` ou `setDate`) em vez de 864e5.

### D. O que o outro telemóvel registou já chegou, mas a app não o conta enquanto o envio não acaba (grave)

Em `cloud.js`, `cloudSync` guarda os registos recebidos (linha 130), mas só faz `cache = {}` e `render()` no fim (linha 158), depois do envio. Se o servidor não responder ao envio, a espera vai até 60 segundos (linha 27).

Passos: o Pai começa um sono e regista paracetamol 2,5 ml. A Mãe regista uma fralda e o envio dela fica sem resposta. O telemóvel da Mãe já tem o sono e a dose guardados, mas:
- o ecrã não mostra o sono nem a dose;
- «quando foi o último paracetamol?» responde «Ainda não há registos disto», o que pode levar a repetir uma dose;
- tocar em «Sono» começa um segundo sono em vez de acabar o primeiro: ficam dois a contar.

Quando o envio acaba, o ecrã fica certo, mas o segundo sono fica. Com rede normal não acontece. Apareceu na simulação nas sementes 4 e 12. O live tem a mesma linha no fim de `cloudSync`; lá o caso não foi corrido, porque o ecrã da família é diferente.
Correção sugerida: `cache = {}` e `render()` logo depois de cada página recebida e gravada, antes do envio.

### B. Na segunda 01:xx de outubro, os formulários guardam uma hora a menos (média, 1 hora por ano)

Às 01:30 da hora repetida, «Outra medicação» com dose, a nota, a extração e «Há 10 min» ficam 1 hora mais cedo, mesmo sem mexer na hora: ela passa por um campo de texto que não distingue as duas 01:30 (`app.js`, `readDraft` e `tago`). Afeta o tempo contado desde a última dose. Apareceu nas sementes 7 e 13. O live tem o mesmo erro.

### C. Com o armazenamento mesmo no limite, trocar de bebé reabre o mesmo, sem aviso (baixa, rara)

Se nem um carácter couber, `profGo` (`extras.js` 997) ignora a falha ao gravar `p:cur` e recarrega o mesmo bebé. Quem não olhar para o nome regista no bebé errado. A folga zero é provocada pelo simulador. Num ensaio dirigido de 567 trocas, só aconteceu com folga zero e nada por gravar (36 de 37); com 30 ou mais caracteres livres trocou sempre. Com registos por gravar, a app recusou sempre com aviso. O live tem o mesmo erro.

## 2. Por explicar

Semente 10, primeira execução, passo 183: com o telemóvel cheio, a troca de bebé não teve efeito e o simulador não viu aviso nenhum. Os dados ficaram certos. Não se repetiu nas 567 trocas dirigidas nem na segunda execução. Outras 4 repetições até esse troço foram cortadas pelo limite de tempo; nas que mostraram esse passo, a app avisou. Pode ter sido o aviso a desaparecer (3 s) antes de uma leitura atrasada, porque a máquina estava muito carregada, mas isso não está provado.

## 3. Números

Comando: `CACA_RITMO=3 CACA_TEMPO=245 node tests/assistente/caca/caca.js web-beta <semente> 30`

Ritmo 3 quer dizer um terço dos registos por dia (cerca de 7), para 30 dias caberem em menos de 5 minutos. Todas chegaram ao fim dos 30 dias, entre 91 e 222 segundos.

| Semente | Início | 103 (`7a8d2c2`), primeira execução | Ramo t9x3ul (`aeddb41`) |
|---|---|---|---|
| 1 | outubro | sem diferenças | sem diferenças |
| 2 | dezembro | sem diferenças | sem diferenças |
| 3 | março | sem diferenças | sem diferenças |
| 4 | outubro | 1: erro D | 2: erro C |
| 5 | dezembro | sem diferenças | sem diferenças |
| 6 | março | sem diferenças | sem diferenças |
| 7 | outubro | 1: erro B | sem diferenças |
| 8 | dezembro | 1: do simulador (toque tapado pela barra de baixo) | sem diferenças |
| 9 | março | sem diferenças | sem diferenças |
| 10 | outubro | 1: por explicar (secção 2) | sem diferenças |
| 11 | dezembro | sem diferenças | sem diferenças |
| 12 | março | 1: erro D | 3: erro A, e 2 do simulador |
| 13 | outubro | 1: erro B | não corrida |

- As sementes 8, 10 e 12 foram corridas outra vez depois de corrigido o simulador e deram «sem diferenças». Isso não apaga a primeira execução: o D e o caso da secção 2 dependem do momento em que a rede responde.
- As duas diferenças do simulador na semente 12 do ramo: leu «Repetir biberão de 60 ml», a sincronização acabou, e tocou já no botão de 112 ml. A app disse «Biberão de 112 ml registado». O botão e a lista mudam sempre juntos (verificado).
- Antes, com os registos todos por dia (ritmo 1) e uma versão anterior do simulador: semente 1, 976 passos, com os erros A e C, um arredondamento e uma hora ambígua; semente 2, 894 passos, 3 diferenças, todas do simulador.
- Semente 13, 9 dias desde 20/10 ao ritmo 1: 309 passos, 2 diferenças, ambas do erro B.

Soma das sementes 1 a 12 (últimas saídas):

| | 103 | Ramo t9x3ul |
|---|---|---|
| Passos | 3825 | 3812 |
| Registos no servidor | 2420 | 2405 |
| Comparações de registos | 53641 | 52988 |
| Conferências dos dois telemóveis e do servidor | 132 | 132 |
| Dias do Diário comparados linha a linha | 768 | 768 |
| Trocas de bebé | 1318 | 1280 |
| Falhas de rede (antes, resposta perdida, 500, lenta, sem resposta) | 566 | 654 |
| App fechada a meio de gravar | 94 | 113 |
| App fechada a sincronizar ou logo após o toque | 172 | 145 |
| Passos com o telemóvel cheio | 240 | 257 |
| Cópias importadas (de outro bebé, com aviso) | 6 (10) | 9 (12) |

Recusas com aviso na 103, que não contam como perda: 66 ao registar, 28 ao mudar, 13 ao trocar de bebé, 10 ao importar a cópia de outro bebé.

`casos.js` no ramo t9x3ul dá linha a linha o mesmo que na 103: os quatro erros continuam lá. No live (102), os casos A, B e C dão o mesmo que na 103.

### O simulador apanha erros

`node tests/assistente/caca/prova.js web-beta [número]` põe um erro de propósito numa cópia temporária. Os 5 foram apanhados. Sem o erro posto, as mesmas sementes não dão estas diferenças.

| Erro posto | Resultado |
|---|---|
| 1. Apagar não chega ao outro telemóvel | 30 diferenças |
| 2. O segundo bebé usa a família do primeiro | 321 diferenças |
| 3. «2,5 ml» lido como «25 ml» | 17 diferenças |
| 4. Gravar apaga o mês antes de o escrever | 3 registos desaparecidos |
| 5. O dia tem sempre 24 horas | 3 diferenças; 2 são os erros A e B da app, a terceira (sono do dia) é a do erro posto |

- No 2, o erro sozinho não dá diferenças: a app tem uma segunda defesa (`adopt()`) que o corrige. Foi preciso tirar também essa defesa.
- No controlo do 4 houve uma falha do simulador: a mamada do outro telemóvel chegou antes do toque. Não houve registos desaparecidos.

## 4. O que não está garantido

- As execuções com a mesma semente não são iguais passo a passo: a rede e o Chromium têm tempos reais. Uma semente reproduz o tipo de situação, não o instante.
- Na hora repetida de outubro, uma hora escrita à mão é aceite nas duas leituras.
- Relógios: nas sementes 3, 7 e 11 o segundo telemóvel anda 95 segundos atrasado. Com relógios diferentes, uma mudança mais antiga pode ganhar a um apagar mais recente do mesmo registo. Foi aceite pela regra das mudanças simultâneas.
- Não coberto: telemóvel Android real, APK, WebView e o sistema a apagar dados; disco mesmo cheio; duas janelas da app no mesmo telemóvel; service worker e atualização de versão; voz; PDF; peso, consultas e marcos; cópias com palavra-passe; recuperação pela conta Google; convite só para ver; mais de dois bebés ou de dois telemóveis; o servidor verdadeiro (foi imitado).
