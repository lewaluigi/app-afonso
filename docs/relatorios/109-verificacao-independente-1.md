REPROVADA: commit d1b3f05ecf661f1932ed9c577d8fa7483f76a70a

Verificação independente da 109 (ramo guarda-109) contra a 108 (b53f328). Ensaios próprios em `verif109/e/`, com dados inventados. V=n corre a 109, V=o corre a 108.

## Reprova

### R1. Dois toques rápidos no cartão Sono apagam o registo acabado de fazer (novo na 109)

Passos:
1. Ecrã 360x740, definições de origem (arco desligado), sem avisos, com um sono já terminado hoje, sem deslizar.
2. Tocar duas vezes seguidas no meio do cartão «Sono, Acordado há…» (80, 150, 300 e 600 ms entre toques: sempre igual).

O que se vê: o primeiro toque grava «Sono iniciado». O aviso com «Anular» aparece por cima do próprio cartão, e o segundo toque cai em «Anular». Aparece «Removido». Ao reabrir a app não há sono a contar; o registo ficou apagado.

- Também acontece a 375x667 (80 a 300 ms), 390x664 (80 ms) e 393x700 (150 a 600 ms), conforme o ponto do cartão. Com a fralda ou a medicação aberta, também a 393x760, 393x800 e 412x780.
- A 360x740, «Anular» tapa cerca de um terço do cartão (60 de 171 pontos medidos).
- Ao acordar é igual: a 360x780, 393x760 e 412x780, com um sono a contar, o segundo toque anula o «Acordou» e o sono fica a contar.
- Na 108, os mesmos toques nos mesmos quatro ecrãs do ensaio d1.js: sempre um só sono gravado. O botão ficava em cima, longe do aviso, e o segundo toque caía no mesmo botão, que o trava (ONE_TAP, 900 ms).

Causa: o cartão Sono passou para o fundo do ecrã, onde aparece o aviso, e a tira «A dormir» entra em cima e empurra os cartões. A trava dos 900 ms só vale para o mesmo botão.
Sugestão, sem mexer no desenho: ignorar «Anular» e «Editar» do aviso (e os outros botões de Hoje) nos primeiros 900 ms depois de um toque que regista.
Repetir: `V=n node e/d1.js`, `V=o node e/d1.js`, `node e/area.js`, `node e/duplo.js`.

## Notas (não reprovam)

- N1. Mesma causa: a 393x800, 412x800 e 412x915, o segundo toque em «Sono» cai em «+ Lembrete» e sai do Hoje para Mais; ao acordar abre «Mais registos». O sono fica gravado.
- N2. Fralda: a 360x640, com o cartão aberto, dois toques em «Os dois» também acabam em «Anular» (fralda apagada). Na 108 não vi este caso, mas já lá o segundo toque caía às vezes em «Editar». A mesma correção resolve os dois.
- N3. A lista é medida durante a animação de entrada (14 px de diferença) e acertada no desenho seguinte, até 30 s depois. Com febre e bebé de menos de 91 dias, a 393x700, passa de 4 linhas para 1 e o aviso cresce de 120 para 205 px. É um só salto; depois fica estável. Com «reduzir movimento» não acontece. Repetir: `node e/fit2.js`.
- N4. Medicamento fora da lista (por exemplo, dado hoje às 14:00) deixa de aparecer no cartão Medicação quando há outro na lista. Na 108 via-se «Paracetamol 14:00». Continua em «Registos de hoje» e em «Ver registos», mas não no ecrã simples nem no de madrugada.
- N5. Intervalos abaixo de 24 h, que o ecrã da app não permite criar: sem nenhuma toma, o cartão diz «Por dar, às 15:00, há agora mesmo», com a hora do momento; com dias de atraso diz «às 05:00, há 58h» sem a data. Um intervalo acima de 24 h é tratado como diário, conta que já vinha da 108.
- N6. «há agora mesmo» no primeiro minuto de um medicamento por dar: frase mal formada.
- N7. Um registo com data de amanhã aparece na lista só com a hora, sem dizer o dia, e «há» diz «agora mesmo» (o «agora mesmo» usa a mesma conta da 108).
- N8. Um sono em pausa lê-se no cartão como «A dormir há…». A tira em cima trata-o como pausa.

## O que passou

- Linhas da lista: cada uma abre o seu registo; abrir e guardar sem mudar nada não altera o registo. «Repetir» com dois toques grava um só.
- Sono com peito e bruços a contar: grava o sono e não mexe nos outros. Sono esquecido (19 h) e sono em pausa: tocar não grava nada, abre a pergunta.
- Números iguais aos do Diário: meia-noite, dias de 25 e de 23 horas, onças, vírgulas, peito sem duração, futuros, apagados, biberão e peito a contar.
- Medicamentos diários: «Próximo», «Por dar» e «amanhã às…» certos com um e com dois, antes e depois de dado, no minuto exato, ao passar a meia-noite com a app aberta e ao reabrir no dia seguinte.
- Febre: sempre o primeiro aviso, por cima dos cartões, em 7 tamanhos e 2 letras, também com simples, calmo, madrugada e tudo escondido. Assente a animação, a lista não entra em ciclo.
- Demonstração: chamei as 351 ações duas vezes e mexi nos interruptores e escolhas de parte dos ecrãs de Mais. Nenhum registo, cópia, chave, família ou definição real mudou. A única escrita fora das chaves dela foi uma marca sem efeito (`btp:kdrop`), por uma ação que só existe no modo só ver (`viewleaveok`), chamada à força. Só saiu o pedido de versão do servidor. Sair volta aos dados verdadeiros.
- Vindo da 108: cartões escondidos, tudo escondido, simples, madrugada, calmo e segundo bebé mantêm as escolhas e os registos. Em só ver (visto em separado, na 108 e na 109), nada grava.

## Ensaios antigos alterados

Nenhum foi afrouxado para esconder um defeito que eu tenha visto: as mudanças seguem o desenho novo. Mas há um buraco: t107-hoje passou a correr sempre com o arco ligado, e é lá que está «dois toques seguidos em Adormeceu abrem um só sono» (T-107-23). No ecrã de origem ninguém ensaia os dois toques, e é aí que está o R1. O ensaio da medicação passou também a exigir que o outro medicamento não apareça (N4).
Corridos na minha cópia: t109-hoje 185/185, t109-fralda 52/52, t108-calmo 117/117, t107-hoje (cartoes, medicacao, meio, total) 40/40. t109-vem108 não corre na minha cópia, porque precisa da história do git; fiz essa prova por minha conta (`e/vem.js`).

## Não verificado

Telemóveis reais, emulador, iPhone/Safari e APK; service worker e atualização verdadeira 108 para 109 (troquei os ficheiros no mesmo endereço); sincronização entre dois telemóveis; voz; línguas além do português e as 7 cores; «Verificar tudo» e zonas; a parte dos ensaios antigos não indicada acima, que só li. O ensaio da demonstração não percorreu todos os ecrãs de definições, porque um interruptor recarregou a página a meio.
