# 106: o que se fez com a verificação independente

O relatório do verificador está em `h-verificacao-independente.md`, sem alterações. As falhas são do commit `8336f25`.

| N.º | Falha | Estado | Ensaio (`desenho.test.js`) |
|---|---|---|---|
| 1 | Assistente em onças: barras em mililitros. Bloqueava | corrigida | `oncas` (T-106s) |
| 2 | Onças com 0,1 de diferença entre gráfico e resto da app | corrigida | `oncas` (T-106s) |
| 3 | «Consulta» sem consulta com data: as setas prendiam | corrigida | `verificador` (T-106t) |
| 4 | `periodos.js` antigo: Gráficos não abria | corrigida, a app dá por isso e volta a carregar | `meia` (T-106u) |
| 4 | `app.js` antigo com `extras.js` novo: PDF e resumo falham até à abertura seguinte | por corrigir, vai para a lista | nenhum |
| 5 | Resumo a 320 px e letra a 200%: palavras partidas | corrigida | `verificador` |
| 6 | Erro tapado pela barra de Guardar | corrigida | `verificador` |
| 7 | «Só ver»: botão das curvas levava a Hoje | corrigida, o botão não aparece | `verificador` |
| 8 | Leitor de ecrã, setas, foco e fraldas por hora | corrigida | `verificador` |
| 9 | Dia da mudança da hora fora da escala | corrigida | `verificador` |
| 10 | Dia com «266.1 ml»; «caca» e «selles» misturados | corrigidas | `oncas`; a palavra em francês não tem ensaio próprio |
| 10 | 375 °C vindos de um ficheiro aceites como máxima | por corrigir, vai para a lista | nenhum |

## Erros de propósito

- Os 6 que passavam são agora apanhados (1, 2, 5, 6, 10 e 14), e mais 4 novos (15 a 18).
- Comando: `python3 docs/relatorios/h-verificador/erros-corrigidos.py <clone> 1,2,5,6,10,14,15,16,17,18`. A cópia tem de ser um clone com histórico: sem ele, o ensaio `meia` falha sempre e não prova nada.
- Na primeira corrida, sem histórico, os erros 10 e 17 pareceram apanhados sem o serem. Foram repetidos num clone.

## Guião `numeros.js`

Dá agora diferenças de 0,1 oz. O guião espera a décima simples, e a app usa em todo o lado a meia onça mais próxima. Não se mudou o guião.
