# 108: o que a app já tem

Lido no código da 107 (`879e3e5`), a 27/12/2026. As linhas podem mudar durante a 108.

| Ponto | Já existe | Onde | Falta |
|---|---|---|---|
| A. Barra de gestos | As margens do sistema já se usam na barra, nas folhas e nos avisos (`env(safe-area-inset-bottom)`) | `app.css` | O Android dá a margem de cima, mas a de baixo chega a zero. Falta passá-la à página, e uma defesa para o APK já instalado |
| B. Convite | Entrar por ligação, QR e código, com aviso se já houver registos; «Só ver»; mensagens quando falha | `cloud.js` (`cloudJoin`, `joinSheet`, `qrRead`, `joinFail`), `extras.js` (`viewer`, `welcome`) | O primeiro ecrã só tem «Só ver»: quem recebe um convite para registar não vê onde o pôr |
| B. Estado da partilha | Hora da última sincronização, aviso quando está parada há 15 minutos | `extras.js` (`syncWarnHtml`), `cloud.js` (`syncSt`) | Saber se o outro telemóvel recebeu |
| C. Primeiros dados | Peso e comprimento ao nascer, nas Definições | `app.js`, `bw` e `bl` | Perímetro cefálico e o passo opcional depois das boas-vindas |
| D. Sintomas | Registo de sintoma só com texto; entra no PDF e no «O que dizer ao telefone», com o máximo de três | `app.js` (`sym`), `extras.js` (`emergencyLines`) | Botões, «Já passou», ordem e hora de cada um |
| E. Turno | «Quem está de turno recebe os lembretes», escolhido à mão; «Enquanto estiveste fora», com o que o outro registou | `app.js` (`setshift`), `extras.js` (`plannedReminders`, `handoverHtml`, `periodLines`) | O botão «Passar o turno», a nota e o horário |
| F. Modo calmo | Ecrã inicial «Simples» e ecrã de madrugada; módulos que se desligam para a família toda | `app.js` (`simple`, `dawn`, `mods`) | Esconder números e escolher os cartões, só neste telemóvel |
| G. Folha | Resumo para o médico, em texto, PDF e ligação de 7 dias; números de urgência por país | `extras.js` (`shareText`, `EM`, `COUNTRIES`) | A folha para quem fica com o bebé |
| H. Alergias | Nada | | Tudo |
| I. Alimentos | Sólidos com «Primeira introdução» e «Reação» | `app.js` (`first`, `reaction`) | A lista |
| J. Escrever menos | Repetir biberão, um toque para fralda e sono, «Anular», corrigir a hora ao abrir o registo | `app.js`, `hoje.js`, `registos.js` | Medir, e corrigir a hora em dois toques a partir da lista |
