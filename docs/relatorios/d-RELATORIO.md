# Versão 103: dados seguros e só no telemóvel

Os números têm o comando e a saída guardada nos ficheiros `d-*.txt` desta pasta; onde a saída não foi guardada, está escrito. «Local» é o Chromium desta máquina, com o APK imitado; «GitHub» é o workflow «Verificar tudo»; «emulador» é o Android do GitHub. Nada foi testado num telemóvel real.


## Doses com duas casas decimais (T-103q), o defeito mais grave desta ronda

«Dei 1,25 ml de paracetamol» ficava guardado **25 ml**. Acontecia com qualquer dose escrita com duas casas decimais (0,25, 0,75, 1,25, 3,75), nas cinco línguas. **Existe também na 102, que está no live.** Ditas por extenso também falhavam: «um vírgula vinte e cinco ml» dava 25 ml, «dois ml e meio» dava 2 ml num biberão, «um vírgula cinco ml» dava 5 ml.

- Encontrou-o o verificador independente da 104. No código antigo falham 192 das 416 verificações do ensaio. A 103 já estava aprovada e parou por causa dele.
- Causa: a regra que lê a dose só aceitava uma casa decimal, e os números por extenso eram lidos aos bocados.
- Correção: `vfDose()` em `vozfix.js` põe a quantidade em algarismos antes de tudo; a regra da dose em `ledger.js` aceita as casas todas; duas leituras possíveis («2x5 ml», «2 ou 3 ml») ficam sempre por confirmar.
- A primeira correção (`f41ada4`) foi **reprovada** por outro verificador (`d-verificador-doses.md`): juntava dois valores num só («febre de 38 vírgula 5 e 5 ml de brufen» dava 38,55 ml). Foi refeita. No gerador dele, com sementes novas, as frases certas que ficavam erradas sem aviso passaram de 731 (em 5243) para 0 (em 3676). Sobra «brufen ,5 ml», que tem duas leituras e agora pergunta.
- Uma dose acima de 15 ml de uma só vez passa a ser sempre confirmada: é o aspeto que têm dois números colados.
- Prova: `tests/assistente/doses.test.js`, 416 verificações, incluindo os casos do verificador. Saídas em `d-doses.txt` e `d-doses-gerador.txt`.
- Por corrigir na 103 (fica para a 104): «250 mg» guarda o medicamento sem a dose e pergunta; alguns nomes que a app não conhece, como amoxicilina, ficam como biberão com os ml certos.
- Registos antigos: a app não os muda. Quem ditou ou escreveu doses com duas casas decimais deve revê-las no Diário.

## O que mudou

| Alínea | O que faz agora | Onde | Teste |
|---|---|---|---|
| a) De origem nada sai | Criar família, guardar ou recuperar o acesso com Google e criar a ligação para o pediatra mostram primeiro «O que sai deste telemóvel». Quem já os usa não perde nada. | cloud.js, extras.js | soaqui.test.js |
| b) GitHub antigo | Já não se pode ligar. Quem o usa pode «Passar para a família cifrada» ou «Ficar só neste telemóvel», com contagens antes e depois. | salvar.js, app.js, passar.js | migrar.test.js, zona passagem |
| c) T-01 | Apagar pede confirmação (editor e deslizar) e tem «Anular». 30 dias em «Apagados recentemente». Importar uma cópia anterior propõe repor os apagados. | app.js, salvar.js, backup.js | salvar.test.js apagar, importar |
| d) Cópias internas | Diárias, antes de atualizar e antes de importar ou repor, por bebé, em IndexedDB. Ficam as dos últimos 7 dias com uso. Uma cópia só sai se outra mais nova tiver tudo o que ela tem, igual ou mais recente, ou por falta de espaço (mais de 20 cópias soltas, ou o limite de tamanho). | salvar.js | salvar.test.js copias, espaco; juntar.js sete_dias, alterado |
| e) Arranque | Meses em falta ou estragados: o original é posto de lado sem alterações e a app propõe recuperar, com data, bebé e número de registos. A recuperação junta a versão mais recente de cada registo, vinda de todas as cópias desse bebé. | salvar.js | salvar.test.js estragado, apagado; juntar.js |
| f) Recuperar dados | Mais › Dados. Cópias internas, da pasta, ficheiros cifrados e JSON. | salvar.js | salvar.test.js versoes, importar, pasta |
| g) Primeiro uso | Sugere a pasta das cópias e diz o que se perde sem ela. | salvar.js | soaqui.test.js primeiro |
| h) Cópia do Android | Desligada no APK (ver abaixo). | apk-beta.yml, docs/live/apk.yml | tools/ver-copia-android.sh |
| i) Emulador | Parte 6 de tests/emulador/correr.js. | | emulador |
| j) Privacidade | Página atualizada e ligada ao código por testes. | privacidade.html | tests/play/verificar.py |

## h) O que estava no APK

Nos dois APK publicados da versão 102 (live e testes), `allowBackup` estava **ligado** e não havia regras de extração: o Android podia mandar os registos, sem cifra, para a conta Google da pessoa. Saída em `d-apk-102-allowbackup.txt`. A partir da 103: `allowBackup=false`, `fullBackupContent=false` e, para o Android 12 ou superior, regras que excluem tudo da cópia para a nuvem. A compilação falha se o APK final não o cumprir.

Uma cópia que o Android tenha feito antes **não desaparece** com a atualização: apaga-se na conta Google (Google Drive › Cópias de segurança).

### Segunda ronda do verificador e pergunta própria sobre a dose

O verificador reprovou também `8e0bafa` (`d-verificador-doses-2.md`, sem edições). Ficou corrigido:

- O peso, a altura e a temperatura ditados antes da dose já não se juntam a ela («pesa cinco vírgula dois cinco ml» dá 5,2 kg e 5 ml).
- Os minutos de uma hora nunca são a dose («às 10 e meia gotas de vitamina D» fica às 10:30, sem dose).
- «Point» como palavra comum em inglês já não é uma vírgula.
- «Dois ml e meio» fica inteiro também depois de uma hora ou de um dia.
- A vírgula colada só conta para o medicamento, nunca para o leite.
- **A pergunta fala da dose.** Antes dizia «Não percebi bem a hora». Agora diz «Não percebi bem a dose. Foi 30 ml?», com «Sim», «Deixar sem dose» e um campo para escrever outra. Quem saltar a pergunta vê o aviso na confirmação, antes de guardar. Pergunta sempre acima de 15 ml ou de 25 unidades.

| Prova | Antes (`9096195`) | Agora |
|---|---|---|
| `doses.test.js` (783 verificações, pelo texto, pela pergunta e pela confirmação) | 267 | 783 |
| Gerador do verificador, 4244 frases (semente 90210): certas que passaram a erradas sem aviso | | 0 (6 com pergunta) |

Saídas: `d-doses.txt`, `d-doses-antigo.txt` e `d-doses-gerador-2.txt`.

**Terceira ronda** (`d-verificador-doses-3.md`, sobre `fd14995`): reprovada, e corrigida.

- Uma resposta falada sem «ml» guardava outra dose («um vírgula cinco» ficava 5 ml, «não foram 30 ml, foram 3 ml» ficava 30). Agora a quantidade dita ganha ao «sim», a negada não conta, e o que não se percebe deixa o aviso.
- «Às 9h37 graus de febre» volta a ser temperatura.
- «Tinha febre e dei um vírgula cinco ml» dá 1,5 ml.
- «Brufen 40 mg/ml, 2,5 ml»: o que vem escrito no frasco não é dose.
- Gerador do verificador com a semente 80808, 4526 frases: 0 certas que passaram a erradas sem aviso (`d-doses-gerador-3.txt`).

**Quarta ronda** (`d-verificador-doses-4.md`, sobre `f0900ae`): reprovada, e corrigida com outro método.

- A resposta à pergunta da dose aceita só uma quantidade e palavras neutras. Uma hora, uma segunda quantidade, miligramas ou outra palavra («sim, às 5», «3 em vez de 30») não mudam nada: a app diz que não percebeu e o aviso fica. O preço é perguntar mais vezes.
- «100 mg em 5 ml de brufen» mantém os 5 ml, e «brufen às 9,5 ml» são 5 ml às 9.
- Na confirmação, «não foram 5 ml, foram 3 ml» muda o registo que tem 5 ml, e mais nenhum.
- Programa do verificador com 4046 respostas, faladas e escritas: 2879 certas, 871 com aviso, 296 sem resposta única, 0 erradas (`d-doses-gerador-4.txt`). Em `f0900ae` eram 440 as diferentes do esperado, nas duas formas juntas.

**Quinta ronda** (`d-verificador-doses-5.md`, sobre `4964dbc`): reprovada, e corrigida.

- «it was .5 ml» e «foram ,5 ml» dão 0,5 ml, e não 5 ml.
- «sim, à 1», «a dose 2», «sete e meia», «dei uma» e «não foram 3 ml» deixam o aviso.
- «dei 100 mg/5 ml de brufen e bebeu 120 ml» mantém os 5 ml: o leite já não conta como a outra dose do brufen.
- «não foram 5 ml, foram 10 gotas» guarda 10 gotas. «no, it was 3 ml, not 5 ml» já não muda o outro medicamento.
- Das 813 respostas feitas para enganar ficam 25 leituras, faladas e escritas, que o verificador marcou como duvidosas e que a app aceita: «cento e vinte», «zero vírgula zero cinco», «a half», «one and a half» e «2 doses» escrito. São o que a pessoa disse. Saídas em `d-doses-gerador-5.txt`.

**Sexta ronda** (`d-verificador-doses-6.md`, sobre `db53040` e `4f41de6`): reprovada, e corrigida com uma regra mais prudente.

- «100 mg/5 ml» tanto pode ser o frasco como a dose. A app passa a perguntar sempre «Não percebi bem a dose. Foi 5 ml?» e nunca deixa o medicamento sem dose em silêncio.
- Na semente em que o verificador perdia 230 doses («brufen 100 mg/5 ml e bebeu 120 ml» e formas parecidas) perdem-se 0 (`d-doses-gerador-6.txt`).
- «não, não foram 5 ml, foram 3 ml» muda só o brufen, também com leite na mesma lista.
- **Continua errado, como antes:** «paracetamol 40 mg/ml, e dei 2,5 ml» dá o paracetamol sem dose e um biberão de 2,5 ml. Vê-se na confirmação.

**Sétima ronda** (`d-verificador-doses-7.md`, sobre `d99c2c7`): reprovada, e corrigida.

- «brufen 40 mg/ml, 3 ml e biberão de 120 ml» dá 3 ml de brufen e 120 ml de leite. A vírgula que ficava depois do frasco separava a dose do nome.
- A pergunta do frasco é feita só ao medicamento desse frasco, e «4 g por 30 ml» (a medida do leite em pó) deixou de contar como frasco.
- Um ensaio meu da sexta ronda exigia a pergunta a todos os medicamentos da frase. Estava largo demais: em «100 mg/5 ml de brufen e meio ml de vitamina D», a vitamina D é clara. Passou a exigir a pergunta ao medicamento do frasco.

**Oitava ronda** (`d-verificador-doses-8.md`, sobre `f524191`): reprovada, e corrigida com uma regra mais simples.

- Limitar a pergunta ao medicamento do frasco, como fiz na sétima ronda, calou frases erradas. Desfiz essa parte. Agora, dita a concentração de um frasco, a app pergunta a dose de **todos** os medicamentos da frase, mesmo quando não encontrou dose nenhuma («Qual foi a dose?»). Pergunta mais vezes do que o preciso, e foi de propósito.
- Os testes que na sétima ronda exigiam «sem pergunta» na vitamina D e no paracetamol passaram a exigir a pergunta. É uma mudança de decisão, não um acerto dos testes à app.
- «dei vitamina D e brufen 3 ml», sem frasco, dá os 3 ml à vitamina D. Já era assim na 102. Na 103 a app passou a perguntar; a separação certa dos dois medicamentos vem na 104.

**Nona ronda** (`d-verificador-doses-9.md`, sobre `3b95277`): reprovada por uma falha, e corrigida.

- «amoxicilina 250 mg/5 ml, 4 ml, e brufen 3 ml» dava um biberão de 4 ml sem aviso, porque a app não conhece a amoxicilina. O texto do frasco só é agora retirado quando o medicamento desse frasco é conhecido. Continua a sair um biberão falso (5 ml, como na 102), mas com aviso.
- Em conversa, com a dose por dizer, «3 ml» mudava o biberão de 120 ml para 3 ml. Passou a ser a dose do medicamento. Já era assim na 102.
- «meio», sozinho e sem dose à vista, deixou de gravar 0,5 ml: pode querer dizer meia dose.
- As perguntas em conversa apareciam em português nas outras línguas. Estão traduzidas.

**Fica por corrigir, e já era assim antes:** «afinal foram 3 ml» na mesma frase guarda a primeira dose; «quarenta e quatro ml e meio» por extenso perde a dose. Com dois medicamentos por confirmar, «o brufen foi 3 ml» responde que não sabe qual corrigir. Ficam para a 104. A confirmação mostra sempre a dose antes de guardar.

**Décima ronda** (`d-verificador-doses-10.md`, sobre `d096ce6`): reprovada por duas falhas, e corrigida.

- **Medicamento desconhecido separado por vírgula.** «amoxicilina 250 mg/5 ml, 4 ml, brufen 3 ml» dava um biberão de 4 ml sem aviso. Em rondas anteriores corrigi uma ligação de cada vez, e sobrava sempre outra. Agora a regra não olha para a ligação: numa frase com mg por ml, um leite sem palavra de leite por perto leva sempre o aviso «Isto pode ser um medicamento, e não leite: confirma». Nas 1728 frases do verificador, por texto e em conversa, ficam zero biberões falsos sem aviso (`d-doses-desconhecidos-10.txt`). O biberão falso continua a aparecer, mas com aviso.
- **A primeira versão desta correção não chegava.** Só avisava até 30 ml, e «novalgina 50 mg/ml» dava um biberão de 50 ml calado. Foi a contagem do verificador que o mostrou. O limite saiu.
- **Resposta a outra pergunta.** Com «Quanto tempo mamou?» por responder, «15» passava o brufen a 15 ml sem aviso. Agora uma quantidade dita sozinha só muda a dose quando não pode ser de outro registo: outro medicamento, um leite até 30 ml ou, sem unidade, minutos, hora, peso, altura ou temperatura. Senão a app diz que não sabe qual corrigir e não muda nada. Em mãos livres di-lo em voz alta e volta a ouvir.
- **Horas com «e».** «às nove e trinta», «9 e 15», «nueve y cuarto» e «9h et demie» deixam de cortar a frase, e a dose volta a aparecer na pergunta.
- **Prova:** `doses.test.js` com 66 casos novos, 849/849. No código de `d096ce6` falham 55.
- **Fica por resolver, já assim antes:** «não 3 ml» sem vírgula, «3 ml às 9» e «tomou 3 ml» ainda mudam o leite, com o aviso da dose no medicamento.

**Décima primeira ronda** (`d-verificador-doses-11.md`, sobre `f8b15bd`): reprovada por uma falha, e corrigida.

- **A falha:** bastava «bebé» ou uma palavra de leite por perto para o aviso não aparecer. «dei ao bebé amoxicilina 250 mg/5 ml, 4 ml, brufen 3 ml» gravava um biberão de 4 ml calado.
- **A correção:** a app deixa de olhar para as palavras à volta e olha para a quantidade. Até 30 ml, ou igual ao número do frasco, leva sempre o aviso, a não ser que essa quantidade seja dita como leite («biberão de 15 ml», «15 ml de leite»). Acima de 30 ml não avisa, porque nenhuma dose chega lá. Isto tira os avisos a mais em «tomou 120 ml».
- **Também mudou:** o aviso passa a ser lido em voz alta em mãos livres. «foram 4», com um sono no rascunho, já não muda a dose. O mesmo com um leite até quatro vezes a quantidade dita.
- **Prova:** nas 276 leituras que o verificador escreveu para atacar a regra, os biberões falsos calados passaram de 164 para 0; nas 1728 da décima ronda continuam em 0 (`d-doses-desconhecidos-11.txt`). `doses.test.js`: 874/874; no código de `f8b15bd` falham 23.
- **Fica por resolver, já assim antes e sempre com pergunta:** «brufen 40 mg/ml, 3 ml e 15 ml de leite», sem «bebeu», dá um segundo medicamento «Brufen leite». Em francês, «neuf heures et quart» ainda corta a frase.

**Décima segunda ronda** (`d-verificador-doses-12.md`, sobre `c6227d0`): reprovada por duas falhas, e corrigida.

- **«amoxicilina 250 mg/5 ml com leite 4 ml»** contava como leite dito. Até 30 ml, a app só aceita agora «4 ml de leite» ou «biberão de 4 ml». «Com leite», «no biberão» e «antes do biberão» são maneiras de dar um medicamento.
- **Soro oral de 50 ml** dito na mesma frase passava a biberão sem aviso. Falha minha, da ronda anterior, ao deixar de avisar acima de 30 ml. O soro e as marcas mais comuns levam aviso em qualquer quantidade.
- **«1 miligrama por mililitro»**, no singular e por extenso, não era reconhecido. Agora é, também com «um» e «one».
- **Uma resposta sem unidade** («foram 10») em «Corrigir a falar» só muda a dose se não houver mais nenhum registo na folha.
- **Prova:** as três contagens do verificador dão 0 biberões falsos sem aviso: 552 leituras (eram 394), 276 leituras e 1728 frases (`d-doses-desconhecidos-12.txt`). `doses.test.js`: 888/888.
- **Decisão:** numa frase com mg por ml, um biberão pequeno dito só com «bebeu 20 ml» leva o aviso, mesmo sendo leite. É um toque a mais, contra o risco de guardar um medicamento como leite.
- **Fica por resolver:** em mãos livres, depois do aviso, responder «confirmo» ou «é leite» não grava nem é explicado. «Sim» grava.

**Décima terceira ronda** (`d-verificador-doses-13.md`, sobre `12c6de2`): **aprovada, com uma reserva**.

- **Reserva:** «brufen 40 mg/ml, 3 ml e redrate 60 ml» grava um biberão de 60 ml sem aviso. Acontece com sumo e com marcas de soro que a app não conhece. A dose do medicamento fica certa.
- **Decisão:** a 103 sai assim para os testes, porque nenhuma dose fica errada, e os nomes entram na 104.

## Emulador, segunda ronda (T-103r)

A execução 51265742296, sobre `9096195`, provou no Android 16 (API 36) o que faltava: um registo feito e a app parada à força 0 ms depois está lá; os dados da 101 abrem iguais (241 de 241); dados apagados ou estragados recuperam-se com um toque; desinstalar, instalar e recuperar da pasta com a frase-passe devolve os 242 registos; `ALLOW_BACKUP` não está no APK instalado.

Falharam dois pontos, ambos com o telemóvel cheio:

- **Da app:** sem espaço, o Android pode não abrir nenhuma base e o erro não diz porquê. A cópia interna falhava sem aviso. Agora a app avisa em Hoje, e o aviso sai quando a cópia se volta a fazer. Ensaio: `salvar.test.js`, T-103r, que falha no código antigo.
- **Do ensaio:** o Android apaga caches quando falta espaço, e ficavam 16 MB livres em vez de menos de 10. O ensaio enche outra vez até ficar cheio.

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

## A falha do emulador e o que ela revelou (T-103m)

A primeira publicação da 103 nos testes (`7a8d2c2`) falhou no emulador (51226680419, parte 6). O ensaio mexia no armazenamento da app e parava-a logo a seguir; a mudança ainda não tinha chegado ao disco e a app reabria como estava. A falha era do ensaio, mas a causa é real e existe **em todas as versões, também no live**: o browser só escreve o localStorage no disco segundos depois, até cerca de um minuto com várias escritas seguidas. Um registo feito mesmo antes de o telemóvel se desligar, ou de a app ser fechada à força, perdia-se sem aviso. É também a explicação do registo que faltou, 1 em 605, numa corrida anterior.

Correção: cada mudança passa também, no mesmo instante, para uma segunda base (IndexedDB, que escreve logo). Ao abrir, o que faltar volta a entrar, só no bebé certo e só se o resto estiver intacto. Com dados estragados, nada entra sozinho: a app propõe e a pessoa decide. O diário fica só no telemóvel e a 102 ignora-o.

**A primeira versão desta correção foi reprovada** pelo verificador independente (`d-verificador-5.md`, sem edições, commit `8c70793`), com duas perdas e uma mistura de bebés rara. Esse commit chegou a ser enviado para os testes antes de eu ter o veredicto. A publicação do site foi cancelada antes de sair. O desenho foi refeito:

| Achado | Agora | Ensaio (`morta.js`, T-103n) |
|---|---|---|
| A1 registar logo ao reabrir fazia perder o registo que ia voltar | Cada abertura da app tem a sua contagem | registaLogo, semBase |
| A2 bebé criado pela 102 no lugar de outro recebia os registos do antigo | Um lugar sem marca, com coisas de uma versão antiga, não recebe nada | lugar102, doisSemCopia |
| M1 telemóvel cheio: um registo que não coube perdia-se se a seguir coubesse outra mudança | A contagem só avança quando nada está à espera de espaço | cheio |
| M2 segundo bebé só aberto 7 horas depois | O que os registos ainda não têm espera por esse bebé, até 30 dias | outroDepois |
| M3 app morta outra vez logo depois de reabrir | O que volta a entrar fica no diário até estar nos registos | duasMortes |
| M4 segundo bebé criado e app morta: desaparecia | A lista de bebés também passa pelo diário | bebeNovo |
| B1 primeiro registo depois de atualizar | Reconhece o estado que a versão antiga deixou | depois102 |
| B2 dois toques criavam dois bebés | O segundo toque não conta | sem ensaio próprio |

Prova local, com o processo inteiro do Chromium morto: 0 em 10 no código antigo; no novo passam todas. Dezasseis erros de propósito em `d-erros-103m-saida.txt`: oito escaparam na primeira volta, porque os ensaios não chegavam à situação que diziam testar. Os ensaios foram reforçados e apanham agora os dezasseis.

**No Android do emulador** (51241893918, ainda com a primeira versão): o registo feito 1,5 s antes de a app ser parada estava lá; o feito no mesmo instante não. A escrita passou depois a fechar-se sem esperar pela página. O mesmo ensaio parou com o telemóvel cheio, porque tentava ler as cópias sem haver espaço. Passou a lê-las antes e depois de encher.

## O que o verificador independente encontrou

O verificador final reprovou o commit 040fae2. O relatório está em `d-verificador.md`, sem edições. Tudo o que encontrou foi corrigido. Os ensaios novos passam 9 em 22 no commit c5876ab e 22 em 22 agora (`d-juntar-antes-depois.txt`).

| Achado | Correção | Ensaio |
|---|---|---|
| G1 (grave) aceitar a primeira proposta podia deixar de fora os registos mais recentes e ressuscitar apagados | Junta todas as cópias e fica com a versão mais recente de cada registo, apagados incluídos | juntar cinco_minutos_depois, repartido |
| M1 remover um bebé com dados estragados apagava as cópias boas dele | Ficam 30 dias, marcadas como removidas | juntar remover_estragado |
| M2 começar outro bebé com uma proposta por responder misturava os dois | Pergunta sempre; na proposta aparece como outro bebé | juntar outro_bebe |
| M3 e L7 dois ensaios falhavam | Corrigidos em 2dd2d46 e c5876ab | migrar, salvar |
| L1 um ficheiro antigo ressuscitava apagados sem avisar | As marcas de apagado voltam das cópias | juntar so_apagados |
| L2 com uma proposta por responder não havia cópias diárias | Passa a haver | juntar pendente |
| L3 em uso normal só ficava uma cópia diária | Ficam sete | juntar sete_dias |
| L4 valores alterados por fora substituíam a cópia certa | A cópia certa fica | juntar alterado |
| L5 ecrã em branco se a rede caísse a meio de a app se recompor | Só troca os ficheiros guardados quando tem os novos todos | corte |
| L6 publicar no live deixava desatualizado o ficheiro da Play Store | `publicar.sh` gera-o | tests/play/verificar.py |
| L8 a verificação do APK aceitava excluir só uma subpasta | Exige a zona inteira | tools/ver-copia-android.sh |

Os erros de propósito dele que nenhum teste apanhava passaram a ter teste (D31 a D40).

As sequências ao acaso do verificador (registar, corrigir, apagar, estragar, importar, mudar, remover e repor bebés, atualizar) correram com 27 sementes e 1215 verificações, sem falhas. Antes, falhavam 3 em 56. Saída em `d-sequencias-ao-acaso.txt`. A semente 112 apanhou ainda um erro meu durante a correção (apagados a entrar num telemóvel vazio), que tem agora o ensaio `vazio_com_apagados`.

### Segunda verificação

O mesmo verificador voltou a verificar, num clone limpo do commit 3744046: confirmou os 12 achados corrigidos (um, o L7, só por leitura) e deu parecer favorável à publicação. O relatório está em `d-verificador-2.md`, sem edições. Correu 44 sequências ao acaso novas (1980 verificações) sem falhas. Encontrou dois casos médios e raros, que foram corrigidos antes de publicar. A terceira verificação, abaixo, confirmou essas correções.

| Achado | Estado |
|---|---|
| N-M1 bebé removido com cópias repartidas: reabrir trazia só uma | Corrigido: junta todas as cópias dele (juntar removido_repartido) |
| N-M2 remover um bebé marcava para apagar as cópias de outro que já esteve nesse lugar | Corrigido: só mexe nas do bebé removido (juntar rui_fica) |
| N-L1 «Continuar sem recuperar» com o relógio adiantado calava propostas futuras | Corrigido (juntar saltar_relogio) |
| N-L2 num telemóvel vazio, uma cópia antiga mostrava vivos registos apagados depois | Corrigido (juntar vazio_da_lista) |
| N-L3 app morta no primeiro pedido da recomposição e sem rede a seguir | Por resolver, ver abaixo |
| N-L4 o ensaio do D39 não apanhava o erro | Corrigido (1500 registos) |
| N-L5 erros de propósito sem teste | Dos 10 que escaparam, 4 têm agora teste (D47 a D50). Por cobrir: N4 e N10 (sem dano mostrado), N11 e N12 (não mudam o que se vê), N13 e N14 (passagem do GitHub) |

### Terceira verificação

Só às últimas correções, no commit 01ea3d6. Relatório em `d-verificador-3.md`, sem edições. Confirmou os quatro achados corrigidos e **voltou a reprovar**: com o telemóvel vazio, a proposta juntava as cópias de todos os bebés que tinham passado pelo mesmo lugar (R1). Era um defeito novo, criado pela correção do G1.

| Achado | Estado |
|---|---|
| R1 num telemóvel vazio, a proposta podia misturar dois bebés sem avisar | Corrigido: a proposta é de um só bebé, os outros aparecem em «Outros bebés» (juntar vazio_dois_no_lugar, vazio_so_o_segundo) |
| R2 um bebé que esteve em dois lugares, reaberto da cópia antiga, voltava incompleto | Corrigido (juntar dois_lugares) |
| R3 bebé removido volta a ser proposto, se a marca interna se perdeu e o nome mudou antes | Por resolver: propõe a mais, não se perde nada |

Os guiões dele, repetidos por mim depois da correção, passam 24 em 25 (falha só o R3), e 9 sequências ao acaso novas passam todas. Uma quarta leitura independente, só a esta correção, no commit 98a11a5, deu parecer favorável à publicação no live (`d-verificador-4.md`, sem edições): sem regressões, sem mistura de bebés por outros caminhos, e 22 sequências novas (990 verificações) sem falhas.

**A segunda versão também foi reprovada** (`d-verificador-6.md`, sem edições, commit `6240632`). Não chegou a ser enviada para os testes.

| Achado | Agora | Ensaio (`morta.js`, T-103p) | Antes / depois |
|---|---|---|---|
| C1 depois de recuperar de uma cópia, ou de recusar, o diário deixava de repor registos | O que foi escrito já neste lugar volta sempre; o resto espera pela decisão da pessoa | aposRecuperar, aposSaltar | `n1` / `n1,novo` |
| C2 tudo perdido e dois bebés: o segundo voltava sem o que foi registado depois da cópia | Ao abrir um bebé a partir da cópia, entra também o que o diário tem dele | segundoComCopia | `n2` / `n2,x2` |
| Outro bebé vazio da 102 no mesmo lugar | A marca conta o lugar todo | doisVazios | passa nos dois; protege contra voltar atrás |

**A terceira versão foi aprovada** para os testes (`d-verificador-7.md`, sem edições, commit `0139338`), com duas perdas raras que já existiam: D1 (três bebés, tudo perdido, e o terceiro aberto antes do segundo: o segundo volta sem o que foi feito depois da cópia) e D2 (começar outro bebé depois de recusar recuperar, e a app morrer meio segundo depois).

Ficam conhecidos, com gravidade baixa: C3 (duas mudanças do perfil, com a app morta entre elas, perdem a primeira), C4 (remover um bebé, criar outro no mesmo lugar e a app morrer em 4 segundos traz o removido de volta, sem mistura) e C5 (200 registos no mesmo instante).

## Horas de doses e registos por mostrar (T-103o)

A caça aos erros, 30 dias simulados com dois bebés e dois telemóveis (`d-caca-103.md`, sem edições), não encontrou registos perdidos nem misturados. Encontrou quatro erros, que o código da 102 também tem (o D não foi corrido lá):

| Erro | Exemplo | Agora |
|---|---|---|
| A. «Ontem» era menos 24 horas, errado à volta da mudança da hora | 25/10 às 00:10, «dei paracetamol 2,5 ml às 23:40» ficava às 00:10 | Conta dias de calendário |
| B. Na hora repetida de outubro, os formulários gravavam uma hora a menos | Dose às 01:30 ficava uma hora antes | Se a hora não foi mexida, fica o momento certo |
| C. Sem espaço nenhum, trocar de bebé reabria o mesmo, sem aviso | | Avisa e não troca |
| D. O que chegava do outro telemóvel só contava depois de o envio acabar | «Quando foi o último paracetamol?» dizia que não havia | Conta logo que chega |

Prova: `tests/assistente/caca/casos.js`, 11 de 27 no código antigo e 27 de 27 no novo (`d-casos-103.txt`). Um caso da semente 10 ficou por explicar: com o telemóvel cheio, o simulador não viu o aviso; os dados ficaram certos.

## Os oito pontos pedidos, e o que os prova

| Ponto | Prova | Onde foi testado |
|---|---|---|
| a) sem nada ligado, nenhum registo sai | `soaqui`, e o «Verificar tudo» recusa qualquer pedido para fora | Local e GitHub |
| b) GitHub antigo: família cifrada ou só neste telemóvel | `migrar`, zona `passagem`, `perdas` cena ficar_so | Local e GitHub, com servidor imitado |
| c) apagar com confirmação, «Anular» e 30 dias (T-01) | `salvar-1` cena apagar, `dados-aviso-anular` | Local e GitHub |
| d) cópias internas que nunca trocam uma boa por uma má | `salvar-1` cenas copias e espaco, `juntar` cenas sete_dias e alterado | Local, GitHub e emulador (parte 6) |
| e) dados em falta ou estragados | `salvar-2`, `perdas` cenas oito_meses e registos_invalidos | Local, GitHub e emulador (parte 6) |
| f) formatos 63, 81, 83, 101, 102 e JSON, sem duplicar nem misturar | `salvar-3`, `salvar-4`, `juntar-*`, `versao-63/81/83/101` | Local e GitHub; a 101 também no emulador |
| g) reinstalar e recuperar da pasta | `salvar-4` cena pasta | Local e GitHub, com o Android imitado; emulador: ver o estado abaixo |
| h) `allowBackup` desligado no APK final | `tools/ver-copia-android.sh`, que faz falhar a compilação | GitHub, no APK de testes compilado |

Nada disto foi testado num telemóvel real.

## Fica por resolver

- Se a app for morta exatamente no primeiro pedido com que se recompõe de uma atualização, e a seguir não houver rede, não abre até voltar a haver rede. Os registos não se perdem.
- Dois erros de propósito na passagem do GitHub para a família não são apanhados por nenhum teste: não reler o que outra janela mudou, e fechar a folha durante a espera não cancelar. O código está certo hoje, mas um erro futuro aí podia passar.

- Se faltar só a lista de marcos de origem, sem nada escrito pela pessoa, a app diz «Faltam registos» sem ser preciso. Preferiu-se avisar a mais.
- Um mês que passe a dizer exatamente «lista vazia», ou um registo alterado sem o ficheiro deixar de se ler, não se distingue de uma mudança normal, e a app não o propõe recuperar. A cópia interna com os valores certos fica guardada, mas «Recuperar» não troca os valores, porque a hora do registo é a mesma. É preciso corrigir à mão.
- Um registo apagado com o relógio do telemóvel mais de 30 dias atrasado não aparece em «Apagados recentemente».
- Um registo feito no mesmo instante em que o telemóvel se desliga pode perder-se: a escrita leva alguns milissegundos, mais num telemóvel lento.
- Se o telemóvel se desligar segundos depois de repor ou importar uma cópia, é preciso repetir a reposição: o diário das últimas mudanças só guarda os registos, não as importações. Um telemóvel sem IndexedDB fica sem esse diário.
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

- `tempo` falhava ao acaso também na 102: exigia que nenhuma de 45 medições passasse de 100 ms, e uma pausa da máquina bastava. O limite passou a ser por pergunta (mediana de 3), com a pior medição isolada escrita no resultado. Um atraso de propósito de 110 ms numa pergunta continua a ser apanhado (saída não guardada). É uma mudança do teste, não da app.
- `salvar.test` lia a página antes de ela ter os scripts, logo a seguir a uma navegação. O teste passou a esperar por eles.
- `passagem-adversarial` falhou em duas execuções do GitHub (51141713171 e 51161785401), sempre com 90 s à espera do fim da passagem. Causa provável, reproduzida com um ensaio próprio mas não observada diretamente no GitHub: se a app morre a meio da passagem e volta a abrir logo, o fecho da janela morta ainda está preso, e o toque em «Passar» dava só um aviso e não fazia mais nada. Era um defeito da app. Agora espera até 6 segundos antes de dizer que há outra janela a passar. Ensaios: `14-adversarial.js fecho` (falhava antes da correção) e `fechoduas`.
- `salvar-2` falhou uma vez no GitHub (51161785401): o ensaio procurava as letras «g2» no identificador para saber de que bebé era o registo, e essas letras também aparecem ao acaso na parte da hora. Passou a comparar com os registos do outro bebé. O resultado esperado não mudou.
- `adversarial7` falhou uma vez no GitHub (51187668904) e passou sozinho. O ensaio matava a app logo a seguir a mandar remover um bebé. Desde a 103, a app escreve primeiro a cópia e só depois apaga, por isso numa máquina lenta a morte chegava antes de a remoção começar: o bebé e a chave dele ficavam inteiros, como devem. O ensaio passou a esperar pelo início do apagar, com o mesmo resultado esperado, e juntou-se `mortaAntes`, que prova que nada se perde no outro caso. Os dois passaram dez vezes seguidas nesta máquina.
- `facil`, «um puxão não conta como toque», falhou no GitHub (51253013910) e passou sozinha. A app ignora toques durante 400 ms depois de um puxão, porque o toque do browser vem logo a seguir. O ensaio pedia o toque de fora da página, e com a máquina cheia chegava tarde. Com um atraso forçado de 500 ms falha sempre. Agora sai da própria página quando o dedo levanta, e apanha a app se lhe tirarmos a proteção.
- `morta-7`, «segundoComCopia», falhou uma vez com a máquina cheia («list is not defined»). O ensaio tomava o «voltar» do histórico pela página nova, a mesma causa de `lingua-escolha`. Agora marca a página antiga e espera pela seguinte.
- `lingua-escolha` falhou uma vez no GitHub (51245523684) e passou sozinha. A app recua no histórico antes de trocar de bebé, e o ensaio tomava esse recuo pela página nova. Reproduzido com a página 600 ms mais lenta: falha antes, 56 em 56 depois. O ensaio passou a esperar pelo segundo bebé.
- `voz` («navegador sem voz: mensagem clara», 51206999254) e `facil` («com a folha deslocada, puxar não fecha (sem barra de Guardar)», 51213662452) falharam uma vez cada no GitHub e passaram sozinhos. A causa é a mesma: os ensaios mediam o ecrã ao fim de um tempo fixo, com a animação ainda no princípio, porque a máquina partilhada estava sem desenhar. Reproduzido parando a animação no instante 0: a mensagem está escrita na página mas lê-se vazia, e a barra «Guardar» está fora do ecrã, com o mesmo erro. Em 1138 tentativas com a animação livre não falhou nenhuma. Que a máquina do GitHub esteve parada nesses momentos é a explicação provável, não foi observado. Os ensaios passaram a esperar pelo fim da animação, até 15 segundos, e exigem o mesmo que antes.

## Falha de ponta a ponta explicada (T-103s)

A parte `ponta-a-ponta` falhou uma vez no GitHub (51277885784, no ramo da 104): «elle a dormi à quatre heures 1 heure», em francês, ficou guardado como nota. Não foi acaso. A app lia 4:01 em vez de «às 4, durante 1 hora», e o erro só se via a certas horas do dia, quando o conjunto calhava depois das 4 da manhã. O erro já existia na 103 e nas anteriores. Corrigido na 103, com 4 casos em `hora-entre.test.js`: 3 falham no código antigo e passam no novo.

## Falha de `adversarial5` explicada («Atualizar acesso na conta Google»)

No GitHub, em `f524191`, este ensaio falhou uma vez (59/60) e passou quando correu sozinho.

- **Causa:** está no ensaio. Lia o texto da folha 300 ms depois de a abrir, e o aviso «Esta conta já guarda o acesso de uma família» só aparece quando o servidor responde. Num computador lento, o aviso chegava depois dessa leitura, mas ainda a tempo de estar à vista antes do toque em «Guardar».
- **Prova:** com a resposta do servidor atrasada 500 ms e 1,5 s antes do toque, o ensaio antigo falha sempre da mesma maneira. O novo lê a folha logo antes do toque e passa.
- **A app não mudou.** Com o toque dado 350 ms depois de preencher, sem tempo para ler o aviso, também não substitui em silêncio.

## Emulador, terceira ronda (sobre `12c6de2`)

- **Resultado:** 64 de 65 no APK de testes ([51335066108](https://github.com/lewaluigi/app-afonso/actions/runs/51335066108)) e 62 de 63 na segunda corrida ([51339395564](https://github.com/lewaluigi/app-afonso/actions/runs/51339395564)). O APK novo não saiu.
- **O que falhou:** só «telemóvel cheio (menos de 10 MB livres)», que é uma condição do ensaio e não uma resposta da app. O telemóvel ficou com 16 384 KB livres nas duas.
- **Causa provável:** é espaço que o sistema guarda para si. A app já não conseguia abrir a base e avisou, e os pontos seguintes do telemóvel cheio passaram.
- **O que mudou:** o ensaio tenta escrever mais 1 MB e só aceita o telemóvel como cheio se o sistema responder «sem espaço». O código da app não mudou.
- **Também no mesmo commit:** os ensaios `morta`, `respostas` e `tempo` deixam de falhar por uma pausa da máquina (`e-diario.md`).

## Fecho da 103 (`f72eac4`)

| O quê | Resultado | Onde |
|---|---|---|
| «Verificar tudo» | verde | [51345831415](https://github.com/lewaluigi/app-afonso/actions/runs/51345831415) |
| Emulador, com o APK anterior e o ensaio corrigido | verde | [51345856941](https://github.com/lewaluigi/app-afonso/actions/runs/51345856941) |
| Compilação, emulador com o APK novo e publicação | verde, 65 de 65 | [51352642642](https://github.com/lewaluigi/app-afonso/actions/runs/51352642642) |
| `afonso-beta.apk` | v201, versão 103, 23/12 às 14:52 UTC | Release `apk` |
| Cópia automática do Android | desligada no APK final (`allowBackup=false` e regras do Android 12) | registo da mesma compilação |
| `app.js` dentro do APK publicado | igual ao do commit | comparado com `cmp` |

O site de testes não foi aberto a partir desta sessão: a rede não o permite. Nada foi testado num telemóvel real.

## Rede de segurança dos medicamentos (T-103t)

Pedida pelo dono em 23/12, em vez de mais regras por frase. Código: `web-beta/rede.js` e `web-beta/palavras.js`. Tudo o que está nesta secção foi testado localmente, em Chromium sem ecrã. Nada foi testado num telemóvel real.

**O que faz**

- Um medicamento dito ou escrito só é gravado depois de uma confirmação própria: nome, dose e hora em letra grande, com a frase original por baixo. Com várias tomas, há uma confirmação para cada uma. Em mãos livres, cada toma precisa do seu «sim».
- A dose fica vazia se a frase tiver mais do que uma quantidade, uma negação ou correção, dois medicamentos, ou uma dose fora do habitual para a app. Os botões mostram só quantidades que estão na frase. A dose precisa de unidade, e uma hora no futuro é recusada.
- Se a frase falar de um medicamento e nenhum registo o tiver, a app avisa e propõe registar. O aviso também aparece depois dos conselhos de saúde.
- Se já houver uma toma do mesmo medicamento até 30 minutos antes ou depois, a app pergunta.
- Cancelar diz qual a toma que não ficou registada.
- A app nunca diz se uma dose é segura nem sugere quantidades.

**Como sabe que se falou de um medicamento**, por esta ordem: uma lista de nomes; palavras gerais («xarope», «antibiótico», «gotas») e unidades que só os medicamentos têm; uma palavra que não é corrente na língua; e uma parte da frase com um verbo de dar, uma quantidade pequena ou uma hora, sem nada que a explique (leite, comida, fralda, sono). Esta última regra, sozinha e sem lista nenhuma, apanhou 1300 das 1586 frases com toma dos quatro primeiros conjuntos.

**Garantia por construção.** Nenhuma lista nem regra apanha todas as maneiras de dizer um medicamento. Por isso, quando sobra alguma coisa por explicar numa frase, a folha de confirmação diz «Não percebi nenhum medicamento nesta frase.», com o botão «Registar toma» ao lado. É uma linha discreta, que não interrompe. Com sinais de alarme aparece por baixo dos conselhos.

**Frases cegas.** Conjuntos de 500 frases, em cinco línguas, escritos por agentes que não viram o código. Cada conjunto é cego só na primeira passagem. As saídas estão em `d-rede-cegas.txt`.

| Conjunto (500 frases, primeira passagem) | Gravadas sem confirmação | Perdidas sem aviso (leituras) | Frases com perda | Dose errada já escrita |
|---|---|---|---|---|
| 1 | 1 (um nome com dois espaços, que o teste não reconheceu) | 59 | | 4 |
| 2 | 0 | 43 | | 0 |
| 3 | 0 | 6 | | 0 |
| 4 | 0 | 17 | | 0 |
| 5 | 0 | 4 | 2 | 0 |
| 6 | 0 | 5 | 3 | 0 |
| 7 | 0 | 11 | 5 | 0 |
| 8 | 0 | 5 | 3 | 0 |
| 9 | 0 | 4 | 3 | 0 |

As contagens são por leitura: cada frase de texto é lida também como conversa contínua. No conjunto 9 houve ainda 4 leituras em que só apareceu a linha discreta com «Registar toma». Depois das correções, os nove conjuntos dão zero perdidas. Os conjuntos 5 a 9 mostram porque foi precisa a garantia por construção: por mais regras que haja, ficavam sempre 2 a 5 frases em 500.

**O que custa ao utilizador.** Em 1701 frases normais de voz, sem medicamento, a app faz uma pergunta sem razão em 24 (1,4%). A linha discreta aparece em cerca de uma em cada cinco. Nas frases normais escritas de propósito para enganar, a pergunta aparece em cerca de uma em cada quatro. Na maior parte das tomas a dose tem de ser tocada ou escrita: a regra pedida esvazia-a sempre que há mais do que uma quantidade na frase, mesmo que a outra seja leite ou temperatura.

**Primeiro verificador independente: reprovada.** O relatório está em `d-verificador-rede.md`, sem edições, sobre o commit 8c4060d. Nenhuma toma foi gravada sem confirmação, mas havia seis defeitos graves, todos corrigidos e com teste:

| Defeito | Correção | Teste |
|---|---|---|
| G1 Uma toma contada na mesma frase que uma pergunta perdia-se sem aviso | A app distingue «já dei brufen?» de «dei brufen há 2 horas posso dar mais?» | G1 em `rede.test.js`, erro R18 |
| G2 Com mais de 300 letras e um sinal de alarme, a toma do fim perdia-se | O aviso lê a frase inteira | G2, R19 |
| G3 «Guardar sem dose» estava tapado e não se conseguia tocar | O botão subiu e a barra deixou de tapar o conteúdo | G3 com toque real, R20 |
| G4 Aparecia uma letra de vitamina que ninguém disse | «a» e «e» só contam quando estão escritas como letra da vitamina | G4, R21 |
| G5 «2 da tarde» ficava 02:00; «ontem» e «há 2 horas» eram ignorados | A hora do aviso lê a parte do dia, «ontem» e «há…» | G5, R22 e R23 |
| G6 Em mãos livres, um «sim» gravava com a folha já fechada | Fechar a folha desliga o microfone e a confirmação | G6, R24 |

Também tinham ficado por apanhar cinco dos erros que o verificador pôs de propósito (m7, m8, m9, m12 e m13): têm agora teste (R25 a R29).

**Segundo verificador independente: reprovada.** O relatório está em `d-verificador-rede-2.md`, sem edições, sobre o commit 2f749d7. Em 2361 leituras, nenhuma toma foi gravada sem confirmação. Havia dois defeitos:

| Defeito | Correção | Teste |
|---|---|---|
| R1 Numa pergunta curta com «?», 17 frases perdiam a toma sem aviso | Uma pergunta que fala de um medicamento avisa sempre, ou diz «Esta pergunta não registou nenhuma toma», com o botão «Registar toma» | R1 em `rede.test.js`, erro R31 |
| R2 Em 19 frases, a hora ou o dia já vinham errados e sem alerta (já era assim em f72eac4) | «anoche a las 9» e «há 1h30» ficam certas; quando sobra na frase um dia ou uma hora por usar, a confirmação pede «Confirma também a hora» | R2, erro R32 |

O erro m8, que tinha passado, tem agora teste próprio (R26).

**Terceiro verificador independente: reprovada por um defeito.** O relatório está em `d-verificador-rede-3.md`, sem edições, sobre o commit c9f17b8. Em 3618 leituras, zero tomas gravadas sem confirmação, zero perdidas sem aviso e nada pior do que em f72eac4.

| Defeito | Correção | Teste |
|---|---|---|
| D1 Em 37 frases, a única quantidade não era a dose («dei parte dos 5 ml», «com 5 ml de água», «sobraram 5 ml»), e a confirmação já a trazia escrita sem aviso (já era assim, e pior, em f72eac4) | A dose só vem escrita se a frase for simples: quem deu, um medicamento, uma quantidade e quando. Com qualquer outra palavra fica vazia, com a quantidade dita num botão | D1 em `rede.test.js`, erro R33 |

**Confirmação do mesmo verificador: reprovada por uma variante do mesmo defeito.** Relatório em `d-verificador-rede-4.md`, sobre o commit 74e6752. O convite passou. Em 29 frases, como «dei brufen às 14h, 5 ml de antibiótico», todas as palavras eram inofensivas, mas a quantidade era de outra coisa (D1b). A regra passou a exigir também a forma da frase: a quantidade encostada ao nome, um só medicamento, um só momento, e quem deu antes do verbo. Teste: D1 em `rede.test.js`, erros R33 e R34.

**Segunda confirmação: aprovada, com uma ressalva.** Relatório em `d-verificador-rede-5.md`, sobre o commit fba3329: 2736 leituras, zero gravadas sem confirmação, zero perdidas. A ressalva eram três frases raras («dei meio 5 ml de brufen»), em que a dose ainda vinha escrita. Pela regra do dono, uma dose errada sem aviso corrige-se antes de publicar: corrigido a seguir, com «há 5 ml», «dá 5 ml» (ninguém disse que foi dado) e «às 14h e 3 à menina» (outra toma, e não 14:03).

Não é mais uma lista de palavras perigosas. É o contrário: uma lista curta das palavras que não mudam nada, e tudo o resto esvazia a dose. O custo é um toque a mais em quase todas as frases compridas.

**Passam para a versão seguinte (não reprovam):** as horas e dias errados da lista única do terceiro verificador (127 frases, 103 delas com pedido para confirmar a hora em todos os modos e 11 sem alerta em nenhum, como «às 14h da véspera» e «às 14.30»), «brufen às 10h e ben-u-ron às 14h» que abre o segundo com a hora do primeiro e avisa que falta o outro, e os restantes menores do mesmo relatório.

**«Verificar tudo» 51484107604 (74e6752), vermelho em duas zonas, explicado.** Na zona «copia», duas frases novas do convite usavam `{n}` em vez de `{a}`, a forma deste ficheiro, e a verificação das traduções não as reconhecia: corrigido na app. Na zona «dados», a folha nova que explica porque não chegou nenhum registo, pedida pelo dono, abria ao entrar numa família vazia e o robô não a fechava: o teste passou a confirmar o texto e a fechá-la com o botão, como faz uma pessoa. As outras zonas passaram.

**Depois de publicar nos testes (`9c47843`): três falhas encontradas por nós, corrigidas no ramo de trabalho.**

| Falha | Quando acontece | Correção |
|---|---|---|
| Toma gravada sem confirmação, ou frase perdida com um erro | Só com a atualização da 102 cortada a meio, na abertura em que ficam ficheiros das duas versões (`ledger.js` antigo grava sem perguntar; sem `rede.js` ou com `vozfix.js` antigo a frase perde-se) | A app só abre com a rede completa e, se faltar, pede tudo outra vez. Uma frase que dê erro a meio volta à caixa, com um aviso |
| «às 14h e 7 à menina» ficava 14:07 e a segunda toma sem aviso | Um número seguido de uma pessoa | A hora fica 14:00, a dose vazia e a folha avisa |
| «it has 5 ml of calpol», «il a 5 ml de doliprane» com a dose escrita | Ter, sem ninguém dizer que deu | Dose vazia |

Prova da primeira (T-103u, `tests/assistente/salvar2/misturas.js`): 140 de 160 no código publicado, 140 de 140 no corrigido, e 176 de 176 com 24 misturas ao acaso (`d-misturas.txt`). O corrigido recompõe-se mais vezes e por isso tem menos verificações por mistura. Quando ficam antigos o `app.js` e o `ledger.js`, a app é nessa abertura a 102, com o comportamento da 102. As outras duas: S4 e P4 em `rede.test.js`.

**«Verificar tudo» 51522428351 (c5cf550), vermelho na parte «tempo»: regressão verdadeira, corrigida.** A primeira pergunta passou de 99 ms (51469224430) para 170 a 270 ms nas execuções seguintes, no processador 4 vezes mais lento, e o limite é 250. Não era a carga da máquina, como primeiro escrevi. A causa: desde a segunda verificação a rede lê também as perguntas, e montava aí a sua lista de palavras. Passa a montá-la com a app parada, logo depois de abrir, e mais depressa. Medido nesta máquina: 92 a 146 ms em cinco corridas, com as mesmas palavras nas cinco línguas. O ensaio e o limite não mudaram.

**Convite da família (pedido de 24/12).** Relatório em `d-convite.md`. No teste com dois telemóveis simulados, com o código antigo, quem convida tem 23 registos, o browser recebe 23 e a app da Mãe fica com 0: é o problema que o utilizador viu. Na 103, o convite aberto num browser Android mostra primeiro «Copiar código», para colar na app. O histórico do browser continua a guardar a ligação completa, o que uma página não consegue apagar; o «Ler QR» dentro da app, na 104, evita passar pelo browser.

**Falha da zona «salvar» no GitHub (execução 51469224430, commit 2f749d7), explicada.** A parte `dados-voltar` correu às 00:05, hora de Lisboa. O teste cria registos a partir de «há 10 minutos» e desliza um deles na lista de hoje. A essa hora o registo mais recente é de ontem, às 23:55, e a lista de hoje está vazia: o teste não tinha em que tocar. Com o relógio parado, a mesma lista tem 17 linhas às 23:50, 0 às 00:05 e 1 às 00:12, o que também explica porque passou na repetição. A app estava certa e nenhum registo se perdeu. O teste corre agora num fuso em que são 14 horas; o que verifica não mudou.

**Erros de propósito:** `d-erros-103t.py`, saída em `d-erros-103t.txt`.

**A dose nunca vem preenchida (T-103v, pedido do dono de 24/12).** O verificador da 104 mostrou que uma quantidade dita sem o zero («dei vírgula cinco ml», «point five») aparecia já escrita e dez vezes maior, e a 103 tinha a mesma falha nos medicamentos comuns. Em vez de mais regras por frase, a app deixou de escrever a dose:

| Situação | Antes | Agora |
|---|---|---|
| Frase simples («dei 5 ml de brufen às 14h») | Dose já escrita, bastava confirmar | Campo vazio, com «Ouvi: 5 ml», «Outra dose» e «Não sei a dose». Sem escolher não se grava |
| Quantidade incompleta, várias quantidades, negação, valor fora do habitual | Campo vazio com as quantidades da frase para tocar, ou, sem o zero, dose errada já escrita | Campo vazio e sem botão do que se ouviu: a pessoa escreve, ou toca em «Não sei a dose» |
| Dose em dúvida | Pergunta «Foi 0,5 ml?» com um «Sim» | Não há pergunta: vai para a confirmação, com o campo vazio |
| Mãos livres e conversa contínua | Um segundo «sim» gravava a toma | Nenhum «sim» grava um medicamento. A app diz o nome e a hora, nunca a dose, e pede a escolha no ecrã |
| Corrigir o registo na lista | O formulário trazia a dose ouvida | Vem vazio, e a lista diz «dose por confirmar» |

Mudou o resultado esperado de testes que pediam a dose já escrita, porque o dono mudou o que a app deve fazer; a razão está escrita em cada um. A resposta a perguntas como «quantos ml de brufen posso dar?» fica para a 104.
