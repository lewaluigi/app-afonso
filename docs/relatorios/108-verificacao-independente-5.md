REPROVADA, SHA 23182e9e7aabe4a16d2dfaa78c752302c5510bb0

Os quatro pontos que reprovei ficaram, no essencial, resolvidos. Mas o acerto trouxe um defeito novo: em frases normais, sem perigo nenhum, a app perde biberões, mamadas e fraldas. A a4dbe80 não os perdia nestas frases. O SHA é o do ficheiro `v6/SHA`. Confirmei que na app só mudou `nlu.js`.

## O que corri

- Os casos c1 a c8 outra vez: 4990, na aabb025 (velha) e na 23182e9 (nova).
- 2042 casos novos, nas cinco línguas, escritos e em conversa. Os de perda de registos correram também na a4dbe80.
- Tempo de resposta com textos de 6000 letras.
- O `t108-sinais` da nova dá 701 de 701, e não apanha nada do que se segue.

## O que reprova: registos perdidos (introduzido neste commit)

Quando a frase fala da cara, da boca ou das mãos e, mais à frente, de outra coisa azul, roxa ou cinzenta, a app junta tudo num sinal de perigo. Mostra o 112 sem razão. Ao tocar em registar, tudo o que está pelo meio fica só como texto numa nota. O biberão ou a fralda deixam de existir nos totais e no relatório.

| Frase | Velha e a4dbe80 gravam | 23182e9 grava |
|---|---|---|
| «bebeu 90 ml às 10, limpei-lhe a boca e brincou com o boneco azul» | biberão de 90 ml e nota | só uma nota |
| «bebeu 90 ml às 10, lavei-lhe as mãos e comeu puré roxo às 12» | biberão de 90 ml e sólidos | só uma nota |
| «lavei-lhe as mãos e fez cocó e brincou com o urso azul» | fralda e nota | só uma nota |
| «limpei-lhe a boca e mamou do lado direito e viu o cão cinzento» | mamada | só uma nota |
| «lavei-lhe a cara e fez cocó cinzento às 9» | fralda | só uma nota |
| «washed his face and he had grey poo at 9» | fralda | só uma nota |
| «le lavé la cara e hizo caca gris a las 9» | fralda | só uma nota |
| «il a bu 90 ml à 10h, je lui ai lavé les mains et il a joué avec le chien gris» | biberão de 90 ml e nota | só uma nota |
| «limpei a boca e comeu purê roxo às 12» (pt-BR) | sólidos | só uma nota |

Acontece escrito e em conversa. Em 102 casos feitos para isto, **50 perdem um registo na nova e 2 na a4dbe80**. Em 224 casos do dia a dia, 22 perdem um registo. A lista a confirmar mostra só a nota, por isso quem ler com atenção pode dar por isso, mas a app já não oferece o registo.

**Causa:** `NLU_BODY.far`, em `nlu.js`. O comentário diz que um «e» só passa se continuar o mesmo assunto, mas `NLU_BODY.link` aceita «e», «and», «y» e «et» à vontade, e a seguir passam até três palavras quaisquer («e fez cocó»). A procura devia parar num «e» seguido de verbo ou de outro registo, e na cor que vem depois do nome de outra coisa («cocó cinzento», «boneco azul»).

## Os quatro pontos da primeira ronda

| Ponto | Velha | a4dbe80 | 23182e9 |
|---|---|---|---|
| Palavras pelo meio, escrito (486) | 358 | 328 | **486** |
| Palavras pelo meio, conversa (486) | 156 | 152 | **486** |
| Ataque às regras: «plus», objetos, negações (412) | 294 | 156 | **326** |
| Moleirinha (138) | 40 | 133 | **138** |
| Febre de 39,8 (174) | 0 | 172 | **172** |
| Olhos fechados e mole, nas duas ordens (84) | 44 | 58 | **76** |

- **Francês:** «de plus en plus bleu» volta a mostrar o 112.
- **Nos casos c1 a c8, nenhum perigo verdadeiro que a velha mostrava se perdeu.** Só desapareceram alarmes de objetos («found him in the blue cot», «comprei um casaco azul»).

## Perigos que a velha mostrava e a nova não (nas frases novas)

Restam 43 em 1716 casos de perigo. São frases forçadas, quase todas escritas e sem vírgula. Sozinhas, passavam a notas; se se mexer outra vez em `nlu.js`, vale a pena resolvê-las.

- **Roupa posta, comprada ou lavada, e a cor logo a seguir (29):** «pus-lhe a fralda roxo de frio», «vesti-lhe o body azul da cara», «le puse los calcetines morado de frío», «je lui ai mis ses chaussettes bleu aux lèvres».
- **O bebé comparado com o objeto (8):** «a manta é azul e ele também», «the bottle is blue and he is too», «le biberon est bleu et lui aussi», «ses yeux sont bleus et sa peau aussi».
- **«Não» de susto ou de outro dia (6):** «oh não azul outra vez», «oh no blue again», «ontem não estava azul hoje está», «il n'était pas bleu et maintenant si».

## Sinais com outras palavras pelo meio

Em 600 casos novos, 217 mostram o 112 na velha e 509 na nova. As 91 falhas são quase todas de três tipos, nenhum pior do que na velha: uma hora entre o corpo e a cor («his lips at 10 am were grey», «los labios desde las 9 están morados»), «um bocadinho mais azul» sem verbo, e «ses lèvres après le biberon étaient bleues».

## Alarmes a mais novos

Em 112 frases do dia a dia, sem perigo, com pele, mãos, pés, cara ou boca:

| | Velha | Nova | Novos |
|---|---|---|---|
| Escrito | 35 | 41 | 8 |
| Conversa | 2 | 30 | 28 |

Exemplos: «pintei as unhas de roxo», «sujou as mãos com mirtilos roxos», «a mão segura a roca azul», «his hands are covered in blue paint», «he has soft skin and blue eyes», «il a le visage plein de yaourt violet», «comeu banana mole de olhos fechados às 12». São notas, salvo quando levam registos atrás, como acima.

## Tempo de resposta, 6000 letras em conversa

- **Texto verosímil:** sem diferença que se note. Nas cinco línguas, com e sem pontuação, a primeira leitura demora de 0,4 a 2,0 s na velha e de 0,5 a 2,0 s na nova.
- **Texto muito repetitivo:** a nova pode bloquear. «As mãos dele estão muito muito muito e o pé da boca da cara está muito todo todo», repetido, demora:

| Letras | Velha | Nova |
|---|---|---|
| 300 | 0,6 s | 1,2 s |
| 1000 | 0,5 s | 4,0 s |
| 3000 | 0,6 s | 11,8 s |
| 6000 | 0,9 s | mais de 15 s |

Em inglês é igual. É um texto feito para isso e fica como nota, mas a causa é a mesma expressão `far`. Apertá-la deve resolver os dois.

## Listas em frases sem sinal

Nos casos c1 a c8 não mudou nenhuma lista em que o aviso fosse igual, fora a moleirinha, que passa a nota. A febre à vista não altera registos, e as tomas com 39,8 na mesma frase gravam-se bem depois de confirmadas.

## O que não testei

O relatório do pediatra, como pedido; microfone, voz lida e mãos livres; Android e telemóvel verdadeiro (os tempos são de um computador, num telemóvel serão maiores); emulador e «Verificar tudo»; perguntas ao assistente sobre cores. Num ensaio de tempo, a velha ficou uma vez presa mais de 25 s com um texto de cores; repetido à parte, respondeu em 0,6 s, e não procurei a causa.

Ensaios em `P/v5/verificador/`: `corre6.js`, `corre26.js`, `d1.js`, `d4.js`, `d5.js`, `d6.js` e `perf.js` a `perf4.js`; resultados em `v2/`.
