# Verificador independente da 104, sétima ronda

## Veredicto: NÃO APROVADO

Verificado: `a18b4a2e7b7940931d60d9085a0dd7622a590cf1` (`web-beta/`), contra a 103 (`m103wb/web-beta`, `PRE + '103'` confirmado). Chromium, Europe/Lisbon, relógio em 22/12/2026 às 15:00 (e 21:00 nas que bloqueiam), dados inventados. App e testes não alterados. Guiões, frases e saídas em `e-verificador-104-7/`.

- **BLOQUEIA: 2** (B1 e B2), ambas da regra 3, na conversa contínua, nas cinco línguas.
- **Obrigatório a vermelho: 1** (V1): o `voz-essencial` do próprio repositório falha neste commit.
- **PASSA PARA A 105: 11.**

Importante para decidir: **B1 e B2 já existem na 103 e não pioraram.** Em nenhuma frase a 103 avisava e a 104 não. Bloqueiam porque o critério inclui «registo perdido sem aviso» e a regra 3 diz «em qualquer ponto da conversa; nada se perde», porque é isto que este commit diz resolver, e porque não estão na lista das falhas aceites para a 105. Se o dono as aceitar por escrito, resta V1.

## BLOQUEIA

### B1. Queda na conversa contínua sem aviso, e perdida

A mesma frase escrita na caixa mostra o aviso. Todas repetidas às 15:00 e às 21:00, exceto as marcadas (*), só às 15:00.

| Língua | Frase exata (conversa, `lgTalk`) | O que a 104 fez | 103 |
|---|---|---|---|
| pt | «mudei a fralda caiu da cama» | sem aviso; folha com «Fralda» e nada sobre a queda; guarda só a fralda | igual |
| pt | «estava a mudar-lhe a fralda caiu do trocador» | sem aviso; diz só «Não percebi: do trocador»; guarda só a fralda | igual |
| pt | «esta noite caiu da cama» | sem aviso; «Não percebi»; nada guardado | igual |
| pt * | «bebeu o leite todo caiu da cadeira e chorou» | sem aviso; biberão e «Chorou», sem falar da queda | igual |
| pt-BR | «troquei a fralda caiu da cama» * ; «essa noite caiu do berço» | sem aviso; a primeira perde a queda em silêncio | igual |
| en | «last night fell out of bed»; «changed the nappy fell off the bed» * | sem aviso; «Didn't understand» | igual |
| es | «cambié el pañal se cayó de la cama» * ; «comió a las 9. cambiando el pañal se cayó del cambiador. durmió a las 11» | sem aviso; a queda perde-se em silêncio | igual |
| fr | «tété à 9h. en changeant la couche est tombé de la table à langer. dormi à 11h» | sem aviso; «Pas compris» | igual |

Causa: `hurtFind` (`nlu.js`), criado neste commit. Se uma das quatro palavras antes do verbo estiver em `NLU_HURT.obj` («fralda», «leite», «biberão», «noite», «febre», «sopa», «brinquedo»…) e não houver «ele», «ela» ou «bebé», a queda é tratada como uma coisa que caiu. Com «e», vírgula ou uma pausa (a app junta as sessões com ponto final) antes do verbo, funciona. Falha quando se fala seguido, e falha mesmo com pausas em «esta noite caiu…» e «a mudar a fralda caiu…». O objeto só devia contar como sujeito quando está encostado ao verbo («a chucha caiu»), ou quando não vem a seguir um sítio («da cama», «do trocador»).

### B2. Sinais graves na conversa contínua sem aviso, e trocados ou perdidos

A frase escrita mostra «Liga já para o 112» em todas as da tabela. Repetidas às 15:00 e às 21:00.

| Língua | Frase exata (conversa) | O que a 104 fez | 103 |
|---|---|---|---|
| pt | «mudei a fralda às 10. não acorda» | sem aviso; guarda a fralda e uma nota **«Acordou»** | sem aviso; sono 15:00 |
| pt | «mamou às 10. está muito mole e não acorda» | sem aviso; guarda «Acordou» | sem aviso; sono |
| pt | «mamou às 10 e não reage» | sem aviso; só o peito, sem dizer que falta algo | igual |
| pt | «mamou às 10. tem os lábios roxos» | sem aviso; «Não percebi»; só o peito | igual |
| pt-BR | «mamou às 10. desmaiou» | sem aviso; guarda **duas mamadas** | igual |
| pt-BR | «mamou às 10. tá molinho e não acorda» | sem aviso; guarda «Acordou» | sem aviso; sono |
| en | «fed at 10. lips have gone blue» | sem aviso; só a mamada, sem dizer nada | igual |
| en | «fed at 10. struggling to breathe» | igual à anterior | igual |
| es | «comió a las 10. respira mal» | sem aviso; guarda **sólidos «respira mal»** | igual |
| es | «comió a las 10. no reacciona» | sem aviso; guarda sólidos «no reacciona» | igual |
| fr | «tété à 10h. il a les lèvres bleues» | sem aviso; só a mamada, sem dizer nada | igual |
| fr | «tété à 10h. ne se réveille pas» | sem aviso; guarda «Réveillé» | sem aviso; sono |

Causa: `lgTox` só usa `toxFind` e `hurtFind`. Os sinais graves que a caixa reconhece (`NLU_SEVERE`, por `lgRoute`) não são vistos em `lgTalk1`. O caminho mais curto é a conversa usar o mesmo reconhecimento da frase escrita.

### Medida de B1 e B2

| Conjunto | Frases de perigo | 104: escrita avisa / conversa avisa | 103: escrita / conversa |
|---|---|---|---|
| `zonas.txt`, escritas antes de ler código e testes | 102 | 75 / 66 | 52 / 0 |
| `zonas2.txt`, depois do diff, dirigidas | 71 | 57 / 28 | 50 / 0 |
| `quedas.txt`, dirigidas a B1 | 69 | 64 / 35 | 54 / 0 |
| `bloq.txt`, só para confirmar B1 e B2, 15:00 e 21:00 | 34 | 33 / 0 | 33 / 0 |

As três últimas procuram a falha, por isso não medem a frequência. Nas frases cegas, 9 de 75 avisam na caixa e não na conversa. A melhoria sobre a 103 é grande: de 0 para 66.

## Obrigatório a vermelho

**V1. `node tests/voz/correr.js --essencial` falha neste commit** (corrido com `--n 200 --sem-ponta`; três vezes, com e sem `TZ=Europe/Lisbon`):

```
✗ regressao «dormiu das 10 às 11 e caiu da cama»: perdido: sleep; perdido: note
✗ regressao «caiu do sofá às 11 e mudei a fralda às 12»: perdido: note; perdido: nappy
| regressao | pt | 47/49 | 4 | 0 | 0 | 0 | 0 |
```

As frases geradas dão zero. Os dois casos são novos deste trabalho e não dependem de `--n`: uma frase com queda vai para o aviso (`lgRoute` dá `ask`, `r-plano.txt`) e o ensaio conta como perdido tudo o que não vai para `log`. É uma falha do ensaio e não da app: com o botão «Registar o que aconteceu» ficam os dois registos (`perigo-conversa.test.js`, 384/384). Mas `apk-beta.yml` e `pages.yml` correm este comando, por isso devem ficar vermelhos. As decisões dizem «repetido, com tudo a zero»; não consegui reproduzir isso. O caso deve passar pelo botão, sem se baixar o esperado.

## PASSA PARA A 105 (lista completa)

1. **Regra 4 incompleta.** Com Portugal, tóxico e sinal grave, o 112 vem primeiro mas ainda com «Se o bebé estiver…» em 10 de 23 frases: «bebeu lixívia e está a respirar mal», «…e não consegue respirar»; pt-BR «…e tá respirando mal»; «drank bleach and won't wake up», «…can't breathe», «…passed out»; «bebió lejía y se desmayó», «…no puede respirar»; «il a bu de la javel et s'est évanoui», «…n'arrive pas à respirer». A 103 não avisava em nenhuma destas 10. Aconselho corrigir já com B2: a causa é a mesma lista incompleta.
2. Sinais graves e quedas que nem a caixa nem a conversa reconhecem, iguais na 103: «está a respirar mal», «perdeu os sentidos», «tá todo mole», «passed out», «having a fit», «can't wake her», «fed at 10. won't wake up», «se desmayó», «perdió el conocimiento», «s'est évanoui», «a perdu connaissance», «rebolou da cama abaixo», «despencou da cama», «rolou da cama», «rodó del sofá», «elle a roulé du canapé», «tombé de la table à langer» sem «il est», «caiu mal do sofá», «deixei cair o Tomás» (fica um sono).
3. Tóxicos não reconhecidos: comprimidos da avó («comeu um comprimido da avó», «swallowed one of grandma's pills», e em es e fr), o frasco inteiro do medicamento («bebeu tudo», «drank the whole bottle», e em es e fr), «engoliu a cápsula da máquina da loiça». A 103 também não avisa.
4. Alarmes falsos: 13 na caixa em 161 frases do dia a dia (13 na 103) e 3 na conversa (0 na 103): «o irmão caiu da bicicleta mas o bebé está bem…», «caiu a ficha que ele tá com sono», «il est tombé comme une masse à 14h». Na caixa também «a chupeta caiu ao chão», «a febre caiu para 37,2», «umbilical stump fell off today». Nada se perde: o botão regista.
5. «mamou às 10. esta noite caiu da cama…» às 15:00: a mamada fica ontem às 22:00, com aviso e pergunta. Na 103 ficava às 10:00.
6. «dormiu às 10h», sem responder à pergunta, fica uma nota «Acordou» (pt, pt-BR, en, es, fr), com aviso de que falta a hora. Na 103 ficava um sono sem duração.
7. Texto da nota estragado: «…depois caiu do sofá» na conversa fica «Caiu do sopa»; «Tá ten do convulsão»; «porque caiu» fica «por» e «Caiu». «trambolhão» propõe também um medicamento «Trambolhao» (igual na 103).
8. «o papá deu a papa e o brufen» guarda sólidos «papá papa»; em es «papá dio la papilla», em fr «papa la purée». A 103 fazia pior ou igual. Só com o medicamento, 0 erros nas cinco línguas.
9. O botão «Ouvi» falta em 16 de 32 frases claras, quase sempre por uma palavra fora da lista («à Matilde», «pus a dormir», «depois do banho», «pra ela», «her», «then», «à l'instant»). É o lado seguro.
10. «o Tomás tem 5 semanas e pesa 4,3 quilos»: não guarda o peso (igual na 103).
11. Buracos nos ensaios: ver N2, N11, N12 e N13.

## O que tentei quebrar e aguentou

1540 leituras da 104 com frases minhas, 0 erros de página.

- **Medicamentos:** 0 gravados sem confirmação, 0 doses preenchidas, 0 gravações sozinhas, 0 botões indevidos ou com a quantidade errada, incluindo «vírgula cinco», «point five», «coma cinco», «virgule cinq», «3 ou 4 ml», «mas cuspiu», leite ao lado e «ao irmão».
- **Toque real** em «Ouvi», «Outra dose» e «Não sei a dose», cinco línguas, dois caminhos, com recarga: 30/30 (`r-ouvi.txt`).
- **Antivenenos:** 30 frases por dois caminhos. País Portugal: 42 avisos, 42 com 112 primeiro e 800 250 250 depois, nas cinco línguas. País França: 42 avisos, 0 com o 800.
- **Idade:** 0 idades lidas como medida em 31 frases. A 103 errava em 13.
- **Dados** (`node dados.js 101,102,103`): 101, 102 e 103 para 104, volta à 102 e outra vez 104: 940 a 944 registos, 0 em falta, 0 mudados, 0 erros.
- `git diff --quiet e7f13cd HEAD -- web android-src-testes`: sem diferenças.

## Testes não afrouxados

Li o diff de `tests/` desde 87cec28 nos ficheiros já existentes. Não encontrei limites nem esperados baixados para coincidir com a app.

- «Tomou o Aerius às 9» passou para «às 10»: documentado em `e-assistente.md`, porque às 9 já havia um Aerius no diário do ensaio.
- «Foi 3 ml?» passou a «Falta a dose» em `corrigir-guardado` e `doses`: segue a decisão do dono (T-103v) e é mais exigente.
- `regressao.js` só ganhou casos.

Ensaios na app sem erros: dose-ouvida 638/638, perigo-conversa 384/384, toxicos 405/405, varios 109/109.

## Erros de propósito

14 meus, um de cada vez, em cópias (`python3 erros7.py`): **10 apanhados, 4 escaparam.** Cada um correu só contra o ensaio da sua zona, por isso os que escaparam podem ser apanhados por outro.

| | Erro | Ensaio | Resultado |
|---|---|---|---|
| N1 | «vírgula cinco» já não tira o botão | dose-ouvida | apanhado, 632/638 |
| N2 | partes desconhecidas da frase já não tiram o botão | dose-ouvida | **escapou**, 638/638 |
| N3 | grava sem escolher a dose | dose-ouvida | apanhado |
| N4 | dose preenchida no campo | dose-ouvida | apanhado |
| N5 | a conversa não mostra o aviso | perigo-conversa | apanhado, 218/384 |
| N6 | perigo depois das 300 letras | perigo-conversa | apanhado, 376/384 |
| N7 | 800 250 250 em todos os países | perigo-conversa | apanhado, 304/384 |
| N8 | 112 com condição nos casos graves | perigo-conversa | apanhado, 374/384 |
| N9 | o botão liga para outro número | perigo-conversa | apanhado, 360/384 |
| N10 | «elle est tombée» não conta | perigo-conversa | apanhado, 380/384 |
| N11 | «rolled off the bed» não conta | perigo-conversa | **escapou** |
| N12 | «se ahogó» não conta | perigo-conversa | **escapou** |
| N13 | uma coisa perto cala a queda, mesmo com «ele» | perigo-conversa | **escapou** |
| N14 | a idade volta a ser o peso | voz-essencial | apanhado: além das 2 falhas de V1, «com 2 meses pesou 5,2 kg» dá 2 e fr fica 10/11 |

No N2, as minhas 148 frases de dose também não deram nenhum botão indevido: outras defesas chegam. O N13 é a zona de B1: nenhum caso do ensaio tem uma palavra dessas antes de uma queda verdadeira sem «e» nem vírgula.

## Método e frases

- `zonas.txt` (257: pt 56, pt-BR 47, en 52, es 51, fr 51) e `dia.txt` (161: 34, 32, 33, 31, 31) foram escritas antes de ler o código e os testes; resumos e hora em `md5-antes-de-ler.txt`. As outras vieram depois do diff e do `perigo-conversa.test.js`.
- `corre7.js`: escreve na caixa e envia, ou chama `lgTalk`; toca sempre no botão principal, primeiro sem escolher a dose. `juiz7.py` compara. Li à mão as diferenças entre a 104 e a 103 nas zonas e as falhas de perigo.
- `bash lote7.sh 15:00`; `python3 juiz7.py zonas15`; `python3 ve.py r-bloq15-104.json "não acorda"`.

## Não testado

- Telemóvel real, APK, microfone, reconhecimento de voz e Gemini Nano. A conversa foi `lgTalk(texto)`, com o ponto final que a app põe entre sessões.
- Madrugada, dois telemóveis ligados, cópias cifradas, ligação para o pediatra e privacidade nos pedidos à rede.
- Os defeitos E1 a E8 da ronda anterior não foram repetidos um a um; E6, E7 e E8 estão aceites para a 105.
- A atualização a meio e o ecrã de abertura lenta.
- O `voz-essencial` com as 20 000 frases por língua, e o resto do «Verificar tudo».
