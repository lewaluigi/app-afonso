# Verificador independente da 104, segunda ronda

Verificado: 1c3825e (`web-beta/`) contra a 103 (12c6de2) e a 102 (81bf9bf); a 101 (6c48a05) só nos dados. Chromium, rede externa bloqueada, ensaios novos. A app não foi alterada. Os guiões estão em `docs/relatorios/e-verificador-104-2/`.

## Veredicto: REPROVADA

1. **N1 (nova na 104)**: «corrige o brufen de ontem para 3 ml» propõe mudar a toma de **hoje**: passa-a para ontem e com a dose nova. Doze frases em doze, nas cinco línguas.
2. **N2 (nova na 104, alarga o D6)**: «não foi cocó, foi só um pum» propõe mudar o nome do último medicamento: «Brufen 2,5 ml» fica «Pum 2,5 ml». 31 de 45 frases deste género, nas cinco línguas.
3. **N3 (nova na 104, resto do D4)**: «apaga o último biberão» propõe apagar a mamada ao peito, se for mais recente. Nas cinco línguas.
4. **N4 (nova na 104)**: corrigir uma dose para 25 ml não tem o aviso que a mesma dose tem num registo novo.

Nos quatro, a folha mostra o registo antes de gravar, mas o botão principal faz a mudança errada. Há «Anular», e o que se apaga fica 30 dias em «Apagados recentemente». A 103 não tinha estas propostas: criava um registo a mais ou dizia que não percebia.

Os números, o PDF, a Saúde, os dados e a volta à 102 passaram.

## Defeitos da ronda anterior

| Defeito | Estado | Ensaio desta ronda |
|---|---|---|
| D1 registo novo substitui outro | resolvido nas 20 frases novas | as 20 deixaram o registo antigo |
| D2 1,25 ml vira 25 ml | resolvido | 2,75, 0,75, 1.75, 6,25, 3,25, por extenso e em «corrige» |
| D3 pergunta responde com outro medicamento | quase resolvido | 308 de 316 certas; restos em N5 |
| D4 apagar propõe o errado | **em parte** | nome, hora, sesta e cocó certos; biberão e peito trocados (N3) |
| D5 nome estragado ao corrigir | resolvido | 5 frases, 5 línguas |
| D6 último medicamento muda de nome | **pior** | «minutos» resolvido; o mesmo acontece com muitas outras frases (N2) |
| D7 mg | resolvido | 125 mg, 80 mg, 100 mg |
| D8 «dois ml e meio» | resolvido | pt, es, en |
| D9 amoxicilina e Aero-OM como leite | resolvido | azitromicina, Aero-OM, amoxicillin, Bactrim |
| D10 saquetas | em parte | Smecta, Dioralyte e Adiaril certos; «uma saqueta de UL-250» fica «Saqueta UL-250» sem dose e sem aviso; es «un sobre de suero oral» fica em nota |
| Gravidade 3 | resolvido o supositório; «Engano da avó, bebeu 80» continua a dizer «não sei qual», com «É um registo novo» | |

## Defeitos, por gravidade

### Gravidade 1

**N1. «de ontem» muda o registo de hoje.** Nova. Provável: é a frase natural para corrigir a véspera.
Passos: Brufen 2 ml hoje às 17:00 e Brufen 2,5 ml ontem às 17:00. Escrever «corrige o brufen de ontem para 3 ml», Enter, «Corrigir», recarregar.
Esperado: o de ontem com 3 ml. Obtido: `SAIU: med 22 17:00 Brufen 2 ml  ENTROU: med 21 17:00 Brufen 3 ml`. Hoje fica sem Brufen e ontem com dois.
O mesmo com «engano, o biberão de ontem foi 100 ml», «correct yesterday's Brufen to 3 ml», «corrige el Brufen de ayer a 3 ml», «corrige le Brufen d'hier à 3 ml», «corrige a mamadeira de ontem para 100 ml», «corrige a fralda de ontem para cocó». Dizer também a hora («de ontem às 17h») não ajuda. Se hoje não houver nenhum Brufen, muda o certo. O registo certo aparece por baixo, em «É outro registo?».
Causa: `scWhich` (`corrigir.js:219`) só separa a hora («das 5»); o dia fica no texto e é lido como o valor novo.

**N2. Uma frase sobre outra coisa muda o nome do último medicamento.** Nova. Provável: basta uma toma nas últimas 24 horas.
Passos: Brufen 2,5 ml às 13:00 e uma fralda às 18:30. «Não foi cocó, foi só um pum», Enter, «Corrigir», recarregar: `SAIU: Brufen 2,5 ml  ENTROU: Pum 2,5 ml`. Depois disto não há registo da toma de Brufen.
Igual: «Não era fome, era sono», «Engano, foi a avó», «Não era leite, era água», «Afinal eram gases», «It wasn't milk, it was water», «Sorry, it was grandma», «No era hambre, era sueño», «En fait c'était des gaz».
Causa: `onlyName` (`corrigir.js:352`) aceita qualquer palavra desconhecida como nome de medicamento e procura em todos os medicamentos.

**N4. Corrigir uma dose não avisa quando é alta.** Nova.
«Dei 25 ml de brufen às 18h» pergunta «Não percebi bem a dose. Foi 25 ml?». «corrige o brufen para 25 ml», «afinal foram 25 ml» e «correct the Calpol to 25 ml» mostram «Depois: 25 ml» e gravam. Um «2,5» ouvido como «25» passa por aqui sem pergunta. Menos provável do que N1 e N2.

**N3. Biberão e peito trocados ao apagar.** Nova (a 103 não apagava por texto). Provável em quem dá os dois.
Passos: biberão às 18:00 e peito às 19:00. «apaga o último biberão», Enter, «Apagar», recarregar: sai o peito. Igual em en, es, fr e pt-BR, e ao contrário com «apaga a mamada» e «supprime la dernière tétée». «delete the last breastfeed» não encontra nada.
Também propõem o mais recente, sem olhar ao que foi dito: «apaga o biberão de 90» (sem «ml»), «apaga o biberão da manhã», «apaga a temperatura de 37,2», «apaga a mamada da esquerda», «apaga o biberão antes do último». «apaga o ben-u-ron não o brufen» propõe o Brufen.
Causa: `scFindDel` (`corrigir.js:379`) só conhece «refeição».

### Gravidade 2

- **N5. «Sim» com outro medicamento.** Só com Brufen às 17:43: «Já dei o creme da fralda hoje?», «Já dei as gotas para dormir hoje?», «Did I give the nappy rash cream today?», «¿Ya le di el suero fisiológico hoy?», «¿Ya le di suero oral hoy?» respondem «Brufen: dada hoje às 17:43. Sim». Com «Bebé Gel» registado e outra toma depois, responde com a outra. A resposta diz o nome. Com o Brufen nas Definições, a 103 responde igual (testadas 3 frases); sem ele nas Definições, a 103 e a 102 não diziam «Sim» e a 104 diz.
- **N6. A hora negada é a que fica.** «Dei 120 ml às 19h, não às 18h» grava 18:00, sem aviso; igual com «Dei brufen 2 ml às 19h e não às 18h» e em espanhol. Inglês e francês perguntam e ficam certos. Já existia na 102 e na 103. Pouco frequente.
- **N7.** «Quanto leite bebeu em média nos últimos 7 dias?» responde com o número de refeições («1,5»), sem ml. Com «quantos ml» ou «ml de biberão» responde certo. «Bebeu mais hoje do que ontem?» também compara refeições (3 e 2, quando em ml foi 220 e 240). O rótulo diz «Refeições». Já existia na 103.
- **N8.** «J'ai donné une demi-dose de Doliprane» fica sem dose e sem aviso. Já existia na 103.

### Gravidade 3

- «corrige: 37,9» com um biberão mais recente propõe 37,9 ml no biberão. Nova.
- «change the last bottle to 100 ml» e «sorry, that was 80 ml not 120» criam um biberão novo. Iguais na 103.
- «Dei 1.250 mg de paracetamol» fica «1,250 mg». Nova: a 103 perdia a dose.
- «Actually she took 5 ml of Calpol» dá o nome «Actually she Calpol». Já existia na 102.
- «dada hoje às» aparece em português em en, es e fr. Já existia na 103.
- Chile, onde a hora muda à meia-noite: recuar com «‹» para antes desse dia mostra dias das 01:00 à 01:00 e falta o que foi registado entre as 00:00 e a 01:00. Igual na 102 e na 103. O resumo e o PDF estão certos.
- Atualização a meio, 1 mistura em 20: ecrã vazio durante pelo menos 12 segundos na primeira abertura; a segunda abre bem. Em 3 de 20 a app abre, mas dá «pdDayAdd is not defined» ao andar por ela, e fica boa na abertura seguinte. Raro.

## O que ficou certo

| Área | Comando | Saída |
|---|---|---|
| Períodos (ecrã, resumo, PDF, assistente) | `node numeros.js 48 11` | `48 conjuntos, 7801 comparações, 17 diferenças`: todas do ecrã Dia no Chile (acima) |
| Medicação, Saúde, última medição | `node saude.js` | `5595 verificações, 0 falhas` |
| Medicamento certo | `node remedios.js 104` | `316 perguntas, 308 certas, 3 sem resposta direta, 5 com outro medicamento ou contagem errada` |
| Dados | `node dados.js` | 101, 102 e 103 para a 104, para a 102 e outra vez para a 104: 940 a 944 registos, 0 em falta, 0 mudados |
| Atualização a meio | `node meio.js 20 3` | `1.ª abertura boa 17, com aviso 2; 2.ª boa 20; más 1`; nenhum registo mudou |
| Frases 103 contra 104 | `node lote.js` | `192 frases, 83 diferentes`; fora as de cima, as diferenças são melhorias |

O cálculo de comparação foi escrito antes de abrir `periodos.js`. Inclui dias vazios, sonos sobrepostos e a decorrer, as duas mudanças da hora em Lisboa, Nova Iorque e Chile, e a passagem de ano. As 7801 comparações são em português e em mililitros. Numa primeira corrida, as diferenças em Nova Iorque eram do meu ensaio (onças e °F).

## Erros de propósito

Doze, um de cada vez, numa segunda cópia (`python3 erros.py <cópia>`), cada um só com as partes indicadas: 8 apanhados, 4 passaram.

| Erro | Partes | Resultado |
|---|---|---|
| M1 hoje entra na média | numeros, respostas | apanhado |
| M2 sonos sobrepostos somam duas vezes | numeros, respostas | apanhado |
| M3 «7 dias» são 8 | numeros, respostas | apanhado |
| M5 a última medição passa a ser a primeira | numeros, respostas | apanhado |
| M6 o PDF corta a medicação às 60 tomas, sem dizer | numeros, respostas | **passou** |
| M7 um nome sem registo muda outro medicamento | medicamentos, percebe | apanhado |
| M8 «das 5» aceita registos a 3 horas | medicamentos, percebe | apanhado |
| M9 basta uma palavra do nome do medicamento | medicamentos, respostas | apanhado |
| M10 `app.js` não vê que falta `periodos.js` | dados-atualizar-partida | **passou** (pode ser a proteção igual de `i18n.js` a tapar) |
| M11 `periodos.js` fora da cópia sem rede (`sw.js`) | dados-atualizar-partida, sw-apk | **passou** |
| M12 corrigir por texto apaga o que mudou entretanto noutro telemóvel | medicamentos, percebe, corrigir | **passou** |
| M13 «Corrigir» é o botão principal também em dúvida | medicamentos, percebe, corrigir | apanhado |

M10 a M12 podem ser apanhados por partes que não corri.

## Testes do projeto

`node tools/verificar.js --parte numeros,medicamentos,percebe,corrigir,respostas,dados-atualizar-partida,sw-apk,doses`: tudo certo. Nenhuma destas partes apanhou N1 a N4.

## Não testado

- Android real, APK, microfone, Gemini Nano, leitura em voz alta.
- Dois telemóveis ligados, cópias cifradas, envio da ligação para o pediatra.
- As doses a fundo (outra ronda): só cerca de 70 frases. Aspeto visual e letra grande.
- Médias do assistente fora do português: 2 perguntas.
- O resto dos testes do projeto.

## Repetir

`NODE_PATH=/opt/node-tools/node_modules V103=<103>/web-beta V102=<102>/web V101=<101>/web node frases.js 104,103 casos.json '^E1$'` (N1: E1 a E11; N2: P1 e P2; N3: D4 e E12 a E19; N4: F13 a F15 e H2). `LOTE=lote2 node lote.js todas` mostra as 45 frases de N2.
