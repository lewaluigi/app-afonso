REPROVADA

# Verificação independente da rede de segurança dos medicamentos (commit 8c4060d, comparado com f72eac4)

O que está bem: em 1428 passagens com frases sobre medicamentos (476 frases, caixa de texto, voz e conversa contínua, cinco línguas) nenhuma toma foi gravada sem passar pela confirmação. As 220 frases sem medicamento deixaram exatamente os mesmos registos que f72eac4. Os dados abrem nas duas versões sem perdas.

O que reprova: seis defeitos graves, todos vistos no ecrã ou no diário.

## Defeitos graves

### G1. Tomas perdidas sem aviso quando a frase conta uma toma e faz uma pergunta
- Frase exata: «dei ben-u-ron há 2 horas posso dar brufen?»
- Passos: escrever na caixa de baixo e tocar em Enter. Abre «Perguntar», com uma resposta. Nem «Falaste de Ben-u-ron, mas não ficou nenhuma toma» nem botão para registar. O diário fica vazio (img/def-pergunta-pt-nova.png). Neste caso a resposta mostrada foi, ainda por cima, sobre quanto dorme um bebé (já era assim em f72eac4).
- O aviso só aparece se a frase tiver vírgula, «e», quantidade ou hora do relógio. A voz não escreve vírgulas.
- Outras vistas: «dei brufen de manhã posso dar ben-u-ron agora?», «dei brufen duas vezes seguidas é perigoso?», «ele tomou dipirona de manhã posso dar de novo?», «I gave too much calpol what do I do?», «he had calpol an hour ago when can he have more?», «le di apiretal hace 2 horas puedo darle dalsy?», «j'ai donné trop de doliprane que faire ?».
- Contagem: de 35 frases (25 perguntas e 3 longas do G2 sem aviso, 7 com aviso), 28 perdidas sem aviso, em texto e em voz curta. Na conversa contínua a confirmação aparece.
- f72eac4: também não gravava nem avisava. Não é regressão, mas falha o pedido 3 e o critério «zero tomas perdidas sem aviso».

### G2. Frase longa com sinais de alarme: a toma desaparece sem aviso
- Frase exata (337 letras; a caixa aceita 600): «ele está com muita febre, 39,8, não para de chorar, está muito prostrado e com dificuldade em respirar desde ontem à noite, a avó disse para irmos ao hospital mas o pai acha que não é preciso, eu estou preocupada porque ele também não quer mamar e está com a pele às manchas e muito mole ao colo, entretanto dei-lhe 5 ml de brufen às 14h»
- Passos: escrever na caixa e Enter. Aparece «Ligar 112», e a frase mostrada acaba em «muito mole ao colo, ent». Nenhum aviso de medicamento, nenhum registo (img/def-longa-pt-nova.png). O mesmo em es e fr.
- Causa: `lgSubmit` manda só as primeiras 300 letras para «Perguntar» (`askOpen(text.slice(0, 300))`) e o aviso lê o texto já cortado.
- f72eac4: igual (sem registo nem aviso).

### G3. «Guardar sem dose» está escondido e não se consegue tocar
- Frase exata: «dei a vitamina D às 9h» (também «dei brufen às 14h» e todas as de dose vazia).
- Passos: Enter, Guardar. Na confirmação só se veem «Não foi dada» e «Confirmar toma». O botão «Guardar sem dose» existe na página mas fica por baixo dessa barra fixa: 2 pixels tocáveis em 26. Descer a folha não o destapa. Medido em 390x844, 390x740, 412x915 e 360x640 (sem-dose.js); o clique do Playwright falha durante 30 segundos com «savebar mdbar intercepts pointer events».
- «Confirmar toma» com a dose vazia responde «Escolhe ou escreve a dose, ou toca em «Guardar sem dose»», um botão que ninguém vê.
- Consequência: quem não sabe a dose, ou só dá «a vitamina», é obrigado a inventar uma ou a desistir.
- f72eac4: gravava a toma sem dose com um toque em Guardar. Regressão.
- Os testes do repositório não o apanham porque usam `elemento.click()`, que ignora o que está por cima (rede-robo.js, linhas 27 e 38).

### G4. A app escreve um nome de vitamina que ninguém disse
- Frase exata em francês, com as definições de origem: «donné la vitamine à 9h». A confirmação aparece com «Vitamine E» em letra grande e é isso que fica no diário (img/def-vitamine-fr-nova.png). f72eac4 gravava «Vitamine». Regressão. Com «Vitamine D» no diário também escreve «Vitamine E».
- Em pt, pt-BR e es, com as definições de origem: «dei a vitamina às 9h» → confirma-se «Vitamina D» e logo a seguir a app pergunta «Falaste de Vitamina A, mas não ficou nenhuma toma. Queres registar?». Se a pessoa aceitar fica uma segunda toma falsa. Sem medicação nas definições, o nome escrito e gravado é «Vitamina A» («le di la vitamina a las 9» também). «dei vitamina e mudou a fralda» dá «Vitamina E».
- f72eac4: «Vitamina D» com as definições de origem, «Vitamina» sem elas, sem perguntas a mais.
- Causa: a expressão `(?:vit|vitaminas?)(?: ?[a-ek]...)` toma por letra da vitamina a palavra seguinte («a vitamina às», «e») e a última letra de «vitamine».

### G5. Hora errada em 12 horas já escrita na confirmação
- Frase exata: «he is blue and not breathing well, gave 5 ml of calpol at 2pm». Passos: Enter, «Log the dose». A confirmação traz 02:00 AM (img/hora2-en.png). Em português: «está roxo e não respira, dei brufen às 2 da tarde» → 02:00.
- Acontece sempre que se entra por «Registar toma»: «gave zorbaxil at 2pm» → 02:00, «temp 39.5 and gave advil at 3pm» → 03:00, «tomou amoxicilina cinco ml às 2 da tarde» → 02:00, «le di dalsy a las 2 de la tarde» → 02:00. «ontem» e «ayer» são ignorados (fica hoje às 14:00) e «há 2 horas» fica agora.
- Só há a linha «Confirma também a hora». Com um Calpol das 14:00 já no diário, a repetida não é detetada e ficam dois: 14:00 e 02:00 (hora2.js), o que falha também o pedido 4.
- f72eac4: não tinha este caminho (não gravava nem escrevia hora nenhuma).

### G6. Mãos livres: a toma é gravada depois de a pessoa fechar a folha
- Frase exata: «dei 5 ml de brufen às 14h», com mãos livres ligadas.
- Passos: a app lê «Brufen, 5 ml, às 14:00. Confirmas?» e fica a ouvir. A pessoa toca fora da folha ou carrega em recuar. Aparece «Nada foi guardado. A toma de Brufen não ficou registada.» O microfone continua ligado; se ouvir um «sim» (dito a outra pessoa) a toma é gravada com a folha fechada (img/maos-livres-gravou.png, maos.js; reconhecimento imitado).
- f72eac4: na mesma sequência não gravou nada. Regressão.
- Causa: `mdHands` só confirma se `#mddose` existe, e a folha fechada mantém o conteúdo na página.

## Defeitos menores
1. Dose escrita apesar de a frase dizer que não foi dada, ou que não foi essa: «esqueci-me de dar 5 ml de brufen às 14h», «recusou os 5 ml de brufen», «ia dar 5 ml de brufen», «forgot to give 5 ml of calpol», «gave less than 5 ml of calpol», «le di menos de 5 ml de apiretal», «donné moins de 5 ml de doliprane», «dei 5 ml de brufen a dobrar». 21 frases em texto e conversa. A confirmação aparece sempre e a frase está por baixo. As palavras não são as do pedido 2 («não», «aliás», «engano»), por isso não as conto como graves, mas são negações no sentido.
2. Por voz curta, a pergunta antiga propõe um só valor em frases com dois: «dei 2 a 3 ml de brufen» → «Foi 3 ml?», «dei 50 ml de ben-u-ron» → «Foi 50 ml?», «le di 0'5 ml de apiretal» → «¿Fue 5 ml?» (dez vezes mais). Um toque em «Sim» leva essa dose já escrita para a confirmação.
3. «É a mesma» e «Não foi dada» são seguidas de «Falta uma toma? Não percebi «dei 5 ml de brufen às 14h»...». A pessoa já respondeu e a app volta a oferecer o registo. O mesmo ao tirar a linha com ×.
4. Mudar o nome na confirmação (Brufen para Paracetamol) faz a app perguntar outra vez pelo Brufen. Corrigir a falar «foram 3 ml» faz aparecer «Parece haver mais uma toma nesta frase».
5. Frases ditas com «não», mesmo «ainda não dei a vitamina D hoje», abrem «Confirma a toma», com «Confirmar toma» como botão principal. Em f72eac4 gravavam-se com nomes como «Não vitamina D hoje», por isso está melhor do que estava.
6. «pas encore donné la vitamine D» → «Vitamine E» (mesma causa do G4).
7. Texto a 200%: ao abrir vê-se só o nome e o botão «Confirmar toma»; dose e hora estão abaixo e é preciso descer. Pode-se confirmar sem as ver.
8. O atalho «vitamina» do ecrã inicial (`?a=vitd`) gravava com um toque; agora abre a confirmação com a dose vazia e, por causa do G3, obriga a escrever uma dose. Mostra como frase original só «vitamina».
9. Hora lida sem tarde/manhã também na linha «Na frase há outra hora: 02:00» para «at 2pm».

## Avisos sem razão (c)
220 frases sem medicamento, cada uma em texto, voz e conversa (660 passagens nas duas versões):
- registos diferentes de f72eac4: 0; ecrã final e separador diferentes: 0.
- com aviso ou confirmação sem razão: 11 frases (5,0%). Em 8 não havia nada em f72eac4: «comeu uma colher de iogurte» (e feijão, cucharada de yogur, cuillère de yaourt), «levou a vacina hoje de manhã», «tomou vacina hoje de manhã», «tomou sol 10 minutos», «tomó el sol 10 minutos». Nas outras 3 («nota: comprar gotas para a máquina», «gotas de xixi na fralda», «a few drops of pee in the diaper») f72eac4 já gravava uma medicação falsa em silêncio; agora pergunta.
- «dei a vitamina às 9h» (G4) não entra nesta conta, por ser medicamento, mas traz um aviso falso todos os dias.

## Contagens e comandos
Todos correm nesta pasta com `export NODE_PATH=/opt/node-tools/node_modules`, relógio fixo (22/12/2026, 15:30, hora de Lisboa). O robô (robo.js) escreve na caixa e carrega nos botões da página; nas listas grandes o toque é `elemento.click()`, por isso o G3 só apareceu com os toques reais do Playwright.

| O quê | Comando | Resultado |
|---|---|---|
| 155 frases com medicamento, escritas antes de abrir o código (pt 34, pt-BR 30, en 31, es 30, fr 30), 3 modos | `node a-med.js` | 465 passagens; gravadas sem confirmação 0; perdidas sem aviso 0; dose escrita indevida em 2 frases de supositório, que são certas («un supositorio»), e em 5 passagens de voz do defeito menor 2 (50 a 80 ml, depois de responder «Sim») |
| As mesmas em f72eac4 | `V=velha node a-med.js` | gravava sem confirmação própria em 355 passagens |
| 185 frases de doses difíceis | `node a2.js '' ./frases2.js` | 555 passagens; sem confirmação 0; perdidas 0; dose escrita indevida em 21 frases em texto e conversa (menor 1), mais as de voz (menor 2) |
| 101 frases vagas, com alarme ou longas | `node a2.js '' ./frases3.js` | 303 passagens; perdidas 0 |
| 35 frases com toma e pergunta, e longas | `node a2.js '' ./frases4.js` | 105 passagens; 28 frases perdidas sem aviso (G1 e G2) |
| 19 frases perto da meia-noite, relógio às 23:55, 00:00 e 00:10 | `node a2.js <hora> ./frases-meia.js` | dias e horas certos; sem gravações escondidas |
| 220 frases sem medicamento, contra f72eac4 | `node c-sem.js` | 660 passagens, 0 registos diferentes, 11 frases com aviso |
| Caminhos com toques reais | `node b-caminhos.js nova` | ver abaixo |
| Mãos livres com a folha fechada | `node maos.js` | G6 |
| Hora escrita depois de um aviso | `node hora.js`, `node hora2.js` | G5 |
| Vitaminas | `node vit.js`, `node vit2.js` | G4 |
| Dados nas duas versões | `node d-dados.js` | 46 registos nova → velha e velha → nova: iguais ao abrir, 0 perdidos no regresso, sem campos novos |
| Imagens | `node g-img.js`, `python3 junta.py` | img/; sem texto cortado nem para fora do ecrã em pt, en, es, fr, claro e escuro, 100% e 200%, exceto G3 e menor 7. A faixa preta vazia nas montagens é do meu robô |

**Caminhos vistos sem gravação escondida:** caixa de texto, microfone imitado com conversa contínua, voz curta, «Perguntar» com «Ver e confirmar», aviso depois do 112, corrigir a falar a dose ou o nome, «Corrigir o texto» e voltar a ler, formulário da linha, parte por perceber transformada em medicação, atalho da vitamina, dois toques rápidos e sete toques no mesmo sítio, dois medicamentos, duas tomas iguais na mesma frase, voltar atrás e mudar a hora (pede outra vez), recuar do Android e tocar fora (sem mãos livres), Anular, mudar de língua e recarregar, Gemini Nano imitado (`e-nano.js`). Os botões de ligar ficam primeiro. Não vi nenhum texto a dizer que uma dose é segura nem a sugerir uma dose fora da frase, salvo o menor 2. A mesma toma é detetada até 30 minutos, também com nomes mal escritos (`gemeas.js`).

**Testes do repositório** (`node tools/verificar.js --zona <zona> --trabalhos 2`):
- assistente: 9 de 9 partes, TUDO CERTO (rede 575/575, doses 888/888).
- voz: 15 de 16 partes acabaram e passaram (ponta-a-ponta 650/650). voz-essencial: não corrido até ao fim.
- dados: não corrido. Parado a pedido do coordenador; só vale a prova da minha linha «Dados».

**Erros de propósito meus** (`mutar.js`, `mut.sh`, saída em mut-resumo.txt), com a base limpa antes (575/575), contra tests/assistente/rede.test.js:
- Apanhados (7 de 14): m1 sem a porta, m2 sem «aliás» e «engano», m3 repetida, m4 sem aviso depois dos conselhos, m10 hora no futuro, m11 fechar sem avisar, m14 duas quantidades.
- Passaram (7 de 14): m5 dois medicamentos não esvaziam a dose, m6 limite de 150 ml, m7 hora mudada para cima de outra toma, m8 correção falada não esvazia, m9 dose mudada depois de confirmada, m12 atalho da vitamina grava logo, m13 passar pelo formulário dá a dose por certa.
- Destes 7, m5, m7, m8, m9 e m12 passaram também em doses, corrigir e app (mut2.txt). m13 passou em doses; em corrigir e app não foi corrido até ao fim. m6 não está nesse segundo ensaio; com 20 ml o resultado não mudou.
- Vi mudança real no ecrã com m5 («dei ben-u-ron 3 ml e ele tomou zyrtec às 10h» traz 3 ml escrito), m7 (grava a repetida sem perguntar) e m8 («às 13h» deixa 5 ml escrito). Faltam testes para estes três e para o m12, e para G1 a G6.

## Comparação com d-RELATORIO.md, lido no fim
- «Perdidas sem aviso: 0» nos cinco conjuntos: a zona assistente dá esse resultado aqui também, mas nas minhas frases há 28 perdidas.
- «Avisa sem razão em 1,1%» das frases normais: nas minhas foram 5,0% (11 em 220). São frases diferentes; não prova que o número deles esteja errado.
- O relatório cita `d-erros-103t.txt` como saída dos erros de propósito. Esse ficheiro não está no commit.
- O erro R4 do autor (dois medicamentos) é o meu m5: aqui passa sem ser apanhado, 575/575.

## O que não testei
- Telemóvel real, APK, microfone, voz e Gemini Nano verdadeiros: tudo em Chromium com imitações.
- Mudar mesmo de bebé com a confirmação aberta (a folha tapa o botão), sincronização entre dois telemóveis, cópias de segurança e importação.
- Zona dados do repositório e voz-essencial (acima), e as baterias de `--tudo`.
- A leitura da confirmação por leitores de ecrã.
