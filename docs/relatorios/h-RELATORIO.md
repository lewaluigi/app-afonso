# Tarefa H: estrutura e guias para não partir nada

Versão 107 · dezembro de 2026

## O que piorou (primeiro)

1. Enviar uma mudança dá mais trabalho: um teste novo tem de entrar na lista e no mapa, uma cor ou um tamanho têm de ser uma variável, e a versão tem de subir. Quem se esquecer vê o envio recusado, com a linha a corrigir.
2. Os workflows que publicam correm o essencial, não tudo. Tudo corre no ramo de trabalho, uma máquina por zona, e outra vez no `main`, mas aí já depois de publicar.

## O que mudou

- **[ARQUITETURA](../ARQUITETURA.md)**: o que cada ficheiro faz e pode chamar, o caminho de um registo, as regras que nunca se quebram e as zonas sensíveis.
- **[DESIGN](../DESIGN.md)**: cores por tipo de registo, espaços, letra, toque, componentes e tom dos textos. Os valores soltos do `app.css` passaram a variáveis.
- **[MAPA-DE-TESTES](../MAPA-DE-TESTES.md)**: que teste protege cada parte e o comando de cada zona.
- **Um só comando**: `node tools/verificar.js`. Sem opções, o essencial; com `--zona`, uma zona inteira; com `--tudo`, tudo.
- **Regras automáticas** (`node tools/regras.js`): textos por traduzir, `innerHTML` sem `esc()`, cores e tamanhos fora das variáveis, versão por subir, `web/` diferente de `web-beta/`, ficheiros em falta, nome declarado duas vezes, teste fora do mapa. As exceções estão escritas em `tools/regras-excecoes.json`, cada uma com o motivo, e uma exceção que já não faz falta também é erro.
- **CONTRIBUTING e HANDOVER** apontam para estes documentos, com a lista «antes de mexer em X, lê Y e corre Z».

## Reorganização do código

Só um passo: os valores repetidos do `app.css` passaram a variáveis. RESULTADO_FOTOGRAFIA
O resto do código não foi reorganizado: não havia como provar que ficava igual sem um risco maior do que o ganho.

## Tempo do comando essencial

RESULTADO_TEMPO

## Erros de propósito

RESULTADO_ERROS

## O que os testers encontraram

TABELA_TESTERS

## Testado onde

- Localmente: tudo o que está acima.
- No GitHub: RESULTADO_GH
- Num telemóvel real: nada a testar nesta tarefa, além do aspeto da app, que tem de estar igual.
