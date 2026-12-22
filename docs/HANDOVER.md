# Passagem de trabalho (handover)

Atualizado a 22/12/2026. Este documento é o ponto de partida para quem continua o trabalho na app, pessoa ou agente de IA. Lê-o inteiro antes de mexer em código, e depois `CONTRIBUTING.md` e `docs/ESTADO-VOZ.md`.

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

## 6. Estado a 22/12/2026

**Pedido em curso:** versões 102 a 107, uma de cada vez. Cada uma só começa com a anterior publicada e verde. Os achados T-01 a T-25 estão em `docs/auditoria/TRIAGEM.md` e o desenho em `docs/auditoria/PLANO-DESIGN.md`.

| Versão | O quê | Estado |
|---|---|---|
| 102 | Conta Google sem substituição silenciosa, porta da publicação, cabeçalho que tremia, live | **Publicada em 22/12.** Testes `4472909` (APK v196), live `81bf9bf` (APK v122). Prova: `docs/relatorios/a-RELATORIO.md`, secção 4v |
| 103 | Dados seguros e só no telemóvel | **Em curso** |
| 104 | Números, PDF e assistente (T-02 a T-25) | Por fazer |
| 105 | Caixa negra e voz em pt-PT | Por fazer |
| 106 | Design e gráficos | Por fazer |
| 107 | Arquitetura, guias e `tools/verificar.js` | Por fazer |

**Notas para a 103** (nada disto está no repositório ainda):

- Cópias internas em IndexedDB, num ficheiro próprio (`web-beta/salvar.js`), por bebé: diárias, antes de atualizar, antes de importar ou repor. Nunca gravar uma cópia vazia ou estragada por cima de uma boa; com o telemóvel cheio, sai a mais antiga e avisa-se.
- Arranque: `load()` em `app.js` lê JSON estragado como lista vazia e depois grava por cima. É preciso guardar primeiro o que lá está, tal como está, e bloquear a gravação até isso acontecer.
- Apagar é `put({...r, x: 1})` em `app.js`, em vários sítios (folha de edição, deslizar, Anular). «Apagados recentemente» tem de os apanhar todos.
- Cópia automática do Android para a Google: até à 102 o APK saía com `allowBackup=true` (confirmado com aapt2 nos APK publicados). A partir da 103 os dois workflows desligam-na e `tools/ver-copia-android.sh` confirma-o no APK final.

**Não está garantido, por ordem de importância:** três casos raros de perda na sincronização (repor uma cópia com alterações por enviar no outro telemóvel; mudar um registo desligado da família e voltar a entrar; dois telemóveis a mudar campos diferentes do mesmo medicamento) e a conta Google escrita por dois telemóveis no mesmo instante. Os detalhes estão em `a-RELATORIO.md`.

**Voz:** nas conversas longas ainda há registos perdidos (cerca de 0,2%) e horas a amarelo perto de 27 a 29% (`docs/ESTADO-VOZ.md`). É trabalho da 105.

**Falhas «instáveis» já explicadas:** antes de repetir uma execução, vê a secção 4v do relatório. As três de 22/12 tinham causa (hora da máquina, cabeçalho a tremer, medição antes de chegarem os avisos entre janelas), e duas delas escondiam defeitos da app.

## 7. O que só o dono faz

- Testar no Pixel (é um Pixel 6 Pro, sem Gemini Nano) e trazer as transcrições reais.
- Correr SQL no Supabase.
- Preencher responsável e contacto na privacidade.
- Consola da Google (utilizadores de teste ou publicação do ecrã de consentimento).
- Play Store: está parada por decisão do dono. Não mexer na chave de assinatura.
