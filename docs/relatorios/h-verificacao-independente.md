NÃO APROVADA: commit 8336f25 (versão 106). Uma falha bloqueia.

Verificação de 27/12/2026, na cópia `ver106`. Dados todos inventados. Nada foi corrigido. Guiões e saídas em `h-verificador/` (antes de correr: `. h-verificador/env.sh`).

## Falhas

### 1. BLOQUEIA: em onças, as barras do assistente mostram mililitros

- **Passos:** unidades imperiais; biberões de vários dias; perguntar «quanto bebeu de biberão ontem». Ou `node h-verificador/oncas.js`.
- **Esperado:** valores por cima das barras em onças, como o resto da resposta.
- **Obtido:** resposta «13 oz», e por cima das barras «370, 385, 370, 385», sem unidade. O texto para o leitor de ecrã diz 12,5 oz e 13 oz. Captura: `h-verificador/1-assistente-oncas.png`.
- **Causa:** `askChart` em `answer.js` escreve `String(Math.round(d.v))` sem converter. É novo na 106: na 105 as barras não tinham valor escrito.
- **Porque bloqueia:** é um número no assistente que não bate com o registo na unidade da pessoa, sem aviso. Só acontece em onças e só quando a resposta é sobre a quantidade de leite.

### 2. LISTA, gravidade média, no limite da regra: em onças, gráfico e resto da app diferem 0,1 oz

- **Passos:** em onças, um biberão de 120 ml, ou uma semana de biberões escritos em meias onças.
- **Esperado:** o mesmo número em todo o lado.
- **Obtido:** 120 ml dá «4,1 oz» no gráfico e «4 oz» em Hoje, no Dia, no assistente e no resumo. 220 ml dá «7,4 oz» no gráfico e «7,5» na tabela do PDF. Na média semanal, gráfico e resumo diferem em 15 de 60 semanas (por exemplo 20,7 e 20,8 oz).
- **Causa:** `grOz` arredonda à décima; `U.oz` puxa para a meia onça mais perto; o resumo arredonda primeiro a mililitros. A diferença nunca passou de 0,1 oz (cerca de 3 ml), por isso não a dei como bloqueio. Convém corrigir com a falha 1.

### 3. LISTA, média: «Consulta» sem consulta registada, as setas prendem

- **Passos:** 90 dias de registos, nenhuma consulta com data; Gráficos, «Consulta», tocar em ‹. `node h-verificador/varios.js`.
- **Esperado:** passar ao período anterior e poder voltar.
- **Obtido:** mostra 25/10 a 23/11, mas › fica desligada e ‹ não avança mais. O aviso continua a dizer «Por agora estão aqui os últimos 30 dias», o que já não é verdade. No redesenho seguinte do ecrã salta sozinho para 24/11 a 23/12.
- **Causa:** `if (none) grOff = 0` corre depois de os dias já estarem contados. As datas escritas e os números batem certo entre si.

### 4. LISTA, média: atualização a meio com `periodos.js` antigo, o separador Gráficos não abre

- **Passos:** `node h-verificador/meia-atualizacao.js <web-beta da 105>`: só `periodos.js` vem da 105.
- **Esperado:** a app dá pela mistura e recarrega-se.
- **Obtido:** abre, mas tocar em «Gráficos» não faz nada (`pdSleeps is not defined`) até reabrir a app. Hoje, Diário e Relógio funcionam.
- **Causa:** `askdata.js` cria `pdGaps` quando falta, e era essa função que `app.js` procurava para dar pela mistura.
- **Parecido, menos grave:** `extras.js` novo com `app.js` antigo abre, mas PDF e resumo falham (`repAt is not defined`) até à abertura seguinte. Em 50 misturas, 6 com uma destas duas falhas. Nenhuma perdeu registos e todas ficaram boas à segunda abertura.

### 5. LISTA, média: 320 px com letra a 200%, palavra partida no Resumo

- **Obtido:** «Alimenta / ção» (pt) e «Alimenta / tion» (fr) na primeira linha do Resumo. `h-design.md` diz que neste tamanho não há palavras partidas. Captura: `h-verificador/5-resumo-320-200.png`.

### 6. LISTA, média: letra a 200%, a barra de Guardar tapa parte do erro

- **Passos:** Adicionar: Peito, sem minutos, Guardar (320 px em pt e fr, 390 px em pt-BR).
- **Obtido:** vê-se «Falta dizer quantos minutos» e a última palavra fica por baixo da barra. O campo a vermelho está à vista e dá para deslizar. Captura: `h-verificador/6-erro-tapado-320-200.png`.

### 7. LISTA, baixa: em «Só ver», «Ver as curvas de crescimento» leva a Hoje

- **Passos:** `node h-verificador/so-ver.js`. Acontece também em Resumo, linha «Crescimento».
- **Esperado:** ver as curvas, ou o botão não aparecer. **Obtido:** abre Hoje, sem explicação.

### 8. LISTA, baixa: acessibilidade dos gráficos

- O nome do desenho para o leitor de ecrã não diz que é uma média: «Quanto bebeu de biberão? 218 ml.» O texto ao lado diz «por dia, em média».
- Quem usa teclado ou leitor de ecrã só ouve «Toca no gráfico»: nada diz que as setas funcionam.
- Escolher um período com o teclado perde o foco, que volta ao início da página.
- Num só dia, a tabela das fraldas não está por hora: 09:35 xixi, 06:35 xixi, 13:35 cocó, 09:35 cocó. As setas seguem a mesma ordem.

### 9. LISTA, baixa: dia da mudança da hora, a escala das horas não acompanha

- **Passos:** Gráficos, Dia, 25/10/2026. **Obtido:** o biberão das 06:00 está cerca de 9 pontos à direita de «06h», como se fosse 06:43. O valor escrito está certo.

### 10. LISTA, baixa: valores e palavras

- Uma temperatura impossível que venha de um ficheiro (375 °C) aparece como máxima, com 178 linhas no desenho, e entra nos alertas do PDF. No ecrã não se consegue escrever; não vi se a 105 fazia igual.
- O Dia escreve «266.1 ml» com ponto e Hoje escreve «266,1 ml». O Dia já fazia assim na 105.
- Em francês, o mesmo é «selles» e «caca» no mesmo cartão e no PDF.

## O que verifiquei

| Ponto | Como | Resultado |
|---|---|---|
| Números | `numeros.js`, conta minha, sono minuto a minuto: número grande, período anterior, legenda, tabela, toque, valor por cima da barra, Hoje, PDF, texto, resumo e 3 perguntas ao assistente; 1, 7, 14, 30, 60 e 90 dias; duas mudanças da hora, sonos pela meia-noite e sobrepostos, apagados, cronómetro a correr, onças e °F | 215 conjuntos ao acaso. Última forma: 83 295 de 83 295 iguais. Corrida anterior de 150: 184 020 de 184 074; as 54 diferenças eram do meu guião, que esperava «40 °C» em vez de «40,0 °C» |
| 0 dias, peso impossível | `extremos.js` | sem registos não há desenhos; 5400 kg não entra e fica «por confirmar» |
| Curvas da OMS | `pdf.js`, contra percentis publicados que conheço, aos 9, 12, 18 e 24 meses | iguais |
| Passar de 101, 102, 103, 104 e 105 para a 106 e voltar | `passagem.js 1`, 628 registos em cada | iguais nos dois sentidos |
| Ficheiros misturados | `passagem.js 2`, 50 misturas 105 e 106 | nenhuma perda; falha 4 |
| Horas duvidosas | `horas.js`, 4284 casos, 5 línguas, ditado, conversa e conversas de 25 sessões, com e sem `nbHours` | nenhuma hora mudada, nenhum registo a mais ou a menos, nada gravado sozinho, texto escrito não afetado, nenhum medicamento com hipóteses diferentes sem aviso |
| Corrigir e reler | `reler.js`, 8 casos | registos iguais; a dúvida só fica se a hora duvidosa se mantiver |
| Medicamentos | `voz-ecra.js` | com hora em dúvida, não grava sem dose escrita ou «Não sei a dose» |
| Secção 6 | `seccao6.js`, 105 contra 106, 4 temas e letra a 200% | botões grandes, folhas, alerta de febre, madrugada e cores das fezes iguais. Mudou só o previsto: `--sym` na madrugada (está na secção 1), a dica «Outra (ml)» e larguras a 200% |
| Ecrãs | capturas em 5 línguas, 320 e 390 px, 100% e 200%, claro, escuro e madrugada; vi uma parte delas (lista em baixo) | falhas 5 e 6; sem texto por traduzir no que vi; nenhum texto medido abaixo de 4,5 de contraste em 5 ecrãs e 4 temas |
| Privacidade | nomes com HTML nos gráficos; pedidos para fora bloqueados e contados | nenhum pedido para fora, nenhum HTML executado |

## Erros de propósito

14 na cópia `ver106-mut` (`erros.py`, saída em `erros-saida.txt`). Sem erro, os seis ensaios usados passam. Apanhados 8, não apanhados 6.

| N.º | Erro | Ensaio que apanha |
|---|---|---|
| 1 | o dia escolhido entra no seu período anterior | **nenhum** de desenho (contas, graficos, periodo) e graficos; o meu `numeros.js` apanha |
| 2 | linhas da escala em °F fora do sítio | **nenhum** de desenho (febre, graficos, grelha) e graficos |
| 3 | noite e sestas trocadas | desenho (contas) e graficos |
| 4 | intervalos de mais de 8 h desaparecem | desenho (contas) |
| 5 | medicamento só ouvido numa hipótese distante é ignorado | **nenhum**: horas-duvidosas passa |
| 6 | a dúvida atrasa a hora do registo uma hora | **nenhum**: horas-duvidosas passa. É a regra principal; o meu `horas.js` apanha |
| 7 | alertas só a partir de 38,5 °C | desenho (resumo) |
| 8 | perder peso aparece como «Mais» | desenho (crescimento) |
| 9 | vacina conta como consulta | desenho (periodo) |
| 10 | a app não dá pela falta de `graficos.js` | **nenhum** de desenho (graficos) e atualizar. `atualizar-partida` não acabou em 260 s: sem conclusão |
| 11 | dias antes do primeiro registo como «sem registos» | graficos e numeros |
| 12 | o toque mostra o dia ao lado | graficos |
| 13 | mediana errada | desenho (contas) e graficos |
| 14 | valores das barras do assistente trocados de dia | **nenhum** de desenho (contas, graficos, resumo, outros), numeros e respostas. A falha 1 passou pela mesma razão |

Só corri os ensaios indicados. Os 5 e 6 podem ser apanhados na zona voz, que não corri.

## O que não verifiquei

- Telemóvel real, Safari, leitor de ecrã real e APK. Usei Chromium e li a árvore de acessibilidade.
- Zonas inteiras do verificador e zona voz, por instrução. Som real também não.
- Atualização com o service worker verdadeiro: só pelo ensaio `atualizar` que já existe, que passou. As minhas misturas são servidas sem ele.
- Sincronização entre dois telemóveis com versões diferentes, e troca de bebé nos gráficos.
- Vi capturas de: Hoje, Gráficos (dia, 7 dias, consulta), Peso, Saúde, Dia, Relógio, Mais, folhas de registo, Resumo e ajuda urgente. Nem todas em todas as línguas e temas. Não vi Consultas, Marcos e Leite, nem o PDF em es, en e pt-BR.
