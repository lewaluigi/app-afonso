# Atualização automática que fica presa (24 e 25/12)

Corrigida na 105 (T-105a, provas em `f-fecho-105.md`). Existe também na 103, que está no live.

## Como apareceu

O workflow do APK dos testes ([51686270052](https://github.com/lewaluigi/app-afonso/actions/runs/51686270052), tentativa 1, commit `4f6e1c3`) falhou em `atualizar.test.js`: «o texto foi enviado: atualiza», 31 de 32. A mesma app tinha passado no `1b614f6`.

## O que se mediu (só nesta máquina, Chromium sem ecrã, com vários ensaios ao mesmo tempo)

| Ensaio | Trocas certas | Trocas presas |
|---|---|---|
| `atualizar.test.js` até ao passo 3, repetido | 40 | 0 |
| Primeira medição, 104 | 222 | 1, e mais 3 recargas acima de 30 s |
| Lado a lado, 104 | 283 | 2 |
| Lado a lado, 103 | 274 | 1 |
| Diagnóstico, 104 | 854 | 4 |

A versão nova aparecia entre 0 e 3,3 s depois de abrir a página. Os casos presos foram todos entre 0,4 e 1,2 s. A lógica do `sw.js` é igual na 103 e na 104. Da saída lado a lado tiraram-se as linhas finais, que eram de outro ensaio antigo apanhado pelo mesmo nome de ficheiro.

## O que se sabe

- A versão nova fica instalada («installed») e a antiga continua ativa, apesar do `skipWaiting()`. Nos 4 casos do diagnóstico não havia nenhum pedido da app a meio no service worker antigo.
- A app não recupera sozinha em 120 s. Recarregar a mesma página ativa a versão nova, mas a recarga não acaba (mais de 200 s num caso).
- Abrir uma página nova funciona, e fechar e voltar a abrir a app também, já com a versão nova: 4 em 4.

## O que não se sabe

- Porque é que o Chromium não conclui a troca. Não ficou provado.
- Se acontece num telemóvel. Não foi testado.

## Para a 105

Ao voltar ao ecrã e de tempos a tempos, a app deve ver se há uma versão instalada à espera e pedir-lhe outra vez para entrar, sem recarregar enquanto ela não estiver ativa. O teste é `diagnostico.js`, com os momentos entre 0,4 e 1,2 s: tem de falhar antes e passar depois.
