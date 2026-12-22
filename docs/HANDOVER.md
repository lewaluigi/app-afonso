# Passagem de trabalho (handover)

Atualizado a 21/12/2026. Este documento é o ponto de partida para quem continua o trabalho na app, pessoa ou agente de IA. Lê-o inteiro antes de mexer em código, e depois `CONTRIBUTING.md` e `docs/ESTADO-VOZ.md`.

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

**Antes de mexer:** [ARQUITETURA.md](ARQUITETURA.md) (módulos, invariantes e zonas sensíveis), [DESIGN.md](DESIGN.md) (aspeto e tom), [MAPA-DE-TESTES.md](MAPA-DE-TESTES.md) (que teste protege o quê) e [ERROS.md](ERROS.md) (códigos da caixa negra). A lista curta «antes de mexer em X, lê Y e corre Z» está no [CONTRIBUTING.md](../CONTRIBUTING.md).

## 4. Como se publica

1. Alterar `web-beta/`, correr `node tools/verificar.js --tudo`, publicar na versão de testes (push para `main`).
2. Quando tudo estiver verde: `web/` igual a `web-beta/`, `apk.yml` alinhado com `apk-beta.yml` (com os nomes do live), push.
3. Acompanhar os workflows até ao fim e confirmar os APK nos Releases (`afonso.apk` e `afonso-beta.apk`).
4. Testar a abertura dos dados das versões anteriores do live na nova (`tests/assistente/dados-live.test.js`).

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

## 6. Estado a 21/12/2026

**No ar:** live e versão de testes na **versão 101** (7/12). Servidor na versão 2 (compatível com a 101). Workflows diários verdes.

**Parado desde 16/12 (último commit `1bbd4fd`):**

- **A. Versão 102 por fazer.** Foi feita numa sessão anterior mas **nunca chegou ao repositório**. Refazer a partir de `docs/relatorios/p5-verificacao-independente.md`:
  1. Apagar, a partir da app, a conta criada pela recuperação com Google e os dados dela (a função `gaccount_del()` já existe no servidor; só pode ser chamada com sessão iniciada).
  2. Página de privacidade (`privacidade.html`): tirar "remover a app apaga tudo" e "os dados não identificam ninguém"; descrever com rigor o que fica no telemóvel, no servidor, na cópia de segurança e na ligação para o pediatra; deixar responsável e contacto marcados "POR PREENCHER".
  3. Repor a cópia de um bebé noutro bebé só com aviso claro (os dois nomes) e confirmação; o perfil do bebé atual não muda; registos nunca se misturam em silêncio. Ao remover um bebé, a chave das cópias dele sai com ele.
  4. O `SCHEMA_WANT` em `cloud.js` passa a 2; o diagnóstico do servidor real (`diagnostico-real.yml`) tem de dizer "versão 2, tudo pronto" antes de publicar no live.
- **B. Sincronização antiga por GitHub:** deixa de poder ser ligada por quem não a usa. Quem a tem ligada vê um aviso de que os registos vão sem cifra e um botão "Passar para a família cifrada" (cria a família, envia todos os registos, desliga o GitHub, sem perder nem duplicar nada).
- **C. Emulador (feito em 22/12):** a falha `Unable to connect to adb daemon on port: 5037` descrita aqui antes não era a causa: essa linha aparece em todas as execuções, também nas verdes, e as execuções vermelhas de 16/12 eram erros de propósito. O arranque tem agora três tentativas; um emulador que não arranca dá «Emulador indisponível» e não bloqueia, e só uma falha de teste da app bloqueia. Provas em `docs/relatorios/c-RELATORIO.md`.

**Problemas conhecidos (documentados em `ESTADO-VOZ.md`):** nas conversas longas ainda há registos perdidos (cerca de 0,2%) e valores trocados com aviso; horas a amarelo perto de 27–29%.

## 7. O que só o dono faz

- Testar no Pixel (é um Pixel 6 Pro, sem Gemini Nano) e trazer as transcrições reais.
- Correr SQL no Supabase.
- Preencher responsável e contacto na privacidade.
- Consola da Google (utilizadores de teste ou publicação do ecrã de consentimento).
- Play Store: está parada por decisão do dono. Não mexer na chave de assinatura.
