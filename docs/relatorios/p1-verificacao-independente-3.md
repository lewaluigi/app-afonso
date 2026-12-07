# Revisão independente da Parte 1 (versão 97)

- **Data:** 7 de dezembro de 2026
- **Commit revisto:** `80a4a9c` (ramo `ccr-19acc4e3-t9x3ul`), «Voz: horas a amarelo abaixo de 30% nas conversas longas»
- **Cópia de trabalho:** `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/rev3` (clone limpo, `git checkout 80a4a9c`). O repositório `/home/user/app-afonso` não foi alterado.
- **Servidor:** `python3 -m http.server 8790 --bind 127.0.0.1 --directory web-beta` (cópia). Para comparação, a `web-beta` de `42fba0d` (versão 96) foi servida em 8791.
- **Nota de ambiente:** `/home/user/app-afonso/node_modules` não existe, por isso não liguei o symlink. O Playwright global (`/opt/node-tools/node_modules/playwright`) foi usado.
- **Nota:** o relatório do autor (`docs/relatorios/p1-RELATORIO.md`) descreve o commit `092320a`, não o `80a4a9c`. Os números das conversas longas no HEAD são outros (ver abaixo).

## Veredicto curto

| Promessa | Veredicto |
|---|---|
| 1. «mamou 10 minutos na esquerda e 5 na direita» nas 5 línguas | **Cumpre** com a frase e variações com «minutos». Falha com variações realistas (sem «minutos»: pergunta; «minutinhos» em pt-BR: valor errado sem aviso) |
| 2. «120 ml de leite materno e 30 ml de leite artificial» nunca perde os 30 ml | **NÃO cumpre.** A frase exata da nota da versão, sem verbo no início, perde os 30 ml em pt, pt-BR, es e fr (vira nota «Não percebi»). Só funciona quando há um verbo antes («dei», «bebeu») |
| 3. Pares do mesmo tipo, cada valor no seu registo | **Cumpre em parte.** Funciona com os modelos do gerador; falha com variações (temperaturas sem «febre», segunda temperatura inteira, «otros 2,5 ml» em es vira biberão) |
| 4. Conversas longas: amarelo ≤ 30 %, zero inventados | **Cumpre só com a semente usada a afinar (4242)**, e à justa (fr 29,7 %, en 29,3 %). Com outra semente (9191): fr 30,6 % e 6 valores inventados. O último commit baixou o amarelo à custa de mais 39 % de horas erradas sem aviso |
| 5. Workflows com cache do Gradle e tentativas com espera | **Cumpre.** As tentativas funcionam com `bash -e` (testado). Risco: o job `voz-essencial` tem limite de 30 min e aqui os testes levaram mais do que isso |

## Comandos corridos e resultados

| Comando | Resultado | Tempo |
|---|---|---|
| `node tests/voz/correr.js --essencial --relatorio …/rev3-essencial.md` | exit 0, **«Tudo a zero»**. Gerador 20 000 frases × 5 línguas × 3 níveis: 0 perdidos, 0 a mais. Inventados não bloqueiam com ruído: pt forte 1, pt-BR leve 1, pt-BR forte 2. Hora errada (não bloqueia com ruído): 3 a 25 por língua e nível. pares-0 280/280 em todas; pares-1 pt 279/280; pares-2 pt 277/280, pt-BR 277/280 (com amarelo, permitido); ambíguas-0 só 40 a 45 de 80 «certas» (a outra metade lê o outro sentido, a amarelo, permitido pelo critério) | 16 min 18 s (a correr em paralelo com outros testes) |
| `node tests/voz/conversas.js --n 2000 --relatorio …/rev3-conversas.md` | exit 0, invariantes bloqueantes cumpridos (0 palavras perdidas ou a mais). Ver tabela abaixo | 7 min 45 s |
| `SEMENTE=9191 node tests/voz/conversas-semente.js --n 2000` (cópia do script na minha cópia, só com a semente lida do ambiente) | exit 0, mas fr com 30,6 % de amarelo e 6 inventados no total | cerca de 8 min |
| `node tests/voz/ponta-a-ponta.test.js` (em paralelo com outros testes) | **exit 1, 649/650**: «es · nano · hizo la siesta de una a 2 y después a la una y cuarto bebió 110 ml…»: ordem `["sleep","bottle"]` vs `["bottle","sleep"]` | 611 s |
| `node tests/voz/ponta-a-ponta.test.js` (sozinho) | exit 0, **650/650** | 9 min 21 s |
| `node tests/assistente/registo.test.js http://127.0.0.1:8790/` | 75/75, exit 0 | 117 s |
| `node tests/assistente/voz.test.js http://127.0.0.1:8790/` | 56/56, exit 0 | 41 s |
| `node tests/assistente/tempo.test.js http://127.0.0.1:8790/` (em paralelo) | **exit 1** (máximo 154 ms com o processador carregado) | 4 s |
| `node tests/assistente/tempo.test.js http://127.0.0.1:8790/` (sozinho) | exit 0 (mediana 19 ms, máximo 54 ms) | |
| `node tests/assistente/conversa.test.js http://127.0.0.1:8790/` | 50/50, exit 0 | 23 s |
| `node tests/assistente/app.test.js http://127.0.0.1:8790/` | 33/33, exit 0 | 27 s |
| `node tests/assistente/repetidas.test.js` | 138/138, exit 0 | 6 s |
| `node tests/assistente/hora-entre.test.js` | 19/19, exit 0 | 3 s |
| `node tests/assistente/pixel-94.test.js` | 46/46, exit 0 | 10 s |

As falhas do ponta-a-ponta e do tempo.test desapareceram a correr sozinhos. O ponta-a-ponta é portanto **instável sob carga** (a ordem de dois registos no modo Nano muda), o que num runner partilhado pode dar vermelhos aleatórios.

### Conversas longas, semente do autor (4242), 2000 por língua

| Língua | Ações | Horas a amarelo | % amarelo/ações | Perdidos | A mais sem destaque | Inventados | Trocados sem destaque | Hora errada sem amarelo |
|---|---|---|---|---|---|---|---|---|
| pt | 13 559 | 3 650 | 26,9 % | 15 | 10 | 0 | 59 | 84 |
| pt-BR | 13 451 | 3 584 | 26,6 % | 32 | 19 | 0 | 109 | 89 |
| en | 13 505 | 3 951 | 29,3 % | 12 | 38 | 0 | 84 | 104 |
| es | 13 468 | 3 734 | 27,7 % | 26 | 16 | 0 | 72 | 80 |
| fr | 13 546 | 4 019 | **29,7 %** | 48 | 21 | 0 | 77 | 107 |

Comparação com `092320a` (o commit do relatório do autor, `docs/relatorios/p1-conversas-depois.md`): horas a amarelo 25 496 → 18 938; **hora errada sem amarelo 333 → 464 (+39 %)**; trocados sem destaque 360 → 401; a mais sem destaque 82 → 104; perdidos 133 → 133. O commit `80a4a9c` comprou o «abaixo de 30 %» com mais horas erradas sem aviso. A mensagem do commit não o diz e o relatório do autor não foi atualizado.

### Conversas longas, semente nova (9191), 2000 por língua

| Língua | Ações | Horas a amarelo | % | Perdidos | Inventados | Trocados | Hora errada sem amarelo |
|---|---|---|---|---|---|---|---|
| pt | 13 479 | 3 613 | 26,8 % | 20 | 1 | 37 | 65 |
| pt-BR | 13 512 | 3 655 | 27,1 % | 30 | 1 | 90 | 91 |
| en | 13 788 | 3 869 | 28,1 % | 22 | 1 | 81 | 100 |
| es | 13 571 | 3 797 | 28,0 % | 18 | 0 | 75 | 95 |
| fr | 13 416 | 4 103 | **30,6 %** | 62 | **3** | 86 | 155 |

Os 6 inventados (exemplos):
- fr: «…après temperature trente-neuf virgule huit et a bu un biberon…» → **biberão com 39,8 ml** (a temperatura passou a quantidade).
- en: «temperat ure. like 39.1 drank a bottle uh formula…» → **biberão com 39,1 ml**.
- fr: «…a 10h du matin j'ai tire soixante ml ml au tire-lait a droite pendant quinze min…» → **extração com 600 minutos**.
- fr: «…tire 80 m l a gauche il. ya 2 heures de nouveau…» → **extração com 120 minutos**.
- pt: «…às oito ahn. e e 20» → biberão de 20 ml inventado.
- pt-BR: «mamo hum ne na direita. alias na esquerda…» → lado R inventado.

Conclusão: o «zero inventados» e o «≤ 30 %» dependem da amostra em que o código foi afinado.

## Testes à mão (frases minhas, novas)

Script: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/rt/manual.js`. Abre `http://127.0.0.1:8790/index.html` com a língua escolhida, prepara o bebé como `correr.js`, carrega o modelo de frases e, para cada frase, chama `frFix(texto, now, false)` e depois `lgPlan(texto, now, {})` (o `lgPlan` chama `vozFix` por dentro, ledger.js:797). «Agora» = 21:30 de hoje, fuso Europe/Lisbon. Saídas em `rt/out1.json` a `rt/out8.json`. Notação: `lm`/`rm` minutos esquerda/direita; «amarelo» é `_hq.why`; «nota» é um registo «Não percebi» (`_unk`).

### Ponto 1: minutos por lado

| Língua | Frase | Saiu | |
|---|---|---|---|
| pt | olha ele mamou uns 12 minutos na mama esquerda e depois mais 7 na direita | peito lm 12, rm 7 | ok |
| pt | mamou na direita 8 minutos e na esquerda 15 | lm 15, rm 8 | ok |
| pt | esteve na maminha esquerda um quarto de hora e na direita dez minutos | lm 15, rm 10 (hora a amarelo) | ok |
| pt | deu de mamar quinze minutos do lado esquerdo e seis do direito | lm 15, rm 6 | ok |
| pt | mamou dez minutos na esquerda e cinco na direita | lm 10, rm 5 | ok |
| pt | ahn mamou tipo 10 minutos na esquerda e depois uns 5 na direita | lm 10, rm 5 | ok |
| pt | foi à mama esquerda 10 minutos e à direita 5 minutos | lm 10, rm 5 | ok |
| pt | mamou 10 minutos na esquerda, 5 na direita | lm 10, rm 5 | ok |
| pt | pronto mamou é 10 minutos na esquerda e é 5 na direita | lm 10, rm 5 | ok |
| pt | **mamou 10 na esquerda e 5 na direita** | peito L→R **sem minutos**, pergunta «min» | falha (pergunta) |
| pt | **mamou na esquerda dez e na direita cinco** | sem minutos, pergunta «min» | falha (pergunta) |
| pt | **esquerda 10 minutos direita 5 minutos** | só nota «Não percebi» | falha |
| pt-BR | ela mamou 10 minutos no peito esquerdo e uns 5 no direito | lm 10, rm 5 | ok |
| pt-BR | mamou 20 minutos do lado direito e 9 do esquerdo | lm 9, rm 20 | ok |
| pt-BR | mamou na esquerda dez minutos e na direita cinco | lm 10, rm 5 | ok |
| pt-BR | **nenê mamou uns dez minutinhos no peito esquerdo e cinco no direito** | **lm 5, rm 5, sem aviso** | **falha grave** |
| pt-BR | mamou dez minutinhos no peito esquerdo e cinco no direito | **lm 5, rm 5, sem aviso** | **falha grave** (o mesmo na versão 96) |
| en | she fed about 12 minutes on the left and then 6 on the right | lm 12, rm 6 | ok |
| en | nursed right side for 9 minutes and left side for 14 | lm 14, rm 9 | ok |
| en | breastfed 10 mins left then 5 mins right | lm 10, rm 5 | ok |
| en | um she nursed like 10 minutes on the left and uh 5 on the right | lm 10, rm 5 | ok |
| en | left breast 10 minutes right breast 5 minutes | lm 10, rm 5 | ok |
| en | **fed 10 on the left and 5 on the right** | sem minutos, pergunta | falha (pergunta) |
| es | mamó 10 minutos del pecho izquierdo y 5 del derecho | lm 10, rm 5 | ok |
| es | le di el pecho 12 minutos en el derecho y luego 7 en el izquierdo | lm 7, rm 12 | ok |
| es | eh mamó como 10 minutos en el pecho izquierdo y luego 5 en el derecho | lm 10, rm 5 | ok |
| es | **mamó 10 en el izquierdo y 5 en el derecho** | sem minutos, pergunta | falha (pergunta) |
| fr | il a tété 10 minutes à gauche et 5 à droite | lm 10, rm 5 | ok |
| fr | tétée de 15 minutes au sein droit puis 8 minutes au sein gauche | lm 8, rm 15 | ok |
| fr | euh il a tété genre 10 minutes à gauche et 5 minutes à droite | lm 10, rm 5 | ok |
| fr | **il a tété 10 à gauche et 5 à droite** | sem minutos, pergunta | falha (pergunta) |

### Ponto 2: dois leites

| Língua | Frase | Saiu | |
|---|---|---|---|
| pt | **120 ml de leite materno e 30 ml de leite artificial** (a frase da nota da versão) | biberão 120 materno + **nota «Não percebi» com «120 ml de leite materno 30 ml de leite artificial»**; os 30 ml não ficam registados | **falha grave** |
| pt | **cento e vinte ml de leite materno e trinta ml de leite artificial** | 120 materno + nota | **falha grave** |
| pt | **120 ml de leite materno e também 30 ml de leite artificial** | 120 + nota | **falha grave** |
| pt | **120 ml de leite materno mais 30 ml de fórmula** | 120 + nota | **falha grave** |
| pt | **120 de leite materno e 30 de leite artificial** | só nota | falha |
| pt | **dei-lhe 60 de fórmula e 30 ml de leite materno** | só biberão 30 ml materno; **os 60 ml de fórmula perdidos** (só a hora a amarelo) | **falha grave** |
| pt | **tomou 120 de leite materno e 30 ml de leite artificial** | **um só biberão: 30 ml, leite materno**; 120 perdido e tipo de leite trocado (só a hora a amarelo) | **falha grave** |
| pt | dei 120 ml de leite materno e trinta ml de leite artificial | 120 materno + 30 fórmula | ok |
| pt | dei cento e vinte mililitros de leite materno e trinta mililitros de leite artificial | 120 + 30 | ok |
| pt | bebeu 120 ml de leite materno e 30 ml de leite artificial às 18h | 120 + 30, 18:00 | ok |
| pt | bebeu 30 ml de leite artificial e 120 ml de leite materno | 30 fórmula + 120 materno | ok |
| pt | bebeu 90 ml de leite materno e mais 40 ml de leite adaptado | 90 + 40 | ok |
| pt | biberão de 100 ml de leite artificial e depois 20 ml de leite do peito | 100 + 20 | ok |
| pt | deu-se 120 ml de leite materno, depois completei com 30 ml de leite artificial | 120 + 30 | ok |
| pt | o biberão tinha 120 ml de leite materno e 30 ml de leite artificial | 120 + 30 | ok |
| pt-BR | **120 ml de leite materno e 30 ml de leite artificial** | 120 + nota | **falha grave** |
| pt-BR | **120 de leite materno e 30 de fórmula** | só nota | falha |
| pt-BR | tomou 120 ml de leite materno e 30 ml de fórmula | 120 + 30 | ok |
| pt-BR | ele tomou cento e vinte mililitros de leite materno e mais trinta de fórmula | 120 + 30 | ok |
| en | 120 ml of breast milk and 30 ml of formula | 120 + 30 | ok |
| en | 120 ml of breast milk plus 30 ml of formula | 120 + 30 | ok |
| en | one hundred twenty ml of breast milk and thirty ml of formula | 120 + 30 | ok |
| en | baby took 120 mls of breast milk and 30 mls of formula | 120 + 30 | ok |
| en | **120 of breast milk and 30 of formula** | só 120; **30 perdido** | falha |
| en | gave him 4 oz of formula and 60 ml of pumped milk | fórmula sem ml (pergunta) + 60 materno | parcial (pergunta, «oz» não convertido) |
| es | **120 ml de leche materna y 30 ml de leche artificial** | 120 + nota | **falha grave** |
| es | **120 ml de leche materna más 30 ml de fórmula** | 120 + nota | **falha grave** |
| es | **bebió 90 de leche artificial y 40 ml de leche materna** | só 40 materno; **90 perdido** | **falha grave** |
| es | **120 de leche materna y 30 de fórmula** | só 120; 30 perdido | falha |
| es | tomó 120 ml de leche materna y 30 ml de leche de fórmula | 120 + 30 | ok |
| es | el biberón fue de 120 ml de leche materna y 30 ml de fórmula | 120 + 30 | ok |
| fr | **120 ml de lait maternel et 30 ml de lait artificiel** | 120 + nota | **falha grave** |
| fr | **120 ml de lait maternel plus 30 ml de lait artificiel** | 120 + nota | **falha grave** |
| fr | **120 de lait maternel et 30 de lait artificiel** | só nota | falha |
| fr | elle a bu 120 ml de lait maternel et 30 ml de lait infantile | 120 + 30 | ok |
| fr | il a bu cent vingt ml de lait maternel et trente ml de lait artificiel | 120 + 30 | ok |

O padrão é claro: o gerador `tests/voz/pares.js` começa **sempre** com um verbo («dei», «bebeu», «tomou»…) e põe sempre «ml» no primeiro valor. Sem verbo, ou sem «ml» no primeiro valor, a separação falha. Em modo conversa (`talk: true`) a frase sem verbo também perde os 30 ml (`rt/out6.json`). A versão 96 (`42fba0d`) tinha o mesmo comportamento nestas frases: não é regressão, mas a promessa «nunca perde os 30 ml» não está cumprida.

### Ponto 3: pares do mesmo tipo

| Língua | Frase | Saiu | |
|---|---|---|---|
| pt | teve febre de 38,2 às 14h e 38,9 às 18h | 38,2 às 14:00 + 38,9 às 18:00 | ok |
| pt | a febre estava em 37,8 de manhã às 9 e às 13h estava 38,4 | 37,8 09:00 + 38,4 13:00 | ok |
| pt | às 10 teve 38,5 de febre e às 14 teve 37,9 | ok | ok |
| pt | temperatura 37,5 às 8 e 38 às 12 | 37,5 às **20:00** + 38 às 12:00, ambas a amarelo | aceitável (amarelo) |
| pt | **teve 38,2 às 14h e 38,9 às 18h** | só nota «Não percebi» | falha |
| pt | **medi a febre às 15h, 38,5, e às 19h, 39** | só 38,5 às 15:00; **39 perdido** | **falha grave** |
| pt | dei 5 ml de ben-u-ron às 10 e 3 ml de brufen às 16 | dois med. certos | ok |
| pt | dei 5 ml de ben-u-ron e 3 ml de brufen | dois med. certos | ok |
| pt | deu-lhe 2,5 ml de paracetamol às 8 e mais 2,5 ml às 14 | 20:00 e 14:00 a amarelo | aceitável |
| pt | dei paracetamol 4 ml às 7 e ibuprofeno 3 ml às 13 | 19:00 e 13:00 a amarelo | aceitável |
| pt | comeu 80 gramas de sopa e 40 g de pera | 80 g sopa + 40 g pera | ok |
| pt | almoçou 120 g de puré de abóbora e 50 gramas de iogurte | ok | ok |
| pt | comeu 120 gramas de sopa de legumes e 40 gramas de maçã cozida | ok | ok |
| pt | **comeu sopa 100 gramas e fruta 30 gramas** | 100 g «sopa» + 30 g **«sopa fruta»** | falha (nome errado) |
| pt-BR | a temperatura deu 37,9 às 8 horas e 38,6 às 11 horas | 20:00 e 11:00 a amarelo | aceitável |
| pt-BR | dei 4 ml de dipirona às 9 e 5 ml de tylenol às 15 | 21:00 e 15:00 a amarelo | aceitável |
| pt-BR | comeu 60 gramas de banana amassada e 90 gramas de arroz | ok | ok |
| en | temp was 38.1 at 2pm and 38.7 at 6pm | ok | ok |
| en | temperature 38.5 at 10 and 37.9 at 2 | ok | ok |
| en | gave 5 ml of Calpol at 10 am and 2.5 ml of ibuprofen at 4 pm | ok | ok |
| en | gave 2.5 ml of Tylenol at 8 am and another 2.5 ml at 2 pm | ok | ok |
| en | ate 50 grams of porridge and 30 g of banana | ok | ok |
| es | tuvo fiebre de 38,2 a las 14 y 38,9 a las 18 | ok | ok |
| es | **tuvo 38,3 a las 3 de la tarde y 38,8 a las 7** | só nota | falha |
| es | le di 5 ml de Apiretal a las 10 y 4 ml de Dalsy a las 16 | ok | ok |
| es | **le di 2,5 ml de paracetamol a las 8 y otros 2,5 ml a las 14** | paracetamol 2,5 ml + **biberão de 2,5 ml** às 14:00 (só a hora a amarelo, pergunta o leite) | **falha grave** (tipo trocado) |
| es | comió 70 gramos de papilla y 40 gramos de manzana | ok | ok |
| fr | fièvre à 38,2 à 14h et 38,9 à 18h | ok | ok |
| fr | **il avait 38,4 à 14h et 39,1 à 18h** | só nota | falha |
| fr | je lui ai donné 5 ml de Doliprane à 10h et 3 ml d'Advil à 17h | ok | ok |
| fr | je lui ai donné 2,5 ml de paracétamol à 8h et encore 2,5 ml à 14h | 20:00 e 14:00 a amarelo | aceitável |
| fr | il a mangé 80 grammes de compote et 50 grammes de yaourt | ok | ok |

Observação lateral: várias frases limpas, escritas sem ruído e sem hora («comeu 80 gramas de sopa e 40 g de pera»), saem com a hora a amarelo e o motivo `noise`. Isso infla o amarelo e treina a pessoa a ignorá-lo.

## Workflows (`apk.yml`, `apk-beta.yml`; `docs/live/apk.yml` é igual ao `apk.yml`)

- **Cache do Gradle:** `actions/cache@v5` em `~/.gradle/caches` e `~/.gradle/wrapper`, chave pelo hash do próprio workflow, com `restore-keys`. Presente nos dois.
- **Tentativas:** função `retry` (5 tentativas, espera 60/120/180/240 s) no `npm install` do Capacitor, no `gradlew assembleRelease`, no `gradlew :app:dependencies` e, no `apk.yml`, também no `processReleaseMainManifest`. Mais `org.gradle.internal.repository.max.retries=8` e 5 tentativas na instalação do Playwright.
- **Teste com `bash -e`:** extraí a função `retry` do `apk.yml` (com a espera a 0) e corri-a com `bash --noprofile --norc -eo pipefail` (o que o GitHub usa): erro de rede duas vezes e depois sucesso → passa à 3.ª, exit 0; erro de compilação → falha logo com o código 7; «Could not find grupo:artefacto:» → falha logo; erro de rede sempre → 5 tentativas e exit 1; dentro de `&& break` (o ciclo do manifesto) não sai do script. **Funciona com `bash -e`.** O ciclo do Playwright (`… && break; [ $n -lt 5 ] || exit 1; sleep …`) também está correto com `-e`.
- **Ressalvas:**
  - o job `voz-essencial` tem `timeout-minutes: 30` e corre `correr.js --essencial` + `conversas.js --n 5000` + 10 testes. Aqui o `--essencial` levou 16 min (com carga) e `conversas --n 2000` 7,75 min, o que dá cerca de 19 min para `--n 5000`. É provável passar os 30 min num runner de 4 núcleos. **Não verificado no GitHub**: o relatório do autor promete links das execuções que não encontrei em `docs/ESTADO-VOZ.md`;
  - `npx cap add android` / `npx cap sync` ficam fora das tentativas (pouco risco, não descarregam do Maven);
  - não confirmei que `actions/checkout@v7`, `setup-node@v7` e `cache@v5` existem nesta data (sem rede para o GitHub).

## Sinais de batota

Procurei com `git log -p` / `git diff 42fba0d 80a4a9c` nos ficheiros de teste e no código.

- **Resultados esperados mudados:** não encontrei. Nenhum ficheiro em `tests/voz/conjuntos/` nem em `tests/assistente/` mudou desde `42fba0d`. `avaliar.js` ficou mais exigente (verifica `lm`, `rm`, `g`, nomes de medicamentos misturados, ordem das horas).
- **Critério relaxado nos conjuntos novos:** em `correr.js`, os conjuntos `pares-1`, `pares-2` e `ambiguas-*` passam com frases imperfeitas desde que a falha esteja a amarelo (só os novos; os antigos continuam a exigir 100 %). Resultado: `ambiguas-0` passa com 40 a 45 de 80 frases certas. É defensável, está explicado no relatório, mas convém saber que «Tudo a zero» não quer dizer «tudo certo».
- **Casos especiais para frases de teste:** procurei os literais acrescentados ao código (`ledger.js`, `vozfix.js`, `nlu.js`) nas 6 876 frases dos conjuntos e dos pares. 8 coincidências, **todas em comentários** («douze heures ben et genre quart», «quarante-sept m m m l», «around ten ten»…). Não há `if (texto === …)`. Mas muitas regras do `vozfix.js` são remendos de expressão regular feitos à medida de falhas concretas do gerador e dos conjuntos selados («o o sea», «puessea», «asne», «unun», «y dalsy o sea 2,5 ml»). É sobreajuste ao ruído sintético, não batota literal.
- **Conjuntos «selados» usados para afinar:** os commits `72757ed` e `315cb02` dizem «corrige … falhas do selado 4» e «do selado 5». Depois de corrigir as falhas de um conjunto selado, esse conjunto deixa de medir generalização. O autor admite isto para as sementes dos pares.
- **Teste de mutação alterado:** `315cb02` mudou o erro de propósito 9 (`docs/relatorios/p1-erros-de-proposito.py`) «para a regra nova». Não verifiquei se a mutação antiga ainda seria apanhada.
- **Amostra reduzida:** não. `pares.js` passou de 1 para 2 sementes; o essencial continua com 20 000 frases. As corridas seladas do autor usam `--n 300` para o gerador, mas é declarado.
- **Exceções apanhadas em silêncio:** nenhum `catch` novo no diff. Os existentes em `correr.js`/`conversas.js` contam o erro (`err`) e fazem falhar a execução; o `.catch(() => {})` no `waitForFunction` do modelo de frases é anterior e tolera um modelo que não carrega (pode fazer correr os testes sem o modelo sem avisar, mas não é desta parte).
- **Afinação à semente:** o último commit (`80a4a9c`) tirou uma regra para pôr o amarelo abaixo de 30 % na semente 4242. Com a semente 9191, fr fica em 30,6 % e aparecem 6 inventados. Isto é o sinal mais forte de afinação ao teste.

## Problemas encontrados, por gravidade

### Graves
1. **A frase exata da nota da versão 97 perde os 30 ml** em pt, pt-BR, es e fr quando dita sem verbo («120 ml de leite materno e 30 ml de leite artificial»). Também com «mais»/«também»/«más»/«plus» e com os números por extenso.
2. **Valores perdidos ou trocados sem aviso em variações simples:** «dei-lhe 60 de fórmula e 30 ml de leite materno» (60 perdido), «tomou 120 de leite materno e 30 ml de leite artificial» (um só biberão de 30 ml «materno»), «bebió 90 de leche artificial y 40 ml…» (90 perdido), «mamou dez minutinhos no peito esquerdo e cinco no direito» (lm 5 em vez de 10), «medi a febre às 15h, 38,5, e às 19h, 39» (39 perdido), «otros 2,5 ml a las 14» (medicamento vira biberão).
3. **«Zero inventados» e «≤ 30 % de amarelo» só se verificam na semente afinada.** Semente 9191: 6 inventados (temperaturas 39,8 e 39,1 viram ml de biberão; extrações de 600 e 120 minutos) e fr 30,6 %.
4. **O último commit troca amarelo por erros silenciosos:** horas erradas sem amarelo 333 → 464 (+39 %), trocados 360 → 401, a mais sem destaque 82 → 104, sem nada no relatório.

### Médios
5. Pares sem a palavra «minutos» («mamou 10 na esquerda e 5 na direita») ou sem a palavra «febre/temperatura» («teve 38,2 às 14h e 38,9 às 18h») não são percebidos (pergunta ou «Não percebi»).
6. O gerador de pares é estreito (verbo sempre no início, «ml» sempre no primeiro valor, 2 a 4 modelos por tipo): os 280/280 dizem pouco sobre fala real.
7. O relatório do autor descreve `092320a`, não o HEAD `80a4a9c`.
8. Risco de o job `voz-essencial` passar o limite de 30 minutos.

### Menores
9. `ponta-a-ponta.test.js` instável sob carga (649/650 em paralelo, 650/650 sozinho); `tempo.test.js` falha sob carga.
10. Hora a amarelo com motivo `noise` em frases limpas e sem hora.
11. «4 oz» não é convertido para ml (pergunta a quantidade).
12. «comeu sopa 100 gramas e fruta 30 gramas» dá o nome «sopa fruta» ao segundo.

## O que não consegui verificar

- Execuções reais no GitHub Actions (cache, tentativas perante um 429 verdadeiro, duração do job). Testei só a lógica da função `retry` localmente.
- Comportamento num telemóvel real e com o reconhecedor de voz verdadeiro (testei texto, com `frFix` + `lgPlan`, como os testes fazem).
- O caminho completo da interface (barra de texto → confirmação → guardar) para as minhas frases: chamei `lgPlan` diretamente.
- Os conjuntos selados do autor e os 26 testes de `tests/assistente` que não corri (corri 8, mais o ponta-a-ponta).
- Se a mutação 9 original ainda seria apanhada depois da alteração.

## Ficheiros

- Relatórios gerados: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/rev3-essencial.md`, `rev3-conversas.md`, `rev3-conversas-9191.md`, `rev3-falhas-9191.json`, `rev3-outros.log`, `rev3-ponta2.log` (todos na mesma pasta).
- Scripts e saídas das frases à mão: `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/rt/` (`manual.js`, `manual-talk.js`, `manual-old.js`, `frases*.json`, `out*.json`, `retry.sh`, `t.sh`).
