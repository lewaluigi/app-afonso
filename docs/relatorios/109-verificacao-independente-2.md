REPROVADA: commit 78f919f056686fbea841a77897d21e5bbf7c2ee4

Segunda verificação independente da 109 (ramo guarda-109). Ensaios próprios em `verif109/e/`, só com dados inventados. V=n2 corre este commit, V=n o d1b3f05, V=o a 108.

O R1 da primeira volta está resolvido. Reprova por um caso irmão, que a trava nova não cobre: dois toques rápidos em «Anular». Já existia no d1b3f05 e escapou-me na primeira volta.

## Reprova

### R2. Dois toques rápidos em «Anular» gravam um registo que ninguém pediu

Passos (sono):
1. Ecrã 360x740, definições de origem, um sono terminado hoje, sem deslizar.
2. Tocar uma vez em «Sono». Aparece «Sono iniciado» com «Anular» e «Editar».
3. Mais de um segundo depois, tocar duas vezes seguidas em «Anular» (120, 180 e 350 ms: sempre igual).

O que se vê: o primeiro toque anula. O botão «Anular» desaparece e o segundo toque cai no cartão Sono, que está por baixo. Aparece outra vez «Sono iniciado» e fica um sono a contar, com a pessoa convencida de que anulou.

Outros casos medidos, com o toque no centro de «Anular» e 180 ms:

- **360x740 e 360x760, depois de Sono:** fica um sono a contar. Na 108 abre a folha da refeição e não grava nada.
- **360x740 e 360x760, depois de Repetir biberão:** fica um sono a contar. Na 108 abre a folha da refeição.
- **360x640, fralda aberta, depois de Xixi:** fica gravada uma fralda de xixi e cocó. Na 108 abre «Cores das fezes».
- **360x640, depois de Sono:** não fica nada. Na 108, este sim, deixava um sono a contar.

Nos outros nove tamanhos medidos (de 375x667 a 412x915), e a 360x780, não ficou nenhum registo falso.
Na 108 o mecanismo já existia, mas só o vi a 360x640 com o sono. A 109 leva-o a 360x740, aos registos de refeição e à fralda, porque o cartão Sono e os botões da fralda estão agora debaixo do aviso.

Causa: em `app.js`, `tapAt.w` só fica ligado para os botões de ONE_TAP e para os avisos com «Anular». O próprio «Anular» não está em nenhum dos dois.
Acerto, sem mexer no desenho: na linha do `tapAt`, trocar `w: ONE_TAP.includes(key)` por `w: key === 'undo' || ONE_TAP.includes(key)`. Experimentei-o numa cópia, nos quatro tamanhos de 360 px de largura: nenhum registo falso.
Repetir: `V=n2 node e/anula.js 0 4`, `V=o node e/anula.js 0 4`, `V=n2 node e/seq.js anular2,anularfralda`.
Falta um ensaio disto em t109-hoje: a parte `duplo` só toca duas vezes em botões que registam.

## O que estava pedido

1. **R1: resolvido.** Os 32 casos (4 tamanhos, adormecer e acordar, 80 a 600 ms) dão um só registo, que fica, nos 20 em que o cartão estava à vista. Nos 11 tamanhos com seis situações, nenhum registo foi apagado. Acordar a 360x780, 393x760 e 412x780 também fica.
2. **Notas 1 e 2: resolvidas.** O segundo toque já não abre «+ Lembrete» nem «Mais registos», e «Os dois» a 360x640 fica gravado.
3. **Nota 3: resolvida na entrada.** A lista fica certa logo, com e sem animações, em 5 tamanhos. Resta o caso da nota A.
4. **Nota 4: resolvida.** Ao abrir o cartão vê-se o que foi dado hoje fora da lista, uma vez por nome e com a última hora. Não mostra os apagados nem os de ontem.
5. **Nota 6: resolvida.** No primeiro minuto lê-se só «às 09:00».
6. **Nota 7: resolvida.** Um registo de amanhã mostra o dia (24/12).

## Estragos da trava de toques

Não encontrei nenhum sítio onde uma pessoa perca um segundo toque feito de propósito:

- **Cronómetro:** «5 min antes» três vezes seguidas conta 15 min; pausa e continuar em 150 ms contam os dois; trocar de lado três vezes seguidas, na folha e na faixa, conta as três.
- **Mais e menos:** cinco toques seguidos na temperatura contam cinco (37 para 36,5).
- **Teclado:** «Sono» e logo «Anular» com Enter funciona, porque um toque de teclado não traz posição.
- **Botões perto uns dos outros:** em Hoje, nas folhas e na Saúde, com letra normal, muito grande e a 150%, não vi dois botões que registem a menos de 48 px na mesma camada.
- **Começar o peito:** «Pausa» fica a 40 px de «Começar». Quem quiser pausar menos de 0,9 s depois de começar tem de tocar outra vez. Aceitável.
- **Sono em pausa ou esquecido:** o toque só abre a pergunta e não grava, mas também arma a trava. Um toque na folha, a menos de 48 px e nos primeiros 0,9 s, não conta. É pouco tempo para ler a pergunta, e protege.
- **«Anular» logo a seguir:** nos primeiros 0,9 s, se estiver debaixo do dedo, não responde. Fica à vista seis segundos e depois funciona.

Além do R2, não vi outro sítio onde o segundo toque desfaça o primeiro ou grave algo a mais. «Acordou» sem sono aberto, com dois toques, abre a folha e não grava nada.

## Notas (não reprovam)

- **A.** Com o ecrã deslizado, a barra de cima encolhe e a lista volta a ser medida no desenho seguinte. A 393x700, com febre, passou de 4 linhas para 1 enquanto estava deslizada e voltou a 4 no topo; a 375x667 passou de 1 para 2. Já acontecia no d1b3f05. Repetir: `V=n2 node e/fit.js`.
- **B.** Um medicamento dado hoje sem nome aparece como «Medicação: às 07:00».
- Ficam para a 110, já aceites: notas 5 e 8 da primeira volta.

## app.css e hoje.js

Vi as mudanças e não encontrei estragos: a barra de baixo sem transição, o título dos cartões a passar de linha, a coluna da hora com a largura do texto e a nova conta do fundo do cartão. Os números de Hoje continuam iguais aos do Diário nos mesmos 13 casos da primeira volta; só mudou o dia do registo de amanhã.

## Ensaios alterados

Nenhum foi afrouxado para esconder um defeito.

- `caca.js`, `casos.js` e `t107-toques`: seguem o caminho novo do sono (cartão ou «Mais registos»).
- `t107-cores` (o céu): liga o arco, porque o céu só existe lá.
- `t107-hoje`: ficou mais exigente, porque o outro medicamento tem agora de aparecer.
- `t109-hoje`, a 320x568: passou a medir com uma letra mais estreita. É uma folga verdadeira, escrita no pedido: com letra larga, o cocó fica por baixo da barra.
- `t109-hoje`, `duplo`: repete a medição, até 10 vezes, só quando a máquina atrasa o segundo toque para lá de 0,9 s. É correto.

Corridos na minha cópia: t109-hoje 228/228, t107-hoje (cartoes, medicacao) 35/35, t107-cores (poupa) 7/7.

## Não verificado

Telemóveis reais, emulador, iPhone e APK; leitor de ecrã verdadeiro e voz (só li o código da trava); sincronização entre dois telemóveis; `caca.js`, `casos.js` e `t107-toques` só foram lidos; as 7 cores e as outras línguas; zonas e «Verificar tudo», como pedido. Não repeti a demonstração nem a passagem da 108, que estes ficheiros não mudam.
