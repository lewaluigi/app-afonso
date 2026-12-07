# Parte 3: cópia de segurança cifrada (e voz da versão 99)

Versão 99 · 7 de dezembro de 2026 · ramo `ccr-19acc4e3-t9x3ul`, no commit que traz este relatório. Os testes foram corridos neste ciclo sobre esse código; as saídas estão nesta pasta (`p3-*`).

## O que piorou (primeiro)

Nas conversas longas, comparadas com a versão 98 (mesmas sementes, mesmo gerador):

Só o francês mudou; em pt, pt-BR, en e es as conversas longas dão exatamente os números da versão 98 nas duas sementes.

| Francês | Semente 4242: 98 → 99 | Semente 9191: 98 → 99 |
|---|---|---|
| Registos perdidos | 48 → **51** | 62 → **70** |
| Valores trocados sem destaque | 77 → **78** | 86 → 80 |
| Hora errada sem amarelo | 107 → **109** | 155 → **157** |

A negrito o que piorou. As três pioras vêm da mesma mudança (a fralda «couche avec pipi et caca» deixa de ser partida em duas) e explico abaixo porque não são registos que a versão 98 acertava.

O que melhorou está em «Voz», mais abaixo.

**Os perdidos e as horas erradas a mais no francês não são registos que a versão 98 acertava.** Vi frase a frase (as 11 frases com perdidos novos e as 7 com horas erradas novas): em todas, a versão 99 tem os mesmos registos da 98 menos uma fralda a mais que a 98 inventava (de «pipi et caca» partido em dois). O avaliador (`tests/voz/avaliar.js`, linha 133) deixa um registo a mais de outro tipo ocupar o lugar de um registo em falta («tipo nappy em vez de bottle»). Na versão 98, a fralda a mais tapava a falta; na 99, sem ela, a falta aparece como «perdido». Nas horas, o avaliador emparelha as várias fraldas de uma conversa de outra forma quando uma desaparece, e uma das que sobram fica com a hora de outra. Os registos em falta (por exemplo o segundo tempo de bruços em «sur le ventre 10 minutes … il y a 15 minutes 10 min encore») já faltavam na 98.

## O que mudou

### Cópia de segurança cifrada, sem conta Google

1. **Em Mais › Dados e privacidade › Cópia de segurança cifrada**, a pessoa escolhe uma palavra-passe (8 caracteres ou mais, escrita duas vezes). A app deriva dela uma chave (PBKDF2-SHA256, 250 000 voltas, sal aleatório) e guarda só a chave, no IndexedDB do telemóvel, como chave que não se pode ler de volta. A palavra-passe não fica guardada: sem ela ninguém abre as cópias, nem a app.
2. **Na app Android**, a pessoa escolhe uma pasta do telemóvel pelo seletor do Android (Storage Access Framework, plugin novo `BackupFolderPlugin.java`, sem permissões novas e sem conta Google). A app faz uma cópia por dia e outra a cada 20 registos novos ou mudados, e guarda as 7 mais recentes (apaga as mais antigas, e só os seus ficheiros `bebe-copia-*.json`).
3. **No browser**, a cópia é um ficheiro descarregado. Não há descargas automáticas: aparece um lembrete discreto em Hoje no máximo uma vez por semana, que se esconde com ×.
4. **Data da última cópia** na folha e em Mais. Depois de 7 dias sem cópia, um aviso discreto em Hoje. Se a pasta deixar de estar acessível (permissão retirada, pasta apagada), o aviso diz que é preciso escolher a pasta outra vez; a app espera 15 minutos antes de tentar de novo.
5. **Repor** pede o ficheiro e a palavra-passe. Nunca duplica: os registos são comparados pelo identificador e, de duas versões do mesmo registo, fica a mais recente; um registo apagado depois da cópia continua apagado. A palavra-passe errada e o ficheiro danificado ou cortado dão avisos diferentes e não mudam nada.
6. **Sem a chave** (por exemplo depois de limpar os dados do browser), a app já não falha em silêncio: avisa em Hoje e na folha que é preciso voltar a ligar as cópias.
7. **Textos novos** nas 4 línguas (en, es, fr; pt-BR com «senha»).

### Voz

1. **Números sem «ml» com os dois leites.** Pediste que, junto de biberão, leite, bebeu, tomou, fórmula ou extração, um número sozinho entre 10 e 300 contasse como ml. Ao testar, vi que **as tuas três frases já davam certo na versão 98** («bebeu cento e vinte de fórmula às três», «despachou o biberão todo, uns cento e vinte», «biberão de 120»: 120 ml nas três; estão agora em `reais.txt`, por isso nunca podem deixar de dar). O que a versão 98 falhava eram **os dois leites na mesma frase sem ml**: em «bebeu 120 de leite materno e 30 de leite artificial» guardava só um biberão. Na versão 98, isto falhava em 20 das 21 variantes que experimentei nas 4 línguas (só «bebeu 120 ml de leite materno e 30 de leite artificial», com ml no primeiro, dava certo). A regra ficou só para esse caso: dois números, cada um seguido do seu leite, ligados por «e/and/y/et». Funciona com e sem ml em qualquer um dos dois («bebeu 120 de leite materno e 30 ml de leite artificial», «bottle of 120 breast milk and 30 formula», «il a bu 90 de lait en poudre et 60 ml de lait tiré»). Comecei por uma regra mais larga (qualquer número perto de uma palavra do leite), mas ela mudava a forma como o resto da frase era dividido em frases que já estavam certas e fazia subir os «não percebi» nas conversas longas (pt-BR: 77 contra 69); por isso a estreitei. A regra não se aplica quando o número é uma hora («quarter past 12»), é o tempo de há pouco, é corrigido logo a seguir, ou quando a palavra de ação mais próxima é outra (febre, peso, medicamento).
2. **Francês: «couche avec pipi et caca» é uma fralda só** (era partida em duas). Só o conteúdo da fralda («pipi», «caca», «xixi», «cocó», «wee», «poo», «pis») depois de «e/et/and/y» fica na mesma; outra palavra de ação depois de «e» continua a poder ser outra ação («breastfed 10 minutes and breastfeed 8 min again»).
3. **Frases reais do Pixel** num conjunto que bloqueia: `tests/voz/conjuntos/reais.txt` (ver «Testes que mudaram»).

Nenhuma destas regras é para ruído que só existe no gerador: o ponto 1 vem das tuas frases e o 2 de uma construção normal em francês.

**Uma regra que tirei antes de fechar.** Durante o ciclo tinha acrescentado outra: o «tipo» antes de uma hora («39 tipo pelas 13h») saía da frase, como as outras hesitações. Veio de uma frase gerada em pt-BR, não de uma transcrição do Pixel, por isso vai contra a tua regra 2. Com a regra desligada, o essencial fica a zero e as conversas longas dão exatamente os mesmos números nas duas sementes, nas 5 línguas (`p3-conversas-sem-regra-tipo-4242.md` e `-9191.md`). Tirei-a.

### Outros

- O «Lembrete de refeição (horas)» aceita vírgula (achado pela verificação independente da Parte 2).

## Testes

### Testado aqui (este contentor, Chromium)

| Teste | Resultado | Saída |
|---|---|---|
| `tests/assistente/copia.test.js` (novo): pasta do Android, browser, repor, avisos, 5 línguas | 128/128, exit 0 | `p3-testes-saida.txt` |
| `tests/assistente/facil.test.js` (Parte 2, reforçado) | 820/820, exit 0 | `p3-testes-saida.txt` |
| Os outros 25 testes de `tests/assistente/` e `tests/voz/ponta-a-ponta.test.js` (650/650) | todos com exit 0 | `p3-testes-saida.txt` |
| `dados-live.test.js` contra o live 98 (`c51182e`) e o live 97 (`1005ed9`) | 7/7 e 7/7 | `p3-testes-saida.txt` |
| Voz essencial (`correr.js --essencial`), com `reais.txt` (24/24) | tudo a zero, exit 0 | `p3-voz-essencial.md` |
| Conversas longas, sementes 4242 e 9191 (2000 por língua) | ver «O que piorou» e «Francês com a semente 9191» | `p3-conversas-4242.md`, `p3-conversas-9191.md` |

Uma nota sobre a bateria: o `sw-apk.test.js` deu exit 1 na primeira volta porque o meu guião lhe passava um endereço e ele espera uma pasta. Corrido com a pasta: 9/9, exit 0. A app não tinha nada a ver com isso.

Depois de tirar a regra «tipo» (ver «Voz»), repeti o essencial (tudo a zero) e os testes que usam a voz (`voz`, `ponta-a-ponta`, `pixel-94`, `conversa`, `repetidas`, `registo`, `hora-entre`, `corrigir`): todos com exit 0. O `vozfix.js` ficou igual ao da versão 98.

### Testado no GitHub

Commit `1b6e4cc` publicado na versão de testes (main):

| Workflow | Resultado | Execução |
|---|---|---|
| Build Android APK (testes): voz-essencial (bloqueia), modelos e APK | sucesso nos 3 | https://github.com/lewaluigi/app-afonso/actions/runs/47873634013 |
| Build Android APK (o do live, porque o `apk.yml` mudou com o plugin da pasta) | sucesso | https://github.com/lewaluigi/app-afonso/actions/runs/47873634029 |
| Deploy web app | sucesso | https://github.com/lewaluigi/app-afonso/actions/runs/47873634026 |

Nos Releases (`apk`): `afonso-beta.apk` atualizado às 17:21 e `afonso.apk` às 17:17 (UTC) de 7 de dezembro.

### Não testado num telemóvel real

- **A pasta do Android.** O plugin `BackupFolderPlugin.java` só é compilado no GitHub. Os testes usam um plugin falso (`tests/assistente/apk-falso.js`) que imita o verdadeiro: só lista, lê e apaga ficheiros `bebe-copia-*.json`, e simula a pasta sem acesso. Não vi no Pixel o seletor de pastas, a escrita no armazenamento nem o comportamento depois de reiniciar o telemóvel.
- **O tempo de derivar a chave** (250 000 voltas) num telemóvel lento: aqui é rápido; num telemóvel antigo pode demorar um ou dois segundos ao ligar e ao repor.
- **A descarga no browser do telemóvel** (Chrome Android): testada só no Chromium do contentor.
- **A voz**: as frases do Pixel estão no conjunto `reais.txt`, mas são lidas como texto, não ditas.

## Testes que mudaram

1. **`tests/voz/conjuntos/reais.txt` (novo) e `correr.js`.** Antes: o conjunto das frases reais existia no código mas não havia ficheiro, e só entrava na bateria completa (que não bloqueia). Depois: o ficheiro tem as 24 frases reais deste projeto, uma por linha, com o resultado esperado: os casos A, B e C, as duas transcrições anteriores, as 12 do guião, as 4 do Pixel na versão 94 («beber 90 ml às 7. depois bebê 100 ml», «the ben-u-ron às 9:00», «fralda com xixi e cocó amarelo mamou 15 minutos não há uma esquerda», «biberão de 120 ml de leite materno às 8:30» seguida da correção «não foram 150») e as tuas 3 frases sem ml. Entra no voz-essencial, que bloqueia o APK de testes, e tem de dar 24/24. Ligação ao «Percebi mal»: quando alguém corrige um registo em «Percebi mal», o texto de «Enviar registos mal percebidos» já traz a linha no formato deste ficheiro, pronta a colar (isto já existia; é verificado em `registo.test.js`, ponto 8, que lê esse texto com o mesmo `reais.js`). O cabeçalho do ficheiro explica como. `reais.js` passou a ler dois campos opcionais: a correção dita a seguir (`c`), aplicada como a app a aplica (`vfRead` e `vfApply`), e `talk` para uma gravação longa.
2. **`tests/voz/conjuntos/regressao.js`.** Acrescentei 14 frases fixas: 12 com os dois leites (nas 4 línguas, sem ml ou com ml só num dos dois), «mamou 10 minutos na mama esquerda e bebeu 30 de fórmula» e «At quarter past 12 drank a bottle of breast milk». Bloqueiam. Primeiro pus estas variantes no gerador de pares (`tests/voz/pares.js`); isso mudou as frases que o gerador produz a seguir (o ruído depende do comprimento de cada frase) e apareceram 2 falhas antigas em pares com ruído forte, que davam igual na versão 98 e que vêm de ruído que só o gerador faz («seteha 16:40», «mamaesqu erda»). Pela tua regra não acrescento reparações para esse ruído, por isso tirei as variantes do gerador (`pares.js` ficou igual à versão 98) e pu-las como frases fixas. As 2 falhas continuam a existir; só não aparecem com as sementes atuais.
3. **`tests/voz/conversas.js`.** Opções novas para investigar, que não mudam nenhum resultado: `--semente` (antes fixa em 4242), `--linguas` e `--motivos` (conta as horas a amarelo por motivo).
4. **`tests/assistente/lingua-escolha.test.js`.** Antes: esperava 400 ms fixos depois de mudar de língua e, com a máquina ocupada, falhava «texto do ecrã em francês». Depois: espera até o menu ter texto (no máximo 10 s). A verificação ficou igual.
5. **`tests/assistente/apk-falso.js`.** O APK falso ganhou o plugin `BackupFolder` (pasta com ficheiros em memória, pasta sem acesso, escolha cancelada).
6. **`tests/assistente/copia.test.js` (novo).** 128 verificações: cópia na pasta, 7 cópias, cada 20 registos, cada dia, pasta sem acesso, aviso de 7 dias, repor por cima sem duplicar, palavra-passe errada, ficheiro danificado, cortado ou que não é uma cópia, browser com descarga e lembrete semanal, as 5 línguas. Durante este ciclo acrescentei duas verificações, depois de dois erros de propósito passarem: «sem a chave: aviso em Hoje» e «registo mais antigo neste telemóvel: fica a versão da cópia, com o mesmo id e sem duplicar».
7. **`tests/assistente/facil.test.js`** (da Parte 2): lado sugerido, puxão que não conta como toque e lembrete de refeição com vírgula; explicado em `p2-RELATORIO.md`.

## Erros de propósito

### Cópia de segurança

Nove erros numa cópia da app (`p3-erros-de-proposito.py`), cada um corrido contra o `copia.test.js`. Saída em `p3-erros-de-proposito-saida.txt`.

| Erro | Apanhado | Como |
|---|---|---|
| 1. ao guardar só 7, apaga as mais recentes | sim | 4 falhas («apagadas as mais antigas») e depois o teste para (exit 2) |
| 2. repor passa por cima de registos mudados depois da cópia | sim | 125/128 |
| 3. repor duplica um registo com outro id | sim | 127/128 |
| 4. a palavra-passe errada aparece como ficheiro danificado | sim | 126/128 |
| 5. a cópia diária só ao fim de 2 dias | sim | 123/128 |
| 6. a palavra-passe fica guardada no telemóvel | sim | 127/128 |
| 7. a falta de acesso à pasta é engolida, sem aviso | sim | 124/128 |
| 8. no browser, o lembrete volta depois do × | sim | 125/128 |
| 9. sem a chave, a cópia falha em silêncio | sim | 126/128 |

Os erros 3 e 9 só foram apanhados depois de eu reforçar o teste (ver «Testes que mudaram», ponto 6).

### Voz

Sete erros numa cópia do `ledger.js` (`p3-voz-erros-de-proposito.py`), cada um corrido contra o voz-essencial. Saída em `p3-voz-erros-de-proposito-saida.txt`.

| Erro | Apanhado | Como |
|---|---|---|
| 1. a regra nova desligada | sim | 11 das 55 frases da regressão falham (as dos dois leites sem ml) |
| 2. a palavra de medicamento ou febre deixa de travar o ml | **não** | tudo a zero |
| 3. o número depois de «às», «pelas», «at» deixa de ser hora | sim | pares com hora errada e valores inventados em pt, pt-BR e es |
| 4. o número corrigido a seguir também ganha ml | **não** | tudo a zero |
| 5. um número ao pé de uma quantidade já dita com ml também ganha ml | **não** | tudo a zero |
| 6. o leite tem de vir logo a seguir ao número | sim | as mesmas 11 frases da regressão falham |
| 7. a regra volta a ser larga (um biberão sozinho) | **não** no essencial | só nas conversas longas, que não bloqueiam: pt-BR «não percebi» 69 → 74, pt 56 → 59 |

**Porque passam os erros 2, 4 e 5.** São proteções da regra larga, que eu escrevi antes de a estreitar. Com a regra só para dois números seguidos cada um do seu leite, quase nenhuma frase chega a essas proteções. Procurei frases realistas em que elas mudassem o resultado:

- erro 4: «bebeu 120 de leite materno quer dizer 90 de leite materno e 30 de fórmula» e mais três correções nas duas línguas dão o mesmo com e sem a proteção (a correção já é tratada noutro sítio);
- erro 2: «deu ben-u-ron e 120 de leite materno e 30 de fórmula» dá um só medicamento com os leites no nome, com e sem a proteção, e já era assim na versão 98. Está em «Ainda falha» no `ESTADO-VOZ.md`;
- erro 5: «bebeu 120 de leite materno e 30 de leite artificial, ao todo 150 ml» dá errado com e sem a proteção, de formas diferentes.

Não acrescentei estas frases aos conjuntos que bloqueiam: dariam certo ou errado da mesma forma com e sem o erro, por isso não o apanhavam. Deixei as proteções no código: não fazem mal e voltam a contar se a regra for alargada.

Na primeira volta, os erros 6 e 7 eram outros: o 6 desligava a regra «tipo» (que depois tirei) e o 7 estava mal escrito e partia o `ledger.js` (exit 2, «lgBar is not defined»). Troquei o 6 e corrigi o 7; os resultados acima são os da segunda volta.

## Francês com a semente 9191

Pediste para corrigir o francês acima de 30 % de horas a amarelo com a semente 9191, sem regras para o ruído do gerador. Na versão 98 estava em 30,6 % (4103 em 13 416 ações). Vi os motivos (`conversas.js --motivos`): a maior parte das horas a amarelo a mais vinha de fraldas partidas em duas em «couche avec pipi et caca», a segunda marcada como «pode ser o mesmo registo». Corrigi isso (ponto 2 de «Voz») e o francês ficou em **29,5 %** (3958 em 13 416). Com a semente 4242: 28,6 % (era 29,7 %). Nenhuma língua passa dos 30 % nas duas sementes (a mais alta é o francês com a 9191).

## Resultado final

Critérios verdes no código publicado: `copia.test.js` 128/128, bateria completa com exit 0, voz essencial a zero (com `reais.txt` 24/24), conversas longas abaixo de 30 % de horas a amarelo nas duas sementes, os 9 erros da cópia de segurança apanhados. Dos 7 erros da voz, 4 não são apanhados pelo que bloqueia (ver «Erros de propósito»). A verificação independente encontrou problemas, listados abaixo, que ficam para a versão seguinte.

## O que não está garantido

- O comportamento num telemóvel real: ver «Não testado num telemóvel real».
- **Perder a palavra-passe é perder as cópias.** É de propósito (ninguém mais as consegue abrir), mas não há forma de a recuperar.
- **As cópias ficam no telemóvel.** Se o telemóvel se perder, perdem-se com ele, a não ser que a pasta escolhida seja sincronizada por outra app (por exemplo uma pasta de um serviço de ficheiros). A app não envia as cópias para lado nenhum.
- **A regra dos números sem ml** pode ainda enganar-se numa construção que não vi (por exemplo um número de peso dito sem «peso» nem «kg» ao pé de «leite»).

## Depois da verificação independente

A verificação independente está copiada sem edições em `p3-verificacao-independente.md`. Reproduziu o 128/128 e o essencial a zero (com `reais.txt` 24/24) e não encontrou batota, mas encontrou problemas. Publiquei a versão 99 no live sem os corrigir, como pediste; ficam para a versão seguinte.

**Imprecisões deste relatório:**
- No mesmo telemóvel, repor não pede a palavra-passe: usa a chave guardada. Só noutro telemóvel (ou noutro browser) a pede.
- Um ficheiro com a parte de verificação danificada diz «Palavra-passe errada», não «danificado».
- A bateria completa correu no commit `1fb9e3d`, antes de tirar a regra «tipo»; depois disso repeti o essencial e os testes da voz.
- O lembrete semanal só foi testado aos 3 e aos 8 dias.

**Problemas na app:**
1. **Vários bebés no mesmo telemóvel:** a pasta é uma só para a app toda. Escolher outra pasta num perfil tira o acesso à do outro, «ficam 7» numa pasta partilhada apaga as cópias do outro bebé, e «Desligar» num perfil larga a pasta dos dois.
2. **No browser, o aviso «sem a chave» não aparece em Hoje.**
3. **O `reais.txt` pode encolher sem aviso** se o ficheiro faltar ou uma linha estiver mal escrita.

**Erros de propósito do verificador que o teste não apanha** (5 em 10): 100 000 voltas em vez de 250 000, mínimo de 12 caracteres, lembrete ao fim de 3,5 dias, palavra-passe em `sessionStorage`, espera de 24 h depois de uma falha. Os números que o relatório anuncia não estavam presos no teste.
