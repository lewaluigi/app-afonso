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
| 10 | Que dias contam nas médias da semana | Um dia está completo quando já acabou e não teve mais de 10 horas seguidas sem nenhum registo (um sono preenche o tempo que durou). Cada média usa os dias completos em que esse tipo foi registado, e precisa de pelo menos 3. Com menos diz «sem média» | Meio dia registado puxava a média para baixo; um dia sem sonos registados não é um dia com 0 horas de sono | `SM_HOLE` e `SM_MIN` em `semana.js` |
| 11 | Os outros gráficos também usam essa regra? | Não: ficam com a da 106 (todos os dias já acabados com registos), e cada um diz de quantos dias é a média | O pedido diz que os outros gráficos ficam como estavam; mudar a regra mudava resultados esperados | Usar `smFull` em `pdFull` |
| 12 | Tocar num dia da semana | Abre os gráficos desse dia; «7 dias» volta. O período guardado para a próxima vez não muda | É o mesmo sítio, sem mudar de separador | `smday` em `semana.js` |
| 13 | Biberão nos tipos do ecrã do cronómetro | Só aparece lá quando está a contar; começa-se na folha do biberão, em «Contar o tempo deste biberão» | O desenho tem quatro tipos e com cinco os botões não cabiam numa linha | `rgDraw` em `registos.js` |
| 14 | Extração em «Mais registos» | Abre o formulário de sempre, com o botão «Começar o cronómetro» em cima | Quem só quer escrever a quantidade não ganha um toque a mais | `q` em `app.js` |
| 15 | Biberão com mais de 400 ml | A app pergunta uma vez se é mesmo e o segundo toque guarda | Apanha um zero a mais sem impedir nada | `BT_BIG` em `registos.js` |

## 16. As animações do Hoje andam em passos pequenos
- **Dúvida:** o desenho pede nuvens, lua e «z z» sempre a mexer. Assim, o Hoje parado gastava 28% de um processador, e na 106 gastava 0%.
- **O que escolhi:** o mesmo movimento, no mesmo tempo, em passos de um quarto a meio píxel. Desce para cerca de 4%.
- **Porquê:** a app fica muitas vezes aberta à noite, com pouca bateria, e o ponto 34 diz que as animações nunca atrasam um toque.
- **Como se desfaz:** em `app.css`, trocar `steps(…)` por `ease-in-out` nas quatro linhas `.an-…`. O ensaio T-107c15 fica vermelho.
