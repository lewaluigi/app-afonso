# Passagem de trabalho (handover)

Atualizado a 23/12/2026. Este documento é o ponto de partida para quem continua o trabalho na app, pessoa ou agente de IA. Lê-o inteiro antes de mexer em código, e depois `CONTRIBUTING.md` e `docs/ESTADO-VOZ.md`.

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
- **O endereço não muda:** a app fica no GitHub Pages, sem domínio próprio, em https://lewaluigi.github.io/app-afonso/ (testes em `beta/`). Não se muda o nome do utilizador, do repositório nem das pastas do site, porque os registos dos telemóveis estão presos a este endereço. Também não se torna o repositório privado nem se desliga o Pages. `node tools/regras.js --so endereco` falha se o endereço mudar no APK ou nos workflows. Pormenores em [ARQUITETURA.md](ARQUITETURA.md), «O endereço não muda».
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

**Antes de mexer:** [ARQUITETURA.md](ARQUITETURA.md) (módulos, invariantes e zonas sensíveis), [DESIGN.md](DESIGN.md) (aspeto e tom), [MAPA-DE-TESTES.md](MAPA-DE-TESTES.md) (que teste protege o quê) e [ERROS.md](ERROS.md) (códigos da caixa negra). A lista curta «antes de mexer em X, lê Y e corre Z» está no [CONTRIBUTING.md](../CONTRIBUTING.md).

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

## 6. Estado a 23/12/2026

**Ponto da situação (o primeiro sítio a ler se o trabalho foi interrompido)**

- **Feito:** 102 no live. 103 no repositório e no ramo de trabalho (o código da 103 está em `web-beta/`; o `web/` continua na 102).
- **A meio:** a 103 nos testes. A primeira publicação (`7a8d2c2`) pôs o site, mas o emulador falhou e por isso não saiu APK. O ensaio parava a app antes de o WebView escrever no disco; a mesma causa fazia perder um registo feito mesmo antes de a app ser morta, em todas as versões. Está corrigida (T-103m, `tests/assistente/salvar2/morta.js`).
- **Próximo comando:** ver «Verificar tudo» do último commit de `ccr-19acc4e3-t9x3ul`; se estiver verde, `git push origin <esse commit>:main`, esperar pelo emulador e confirmar o `afonso-beta.apk` com data nova; depois a etiqueta `pronta-103`.
- **Live congelado na 102:** não alterar `web/`, não correr `publicar.sh`. O dono testa a 103 no Pixel e só depois autoriza. Uma versão pronta leva uma etiqueta `pronta-10x`, para poder ir ao live sozinha.
- **Ramos com trabalho por juntar:** `prep-104-numeros` (períodos, PDF, perguntas), `prep-104-assistente` (compreensão dos registos), `prep-105` (caixa negra e voz, já com a 103), `prep-106` (gráficos, ainda sem a 103 final), `prep-107` (guias e regras do código, ainda sem a 103 final).
- **Falhas por explicar:** nenhuma. As duas de 23/12 (`voz` e `facil`) estão explicadas em `docs/relatorios/d-RELATORIO.md`.

**Pedido em curso:** versões 102 a 107, uma de cada vez. «Publicada nos testes e verde» chega para passar à seguinte. Os achados T-01 a T-25 estão em `docs/auditoria/TRIAGEM.md` e o desenho em `docs/auditoria/PLANO-DESIGN.md`.

| Versão | O quê | Estado |
|---|---|---|
| 102 | Conta Google sem substituição silenciosa, porta da publicação, cabeçalho que tremia, live | **Publicada em 22/12.** Testes `4472909` (APK v196), live `81bf9bf` (APK v122). Prova: `docs/relatorios/a-RELATORIO.md`, secção 4v |
| 103 | Dados seguros e só no telemóvel | **A publicar nos testes.** Prova: `docs/relatorios/d-RELATORIO.md` |
| 104 | Números, PDF e assistente (T-02 a T-25) | Em preparação |
| 105 | Caixa negra e voz em pt-PT | Em preparação |
| 106 | Design e gráficos | Em preparação |
| 107 | Arquitetura, guias e `tools/verificar.js` | Em preparação |

**Como a 103 guarda os dados** (`web-beta/salvar.js`):

- Cópias internas em IndexedDB (`bebe-interno-…`), por bebé: diárias, antes de atualizar, antes de importar ou repor. Uma cópia vazia ou estragada nunca toma o lugar de uma boa.
- Diário das últimas mudanças em IndexedDB (`bebe-agora-…`): o localStorage só chega ao disco segundos depois (até um minuto, com várias escritas seguidas), por isso cada `put()` passa também por `jrPut()`. Ao abrir, `jrApply()` repõe o que faltar, só no bebé certo e só com o resto intacto.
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
