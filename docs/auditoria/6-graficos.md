# Auditoria 6: gráficos, resumos e relatórios

Versão 102 de testes (commit fac1f8e), Chromium 390 x 844, pt-PT, Europe/Lisbon.

## Como testei

- Dados semeados por JavaScript (`scripts/6-graficos/lib.js`): registos escritos no localStorage no formato da app, com o relógio fixo em 22/12/2026 às 18:30. Bebé A, nascido a 13/09/2026. Quatro cenários: 0, 1, 7 e 90 dias (0, 21, 156 e 1988 registos). Num dia completo há 5 mamadas de 18 min, 3 biberões, noite das 22:00 às 05:00, 3 sestas e 8 fraldas.
- A app foi usada por toques. As perguntas foram escritas na folha «Perguntar».
- Os totais foram conferidos com um cálculo meu, sem código da app (`stats()` em `lib.js`). **Os totais por dia (refeições, peito, biberão, ml, sono, xixi, cocó) dos últimos 8 dias coincidem a 100% nos quatro cenários.** Os erros estão nas médias, nos períodos e no que se deixa de fora.
- Reproduções de gravidade 1 e 2 em contexto limpo: `repro.js` (tudo registado pela interface), `repro2.js`, `repro3.js`.

## Inventário de gráficos e resumos

| Onde | Elemento | Tipo | Captura (prefixo `capturas/6-graficos/`) |
|---|---|---|---|
| Hoje | 4 mosaicos (última refeição, sono, xixi, temperatura) | cartões com número | n90-01-hoje-ecra.jpg |
| Hoje | linha de resumo do dia e linha do tempo | texto e lista | n90-01-hoje.jpg, n0-01-hoje.jpg |
| Diário, Dia | barra de 24 h, 4 totais, lista | barra HTML | n0/n1/n7/n90-02-diario-dia.jpg |
| Diário, Relógio | relógio de 24 h e 4 totais | SVG | n*-03-diario-relogio.jpg |
| Diário, Semana | sono, refeições, ml de biberão, xixi/cocó (7 dias) | 4 gráficos de barras | n*-04-diario-semana.jpg |
| Diário | resumo diário e semanal em texto | texto | n90-05-resumo-dia.jpg, n*-05-resumo-semana.jpg |
| Diário | PDF: tabela de 7 dias, medicação, temperaturas, notas; curvas OMS | PDF | n0/n1/n90-09-pdf-1.jpg e -2.jpg, n90-09-relatorio.pdf |
| Bebé, Saúde | 2 cartões de sugestões, medicação configurada, lista de temperaturas, medicação, sintomas e notas (até 40, limite visto no código) | cartões e lista | n*-06-bebe-saude.jpg |
| Bebé, Peso | peso, comprimento e perímetro cefálico face à OMS, 0 a 6 meses, e lista | 3 gráficos de linhas | n*-07-crescimento-*.jpg |
| Bebé | Consultas, Marcos, Leite | listas, sem gráficos | n90-11-bebe-*.jpg |
| Sugestões | cartões de texto (próxima refeição, sono, ganho de peso, semana contra semana) | texto | n90-08-sugestoes.jpg |
| Perguntar | número grande, frases e mini gráfico de 7 barras | SVG | n90-10-perguntar-*.jpg |

## As perguntas dos pais (toques a partir de «Hoje»)

| Pergunta | Responde? | Onde e quantos toques | Gráfico | Qualidade |
|---|---|---|---|---|
| Quanto comeu? | Sim | Hoje: 0 (refeições e ml, sem minutos de peito). Diário: 1. Ontem: 2. Semana: 2. Perguntar: 1 e escrever | barras de refeições e de ml | Hoje boa. Semana fraca: média errada (GRA-06), sem minutos de peito |
| Quanto dormiu? | Sim | Hoje: 0. Diário: 1. Semana: 2. Perguntar: 1 e escrever | barra 24 h, relógio, barras | Boa para o dia. Média errada (GRA-06), «mais longo» confuso (GRA-10) |
| Fraldas por dia? | Parcialmente | Semana: 2 | barras empilhadas xixi/cocó | O gráfico serve. Barra do dia sem fraldas (GRA-09). «Por dia» no assistente dá só hoje (GRA-11) |
| Intervalo entre refeições? | Parcialmente | Sugestões: Bebé e «Ver todas», 2. Perguntar: 1 e escrever | nenhum | Só a mediana das últimas 48 h. Sem evolução nem maior intervalo do dia |
| Crescimento? | Sim até aos 6 meses | Bebé, Peso: 2 | linhas OMS | Boa até aos 6 meses. Depois errada (GRA-04) |
| Temperatura e febre? | Só a última | Hoje: 0 (última). Histórico: Bebé, 1 | nenhum | Fraca: sem gráfico nem resumo de febre. Assistente omite a febre (GRA-02) |
| Medicação? | Parcialmente | Bebé: 1 | nenhum | Lista boa. Assistente errado (GRA-01) e PDF omite (GRA-03) |
| Resumo para o pediatra? | Só 7 dias | Diário, Semana, PDF: 3 | tabela e curvas | Não há «último mês» (GRA-07) |

## Achados

### GRA-01: o assistente responde sobre outro medicamento e conta todos como se fossem o pedido
- Persona: pai ou mãe com o bebé com febre.
- Passos para reproduzir: (1) app vazia; (2) às 8:30 guardar temperatura 38,6; (3) às 9:30, Bebé, + Medicação, «Outra medicação…», nome «Paracetamol», Guardar; (4) às 14:30, + Medicação, «Vitamina D: dado agora»; (5) Hoje, Perguntar, «Quando foi o último paracetamol?»; (6) «Quantas vezes tomou paracetamol esta semana?».
- O que aconteceu: (5) «Última toma há 4h. Foi às 14:30. Vitamina D». (6) «2». Só há 1 toma de paracetamol. Com a semente de 90 dias respondeu «2» sem nenhum paracetamol nesta semana (eram 2 tomas de vitamina D). Com 1 dia respondeu «1» sem paracetamol nenhum.
- O que era esperado: só o paracetamol (9:30; 1 vez), ou dizer que não sabe filtrar por nome.
- Captura: capturas/6-graficos/repro-ui-ultimo-paracetamol.jpg, repro-ui-vezes-paracetamol.jpg, n90-10-perguntar-paracetamol.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes
- Opinião: é o achado mais perigoso desta missão, porque pode levar a decidir mal a dose seguinte.

### GRA-02: «Teve febre no último mês?» mostra só a última temperatura
- Persona: mãe na consulta.
- Passos para reproduzir: (1) guardar 38,6 °C; (2) horas depois guardar 36,8 °C; (3) Perguntar, «Teve febre no último mês?».
- O que aconteceu: «Última temperatura há 2h. 36,8 °C», com o cabeçalho «Temperatura · hoje». Não há nenhuma referência aos 38,6 °C. Com 90 dias (38,6 há dois dias e 38,2 há três) respondeu o mesmo. «Que medicamentos tomou no último mês?» também mostra só a última toma.
- O que era esperado: as febres do período, com datas e máximas; a lista dos medicamentos do período.
- Captura: capturas/6-graficos/repro-ui-febre.jpg, repro-ui-medicamentos.jpg, n90-10-perguntar-febre-mes.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### GRA-03: o PDF para o pediatra não inclui a medicação que não está configurada
- Persona: mãe na consulta.
- Passos para reproduzir: (1) ter tomas de «Paracetamol» (registadas como outra medicação) nos últimos 7 dias (semeado nos cenários 7 e 90); (2) Diário, Semana, «PDF para o pediatra».
- O que aconteceu: a secção «Medicação e vitaminas» tem só «Vitamina D: registada em 6 dos últimos 7 dias». A palavra «Paracetamol» não aparece em todo o PDF, apesar de haver febre de 38,2 e 38,6 no mesmo documento. O resumo em texto só mostra o nome na linha do dia, sem hora nem dose.
- O que era esperado: todas as tomas do período, com data, hora, nome e dose.
- Captura: capturas/6-graficos/n90-09-pdf-1.jpg (e n90-09-relatorio.pdf)
- Gravidade: 1
- Confiança: confirmado duas vezes (cenários de 7 e 90 dias; código `buildReport` só percorre `s.meds`)

### GRA-04: depois dos 6 meses e meio, o ecrã e o PDF tratam uma medição antiga como a última
- Persona: pais de um bebé com mais de 6 meses e meio.
- Passos para reproduzir: (1) nascimento a 20/03/2026 (9 meses), com medições, a última a 20/12 com 6,35 kg (semeado); (2) Bebé, Peso; (3) gerar o PDF.
- O que aconteceu: as medições depois dos 6,5 meses saem do gráfico. Com 7 dias de dados, o PDF diz «Última medição: 3,4 (entre os percentis 50 e 85)», que é o peso ao nascer, e o ecrã diz «A última medição está entre os percentis 50 e 85». Com 90 dias o PDF diz «Última medição: 3,9» e o ecrã «A última medição está .» (frase partida). O ecrã avisa que as curvas vão até aos 6 meses; o PDF não avisa.
- O que era esperado: a última medição real (6,35 kg) com data, sem percentil, e o aviso também no PDF, com as medições em tabela.
- Captura: capturas/6-graficos/repro-9m-crescimento.jpg, idade9m-pdf-2.jpg, idade9m-crescimento.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes
- Opinião: o PDF também não traz a data da «última medição» nem as unidades, mesmo antes dos 6 meses.

### GRA-05: «últimos 7 dias» no assistente soma 8 dias
- Persona: qualquer.
- Passos para reproduzir: (1) semente de 8 ou 90 dias; (2) Perguntar, «Quantos ml de biberão nos últimos 7 dias?» (ou tocar no filtro «últimos 7 dias»).
- O que aconteceu: «2500 ml. Em 23 biberões.» O gráfico por baixo tem 7 barras (16 a 22), que somam 2170 ml. 2500 inclui o dia 15.
- O que era esperado: 2170 ml em 20 biberões, igual às barras.
- Captura: capturas/6-graficos/repro-8dias-ultimos7.jpg, n90-10-perguntar-ml-7d.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes (causa: `nluRange` `'7d'` começa em `day(-7)`)

### GRA-06: as médias da semana dividem sempre por 7, com dias sem registos e com o dia de hoje a meio
- Persona: pai, mãe, pediatra.
- Passos para reproduzir: (1) app com um só dia de registos; (2) Diário, Semana; (3) PDF ou resumo semanal.
- O que aconteceu: com 7 refeições e 190 ml hoje, mostra «média 1», «média 27» ml e «média 1,6h» de sono; PDF e texto iguais («Médias diárias: 1 refeições · 27 ml»). Com 90 dias, todos os dias completos com 8 refeições, a média é 7,9, e a de biberão 310 ml quando os 6 dias completos dão 330, porque hoje ainda só vai nas 18:30.
- O que era esperado: média só dos dias completos com registos, a dizer quantos foram. O assistente já ignora os dias anteriores ao primeiro registo.
- Captura: capturas/6-graficos/n1-04-diario-semana.jpg, n1-09-pdf-1.jpg, n90-04-diario-semana.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### GRA-07: não há forma de mostrar ou exportar o último mês
- Persona: mãe na consulta mensal.
- Passos para reproduzir: (1) 90 dias de dados; (2) procurar no Diário, no Bebé e no resumo um período de 30 dias.
- O que aconteceu: só existem resumo de 1 dia, resumo de 7 dias, PDF de 7 dias e ligação de 7 dias. Para ver o dia de há um mês são 30 toques na seta, um por dia.
- O que era esperado: escolher 7, 14 ou 30 dias (ou «desde a última consulta»).
- Captura: capturas/6-graficos/n90-05-resumo-semana.jpg, n90-12-resumo-dia-passado.jpg
- Gravidade: 2
- Confiança: confirmado duas vezes

### GRA-08: no resumo de um dia passado, o botão PDF dá a semana atual e o texto mistura dados de hoje
- Persona: mãe.
- Passos para reproduzir: (1) Diário, recuar até 22/11; (2) «Resumo para o médico»; (3) tocar em «PDF».
- O que aconteceu: o PDF é «Últimos 7 dias: 16/12/2026 a 22/12/2026». O texto de 22/11 tem a idade de hoje e o «último registo de crescimento» de 20/12.
- O que era esperado: PDF do período que está no ecrã; idade e medição à data.
- Captura: capturas/6-graficos/n90-12-resumo-dia-passado.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### GRA-09: as fraldas não aparecem na barra de 24 horas, apesar de estarem na legenda
- Persona: qualquer.
- Passos para reproduzir: (1) um dia com fraldas; (2) Diário, Dia.
- O que aconteceu: a legenda tem «Fralda» a verde azulado, mas não há nenhuma marca dessa cor. As marcas medem 0 px de largura.
- O que era esperado: uma marca por fralda.
- Captura: capturas/6-graficos/n90-02-diario-dia.jpg (também n1 e n7)
- Gravidade: 3
- Confiança: confirmado duas vezes
- Opinião: a causa provável é o `width:0.00%` em linha que se sobrepõe ao `width:3px` de `.bar24 .np`; as refeições salvam-se por terem `min-width`.

### GRA-10: «mais longo» pode ser maior do que o sono total do dia
- Persona: qualquer.
- Passos para reproduzir: (1) um só sono noturno, das 22:00 de 21/12 às 05:00 de 22/12 (cenário de 1 dia); (2) PDF, linha de 21/12.
- O que aconteceu: «Sono 2h 00m, Mais longo 7h 00m». O sono é cortado à meia-noite, o «mais longo» não.
- O que era esperado: a mesma regra nos dois, ou explicar que o sono mais longo atravessa a meia-noite.
- Captura: capturas/6-graficos/n1-09-pdf-1.jpg
- Gravidade: 3
- Confiança: visto uma vez

### GRA-11: perguntas frequentes sem resposta direta no assistente
- Persona: pai ou mãe.
- Passos para reproduzir: (1) 90 dias; (2) Perguntar cada uma das frases abaixo.
- O que aconteceu: «Quantas fraldas por dia?» dá só hoje (6), sem média. «De quanto em quanto tempo come?» pede para escolher entre «Quando é o próximo» e «Refeições · hoje», nenhuma é o intervalo. «Quanto cresceu no último mês?» dá só a última altura (62 cm), sem variação nem peso.
- O que era esperado: média por dia; intervalo habitual; diferença de peso e altura no período.
- Captura: capturas/6-graficos/n90-10-perguntar-fraldas-dia.jpg, n90-10-perguntar-cresceu.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes (cenários de 1 e 90 dias)

### GRA-12: sem registos, a semana e o PDF mostram zeros como se fossem medidos
- Persona: quem começa a usar a app.
- Passos para reproduzir: (1) app sem registos, ou com um dia; (2) Diário, Semana; (3) PDF.
- O que aconteceu: 4 gráficos com 0h, 0, 0 e 0/0 e «média 0»; PDF com 7 linhas de zeros. Os dias anteriores à instalação aparecem como zero. No Peso, sem medições, o texto diz «A última medição está entre os percentis 50 e 85» (é o peso ao nascer) e a lista diz «Ainda sem medições».
- O que era esperado: estado vazio a explicar; dias sem registos marcados como «sem dados».
- Captura: capturas/6-graficos/n0-04-diario-semana.jpg, n0-09-pdf-1.jpg, n0-07-crescimento-kg.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### GRA-13: o mini gráfico do assistente não tem valores nem unidade
- Persona: qualquer.
- Passos para reproduzir: (1) Perguntar, «Quanto comeu hoje?».
- O que aconteceu: 7 barras só com o número do dia do mês por baixo; sem valores, unidade, escala ou título visível.
- O que era esperado: pelo menos o valor em cada barra.
- Captura: capturas/6-graficos/n90-10-perguntar-comeu-hoje.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### GRA-14: no relógio, os pontos das fraldas tapam o texto do centro
- Persona: qualquer.
- Passos para reproduzir: (1) um dia com 8 fraldas; (2) Diário, Relógio.
- O que aconteceu: pontos por cima de «9h 00m» e de «sono · 7 refeições»; o ponteiro da hora atual cruza o centro.
- O que era esperado: centro livre.
- Captura: capturas/6-graficos/n90-03-diario-relogio.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes

### GRA-15: a cor das fezes é uma lista de palavras repetidas
- Persona: pediatra.
- Passos para reproduzir: (1) 7 dias com cor registada; (2) PDF ou resumo semanal.
- O que aconteceu: «amarelo» repetido 20 vezes seguidas (no PDF, cada um com a data).
- O que era esperado: contagem por cor, com destaque para as cores de alerta.
- Captura: capturas/6-graficos/n90-09-pdf-1.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes

## O que funcionou bem

- Totais por dia certos nos quatro cenários, incluindo o sono que atravessa a meia-noite, e iguais entre Hoje, Diário, Relógio, Semana, resumo e PDF.
- A linha de resumo em Hoje responde a «quanto comeu, dormiu e quantas fraldas» sem toques.
- O assistente, em «hoje», «ontem» e «próxima refeição», responde com o número certo, compara com «ontem a esta hora» e separa sono de noite e de dia.
- As curvas da OMS até aos 6 meses, no ecrã e no PDF, são legíveis.
- O PDF cabe em 2 páginas, com tabela limpa, e é criado no telemóvel.
- Sem erros de JavaScript nem pedidos ao exterior nas sessões em que os registei.

## O que não consegui testar

- A ligação para o pediatra (precisa de servidor); vi só o texto que seria enviado (`shareText()`).
- Partilha do PDF no Android, notificações, ecrã bloqueado e leitura em voz alta num telemóvel real.
- O cartão «Enquanto estiveste fora» e o modo só de leitura: só os li no código, não entram neste inventário como testados.
- Unidades imperiais, outras línguas e modos escuro e madrugada (outras missões).

## Propostas do que falta (opinião, não são achados)

1. **Selector de período** (7, 14, 30 dias, desde a última consulta) na Semana, no resumo e no PDF.
2. **Temperatura:** gráfico de pontos no tempo com linha nos 38 °C e marcas das tomas de medicação por cima.
3. **Medicação:** grelha dias x medicamentos, e tabela de tomas no PDF.
4. **Intervalo entre refeições:** pontos por dia (hora de cada refeição), com mediana e maior intervalo.
5. **Alimentação:** barras empilhadas de peito (min) e biberão (ml) em vez de só contagem.
6. **Padrão de vários dias:** 7 a 14 barras de 24 h empilhadas (sono, refeições, fraldas), que mostra a rotina de relance.
7. **Crescimento:** curvas até aos 24 meses, tabela de medições no PDF e variação entre medições.
8. **Barras:** dias sem registos a tracejado, hoje marcado como «ainda a decorrer» e fora da média, toque numa barra abre o dia.
9. **Assistente:** filtrar medicação por nome e responder a «teve febre» com as ocorrências do período.
