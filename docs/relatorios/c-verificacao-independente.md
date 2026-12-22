# Tarefa C (emulador): verificação independente final

- Data: 22/12/2026, das 01:01 às 01:21 UTC
- Commit verificado: `db5bf2b17c7f2bfe8727e9a784c3789194668d47`, em `/home/testes/c3-ver`
- Não foram lidos os outros relatórios da tarefa C (`docs/relatorios/c-*`). Não foi lançado nenhum workflow nem feito push. O código não foi alterado: os erros de propósito foram feitos em cópias.

## Veredicto

**Aprovado nos ensaios locais, com reservas. A prova pedida ainda não existe no GitHub com os scripts atuais.**

- As tentativas, o arranque a frio, os limites de tempo e o veredicto fazem o que a tarefa pede.
- Não encontrei maneira de uma verificação da app que falhou deixar de bloquear.
- Encontrei falhas da app que o teste não vê (ponto 3) e problemas alheios à app que ainda bloqueiam (pontos 4 e 5).
- Nenhuma execução do `apk-beta.yml` com os scripts novos chegou ao emulador. Falta ver, no GitHub, um APK novo avariado de propósito a ser bloqueado (ponto 1).

## O que está pior, por ordem

### 1. O `apk-beta.yml` com os scripts novos nunca chegou ao emulador no GitHub

| Commit | Execuções | O que aconteceu |
|---|---|---|
| `4fff8ff` | 50934564164, 50934560375, 50934556905, 50934552691 | `voz-essencial` falhou; `apk`, `emulador`, `porta` e `publicar` saltados |
| `c158214` | 50938152209, 50938060001, 50938140383, 50938128984 | igual |
| `f464f78` | 50940213169, 50940202222, 50940191485, 50940180916 | canceladas ainda em `voz-essencial` |

As execuções de `8b538e0` e `748665b` também foram canceladas. Às 01:20 UTC havia quatro novas, de um commit posterior (`0e389f0`), ainda a correr: não contam para este relatório.

Consequência: não está visto no GitHub, com o código atual, nem um erro de propósito da app a bloquear, nem um APK novo certo a passar até `porta`. Antes de fechar a tarefa, deviam acabar pelo menos três execuções: E1 (ou outro erro da app) a bloquear, E6 a chegar a `porta`, e E7 a bloquear à segunda tentativa.

### 2. A causa descrita na tarefa não é a que os registos mostram

A linha `ERROR | Unable to connect to adb daemon on port: 5037` aparece em todas as execuções que abri em que o emulador arrancou, **incluindo as que passaram** (50938090614, 50930879591 e 49722268378). É ruído do arranque, não a causa da falha.

As execuções vermelhas de 16/12 que abri arrancaram o emulador e falharam por erros de propósito:

| Execução | `ERRO` no registo do trabalho `apk` | Falha no emulador |
|---|---|---|
| 49761490297 | E2 ponte sem script de início | `window.__capDocStart=false` |
| 49761471097 | E1 voltar fecha a app | «voltar numa folha» e as seguintes |
| 49722302667 | E5 versionCode mais baixo | `INSTALL_FAILED_VERSION_DOWNGRADE` |

A última execução sem erro de propósito (49718628244, 16/12) acabou bem e publicou. O APK publicado é a v142, de 16/12 às 04:56 UTC. Nas 40 execuções mais recentes do `apk-beta.yml` não há nenhuma, sem erro de propósito, bloqueada por o emulador não arrancar.

O trabalho feito continua a ser útil, mas não desbloqueou uma avaria demonstrada. A descrição em `docs/HANDOVER.md` (secção 6, ponto C) deve ser corrigida.

### 3. Uma falha nativa ou uma app que não responde pode passar como «a app passou»

`correr.js`, função `finish`: a verificação final só procura `AndroidRuntime:E`, ou seja, exceções de Java e Kotlin. Uma falha nativa (por exemplo `SIGSEGV` na `libvosk.so`) ou um aviso de «a app não responde» (ANR) no registo do Android não conta. Só bloqueia se a verificação seguinte der por isso, e algumas partes voltam a abrir a app sozinhas (`front`, `restart`).

Ensaios S2 e S3, com um Android a fingir e essas linhas no registo: **saída 0, `completo: true`, sem falhas**. É uma limitação da deteção, não do veredicto.

### 4. Um APK publicado que não instala impede publicar o que o corrige

`correr.js`, parte «1. instalar»: se o publicado instala mas não abre, o novo toma o lugar dele. Se o publicado nem instala, o teste acaba logo com falha e o novo não é experimentado.

Ensaio S1: publicado com `INSTALL_FAILED_DEPRECATED_SDK_VERSION`, novo que instalaria. Resultado: **saída 1, bloqueia**. Pode acontecer quando sair uma imagem do Android mais recente, porque o workflow escolhe sempre a mais nova.

### 5. Sem internet no emulador, ou com o GitHub Pages em baixo, bloqueia como falha da app

Ensaio S4: a página nunca abre por falta de rede, API 36. Resultado: **saída 1, bloqueia**. É o lado seguro, mas não cumpre à letra «só uma falha de teste da app bloqueia», e a mensagem culpa a app.

Também bloqueia, por decisão escrita no código, a ligação perdida nas três tentativas depois de a app abrir. Concordo com essa escolha: pode ser a app a derrubar o emulador.

### 6. Android 6: o APK do live nunca é testado, só há aviso

Em 50938090614 e 50930879591, o trabalho «live, API 23» ficou **verde** sem testar a app: `INSTALL_FAILED_NO_MATCHING_ABIS`, 1 de 2 verificações, `nao-testado`. O aviso diz «O APK NÃO foi testado», o que é correto, mas quem olhar só para a cor vê sucesso. A variante x86_64 ainda não existe (a release `emulador` dá 404).

Mesmo com a variante, uma página que nunca abre em Android anterior ao 8 dá `parcial` e não bloqueia (ensaio S5, saída 5).

### 7. Erros de propósito que os testes locais não apanham

Ver a lista completa abaixo. Os que mais interessam:

- **Y1 e Y8:** se a lista de imagens sair vazia (`[]`), o trabalho do emulador é saltado sem aviso do veredicto. O código atual não faz isto quando é chamado para publicar, mas nada o impede de voltar a acontecer.
- **Y2:** `KIND` fixo em `testes` faz com que o live teste o APK errado, e o teste local fica verde.
- **J3:** uma parte que sai logo na primeira linha conta como percorrida. «Completo» conta nomes de partes, não verificações feitas. Um número mínimo de verificações resolvia (hoje são 44 sem APK novo).
- **J4 e J7:** ignorar o resultado de `claro.js`, ou tornar informativa a perda de dados na atualização, não faz falhar nenhum teste.

## Testado localmente

Máquina Linux com 4 processadores, Node v22.23.5, sem emulador: `adb`, `node` e Playwright a fingir.

### Testes do repositório

```
$ node tests/emulador/arranque.test.js
135/135          (saída 0, 15,2 s, nenhuma linha ✗)

$ node tests/emulador/claro.test.js
✓ 400 cópias cifradas pela app: nada às claras
✓ a procura antiga acusava cópias cifradas por acaso, só dentro do base64 · 12 de 400 (3.0%)
✓ apanhado: (10 ficheiros estragados)
12/12            (saída 0, 1,5 s)
```

### Erros de propósito

Cada erro foi aplicado sozinho numa cópia de `tests/emulador`, `.github` e `docs/live`, e correu-se o teste respetivo. Comandos: `python3 /tmp/c3mut/m.py` e depois `python3 /tmp/c3mut/m.py N1 N2 N3 N4 N5 N6` (ficheiros de trabalho, fora do repositório).

**Total: 39 erros, 24 apanhados, 15 não apanhados.**

| Erro | Resultado |
|---|---|
| T1 «falhou» deixa de bloquear | apanhado |
| T2 teste rebentado com o emulador vivo passa a «caiu» | apanhado |
| T3 ligação perdida antes de a app abrir conta como falha | apanhado |
| T4 passo cortado esquece a falha já escrita | apanhado |
| T5 só duas tentativas | apanhado |
| T6 «passou» sem exigir o fim do teste | apanhado |
| T7 «nao-testado» dá «a app passou» | apanhado |
| T8 uma falha da app é repetida | apanhado |
| T9 `timeout` sem `-k` | **não apanhado** |
| J1 «esta imagem não corre o APK» antes das falhas | **não apanhado** |
| J2 erro com cara de ligação dentro de uma parte é logo «emulador perdido» | **não apanhado** |
| J3 a parte da notificação sai sem verificar nada | **não apanhado** |
| J4 resultado de `claro.js` ignorado | **não apanhado** |
| J5 falha com o emulador morto escrita como falha da app | apanhado |
| J6 app que não fica à frente é só informação | apanhado |
| J7 dados perdidos na atualização são só informação | **não apanhado** |
| J8 instala-se por cima o APK antigo em vez do novo | apanhado |
| Y1 sem lista de imagens, matriz vazia | **não apanhado** |
| Y2 `KIND` fixo em `testes` | **não apanhado** |
| Y3 veredicto com `\|\| true` | apanhado |
| Y4 a publicação não espera pelo emulador | apanhado |
| Y5 publicar com `always()` | apanhado |
| Y6 APK novo em falta não bloqueia | apanhado |
| Y7 número de versão publicado fixo em 1 | **não apanhado** |
| Y8 saída `matriz` sempre vazia | **não apanhado** |
| Y9 entrada `artefacto` com o nome trocado | **não apanhado** (espera-se que o GitHub recuse o workflow; não ensaiado) |
| K1 limite de texto a 0,99 em `claro.js` | **não apanhado** (há outra verificação que apanha os mesmos ficheiros) |
| K2 campo a mais aceite | apanhado |
| K3 segredos dentro dos bytes não procurados | apanhado |
| K4 UTF-16 não procurado | **não apanhado** |
| K5 campo em falta aceite | apanhado |
| K6 número de registos sem formato | apanhado |
| K7 data de criação sem formato | **não apanhado** |
| N1 «fechar» mata só o `timeout`, não o grupo | apanhado |
| N2 veredicto sem parar no primeiro resultado | apanhado |
| N3 «a-testar» escrito antes de o emulador responder | apanhado |
| N4 repetição da ligação sem espera | apanhado |
| N5 página que não abre é só informação até à API 35 | **não apanhado** |
| N6 falha simulada do emulador ligada a tudo | apanhado |

Os erros que tiram o bloqueio no veredicto ou na ligação entre trabalhos (T1, T2, T4, T6, T8, Y3 a Y6) foram todos apanhados. Os não apanhados estão sobretudo no conteúdo das verificações de `correr.js`, que só um Android verdadeiro exercita.

### Procura de falhas no código tal como está

Comando: `node /tmp/c3mut/cen.js`. Usa a função `correr()` do próprio `arranque.test.js`, sem alterar as decisões do `correr.js`.

| Ensaio | Saída | Leitura |
|---|---|---|
| S1 o publicado não instala, o novo instalaria | 1 | bloqueia (ponto 4) |
| S2 falha nativa no registo | 0, completo | **não vista** (ponto 3) |
| S3 ANR no registo | 0, completo | **não vista** (ponto 3) |
| S4 sem rede, API 36 | 1 | bloqueia (ponto 5) |
| S5 a página nunca abre, API 23 | 5, parcial | não bloqueia (ponto 6) |
| S6 imagem sem tradução de ARM, API 36 | 4 | «indisponível», bem dito |
| S7 publicado sem bibliotecas para a imagem | 4 | «indisponível»; o novo não é experimentado |
| S8 exceção com a palavra «transport» fora das partes | 1 | bloqueia, como deve |

`claro.js`, com ficheiros meus: um ficheiro bom não é acusado; registos em base64 e em UTF-16 sem cifra são apanhados. Não são apanhados o texto «Emu nasceu 20/10» em base64 no lugar do sal, registos comprimidos sem cifra, um vetor inicial a zeros e uma parte cifrada de 3 bytes. A app atual não comprime nem escreve texto nesses campos, por isso é uma limitação sem efeito conhecido hoje.

## Testado no GitHub (só leitura)

Comandos: `gh api repos/lewaluigi/app-afonso/actions/runs/<id>/jobs` e `gh api repos/lewaluigi/app-afonso/actions/jobs/<id>/logs | grep -v PEEK`.

| Execução | Commit | O que o registo mostra |
|---|---|---|
| 50938090614 (live) | `c158214` | API 36: **44 de 44**, «a app passou (tentativas: 1:passou)», 6 min 41 s. API 23: não testado, com aviso |
| 50928157741 (nunca arranca) | `8b538e0` | `Timeout waiting for emulator to boot.`; `1:nao-arrancou 2:nao-arrancou 3:nao-arrancou`; «Emulador indisponível», «O APK NÃO foi testado»; trabalho verde, 9 min |
| 50930879591 (live) | `748665b` | API 36: **44 de 44**. API 23: não testado, com aviso |
| 50934567906 (live) | `4fff8ff` | API 36: 43 de 44, `tentativa 1: falhou · repetir: nao`, **trabalho vermelho** |

Notas:

- `tentativa.sh`, `correr.js`, `claro.js` e `emulador.yml` são iguais em `c158214` e no commit verificado. A execução 50938090614 vale para o código atual.
- A 50928157741 correu uma versão anterior dos scripts. Mostra as três tentativas e o aviso, mas foi lançada à mão no `emulador.yml`: não mostra a publicação a seguir em frente. O arranque falhado foi simulado com um AVD que não existe.
- A 50934567906 mostra que uma verificação falhada num emulador verdadeiro bloqueia e não se repete. A falha era falsa: o texto «Emu» apareceu por acaso na parte cifrada. Foi corrigida com `claro.js`, e a 50938090614 passa essa verificação.
- As duas execuções do live correram **sem APK novo** (versionCode 121 → 121). Não provam a instalação do novo por cima do publicado.
- Em `f464f78`, o trabalho «scripts do emulador» passou nas quatro execuções do `apk-beta.yml`. No «Verificar tudo» (50940182918), o trabalho «erros de propósito do emulador» **falhou**: 95 de 99 apanhados. Escaparam 2.11, 10b, 2.6b e 2.7b.
- Repeti localmente, no commit verificado, erros equivalentes a esses quatro (N4, N2, N3 e N1): todos apanhados. Falta confirmar no GitHub, porque não há execuções do commit `db5bf2b`.
- Com os scripts antigos, em 16/12, o emulador bloqueou E1, E2 e E5 (ponto 2). Nesse mesmo dia, uma execução anterior com E2 (49722268378, commit `16953cb`) tinha passado 45 de 45: o erro só foi apanhado no commit seguinte, `1bbd4fd`.

## Não testado

- **Num telemóvel real:** nada. Nem a instalação, nem a atualização, nem a notificação, nem a pasta das cópias.
- **No GitHub, com os scripts atuais:** o `apk-beta.yml` completo, um erro de propósito da app a bloquear, o E6 a chegar a `porta`, o E7, a instalação do APK novo por cima do publicado e uma queda real do emulador a meio seguida de nova tentativa.
- **`docs/live/apk.yml`:** é uma proposta. O `.github/workflows/apk.yml` em uso não tem emulador, por isso a publicação do live **não espera** por este teste.
- **Emulador sem KVM:** o passo pode falhar sem bloquear. Não verifiquei se um emulador muito lento acabaria dado como falha da app.

## O que fazer antes de fechar

1. Deixar acabar no GitHub as execuções E1, E6 e E7 com o código final, e guardar os resultados.
2. Corrigir no `docs/HANDOVER.md` a causa atribuída ao adb.
3. Procurar também falhas nativas e ANR da app no registo final.
4. Exigir um número mínimo de verificações para «completo» e proteger a matriz vazia e o `KIND` com testes.
5. Experimentar o APK novo quando o publicado não instala.
