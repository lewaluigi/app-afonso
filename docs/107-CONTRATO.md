# 107: contrato entre as partes

O pedido completo está em `docs/107-PEDIDO.md` (os números 1 a 51 referem-se a ele) e o desenho em `docs/107-desenho/`. Aqui está o que as partes combinam entre si. Quem precisar de mudar o contrato ou um ficheiro de outro pede ao coordenador.

## 1. Ficheiros e donos

| Dono | Ficheiros da app | Ensaios (`tests/assistente/`) |
|---|---|---|
| Dados | `cronometros.js`, `periodos.js`, `cloud.js`, `salvar.js`, `backup.js`, `medidas.js`, `askdata.js`, `assist.js` | `t107-dados*.test.js`, `t107-crono*.test.js` |
| Cores | `temas.js`, `app.css` (tudo menos as secções dos outros), `caixa.js`, `ver.*` | `t107-cores.test.js` |
| Hoje | `hoje.js`, `app.js` | `t107-hoje.test.js` |
| Registos | `registos.js` | `t107-registos.test.js` |
| Semana | `semana.js`, `graficos.js` | `t107-semana.test.js` |
| Android | `extras.js` (cartão do ecrã bloqueado e ação do widget), `android-src*` | `t107-android.test.js`, `tests/emulador/` |
| Voz | `vozacoes.js`, `nlu.js`, `conversa.js`, `falado.js`, `ledger.js`, `corrigir.js`, `answer.js`, `rede.js`, `vozfix.js`, `frases.js`, `hipoteses.js`, `npal.js`, `docs/VOZ-ACOES.md` | `t107-voz*.test.js`, `tests/voz/` |
| Línguas | `i18n.js`, `lang.js` (cada um escreve só entre as suas duas marcas), `kb*.js` | `t107-linguas.test.js` |
| Ensaios | nenhum | `t107-inventario.test.js`, `t107-atualizar.test.js`, `t107-dois.test.js` |
| Coordenador | `index.html`, `sw.js`, `APP_VER`, novidades, junções, push | `tools/verificar-lista.js` (cada um escreve só entre as suas marcas) |

Em `app.css`, `lang.js` e `tools/verificar-lista.js` há marcas `107: nome` e `107 fim: nome`. Cada parte escreve só dentro das suas.

## 2. Dados dos cronómetros

Não há tipos de registo novos: a 104, a 105 e a 106 deitam fora um tipo que não conhecem (`clean` em `app.js`). Usam-se os tipos de hoje, com campos que essas versões guardam sem os perceber.

| Cronómetro | A contar | Terminado |
|---|---|---|
| Peito | `{k:'feed', m:'breast', ts, segs:[{s:'L'\|'R', a, b?}]}` (como hoje) | `end, lm, rm, s0, s1`, sem `segs` (como hoje) |
| Sono | `{k:'sleep', ts, type, loc}` (como hoje) | `end` |
| Bruços | `{k:'tummy', ts, pz?}` | `end`, e `pz` fica |
| Tirar leite | `{k:'pump', tm:1, ts, side:'L'\|'R'\|'B', segs:[{s, a, b?}]}`; com `side:'B'` os dois lados contam juntos e `segs[].s` é `'L'` | `end, dur` (minutos), `lm, rm` se houver lados, `side`, `ml?`, sem `segs` nem `tm` |
| Biberão | `{k:'feed', m:'bottle', tm:1, ts, milk, pz?}`, sem `ml` | `end, ml`, `pz` fica, sem `tm` |
| Por identificar | `{k:'note', tm:1, ts, text:'Cronómetro por identificar', pz?}` | não termina: identifica-se ou cancela-se |

- `ts` é a hora de início. Nunca se guarda um contador.
- **Pausa:** com `segs`, a pausa é o último troço fechado (`b`) sem outro aberto. Sem `segs`, é `pz:[{a, b?}]`, com `b` em falta enquanto está em pausa.
- **Duração:** `end - ts` menos as pausas, ou a soma dos troços; nunca negativa. Todas as contas passam por `periodos.js`.
- **`tm:1`** distingue um cronómetro de um registo antigo sem fim. Um `pump` ou biberão sem `tm` nunca está a contar.
- **Por identificar → identificado:** nasce um registo novo do tipo certo com a mesma hora de início e as mesmas pausas, e a nota leva `x:1`, no mesmo gesto.
- Um biberão ou tirar leite a contar não entra em somas, médias, "última refeição", "repetir" nem PDF até terminar.

### Funções de `cronometros.js` (tudo o que mexe num cronómetro passa por aqui: toque, voz, widget e ecrã bloqueado)

`kind` é `'breast' | 'sleep' | 'tummy' | 'pump' | 'bottle' | '?'`. `at` é a hora do gesto; sem ela é agora.

| Função | Faz |
|---|---|
| `tmKindOf(r)` | o `kind` de um registo, ou `null` se não está a contar |
| `tmList(now)` | os que estão a contar, do mais antigo para o mais novo: `[{r, id, kind, start, ms, paused, side, both, L, R, long}]`, com `ms`, `L` e `R` em milissegundos e `long` se está esquecido |
| `tmRun(kind)` | o **registo** (não o elemento de `tmList`) do mais recente desse tipo, como `running(k)`, ou `null`. Para `ms`, `start` e lados: `tmView(id)` |
| `tmView(id, now)` | um elemento de `tmList` pelo identificador |
| `tmStart(kind, {side, milk, at})` | começa. Recusa com `why:'running'` se já houver um desse tipo. Peito com sono aberto: começa e devolve `ask:'woke'` |
| `tmSwitch(id, {side, at})`, `tmPause(id, {at})`, `tmResume(id, {at})` | trocar de lado, pausa, continuar. O sono recusa pausa com `why:'nopause'` |
| `tmShift(id, minutos)`, `tmSetStart(id, ts)` | corrigir o início. `minutos` soma-se ao início: -5 é «foi 5 min antes». Nunca para o futuro nem para depois de uma troca ou de uma pausa: `why:'order'` |
| `tmStop(id, {at, ml})` | termina e grava. Biberão sem `ml`: `why:'ml'`. Hora antes do início ou no futuro: `why:'when'` |
| `tmCancel(id)` | apaga (`x:1`), com anular |
| `tmIdentify(id, kind, {side})` | dá tipo ao que está por identificar |
| `tmDupes()` | pares do mesmo tipo a contar ao mesmo tempo (dois telemóveis sem internet). Nada se junta sozinho |
| `tmLongMs(kind)` | a partir de quanto tempo se pergunta a que horas acabou |

| `tmSetSide(id, 'L'\|'R'\|'B')` | o lado dito depois. `side0:true` no resultado de `tmStart`: ninguém disse o lado |
| `tmUndo(id)` | anula uma identificação |

Outros `why`: `gone, viewer, kind, same, both, paused, counting`. `tmStart(…, {id})` não repete o mesmo pedido; `tmStop(…, {set})` grava outros campos no mesmo Anular. `list()` já não traz biberões e extrações por terminar (`pdWait`): só se veem por `tmList`.

Todas as que mudam devolvem `{ok, r, was, why, ask}`. **Não mostram nada no ecrã** e gravam com `put(…, true)`: quem chama desenha, mostra o aviso e o Anular (`logged` para registos novos, `undoable` para o resto). `running(k)` de `app.js` continua a valer para peito, sono e bruços.

## 3. Cores

`<html data-cor="lavanda|ceu|menta|pessego|rosa|baunilha|estrelado">`, guardado em `LS 'cor'` (só neste telemóvel; nunca em `recs`, na sincronização ou na cópia). O que já existe mantém o nome e o sentido: `LS 'theme'` `auto`/`night`/`day` passa a chamar-se De noite Automático/Sempre/Nunca; `data-theme=night`, `data-deep` e `data-dawn` ganham sempre ao tema.

| Nome | O que é | Lavanda | Céu | Menta | Pêssego | Rosa | Baunilha |
|---|---|---|---|---|---|---|---|
| `--tema` | fundo do topo de Hoje | #ddd6fb | #cde5fb | #cbeedd | #ffdccb | #fbd6e3 | #fbecbd |
| `--bg` | fundo da página | #f6f4fe | #f2f8fe | #f1fbf6 | #fff7f2 | #fff5f8 | #fffcf1 |
| `--tema-ink` | letra sobre `--tema` | #2f2655 | #173a5e | #17463a | #5a2a17 | #5c1f38 | #4d3b0c |
| `--action` | botões e escolhas | #5b4b9e | #2b6199 | #256b57 | #a34a26 | #a03a62 | #7a5c0e |
| `--arco` | sonos no arco | #7d70c4 | #4884bd | #3e9272 | #c26841 | #c05f83 | #ab801a |

- `--pista`: o arco por preencher. `--on`: letra sobre `--action`.
- **Significado, igual em todos os temas de dia:** `--sf-feed` #ffd2b3 com letra `--sk-feed` #5a2a10; `--sf-nappy` #bce6ea com `--sk-nappy` #0d4650; `--sf-med` #cbeac4 com `--sk-med` #1f4a24; `--sf-sleep` #ddd6fb com `--sk-sleep` #2f2655; `--sf-pump` #fbd6e3 com `--sk-pump` #5c1f38; `--sf-tummy` #fbecbd com `--sk-tummy` #4d3b0c; `--sf-temp` e `--sk-temp` em vermelho. `sf` é a superfície do cartão ou do ecrã, `sk` a letra, `si` (`--si-feed`, etc.) o ícone cheio, `sb` (`--sb-feed`, etc.) o botão principal desse ecrã, com letra `--on-sb`.
- Nomes juntos depois: `--tema-mute` (segunda letra sobre `--tema`); `--sl-<tipo>` (contorno do cartão: desenhar sempre `box-shadow:0 0 0 2px var(--sl-feed)`); `--pill`/`--pill-ink` (botão sobre `--sf-*`) e `--pill1`/`--pill1-ink` (o principal ou escolhido); `--lua-aro`, `--estrela` e `--nuvem` (desenham-se sempre as duas: cada modo esconde uma); `--vidro --leite --tampa --leite-ink` (biberão); `--fz-…` (cores das fezes); `--sombra`, `--veu`.
- Os nomes antigos (`--feed`, `--sleep`, `--nappy`, `--med`, `--temp`…) ficam para letra, riscos e barras sobre `--card`.
- Desenho da lua: `--lua` #ffd97a, `--lua-ink` #4a3514, `--lua-face` #f8b195, `--nuvem`.
- Cores soltas só nas definições de `app.css`. No JavaScript e no resto do CSS usa-se `var(--nome)`. Exceções: `manifest`, `theme-color`, PDF e código QR, numa lista curta no ensaio.
- `temas.js` oferece `thNow()`, `thSet(nome)`, `thApply()` (chamada por `applyTheme`), `thHtml()` (o ecrã Cores da app) e as ações `setcor`, `cores`.
- Animações: classes `an-nuvem`, `an-boia`, `an-pisca`, `an-z`, `an-onda`, `an-nivel`. Param com `prefers-reduced-motion`, com `data-dawn` e com `data-quieto` no `<html>` (posto por `temas.js` com o ecrã escondido ou pouca bateria).

## 4. Peças de ecrã

| Quem | Oferece | Quem chama |
|---|---|---|
| `hoje.js` | `hjTop(now)` (arco, lua, texto, botões), `hjCards(now)` (cartões), `luaSvg({face:'acordada'\|'dorme'\|'neutra', size, z})` | `vHome` em `app.js`; `luaSvg` também em `registos.js` e `temas.js` |
| `registos.js` | `rgStrip(now)` (faixa do que está a contar), `rgTimer(id\|kind)` (abre o ecrã do cronómetro), `rgBottle(opções)` (abre o biberão), ações `tm…` e `bt…` | `vHome`, cartões de Hoje, voz |
| `semana.js` | `smHtml()` e ações `sm…` | `vGraphs` em `graficos.js` |
| `vozacoes.js` | `VA` (lista de ações), `vaParse(texto, at)`, `vaRun(ação)`, `vaLive(texto parcial, t0)` | `conversa.js`, `ledger.js`, `answer.js`, widget |
| `extras.js` | `quickAction('mic')` abre a app a ouvir; `quickAction('sleep')` alterna | widget |

- Ações novas entram em `Object.assign(EXTRA_ACTIONS, {...})` no próprio ficheiro, como em `conversa.js`.
- Quem chama uma função de outro módulo guarda-se com `typeof f === 'function'` até a junção.
- O modo Só ver (`VIEWER()`) nunca regista nem mostra botões de registo.

## 5. Regras para todos

1. Cada um trabalha no seu clone, no ramo `t107-<parte>`, com commits pequenos. **Sem push.** Só o coordenador junta e envia.
2. Primeiro o ensaio, que falha; depois o código. Cada ponto tem um código `T-107…` no nome do ensaio.
3. Textos em português europeu do novo acordo, sem travessões duplos, com tradução em inglês, espanhol e francês na marca da parte em `lang.js`. Só "Pai" e "Mãe". Só dados inventados.
4. Um medicamento nunca se grava sem escolha da dose. A app nunca diz se uma dose, um tempo ou um intervalo é bom ou mau.
5. Todo o texto vindo de registos passa por `esc()`.
6. No máximo dois processos pesados por agente: a máquina tem quatro núcleos.
7. Ambiente: `export NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon FONTCONFIG_FILE=<fonte-gh.conf>`.
8. No fim: commit, comandos corridos, resultado e o que não se testou, em menos de 30 linhas.
