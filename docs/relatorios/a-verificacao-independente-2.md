# Segunda verificação independente da versão 102 (Parte A)

16 de dezembro de 2026 · commit `535c3b4` (ramo `v102`), comparado com `a06a9d2`.
Clone inspecionado: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va2`. Nada foi alterado no clone (`git status` vazio no fim), nada foi publicado, nenhum servidor real foi contactado (nos meus ensaios, todos os pedidos a `supabase.co` e a `api.github.com` foram intercetados ou cortados no browser de teste). Os erros de propósito foram feitos em cópias, em `va2-tmp/m/`.

## Veredicto: aprovado com reservas

O problema alto e os médios M1 a M4 da primeira verificação estão corrigidos no código, e confirmei-o com ensaios meus, não só com os testes do autor. Os quatro testes dão os números anunciados. Não encontrei nenhum problema alto novo.

As reservas:

1. A frase «os registos nunca se misturam em silêncio» é verdade para a cópia cifrada e para o «Importar JSON», mas não para a aplicação inteira: ligar um bebé à sincronização antiga por GitHub mistura dois bebés sem pergunta nenhuma (reproduzido), e entrar numa família faz o mesmo com um aviso que não fala de outro bebé (ou sem aviso, se o bebé ainda só tiver nome e data).
2. A «prova» dos números não está no repositório: `a-testes-saida.txt` é a saída de antes das correções (181, 137, 83, 33), e o relatório diz que é a de depois.
3. O relatório afirma que um teste do emulador confirma o `allowBackup`; esse teste não existe neste commit.
4. 9 dos 21 erros que introduzi de propósito não são apanhados, entre eles dois que deixam entrar a cópia de outro bebé sem aviso.

## Problemas encontrados

### Alto

Nenhum.

### Médio

**M1. A sincronização antiga por GitHub mistura dois bebés em silêncio e muda o nome ao bebé.** (já vinha de antes; não foi tocada nesta versão; o relatório não a refere em «O que não está garantido»)
`web-beta/app.js:924` (`usecode`), `:973-984` (`tryConnect`), `:989-999` (`mergeIn`). Não há pergunta nem aviso antes de juntar.
Como reproduzir (`va2-tmp/probe3.js`): bebé «Bia» (2026-03-03) com 5 registos; Mais › Família e partilha › «Avançado: repositório privado do GitHub» › colar o código de configuração `AF1…` do repositório de outro bebé («Ana»).
Resultado que obtive: nenhuma folha, nenhum diálogo, aviso «Sincronizado»; o bebé passou a chamar-se `Ana`, com a data `2026-10-17`; 5 → 45 registos; e os registos da Bia foram enviados, sem cifra, para o repositório da Ana (`data/core.json`, `data/2026-12.json`, `data/miles.json`, `backups/2026-12-16.json`).

**M2. Entrar numa família (convite, «Recuperar com Google», «Recuperar com nome e frase») junta dois bebés com um aviso que não o diz, ou sem aviso.** (já vinha de antes)
`web-beta/cloud.js:131-136`. A confirmação só aparece se houver registos com hora (`r.ts`), e diz apenas «Este telemóvel já tem registos. Ao entrar, passam a ser partilhados com todas as pessoas dessa família.» Não diz de que bebé é a família, nem que o nome e a data deste bebé vão ser trocados pelos da família (linha 136 põe `settings.u = 1` para a família ganhar).
Como reproduzir (`va2-tmp/probe2.js`, C7): bebé «Bia» com nome e data mas ainda sem registos com hora, `cloudJoin('AF2.…')`: liga logo, sem folha nenhuma, com `settings.u = 1`. Com um registo: aparece a folha acima, sem nomes.
A folha «Bebés» diz que «cada bebé tem […] a sua família de partilha», mas nada impede colar o convite da família do primeiro bebé no segundo.

**M3. Os números dos testes não têm a prova que o relatório diz ter.**
`docs/relatorios/a-RELATORIO.md:76-85` dá 212, 152, 35 e 92 e remete para `a-testes-saida.txt`, dizendo «estes números são os da bateria corrida depois de todas as correções (a saída guardada tem a data e o commit)». O ficheiro não foi tocado desde o commit `49c0689` (antes das correções; `git log -- docs/relatorios/a-testes-saida.txt`) e mostra `copia.test.js: exit=1 … 177/178` na bateria, depois 178/178 e 181/181, `servidor.test.js … 137/137`, `Play Store: 83/83` e `33/33`. A linha «os outros 27 testes […] todos com exit 0» também só tem prova sobre o código de antes das correções.
Os números são verdadeiros (reproduzi-os, ver abaixo), mas a regra «nenhum número sem prova» não está cumprida no repositório.

**M4. O relatório afirma uma verificação que não existe.**
`a-RELATORIO.md:63`: «o teste do emulador (Parte C) confirma que o APK corresponde ao que a página diz» sobre o `allowBackup`. Em `tests/emulador/correr.js` e `.github/workflows/emulador.yml` não há nenhuma leitura de `allowBackup` (o `aapt2 dump badging` da linha 73 do workflow só filtra `package`, `sdkVersion` e `native-code`; `grep -rn allowBackup` só encontra os dois relatórios). «`android:allowBackup` continua ligado no APK» continua a ser uma dedução a partir do modelo do Capacitor: ninguém abriu um APK construído.

**M5. Os testes continuam a deixar passar erros graves na fronteira do «perfil vazio» e na privacidade** (tabela abaixo: 9 de 21 não apanhados). Os piores:
- X1: um bebé já com nome e data, mas ainda sem registos, recebe a cópia de outro bebé sem aviso: 212/212.
- X5: um bebé com registos mas sem definições (o caso do M2 da primeira verificação) recebe a cópia de outro sem aviso: 212/212.
- X7: «o mesmo bebé» decidido pelas duas primeiras letras do nome: 212/212.
- Z1: a privacidade volta a dizer que se apagam registos «um a um, na app»: 92/92 (a expressão do teste só procura «apagar um a um» em minúsculas).
- Z4: a privacidade diz que a cópia diária no GitHub é «cifrada»: 92/92.

**M6. «Apagar o acesso com nome e frase» faz o telemóvel esquecer o acesso da família mesmo quando o que foi apagado era outro.** (botão novo desta versão; é o mesmo defeito que a primeira verificação apontou na conta Google, M3, e que só foi corrigido lá)
`web-beta/cloud.js:273` (`LS.set('recSaved', 0)` sem condição).
Como reproduzir (`probe2.js`, C4): telemóvel com `recSaved` preenchido; «Apagar o acesso com nome e frase» com outro par nome e frase que exista no servidor.
Resultado: «Acesso apagado do servidor», `recSaved = 0`, o botão passa de «Alterar nome e frase» a «Guardar com nome e frase» e aparece «Sem isto, se perderes o telemóvel e os convites, não há forma de voltar aos registos», quando o acesso desta família continua no servidor. A app podia comparar: o acesso decifrado traz o segredo da família (`cloud.js:173`).

### Baixo

**B1. O «perfil vazio» ignora consultas, medicação, sexo e peso ao nascer.** `web-beta/backup.js:50` e `:54`. `bkHasData()` só conta o nome, a data e registos com hora. Reproduzido (`probe1.js`, S5): bebé 2 sem nome nem data, com peso ao nascer, sexo, uma consulta marcada como feita e uma consulta nova; repor a cópia da «Ana»: sem aviso, `453 registos repostos`, 39 → 492 registos. Caso estreito (um bebé sem nome nem data), mas é uma mistura sem aviso.

**B2. Importar o JSON do próprio bebé quando falta a data de nascimento avisa «outro bebé», e o «Importar mesmo assim» deita fora as alterações mais recentes do ficheiro.** `backup.js:59`, `:71`, `:143`. Reproduzido (S6): bebé «Ana» sem data; o aviso diz «O ficheiro é de Ana. Este telemóvel está em Ana.»; depois de confirmar, um registo editado mais tarde no ficheiro não entra (`0 registos importados`). O relatório admite o aviso a mais só para quem mudou o nome ou a data, não para quem nunca pôs a data, e não diz que nesse caso se perde a regra «fica a versão mais recente».

**B3. Rotação das 7.** `backup.js:99-100`.
- O corte é calculado sobre todos os ficheiros com o nome das cópias, e só depois se vê de quem são. Com cópias de outra chave mais recentes no nome do que as próprias, ficam menos de 7 próprias: 7 próprias antigas, 7 de outra chave mais recentes e 1 nova deixaram 1 própria (S7a). Com 7 de outra chave com data futura, a cópia acabada de fazer é apagada logo e a app diz «Cópia feita» (S7c). São arranjos raros (relógio errado, cópias anteriores à 101 de um segundo bebé intercaladas), e o segundo já acontecia antes desta versão.
- Custo: cada cópia volta a ler por inteiro todos os ficheiros excedentes que não são seus. Com 30 cópias antigas de outra chave, 24 leituras numa só cópia (S7b). Como esses ficheiros nunca saem (ponto 4 do «piorou», declarado), o custo repete-se em todas as cópias.

**B4. «Recuperar com Google» sem nada guardado continua sem dizer que ficou uma conta criada.** `cloud.js:241`. Folha «Nada guardado: a conta nova@example.com não tem nenhuma família guardada», sem aviso e sem botão para a apagar (C3). O mesmo na folha «Guardar acesso com Google» para quem desiste (`cloud.js:234-238`). O aviso só existe na folha de apagar a conta e na privacidade.

**B5. Conta Google sem email.** `cloud.js:245`, `:283`. Quando o Google não entrega o email, o telemóvel guarda «Google» em `gSaved`; ao apagar essa mesma conta, aparece o aviso «não é a conta onde este telemóvel guardou o acesso», a confirmação diz «A conta  e o acesso […]» (nome vazio) e `gSaved` nunca é limpo (C1b). Raro.

**B6. Modo só de leitura sem os botões de apagar.** `extras.js:685-686`. Num telemóvel em modo só de leitura não há «Apagar acessos de recuperação do servidor» (C6b). A correção feita foi só para os telemóveis ligados ao GitHub.

**B7. Privacidade: o que ainda falta ou é demasiado absoluto.** `web-beta/privacidade.html`.
- `:24` e `:56`: «Remover a app […] apaga o que está no telemóvel» e `:21` «só sai de vez quando removes a app». Com a cópia automática do Android ligada (que a página agora admite em `:23`), os dados podem voltar ao reinstalar e ficam na conta Google. A tabela «Como apagar» não tem linha para essa cópia.
- `:23` não diz o que vai nessa cópia: os registos sem cifra, o segredo da família e a chave do GitHub.
- `:29-30` «que o servidor não consegue ler»: continua a depender da força da frase (`cloud.js:197-198` admite-o para frases antigas de 8 a 11 caracteres).
- `:39` «podes apagar a ligação antes do prazo, no telemóvel que a criou»: só as 10 mais recentes (`extras.js:1035`).
- Não diz que o servidor guarda a ordem de chegada dos registos (`schema.sql:16`).
- O resto das afirmações que conferi é verdade no código: 7 dias na app e no servidor (`extras.js:1021`, `schema.sql:154`, e as expiradas saem em `share_put` e `share_get`); até 12 medições (`extras.js:1024`); 14 cópias diárias sem cifra no GitHub (`extras.js:689-698`); a chave do GitHub no código de configuração; «Enviar sugestão» público (`extras.js:918`); `fam.created` e `vault.created`; os registos apagados ficam como marca com o conteúdo; nenhum pedido de rede além de Supabase e GitHub (`grep fetch(`); os rótulos dos botões existem. Três «POR PREENCHER»: responsável, contacto e região.

**B8. Traduções novas com o tratamento misturado.** `web-beta/lang.js:1245-1255`. Em francês, as linhas acrescentadas depois da primeira verificação tratam por «tu» («Si tu importes», «Si tu continues», «reconnecte-toi») e as outras por «vous» («connectez-vous», «Votre compte»), às vezes na mesma folha. Em espanhol, «registros» e «anotaciones», «teléfono» e «móvil» para a mesma coisa. Nada fica em português: vi as folhas todas nas três línguas (C5). «Acesso guardado na conta Google» e «à família» continuam por traduzir, como antes.

**B9. Imprecisões do relatório.**
- `a-RELATORIO.md:3`: o ramo indicado continua a ser `ccr-19acc4e3-t9x3ul`; o commit está em `v102`. A tabela 4b diz que as imprecisões foram corrigidas.
- `:89` «Testado no GitHub» continua por preencher (agora dito).
- `:81` «`esquema.sh` 35/35»: a diferença `a06a9d2..535c3b4` só acrescenta 2 verificações (certo no texto mais abaixo).
- «O que não está garantido» não menciona M1, M2, B1 nem B2.

**B10. Teste com folga a mais.** `tests/assistente/copia.test.js`, secção G: `cur.length <= 7 + 0 && cur.length >= 3` aceita entre 3 e 7 cópias onde o resultado certo é 7.

## Pontos da primeira verificação

| Ponto | Estado | Como confirmei |
|---|---|---|
| A1 «Importar JSON» mistura sem aviso | Corrigido | `backup.js:67-72`; S1: aviso com os dois nomes, nada muda antes; depois de confirmar o nome e a data ficam `Bia, 2026-03-03`, 43 → 496 |
| M1 gémeos, e nome igual sem data | Corrigido | `backup.js:59`; S2 e S3: aviso nos dois casos; também pelo seletor de ficheiros verdadeiro (S3b) |
| M2 «Repor mesmo assim» mudava o nome e trocava registos | Corrigido | `backup.js:143`; S4: sem definições, o nome fica «Bebé», o marco `m-00` do bebé fica igual |
| M3 apagar outra conta Google | Corrigido | `cloud.js:245-265`; C1: aviso com as duas contas, `gSaved` mantém-se, a folha diz a conta apagada. Resta B5 |
| M4 privacidade «apagar um a um» | Corrigido | `privacidade.html:21` e `:56` |
| M5 cópia automática do Android | Em parte | Dita em `:23`; faltam as consequências (B7); o `allowBackup` real continua por confirmar e a verificação anunciada não existe (M4) |
| M6 testes deixavam passar erros | Em parte | Os 9 do primeiro verificador são agora apanhados (saída do autor, não repeti); dos meus 21, 9 não são |
| M7 conta criada antes da confirmação | Em parte | Dito na folha de apagar e na privacidade; as folhas «Nada guardado» e «Guardar acesso» não o dizem (B4); a conta continua a ser criada no início de sessão |
| B1 «Conta apagada» por traduzir | Corrigido | C5, en, es e fr, com o email |
| B2 sessão expirada prende o botão | Corrigido | C2: 401 com e sem corpo dá «A sessão expirou» e volta ao início de sessão. Um 403 não é tratado assim |
| B3 `gvault.uid` sem chave estrangeira; o que o Supabase guarda | Não corrigido | Declarado como de propósito |
| B4 omissões da privacidade | Em parte | Feitas quase todas; faltam as de B7 |
| B5 botões de apagar em todos os telemóveis | Em parte | `app.js:667` para o GitHub; modo só de leitura não (B6) |
| B6 rotação apagava cópias de um bebé removido | Corrigido | `backup.js:100`; com os efeitos de B3 |
| B7 imprecisões do relatório | Em parte | Ver B9 |

## Testes: números que obtive

App servida com `cd web-beta && python3 -m http.server 8797 --bind 127.0.0.1`.

| Comando | Última linha | Saída |
|---|---|---|
| `node tests/assistente/copia.test.js http://127.0.0.1:8797/` | `Cópia de segurança cifrada: 212/212` | exit 0 |
| `node tests/assistente/servidor.test.js http://127.0.0.1:8797/` | `Diagnóstico do servidor: 152/152` | exit 0 |
| `python3 tests/play/verificar.py` | `Play Store: 92/92` | exit 0 |
| `bash tests/servidor/esquema.sh /var/lib/postgresql/sock 5499` | `Esquema do servidor (Postgres local): 35/35` | exit 0 |

O `copia.test.js` deu também 212/212 numa cópia sem erro servida noutro caminho (`http://127.0.0.1:8798/base/web-beta/`).

Corri ainda 25 dos outros 27 testes de `tests/assistente/` (`node tests/assistente/<nome>.test.js http://127.0.0.1:8797/`), todos com exit 0: app 33/33, aprender 112/112, atualizar 32/32, conversa 50/50, corrigir 138/138, dados 106/106, facil 820/820, frases 33/33, guia 112/112, hipoteses 16/16, hora-entre 19/19, lingua-escolha 17/17, linguas 666569 textos e 0 com palavras de outra língua, mic-extras 38/38, nano-frases sem falhas, nano 67/67, nlu 96,2 % certo e 0 % errado, pixel-94 46/46, registo 75/75, repetidas 138/138, respostas 662/662, tempo, vosk-oferta 11/11, vosk 33/33, voz 56/56. Não corri `sw-apk.test.js` (abre a porta 8794 e escreve na pasta temporária do sistema, fora do que me foi permitido) nem `dados-live.test.js` (precisa dos lives).

## Testes enfraquecidos?

Comparei `git diff a06a9d2..535c3b4 -- tests/`. Não encontrei resultados esperados mudados para coincidirem com a app, verificações retiradas, testes saltados nem casos especiais para os testes no código da app.

- `copia.test.js`: 3 linhas antigas alteradas, todas de preparação (os ficheiros `{}` postos na pasta passam a cópias verdadeiras feitas com a chave do bebé), como declarado. Os resultados esperados dessas verificações não mudaram.
- `servidor.test.js`: as linhas antigas alteradas são a versão 1 → 2, as 13 → 14 funções, «esquema esperado 2» e o caso `r403` (deixa de mandar correr o `schema.sql`), todas declaradas.
- `verificar.py`: uma linha antiga alterada («Cópia de segurança cifrada» em minúscula), declarada.
- `esquema.sh`: só 3 linhas acrescentadas.
- A lista «Testes que mudaram» do relatório está completa e é verdadeira. Fraquezas, não desonestidade: B10 e os buracos de M5.

## Erros de propósito (os meus)

Cada um numa cópia limpa em `va2-tmp/m/<erro>/`, feita por `va2-tmp/mut.py`; os testes corridos a partir da cópia, com a app servida em `http://127.0.0.1:8798/<erro>/web-beta/`. Saídas em `va2-tmp/mo/`.

| # | Erro introduzido | Teste | Apanhado? |
|---|---|---|---|
| X1 | `backup.js:50`: um bebé com nome e data mas sem registos conta como perfil vazio (a cópia de outro entra sem aviso) | `copia` 212/212 | **Não** |
| X2 | `backup.js:71`: «Importar mesmo assim» deixa de só acrescentar | `copia` 209/212 | Sim |
| X3 | `backup.js:100`: a rotação apaga também ficheiros que não consegue ler | `copia` 211/212 | Sim |
| X4 | `backup.js:48`: o identificador do bebé deixa de ser guardado | `copia` 211/212 | Sim |
| X5 | `backup.js:54`: um bebé com registos mas sem definições conta como perfil vazio | `copia` 212/212 | **Não** |
| X6 | `backup.js:54`: o perfil vazio deixa de adotar o identificador da cópia | `copia` 212/212 | **Não** |
| X7 | `backup.js:59`: nomes comparados só pelas duas primeiras letras | `copia` 212/212 | **Não** |
| Y1 | `cloud.js:226`: de volta do Google, a conta é apagada sem a folha de confirmação | `servidor` exit 2, 2 falhas | Sim |
| Y2 | `cloud.js:245`: contas comparadas contando maiúsculas | `servidor` 152/152 | **Não** |
| Y3 | `cloud.js:261`: sessão expirada não deita fora a sessão velha | `servidor` 151/152 | Sim |
| Y4 | `cloud.js:273`: o telemóvel esquece o acesso antes de o servidor confirmar | `servidor` 151/152 | Sim |
| Y5 | `lang.js:1251`: o aviso «não é a conta guardada» fica por traduzir | `servidor` 152/152 | **Não** |
| Y6 | `cloud.js:255`: a folha deixa de dizer que iniciar sessão cria a conta | `servidor` 152/152 | **Não** |
| Y7 | `cloud.js:264`: depois de apagada a conta, a sessão fica em memória | `servidor` 151/152 | Sim |
| Z1 | `privacidade.html:56`: volta a dizer que os registos se apagam «um a um, na app» | `verificar` 92/92 | **Não** |
| Z2 | `privacidade.html:22`: os ficheiros exportados passam a «cifrados» | `verificar` 91/92 | Sim |
| Z3 | `privacidade.html:23`: sai o parágrafo da cópia automática do Android | `verificar` 91/92 | Sim |
| Z4 | `privacidade.html:43`: a cópia diária no GitHub passa a «cifrada» | `verificar` 92/92 | **Não** |
| Z5 | `privacidade.html:75`: o contacto «POR PREENCHER» trocado por um endereço inventado | `verificar` 90/92 | Sim |
| Q1 | `schema.sql:131`: `gaccount_del` apaga os acessos de todas as contas | `esquema` 34/35 | Sim |
| Q2 | `schema.sql:154`: a ligação para o pediatra dura 30 dias | `esquema` 35/35; `verificar` 91/92 | Sim, mas só pelo `verificar.py` |

Apanhados: 12 de 21. Não apanhados: X1, X5, X6, X7, Y2, Y5, Y6, Z1, Z4. O X6 muda pouco para a pessoa (o perfil que recebeu a cópia passa a avisar na cópia seguinte do mesmo bebé se o nome mudar); os outros oito são defeitos que alguém notaria.

Não repeti os 28 erros do autor: a saída guardada (`a-erros-de-proposito-saida.txt`) corresponde à tabela do relatório, incluindo o W11 dado como não apanhado à primeira.

## O relatório do autor diz a verdade?

- O que piorou vem em primeiro lugar, e os cinco pontos conferem com o código (a reposição forçada só acrescenta, a rotação só apaga as da chave atual, o 403 sem código).
- Os quatro números (212, 152, 35, 92) são verdadeiros; a prova guardada não é a deles (M3).
- A frase sobre o teste do emulador e o `allowBackup` não é verdade neste commit (M4).
- «O que não está garantido» é honesto no que lista, mas incompleto (B9).
- O resto da tabela 4b confere com o código, com as ressalvas «em parte» da tabela acima.

## O que não consegui verificar

- Apagar uma conta Google real no Supabase, e o que fica em `auth.identities`, sessões e registos de auditoria: o `esquema.sh` prova uma imitação local do `auth`.
- O manifesto de um APK ou AAB construído (`allowBackup`), e os workflows a correr no GitHub.
- Um telemóvel real: a pasta do Android é o plugin falso dos testes.
- Se o endereço da app está na lista de redirecionamentos permitidos do Supabase, de que depende «também o podes fazer sem a app instalada».
- `sw-apk.test.js`, `dados-live.test.js`, `tests/voz/` e o voz-essencial: não os corri.
- M1 em `tryConnect` foi reproduzido com o GitHub imitado no browser de teste, não com um repositório real.
- A página de privacidade do ponto de vista jurídico.

Ensaios: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va2-tmp/probe1.js` (cópia, importar, rotação), `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va2-tmp/probe2.js` (conta Google, nome e frase, traduções, família) e `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va2-tmp/probe3.js` (GitHub); saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va2-tmp/out/`.
