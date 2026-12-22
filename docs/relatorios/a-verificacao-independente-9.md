# Segunda verificação independente do fecho da 102

**Veredicto sobre 143af51 (HEAD de ccr-19acc4e3-t9x3ul): APROVO COM RESERVAS.** As falhas do meu relatório anterior estão corrigidas na app e não encontrei nenhum caminho que substitua em silêncio o acesso de outra família. A reserva principal é nos ensaios: em c001428 ficaram mais brandos quanto ao tempo de leitura do aviso, e já não apanham dois erros que tornam a app insegura.

O commit mudou três vezes durante a verificação. Clones limpos: v2c (f57dba4), v3c (c001428), v4c (143af51). Tudo foi corrido localmente, em Chromium, com servidor e GitHub imitados. Não corri `verificar.js` completo, não publiquei nem fiz push.

| Ponto | Commit verificado |
|---|---|
| Falhas anteriores | f57dba4 e c001428 |
| Ataques à regra do aviso, gEyeTag | f57dba4 (parte) e c001428 (todos) |
| Hora do registo e lgPlanOnce | c001428 |
| Erros de propósito | c001428; C8 em 143af51 |
| Cabeçalho (T-102c) e ensaio «ecrã baixo» | 143af51 |
| Play, porta, ensaios da conta Google sem erros | 143af51 |

Entre c001428 e 143af51, `web-beta/` só mudou em app.js (cabeçalho). Por isso não repeti a parte da conta Google.

## Reservas

### R1. Os ensaios já não protegem o tempo de leitura do aviso
Em f57dba4, o caso «ecrã baixo» deixava o aviso à vista um instante, tirava-o do ecrã durante 1200 ms e exigia que não gravasse. Em c001428 passou a testar um aviso que **nunca** esteve à vista. O caso «visto só um instante» desapareceu.

Dois erros de propósito passam em `guardaGoogle` (17/17 nos dois):
- V13: basta o aviso ter aparecido um instante, e o resto do tempo conta mesmo fora do ecrã.
- V17: `GREAD = 100` em vez de 700.

Repeti os passos do caso retirado com uma sonda minha (à vista cerca de 250 ms, fora do ecrã, toque):

    código certo   vistoUmInstante { "puts": 0 }
    com V13        vistoUmInstante { "puts": 1 }
    com V17        vistoUmInstante { "puts": 1 }

Ou seja, a app está certa, mas um destes erros substituiria o acesso de outra família sem nenhum ensaio o apanhar. O ensaio de 60 ms também não apanha `GREAD = 0`, porque a primeira contagem só acontece aos 100 ms; quem apanhou esse erro (C7) foi o do aviso que nunca esteve no ecrã.

### R2. Regressão pequena em c001428: relógio que recua com o aviso aberto
Se o relógio do telemóvel recuar 1 hora enquanto o aviso está a ser lido, a contagem fica muito negativa e «Guardar» deixa de gravar, sem explicação, até se reabrir a folha:

    c001428   relogioAtras { "em4Toques": 0, "depoisDeReabrir": 1 }
    f57dba4   relogioAtras { "em4Toques": 1, "depoisDeReabrir": 2 }

Em f57dba4 cada toque recomeçava a contagem. Não se perdem dados. A causa é `Math.min(now - last, 200)`, que não tem limite inferior.

### R3. Erros de propósito que continuam a passar (c001428)
| Erro | Efeito que reproduzi |
|---|---|
| V4 conta trocada a meio não trava | nenhum neste commit; em d997c27 fazia 1 envio a mais |
| V9 com a app em segundo plano, o tempo também conta | a sonda parou porque a folha já tinha fechado; deduzo que gravou com a página escondida |
| V10 a página parada conta como leitura | não medido |
| V12 o 401 atrasado apaga a sessão nova | sim, `gTok` fica null |
| V14 a folha nova não esquece a contagem | não medido; pelo código, impediria gravar depois de reabrir |
| V16 a folha fechada conta como leitura | não medido |
| W3 ação de terceiros noutro workflow (keepalive.yml) | não testado no GitHub |

### R4. Letra muito grande em ecrã muito pequeno
A 320x568, em francês, com letra a 200%, o aviso tem cerca de 1190 px. Conta como lido com o princípio 304 px acima do ecrã e o fim abaixo dele. O título pode nunca ter estado à vista. É um caso extremo.

## 1. Falhas do relatório anterior
| Falha | Resultado |
|---|---|
| 1. `tests/play/verificar.py` | Corrigida: 111/111 nos três commits. A condição nova aceita `gTok.email` ou `tok.email` e continua a exigir que o email seja guardado |
| 2. Letra grande | Corrigida: grava em 390x844 a 115, 130, 150, 175 e 200%, 412x915 a 150 e 200%, 360x640 a 100 e 130%, ao primeiro ou segundo toque. O acesso guardado pela 101, a 200%, também grava |
| 3. `if: false` na porta | Corrigida: W2, W7 e W8 apanhados. Ação de terceiros: apanhada nos workflows que publicam, não nos outros (W3) |
| 4a. Resposta perdida | Corrigida: sem aviso falso com dois envios seguidos, nem depois de reabrir a app |
| 4b. 401 atrasado | Corrigida: a sessão nova fica (`gTok` = t2) |
| 4c. Acesso que muda outra vez sem nada mudar no ecrã | Fica igual: não grava (certo), mas não há sinal novo |
| 4d. Francês | Corrigida: «touchez Enregistrer», vista na app; pt, pt-BR, en e es também certas |
| 4e. `publicar-nano.sh` | Corrigida em docs/live/apk.yml e web-beta/nano.js. Os ficheiros do live mudam com `publicar.sh` |

## 2. Tentativas de substituir em silêncio (c001428)
Envios contados no servidor imitado. Nenhum foi indevido.

| Tentativa | Envios |
|---|---|
| App em segundo plano 2,5 s com o aviso aberto, e toque imediato ao voltar | 0 |
| Página bloqueada 5 s logo após o aviso, e toque | 0 |
| Aviso lido numa folha, segunda folha e toque imediato | 0 |
| Aviso lido para a conta A, folha da conta B com outro acesso | 0 |
| Conta trocada por baixo da mesma folha | 0 |
| O acesso muda depois do aviso, duas vezes | 0 |
| Lido X, a conta passa a Y, volta a X, volta a Y | 0 |
| A resposta velha chega depois da nova | 0 |
| Guardei; outra família substitui; reabro a app | aviso, 0 novos |
| Envio sem resposta e depois mudança de família | aviso, 0 novos, gTry limpo |
| Duas janelas, uma muda de família e guarda | a outra recarrega, 0 |
| Folha fechada logo após o aviso | não conta como lido |
| Toques a cada 150 ms desde que o aviso chega | grava uma vez, lido aos 755 ms |

**gEyeTag deixa contar um aviso não lido?** Não encontrei forma. A marca inclui a conta e o acesso, é apagada em cada folha nova, e outro acesso recomeça a contagem (V15 e V8 apanhados). O efeito mau que encontrei é o contrário: não gravar (R2).

O limite já declarado mantém-se: outro telemóvel que guarde entre a última pergunta e o envio.

**Os ensaios ficaram mais brandos?** Quase todos exigem o mesmo. A espera por condição substitui tempos fixos, e o ensaio de 60 ms repete só quando o toque saiu tarde, sem esconder um envio indevido. Dois ficaram mais brandos:
- «ecrã baixo», como descrito em R1;
- letra grande: já não exige que o primeiro toque pare. É razoável, porque o aviso pode já ter sido lido.

## 3. lgPlanOnce e registo.test.js (c001428)
**A expectativa está certa; não foi ajustada à app.** A regra «até 5 minutos à frente fica agora, mais do que isso é ontem e pergunta» já estava em `web/ledger.js` no commit fac1f8e. O ensaio antigo dependia da hora da máquina. O caso das 15:00 continua a exigir 14:00, e o das 13:58 exige que nada fique no futuro.

Frase «fez cocó castanho às 14», com o relógio fixado por esta ordem:

| Relógio | c001428 | ledger.js antigo |
|---|---|---|
| 15:00 | 14:00 | 14:00 |
| 14:00 | 14:00 | 14:00 |
| 13:59, 13:58, 13:55 | a hora presente | **14:00, no futuro** |
| 13:54, 13:30 | ontem às 14:00, com pergunta | **14:00, no futuro** |

O defeito com o relógio a andar para trás era real, e o ensaio apanha-o:

    registo, código novo:             77/77
    registo novo, ledger.js antigo:   76/77, ✗ às 13:58 ... "at":"14:00"

## 4. Erros de propósito
- **Antes não apanhados, agora apanhados:** V1 (coberto por C7), V3, V7 (C12), W2, W7, W8.
- **Continuam a passar:** V4 e W3. V5 e V6 não foram repetidos: antes, V5 não mudava o número de envios e V6 não foi analisado.
- **Conta Google, c001428:** 9 de 16 apanhados (C7, C11, C12, C13, C14, V3, V8, V11, V15). Passam V4, V9, V10, V12, V13, V14, V16. V17 foi corrido à parte e também passa.
- **Porta, c001428:** 5 de 6 (P11, P12, W2, W7, W8). Passa W3.

## 5. T-102c, cabeçalho compacto (143af51)
Sonda minha: 11 combinações diferentes das do ensaio. Ecrãs de 280x653 a 768x1024 e 844x390 deitado; pt, pt-BR, en, es, fr; `data-size` l e xl; letra a 85, 130, 200 e 250%; nomes de 3 a 146 letras. Em cada uma, posições de 3 px até cerca de 4,5 vezes a letra base, vindo do topo e de baixo, e páginas curtas com 6 a 170 px para deslizar. Mais de 2 mudanças depois de parar conta como oscilar.

    143af51: casos a oscilar: 0
    c001428: casos a oscilar: 59

- Fica compacto a 400 px e normal no topo em todas as combinações.
- O cabeçalho encolhe no máximo 1,5 vezes a letra base; a margem é de 3 vezes.
- Em três combinações (320x568 xl com os dois nomes, 360x740 a 130%) a altura não muda, porque o cabeçalho já é tão alto como os botões. Era assim antes.

`app.test.js`: 36/36. Com o app.js de c001428: 34/36, falham «letra a 100%» e «letra a 200%». O caso de 150% passa com o código antigo, por isso esse não prova nada; os outros dois provam.

## 6. Ensaio «ecrã baixo» (143af51)
Falha como pedido quando se tira o `scrollIntoView` de `gLook`:

    C8 · apanhado · ✗ ecrã baixo: o aviso é posto à vista quando chega, com o título dele no ecrã
    {"inicio":-159,"folha":221,"alto":171,"lido":false}

O reforço não resolve R1: trata de o aviso vir para o ecrã, não do tempo que lá esteve.

## Outros resultados
| Ensaio | Commit | Resultado |
|---|---|---|
| adversarial5, conta Google | c001428 | 21/21, 6 voltas seguidas, com a máquina carregada |
| adversarial5, conta Google | 143af51 | 21/21, 3 voltas seguidas |
| adversarial5, restantes partes | c001428 | 31/31 |
| adversarial6: recuperadoComGoogle, inicioSessaoPreso, mensagensTraduzidas, familiaApagada | c001428 | 6/6 |
| servidor | c001428 | 199/199 |
| porta.test.js | 143af51 | 46/46 |
| Clone depois de `publicar.sh` | c001428 | Play 111/111, porta 50/50 |

As 50 voltas em `a-adversarial5-50-vezes.txt` (50 de 50) são do autor; não as repeti. Em f57dba4 os ensaios eram instáveis: dois dos meus erros de propósito (C11 e C12) falharam num ensaio que nada tinha a ver com eles.

## Não testado
- «Verificar tudo» completo, GitHub real, Supabase real, emulador e telemóvel real.
- Teclado real, leitor de ecrã, e segundo plano real (só imitei `document.hidden`).
- Deslizar com o dedo e com inércia: usei saltos de posição.
- `publicar.sh` sobre 143af51 (foi sobre c001428).
- robustez.test.js nesta ronda.

## Notas de método
- Os clones têm nomes de bebé inventados e nenhum dado real.
- Durante parte da prova a máquina estava muito carregada (carga até 37) e alguns toques das sondas esgotaram o tempo. Repeti em c001428 as quatro sondas afetadas (conta trocada a meio, outra folha com erro, família mudada, sem rede), com o resultado certo.

## Opinião
Pode publicar-se se «Verificar tudo» ficar verde neste commit. Recomendo antes, por serem pequenos: repor o caso «aviso visto só um instante» (R1) e impedir contagens negativas em `gWatch` (R2).
