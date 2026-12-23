**Resumo:** encontrei 6 defeitos graves e 8 de gravidade média ou baixa na 103, todos reproduzidos. O pior (G1) acontece no caminho normal do segundo telemóvel da família, sem falha nenhuma. Os testes existentes não apanham nada disto: corri `salvar.test.js` e passou 101/101.

Tudo o que se segue é na 103, em Chromium com viewport de telemóvel.
- **Preparação:** `cd /tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/t1; export NODE_PATH=/opt/node-tools/node_modules`
- **Guiões:** estão em `t1/achados/` (`lib.js` e `a1.js` a `a9.js`). Cada ✗ é uma promessa não cumprida.
- **Linhas:** as que indico são a causa provável, pela leitura do código. Não ensaiei correções.

## (a) Defeitos reproduzidos

### Graves

**G1. Entrar numa família dá um falso «Faltam registos». Aceitar «Recuperar» estraga o perfil da família em todos os telemóveis.**
- **Passos:**
  1. O segundo telemóvel preenche nome e data.
  2. Sai da app para copiar o convite, e isso faz a cópia diária.
  3. Entra na família, recebe tudo, fecha e reabre.
- **Esperado:** nenhum aviso, porque nada falta.
- **Obtido:** «Faltam registos neste telemóvel», com uma cópia de «0 registos». Ao tocar em «Recuperar», o outro telemóvel passa de Bia, 05/05, [Vitamina D, Ferro], [Avó, Ama] para «Bebe Bia», 06/05, [Vitamina D], [].
- **Frequência:** aconteceu nos 2 casos deste guião e também em `a7 familia_perfil`, com e sem rede.
- **Causa:** ao entrar, o perfil local fica com `u=1` (cloud.js:275). A cópia feita antes tem um `u` maior, e `svMissing`/`svCheck` (salvar.js:134 e 137-150) tomam-na por mais recente. Como a cópia é «própria», entra sem perguntar.
- **Repetir:** `node achados/a8.js`

**G2. Com o `localStorage` apagado, a app pode arrancar vazia e calada apesar de haver cópias boas. O arranque seguinte também fica calado.**
- **Passos:** há cópia interna, o `localStorage` desaparece, e chega um `visibilitychange` antes de `svCheck` acabar de ler as cópias.
- **Esperado:** a proposta de recuperar.
- **Obtido:** o ecrã «Bem-vindo». Falhou com:

| Registos | CPU | Evento depois de abrir |
|---|---|---|
| 500 | normal | 0 e 30 ms |
| 500 | 6× mais lento | 0, 30 e 100 ms |
| 20 000 | 6× mais lento | 0, 30, 100 e 300 ms |

- Nalguns destes casos a proposta aparece da primeira vez e já não volta no arranque seguinte.
- **Variante:** o mesmo acontece se a IndexedDB falhar só no primeiro arranque (`a1 apagado_idb_falha_uma_vez`).
- **Causa:** `svCopy` chama `svId()` antes de ver se há algo para guardar (salvar.js:53). Isso cria uma marca de bebé nova, e as cópias passam a ser «de outro bebé» (linha 140).
- **Ressalva:** o evento foi disparado pelo guião. Não o provoquei com um ecrã a apagar de verdade.
- **Repetir:** `node achados/a3.js esconder_no_arranque`

**G3. Com mais de 5 meses estragados, os originais «guardados à parte» são apagados.**
- **Passos:** 8 (ou 11) meses estragados, sem cópias internas. Abrir, «Continuar sem recuperar», e depois a cópia diária.
- **Esperado:** todos os originais guardados. O ecrã diz «O original ficou guardado à parte».
- **Obtido:** só ficam 5. Perdem-se 3 de 8 e 6 de 11. Com 5 meses nada se perde.
- **Causa:** `SV_KEEP.estragado = 5` (salvar.js:11). A linha 77 apaga-os sem ver se outra cópia tem o mesmo.
- **Repetir:** `node achados/a2.js muitos_meses`

**G4. Remover um bebé apaga-o para sempre se a cópia não se fizer.** O ecrã promete «Ficam 30 dias em Recuperar dados».
- **Telemóvel cheio** (quota real do Chromium) ou **IndexedDB indisponível:** os 91 registos desaparecem do `localStorage` e não há cópia. Só aparece um aviso breve.
- **Sair da página logo a seguir ao toque:** perdeu tudo em 3 de 5 vezes com 90 registos e em 5 de 5 com 6000. Com 50 ms ou mais, 0 em 20.
- **Causa:** `babydelok` faz `svGone(...)` sem esperar pelo resultado e chama logo `profWipe` (extras.js:1018).
- **Repetir:** `node achados/a3.js remover_cheio`, `node achados/a2.js remover_sem_copia` (idb fechada) e `node achados/a9.js` (sair logo)

**G5. Com o telemóvel cheio e um mês estragado, a app diz que não há cópias, mas há.**
- **Passos:** cópia boa com 394 registos, um mês cortado, quota esgotada, abrir.
- **Esperado:** oferecer a cópia e avisar da falta de espaço.
- **Obtido:** «Não há cópias internas com o que falta», sem falar de espaço. Depois de «Continuar sem recuperar», e já com espaço, a cópia não volta a ser proposta. Continua acessível em «Recuperar dados».
- **Causa:** a falha de `svFlush` salta toda a procura de cópias, porque estão no mesmo `try` (salvar.js:139). O erro marca `noidb` em vez de `full`.
- **Repetir:** `node achados/a3.js cheio_estragado`

**G6. Registos ilegíveis dentro de um mês que ainda é JSON válido desaparecem sem aviso, se não houver cópia.**
- **Passos:** metade dos registos de um mês com `ts: null`, ou o registo `settings` com lixo.
- **Obtido:** 30 registos (ou o perfil inteiro) saem da app, sem aviso. Vão para a zona dos estragados, mas ninguém é informado. O `settings` com lixo também passa calado na atualização 102→103.
- **Causa:** `SV.rej` é contado em salvar.js:113 e nunca usado para avisar.
- **Repetir:** `node achados/a1.js registos_invalidos` e `node achados/a5.js sem,v102`

### Médios

**M1. A lista de bebés (`btp:list`) estragada ou em falta esconde os outros bebés.**
- Os 94 registos do segundo bebé continuam no telemóvel, mas a app só mostra o primeiro.
- Com cópia, propõe abri-la. Isso cria um bebé 3 a partir da cópia, sem o que foi registado depois, e o original fica invisível.
- Sem cópia, não diz nada.
- Causa: `profIds` (extras.js:970) devolve só o primeiro e ninguém procura `bt2:` a `bt9:`. A função é antiga; não ensaiei este caso na 102.
- Repetir: `node achados/a1.js lista_bebes` e `node achados/a2.js lista_bebes_sem_copia`

**M2. Depois de tocar em «Continuar sem recuperar» por engano, a cópia do mesmo bebé já não se junta.**
- Passa para «Outros bebés», só com «Abrir como outro bebé», e o bebé fica partido em dois.
- Com a chave `svId` estragada e um mês em falta, a cópia também não é proposta.
- Causa: salvar.js:53, 140 e 193.
- Repetir: `node achados/a1.js saltar_e_voltar,svid_estragado`

**M3. Se a IndexedDB nunca responder, um mês estragado não é avisado.** Faltavam 30 registos e não apareceu nada. `svDb` (salvar.js:19) não tem limite de tempo. Quando dá erro em vez de ficar pendurada, a app avisa bem. Repetir: `node achados/a1.js idb_pendurada`

**M4. Importar um ficheiro sem relação apaga o aviso de «registos que não se conseguem ler».** Causa: `svAfter` limpa `svBad` sem ver se o que faltava voltou (salvar.js:179). Repetir: `node achados/a7.js aviso_apagado`

**M5. Repor uma cópia do GitHub não faz antes a cópia «Antes de importar ou repor».**
- Um registo corrigido para 77 ml volta a 120 ml, e o valor corrigido não fica em lado nenhum. O ecrã avisa que os registos voltam atrás.
- Causa: `backupRestore` (extras.js:714). O código é igual ao da 102.
- Repetir: `node achados/a4.js github_repor`

**M6. Um relógio adiantado uma única vez apaga logo a cópia do bebé removido hoje.** Os 30 dias contam-se pelo relógio do telemóvel (salvar.js:69). Repetir: `node achados/a1.js relogio_bebe_removido`

### Baixos

**B1. «Apagados recentemente» esconde registos em dois casos.**
- Com mais de 300 apagados, mostra 300 de 403 e «E mais 103.», sem forma de lá chegar (salvar.js:213).
- Um registo com 60 dias, apagado com o relógio 90 dias atrasado, não aparece na lista (linha 190).
- Repetir: `node achados/a3.js lixo,relogio_apagar`

**B2. Outros arranques calados ou estragados.**
- Tudo apagado e cópias ilegíveis: mostra «Bem-vindo» (`a1 copias_ilegiveis`).
- Base interna criada por uma versão futura e tudo apagado: o mesmo (`a5 futuro`).
- Um ficheiro com um tipo de registo futuro: o registo fica de fora sem o dizer (`a5 futuro`).
- `bt:dirty` ou `bt:notified` com JSON do tipo errado: ecrã em branco (app.js:1061 e 1127). É igual na 102 (`a6 so_dirty`).

## (b) Ensaiado sem encontrar problemas
- **Duas janelas:** 150 operações ao acaso (criar, apagar, repor, recuperar, copiar). As duas janelas e o disco acabaram com os mesmos 202 registos, sem duplicados.
- **102 aberta ao lado da 103:** 40 registos alternados e um apagado; 140 de 140 certos.
- **Página morta a meio de escritas:** 20 vezes. Os 206 registos confirmados existem todos e nenhuma cópia ficou a meio.
- **20 000 registos:** cópia em cerca de 0,2 s; apagado tudo, recuperou 20 004 iguais.
- **Dados estragados:** 14 estados (core, miles, mês, `buckets`, `settings`, chaves `sv*`).
  - Com cópia, 11 dos 14 passaram; nos 9 em que faltava alguma coisa, recuperou igual. As exceções são chaves do tipo errado: `dirty` (B2) e `svq` numérico com um mês cortado, em que a cópia não é oferecida.
  - 102→103: os mesmos 14 estados. Falham `settings` com lixo (G6), `dirty` (B2) e core ou mês trocado por `[]` sem cópias, que não dá para detetar.
- **102→103 com o telemóvel cheio:** nada falta e a app avisa.
- **Recuperar:** 4 toques seguidos e mais duas vezes, igual e sem duplicar. O sono e a mamada a contar continuam. Mudar de bebé a meio não misturou nada.
- **Apagar, anular, apagar e repor, 3 vezes:** igual. Dois toques em «Anular» também.
- **Relógio aos saltos**, de −55 anos a +400 dias: há sempre uma cópia completa e a recuperação sai igual.
- **Família:** recuperar durante a sincronização deixou os dois telemóveis iguais (305 registos), respeitando o que o outro apagou e mudou.
- **GitHub simulado:** «Passar para a família» levou 304 de 304. «Ficar só neste telemóvel» não perdeu nada, com e sem rede.
- **Vários bebés:** a casa de um bebé removido, usada por outro, não mistura. «Abrir como outro bebé» com pouco espaço (11 valores) é tudo ou nada.

## (c) O que não consegui ensaiar
- Android/WebView e APK reais, Safari, service worker (bloqueado nos ensaios), servidor Supabase e GitHub verdadeiros. Usei simulações em memória.
- Corte de energia do telemóvel. Só matei a página.
- Cópias cifradas e a pasta do APK com guiões meus. Ficam só cobertas por `salvar.test.js`.
- **Suspeita, não reproduzida:** o limite de 6 cópias soltas soma todos os bebés (salvar.js:80-82). As de um bebé poderiam fazer sair a única cópia de outro.

**Notas sobre a execução**
- A pasta `t1` ainda não existia quando comecei. Os dois primeiros comandos leram `/home/user/app-afonso`, só leitura; confirmei depois com `git status` que não havia alterações. O resto foi feito em `t1`.
- Num ensaio, uma ligação do browser para o Supabase chegou ao proxy e foi recusada (403). Só havia dados inventados. Corrigi o `lib.js` e não voltou a acontecer.
- `salvar.test.js` cria uma pasta temporária `versoes-*` em `/tmp`, fora de `t1`. Não a apaguei.
- Não alterei código da app, não fiz push e não toquei em chaves.
