# Verificação independente: quantidade sem nome com um medicamento por perto

## Veredicto
- **d48a11b: REPROVADA.** Os dois exemplos do dono ficam resolvidos, mas há três caminhos em que uma quantidade sem nome ainda é gravada como leite, com um medicamento por confirmar ou acabado de dizer, sem a pergunta «é leite ou medicamento?».
- **47ac0a7: a mudança de CSS está certa e, sozinha, APROVADA. Como commit para publicar: REPROVADA**, porque assenta no d48a11b.
- Nenhum dos três caminhos é novo: acontecem igual na 8fda523. A correção não piorou nada que eu tenha visto; ficou incompleta.
- Doses gravadas sem escolha: 0. Medicamentos perdidos ou gravados sem confirmação: 0.

## O que reprova (corrido nas duas versões)
Em todos: o leite só é gravado depois de «Guardar» ou «sim» na lista de registos, mas nunca aparece a pergunta. Nas 5 línguas.

1. **O tipo de leite já foi dito: a pergunta nunca aparece.** 60 casos em 60.
   - «dei 3 ml de paracetamol, bebeu biberão de fórmula» | «cinco ml» | «sim» | confirmar o medicamento sem dose. Gravou biberão de 5 ml. Devia perguntar.
   - Com o medicamento cancelado antes: «bebeu biberão de fórmula» | «18 ml» | «sim». O «sim» sozinho grava 18 ml de leite.
   - Sem a palavra «fórmula», o mesmo caso pergunta bem.
   - Causa: `qtLoose` (vozacoes.js) sai logo se `r.milk` estiver preenchido. O tipo do biberão conta como nome da quantidade.
2. **Uma quantidade solta troca a do leite que está na lista ao lado do medicamento.** 20 casos em 30 (só as gotas e as onças não trocam).
   - «bebeu 120 de fórmula e dei 3 ml de paracetamol» | «cinco ml» | Guardar. O biberão passa de 120 para 5 ml, com o aviso «Corrigido.», e grava 5. Devia perguntar. O 120 certo perde-se.
   - Igual com «18 ml», «onze», «105», «noventa», «foram 5 ml», e com «bebeu 120 e dei 3 ml de paracetamol» | «fórmula» | «18 ml».
   - Causa: a mesma saída por `r.milk`.
3. **Gotas passam a mililitros de leite.** 10 casos em 10 com o medicamento cancelado; também com ele por confirmar.
   - «dei 3 ml de paracetamol», cancelar, «bebeu o biberão» | «sete gotas» | saltar «Que leite?» | «sim». Gravou biberão de 7 ml.
   - «dei 3 gotas de vitamina D, bebeu biberão» | «sete gotas» | Guardar: 7 ml de leite. «trinta gotas»: 30 ml.
   - Causa: `qtRead` ignora as gotas, por isso `qtLoose` não encontra quantidade e não pergunta. Até 5 a pergunta antiga ainda apanha.

Contagem do ensaio meu (d48a11b): 2061 casos, 160 com leite gravado sem a pergunta, 0 doses sem escolha. Desses 160: 90 são os três caminhos acima; 30 são «bebeu o biberão dezoito ml» de seguida (caso claro); 28 e 12 estão nas notas.

| Parte | Casos | Leite sem pergunta, d48a11b | 8fda523 |
|---|---|---|---|
| Os dois exemplos do dono, 6 ritmos de pausa, com e sem cronómetro | 180 | 0 | 75 |
| Outras frases, quatro ordens, ml, gotas, onças, sem unidade | 720 | 0 | não corrido |
| Por confirmar, confirmado, cancelado, fechar e abrir a app, e «sim» | 720 | 0 | não corrido |
| Calado uma hora, ou dizer outra coisa | 21 | 0 | 0 |
| «bebeu o biberão» e a quantidade depois de uma pausa | 180 | 10 (gotas) | 70 |
| O mesmo, de seguida | 60 | 30 (caso claro) | 30 |
| Quantidade solta com leite e medicamento na lista | 30 | 20 | 20 |
| Tipo de leite dito antes | 60 | 60 | 60 |
| Resposta a «Que leite?» | 30 | 12 (nota) | 12 |
| Vírgula na mesma frase | 60 | 28 (nota) | 30 |

## «bebeu o biberão» e depois «cinco ml»
- Gravação com pausa ou de seguida: a lista mostra biberão de 5 ml e «Guardar» pergunta. Bem.
- Com 18 ml ou mais e **pausa**: pergunta. Bem.
- Com 18 ml, «onze» ou 105 **de seguida** («bebeu o biberão dezoito ml»): grava depois de «Guardar», sem pergunta. Considero caso claro, igual a «bebeu 120».
- Frases separadas com a lista do medicamento aberta: «bebeu o biberão» dá «Não percebi» e «cinco ml» muda a dose no rascunho. Não grava leite, e a dose fica por escolher.
- Frases separadas com o medicamento cancelado: «Guardar» pergunta, exceto nas gotas (ponto 3).

## Notas (não reprovam sozinhas)
- **Segundo exemplo do dono sem mais nada:** «20 ml de lactulose» | «18 ml» com a lista aberta não faz a pergunta. Muda o rascunho de 20 para 18, diz «Corrigido.», e a toma abre sem dose nem botão «Ouvi». Não grava leite nem dose. À letra, «pergunta sempre» não se cumpre. Já era assim.
- **Vírgula, a partir de 16 ml:** «dei 20 ml de lactulose. tirei a fralda, 18 ml» grava 18 ml de leite, porque «tirei» conta como tirar leite (pt, pt-BR, es). «o biberão já está, 18 ml», «larguei o biberão, 18 ml» e «pronto o biberão, dezoito ml» também não perguntam; «acabou o biberão, 18 ml» pergunta. Já era assim. Convém entrar na mesma volta. (Duas das 28, «I pumped, 18 ml», são claras.)
- «18 ml» depois de cancelar o medicamento abre «Que leite?». Responder «fórmula» grava. A pessoa disse que é leite, mas a pergunta parte desse princípio.
- «dei 3 ml» sem nome de medicamento não conta como medicamento por perto: «acabou o biberão» | «cinco ml» grava 5 ml.
- «3 onças», em ml, em resposta a «Quantos ml bebeu?» fica 3 ml e não 89. Antigo, fora da regra.
- «tomou 120» e «tomou 120 de leite» sozinhos não gravaram nada nas minhas frases, nas duas versões. Antigo.

## Frases claras: perguntas a mais
100 frases normais minhas (5 línguas), nas duas versões:
- Sem medicamento por perto: **0 a mais em 100**.
- Com medicamento cancelado, confirmado, na mesma gravação, ou com biberão a contar: **9 a mais em 100** em cada situação, sempre as mesmas: «dei 90 ml», «dei-lhe 100», «she had 100 ml», «took 120 ml», «fed him 90 ml», «finished 110 ml», «le di 90 ml», «il a pris 120 ml», «j'ai donné 90 ml». Nenhuma diz leite nem beber; a regra manda perguntar. Só «fed him 90 ml» me parece excesso.
- «bebeu 120», «5 ml de leite» e «biberão de 90» não perguntam. Não é número que incomode.
- A medida do autor (só li): 0,2 % sem medicamento, 1,3 % com medicamento, em 3028 frases.

## Expectativas mudadas em t107-voz-quanto (lido)
Só o que a regra obriga: «noventa ml» e «noventa» passaram de gravar a perguntar; «450» pergunta primeiro de que é e só depois se é mesmo tanto. Continua a exigir que o medicamento não mude e que nada se grave. Um ponto para o dono: em pt-BR «tomou noventa» passou a perguntar, e «tomou» é lá o verbo normal para a mamadeira.

## Partes corridas (no 47ac0a7, que tem o mesmo código de voz)
Todas a verde: t107-voz-quanto 558/558, t107-voz-confirma 326/326, t107-cronometros 95/95, corrigir 138/138, t107-voz 70/70, ponta-a-ponta 650/650, conversa 50/50, hoje-tempo 39/39, t107-voz-hora 50/50, t107-voz-quantidade 7774/7774. Não corri a bateria toda.

## Erros de propósito (ensaio novo)
| Erro | Resultado |
|---|---|
| Resposta a «Quanto bebeu?» conta sempre como leite | APANHADO, 320 falhas |
| `ledger.js` deixa de guardar as palavras da quantidade | APANHADO, 15 falhas |
| A regra deixa de valer para a bomba («acabou a bomba, 60 ml» grava) | **NÃO APANHADO** (ensaio todo) |
| O botão «Não gravar esta quantidade» da folha «Leite ou medicamento?» grava 5 ml de leite | **NÃO APANHADO** (ensaio todo) |
| Tirar a linha das negações em `qtSaid` | Não conta: não muda nada, outra linha já o trava |

O ensaio novo também não tem nenhum dos três casos que reprovam: precisa deles, da bomba numa só frase e do botão.

## Textos e 108
- Os três textos novos aparecem nas 5 línguas (vistos na app), em português europeu, sem travessões. pt-BR sai da conversão automática e lê-se bem.
- Nada da 108: o diff só toca em voz, textos, ensaios e medidas, mais uma linha de CSS e o seu ensaio no 47ac0a7 (lido).

## 47ac0a7: total de sono a decorrer
24 combinações no browser: 360 e 393 px, letra normal, grande e muito grande, lavanda de dia e de noite, com e sem sono a decorrer.
- Antes, com sono a decorrer: 12,8 px contra 20 px (14,4 contra 22,5; 16 contra 25). Depois: igual aos outros três em tamanho, peso, cor e altura, nas 24. Nada cortado, sem deslizar para o lado.
- Comparei o estilo de todos os elementos visíveis antes e depois em Hoje, Diário (Dia, Relógio, Gráficos), Leite, Mais e «Só ver». Só mudou esse número e a altura da sua caixa. As outras diferenças eram do ensaio: relógio a andar e animação de entrada.
- `.count` só é usado em cinco sítios, e só o do Hoje tem um `span` dentro do número (lido). A folha «Resumo» não usa essa classe; não a abri.
- O pedido fala em «.stl span», mas a causa era `.count span` e `.today4 span`. A correção está no sítio certo.

## Falhas de máquina ou do ensaio
- Uma corrida minha contra a 8fda523 passou o limite de tempo que lhe dei; repeti por partes.
- Na primeira volta do CSS apareceram cores diferentes por causa da transição de tema; repeti sem animações.
