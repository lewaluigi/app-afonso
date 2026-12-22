# Parte A: problemas da verificação independente da Parte 5

Versão 102 · 22 de dezembro de 2026 · feita no ramo local `v102` e juntada ao ramo `ccr-19acc4e3-t9x3ul` e ao `main` ao publicar; o commit é o que traz este relatório. Publicada primeiro na versão de testes e só depois no live. Os testes foram corridos neste ciclo sobre esse código; as saídas estão nesta pasta (`a-*`).

## O que piorou (primeiro)

0. **A primeira verificação independente desta parte reprovou-a, e a 102 não foi publicada nesse estado.** Encontrou um problema alto (o «Importar JSON» misturava dois bebés sem aviso), vários médios e 9 erros de propósito que os meus testes não apanhavam. Está tudo em `a-verificacao-independente.md`, sem edições, e o que fiz a cada ponto está em «Depois da primeira verificação independente», abaixo. A segunda verificação (`a-verificacao-independente-2.md`, sem edições) aprovou com reservas: nenhum problema alto, seis médios e dez baixos, e 9 dos seus 21 erros de propósito não eram apanhados. O que fiz está em «Depois da segunda verificação independente». A terceira (`a-verificacao-independente-3.md`, sem edições) também aprovou com reservas e mostrou que duas dessas correções estavam incompletas (entrar pela ligação ou pelo QR continuava sem o aviso novo; os botões do modo só de leitura apareciam mas não respondiam) e que 14 dos seus 17 erros de propósito não eram apanhados. O que fiz está em «Depois da terceira verificação independente».

1. **O esquema do servidor passou à versão 2.** Apagar a conta Google precisa de uma função nova no servidor (`gaccount_del()`). Já a correste no Supabase real (commit `a06a9d2`), e o workflow do diagnóstico, corrido com o código da 102 (`00d78bd`) antes de qualquer publicação no live, confirmou «versão 2, tudo pronto» (execução 51007329303, na tabela «Testado no GitHub»). Quem tiver um servidor ainda na versão 1 vê no Diagnóstico «Versão 1 (esta app espera a 2)» e o botão de apagar a conta responde que o servidor precisa de ser atualizado; o resto funciona.
2. **A página de privacidade mostra «POR PREENCHER» a amarelo** no responsável e no contacto, como pediste. Fica assim, também no live, até os preencheres.
3. **Repor ou importar «mesmo assim» os registos de outro bebé passou a só acrescentar.** Antes, um registo com o mesmo identificador (há identificadores fixos: as consultas do plano de vacinas, os marcos) era trocado pelo da cópia se este fosse mais recente. Agora o que o bebé já tem nunca muda numa reposição forçada. Quem queria mesmo «a versão da cópia» nesses registos deixa de a ter.
4. **«Ficam as 7 cópias mais recentes» só apaga cópias feitas com a chave atual do bebé.** Ficheiros com o mesmo nome feitos com outra chave (um bebé removido, uma palavra-passe antiga) deixam de ser apagados pela app e vão ficando na pasta até os apagares à mão.
5. **Um 403 sem código do Postgres deixou de mandar correr o `schema.sql`** e passou a dizer que o servidor recusou a chave da app. É mais certo, mas é uma mensagem que mudou (ver «Testes que mudaram»).
6. **Entrar numa família pergunta mais vezes.** Antes só perguntava se o telemóvel tinha registos com hora. Agora pergunta sempre que o bebé deste telemóvel já tem alguma coisa (nome, data de nascimento, sexo, peso ou comprimento ao nascer, ou um registo alterado, como uma consulta do plano marcada como feita), e a folha diz de que bebé é este telemóvel e que, se a família for de outro bebé, os dois ficam misturados. É mais uma folha para quem entra de propósito na família do próprio bebé.
7. **A rotação das 7 guarda no telemóvel uma lista dos nomes das cópias que são suas** (`bkOwn`), para não voltar a abrir todos os ficheiros em cada cópia. Se essa lista se perder, a app volta a ler os ficheiros uma vez. A lista recomeça quando se escolhe outra pasta, e um ficheiro que falhe a leitura não entra nela (volta a ser lido na cópia seguinte).
8. **Entrar pela ligação ou pelo QR também mostra o aviso completo**, com o botão «Entrar mesmo assim» e «Não entrar», em vez de «Entrar na família». Para quem entra na família do próprio bebé é mais uma frase para ler.
9. **«Recuperar com nome e frase» ou «com Google» seguido de «Não entrar» já não deixa o acesso marcado como guardado** neste telemóvel. Antes ficava marcado logo; agora só depois de entrar.
10. **No modo só de leitura passa a ser possível apagar os acessos de recuperação do servidor** (os dois botões funcionam). Quem só vê os registos consegue apagar um acesso se souber o nome e a frase, ou a conta Google: é o mesmo que já podia fazer num telemóvel sem família.

**A voz mudou pouco, e só para corrigir erros** achados pelo caminho: doses com «e um» («vinte e uma gotas» dava 1 gota, «vingt et un ml» dava 1 ml) e um texto guardado que podia passar para outro bebé (`vozfix.js`, `hipoteses.js`, `ledger.js`). O voz-essencial continua a zero (`a-voz-essencial.md`, e a execução do GitHub). Convém rever doses antigas em gotas ditadas por voz.

## O que mudou

### 1. Apagar a conta criada pela recuperação com Google

- Em Mais › Família e partilha há agora «Apagar acessos de recuperação do servidor», com dois botões. Aparecem com ou sem família no telemóvel (quem perdeu tudo também tem de poder apagar a conta).
- **«Apagar a conta Google do servidor»**: a app pede o início de sessão com a mesma conta Google (o servidor tem de saber que és tu), mostra a conta e o que vai ser apagado, e só apaga depois de confirmares. No servidor, `gaccount_del()` apaga o acesso guardado e a própria conta (o email e o que a Google entregou), só de quem chama.
- **«Apagar o acesso com nome e frase»**: com o nome e a frase. A app já tinha a função no servidor (`vault_del`), mas nenhum botão a usava.
- A página de privacidade explica os dois caminhos, também para quem não tem a app instalada (a app abre no browser, no mesmo endereço).

### 2. Página de privacidade

Reescrita. Saíram as duas frases que não eram verdade («apagar tudo o resto ao remover a app» e «não identificam ninguém»). Tem agora uma secção para cada sítio: o que fica no telemóvel, no servidor (por função, com os metadados que o servidor vê: o identificador de cada registo traz a hora a que foi criado, e a hora da última alteração vai às claras), na cópia de segurança e na ligação para o pediatra; a sincronização antiga por GitHub, dita como é (sem cifra); e uma tabela «Como apagar». Com a conta Google, diz que o servidor guarda o email e, normalmente, o nome, a fotografia e o identificador da conta. O responsável e o contacto estão marcados «POR PREENCHER».

### 3. Uma cópia de um bebé nunca entra noutro sem aviso

- Cada cópia leva, cifrado lá dentro, de que bebé é: um identificador ao acaso guardado com o bebé, o nome e a data de nascimento.
- Ao repor, se a cópia for de outro bebé, a app para: «Esta cópia parece ser de outro bebé», com os dois nomes, «Nada foi mudado», e dois botões, «Não repor» e «Repor mesmo assim». Nada é misturado antes da confirmação.
- Mesmo confirmando, **o nome e a data de nascimento do bebé atual não mudam**.
- Cópias antigas (sem o bebé lá dentro) comparam-se pelo nome e pela data de nascimento que trazem nos registos. Uma cópia que não diga de que bebé é também faz parar.
- Sem aviso: a cópia do próprio bebé (mesmo que tenha mudado de nome depois) e um perfil ainda vazio (telemóvel novo).

### 4. Os outros problemas médios

- **Remover um bebé** apaga também a chave das cópias dele; um bebé novo com o mesmo número já não abre as cópias do removido sem a palavra-passe. Se o removido era o único a usar a pasta, a pasta é largada.
- **Dados da conta Google e metadados**: ditos na privacidade e em `docs/PLAY_STORE.md`.
- **Verificação do AAB** (`tools/gerar-aab.py`, `aab-play.yml` regenerado): como no APK, verifica o minSdk abaixo de 26, as classes do ML Kit e do Vosk e a `libvosk.so`. O input passa por `env`. Não mexi na chave. O workflow regenerado ainda não voltou a correr no GitHub (ver «Testado no GitHub»).
- **`tests/play/verificar.py`** e **`tests/servidor/esquema.sh`** reforçados (ver abaixo).

### 4b. Depois da primeira verificação independente

| O que o verificador encontrou | O que fiz |
|---|---|
| **Alto:** «Importar JSON» juntava o ficheiro de outro bebé sem perguntar | O importar faz agora a mesma pergunta que o repor: aviso com os dois nomes, «Não importar» e «Importar mesmo assim»; nada entra antes |
| Gémeos (mesma data) e ficheiros sem nome ou sem data passavam por «o mesmo bebé» | Sem o identificador, só é o mesmo bebé com o nome **e** a data conhecidos e iguais dos dois lados |
| «Repor mesmo assim» podia trocar o nome (sem definições) e registos de identificador fixo | A reposição forçada só acrescenta |
| Apagar outra conta Google fazia o telemóvel esquecer a conta que guarda o acesso da família | Aviso antes («esta não é a conta guardada»), e o telemóvel só esquece a conta que foi mesmo apagada |
| Sessão expirada deixava o botão preso | Diz «A sessão expirou» e volta a pedir o início de sessão |
| O texto «Conta apagada» ficava por traduzir | Traduzido, com o email |
| Privacidade: «apagar um a um», cópia automática do Android, conta criada ao iniciar sessão, prazos, exportações, resumo do pediatra, cópia diária do GitHub, «Enviar sugestão», região | Tudo escrito na página. A região do servidor ficou «POR PREENCHER» (não a sei) |
| Os botões de apagar não apareciam num telemóvel ligado ao GitHub | Aparecem |
| A rotação das 7 apagava cópias de um bebé removido com o mesmo número | Só apaga as da chave atual |
| 9 erros de propósito não apanhados | Testes novos; os 9 (W1 a W9) são agora apanhados (ver «Erros de propósito») |
| Imprecisões deste relatório | Corrigidas: o `esquema.sh` já tinha 33 verificações no commit `a06a9d2` (não foi nesta volta que passou de 15 a 33); o nome do ficheiro da verificação; a secção do GitHub |

**Não corrigido, de propósito:**
- `gvault.uid` sem chave estrangeira para `auth.users` (um token ainda válido noutro telemóvel pode deixar uma linha órfã depois de a conta ser apagada). Corrigir pede SQL novo no servidor real; fica para quando houver outra razão para mexer no esquema.
- `android:allowBackup` continua ligado no APK. Desligá-lo tirava a quem muda de telemóvel a reposição automática do Android, que é uma rede de segurança. A página de privacidade diz agora que essa cópia existe e como se desliga, e o teste do emulador (Parte C) confirma que o APK corresponde ao que a página diz. Se preferires desligar, é uma linha no workflow.
- O `esquema.sh` continua a provar a imitação local do `auth` do Supabase, não o Supabase.

### 4c. Depois da segunda verificação independente

| O que o verificador encontrou | O que fiz |
|---|---|
| **M1** A sincronização antiga por GitHub junta dois bebés em silêncio e muda o nome ao bebé (já vinha de antes) | Não corrigido na 102. É a Parte B (versão 103): a ligação por GitHub deixa de poder ser feita por quem não a usa. Está em «O que não está garantido» |
| **M2** Entrar numa família junta dois bebés sem dizer, ou sem aviso | Ao colar o convite e ao recuperar (pela ligação e pelo QR só depois da terceira verificação, 4d), a folha «Entrar nesta família?» aparece sempre que o bebé já tem alguma coisa, com o nome e a data dele, diz que os dois ficam misturados se a família for de outro bebé e como acrescentar um bebé novo; «Não entrar» e «Entrar mesmo assim». Nada muda antes de confirmar |
| **M3** A saída guardada dos testes era de antes das últimas correções | Nesta volta não o fiz (a terceira verificação viu-o); feito depois dela |
| **M4** A verificação do `allowBackup` não existia no seu commit | Existe no teste do emulador (`tests/emulador/correr.js`) do ramo publicado `ccr-19acc4e3-t9x3ul` (não no ramo `v102`, que o recebe ao ser juntado); corrida verde em https://github.com/lewaluigi/app-afonso/actions/runs/49718628244 (`flags=[ HAS_CODE ALLOW_CLEAR_USER_DATA ALLOW_BACKUP ]`) |
| **M5** 9 dos seus 21 erros não eram apanhados | Testes novos; os 9 (aqui X1 a X9) são todos apanhados (ver «Erros de propósito») |
| **M6** Apagar o acesso com nome e frase fazia o telemóvel esquecer o acesso da família mesmo quando era outro | A app abre o acesso apagado e só esquece o desta família se for o mesmo; senão diz «Era de outra família: o acesso desta continua guardado» |
| **B1** O perfil vazio ignorava sexo, peso, consultas alteradas | O perfil só é vazio sem nome, data, sexo, peso, comprimento e sem registos com hora ou alterados |
| **B2** Importar o JSON do próprio bebé sem data de nascimento avisa «outro bebé» | Não corrigido: sem a data não há forma segura de saber que é o mesmo bebé. Dito em «O que não está garantido» |
| **B3** Rotação: menos de 7 cópias próprias com ficheiros de outra chave mais recentes; leituras repetidas | Ficam sempre as 7 próprias mais recentes, contadas só entre as suas; cada ficheiro é lido uma vez e lembrado |
| **B4** «Nada guardado» e «Guardar acesso» não diziam que a conta ficou criada | As duas folhas dizem-no, e «Nada guardado» tem o botão para apagar a conta |
| **B5** Conta Google sem email | Corrigido mais tarde (secção 4g) |
| **B6** Modo só de leitura sem os botões de apagar | Aparecem (mas não respondiam: corrigido só depois da terceira verificação, 4d) |
| **B7** Privacidade | Diz o que vai na cópia automática do Android (registos sem cifra, segredo da família, chave do GitHub), como a apagar, que remover a app não a apaga, que o servidor guarda a ordem de chegada, que a cifra depende da força da frase e que só as 10 ligações mais recentes se apagam na app |
| **B8** Francês com «tu» e «vous», espanhol com duas palavras para a mesma coisa | Linhas novas em «vous», «móvil» e «registros» |
| **B9** Imprecisões deste relatório | Corrigidas: o ramo, «Testado no GitHub», o número do `esquema.sh`, e «O que não está garantido» |
| **B10** Teste com folga (3 a 7 cópias) | Exige 7 |

### 4d. Depois da terceira verificação independente

| O que o verificador encontrou | O que fiz |
|---|---|
| **M1** Entrar pela ligação ou pelo QR continuava a juntar dois bebés sem o aviso novo | A folha da ligação mostra o mesmo aviso (nome, data, outro bebé), «Entrar mesmo assim» e «Não entrar»; sem saber quem regista, Pai e Mãe para entrar mesmo assim e «Não entrar» |
| **M2** Depois de um «Entrar mesmo assim» que falhava por falta de rede, a entrada seguinte já não avisava | A confirmação vale só para essa entrada: é gasta logo no início, aconteça o que acontecer |
| **M3** No modo só de leitura os botões de apagar apareciam mas não respondiam | As ações de apagar passam no modo só de leitura; o teste toca nos botões e vê o pedido chegar ao servidor |
| **M4** A saída guardada dos testes era de antes das correções desta volta | Bateria corrida de novo depois destas correções (ver «Testado aqui») |
| **M5** 14 dos seus 17 erros não eram apanhados | Testes novos; os 17 (aqui T1 a T17) e mais 6 meus (U1 a U6) correm na secção «Erros de propósito» |
| **B1** Uma leitura que falhava uma vez marcava a cópia como «não é minha» para sempre | O ficheiro que falha a leitura não entra na lista: fica e volta a ser lido na cópia seguinte |
| **B2** Mudar de pasta não limpava a lista e a rotação podia apagar um ficheiro de outra chave | Cada escolha de pasta (de qualquer bebé) recomeça a lista |
| **B3** A medicação configurada não contava para o «perfil vazio» | Conta, quando não é a Vitamina D que vem de origem |
| **B4** «Não entrar» depois de recuperar deixava o acesso marcado como guardado | Só fica marcado depois de entrar |
| **B5** Imprecisões deste relatório | Corrigidas: o 4c dizia o B6 e o M2 corrigidos sem o estarem por completo; o teste do `allowBackup` está no ramo publicado (`ccr-19acc4e3-t9x3ul`, commit `1bbd4fd`) e entra neste ao juntar a 102, não no ramo `v102` |

### 4e. Depois dos testers de 22 de dezembro (instâncias novas, commit 9bc18c2)

| Quem | O que encontrou | O que fiz |
|---|---|---|
| Adversarial | Apagar o acesso com nome e frase com a resposta perdida, ou com o telemóvel desligado da família: a app continuava a dizer que o acesso existia | O acesso é reconhecido pelo identificador, também sem família; «Este acesso já não existe no servidor», e o aviso de que não há recuperação volta |
| Adversarial | Duas janelas: um registo feito numa enquanto a outra enviava podia nunca chegar à família | O registo que vem da outra janela conta como alteração nova |
| Adversarial e interface | Português do Brasil: a app mudava o email da conta Google e os nomes dos bebés (**defeito novo da 102**) | As regras do português do Brasil aplicam-se só à frase, nunca ao que lá se põe |
| Adversarial | Conta Google errada: não havia como escolher outra | Botão «Usar outra conta Google», e o Google pergunta sempre qual |
| Adversarial | Apagar a família com a resposta perdida deixava o telemóvel preso a uma família que já não existe | «Esta família já não existe no servidor», e o telemóvel desliga-se |
| Adversarial | Guardar o acesso com a resposta perdida e escolher outro nome deixava dois acessos válidos | O primeiro é apagado quando o segundo fica guardado |
| Dados | Remover o primeiro bebé numa janela com ele aberto noutra: a outra abria um bebé vazio fora da lista | Abre sempre um bebé da lista |
| Dados | Remover um bebé com registos por enviar perdia-os sem dizer | A folha avisa antes |
| Interface | Cartão da família e cabeçalho com frases por traduzir; título «Repor uma cópia» meio tapado; botão «Por enviar» a sair do cabeçalho em francês a 200 %; ligação da privacidade pequena; erro dito duas vezes; «tu» em duas frases francesas | Corrigidos |
| Eu | A palavra com outra hipótese deixava às vezes de aparecer sublinhada num telemóvel lento, porque o modelo de frases mudava a conta | O modelo só escolhe a melhor hipótese; as que se mostram já não dependem de ele ter carregado |

Ensaios novos: `tests/assistente/adversarial3.test.js`, que é o do tester mais seis meus. Um ensaio meu falhou por engano dele (procurava «meses» em espanhol, que é espanhol) e foi corrigido nesse ponto.

**Não corrigido:** a página de privacidade só existe em português (a ligação agora di-lo nas outras línguas). Um telemóvel ainda na 101 com o relógio atrasado perde as emendas que fizer a registos do outro quando passar à 102: o defeito é da 101, a 102 corrige-o, por isso convém atualizar os dois telemóveis no mesmo dia.

### 4f. Depois dos testers de mutações e de interface (instâncias novas, commits 0e389f0 e f805104)

O tester de mutações pôs 65 erros de propósito: **24 foram apanhados e 41 passaram**. O relatório dele está sem edições em `a-mutacoes-novo.md`. Os testes foram reforçados, não a app: `tests/assistente/mutacoes.test.js` e seis verificações novas em `tests/play/verificar.py`. Repostos um a um com `python3 docs/relatorios/a-erros-que-passavam.py`, **40 dos 41 são agora apanhados** (o que falta é o B8, quase equivalente, dito abaixo), mais três novos meus (saída em `a-erros-que-passavam.txt`).

| Quem | O que encontrou | O que fiz |
|---|---|---|
| Mutações | **Falha real, sem erro posto:** duas janelas a gravar quase no mesmo instante perdiam um registo (6 em 40 no ensaio dele) | O aviso que o browser manda traz o que a outra janela escreveu: a app junta-o e volta a gravar. Um bebé já apagado não volta por um aviso atrasado |
| Mutações | «20 e uma gotas» ficava sem dose; ao verificar, «20 e 1 gotas» gravava **1 gota** | 21 gotas, a amarelo. Depois de uma hora («às 20 e 3 gotas») continua 3 gotas |
| Interface | Aviso de erro com 257 px de altura e nome do bebé invisível com a letra a 200 % | O aviso passa para baixo e o nome fica sempre visível |
| Interface | Parênteses separados da data; texto de exemplo com contraste 3,89:1 no escuro; «A preparar…» por cima da folha; «1 registos»; caminho errado («Definições») | Corrigidos |
| Bateria completa | Português do Brasil: «Se o removeres agora» numa frase nova | «Se você o remover agora» |
| Bateria completa | Espanhol: «la siesta de una a dos» não era lida como da uma às duas | Lida; «de una a dos horas» e «de una a dos gotas» não mudam |

Dois ensaios do `servidor.test.js` procuravam o erro de apagar a conta no aviso que desaparece; a app passou a mostrá-lo na folha e o ensaio lê-o lá. O texto esperado é o mesmo.

**Fica por apanhar:** B8 (o aviso «ainda não chegaram todos» depender da primeira página e não da última). Só muda alguma coisa se a primeira página da família não trouxer o perfil do bebé.

### 4g. Depois do sexto tester adversarial (instância nova, commit f805104)

Veredicto dele: não publicar ainda. Corrigi os onze pontos e juntei o ensaio dele sem mudar o esperado (`tests/assistente/adversarial4.test.js`, 4/18 antes, 18/18 depois).

| O que encontrou | O que fiz |
|---|---|
| Dois ensaios do servidor à procura do erro no sítio antigo (tinham ficado para trás) | Leem a folha; o caso da recusa (42501) verifica também a frase |
| «Usar outra conta Google» não fazia nada no modo só ver | Faz |
| Android: uma cópia lida devagar da pasta era reposta depois de a pessoa sair da folha | A cópia só entra se a folha onde foi pedida ainda estiver aberta |
| «Diagnóstico do servidor» deixava de responder depois de fechado a meio (**regressão da 102**) | Pode ser pedido outra vez |
| Ficheiro com o mesmo registo duas vezes, sem espaço: «Nada foi mudado», mas o registo ficava | Tudo é reposto |
| Conta Google sem email: avisos errados | Corrigido |
| Já do live: a conta Google podia já guardar o acesso de outra família e, sem resposta do servidor, era substituído em silêncio | «Guardar» pergunta primeiro ao servidor; sem resposta não guarda |
| Já do live: ao passar o acesso para outra conta Google, não dizia que o da primeira continua no servidor | Diz, e como o apagar |
| Já do live: sessão Google expirada em «Recuperar com Google» não tinha saída | Pede para iniciar sessão outra vez |
| Já do live: resposta de erro que nunca acaba prendia o pedido; erros do servidor por traduzir; sair de uma família «só ver» aberta à parte ficava no ecrã de boas-vindas | Corrigidos |

**Defeito meu, apanhado pelo GitHub** ([execução 50956892288](https://github.com/lewaluigi/app-afonso/actions/runs/50956892288), commit 3167015): a correção das duas janelas (4f) deixava entrar na outra janela uma cópia que não coube e já tinha sido desfeita. Os avisos escritos enquanto uma cópia está a entrar deixaram de contar; o disco é lido quando ela acaba. Ensaio novo que o prova sempre, e o erro correspondente (A13) é apanhado.

### 4h. Depois do sétimo tester de dados (instância nova, commit ab47107)

Com uma só janela aberta: nenhum registo perdido nem duplicado em nenhum cenário (contagens no próprio ensaio). Com **duas janelas do mesmo browser** encontrou três falhas, todas corrigidas. O ensaio dele entrou nos testes de sempre (`tests/assistente/dados102.test.js`, 84/84; antes, 72 de 84). No ensaio só mudei o sítio de onde saem as versões antigas (agora da história do repositório).

| O que encontrou | O que fiz |
|---|---|
| **Grave, defeito meu desta ronda:** depois de uma importação, a outra janela não ficava a saber. A cópia feita nela saía incompleta (141 de 544 registos) e dois bebés podiam misturar-se sem pergunta | Lê o disco quando a importação acaba |
| Importação que não coube, com a outra janela a registar sem parar: «Nada foi mudado», mas ficavam 353 registos | O que foi desfeito é dito às outras janelas, que o tiram e não o voltam a ler |
| Bebé removido enquanto a outra janela registava nele: ficavam restos invisíveis no telemóvel | O bebé sai primeiro da lista; cada janela apaga o que tenha escrito depois |

Limitação herdada da 101: com um telemóvel de relógio adiantado e outro ainda na 101, uma correção feita na 101 não chega à família. Desaparece quando esse telemóvel passa à 102. Convém atualizar os telemóveis da família no mesmo dia.

### 4i. Depois do sétimo tester adversarial (instância nova, commit ab47107)

Veredicto dele: não publicar ainda. Corrigi os nove pontos e juntei o ensaio dele sem mudar o esperado (`tests/assistente/adversarial5.test.js`, 13/32 antes, 32/32 depois).

| O que encontrou | O que fiz |
|---|---|
| **Grave:** repor pela segunda vez a cópia de outro bebé, com um dos dois sem nome, mudava em silêncio o perfil e as vacinas do bebé atual | Os registos que entraram com «Repor mesmo assim» já não contam como prova de ser o mesmo bebé |
| Botões mudos enquanto o servidor não responde (**regressão** em «Recuperar família») | A app diz que ainda está à espera |
| Bebé com dados estragados não se conseguia remover (**regressão**) | Remove-se |
| Conta Google sem email com o acesso do outro bebé: não avisava | Avisa |
| Já do live: servidor em baixo ao recuperar dava «Nome ou frase incorretos» | Diz que não conseguiu perguntar ao servidor |
| Já do live: «Atualizar acesso na conta Google» substituía em silêncio o acesso de outra família guardado por outro telemóvel | Pergunta sempre que o que lá está não é o que este telemóvel guardou |
| Já do live: acesso marcado na família errada, família esquecida ao criar outra a meio de entrar, registos que voltavam ao sair de «só ver» a meio de uma sincronização | Corrigidos |

Dois erros de propósito dele escapavam aos testes: juntei `acessoDoOutro` e `trocaCalada` a `mutacoes.test.js`. Dez erros novos (A14 a A23, em `a-erros-que-passavam.py`): todos apanhados. Dois (A16 e A21) têm proteções a dobrar e só falham quando se tiram todas.

**Defeito meu, apanhado pelo teste antigo das cópias antes de sair daqui:** a proteção do bebé removido recarregava a página, sem guardar, se a lista de bebés não existisse no telemóvel. Só atua com uma lista válida (ensaio novo `semLista`).

### 4j. Depois do oitavo tester adversarial (instância nova, commit 55d05aa)

O ensaio dele entrou sem mudar o esperado (`tests/assistente/adversarial6.test.js`, 9/22 antes, 22/22 depois).

| O que encontrou | O que fiz |
|---|---|
| **Grave:** repor uma cópia antiga do mesmo bebé podia desfazer definições mais recentes, por exemplo desligar o lembrete da vitamina D, também nos outros telemóveis da família | Só se preenche o que está mesmo vazio. Um valor igual ao de origem pode ter sido escolhido |
| Mesmo bebé com o nome escrito de outra forma, ou com a data corrigida: não havia como dizer «é o mesmo» | A app pergunta, com um texto próprio |
| Recuperar uma família já apagada do servidor parecia correr bem | Diz que já não existe e não liga |
| Família apagada noutro telemóvel: mensagem de permissão que ninguém percebe | Diz que a família já não existe |
| Início de sessão com o Google sem resposta: silêncio | Limite de 15 segundos e mensagem |
| Família recuperada com o Google: a app dizia que a conta guardava outra | Reconhece a sua |
| Sincronização antiga ainda sem registos: a cópia de outro bebé entrava sem pergunta | Pergunta |
| Trocar de família no instante em que a chave era preparada: o envio seguia com a chave errada | Cada envio usa a chave da sua família |

### 4k. Depois do oitavo tester de dados (instância nova, commit 55d05aa)

O ensaio dele (`tests/assistente/dados102b.test.js`) entrou sem mudar o esperado: 47/62 antes, 62/62 depois. Oito das dez falhas já estão na 101, que é o que está hoje no live.

| O que encontrou | O que fiz |
|---|---|
| **Já do live:** a folha «Editar» aberta apagava o que o outro telemóvel tinha feito entretanto (um sono parado voltava a decorrer) | Só se guarda o que a pessoa mudou na folha. Um registo entretanto apagado não volta |
| **Já do live:** dois telemóveis a mudar coisas diferentes nas definições, ou no mesmo registo, ao mesmo tempo: uma perdia-se (um medicamento novo desaparecia, e com ele o lembrete) | As duas mudanças juntam-se. Se mudaram o mesmo campo, fica a última |
| **Já do live:** telemóvel sem espaço dizia «registado» e o registo desaparecia ao reabrir | Diz que o armazenamento está cheio e o ecrã Hoje avisa enquanto houver registos por gravar |
| **Defeitos meus da 102:** app morta a meio de uma importação numa família, ou a meio de remover um bebé | O que ficou por enviar é conferido ao abrir. Uma remoção a meio acaba-se na abertura seguinte |
| **Já do live:** noite da mudança da hora, mudar só a nota mudava a hora | As horas em que ninguém mexe ficam ao milissegundo |
| **Já do live:** relógio adiantado e a mesma marca de tempo: dois telemóveis diferentes para sempre | Fica o que o servidor tem, nos dois |
| **Já do live:** nota com mais de 4000 letras cortada ao reabrir | O campo não deixa passar das 4000 |

Limites que ficam: quem entra numa família recebe as definições dela (medicamentos e nomes de quem regista), e o aviso diz isso desde a ronda seguinte; as mudanças só se juntam quando os dois telemóveis já têm a 102.

Quinze erros novos (A24 a A38, em `a-erros-que-passavam.py`): 15 de 15 apanhados.

### 4l. Depois do nono par de testers (instâncias novas, commit a43ed1f)

**O pior primeiro: a junção de mudanças feita na ronda anterior trazia um defeito grave, e era meu.** Com a rede lenta, uma correção feita logo a seguir no outro telemóvel (90, depois 120, depois outra vez 90) era tomada por uma mudança ao mesmo tempo. Os dois telemóveis ficavam com valores diferentes e mandavam-nos um ao outro sem parar. Nunca foi publicado.

A causa era comparar horas de dois relógios. Agora cada mudança leva consigo a lista das últimas versões em que se baseou (`anc`, até 12 marcas de tempo, dentro do registo cifrado). Se o que chega já contava com a mudança deste telemóvel, é aceite tal como vem. Se não contava, juntam-se as duas a partir da última versão que ambos tinham.

O ensaio do tester adversarial (`tests/assistente/adversarial7.test.js`) entrou com duas alterações minhas, as duas ditas aqui: a explicação de família apagada passou de aviso passageiro para folha, e o ensaio aceita qualquer das duas; e há mais uma verificação no peito (a hora corrigida fica). No `dados102b`, a comparação depois de «Anular» deixou de olhar para o campo técnico `anc`, como já não olhava para o `u`.

| O que encontraram | O que fiz |
|---|---|
| **Defeito meu da 102:** o vaivém descrito acima | Versões em vez de relógios |
| **Defeito meu da 102:** folha do peito aberta enquanto o outro corrige a hora: o fim ficava antes do início | Os tempos juntam-se só se o resultado fizer sentido; o fim do peito segue o início e os minutos |
| **Já do live:** «Guardar» sem mudar nada apagava o que o outro escreveu | Sem mudanças não se grava nada, e uma mudança que voltou ao mesmo não conta |
| **Já do live:** o nome de um medicamento novo ia parar ao medicamento do outro | Conta o medicamento, não o lugar na lista |
| **Já do live:** acertar a hora de adormecer punha o sono outra vez a decorrer | Cada hora mudada fica |
| **Já do live:** «Anular» desfazia também o que tinha chegado do outro telemóvel | Só desfaz o que foi mudado aqui |
| **Já do live:** dois interruptores mudados em dois telemóveis: ficava um | Ficam os dois |
| **Já do live:** depois de libertar espaço, os registos por gravar não eram gravados | A app tenta outra vez ao voltar e a cada 30 segundos |
| Teóricas: chave das cópias de um bebé removido a meio; mudança feita no instante em que se decifra | Corrigidas |
| Interface: hora cortada com letra a 200%; família apagada sem explicação que ficasse no ecrã; cartão «Ligado à família» numa família apagada; frases da pt-BR com «tu» | Corrigidas |
| Interface, baixas: «A procurar…» por cima do aviso, botão «Exportar os dados» no aviso de espaço, ícone do calendário no escuro, ponto final sozinho, nomes diferentes para a mesma coisa em inglês, francês e espanhol | Corrigidas |

**O tester de dados chegou à mesma falha do vaivém sem saber do outro.** O ensaio dele (`tests/assistente/dados102c.test.js`) entrou sem alterações: 30 em 44 antes, 67 em 68 depois (há mais verificações porque as cenas ao calhas foram corridas de seguida). Comando: `LIVE=<versões antigas> node tests/assistente/dados102c.test.js`. Nas cenas ao calhas, com relógios certos, a 5 segundos e a 1 hora de diferença, com a rede a cair e com três telemóveis: 0 registos em falta, 0 diferentes, 0 campos a voltar atrás.

O ✗ que fica é a cena com um telemóvel ainda na 101: três campos voltaram a um valor antigo em 360 operações. A 101 guarda só a última versão e isso não se resolve deste lado. Sem a 102 em nenhum telemóvel é pior (9 nas sementes que ele correu). **Os dois telemóveis devem ser atualizados no mesmo dia.** Essa cena não está na verificação de sempre; corre-se à mão com `sim101`.

Fica também por resolver um caso raro: um telemóvel para a mamada e o outro, sem saber, troca de lado depois. A mamada volta a decorrer.

**Não feitos:** a linha «Data de nascimento por definir» com reticências a 200%, «Aujourd'hui» 3 px fora do botão a 320 px e 200%, e a página de privacidade seguir o tema da app.

Dez erros novos (A39 a A48) e o A34 refeito: 11 de 11 apanhados, dois só depois de reforçar o ensaio ou o erro (`a-erros-A39-A48.txt`).

### 4m. Depois do décimo grupo de testers (instâncias novas, commit 65f845f) e da verificação no GitHub

**O pior primeiro: ao corrigir o que estes testers encontraram, criei uma perda, e foi a verificação no GitHub que a apanhou.** Um telemóvel que enviou uma mudança e esteve mais de 10 minutos sem sincronizar deitava fora a versão de que precisava para juntar a sua mudança com a do outro. O campo voltava ao valor antigo. Commit com o defeito: `a992bf9`; ensaio que falhou: `dados102c` (semente 6 com relógios certos), execução 50986943702; correção: `46d2074`. Nunca foi publicado.

| O que encontraram | O que fiz |
|---|---|
| **Já do live:** telemóvel sem espaço que recebia registos deixava de enviar os seus | Envia primeiro o que só existe nele e só depois diz que não há espaço |
| **Defeito meu da 102:** com três telemóveis, uma mudança podia perder-se quando o envio de um ficava preso | A versão substituída fica guardada até o telemóvel ter recebido tudo |
| **Limite meu da 102:** depois de 12 mudanças seguidas do mesmo registo, um valor antigo podia voltar | Cada registo guarda as últimas 60 versões |
| Voltar a entrar na mesma família juntava com versões antigas | Ao entrar, conta o que a família tem |
| Sono começado nos dois telemóveis quase ao mesmo tempo: parar um deixava o outro a decorrer | Parar acaba também o que começou até 10 minutos antes ou depois |
| Quem regista: um nome acrescentado em cada telemóvel, ficava só um | Ficam os dois |
| Interface (instância 10), sem nada grave nem médio: concordância em francês, dois nomes para o telemóvel em francês, três frases da pt-BR, sinais de pontuação sozinhos numa linha em francês, palavras partidas sem hífen nos avisos, texto colado às margens dos botões com letra a 200%, mensagem passageira por cima do aviso de falta de espaço, região do servidor em falta na faixa da privacidade | Corrigidos |

Fica por fazer, da interface: a 390 px, com um erro de sincronização, um nome comprido no cabeçalho aparece com reticências. Já era assim antes e agora há mais 9 px.

Os ensaios destes testers entraram como `adversarial8.test.js` e `dados102d.test.js`. Mudei quatro testes meus ou deles, sem mexer no resultado esperado: o `adversarial6` lê também a folha, porque a explicação da família apagada passou para lá; o `adversarial7` vai buscar a versão 101 ao histórico do git quando a pasta não existe; e duas cenas do `dados102` com duas janelas a escrever 500 registos esperam até 30 segundos que o disco acabe, em vez de um tempo fixo, porque falhavam só com a máquina muito carregada.

Capturas novas: `docs/relatorios/capturas/a102b-*.png`.

### 4n. Depois do décimo primeiro tester de dados (instância nova, commit a992bf9)

O tester não encontrou nada que impedisse a publicação. Encontrou três falhas pequenas e limites, quase todos com um telemóvel sem espaço livre.

| O que encontrou | O que fiz |
|---|---|
| **Defeito meu da 102:** a versão de que a junção precisa era deitada fora cedo demais (é o mesmo defeito da secção 4m) | Corrigido em `46d2074` |
| Nota escrita com o telemóvel sem espaço, e os ml mudados no outro telemóvel: a nota perdia-se quando o espaço voltava | A versão de partida fica em memória até haver espaço |
| Telemóvel sem espaço que não conseguia juntar as duas mudanças enviava a sua por cima da do outro | Esse registo espera, sem ser enviado, até haver espaço |

Limites que ficam, medidos por ele ou por mim:

- **Telemóvel sem espaço, com três telemóveis a mudar os mesmos registos e a app fechada pelo meio:** em 20 sementes de 70 ações cada, 3 campos voltaram a um valor antigo (sementes 1 a 20 do ensaio `donos`, antes destas correções eram 5 só nas sementes 1 a 9). Nenhum registo se perdeu nem se duplicou. A app avisa que não há espaço.
- **Mais de 200 registos mudados nos dois telemóveis sem rede:** dos que passam desse número fica só a última mudança de cada um. No ensaio dele, com 260 registos, foram 60.
- Quem regista: cabem 4 nomes; um quinto acrescentado noutro telemóvel não aparece.
- Um telemóvel cheio volta a enviar o que já tinha enviado. Não perde nem duplica, mas gasta mais rede.
- Um sono começado nos dois telemóveis com mais de 10 minutos de diferença conta duas vezes no total do dia, até um ser apagado.

O ensaio dele entrou como `dados102e.test.js`, e com a app cheia como `dados102e-cheio`. As cenas `cheiaEnvia` e `quaseCheio` falham pelos limites acima e correm-se à mão. Três erros de propósito novos (A49 a A51): 3 de 3 apanhados. Na primeira tentativa os três tinham passado, porque os apontei à cena errada: a cena `juntaCheia` passa mesmo sem estas correções.

### 4o. Depois do décimo segundo tester de dados (instância nova, commit b5ea84c)

No uso normal não encontrou perdas nem duplicados. Encontrou 8 situações limite, todas também na 101: sete corrigidas (ecrã bloqueado, telemóvel sem espaço, registo grande demais para a família) e uma que fica como limite (repor uma cópia horas depois recua o campo que outro telemóvel mudou no mesmo registo). A lista, os ensaios e o que mudei neles estão em `a-tester-dados-12.md`.

### 4p. Depois da verificação independente final (instância nova, commit b5ea84c)

Aprovou com reservas (`a-verificacao-independente-4.md`, sem edições). Não encontrou falhas da app que percam dados, misturem bebés na cópia ou apaguem a conta errada. O que fiz às reservas:

| Reserva | O que mudou |
|---|---|
| Faltava o diagnóstico do servidor real com o código da 102 | Corrido: execução 51007329303, «versão 2, tudo pronto» |
| Enviar um registo às claras não era apanhado por nenhum ensaio | `dados12/e9-grande.js` olha para o corpo do pedido (só identificador, instante e texto cifrado) e `dados12/e11-ultima.js` confirma que nenhuma linha se lê sem a chave. Com o erro B2 do verificador, falha |
| «Fica a última mudança» sem prova | `dados12/e11-ultima.js`, pelas duas ordens de chegada. Com o erro B3 do verificador, falha 2 de 3 |
| O emulador abriu a página da 101, que é a publicada | Só se resolve depois de publicar: a execução a seguir ao deploy fica na tabela do GitHub |
| A privacidade não dizia que o texto ditado fica no telemóvel | Diz, com os números, e o `verificar.py` confere-os com o código |
| Frases desatualizadas neste relatório e no da Parte C | Corrigidas |

### 4q. O que o ensaio ao acaso encontrou no GitHub (commit 2e8781c)

**Uma perda de dados verdadeira, criada pela junção de alterações da própria 102.** No «Verificar tudo» (execução [51015890314](https://github.com/lewaluigi/app-afonso/actions/runs/51015890314)) falhou só o `adversarial7`, na parte em que vários telemóveis mudam os mesmos registos por uma ordem ao acaso. Aqui passava. Não relancei para ver se dava verde: reproduzi-o com um simulador novo (`dados12/e12-simulador.js`), que corre o código verdadeiro da sincronização com 2, 3 e 4 telemóveis e entregas ao acaso.

| Causa | Correção |
|---|---|
| Dois telemóveis que juntavam alterações ao mesmo tempo podiam criar versões diferentes com o mesmo número; um deles julgava que a sua mudança já lá estava e deitava-a fora | O número da versão leva, nas casas decimais, um resumo do conteúdo: versões diferentes têm números diferentes |
| Sem saber qual era a última versão comum, a app decidia à mesma quem tinha mudado o quê | Nesse caso não dá nenhuma mudança por incluída |
| Um valor que já estava noutra versão comum contava como mudança nova | Compara com todas as versões comuns |

Em números, com o mesmo simulador: antes, 118 perdas em 8526 rondas; depois, 0 em 32 500. Erros de propósito, tirando uma correção de cada vez: sem as decimais falham 66 sementes; sem a segunda ou sem a terceira falha a cena fixa de cada uma. A 101 não junta alterações (fica só a última), por isso perde mais do que isto. No live nunca esteve.

### 4r. Depois da quinta verificação independente (instância nova, commit 2e8781c)

Disse «live: ainda não» (`a-verificacao-independente-5.md`, sem edições). Tinha razão, e o ponto 1 era uma perda nova, feita por uma correção minha.

| O que encontrou | O que mudou |
|---|---|
| **Grave:** num telemóvel reposto da cópia automática do Android, os toques no ecrã bloqueado perdiam-se em silêncio (o número do toque repetia-se) | O identificador do toque começa pelo instante e leva uma soma da fila, do número, da hora e do botão. A mesma fila lida duas vezes continua a não duplicar |
| O identificador do registo dizia ao servidor de que telemóvel vinha e que foi feito no ecrã bloqueado | O telemóvel já não se reconhece (a soma muda em cada toque). As letras «lc» no meio ainda dizem que foi um toque no ecrã bloqueado |
| O parágrafo da privacidade sobre o texto não era todo verdade | Reescrito: também o texto escrito, também as frases só corrigidas, a cópia automática do Android, e as frases confirmadas que ficam ao remover um bebé |
| Sem espaço, mudar de língua, «Atualizar» e a demonstração deitavam fora o registo que só estava no ecrã | A app não sai da página e mostra o aviso |
| Apagar um registo grande demais não chegava aos outros telemóveis, e o aviso ficava para sempre | Ao apagar, segue só a marca de apagado |
| Uma mamada em curso podia ser parada com 0 minutos | «Parar» só vale para uma mamada começada antes do toque |
| «Adicionar bebé» recusado por falta de espaço deixava bebés vazios | Verifica o espaço antes |
| 7 dos 20 erros de propósito dele não eram apanhados | Os ensaios dele estão em `dados12/e13-verificacao.js` (14, dos quais 8 falham no código anterior) e o `e9-grande.js` ganhou 3. Repetidos os 7: todos apanhados. O M11 passou numa de quatro corridas, porque a app volta a ler a fila a cada 20 segundos e às vezes chega antes do ensaio |

### 4s. Um telemóvel quase cheio (GitHub, commit 192e45f)

O «Verificar tudo» [51027443994](https://github.com/lewaluigi/app-afonso/actions/runs/51027443994) falhou só no `dados102e-cheio`: uma nota voltou ao valor antigo, em 420 ações com um telemóvel sem espaço. A versão que serve para juntar alterações não cabia no telemóvel, ficava só em memória e perdia-se ao fechar a app. O defeito já existia antes (a semente 8 falha também no `2e8781c`); o ensaio é que só corria as sementes 1 a 6. A app passou a reservar 16 KB para isso, criados a cada sincronização. Sementes 1 a 14: todas certas. O ensaio corre agora 12. Num telemóvel cheio com muitas dezenas de mudanças por enviar, a reserva pode não chegar.

### 4t. Depois da sexta verificação independente (instância nova, commit 192e45f): o motor da junção foi trocado

Aprovou com reservas (`a-verificacao-independente-6.md`), mas ainda conseguiu perder mudanças em quatro cenas raras. Todas tinham a mesma raiz: para saber quem já conhecia o quê, a app guardava listas de versões anteriores, com limites (8 versões, 60 antepassados, 10 minutos, um resumo com 4095 valores). Em vez de mais um remendo, a lista saiu.

**Como é agora.** Cada valor de um registo leva a hora da sua última mudança (`vt`). Ao juntar, fica o mais recente de cada valor. O resultado é o mesmo em qualquer ordem e com qualquer número de telemóveis, e não há limite de tempo sem rede nem de mudanças seguidas. Apagar ou mudar conta sempre como a última ação. Medicamentos, cuidadores e módulos contam um a um. Já não é preciso guardar versões antigas nem a reserva de 16 KB (4s).

| Ponto da verificação | Agora |
|---|---|
| 1. Três telemóveis e uma leitura demorada (novo em 192e45f) | resolvido, ensaio `cego` |
| 2. Oito mudanças seguidas sem rede | resolvido, ensaio `oito` |
| 3. Entrar com o Google sem espaço | a app não sai; ensaio `google` |
| 4. Duas versões com o mesmo número | já não há resumo |
| 5. Janela de 10 minutos | já não há janela |
| 6. A cena «mama» não protegia o «Parar» | ensaio `parar` |
| 7. `espera-site.sh` compara o número da versão | fica assim: cada publicação sobe o número. Só um segundo envio da mesma versão é que não espera |

**Ensaios.** O motor ao calhas do próprio verificador entrou no repositório (`dados12/e14-motor.js`) com dois cenários novos: medicamentos, cuidadores e módulos mudados ao mesmo tempo (`rico`), e horas (`tempos`). Os dois apanharam erros no motor novo antes de ele sair daqui: gravar sem mudar nada contava como mudar tudo, e um cuidador ou medicamento retirado podia voltar. Corrigidos. Depois disso, `rico` com 1501 sementes e `tempos` com 2481: 0 perdas. Outros 17 cenários, com 500 a 1578 sementes cada (22/12/2026, `node e14-motor.js <cenário> 1-4000`): 0 perdas. As cenas na app verdadeira estão em `dados12/e15-campos.js`.

**O que não muda.** Com um telemóvel ainda na 101 ao lado, as mudanças feitas ao mesmo tempo no mesmo registo continuam a perder-se: a 101 envia o registo inteiro. Atualizar os dois no mesmo dia.

**Falha do motor novo apanhada pelos ensaios antigos (22/12, depois do commit 88f7d1c).** As vacinas e os marcos nascem com a app em cada telemóvel e têm hora de mudança 0. O motor deitava fora a lista deles e tratava-os como mudados por inteiro: um telemóvel marcava «Feito», o outro juntava uma nota no mesmo minuto, e o «Feito» perdia-se. O ensaio `dados102c` (`nuncaTocados`) falhou 3 vezes em 3. O simulador não o via porque só usava registos já mexidos. Corrigido em `vtOf` (`cloud.js`). O simulador ganhou dois cenários, `nasce` e `nasce2`: com o código antigo falham 132 de 150 sementes, com o novo 0 em 1200. Nunca chegou a ser publicado.

**Erros de propósito:** 19 no motor novo, 19 apanhados (`python3 docs/relatorios/a-erros-motor.py`, saída em `a-erros-motor-saida.txt`). Os que mexiam no código retirado (A33, A34, A39, A42, A46, A48 a A51) saíram de `a-erros-que-passavam.py`.

### 4u. Depois da sétima verificação independente (instância nova, commit 10246c1)

Aprovou com reservas (`a-verificacao-independente-7.md`, sem edições). O motor da junção trocado depois da sexta tinha uma falha nova, criada por mim:

| Problema | O que fiz |
|---|---|
| 1 (média, nova). Dois telemóveis na 101 mudam o mesmo registo sem rede, atualizam para a 102 e só depois sincronizam: podia ficar a mudança mais antiga (171 em 300 casos forçados) | Corrigido em `cloud.js` (`edMerge`): um registo escrito na 101 não diz a hora de cada valor, por isso vale a última mudança, como na 101. 0 em 300. Ensaio novo e permanente, `dados12/e16-vindos-da-101.js`: 5 das 13 verificações falham no código anterior, as 13 passam agora |
| 2 (baixa, já existia). Repor uma cópia enquanto outro telemóvel tem mudanças por enviar pode desfazer algumas | Não corrigido. Está em «O que não está garantido» |
| 3 (baixa, já existia). Mudar com o telemóvel desligado da família e voltar a entrar: a nota que o outro juntou entretanto perde-se | Não corrigido. Idem |
| 4 (baixa, já existia). Um muda a hora e o outro o intervalo do mesmo medicamento: fica só a última | Não corrigido. Idem |
| 5 dos seus 21 erros de propósito passaram | Nenhum muda o que se vê no uso normal, exceto o J6 (mais de 4 cuidadores). Ficam por cobrir e ditos aqui |

### 5. Dos problemas baixos

- Feitos: o comentário errado do workflow; «nem a app» (a frase da app e a da privacidade dizem agora que o telemóvel que fez a cópia a abre sem pedir a palavra-passe); o 401 ou 403 por chave recusada; o IndexedDB a falhar já não é dito como chave perdida; «Sem contas» passou a «Sem conta obrigatória» nos textos da ficha.
- **Não feitos**, porque a Play Store está parada e são só da ficha: as capturas (a 5 mostra a versão do browser, «cronómetro» na pt-BR), esconder a ligação para o APK na versão da loja, a privacidade nas outras línguas e a localização na app Android.

## Testes

### Testado aqui (este contentor)

| Teste | Resultado | Saída |
|---|---|---|
| `tests/assistente/copia.test.js` | 233/233, exit 0 | `a-testes-saida.txt` |
| `tests/assistente/servidor.test.js` | 199/199, exit 0 | `a-testes-saida.txt` |
| `tests/servidor/esquema.sh` (Postgres 16 local) | 35/35, exit 0 | `a-testes-saida.txt` |
| `tests/play/verificar.py` | 111/111, exit 0 | `a-testes-saida.txt` |
| Os outros 27 testes de `tests/assistente/` e `tests/voz/ponta-a-ponta.test.js` | todos com exit 0 | `a-testes-saida.txt` |
| `dados-live.test.js` contra o live 101 (`6c48a05`) e o live 100 (`15163dd`) | 7/7 e 7/7 | `a-testes-saida.txt` |
| Voz essencial | tudo a zero, exit 0; igual à 101 | `a-voz-essencial.md` |

Uma bateria anterior (sobre o commit `58f7e65`, antes da terceira verificação) teve três testes com exit 1 sem nenhuma verificação falhada: o `sw-apk.test.js` porque eu tinha outro servidor na porta 8794, que esse teste usa; o `app.test.js` e o `lingua-escolha.test.js` com a máquina carregada pela verificação independente a correr ao mesmo tempo, e que passaram sozinhos logo a seguir (33/33 e 17/17, três vezes seguidas o primeiro). Não descobri a causa desses dois. A bateria guardada é a seguinte, sem mais nada a correr, e não teve nenhuma falha. Estes números são os da bateria corrida depois de todas as correções (a saída guardada tem a data e o commit). Antes da primeira verificação independente eram 181, 137, 35 e 83; antes da segunda, 212, 152, 35 e 92; antes da terceira, 222, 175, 35 e 95.

### Testado no GitHub

No ramo de trabalho, antes de publicar. «De propósito» quer dizer que a execução tem de ficar vermelha.

| O quê | Commit | Resultado | Execução |
|---|---|---|---|
| Servidor real (só leitura): «tudo pronto», esquema na versão 2 | `00d78bd` | verde | [51007329303](https://github.com/lewaluigi/app-afonso/actions/runs/51007329303) |
| Verificar tudo | `b5ea84c` | verde | [50996857272](https://github.com/lewaluigi/app-afonso/actions/runs/50996857272) |
| APK de testes no emulador | `b5ea84c` | verde | [50996856409](https://github.com/lewaluigi/app-afonso/actions/runs/50996856409) |
| APK do live no emulador (API 29, 34 e 36) | `b5ea84c` | verde | [50996851969](https://github.com/lewaluigi/app-afonso/actions/runs/50996851969) |
| E1, voltar fecha a app (de propósito) | `b5ea84c` | vermelho, como devia | [50996869166](https://github.com/lewaluigi/app-afonso/actions/runs/50996869166) |
| E6, o emulador nunca arranca (de propósito) | `b5ea84c` | verde, «emulador indisponível» | [50996883912](https://github.com/lewaluigi/app-afonso/actions/runs/50996883912) |
| E7, arranca à segunda e voltar fecha a app (de propósito) | `b5ea84c` | vermelho, como devia | [50996895978](https://github.com/lewaluigi/app-afonso/actions/runs/50996895978) |
| Verificar tudo | `00d78bd` | verde | [51005263073](https://github.com/lewaluigi/app-afonso/actions/runs/51005263073) |
| APK de testes no emulador | `00d78bd` | verde | [51007325280](https://github.com/lewaluigi/app-afonso/actions/runs/51007325280) |
| APK do live no emulador (API 29, 34 e 36) | `00d78bd` | verde | [51007321389](https://github.com/lewaluigi/app-afonso/actions/runs/51007321389) |

### Não testado

- **Apagar uma conta Google real.** Tu também não o testaste. No Postgres local, `gaccount_del()` apaga a linha de uma tabela `auth.users` imitada; no Supabase real depende de o dono da função poder apagar em `auth.users` (é o habitual, mas não o vi acontecer). O início de sessão do Google é imitado nos testes.
- **Num telemóvel real**: nada desta parte. A pasta do Android é o plugin falso.
- **O texto da privacidade** não foi revisto por um jurista.

## Testes que mudaram

1. **`copia.test.js`: 146 → 233.** (222 antes da terceira verificação; depois: na secção H, bebé só com o sexo, só com o comprimento, só com um marco marcado, só com uma nota num marco ainda não alcançado e só com a medicação configurada; secção I nova, a rotação: 7 cópias próprias com data no futuro não apagam a cópia acabada de fazer, ficheiros que não são cópias lidos uma vez só, uma leitura que falha uma vez, e outra pasta com ficheiros de outra chave com os mesmos nomes. Para a leitura que falha, o plugin falso da pasta (`apk-falso.js`) ganhou a opção `readFail`, que faz falhar uma vez a leitura de um ficheiro. 212 antes da segunda verificação; a secção H, com 10 verificações, veio depois: bebé só com o nome e a data, registos sem definições, só o peso, uma consulta do plano marcada como feita, o perfil vazio que adota o identificador, nomes com as mesmas primeiras letras, e a rotação com cópias de outra chave mais recentes, que tem de deixar exatamente 7 próprias e ler cada ficheiro uma vez. A verificação com folga, `>= 3`, passou a exigir 7.) (181 antes da verificação independente; a secção G, com 31 verificações, veio depois: importar JSON pelo campo de ficheiro verdadeiro, gémeos, ficheiros que não dizem de quem são, reposição forçada que só acrescenta, rotação que só apaga as cópias da chave atual.) **Uma preparação antiga mudou:** as cópias velhas que o teste punha na pasta para ver a rotação eram ficheiros `{}`; como a app passou a apagar só cópias feitas com a chave do bebé, o teste põe agora cópias verdadeiras feitas com essa chave. Os resultados esperados (ficam 7, saem as mais antigas) não mudaram. Secção F nova (35 verificações): repor a cópia de outro bebé (nova e antiga), «Não repor», «Repor mesmo assim», o nome que não muda, sem duplicar, o mesmo bebé sem aviso, bebé removido, perfil vazio, IndexedDB a falhar e o aviso em inglês, espanhol e francês. **Corrigi duas vezes a lista de palavras do próprio teste**: para saber se o aviso ficou por traduzir, o teste procurava palavras portuguesas no texto, e eu tinha posto «bebé» e depois «parece», que em espanhol se escrevem da mesma forma. O texto da app estava certo; ficaram palavras que só existem em português («telemóvel», «Repor», «registos», «mudado», «mesmo assim», «Não »). Nenhuma verificação antiga mudou.
2. **`servidor.test.js`: 109 → 199.** (175 antes da terceira verificação; depois: entrar pela ligação (`#j=…`) com o aviso, «Não entrar» e «Entrar mesmo assim», também sem saber quem regista; o aviso com a data; a confirmação que vale uma vez, com uma falha de rede pelo meio; recuperar e «Não entrar» sem deixar o acesso marcado; um acesso que não se abre; tocar nos botões do modo só de leitura e ver o pedido chegar ao servidor; e as folhas novas nas três línguas, com «vous» no francês e «móvil» e «registros» no espanhol. **Corrigi uma vez a lista de palavras do próprio teste**: procurava «Nada guardado» para saber se a folha ficou em português, e em espanhol escreve-se igual; essa palavra deixou de contar em espanhol. 152 antes da segunda verificação; depois: apagar com nome e frase o acesso de outra família não esquece o desta, e o desta esquece; contas comparadas sem contar maiúsculas; as folhas dizem que iniciar sessão cria a conta; «Nada guardado» com o botão de apagar; os botões no modo só de leitura; entrar numa família com aviso, «Não entrar», «Entrar mesmo assim» e um telemóvel vazio que entra sem pergunta; e as traduções destes textos. **Uma preparação antiga mudou:** o caso «apagar o acesso com nome e frase» guardava no servidor imitado um acesso inventado (`QUJD…`), que não se abre; como a app passou a abrir o acesso para ver de que família é, o teste guarda agora um acesso verdadeiro desta família. O resultado esperado, o telemóvel esquece o acesso, não mudou.) (137 antes da verificação; depois: o servidor a falhar com 500, a recusar com 42501 e com a sessão expirada nunca dá «Conta apagada»; outra conta que não a guardada; a confirmação com o email certo e traduzida; `vault_del` a falhar; os botões num telemóvel ligado ao GitHub.)
   - Antes: a resposta certa era `v: 1` com 13 funções, e o teste esperava «Versão 1 (esta app espera a 1)». Depois: `v: 2` com 14 funções e «Versão 2 (esta app espera a 2)», porque o esquema mudou mesmo. Caso novo `esquema1`: um servidor ainda na versão 1 tem de mostrar «Versão 1 (esta app espera a 2)» e «Falta no servidor: gaccount_del».
   - Antes: um 403 sem código tinha de dizer «não deixa a app perguntar a versão» e mandar correr o `schema.sql`. Depois: tem de dizer «recusou a chave da app» e **não** mandar correr o `schema.sql` (o verificador mostrou que uma chave inválida dava o conselho errado). O 401 com o código `42501` (permissão recusada na função) continua como antes. Caso novo `r401chave` (401 «Invalid API key»).
   - Casos novos: apagar a conta Google de ponta a ponta (sem sessão, ida ao Google, volta, confirmação, servidor sem a função, apagada), apagar o acesso com nome e frase (par errado não apaga), os botões sem família e os textos nas outras línguas.
3. **`esquema.sh`: 15 → 35.** (33 já no commit `a06a9d2`, que foi o que correste no servidor; a diferença deste ciclo são só estas 2: todas as funções «security definer» fixam o `search_path`, e nenhuma função da app corre sem «security definer».) Antes esperava `1 13 0` (versão, funções, recusadas); depois `2 14 0`. Casos novos: `gaccount_del` (anon não pode, sem sessão recusa, apaga a conta e o acesso de quem chama e só de quem chama), `gvault_del`, `fam_delete` (chave errada recusada; com a certa saem a família e os registos, a outra família fica), `vault_put/get/del`, `share_put/get/del` e a ligação expirada.
4. **`verificar.py`: 51 → 98.** (95 antes da terceira verificação; depois: a ordem por que os registos chegam ao servidor, a proteção que vale o que vale a frase, e cada frase sobre remover a app diz que a cópia automática do Android fica. 92 antes da segunda verificação; depois: «um a um» só pode aparecer na frase que explica, a cópia diária do GitHub tem de ser dita sem cifra, a linha da cópia do Android em «Como apagar», e as 10 ligações, conferidas com o código.) (83 antes da verificação; depois: nenhum passo do workflow do AAB é condicional nem pode falhar em silêncio, o prazo da ligação para o pediatra é o do código e o do servidor, e as frases novas da privacidade.) Antes: procurava mensagens soltas no workflow, só os limites dos textos, só o tamanho das capturas e palavras soltas na privacidade. Depois: cada verificação do bundle como o comando exato dentro do passo «Check the bundle»; os textos nas 5 línguas, cada um com palavras da sua língua e sem palavras só de outra; nenhuma captura repetida; a privacidade por secções (o que tem de dizer e o que já não pode dizer) e os botões de que fala a existirem na app. Uma verificação antiga mudou: procurava «Cópia de segurança cifrada» com maiúscula, e a página nova escreve «cópia de segurança cifrada» a meio da frase.

## Erros de propósito

Sessenta e cinco, numa cópia, um de cada vez (`a-erros-de-proposito.py`, saída em `a-erros-de-proposito-saida.txt`). V1 a V5 e V8 são os da verificação independente da Parte 5; N1 a N9 os meus da primeira volta; W1 a W9 os que a verificação independente desta parte fez e os meus testes **não** apanhavam; W10 a W13 estragam as correções feitas depois dela; X1 a X9 são os 9 da segunda verificação que os meus testes não apanhavam, e X10 a X14 estragam as correções feitas depois dela; T1 a T17 são os da terceira verificação (o mesmo script dela, adaptado ao código de agora), dos quais 14 não eram apanhados, e U1 a U6 estragam as correções feitas depois dela.

| Erro | O que estraga | Apanhado por |
|---|---|---|
| V1 | o bundle deixa de ser verificado quanto às duas permissões de atualização | `verificar.py` 88/89 |
| V2 | o AAB sobe o minSdk para 26 | `verificar.py` 87/89 |
| V3 | os textos em francês são os de pt-PT | `verificar.py` 86/89 |
| V4 | a captura francesa trocada pela inglesa | `verificar.py` 88/89 |
| V5 | a privacidade deixa de dizer que, com o Google, o servidor guarda o email | `verificar.py` 88/89 |
| V8 | `schema.sql` sem `on delete cascade` nos registos | `esquema.sh` 33/35 |
| N1 | a cópia de outro bebé entra em silêncio | `copia.test.js`, 3 falhas |
| N2 | confirmar troca o nome e a data de nascimento pelos do outro bebé | `copia.test.js` 210/212 (na primeira volta **não** foi apanhado à primeira) |
| N3 | remover um bebé deixa a chave das cópias dele | `copia.test.js`, 2 falhas |
| N4 | uma cópia antiga de outro bebé entra sem aviso | `copia.test.js` |
| N5 | `gaccount_del` apaga o acesso mas deixa a conta (o email) | `esquema.sh` 34/35 |
| N6 | qualquer pessoa pode chamar `gaccount_del` | `esquema.sh` 34/35 |
| N7 | a app diz «Conta apagada» mesmo com o servidor a recusar | `servidor.test.js` |
| N8 | um par nome e frase errado parece apagado | `servidor.test.js` |
| N9 | a privacidade volta a prometer que remover a app apaga tudo | `verificar.py` 88/89 |
| W1 | gémeos: a mesma data de nascimento chega para ser «o mesmo bebé» | `copia.test.js` 209/212 |
| W2 | um ficheiro que não diz de que bebé é entra sem aviso | `copia.test.js`, 2 falhas |
| W3 | o servidor falha (500) e a app diz «Conta apagada» | `servidor.test.js` |
| W4 | `gaccount_del` sem `search_path` fixo | `esquema.sh` 34/35 |
| W5 | a privacidade diz 24 horas para a ligação do pediatra | `verificar.py` 88/89 |
| W6 | a linha «Conta apagada» sai do `lang.js` | `servidor.test.js` 149/152 |
| W7 | o passo «Check the bundle» fica com `if: false` | `verificar.py` 88/89 |
| W8 | a confirmação mostra a conta guardada e não a que foi apagada | `servidor.test.js` 148/152 |
| W9 | `vault_del` a falhar é ignorado: «Acesso apagado» | `servidor.test.js` 151/152 |
| W10 | «Importar JSON» junta o ficheiro de outro bebé sem perguntar | `copia.test.js`, 3 falhas |
| W11 | a reposição forçada troca registos que o bebé já tinha | **não apanhado à primeira** (212/212); depois de reforçado, `copia.test.js` 209/212 |
| W12 | a rotação apaga qualquer ficheiro com o nome das cópias do bebé | `copia.test.js` 211/212 |
| W13 | apagar outra conta faz o telemóvel esquecer a conta guardada | `servidor.test.js` 148/152 |
| X1 | um bebé com nome e data mas sem registos conta como perfil vazio | `copia.test.js` 221/222 |
| X2 | um bebé com registos mas sem definições conta como perfil vazio | `copia.test.js` 220/222 |
| X3 | o perfil vazio deixa de adotar o identificador da cópia | `copia.test.js` 221/222 |
| X4 | «o mesmo bebé» pelas duas primeiras letras do nome | `copia.test.js` 221/222 |
| X5 | contas Google comparadas contando maiúsculas | `servidor.test.js` 174/175 |
| X6 | o aviso «não é a conta guardada» fica por traduzir | `servidor.test.js` 172/175 |
| X7 | a folha de apagar deixa de dizer que iniciar sessão cria a conta | `servidor.test.js` 174/175 |
| X8 | a privacidade volta a dizer que os registos se apagam um a um na app | `verificar.py` 94/95 |
| X9 | a cópia diária no GitHub dita cifrada | `verificar.py` 94/95 |
| X10 | apagar com nome e frase esquece o acesso desta família mesmo sendo de outra | `servidor.test.js` 174/175 |
| X11 | entrar numa família só pergunta com registos com hora | `servidor.test.js`, exit 2, 2 falhas |
| X12 | a rotação conta os ficheiros de outra chave nas 7 | `copia.test.js` 221/222 |
| X13 | um registo alterado (consulta marcada como feita) não conta como dados | `copia.test.js` 221/222 |
| X14 | o modo só de leitura sem os botões de apagar | `servidor.test.js` 174/175 |
| T1 | depois de um «Entrar mesmo assim», o aviso nunca mais volta | `servidor.test.js`, exit 2 |
| T2 | o aviso deixa de dizer a data de nascimento | `servidor.test.js` 197/199 |
| T3 | o sexo deixa de contar como dados | `copia.test.js` 231/232 |
| T4 | o comprimento ao nascer deixa de contar | `copia.test.js` 231/232 |
| T5 | só as consultas alteradas contam (um marco alterado não) | **não apanhado à primeira** (232/232); depois de reforçado, `copia.test.js` 232/233 |
| T6 | um acesso que não se abre conta como desta família | `servidor.test.js` 198/199 |
| T7 | «Nada guardado» sem o botão de apagar a conta | `servidor.test.js` 198/199 |
| T8 | a cópia acabada de fazer pode ser apagada | `copia.test.js` 231/232 |
| T9 | ficheiros que não são cópias lidos de novo em cada cópia | `copia.test.js` 232/233 |
| T10 | a lista de quem é cada ficheiro nunca fica guardada | `copia.test.js` 231/233 |
| T11 | o modo só de leitura sem os botões | `servidor.test.js`, exit 2 |
| T12 | a privacidade deixa de dizer a ordem de chegada | `verificar.py` 97/98 |
| T13 | a privacidade deixa de dizer que a proteção vale o que vale a frase | `verificar.py` 97/98 |
| T14 | remover a app «apaga tudo» | `verificar.py` 97/98 |
| T15 | o francês volta ao «tu» | `servidor.test.js` 198/199 |
| T16 | a frase nova de «Guardar acesso com Google» fica por traduzir | `servidor.test.js` 196/199 |
| T17 | o espanhol volta a «teléfono» | `servidor.test.js` 198/199 |
| U1 | a ligação ou o QR sem o aviso novo | `servidor.test.js`, exit 2 |
| U2 | recuperar marca o acesso como guardado antes de a pessoa decidir | `servidor.test.js` 198/199 |
| U3 | os botões do modo só de leitura aparecem mas não respondem | `servidor.test.js`, exit 2 |
| U4 | uma leitura que falha marca o ficheiro como de outra chave para sempre | `copia.test.js` 231/233 |
| U5 | outra pasta: a lista da pasta antiga continua a contar | **não apanhado à primeira** (233/233); depois de reforçado, `copia.test.js` 232/233 |
| U6 | a medicação configurada não conta como dados | `copia.test.js` 232/233 |

(Os V e os N foram corridos quando o `verificar.py` tinha 89 verificações; passou a 92 logo a seguir, com as últimas frases da privacidade.)

**O W11 escapou à primeira**, como o N2 na volta anterior e pela mesma razão: o teste novo punha no segundo bebé um registo «mais antigo» do que o do ficheiro, mas os registos de exemplo não trazem data de alteração, e por isso o do bebé ganhava de qualquer forma. O teste passou a alterar primeiro dois registos do primeiro bebé (ficam mais recentes no ficheiro e na cópia) e a exigir que os do segundo bebé fiquem exatamente como estavam. A app não mudou.

**O T5 e o U5 escaparam à primeira.** No T5, o meu caso «um marco marcado» punha a data no marco (como a app faz ao marcar), e por isso contava pela regra dos registos com hora; acrescentei um marco com uma nota, ainda não alcançado, que só conta por ter sido alterado. No U5, a pasta nova tinha poucas cópias próprias e nada passava do limite das 7, por isso nada era apagado mesmo com o erro; a pasta nova passou a ter 7 cópias próprias mais recentes. A app não mudou. Os números da tabela, nos T e U, são os da primeira corrida, quando o teste tinha 232 verificações (233 depois do caso do marco); os dois repetidos estão no fim da saída. Os X foram todos apanhados à primeira, já com os testes reforçados por causa da segunda verificação. Em alguns erros o teste acaba com exit 2 em vez de 1: depois das falhas, um passo seguinte do próprio teste rebenta por não encontrar o que esperava. Conta como apanhado (as falhas estão na saída), mas a contagem final não aparece.

## 4v. Fecho da 102: a conta Google e a porta da publicação (22/12)

**T-102a, a causa do `adversarial5` que falhava só às vezes.** A folha «Guardar acesso com Google» pergunta à conta se já guarda um acesso, e «Guardar» pergunta outra vez. As duas perguntas partilhavam a marca «já foi dito». Quando a primeira resposta chegava depois do toque (telemóvel ou servidor lento), o aviso aparecia, mas a segunda pergunta concluía «já foi dito» e gravava por cima do acesso da outra família. Não era um defeito do ensaio.

O que mudou: só conta como lido um aviso que esteve à vista no ecrã pelo menos 0,7 segundos; cada «Guardar» volta a perguntar à conta, já com a chave calculada; um segundo toque enquanto o primeiro não acaba não vale como resposta; o aviso é trazido para o ecrã quando chega; as frases ficam presas durante o envio; um resultado atrasado já não tapa outra folha.

- Ensaio que força a ordem má: falha no código de `fac1f8e` em duas de três ordens, passa no novo.
- 50 vezes seguidas: `bash docs/relatorios/a-adversarial5-50-vezes.sh 50`, saída em `a-adversarial5-50-vezes.txt`: **50 em 50 em `c001428` e outra vez em `4472909`, o commit publicado nos testes (com o ensaio `avisoLido` a mais)**. A primeira deu 48 em 50 (o «Acesso guardado» atrasado tapava a folha aberta entretanto). A segunda, em `f57dba4`, deu 36 em 50, com «Verificar tudo» verde (51083278147): a segunda resposta da conta recomeçava a contagem da leitura (defeito da app, corrigido) e havia ensaios com tempos fixos que falhavam com a máquina carregada (passaram a esperar pela condição).
- Tester independente: `a-tester-102-fecho.md`, sem edições. Tudo corrigido menos A3 (ver «não está garantido») e D2 (aviso a mais depois de uma resposta perdida: é o lado seguro).
- Erros de propósito: `python3 docs/relatorios/a-erros-102-fecho.py`, saídas em `a-erros-102-fecho.txt`. 18 de 20 na primeira volta; 25 de 26 em `c001428` e **36 de 36 em `4472909`**, já com os do verificador. O que escapou (C8, o aviso não vem para o ecrã) mostrou um ensaio brando: com 360 píxeis de altura, o aviso já estava quase todo à vista. Com 240, apanha-o.

- **Oitava verificação independente (`a-verificacao-independente-8.md`, sem edições): reprovou `d997c27`.** «Verificar tudo» estava vermelho (o teste da privacidade procurava o nome antigo de uma variável), e a minha primeira correção tinha uma regressão: com letra grande, o aviso e o botão não cabem juntos no ecrã e «Guardar» nunca gravava. Agora conta o tempo que o aviso esteve à vista, e pode descer-se até ao botão (ensaiado a 390x844 com letra a 150% e 200%, e a 360x300). Também corrigido: o próprio acesso reconhecido depois de reabrir a app, um 401 atrasado que apagava a sessão nova, a frase francesa, e a porta que não via `if: false` nem ações de terceiros.
- **`registo` instável, encontrado no GitHub na mesma execução (51075751383).** O ensaio diz «às 14» e correu às 13:59, por isso a app guardou a hora presente, que é o certo. O ensaio passa a fixar o relógio nos dois casos (15:00 e 13:58). Ao fazê-lo apareceu um defeito da app: se o relógio do telemóvel andasse para trás, a mesma frase dita outra vez usava a leitura antiga (`lgPlanOnce`, em `ledger.js`). Corrigido.

**T-102c, o cabeçalho que tremia (encontrado por uma falha «instável»).** Em `c001428`, «Verificar tudo» (51089106972) falhou no ensaio `app`, que sozinho passava. Repetido 60 vezes com o navegador lento, e a várias horas do dia, não falhou. O que levou à causa foram os tempos das execuções anteriores: 13 a 18 s em geral, 23 a 34 s em cerca de um terço. O ensaio ficava à espera de o ecrã parar, e o ecrã não parava: com o Hoje deslizado entre 29 e 40 píxeis, o cabeçalho encolhia, isso puxava a página para trás do limite, voltava a crescer, e assim sem fim (até 54 mudanças em 1,5 s). É um defeito visível da app, já existente no live. Agora há dois limites, com uma folga que acompanha o tamanho da letra (`app.js`). O ensaio T-102c mede 25 posições, vindo de cima e de baixo, com letra a 100%, 150% e 200%: falha no código antigo a 100% e a 200%, passa no novo. Não consegui repetir aqui a falha exata do GitHub; a ligação entre as duas é a explicação mais provável, não uma prova. O `verificar.js` passa a mostrar a linha do ensaio quando há um tempo esgotado.

**Nona verificação independente (`a-verificacao-independente-9.md`, sem edições): aprovou `143af51` com reservas.** Nenhum caminho substituiu em silêncio o acesso de outra família em 13 tentativas. O que resolvi depois dela, em `4472909`: a contagem da leitura deixou de depender do relógio do telemóvel (se recuasse com o aviso aberto, «Guardar» parava até se reabrir a folha); com letra enorme, o aviso mostra-se a partir do título; e os ensaios voltaram a exigir o que tinham perdido (aviso visto só um instante, segundo plano, página parada, conta trocada a meio, 401 atrasado, folha nova). Estas últimas mudanças não passaram por um verificador independente.

**`dados102-janelas` instável em `143af51` (51101734803).** Com 500 registos escritos em duas janelas ao mesmo tempo, o disco e o servidor tinham todos, mas a segunda janela ainda mostrava 13 a menos. O ensaio media a memória sem esperar pelos avisos entre janelas. Medido com carga (`MEDE=1 node tests/assistente/dados102.test.js janelas`, 8 ao mesmo tempo): 16 em 16 ficam completos em meio segundo. O ensaio espera agora até 30 segundos pelo disco e pelas duas janelas, e falha se algum registo nunca chegar. **Fica por saber:** nesse meio segundo pode faltar no disco até 161 dos 500; se a app for morta nesse instante, com duas janelas a escrever ao mesmo tempo, esses registos podem perder-se.

**Publicação da 102.** Testes: `4472909`, «Verificar tudo» 51108135384, site 51112871789, APK 51112871809 (v196). Live: `81bf9bf`, «Verificar tudo» 51113109067, diagnóstico real 51114350296 (versão 2, tudo pronto), site 51121490613, APK 51121490748 (v122, emulador nas API 23 e 36). **O site publicado não foi visto por mim:** nem o endereço público nem o pacote entregue ao GitHub Pages se abrem a partir desta máquina. O que se sabe é que o trabalho `deploy` acabou bem nesse commit e que `web/extras.js` lá diz `APP_VER = 102`. Os dois APK foram descarregados dos Releases e lidos com `aapt2` e `apksigner`: versão 102 (122 no live, 196 nos testes) e o mesmo certificado de assinatura nos dois. Nada disto foi testado num telemóvel real.

**T-102b, a porta da publicação.** `tools/porta-verificar.js`, chamado por `porta.yml`, corre antes de publicar o site e os APK. Só deixa passar com «Verificar tudo» verde no mesmo commit; na dúvida, recusa. Prova no GitHub, com um erro de propósito em `81d77d0`: «Verificar tudo» 51066069355 vermelho (zona copia), site 51066066476 e APK de testes 51066079165 recusados, com os trabalhos `deploy`, `porta` e `publicar` saltados. O commit seguinte tira o erro.

## Verificação independente

A primeira, que reprovou a parte, em `a-verificacao-independente.md`; a segunda e a terceira, feitas cada uma por um agente novo numa cópia limpa depois das correções, em `a-verificacao-independente-2.md` e `a-verificacao-independente-3.md`. A quarta, no fim das partes A e C, em `a-verificacao-independente-4.md`: aprovou com reservas (secção 4p). A quinta, `a-verificacao-independente-5.md`, só ao que mudou depois: reprovou (secção 4r). A sexta, `a-verificacao-independente-6.md`, ao que mudou depois da quinta: aprovou com reservas (secção 4t). A sétima, `a-verificacao-independente-7.md`: aprovou com reservas (secção 4u). Todas sem edições.

## O que não está garantido

- Duas janelas a escrever ao mesmo tempo e a app morta no meio segundo seguinte: podem perder-se registos (ver 4v, `dados102-janelas`). Com uma só janela, como no APK, cada registo é escrito no próprio momento, por isso não deve acontecer; não foi ensaiado com a app morta a meio.
- Um acesso Google guardado por outro telemóvel no instante entre a última pergunta e o envio é substituído sem aviso: `gvault_put` grava sem comparar. Só se fecha no servidor, com SQL novo.
- Com a família ligada, três casos raros em que uma mudança se perde (sétima verificação): repor uma cópia quando o outro telemóvel ainda tem mudanças por enviar, mudar um registo com o telemóvel desligado da família e voltar a entrar, e dois telemóveis a mudarem campos diferentes do mesmo medicamento.
- Apagar uma conta Google real (ver «Não testado»).
- A app não consegue apagar um acesso com nome e frase sem o nome e a frase: nem quem gere o servidor o encontra.
- Uma captura da ficha trocada por outra imagem diferente das 25 não é apanhada (só as repetidas). As capturas não foram refeitas.
- Cópias feitas antes da 101 por um segundo bebé têm o nome das do primeiro (`bebe-copia-AAAA-…`): aparecem na lista do primeiro bebé e contam para as 7 dele. Ao repor, o aviso de outro bebé aparece; os nomes dos ficheiros antigos não mudam.
- Dois bebés com o mesmo nome e a mesma data de nascimento, em cópias antigas ou em ficheiros exportados, não se distinguem.
- Um ficheiro exportado (JSON) do próprio bebé, importado depois de lhe mudares o nome ou a data, faz aparecer o aviso de «outro bebé»: o ficheiro não leva o identificador do bebé. É um aviso a mais, não uma mistura.
- Num telemóvel em modo só de leitura, quem souber o nome e a frase, ou tiver a conta Google, pode apagar esse acesso do servidor (como em qualquer telemóvel).
- A medicação só conta para o «perfil vazio» quando não é exatamente a Vitamina D de origem: quem só mudou a hora da Vitamina D tem um bebé «com dados»; quem a desligou também.
- **A sincronização antiga por GitHub (na 102) ainda junta dois bebés sem aviso** se colares o código de configuração do repositório de outro bebé, e envia os registos sem cifra para esse repositório (M1 da segunda verificação). Fica resolvido na Parte B (103), que tira a ligação a quem não a usa.
- Importar o ficheiro exportado do próprio bebé quando ele não tem data de nascimento avisa «outro bebé», e «Importar mesmo assim» só acrescenta (as alterações mais recentes do ficheiro aos registos que já cá estão não entram).
- Entrar na família do próprio bebé, num telemóvel onde já puseste o nome, faz aparecer o aviso: é uma folha a mais, não uma mistura.
- `allowBackup`, a chave estrangeira do `gvault` e o que o Supabase guarda nos seus próprios registos (ver «Não corrigido, de propósito»).
