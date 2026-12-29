NÃO APROVADA: commit 02671ddcd3b977db0abbcd565c5395022fcd5ff0

# Verificação independente 12 da 107b

Ramo guarda-107b, numa cópia só minha, comparado com 231b949 e 7912c9b.
Corrido na app, num navegador de cada vez, com frases escritas e em conversa. A gravação contínua foi simulada (texto dado aos poucos), sem microfone. Não corri as zonas nem o "Verificar tudo".

## Em resumo

- Ponto 2 do relatório 11 (lista por guardar perdida): CORRIGIDO.
- Ponto 1 (112 calado por cama, barriga, mãe, etc.): corrigidas todas as frases que o relatório 11 citava. Falta um caso da mesma família: dois factos seguidos, ditos sem «e» nem vírgula.

## O que obriga a nova ronda: o 112 ainda se perde em frases corridas

Quando o primeiro facto fala de leite, água, papa, cocó, barriga, manta, olhos ou cor, e o sinal vem logo a seguir sem «e» nem vírgula, não há aviso. Tinham o 112 no 231b949. Já o tinham perdido no 7912c9b, e continuam sem ele. É assim que uma frase ditada chega muitas vezes, sem pontuação.

Escrito:
- «não quer o leite está muito mole», «não quer leite está muito mole», «não quer a papa está muito mole»
- «vomitou o leite está muito mole», «rejeitou o leite está muito mole», «não bebe água está muito mole», «recusa a comida está muito mole»
- «fez cocó está muito mole», «fez xixi está muito mole», «fez cocó líquido está muito mole» (fica só a fralda), «comeu a papa ficou muito mole»
- «a barriga está inchada está muito mole», «dói-lhe a barriga está muito mole»
- «não abre os olhos está muito mole», «virou os olhos ficou muito mole», «perdeu a cor está muito mole», «perdeu a cor não reage»
- pt-BR: «não quer o leite tá muito mole», «vomitou o leite tá muito mole», «fez cocô tá muito mole»
- en: «his tummy is hard he is not responding»

Conversa:
- «bebeu o leite ficou roxo», «bebeu leite ficou roxo» (abre só um biberão), «bebeu água ficou azul», «engoliu água ficou roxo», «vomitou o leite ficou roxo», «vomitou o leite está muito mole», «não quer o leite está muito mole»
- «tem a barriga dura não reage», «tem a barriga inchada não reage», «dói-lhe a barriga não reage», «a barriga dele está roxa»
- «tirei a manta está roxo», «destapei a manta está roxo», «tirei o vestido está roxo», «perdeu a cor não reage»
- pt-BR: «bebeu o leite ficou roxo», «tomou o leite ficou roxo», «tirei a manta tá roxo», «a gengiva dele tá roxa»
- en: «drank his milk went blue», «he drank milk he went blue», «he won't take milk he is floppy», «his tummy is hard he is not responding»
- es: «bebió la leche se puso morado», «tomó leche se puso azul», «tiene la barriga dura no reacciona», «quité la manta está morado»
- fr: «il a bu son lait il est tout bleu», «il a vomi son lait il est tout mou», «il refuse le lait il est tout mou», «il a le ventre dur il ne réagit pas»

Com «e» ou com vírgula, as mesmas frases que experimentei mostram o 112 («bebeu o leite e ficou roxo», «tem a barriga dura, não reage»).

Contagem do lote feito para isto (78 frases, com avisos no 231b949 / 7912c9b / 02671dd): escrito 76 / 59 / 59; conversa 49 / 23 / 26.

Causa, lida em web-beta/nlu.js: NLU_HURT.about recebe o troço inteiro da frase. A palavra («leite», «manta») não vem depois de uma preposição nem de um gerúndio, por isso conta como aquilo de que se fala. NLU_HURT.done só trata isto quando há uma hora («às 12») ou «mudei/troquei».

Sugestão: quando o sinal traz o seu próprio verbo («está», «ficou», «he is», «se puso», «il est», «não reage») e antes dele, no mesmo troço, já há outro verbo e o seu objeto («bebeu o leite», «não quer a papa», «tem a barriga dura»), essa parte acabou e não deve calar o aviso. Só deve calar quando a palavra é o sujeito logo antes do verbo do sinal («o cocó está muito mole», «a papa ficou mole»).

## Ponto 1 do relatório 11, repetido

- Frases novas com cama, sofá e barriga (32 por modo): 32 em 32 com o 112, escrito e em conversa, nas 5 línguas (no 7912c9b eram 26 e 14).
- «A mãe diz que», «a avó acha que», «no banho», «no carro», «de olhos fechados, muito mole», «fez cocó às 12 está muito mole», «mudei a fralda está muito mole»: têm todas o 112.
- Na lista desse relatório ainda há três frases escritas sem o 112 que o 231b949 mostrava e que eu não tinha citado: «larga a chupeta, muito mole», «os olhos fechados e muito mole» (com «de olhos fechados» aparece), «tem a barriga muito mole» (esta, a meu ver, bem).
- Os lotes grandes do relatório 10 não pioraram: 157 em 157 nos dois modos; 130 e 126 em 135; 47 em 47 nos dois modos.

## Frases novas minhas à volta do ponto 1

133 frases de perigo, avisos no 231b949 / 7912c9b / 02671dd: escrito 119 / 108 / 117; conversa 77 / 61 / 91. Melhora muito em conversa; as perdas são as da secção de cima.
Sítios, posições e quem conta, com palavras novas, estão bem: «no berço está muito mole», «no tapete ficou todo roxo», «a minha sogra diz que está muito mole», «no colo do pai ficou azul», «under the blanket he is blue», «en brazos de mamá está muy flojo», «sur les genoux de papa il est tout mou».
63 frases normais: nenhum alarme novo face ao 7912c9b.

## Ponto 2 do relatório 11, repetido

Todos os casos estão corrigidos, com um toque de cada vez e nas 5 línguas:
- «Registar o que aconteceu» e «Guardar»: os sintomas ficam gravados e a lista antiga volta a seguir.
- Segundo aviso sobre a lista nova: voltam as duas, uma de cada vez.
- Frase nova na caixa com o aviso aberto, guardada ou cancelada: a lista antiga volta.
- Gravação contínua: a lista antiga volta.
- Lista cancelada: já não volta.

Casos novos meus, também bem: três listas à espera, todas gravadas uma só vez; «Anular» depois de guardar os sintomas, que desfaz só os sintomas e deixa a lista antiga; lista antiga com um medicamento, que continua a pedir a dose; uma pergunta ao assistente pelo meio.

## Volta rápida

- Registos perdidos, repetidos ou misturados: nenhum nos 26 percursos da lista por guardar nem nos 6 de edição e cancelamento.
- Medicamento sem confirmação: nenhum, em 24 conversas até ao fim. O resultado é igual ao do 7912c9b.
- Dose errada sem aviso: não vi. A dose colada ao nome é oferecida nas 5 línguas e nenhuma vem escolhida.
- A app abre, sem erros de JavaScript nestes ensaios.
- Privacidade: a diferença de código desta versão só mexe na leitura das frases e na lista por guardar em memória; não há envios nem dados guardados novos. Li-o, não fiz um ensaio próprio.

## Notas que não obrigam a nova ronda

1. Nunca tiveram o 112, em nenhuma das três versões: «saiu do banho todo mole», «tem a cor cinzenta», «a cor dele está cinzenta», «his colour is grey», «tiene las encías azules», «ses gencives sont bleues»; em conversa, «as gengivas estão azuis», «a língua e as gengivas estão azuis», «his gums are blue», «comeu banana ficou roxo», «abriu os olhos não reage». Cor cinzenta e gengivas azuis são sinais sérios; convém juntá-los.
2. Com uma lista aberta e sem aviso nenhum, uma frase nova escrita na caixa substitui a lista sem avisar. Já era assim no 231b949.
3. «biberão 5 ml paracetamol 3 ml», resposta «Medicamento»: continua a oferecer só «Ouvi: 5 ml».
4. Alarmes a mais que desapareceram, e bem: «está ofegante de tanto rir», «she had a fit of giggles», «I cant wake up in the mornings», «no se mueve el móvil», «bebeu 120 ml e adormeceu mole».
5. Alarmes a mais que continuam: «o sofá é azul», «a manta roxa está na cama», «os olhos dele são azuis», «o pai não responde ao telemóvel», «he has blue eyes like his dad», «le canapé est gris».
