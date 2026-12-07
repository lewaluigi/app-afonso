# Relatório de verificação independente: ramo `ccr-19acc4e3-t9x3ul` (42fba0d..9e02e71)

Revisor independente. Cópia limpa em `/tmp/rev-p1` (clone de `/home/user/app-afonso`, `git checkout 9e02e71`). O repositório original não foi alterado. Os ficheiros auxiliares da revisão estão em `/tmp/rev-p1/logs/` e `/tmp/rev-p1/rev-extra/` (incluindo uma worktree de 42fba0d em `rev-extra/old` para comparar antes e depois).

Commits revistos: `41b655a` (Parte 1, em curso) e `9e02e71` (Versão 97). 18 ficheiros, +699/-44.

## 1. O que verifiquei

- Diff completo de `web-beta/ledger.js`, `vozfix.js`, `nlu.js`, `extras.js`, `lang.js`, `sw.js`, `tests/voz/{avaliar,correr,gerador,pares}.js` e dos dois workflows (`.github/workflows/apk.yml`, `apk-beta.yml`, e a cópia `docs/live/apk.yml`, que é idêntica a `apk.yml`).
- Procura de testes enfraquecidos: os conjuntos escritos (`regressao`, `guiao`, `repetidas`) e os seus valores esperados **não foram alterados**; a semente (`SEED = 2026`), o `N` por omissão (20000), `HORAS`/`INV` e o relógio dos testes mantêm-se. `avaliar.js` passou a verificar mais (minutos por lado `lm`/`rm`), não menos. Não encontrei verificações desativadas nem exceções engolidas nos testes.
- Procura de casos especiais no código da app: não encontrei frases ou valores literais dos testes no código; as regras novas são por classes de palavras (unidades, lados, tipos de leite, cores, horas). Mas há regras afinadas à forma exata das frases do gerador (ver problemas 3 e 4).
- Re-execução de todos os testes pedidos, a partir de zero.
- Testes extra meus: (a) os conjuntos `pares` com **outra semente** e 5 vezes mais frases; (b) frases escritas por mim, fora dos modelos do gerador, na versão nova e na antiga; (c) as mutações de `docs/relatorios/p1-erros-de-proposito.py` (k=1 e k=2); (d) `conversas.js` na versão antiga para medir o aumento das horas a amarelo; (e) o comportamento real da função `retry()` dos workflows com a shell por omissão do GitHub Actions.

## 2. Comandos e resultados (cópia limpa, 9e02e71)

| Comando | Código de saída | Linha de resumo |
|---|---|---|
| `node tests/voz/correr.js --essencial --relatorio /tmp/rev-p1/ess.md` | 0 | **Tudo a zero.** Gerador: 20000 frases por língua e nível, 0 perdidos, 0 a mais em todas; `pares-0/1/2` sem perdidos, a mais, inventados, trocados ou horas sem aviso (certas: 139 ou 140 em 140). Tabelas idênticas às de `docs/relatorios/p1-voz-essencial.md`. |
| `node tests/voz/conversas.js --n 1000 --relatorio /tmp/rev-p1/cv.md` | 0 | `✓ Todos os invariantes cumpridos` (pt: 6848 ações, 11 perdidos, 30 horas erradas sem amarelo, 2564 horas a amarelo, 65,9% conversas certas) |
| `tests/assistente/app.test.js` | 0 | 33/33 verificações passaram |
| `aprender.test.js` | 0 | Aprender com a família: 112/112 |
| `atualizar.test.js` | 0 | Atualizações sem perguntar (web-beta): 32/32 |
| `conversa.test.js` | 0 | 50/50 verificações passaram |
| `corrigir.test.js` | 0 | Correção por voz: 138/138 |
| `dados.test.js` | 0 | 106/106 testes passaram |
| `frases.test.js` | 0 | Modelo de frases: 33/33 |
| `guia.test.js` | 0 | 112/112 verificações passaram |
| `hipoteses.test.js` | 0 | Várias hipóteses: 16/16 |
| `hora-entre.test.js` | 0 | 19/19 |
| `lingua-escolha.test.js` | 0 | 17/17 verificações passaram |
| `linguas.test.js` | 0 | 494869 textos verificados · 0 com palavras de outra língua |
| `mic-extras.test.js` | 0 | 38/38 |
| `nano-frases.test.js` | 0 | Sem falhas: nada piorou e nenhuma resposta errada passou. |
| `nano.test.js` | 0 | 67/67 verificações passaram |
| `nlu.test.js` | 0 | total 96.2% / 3.8% / 0.0% (318 frases; certo + esclarecimento 100.0%) |
| `pixel-94.test.js` | 0 | Regressões do Pixel (versão 94): 46/46 |
| `registo.test.js` | 0 | 75/75 verificações passaram |
| `repetidas.test.js` | 0 | 138/138 |
| `respostas.test.js` | 0 | 662/662 verificações passaram |
| `sw-apk.test.js` | 0 | 9/9 verificações passaram |
| `tempo.test.js` | 0 | mediana 19 ms · máximo 51 ms (CPU 4x mais lento) |
| `vosk-oferta.test.js` | 0 | 11/11 |
| `vosk.test.js` | 0 | 33/33 verificações passaram |
| `voz.test.js` | 0 | 56/56 verificações passaram |
| `node tests/voz/ponta-a-ponta.test.js` | 0 | 650/650 de ponta a ponta (546 s) |

(`dados-live.test.js` não foi corrido, como pedido.)

### Testes extra

| Teste | Resultado |
|---|---|
| Mutação k=1 (lados trocados em `lgSideMins`), `--essencial --n 20 --raiz mut1` | saída 1; pares-0 cai para 120 a 124/140: **apanhada** |
| Mutação k=2 (`valSplit` desligado) | saída 1; pares-0 cai para 25 a 34/140: **apanhada** |
| `pares` com outra semente (+7) e 700 frases por língua (preload `rev-extra/seed.js`, sem mexer no repositório) | **saída 1.** pares-0 (sem ruído): pt 697/700 (2 perdidos, 3 horas erradas sem aviso), pt-BR 696/700 (3 perdidos, 1 trocado sem aviso), en 697/700, es 699/700. pares-2: es 4 perdidos e 3 trocados sem aviso, pt 3 perdidos e 2 trocados. |
| `conversas.js --n 1000` na versão antiga (42fba0d) | horas a amarelo, soma das 5 línguas: **9428 antes, 12865 depois** (+3437; pt 27,2% → 37,4% das ações); horas erradas sem amarelo: 263 antes, 158 depois (−105). Conversas certas praticamente iguais. |

## 3. Problemas encontrados

### 3.1 (Grave, CI) A função `retry()` dos workflows não repete nada e esconde o registo do erro
`.github/workflows/apk.yml:89,92,225,241,242`, `.github/workflows/apk-beta.yml:86,89,226,231,232` (e `docs/live/apk.yml`, igual).

Os passos `run:` do GitHub Actions correm com `bash --noprofile --norc -eo pipefail`. Dentro de `retry()`, o comando `"$@" > "$RUNNER_TEMP/try.log" 2>&1` corre com `errexit` ativo quando `retry` é chamada como comando simples (`retry npm install ...`, `retry ./gradlew assembleRelease`). Se o comando falhar, a shell termina logo ali: não há segunda tentativa e o `cat try.log` nunca corre, por isso **a saída do erro (incluindo um erro de compilação do Gradle) deixa de aparecer no registo do CI**. Reproduzi com `bash --noprofile --norc -eo pipefail` e uma função que imprime "Too Many Requests" e devolve 1: a shell sai com 1 e não imprime nada. Só a chamada dentro de `... && break` (`apk.yml:234`) fica protegida. A cache do Gradle e as propriedades de tentativas do Gradle são válidas, mas a afirmação "retries on network errors (429)" é falsa para os `retry` ao nível de topo, e o efeito secundário (perder o registo do erro) é pior do que não haver nada. Correção simples: `"$@" > ... 2>&1 && s=0 || s=$?` ou `set +e` dentro da função.

### 3.2 (Grave, segurança de dados) Dose de medicamento lida 13 vezes maior, sem aviso, onde antes a app perguntava
Com a semente oficial tudo passa, mas com outra semente aparece:
«dipirona 3 ml pelas nove e trinta e dois vírgula cinco ml às 13 e 30» → versão nova: registo `Dipirona 32,5 ml` às 13:30, **sem amarelo nem pergunta**. Versão antiga: o mesmo pedaço ia para «Não percebi» e a hora ficava a amarelo. É uma regressão no aviso de um valor de medicação. A regra nova de `web-beta/vozfix.js:245-250` («às nove e quarenta e quatro ml» → 4 ml às 9:40) só cobre o caso "dezenas + unidades 1 a 9"; o caso "trinta e dois vírgula cinco" passa ao lado. A própria regra também decide sozinha uma leitura ambígua: «às nove e quarenta e quatro ml de paracetamol» passa de 44 ml às 9:00 (antes) para 4 ml às 9:40 (agora), num medicamento e sem amarelo. Ambas as leituras são possíveis; o honesto seria mostrar o valor a amarelo.

### 3.3 (Médio) Pares de temperaturas: registos perdidos e horas erradas sem aviso fora da semente oficial
Com a semente +7, frases **sem ruído** como «tinha febre de 39,1 graus às 15 e trinta e nove graus pelas 16h», «Teve febre de trinta e nove vírgula cinco graus às 13h e 37 graus pelas 16», «tinha febre de 39 graus às 11 e 38 graus às doze e 30» dão 15:39, 13:37, 11:38 e **perdem a segunda temperatura**, sem aviso. A separação hora/valor que foi feita para "ml" não existe para "graus". Confirmei uma delas à mão com `tests/voz/ver.js`. Isto mostra que o 100% de `pares-0` depende das 140 frases da semente usada para afinar o código.

### 3.4 (Médio) O gerador de pares só testa o que o código já faz; nomes de medicamentos misturados
- `tests/voz/pares.js:73-77`: as duas doses usam sempre o **mesmo** medicamento e o nome só aparece uma vez. Com nomes diferentes ou repetidos, `valSplit` (`web-beta/ledger.js:529` e seguintes) copia a "cabeça" da primeira parte e junta o nome da segunda: «dei 2,5 ml de brufen às 10 e 5 ml de ben-u-ron às 16» → segundo registo `Brufen Ben-u-ron 5 ml`; «dei 5 ml de ben-u-ron às 9 e 5 ml de ben-u-ron às 15» → `Ben-u-ron Ben-u-ron`. A mistura de nomes já existia antes, mas antes o registo vinha com a hora a amarelo e uma pergunta; agora sai sem nenhum aviso.
- `tests/voz/pares.js:83`: nos sólidos, as gramas (100 g, 50 g) não entram no esperado, por isso não são verificadas (`avaliar.js` também não tem campo de gramas).
- Os modelos de frase são poucos (2 a 4 por tipo) e a amostra é de 20 por tipo, língua e nível, com a mesma semente com que o código foi afinado. O teste é útil (as mutações provam que deteta regressões grosseiras), mas não mede a generalização.

### 3.5 (Médio, de juízo) Horas a amarelo: menos erros escondidos à custa de muito mais amarelo
`web-beta/ledger.js:892` (em conversa longa, uma hora herdada passa a ser **sempre** amarela, antes só com `lead.far`), `web-beta/ledger.js:1186` (`lgEdgeDoubt`: uma hora dita no fim de uma ação e antes de uma pausa, ou no início depois de uma pausa, marca as duas ações) e `web-beta/ledger.js:178` («há 10 horas» ou mais fica amarelo).

As regras em si são incerteza verdadeira: depois de uma pausa entre sessões do reconhecedor, não se sabe de qual ação é a hora, e mostrar as duas a amarelo não decide nada no lugar da pessoa. Não as considero batota. Mas o custo é grande: nas minhas medições com `conversas.js --n 1000`, para tirar 105 horas erradas sem amarelo (263 → 158) foram acrescentadas 3437 horas a amarelo (cerca de 33 amarelos novos por erro apanhado), e a parte das ações com hora a amarelo passa de cerca de 27% para cerca de 37%. O teste de conversas não põe limite às horas a amarelo, por isso a métrica "hora errada sem amarelo" pode melhorar só por se pintar mais. O commit apresenta a descida como progresso sem referir o custo. Recomendo publicar as duas métricas lado a lado e fixar um teto para o amarelo.

### 3.6 (Menor) Critério dos pares com ruído
`tests/voz/correr.js:159`: para `pares-1` e `pares-2` deixa de se exigir "perfeito" e passa a exigir zero perdidos, a mais, inventados, trocados sem aviso e horas erradas sem aviso. É um conjunto novo (nada antigo foi relaxado) e o critério é **mais exigente** do que o aplicado ao gerador nos níveis com ruído (onde `INV` e `HORAS` são `false`). Acho-o razoável: um valor errado mas com pergunta ou a amarelo é corrigido na confirmação. Duas falhas: não verifica `s.errs` (exceções na página durante a frase) nem `s.limits` (valores fora dos limites), que o gerador verifica. Uma exceção que fizesse perder o registo seria apanhada como "perdido", mas uma exceção sem perda passaria.

### 3.7 (Menor) Temperatura com hora de 12 horas
«febre de 38,5 às 8 e 37,9 às 11» às 20:00 → 38,5 às 20:00 e 37,9 às 11:00 (ordem impossível), sem amarelo nem pergunta. Na versão antiga a primeira hora vinha a amarelo com pergunta. Pequena perda de aviso.

### 3.8 (Menor) Correções de voz ajustadas ao ruído sintético
`web-beta/vozfix.js` («es e querda» → «esquerda», «200 e g» → «200 g», as condições do «o sea» em espanhol) seguem de perto o tipo de ruído que o `gerador.js` produz. São regras estreitas e de baixo risco, mas a sua utilidade com um reconhecedor real não está demonstrada.

## 4. O que confirmei como verdadeiro

- «mamou 10 minutos na esquerda e 5 na direita» → um registo, esquerda 10 e direita 5; funciona também em variantes que escrevi («na mama direita esteve 7 minutos e na esquerda 12», «deu de mamar, esquerda 15 min, direita 8 min», «mamou 12 minutos na direita e depois 6 na esquerda», «fed 10 minutes left side then 5 minutes right side»).
- «dei 120 ml de leite materno e 30 ml de leite artificial» → dois biberões com o leite certo (antes: um biberão e um «Não percebi»); o mesmo em inglês; bomba por lado e dois sólidos funcionam.
- Não há valores esperados alterados, sementes mudadas, amostras reduzidas nem verificações desligadas nos testes existentes. Todos os testes pedidos passam com código 0 e os números batem com os relatórios em `docs/relatorios/`.
- As mutações do autor são detetadas pelo teste novo.

## 5. Veredicto

**Aceitável com reservas; não aprovar tal como está.** A funcionalidade principal (dois valores com dois atributos na mesma frase) existe, é genérica e não tem casos especiais por frase; os testes não foram enfraquecidos e passam todos de forma reprodutível. Mas:

1. as tentativas nos workflows não funcionam e escondem o registo do erro (3.1): tem de ser corrigido antes de se confiar no CI;
2. o 100% dos pares depende da semente com que o código foi afinado: com outra semente há registos perdidos e uma dose de medicamento 13 vezes maior sem aviso, onde antes havia pergunta (3.2, 3.3);
3. a descida das horas erradas sem amarelo vem sobretudo de mais 10 pontos percentuais de amarelo, sem limite no teste (3.5).

Recomendações: corrigir `retry()`; pôr a amarelo os valores de medicação quando a separação hora/dose é ambígua; juntar a `pares.js` medicamentos diferentes, gramas verificadas e corridas com várias sementes (ou uma semente que não foi usada para afinar); verificar `errs`/`limits` também nos pares; e registar no relatório de conversas o teto de horas a amarelo.
