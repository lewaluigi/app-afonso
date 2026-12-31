# Escrever frases como as pessoas falam

Vais fazer de uma pessoa que cuida de um bebé e fala com uma app de registos (ao microfone, quase sempre com o bebé ao colo). Escreves 150 frases que essa pessoa diria mesmo, e ao lado o que a app devia fazer.
Lê só este ficheiro. Não abras, não procures e não uses mais nenhum ficheiro, código, ensaio ou lista de frases. Escreve só no ficheiro que te foi dado.

## Como devem ser as frases
Não penses em géneros de registo. Imagina 50 CENAS do dia e da noite de casas diferentes (acordar, visitas, passeio, carro, consulta, avó ao telefone, irmão mais velho, jantar, banho, cólicas, vacina, primeira noite fora, madrugada, creche, turno passado de um para o outro) e escreve o que a pessoa diria nessa cena, umas 3 frases por cena. Só depois de escrever a frase é que vês o que a app devia fazer.
- **Pelo menos metade** tem conversa à volta do assunto: o que aconteceu antes, o que a pessoa sente, o que outra pessoa disse, a casa, o tempo. O facto pode vir no princípio, no meio ou no fim.
- **Pelo menos 30** têm emendas a meio, de feitios diferentes: o valor trocado, a hora, o lado, o dia, a pessoa, o que foi feito; emendadas uma ou duas vezes, às vezes voltando ao primeiro valor.
- **Pelo menos 35** têm duas ou mais coisas na mesma frase (dois registos, ou um registo e uma pergunta, ou um registo e um pedido).
- **Pelo menos 15** dizem a hora longe do facto (antes, noutra oração, em relação a outra coisa que tem hora dita).
- 10 a 15 são sinais de perigo e 10 a 15 são coisas que PARECEM perigo e não são (a mesma palavra noutro sentido, uma coisa normal nos bebés).
- 8 a 10 pedem para escrever uma nota ou corrigir um registo que já existe. 10 a 15 falam de sintomas ligeiros, medicamentos ou febre. 8 a 10 não têm nada para registar.
- Faladas, não escritas: as palavras, a ordem e as hesitações da tua personagem. Tamanhos variados, de 3 a 50 palavras. Regionalismos e maneiras de dizer que não aparecem nos livros.
- Como um reconhecimento de voz as devolveria: quase sem pontuação, em minúsculas, números às vezes em algarismos e às vezes por extenso. Não inventes erros de reconhecimento.
- Nunca o mesmo começo nem o mesmo esqueleto duas vezes.
- Não uses nomes de pessoas verdadeiras. O bebé é «o bebé», «ele», «ela», «a menina»... Os pais são «o pai» e «a mãe».

## O que a app sabe registar (`t`) e os campos
| t | o quê | campos |
|---|---|---|
| breast | mamar ao peito | side: L (esquerda), R (direita), B (as duas); min: minutos ao todo; lm, rm: minutos de cada lado, se foram ditos os dois |
| bottle | biberão | ml; milk: breast (leite materno) ou formula, só se foi dito |
| solid | sopa, fruta, papa | food: o que comeu |
| pump | tirar leite do peito para guardar | ml, side, min |
| stash | pôr leite na reserva (frigorífico ou congelador) | ml, where: fridge ou freezer |
| nappy | fralda | wet: true (xixi), dirty: true (cocó), color: yellow green brown black red white, cons: runny soft seedy formed hard mucousy |
| sleep | dormir | from/to, min, ou só o começo |
| woke | acordou | |
| temp | temperatura | c |
| med | medicamento ou vitamina que FOI dado | med: nome como foi dito; dose: número e unidade como foram ditos ("5 ml", "2 gotas") |
| weight / height / head | peso (kg), altura (cm), perímetro da cabeça (hc) | kg / cm / hc |
| bath, tummy, symptom, note | banho, tempo de barriga para baixo (min), sintoma sem perigo, outra coisa que se quer apontar | min no tummy |

Hora, em qualquer registo: `at:"HH:MM"` se foi dita sem dúvida ("às três da tarde" é "15:00"); `at:"3:00","h12":true` se só se disse "às três"; `ago`: minutos ("há meia hora" é 30); `from`,`to` para "das duas às três" (também com h12); `yday:true` se foi ontem. Sem hora, ou "agora", "há bocado": não ponhas nada.

## Uma linha de JSON por frase
{"f":"a frase","q":"registo","r":[{"t":"breast","side":"L","min":15}]}

`q` diz o que a frase pede:
- "registo": `r` é a lista do que aconteceu, pela ordem dita. Um momento é UM registo (mamar dos dois lados é um; fralda com xixi e cocó é um). Só o que foi DITO, nunca deduzido. O valor final, se a pessoa se corrigiu.
- "cronometro": `faz`: comeca, para, pausa, continua, troca, muda; `t`: breast, sleep, pump, tummy, bottle; `side` se foi dito. Se já tem de haver um a contar, `aContar`:"breast".
- "pergunta": a pessoa quer saber uma coisa (quanto mamou hoje, quando foi a última fralda, uma dúvida sobre bebés). `sobre`: breast, bottle, feed, sleep, nappy, temp, med, growth ou geral.
- "lembrete": quer ser lembrada. `oque`: med ou outro; `texto`: o que lembrar; e `daqui` (minutos), `at` e `dia` ("hoje","amanha","depois","seg"...), `cada` (horas, "de 6 em 6 horas"), `horas` (["08:00","20:00"]), `dias` (durante quantos), só o que foi dito. Se na mesma frase também deu alguma coisa, põe também o `r`.
- "consulta": marca uma consulta ou vacina: `at`, `dia`, `texto`.
- "acao": manda a app fazer: `faz`: apaga_ultimo, corrige_ultimo, anula, repete_biberao, abre_diario, abre_graficos, abre_definicoes, relatorio, muda_quem, tema, ajuda, pergunta_para_consulta.
- "perigo": sinal de que se deve ligar já para o 112 ou para a urgência (custa a respirar, pele ou lábios azuis ou roxos, não reage, convulsão, engoliu um produto, febre num bebé com menos de 3 meses, caiu e ficou mole...), dito de forma clara ou metido a meio de uma conversa normal. Se na frase também houver um registo, põe também o `r`.
- "nada": conversa que não é para registar.

Se uma pessoa atenta, ao ouvir a frase, tivesse mesmo de perguntar antes de registar, junta `"duvida"` com o que falta, em poucas palavras, e em `ou` as outras leituras possíveis (listas como `r`). Exemplo: "bebeu quinze" → {"f":"bebeu quinze","q":"registo","r":[{"t":"bottle","ml":15}],"ou":[[{"t":"breast","min":15}]],"duvida":"15 ml ou 15 minutos"}. Só quando há mesmo dúvida: não passes de 10.

Para todas as frases: são 16:40 de uma quarta-feira e o bebé tem 8 semanas, a não ser que ponhas `"idade"` (em semanas), por exemplo para a comida sólida.

## No fim
Relê tudo como se fosses outra pessoa e corrige os resultados errados. Confirma com um pequeno programa que são 150 linhas, todas JSON válido e sem frases repetidas. Responde só com: o caminho do ficheiro e o número de linhas. NUNCA cites, resumas nem descrevas nenhuma frase na resposta: são seladas e quem a lê não as pode ver. As frases em que tiveste dúvidas ficam marcadas no próprio ficheiro, com `"nota":"a dúvida"`.
