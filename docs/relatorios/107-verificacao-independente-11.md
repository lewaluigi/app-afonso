NÃO APROVADA

# Verificação independente 11 da 107b

Commit verificado: 7912c9b0cc8dc697fff86beae2cd0c69ff5212fc (ramo guarda-107b), numa cópia só minha. Comparado com 231b949 e e337171.
Tudo o que está abaixo foi corrido na app, num navegador, com frases minhas, escritas e em conversa. Não corri as zonas, o "Verificar tudo", nem o emulador. A gravação contínua foi simulada (texto dado aos poucos), sem microfone.

## O que obriga a nova ronda

### 1. Sinais de perigo de vida que tinham o 112 e deixaram de ter

Causa, lida no código: NLU_HURT.other, em web-beta/nlu.js. A lista de «outras coisas» ganhou nesta versão cama, sofá, barriga, tummy, belly, vientre, ventre. Já tinha banho, carro, leite, olhos, mãe, pai, avó. Basta uma destas palavras antes do sinal, no mesmo troço da frase, para o aviso não aparecer, mesmo quando é só o sítio onde o bebé está.

a) Novo nesta versão. Tinham o 112 no 231b949 e no e337171, e agora não têm. Não aparece aviso nenhum; em geral abre a lista normal de registos, às vezes nem isso:

- pt, escrito e conversa: «na cama está muito mole», «ele no sofá está muito mole»
- pt, conversa: «na cama não reage», «a dormir na cama não reage», «na cama ficou azul», «na cama ficou roxo», «na cama está roxo», «no sofá ficou roxo»
- pt, conversa: «de barriga para baixo não reage» e «deitado de barriga para baixo está roxo» (ficam como tempo de barriga)
- pt-BR, escrito e conversa: «na cama tá muito mole»; conversa: «na cama ficou roxo», «de barriga pra baixo não reage»
- en, escrito e conversa: «on the sofa he is not responding», «lying on his belly not responding»; conversa: «on the sofa he went blue», «on his tummy he went blue»
- es, conversa: «en la cama no reacciona», «en la cama se puso morado», «en el sofá no reacciona», «en el sofá se puso azul»
- fr, conversa: «sur le ventre il est tout bleu», «sur le ventre il ne réagit pas»

b) Perdido já no e337171 e ainda por corrigir. Tinham o 112 no 231b949. É a mesma família do ponto 1 do relatório 10, com outras palavras; não as tinha experimentado nesse relatório:

- escrito: «a mãe diz que ele está muito mole», «a mãe acha que ele está muito mole», «a avó diz que está muito mole», «a mãe disse que ficou muito mole», «a mãe viu-o muito mole», «está ao colo da mãe muito mole»
- escrito: «está na cama muito mole» (abre um sono), «deitado na cama, muito mole», «está no sofá muito mole»
- escrito: «de olhos fechados, muito mole», «olhos encovados e muito mole», «fralda seca e muito mole», «a fralda está seca e ele muito mole»
- escrito: «fez cocó às 12 está muito mole», «fez xixi às 12 está muito mole», «mudei a fralda está muito mole» (sem vírgula; com vírgula o aviso aparece)
- escrito e conversa: «no banho ficou muito mole», «depois do banho ficou muito mole», «no carro ficou muito mole», «bebeu 90 ml de leite às 10 está muito mole»
- conversa: «no banho não reage», «no carro não reage», «no banho ficou roxo», «no carro ficou roxo», «a beber leite ficou azul»
- pt-BR escrito: «a mãe acha que ele tá muito mole», «tá na cama muito mole»; conversa: «no banho ficou roxo»

Sugestão: a palavra só deve calar o aviso quando é ela o sujeito do sinal («a barriga está mole», «o sofá é cinzento»). Não o deve calar depois de «na», «no», «no banho», «on the», «en la», «sur le», «de barriga para baixo», nem em «a mãe diz que», «a avó acha que».

### 2. A lista por guardar perde-se quando se usa «Registar o que aconteceu» e se guarda

Repetido com um toque de cada vez, nas 5 línguas:

1. «bebeu 90 ml às 10 e fez xixi às 11»: lista de 2 registos, por guardar.
2. «vomitou verde e tem febre»: aparece o aviso; a lista fica guardada.
3. «Registar o que aconteceu»: abre a lista dos sintomas.
4. «Guardar».

Apareceu: folha fechada, sem a lista antiga e sem a mensagem «Ficaram 2 registos por guardar.». Ficaram gravados só os 2 sintomas. O biberão de 90 ml e a fralda perderam-se sem aviso. O mesmo com «está muito mole» e com «caiu da cama».
Em inglês: «he had a 90 ml bottle at 10 and a wet nappy at 11», depois «he vomited green and has a fever».
Se no passo 4 se tocar em «Cancelar», a lista antiga volta bem. Só o caminho de guardar perde.

Causa: em lgHold (web-beta/ledger.js, linha 2177), «if (!lgCtx) return» depois de apagar lgHeld. Guardar põe lgCtx a nulo, por isso a lista é deitada fora.

Também se perde a lista antiga nestes casos:

- Um segundo aviso sobre a lista nova: lista, «vomitou verde e tem febre», «Registar o que aconteceu», «está muito mole», «Fechar», «Guardar». Voltam só os 2 sintomas; o biberão e a fralda perdem-se. lgHeld só tem lugar para uma lista.
- Uma frase escrita na caixa com o aviso aberto: lista, «está muito mole», «dormiu das 13 às 14», «Guardar». Fica gravado só o sono.
- Gravação contínua: lista, «fez cocó às 12 vomitou verde e tem febre», «Registar o que aconteceu», «Guardar». Ficam a fralda das 12 e os sintomas; a lista antiga perde-se.

## Os cinco pontos do relatório 10

1. Recuo do «muito mole»: as 47 frases que medi antes têm todas o 112, nas 5 línguas, escrito e em conversa. CORRIGIDO para essas, mas ver 1a e 1b acima.
2. Perigo de vida sem 112: a primeira lista (157 frases) tem 157 em 157, escrito e em conversa (e337171: 131 e 129). A segunda (135 frases) tem 130 escrito e 126 em conversa (e337171: 97 e 86). CORRIGIDO. Faltam «está a gemer», «he is grunting», «il gémit», que nunca tiveram.
3. Dose colada ao nome: «dei 3 ml de paracetamol acabou o biberão cinco ml» oferece agora «Ouvi: 3 ml» e «Ouvi: 5 ml», nenhuma escolhida, nas 5 línguas; o mesmo com 7 ml e com gotas. CORRIGIDO.
4. Lista por guardar perdida com o aviso: volta ao fechar o aviso. CORRIGIDO EM PARTE, ver 2 acima.
5. Dois medicamentos seguidos: ficam duas tomas, cada uma com a sua dose, nas 5 línguas; três seguidos também. CORRIGIDO.

## O que vi bem

- Nenhuma dose foi gravada sem escolha em 24 conversas até ao fim, com correções, «não», meias doses, horas e medicamentos repetidos.
- As 135 frases de doses do relatório 10 dão o mesmo que no e337171, menos uma, que melhorou (dois medicamentos seguidos).
- A lista volta uma só vez e grava uma só vez: ao fechar, com três avisos seguidos, com aviso sobre aviso, a meio do passo a passo, na folha da toma, na pergunta «Leite ou medicamento?», a corrigir uma linha, pela ficha do guia, pelo cartão de emergência e com «Percebi mal».
- A app abre e não houve erros de JavaScript nestes ensaios.
- Não encontrei falhas de privacidade, mas não fiz ensaios próprios para isso nesta ronda.

## Notas que não obrigam a nova ronda

1. Uma lista cancelada pode voltar. «bebeu 90 ml às 10 e fez xixi às 11», «Cancelar», abrir a folha Biberão, dizer «está muito mole», «Fechar»: volta a lista cancelada como se estivesse por guardar. Só grava se a pessoa tocar em «Guardar», mas convém corrigir junto com o ponto 2.
2. «biberão 5 ml paracetamol 3 ml», resposta «Medicamento»: a folha oferece só «Ouvi: 5 ml» e diz «Na frase há outra quantidade: 5 ml», quando a outra é 3 ml. Nada fica escolhido e a frase está à vista. Já era assim no e337171, mas é da mesma família do ponto 3 e convém corrigir.
3. «dei 3 ml de paracetamol e meio acabou o biberão cinco ml»: oferece «Ouvi: 3 ml», sem o meio. «dei 2 ml e meio de paracetamol» oferece bem 2,5 ml.
4. «dei 3 ml de paracetamol 4 ml de paracetamol»: fica uma toma com a dose em branco e «4» por perceber. Não oferece dose.
5. Frases normais que passaram a mostrar o 112 e não mostravam em nenhuma das duas versões:
   - pt: «está ofegante de tanto rir», «correu tanto que ficou ofegante», «ficou sem reação quando viu o cão», «revirou os olhos ao comer sopa», «bebeu 120 ml e adormeceu mole»
   - en: «he passed out after his bottle at 9», «she had a fit of giggles», «he had a fit because I took the toy», «he was gasping with laughter», «I cant wake up in the mornings», «grandma passed out on the sofa»
   - es: «no se mueve el móvil», «jadeando de la risa», «puso los ojos en blanco cuando vio la sopa»
   - fr: «il est essoufflé d'avoir ri»
   As mais prováveis no dia a dia são «he passed out after his bottle» e «adormeceu mole».
   «acordou às 9 muito mole e com sono» voltou a mostrar o 112, como no 231b949 escrito.
6. Alarmes a mais que desapareceram, e bem: «a gengiva está mole», «tá com sono e molinho», «o pai está muito quente e cansado», «la compote est toute molle», «está muito molinho de sono».
7. Alarmes a mais antigos que continuam: «está mole de sono», «tem os olhos muito azuis», «a chupeta caiu ao chão», «a avó caiu da escada», «rebolou da barriga para as costas», «la papilla está muy blanda».
