# Porque a 105 não saiu à primeira (26/12, commit `0aa9541`)

«Verificar tudo» ficou verde neste commit ([51908309436](https://github.com/lewaluigi/app-afonso/actions/runs/51908309436), 13 de 13). A publicação parou em dois sítios. Nada saiu: o site de testes e o APK dos Releases continuam na 104, e o live não mudou.

## 1. Site: [51910781385](https://github.com/lewaluigi/app-afonso/actions/runs/51910781385), `voz-essencial`

`ReferenceError: cxMic is not defined`, em `atualizar.test.js --pasta web`.

**Causa, provada: é do ensaio.** A publicação corre-o também com o live, que está na 104. O ensaio passou a usar a caixa negra da 105 (`cxMic`), que a 104 não tem. «Verificar tudo» não corria esta variante, por isso só falhou depois do push.

**Correção:** o ensaio lê o diário onde cada versão o guarda. A verificação do T-105a só conta a partir da 105, porque a 104 ainda tem esse defeito; começa a contar sozinha quando a 105 chegar ao live. «Verificar tudo» passa a correr o ensaio com o live, e `porta.test.js` falha se uma publicação exigir um ensaio que não esteja lá.

## 2. APK: [51910781370](https://github.com/lewaluigi/app-afonso/actions/runs/51910781370), emulador API 36

| Hora | O que ficou escrito |
|---|---|
| 07:45:40 | O ensaio enche o telemóvel; não cabe mais 1 MB |
| 07:45:41 | A página fecha-se e a captura sai preta |
| 07:46:31 em diante | O Bluetooth cai 55 vezes, as Mensagens e o módulo de multimédia uma vez cada: erro de disco |
| 07:47:27 | «Phone keeps stopping» no ecrã; a nossa app já não abre |

**Provado:**
- O ensaio do convite falhou por arrasto: o anterior parou sem libertar o disco.
- A página era a 104, porque o site novo não tinha saído, e o código Android é o mesmo da 104. Este ensaio passou nas quatro execuções anteriores que se consultaram. Não é uma mudança da 105.
- No que resta do registo não há nenhuma falha da nossa app.

**Por provar:** o que fechou a página às 07:45:41. O registo guardado só começa às 07:46:30, porque as falhas do Bluetooth o encheram. A suspeita é o próprio Android, sem espaço, mas não está demonstrada.

**O que mudou no ensaio (T-105z):** quando uma parte pára, fica logo escrito se o Android reiniciou, que processos morreram e porquê, e o registo inteiro é guardado; o registo passa a ter 16 MB; e o disco é sempre libertado antes da parte seguinte. Nada disto desculpa a falha: uma parte que pára continua a bloquear.

**Quem morreu (T-105z, segunda parte):** o ensaio compara o Android, a app e o WebView antes e depois, e diz qual deles morreu, ou se só se perdeu a ligação do ensaio à página. Depois liberta o espaço, reabre a app e compara os registos, um a um. A parte continua a falhar.

## 3. O APK só sai com a página nova vista

O emulador testou a página 104 e só avisou. Agora, ao publicar, o veredicto bloqueia se o emulador não tiver aberto a versão da página deste commit. Vale para os testes e para o live. Se o emulador não arrancar em três tentativas, o APK também não sai: antes saía com um aviso.

## 4. Os erros de propósito do emulador

O `7e0fc08` falhou em «Verificar tudo» ([51953442644](https://github.com/lewaluigi/app-afonso/actions/runs/51953442644)), 111 de 113: o 66b e o V3 já não encontravam a linha `const part`, mudada nesse commit. Os dois foram atualizados para a linha nova. Há mais oito (Z1 a Z8) para o que é novo. Não os corri antes desse push: `erros de propósito do emulador` não faz parte das zonas do `verificar.js`, e tem de se correr à mão quando se mexe em `tests/emulador/`.

## Provas

`arranque.test.js`: 175 de 175. `porta.test.js`: 64 de 64. `atualizar.test.js`: 34 de 34 na 105 e 32 de 32 no live. A app (`web-beta/`) é igual à que o verificador aprovou.

## 5. A voz, na mesma execução 51953442644

Passaram 30 de 31 partes. Falhou `conversa`, em «aviso antes do limite», e passou ao repetir sozinha.

**Causa: é do ensaio.** O limite de 5 minutos está encurtado, e o aviso só ficava no ecrã entre os 0,6 e os 1,2 s. O ensaio olhava uma vez, 0,8 s depois do toque. Nessa execução a máquina do GitHub foi cerca de 30% mais lenta (1741 s contra 1313 s), e olhou tarde.

**Correção:** o ensaio regista o aviso quando ele aparece e exige que a gravação ainda esteja a correr. Outras três esperas fixas do mesmo ficheiro passam a esperar pelo que verificam. Com a mesma carga, falharam 10 de 15 corridas do ensaio antigo e nenhuma de 15 do novo. Um aviso que nunca aparece, ou que só aparece depois de parar, continua a ser apanhado.

Os 121 erros de propósito do emulador (os 113 e mais oito) foram todos apanhados nesta máquina, antes do push.

## 6. A página que se fechou com o telemóvel cheio: por explicar

Três execuções do emulador à parte, no `c65c666`, com o APK publicado e a página 104: [51961719011](https://github.com/lewaluigi/app-afonso/actions/runs/51961719011), [51961728784](https://github.com/lewaluigi/app-afonso/actions/runs/51961728784) e [51961738497](https://github.com/lewaluigi/app-afonso/actions/runs/51961738497). As três passaram à primeira, com 72 de 74 verificações; duas não se podem verificar neste Android.

A página não se voltou a fechar. Nas três, com o disco sem espaço, a app avisou que a cópia não se fez. Depois de libertar espaço, não faltava nenhum registo e nenhum tinha mudado (241 antes; 242 depois, com o que se acrescentou).

**Por explicar:** não se sabe se às 07:45:41 morreu a app, o WebView ou o Android, porque o registo desse momento já se tinha perdido. Também não se sabe se os registos estavam todos lá nessa execução, que não chegou a reabrir a app. Se voltar a acontecer, o ensaio guarda agora a prova, reabre a app, compara os registos um a um e bloqueia.

## 7. «atualizar-live» instável na execução 52018658594 (26/12)

- **O que falhou:** 3 de 32 verificações, todas do mesmo passo: a versão nova não entrou em 15 segundos. Só no ensaio do live, que ainda é a 104; no mesmo trabalho, o da 105 passou 34 de 34.
- **Causa provável:** o defeito T-105a, que a 104 ainda tem. Às vezes o navegador instala a versão nova e deixa-a à espera. Provocado de propósito, a página da 104 fica presa na 104, com a versão nova à espera; a da 105 pede-lhe que entre e atualiza-se.
- **O que não se sabe:** a execução do GitHub não guardou o estado do service worker, por isso a ligação é pela assinatura igual, e não por uma leitura direta.
- **Quando acaba:** com a 105 no live.
