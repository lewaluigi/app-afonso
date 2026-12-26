# APROVADO

Commit verificado: `d0ddd31c81f6bb0ddd3dad0c32b8ee3ea9935f50` (T-105v), só a diferença desde `f85a561`. Nenhum achado bloqueia. Cinco pontos vão para a lista.

Ensaios em Chromium (Playwright), numa máquina carregada. Guiões e saídas em `docs/relatorios/f-verificador-105-7/`. Em todos os comandos: `NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon`.

## 1. O texto e o teste

O `halfUp` é igual em `app.js` e `i18n.js` (4917 caracteres, sha256 `aeb1f9239ef4…`). O de `f85a561` é igual ao da 104.

`PARA=<pasta>/web-beta node tests/assistente/salvar2/corte.js`:

| web-beta | resultado | saída |
|---|---|---|
| atual | 25/25 | `corte-atual.txt` |
| `f85a561` | 24/25, falha T-105v (recarga com o service worker `activating`) | `corte-f85a561.txt` |
| 104 (`4f6e1c3`) | 23/25, falha T-105v, e o defeito em si: «a página não respondeu em 30 s» | `corte-104.txt` |

O caso que falhava, repetido 12 vezes na atual (`f-corte-diagnostico.js`): 48/48 (`diagnostico-atual.txt`). Cada versão antiga só correu uma vez: como o defeito depende do momento, não garanto que o teste falhe sempre nelas.

## 2. Atualizar da 102, 103 e 104

A 103 está igual em `web` e `web-beta` no commit `e7f13cd`; usei `web` (e `web-beta` nas misturas).

| ensaio | 102 | 103 | 104 |
|---|---|---|---|
| `atualizar-partida.js` | 40/40 | 40/40 | 40/40 |
| `misturas.js 24` | 468/468 | 930/930 | 828/828 |
| `corte.js` | 25/25 | não se aplica | não se aplica |
| `cortes-ao-acaso.js` (meu): 12 misturas por versão, a rede cai ao fim de 0 a 60 pedidos, um terço em modo Android | 108/108 no conjunto | | |

`corte.js` a partir da 103 e da 104 dá 42/49. As 7 falhas são da preparação: o guião depende da página guardada à parte pela 102, por isso o corte nunca chega a acontecer (`[0,0]`, 0 recargas). Todas as linhas sobre registos passam. Foi por isso que escrevi `cortes-ao-acaso.js`, que mete a mistura na cache à força: 16 recomposições, 17 mensagens com botão, sempre os mesmos registos (id, tipo, hora, nome e dose), e todas chegam à 105.

## 3. Ciclos, ecrã em branco e texto apagado

`adversario.js`: depois de abrir, escreve-se na caixa e vigia-se até 105 s. O texto ficou sempre, sem nenhuma recarga.

| situação | resultado |
|---|---|
| sem service worker, página a 15 s | abre aos 33 s, 2 recargas |
| página a 45 s | abre aos 93 s, 3 recargas (com `f85a561`: 48 s) |
| página a 70 s | abre aos 178 s, 4 recargas |
| http, sem `serviceWorker` nem `caches`; e com a página a 15 s | abre aos 3 s; aos 27 s |
| tudo a 4 s por ficheiro | abre aos 45 s, 1 recarga |
| rede cai na recarga, com service worker | abre da cache |
| rede cai na recarga, sem service worker | página de erro do navegador; com rede, tudo volta (A4) |
| service worker que nunca se instala, ou fica à espera | abre ao fim da espera, 1 recarga |
| demora 30 s a ativar-se | abre aos 40 s |
| nunca acaba de se ativar | não abre em 150 s, com a frase no ecrã (A2) |
| `sessionStorage` bloqueado | mensagem com botão; o botão abre a app |
| servidor sempre estragado | 3 recargas no máximo, depois a mensagem; com o servidor bom, o botão abre |
| Android (`?apk=1`): página a 15 s, 45 s, rede cai | abre aos 10 s, 16 s, 9 s |

Segundo separador com a app antiga e texto a meio (`abas.js`, da 102, 103 e 104, normal e Android): o antigo não se recarrega em 20 s, o texto fica, e o que se grava nos dois aparece uma só vez. 23/24.

A falha é do meu ensaio, e está provada: na 104 em modo Android a página nova vem da rede e traz os ficheiros que faltavam, por isso a guarda deixa abrir sem recomposição (repetido com `CALMA=1`, igual). A app abre com os registos. Nessa mistura exata, 4 frases com medicamento pediram todas confirmação (`pagina-nova-104.txt`, 4/4).

Os 10, 40 e 100 s não podem tocar numa app aberta: vivem só na página que chamou `halfUp` e morrem quando a nova chega.

## 4. Os 5 s de espera

Não deixam a pessoa sem informação. A frase «A acabar de atualizar a app… Os registos estão guardados neste telemóvel.» aparece cerca de 1 s depois de começar a recomposição e fica até a página chegar. O maior tempo sem nada para ler nos casos que abrem foi 2,5 s, com a máquina carregada.

## Lista (nada bloqueia)

- **A1. Página mais lenta do que 10 s, sem service worker: abre mais tarde.** Cada pedido novo corta o anterior: 93 s em vez de 48 s, com a página a 45 s. Novo na T-105v, não existia na 104. Acaba sempre por abrir e a frase está no ecrã. Com service worker não acontece.
- **A2. Espera sem botão.** Depois dos 100 s não há mais pedidos nem botão. Só o consegui com um service worker que nunca acaba de se ativar, inventado. Em `f85a561` também não abre; o `halfUp` da 104 é igual ao desse commit. Bastava mostrar o botão depois do último pedido.
- **A3. `getRegistration()` sem resposta.** Se o navegador nunca responder, a app fica na frase para sempre, sem recarga e sem botão (`getregistration-preso.js`; com `f85a561` abre). Novo na T-105v. Falha inventada, que não sei se existe em telemóveis. Bastava um limite de tempo também nesse pedido.
- **A4. Rede cai no instante da recarga, sem service worker:** página de erro do navegador. Não é da T-105v, que não muda esse caminho; não o corri na 104.
- **A5. Ciclo sem fim com um servidor que dê sempre ficheiros misturados.** `app.js` da 103 com o `i18n.js` novo: 40 e 46 recargas em 30 s, em 2 de 76 misturas (`ciclo-103-atual.txt`). O `app.js` antigo apaga a conta das recargas. Com `f85a561` são as mesmas 2 misturas, com 53 e 54. Da 103 para a 104 não apareceu em 62 misturas. Não bloqueia: exige uma publicação que fique a meio para sempre. Com um servidor bom, a app pede tudo de novo e abre.

## Não testado

- Telemóvel real, Safari/iOS, Firefox e o APK verdadeiro. O modo Android foi simulado (user agent, ponte falsa e `sw.js?apk=1`).
- A publicação em `/beta/`: tudo correu na raiz.
- App em segundo plano durante a espera, quando o navegador abranda os relógios.
- Dois separadores a recomporem-se ao mesmo tempo.
- «Verificar tudo» e a alteração de `aviso-registo.test.js`: li-a, não a corri.
