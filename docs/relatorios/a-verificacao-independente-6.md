# Verificação independente do que mudou: `2e8781c` para `192e45f` (versão 102)

22/12/2026, das 09:55 às 10:29. Cópia `/home/testes/a14-ver`, que não alterei. Servidor sempre imitado.
Nota: a cópia já vinha com 25 ficheiros de `docs/relatorios/` apagados da pasta de trabalho. Não os li; se algum ponto abaixo já lá estiver como limite conhecido, não o soube.

## Veredicto

**Live: sim, com reservas.**

- Consegui perder uma mudança em quatro cenas de junção (pontos 1, 2, 4 e 5) e um registo só no ecrã numa saída da app (ponto 3). Nenhuma duplicou registos nem misturou bebés.
- Repeti as cenas 1 e 2 na 101: também falha em ambas, e perde mais (na cena 2 falha já com 7 mudanças).
- O ponto 1 é **novo neste commit**: a mesma cena passa em `2e8781c`.
- No ensaio ao acaso, esta versão perde muito menos do que a anterior: com as mesmas 60 sementes, 2 telemóveis passam de 25 sementes más para 1, 3 telemóveis de 37 para 0 e 4 de 41 para 0.
- Continua por correr o `diagnostico-real.yml` com a 102. Não o corri.

O ponto 2 vale a pena corrigir antes do live: consegue-se com dois telemóveis e uso normal sem rede, e aumentar um limite resolve a cena.

## Falhas, da pior para a menor

### 1. Média, nova neste commit: com três telemóveis e uma leitura demorada, a última mudança de um é trocada pela anterior dele próprio
`web-beta/cloud.js`, `edMerge`, regra `blind`.

Cada telemóvel muda só o seu campo. A mãe muda os ml, o pai junta e envia a nota, a avó junta o leite. A resposta da leitura da mãe está presa na rede. O pai emenda a nota e a mãe emenda os ml. No fim, a nota do pai volta ao texto antigo nos três telemóveis, sem aviso.

Causa: quem junta «às cegas» fica com os antepassados só do lado mais recente, mas o registo que escreve já leva a mudança do terceiro telemóvel. Esse terceiro, ao ler, toma o seu próprio valor antigo por mudança nova de outra pessoa.

```
export NODE_PATH=/opt/node-tools/node_modules; cd /home/testes/a14-ensaios
node real.js cego
✗ três telemóveis, cada um o seu campo, uma leitura demorada: fica a última de cada um · [[150,"bolsou","breast"],[150,"bolsou","breast"],[150,"bolsou","breast"]]
APP=$PWD/velho/web-beta node real.js cego        (2e8781c)
✓ … [[150,"bolsou muito","breast"], …]
APP=/home/testes/live/v101/web node real.js cego
✗ … [[150,null,"formula"], …]
```
Precisa de três telemóveis a mudar o mesmo registo enquanto um deles espera pela resposta. Também apareceu ao acaso: `APP=$PWD/cap node sim.js anterior 46-46`, e uma junção às cegas antecede a perda em `base 1875` e `tudo 1185`.

### 2. Média, já existia em `2e8781c`: 8 mudanças seguidas sem rede ao mesmo registo podem perder-se todas
`cloud.js`, `edKeep`: guarda no máximo 8 versões, e ao passar disso tira a segunda mais antiga, que pode ser a última que os dois telemóveis tinham em comum.

A mãe muda o intervalo das mamadas e sincroniza. Fica sem rede e muda-o mais 8 vezes. O pai muda **outra coisa** (o nome) depois. O intervalo volta ao valor de antes, nos dois, sem aviso. Com 7 mudanças corre bem.
```
node real.js oito
✓ 7 mudanças do intervalo sem rede num telemóvel, o nome mudado no outro: ficam as duas · {"quer":3,"r":[[3,"Bia Maria"],[3,"Bia Maria"]]}
✗ 8 mudanças do intervalo sem rede num telemóvel, o nome mudado no outro: ficam as duas · {"quer":3.5,"r":[[4,"Bia Maria"],[4,"Bia Maria"]]}
```
Os ajustes são um só registo, por isso cada ajuste conta. Condição: a última sincronização antes de ficar sem rede foi menos de 10 minutos depois de enviar a mudança anterior.
Experiência numa cópia: limite de 80 em vez de 8 (`cap/`). `APP=$PWD/cap node gen.js` passa com 8, 9, 10 e 14 mudanças. Não medi o espaço que isso gasta nem corri os testes da app com essa mudança.

### 3. Baixa: há mais uma saída da app sem `stuck()`, a entrada com o Google
`cloud.js:343` (`gStart`). Sem espaço, a app sai para a página da Google e o registo que só estava no ecrã perde-se. Os botões que lá vão dar são `gsave`, `gget`, `gswap` e `gdelgo`. As quatro saídas que o commit diz proteger estão protegidas.
```
node real.js google
✗ sem espaço, entrar com o Google: o registo que só está no ecrã não se perde · {"porGuardar":1,"saiu":"https://…/auth/v1/authorize?p"}
```
(O pedido foi respondido pelo ensaio e não saiu da máquina.)

### 4. Baixa: duas versões diferentes podem ter o mesmo número
`cloud.js`, `verNew`: o resumo tem 4095 valores. Medi uma coincidência em cada 3250 a 4940 pares diferentes com o mesmo instante (`node hash.js`).
Quando acontece, a app julga que são a mesma versão (`same`, agora também por `verOf`). Os telemóveis ficam **diferentes** até alguém voltar a mudar o registo, e uma das mudanças não segue.
```
node colisao.js
T0 1799511000086.2024 T1 1799511000086.2024      (f0=v16 f1=v9  contra  f0=v11 f1=v15)
APP=$PWD/cap node sim.js quatro 1911-1911        ✗ telemóveis diferentes
```
O mesmo instante não exige o mesmo milissegundo: se um registo veio de um telemóvel com o relógio adiantado, todos os outros que o mudem recebem o mesmo «instante mais um» (`node sim.js duro 5134-5134`). Mesmo assim é preciso juntar isso a uma coincidência em cerca de 4000.

### 5. Baixa: a janela de 10 minutos
Se passarem mais de 10 minutos entre a leitura e o envio de um telemóvel, a mudança de outro pode perder-se. Vi-o só no motor imitado, com respostas presas até cerca de 7 minutos por passo: 11 sementes más em 1361 (cenário `lento` com `salto:4e5`; no ficheiro está agora `15e3`). A app corta os pedidos aos 60 s; só uma app congelada pelo Android a meio lá chegaria, e isso não ensaiei. Com passos até 15 s: 0 em 1286 sementes. A janela já existia.

### 6. Baixa, ensaios: a cena «mama» já não protege a correção do «Parar»
A proteção nova de `stopfeed` funciona (`node real3.js`: ✓; sem ela: ✗). Mas o `e13` cena `mama` passa também sem ela (N11). Os toques têm agora a data no identificador e vão para o mesmo mês que o ensaio bloqueia, por isso a situação original já não se repete.

### 7. Observação: `espera-site.sh` espera pelo número da versão e não pelo commit
O comentário do workflow diz «the site of this commit». `2e8781c` e `192e45f` são ambos `APP_VER = 102`: num push assim, a espera acaba logo, com o site antigo. Quando o número sobe (101 para 102) funciona. O limite escrito, 25 minutos, conta só as pausas: cada tentativa pode somar até 20 s.

## O que confirmei

| Cena | Resultado |
|---|---|
| Ao acaso, passos até 15 s, 3 telemóveis (`cap/`) | 1286 sementes, 78404 mudanças, 0 perdas |
| O mesmo com relógios até um ano errados (`ano`, código tal como está) | 358 sementes, 0 perdas |
| 4 telemóveis, 15% de falhas de rede, app fechada a meio (`cegoreal`) | 189 sementes, 0 perdas |
| Apagar e mudar ao mesmo tempo (`apaga`, `duro3`) | 325 e 440 sementes, telemóveis sempre iguais no fim. Não exijo aqui que as mudanças fiquem: ao apagar, vale a última ação |
| Stress com milissegundos quase iguais (`rede`, `morte`, `tudo`, `mesmo2`) | 1, 1, 2 e 1 sementes más em 352, 268, 206 e 419. Não as analisei uma a uma |
| O mesmo campo em vários telemóveis (`mesmotudo`) | 845 sementes (`cap/`), nunca voltou um valor já substituído |
| Gravados pela 102 anterior, com `anc` inteiros (`anterior`, `anterior4`, `dec`) | 2 más em 69, 0 em 52 e 1 em 250. Com o limite de 80 sobra uma, a do ponto 1 |
| 101 para 102 num só telemóvel, app verdadeira | nada muda em nenhum; 20 registos novos nos dois, sem duplicados; apagar chega aos dois |
| Registos tocados pela 101 e mudados ao mesmo tempo por dois na 102 | ficam as duas mudanças; voltar à 101 não perde nada |
| Mudanças ao mesmo tempo com um telemóvel ainda na 101 | perdem-se, como em `2e8781c` (229 rodadas até falhar contra 225 em 100 sementes). A 101 envia o registo inteiro |
| Cópia com decimais num telemóvel vazio | igual, `anc` incluído, também no disco |
| Cópia antiga na mesma família, e importada por cima | 84 registos nos três, fica o mais recente, nada anda para trás |
| Dois bebés em duas famílias | juntam as mudanças; o primeiro fica intacto e sem nada do segundo |
| Pedidos e respostas perdidos e página fechada a meio, 8 rodadas, app verdadeira | ficam as duas mudanças, sem duplicados |
| Toques do ecrã bloqueado: fila repetida, telemóvel reposto, dois com o mesmo epoch | `e13` 14/14 |
| Registo grande apagado | o aviso sai e apaga-se no outro (`e13` «grande») |
| Privacidade | o texto novo corresponde ao código (12, 50 com correção ou marca, 200 só na versão de testes e do telemóvel) |
| `espera-site.sh` com um sítio imitado | espera e segue; sem sítio avisa e sai com 0 |

```
node tools/verificar.js --zona sincronizacao --trabalhos 1
✓ adversarial3 40/40   ✓ adversarial4 18/18   ✓ mutacoes 54/54
5 de 5 partes passaram em 587 s
TUDO CERTO
```
Saída inteira: `a14-ensaios/zona-sync.txt`. Os sete `dados12` sem alterações passam: `e12` 5/5, `e9` 7/7, `e13` 14/14, `e8` 6/6, `e10` 2/2, `e3` 3/3, `e11` 3/3 (`a14-ensaios/d12-base.txt`).

## Erros de propósito: 18, em cópias de `web-beta/`

Apanhados pelos `dados12`: **13 de 18**.

| Erro | Resultado |
|---|---|
| N1 a versão volta a ser só o instante | apanhado, `e12` |
| N2 `put` volta a exigir `anc` inteiro | apanhado, `e12` |
| N3 nunca junta às cegas | apanhado, `e12` |
| N4 valores antigos contam como mudança nova | apanhado, `e12` |
| N5 `edKeep` compara só o instante | **passou** (o meu apanha-o: `mesmotudo` 165) |
| N6 «feita por cima» decidido só pelo instante | **passou** (o meu apanha-o: `mesmotudo` 214) |
| N7 a base é a primeira versão comum | apanhado, `e12` |
| N8 guarda só 3 versões | apanhado, `e12` |
| N9 identificador do toque como antes | apanhado, `e13` |
| N10 identificador do toque diferente a cada leitura | apanhado, `e13` |
| N11 `stopfeed` sem a proteção | **passou** (o meu apanha-o: `real3.js`; ver ponto 6) |
| N12 «Atualizar» sai sem espaço | apanhado, `e13` |
| N13 «Adicionar bebé» sem `stuck` | apanhado, `e13` |
| N14 apagado grande não vai encolhido | apanhado, `e13` |
| N15 apagado grande vai sem `anc` | **passou** (não provei que se note) |
| N16 grande por apagar também vai encolhido | apanhado, `e13` (o ensaio rebenta) |
| N17 `same` só pelo conteúdo | **passou** (não provei que se note) |
| N18 às cegas, fica com os antepassados do lado errado | apanhado, `e12` |

Saídas: `mut1.txt`, `mut2.txt`, `mut3.txt`. N9 a N18 não correram o `e11`. O meu primeiro N9 (tirar o instante só do resumo) também passou, mas não era um erro: o instante continua no início do identificador. Os sobreviventes não foram corridos contra a bateria inteira.

## O que não verifiquei

- Telemóvel real, cópia automática do Android verdadeira, app congelada pelo sistema a meio de uma sincronização.
- Supabase real, `diagnostico-real.yml`, e as execuções no GitHub deste commit, incluindo o `emulador.yml` com a espera.
- As outras zonas (dados, base, copia, atualizacao, publicacao, assistente, linguas, voz).
- O servidor do meu motor segue as regras do banco dos `dados12`. Não o comparei com o `schema.sql`.
- Nos cenários «`cap/`» usei uma cópia com o limite de 80, para separar o ponto 2 dos outros.
- Durante um dos meus comandos o proxy da máquina recusou 2 ligações ao Supabase (403). Não sei de quem eram: havia outros testers. Repeti depois N9 a N18 com o Chromium atrás de um registo próprio: zero pedidos para fora. Nada lá chegou.

Ensaios em `/home/testes/a14-ensaios/`: `sim.js` (motor ao acaso), `gen.js`, `hash.js`, `colisao.js`, `real.js`, `real2.js`, `real3.js`, `mut.py`, `mutb.py`.
