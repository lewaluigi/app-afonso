# Auditoria: 1-pai-madrugada

Versão 102 de testes, commit fac1f8e. Chromium 390 x 844, toque, pt-PT, Europe/Lisbon, relógio simulado (page.clock), dois dias (21 e 22/12/2026). Todos os registos foram criados pela interface, sem semear dados. Script de reprodução em contexto limpo: `scripts/1-pai-madrugada/repro.js`.

### PAI-01: «Apagar» na folha de edição apaga logo, sem confirmação, sem «Anular» e sem forma de recuperar
- Persona: Pai às 3 da manhã, uma mão.
- Passos para reproduzir: 1. Registar um biberão de 90 ml. 2. No aviso, tocar em «Editar» (ou tocar no registo no Diário). 3. Tocar em «Apagar», ao lado de «Guardar». 4. Fechar e reabrir a app.
- O que aconteceu: o registo desaparece sem pergunta. O aviso diz só «Apagado», sem botões. Depois de reabrir continua apagado. Em «Dados e privacidade» não há lista de apagados nem opção para repor. Entre «Guardar» e «Apagar» há 8 px.
- O que era esperado: confirmação ou «Anular», como acontece ao deslizar.
- Captura: capturas/1-pai-madrugada/r2-apagar-sem-anular.jpg, 25-apagado-sem-anular.jpg, 15-editar-biberao.jpg, 23-dados.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes
- Opinião (opcional): ao deslizar, o «Anular» dura só 6 segundos e também não há recuperação depois. Um «Apagados recentemente» resolvia os dois casos.

### PAI-02: no ecrã de madrugada, o mosaico «Fralda» só conta o último xixi e ignora um cocó acabado de mudar
- Persona: Pai às 3 da manhã, modo madrugada.
- Passos para reproduzir: 1. Registar «Xixi». 2. Três horas depois, registar «Cocó». 3. Abrir o ecrã de madrugada (Mais, Este telemóvel).
- O que aconteceu: o mosaico mostra «Fralda 3h 00m», sem mais texto. O ecrã normal mostra «Último xixi 3h 00m» e «Cocó agora mesmo».
- O que era esperado: o tempo desde a última fralda, ou os dois valores com legenda.
- Captura: capturas/1-pai-madrugada/r1-fralda-madrugada.jpg, 18-madrugada-depois-de-coco.jpg
- Gravidade: 1 (informação mal mostrada: parece que a fralda não é mudada há 3 horas)
- Confiança: confirmado duas vezes
- Opinião (opcional): o outro progenitor pode acordar o bebé para mudar uma fralda acabada de mudar.

### PAI-03: no ecrã de madrugada os tempos aparecem sem legenda
- Persona: Pai, modo madrugada.
- Passos para reproduzir: 1. Mamada de 20 min. 2. Abrir ou manter o ecrã de madrugada. 3. Olhar para os mosaicos depois de um sono.
- O que aconteceu: aparece «Alimentar 20m» (tempo desde o início da mamada, não a duração; o aviso no mesmo momento diz «Mamou 20 min») e «Dormir 4m» (bebé acordado há 4 min, não dormiu 4 min). Não há «há», «Acordado», lado da última mamada nem quantidade do biberão.
- O que era esperado: «há 20 min», «acordado há 4 min» e, na alimentação, o lado ou os ml.
- Captura: capturas/1-pai-madrugada/18-madrugada-depois-de-coco.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### PAI-04: no ecrã de madrugada o cronómetro da mamada parte o número em duas linhas
- Persona: Pai, modo madrugada.
- Passos para reproduzir: 1. Ecrã de madrugada. 2. Alimentar, «Direita» (ou começar à esquerda e mudar para a direita). 3. Passar mais de 10 minutos.
- O que aconteceu: com o botão «→ Esquerda» visível, o total aparece como «20:0» numa linha e «4» (ou «0») na seguinte. O título parte-se em «A mamar ·» e «Direita». No ecrã normal, com 20:00, o número não partiu.
- O que era esperado: o tempo inteiro numa linha.
- Captura: capturas/1-pai-madrugada/07-direita.jpg, r7-cronometro-madrugada.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### PAI-05: o aviso da ação anterior tapa botões da folha da temperatura
- Persona: Pai, uma mão, com pressa.
- Passos para reproduzir: 1. Parar uma mamada (aparece «Mamou 20 min | Anular | Editar»). 2. Antes de 6 segundos, tocar em «Temperatura». 3. Tocar em «38,0».
- O que aconteceu: o aviso fica por cima da folha e tapa o botão «38,0»; o toque cai no aviso (onde está «Editar»).
- O que era esperado: o aviso desaparece ao abrir uma folha, ou não a tapa.
- Captura: capturas/1-pai-madrugada/r6-aviso-tapa-temperatura.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### PAI-06: na folha de febre que abre sozinha, os botões de chamada ficam fora do ecrã
- Persona: Pai às 3 da manhã, bebé com menos de 3 meses.
- Passos para reproduzir: 1. Temperatura, «38,0», «Guardar». 2. Ver a folha que abre.
- O que aconteceu: vê-se o alerta e uma lista longa de sinais; «Ligar 112» está em y = 924 num ecrã de 844, só a deslizar. Ao fechar a folha, o cartão no ecrã principal tem os botões à vista.
- O que era esperado: botões de chamada no topo da folha (CONTRIBUTING: os sinais de alarme mostram primeiro os botões).
- Captura: capturas/1-pai-madrugada/34-febre-madrugada.jpg, r5-febre-folha.jpg, 35-madrugada-com-alertas.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### PAI-07: «Editar» no aviso «Apagado» não faz nada
- Persona: Pai, engano ao deslizar.
- Passos para reproduzir: 1. Em «Hoje», deslizar um registo para a esquerda. 2. No aviso «Apagado | Anular | Editar», tocar em «Editar».
- O que aconteceu: nada. Não abre folha, o aviso fica e o registo continua apagado.
- O que era esperado: não mostrar «Editar», ou repor e abrir o registo.
- Captura: capturas/1-pai-madrugada/r3-editar-sem-efeito.jpg, 21-editar-apagado.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### PAI-08: com alertas e cronómetros, os mosaicos da madrugada saem do ecrã
- Persona: Pai, modo madrugada, noite de febre.
- Passos para reproduzir: 1. Ter febre registada e poucas fraldas com xixi (dois alertas). 2. Iniciar sono e mamada. 3. Ecrã de madrugada.
- O que aconteceu: «Fralda» e «Temperatura» ficam em y = 866 e o botão de sair em y = 1040, num ecrã de 844. Os alertas ocupam a metade de cima.
- O que era esperado: registar continua à vista, com os alertas mais compactos.
- Captura: capturas/1-pai-madrugada/43-madrugada-2-cronometros-alertas.jpg
- Gravidade: 3
- Confiança: visto uma vez

### PAI-09: um cronómetro de mamada esquecido é guardado sem aviso
- Persona: Pai que adormece a meio.
- Passos para reproduzir: 1. Iniciar mama à esquerda, mudar para a direita aos 8 min. 2. Avançar o relógio 2h 42m. 3. «Parar».
- O que aconteceu: guarda «Peito · 170 min» (direita 162 min) com o aviso normal «Mamou 170 min». Corrigir em «Editar» funcionou.
- O que era esperado: perguntar se foi mesmo tanto tempo e propor acertar a hora do fim.
- Captura: capturas/1-pai-madrugada/30-editar-peito.jpg
- Gravidade: 3
- Confiança: visto uma vez

### PAI-10: o botão «Perguntar» está colado aos mosaicos
- Persona: Pai, uma mão.
- Passos para reproduzir: 1. Ecrã «Hoje».
- O que aconteceu: 0 px entre «Fralda»/«Temperatura» e «Perguntar»; os outros botões têm espaço entre si.
- O que era esperado: o mesmo espaçamento, para não falhar o toque.
- Captura: capturas/1-pai-madrugada/r4-cronometro-partido.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes

### PAI-11: «1 refeições · 0 ml» no resumo do Diário
- Persona: Pai.
- Passos para reproduzir: 1. Um dia só com uma mamada ao peito. 2. Diário, «Dia».
- O que aconteceu: «1» com a legenda «refeições · 0 ml», partida em duas linhas. Em «Hoje» está «1 refeição».
- O que era esperado: singular e sem «0 ml» quando não houve biberão.
- Captura: capturas/1-pai-madrugada/22-diario.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes

## O que funcionou bem
- Mamada com um toque, troca de lado com um toque, total certo (12 + 8 = 20 min) e «sugerido» no lado seguinte.
- Fralda e biberão em dois toques; botões grandes e em baixo; um toque duplo rápido em «Xixi» não duplicou.
- Sono a atravessar a meia-noite repartido bem pelos dois dias.
- «Anular» depois de parar a mamada ou o sono repôs o cronómetro.
- Corrigir quantidades e minutos na folha de edição.
- «+ Adicionar» num dia passado já vem com a data desse dia.
- O ecrã de madrugada é escuro, legível e com alvos enormes; o alerta de febre aparece também aí, com botões de chamada no cartão.

## O que não consegui testar
- Telemóvel real: uso a uma mão, brilho no escuro, vibração, ecrã bloqueado, widget e notificações.
- Microfone e voz.
- A distância real do polegar e toques acidentais no bolso ou na cama.
- O gesto de deslizar foi simulado por eventos de toque.
- Sincronização entre telemóveis (fora da missão).
