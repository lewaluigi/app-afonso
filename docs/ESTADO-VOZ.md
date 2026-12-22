# PARTE B: RECONHECIMENTO E COMPREENSÃO SEM GEMINI NANO

Desde a versão 95, a Parte B está também no live (agora na 102) (web/ igual a web-beta/, `NB_LIVE = true`), com as atualizações sem perguntar. O código Android da Parte B está em `android-src-proximo/`, que os dois APK leem.

## Versão 102: apagar a conta Google, privacidade com rigor e cópia de outro bebé com aviso (Parte A)

Relatório: `docs/relatorios/a-RELATORIO.md`. Na voz só mudou a leitura de doses com «e um» («vinte e uma gotas» dava 1 gota); o voz-essencial continua a zero.

1. **Esquema do servidor na versão 2** (`gaccount_del()`). Já corrido no Supabase real; o Diagnóstico do servidor, pela app, diz «Versão 2», tudo pronto (`docs/relatorios/a-diagnostico-real-v2.md`).
2. **Apagar do servidor a conta Google e o acesso com nome e frase**, em Mais › Família e partilha, com ou sem família no telemóvel. Apagar uma conta Google real ainda não foi testado.
3. **Página de privacidade reescrita**: o que fica no telemóvel, no servidor, na cópia de segurança e na ligação para o pediatra, e como apagar. O responsável e o contacto estão «POR PREENCHER».
4. **Uma cópia de outro bebé já não entra em silêncio**: a app para, mostra os dois nomes e só repõe com «Repor mesmo assim»; o nome e a data de nascimento do bebé atual não mudam.
5. **Remover um bebé apaga a chave das cópias dele.**
6. **Depois da verificação independente** (que reprovou a primeira volta: `docs/relatorios/a-verificacao-independente.md`): o «Importar JSON» faz a mesma pergunta que o repor; gémeos e ficheiros sem nome ou data já não passam por «o mesmo bebé»; repor ou importar «mesmo assim» só acrescenta (o que o bebé já tem não muda); apagar outra conta Google não faz o telemóvel esquecer a conta guardada; a privacidade diz também a cópia automática do Android, as exportações sem cifra, a cópia diária da sincronização antiga e que «Enviar sugestão» é público. A região do servidor ficou «POR PREENCHER».
7. **Depois da segunda verificação independente** (aprovou com reservas: `docs/relatorios/a-verificacao-independente-2.md`): entrar numa família avisa sempre que o bebé já tem alguma coisa, diz de que bebé é e só entra com «Entrar mesmo assim»; apagar o acesso com nome e frase de outra família já não faz esquecer o desta; o perfil vazio conta também o sexo, o peso e as consultas alteradas; a rotação deixa sempre as 7 cópias próprias e lê cada ficheiro uma vez; os botões de apagar aparecem também no modo só de leitura; a privacidade diz o que vai na cópia do Android e como a apagar. Depois da terceira (também com reservas: `docs/relatorios/a-verificacao-independente-3.md`): o mesmo aviso ao entrar pela ligação ou pelo QR; a confirmação vale uma vez só, mesmo com uma falha de rede pelo meio; os botões de apagar respondem no modo só de leitura; «Não entrar» depois de recuperar não deixa o acesso marcado; a rotação recomeça a lista ao mudar de pasta e volta a ler um ficheiro que falhou; a medicação configurada conta como dados. Fica por resolver na 102: a sincronização antiga por GitHub ainda junta dois bebés sem aviso (resolvido na Parte B, 103).
8. **Dois telemóveis da mesma família a mudar o mesmo registo ou as definições**: as duas mudanças juntam-se; no mesmo campo fica a última. Telemóvel sem espaço, ecrã bloqueado e registos grandes demais deixaram de perder registos em silêncio (secções 4e a 4r do relatório).
9. **Emulador (Parte C)**: três tentativas de arranque; se não arranca, avisa «emulador indisponível» e não bloqueia; uma falha da app continua a bloquear (`docs/relatorios/c-RELATORIO.md`).
10. Play Store parada, como pediste. A chave não foi tocada.

## Versão 101: Play Store preparada (Parte 5), correções da cópia de segurança e menos regras na voz

Relatório: `docs/relatorios/p5-RELATORIO.md`. Passos que só tu podes fazer: `docs/PLAY_STORE.md`.

1. **Voz: três proteções a menos** na regra dos dois biberões sem ml (a palavra de medicamento ou febre à mesma distância, o número corrigido a seguir e um número ao pé de uma quantidade já dita com ml). Como pediste: já não mudavam nenhum resultado. Sem elas, o essencial fica a zero e as conversas longas dão exatamente os mesmos números da versão 100 nas duas sementes.
2. **Cópia de segurança com vários bebés:** cada bebé tem os seus ficheiros na pasta (`bebe-copia-…` e `bebe-copia-b2-…`); «ficam 7» e a lista para repor só veem as do próprio bebé; a pasta é a mesma para todos e «Desligar» num bebé não a larga para os outros.
3. **No browser, a chave das cópias desaparecida** é dita logo em Hoje.
4. **`reais.txt` não pode encolher:** uma linha mal escrita ou menos de 24 frases fazem falhar o voz-essencial.
5. **Ainda não está pronta para a Play Store** (verificação independente, `docs/relatorios/p5-verificacao-independente.md`): a chave dos secrets é de depuração (a Play Store recusa o AAB), a conta da recuperação com Google não se apaga a partir da app, a sincronização antiga por GitHub ainda se liga e vai sem cifra, e a página de privacidade diz coisas que não são verdade sobre apagar os dados. Ficam para a versão 102.

## Versão 100: versão do esquema e diagnóstico do servidor (Parte 4), sem mudanças na voz

Relatório: `docs/relatorios/p4-RELATORIO.md`. `supabase/schema.sql` ganhou a função `schema_version()`, e Mais › Ajuda › Diagnóstico do servidor mostra, por funcionalidade, o que falta no servidor e o que fazer. A app continua a funcionar com o servidor desatualizado ou sem ele. Falta correres o `supabase/schema.sql` no SQL Editor do Supabase.

**Login com Google para outras pessoas:** enquanto a app da Google estiver em modo de teste na consola da Google, só as contas lá juntadas como testadores conseguem usar a recuperação com Google; para qualquer pessoa, é preciso publicar o ecrã de consentimento na consola da Google (só tu o podes fazer).

## Versão 99: cópia de segurança cifrada (Parte 3) e números sem ml com os dois leites

Relatório: `docs/relatorios/p3-RELATORIO.md`.

1. **Dois biberões na mesma frase sem «ml»** («bebeu 120 de leite materno e 30 de leite artificial», «bottle of 120 breast milk and 30 formula») ficam os dois guardados, com e sem ml em qualquer um dos dois. As tuas frases com um biberão só («bebeu cento e vinte de fórmula às três», «despachou o biberão todo, uns cento e vinte», «biberão de 120») já davam 120 ml na versão 98.
2. **Francês: «couche avec pipi et caca» é uma fralda só** (era partida em duas). Com a semente 9191, o francês passou de 30,6 % para 29,5 % de horas a amarelo.
3. **Frases reais do Pixel bloqueiam:** `tests/voz/conjuntos/reais.txt` (24 frases) entra no voz-essencial e tem de dar todas certas. O texto de «Enviar registos mal percebidos» traz a linha pronta a colar nesse ficheiro.
4. Nenhuma regra nova para ruído que só existe no gerador. Uma que tinha acrescentado durante o ciclo («tipo» antes de uma hora, vinda de uma frase gerada) saiu antes de fechar: não mudava nenhum número.

**Conversas longas** (2000 por língua, 67 529 ações, semente 4242):

| | 97 e 98 | 99 |
|---|---|---|
| Registos perdidos | 133 | 136 (pior, só no francês) |
| A mais sem destaque | 104 | 102 |
| Valores trocados sem destaque | 401 | 402 (pior, só no francês) |
| Hora errada sem amarelo | 464 | 466 (pior, só no francês) |
| Inventados | 0 | 0 |
| Horas a amarelo | 28,0 % | 27,8 % (máximo por língua: 29,3 %, inglês) |

As pioras do francês vêm da fralda que deixou de ser partida: a fralda a mais que a versão 98 inventava tapava, no avaliador, um registo que já faltava. Explicado frase a frase no relatório. Com a semente 9191, o máximo é o francês com 29,5 %.

**Ainda falha (simulado):** uma palavra de medicamento na mesma frase que dois biberões («deu ben-u-ron e 120 de leite materno e 30 de fórmula») junta tudo num medicamento, como já acontecia na versão 98.

## Versão 98: facilidade de uso (Parte 2), sem mudanças na voz

Relatório: `docs/relatorios/p2-RELATORIO.md`. Publicada na versão de testes (commit `e504d90`) e no live (commit `c51182e`). A voz não mudou: o essencial ficou a zero e as conversas longas deram os mesmos números da versão 97. As folhas fecham a deslizar para baixo, os números aceitam vírgula, há atalhos de hora («Agora mesmo», «Há 5/10/15/30 min»), as escolhas anteriores aparecem como sugestão sem virem selecionadas, a luz do ecrã pode ficar acesa com um cronómetro a contar (opcional) e o Guardar fica sempre à vista. A verificação independente encontrou cinco imprecisões no relatório e dois erros de propósito que o teste não apanhava; estão corrigidos e explicados no fim do relatório.

## Versão 97: pares de valores na mesma frase (Parte 1)

Relatório completo, com todos os comandos e saídas: `docs/relatorios/p1-RELATORIO.md`.

1. **Dois valores na mesma frase, cada um no seu sítio:** «mamou 10 minutos na esquerda e 5 na direita» (10 e 5), «120 ml de leite materno e 30 ml de leite artificial» (dois biberões), duas temperaturas, dois medicamentos com doses e horas, dois sólidos com gramas, a bomba por lado. Nas 5 línguas.
2. **Os sólidos guardam as gramas** (campo novo e opcional; os dados antigos não mudam).
3. **Dúvidas a amarelo:** «às nove e quarenta e quatro ml» (4 ml às 9:40 ou 44 ml às 9:00), duas horas em ordem impossível, uma ação sem hora seguida de outra igual com hora.
4. **APK:** cache do Gradle e até 5 tentativas com espera nos erros de rede (npm, Gradle, Playwright).

**Horas a amarelo nas conversas longas, limite de 30 %:** 26,6 % a 29,7 % por língua (96: 26,3 % a 29,5 %). Para ficar abaixo do limite saiu a regra «hora junto a uma pausa», e a hora herdada de outra ação só fica a amarelo quando vem de longe (depois de uma pausa, ou a mais de uma parte).

**O que ficou por chegar a zero nas conversas longas** (2000 conversas por língua, 67 529 ações, `tests/voz/conversas.js --n 2000`):

| | 96 | 97 |
|---|---|---|
| Registos perdidos | 138 | 133 |
| A mais sem destaque | 98 | 104 (pior) |
| Valores trocados sem destaque | 418 | 401 |
| Hora errada sem amarelo | 558 | 464 |
| Inventados | 0 | 0 |
| Horas a amarelo | 27,7 % | 28,0 % |

Estes três primeiros números não chegaram a zero, por isso as conversas longas continuam a não bloquear o voz-essencial. A causa principal dos perdidos são palavras repetidas pelo reconhecedor («fralda fralda»), que tanto podem ser uma ação dita duas vezes como duas ações. Os trocados e as horas erradas sem aviso vêm sobretudo de um valor ou de uma hora dita junto à pausa entre duas sessões do reconhecedor: pôr tudo isso a amarelo passava os 30 %.

**Verificação independente (terceira, commit `80a4a9c`, `docs/relatorios/p1-verificacao-independente-3.md`):**
- **Correção ao que escrevi no ponto 1:** «120 ml de leite materno e 30 ml de leite artificial» dita sem verbo antes perdia os 30 ml (pt, pt-BR, es e fr). Só funcionava com «dei», «bebeu» e afins. Corrigido na versão 99.
- **Outra semente (9191):** fr com 30,6 % de horas a amarelo (acima do limite) e 6 valores inventados (pt, pt-BR, en e fr), todos em frases com ruído forte do gerador. Os 30 % e os zero inventados só estão provados na semente 4242.

**Ainda falha (simulado):**
- frases com ruído forte do gerador em sementes novas (corridas seladas 7 e 8: 6 frases em 10 800, nas 5 línguas e 3 níveis de ruído). Por decisão tua, não acrescento regras para ruído que só existe no gerador;
- «dei 5 ml de ben-u-ron às 8 e outra dose às 14» dá uma só dose, a amarelo.

## Versão 96: ações iguais repetidas numa frase curta e "Pode ser o mesmo registo" só com prova

1. **Registo perdido numa frase curta (corrigido).** "biberão de 120 ml às 8 e biberão de 90 ml às 10" dava só um registo (live 86 a 95). Regra geral, em lgClauses: a mesma palavra de ação dita outra vez, seja o nome (biberão, fralda, peito, couche, pañal) ou o verbo (bebeu, tomó), com cada parte a dizer o mesmo tipo de dado (duas quantidades, dois lados ou duas horas), dá registos separados. Vale com "e", depois de uma vírgula e sem nada entre as duas partes ("às oito biberão de noventa às dez"); neste último caso, só se a primeira parte acabar numa hora ou numa quantidade com unidade.
   Continuam a ser um registo:
   - partes de uma ação sem repetir a palavra: "xixi e cocó", "pipi et caca", "esquerda e direita";
   - a palavra repetida depois de "de", "do", "no", "au" ou "del": "a pris le sein 5 minutes au sein gauche", "de la teta izquierda", "mamou no peito esquerdo 10 min e no peito direito 5 min";
   - um dado de cada tipo: "mama uns 8 min e em ambas as mamas";
   - correções: "biberão de 120, não, biberão de 90".

   Na gravação contínua, "wee and poo" e "pipi et caca" davam duas fraldas (já no live 95). Agora o "e" antes de um nome só separa quando o nome repete a palavra ou é de outro tipo de ação.
   Testes:
   - conjunto `tests/voz/conjuntos/repetidas.js`, com 44 frases nas cinco línguas, escritas e ditadas, com e sem horas. Entra no voz-essencial (bloqueante) a 100%;
   - `tests/assistente/repetidas.test.js` (138/138): cada frase escrita, ditada (reparada como a do microfone) e na gravação contínua, mais a confirmação na barra.
2. **"Pode ser o mesmo registo" só sai com prova de que são dois:** valores diferentes e horas ditas diferentes, ou "outra vez", "de novo", "segunda vez" (e o mesmo nas outras línguas). Só "depois", "a seguir" ou "também" já não chega, e só valores ou só horas diferentes também não. "beber 90 ml às 7. depois bebê 100 ml" volta a ter o aviso nos dois. Na gravação contínua, a mesma palavra repetida fica com o aviso até haver prova.

**Conversas longas** (`tests/voz/conversas.js --n 2000`, 67 529 ações, as mesmas):

| | 95 | 96 |
|---|---|---|
| Registos perdidos | 138 | 138 |
| A mais sem destaque | 112 | 98 |
| A mais com "Pode ser o mesmo registo" | 1052 | 1198 |
| Valores inventados | 0 | 0 |
| Valores trocados sem destaque | 414 | 418 |
| Hora errada sem amarelo | 565 | 558 |

Por resolver, já no live: "mamou 10 minutos na esquerda e 5 na direita" fica com 5 e 5 minutos, e "dei 120 ml de leite materno e 30 ml de leite artificial" dá um biberão e o resto em "Não percebi".

## Versão 95: correções do teste no Pixel 6 Pro e Parte B no live

Testado no Pixel 6 Pro (sem Gemini Nano) com a versão 94. Funcionou: corrigir a falar (120 → 150), fralda e peito na mesma frase, Ben-u-ron às 9, os extras e a gravação contínua com reinícios. Corrigido, cada ponto com um teste em `tests/assistente/pixel-94.test.js` (39/39, no GitHub antes de publicar):

1. **"Não percebi" de palavras que já deram registo.** Em "beber 90 ml às 7. depois bebê 100 ml", a leitura da frase inteira não percebeu "bebê 100 ml", mas a frase sozinha percebeu e deu o biberão de 100 ml. Agora, cada palavra de um "Não percebi" é procurada nas partes que deram registo; se todas estão lá, o "Não percebi" sai. Se uma parte só é percebida sozinha ("mamou na esquerda às 6. depois bebê 30 ml"), o registo aparece a amarelo para confirmar, no lugar do "Não percebi". Uma parte que nenhuma leitura percebe continua em "Não percebi".
2. **"Pode ser o mesmo registo".** Só aparece quando nada distingue os dois: não aparece com valores diferentes (90 e 100 ml; uma comida dentro da outra, "riz" e "riz tranquille", conta como a mesma), com duas horas diferentes ditas, ou quando o segundo vem ligado ao primeiro por "depois", "a seguir", "outra vez" ou "também". O "depois" só distingue de um registo dito antes, nunca de um da mesma parte ("depois fez xixi e cocó") nem de um com a mesma hora dita.
3. **Respostas pré-selecionadas.** Nenhum botão de resposta vem destacado, nas perguntas uma a uma e na confirmação. A resposta da última vez (por exemplo "Leite materno") é o primeiro botão. Guardar sem responder deixa o campo vazio.
4. **A mesma pergunta para vários registos** é feita uma vez: "Que leite nos dois biberões?" (também lado das mamadas e xixi/cocó das fraldas), com "Escolher em separado".
5. **"depois" sem hora** a seguir a uma ação com hora: a hora fica a amarelo e a primeira sugestão é "Depois das 07:00", depois +15 e +30 minutos, e só no fim "Agora". Nenhuma duração é inventada (a conversa longa tinha dado uma mamada de 1264 minutos antes desta correção).
6. **"the" por "dei"**: em português, "the" sozinho antes de um medicamento, de um número ou de uma palavra de registo passa a "dei", na reparação geral (vozfix.js).
7. **Nomes de medicamentos** com a grafia do léxico ("Ben-u-ron", "Brufen", "Doliprane"…) e com maiúscula ("Paracetamol"). Os medicamentos da lista do bebé ficam como foram escritos.
8. **Voz sem internet no diagnóstico.** Sem a voz offline da Google instalada, se ela falhou, não está disponível ou o Android não a lista, aparece "Descarregar voz sem internet (32 MB)" do Vosk. Quando a transferência da Google falha, o botão do Vosk aparece logo.

**Encontrado ao testar, já corrigido:**
- Um "biberão de 120 às 9:30." seguido de outra ação noutra frase ficava a amarelo com "de qual registo?". A regra da hora entre duas ações não passa por cima de um ponto final.
- A pergunta "A que horas?" repetia a pergunta "de qual registo?" sobre a mesma hora. Sai.
- Depois de uma atualização automática, a folha "Novidades" abria por cima do aviso pequeno. Agora fica só o aviso.

**Encontrado ao testar, corrigido na 96 (já existia no live 86):** numa frase curta escrita ou ditada de uma vez, a mesma ação dita duas vezes com valores diferentes ("biberão de 120 ml às 8 e biberão de 90 ml às 10", "fralda com xixi às 8, fralda com cocó às 10") dá só um registo. Na gravação contínua não acontece. Experimentei ler também cada parte das frases curtas, mas a bateria essencial passava a ter registos a mais ("pipi et caca" em duas fraldas), por isso ficou de fora.

**Conversas longas** (`tests/voz/conversas.js --n 2000`, 67 529 ações, as mesmas da 93):

| | 93 | 95 |
|---|---|---|
| Registos perdidos | 137 | 138 |
| A mais sem destaque | 53 | 112 |
| Valores inventados | 0 | 0 |
| Valores trocados sem destaque | 402 | 414 |
| Hora errada sem amarelo | 654 | 565 |
| Horas a amarelo | 29,9% | 27,9% |

Os "a mais sem destaque" sobem porque, pela regra do ponto 2, dois registos ligados por "depois", "outra vez" ou "também", ou com valores diferentes, deixam de ter "Pode ser o mesmo registo" mesmo quando o gerador os conta como um só. A maior parte continua com a hora a amarelo. Bateria essencial: tudo a zero.

**Parte B no live.** `NB_LIVE = true` em hipoteses.js; as palavras das notas e as reparações aprendidas no léxico passam também a usar o interruptor da Parte B; web/ é uma cópia de web-beta/; o APK do live copia `android-src-proximo/java/SpeechPlugin.java` e `VoskSpeechPlugin.java` por cima dos de `android-src-testes/` (que não mudou) e corre também os testes da Parte B. Os testes que verificavam "no live, nada disto" passam a verificar que o live faz o mesmo que a versão de testes. Novidades do live: uma lista curta (`LIVE_NEWS_B`) em vez do histórico da versão de testes.

## Atualizações sem perguntar (versão de testes 94, depois o live)

Esta parte não é da Parte B: depois de passar na versão de testes, vai também para o live.

**Site.** Deixa de aparecer "Há uma versão nova. Atualizar". Quando o service worker tem a versão nova pronta, a app aplica-a sozinha ao abrir ou ao voltar ao ecrã, nos primeiros 20 segundos e antes de a pessoa tocar em alguma coisa. Se houver uma folha aberta com algo por guardar (campos, rascunho ou confirmação), o microfone ligado, uma gravação a decorrer ou texto escrito por enviar, espera e tenta de 2 em 2 segundos até ficar livre. Depois de atualizar mostra só o aviso pequeno "Atualizado para a versão X" com "O que há de novo". Os registos ficam no armazenamento do telemóvel, por isso o recarregar não perde nada.

**APK.** Novo `AppUpdatePlugin` (em `android-src-proximo/` na versão de testes) com o PackageInstaller: `setRequireUserAction(USER_ACTION_NOT_REQUIRED)` e a permissão `UPDATE_PACKAGES_WITHOUT_USER_ACTION` (o workflow falha se a permissão não estiver no APK). No Android 12 ou mais recente, o botão "Atualizar" instala pela app; a primeira vez o Android pede confirmação. A partir daí, quando a app vai para segundo plano em Wi-Fi e sem nada a decorrer, instala sozinha. Em Android mais antigo, ou se o Android recusar, fica o aviso "Atualização disponível" e a transferência de antes, e não tenta em segundo plano durante 24 horas.

**Diagnóstico.** Mais › Ajuda › Diagnóstico do microfone regista o caminho usado: "web: versão nova pronta", "web: à espera (folha)", "web: aplicada", "apk: instalação pedida pela app", "apk: o Android pediu confirmação", "apk: instalada sozinha, sem pedir", "apk: recusada (…)", com a versão de antes e a de depois.

**Testes.** `tests/assistente/atualizar.test.js` (32/32), com um service worker verdadeiro: atualização sem folha, com folha aberta (espera e aplica ao fechar), com texto por enviar, a meio de uso; o registo guardado antes continua lá. O instalador é simulado: primeira atualização com confirmação, depois sozinha em segundo plano com Wi-Fi, sem Wi-Fi, com folha aberta, recusa do Android, Android 11 e sem autorização para instalar. Corre no GitHub antes de publicar.

**Live 87.** Depois de os workflows da versão de testes 94 passarem, a mesma parte das atualizações foi para o live (web/extras.js, web/lang.js, o `AppUpdatePlugin` em `android-src/` e a permissão no apk.yml, que falha se ela faltar). A Parte B não foi. O mesmo teste corre também sobre o live (`--pasta web`, 32/32).

## B8. Inventados a zero, hora entre ações e correções na frase (versão de testes 93)

**O que conta como "inventado" nas conversas longas.** Um campo que um registo tem e que a pessoa não disse para essa ação (por exemplo, "xixi" numa fralda em que só se disse cocó). Os 367 da versão 92 eram, quase todos, outra coisa: valores ditos, mas comparados com o registo errado. Numa conversa com cinco fraldas, o avaliador emparelhava cada registo esperado com o primeiro do mesmo tipo que encontrava, e o xixi de uma fralda aparecia como inventado noutra. Duas mudanças no avaliador (`tests/voz/avaliar.js`, só nas conversas):
- o emparelhamento passa a ser o melhor no conjunto, por tipo (não registo a registo);
- um valor dito na conversa, mas para outra ação, conta como **valor trocado** (está no registo errado), não como inventado. Inventado fica só o que não foi dito em lado nenhum.

Com esta contagem, a versão 92 tinha 19 inventados verdadeiros. As causas, corrigidas com regras gerais (só na versão de testes):
- **Uma pausa a partir uma hora relativa:** "há. três horas tirei 80 ml", "nursed an hour. and a half ago". A pausa entre sessões do reconhecimento não separa "há / hace / il y a / faz" do número, nem "an hour" de "and a half ago". Antes, "três horas" virava a duração da ação.
- **Uma pausa a partir um número:** "há 40. minutos", "two hundred. and forty ml", "à 1. e 10", "120 m. l". O número fica com a unidade e com o resto.
- **"Há 2 horas" nunca é uma duração**, só quando foi.
- **"Das 2 às duas e 10"** é uma hora, não "as duas mamas". Um intervalo curto (até 2 horas) é sempre um intervalo, e o lado nunca é adivinhado dele.

Resultado: **0 inventados nas cinco línguas**, em 2000 conversas por língua. Nada é guardado sem ter sido dito.

**Hora entre duas ações** ("febre 36,8 às 8 e meia, comeu puré"). A hora dita no fim de uma ação, depois do valor, fica nessa ação (a febre), mas a amarelo e com a pergunta "A hora 08:30 é de qual registo?". Cada resposta conta. Quando as duas últimas respostas vão no mesmo sentido (por língua), esse sentido passa a ser usado sem amarelo e sem pergunta. Hora dita antes da ação ("às 8 e meia comeu puré") não pergunta. No live, nada muda.

**Correções na mesma frase** ("não", "aliás", "quer dizer", "ou seja", "o sea", "I mean", "enfin"): substituem sempre o valor anterior da mesma ação.
- "Dei 3 ml de paracetamol, não, 4 ml": antes dava um biberão de 4 ml, porque se apagava tudo até ao "não". Agora troca só o valor: paracetamol, 4 ml.
- "Fiebre 38,5 o sea 38,9": antes ficava 38,5, porque "o sea" era só enchimento. Entre dois números, passa a ser correção.
- Teste novo `tests/assistente/hora-entre.test.js` (19/19, no voz-essencial).

**Conversas longas, 2000 por língua (67 529 ações), versão 92 → 93, as duas medidas com a contagem nova:**

| Língua | Perdidos | A mais sem destaque | Inventados | Valores trocados sem destaque | Hora errada sem amarelo | Horas a amarelo |
|---|---|---|---|---|---|---|
| pt | 17 → 16 | 5 → 5 | 3 → 0 | 65 → 58 | 133 → 125 | 24,4% → 28,7% |
| pt-BR | 35 → 34 | 7 → 7 | 6 → 0 | 110 → 103 | 133 → 123 | 24,1% → 28,9% |
| en | 13 → 13 | 27 → 27 | 7 → 0 | 94 → 85 | 151 → 131 | 26,6% → 30,5% |
| es | 28 → 28 | 9 → 7 | 2 → 0 | 75 → 70 | 121 → 127 | 25,2% → 29,3% |
| fr | 46 → 46 | 9 → 7 | 1 → 0 | 90 → 86 | 142 → 148 | 28,2% → 32,2% |
| total | 139 → 137 | 57 → 53 | 19 → 0 | 434 → 402 | 680 → 654 | 25,7% → 29,9% |

Com a contagem antiga, a versão 92 tinha 367 inventados e 300 trocados. A diferença passou de uma coluna para a outra; não desapareceu.

**O que ainda não está bem:**
- As horas a amarelo subiram de 25,7% para 29,9%, por causa da pergunta da hora entre duas ações. Descem à medida que a família responde: depois de duas respostas iguais, a pergunta deixa de aparecer. Nos testes ninguém responde, por isso o número não desce.
- Os valores trocados (402) são sobretudo valores ditos na ação certa mas que ficaram noutra do mesmo tipo seguida ("biberão de 120, depois outro de 150"). A regra das correções resolve só os casos com "não / aliás / quer dizer"; os outros continuam.
- O selado 8 não foi usado para afinar.

## B7. Testes da Parte B

- **Vosk de ponta a ponta com voz sintética** (`tests/voz/vosk-audio.js` e `tools/vosk-audio.py`): frases do gerador ditas pelo espeak-ng com vozes MBROLA, sem e com ruído rosa, ouvidas pelos modelos Vosk do APK de testes com 5 alternativas. Corre todas as noites no relatório (voz-relatorio.yml), não no envio, por isso os emails de "Run failed" continuam a zero. Falha se o modelo de frases piorar os registos.
- **Selado 8:** 100 frases escritas às cegas por outro agente, com os erros do reconhecimento. Corrido uma vez (`correr.js --selado-8`), sem afinar.
- **Já existentes da Parte B:** 20 correções de aprendizagem simuladas (certas à 3.ª vez), 30 correções por voz por língua, bateria n-best. Continuam a bloquear: bateria essencial a zero e ponta a ponta a 100%.
- **Relatório antes e depois, "sem Nano" e "com Nano":** `tests/voz/ANTES-DEPOIS-B.md`. Em resumo, sem Nano: registos certos com várias hipóteses de 63,1% para 71,9%; Vosk com voz sintética de 35,6% para 42,8%; conversas longas com 221 para 139 perdidos; selado 8 igual (60 a 75% de frases certas). Com Nano, o simulado não consegue medir o ganho: só no Pixel.

## B6. Conversas longas (versão de testes 92)

- **Duas ações parecidas seguidas depois de uma pausa** (a pausa entre duas sessões do reconhecimento contínuo): já não se juntam numa só. Ficam as duas, ambas a amarelo com "pode ser o mesmo", e a pessoa apaga uma na confirmação se for repetida.
- **Hora "no futuro" passada para ontem:** só fica a amarelo quando cai mais de 12 horas atrás. "Às 23:35" dito às 2 da manhã é ontem à noite sem perguntar; "às 15" dito ao meio-dia continua a perguntar. No live, pergunta sempre.

Conversas longas, 2000 por língua (67 529 ações), antes da Parte B → agora:

| Língua | Perdidos | A mais sem destaque | Inventados | Valores trocados sem destaque | Hora errada sem amarelo | Horas a amarelo |
|---|---|---|---|---|---|---|
| pt | 31 → 17 | 5 → 5 | 67 → 47 | 39 → 39 | 130 → 133 | 27,6% → 24,4% |
| pt-BR | 57 → 35 | 6 → 7 | 97 → 90 | 76 → 79 | 122 → 126 | 27,3% → 24,1% |
| en | 30 → 13 | 29 → 29 | 92 → 80 | 66 → 69 | 144 → 145 | 28,4% → 26,6% |
| es | 46 → 28 | 9 → 9 | 59 → 54 | 57 → 59 | 113 → 118 | 27,8% → 25,2% |
| fr | 57 → 46 | 9 → 10 | 101 → 96 | 55 → 54 | 131 → 132 | 31,7% → 28,2% |
| total | 221 → 139 | 58 → 60 | 416 → 367 | 293 → 300 | 640 → 654 | 28,6% → 25,7% |

**O que não consegui (e não bloqueia):**
- Não cheguei a zero em nenhuma destas colunas, por isso não passaram a bloquear no voz-essencial. Continuam a bloquear, como antes, as palavras perdidas ou a mais entre sessões, os valores fora dos limites e os erros.
- Horas a amarelo ficaram em 25,7%, não abaixo de 15%. Medi o que acontece se o amarelo "a mesma hora de antes" sair: as horas erradas sem amarelo passam de cerca de 130 para cerca de 200 por língua. Esse amarelo está a apanhar erros verdadeiros; tirá-lo só para baixar o número esconderia horas erradas.
- O que falta é sobretudo a hora dita entre duas ações ("febre 36,8 às 8 e meia, comeu puré"), em que até uma pessoa hesita a qual pertence, e números parecidos entre ações seguidas.

## B5. Voz sem internet (versão de testes 91)

- **Oferta no primeiro uso sem internet.** Quando o microfone começa sem internet e o modelo Vosk da língua não está no telemóvel, aparece uma vez por língua: "Sem internet. Queres a voz sem internet de Português (31 MB)? É descarregada quando a internet voltar." Com «Sim», a transferência começa sozinha assim que a internet volta, com as verificações de sempre (tamanho e SHA-256) e só por Wi-Fi se essa opção estiver ligada. Entretanto, a voz offline do Android continua a ser usada, se existir.
- **O modelo no texto do Vosk.** O plugin Vosk do APK de testes (`android-src-proximo/java/VoskSpeechPlugin.java`) pede até 5 alternativas ao Vosk. A página escolhe entre elas como faz com o Android: pontuação das várias hipóteses (B1), mais o modelo de frases (B2) e as reparações aprendidas (B3). A confiança do Vosk não é um valor de 0 a 1, por isso não é usada; conta a ordem.
- O APK do live continua igual, porque esta pasta só entra no APK de testes.
- Teste `tests/assistente/vosk-oferta.test.js` (11/11, no voz-essencial do site e do APK de testes):
  - a oferta sem internet, uma vez por língua;
  - «Sim» sem internet fica combinado, e a transferência começa quando a internet volta;
  - a versão de testes pede 5 alternativas e escolhe a certa ("biberão" e não "bebé rão");
  - o live sem oferta e com uma alternativa.
  - O teste antigo do Vosk continua a 33/33.
- O teste de ponta a ponta com voz sintética (o Vosk a ouvir de facto) está na B7.

## B4. Correção por voz na confirmação (versão de testes 90)

- `web-beta/corrigir.js`. Depois do resumo lido em voz alta (mãos livres), ou com o novo botão **«Corrigir a falar»** na confirmação, uma resposta curta corrige o registo. Exemplos:
  - «não, foi às dez» ou «a fralda foi às dez e meia» corrigem a hora;
  - «foi na direita» corrige o lado, e os minutos passam para esse lado;
  - «eram 90» corrige o valor;
  - «tira a fralda» tira o registo;
  - «foram 20 minutos» corrige a duração;
  - «foi só xixi» corrige o conteúdo da fralda;
  - «eram 38 e meio» corrige a temperatura.
- Como funciona, sem listas de frases. A resposta é lida pelas mesmas regras da app, juntando-lhe a palavra de ação do próprio registo ("fralda" + "às dez"). Muda só o que a resposta define e a palavra de ação sozinha não define. As únicas palavras próprias são as pequenas de uma resposta, por língua: "não", "foi", "eram", "tira", "afinal" e equivalentes.
- Qual registo muda:
  - o registo nomeado;
  - se nenhum for nomeado, o único a que a resposta serve;
  - uma hora vai para o registo com a hora a amarelo, quando há só um.
  Se servir a dois ou mais e nada disser qual, **não muda nada** (nunca adivinha). A app pede para dizer qual, em voz alta no modo mãos livres.
- Teste `tests/assistente/corrigir.test.js` (138/138, no voz-essencial do site e do APK de testes):
  - **30 correções por língua** (pt, en, es, fr), 10 tipos com 3 variantes: valor, lado, tirar, hora, hora sem dizer qual com dois registos (nada muda), hora do registo dito, duração, temperatura, fralda, e só "não" ou "sim" (nada muda). 30/30 em cada língua;
  - o botão na confirmação e a confirmação atualizada;
  - o live sem nada disto.

## B3. Aprender com a família (versão de testes 89)

- `web-beta/aprender.js`. Quando corriges uma palavra na confirmação (a escrever ou com um toque numa palavra sublinhada) e guardas, essa troca passa a ser uma reparação deste telemóvel, para esta língua.
  - 1.ª vez: fica sugerida (sublinhada, um toque aceita).
  - Depois de 2 confirmações iguais: a app faz a reparação sozinha e sublinha a palavra. Um toque devolve o que foi ouvido, e devolver desliga a reparação.
  - Só aprende trocas que soam parecido (o que o reconhecimento ouviu mal), incluindo palavras coladas, partidas e acentos. Números e trocas que não soam parecido (por exemplo "fralda" por "biberão") nunca se aprendem.
  - Se a palavra corrigida já está nas palavras da família, o modelo de frases corrige-a logo à 2.ª vez.
- **Mais › Ajuda › Reparações aprendidas**: a lista com o que foi ouvido, a correção, o estado (automática, sugerida ou desligada) e um botão para apagar cada uma. Só aparece na versão de testes.
- **Nomes da família** nas pistas do reconhecimento e no modelo de frases:
  - medicamentos e alimentos (já estavam nas pistas);
  - palavras das notas ditas em 2 notas ou mais;
  - correções aprendidas.
  O modelo de frases atualiza-se quando estas palavras mudam.
- Teste `tests/assistente/aprender.test.js` (112/112, no voz-essencial do site e do APK de testes):
  - 20 correções simuladas, 5 por língua: a 1.ª a escrever, a 2.ª com um toque (ou já certa) e a 3.ª certa sozinha, com os mesmos registos das palavras certas. 20/20;
  - devolver desliga;
  - números e trocas que não soam parecido nunca se aprendem;
  - a lista em Mais › Ajuda e o botão de apagar;
  - as notas nas pistas e no modelo;
  - o live sem nada disto.
- Baterias: a essencial continua a zero, o ponta a ponta a 650/650 e as conversas longas iguais à B2 (as baterias não têm correções da família, por isso nada muda).

## B2. Modelo de frases de bebé (versão de testes 88)

- `web-beta/frases.js` mais um ficheiro por língua em `web-beta/frases/` (pt, que serve também o pt-BR, en, es e fr). Tamanhos: pt 358 KB, en 246 KB, es 202 KB, fr 159 KB, todos abaixo de 1 MB. Cada língua só é descarregada quando é usada e fica guardada para usar sem internet.
- O modelo é gerado na construção por `tools/modelo-frases.js`, a partir do gerador de frases dos testes (30 000 frases por língua, sem ruído e com ruído leve). É um modelo de n-gramas (palavras sozinhas, pares e trios), em que os números contam pela classe ("um número de 3 algarismos") e não pelo valor. O teste confirma que os ficheiros publicados são os que o gerador produz.
- Cada palavra tem uma chave de som por língua: consoantes, com as surdas e sonoras juntas e as vogais tiradas. Assim "bibe rão" e "biberão", "fraldacom" e "fralda com", "brussos" e "bruços", "couffain" e "couffin" ficam perto.
- O que o modelo faz:
  - repara palavras mal ouvidas, coladas ou partidas, só quando a frase reparada é muito mais provável;
  - nunca toca em números, palavras com hífen, hesitações ("hum", "tipo"), gaguejos ou frases que já estão certas;
  - só repara sozinho quando os registos lidos ficam exatamente iguais (horas, valores e tipos). Se a reparação transformasse uma parte "Não percebi" num registo, fica só sugerida: sublinhada, e um toque aceita;
  - as palavras reparadas ficam sublinhadas na confirmação e um toque devolve o que foi ouvido;
  - as várias hipóteses (B1) passam a contar também com a probabilidade da frase.
- As palavras da família (medicamentos, alimentos, palavras corrigidas e, com a B3, as das notas) entram no modelo com peso alto.

**Bateria n-best com o modelo** (150 frases por língua, dois níveis de ruído):

| Língua | Escolha certa (texto) | Registos certos com a escolha | Registos certos com a 1.ª hipótese |
|---|---|---|---|
| pt | 61,3% (58,3%) | 69,0% (68,7%) | 63,0% |
| pt-BR | 60,7% (57,7%) | 74,3% (73,7%) | 66,0% |
| en | 62,7% (59,0%) | 72,7% (70,3%) | 63,7% |
| es | 64,0% (62,3%) | 70,0% (69,7%) | 58,3% |
| fr | 62,7% (61,3%) | 73,3% (73,0%) | 64,7% |
| total | 62,3% (59,7%) | 71,9% (71,1%) | 63,1% |

Entre parênteses, a B1 sem o modelo. O que falta continua a ser sobretudo números parecidos ("de 170" e "de 180"), que nenhum modelo de frases separa sem a confiança do motor.

**Conversas longas** (2000 por língua): iguais à B1 em tudo (perdidos, a mais, inventados, horas), menos os valores trocados em es, que passaram de 57 para 59. A bateria essencial continua a zero e o ponta a ponta a 650/650.

- Teste: `tests/assistente/frases.test.js` (33/33, no voz-essencial do site e do APK de testes). Cobre o tamanho, o ficheiro igual ao do gerador, os sons de cada língua, as reparações, o que nunca muda, a confirmação com o sublinhado e o toque que devolve o que foi ouvido, e o live sem nada disto.

## B1. Várias hipóteses do reconhecimento (versão de testes 87)

- O plugin pede ao Android até 5 hipóteses (`EXTRA_MAX_RESULTS = 5`) e devolve-as com as confianças (`CONFIDENCE_SCORES`, ou -1 quando o Android não as dá), nos resultados finais e nos parciais.
- Se pedir 5 hipóteses fizer o reconhecimento parar logo, aplica-se a rede de segurança da Parte A: o extra "várias hipóteses" deixa de ser pedido neste telemóvel. Também entra no "Testar extras um a um".
- Cada hipótese tem uma pontuação (`web-beta/hipoteses.js`):
  - palavras que a app conhece exatamente;
  - registos completos encontrados;
  - valores fora dos limites (ml, minutos, °C, kg, cm, dose) e horas que não existem ("pelas 60");
  - partes "Não percebi", registos a amarelo e a confiança do motor.
  - A ordem do motor também conta um pouco.
- A app usa a melhor. Onde uma hipótese próxima (até 1,5 pontos) diz outra coisa, a palavra fica sublinhada na transcrição da confirmação. Um toque mostra as alternativas e escolher uma volta a ler o texto. A leitura deixada passa a ser a alternativa.
- O diagnóstico do microfone mostra as hipóteses das últimas sessões, com a pontuação e a escolhida (✓).
- **Bateria n-best** (`node tests/voz/hipoteses.js`, todas as noites no relatório): frases do gerador com 5 hipóteses com erros realistas. Os erros são palavras coladas e partidas, vogais e consoantes trocadas, palavras curtas perdidas e números parecidos. A certa vem em primeiro só em cerca de 30% das vezes. Primeira medição, 150 frases por língua e dois níveis de ruído:

| Língua | Escolha certa (texto) | Registos certos com a escolha | Registos certos com a 1.ª hipótese |
|---|---|---|---|
| pt | 58,3% | 68,7% | 63,0% |
| pt-BR | 57,7% | 73,7% | 66,0% |
| en | 59,0% | 70,3% | 63,7% |
| es | 62,3% | 69,7% | 58,3% |
| fr | 61,3% | 73,0% | 64,7% |
| total | 59,7% | 71,1% | 63,1% |

  Quando a escolha não é a certa, a certa fica disponível para escolher com um toque em 98% dos casos. O que falta são sobretudo números parecidos ("biberão de 160" e "de 16"): sem a confiança do motor, só o modelo de frases (B2) os pode separar.
- Testes: `tests/assistente/hipoteses.test.js` (16/16, no voz-essencial do site e do APK de testes). Cobre a escolha, o sublinhado, as alternativas com um toque, o diagnóstico, o telemóvel que não aceita 5 hipóteses e o live sem nada disto.

# PUBLICADO NO LIVE: VERSÃO 86 (MICROFONE DO PIXEL)

- **Versão:** 86 no live e na versão de testes, publicada a 6 de dezembro de 2026, sem esperar por aprovação (Parte A, urgente).
- **APK do live:** https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso.apk, **v116** (versão "86 (116)"). Instala por cima do v115.
- **APK de testes:** https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso-beta.apk (v125).
- **O problema:** no Pixel (Android API 37, com internet, voz offline só em en-US), o reconhecimento do sistema acabava com erro 7 cerca de 1 segundo depois de começar, sem tempo para falar. Desde a versão 73 entraram três extras no pedido ao Android: as dicas (`EXTRA_BIASING_STRINGS`), as palavras não tapadas (`EXTRA_MASK_OFFENSIVE_WORDS`) e os tempos de silêncio longos. O registo do Pixel mostrava também uma paragem pedida pela página antes do erro, sem motivo conhecido.
- **O que mudou:**
  1. **Extras ligáveis um a um.** O plugin só manda os extras que a página pede e diz no início de cada sessão quais foram usados. Em Mais › Ajuda › Diagnóstico do microfone, "Testar extras um a um" experimenta cada extra sozinho durante 2 segundos, em silêncio, e desliga neste telemóvel os que fazem o reconhecimento parar logo. "Voltar a usar todos" repõe tudo.
  2. **Rede de segurança.** Se a primeira sessão acabar com erro (7, 6, 5, 11 ou outro) em menos de 2 segundos, sem som e com extras, a app tenta logo outra vez sem extras e regista "fallback" no diagnóstico. Se isso funcionar, regista "fallback-ok" e este telemóvel deixa de usar esses extras.
  3. **Gravação contínua.** Os erros 7 e 6 nunca a terminam: a gravação recomeça e só acaba com Parar, Cancelar ou aos 5 minutos. O diagnóstico mostra cada reinício ("restart sessão N") e o total de reinícios. Cada paragem regista o motivo ("Parar e perceber", "Cancelar", "folha fechada", "5 minutos", "segundo toque", "nova gravação"). Assim, se voltar a aparecer um "stop" sem razão, o diagnóstico diz de onde veio.
  4. **Voz sem internet.** Quando o Android não tem a voz offline da Google para a língua da app, o diagnóstico já não mostra "Descarregar voz offline": mostra "Descarregar voz sem internet (32 MB)", que abre o Vosk.
  5. **Teste novo** (`tests/assistente/mic-extras.test.js`, 38/38, no voz-essencial das três publicações). O APK simulado devolve erro 7 ao fim de 1 segundo com extras e funciona sem eles, com o plugin novo e com um plugin antigo. Também testa escutas simples, erros 7 e 6 seguidos na gravação contínua, um telemóvel em que os extras funcionam (nada muda), o diagnóstico e as traduções.
- **Testes antes de publicar, todos verdes:** voz-essencial a zero; ponta a ponta 650/650; conversa 50/50, vosk 33/33, voz 56/56, app 33/33, nano 67/67, registo 75/75, respostas 662/662, guia 112/112, dados 106/106, sw-apk 9/9, língua 17/17; dicionários nas 5 línguas com 0 textos de outra língua; dados das versões 63, 81 e 83 abertos na 86 (7/7 cada); atualização automática 16/16.
- **No Pixel:** atualiza, abre Mais › Ajuda › Diagnóstico do microfone e toca em "Testar agora". Se aparecer "fallback" e depois "fallback-ok" nos eventos, a causa eram os extras, e a linha "Extras desligados neste telemóvel" diz quais. Podes também tocar em "Testar extras um a um" para ver cada um.

# ANTES: VERSÃO 85

- **Versão:** 85 no live, publicada a 6 de dezembro de 2026 (commit af3abc1), com a tua aprovação. O site do live e a versão de testes estão iguais.
- **Gemini Nano no live:** ligado (`NANO_LIVE = true`). Só funciona nos telemóveis que o suportam. Nos outros, a app fica como antes: sem interruptor, sem botão em Mais › Ajuda, sem avisos e sem erros (testado na parte 5 de `nano.test.js`, com o site servido fora do endereço local, como no live).
- **APK do live:** https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso.apk, **v115** (versão "85 (115)"), a substituir o v114. Está assinado com a mesma chave e tem um versionCode maior, por isso instala por cima. O Android mínimo continua o mesmo (23). O tamanho passa de 7,1 MB para 9,1 MB.
- **APK de testes:** https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso-beta.apk (v124).
- **Testes antes de publicar, todos verdes:**
  - essencial a zero, ponta a ponta 650/650 e invariantes das conversas;
  - todos os testes antigos (nano 67/67, app 33/33, voz 56/56, conversa 50/50, registo 75/75, vosk 33/33, guia 112/112, respostas 662/662, dados 106/106, sw-apk 9/9, …);
  - dicionários nas 5 línguas, com 0 textos com palavras de outra língua;
  - dados das versões 63, 81 e 83 abertos na 85 sem perdas (7/7, 7/7 e 7/7);
  - atualização automática com o site novo e com o live 83 (16/16 e 16/16): o afonso.apk atual vê o novo e descarrega-o para instalar.
- **Workflows:** a bateria completa de voz saiu dos workflows de publicação e passou para "Bateria de voz (relatório)". Corre todas as noites às 3:17 (UTC) e à mão, nunca falha a execução e publica o relatório no resumo e como artefacto. Os workflows de publicação ficam com voz-essencial (bloqueante), deploy e apk; o APK de testes mantém também o trabalho dos modelos de voz. Na publicação da versão 85 ficaram todos verdes, e a primeira execução da bateria também.
- O workflow de ensaio do APK com Nano foi apagado: o apk.yml do live é agora esse APK.

## O que testar no Pixel (Gemini Nano no live)

1. **Atualizar.** Abre a app do live e instala a atualização. Em Mais › Ajuda deve dizer "Versão 85".
2. **Ver se o Nano está ativo.** Vai a Mais › Ajuda › **Compreensão avançada**. Deve dizer "Este telemóvel suporta o Gemini Nano: Sim" e "Estado: Disponível". Se disser que o modelo está por descarregar, deixa o telemóvel ligado à rede (o Android descarrega-o sozinho) ou toca em "Descarregar o modelo". O interruptor está em Mais › Este telemóvel › "Compreensão avançada (Gemini Nano no telemóvel)". Em "Últimos usos" aparece cada vez que o Nano foi chamado, aceite ou descartado, e quanto tempo demorou.
3. **Comparar com e sem o Nano.** Grava cada conversa duas vezes: uma com o interruptor ligado e outra desligado. Toca em Cancelar no fim para não guardar.
   - Conversa A: "A miúda despachou o biberão todo, uns cento e vinte, e logo a seguir encheu a fralda de cocó amarelado. Depois esteve agarrada à mama esquerda um bom bocado, para aí um quarto de hora."
     - Esperado: biberão de 120 ml, fralda com cocó amarelo, peito esquerdo 15 minutos.
   - Conversa B: "Às sete e pouco deu-lhe a febre, trinta e oito e meio, dei-lhe o Ben-u-ron, e lá para as nove já estava fresquinha e adormeceu ao colo."
     - Esperado: temperatura 38,5 às 7, medicamento Ben-u-ron, sono às 9. Pode aparecer também uma nota.
   - Compara as duas folhas de confirmação. Com o Nano devem ficar menos coisas em "Não percebi" ou a amarelo. Depois vê em "Últimos usos" se o Nano foi chamado.

## Guião de 5 minutos para o live (para ti e para o teu irmão)

Cada um no seu telemóvel, com a app do live (não a de testes).

1. **Atualizar (1 minuto).** Abre a app. Deve aparecer o aviso de atualização; toca em Atualizar e instala. Depois, em Mais › Ajuda, confirma que diz "Versão 85". Os registos antigos continuam lá.
2. **Gravar a falar (1 minuto).** Toca uma vez no microfone e diz, com pausas: "Biberão de 120 ml às 9 e meia. Depois mudei a fralda, tinha xixi." Não precisas de tocar entre as frases.
3. **Parar quando quiseres (1 minuto).** Toca em **Parar e perceber**. Aparece uma folha com o que a app percebeu: deve ter o biberão e a fralda.
4. **Confirmar e corrigir (1 minuto).** O que estiver a amarelo é o que a app não tem a certeza: toca para corrigir (por exemplo, muda a hora). Só fica guardado quando confirmas. Grava outra vez e toca em Cancelar: nada é guardado.
5. **Enviar opinião (1 minuto).** Mais › Ajuda › **Enviar opinião**. Escreve o que achaste e envia (por exemplo, por WhatsApp).

Se algo falhar, Mais › Ajuda › Diagnóstico do microfone, e envia o que lá aparece.

# Ronda das conversas longas (versão 84, só na versão de testes)

O live continua na versão 83. Esta ronda está só em /beta/.

| Parte | O quê | Estado |
|---|---|---|
| 1 | Conversas longas ao nível das frases curtas | Melhorou em todas as línguas, mas **não chegou a zero**. Por isso as novas contagens ainda não bloqueiam no voz-essencial. |
| 2 | Notas sem palavra de ação ("esteve muito bem-disposto", "chorou muito", "estava rabugento") | Feito: ficam sempre como nota, com a hora da frase. Se a hora puder ser de outra ação, fica a amarelo. |
| 3 | Número entre duas ações | Feito: a hora e o valor ficam com a ação da mesma oração. Quando há duas leituras possíveis, fica a amarelo com "Este valor é de qual registo? Confirma" ou "A hora … pode ser de outro registo: confirma". |
| 4 | Gerador com ações iguais seguidas e valores parecidos, medido antes e depois, selado 7 novo | Feito. O selado 7 foi escrito às cegas e só foi usado para medir. |
| 5 | Gemini Nano no APK do live | Publicado a 6 de dezembro, com a tua aprovação (ver o topo). |

## Relatório antes e depois: conversas longas

São 5000 conversas por língua, cerca de 34 000 ações. "Antes" é o código da versão 83 com o gerador novo. "Depois" é a versão 84. Os relatórios completos estão em docs/relatorios/conversas-antes.md e docs/relatorios/conversas-depois.md.

| Língua | Perdidos | A mais sem destaque | Valores trocados sem destaque | Hora errada sem amarelo | Inventados | Conversas certas | Horas a amarelo |
|---|---|---|---|---|---|---|---|
| pt | 120 → 99 | 21 → 14 | 176 → 82 | 445 → 350 | 236 → 183 | 61,6% → 63,7% | 24,4% → 27,7% |
| pt-BR | 158 → 135 | 37 → 21 | 230 → 159 | 470 → 326 | 362 → 242 | 61,1% → 63,0% | 24,1% → 27,4% |
| en | 129 → 73 | 83 → 67 | 231 → 143 | 505 → 359 | 293 → 232 | 47,1% → 49,4% | 23,0% → 27,5% |
| es | 198 → 98 | 24 → 21 | 204 → 126 | 450 → 322 | 211 → 161 | 49,8% → 53,4% | 23,5% → 27,3% |
| fr | 179 → 149 | 39 → 22 | 280 → 155 | 506 → 353 | 407 → 253 | 45,9% → 49,1% | 28,8% → 32,7% |

- Nenhuma categoria chegou a zero. Os valores trocados sem destaque baixaram para cerca de metade, e as horas erradas sem amarelo baixaram cerca de 30%.
- O custo é mais amarelo: as horas a amarelo passam de cerca de 24% para cerca de 28% das ações (33% em francês). É a regra "na dúvida, amarelo".
- Invariantes: antes havia 1 valor fora dos limites em português ("12 minhá três horas" lido como 192 minutos de peito). Depois está a zero, com 0 palavras perdidas ou a mais entre sessões.

## Relatório antes e depois: bateria essencial (frases curtas, a que bloqueia)

São 20 000 frases por língua e nível de ruído. "Antes" é a versão 83 com as frases de estado novas no gerador. Os relatórios completos estão em docs/relatorios/essencial-antes.md e docs/relatorios/essencial-depois.md.

| Língua | Perdidos (sem / leve / forte) | Hora errada sem ruído |
|---|---|---|
| pt | 12 / 13 / 14 → 0 / 0 / 0 | 55 → 0 |
| pt-BR | 9 / 9 / 7 → 0 / 0 / 0 | 46 → 0 |
| en | 106 / 109 / 106 → 0 / 0 / 0 | 89 → 0 |
| es | 185 / 195 / 195 → 0 / 0 / 0 | 113 → 0 |
| fr | 3 / 12 / 13 → 0 / 0 / 0 | 114 → 0 |

Depois: tudo a zero no que bloqueia (0 perdidos, 0 a mais, 0 inventados e 0 horas erradas sem ruído). Ponta a ponta: 650/650.

## Selado 7 (medido, nunca afinado)

São 125 conversas (25 por língua), escritas às cegas, com ações iguais seguidas e notas sem palavra de ação. Abaixo, "frases certas", com a versão 83 → a versão 84:

| Língua | Certas | Campo a campo | Errado com confiança |
|---|---|---|---|
| pt | 40% → 48% | 92,0% → 93,1% | 36% → 32% |
| pt-BR | 36% → 44% | 87,5% → 89,0% | 36% → 32% |
| en | 36% → 52% | 86,0% → 90,4% | 44% → 40% |
| es | 48% → 56% | 87,9% → 89,3% | 32% → 32% |
| fr | 40% → 52% | 88,6% → 91,5% | 44% → 40% |

Ainda está longe das frases curtas. Ficam por resolver 2 a 4 registos perdidos ou a mais por língua. Não olhei para as frases do selado para não afinar sobre ele.

## Gemini Nano no APK do live (publicado a 6 de dezembro, versão 85)

- **docs/live/apk-nano.yml**: é o workflow do APK do live com o Gemini Nano (o plugin da versão de testes). O mínimo de Android não sobe: as bibliotecas do ML Kit ficam marcadas como "overrideLibrary", e a app só usa o Nano quando o telemóvel o suporta. Nos outros telemóveis tudo funciona como hoje, só com as regras. O workflow confirma que o mínimo continua abaixo de Android 8 e que as classes do Nano e do Vosk estão no APK.
- **.github/workflows/apk-nano-ensaio.yml**: compila esse APK como ensaio, sem publicar nada. O resultado fica como artefacto "afonso-nano-ensaio" na página do workflow.
- **Ensaio feito no GitHub (5 de dezembro):** o APK compila e está assinado com a chave do live. O mínimo de Android continua em 23, igual ao live de hoje. O Nano e o Vosk estão lá dentro. O APK passa de 7,1 MB para 9,1 MB. Nada foi publicado.
- **web-beta/nano.js**: `NANO_LIVE = false`. Enquanto estiver assim, o live nunca usa o Nano, mesmo com o APK novo.
- **Já não se usa (22/12/2026):** o `publicar-nano.sh` e o `apk-nano.yml` saíram, porque punham no lugar do `apk.yml` um workflow sem a porta da publicação. O `docs/live/apk.yml` já leva o Nano e o Vosk; o único caminho para o live é `docs/live/publicar.sh`.

## Decisões tomadas sozinho (esta ronda)

1. **Duas leituras do mesmo texto longo:** a app lê também o texto sem as pausas do reconhecedor e com uma pausa depois de cada hora entre duas ações. Se a hora ou o valor mudarem de uma leitura para a outra, fica a amarelo. Tirei a leitura "pausa antes da hora" porque estragava o guião ("bebeu 120 ml às 9:30 mudei a fralda": a hora dita depois de uma ação é dessa ação).
2. **Ações iguais seguidas, cada uma com a sua hora** (ou cada uma com o nome da coisa, "fralda … fralda"), são duas. Sem sinal claro, ficam as duas a amarelo.
3. **O estado do bebé com "estava", "was", "estaba" ou "était"** é uma parte própria, com a sua hora. Uma hora dita antes de tudo vale para o estado e para a ação seguinte. Na dúvida, a hora da nota fica a amarelo.
4. **"Acordou bem-disposto"** é um só registo: o estado fica no texto da nota do acordar. "Deu banho e estava rabugento" continua a dar duas notas.
5. **"A tarde toda", "all afternoon", "toda la tarde" e "toute la journée"** dizem quanto tempo durou, não a parte do dia. Já não passam a hora para a tarde.
6. **As novas contagens das conversas longas não bloqueiam** no voz-essencial, porque não chegaram a zero (é a tua regra). O que bloqueia continua igual: o essencial, a ponta a ponta e os invariantes das conversas.

## Problemas em aberto (desta ronda)

- Conversas longas: ainda há entre 0,2% e 0,4% de registos perdidos, cerca de 0,25% a 0,47% de valores trocados sem destaque e cerca de 1% de horas erradas sem amarelo. Tudo aparece na confirmação antes de guardar, mas não está a zero.
- Inglês e francês têm mais "a amarelo: pode ser o mesmo" (cerca de 1200 em 34 000 ações). É seguro, mas obriga a mais toques.
- Selado 7: 44% a 56% das conversas inteiras certas.

# Estado do registo por voz (versão de fim de semana)

Atualizado à medida que o trabalho avança. A versão de testes está em https://lewaluigi.github.io/app-afonso/beta/ e o APK de testes em https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso-beta.apk.

**Parte atual:** ronda das conversas longas, só na versão de testes (versão 84, ver acima). Antes disso: resto da P7 (versão 83). P1, P2, P3+P4, P5+P6 (só testes) e P8 (versão de testes) feitas. Live publicado com a versão 83 (ver o topo).

## Versão de testes publicada

- APK de testes: https://github.com/lewaluigi/app-afonso/releases/download/apk/afonso-beta.apk
- Site de testes: https://lewaluigi.github.io/app-afonso/beta/

### Guião de 5 minutos (versão de testes)

No Pixel, com a APK de testes instalada. Em Mais › Ajuda, confirma que diz "Versão 85".

#### 1. Gravação contínua (1 minuto)
Toca uma vez no microfone e fala com pausas, sem parar a gravação:

> "Biberão de 120 ml às 9 e meia. [pausa] Depois deu peito às 10. [pausa] Mudei a fralda, tinha xixi. Outra vez fralda com cocó agora."

Toca em **Parar e perceber**.
- Esperado: 4 registos (biberão, peito, duas fraldas). Nenhuma palavra perdida entre as pausas.

#### 2. Ações iguais seguidas (1 minuto)
Grava:

> "Deu peito às 8. Deu peito também às 11."

- Esperado: dois registos de peito, um às 8 e outro às 11.

Grava:

> "Fralda com xixi e depois fralda com xixi."

- Esperado: duas fraldas. Se não for certo que são duas, aparecem as duas a amarelo com "Pode ser o mesmo registo que o outro a amarelo". Apaga uma se for a mesma.

#### 3. Nada inventado (1 minuto)
Grava uma frase com hesitações:

> "Hum, então, deu, pronto, Ben-u-ron às 7, acho eu."

- Esperado: um medicamento às 7. Nenhum registo a mais por causa de "hum" ou "pronto". Se a hora não for certa, fica a amarelo.

#### 4. Confirmar e corrigir (1 minuto)
- Na folha do resumo, corrige uma hora e confirma.
- Esperado: só fica guardado depois de confirmares; os registos aparecem por ordem da hora.
- Cancela uma gravação: nada é guardado.

#### 5. Enviar opinião (1 minuto)
- Mais › Ajuda › **Enviar opinião**.
- Escreve uma frase, marca "Incluir registos mal percebidos" e partilha para ti próprio (Gmail ou WhatsApp).
- Esperado: o texto, a versão e os registos mal percebidos. Sem texto, nada é enviado.

Se algo falhar: Mais › Ajuda › Diagnóstico do microfone, e envia-me o que lá aparece.

## Feito

| Parte | O quê | Estado |
|---|---|---|
| P1 | Gravação contínua: um toque, falar com pausas, "Parar e perceber" ou 5 minutos (aviso aos 4:30). Nenhuma palavra perdida entre sessões do reconhecedor. | Feito |
| P3+P4 | Casos A, B e C do Pixel como regressão que bloqueia; léxico da app e reparações gerais do ditado. | Feito |
| P2 | Perceber o texto todo no fim: resumo, registos por ordem da hora, até 3 perguntas na própria confirmação, nada guardado sem confirmar, hesitações ignoradas. | Feito |
| P2 (extra) | Ações do mesmo tipo seguidas (duas fraldas, dois peitos) ficam separadas; na dúvida aparecem as duas a amarelo ("Pode ser o mesmo registo que o outro a amarelo"). | Feito |
| P5+P6 | Gemini Nano no texto completo (com o léxico e exemplos confirmados, limite de 4 s) e aprender com as correções. | Feito, só na versão de testes |
| P7 | Gerador de conversas (5000 por língua), conjuntos selados 5 e 6, ponta a ponta com a gravação contínua. | Feito |
| P8 | "Enviar opinião" em Mais › Ajuda; guião de 5 minutos (docs/GUIAO-5-MINUTOS.md). | Feito; publicado no live (versão 83, APK v114) |

## Testes (versão 83)

| Teste | Resultado |
|---|---|
| Essencial (`correr.js --essencial`): 20 000 frases por língua e nível de ruído, regressão (41) e guião (34) | Tudo a zero: 0 perdidos, 0 a mais, 0 inventados |
| Ponta a ponta (`ponta-a-ponta.test.js`): 110 frases por cenário e língua, casos especiais, guião por voz e a escrever | 650/650 |
| Conversas simuladas com sessões cortadas (`conversas.js --n 5000`) | 0 palavras perdidas, 0 a mais, 0 valores fora dos limites, 0 erros |
| Testes antigos (`tests/assistente`, 16 ficheiros) | Todos passam (app 33/33, atualizar 16/16, conversa 50/50, dados 106/106, guia 112/112, nano 47/47, registo 75/75, respostas 662/662, sw-apk 9/9, vosk 33/33, voz 56/56, …) |
| Dicionários nas 5 línguas (`linguas.test.js`) | 749 943 textos, 0 com palavras de outra língua |
| Dados do live (versões 63 e 81) abertos na versão nova (`dados-live.test.js`) | 7/7 e 7/7, nada perdido |
| Atualização automática (`atualizar.test.js`, com a versão nova e com o live de hoje) | 16/16 e 16/16: o live vê o afonso.apk novo e descarrega-o (corrido na versão 83) |

Conversas longas, a parte que não bloqueia (5000 conversas por língua, cerca de 33 000 ações):

| Língua | Registos perdidos | A mais sem destaque | Valores trocados | Hora errada sem amarelo |
|---|---|---|---|---|
| pt | 0,27% | 0,08% | 0,58% | 1,32% |
| pt-BR | 0,26% | 0,06% | 0,66% | 1,11% |
| en | 0,14% | 0,21% | 0,75% | 1,38% |
| es | 0,20% | 0,10% | 0,43% | 1,20% |
| fr | 0,42% | 0,13% | 0,85% | 1,47% |

## Decisões tomadas sozinho

1. **Duas ações iguais seguidas num texto longo:** quando não é certo se são uma ou duas, ficam as duas, a amarelo, com a explicação. Mais seguro do que juntar (nada perdido).
2. **A mesma frase em duas sessões seguidas:** só sai quando chega como resultado final sem nenhum resultado parcial antes (é o Android a entregar a mesma sessão duas vezes). Uma frase repetida pela pessoa é ouvida palavra a palavra e fica duas vezes.
3. **Palavras de dúvida no fim de uma frase** ("acho eu", "I think", "creo", "je crois") saem do texto: nunca entram no nome de um medicamento.
4. **Um verbo solto entre hesitações** ("então, deu, Ben-u-ron às 7") não cria um registo "Não percebi"; a ação vem a seguir.
5. **Gaguez** ("poo pooped", "pee peed"): uma palavra dita outra vez logo a seguir noutra forma conta uma vez. "Pooped. Then pooped again" continua a dar duas fraldas.
6. **Horas depois de "às", "at", "a las" ou "vers"** são do relógio, nunca uma duração ("às 18 horas … 15 min" já não dá 1095 minutos).
7. **Perguntas na gravação contínua:** respondem-se na própria confirmação, com um toque. Os testes antigos que respondiam a falar a cada pergunta foram adaptados a isto (não desligados).
8. **Valor em dúvida e hora em dúvida** passam a ter classes próprias na confirmação (`lghv` e `lghq`), com o mesmo amarelo.
9. **Mãos livres na gravação contínua:** a app lê o resumo uma vez e pergunta "Guardo?"; "sim" guarda, "não" deixa a confirmação aberta.
10. **Gemini Nano e aprender com as correções (P5+P6) só na versão de testes:** a app só os liga em /beta/ (e nos testes, que correm num servidor local). No live a app lê só com as regras e não guarda exemplos.
11. **APK do live:** o mesmo workflow da versão de testes (apk-beta.yml) com os nomes do live, a gravação contínua (SpeechPlugin de testes) e a voz sem internet (Vosk), mas sem Gemini Nano nem ML Kit. Assim o mínimo continua a ser o Android de hoje (a versão de testes pede Android 8 por causa do ML Kit) e nenhum telemóvel fica sem atualização.
12. **Novidades do live:** quem já tem o live vê uma lista curta sobre gravar a falar, parar, confirmar e corrigir, e "Enviar opinião", em vez do histórico técnico da versão de testes.
13. **Critério do live:** os testes bloqueantes são os mesmos que bloqueiam o APK de testes no GitHub (essencial, ponta a ponta, invariantes das conversas). Os números das conversas longas da tabela acima não bloqueiam: cada caso aparece na confirmação antes de guardar.
14. **Duas quantidades na mesma frase de medicamento** ("took 90 ml 10 minutes ago 7 drops of vitamin d"): a dose é a quantidade junto do medicamento (7 gotas); a outra (90 ml) fica destacada em "Não percebi" para confirmar, em vez de virar a dose.
15. **Número repetido depois de "às"/"à"/"at"** ("a une une heure … 5 minutes"): já não conta como uma duração de uma hora; a hora fica a amarelo e é perguntada. Experimentei juntar números repetidos ("1 1" para "1"), mas estragava casos verdadeiros ("at 2 2 ml"), por isso ficou de fora.
16. **Hora dita antes de tudo** ("hace 40 minutos estuvo muy contento, pañal mojado"): vale para a nota e para a ação seguinte. Na bateria essencial, as horas erradas sem amarelo baixaram em todas as línguas (ruído leve: pt 3 para 2, en 4 para 2, es 7 para 4, fr 3 para 2; sem ruído: 0 em todas).

## Problemas em aberto (não bloqueiam)

- Nas conversas longas ainda há uma pequena parte de valores trocados entre ações seguidas (por exemplo, 60 ml em vez de 100) e horas erradas sem amarelo (cerca de 1 a 2 % das ações, mais em francês). Aparecem na confirmação, onde se corrigem antes de guardar.
- Os conjuntos selados 5, 6 e 7 foram corridos só para medir e não foram usados para afinar.
