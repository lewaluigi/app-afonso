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

## O que os testers encontraram antes de publicar

Dois testers, em cópias limpas e sem ver o raciocínio de quem escreveu o código. Os relatórios estão sem edições em `d-tester-1-perdas.md` e `d-tester-2-ecras.md`. Todos os defeitos abaixo foram corrigidos na 103, menos os que estão em «Fica por resolver». Cada correção tem um ensaio que falha no commit 150ceee e passa agora (`tests/assistente/salvar2/`).

| Defeito | Correção | Ensaio |
|---|---|---|
| A app instalada podia abrir em branco ao passar da 102 para a 103 | A app reconhece os ficheiros misturados, deita fora a página velha e recompõe-se. Sem rede, di-lo e oferece tentar outra vez. | atualizar-partida |
| Entrar numa família dava um falso «Faltam registos», e aceitar mudava o perfil da família | O perfil anterior à entrada já não conta como mais novo | perdas segundo_telemovel |
| Arranque vazio e calado quando a base das cópias não abria ou a app perdia o ecrã logo ao abrir | A procura repete-se, nada é escrito antes de ela acabar, e as boas-vindas avisam | perdas esconder_no_arranque, apagado_idb_falha_uma_vez, idb_volta |
| Mais de 5 meses estragados: os originais eram apagados | Nunca saem por número, só ao fim de 180 dias ou por falta de espaço | perdas oito_meses |
| Remover um bebé perdia-o se a cópia falhasse | Só se apaga depois de a cópia estar escrita e lida; se falhar, a app diz e pergunta | perdas remover_sem_copia, fecha_logo |
| Telemóvel cheio com um mês estragado: dizia que não havia cópias | As cópias são procuradas na mesma | perdas cheio_estragado |
| Registos ilegíveis dentro de um mês legível desapareciam calados | Ficam de parte e a app diz quantos | perdas registos_invalidos |
| Lista de bebés estragada escondia os outros bebés | A app reconstrói a lista com os que estão no telemóvel | perdas lista_bebes |
| «Ficar só neste telemóvel» ainda enviava para o GitHub o que faltava enviar | Só lê; depois de confirmar não envia nada | perdas ficar_so |
| Avisos do que sai incompletos (convite, nome e frase, pediatra) e pt-BR com uma ordem para apagar | Textos corrigidos nas cinco línguas | linguas, soaqui |
| Restantes: repor do GitHub sem cópia antes, aviso apagado por outro ficheiro, relógio adiantado, valores estranhos, letra a 200 %, voltar atrás, nomes para o leitor de ecrã | Corrigidos | perdas, voltar, aviso-anular |

Um ensaio meu também tentou sair para o servidor real e foi recusado pela rede desta máquina. Desde então, o «Verificar tudo» recusa e lista qualquer pedido para fora.

## Fica por resolver

- Se faltar só a lista de marcos de origem, sem nada escrito pela pessoa, a app diz «Faltam registos» sem ser preciso. Preferiu-se avisar a mais.
- Um mês que passe a dizer exatamente «lista vazia», ou um registo alterado sem o ficheiro deixar de se ler, não se distingue de uma mudança normal. As cópias internas continuam a ter o que lá estava.
- Um registo apagado com o relógio do telemóvel mais de 30 dias atrasado não aparece em «Apagados recentemente».
- Com a app morta à força, várias vezes, a meio de escritas contínuas, houve uma corrida em que faltou 1 de 605 registos escritos no último instante. Repetida três vezes na 103 e três no código anterior às correções, não faltou nenhum. O navegador é que passa a escrita para o disco.
- O servidor sabe qual vacina ou marco da lista foi mudado, e quando. A página de privacidade e os avisos dizem-no agora.
- A página de privacidade só existe em português e tem campos por preencher (responsável, contacto, região).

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
- `passagem-adversarial` falhou em duas execuções do GitHub (51141713171 e 51161785401), sempre com 90 s à espera do fim da passagem. Causa provável, reproduzida com um ensaio próprio mas não observada diretamente no GitHub: se a app morre a meio da passagem e volta a abrir logo, o fecho da janela morta ainda está preso, e o toque em «Passar» dava só um aviso e não fazia mais nada. Era um defeito da app. Agora espera até 6 segundos antes de dizer que há outra janela a passar. Ensaios: `14-adversarial.js fecho` (falhava antes da correção) e `fechoduas`.
- `salvar-2` falhou uma vez no GitHub (51161785401): o ensaio procurava as letras «g2» no identificador para saber de que bebé era o registo, e essas letras também aparecem ao acaso na parte da hora. Passou a comparar com os registos do outro bebé. O resultado esperado não mudou.
