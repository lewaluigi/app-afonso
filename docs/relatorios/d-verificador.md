# Verificação independente final da versão 103

Commit verificado: 040fae2, em clone limpo. `web/` (102) é igual ao commit 81bf9bf. Tudo correu no Chromium desta máquina, com servidores simulados e só em 127.0.0.1. Nada foi testado num telemóvel nem no emulador. Não alterei a app, não fiz commits nem push.

Os comandos correm na pasta do clone, com `export NODE_PATH=/opt/node-tools/node_modules`. Os guiões estão em `achados/` (sem commit). Precisam da 102 em `achados/live/v102`, extraída com `git archive 81bf9bf web`.

## Achados

### G1. GRAVE: aceitar a primeira proposta de recuperação pode deixar de fora os registos mais recentes, desfazer correções e ressuscitar apagados, sem aviso

**Passos**
1. Atualizar da 102 para a 103 (fica a cópia «Antes de atualizar»).
2. No mês atual, apagar 6 registos, corrigir 2 e registar 3. A cópia diária é feita.
3. O mês atual fica ilegível. Reabrir a app.
4. A app mostra duas cópias. A primeira é a mais antiga, por ter mais registos («recupera 43», contra «recupera 40» da diária). Tocar em «Recuperar» na primeira.

**Esperado:** fica tudo como na cópia mais nova, ou a app continua a propor o que falta. Os apagados continuam apagados.

**Obtido:** «44 registos repostos» e «Continuar». Faltam os 3 registos novos, as 2 correções voltaram ao valor antigo e os 6 apagados estão vivos. Não há nova proposta, nem depois de reabrir.

**Atenuante:** a cópia certa continua em «Recuperar dados». Ao aceitá-la à mão, os 3 registos novos voltaram. Mas nada diz à pessoa que falta alguma coisa.

**Quando acontece:** quando uma cópia mais antiga tem mais registos vivos do que a mais nova, ou seja, quando se apagou mais do que se registou desde essa cópia. Precisa também de um estrago, que é o caso para que a versão foi feita. Contraria as promessas 3 e 5.

**Causa:** `web-beta/salvar.js`, `svCheck`, linha 161, `if (one && m !== best) continue;`.
- Só são consultadas a cópia mais nova e a que tem mais registos.
- Ao aceitar a primeira, a app faz antes uma cópia «Antes de importar ou repor» do estado estragado. Essa passa a ser a mais nova, e a diária boa nunca mais é consultada.
- A ordenação por número de registos (`miss.sort`, linha 168) põe a mais antiga em primeiro lugar.

**Repetir**
- `node achados/perde_novos.js`
- `node achados/ressuscita.js` (5 de 5 apagados voltam vivos, com o mês em falta e com o mês ilegível)
- `node achados/acaso.js todas 112 1 45` (o mesmo efeito, encontrado ao acaso; também na semente 207)

### M1. MÉDIO: remover um bebé com dados estragados apaga de vez as cópias boas dele

**Passos:** dois bebés, o segundo com uma cópia interna de 199 registos. Os dados do segundo estragam-se. A partir do primeiro bebé, Bebés › Remover.

| Estado do segundo bebé | Cópias depois de remover |
|---|---|
| Perdeu os registos (aparece como «Bebé») | nenhuma: perda total |
| Falta um mês | só uma, com 160 registos |
| Aberto antes, com «Continuar sem recuperar» | só uma, com 160 registos |

**Esperado:** a cópia com os 199 registos fica 30 dias. A folha de remover diz «Ficam 30 dias em Recuperar dados», e a de recuperar diz «As cópias não se apagam».

**Causa:** `svGone` responde «ok» quando não há nada para copiar (`err === 'empty'`). A seguir, `svGoneEnd` (salvar.js, linha 219) apaga todas as cópias do bebé sem ver se a nova as cobre. Também apaga os originais ilegíveis guardados à parte.

Contraria a promessa 4. A perda é definitiva, mas exige um estrago e uma remoção pedida pela pessoa; por isso não a classifico como grave.

**Repetir:** `node achados/alvo.js remover_estragado`

### M2. MÉDIO: uma cópia de um bebé pode entrar no perfil de outro sem pergunta

**Passos**
1. Há cópias da Bia e o armazenamento é apagado. A app propõe recuperar.
2. A pessoa vai a «Procurar noutras cópias», fecha, e começa um bebé novo, Rui (5 registos).
3. A proposta continua pendente. Tocar em «Recuperar» na linha da Bia.

**Esperado:** a pergunta «parece ser de outro bebé».

**Obtido:** 106 registos misturados no perfil do Rui, sem pergunta. Acontece logo e também depois de reabrir. A linha mostra o nome da Bia, mas nada avisa que é outro bebé.

**Causa:** `svget` (salvar.js, linha 303), na parte `!svOwn()`. Um perfil sem marca aceita a cópia como sua. A marca nunca chega a ser criada enquanto houver proposta pendente, porque `svDaily` pára (linha 174).

**Repetir:** `node achados/alvo.js mistura_marca`

### M3. MÉDIO (publicação): um teste obrigatório falha neste commit

`tests/assistente/migrar.test.js` dá 110/111, sempre (3 corridas diretas e pelo `tools/verificar.js`). O teste espera «351 registos» e a folha diz 340.
- A correção b182e63 passou a contar só os registos vivos (`ghLocalN`, cloud.js, linha 636) e o teste não foi atualizado. No commit 150ceee dá 111/111.
- A app está certa, o teste é que está velho.
- O teste corre em `pages.yml`, em `apk-beta.yml` e na zona «sincronizacao» do «Verificar tudo». A publicação fica recusada. O relatório não o diz.

**Repetir:** `node tools/verificar.js --tudo --trabalhos 1 --zona sincronizacao`

### L1. LIGEIRO: a marca de apagado pode perder-se na recuperação, e um ficheiro antigo ressuscita os registos calado

- Se o que falta forem só registos apagados, a app diz «Não há cópias internas com o que falta», embora a cópia os tenha.
- «Apagados recentemente» passou de 13 para 1.
- Importar depois um ficheiro antigo trouxe 12 de 12 de volta, sem o aviso «foi apagado depois».
- **Causa:** `svMissing`, `!l ? !r.x : …`.
- **Repetir:** `node achados/alvo2.js so_apagados`

### L2. LIGEIRO: com a proposta por responder, deixa de haver cópias diárias

Fechando a folha e registando durante 10 dias (simulados sem reabrir), não se fez nenhuma cópia nova. Atenuante: a proposta volta a cada abertura. Causa: `svDaily`, linha 174. Repetir: `node achados/alvo.js pendente_sem_copias`

### L3. LIGEIRO: em uso normal há uma só cópia diária, e não as 7 anunciadas

- 10 dias simulados de abrir, registar 5 e sair deram 1 cópia diária.
- Ao abrir, a cópia da véspera é igual e só muda de data. A seguinte substitui-a.
- Nenhum registo se perde com isto, mas fica uma só cópia diária, sem outra se essa se estragar.
- `privacidade.html` diz «uma por dia (as 7 mais recentes)».
- **Repetir:** `node achados/diarias.js`

### L4. LIGEIRO: valores alterados sem mudança de hora substituem a cópia boa

- Alterei 29 valores no armazenamento sem estragar o ficheiro. Depois da cópia seguinte no mesmo dia, nenhuma cópia tinha os originais.
- `svCovers` (linha 49) compara só o identificador e a hora.
- Isto desmente uma frase do relatório (ver abaixo).
- **Repetir:** `node achados/alterado.js`

### L5. LIGEIRO: ecrã em branco possível ao atualizar com rede muito má

- Acontece a quem abriu a 102 por um atalho («?a=feed»). A app deita fora os ficheiros guardados depois de um só pedido à rede (app.js, linhas 18 a 20). Se a rede falhar a seguir, a mensagem não aparece, porque está no próprio app.js.
- Com 10 % de falhas e até 1,2 s de atraso, houve uma abertura em branco durante 12 s. Com 60 % de falhas, houve várias seguidas.
- Se a rede cair logo após esse pedido, aparece a página de erro do browser até haver rede.
- Com 3 a 5 % de falhas, 10 ciclos de 10 correram bem.
- Os registos nunca se perderam.
- **Repetir:** `VER=1 node achados/sw.js.test.js`, `VER=1 node achados/sw-fraca.js`, `VER=1 node achados/corte.js`

### L6. LIGEIRO (publicação): o guião de publicação deixa o AAB por atualizar

- Depois dos passos de `docs/live/publicar.sh`, `tests/play/verificar.py` falha (120/121), porque `aab-play.yml` já não corresponde ao `apk.yml`. Esse teste faz parte do «Verificar tudo».
- Falta correr `python3 tools/gerar-aab.py`.
- Até lá, o AAB da Play Store sairia com a cópia do Android ligada, ao contrário do que diz a página de privacidade. Depois de o gerar, a cópia fica desligada, mas o AAB não corre a verificação.

### L7. LIGEIRO: `salvar.test.js` dá falsos alarmes conforme a hora

- «dois bebés: o primeiro volta sem nada do segundo» procura `g2` em qualquer parte do identificador, que inclui a hora em base 36.
- O registo acusado era da Bia, não do Rui: não há mistura.
- Falhou 3 em 3 num período e passou noutro. Estimei cerca de 18 % das horas no próximo mês.
- Também deixa o «Verificar tudo» vermelho sem motivo.

### L8. LIGEIRO: `tools/ver-copia-android.sh` não confere o caminho excluído

Uma regra que exclua só `cache` em vez de tudo passa como «desligada». As regras atuais estão certas. Repetir: `bash achados/apk/faz.sh`

## Afirmações do relatório da 103

| Afirmação | Resultado |
|---|---|
| «Cada número tem o comando e o ficheiro com a saída» | **Falsa.** Só há duas saídas `d-*` guardadas (T-01 e allowBackup). Não há saída de `d-erros-103.py`. A corrida «1 de 605», as três repetições e o atraso de 110 ms não têm comando nem saída |
| Registos alterados: «As cópias internas continuam a ter o que lá estava» | **Falsa** no caso ensaiado (L4) |
| Importar «propõe repor os apagados» | Verdadeira no caso normal. Falha em G1 e L1, que não estão em «Fica por resolver» |
| Bebé removido «deixa uma cópia durante 30 dias» | Verdadeira com dados inteiros. **Falsa** com dados estragados (M1) |
| Um mês com «lista vazia» não se distingue de uma mudança normal | Pessimista: com uma cópia feita antes, a app propôs recuperar |
| Cópias «Diárias» | Exagerada na prática (L3) |
| Cada correção tem um ensaio que falha em 150ceee e passa agora | **Confirmada** no conjunto dos ensaios de `salvar2/` que corri nos dois commits: perdas 19/53 antes e 51/51 agora; atualizar-partida 0/6 e 6/6; voltar 44/51 e 51/51; aviso-anular 19/25 e 25/25; linguas 5/12 e 12/12 |
| allowBackup ligado nos APK da 102 | Há saída guardada. Não a pude repetir, por não ter os APK |
| Emulador, parte 6 | Sem prova aqui. Não verificado |

**Privacidade:** comparei com o código as partes sobre cópias internas, servidor, GitHub, pediatra e apagar. As imprecisões que encontrei são as «7 mais recentes» (L3) e o AAB (L6). Continua a ter campos «POR PREENCHER».

## Erros de propósito

Fiz 11, em cópias. Corri `salvar`, `perdas`, `soaqui`, `voltar`, `aviso-anular` e `atualizar-partida`. **Só 1 foi apanhado.**

| Erro introduzido | Resultado |
|---|---|
| «Anular» não repõe o apagado (app.js) | apanhado |
| Cópia com a versão velha de um registo conta como completa | passou |
| Registo presente em versão mais velha não conta como em falta | passou |
| Cópia de outro bebé entra sem perguntar (`svget`) | passou (uma falha solta em atualizar-partida não se repetiu em 2 corridas) |
| «Abrir como outro bebé» duplica o mesmo bebé | passou |
| Cópia não relida depois de escrita | passou |
| Repor um apagado não conta como mudança nova | passou |
| Leitura de texto cortado ignora as aspas | passou |
| Procura só na cópia mais nova | passou |
| Bebé novo com o número de um que ainda está no telemóvel (extras.js) | passou |

- Faltou correr um que planeei: apagar as cópias de outro bebé já removido no mesmo lugar.
- Três primeiros «apanhados» eram o falso alarme L7. Descontei-os e repeti.
- Alguns podem ser apanhados noutras zonas, que não corri com os erros.
- Os ensaios não cobrem várias cópias diferentes do mesmo bebé, que é onde estão G1 e M1.

Repetir: `python3 achados/mut.py M8`

## Ensaiado sem problemas

- **Dados grandes, família e dois bebés:** 6004 e 3004 registos da 102 para a 103, iguais registo a registo. O segundo telemóvel ficou igual ao primeiro. Com dois meses estragados sem rede, recuperou tudo; depois os dois telemóveis ficaram iguais. O segundo bebé não foi para a família.
- **Ao acaso:** 56 sequências de 40 a 45 passos, com sementes fixas (1 a 6, 100 a 125, 200 a 223). Mais de 2100 verificações do que está na memória e no disco. 53 sem falhas; as outras 3 (109, 112 e 207) são G1 e L1. Nenhum duplicado, nenhuma mistura e nenhum erro de página.
- **Estragos:** mês ou núcleo cortado, em falta, com lixo, `null`, `{}`, `[]` ou zeros, lista de meses apagada e tudo apagado: a app propõe sempre. Com uma cópia recente, recuperou tudo, fora os casos G1 e L1.
- **102 e 103 abertas ao mesmo tempo:** nada se perdeu.
- **Convite por ligação:** nada é enviado antes de aceitar, e o que sai é dito, com e sem registos.
- **GitHub antigo:** não encontrei no código nenhum caminho para o ligar.
- **APK:** o passo dos dois workflows, num APK mínimo compilado aqui, desliga a cópia. A verificação recusa allowBackup ligado, regras em falta e domínio em falta.
- **Ensaios do repositório:** salvar 101/101 (fora L7), soaqui 29/29 e os cinco de salvar2 verdes. Zona «copia» 9/9; zona «sincronizacao» 5/6 (M3).

## Não ensaiado

- Telemóvel real, emulador, APK verdadeiro e WebView do Android.
- Servidores reais e início de sessão real com Google.
- As zonas dados, passagem, assistente, linguas, voz, atualizacao e publicacao completas.
- Cópias das versões 63, 81, 83 e 101 com casos meus: só pelo ensaio do repositório, que passou.
- Falta de espaço, só pelos ensaios existentes.

**Suspeita, não reproduzida:** a cópia diária boa que fica esquecida em G1 pode acabar apagada mais tarde, quando houver mais de 6 cópias soltas (`SV_LOOSE`).

## Veredito

**Não deve ser publicada**: aceitar a primeira recuperação que a app propõe pode deixar de fora, sem aviso, os registos mais recentes e ressuscitar apagados (G1), e neste commit o teste `migrar` falha e bloqueia a própria publicação (M3).
