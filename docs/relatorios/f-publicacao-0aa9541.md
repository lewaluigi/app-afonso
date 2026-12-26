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

## Provas

`arranque.test.js`: 162 de 162; os três casos novos falhavam antes. `porta.test.js`: 64 de 64. `atualizar.test.js`: 34 de 34 na 105 e 32 de 32 no live. Cinco erros de propósito, cinco apanhados. A app (`web-beta/`) é igual à que o verificador aprovou.

## Para a lista

Se o site não sair, o emulador testa a página anterior e só avisa. O APK podia sair sem a página nova ter sido vista no emulador.
