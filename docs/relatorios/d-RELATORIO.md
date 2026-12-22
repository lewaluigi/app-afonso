# Versão 103: dados seguros e só no telemóvel

Cada número tem o comando e o ficheiro com a saída. «Local» é o Chromium desta máquina, com o APK imitado; «GitHub» é o workflow «Verificar tudo»; «emulador» é o Android do GitHub. Nada foi testado num telemóvel real.

## O que mudou

| Alínea | O que faz agora | Onde | Teste |
|---|---|---|---|
| a) De origem nada sai | Criar família, guardar ou recuperar o acesso com Google e criar a ligação para o pediatra mostram primeiro «O que sai deste telemóvel». Quem já os usa não perde nada. | cloud.js, extras.js | soaqui.test.js |
| b) GitHub antigo | Já não se pode ligar. Quem o usa pode «Passar para a família cifrada» ou «Ficar só neste telemóvel», com contagens antes e depois. | salvar.js, app.js, passar.js | migrar.test.js, zona passagem |
| c) T-01 | Apagar pede confirmação (editor e deslizar) e tem «Anular». 30 dias em «Apagados recentemente». Importar uma cópia anterior propõe repor os apagados. | app.js, salvar.js, backup.js | salvar.test.js apagar, importar |
| d) Cópias internas | Diárias, antes de atualizar e antes de importar ou repor, por bebé, em IndexedDB. Uma cópia só sai se outra mais nova tiver tudo o que ela tem. | salvar.js | salvar.test.js copias, espaco |
| e) Arranque | Meses em falta ou estragados: o original é posto de lado sem alterações e a app propõe recuperar, com data, bebé e número de registos. | salvar.js | salvar.test.js estragado, apagado |
| f) Recuperar dados | Mais › Dados. Cópias internas, da pasta, ficheiros cifrados e JSON. | salvar.js | salvar.test.js versoes, importar, pasta |
| g) Primeiro uso | Sugere a pasta das cópias e diz o que se perde sem ela. | salvar.js | soaqui.test.js primeiro |
| h) Cópia do Android | Desligada no APK (ver abaixo). | apk-beta.yml, docs/live/apk.yml | tools/ver-copia-android.sh |
| i) Emulador | Parte 6 de tests/emulador/correr.js. | | emulador |
| j) Privacidade | Página atualizada e ligada ao código por testes. | privacidade.html | tests/play/verificar.py |

## h) O que estava no APK

Nos dois APK publicados da versão 102 (live e testes), `allowBackup` estava **ligado** e não havia regras de extração: o Android podia mandar os registos, sem cifra, para a conta Google da pessoa. Saída em `d-apk-102-allowbackup.txt`. A partir da 103: `allowBackup=false`, `fullBackupContent=false` e, para o Android 12 ou superior, regras que excluem tudo da cópia para a nuvem. A compilação falha se o APK final não o cumprir.

Uma cópia que o Android tenha feito antes **não desaparece** com a atualização: apaga-se na conta Google (Google Drive › Cópias de segurança).

## Decisões tomadas sem perguntar (escolhido o que protege os dados)

- O conteúdo de um registo apagado continua no telemóvel depois dos 30 dias (sai só da lista): sem essa marca, outro telemóvel da família voltava a trazê-lo.
- As cópias internas não têm cifra própria: estão no mesmo sítio privado da app que os registos e nunca saem do telemóvel.
- Um bebé removido deixa uma cópia durante 30 dias, com «Apagar já».
- A transferência direta entre dois telemóveis continua permitida: só a cópia para a Google foi desligada.
- Um telemóvel em modo só de leitura não faz cópias internas.
- Quem recupera de uma cópia interna depois de tudo apagado tem de voltar a entrar na família com um convite.

## O que não é recuperável

- Desinstalar a app, ou limpar os dados dela, sem ter a pasta das cópias nem família: perde-se tudo, incluindo as cópias internas.
- Cópias cifradas sem a palavra-passe, noutro telemóvel ou depois de reinstalar.
- O acesso com nome e frase, ou com Google, sem a frase.
- O que foi registado depois da última cópia, se os registos se estragarem.
- Registos apagados antes de haver cópia que os tenha, depois de saírem da lista dos 30 dias.

## Instável, e porquê

- `tempo` falhava ao acaso também na 102: exigia que nenhuma de 45 medições passasse de 100 ms, e uma pausa da máquina bastava. O limite passou a ser por pergunta (mediana de 3), com a pior medição isolada escrita no resultado. Um atraso de propósito de 110 ms numa pergunta continua a ser apanhado. É uma mudança do teste, não da app.
- `salvar.test` lia a página antes de ela ter os scripts, logo a seguir a uma navegação. O teste passou a esperar por eles.
