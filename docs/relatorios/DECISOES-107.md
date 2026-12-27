# 107: decisões tomadas sem perguntar

| N.º | Dúvida | Escolha | Porquê | Como se desfaz |
|---|---|---|---|---|
| 1 | A 105 não está no live (`web/` do `main` é a 104) | Nada vai para o `main`. A 106 e a 107 ficam em `guarda-106` e `guarda-107`, já por cima do `ccr-live-105` | O pedido proíbe o push nesse caso | O dono publica a 105 e depois corre o comando do relatório da manhã |
| 2 | Tipo de registo novo para os cronómetros | Não: usam-se os tipos de hoje com campos a mais (`tm`, `segs`, `pz`) | A 104, a 105 e a 106 deitam fora um tipo que não conhecem | Não é preciso: as versões antigas leem estes registos |
| 3 | Biberão a contar visto num telemóvel antigo | Aparece lá como biberão sem quantidade | A alternativa era não o mostrar ao outro telemóvel | Fica certo ao terminar ou ao atualizar |
| 4 | «Modo noturno» já existia com Auto, Noite e Dia | É o mesmo ajuste, agora com os nomes Automático, Sempre e Nunca | Ninguém perde a escolha que fez | Voltar aos nomes antigos |
| 5 | Peito com um sono aberto | O peito começa logo e a app pergunta se acordou | Fechar o sono sozinho inventava uma hora; não começar perdia tempo de mamada | Mudar `tmStart` |
| 6 | A partir de quando um cronómetro parece esquecido | Peito, tirar leite e biberão 90 min; bruços 60 min; sono 14 h; por identificar 3 h. Só pergunta, nunca termina | O peito já usava 90 min | Mudar `tmLongMs` |
| 7 | Relógio do telemóvel atrás do início | Mais de 5 min atrás: pergunta a hora. Até 5 min: usa a última hora conhecida | Nunca dá duração negativa nem inventa | `cronometros.js` |
| 8 | Cronómetro em pausa no ecrã bloqueado | Diz que está em pausa e deixa terminar; continuar faz-se na app | O cartão do telemóvel não sabe guardar o tempo já contado | `lockView` em `extras.js` |
| 9 | Biberão a contar no ecrã bloqueado | Mostra o tempo; terminar abre a app | A quantidade é obrigatória e não se inventa | `lockView` |
