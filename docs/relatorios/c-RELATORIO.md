# Tarefa C: emulador nos workflows

Data: 22/12/2026 · versão 102 · as execuções citadas dizem o seu commit.

## O que está pior ou não está garantido
- **Um APK pode ser publicado sem ter passado no emulador.** É o que foi pedido: se o emulador não arranca em três tentativas, o trabalho avisa «Emulador indisponível» e não bloqueia. O aviso fica à vista na execução e no resumo, e diz que o APK não foi testado.
- **No Android 6 (API 23) só se testa metade**: a app instala e abre, mas o WebView é antigo demais para o teste ver a página. O trabalho di-lo («parcial») e não bloqueia.
- Nada disto foi testado num telemóvel real.

## O diagnóstico do HANDOVER não se confirmou
O HANDOVER dizia que o trabalho falhava com «Unable to connect to adb daemon on port: 5037». Essa linha aparece uma vez em **todas** as execuções, também nas verdes (por exemplo a [49718628244](https://github.com/lewaluigi/app-afonso/actions/runs/49718628244), 45/45): é o adb a arrancar.
As execuções vermelhas de 16/12 eram erros de propósito da versão 101, que tinham de falhar: [49722256254](https://github.com/lewaluigi/app-afonso/actions/runs/49722256254) e [49722302667](https://github.com/lewaluigi/app-afonso/actions/runs/49722302667), entre outras. A fragilidade do arranque era real à mesma, porque uma só falha do emulador bloqueava tudo, e foi corrigida.

## O que mudou
- Até três tentativas, cada uma num emulador novo, a frio e sem snapshot, com 30 e 60 segundos de espera entre elas e limites de tempo maiores (`tests/emulador/tentativa.sh`).
- O veredicto separa cinco casos: passou, falhou, caiu, parcial e indisponível. Uma falha da app **nunca** se repete até passar.
- Se o emulador cair três vezes com a app já aberta, conta como falha da app e bloqueia.
- «Passou» exige que o teste tenha chegado ao fim, e não só que tenha saído sem erro.
- Os testes destes scripts têm um trabalho com nome próprio, «scripts do emulador (tentativas, veredicto e ficheiro cifrado)», que também bloqueia. Antes corriam num passo do voz-essencial chamado «Emulator attempts».

## Os três pontos de 22/12
1. Frases francesas e voz-essencial: [c-voz-essencial-4fff8ff.md](c-voz-essencial-4fff8ff.md).
2. Nome do passo: corrigido, ver acima.
3. Verificação 5, «registos às claras»: [c-ficheiro-as-claras.md](c-ficheiro-as-claras.md). Era o teste, não a privacidade.

## Testado localmente
| Comando | Resultado |
|---|---|
| `node tests/emulador/arranque.test.js` | 135/135 |
| `node tests/emulador/claro.test.js` | 12/12 |
| `python3 docs/relatorios/c-erros-de-proposito.py docs/relatorios/c-mutacoes-atual.txt` | RESULTADO_MUT |

Quatro erros de propósito passaram na primeira volta, e os testes foram reforçados: espera entre ligações reduzida a 5 ms (2.11), veredicto que não para no primeiro resultado (10b), estado escrito antes de o emulador responder (2.6b) e teste que fica vivo depois de cortado (2.7b, só no Ubuntu do GitHub).

## Testado no GitHub
| O quê | Execução | Resultado |
|---|---|---|
| APK do live, API 23 e 36 (c158214) | [50938090614](https://github.com/lewaluigi/app-afonso/actions/runs/50938090614) | verde |
| APK do live, API 23 e 36 (748665b) | [50930879591](https://github.com/lewaluigi/app-afonso/actions/runs/50930879591) | verde |
| Emulador que nunca arranca (8b538e0) | [50928157741](https://github.com/lewaluigi/app-afonso/actions/runs/50928157741) | verde, com «Emulador indisponível» |
TABELA_GH

## Não testado num telemóvel real
Tudo. O emulador não substitui o Pixel.
