# Passagem de trabalho (handover)

Atualizado a 24/12/2026. Este documento é o ponto de partida para quem continua o trabalho na app, pessoa ou agente de IA. Lê-o inteiro antes de mexer em código, e depois `CONTRIBUTING.md` e `docs/ESTADO-VOZ.md`.

## 1. O que é a app

App de registo do bebé (peito, biberão, fraldas, sono, saúde, crescimento, vacinas), feita para pais cansados e avós: registo rápido com uma mão, por toque, texto livre ou voz, sem internet, com partilha entre telemóveis. É uma PWA em JavaScript simples, sem dependências nem compilação, embrulhada num APK Android com Capacitor.

Quem a usa hoje: o dono do repositório e a família do irmão, com um bebé real. **Há dados reais em telemóveis: nada pode perder dados.**

## 2. Regras que não se discutem

- Respostas e textos da app em **português europeu** com o novo acordo ortográfico. Sem travessões duplos.
- Na app aparecem só **"Pai" e "Mãe"**. Nunca nomes próprios ou dados reais no código, testes, capturas ou commits (o repositório é público).
- **Sem fotografias** na app. Sem listas de documentos ou dados de identificação. Sem Wear OS.
- **Sem IA externa paga.** O assistente e a compreensão de voz são locais (regras em `nlu.js`, `ledger.js`, Gemini Nano do próprio telemóvel onde existir, Vosk para voz sem internet).
- **Segredos:** nunca criar, ler, copiar ou escrever chaves, tokens ou palavras-passe. A chave publicável do Supabase em `cloud.js` é pública por desenho. A chave de assinatura está nos secrets do GitHub e não se muda.
- **Supabase real:** não correr SQL. Acrescenta-se a `supabase/schema.sql` e o dono corre-o (ou pede ao Claude da conversa principal).
- Textos novos têm tradução nas 5 línguas (pt-PT, pt-BR derivado, en, es, fr) por chaves em `lang.js`. O teste de dicionários tem de ficar sem falhas.
- Em cada alteração visível: subir a versão (`APP_VER` em `extras.js` e a cache em `sw.js`) e acrescentar uma entrada às novidades.

## 3. Estrutura

| Pasta | O quê |
|---|---|
| `web-beta/` | Versão de testes, publicada em `/beta/`. **Todo o trabalho começa aqui.** |
| `web/` | Live. Só recebe cópias de `web-beta/` já testadas (`web/` fica igual a `web-beta/`). |
| `android-src*` | Código nativo do APK (plugins de voz, ecrã bloqueado, atualização, Vosk, Nano). |
| `supabase/schema.sql` | Esquema do servidor. Está na **versão 2** no Supabase real (corrido a 16/12). |
| `tests/` | Testes: `assistente/` (app, voz, línguas, cópia, servidor…), `voz/` (baterias, conjuntos, gerador), `emulador/`, `servidor/`, `play/`. |
| `docs/relatorios/` | Relatórios de cada parte, com comandos e saídas. |
| `.github/workflows/` | `pages.yml` (site), `apk.yml` (APK live), `apk-beta.yml` (APK de testes), `emulador.yml`, `diagnostico-real.yml` (manual, só leitura contra o Supabase real), `voz-relatorio.yml` (bateria completa à noite, não bloqueia), `keepalive.yml`, `aab-play.yml` (manual). |

O APK abre o site publicado (com a cópia do service worker sem internet). Mudanças só na parte web chegam aos telemóveis sem reinstalar; mudanças nativas precisam de APK novo, que a app instala sozinha (atualização própria).

## 4. Como se publica

O site e os APK só saem com «Verificar tudo» verde **no mesmo commit** (`tools/porta-verificar.js`, chamado por `porta.yml`). Na dúvida, a porta recusa.

1. Alterar `web-beta/`, correr as zonas afetadas com `node tools/verificar.js --zona X,Y --tudo` (sem `--tudo`, as partes longas `linguas` e `conversas` ficam de fora) e só depois fazer push para o ramo de trabalho. Esperar por «Verificar tudo» verde nesse commit.
2. Testes: levar esse mesmo commit para o `main` (avanço simples, sem commit novo). Saem o site em `/beta/` e o `afonso-beta.apk`.
3. Live: `sh docs/live/publicar.sh` (iguala `web/` a `web-beta/`, põe o `apk.yml` do live e faz commit). Push para o ramo, esperar por verde, e levar esse mesmo commit para o `main`.
4. Confirmar os dois APK nos Releases (`afonso.apk` e `afonso-beta.apk`) e a versão em `extras.js` do site publicado.
   O APK e o emulador nunca se lançam num commit sem «Verificar tudo» verde (pedido do dono, 25/12).
5. Um commit só com `docs/relatorios/` não corre «Verificar tudo», por isso não serve para publicar.

## 5. Método de trabalho exigido

**Honestidade (acima de tudo):**
1. Nenhum número sem prova: comando exato e saída guardados em `docs/relatorios/`, com data, versão e commit.
2. Links do GitHub para cada workflow verde.
3. Separar sempre: testado localmente, testado no GitHub (incluindo o emulador) e não testado num telemóvel real.
4. Proibido: mudar resultados esperados para coincidirem com a app, casos especiais para frases de teste, saltar ou desligar testes, mudar sementes ou relógio para fugir a falhas, regras de reparação para ruído que só existe no gerador (só para transcrições reais em `tests/voz/conjuntos/reais.txt`).
5. Em cada parte, erros introduzidos de propósito numa cópia, que os testes têm de apanhar.
6. Verificação independente no fim de cada parte (outro agente ou outra pessoa, cópia limpa), com o relatório guardado sem edições.
7. O que piorar diz-se em primeiro lugar.

**Ciclo:** implementar, correr tudo, corrigir a causa de forma geral, repetir até verde. Uma correção que estrague outro teste não é aceite. Falhas externas temporárias: esperar e repetir.

**Critérios de verde:** voz-essencial a zero (perdidos, a mais sem aviso, inventados, trocados sem aviso), regressão e `reais.txt` a 100%, ponta a ponta a 100%, testes antigos a passar, dicionários sem falhas, dados antigos sem perdas, workflows verdes, horas a amarelo nas conversas longas abaixo de 30%.

## 6. Estado a 27/12/2026

**Ponto da situação (o primeiro sítio a ler se o trabalho foi interrompido)**

- **Feito:** 104 no live (v125). 105 nos testes, `main` em `c65c666`, APK v211, confirmada pelo dono. `ccr-live-105` em `cdb0375`, com «Verificar tudo» verde [52014177765](https://github.com/lewaluigi/app-afonso/actions/runs/52014177765): só o dono publica.
- **106: não se publica em separado** (pedido do dono, 27/12). A 107 já a inclui. Fica guardada em `guarda-106`, `089e4368deb7bcd1043e41cb7594a8e3b26682ba`.
- **107, fechada:** ramo `guarda-107`, commit a publicar `879e3e5f2c5b423f95b6533829279f46c754f7ab`. Os commits seguintes do ramo só têm documentos. «Verificar tudo»: [52110984823](https://github.com/lewaluigi/app-afonso/actions/runs/52110984823), verde nas 13 zonas. Emulador à mão, com a página 105: [52114242673](https://github.com/lewaluigi/app-afonso/actions/runs/52114242673), verde, 72 de 74 (2 não se podem verificar neste Android). Verificador: `cefa175` aprovado (`107-verificacao-independente-3.md`); o que mudou depois: aprovado em `879e3e5` (`107-verificacao-independente-5.md`). Atualização direta da 105 para a 107 com cronómetros a contar, provada no navegador e no Android. Pedido em `docs/107-PEDIDO.md`, relatório em `docs/relatorios/107-MANHA.md`, decisões em `docs/relatorios/DECISOES-107.md`.
- **A meio, a 108, no ramo `guarda-108`:** pedido em `docs/108-PEDIDO.md`, contrato em `docs/108-CONTRATO.md`, o que já existia em `docs/108-JA-EXISTE.md`, decisões em `docs/relatorios/DECISOES-108.md`. Feito: esqueleto com os ficheiros novos (`partilha.js`, `saude.js`, `turno.js`, `folha.js`), ainda vazios. Já juntas: Ensaios (as cenas à espera das outras partes estão em `tests/assistente/t108-dois.test.js` e `t108-versoes.test.js`) e Família (E, F, G), com os quatro ensaios dela verdes na junção; falta-lhe a voz, por isso `tests/voz/acoes/lista.js` está vermelho até ao ponto 32. Em curso, cada parte na sua cópia: Entrada (A, B), Saúde (D, H, I), Voz (primeiro a regra da quantidade sem nome, num commit separado que possa ir para a 107, ramo local `correcao-107-quantidade`; depois o ponto 37) e Ensaios (30, 34 a 36). Por fazer: C, J, a voz dos pontos novos (32), juntar tudo, as quatro histórias e o verificador.
- **107, correção autorizada (27/12):** leite e medicamento, num só commit sobre `8fda523`, no ramo local `correcao-107-quantidade`. Quando estiver pronta: verificador independente, juntar ao `guarda-107`, «Verificar tudo» e emulador nesse commit, e só com tudo verde passa a candidata. Até lá, e como reserva depois, vale `879e3e5`. No `guarda-108` entra o mesmo commit, por junção ou `cherry-pick`. Pedido em `docs/108-PEDIDO.md`, última secção.
- **Próximo comando da 108:** juntar cada ramo `t108-<parte>` ao `guarda-108` à medida que acaba (faltam Entrada, Saúde e Voz), e a cada junção `node tools/verificar.js --zona <zonas tocadas>`. Se as cópias se perderam, recomeçar as partes a partir do contrato.
- **Nenhum push para o `main`, nem para os testes, até ordem nova do dono (27/12).** Ele decidiu não publicar a 105 por agora. O `guarda-107` já leva a 105 em `web/` e punha-a também no live.
- **Próximo comando:** nenhum que publique. Quando o dono der a ordem: ele publica a 105 (`git push origin cdb0375b04bd421a6abd2690a16d5035c6af3cbf:main`), confirma-se com `git fetch origin main && git grep "APP_VER *=" origin/main -- web` que é a 105, e só então `git push origin 879e3e5f2c5b423f95b6533829279f46c754f7ab:refs/heads/main`. Depois confirmar que o site é igual ao commit, que há um `afonso-beta.apk` novo nos Releases, que a cópia do Android está desligada e que a atualização chega.
- **Nunca publicar a 106 ou a 107 antes da 105 estar no live:** o `apk.yml` destes ramos é o da 105 e é diferente do que está hoje no `main`; o push arrancava o APK do live. Com a 105 no live, `git diff --stat cdb0375 <commit> -- .github/workflows/apk.yml web` sai vazio e só os testes arrancam (confirmado a 27/12). O microfone do widget está em `android-src/`, que os dois APK usam: entra no `afonso.apk` da próxima vez que o live for construído depois da 107.
- **Falhas por explicar:** nenhuma. A de `atualizar-live` tem causa provável, o T-105a da 104, em `f-publicacao-0aa9541.md`, secção 7.
- **108:** o que conta é `docs/108-PEDIDO.md`, que substitui a lista anterior. Do que a 107 deixou, entram pelo ponto 37: o tempo da primeira pergunta (decisão 22), a rapidez a perceber muitas frases (E-1), as frases mal percebidas (N-3, N-4, R-1 a R-5), e nos ensaios I-1 e E-2 (esperar 1,5 s pelas animações em vez de 3 s), em `107-verificacao-independente-2.md` a `-5.md`. Ficam para depois: arrumação do código, documentos de arquitetura, as duas skills e «há 120h 20m» em dias.

**Antes disto (24/12)**

- **Equipa (24/12):** quem junta e faz push é um só; em cópias próprias estão o convite da família (aviso e «Copiar código», para a 103 se estiver pronto a tempo), a 104 e a seguir a 106. 105 e 107 só depois da 104 fechada.
- **103 corrigida, publicada nos testes (24/12):** commit `9c4784384b05cc7be4cc47e055ac99b4b68f5ca7` no `main`, com a rede de segurança dos medicamentos (T-103t, `web-beta/rede.js`) e o aviso do convite da família. «Verificar tudo» verde [51493956262](https://github.com/lewaluigi/app-afonso/actions/runs/51493956262); verificador independente: aprovada (`d-verificador-rede-5.md`); APK e emulador [51497528395](https://github.com/lewaluigi/app-afonso/actions/runs/51497528395). O dono autorizou só este push para o `main`.
- **103 fechada (24/12):** `main` em `3c1b154f0a9fcbdc80c59c25b6aff764d5416123` (T-103v: a dose nunca vem preenchida). «Verificar tudo» verde [51567532064](https://github.com/lewaluigi/app-afonso/actions/runs/51567532064), verificador: aprovada (`d-verificador-rede-7.md`), APK v206 nos Releases [51582319113](https://github.com/lewaluigi/app-afonso/actions/runs/51582319113). O dono mandou não lhe mexer mais, nem ao `ccr-live-103`, e não fazer push para o `main` até dizer que a 103 está no live, o que disse em 24/12.
- **103 no live (24/12, com o sim do dono):** `main` em `e7f13cd`, `afonso.apk` v123, com «Verificar tudo» verde [51582429795](https://github.com/lewaluigi/app-afonso/actions/runs/51582429795). O `ccr-live-103` está no mesmo commit. O `main` já está junto ao `prep-104`.
- **Emulador API 23 na publicação do live, explicado:** na execução [51604658168](https://github.com/lewaluigi/app-afonso/actions/runs/51604658168) falhou à primeira, porque o Android do emulador reiniciou 8 s depois de abrir a app, e passou à segunda. A causa é do Android 6, que cifra o disco no primeiro arranque e reinicia os serviços no fim; a app não falhou. O ensaio passa a esperar: `docs/relatorios/e-emulador-api23.md`. O `main` só recebe a correção com a 104.
- **Passa para a 104:** a resposta a «quantos ml de brufen posso dar?» (hoje fala de fórmula), a lista completa do verificador da 104, o `defer` no arranque, a mesma regra da dose e o alarme da lixívia nas cinco línguas.
- **A seguir na 104 (agente em cópia própria):** juntar `9c47843`, fechar a versão, «Ler QR» dentro da app e «Abrir na app» na página do convite (`d-convite.md`). A 106 está pronta em `67b1d74`, à espera da 104; o que muda noutros ficheiros está em `106-para-juntar.md`.
- **Feito:** 102 no live (`web/`, congelado). A primeira 103 saiu nos testes no commit `f72eac4f21c4c06f2ab9be188245954769aac5d5`: «Verificar tudo» [51345831415](https://github.com/lewaluigi/app-afonso/actions/runs/51345831415), APK e emulador [51352642642](https://github.com/lewaluigi/app-afonso/actions/runs/51352642642) (65 de 65), `afonso-beta.apk` v201 de 23/12, 14:52 UTC. Dados aprovados em `d-verificador-7.md`, doses em `d-verificador-doses-13.md`.
- **Etiqueta por criar:** a sessão não tem autorização para enviar etiquetas (erro 403). O dono, ou uma sessão que possa, corre `git tag -a pronta-103 3c1b154f0a9fcbdc80c59c25b6aff764d5416123 -m "103 pronta"` e `git push origin pronta-103`. Até lá, publica-se a partir desse commit, nunca do topo do ramo.
- **Prova da publicação da 103:** `docs/relatorios/d-prova-publicacao-103.txt`. Publicar a partir desse commit não leva nada das versões seguintes.
- **A meio:** 104, no ramo `prep-104`. Já tem a 103 junta (`3c1b154`: a dose de um medicamento nunca vem preenchida) e a lista do verificador que a reprovou (T-104x, em `e-lista-verificador-104x.md`) e a do verificador da 103 (`e-lista-verificador-103-7.md`: «papá» é quem deu e nunca comida) e a revisão antes do verificador (`e-revisao-104y.md`), por cima do trabalho da própria 104 (sexto verificador em `e-verificador-104-6.md`). Corrigir e apagar por texto: a app mostra os registos e a pessoa abre o certo (`scDirect` em `corrigir.js`; não ligar sem nova verificação). A 104 fecha com zero medicamentos gravados sem confirmação, zero registos perdidos sem aviso, nenhum erro perigoso novo em relação à 103, «Verificar tudo» verde no commit final e um último verificador com frases novas. As outras falhas de interpretação estão listadas em `docs/relatorios/e-passa-para-105.md`.
- **Doses no live:** a 103 pede sempre confirmação da dose. Os defeitos da 102 (por exemplo, «1,25 ml» a ficar «25 ml») deixam de se aplicar a quem atualizar.
- **Decisões do dono para a 104 (24/12, T-104z):** botão «Ouvi» também ao lado de outras ações, aviso de perigo nas quedas e nos engasgos da conversa contínua, e centro antivenenos só em Portugal. Feito e em prova: `docs/relatorios/e-decisoes-104z.md`. O dono autoriza publicar a 104 nos testes com «Verificar tudo» verde e o verificador a aprovar nesse commit.
- **Pesos em gramas e medidas impossíveis (24/12, T-104p):** erro real da 103, pedido do dono para a 104. A app pergunta «Querias dizer 2,715 kg?» em todas as entradas, os registos antigos ficam como estão, com um aviso, e um valor impossível não entra no gráfico nem no PDF. Regras e prova: `docs/relatorios/e-medidas.md`.
- **Oitava verificação (`e-verificador-104-8.md`):** reprovou `be58f14` por dois perigos seguidos ficarem só um na nota (B3) e por dois sinais graves perdidos (B4). Corrigidos junto com as medidas; falta o mesmo verificador confirmar no commit novo.
- **Nona verificação (`e-verificador-104-9.md`):** B3 e B4 confirmados; reprovou `85ccd1e` por três falhas nas medidas (V1 a V3), já corrigidas no commit seguinte. O mesmo verificador confirma só essas e o que mudou. A décima (`e-verificador-104-10.md`) confirmou-as e reprovou `1da5986` por juntar peso em libras e biberão em onças (V4), também já corrigido.
- **104 fechada nos testes (25/12):** `main` em `4f6e1c397bc3ef125da83e2ee0e1899f34d78503`, `afonso-beta.apk` v208, live intacto (103, `afonso.apk` v123). «Verificar tudo» verde [51683334751](https://github.com/lewaluigi/app-afonso/actions/runs/51683334751), verificador: aprovada (`e-verificador-104-12.md` e `e-verificador-104-13.md`), emulador API 36 verde na execução [51686270052](https://github.com/lewaluigi/app-afonso/actions/runs/51686270052). Não testada em telemóvel real. O live só com o sim do dono.
- **Falhas explicadas no caminho:** o emulador do `1b614f6` (defeito do ensaio do convite, corrigido) e a primeira tentativa do `4f6e1c3` (atualização automática presa, `e-atualizacao-presa.md`: existe também na 103, fica para a 105; a causa dentro do Chromium não ficou provada).
- **Mexer em `tests/emulador/` ou no `emulador.yml`:** correr antes do push `TRABALHOS=4 python3 docs/relatorios/c-erros-de-proposito.py docs/relatorios/c-mutacoes-atual.txt`, com tudo guardado num commit.
- **O APK só sai com a página deste commit (26/12, pedido do dono):** ao publicar, o emulador compara os ficheiros que a página está mesmo a correr com os do commit (`tests/emulador/pagina.js`), e não só o `APP_VER`. Antes disso, `espera-site.sh` espera até 25 minutos pelo site deste commit. Se o site não sair, a mensagem é «O site não saiu», e não uma falha da app.
- **Emulador que não arranca em três tentativas:** bloqueia o APK, em qualquer dos Android. Diz-se ao dono, e é ele que decide se se repete ou se sai sem ele. Nunca se decide sozinho, nem se volta a lançar a publicação sem o sim dele.
- **105 publicada nos testes (26/12):** `main` em `c65c66672eb6a44af6108797b4d634076c063116`, `afonso-beta.apk` v211. «Verificar tudo» verde [51958248348](https://github.com/lewaluigi/app-afonso/actions/runs/51958248348), site [51963599126](https://github.com/lewaluigi/app-afonso/actions/runs/51963599126), APK e emulador com a página 105 [51963599093](https://github.com/lewaluigi/app-afonso/actions/runs/51963599093). O live continua na 104 (`afonso.apk` v125) e só muda com o sim do dono. A regra da página do commit está só no `guarda-105`, para o próximo push.
- **105, a publicação nos testes parou (26/12, T-105z):** `0aa9541` está no `main` com «Verificar tudo» verde, mas nada saiu: um ensaio incompatível com o live e o emulador com o disco cheio (`f-publicacao-0aa9541.md`). Só mudaram ensaios. Por explicar: o que fechou a página no emulador às 07:45:41; o ensaio passa a guardar essa prova. Próximo passo: «Verificar tudo» no `prep-105` e, com ele verde, o emulador à mão (`emulador.yml`) antes de publicar.
- **105, recargas e arranque (26/12, T-105w a T-105y):** a app recarrega-se três vezes no máximo em dez minutos, numa conta (`halfT`) que os ficheiros antigos não apagam; sem rede e com a versão nova já descarregada, abre com ela; pede os ficheiros juntamente com a página e instala-se com prioridade baixa; o guia prepara cada texto quando é pedido. Ensaios: `salvar2/recarga.js`, `corte.js`, `arranque.js`, `guia-textos.test.js`. Junta o `main` (`2bc2f4d`). Sem rede e com ficheiros misturados, sem a versão nova descarregada, a app não abre: diz que os registos estão guardados (igual na 104). Verificador: aprovado (`f-verificador-105-8.md`). Para a versão seguinte: fechar a app no meio da recuperação e abri-la sem rede dá a página de erro do browser (L1, igual na 104); um ensaio para a demonstração não fazer cópias internas (L3, hoje só no guião do verificador); casos inventados L4 a L6.
- **105, recuperação que parava (26/12, T-105v):** ao recuperar de uma atualização a meio, a recarga podia perder-se na troca do service worker, também na 104. Corrigido no `halfUp` (`app.js` e `i18n.js`); números em `f-falhas-51794754134.md`. Verificador: aprovado (`f-verificador-105-7.md`). Para a versão seguinte: sem service worker e com a página a demorar mais de 10 s, os novos pedidos atrasam a abertura (A1); se o service worker nunca responder, fica a frase sem botão (A2 e A3); página de erro do browser se a rede cair no instante da recarga (A4); ciclo de recargas só com um servidor que dê sempre ficheiros misturados (A5).
- **105, atualização cortada a meio (25/12, T-105u):** com o `app.js` da versão anterior e o resto novo, a app podia ficar em branco (defeito do T-105s, apanhado pela zona `atualizacao`). Corrigido; `docs/relatorios/f-nomes-entre-ficheiros.js` mostra os nomes novos usados entre ficheiros, e as misturas passam a incluir a 104. O verificador aprovou o `d7a6997`.
- **105, o que o verificador apanhou no `60cc5a5` (25/12, T-105t):** uma marca certa que mudava depois de uma perda em parte, uma família certa que parava e um convite que não a punha a andar. Corrigidos; o resto da lista está no fim de `docs/relatorios/f-marcas.md`. O verificador aprovou o `064251b` (`f-verificador-105-5.md`). Próximo passo: um só push para `prep-105` e um só «Verificar tudo».
- **105, família herdada e lugar que perdeu tudo (25/12, T-105s):** as zonas apanharam um defeito do `903c40a` (as cópias de um lugar que perdeu tudo não se propunham), já corrigido; uma família feita na 103 ou na 104 numa janela atrasada para a sincronização e a app pergunta. A passagem de registos e de família nessa janela já existe na 103 do live. Limites em «O que não está garantido», `docs/relatorios/f-marcas.md`; falhas das zonas e tempos de arranque em `f-falhas-51794754134.md`. O `903c40a` está guardado no ramo `guarda-105`, que não lança workflows.
- **105, bebé novo no lugar de outro (25/12, T-105q e T-105r):** um bebé novo nunca herda marcas, cópias nem diário de quem esteve no mesmo lugar; as marcas erradas da 103 e da 104 são separadas ao abrir, sem apagar nada; «Faltam registos» diz o bebé e as datas. Prova em `docs/relatorios/f-marcas.md`. Falta: zonas todas nas condições do GitHub, verificador, um só push e um só «Verificar tudo». Só se publica nos testes depois de o dono dizer que a 104 está no live.
- **105, a meio (25/12), no `prep-105`:** a 104 está junta, as falhas da junção corrigidas (`f-fecho-105.md`, `f-resultados-mudados.md`). Falta: o verificador confirmar e «Verificar tudo» verde.
- **105, primeira verificação (25/12, `f-verificador-105-1.md`):** reprovou `e217013` por quatro pontos, todos corrigidos juntos (`f-correcoes-105-1.md`): medicamento negado que aparecia como toma (T-105i, agora também em en, es, fr e pt-BR), nome do medicamento de outra pessoa na toma do bebé (T-105j), registos calados com a conversa (T-105k) e frase ditada na caixa negra (T-105l). A segunda ronda (`f-verificador-105-2.md`) confirmou três e reprovou `3640793` por «não tomou hoje o antibiótico» e por «tomou às oito e não tomou às duas» (T-105m), já corrigidos. A terceira ronda (`f-verificador-105-3.md`) **aprovou** `67c433c`. As decisões do dono de 25/12 (T-105n e antivenenos) entraram depois, no `2e19a15`, e não passaram pelo verificador. A primeira execução de «Verificar tudo» com elas ([51787380031](https://github.com/lewaluigi/app-afonso/actions/runs/51787380031), `ad465c2`) falhou por três causas, todas explicadas e corrigidas: `f-falhas-51787380031.md`. A segunda (51794754134, `06233ed`) falhou por outras três: uma corrida no teste `juntar-3`, o ecrã preso a preparar as regras do falado (defeito da 105, T-105p) e a letra do GitHub: `f-falhas-51794754134.md`. A repetição mostrou ainda uma mistura rara entre um bebé removido e um novo, que vem da 103 (T-105q, corrigida só na 105). Para imitar o GitHub: `taskset -c 0,1`, `--trabalhos 4` e a letra DejaVu Sans por `FONTCONFIG_FILE`. Lista para a versão seguinte: secção «Lista» desse relatório, a começar pelos negados ainda propostos como toma (iguais na 104, nunca gravados sem confirmar).
- **Decisões do dono (25/12):** 1) a febre do irmão abre primeiro a ajuda, com a mamada à vista e um aviso se ficar por guardar (T-105n, `aviso-registo.test.js`, 5 línguas); 2) antivenenos também de Espanha, Estados Unidos e Brasil, lidos pelo dono nas páginas oficiais (`f-antivenenos.md`); 3) **a 105 só se publica nos testes depois de o dono dizer que a 104 está no live**; falhas novas que não sejam perda de registos, medicamento gravado sem confirmação, privacidade ou app que não abre vão para a lista.
- **104 preparada para o live (25/12), por publicar:** ramo `ccr-live-104` em `abbb8266b81a19d70c743ac21f3bcc4935d50737`, feito a partir do `4f6e1c3` com `publicar.sh`, sem nada da 105. «Verificar tudo»: execução [51781270096](https://github.com/lewaluigi/app-afonso/actions/runs/51781270096). O push desse ramo só arrancou essa execução; o `apk.yml` só arranca com push para o `main` ou à mão. Publicar é `git push origin abbb8266b81a19d70c743ac21f3bcc4935d50737:main`, só com o sim do dono nesse momento.
- **APK do live, corrigido no modelo (T-105g):** `docs/live/apk.yml` só arranca com o próprio ficheiro, que o `publicar.sh` muda sempre. Só vale depois da próxima publicação no live. Até lá mantém-se o aviso em baixo.
- **A seguir:** 106 (só `graficos.js` e `app.css`). Etiqueta `pronta-104` no `4f6e1c3`, a criar pelo dono.
- **Por corrigir na 105, o APK do live:** um push para o `main` com ficheiros em `android-src-proximo/` ou `android-src-testes/` arranca também o `apk.yml`, que publica o `afonso.apk`. A 24/12 a execução 51676547002 foi cancelada antes de publicar (o live ficou na v123). Até estar corrigido, ver sempre as execuções do `main` depois de publicar nos testes. Mudar o próprio `apk.yml` também o arranca: só com o sim do dono.
- **Próximo comando:** `gh api -X POST repos/lewaluigi/app-afonso/actions/workflows/verificar.yml/dispatches -f ref=prep-105`, depois de o verificador aprovar. Sem push para o `main`.
- **Live congelado na 103:** não alterar `web/` nos ramos de trabalho, não correr `publicar.sh` neles. O live só muda com o sim do dono.
- **O endereço não muda:** a app fica no GitHub Pages, sem domínio próprio, em https://lewaluigi.github.io/app-afonso/ (testes em `beta/`). Não se muda o nome do utilizador, do repositório nem das pastas, porque os registos dos telemóveis estão presos a este endereço. A verificação que o garante está na 107.
- **Ramos com trabalho por juntar, por esta ordem:** `prep-104`, `prep-105` (já com a 104 corrigida), `prep-106` e `prep-107` (ainda sem as últimas correções da 104). Cada um recebe o anterior quando este estiver fechado.
- **Falhas por explicar:** nenhuma. A de `dados-atualizar-partida` (51612416298, ecrã vazio 5,7 s com a rede lenta) era da app e está corrigida: há uma frase no ecrã enquanto abre. A de `dados-voltar` (51469224430) era do teste, logo depois da meia-noite. As já explicadas estão em `docs/relatorios/d-RELATORIO.md`.

**Plugins (24/12):** Superpowers e Frontend Design não estavam instalados na sessão; segue-se sem eles. Se vierem a estar: do primeiro só systematic-debugging, test-driven-development e verification-before-completion; o segundo só na 106 (gráficos, Hoje e resumos). O PLANO-DESIGN e as regras deste documento mandam sobre qualquer plugin.

**Pedido em curso:** versões 102 a 107, uma de cada vez. «Publicada nos testes e verde» chega para passar à seguinte. Os achados T-01 a T-25 estão em `docs/auditoria/TRIAGEM.md` e o desenho em `docs/auditoria/PLANO-DESIGN.md`.

| Versão | O quê | Estado |
|---|---|---|
| 102 | Conta Google sem substituição silenciosa, porta da publicação, cabeçalho que tremia, live | **Publicada em 22/12.** Testes `4472909` (APK v196), live `81bf9bf` (APK v122). Prova: `docs/relatorios/a-RELATORIO.md`, secção 4v |
| 103 | Dados seguros e só no telemóvel | **No live em 24/12** (`e7f13cd`, APK v123); nos testes em `3c1b154`, APK v206. Prova: `docs/relatorios/d-RELATORIO.md` |
| 104 | Números, PDF e assistente (T-02 a T-25) | **No live** (`abbb826`, APK v125). Prova: `docs/relatorios/e-RELATORIO.md` |
| 105 | Caixa negra e voz em pt-PT | **Publicada nos testes em 26/12** (`c65c666`, APK v211). O live está preparado no ramo `ccr-live-105` (`cdb0375`) e só sai com o sim do dono |
| 106 | Design e gráficos | Incluída na 107. Não se publica em separado |
| 107 | **Primeiro (pedido de 26/12): os três casos raros de perda na sincronização**, cada um com um teste que falha antes da correção: 1) repor uma cópia com alterações por enviar no outro telemóvel; 2) mudar um registo desligado da família e voltar a entrar; 3) dois telemóveis a mudar campos diferentes do mesmo medicamento. Depois: arquitetura, guias e `tools/verificar.js`. Pedido de 24/12: duas skills de projeto em `.claude/skills/`, `erro-real` e `publicar`, com 60 linhas no máximo, que apontam para os documentos; a prova é um agente novo resolver um erro inventado numa cópia e dizer o que falta para publicar, sem publicar. Só depois de fechadas a 104, a 105 e a 106 | Em preparação |

**Como a 103 guarda os dados** (`web-beta/salvar.js`):

- Cópias internas em IndexedDB (`bebe-interno-…`), por bebé: diárias, antes de atualizar, antes de importar ou repor. Uma cópia vazia ou estragada nunca toma o lugar de uma boa.
- Diário das últimas mudanças em IndexedDB (`bebe-agora-…`): o localStorage só chega ao disco segundos depois (até um minuto, com várias escritas seguidas), por isso cada `put()` passa também por `jrPut()`. Ao abrir, `jrApply()` repõe o que faltar, só no bebé certo e só com o resto intacto. Cada abertura numera as suas mudanças e `jrs` guarda, por abertura, a última que ficou nos registos. O que ainda não está nos registos espera até 30 dias; o resto sai ao fim de 6 horas.
- Arranque: dados em falta ou estragados ficam guardados à parte (`svBoot`) antes de qualquer escrita, e a app propõe recuperar.
- Apagar é `put({...r, x: 1})`; o apagado fica 30 dias em «Apagados recentemente».
- Cópia automática do Android para a Google: desligada a partir da 103; `tools/ver-copia-android.sh` confirma-o no APK final.
- Num ensaio que mexe no localStorage e pára a app, é preciso esperar pelo disco antes de a parar.

**Não está garantido, por ordem de importância:** três casos raros de perda na sincronização (repor uma cópia com alterações por enviar no outro telemóvel; mudar um registo desligado da família e voltar a entrar; dois telemóveis a mudar campos diferentes do mesmo medicamento) e a conta Google escrita por dois telemóveis no mesmo instante. Os detalhes estão em `a-RELATORIO.md`.

**Voz:** nas conversas longas ainda há registos perdidos (cerca de 0,2%) e horas a amarelo perto de 27 a 29% (`docs/ESTADO-VOZ.md`). É trabalho da 105.

**Falhas «instáveis» já explicadas:** antes de repetir uma execução, vê a secção 4v do relatório. As três de 22/12 tinham causa (hora da máquina, cabeçalho a tremer, medição antes de chegarem os avisos entre janelas), e duas delas escondiam defeitos da app.

## 7. O que só o dono faz

- Testar no Pixel (é um Pixel 6 Pro, sem Gemini Nano) e trazer as transcrições reais.
- Correr SQL no Supabase.
- Preencher responsável e contacto na privacidade.
- Consola da Google (utilizadores de teste ou publicação do ecrã de consentimento).
- Play Store: está parada por decisão do dono. Não mexer na chave de assinatura.
