# Verificação independente da Parte 5 (versão 101)

Cópia limpa em `scratchpad/ver5`, commit `b770196` («Versão 101»). Nada foi enviado (sem push), nada foi corrido contra o Supabase real, não li nem criei chaves, não mexi em `android-src-testes` nem em `/home/user/app-afonso`. No fim, `git status` da cópia está limpo.

## Resumo

Os testes do autor passam todos aqui (51/51, 146/146, 109/109, 15/15). O workflow do AAB faz o que o autor diz. Os problemas estão sobretudo em três sítios:

- **o que a página de privacidade e as propostas da Play Console dizem**: há afirmações falsas e omissões, sobretudo sobre a conta Google, a eliminação de dados e a sincronização por GitHub, que ainda se pode ligar;
- **a cópia de segurança com vários bebés**: uma cópia pode ser reposta no bebé errado, e as cópias antigas (anteriores à 101) aparecem no primeiro bebé;
- **o `tests/play/verificar.py`, que é fraco**: deixou passar 5 dos meus 8 erros de propósito, e todos os 5 eram dele.

## 1. O que verifiquei e como

### 1.1 Workflow do AAB (`.github/workflows/aab-play.yml`)

- `python3 tools/gerar-aab.py` regenera um ficheiro **igual, byte a byte**, ao que está no repositório (`git status` sem alterações).
- `diff` entre o job `apk` do `apk.yml` e o job `aab` confirmado à mão. As únicas diferenças são:
  - o nome do job e o `needs` (sai);
  - a chave da cache;
  - o `AppUpdatePlugin` fica de fora (sem `registerPlugin`, o `.java` é apagado e há uma verificação com `grep -rq`);
  - as duas permissões de atualização ficam de fora;
  - o versionCode passa a ser 1000 + número da execução;
  - targetSdk e compileSdk vêm do input, aceite só se for 35 a 39;
  - `bundleRelease` em vez de `assembleRelease`;
  - um passo novo de verificação do bundle e o envio como artefacto (14 dias) em vez de publicar nos Releases.
- Só `workflow_dispatch`, com `target_sdk` = `'36'` por omissão, e `permissions: contents: read`. Não há `gh release` nem `GH_TOKEN`, e o único secret é `DEBUG_KEYSTORE_B64`. Não cria chaves (sem `keytool -genkey`).
- No fim verifica: o targetSdk, que as duas permissões não estão, a lista de componentes do manifesto, que não é `debuggable`, as classes da app no dex, que o `AppUpdatePlugin` não está, a assinatura (SHA-256 da chave dos secrets = SHA-256 do bundle) e o dono do certificado, com um aviso se for `CN=Android Debug`.
- Nenhuma classe de `android-src*` referencia o `AppUpdatePlugin`, a não ser o próprio ficheiro. Por isso, apagá-lo não parte a compilação.

### 1.2 Textos e capturas

- `python3 tools/textos-play.py`: pt-PT 14/73/1316, pt-BR 14/67/1336, en 27/59/1336, es 15/66/1369, fr 15/69/1494, todos dentro dos limites (30/80/4000).
- Regenerei a secção «Textos da ficha» do `docs/PLAY_STORE.md` a partir do script: sai igual à que lá está (sem diferenças).
- As 25 capturas existem, são PNG 1080 × 1920 (li o cabeçalho IHDR) e não há duas iguais (MD5). Vi algumas (en/5, fr/1, pt-BR/4): estão na língua certa.

### 1.3 Privacidade e segurança dos dados

Li `web-beta/privacidade.html` e comparei-a com `web-beta/cloud.js`, `backup.js`, `extras.js` (ligação para o pediatra, atualizações, localização, opinião), `app.js` (sincronização por GitHub), `ver.js`, `vosk.js`, `sw.js` e `supabase/schema.sql`. Procurei todos os `fetch(`, `navigator.share`, `geolocation` e URLs externos.

### 1.4 Correções das Partes 3 e 4

Li `web-beta/backup.js` inteiro, o `srvCheck` de `web-beta/cloud.js` e `schema_version()` em `supabase/schema.sql`.

## 2. O que corri

| Comando | Resultado |
|---|---|
| `python3 tests/play/verificar.py` | `Play Store: 51/51`, exit 0 |
| `python3 tools/textos-play.py` | 5 × OK, exit 0 |
| `python3 tools/gerar-aab.py` | ficheiro igual ao do repositório |
| `python3 -m http.server 8793 --bind 127.0.0.1` em `web-beta/` | servidor local |
| `node tests/assistente/copia.test.js http://127.0.0.1:8793/` | `146/146`, exit 0 (1 min 40 s) |
| `node tests/assistente/servidor.test.js http://127.0.0.1:8793/` | `109/109`, exit 0 (1 min 8 s) |
| `bash tests/servidor/esquema.sh /var/lib/postgresql/ver5tmp 5499` | `15/15`, exit 0 |

Postgres: o cluster do sistema (16/main) estava parado e só aceita autenticação `peer`. Criei um cluster descartável com `initdb -A trust`, na porta 5499, com o socket em `/var/lib/postgresql/ver5tmp` (não podia ser no scratchpad, porque o utilizador postgres não consegue lá entrar). Parei-o e apaguei-o no fim.

Controlo extra no Postgres, com o esquema certo: como anon, `fam_create` → `rec_push` → `fam_delete` → `rec_pull` dá 0 registos (apagar funciona).

## 3. Erros de propósito (meus, um de cada vez, com `git checkout -- .` entre eles)

| # | Erro | Teste | Apanhado? |
|---|---|---|---|
| 1 | O gerador deixa de verificar no bundle que as permissões `REQUEST_INSTALL_PACKAGES` e `UPDATE_PACKAGES_WITHOUT_USER_ACTION` estão ausentes (tirei a linha `for p in REQUEST_INSTALL_PACKAGES …` e regenerei) | `verificar.py` | **Não** (51/51). A verificação da linha 36 só procura o texto «must not be in the Play bundle», que continua lá na linha do `AppUpdatePlugin`. |
| 2 | O AAB passa a subir o minSdk para 26 (um `sed` a mais no gerador, regenerado) | `verificar.py` | **Não** (51/51). Nem o teste nem o workflow verificam o minSdk do AAB; o workflow do APK verificava (`minSdk raised`). |
| 3 | Os textos em francês passam a ser os de pt-PT (erro de copiar e colar), com o `PLAY_STORE.md` regenerado | `verificar.py` | **Não** (51/51). Ninguém verifica a língua de cada texto. |
| 4 | `fr/1-hoje.png` substituída pela captura inglesa | `verificar.py` | **Não** (51/51). Só se verifica o tamanho. |
| 5 | A privacidade deixa de dizer que, com a conta Google, o servidor fica com o email (tirei as duas frases) | `verificar.py` | **Não** (51/51). Só se procuram palavras soltas («Google» continua lá). |
| 6 | «Cópias da pasta» volta a mostrar as cópias de todos os bebés (filtro `/^bebe-copia-/` em vez de `BK_MINE_RE`; diferente do K do autor, que mexia no «ficam 7») | `copia.test.js` | **Sim** (145/146, «E: a lista para repor só mostra as cópias deste bebé») |
| 7 | O tempo limite do diagnóstico passa de 10 para 60 s | `servidor.test.js` | **Sim** (108/109, «lento: rede lenta …») |
| 8 | `supabase/schema.sql` sem `on delete cascade` em `rec.fam` | `esquema.sh` | **Não** (15/15). Confirmei à mão que, assim, «Apagar a família do servidor» falha com um erro de chave estrangeira sempre que a família tem registos. O `esquema.sh` nunca chama `fam_delete`. |

Resultado: 2 de 8 apanhados. Os 5 que o `verificar.py` não apanhou mostram que ele verifica a presença de textos, e não o comportamento.

## 4. Problemas encontrados, por gravidade

### Altos

**A1. A conta Google é uma conta, e a Play Store exige que se possa apagar.** Ficheiros: `docs/PLAY_STORE.md:284`, `web-beta/cloud.js:198-245`, `supabase/schema.sql:120-122`.

- A recuperação com Google cria um utilizador no Supabase Auth (`auth.users`, com o email).
- A política da Play Store sobre eliminação de contas pede, para apps que deixam criar uma conta, um caminho na app **e** um endereço web para pedir a eliminação. O documento sugere «ou se acrescenta esse botão, ou se indica um contacto»: o contacto sozinho não chega para contas.
- Mesmo o botão proposto (`gvault_del`) só apaga o blob. O utilizador e o email ficam em `auth.users`.

**A2. A página de privacidade diz coisas falsas sobre a eliminação e a identificação.** Ficheiro: `web-beta/privacidade.html:35`.

- «apagar tudo o resto ao remover a app» é falso. Remover a app não apaga:
  - o acesso de recuperação (`vault`, `gvault`);
  - o utilizador e o email no Supabase Auth;
  - as ligações para o pediatra, que ficam até 7 dias.
- «os dados no servidor estão cifrados e não identificam ninguém» contradiz a linha 22: com Google, o servidor guarda o email ligado ao acesso cifrado.

**A3. A sincronização por repositório GitHub ainda se liga hoje, e envia tudo sem cifra.** Ficheiros: `web-beta/app.js:667`, `app.js:1009-1010`, `privacidade.html:10,31`, `docs/PLAY_STORE.md:276-281`, `tools/textos-play.py` (linha «Partilha opcional … cifrada»).

- A opção está em «Avançado: repositório privado do GitHub» para quem ainda não tem família, e envia os registos em JSON legível.
- A privacidade diz que «o que sai do telemóvel por tua escolha (a sincronização da família …) sai cifrado» e fala só de «quem usa ainda a sincronização antiga».
- A ficha diz «Partilha opcional com a família, cifrada no telemóvel».
- A proposta de segurança dos dados não fala do GitHub.
- É preciso tirar a opção da versão da Play Store, ou declará-la e corrigir os textos.

**A4. O endereço de privacidade que vai na ficha mostra a página antiga.** Ficheiros: `docs/PLAY_STORE.md:301`, `.github/workflows/pages.yml:71-72`.

- `https://…/app-afonso/privacidade.html` é servido a partir de `web/`, e o `web/privacidade.html` ainda é o de novembro: fala de um «repositório privado numa conta tua do GitHub» e não do Supabase nem do Google.
- A página revista só existe em `/beta/`. O documento não diz que é preciso promover a versão para o live antes de preencher a ficha.
- O mesmo vale para a app: o AAB abre `APP_URL`, que é o live (`web/`, `APP_VER = 100`), e não a 101.

### Médios

**M1. Uma cópia de outro bebé pode ser reposta no bebé errado.** Ficheiros: `web-beta/backup.js:20, 99-117, 162-165`.

- O ficheiro da cópia não diz de que bebé é. Repor é juntar por id: os registos do outro bebé entram, e o registo `settings` (nome, data de nascimento) é substituído se for mais recente.
- Pelo «Escolher ficheiro» qualquer cópia entra. Pela lista da pasta, as cópias feitas antes da 101 por qualquer bebé chamam-se `bebe-copia-AAAA-…` e passam no `BK_MINE_RE` do **primeiro** bebé. Esse bebé vê-as na lista, e o «ficam 7» dele apaga-as.
- Se os dois bebés usarem a mesma palavra-passe, a reposição mistura-os sem aviso.

**M2. Remover um bebé deixa a chave das cópias dele no IndexedDB.** Ficheiros: `web-beta/extras.js:988-991`, `backup.js:31`.

- `babydelok` apaga o `localStorage` do perfil, mas a chave (`bkId()` = prefixo do perfil + `key`) fica, e as cópias `bebe-copia-bN-…` ficam na pasta.
- Um bebé novo que receba o mesmo número herda a chave, vê as cópias do bebé removido na lista e repõe-nas **sem pedir a palavra-passe**: o sal coincide, linha 101.
- Também não larga a pasta (`forget`) quando o removido era o último a usá-la.

**M3. A segurança dos dados e a privacidade só falam do email do Google.** Ficheiros: `docs/PLAY_STORE.md:279`, `privacidade.html:22,27`.

- O Supabase Auth, com o fornecedor Google, guarda por omissão também o nome, a fotografia e o identificador da conta Google (`raw_user_meta_data`).
- Não o pude confirmar no projeto real, mas é o comportamento normal. Convém declarar «Nome» e «IDs de utilizador», ou confirmar na consola que não ficam guardados.

**M4. O servidor da família vê mais do que «só esse texto cifrado».** Ficheiros: `privacidade.html:21`, `web-beta/cloud.js:52`, `app.js:85`.

- Cada registo vai com o `id` às claras (`Date.now()` em base 36, ou seja, a hora a que foi criado) e com `u` (a hora da última alteração), além do número de registos.
- O servidor sabe a que horas a família regista cada coisa. Não é grave, mas a frase «sem nomes nem contas … só esse texto cifrado» omite estes metadados.

**M5. A verificação do AAB é mais fraca do que a do APK, e o documento diz mais do que ela faz.** Ficheiros: `aab-play.yml:207-222`, `docs/PLAY_STORE.md:37`.

- O APK verificava o minSdk (< 26), a `libvosk.so` arm64, as classes `Lcom/google/mlkit/genai/prompt/` e `Lorg/vosk/android/SpeechService;`.
- O AAB só verifica as classes da própria app (`NanoPlugin`, `VoskSpeechPlugin`). Um AAB sem a biblioteca do Vosk ou do ML Kit, ou com o minSdk subido (erro 2), passa.

**M6. Buracos no `tests/play/verificar.py`** (os erros 1 a 5 da secção 3):

- linha 36: procura textos que existem em mais de um sítio;
- linhas 45 a 48: não verifica que há exatamente 5 línguas, nem a língua de cada texto;
- linhas 52 a 57: das capturas só vê o tamanho;
- linhas 59 a 62: da privacidade só vê palavras soltas.

**M7. O `tests/servidor/esquema.sh` não testa `fam_delete`, `vault_*`, `share_*` nem `gvault_*`.** Por isso, o erro 8 (apagar a família falha) passa.

### Baixos

**B1. Afirmação falsa nos comentários do workflow.** `aab-play.yml:5` e `tools/gerar-aab.py:17` dizem «the page then hides "Procurar atualizações"». A página não esconde o botão (`web/app.js:671`, sem condição); só o `apkCheck` devolve «none». O `docs/PLAY_STORE.md:29` diz o certo.

**B2. A captura `5-copia-cifrada.png` mostra a versão do browser.** Mostra «Ativar e descarregar a primeira cópia», e não a pasta do Android que a ficha promete («numa pasta tua, todos os dias»). A barra do botão tapa o título «Repor uma cópia» (texto cortado em en/5).

**B3. Defeitos de texto nas capturas.**
- Em pt-BR/4, «cronómetro» com a grafia de Portugal.
- Em fr/1, «il y a 122h 51m» para a última temperatura (dados de demonstração).

**B4. A privacidade promete mais do que a cópia cifrada cumpre.** `privacidade.html:17` (e o texto da app em `backup.js:136`) diz «sem ela, ninguém consegue abrir as cópias, nem a app». No telemóvel que fez a cópia, a app abre-a **sem** pedir a palavra-passe (`backup.js:101`, chave guardada com o mesmo sal), e o próprio teste espera isso. A frase só é verdadeira para quem tem apenas o ficheiro.

**B5. A app indica onde descarregar o APK.** O botão «Copiar ligação para instalar noutro telemóvel» (`web-beta/app.js:656, 823`) aponta para `instalar.html`, que tem «Descarregar APK» dos Releases. Na versão da Play Store isto pode ser lido como distribuição fora da loja. Convém escondê-lo quando o `AppUpdate` não existe.

**B6. Um 401 ou 403 por chave do Supabase inválida é mal explicado.** No `srvCheck` (`cloud.js:302`), qualquer 401 ou 403 dá «refused», com o conselho de correr o `schema.sql`. Uma chave publicável inválida ou trocada também dá 401, e aí o conselho não resolve.

**B7. Um IndexedDB que falha parece uma chave perdida.** `bkKeyGet` (`backup.js:33`) devolve `null` também quando o IndexedDB falha. No browser, isso aparece como «a chave … já não está neste telemóvel», o que pode ser um falso alarme (por exemplo, numa janela privada).

**B8. Boa prática do GitHub Actions.** `aab-play.yml:160` põe `${{ inputs.target_sdk }}` diretamente no script. O valor é validado logo a seguir e só quem pode escrever no repositório consegue correr o workflow, mas o recomendado é passá-lo por `env:`.

**B9. A ficha e a privacidade não batem em pormenores.**
- A ficha diz «Sem contas» (pt) e «No accounts» (en), mas há início de sessão Google opcional.
- A privacidade só existe em português, embora a ficha esteja em 5 línguas.

**B10. Localização sem permissão na app Android.** O AAB não declara `ACCESS_FINE_LOCATION`. O botão «Mostrar as minhas coordenadas» do ecrã de emergência provavelmente não funciona na app Android. Isto não muda as declarações (a resposta «Não» está certa), mas o documento descreve a função como se existisse.

## 5. O que confirmei que está certo

- O `aab-play.yml` é gerado e igual ao do gerador, só corre à mão, tem targetSdk e compileSdk 36 por omissão, não leva o `AppUpdatePlugin` nem as duas permissões, não publica nos Releases nem na Play Store (não há token nem secret para isso), assina com `DEBUG_KEYSTORE_B64` sem criar chaves e verifica o bundle no fim (com as lacunas de M5).
- Os textos estão nas 5 línguas, dentro dos limites e iguais aos do documento. As 25 capturas têm 1080 × 1920.
- `BK_MINE` e `BK_MINE_RE` separam bem os bebés nas cópias novas; «Desligar» não larga a pasta enquanto outro bebé a usa; o aviso da chave desaparecida aparece no browser 5 s depois de abrir e não tem ×.
- `srvCheck`: 10 s de tempo limite, só `PGRST202` conta como esquema antigo, tipos errados dão «não se percebe».
- `schema_version()`: vê as funções pela assinatura e só em `public`; uma função com os mesmos argumentos noutro esquema, ou com outros argumentos, conta como em falta (o `esquema.sh` testa as duas).
- O registo, a ligação para o pediatra, o cofre com nome e frase e o cofre do Google cifram no telemóvel, como a privacidade diz.

## 6. O que não consegui verificar

- A compilação real do AAB com o API 36 e a execução do workflow no GitHub (não corri nada no GitHub).
- Se o certificado de `DEBUG_KEYSTORE_B64` é de depuração (não li a chave, de propósito).
- A configuração real do Supabase: se o Auth guarda o nome e a fotografia do Google, as permissões e o esquema instalado.
- Os números do APK do live citados no `PLAY_STORE.md:49` (execução 47873634029, versionCode 121, as permissões).
- As regras atuais da Play Console (dados cifrados de ponta a ponta, eliminação de contas, declaração de app de saúde). Baseei-me no que conheço das políticas; convém confirmar na consola.
- O comportamento num telemóvel Android real (pasta das cópias, vários bebés, targetSdk 36).
- Os testes da voz e os outros testes de `tests/assistente/`: não os corri, porque estavam fora do pedido.
