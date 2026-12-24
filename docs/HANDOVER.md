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

1. Alterar `web-beta/`, correr `node tools/verificar.js` e fazer push para o ramo de trabalho. Esperar por «Verificar tudo» verde nesse commit.
2. Testes: levar esse mesmo commit para o `main` (avanço simples, sem commit novo). Saem o site em `/beta/` e o `afonso-beta.apk`.
3. Live: `sh docs/live/publicar.sh` (iguala `web/` a `web-beta/`, põe o `apk.yml` do live e faz commit). Push para o ramo, esperar por verde, e levar esse mesmo commit para o `main`.
4. Confirmar os dois APK nos Releases (`afonso.apk` e `afonso-beta.apk`) e a versão em `extras.js` do site publicado.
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

## 6. Estado a 24/12/2026

**Ponto da situação (o primeiro sítio a ler se o trabalho foi interrompido)**

- **Equipa (24/12):** quem junta e faz push é um só; em cópias próprias estão o convite da família (aviso e «Copiar código», para a 103 se estiver pronto a tempo), a 104 e a seguir a 106. 105 e 107 só depois da 104 fechada.
- **103 corrigida, publicada nos testes (24/12):** commit `9c4784384b05cc7be4cc47e055ac99b4b68f5ca7` no `main`, com a rede de segurança dos medicamentos (T-103t, `web-beta/rede.js`) e o aviso do convite da família. «Verificar tudo» verde [51493956262](https://github.com/lewaluigi/app-afonso/actions/runs/51493956262); verificador independente: aprovada (`d-verificador-rede-5.md`); APK e emulador [51497528395](https://github.com/lewaluigi/app-afonso/actions/runs/51497528395). O dono autorizou só este push para o `main`.
- **Fechar a 103 (24/12, a fazer):** o dono não quis publicar o `a998118` e autorizou pushes para o `main`, só para os testes, até a 103 ficar fechada; cada um exige «Verificar tudo» verde e o verificador a aprovar nesse commit exato. A regra nova (T-103v): a dose nunca vem preenchida. O que se ouviu é o botão «Ouvi: 5 ml», ao lado de «Outra dose» e «Não sei a dose»; sem escolher não se grava, e com uma quantidade incompleta não há botão. Mãos livres não gravam medicamentos: a dose escolhe-se no ecrã.
- **Live por autorizar:** o `ccr-live-103` em `3b1be08` **não pode ir para o live**. É refeito, com `docs/live/publicar.sh`, a partir do commit final da 103 que ficar no `main`. O live só com o sim do dono, depois de testar no Pixel.
- **Próximo comando:** com o «Verificar tudo» verde e o verificador a aprovar, `git push origin <commit>:main`; confirmar o `afonso-beta.apk` nos Releases; refazer o `ccr-live-103`.
- **Passa para a 104:** a resposta a «quantos ml de brufen posso dar?» (hoje fala de fórmula), a lista completa do verificador da 104, o `defer` no arranque, a mesma regra da dose e o alarme da lixívia nas cinco línguas.
- **A seguir na 104 (agente em cópia própria):** juntar `9c47843`, fechar a versão, «Ler QR» dentro da app e «Abrir na app» na página do convite (`d-convite.md`). Não se publica nos testes antes de a 103 estar no live. A 106 está pronta em `67b1d74`, à espera da 104; o que muda noutros ficheiros está em `106-para-juntar.md`.
- **Feito:** 102 no live (`web/`, congelado). A primeira 103 saiu nos testes no commit `f72eac4f21c4c06f2ab9be188245954769aac5d5`: «Verificar tudo» [51345831415](https://github.com/lewaluigi/app-afonso/actions/runs/51345831415), APK e emulador [51352642642](https://github.com/lewaluigi/app-afonso/actions/runs/51352642642) (65 de 65), `afonso-beta.apk` v201 de 23/12, 14:52 UTC. Dados aprovados em `d-verificador-7.md`, doses em `d-verificador-doses-13.md`.
- **Etiqueta por criar:** a sessão não tem autorização para enviar etiquetas (erro 403). O dono, ou uma sessão que possa, corre `git tag -a pronta-103 9c4784384b05cc7be4cc47e055ac99b4b68f5ca7 -m "103 pronta"` e `git push origin pronta-103`. Até lá, publica-se a partir desse commit, nunca do topo do ramo.
- **Prova da publicação da 103:** `docs/relatorios/d-prova-publicacao-103.txt`. Publicar a partir desse commit não leva nada das versões seguintes.
- **A meio:** 104, no ramo `prep-104`. Já tem a 103 junta (`3c1b154`: a dose de um medicamento nunca vem preenchida) e a lista do verificador que a reprovou (T-104x, em `e-lista-verificador-104x.md`) e a do verificador da 103 (`e-lista-verificador-103-7.md`: «papá» é quem deu e nunca comida), por cima do trabalho da própria 104 (sexto verificador em `e-verificador-104-6.md`). Corrigir e apagar por texto: a app mostra os registos e a pessoa abre o certo (`scDirect` em `corrigir.js`; não ligar sem nova verificação). A 104 fecha com zero medicamentos gravados sem confirmação, zero registos perdidos sem aviso, nenhum erro perigoso novo em relação à 103, «Verificar tudo» verde no commit final e um último verificador com frases novas. As outras falhas de interpretação estão listadas em `docs/relatorios/e-passa-para-105.md`.
- **Doses no live:** na 102, «1,25 ml» pode ficar «25 ml», e em «vitamina D e brufen 3 ml» os 3 ml vão para a vitamina D. Em «Dei 4 ml de brufen às 17h, não 2,5 ml» a 102 grava 2,5 ml sem aviso; na 103 e na 104 a rede pede sempre confirmação. O live continua com estes defeitos até o dono autorizar a 103.
- **Próximo comando:** `gh api -X POST repos/lewaluigi/app-afonso/actions/workflows/verificar.yml/dispatches -f ref=prep-104`. Com ele verde e a 104 aprovada pelo verificador, juntar `prep-104` ao ramo de trabalho, esperar por «Verificar tudo» verde nesse commit e só então publicar nos testes.
- **Live congelado na 102:** não alterar `web/`, não correr `publicar.sh`. O dono testa a 103 no Pixel e só depois autoriza.
- **O endereço não muda:** a app fica no GitHub Pages, sem domínio próprio, em https://lewaluigi.github.io/app-afonso/ (testes em `beta/`). Não se muda o nome do utilizador, do repositório nem das pastas, porque os registos dos telemóveis estão presos a este endereço. A verificação que o garante está na 107.
- **Ramos com trabalho por juntar, por esta ordem:** `prep-104`, `prep-105` (já com a 104 corrigida), `prep-106` e `prep-107` (ainda sem as últimas correções da 104). Cada um recebe o anterior quando este estiver fechado.
- **Falhas por explicar:** nenhuma no GitHub. A de `dados-voltar` (51469224430) era do teste, logo depois da meia-noite. As já explicadas estão em `docs/relatorios/d-RELATORIO.md`.

**Pedido em curso:** versões 102 a 107, uma de cada vez. «Publicada nos testes e verde» chega para passar à seguinte. Os achados T-01 a T-25 estão em `docs/auditoria/TRIAGEM.md` e o desenho em `docs/auditoria/PLANO-DESIGN.md`.

| Versão | O quê | Estado |
|---|---|---|
| 102 | Conta Google sem substituição silenciosa, porta da publicação, cabeçalho que tremia, live | **Publicada em 22/12.** Testes `4472909` (APK v196), live `81bf9bf` (APK v122). Prova: `docs/relatorios/a-RELATORIO.md`, secção 4v |
| 103 | Dados seguros e só no telemóvel | **Publicada nos testes em 24/12** (`9c47843`, com a rede dos medicamentos e o convite). Falta o teste do dono no Pixel. Prova: `docs/relatorios/d-RELATORIO.md` |
| 104 | Números, PDF e assistente (T-02 a T-25) | Em preparação |
| 105 | Caixa negra e voz em pt-PT | Em preparação |
| 106 | Design e gráficos | Em preparação |
| 107 | Arquitetura, guias e `tools/verificar.js` | Em preparação |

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
