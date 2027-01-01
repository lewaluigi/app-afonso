# Lições da 111

Cada linha: o que falhou, porquê, e a regra que o evita. Quem corrige lê isto antes de começar. Os escritores de frases nunca leem este ficheiro.

| N.º | O que falhou | Porquê | Regra | Ensaio |
|---|---|---|---|---|
| 1 | A pontuação caiu de 96% para 73% de uma vez, sem nenhum erro no ecrã. Já tinha acontecido com `bar is not defined` | Um comentário `//` posto a meio de uma linha engoliu o código que vinha a seguir. O ficheiro continua válido e nada avisa | A meio de uma linha, só `/* */`. Medir logo depois de cada remendo | `t111-comentarios` (encontrou outro igual em `vozfix.js`, de 7 de dezembro) |
| 2 | «biberão de 120 e biberão de 90» ficava só com 90 | Uma leitura nova escolhia o último valor em silêncio | Um valor dito nunca se deita fora: ou é outro registo, ou é uma pergunta | `repetidas` |
| 3 | «3 ml de paracetamol acabou o biberão» punha os 3 ml no biberão | O nome do medicamento foi posto de lado e a dose ficou sem dono | Menos de 15 ml ao pé de um medicamento é dose. Medicamento dito e perdido pelo caminho: a leitura nova não vale | `t107-voz-dose-*` |
| 4 | «borra la última noche» passou a apagar «o último» registo | A frase da pessoa foi trocada por outra ordem, mais geral | Uma ordem com o nome de um registo segue com as palavras da pessoa | `corrigir-guardado` |
| 5 | «bebeu 60 de água» ficou como leite; a nota de um perigo desapareceu ao lado de um biberão | A leitura nova passou por cima da antiga sem ver o que a antiga sabia | O que a leitura nova não sabe resolver fica com a antiga; o que é perigo nunca se arruma como conversa | `percebe`, `perigo-conversa` |
| 6 | «mastigou uma pilha» e «tem uma pilha no nariz» não mostravam o 112, e «comeu uma pilha de massa» mostrava | A lista de verbos só tinha engolir, e a regra nova juntava palavras a 60 letras de distância | Alargar pelo que acontece ao corpo (boca, nariz, ouvido) e correr sempre as frases que não são alarme | `toxicos`, `t111-aprende` |
| 7 | «lembra-me às 18:40» ficava para as 18:00, e «recuérdame» não era ouvido | Um ajudante de padrões trocava «espaço opcional» por «espaço obrigatório», e nenhum padrão dava erro | Testar os ajudantes à parte, com um caso para cada sinal que aceitam. Uma hora leva-se inteira, nunca aos bocados | `t111-lembrar` |
| 8 | O título «está na hora» só estava traduzido na vitamina D | A frase era montada em português e procurada já pronta no dicionário | Um texto com um nome lá dentro traduz-se pela frase com `{a}`, nunca pela frase já montada | `t110-avisos` |

## 9. O leitor novo só entra quando falta uma peça, e só se não perder outra

- **O que falhou.** Nas frases compridas ("a souri, aussi a pris le sein", "jantou sopa há 20 minutos e mudei a fralda"), o leitor por pistas tirava o lugar ao leitor antigo e deitava fora sintomas, consultas, notas e sestas. No ensaio grande (20 000 frases por língua e por nível de ruído) eram perto de 5 % das frases. As 748 frases de trabalho não o mostravam, porque quase todas contam uma coisa só.
- **Porquê.** Contava "há 20 minutos" como quantidade por explicar, chamava conversa a uma nota contada, e comparava só o que faltava ao leitor antigo, nunca o que faltava ao novo.
- **Regra.** Antes de trocar um leitor pelo outro, compara as perdas dos dois lados. Uma correção na escolha dos leitores só fica depois da amostra do ensaio grande, além das frases de trabalho.
- **Ensaio.** `voz-essencial` (registos perdidos e a mais têm de ser zero).

## 10. Uma quantidade de leite nunca é uma dose

- **O que falhou.** "Saqué 100 ml hace media hora, le di paracetamol" dava "100 ml" ao medicamento, porque a pista do leite tirado em espanhol estava mal escrita ("sacue" em vez de "saque").
- **Porquê.** O leitor por pistas dava ao medicamento qualquer quantidade em ml que estivesse na mesma parte da frase, sem limite.
- **Regra.** Acima de 40 ml a quantidade não é do medicamento, seja qual for a língua: a frase volta ao leitor antigo e pergunta-se. Duas medidas diferentes ("5 ml de brufen e depois 5 gotas") nunca se escolhem.
- **Ensaio.** `t111-doses`.

## 11. O que outro leitor pôs de lado de propósito não é uma frase por perceber

- **O que falhou.** "O arroz queimou-se", "comprei fraldas", "ainda não fez cocó hoje", "vai mamar daqui a bocado" davam um registo. Nas 362 frases do dia a dia passaram de 25, no máximo, para 82.
- **Porquê.** O leitor por pistas só entra quando o antigo não encontra nada. Mas nestas frases o antigo não falhou: tinha decidido que não era um registo, e marcou as palavras todas. O novo não olhava para essa marca.
- **Regra.** "Não encontrei nada" e "decidi que não é nada" são respostas diferentes. Um leitor novo respeita sempre a segunda.
- **Ensaio.** `adversarial-voz` e `tester-f1`.

## 12. Uma memória tem de saber tudo o que muda a resposta

- **O que falhou.** "Amanhã dou vitamina D" passou a registar a toma, em vez de perguntar se já foi dada.
- **Porquê.** Para ser mais rápida, a app guardava a última leitura de cada frase. A chave dessa memória tinha a língua e os medicamentos, mas não o interruptor que o leitor das frases futuras desliga por um instante.
- **Regra.** Antes de guardar uma resposta em memória, faz a lista de tudo o que a função lê fora dos argumentos. Se um interruptor ficar de fora, a memória mente.
- **Ensaio.** `corrigir-guardado`.

## 13. O que a app guarda com um nome não se cria outra vez, e o que é novo pede-se com cuidado

- **O que falhou.** Uma função nova com o nome de outra que já existia apagou a leitura de "38 e meio". E, com ficheiros novos e antigos misturados a meio de uma atualização, a página chamava uma função que ainda não existia e a frase perdia-se.
- **Regra.** Procura o nome antes de o usar. Uma função nova chamada noutro ficheiro leva sempre a verificação de que existe.
- **Ensaio.** `misturas-*`.

## 14. Uma medida branda esconde falhas
«Não percebi», com os botões à vista, contava como «pergunta certa». Regra: só é pergunta certa a que mostra o que foi dito e pede o que falta. Ensaio: `avaliar.js`.

## 15. As frases novas não chegam: correr também as antigas da zona, antes e depois
O leitor novo passou nas frases novas e registou «ainda não fez cocó», que a 110 calava. Os corretores só corriam os ensaios da lista. Regra: antes de mudar um leitor, correr na partida e no fim todos os ensaios que tocam nesse ficheiro.

## 16. Um verbo de ordem no infinitivo pode estar a ser contado
«Esqueci-me de pôr o cronómetro» começava a contar. Regra: antes de obedecer, ler o que vem antes (esqueci-me, devia ter, sem) e depois (de 10 minutos). Ensaio: `t111-sentido`.

## 17. `\b` não funciona ao lado de uma letra com acento
`/\bcocó\b/` nunca encontra «cocó às duas». Regra: `(?![a-zà-ÿ])`. Ensaio: `t111-escuta`.

## 18. `git stash` é um só para todas as cópias
Um corretor guardou com `stash` e recebeu o trabalho de outro. Regra: nunca `stash`; para comparar com a base, `git archive` para outra pasta; para guardar, um commit.

## 19. O leitor novo dava como feito o que o antigo calava de propósito
Só se comparava quem percebia mais. Regra: antes de o novo ganhar, tirar da frase o que foi negado, é costume ou é desejo, e ver se o registo ainda se segura. Ensaio: `t111-corpo`.

## 20. Um número repetido nem sempre é sobra
O filtro da conversa apagou «and then 5 drops» porque já havia «5 ml» noutro registo. Regra: só é sobra se não vier depois de «e depois», «mais» ou «outro», não tiver outra unidade e não houver uma dose ao lado.

## 21. Preferir o leitor novo pode apagar o que o antigo tinha certo
«O que saiu da bomba não é mamada» perdeu mamadas ditas na mesma frase. Regra: antes de deitar fora um registo do outro leitor, ver se a frase tem um verbo próprio para ele. Só o `am` 1000 o mostrou.

## 22. Corrigir as frases que se veem não chega às que ninguém viu
Depois da segunda ronda, as frases já lidas davam 93 a 97%, e as da terceira volta, nunca vistas, 84%. Regra: por cada causa, inventar frases ditas de outra maneira nas cinco línguas e corrigir a causa em todas; medir sempre em frases novas.

## 23. Juntar ficheiros de som de várias partes: o índice recomeça
A medida caiu para 3% porque cada parte conta do zero. Regra: ver o alinhamento antes de acreditar num número que cai a pique.

## 24. As frases dos nossos escritores pareciam-se com as que já conhecíamos
Nas nossas, a app dava mais de 90%; em 500 frases de pessoas de fora, 72%. Regra: escritores novos recebem situações, não géneros de frase, e escrevem conversa à volta do assunto, emendas e várias coisas na mesma frase. As seladas v2 e v3, do género antigo, não contam para as duas seladas seguidas.

## 25. Juntar dois corretores estraga frases que passavam por sorte
Uma frase certa graças a um arranjo errado cai quando o outro ramo tira esse arranjo. Regra: medir os seis conjuntos antes e depois de cada junção, e comparar frase a frase, nunca só a percentagem.

## 26. A classe e o nome de um medicamento
«Dei a vitamina e também 3 ml de brufen» gravava 3 ml de vitamina. «Antibiótico dado às duas, amoxicilina 4 ml» dava dois. Regra: com «e» entre os dois, são dois; sem nada entre os dois, é a classe e depois o nome. Ensaio: `seguranca/junta`.

## 27. Um zero dito antes de uma dose está lá por alguma razão
«Zero três ml» era lido como 3 ml, dez vezes mais. Regra: zero seguido de um algarismo e de ml ou mg é decimal, em todas as línguas.

## 28. Uma exceção de alarme vê-se com uma recusa antes
«O arroz está mole» é da comida; «não quis o arroz está mole» é do bebé. Regra: cada exceção na zona dos perigos é ensaiada também com a recusa antes e sem vírgulas.

## 29. Ignorar os acentos junta «e» com «é»
«Dei o xarope e três ml de…» caía na regra de «o xarope é…». Regra: onde o verbo é «é», ver a letra como foi escrita.

## 30. Um atalho de velocidade na zona dos perigos tem de ser provado
Parecia igual e mudava 11 em 27 540 frases. Regra: comparar o antes e o depois em todas as frases dos ensaios; com uma diferença que seja, não entra.
