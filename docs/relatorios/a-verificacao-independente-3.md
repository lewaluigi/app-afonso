# Terceira verificação independente da versão 102 (Parte A)

16 de dezembro de 2026 · commit `58f7e65` (ramo `v102`), comparado com `535c3b4`.
Clone inspecionado: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va3`. Não alterei nada no clone (`git status` continua vazio). Não publiquei nada e não contactei nenhum servidor real: nos meus ensaios, todos os pedidos ao `supabase.co` foram imitados com `route` e os pedidos ao GitHub e ao Google foram cortados. Os erros de propósito foram feitos em cópias, em `va3-tmp/m/<erro>/`. A app foi servida na porta 8797: primeiro a partir de `va3/web-beta`, depois a partir de `va3-tmp`, para servir as cópias em `/m/<erro>/web-beta/`.

## Veredicto: aprovado com reservas

Não há nenhum problema alto. Os números dos três testes são os que o autor anuncia (222, 175 e 95) e não encontrei nenhum teste enfraquecido. M6, B1 (quase todo), B3, B4, B7, B8, B9 e B10 estão corrigidos, e confirmei-o com ensaios meus.

As reservas:

1. **O M2 só ficou corrigido para quem cola o convite.** Pelo caminho do QR ou da ligação (`#j=…`), que é o que a própria app sugere («Aponta a câmara do outro telemóvel»), um bebé que só tenha nome e data entra na família de outro bebé sem aviso nenhum. Com registos, aparece o aviso antigo, sem nomes. Além disso, um «Entrar mesmo assim» que falhe por falta de rede deixa a app num estado em que a entrada seguinte, mesmo noutra família, já não avisa. Reproduzi os dois casos.
2. **O B6 foi dado como corrigido, mas os botões não funcionam.** No modo só de leitura, os botões aparecem e não fazem nada ao toque. O teste só verifica que estão lá.
3. **O M3 repete-se.** A saída guardada (`a-testes-saida.txt`) é do commit `8c05645` e mostra 212, 152 e 92. A tabela 4c diz «Bateria corrida de novo sobre o código final», o que não é verdade para o código desta volta.
4. **14 dos 17 erros que introduzi de propósito nas correções desta volta não são apanhados.** Entre eles estão dois que voltam a deixar misturar dois bebés sem aviso (E1 e E3/E5) e um que apaga a cópia acabada de fazer (E8).

## Problemas encontrados

### Alto

Nenhum.

### Médio

**M1. Entrar na família pelo QR ou pela ligação continua a misturar dois bebés sem dizer, ou sem aviso.** (é o M2 da segunda verificação, por corrigir neste caminho)
`web-beta/cloud.js:182-192` (`joinFromLink`): a linha 190 mantém o aviso antigo, que só aparece com registos com hora e não diz nomes. `cloud.js:115` (`linkjoin`) põe `cloudJoin.ok = true`, e por isso a folha nova de `cloud.js:131` nunca aparece por este caminho. A linha 136 põe `settings.u = 1`, e o nome e a data passam a ser os da família.
Como reproduzir (`va3-tmp/probe1.js`, casos L1): bebé «Rita» (2026-05-05) sem registos, telemóvel sem família; abrir `…/#j=AF2.<segredo>` (ou chamar `joinFromLink()` com esse `location.hash`); tocar em «Entrar na família».
Resultado: a folha diz só «Este telemóvel passa a partilhar os registos com a família que te convidou»; depois do toque fica `syncCfg` ligado e `settings.u = 1`, sem mais nenhuma folha. Com 5 registos com hora, aparece «Este telemóvel já tem registos / Ao entrar, esses registos passam a ser partilhados…», sem o nome do bebé, sem dizer que o nome e a data mudam e sem «Não entrar».
O teste novo do autor chama `cloudJoin(inv)` diretamente e nunca passa pela ligação.

**M2. «Entrar mesmo assim» sem rede deixa o aviso desligado até à entrada seguinte.** (a estrutura já vinha de antes, mas é ela que sustenta a correção do M2)
`cloud.js:111` (`joinok`) e `:115` (`linkjoin`) põem `cloudJoin.ok = true`. As saídas antecipadas de `:129` («Sem ligação ao servidor») e `:130` («Esse convite é só para ver») voltam antes da linha 135, onde `cloudJoin.ok = false`.
Como reproduzir (`va3-tmp/probe6.js`): bebé «Bia» com 5 registos; colar o convite da família A; aparece a folha; cortar a rede; tocar em «Entrar mesmo assim».
Resultado: aparece «Sem ligação ao servidor» e fica `cloudJoin.ok = true`. Mais tarde, com rede, colar o convite de outra família B: entra logo, sem folha, com `settings.u = 1`.

**M3. Os botões de apagar no modo só de leitura estão lá, mas não respondem.** (o B6 foi dado como corrigido)
`web-beta/extras.js:686` acrescenta `cloudEraseHtml()`, mas `app.js:935` ignora no modo só de leitura qualquer ação que não esteja em `VIEW_OK` (`extras.js:669` e seguintes), e `gdel`, `gdelgo`, `gdelok`, `recdel` e `recdelok` não estão lá.
Como reproduzir (`va3-tmp/probe4.js`): telemóvel em modo só de leitura (`viewer = true`, família sem `sec`); Mais › Este telemóvel › «Apagar acessos de recuperação do servidor»; tocar em «Apagar o acesso com nome e frase» e em «Apagar a conta Google do servidor».
Resultado: nenhuma folha abre, não aparece nenhum aviso e não sai nenhum pedido. Num telemóvel da família, os mesmos toques abrem as folhas. O teste `servidor.test.js` («apagar: os botões também aparecem no modo só de leitura») só procura os botões no HTML e por isso passa; o X14 do autor só tira os botões.

**M4. A prova dos números continua a não estar no repositório, e o relatório diz que está.**
`docs/relatorios/a-testes-saida.txt:1`: «commit 8c05645», com `copia.test.js … 212/212`, `servidor.test.js … 152/152` e `verificar.py` com 92. O ficheiro foi refeito no commit `05e110f` (09:15), antes das correções desta volta (`58f7e65`, 10:01). Mesmo assim, `a-RELATORIO.md:100-106` dá 222, 175 e 95 com esse ficheiro como saída, e a tabela 4c (`:74`) diz «Bateria corrida de novo sobre o código final; `a-testes-saida.txt` […] refeitos». A linha «os outros 27 testes […] todos com exit 0» também só tem prova para o código de antes.
Os números são verdadeiros (reproduzi-os, ver abaixo). Só a saída de `a-erros-de-proposito-saida.txt` (segundo bloco, «221/222», «174/175») mostra de forma indireta os totais novos.

**M5. Os testes não apanham a maior parte dos erros nas correções desta volta** (tabela abaixo: 14 de 17 não apanhados). Os piores:
- E1: depois de um «Entrar mesmo assim», a app nunca mais avisa (sai `cloudJoin.ok = false`): 175/175. Confirmei que o erro muda mesmo o comportamento: a segunda família entra sem folha (`probe5.js`).
- E3 e E5: o sexo, ou um marco marcado, deixam de contar como dados, e a cópia de outro bebé entra sem aviso: 222/222 (com o erro: 38 → 599 e 37 → 599 registos; sem o erro há aviso).
- E8: a cópia acabada de fazer é apagada quando há 7 cópias próprias com data futura, e a app diz «Cópia feita»: 222/222.
- E12 a E14: tiram da privacidade três frases novas desta volta (a ordem de chegada, a força da frase, «mas não a cópia automática do Android»): 95/95.
- E15 a E17: o francês volta ao «tu», o espanhol volta a «teléfono» e uma frase nova fica por traduzir: 175/175.

### Baixo

**B1. Uma falha de leitura passageira marca uma cópia própria como «não é minha» para sempre.** `web-beta/backup.js:102`: quando a leitura falha, guarda `''` em `bkOwn`, e esse ficheiro nunca mais é lido nem apagado. Reproduzido (`probe3.js`, F1): uma leitura falha uma vez; ficam 8 ficheiros, `bkOwn["…03-01…"] = ""`, e a cópia mais antiga continua lá depois das cópias seguintes. Fica uma cópia a mais por cada falha; não se perde nada.

**B2. A cache `bkOwn` não é limpa ao mudar de pasta: a rotação pode apagar um ficheiro que esta chave não fez.** `backup.js:99` e `:236` (`bkpick` não toca em `bkOwn`). Reproduzido (`probe3.js`, F2): pasta A com 7 cópias próprias (que ficam na cache); «Mudar de pasta» para uma pasta B com 7 ficheiros com os mesmos nomes, feitos com outra palavra-passe. Resultado: `bebe-copia-2026-02-04-1200.json`, de outra chave, é apagado, e a app diz «Cópia feita». Sem a cache não é apagado nada. É raro, porque precisa de nomes iguais ao minuto, mas quebra a garantia «nunca um ficheiro que esta chave não fez».

**B3. A medicação configurada continua a não contar para o «perfil vazio».** `backup.js:50`. O B1 da segunda verificação falava de «consultas, medicação, sexo e peso»; a correção conta o sexo, o peso, o comprimento e os registos alterados, mas não `settings.meds`. Reproduzido (`probe2.js`, P1): bebé 2 só com a Vitamina D configurada, repor a cópia da «Rita»: sem aviso, 38 → 496 registos, e o nome e a data da cópia não entram, porque as definições locais são mais recentes. Caso estreito.

**B4. «Recuperar com nome e frase» ou «com Google» seguido de «Não entrar» deixa o telemóvel a dizer que o acesso está guardado.** `cloud.js:175` e `:295`: `recSaved` e `gSaved` ficam gravados logo que `cloudJoin` abre a folha, antes da resposta. Reproduzido (`probe1.js`, R1): depois de «Não entrar», `syncCfg = null` e `recSaved = 1797415701125`. Já acontecia antes, mas a folha aparece agora muito mais vezes (basta haver nome ou data).

**B5. Imprecisões do relatório do autor**, além do M4:
- 4c, B6: «Aparecem» é verdade à letra, mas não funcionam (M3).
- 4c, M2: «aparece sempre que o bebé já tem alguma coisa» não é verdade pelo caminho da ligação (M1).
- 4c, M4: a verificação do `allowBackup` existe em `origin/ccr-19acc4e3-t9x3ul:tests/emulador/correr.js:150-151` (commit `1bbd4fd`), que não é antecessor de `58f7e65`. Neste ramo não está. Não consegui confirmar a corrida citada no GitHub.

## Pontos da segunda verificação

| Ponto | Estado | Como confirmei |
|---|---|---|
| M1 sincronização GitHub mistura bebés | Não corrigido (declarado) | Dito em «O que não está garantido» e na 4c; não voltei a ensaiar |
| M2 entrar numa família junta dois bebés | **Em parte** | Colar o convite, «Recuperar com nome e frase» e «com Google» mostram a folha nova, com o nome e a data, e nada muda antes de confirmar (`probe1.js` N2 e R1; o teste também). Pela ligação ou pelo QR, não (M1 acima); e há o `cloudJoin.ok` preso (M2 acima) |
| M3 prova dos números | **Não corrigido** | `a-testes-saida.txt` é de `8c05645` (M4 acima) |
| M4 `allowBackup` | Em parte | O teste existe no ramo `ccr-19acc4e3-t9x3ul` (`correr.js:151`, lê `dumpsys package … flags`), não no `v102`; a corrida no GitHub não foi verificada |
| M5 9 erros não apanhados | Corrigido para esses 9 | Corri X1, X10, X11, X12 e X14 do autor: todos apanhados como diz (221/222, 174/175, exit 2 com 2 falhas, 221/222, 174/175). Mas os novos escapam (M5 acima) |
| M6 apagar acesso de outra família | Corrigido | `cloud.js:274-277`; teste do autor com um acesso verdadeiro de outra família e desta; E6 (acesso que não se abre tratado como desta família) não é apanhado |
| B1 perfil vazio | Quase todo | Sexo, peso, comprimento, registo alterado ou apagado contam (`probe2.js` P1, `probe5.js`); a medicação configurada não (B3 acima) |
| B2 importar JSON sem data | Não corrigido (declarado) | Em «O que não está garantido» |
| B3 rotação | Corrigido, com efeitos novos | Um só bebé: 10 antigas + nova → ficam 7, a nova incluída, 10 leituras; a seguinte faz 0 leituras (`probe2.js` R1). Cópias de outra chave mais recentes: ficam 7 próprias (teste G). Efeitos novos: B1 e B2 acima |
| B4 conta criada | Corrigido | `cloud.js:238` e `:242`; «Nada guardado» com o botão (teste do autor; E7 apanhado) |
| B5 conta Google sem email | Não corrigido (declarado) | Em «O que não está garantido» |
| B6 botões no modo só de leitura | **Não corrigido** | Aparecem mas não respondem (M3 acima) |
| B7 privacidade | Corrigido | Li a diferença: cópia do Android (o que leva, como apagar, «remover a app» não a apaga), ordem de chegada, força da frase, 10 ligações (`extras.js` `.slice(0, 10)`), linha nova em «Como apagar» |
| B8 traduções | Corrigido | Todas as linhas de `lang.js` a partir da 1216 estão em «vous» no francês e usam «móvil» e «registros» no espanhol (procurei com uma expressão regular); só as novidades antigas (1203-1211) tratam por «tu». `linguas.test.js`: 776146 textos, 0 com palavras de outra língua |
| B9 imprecisões | Em parte | Ramo, `esquema.sh` e «Testado no GitHub» estão bem; entraram imprecisões novas (M4 e B5 acima) |
| B10 teste com folga | Corrigido | `copia.test.js:499` exige `cur.length === 7` |

## Testes: números que obtive

App servida com `cd va3/web-beta && python3 -m http.server 8797 --bind 127.0.0.1`.

| Comando | Última linha | Saída |
|---|---|---|
| `node tests/assistente/copia.test.js http://127.0.0.1:8797/` | `Cópia de segurança cifrada: 222/222` | exit 0 |
| `node tests/assistente/servidor.test.js http://127.0.0.1:8797/` | `Diagnóstico do servidor: 175/175` | exit 0 |
| `python3 tests/play/verificar.py` | `Play Store: 95/95` | exit 0 |

Na cópia limpa `va3-tmp/m/base`, servida em `/m/base/web-beta/`, os três testes deram o mesmo. O `copia.test.js` rebentou uma vez (exit 2, `setS is not defined` depois de um `reload`) quando corriam 5 testes ao mesmo tempo, e passou 222/222 sozinho: é uma instabilidade de tempos do teste com a máquina carregada.

Como o código mudou em `lang.js`, `cloud.js` e `extras.js`, corri também estes, todos com exit 0 sobre `58f7e65`: `app` 33/33, `atualizar` 32/32, `lingua-escolha` 17/17, `linguas` (776146 textos, 0 com palavras de outra língua), `guia` 112/112, `mic-extras` 38/38, `registo` 75/75. Não corri os outros 20 testes de `tests/assistente/`, nem `tests/voz/` e `esquema.sh` (esta volta não tocou em `schema.sql` nem na voz).

## Testes enfraquecidos?

Comparei `git diff 535c3b4 58f7e65 -- tests/`. Não encontrei resultados esperados mudados para coincidirem com a app, verificações retiradas nem folgas novas.

- `copia.test.js`: só uma linha antiga mudou, a do B10, e ficou mais exigente (`>= 3 && <= 7` passou a `=== 7`). O resto foi acrescentado (secção H e duas verificações na G).
- `servidor.test.js`: só uma linha antiga mudou, a preparação `vault = 'QUJD…'`. **A troca é justa.** A app passou a decifrar o acesso apagado para saber de que família é. Um blob inventado não se abre, e a app, como deve, já não esquece o acesso desta família por causa dele. O resultado esperado da verificação («o telemóvel esquece o acesso») só faz sentido com um acesso desta família, e o teste passou a fazê-lo como a app (`recKeys` mais AES-GCM sobre `syncCfg.sec`). O resultado esperado não mudou. Perde-se uma coisa: nenhum teste vê o que acontece a um acesso que não se abre (o meu E6 passa).
- `verificar.py`: a linha antiga `not re.search(r'apag[áa]-los um a um|apagar um a um', h)` foi trocada por uma verificação mais forte (só uma frase com «um a um», sem contar maiúsculas, e tem de ser a que explica). As outras três linhas são novas.
- Fraquezas, não desonestidade: a verificação do B6 só procura os botões no HTML (M3); o M2 só é testado com `cloudJoin()` direto; a privacidade e as traduções novas não estão protegidas (M5).

## Erros de propósito (os meus)

Cada um numa cópia limpa em `va3-tmp/m/<erro>/`, feita por `va3-tmp/mut.py`. Os testes foram corridos a partir da cópia, com a app em `http://127.0.0.1:8797/m/<erro>/web-beta/` (`va3-tmp/run1.sh`). Saídas em `va3-tmp/mo/`. Para os não apanhados que importam (E1, E3, E5, E8 e E9), confirmei com `probe5.js` que o erro muda mesmo o comportamento.

| # | Erro introduzido | Teste | Apanhado? |
|---|---|---|---|
| E1 | `cloud.js:135`: tirado o `cloudJoin.ok = false`; depois de um «Entrar mesmo assim», nunca mais avisa | `servidor` 175/175 | **Não** (2.ª família entra sem folha) |
| E2 | `cloud.js:132`: o aviso deixa de dizer a data do bebé deste telemóvel | `servidor` 175/175 | **Não** |
| E3 | `backup.js:50`: o sexo deixa de contar como dados | `copia` 222/222 | **Não** (outro bebé entra: 38 → 599) |
| E4 | `backup.js:50`: o comprimento ao nascer deixa de contar | `copia` 222/222 | **Não** |
| E5 | `backup.js:50`: só as consultas alteradas contam (um marco marcado não) | `copia` 222/222 | **Não** (37 → 599 sem aviso) |
| E6 | `cloud.js:276`: um acesso que não se abre conta como desta família | `servidor` 175/175 | **Não** |
| E7 | `cloud.js:242`: «Nada guardado» sem o botão para apagar a conta | `servidor` 174/175 | Sim |
| E8 | `backup.js:105`: a cópia nova deixa de estar protegida na rotação | `copia` 222/222 | **Não** (apaga a nova e diz «Cópia feita») |
| E9 | `backup.js:102`: `!(n in seen)` → `!seen[n]` (ficheiros ilegíveis voltam a ser lidos) | `copia` 222/222 | **Não** (5 ilegíveis: 10 leituras em 2 cópias, contra 0) |
| E10 | `backup.js:108`: a cache nunca fica guardada | `copia` 221/222 | Sim |
| E11 | `extras.js:686`: modo só de leitura sem os botões | `servidor` 174/175 | Sim |
| E12 | `privacidade.html`: sai «a ordem por que os registos chegaram» | `verificar` 95/95 | **Não** |
| E13 | `privacidade.html`: sai «Esta proteção vale o que vale a frase…» | `verificar` 95/95 | **Não** |
| E14 | `privacidade.html`: «Remover a app […] apaga tudo o que está no telemóvel» (sai «mas não a cópia automática do Android») | `verificar` 95/95 | **Não** |
| E15 | `lang.js`: francês da folha «Nada guardado» volta ao «tu» | `servidor` 175/175 | **Não** |
| E16 | `lang.js`: a frase nova de «Guardar acesso com Google» fica por traduzir | `servidor` 175/175 | **Não** |
| E17 | `lang.js`: espanhol do aviso de entrar volta a «teléfono» | `servidor` 175/175 | **Não** |

Apanhados: 3 de 17 (E7, E10, E11). Não apanhados: 14. Os mais graves são E1, E3, E5 e E8; E9 e E6 têm pouco efeito para a pessoa.

## O relatório do autor diz a verdade?

- **«O que piorou»** vem em primeiro lugar e os pontos 6 e 7 são verdadeiros (mais folhas ao entrar; a lista `bkOwn`). Faltam:
  - a cache pode deixar uma cópia própria por apagar para sempre (B1);
  - depois de mudar de pasta, a cache pode apagar um ficheiro de outra chave (B2);
  - «Não entrar» depois de recuperar deixa `recSaved` ou `gSaved` gravados, agora muito mais vezes (B4).
- **Números**: 222, 175 e 95 são verdadeiros. A frase de que a saída guardada é a desta bateria, e a 4c «Bateria corrida de novo sobre o código final», não são verdade (M4).
- **4c**:
  - Verdade para M6, B3, B4, B7, B8 e B10, e para a parte do M2 em que se cola o convite.
  - Não é verdade para o B6, e é incompleta para o M2 (QR e ligação, `cloudJoin.ok`).
  - O M4 refere um teste noutro ramo, que existe mas não está neste commit.
- **«Erros de propósito»**: confirmei X1, X10, X11, X12 e X14 com o próprio script do autor; os resultados são os da tabela.
- **«Testes que mudaram»**: completo e verdadeiro. A preparação `QUJD…` está declarada e é justa.
- **«O que não está garantido»**: honesto no que lista (M1 do GitHub, B2, B5, a folha a mais), mas faltam:
  - a entrada pelo QR ou pela ligação sem o aviso novo (M1);
  - o aviso que se desliga depois de uma falha de rede (M2);
  - os botões que não respondem no modo só de leitura (M3);
  - a medicação configurada, que não conta para o perfil vazio (B3).

## O que não consegui verificar

- A corrida do emulador citada (GitHub Actions 49718628244) e o `allowBackup` num APK construído: não acedo ao GitHub nem tenho um APK.
- Um telemóvel real: a pasta do Android é o plugin falso dos testes (com uma falha de leitura injetada por mim no `probe3.js`); o QR foi ensaiado pelo `location.hash`, não com uma câmara nem com um intent do Android. Não sei se a app Android recebe as ligações `#j=` ou se a pessoa acaba no browser.
- O Supabase real (tudo imitado). Não corri `esquema.sh`, `tests/voz/`, `sw-apk.test.js`, `dados-live.test.js` nem 20 dos testes de `tests/assistente/`.
- Se «Google Drive › Cópias de segurança» é o caminho certo em todas as versões do Android, e se desligar a cópia do Android apaga a que já existe.
- A página de privacidade do ponto de vista jurídico.

Ensaios em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/va3-tmp/`:
- `probe1.js`: entrar na família, ligação, telemóvel novo, recuperar, visualizador;
- `probe2.js`: rotação com um bebé, perfil vazio, repor a própria cópia;
- `probe3.js`: falha de leitura e mudar de pasta;
- `probe4.js`: botões no modo só de leitura;
- `probe5.js`: efeito dos erros não apanhados;
- `probe6.js`: `cloudJoin.ok` preso;
- `mut.py` e `run1.sh`: os erros de propósito.

As saídas estão em `out/` e em `mo/`.
