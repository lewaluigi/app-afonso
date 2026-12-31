# Progresso da 111: a voz

Pedido inteiro em `docs/111-PEDIDO.md`. Quem retomar começa aqui.

## 110
- `guarda-110`: `47f6ad410f4e51668247150ab05e7ba5303e543f`. O verificador aprovou o `57cf334`; o que veio depois são duas correções: uma linha na lista das ações e a mistura de ficheiros novos e antigos durante a atualização (`remLastBox is not defined` perdia a frase; agora não).
- «Verificar tudo» 52842621680 no `47f6ad4`: verde. Na passagem anterior (52829789159), `t108-menos` falhou por tempo e passou sozinho; a falha da zona `atualizacao` era verdadeira e é a que está corrigida.
- Emulador 52849565488 no mesmo SHA: verde.
- `ccr-live-110`: `5027e84060a8e6215526dc853269e166bc665229`, «Verificar tudo» 52860128939 verde. A 110 está fechada; não vai para a versão final.

## Medidas da 111
1500 frases novas de 10 pessoas inventadas; 748 de trabalho, o resto selado. «Certas» conta também as que fazem a pergunta certa.

| Frases de trabalho | 110: certas | 110: à primeira | 111 agora: certas | 111 agora: à primeira |
|---|---|---|---|---|
| pt-PT (448) | 62,7 | 46,4 | 95,3 | 90,8 |
| pt-BR (75) | 54,7 | 40,0 | 94,7 | 92,0 |
| en (75) | 56,0 | 44,0 | 98,7 | 90,7 |
| es (75) | 46,7 | 33,3 | 94,7 | 88,0 |
| fr (75) | 56,0 | 38,7 | 97,3 | 92,0 |

Erros graves nas frases de trabalho, 110: 16 perigos sem 112, 10 valores errados dados como certos, 5 gravações sem confirmação. 111 agora: 0, 0 e 0.

Estes números são das frases que se usaram para corrigir. Só valem como prova os das frases seladas, ainda por abrir.

## Primeira metade selada, aberta (745 frases): falhou

| | 110: certas | 110: à primeira | 111: certas | 111: à primeira |
|---|---|---|---|---|
| Tudo | 58,1 | 44,2 | 81,9 | 77,7 |
| pt-PT (446) | 59,4 | 46,2 | 83,9 | 80,0 |
| pt-BR (74) | 56,8 | 43,2 | 79,7 | 77,0 |
| en (75) | 61,3 | 45,3 | 72,0 | 64,0 |
| es (75) | 53,3 | 36,0 | 80,0 | 73,3 |
| fr (75) | 53,3 | 40,0 | 84,0 | 82,7 |

Frases com erro grave: 19 na 110, 8 na 111. As 748 de trabalho davam 95,7: a diferença são as frases que se usaram para corrigir. Passou a trabalho (`frases/v1s-*`).

Segunda volta: 1050 frases novas de 7 pessoas novas; 543 de trabalho (`frases/v2-*`) e 504 seladas (`seladas/v2-*`). Antes de corrigir, as de trabalho deram 76,2 certas, 68,9 à primeira, 8 com erro grave. Os primeiros relatórios de dois escritores citaram 37 frases; essas ficaram todas no lado do trabalho.

## Acertos no medidor (não são melhorias da app)
- Folha da consulta, gráficos e títulos das folhas noutras línguas passaram a ser reconhecidos.
- Parar um cronómetro a falar guarda-o, como o botão: já não conta como gravação sem confirmação.
- Nome de medicamento vazio não é inventado: a folha pede-o.
- A linha pequena «Não percebi nenhum medicamento nesta frase» já não conta como pergunta falhada.

## Ensaios antigos mudados, e porquê
- `t107-voz-quantidade`, `t108-voz-notas`, `pixel-94`, `varios`: a pergunta «Que leite?» deixou de aparecer sozinha antes da folha e passou para dentro dela, com os mesmos botões, a última resposta em primeiro lugar e nenhuma escolhida. Os ensaios procuravam-na no sítio antigo. O que se exige do resultado não mudou.
- `nano`: a frase que servia de exemplo de dúvida («ficou com a fralda cheia de coisa amarela e mole») já se percebe sem o modelo. Usa-se outra que continua em dúvida.

- `t107-inventario`, `t108-inventario`, `t107-hoje`, `t109-hoje`: o aviso solto «Vitamina D: está na hora» deu lugar ao cartão dos medicamentos («Por dar: Vitamina D», com «Marcar como dado»), porque o dono pediu que apareça uma só vez. Continua a exigir-se o nome, o botão, estar em cima da refeição e ver-se sem deslizar. «Reparações aprendidas» chama-se agora «O que aprendi».
- `registo`: «blá blá blá» era ignorado; agora mostra os botões dos registos, sem nada para guardar («nunca "Não percebi" sem saída»).
- `app`: perguntava «hoje» de madrugada, antes de haver registos de hoje, e falhava também na 110. Tem agora uma hora fixa.
- `linguas`: só à quinta-feira, «qui 31, até às 01:26» no PDF em português passava por palavra francesa. O dia e o resto da linha veem-se agora em separado, e nenhum dos dois deixou de ser visto.
- A medida `avaliar.js` ficou mais dura: «Não percebi» com os botões à vista passou a contar como falha.

## Som (medido no GitHub, 150 frases em 8 gravações, vozes artificiais)
Só com a escuta livre do Vosk: 20,9% das palavras certas, 12,9% dos registos certos ou com a pergunta certa. De 1045 falhas, 953 são mal ouvidas e 92 mal percebidas. O modelo sem internet que a app usa é brasileiro e de notícias: «bebeu leite da mama direita 10 minutos» sai «minutos».
A partir daqui a app ouve duas vezes o mesmo som, a segunda com as frases dos registos (`vozgram.js`), e escolhe. Primeira amostra (14 frases em 8 gravações): de 10,7% para 25,9%. O reconhecimento da Google, que é o normal com internet, não foi testado.

## Antes e depois, com a mesma régua (a dura), testado localmente
Certas ou com a pergunta certa; entre parênteses, erros graves. A 111 é o `65c8e5a`.

| Frases de trabalho | 110 | 111 |
|---|---|---|
| v1 (748, já lidas pelos corretores) | 56,4% (30) | 97,3% (0) |
| v1s (745, primeira selada, já aberta) | 54,8% (19) | 93,4% (6) |
| v2 (543, já lidas) | 49,0% (17) | 92,8% (6) |
| v3 (524, nunca lidas quando se mediu) | 51,7% (22) | 84,0% (8) |

A linha que vale é a da v3. Seladas por abrir: v2 (504) e v3 (523).

## PAUSA (31/12, pedida pelo dono)
**Tudo parado. Só se retoma quando o dono disser «CONTINUA», e em modo poupado:** no máximo 2 corretores; primeiro o da segurança, sozinho, com as causas 1, 2, 5 e 4; depois de cada causa, só os ensaios da zona; a bateria inteira só no fim da volta; escritores novos só com as 11 causas corrigidas; guardar no GitHub no fim de cada causa.

O que cada ramo tem (nada disto está na `guarda-111`, porque não foi medido depois de junto):
- `guarda-111-seguro` (`6c8b429`, a partir do `5535d38`, mais antigo): medicamentos, medidas, décimas e perigos ditos por outras palavras; ensaio `t111-seguro`. Faltam as medidas finais. Traz também o guia dos corretores e as instruções novas dos escritores (`docs/relatorios/kit-111/`).
- `guarda-111-pt` (`efe9401`, a partir do `906d310`): regras novas em `falado.js`, a meio e por ensaiar; frases para as causas 3, 9 e 10.
- `guarda-111-est` (`a2fc913`, a partir do `906d310`): só frases para as causas 3, 9, 10 e 11. A app não foi mexida.
- `guarda-111-geral` (`fb6fc83`, a partir do `906d310`): só o ensaio `t111-geral` (corrigir, lembretes, notas, palavras, sintomas). A app não foi mexida.

As 11 causas:
1. Perigo sem 112: regras novas no ramo seguro, feitas antes do teste de fora. Falta a tabela de todos os perigos por todas as línguas (vómito verde, em jato ou com sangue; lábios ou unhas azuis).
2. Alarme a mais: em parte no ramo seguro. Faltam o coto umbilical, o «azul» longe do corpo e os soluços em espanhol.
3. Emendas a meio: começada em português; nas outras línguas só há frases.
4. Corrigir um registo: por fazer; há ensaio.
5. Medicamento inventado: em parte no ramo seguro. Faltam o nome do bebé, «gotas da tarde» e «em cada narina».
6. Notas: por fazer; há ensaio.
7. Corretor de palavras: por fazer; há ensaio.
8. Sintomas em conversa: por fazer; há ensaio.
9. Duplicados: por fazer; há frases.
10. Horas ditas antes: começada em português; nas outras línguas só há frases.
11. Décimas em francês e espanhol: há regras no ramo seguro, por medir. Sem elas, as 36 frases do ramo est falham todas.

**Primeiro passo ao retomar:** juntar `guarda-111-seguro` à ponta da `guarda-111` numa cópia à parte, medir v1 a v3 e correr os ensaios da segurança; só depois a causa 1. O «Verificar tudo» 52881188297 e o som 52881190512, no `65c8e5a`, ficaram a correr no GitHub: ver o resultado antes de começar.

## O que falta
1. Acabar de correr os ensaios antigos na versão nova (voz-essencial com 20 000 frases incluído).
2. Abrir a metade selada; escritores novos para as duas seladas seguidas.
3. Som, verificador e fecho com `ccr-live-111`.

## Agentes
Nenhum saiu.
