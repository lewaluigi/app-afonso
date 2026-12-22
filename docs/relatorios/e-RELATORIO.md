# Tarefa E: caixa negra de erros

Versão 104 · dezembro de 2026

## O que piorou (primeiro)

1. A app guarda mais uma coisa no telemóvel: até 500 acontecimentos técnicos. Quando o telemóvel fica sem espaço, a caixa negra é a primeira a sair, para dar lugar aos registos.
2. O diagnóstico do microfone e o do servidor mostram agora linhas com códigos. É mais útil para perceber uma falha, mas menos parecido com o que lá estava.

## O que mudou

- **Mais › Ajuda › «Caixa negra»**: lista, filtro por tipo, «Copiar» e «Partilhar». Nada sai do telemóvel sem um toque num destes botões.
- **Os últimos 500 acontecimentos**: erros da app e promessas rejeitadas, falhas dos plugins do Android, da sincronização, da cópia, da atualização e do service worker, atualizações aplicadas e falhas de voz (motor, erro, duração e número de palavras).
- **Cada falha tem um código estável** (por exemplo VOZ-007 ou SYNC-003), explicado em `docs/ERROS.md` com a causa provável e o que fazer. Um teste confirma que a lista do código e a do documento são iguais.
- **Nunca guarda** registos do bebé, nomes, texto ditado, chaves nem frases-passe. O teste cria registos e ditados com palavras inventadas e procura-as na caixa.
- **Os diagnósticos do microfone e do servidor** leem da caixa negra.

## Testes

RESULTADO_TESTES

## Erros de propósito

Dezoito (`e-erros-de-proposito.py`): RESULTADO_ERROS

## O que os testers encontraram

TABELA_TESTERS

## Testado onde

- Localmente: tudo o que está acima.
- No GitHub: RESULTADO_GH
- **Não testado num telemóvel real:** as falhas dos plugins do Android foram imitadas.

## O que não está garantido

- Um erro que feche a app no próprio Android, fora da parte web, não fica na caixa negra.
- Se o Android apagar os dados da app, a caixa negra vai com eles.
