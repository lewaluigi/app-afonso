# Verificação independente, segunda volta: quantidade sem nome com um medicamento por perto

## Veredicto
**b6b8aaf93356acf4a643e2e1ec2654b5aa4da3bc: APROVADA**, com tudo o que leva desde a 8fda523 (d48a11b, 47ac0a7, 26be4ee, 16565ea, ef99524, 1584928, f3bbf12, 83f50b0 e 61cbd3a).

Nos meus casos finais não encontrei registos perdidos, biberões que ninguém disse criados por esta correção, leite sem a pergunta que a regra manda, nem dose gravada sem escolha. Os commits intermédios, um a um, ficam reprovados: ver a tabela em baixo.

## O que foi corrido, e em que commit
A bateria longa correu no 83f50b0. Daí até ao b6b8aaf o código da app só mudou em R.deny, usado apenas em qtOwn (diferença lida). No b6b8aaf repeti os casos do qtOwn.

| O quê | Commit | Resultado |
|---|---|---|
| Ensaio inteiro, 2061 casos | 83f50b0 | dose sem escolha 0; leite sem pergunta 32, todos com o leite nomeado |
| 100 frases claras, 5 situações | 83f50b0 | 0 perguntas a mais sem medicamento, 9 em 100 com medicamento |
| Erros de propósito, 15 | 83f50b0 | ver secção própria |
| Conversas novas (lista, assistente, onças, gotas, mãos livres) | 83f50b0 e b6b8aaf | certas, com as notas em baixo |
| Casos do qtOwn: biberão dito ou nascido da quantidade | b6b8aaf | certos nas 5 línguas |
| Botão da quantidade | 1584928 | não pergunta |
| Quantidade corrigida à mão | 83f50b0 | não pergunta |
| Textos novos nas 5 línguas, em ml e em onças | 16565ea | certos; lang.js não mudou desde o 26be4ee |
| t107-voz-quantidade, casos «voltas» e «caminhos» | b6b8aaf | 849 verificações, 0 falhas |

Os 32 casos sem pergunta são «bebeu o biberão» seguido de «18 ml» (30) e «I pumped, 18 ml» (2). As próprias palavras dizem que é leite.

**Corrido pelo coordenador; eu só li as saídas:**
- Partes vizinhas no 83f50b0: 14 de 15 verdes, incluindo ponta-a-ponta 650, corrigir 138, t107-voz-quanto 558 e t107-voz-confirma 326.
- A outra, quantidade-3, falhava em 15 verificações, todas da linha de «caminhos» de que falo em baixo. No 61cbd3a deu 1945 sem falhas.
- Perguntas a mais em 3028 frases, no código do 1584928: livre 6 (0,2%), com biberão a contar 6 (0,2%), com medicamento dito antes 46 (1,5%).

## O que reprovou pelo caminho e ficou corrigido
| Commit | Exemplo | O que fazia |
|---|---|---|
| 26be4ee | «bebeu 120 e dei 3 ml de paracetamol», «Que leite?», «cinco ml», «Não gravar» | perdia o biberão de 120 |
| 16565ea | «tirei a fralda, 40 ml»; «dei 40 ml antes do leite» | gravava leite sem perguntar |
| ef99524 | app em onças: «bebeu biberão», «uma onça» ou «two and a half» | gravava leite sem perguntar; já vinha da 8fda523 |
| 1584928 | «bebeu biberão», «5 ml», «Não gravar» ou «Paracetamol» | perdia o biberão dito sem quantidade |
| f3bbf12 | «bebeu 5 ml», «Paracetamol»; «não quis o biberão. cinco ml» | deixava um biberão vazio que ninguém disse |
| f3bbf12 | «bebeu biberão às nove e bebeu biberão às onze, 5 ml» | perdia o das onze |
| 83f50b0 | «não acabou o biberão, 5 ml» | perdia o biberão |
| 61cbd3a | «he didn't want the bottle today, 5 ml» | deixava um biberão vazio |

## Perguntas a mais
Só com um medicamento dito há pouco: «dei 90 ml», «dei-lhe 100», «she had 100 ml», «took 120 ml», «fed him 90 ml», «finished 110 ml», «le di 90 ml», «il a pris 120 ml», «j'ai donné 90 ml». São as mesmas 9 da primeira volta. Nenhuma diz leite nem biberão, por isso a regra do dono manda perguntar.

«5 ml de leite», «biberão de 90» e «bebeu 120» gravam como antes. «o biberão foi de 90», dito sobre a lista, não pergunta; «o biberão foi de 18» pergunta.

## Erros de propósito
Foram 15, um de cada vez, numa cópia, desfeitos no fim.
- **Apanhados pelos ensaios da app: 11**, incluindo os dois que passaram na primeira volta: a bomba fora da regra e o botão «Não gravar esta quantidade» a gravar leite.
- **Não apanhados por eles, mas apanhados pelas minhas conversas: 2.** Vale a pena juntar um caso de cada:
  - tirar a contagem do «1» sozinho em qtOf: app em onças, «bebeu biberão, 1» grava sem perguntar;
  - tirar _qu de qtLoose: app em onças, «two and a half» grava sem perguntar.
- **Não apanhados e sem efeito visto no que se grava: 2:** não repor o texto da dose anterior em qtList, e tirar a marca _own (a marca _ml0 faz o mesmo trabalho).

## Alterações a ensaios que já existiam
**t107-voz-quanto.test.js (mudou no d48a11b).**
- Mudou por decisão do dono: «noventa ml» e «noventa», com um medicamento por confirmar na mesma folha, gravavam logo 90 e agora têm de perguntar. O mesmo para «quatrocentos e cinquenta» e «não, noventa». Ficou mais exigente.
- **Uma linha afrouxa.** No ciclo de C.q («cinco ml», «a vitamina D foram 90 ml»), exigia-se o campo da quantidade aberto e o aviso (r.campo && r.aviso). Agora aceita-se isso ou a pergunta «é leite ou…» (PERG). Continua a exigir que nada se grave e que o medicamento não mude. Não esconde nenhum erro que eu tenha visto.
- **Em pt-BR, «tomou noventa» saiu das frases que gravam logo** e passou para as que perguntam; entrou «bebeu noventa» no lugar. É uma pergunta a mais numa frase comum no Brasil. «Tomou» também se diz de um remédio, por isso parece certo, mas é o dono que decide.

**Linha de «caminhos» em t107-voz-quantidade.test.js (nasceu no d48a11b).** Concordo com a mudança. Em «dei 3 ml de paracetamol e bebeu biberão», «5 ml», «paracetamol», o biberão foi dito à parte. A linha antiga pedia que se perdesse. Uma só toma e o biberão sem quantidade é o que deve ficar.

## Notas, não reprovam
1. App em onças: a metade perde-se. «one and a half ml» é ouvido como 1 onça e a folha do medicamento mostra «Ouvi: 29,6 ml». Só grava se a pessoa escolher, mas o número mostrado está errado. O mesmo engano na quantidade já acontecia na 8fda523. É a nota que eu trataria primeiro.
2. App em onças: a pergunta mostra ml («88,7 ml») e não onças.
3. O leitor grava um biberão vazio em «no bottle today», «he hasn't had a bottle today» e «recusou o biberão», mesmo sem quantidade nem medicamento. Não corri estas na 8fda523. «bebeu o paracetamol, 5 ml» e «o biberão está na cozinha» também dão um biberão vazio, e essas já na 8fda523.
4. «saqué el pañal» e «j'ai tiré la couche» dão uma extração vazia. Com «saqué el pañal, 40 ml» vi a mesma extração vazia na 8fda523. É do leitor, não desta correção.
5. «the milk is for later, 40 ml» e «I pumped the tyre, 40 ml» gravam leite sem perguntar. Falam de leite ou de bomba pelo nome, e a 8fda523 fazia igual.
6. Só com medicamentos na lista (dois), ou com a bomba, ou com dois biberões, «18 ml» dá «Não sei qual registo corrigir». Nada se grava nem se perde.
7. Em mãos livres, «leite» dito à pergunta não chega a responder. Nada se grava; é preciso tocar.
8. Com a pergunta «Que leite?» aberta, o ecrã continua a mostrar «120 ml» depois de «cinco ml». Visto no 26be4ee; não voltei a olhar para o ecrã.
9. Depois de «Foi leite» numa quantidade e de recusar outra a seguir, a primeira volta a ser perguntada.

## Limites
- Tudo em navegador simulado, com texto no lugar da voz. Nada corrido num telemóvel nem no emulador.
- Não encontrei pedidos de rede novos no código acrescentado. A memória de 10 minutos do medicamento fica só no telemóvel (qtMed). Isto foi lido, não corrido.
- O CSS do 47ac0a7 foi verificado na primeira volta (24 combinações certas). O app.css não mudou desde então.

Saídas nesta pasta: ensaio-v107q-j.txt, claras-v107q-j.json, corre7.txt e corre8.txt (erros de propósito), v2-l.txt a v9-l.txt (qtOwn), s7 a s16 com o fim -v107q-j.txt.
