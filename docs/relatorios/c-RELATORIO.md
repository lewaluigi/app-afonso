# Tarefa C: emulador nos workflows

Data: 22/12/2026 · versão 102 · as execuções citadas dizem o seu commit.

## O que está pior ou não está garantido
- **Um APK pode ser publicado sem ter passado no emulador.** É o que foi pedido: se o emulador não arranca em três tentativas, o trabalho avisa «Emulador indisponível» e não bloqueia. O aviso fica à vista na execução e no resumo, e diz que o APK não foi testado. **Mudou a 26/12, a pedido do dono:** ao publicar, o APK só sai se o emulador tiver aberto a versão nova da página. Sem emulador, já não sai (`f-publicacao-0aa9541.md`).
- **No Android 6 (API 23) só se testa metade**: o APK de hoje nem instala na imagem do emulador (só traz código para processadores ARM), e o trabalho diz «não testado» sem bloquear. O `docs/live/apk.yml`, que entra com a publicação da 102 no live, constrói uma variante que instala e abre, mas aí o WebView é antigo demais para o teste ver a página («parcial»).
- Nada disto foi testado num telemóvel real.

- As execuções no último commit antes de publicar estão no `a-RELATORIO.md`, em «Testado no GitHub».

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
| `node tests/emulador/arranque.test.js` | 156/156 |
| `node tests/emulador/claro.test.js` | 16/16 |
| `python3 docs/relatorios/c-erros-de-proposito.py docs/relatorios/c-mutacoes-atual.txt` | 99 de 99 no GitHub ([50943061683](https://github.com/lewaluigi/app-afonso/actions/runs/50943061683), trabalho «erros de propósito do emulador»), mais 14 de 14 localmente (V1 a V14, escritos depois da verificação independente) |

Quatro erros de propósito passaram na primeira volta, e os testes foram reforçados: espera entre ligações reduzida a 5 ms (2.11), veredicto que não para no primeiro resultado (10b), estado escrito antes de o emulador responder (2.6b) e teste que fica vivo depois de cortado (2.7b, só no Ubuntu do GitHub).

Depois da verificação independente ([c-verificacao-independente.md](c-verificacao-independente.md), sem edições) foram feitas as cinco melhorias que ela pedia: número mínimo de verificações por parte, falhas nativas lidas do registo do Android, um APK publicado que não instala deixa de contar como falha do novo, a falta de rede é dita como tal, e o teste da lista de imagens. O código mudou depois dela, por isso as provas no GitHub foram repetidas (ver a tabela).

## Testado no GitHub
| O quê | Execução | Resultado |
|---|---|---|
| APK do live, API 36 (API 23: não testado) (c158214) | [50938090614](https://github.com/lewaluigi/app-afonso/actions/runs/50938090614) | verde |
| APK do live, API 36 (API 23: não testado) (748665b) | [50930879591](https://github.com/lewaluigi/app-afonso/actions/runs/50930879591) | verde |
| Emulador que nunca arranca (8b538e0) | [50928157741](https://github.com/lewaluigi/app-afonso/actions/runs/50928157741) | verde, com «Emulador indisponível» |
| APK de testes, tudo normal (0e389f0) | [50943058068](https://github.com/lewaluigi/app-afonso/actions/runs/50943058068) | verde, emulador incluído |
| APK do live, API 36 (API 23: não testado) (0e389f0) | [50943069993](https://github.com/lewaluigi/app-afonso/actions/runs/50943069993) | verde |
| Erro de propósito E1: voltar fecha a app (0e389f0) | [50943061190](https://github.com/lewaluigi/app-afonso/actions/runs/50943061190) | **vermelho, como tem de ser**: 38 de 42, bloqueou |
| Erro de propósito E6: o emulador nunca arranca (0e389f0) | [50943064241](https://github.com/lewaluigi/app-afonso/actions/runs/50943064241) | verde, com «Emulador indisponível» |
| Erro de propósito E7: só arranca à segunda, e o voltar fecha a app (0e389f0) | [50943067245](https://github.com/lewaluigi/app-afonso/actions/runs/50943067245) | **vermelho, como tem de ser**: a 1.ª tentativa não arrancou, a 2.ª arrancou, 38 de 42, bloqueou |
| APK do live, API 36 (API 23: não testado) (9bc18c2) | [50949073985](https://github.com/lewaluigi/app-afonso/actions/runs/50949073985) | verde |
| APK de testes (2e8781c) | [51015903436](https://github.com/lewaluigi/app-afonso/actions/runs/51015903436) | **vermelho**: o sítio publicado passou da 101 para a 102 a meio do ensaio (publicação das 09:21:12 às 09:21:44; o ensaio falhou às 09:21:41). Não foi a app |
| APK do live, já com a página da 102 no ar (2e8781c) | [51021057438](https://github.com/lewaluigi/app-afonso/actions/runs/51021057438) | verde |

O APK mostra a página publicada, e por isso uma publicação a meio do ensaio muda a app debaixo dos pés do teste. No `main`, o trabalho passou a esperar (até 25 minutos) que o sítio tenha a versão deste commit antes de abrir o emulador (`tests/emulador/espera-site.sh`). Se não chegar, diz isso e testa à mesma: a espera nunca dá verde nem vermelho.

## Não testado num telemóvel real
Tudo. O emulador não substitui o Pixel.
