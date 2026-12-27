# 107, quinta volta da verificação independente (commit 879e3e5)

**APROVADA:** `879e3e5f2c5b423f95b6533829279f46c754f7ab`. A app é, ficheiro a ficheiro, a que aprovei em `b1ead1a`.

**Falta uma prova que não depende de mim:** «Verificar tudo» neste commit (52110984823) estava em fila às 12:49 UTC de 27/12. A execução anterior, 52106075021 sobre `2b1796b`, acabou vermelha por causa do ensaio que este commit corrige. Também não vi nenhuma execução do emulador sobre `879e3e5`.

**Uma conclusão escrita tem de ser corrigida:** «A 107 é mais lenta a perceber frases? Não.» não se apoia nos números (ponto 3).

## 1. O que mudou

- `web-beta/`, `web/`, `android-src/` e `.github/` são iguais em `b1ead1a`, `2b1796b` e `879e3e5` (comparei as árvores do git).
- `tools/` é igual entre `2b1796b` e `879e3e5`. Entre `2b1796b` e `879e3e5` só mudaram um ensaio (`numeros.test.js`) e documentos.
- Os meus relatórios 3 e 4 estão no repositório sem uma letra de diferença.
- Nos ficheiros novos não vi nomes de pessoas, dados reais, chaves nem palavras-passe. O endereço do repositório contém um nome próprio, como já acontecia. O commit traz também `docs/108-PEDIDO.md`, que não tem a ver com a 107.

## 2. `voz-essencial` a correr sozinha

- **Lista de partes:** 227 antes e 227 depois, com os mesmos números em cada uma das 12 zonas (a voz tem 42). A única diferença é `so: true` em `voz-essencial`.
- **O comando é o mesmo**, por isso as frases também. O limite continua a ser 1500 s, e uma falha continua a dar erro à zona: `tools/verificar.js` não mudou.
- **Resultou no GitHub** (52106075021, sobre `2b1796b`): `voz-essencial` em 778 s e `conversas` em 653 s, 42 de 42, zona verde.

## 3. `107-falha-52098425100.md`

**Os tempos estão certos.** Conferi os 14 valores da tabela nos registos do GitHub, e também os 766 s da repetição sozinha.

**A causa está bem apoiada.** As duas partes correram juntas cerca de 22 minutos. Nas seis execuções que acabaram, `voz-essencial` demorou sempre entre 1,14 e 1,18 vezes o que demoraram as `conversas`. Com `conversas` em 1349 s, isso dava 1540 a 1590 s, acima do limite. Sozinha passou em 766 e 778 s.

- «Nenhuma frase falhou» só se sabe pela repetição: a corrida cortada não deixou resultado.
- Que a variação venha da máquina é provável, mas a tabela mistura máquinas e versões e não o prova.
- Falta dizer na tabela que a zona da voz ficou vermelha em `1840740` e `20d75d7`, por outras partes.

**A conclusão sobre a rapidez não está provada.** O documento nota que a 107 foi sempre medida em último lugar e deixa a diferença por explicar. Repeti com a ordem trocada, no mesmo ensaio:

| Frases por língua | 106 | 107 | Diferença das médias |
|---|---|---|---|
| 700, três corridas de cada | 32,6 · 33,9 · 34,3 s | 35,4 · 37,5 · 39,0 s | 107 mais 11% |
| 3000, três corridas de cada | 85,5 · 89,8 · 102,9 s | 95,4 · 100,6 · 102,0 s | 107 mais 7%, com valores misturados |

- Nas curtas, a 107 foi mais lenta em todas as corridas. A ordem não explica a diferença.
- Nas longas, a variação entre corridas é maior do que a diferença. As do documento deram empate, com duas corridas de cada.
- **O que se pode escrever:** «nas corridas curtas a 107 demora mais 11 a 17%; nas longas, entre nada e 7%, sem se poder concluir». Isto é o ensaio inteiro, com milhares de frases, e não o tempo que uma pessoa espera por uma frase.

## 4. `107-falha-52106075021.md`: o ensaio T-24

**A explicação confirma-se.** O registo do GitHub só diz que o toque passou dos 2 s, por isso a causa lá é deduzida. Aqui reproduzi o mecanismo, sem carga:

- O ensaio antigo tentou cinco vezes durante a animação de entrada, até aos 0,95 s. Depois encontrou o botão atrás da barra de baixo e só tocou aos 1,6 s. Sobravam 0,4 s.
- Primeiro toque, seis corridas de cada: 106 entre 1559 e 1662 ms, 107 entre 1554 e 1593 ms. Aqui a 107 não é mais lenta. Com o ensaio novo, 227 a 274 ms.

**A mudança não afrouxa os resultados.** O limite de 2 s, os casos e os valores esperados são os mesmos. O ficheiro inteiro deu 195 de 195.

Estraguei a app de propósito e corri os dois ensaios (`mut.js`, casos T-24 e T-25):

| Defeito nos botões | Ensaio antigo | Ensaio novo |
|---|---|---|
| Avariado, tapado, nunca aparece, invisível, fora do ecrã | Apanha | Apanha |
| Sempre a mexer | Apanha | Apanha |
| Fica atrás da barra de baixo, sem espaço para deslizar | Apanha | Apanha |
| Carrega mas não faz nada | Apanha | Apanha |
| **Preso 2,5 s por uma animação que acaba** | Apanha | **Não apanha** |
| **Véu por cima durante 2,5 s, que depois sai** | Apanha | **Não apanha** |

**A espera pode, portanto, esconder um defeito verdadeiro:** um botão que não responde enquanto uma animação de menos de 3 s não acaba. Hoje esse defeito não existe. A animação de entrada é retirada pela app aos 1,3 s, mesmo que alguém a torne mais longa: com entradas de 1,5, 2,5 e 4 s os dois ensaios passaram.

## O que ficou por resolver

Tudo baixo. Nada reprova.

- **E-1.** Corrigir a frase sobre a rapidez no documento 52098425100.
- **E-2.** No ensaio dos números, limitar a espera pelas animações a cerca de 1,5 s em vez de 3 s. Assim volta a apanhar os dois casos da tabela.
- **I-1**, da volta anterior, continua: o ensaio do ícone depende da letra instalada.

## O que não consegui provar

- **«Verificar tudo» e o emulador neste commit:** não tinham acabado, ou não os vi.
- **A causa exata no GitHub da falha do T-24.** O registo não guarda os passos do toque.
- **As medições com oito e com quatro navegadores ao mesmo tempo** do documento: não as repeti, por só poder usar dois processos.
- **Se a 107 é mais lenta a perceber frases, e porquê.** São poucas corridas, numa máquina partilhada.
- **Se outro ensaio apanharia um botão preso menos de 3 s:** só corri o dos números.
- Não corri as baterias longas, como pedido. Continuam por provar as coisas que só um telemóvel mostra.

**Engano meu:** ao repetir o ensaio dos números usei uma opção que não existe e comecei a bateria rápida inteira por cerca de três minutos. Parei-a; só envolveu a minha cópia.

## Comandos

```
git diff b1ead1a 879e3e5
gh api repos/<repositório>/actions/jobs/<trabalho>/logs      # só leitura
node tests/voz/correr.js --essencial --n 700 --raiz <versão>/web-beta     # e --n 3000
node tools/verificar.js --parte numeros
DEBUG=pw:api NUM_T=T-24 node tests/assistente/numeros.test.js <endereço> casos
node mut.js                                                   # guião meu: os defeitos de propósito
```
