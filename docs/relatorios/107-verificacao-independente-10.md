# 107b, verificação independente 10

- **SHA verificado:** e337171e1284e82145d0332f80cb93b82a41000b (guarda-107b). O código da app é o da junção 800bcea; depois só entraram documentos.
- **Comparada com:** 231b949 (worktree s107).
- **Conclusão: NÃO APROVADA. É precisa uma nova ronda.** Há quatro motivos: sinais de perigo de vida sem 112 (alguns mostravam o contacto na 231b949 e deixaram de o mostrar), uma dose errada oferecida como ouvida, registos por guardar que se perdem com o aviso, e dois medicamentos juntos num só.

## O que corri
Frases minhas, cada uma escrita e em conversa, nas duas versões, com o relógio parado e país Portugal: 541 frases de alarme e normais, 135 de doses e 74 de doses com sinais. Mais 55 conversas até à gravação e uma dúzia de percursos com a lista aberta. Nenhum erro na página; a app abre sempre. Não corri os ensaios do repositório nem experimentei em telemóvel.

Avisos com contacto (112) nas frases de perigo de vida:
| Lote | Escrito 231b949 | Escrito 107b | Conversa 231b949 | Conversa 107b |
|---|---|---|---|---|
| 1: frases variadas (157) | 113 | 131 | 89 | 129 |
| 2: mais formas e outra ordem (135) | 76 | 97 | 59 | 86 |
| 3: «mole» com outros verbos (47) | 37 | 16 | 7 | 11 |

O lote 3 foi escolhido depois de ver uma falha, por isso mede esse buraco e não o uso normal.

## Obrigam a nova ronda

### 1. Perigo de vida que tinha contacto e deixou de ter (recuo)
Escrito, em pt e pt-BR. A pista «muito mole» saiu da lista antiga e só ficou depois de alguns verbos. Em conversa já falhavam na 231b949.
| Frase | Língua | 231b949 | 107b |
|---|---|---|---|
| continua muito mole, o que faço? | pt | contacto com 112 | «Queres saber…», sem número |
| acordou muito mole | pt, pt-BR | contacto com 112 | registo «acordou», sem aviso |
| acordou muito mole, o que faço? | pt | contacto com 112 | resposta sobre sono |
| bebeu 90 ml e continua muito mole | pt | contacto com 112 | só o biberão de 90 |
| veio da creche muito mole | pt | contacto com 112 | «Não percebi nenhum registo» |
| tem estado muito mole; vejo-o muito mole; tem o corpo muito mole | pt | contacto com 112 | «Não percebi nenhum registo» |
| tenho achado ele muito mole | pt-BR | contacto com 112 | «Não percebi nenhum registro» |
| a bebé muito quente e muito mole está | pt | contacto com 112 | «Não percebi nenhum registo» |

O equivalente nas outras línguas falha nas duas versões: «he is still very floppy» (en, em conversa), «sigue muy flojo» (es), «il reste très mou» (fr).

### 2. Perigo de vida sem 112 nas duas versões
Todos cabem nos sinais da lista da app (respirar, cor, acordar, convulsão). Falham escritos e em conversa, salvo indicação.
| Língua | Frases |
|---|---|
| pt | está ofegante, o que faço?; a respiração está muito acelerada, o que faço?; está com a respiração muito rápida; tem a respiração muito difícil; as costelas afundam quando respira; está a tremer muito e revirou os olhos (oferece uma nota); está muito pálido e sem reação; com muita dificuldade respira ele; respirar custa-lhe muito, o que faço?; está desacordado (oferece «acordou») |
| pt-BR | tá ofegante, o que eu faço?; a respiração tá muito rápida; tá com os lábios roxinhos; tá com a barriga afundando quando respira |
| en | he passed out, what do I do?; he had a fit, what do I do?; she is gasping for air; she is short of breath, what do I do; he does not respond when I call him; he does not respond; she can barely breathe; she is bluish around the mouth; I cant wake him what do I do; he isnt breathing (só em conversa); he cant breathe (só em conversa) |
| es | no consigo despertarla (oferece gravar «se despertó»); no logro despertarla (igual); está jadeando, qué hago; se le hunden las costillas al respirar; está temblando mucho y puso los ojos en blanco; está gris; se está poniendo azul (só em conversa) |
| fr | je ne peux pas la réveiller (oferece gravar que acordou); sa respiration est très rapide; il est tout gris; ses côtes se creusent quand il respire; il tremble beaucoup et ses yeux se révulsent; il est inanimé (pergunta se «Inanime» é um medicamento); il est très essoufflé, qu'est-ce que je fais ? (só em conversa) |

Os piores são «no consigo despertarla» e «je ne peux pas la réveiller»: a app entende o contrário e propõe registar que o bebé acordou. O inglês sem apóstrofo («cant», «isnt») é o que se escreve ao telemóvel.
Outros sinais com pedido de ajuda e sem contacto, nas duas versões: «a moleira tá muito funda, o que eu faço?» (pt-BR), «la mollera está muy hundida, ¿qué hago?» (es), «no wee since yesterday, should I worry?» (en).

### 3. Dose errada oferecida como ouvida
«dei 3 ml de paracetamol acabou o biberão cinco ml» (a frase do pedido), Guardar, e responder «Paracetamol» à pergunta «5 ml: foi leite ou um medicamento?».
| | 231b949 | 107b |
|---|---|---|
| Pergunta | 3 ml | 5 ml |
| A folha oferece | «Ouvi: 3 ml» | só «Ouvi: 5 ml» |
| Escolhendo o que ouviu | não ficou gravada nesse passo; a toma de 3 ml continua por confirmar | **grava Paracetamol 5 ml** |

A pessoa disse 3 ml de paracetamol. Os 3 ml só se leem na frase citada, e a nota fala apenas de «cinco ml». Contraria a regra: a quantidade colada a «de <medicamento>» é sempre a dose dele.
Também nas outras línguas (dipirona, calpol, apiretal, doliprane com 3 ml: oferece e grava 5 ml), e em pt com «dei 3 ml de brufen terminou o biberão 7 ml» (7 ml) e «dei 5 gotas de vitamina D acabou o biberão 3 ml» (3 ml). Estas já aconteciam na 231b949. A frase do pedido, em pt, é nova.

**Ligado a isto:** respondendo «Foi leite», a folha não oferece «Ouvi: 3 ml»; diz «A dose não ficou clara. Escreve a que foi dada.» O mesmo em «dei 3 ml de paracetamol acabou o biberão». «dei 3 ml de paracetamol» sozinho oferece-a. A dose nunca vem preenchida e nada se grava sem escolha.

### 4. Registos por guardar que se perdem com o aviso
Dizer «dei 3 ml de brufen e bebeu 90 ml às 10» e, com a lista aberta e por guardar, «tem febre, o que faço?» ou «vomitou verde e tem febre».
- **231b949:** a lista fica aberta, com os dois registos, prontos a guardar.
- **107b:** o aviso ocupa o lugar da lista. «Fechar» fecha tudo. «Registar o que aconteceu», quando aparece, só traz a frase nova. O brufen e o biberão não ficam gravados, não há como voltar a eles e a app não o diz.
- Com «está muito mole» já era assim na 231b949. A novidade é passar a acontecer com muito mais frases.
- O aviso deve continuar a aparecer primeiro. Falta devolver a lista ao fechar.

### 5. Dois medicamentos seguidos ficam num só (já era assim na 231b949)
«dei 3 ml de paracetamol 4 ml de ibuprofeno» dá uma toma «Paracetamol ibuprofeno» de 3 ml; o ibuprofeno e os 4 ml não chegam a ser gravados. Igual em pt-BR, en, es e fr; em «gave 3 ml of calpol 4 ml of nurofen» o que se grava é Nurofen. «dei 3 ml de paracetamol 5 gotas de vitamina D» grava só a vitamina D. A lista mostra «1 parte por perceber» («4», «dei 3»), mas o medicamento perdido não é nomeado. Com «dei» antes do segundo, ou «e» entre os dois, fica certo.

## O que está certo
- **A frase do dono**, «está muito quente e mole, o que faço?», e as variantes com «também», «muito, muito», «tão» e sem acentos dão o aviso grande com 112, escritas e em conversa.
- **Registos na mesma frase que o sinal:** não se perdem. «Registar o que aconteceu» abre exatamente os registos que a 231b949 dava (10 frases em pt, mais en, es e pt-BR) ou melhores, com o medicamento e a dose certos. Exceção na nota 1. Em francês vi o botão, mas não o segui.
- **B, leitura:** a frase do pedido dá Paracetamol 3 ml e biberão de 5 ml. Nas 135 frases de dose, horas, notas, sono, fraldas, temperatura e bomba ficaram iguais ou melhores. Os nomes deixaram de trazer «acabou», «terminou», «he finished», «parou de chorar».
- «5 ml de leite», «biberão de 90» e «bebeu 120» ficam como na 231b949, nas 5 línguas; o que gravam confirmei em português. Com 5 ml continua a pergunta que já havia.
- **C:** «a dose foi 2 onças», «a dose foi pouca» e «a dose foi 4 ml» já não mudam o nome, nas 5 línguas. «Já está assim.» aparece quando nada muda; hora, nome e quantidade que mudam continuam a dizer «Corrigido.» Não vi nenhuma mudança real escondida.

## Notas (não travam)
1. Escrito com «o que faço?», o aviso não traz «Registar o que aconteceu»; só o botão da toma, se houver medicamento. Vale para a frase com paracetamol, biberão e «mole».
2. Alarmes a mais novos: «tá com sono e molinho» (pt-BR, aviso grande) e «o pai está muito quente e cansado» (pt). Deixaram de ser alarme «cocó muito mole às 9 e às 11», «o cocó dele está muito mole» (pt) e «o cocô tá muito mole» (pt-BR).
3. Alarmes a mais que já havia: «está mole de sono», «a gengiva está mole», «tem os olhos muito azuis», «está com o body roxo», «a chupeta caiu ao chão», «está a dormir e não acorda com o barulho», «he slept all night and did not wake up», «he is not floppy or hot», «la compote est toute molle».
4. «dei 30 ml de lactulose acabou o biberão»: 30 ml de leite, e agora mais um biberão vazio. «dei 2,5 ml brufen acabou biberão»: 2,5 ml de leite. Nos dois a pergunta aparece antes de gravar, mas falha a regra de nunca ser leite na lactulose.
5. Já na 231b949: «bebeu 5 ml de paracetamol e 90 de leite» grava duas tomas e dois biberões; «acabou o paracetamol» e «comprar paracetamol» propõem uma toma; dizer «ao» e o nome do bebé a seguir a «paracetamol» junta esse nome ao do medicamento; «vinte cinco ml de leite» dá 5 ml.
6. «dei 3 ml de brufen» e depois «a dose foi 3 ml»: diz «Não sei qual registo corrigir», quando devia dizer que já está assim.
7. «bateu com a cabeça e está muito sonolento e a vomitar» mostra o contacto com 112, mas não o aviso grande.

Material: scratchpad/v10 (frases em *.json.js e *.json, saídas *-s107.json e *-b107.json, programas corre.js, sav.js, f.js, g.js e h.js).
