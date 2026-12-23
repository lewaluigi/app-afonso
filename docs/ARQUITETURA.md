# Arquitetura

Para quem vai mudar uma parte da app sem estragar outra. Se só tens cinco minutos, lê «O caminho de um registo», «O que nunca pode mudar» e a linha da tabela «Zonas sensíveis» que te toca.

## Em uma frase

Uma página web em JavaScript simples, sem bibliotecas nem compilação, que guarda tudo no telemóvel e, só se a família quiser, envia os registos cifrados para um servidor que não os consegue ler. O APK é essa mesma página dentro de uma aplicação Android, com alguns plugins nativos.

## Mapa dos ficheiros (`web-beta/`)

Os scripts são carregados por esta ordem no `index.html` e partilham o mesmo espaço de nomes: uma função de um ficheiro é visível em todos. A coluna «Não pode» é uma regra, mesmo que o JavaScript o permitisse.

| Ficheiro | O que faz | Pode chamar | Não pode |
|---|---|---|---|
| `caixa.js` | Caixa negra: erros e eventos técnicos. É o primeiro, para apanhar os erros dos outros | nada de outros ficheiros ao carregar | guardar conteúdo dos registos, nomes, texto ditado ou chaves; lançar erros |
| `i18n.js` | Línguas, país, números de emergência, prefixo de cada bebé (`LS_BASE`), `tr()`, `tx()` | `lang.js` | conhecer registos |
| `lang.js`, `kb-*.js` | Traduções e guia noutras línguas | nada | ter lógica |
| `kb.js` | Guia interno em português e pesquisa | nada | dar doses ou diagnósticos |
| `app.js` | **Dados** (`clean`, `put`, `persist`, `list`), sincronização antiga, ecrãs, ações | quase tudo | |
| `graficos.js` | Gráficos, curvas da OMS | `list`, `S`, formatos, `esc` | gravar |
| `assist.js` | Sugestões e página do assistente | `askdata`, `kb` | gravar sem confirmação |
| `nlu.js`, `askdata.js`, `answer.js` | Perceber a pergunta, fazer a conta, escrever a resposta | por esta ordem | `nlu` e `askdata` não leem o ecrã, o armazenamento nem o relógio |
| `cloud.js`, `qr.js` | Família cifrada, convites, recuperação, diagnóstico do servidor | `put`, `list`, `adopt`, `hold` | enviar algo que não esteja cifrado |
| `backup.js` | Cópia de segurança cifrada, repor, importar | `clean`, `persist`, `adopt`, `hold` | misturar dois bebés sem perguntar |
| `salvar.js` | Cópias internas, arranque com dados em falta, «Recuperar dados», «Apagados recentemente», diário das últimas mudanças | `backup`, `clean`, `persist`, IndexedDB | trocar uma cópia boa por uma vazia ou estragada; juntar dois bebés; escrever antes de pôr de lado o que não se lê |
| `extras.js` | Versão (`APP_VER`), novidades, reserva de leite, voz, PDF, lembretes, vários bebés, emergência | quase tudo | |
| `falado.js`, `vozfix.js` | Português falado; erros típicos do reconhecimento. Texto entra, texto sai | nada de ecrã nem de estado | regras para uma frase só |
| `ledger.js` | Do texto aos registos («mamou às 13 e fez cocó às 14»). Nunca inventa: o que falta é perguntado | `nlu`, `vozfix`, `falado` | gravar: acaba sempre na folha de confirmação |
| `lexico.js`, `hipoteses.js`, `frases.js`, `aprender.js`, `corrigir.js`, `npal.js` | Vocabulário, várias leituras do motor, modelo de frases, correções da família, correção por voz, palavras não percebidas | `ledger`, `vozfix` | enviar seja o que for |
| `conversa.js`, `vosk.js`, `nano.js` | Gravação contínua, voz sem internet, Gemini Nano do telemóvel | plugins nativos | perder uma palavra entre sessões; usar o Nano sem validar cada campo |
| `ver.js`, `ver.html` | Página do pediatra (só leitura) | nada da app | |
| `sw.js` | Guarda a app para abrir sem rede | nada | mudar sem subir a versão |

O código nativo está em `android-src*` (voz, ecrã bloqueado, atualização, Vosk, Nano, pasta das cópias). **Não mexas em `android-src-testes`.** O servidor é só `supabase/schema.sql`.

## O caminho de um registo

1. **Nasce** de um toque, de um texto ou da voz. A voz passa por `falado` → `vozfix` → `ledger` → folha de confirmação.
2. **`put(r)`** põe a hora da alteração (`u`) e quem o fez (`by`), guarda em memória e chama `persist()`.
3. **`persist(b)`** escreve um «balde» no `localStorage`: `bt:b:<balde>` (`bt2:`, `bt3:`… nos outros bebés). Os registos do dia a dia vão para o balde do mês; definições, consultas e marcos têm baldes próprios.
   O browser guarda o `localStorage` em memória e só o leva para o disco segundos depois (até um minuto, com várias escritas). Por isso `put()` passa cada mudança também a **`jrPut()`**, que a escreve logo em IndexedDB com um número. Ao abrir, `jrApply()` repõe só o que tem um número maior do que o último que ficou junto dos registos.
4. **Sincronização** (`syncNow`): envia o que mudou, cifrado, e traz o que é novo. Cada registo leva em `vt` a hora da última mudança de cada valor (`edNote`). Quando dois telemóveis mudaram o mesmo registo, `edMerge` junta valor a valor e fica sempre o mais recente. O resultado é o mesmo em qualquer ordem e com qualquer número de telemóveis. Apagar ou mudar conta como a última ação (`x`). As horas de um registo só se juntam quando o resultado faz sentido. Um registo sem `vt` (um telemóvel na 101) conta como mudado por inteiro, menos no que foi mudado aqui e ainda não foi enviado.
5. **Entrada de fora** (servidor, cópia, ficheiro, outra janela): tudo passa por **`clean()`** antes de tocar na memória.
6. **Cópia de segurança**: todos os registos num ficheiro cifrado com a frase da pessoa.

Duas janelas da mesma app partilham o `localStorage`. Por isso, antes de escrever, `adopt()` vê se a outra janela mudou de família, `diskIn()` junta o que ela gravou, e `hold()` pede-lhe que espere durante uma troca de família ou um repor.

Outras coisas que convém saber antes de mexer na sincronização:

- **`vt` tem no máximo 400 valores** por registo e nunca uma hora maior do que o `u` do registo (`clean`). As definições, as vacinas, os medicamentos, os módulos e os cuidadores seguem o mesmo caminho dos registos do dia a dia: cada medicamento, módulo e cuidador conta por si.
- **A lista `vt` só vale para a versão que diz.** `_` é a hora de base de todos os valores, `$` é o `u` a que a lista pertence, `x` a última ação, e `!` marca um apagado que foi sem o resto por ser grande. Se `$` for diferente de `u`, a lista não conta. A base pode ser 0: as vacinas e os marcos nascem com a app em cada telemóvel. Nunca comparar dois registos com `JSON.stringify` sem tirar `vt`. Antes de mexer aqui, corre `node tests/assistente/dados12/e14-motor.js`, `e15-campos.js` e `node tools/verificar.js --zona dados`.
- **Telemóvel sem espaço:** os baldes por gravar ficam em `unsaved` até haver espaço (`saveAgain`). O que o servidor mandou e não coube volta a ser pedido, e o que estava por enviar não se dá por enviado. Sair da página (língua, atualização, outro bebé, entrar com o Google) passa por `stuck()`.
- **Um registo com mais de 120 000 letras depois de cifrado (`REC_MAX`)** não vai para o servidor, e a app di-lo. Nunca sai em silêncio.
- **Ecrã bloqueado:** os toques ficam numa fila do lado do Android e entram quando a app abre. Uma ação repetida não dá dois registos, e a de um bebé removido não passa para outro. O identificador de cada toque leva a hora (`tapId`): o número do toque pode repetir-se num telemóvel reposto da cópia do Android.
- **Passagem do GitHub antigo:** quem passa deixa uma nota no repositório (`GH_MARK`), para o segundo telemóvel não fazer outra família. Se a passagem falha, a nota sai. Uma resposta 404 nunca conta como «não há registos».

## O que nunca pode mudar

1. **Um registo tem** `id`, `k` (tipo), `ts` (hora), `u` (última alteração) e `by`. O significado de um campo não muda: cria-se outro campo.
2. **Apagar é marcar `x: 1`.** Nunca se tira um registo do armazenamento: voltava com a sincronização.
3. **Tudo o que vem de fora passa por `clean()`.** Um campo novo tem de ser aceite lá.
4. **Uma versão nova abre os dados de todas as antigas**, e um telemóvel com a versão anterior continua a ler os novos.
5. **Texto da família só entra em HTML por `esc()`.** Ver `tools/regras.js`.
6. **O servidor só vê texto cifrado.** Nada de nomes, datas ou tipos em claro.
7. **A app nunca inventa** um valor, um lado ou uma hora. O que não sabe, pergunta.
8. **Nada sai do telemóvel sem um toque da pessoa**, além da sincronização cifrada que ela ligou.
9. **A política de segurança (CSP) do `index.html` não se alarga.**
10. **O endereço https://lewaluigi.github.io/app-afonso/ não muda**, nem o nome do utilizador, do repositório ou das pastas. Ver «O endereço não muda».

## O endereço não muda

A app está no GitHub Pages, sem domínio próprio, e vai continuar assim. O endereço é **https://lewaluigi.github.io/app-afonso/** e o da versão de testes é o mesmo com `beta/` no fim. **Nunca se muda o nome do utilizador, o do repositório nem o das pastas do site.** Os registos estão no telemóvel, presos a este endereço, e o APK abre-o a ele.

| Se mudar | O que acontece |
|---|---|
| O nome do utilizador (`lewaluigi`), ou passar a haver um domínio próprio | O telemóvel vê um sítio novo e a app abre **vazia**. Os registos ficam guardados no endereço antigo, onde a app já não chega. Um domínio próprio faz o mesmo, porque o GitHub passa a reencaminhar para ele |
| O nome do repositório (`app-afonso`) ou a pasta `beta/` | Os registos continuam no telemóvel, mas o endereço que os APK e os atalhos abrem deixa de existir. A app fica presa à última versão guardada, sem atualizações, e não abre se o telemóvel a tiver limpado |
| O repositório passar a privado, ou o Pages ser desligado | Igual: o endereço deixa de responder. No plano gratuito do GitHub, um repositório privado não tem Pages |
| O `appId` do APK (`pt.afonso.tracker`, com `.beta` nos testes) | O Android instala uma segunda app, vazia, ao lado da antiga |

Atenção: os workflows montam o endereço com o nome do repositório. **Mudar o nome no GitHub muda o endereço do APK seguinte sem ninguém tocar num ficheiro.**

O que o impede: `node tools/regras.js --so endereco` calcula o endereço como o GitHub o faz e falha se for outro. Corre dentro de «Verificar tudo», e por isso bloqueia a publicação. Depois de o APK estar feito, `tools/ver-endereco-apk.sh` lê o endereço que ficou lá dentro e recusa publicá-lo se não for este. Nenhuma das duas impede alguém de mudar o nome nas definições do GitHub: só impedem a publicação seguinte.

Se um dia tiver mesmo de mudar, primeiro cada telemóvel precisa de uma cópia que abra no endereço novo (a família cifrada, ou a pasta das cópias com a frase-passe), confirmada uma a uma. Só depois se muda.

## As três bases do telemóvel

| Base | O que tem | Quem escreve |
|---|---|---|
| `localStorage` (`bt…`) | os registos de trabalho, um balde por mês | `persist()` |
| IndexedDB `bebe-interno-…` | cópias internas por bebé: diárias, antes de atualizar, antes de importar, e os originais estragados | `svCopy()` |
| IndexedDB `bebe-agora-…` | as mudanças das últimas 6 horas | `jrPut()` |

Uma versão antiga da app ignora as duas de IndexedDB, e por isso voltar atrás não perde nada. As marcas `svId` e `jrId` dizem de que bebé é cada coisa: um lugar (`bt2:`) pode já ter sido de outro.

## Zonas sensíveis

Antes de mexer, corre a zona e guarda a saída. Depois, corre outra vez.

| Zona | O que pode correr mal | Obrigatório antes de publicar |
|---|---|---|
| Dados (`clean`, `put`, `persist`, `load`) | perder registos de uma família real | `--zona base,dados,copia,salvar` |
| Sincronização e família (`cloud.js`, `syncNow`) | duplicar, trocar famílias, perder com a rede a falhar | `--zona sincronizacao,copia`, com duas janelas e mais de 500 registos |
| Cifra, convites, recuperação | deixar a família sem acesso aos dados | `--zona sincronizacao`; um convite e uma cópia da versão anterior têm de abrir |
| Cópia, repor, importar, vários bebés | misturar dois bebés | `--zona copia,salvar` |
| Cópias internas, arranque, apagar, recuperar (`salvar.js`) | escrever por cima do que se podia salvar; ressuscitar apagados | `--zona salvar,copia,dados` |
| Formato dos dados e migrações | um telemóvel antigo deixar de ler | `--zona dados` (63, 81, 83 e 101) |
| `sw.js` e atualização | ninguém recebe a versão nova, ou a app não abre sem rede | `--zona atualizacao,publicacao` |
| Plugins nativos (`android-src*`) | a app não abre no telemóvel | workflow do emulador, e o Pixel do dono |
| Voz (`falado`, `vozfix`, `ledger`) | registos errados, a queixa mais comum | `--zona voz`, nas cinco línguas |
| `supabase/schema.sql` | o servidor real não ter a função nova | `--zona sincronizacao`; o dono corre o SQL; depois `diagnostico-real.yml` |

Comandos: `node tools/verificar.js --zona <nomes>`. O que cada zona protege está em [MAPA-DE-TESTES.md](MAPA-DE-TESTES.md). O aspeto está em [DESIGN.md](DESIGN.md), e os códigos de erro em [ERROS.md](ERROS.md).
