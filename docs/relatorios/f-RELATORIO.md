# Tarefa F: voz em português europeu

Versão 105 · dezembro de 2026

## O que piorou (primeiro)

1. **Som sintético com ruído:** as horas erradas sem aviso subiram de 56 para 77, e os registos a mais de 14 para 26, em 1200 gravações. A app aproveita mais palavras de um texto que já vem errado do motor. Os registos perdidos desceram pouco (527 para 517).
2. A resposta aparece um pouco mais tarde numa frase com várias hipóteses, porque a app compara todas. O tempo a mais não foi medido nesta versão final.
3. A lista «Palavras não percebidas» guarda no telemóvel as palavras que a app não usou, sem a frase. É uma informação nova guardada, dita na página de privacidade. Um nome pouco comum pode escapar. A caixa negra só leva a contagem.

## Resultado, em português europeu

Conjunto de 300 frases faladas (`tests/voz/conjuntos/falado-pt.txt`), escritas por um agente que não viu a app: pais e avós, Norte e Sul, diminutivos, hesitações e frases incompletas.

| Medida | Antes (voz da 101) | Depois (105) |
|---|---|---|
| Frases com tudo certo | 115 de 300 (38,3%) | 240 de 300 (80,0%) |
| Palavras de registo por usar | 217 de 1104 (19,7%) | 36 de 1104 (3,3%) |
| Registos perdidos, de 350 | 31 | 5 |
| Registos a mais | 28 | 14 |
| Valores inventados | 1 | 1 |
| Horas erradas sem aviso | 15 | 9 |
| Partes «Não percebi» | 89 | 31 |
| Conversas que deram um registo | 5 de 30 | 0 de 30 |

Medido de novo na versão final: `node tests/voz/falado.js --relatorio docs/relatorios/f-depois-falado.md`.

**Este «depois» é otimista:** as regras foram afinadas a olhar para estas frases. O segundo conjunto, escrito por outro agente para dar um número honesto, só tem a medida de antes (165 de 300 frases com tudo certo, 55,0%). O ficheiro não ficou no repositório e o «depois» não foi medido, por isso não há aqui nenhum número para ele. O mais parecido que existe são as frases novas de cada tester e do verificador (`f-verificador-105-1.md`).

### Do som ao registo

Voz sintética (Piper, pt_PT), com choro, televisão e rua, ouvida pelo Vosk português. 1200 gravações. O modelo do Vosk é brasileiro e pequeno: ouve certas 32,6% das palavras (45,7% sem ruído). É isto que limita o resultado, não as regras da app.

| Medida | Antes | Depois |
|---|---|---|
| Frases com tudo certo | 11,0% | 11,7% |
| Registos perdidos, de 1400 | 527 | 517 |
| Registos a mais | 14 | 26 |
| Valores inventados | 0 | 0 |
| Horas erradas sem aviso | 56 | 77 |

**Isto não diz como corre no Pixel**, que usa outro motor (o do Android), bem melhor em português europeu.

### Vosk ou Whisper: os mesmos sons

Pedido do dono: comparar o Vosk da app com o Whisper (whisper.cpp 1.9.6), só para medir. O Whisper não está na app e nenhum som saiu para outro serviço. Correu no GitHub ([51306818111](https://github.com/lewaluigi/app-afonso/actions/runs/51306818111)); tabelas completas, por tipo de ruído, em `f-vosk-whisper.md`.

| 1200 gravações | Vosk (o da app) | Whisper base | Whisper small | small comprimido (q5_1) |
|---|---|---|---|---|
| Palavras certas | 30,8% | 32,7% | **45,6%** | 45,1% |
| Registos encontrados, de 1400 | 825 | 1012 | **1065** | 1043 |
| Frases com tudo certo | **12,6%** | 4,9% | 10,4% | 9,7% |
| Registos a mais | **17** | 18 | 29 | 24 |
| Horas erradas sem aviso | **56** | 58 | 80 | 69 |
| Valores inventados | 1 | 0 | 1 | 0 |
| Texto inventado em 30 sons sem voz | 0 | 0 | 2 | 0 |
| Segundos por gravação, na mesma máquina | **1,5** | 1,8 | 5,5 | 7,2 |
| Memória | **265 MB** | 284 MB | 751 MB | 468 MB |
| Tamanho do modelo no disco | **54 MB** | 148 MB | 488 MB | 190 MB |

O `large-v3-turbo` serviu só de referência, em 400 das gravações: 63,2% de palavras certas e 23,3% de frases com tudo certo, contra 31,3% e 16,0% do Vosk nas mesmas. Leva 29 segundos por gravação, ocupa 1,6 GB e escreveu texto nos 30 sons em que ninguém fala (nenhum deu um registo).

**Conclusão: nem o base nem o small são claramente melhores, e não proponho a descarga opcional.**

- **O small tem uma vantagem real:** perde menos registos (335 em vez de 575). A maior diferença é com choro de bebé: encontra 89 de 107, e o Vosk 54.
- **Mas troca registos perdidos por registos errados.** Acerta menos frases por inteiro, traz mais registos a mais e mais 24 horas erradas sem aviso. Um registo errado sem aviso é pior do que um que falta, porque ninguém dá por ele.
- **Custa muito mais:** nove vezes o tamanho, quase três vezes a memória e três vezes e meia o tempo.
- **O base** ouve quase o mesmo que o Vosk e acerta menos de metade das frases por inteiro.

**O que esta medição não diz:**

- A voz é sintética e difícil: mesmo sem ruído, o modelo grande só acerta 70,5% das palavras. Os números servem para comparar os modelos entre si, não para dizer como a app ouve uma pessoa.
- A app foi afinada para os erros do Vosk e recebe dele 5 hipóteses. O Whisper deu só uma. Isso favorece o Vosk nas frases certas.
- O tempo é o de um servidor do GitHub, não o de um telemóvel.

**O que faria mudar de ideias:** 50 a 100 frases ditas por pessoas de cá, gravadas com autorização e guardadas só no telemóvel, ouvidas pelos dois num Pixel 6 Pro. O small teria de acertar mais frases por inteiro sem mais horas erradas, responder em poucos segundos e não fechar a app por falta de memória. Falta também medir a bateria e o aquecimento. Nada disto está provado.

### Várias hipóteses do motor

Bateria sintética, em português. Os erros de cada hipótese são independentes; num motor real aparecem juntos, por isso o ganho real é menor.

| Caso | Só a primeira | Antes | Depois |
|---|---|---|---|
| A hipótese certa está na lista | 62,5% | 69,9% | 89,2% |
| Nenhuma está toda certa | 44,6% | 37,8% | 76,7% |

### Conversas longas

5000 ações pedidas por língua, com `node tests/voz/conversas.js --n 5000 --linguas <língua>`. Todos os invariantes cumpridos nas cinco.

### pt
- pt: 30 registos perdidos em 33791 ações (0,09%)
- pt: 34 registos a mais em 33791 ações (0,10%)
- pt: 4 valores inventados em 33791 ações (0,01%)
- pt: 126 valores trocados sem destaque em 33791 ações (0,37%)
- pt: 235 horas erradas sem amarelo em 33791 ações (0,70%)
### pt-BR
- pt-BR: 49 registos perdidos em 33984 ações (0,14%)
- pt-BR: 49 registos a mais em 33984 ações (0,14%)
- pt-BR: 3 valores inventados em 33984 ações (0,01%)
- pt-BR: 231 valores trocados sem destaque em 33984 ações (0,68%)
- pt-BR: 240 horas erradas sem amarelo em 33984 ações (0,71%)
### en
- en: 19 registos perdidos em 33796 ações (0,06%)
- en: 88 registos a mais em 33796 ações (0,26%)
- en: 2 valores inventados em 33796 ações (0,01%)
- en: 188 valores trocados sem destaque em 33796 ações (0,56%)
- en: 256 horas erradas sem amarelo em 33796 ações (0,76%)
### es
- es: 43 registos perdidos em 33689 ações (0,13%)
- es: 43 registos a mais em 33689 ações (0,13%)
- es: 3 valores inventados em 33689 ações (0,01%)
- es: 155 valores trocados sem destaque em 33689 ações (0,46%)
- es: 217 horas erradas sem amarelo em 33689 ações (0,64%)
### fr
- fr: 122 registos perdidos em 34269 ações (0,36%)
- fr: 47 registos a mais em 34269 ações (0,14%)
- fr: 5 valores inventados em 34269 ações (0,01%)
- fr: 224 valores trocados sem destaque em 34269 ações (0,65%)
- fr: 285 horas erradas sem amarelo em 34269 ações (0,83%)


### As outras línguas

OUTRAS

## O que mudou

- **Fala de casa** (`web-beta/falado.js`): contrações («tá», «prá»), diminutivos, termómetro lido em voz alta, «três menos dez», a mesma ação a várias horas, o que ficou no biberão, e o que é só mencionado («vomitou o biberão», «ainda não mamou») deixa de dar um registo.
- **Vocabulário** de pt-PT mais completo, também nas dicas ao reconhecimento.
- **Várias hipóteses**: fica o que a maioria ouviu. Um registo que só uma hipótese diz não entra. O que foi trocado fica a um toque.
- **Som parecido**: vogais reduzidas, s/x/ch, lh/nh, b/v e consoantes mudas.
- **Mais › Ajuda › «Palavras não percebidas»**: por frequência, com «Copiar». A lista que trouxeres vira testes em `tests/voz/conjuntos/reais.txt`.
- Uma queda ou uma pancada na cabeça fica como nota, mesmo com «temos de ir às urgências» antes. Na 101 «ele bateu com a cabeça» não dava nada.
- **Travão novo:** as frases que já saem certas ficam numa lista (`falado-pt-certas.json`) e não podem voltar atrás (parte `falado-pt` da verificação).
- **Três frases saíram do travão ao juntar a 104, e continuam contadas como erradas:** «soro no nariz, estava cheio de ranhoca» (a 104 guarda o soro como nota, porque não é uma dose), «papinha de inhame ao almoço, lambeu a colher» e «a fralda da noite vinha com cocó e a roupa toda suja» (a 104 pergunta a hora quando só se disse «ao almoço» ou «da noite»). O resultado esperado não foi mudado. O registo não se perde em nenhuma das três.

Defeito antigo corrigido: «mamada 10 minutos à 1» perdia a mamada.

## Erros de propósito

Trinta e seis (`f-erros-de-proposito.py`, saída em `f-erros-de-proposito-saida.txt`). Na primeira volta escaparam quatro; juntei três frases às regressões e corrigi um erro de propósito que a própria app já impedia (a CSP não deixava sair o pedido). Na última ronda escaparam mais dois: juntei três frases e um teste que procura a marca interna da app nas notas.

## O que os testers encontraram

Cada tester de voz escreveu as frases dele antes de correr a app e sem ver o código. A percentagem é a da primeira vez que a app viu essas frases.

| Tester | Frases certas à primeira | A 101 nas mesmas frases | O que veio dali |
|---|---|---|---|
| 1 | 100 de 150 (66,7%) | não medido | Vocabulário e conversa que dava registos |
| 2 | 153 de 210 (72,9%) | 89 (42,4%) | Horas a dobrar, «quando acordou», aparelhos |
| 3 | 146 de 200 (73,0%) | 94 (47,0%) | O defeito descrito a seguir |
| 4 | 132 de 200 (66,0%) | 72 (36,0%) | Minutos das horas em algarismos, registos calados, nomes na lista |
| 5 | 146 de 200 (73,0%) | 93 (46,5%) | Registos calados, creme que se come, sobras, horas com ponto |
| 6 | 153 de 200 (76,5%) | 100 (50,0%) | Remédio dito com o conselho da médica e mama calada, duas ações numa frase, vida das pessoas nas «Palavras não percebidas» |

**O pior que encontraram era meu.** Para a conversa não dar registos, a 105 calava partes da frase. O tester 3 mostrou que também calava registos verdadeiros, sem aviso, que a 101 apanhava: «tomei a temperatura ao menino trinta e oito e meio», «tomou brufen não tomou paracetamol», «o pai teve de lhe dar brufen às três». Mudei a regra de base: uma parte com uma medida ou com algo feito ao bebé nunca é calada. Se for mal lida, vê-se no ecrã e corrige-se. Comparei depois as 943 frases em português dos conjuntos, uma a uma, com a 101: o que a 105 deixa de registar é conversa, ou um registo que a 101 repetia.

**O tester 4 encontrou mais três defeitos meus, que a 101 não tinha:**

- «mamou às 15:30 e às 17:40» ficava às 15:00 e às 17:00, sem destaque. Só acontecia com a hora em algarismos.
- «estive com a bomba vinte minutos», «tenho a menina a mamar» e «a papa foi às seis» desapareciam, porque começam como a conversa de quem fala.
- A lista de nomes que protege as «Palavras não percebidas» estava partida em letras: «matilde» ou «leonor» podiam ficar guardadas no telemóvel e ir no texto copiado.

Estão corrigidos. Além das regras, há agora uma rede: quando a app deixa de fora uma parte que fala do bebé e tem hora ou quantidade, essa parte aparece em «Não percebi» em vez de desaparecer. Depois de corrigida, a app acerta 166 das 200 frases dele (83,0%), número já afinado a olhar para elas.

O mesmo tester apontou palavras que só existiam na lista para servir frases de um teste («massajador», «soutien», «borracha do…»). Saíram, e ficaram regras gerais.

**Um teste meu era fraco:** a lista das frases que já saem certas aceitava frases com a hora errada. Passou a exigir tudo certo.

**O tester 5 disse que não punha a 105 no live como estava** (`f-tester-voz-5.md`). A 105 acertava mais do que a 101 em tudo o que ele mediu: nas frases simples 143 de 150 contra 128, e nas 2100 montadas por tabela 1881 contra 1643. Mas ainda fazia pior do que a 101 em alguns casos, e isso pesa mais:

- calava registos ditos ao lado de conversa («esqueci-me de lhe dar o ferro e dei às três», «está com três quilos e oitocentas gramas»);
- «creme de legumes» ficava como pomada;
- «sobraram 30» podia descontar de um biberão sem destaque. Agora fica a amarelo, para confirmar;
- «13.40» perdia os minutos.

Estão corrigidos, com ensaios próprios em `adversarial-voz.test.js` (parte 1d). A app acerta agora 170 das 200 frases dele, número já afinado a olhar para elas.

**O tester 6 disse «sim, com reservas»** (`f-tester-voz-6.md`): 153 de 200 frases certas à primeira (76,5%), contra 100 (50,0%) na 101. Conversa que deu um registo inventado: 5 de 51, contra 20. As duas reservas dele eram registos calados: o remédio dito na mesma frase que o conselho da médica, e a mama quando a frase começava por outra coisa. Estão corrigidas, com ensaios de outras frases em `adversarial-voz.test.js` (parte 1e). Mudou também:

- duas ações numa frase só («dois biberões, um à uma de 120 e outro às três de 100», «60 e depois mais 40»);
- a hora a que o pai ou a mãe acordou passa para o que fizeram ao bebé;
- «vou mudar a fralda porque fez cocó» deixou de ser tomada por uma pergunta;
- as «Palavras não percebidas» já não guardam nada de uma frase com palavra-passe, morada ou apelido, nem o que a pessoa diz de si («tenho…», «estou…»).

A app acerta agora 181 das 200 frases dele, número já afinado a olhar para elas.

**A crítica do tester 5 que continua a valer:** parte das regras são listas de palavras (animais, família, comidas, objetos). Uma palavra que não esteja na lista pode dar um registo a mais, que se vê no ecrã e se apaga. É por isso que cada tester novo, com frases que a app nunca viu, fica à volta de 70%, e não nos 80 ou 90% dos conjuntos já afinados.

Dois testers não concordam num ponto: para um, beber água não é um registo; para outro, chá é uma nota. Ficou assim: água sem quantidade, no meio de outra coisa, não se regista; água com quantidade, água dita sozinha e chá ficam como nota.

## Testado onde

- Localmente: tudo o que está acima.
- No GitHub: ver a execução de «Verificar tudo» indicada em `docs/HANDOVER.md`, secção 6.
- **Não testado num telemóvel real.**

## Ensaios cuja resposta esperada mudou na junção com a 104, e porquê

| Ensaio | Antes | Agora | Razão |
|---|---|---|---|
| `percebe`, «Fralda com xixi a um quarto para as doze» | 12:00, com pergunta | 11:45 | Um quarto para as doze é 11:45. A 104 perguntava por não saber |
| `percebe` (pt-BR), «Troquei a fralda e estava sequinha» | fralda sem nada | fralda, com a nota «Seca» | É o mesmo que «estava seca», que já se esperava assim |
| `pixel-94`, ponto 1 | «a pele toda vermelha» em «Não percebi» | sintoma com o texto dito | A app passou a perceber. O ensaio de «o que não se percebe fica à vista» usa agora outra frase |

## A primeira frase

As regras do português falado demoravam cerca de 1,7 s a ficar prontas, na primeira frase. Num sinal de alarme não pode ser. O alarme responde agora antes delas, e elas preparam-se aos bocados quando a app abre.
