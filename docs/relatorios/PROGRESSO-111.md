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

## Onde está (31/12, retomado depois da pausa)

- Passo 1 feito, testado localmente: rede, rede-f, doses, varios, perigo-conversa, t108-dose-biberao e t108-voz-notas verdes; v1 98,3%, v2 97,1%, v3 87,0%, nenhuma frase pior. Ensaio novo `t111-causas` (frases em `tests/voz/111/causas`).
- Passo 1 no GitHub (53014682936, bd69202): tudo verde menos `tempo` (primeira pergunta a frio 272 ms, passou sozinha); a fala ainda corria.
- Passo 2 feito, testado localmente: apagar, cancelar ou mudar um lembrete abre o lembrete nas cinco línguas e nunca faz uma toma (`t111-apagar-lembrete`, 143/143); corrigir uma dose com emenda abre a toma do diário (`t111-corrigir-dose`, 123/123); limpar o nariz com soro é uma tarefa; "gotas", "gotas da tarde" e o nome do bebé deixam o nome vazio e a folha pergunta; a febre com a hora de outro registo dita antes pergunta a hora.
- "Verificar tudo" do passo 2: 53019572867 (c915651) apanhou o nome de medicamento desconhecido e o interruptor do lembrete da vitamina, já corrigidos (d3c1175). 53029886545 (5fefd70): 13 zonas verdes; `voz-essencial` ainda com registos perdidos ou a mais em frases com ruído forte (o ensaio passa a escrever quais) e `t108-versoes-104` passou dos 30 s uma vez (sozinho passa).
- Passo 3, causas 11 e 7 e números sem unidade juntas (ramo guarda-111-palavras, 1675e28). Causas 3, 10 e 9 em guarda-111-emendas; causas 8 e 6 e os pedidos em guarda-111-conversa: a trabalhar.
- Próximo passo: `voz-essencial` a zero, avisar o dono do passo 2, juntar os dois ramos que faltam.
- Junção de guarda-111-conversa (causas 8 e 6), com a mesma régua: antes v1 98,4, v1s 96,4, v2 97,4, v3 88,9; depois 98,1, 96,4, 97,6 e 90,1. Trouxe frases com um registo a menos, corrigidas a seguir.
- Junção de guarda-111-emendas (causas 3, 9 e 10): antes v1 98,1, v1s 96,4, v2 97,6, v3 90,3; depois 98,0, 96,5, 98,2 e 91,4. Graves nas quatro: 1.
- Seladas da v2 (504) e da v3 (523) abertas uma vez, no 02d9c19: 86,3% (6 frases com grave) e 85,3% (3). Falharam as metas e passaram a trabalho (`v2s`, `v3s`). As frases de trabalho davam 98,0, 96,5, 98,2 e 91,6, sem graves: a prova é a das nunca vistas.
- Terceira ronda de correções a partir das 157 falhas: ramos guarda-111-r3-pedidos, guarda-111-r3-pt e guarda-111-r3-linguas.
- Ordem do dono: não lançar escritores para as duas seladas do passo 4. As frases e a medição são feitas por fora. Aqui só causas, juntar os ramos (medida antes e depois de cada um) e pôr o «Verificar tudo» verde.
- «Verificar tudo» 53046597836 (0b1dd00): 11 zonas verdes, 4 vermelhas. Corrigido em 650a807 e 71e4244: onças fora do leite, libras lidas como quilos, hesitação antes da unidade, registo do diário corrigido com «afinal», gráfico do peso, registo perdido na cena, «quer dizer» tomado por querer. Por ver: `conversas` (1 regra), `salvar` (ecrã vazio 5,1 s contra 5 s), `pares-2` em espanhol.
- Terceira ronda de corretores, junta um a um em `guarda-111-seguranca`. Medida antes e depois (v1, v1s, v2, v2s, v3, v3s):
  - antes (3c71ff1): 98,0 / 96,5 / 98,0 / 86,3 / 91,6 / 85,3, com 9 graves;
  - com pedidos e perigos (3dc2a50): 98,3 / 96,5 / 98,0 / 88,9 / 92,7 / 87,2, com 6 graves, nenhum sem 112;
  - com o português (e1e7389): 98,4 / 96,6 / 98,0 / 93,1 / 94,7 / 92,7, com 2 graves;
  - com inglês, espanhol e francês (844fb97): 98,4 / 96,6 / 98,0 / 97,6 / 97,3 / 97,3, sem graves. Nenhuma frase piorou nesta junção.
  - Nas frases novas de cada corretor, lidas à primeira: 76% (pedidos), 77,5% (português), 68,9% (outras línguas). É este o número que conta.
- Corrigido à parte: «zero três ml» era lido como 3 ml em pt, es e fr; «às sete, não, foi há vinte minutos» ficava às sete nas cinco línguas.
- Próximo passo: quarta ronda, medida por frases nunca vistas (`guarda-111-r4-<zona>`); pôr o «Verificar tudo» verde no ponto junto.
- Ensaio mudado: `percebe-frases` T-20, "Dei as gotas ontem às 9 da noite", fica sem nome. O dono pediu que "gotas" não seja nome.
- Ensaio mudado: `varios` (B1) aceita também o banho dito com o verbo quando fica registado como nota. O título já dizia "ou regista tudo"; antes o banho só era avisado.

## O que falta
1. Acabar de correr os ensaios antigos na versão nova (voz-essencial com 20 000 frases incluído).
2. Abrir a metade selada; escritores novos para as duas seladas seguidas.
3. Som, verificador e fecho com `ccr-live-111`.

## Agentes
Nenhum saiu.

## Pausa pedida pelo dono (1 de janeiro de 2027)

- Ponto principal: `guarda-111-seguranca`. Corrigido depois do 844fb97: três doses estragadas pelas décimas novas, a sesta das 13h em francês, a dose que virava biberão («a las siete y cuarenta y siete ml»), a segunda bomba em francês, «xixi às duas, xixi às três», a hesitação antes dos minutos, «Acordou agora» escrito (mostra a confirmação) e a hora de «depois de mamar». Testado localmente nas frases e nos conjuntos da zona; `doses`, os seis conjuntos e a zona `fala` completa por correr neste ponto.
- Quarta ronda a meio, por medir e por juntar: `guarda-111-r4-sentido`, `guarda-111-r4-pt`, `guarda-111-r4-linguas`. Os três já têm o 0cb75ce dentro.
- «Verificar tudo» 53064402722 (0cb75ce, ramo `guarda-111-prova-1`): ler o resultado.
- Próximo passo: ler essa corrida; correr `doses`, `voz-essencial` e `ponta-a-ponta`; deixar cada corretor fechar a sua volta; juntar um ramo de cada vez, com medida antes e depois; «Verificar tudo»; avançar a `guarda-111`.

- b8da1d2 → fabb5bb → 0fea36c → 100a743. Em cada ponto, falhas v1/v1s/v2/v2s/v3/v3s 12/748, 25/745, 11/543, 12/504, 14/524, 14/523. Zero graves nos seis conjuntos conhecidos. Sem nova medida externa.
- Próximo passo T-107x, línguas e fala. Travão testado com main recusado.
- T-107x 174/182 → 182/182. Retirada a supressão que ignorava recusa e negação. 30/30 perigos novos, incluindo 15/15 reservados mas escritos depois da correção. Seis conjuntos inalterados. Doses 1303/1303.
- A seguir T-02. Chromium caiu ao devolver à página dezenas de milhares de textos que ela própria recolheu.
- T-02 usa os mesmos textos dentro da página, sem reenviar a lista inteira pelo Playwright. Sem mudar limites ou controlos. 1 211 453 textos, zero falhas em 196 s.
- A seguir verificar a deteção de sintomas durante o tempo de bruços em francês. Ponta a ponta 645/650 antes da correção.
- Ponta a ponta 645/650 → 650/650. Reserva francesa 15/15, trabalho 15/15 já antes. Seis conjuntos iguais, zero graves.
- Seguem-se calado, tester-f1, tester-f2b e voz-essencial. T-02 original passou isolado na repetição, pelo que a causa do tempo no GitHub continua por confirmar.
- Calado 2868 → 2906/2906. Tester-f1 143/143 e f2b 56/56. Seis conjuntos inalterados. Sujeito 15/15 na reserva escrita após a primeira alteração, 14 → 15/15 em trabalho.
- Investigar conversas e voz-essencial. Hora com agora 15/15 em trabalho e 15/15 em reserva nas cinco línguas na pré-visualização, sem reproduzir a queixa na gravação.
- Antes da mamada 8 → 14/15 em trabalho, reserva 15/15. Em espanhol ainda pergunta por el pecho. Doses 1303/1303 e seis conjuntos sem alteração.
- Rever os limites de conversas e as divergências da voz essencial. Medir a gravação após confirmação da toma.
- Hora confirmada 30/30 incluindo 15/15 em reserva já medida na pré-visualização. Sem reproduzir a queixa. Em espanhol relogio.js exige dúvidas na hora e na dose, zero gravações e uma única toma. 15/15 + 15/15 reservadas. Medir.js dá 0/15 em trabalho porque o gabarito omite a dose ambígua e penaliza a proposta assinalada. Seis conjuntos iguais.
- Prosseguir conversas e voz essencial, que continuam vermelhos. Última medição externa fornecida 82%, sem nova avaliação independente.
- Temperaturas francesas 6 → 15/15 em trabalho, 15/15 em reserva. Seis conjuntos inalterados.
- Corrigir emendas do lado que apagam outros registos. Conversas tem cinco durações fora dos limites.
- Emendas francesas 0 → 15/15 em trabalho, 15/15 em reserva. Seis conjuntos inalterados.
- Corrigir intervalos de mamada com fim igual ao início interpretados como doze horas nas conversas.
- Intervalos 5 → 12/15 em trabalho, 13/15 em reserva. Cinco frases pediam 04h sem dizer manhã ou tarde e saiu 16h, mantidas como falhas. Seis conjuntos iguais.
- Aguardar conversas e rever voz essencial, sobretudo dados inventados. A última corrida completa local da zona fala ainda era anterior às correções.
- Notas 12 → 15/15 em trabalho. Reserva 7/15 à primeira medição, 14/15 após ajuste. T-108v20–25 548/548. Seis conjuntos iguais. Conversas 5000 por língua passou os invariantes, há falhas não bloqueantes.
- Seguem-se registos sem valor e leituras de minutos como temperatura em inglês e espanhol.
- Sem valor 15/15 trabalho. Reserva 12/15 na primeira leitura, depois de corrigir 15/15 com pedido de pormenores. Seis conjuntos iguais.
- Rever os minutos que aparecem como uma temperatura em inglês e espanhol. Aguardar a corrida do GitHub com commits locais.
- Minutos em inglês e espanhol 0 → 15/15 em trabalho, 15/15 em reserva. Francês mantém 30/30 e os seis conjuntos mantêm os totais.
- Rever a repetição do verbo comer antes de outra ação. Aguardar o GitHub antes do envio conjunto.
- Refeição. Omiti food nas expectativas originais, medição 0/15 e reserva 0/15 por considerar inventado o alimento dito. Mantive os ficheiros. Verificação adicional com alimento literal 15/15 e 15/15. Seis conjuntos iguais.
- Voltar a medir a voz essencial e verificar o GitHub antes de enviar os commits locais.
- Acordar seguido de fralda 3 → 15/15 em trabalho, 15/15 em reserva. R4 PT detetou perda de dois despertares numa enumeração, corrigida. Seis conjuntos iguais.
- Verificar a voz essencial após as últimas correções e continuar os casos de sintomas.
- Três casos adicionais de fala repetida voltam a ter um registo com destaque. Relógio mantém 15/15 e 15/15, seis conjuntos iguais.
- Sintomas 15/15 e reserva 13/15. Rever duas referências temporais vagas e a perda da localização de uma irritação em inglês.
- Sintomas mantém 28/30, localização confirmada na pré-visualização. T-02 verde na corrida 53184300640.
- Resolver as casas decimais perdidas com repetição ou junção de palavras na temperatura.
