# A falha de `morta-2` no GitHub (104, 1c3825e)

**O que aconteceu:** «T-103m medicamento e dose ficam» falhou uma vez na corrida 51333137866 e passou quando correu sozinha.

**Causa:** o ensaio mata a app 100 ms depois do registo. Com o disco ocupado, o diário demora mais do que isso a acabar uma escrita que a app já pediu.

| Máquina | Escritas | Mediana | 99% | Pior | Acima de 100 ms |
|---|---|---|---|---|---|
| Sem carga posta de propósito | 80 | 17 ms | 54 ms | 54 ms | 0 |
| Quatro programas a escrever no disco ao mesmo tempo | 80 | 115 ms | 347 ms | 347 ms | 45 |

Comando: `node docs/relatorios/e-diario-tempo.js 5`, com a app em `127.0.0.1:8912`. Medido localmente, com Chromium.

**O que não ficou provado:** não medi o tempo do disco na corrida do GitHub que falhou. A causa é a que encaixa nas medições.

**O que mudou:** só o ensaio. Antes de matar a app, espera por uma escrita já pedida, no máximo 1 segundo. Se a escrita não foi pedida logo, não espera, e o ensaio falha. Provado com dois erros de propósito, um diário que nunca escreve e um que só escreve 300 ms depois: 0 de 3 nos dois.

**Para os pais:** se o telemóvel ficar sem energia nos primeiros décimos de segundo depois de um registo, esse registo pode perder-se. Já era assim na 103. Não medi num telemóvel real.
