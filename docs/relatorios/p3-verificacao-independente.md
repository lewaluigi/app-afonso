# Verificação independente da Parte 3 (versão 99, commit 1b6e4cc)

Cópia limpa: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ver3` (no fim, `git status` continua limpo). Servidor local `python3 -m http.server 8850` sobre `web-beta`, já parado. Playwright de `/opt/node-tools/node_modules`. Não corri nada contra servidores reais, não fiz push e não mexi noutras pastas.

## Resumo

- **Os números reproduzem-se.** `copia.test.js` dá 128/128 com exit 0. `correr.js --essencial` dá «Tudo a zero» com `reais pt 24/24`, e as tabelas são iguais linha a linha às de `docs/relatorios/p3-voz-essencial.md`.
- **O código da cópia faz, no essencial, o que o relatório diz.** Há três imprecisões que contam. (a) «Repor pede o ficheiro e a palavra-passe» não é verdade no mesmo telemóvel: com a chave guardada, repõe sem a pedir. (b) No browser, o aviso «sem a chave» não aparece sozinho em Hoje: só depois de a pessoa carregar em «Descarregar», e mesmo assim pode ficar escondido até 7 dias. Confirmei isto a correr. (c) Um ficheiro com a parte de verificação danificada aparece como «Palavra-passe errada».
- **Encontrei um problema de desenho que o relatório não refere: gémeos ou vários perfis.** O plugin guarda **uma só pasta para a app toda**, mas a chave e o estado são por perfil. Se a pessoa escolhe outra pasta noutro perfil, o primeiro perfil perde o acesso à sua. Se os dois usam a mesma pasta, a regra «guardar só 7» apaga as cópias do outro bebé. E «Desligar» num perfil larga a pasta dos dois.
- **Não encontrei batota grosseira** (casos saltados, sementes mudadas, frases de teste tratadas à parte na app). O teste é que é **fraco em limiares**: **5 dos meus 10 erros de propósito novos passaram com 128/128**. Entre eles estão PBKDF2 com 100 000 voltas em vez de 250 000, palavra-passe mínima de 12, a palavra-passe guardada em sessionStorage, o lembrete do browser a voltar ao fim de 3,5 dias e a espera de 24 h em vez de 15 min depois de uma falha.
- **reais.txt** está ligado ao voz-essencial, que bloqueia o APK de testes (`apk-beta.yml` e `apk.yml`, `needs: voz-essencial`), e tem as 8 frases pedidas. Há um ponto fraco: se o ficheiro faltar ou uma linha estiver mal escrita, o conjunto encolhe **em silêncio** e o essencial continua a passar.
- **Regras de ruído do gerador:** as duas regras novas da voz vêm de construções reais. Mas as **guardas** da regra dos dois leites foram escritas a partir de exemplos do gerador («às oito ahn. e e 20» vem de uma conversa gerada citada na verificação da Parte 1), e a lista de hesitações copia quase toda a `HESIT` do gerador. Não as conto como reparações proibidas, mas são afinação ao gerador.

## Reproduzido

| O quê | Relatório | Aqui | Notas |
|---|---|---|---|
| `node tests/assistente/copia.test.js http://127.0.0.1:8850/` | 128/128 | **128/128, exit 0** (1 min 44 s, máquina carregada) | |
| `node tests/voz/correr.js --essencial --raiz ver3/web-beta` | «Tudo a zero», reais 24/24 | **«Tudo a zero», exit 0, `reais pt 24/24`** | Tabelas iguais às de `p3-voz-essencial.md` (o `diff` sem o cabeçalho não mostra diferenças) |

Notas sobre o essencial: «Tudo a zero» quer dizer só perdidos e a mais. Na mesma tabela há **inventados** (pt forte 1, pt-BR leve 1, pt-BR forte 2) e horas erradas (até 25 por língua no ruído forte). Os `pares` também não estão perfeitos (pt-1 279/280, pt-2 277/280, pt-BR-2 277/280). Nada disto bloqueia, por desenho (`correr.js:185` só exige perfeição a regressao, guiao, repetidas e reais). O relatório não mente, mas «tudo a zero» lido à pressa parece mais do que é.

O resto da bateria (os 25 testes, os 820/820 do facil, as conversas longas) não foi pedido e não o repeti. A contagem «os outros 25» bate certo: há 28 `*.test.js` em `tests/assistente`, ou seja copia, facil, dados-live e mais 25.

## Código confirmado ou desmentido

Ficheiros: `web-beta/backup.js` (B), `android-src-proximo/java/BackupFolderPlugin.java` (J).

| Afirmação do relatório | Veredicto | Onde |
|---|---|---|
| Palavra-passe de 8+ caracteres, escrita duas vezes | **Confirmado** | B:13 `BK_MIN = 8`, B:172-173 |
| Palavra-passe não guardada; só a chave, que não se pode ler de volta | **Confirmado** | B:30 `deriveKey(..., false, ...)` (não extraível); B:177 guarda `{key, salt, it}` no IndexedDB; `p1` não sai de `bkon`. (Fica no `<input>` da folha até ela ser redesenhada em B:179; aceitável.) |
| PBKDF2-SHA256, 250 000 voltas, sal aleatório | **Confirmado no código**, mas o teste só exige `>= 100000` (copia.test.js:78) | B:13 `BK_IT = 250000`, B:28-31, B:176 sal de 16 bytes |
| AES-GCM com IV novo em cada cópia | Confirmado | B:32 |
| Cópia diária e a cada 20 registos novos ou mudados | **Confirmado** | B:75 (`>= BK_DAY` ou `bkChanged() >= 20`; `bkChanged` conta `u > at`, B:46, e `put` atualiza `u`, app.js:101). Verificado de minuto a minuto (B:193) e ao voltar à app (B:194). Só na pasta do Android (B:74). |
| Guarda as 7 mais recentes e só apaga `bebe-copia-*.json` | **Confirmado, com reservas** | JS: B:62-63, por ordem do nome (`AAAA-MM-DD-HHMM`). Java: `ownName` (J:47) em `list`/`read`/`remove`/`write`. Reservas: (1) duas cópias no mesmo minuto têm o mesmo nome e a segunda escreve por cima (J:125); (2) na mudança da hora de inverno a ordem por nome pode trocar duas cópias; (3) **perfis: ver abaixo**. Erros na limpeza são engolidos (B:64 `catch (e) { }`), o que é aceitável. |
| Lembrete semanal no browser, que se esconde com × | **Confirmado** | B:162 (`nag` < 7 dias esconde), B:169; sem descargas automáticas (B:74) |
| Aviso aos 7 dias em Hoje e em Mais | **Confirmado** | B:114, B:161; app.js (Mais › Dados) `>= 7 * DAY` |
| Pasta sem acesso: o aviso diz para escolher outra vez; espera 15 min | **Confirmado** | B:59, B:76, B:119; J:108-113 rejeita `no-folder`/`no-access` |
| Repor sem duplicar, fica a versão mais recente, apagados continuam apagados | **Confirmado** | B:99-110: por `id`, mantém o local se `u` local ≥ `u` da cópia. Os apagados são marcas `x:1` com `u` novo (app.js:905, app.js:962), por isso ganham à cópia. Um registo apagado de vez (`recs.delete`) volta, e o teste espera isso («o perdido volta»). |
| «Repor pede o ficheiro e a palavra-passe» | **Desmentido em parte** | B:91: com `pass == null`, se o sal do ficheiro for o da chave local, abre **sem pedir palavra-passe**. O próprio teste o confirma (copia.test.js:281-283, «abre aqui sem pedir»). Faz sentido, mas o relatório diz outra coisa. |
| Palavra-passe errada e ficheiro danificado dão avisos diferentes e não mudam nada | **Confirmado, com uma exceção** | B:93-95, B:146-147, B:154. Exceção: se for o bloco `chk` a estar danificado, B:93 `catch → 'wrong'` diz «Palavra-passe errada». Um ficheiro cortado dá um terceiro aviso («não é uma cópia da app ou está danificado», B:154). |
| Sem a chave: avisa em Hoje e na folha | **Só no Android** | No browser, `bkAuto` sai logo (B:74), por isso a falta de chave só é vista quando a pessoa carrega em «Descarregar cópia agora». Mesmo aí, o aviso em Hoje fica escondido se o `nag` tiver menos de 7 dias (B:162 vem antes de B:163). Corri isto: depois de `bkAuto` → `err` vazio, Hoje sem aviso; depois de `bkRun('now')` → `err = no-key`, Hoje **continua sem aviso**. O teste só cobre o modo pasta (copia.test.js:233-239). Script: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ver3-extra/semchave.js`. |
| Plugin sem permissões novas e sem conta Google | **Confirmado** | J usa só SAF (`ACTION_OPEN_DOCUMENT_TREE`, `takePersistableUriPermission`). Está registado no `MainActivity` pelos workflows (`apk.yml:127-129`, `apk-beta.yml:125-127`, com verificação por `grep`). Não compilei Java. |
| Textos nas 4 línguas, pt-BR com «senha» | Confirmado pelo teste D (copia.test.js:289-307); i18n.js tem as trocas BR. Pequena falha: o `aria-label` «Lembrar daqui a uma semana» (B:163) só é traduzido se `lang.js` o tiver (tem uma ocorrência). Não verifiquei as quatro línguas. |

### Problema não referido: vários bebés (perfis)

- A app tem perfis (até 6, «Para gémeos…», `extras.js:975-990`). Em `backup.js`, a chave (`bkId = LS_PRE + 'key'`, B:24) e o estado `LS 'bk'` são por perfil.
- O plugin guarda **uma só pasta** para a app toda (`SharedPreferences "backupFolder"`, chave `tree`, J:35-38).
- Consequências: (1) se o perfil 2 escolhe outra pasta, J:72-73 **larga a permissão da pasta do perfil 1**, e as cópias automáticas do perfil 1 passam a falhar com `no-access`. (2) Se os dois usam a mesma pasta, os nomes não dizem de que perfil são (B:36), por isso a regra «ficam 7» (B:62-63) **apaga as cópias do outro bebé**, e «Cópias da pasta» mistura os dois. (3) «Desligar» num perfil chama `forget` (B:189, J:88-94) e larga a pasta do outro.
- Nenhum teste cobre isto, e o relatório não o menciona em «O que não está garantido».

## Batota encontrada (ou não)

Não encontrei:
- casos saltados, `if` que desligam verificações, sementes ou relógio mudados. O teste não mexe no relógio: recua `at` e `u` dos registos (copia.test.js:118), o que está dito no cabeçalho (linhas 9-10) e é honesto;
- frases de teste tratadas à parte no código da app. Procurei em `backup.js` e no diff de `ledger.js` por textos do teste (`cegonha`, `Cópias do bebé`, as frases de `reais.txt`) e não aparecem.

Pontos fracos (não são batota, mas deixam passar erros):
1. **Limiares mal apertados**: `kdf.it >= 100000` (linha 78) em vez de 250 000. Recusa-se uma palavra-passe de 7 caracteres, mas não se verifica que uma de 8 é aceite (a `PASS` tem 14). O lembrete do browser é testado a 3 e a 8 dias, mas não a 6 (qualquer valor entre 3 e 8 passa). O aviso de 7 dias é testado a 6 dias e 1 h e a 8 dias e 1 h. A espera de 15 min só se testa logo a seguir à falha (linha 133), nunca aos 15 min.
2. «A palavra-passe não fica guardada» (linha 82) só procura em `localStorage`. Não vê `sessionStorage`, o IndexedDB nem o ficheiro de cópia.
3. O plugin falso (`apk-falso.js:32-45`) faz o mesmo filtro `bebe-copia-*.json` que o plugin verdadeiro. Por isso um erro em B:62 que tentasse apagar ficheiros de outros nunca seria visto, porque o falso o protege. É o comportamento real, mas o teste «ficheiros de outros na pasta ficam» (linha 101) prova o falso, não o JS.
4. `catch(() => { })` em copia.test.js:185 (um clique que pode falhar, logo repetido na linha 186) e `waitForEvent(...).catch(() => null)` (linhas 253 e 277), que viram falhas normais se não houver descarga. Não escondem nada.
5. `tests/voz/correr.js:104` e `tests/voz/conjuntos/reais.js:11`: um ficheiro em falta dá `[]` e uma linha JSON mal escrita é ignorada em silêncio (`catch (e) { }`). O total 24 não é verificado em lado nenhum, por isso o bloqueio pode perder frases sem ninguém dar por isso.

## Erros de propósito novos (tabela)

Cópia de cada `web-beta` em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ver3-erros/<letra>/`. O script de aplicação é `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/ver3-erros/aplicar.py` e as saídas estão em `saida-<letra>.txt`. Todos diferentes dos 9 de `p3-erros-de-proposito.py`.

| # | Erro (backup.js) | Apanhado | Resultado |
|---|---|---|---|
| A | PBKDF2 com 100 000 voltas em vez de 250 000 (`BK_IT`) | **não** | 128/128, exit 0 |
| B | palavra-passe mínima de 12 caracteres (recusa as válidas de 8 a 11) | **não** | 128/128, exit 0 |
| C | lembrete do browser escondido só 3,5 dias depois do × ou da cópia | **não** | 128/128, exit 0 |
| D | a palavra-passe fica guardada em `sessionStorage` | **não** | 128/128, exit 0 |
| E | aviso só aos 10 dias em vez de 7 | sim | 2 falhas e depois o teste para (exit 2, `bklater` não aparece) |
| F | depois de uma falha, espera 24 h em vez de 15 min | **não** | 128/128, exit 0 |
| G | repor ressuscita os apagados (marca local `x` tratada como ausente) | sim | 123/128 |
| H | a chave guardada passa a poder ser lida (`extractable: true`) | sim | 127/128 |
| I | a contagem de 20 usa `ts` em vez de `u` (edições não contam) | sim | 124/128 |
| J | «Desligar» não apaga a chave | sim | 127/128 |

Saldo: 5 em 10 apanhados. Os que passam são exatamente os números que o relatório põe em destaque em «O que mudou» (250 000, 8 caracteres, uma vez por semana, 15 minutos) e a «palavra-passe não guardada» fora de `localStorage`. Os 9 erros do relatório foram escolhidos onde o teste é forte.

## reais.txt

- Ligado ao essencial: **sim**. `correr.js:105` põe `['reais', reaisS]` nos conjuntos com `--essencial`, e `correr.js:185` exige `perfect === n` para `reais`. Os workflows `apk-beta.yml` e `apk.yml` correm `correr.js --essencial` no trabalho `voz-essencial`, e o build depende dele (`needs: voz-essencial`, `apk-beta.yml:55`; em `apk.yml` também, linha 55). Na minha corrida apareceu `reais pt 24/24`.
- As frases pedidas, todas presentes em `tests/voz/conjuntos/reais.txt`:
  - «bebeu cento e vinte de fórmula às três»: linha 28 (120 ml, fórmula, 3:00)
  - «despachou o biberão todo, uns cento e vinte»: linha 29 (120 ml)
  - «biberão de 120»: linha 30 (120 ml)
  - «beber 90 ml às 7. depois bebê 100 ml»: linha 24 (`talk: true`, 90 ml às 7:00 e 100 ml)
  - «the ben-u-ron às 9:00»: linha 25 (medicamento «ben-u-ron», 9:00)
  - «fralda com xixi e cocó amarelo mamou 15 minutos não há uma esquerda»: linha 26 (fralda xixi + cocó amarelo e mama esquerda 15 min)
  - «biberão de 120 ml de leite materno às 8:30» com `"c":"não foram 150"`: linha 27, esperado 150 ml, leite materno, 8:30. A correção é aplicada com `vfRead`/`vfApply` (correr.js:48), e se não mudar nada dá erro.
- 24 frases no total (linhas 7 a 30), como diz o relatório.
- Ressalvas: (1) as frases com `talk` são avaliadas com `{ best: true, hqOk: true }` (correr.js:142), mais tolerante na hora a amarelo, mas `perfect` continua a exigir `ok === total` (avaliar.js:186), por isso não perdoa. (2) A falta do ficheiro ou uma linha mal escrita passam em silêncio (ver «Batota», ponto 5).

## Regras de ruído do gerador

Diff `c51182e..1b6e4cc` em `web-beta/ledger.js` (`vozfix.js` não muda, o que confirma «ficou igual ao da 98»):

1. **Dois leites sem ml** (ledger.js, constantes `LG_ML_*` e o bloco novo em `lgClauses`, cerca das linhas 369-424): vem de um pedido do dono e de uma construção real («120 de leite materno e 30 de leite artificial»). **Não é reparação de ruído.** Mas as guardas que a travam foram escritas a partir de exemplos do gerador:
   - linha 404: «às oito ahn. e e 20» é um exemplo de conversa gerada, citado em `docs/relatorios/p1-verificacao-independente-3.md:68` (inventado pelo gerador de conversas);
   - a lista de hesitações dessa guarda (`ahn|hum|eh|uh|um|er|euh|bah|ben|genre|tipo|like|este|pues`) é quase a `HESIT` de `tests/voz/gerador.js:508`;
   - «à 20 heures. 40» (linha 403) e «40 a pris un biberon de 170 millilitres» (linha 408) têm o aspeto de frases geradas com ruído (pontos e números soltos).
   Estas guardas **impedem** a regra nova de inventar ml (são restrições, não reparações que façam frases estragadas dar certo). Hesitar entre a hora e os minutos também acontece a falar. Por isso **não as conto como violação da regra do dono**, mas são afinação ao gerador e o relatório não o diz. Não medi se alguma faz falta fora do gerador.
2. **`pj`** em `lgClauses` (marca onde se juntam duas partes): é estrutural, não tem a ver com ruído.
3. **«pipi et caca» uma fralda só** (`lgNetPieces`, cerca da linha 1104): construção normal em francês, português, inglês e espanhol. Não é ruído. A lista inclui grafias do ruído do gerador (`cacas`, `pipis`, `xixis`, `cocos`, que são `HOMO` em gerador.js:510-513), mas também são plurais possíveis.
4. A regra «tipo» antes de uma hora foi tirada, como o relatório diz: `git diff 1fb9e3d 1b6e4cc` só muda uma linha de `vozfix.js`.

## Imprecisões do relatório

1. «Repor pede o ficheiro e a palavra-passe» (O que mudou, 5): no mesmo telemóvel ou browser, repõe **sem** pedir a palavra-passe (B:91; teste C:281-283).
2. «Sem a chave… avisa em Hoje e na folha» (6): só é verdade no Android. No browser não deteta sozinho e o aviso em Hoje pode ficar escondido pelo `nag` (B:74, B:162). Reproduzido.
3. «A palavra-passe errada e o ficheiro danificado dão avisos diferentes»: um ficheiro com o bloco `chk` danificado dá «Palavra-passe errada» (B:93).
4. «Guarda as 7 mais recentes (apaga… só os seus ficheiros)»: com dois perfis, apaga as do outro bebé, e escolher a pasta num perfil tira o acesso ao outro (J:72-73). Não está em «O que não está garantido».
5. Tabela «Testes», linha do `copia.test.js`: «pasta do Android, browser, repor, avisos, 5 línguas». Isto é verdade, mas o teste **não garante** as 250 000 voltas, o mínimo de 8, a semana do lembrete nem os 15 minutos (5 erros meus passam). O relatório apresenta estes números como verificados.
6. «Testes que mudaram», ponto 6: «128 verificações: … browser com descarga e lembrete semanal». O lembrete é testado a 3 e a 8 dias, não a «semanal».
7. «Os testes foram corridos neste ciclo sobre esse código» (cabeçalho): a bateria completa (`p3-testes-saida.txt`) foi corrida em `1fb9e3d`, não em `1b6e4cc`. Só os testes da voz foram repetidos. A diferença é uma linha de `vozfix.js` e o próprio relatório diz isto mais abaixo, mas o cabeçalho diz outra coisa.
8. «Tudo a zero» no essencial refere-se só a perdidos e a mais. Há inventados (até 2 por língua no ruído forte) e pares abaixo de 100 % em pt e pt-BR. Não é falso, mas lido à pressa engana.
9. «Nenhuma destas regras é para ruído que só existe no gerador»: certo para as regras, mas as guardas da regra dos dois leites foram afinadas com exemplos e hesitações do gerador (ver acima).
10. Os números das conversas longas (fr 48→51, 29,5 %, pt-BR 77 contra 69) e os erros de voz 2, 4, 5 e 7 **não foram reproduzidos** aqui (não foi pedido). Ficam por verificar.

## Conclusão

A cópia de segurança existe, está bem feita no essencial (AES-GCM, PBKDF2 com sal, chave não extraível, junção por `id` com marcas de apagado) e os dois números principais do relatório reproduzem-se exatamente: 128/128 e o essencial a zero com reais 24/24. O `reais.txt` bloqueia e tem as frases pedidas. Não há batota nos testes.

Mas o relatório é mais otimista do que o código e os testes permitem:
- metade dos erros novos de propósito passa sem ser vista, precisamente nos números anunciados (250 000, 8, 7 dias, 15 min) e na palavra-passe fora de `localStorage`;
- o aviso «sem a chave» no browser não funciona como descrito;
- repor no mesmo telemóvel não pede palavra-passe;
- com gémeos ou dois perfis, a pasta única do plugin faz uns apagarem ou desligarem as cópias dos outros. Isto é o mais grave e não está dito em lado nenhum.

Antes de ir para o live, convinha:
1. apertar o `copia.test.js`: `it === 250000`, aceitar 8 caracteres, lembrete escondido a 6 dias e visível a 7, sem nova tentativa a 14 min e com nova tentativa a 16 min, e procurar a palavra-passe em `sessionStorage` e no IndexedDB;
2. pôr o perfil no nome das cópias ou uma pasta por perfil, e não largar a permissão de outro perfil;
3. corrigir os pontos 1 a 4 das imprecisões no relatório.
