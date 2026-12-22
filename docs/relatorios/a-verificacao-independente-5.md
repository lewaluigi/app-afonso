# Verificação independente do que mudou: `b5ea84c` para `2e8781c` (versão 102)

22/12/2026, das 08:55 às 09:54. Cópia limpa `/home/testes/a13-ver`, sem alterações no fim (`git status` vazio). Servidor sempre imitado.

## Veredicto

**Live: ainda não.** Uma mudança deste próprio conjunto criou uma perda calada de registos feitos no ecrã bloqueado (ponto 1). Corrige-se numa linha. Corrigida e com ensaio, passo a «sim com reservas».
Continua também por cumprir a condição do dono: `diagnostico-real.yml` com a 102 («versão 2, tudo pronto»). Não o corri.

O resto do que mudou cumpre o que diz, e no conjunto a 102 perde menos do que a 101: em 6 cenas do ecrã bloqueado a 101 falha 5 e a 102 nenhuma.

## Falhas, a pior primeiro

### 1. Grave, nova nesta mudança: toques do ecrã bloqueado perdem-se num telemóvel reposto da cópia automática do Android
`web-beta/extras.js:483` (`lockApply`, `if (id && recs.has(id)) return false`) e `extras.js:512` (`tag + it.n`).

O identificador do registo passou a ser `lc<início do epoch>-<número do toque>`. O epoch e o contador vivem nas preferências do Android (`LockCard.java:59-68`), que a cópia automática pode levar para outro telemóvel. O telemóvel reposto volta a usar números já gastos. A app encontra o identificador entre os registos que vieram da família, julga que já leu o toque, deita-o fora e dá-o como lido. O cartão disse «Cocó registado». Não há aviso.

| Cena | `b5ea84c` | `2e8781c` |
|---|---|---|
| Telemóvel reposto com o contador da véspera, em família, 3 fraldas no cartão | 3 para 6 registos | **3 para 3, fila vazia: perderam-se as 3** |
| Dois telemóveis vivos com o mesmo epoch, fralda num e sono no outro | ficam os dois | **fica só o sono, nos dois telemóveis** |

```
cd /home/testes/a13-ensaios
node a.js clone      ✗ antes 3, depois 3, disse ["Cocó registado" x3], fila 0
APP=/home/testes/a13-velho/web-beta node a.js clone      ✓ antes 3, depois 6
node d.js            ✗ [["sleep"],["sleep"]]     (com b5ea84c: ✓ nappy e sleep)
```
O que é dedução: imitei o telemóvel reposto dando o mesmo epoch à segunda fila. Não repus uma cópia num Android verdadeiro. A página de privacidade e o ensaio do emulador dizem que o APK permite essa cópia.
Correção experimentada numa cópia: juntar o instante do toque ao identificador (`tag + it.n + '-' + it.ts` em base 36). As duas cenas passam, os meus outros ensaios e o `e8-bloqueio` também.

### 2. Média, privacidade: o parágrafo novo sobre o texto ditado não é todo verdade
`web-beta/privacidade.html:21`. Os números (12, 50, 200) estão certos. O resto:
- «**Se registas por voz**… frases que **ditaste**»: o texto **escrito** também fica. Uma frase escrita ficou em `lgMiss` e em `lgEx` (`node c.js`).
- «até 50 que **assinalaste** como mal percebidas»: basta corrigir ou tirar um registo na confirmação, sem tocar em «Percebi mal» (`ledger.js:1847`, `wrong || edited`).
- «só saem do telemóvel se os copiares ou enviares»: dois parágrafos abaixo, a página diz que a cópia automática do Android pode levar os dados da app.
- «Remover um bebé… apaga deste telemóvel o que é desse bebé»: as frases de `lgEx` (só na versão de testes) são do telemóvel e não do bebé. Continuam lá depois de o remover.
- O texto antigo diz que o identificador de cada registo «inclui a hora a que foi criado». Nos registos do ecrã bloqueado já não: inclui 12 caracteres fixos daquele telemóvel e um número de ordem. O servidor pode saber de que telemóvel veio cada um e que foi feito no ecrã bloqueado.

O ensaio novo do `play` só procura as frases na página e os números no código; não apanha nada disto.

### 3. Baixa: sem espaço, há saídas da app que continuam a deitar fora o registo que só está no ecrã
`stuck()` protege só a troca de bebé, e `updBusy()` só a atualização automática. Perdem o registo sem perguntar (`node b.js saidas`):
- mudar de língua (`extras.js:814`);
- tocar em «Atualizar» na barra (`updnow`, `extras.js:1363`);
- abrir a demonstração (`extras.js:972`).

Já era assim antes. O aviso vermelho está no ecrã Hoje, mas fala em «fechares a app».

### 4. Baixa: apagar um registo grande demais não resulta
`cloud.js:85` e `cloud.js:132` (`node b.js grande`).
- Apagados os dois registos grandes, o aviso «2 registos ficam só neste telemóvel» **fica para sempre**: o registo apagado guarda a fotografia e continua grande.
- Um registo já partilhado que cresceu e depois foi apagado **não se apaga nos outros telemóveis**.
Só acontece com fotografias de versões antigas.

### 5. Baixa: uma mamada em curso pode ser parada com 0 minutos
`extras.js:488` (`stopfeed`). Se um registo não coube mas os toques couberam, a fila é relida ao reabrir. O «Parar peito» antigo pára então a mamada mais recente: «a decorrer» passou a 0 minutos (`node a.js mama`). `switch`, `wake` e `stoptummy` têm a proteção pelo instante; `stopfeed` não.
Só o consegui com uma falha de escrita provocada num único mês. Com o armazenamento mesmo cheio, nem os toques couberam e correu bem.

### 6. Baixa: «Adicionar bebé» recusado por falta de espaço deixa bebés vazios na lista
`extras.js:1010`: `profSave` corre antes de `profGo` recusar. Três toques, de 1 para 4 bebés (`node b.js babyadd`). Também só com a falha provocada: com o armazenamento mesmo cheio a lista não cresceu.

### Observação
Com um epoch verdadeiro, os registos do ecrã bloqueado vão para um «mês» do ano 3877 ou 3878 (`bucketOf` lê a data no identificador). Não vi perda nenhuma por isso, mas ficam todos no mesmo grupo, que só cresce. O `e8-bloqueio` usa o epoch `e1` e não o mostra.

## O que confirmei

| Cena | Resultado |
|---|---|
| Ecrã bloqueado: a mesma fila lida duas vezes | não duplica nem muda nada (7 registos, iguais) |
| App aberta sem saber quem regista | 3 toques esperam, o cartão fica, entram ao escolher «Mãe» na folha |
| Bebé removido com um toque por entregar | o toque não vai para o bebé novo nem para o que ficou; o cartão passa ao que ficou |
| Ecrã bloqueado sem espaço, em família, fecha e reabre | tudo volta, igual nos dois telemóveis |
| Sem espaço: registos, atualização sozinha, troca de bebé | os 3 registos voltam; a app não recarrega nem sai (`e3`, `e10`) |
| Registos grandes demais | os grandes ficam e são ditos; o de 60 KB e os outros 124 seguem |
| O mesmo campo em dois telemóveis | fica a última mudança (100 às 5 s, 150 às 3 s: fica 100), e os campos diferentes juntam-se |
| O que vai para o servidor | só `id`, `u` e `d`; nada legível, nem em base64; todas as linhas começam de forma diferente; uma linha alterada é recusada |
| Dados da 101 abertos na 102 | **404 antes, 404 depois**, 0 em falta, a mais, duplicados ou mudados: em memória, no disco, depois de sincronizar e noutro telemóvel. 102 e volta à 101: 405 e 405 |

## Erros de propósito: 20, em cópia de `web-beta/`

Apanhados: **13 de 20**. Cada um correu os cinco `dados12` e o `play` (`python3 a13-ensaios/mut.py`; saídas em `a13-mut1.txt` e `a13-mut2.txt`).

| Erro | Resultado |
|---|---|
| M1 atualiza sozinha com registos só no ecrã | apanhado, `e10` |
| M2 troca de bebé sem olhar para o que falta guardar | apanhado, `e10` |
| M3 a posição avança com registos só no ecrã | apanhado, `e3` |
| M4 registo grande enviado à mesma | apanhado, `e9` |
| M5 o aviso de registo grande não aparece no cartão da família | **passou** |
| M6 um toque lido duas vezes entra duas vezes | **passou** (o meu apanha-o) |
| M7 toques com mais de 3 dias deitados fora | apanhado, `e8` |
| M8 lê a fila sem ninguém escolhido | apanhado, `e8` |
| M9 a fila do bebé removido fica presa | apanhado, `e8` |
| M10 toques dados por lidos sem espaço | apanhado, `e8` |
| M11 escolher quem regista não lê a fila | **passou** (o meu apanha-o) |
| M12 remover o bebé não chama logo o cartão | **passou** (não provei que mude o que se vê) |
| M13 sem ninguém escolhido, o cartão sai do ecrã | **passou** (o meu apanha-o) |
| M14 no mesmo campo fica a mais antiga | apanhado, `e11` |
| M15 `rec_push` leva o tipo às claras | apanhado, `e9` |
| M16 o aviso de registo grande nunca se limpa | apanhado, `e9` |
| M17 registo grande dado como enviado | **passou** |
| M18 privacidade com 20 em vez de 12 | apanhado, `play` |
| M19 mudar de família não limpa a lista de grandes | **passou** |
| M20 a lista de grandes não chega ao disco | apanhado, `e9` |

Os dois buracos da verificação anterior (cifra e «fica a última») estão tapados: M14 e M15.
Os sobreviventes não foram corridos contra a bateria inteira. Procurei `LockCard`, `recBig` e `rec-big` em `tests/`: além dos `dados12`, só o emulador fala do cartão.
Dois ensaios verificam menos do que parece: o `e9` chama `bigHtml()` em vez de ver o cartão, e a cena «nome» do `e8` escreve `me` à mão em vez de tocar no botão.

## Zonas

| Comando | Resultado |
|---|---|
| `--zona publicacao --trabalhos 1` | TUDO CERTO: 156/156, 16/16, 111/111 |
| `--zona atualizacao --trabalhos 1` | TUDO CERTO: 32/32, 9/9 |
| os cinco `dados12` | `e3` 3/3, `e8` 6/6, `e9` 4/4, `e10` 2/2, `e11` 3/3 |
| `--zona sincronizacao --trabalhos 1` | TUDO CERTO: 40/40, 18/18, 54/54, 199/199, 35/35 |
| `--zona dados --trabalhos 1` | 13 de 26 partes corridas, todas certas (versões 63, 81, 83 e 101 incluídas). **Parei-a eu** por ter chegado ao fim do tempo; dessas 26, os cinco `dados12` correram à parte. Por correr aqui: `dados102d`, `dados102e` e `dados102b` |

Antes disso, o `servidor` e a `versao-101` corridos à mão falharam a abrir a página: o `servidor` precisa do sítio que o `verificar.js` lança, e a `versao-101` encontrou o porto 8793 ocupado. Dentro das zonas passaram. A primeira corrida da `sincronizacao` foi cortada pelo meu limite de tempo; vale a segunda, inteira.

## Atalhos

Não encontrei casos especiais para testes na app, testes desligados nem exceções que escondam perdas. As exceções engolidas novas são duas, à volta de `ack` e `hide` do bebé removido, e aceitam-se.

## O que não verifiquei

- Telemóvel real, cópia automática do Android a repor mesmo os dados (ponto 1), e a fila verdadeira do `LockCard.java` (usei uma imitação).
- Supabase real e `diagnostico-real.yml` com a 102.
- O resto da zona dados, e as zonas base, copia, assistente, linguas e voz, e as execuções no GitHub deste commit.
- As traduções novas, além de existirem nas quatro línguas.
- Durante uma das minhas corridas o proxy recusou 4 ligações ao Supabase. Pus o Chromium atrás de um registo próprio e repeti os `dados12` e quase todos os meus ensaios: **zero** pedidos para fora. Havia outros testers a correr na máquina; não sei de quem eram. Nada chegou lá.

Ensaios e saídas: `/home/testes/a13-ensaios/` (`lock.js`, `a.js`, `b.js`, `c.js`, `d.js`, `mut.py`). Correr com `NODE_PATH=/opt/node-tools/node_modules`; `APP=` escolhe outra pasta da app e `LIVE=/home/testes/live` junta a 101.
