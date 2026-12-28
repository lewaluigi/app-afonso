# Volta curta: aa5396a72363d5b0172c8b0b62ec8acf7bf90e9d

**APROVADA.** Nenhum dos critérios de reprovação aconteceu. Fica uma nota a decidir (N1): com bomba na lista, uma quantidade grande deixou de abrir a pergunta «leite ou medicamento?».

## O que corri
- 202 conversas nas 5 línguas, iguais no aa5396a e no b6b8aaf (`dq.js`, `dq-m.txt`, `dq-l.txt`). 55 acabam na pergunta; nas outras 147 tentei confirmar a toma sem escolher dose. 0 gravações sem escolha.
- Sequências e casos extra em português, no aa5396a, no b6b8aaf e na 8fda523 (s17, s18, s20).
- Três erros de propósito, com `doses.test.js` e «voltas».
- No código certo: `doses.test.js` 1303/1303 e «voltas» 634 sem falhas.
- Não repeti a zona assistente inteira nem a lista de ações: a entrada mdskip em acoes.txt só a li.

## (a) O leite e a dose: certo
«brufen 100 mg/5 ml e biberão de 120 ml» | «3 ml»: o leite fica 120 e a dose do rascunho 3 ml, nas 5 línguas. O mesmo com «cinco ml» e «sete gotas», e com dois biberões (120 e 60), este só em português. Na folha a dose vem vazia, sem nada escolhido, e «Confirmar toma» sem escolha não grava.
Com «18 ml» e «90 ml» o leite do rascunho muda para esse valor, mas a pergunta abre logo e nada se grava.

## (b) Continuam a perguntar: certo, nas 5 línguas
«20 ml de lactulose» | «18 ml»; «bebeu 120 de fórmula e dei 3 ml de paracetamol» | «cinco ml»; e também «bebeu 120 de fórmula e dei 20 ml de lactulose» | «18 ml».

## (c) Outras listas
- Biberão sem quantidade: «3 ml», «cinco ml» e «18 ml» perguntam. Dito a meio do passo a passo, a pergunta só aparece ao guardar, mas aparece antes de gravar (visto com «3 ml» em português).
- Bomba sem quantidade: «18 ml» pergunta (português).
- Bomba com 80 ml: a bomba nunca muda. «3 ml» é a dose. «18 ml» e «90 ml»: ver N1.
- Dois medicamentos e biberão de 120: «3 ml» e «cinco ml» não mudam nada; «18 ml» pergunta. Igual ao b6b8aaf.

## (d) Erros de propósito
| Erro | doses.test.js | «voltas» |
|---|---|---|
| tirar a linha | apanhado, 2 falhas («3 ml» e «foram 2,5 ml») | não corri |
| tirar «x.ml > 0» | não apanha | não apanha |
| tirar «o._dq» | não apanha | não apanha |

A linha em falta é apanhada; a linha larga demais não. As minhas conversas mostram o efeito das duas:
- sem «x.ml > 0»: «brufen 100 mg/5 ml e tirei leite com a bomba» | «18 ml» deixa de perguntar;
- sem «o._dq»: «brufen 100 mg/5 ml e tirei 80 ml com a bomba» | «3 ml» | «90 ml» deixa de perguntar.
Sugiro juntar estas duas conversas a «voltas».

## Notas, por ordem
**N1. Bomba com quantidade e uma quantidade grande.** «brufen 100 mg/5 ml e tirei 80 ml com a bomba» | «90 ml» (ou «18 ml»), nas 5 línguas.
- Agora: o 90 vai para a dose do Brufen no rascunho, sem perguntar. A lista só diz «dose por confirmar», e a folha não oferece «Ouvi: 90 ml»; o 90 só se lê na frase citada. Se era um biberão de 90, não fica registado e a app não o diz.
- Devia: perguntar, como no b6b8aaf. A regra do dono é que uma quantidade sem nome pergunta sempre.
- Na 8fda523 já era assim. É um recuo só em relação ao b6b8aaf.
- Não reprovo: não se grava leite nem dose errada e a toma pede confirmação. Mas o comentário da linha fala em «small amount» e a condição não limita o valor. Limitar às quantidades pequenas (por exemplo até 15 ml) resolvia, sem tocar no caso do ensaio antigo. Não experimentei essa mudança.

**N2. O «3 ml» também não pergunta.** É o que o ensaio antigo pede, mas é uma exceção à letra da regra do dono. Convém dizer-lho.

**N3. A dose ouvida já não é oferecida.** O comentário diz «still only offered as heard», mas a folha não traz «Ouvi: 3 ml»: diz «A dose não ficou clara. Escreve a que foi dada.» Com «sete gotas», o b6b8aaf oferecia «Ouvi: 7 gotas» e agora não. Igual à 8fda523, e é seguro: só obriga a escrever.
