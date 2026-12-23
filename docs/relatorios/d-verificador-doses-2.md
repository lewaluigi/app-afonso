# Verificador das doses, segunda ronda (T-103q)

Código novo: 8e0bafa. Código antigo: 9096195. Só verificação, nada foi corrigido. A primeira ronda está em `d-verificador-doses.md`.

## Veredicto: REPROVADA, por pouco

As regressões da primeira ronda que davam doses erradas em silêncio estão resolvidas, e o resultado global é muito melhor do que em 9096195. Restam quatro grupos de frases em que o novo código estraga o que estava certo, ou piora muito um erro, sem perguntar. Os três primeiros são frases normais. Vêm todos de `vfDose`, em `web-beta/vozfix.js`.

## Regressões que restam, sem aviso sobre a dose

«Ecrã» quer dizer escrito na caixa do início, guardado e lido nos registos.

| # | Frase | 9096195 | 8e0bafa | Línguas |
|---|---|---|---|---|
| 1 | «pesa cinco vírgula dois cinco ml de brufen» (ecrã) | 5,2 kg e 5 ml | **5,25 ml**, sem peso | as cinco |
| 1 | «pesa 7 vírgula 20 e 9 ml de paracetamol» | 7,2 kg e 9 ml | **7,29 ml**, sem peso | as cinco |
| 2 | «at that point 5 ml of calpol», «at this point 5 ml…» (ecrã) | 5 ml | **0.5 ml** | en |
| 3 | «às 10 e meia gotas de vitamina D», «brufen 5 ml às 10 e meia, gotas de vitamina D» (ecrã) | 0,5 gotas (já errada) | **30 gotas** | pt, pt-BR, es |
| 4 | «bebeu ,50 ml e brufen 5 ml», «biberão ,75 ml, brufen 5 ml» | leite 50 ml; 75 ml | leite **0,5 ml; 0,75 ml** | visto em pt |

1. A regra junta algarismos ditos um a um («dois cinco» = 25) e dezenas com «e» («20 e 9» = 29). Depois de «pesa», o primeiro valor é o peso. O ecrã diz «Não percebi: «pesa»», mas mostra a dose 5,25 ml sem dúvida. Com temperatura e altura não acontece, porque o número é maior do que 20.
2. A regra de «point five ml» não vê que «point» é ali uma palavra comum. Com vírgula («at this point, 5 ml») ou «two ml» sai certa.
3. `vfDose` escreve «10:30, gotas» e a leitura da dose apanha os minutos: 30 gotas. A frase não diz quantas gotas, por isso a dose devia ficar vazia. «às 10:30 gotas» e «at half past 10 drops» já davam 30 em 9096195, mas «às 10 e meia gotas» não. É a mais perigosa: passa de meia gota a trinta. Em «brufen 5 ml às 10 e meia, gotas…» perde-se também o Brufen, como antes.
4. Só com 5, 25, 50 e 75, e só quando há um medicamento na frase. A pergunta aparece no medicamento, não no leite.

Efeitos menores, com a dose vazia em vez de errada: «at one point 5 ml of calpol» e «sono das 2 às 3 vírgula 5 ml de brufen» perdem os 5 ml. «xixi às 9 e meia gotas de vitamina D» passa o xixi das 09:00 para a hora atual, com pergunta.

## A pergunta das doses estranhas fala da hora, não da dose

Acima de 15 ml, ou com a vírgula fora do sítio, a app pergunta sempre, como prometido. Mas o que se lê é «Não percebi bem a hora. Foi às 06:52?», sem nada sobre a dose. Vi no ecrã:

- «brufen ,5 ml»: responde-se «Sim, às 06:52» e fica 0,5 ml guardado (antes, 5 ml).
- «às 8 e 30 vírgula 5 ml de brufen»: «Sim, às 20:00» e ficam 30,5 ml.
- «at half past 6 6 ml of calpol»: «Yes, at 06:00» e ficam 30 ml.

A lista seguinte mostra a dose antes de guardar, mas sem dizer que está em dúvida. Quem lê a pergunta confirma a hora e não tem razão para desconfiar da dose. Nestas frases, a dose errada só está avisada no sentido técnico.

## O que ficou resolvido desde a primeira ronda

- Temperatura, peso ou altura ditados «e» dose: certos nas cinco línguas («febre de 38 vírgula 5 e 5 ml» dá 38,5 °C e 5 ml no ecrã).
- «vinte e dois vírgula cinco ml» dá 22,5 e «dix-sept virgule cinq ml» dá 17,5 (ecrã).
- «leite ,90 ml» dá 90; «vitamina D3, 5 ml» e «K2, 5 ml» dão 5 ml; «às 10 e 5, 5 ml» dá 10:05 e 5 ml.
- es «a la una y medio comprimido» dá 0,5 às 13:00.
- en «half a tablet» e «a quarter of a tablet» dão 0.5 e 0.25; «calpol point five ml» dá 0.5.

## Doses erradas sem aviso que já existiam em 9096195

- **«N ml e meio» com a hora ou o dia antes.** «às nove dois ml e meio de brufen» → 2 ml (ecrã); «hoje dois ml e meio», «ce matin deux ml et demi», «last night twelve ml and a half» → perde-se o meio. Em «hoje» e «esta manhã» pode ainda criar um leite de 2 ml. É a mais provável no dia a dia.
- **Decimal por extenso com hora ou dia antes:** quase todos certos agora; falha «…um vírgula zero cinco ml» → 5 ml.
- **Acima de 20 por extenso:** «quarenta e quatro ml e meio de paracetamol» → leite de 44 ml e medicamento sem dose; «vinte e duas gotas e meia» → 22.
- **Correção na mesma frase com «afinal foram»** (en «actually it was», es «al final fueron», fr «finalement c'était», pt-BR «na verdade foram») → fica a primeira dose e a segunda vira leite ou nota. «não», «aliás», «quer dizer» e «desculpa» funcionam.
- «temperatura 37 vírgula 2 às 9 e um vírgula cinco ml de brufen» → 9,5 ml.
- «at 3 and a half ml of calpol» e «gave 1 to 2 and a half ml» → 0.5 ml.
- «mede cinquenta e dois vírgula cinco cinco gotas» → 52,5 gotas (a pergunta dos 15 é só para ml).
- «às 10:30 gotas de vitamina D» → 30 gotas.
- «dei 2 ml de paracetamol 5 gotas de vitamina D e bebeu 90 ml», sem pontuação → só 5 gotas; perde-se o paracetamol.

## Números

Gerador com 26 famílias novas: listas de três registos, dose depois do nome, autocorreções, «afinal foram», bebé e hora no meio, paracetamol e ibuprofeno, hoje e esta noite, peso e dose sem ligação, entre outras. O resultado esperado é calculado fora da app. As famílias procuram falhas: os totais **não** medem a frequência real.

| Comando | Frases | Passaram a certas | Certas que ficaram erradas sem aviso | Certas que ficaram erradas com pergunta |
|---|---|---|---|---|
| `node massa.js 90210 14` | 4244 | 980 | 197 | 6 |
| `node massa.js 555001 12` | 3721 | 852 | 167 | 4 |

- Todas as erradas sem aviso são do grupo 1 (peso ditado e dose). As com pergunta são «brufen ,5 ml».
- Contas de `lgPlan`; as certas que ficaram erradas são as mesmas com `{talk:true}` e com `ledgerParse`.
- Nas outras famílias, 0 regressões. Isto inclui listas de três registos, paracetamol e ibuprofeno na mesma frase, dose depois do nome e autocorreções.
- Os grupos 2, 3 e 4 foram encontrados à mão, não pelo gerador.

Outras execuções:

- `node corpus.js`: 664 frases dos testes do projeto, 0 diferenças entre antigo e novo.
- `node voz.js`: 4664 frases da voz do projeto, 1 diferença, para melhor.
- `node tests/assistente/doses.test.js`: 416/416. Não tem nenhuma frase dos quatro grupos.
- `node mao.js`, `mao2.js`, `mao3.js`, `mao4.js`: cerca de 420 frases à mão, com todas as da primeira ronda.
- `node ecra2.js`: 16 frases pelo ecrã, no código antigo e no novo.

Programas e saídas em `/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/q103w/h/` (pasta temporária, fora do commit).

## O que não testei

- Áudio e microfone reais. A voz foi só texto passado por `lgPlan` com `{talk:true}`. Não sei com que frequência os reconhecedores escrevem «5 vírgula 2» em vez de «5,2»: com «pesa 5,2 5 ml» sai certo.
- A correção escrita ou dita na confirmação («afinal foram 3 ml» depois de ver o registo). Testei-a só na mesma frase.
- Duas frases de leite no ecrã não foram guardadas, porque pedem o tipo de leite; vi a quantidade lida, não o registo.
- O resto dos testes do projeto, Safari, Firefox e o APK.
