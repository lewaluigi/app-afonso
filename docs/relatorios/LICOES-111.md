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
