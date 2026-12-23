# Auditoria: Mãe na consulta do pediatra (versão 102 de testes, fac1f8e)

Ambiente: Chromium, 390 x 844, pt-PT, Europe/Lisbon, 22/12/2026 por volta das 12:30, pedidos externos bloqueados. Servidor da ligação do pediatra imitado.

Dados: boas-vindas, peso e comprimento ao nascer e três medições feitas pela interface. O resto de um mês (22/11 a 22/12, 553 registos: refeições, sono, fraldas, Vitamina D, um episódio de febre de 05/12 a 07/12 até 39,2 °C e outro a 20/12, Paracetamol, um sintoma, uma nota, uma pergunta) foi semeado por JavaScript com `put(ev())`. Bebé A, rapariga, nascida a 01/10/2026. Scripts em `scripts/3-pediatra/`.

Verificação dos números (calculados à parte, `truth.py`): os valores por dia do PDF e do resumo (refeições, minutos de peito, ml, sono, fraldas, temperatura máxima) batem certo. Os percentis (peso 5,45 kg, comprimento 58,5 cm, PC 39 cm: entre P15 e P50) e o ganho de 148 g por semana também batem certo com as tabelas que a app usa.

### MAE-01: O PDF para o pediatra não mostra o Paracetamol nem doses ou horas de medicação
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Registar Paracetamol (não configurado nas Definições) a 20/12 às 04:30, com dose 0,6 ml. (2) Diário > Semana > «PDF para o pediatra».
- O que aconteceu: a secção «Medicação e vitaminas» diz só «Vitamina D: registada em 6 dos últimos 7 dias.». A palavra Paracetamol não aparece em nenhuma página, apesar de haver a temperatura 38,3 °C no mesmo dia. O resumo em texto e a ligação dizem só «Vitamina D, Paracetamol» na linha do dia, sem hora, dose nem número de tomas.
- O que era esperado: todas as tomas do período, com data, hora, nome e dose.
- Captura: capturas/3-pediatra/pdf-1.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes (dados do mês e contexto limpo, `repro.js`)
- Opinião: é o achado mais sério para a consulta: o médico pode concluir que não foi dado nada para a febre. Causa provável: `buildReport` (extras.js) só percorre `s.meds`.

### MAE-02: Perguntas sobre «o último mês» respondem com o dia de hoje ou o último registo
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Com febre de 39,2 °C a 06/12 e 36,7 °C ontem. (2) Escrever na barra «Que febre teve no último mês?» e Enter. (3) Repetir com «Que medicamentos tomou no último mês?».
- O que aconteceu: resposta «Temperatura · hoje», «Última temperatura ... 36,7 °C». Na medicação, só a última Vitamina D, sem o Paracetamol. «Qual foi a temperatura mais alta em dezembro?» não responde (pergunta «Queres saber…»). «Mostra o resumo do último mês» é tratada como registo não percebido.
- O que era esperado: resposta sobre o mês (máxima, dias com febre, medicamentos), ou dizer claramente que não sabe responder a esse período.
- Captura: capturas/3-pediatra/assistente-ultimo-mes.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes (as duas primeiras perguntas)
- Opinião: a etiqueta «hoje» está visível, mas com pressa lê-se «36,7» como resposta à febre do mês.

### MAE-03: «Quantas vezes dei paracetamol este mês?» conta todos os medicamentos
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Ter Paracetamol (6 tomas em dezembro) e Vitamina D. (2) Perguntar «Quantas vezes dei paracetamol este mês?».
- O que aconteceu: «Medicação · este mês: 27» (6 de Paracetamol mais 21 de Vitamina D). No contexto limpo, com mais Vitamina D, responde 48 (continuam a ser 6 de Paracetamol). O gráfico por baixo mostra só 16 a 22.
- O que era esperado: 6.
- Captura: capturas/3-pediatra/assistente-ultimo-mes.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### MAE-04: As médias diárias dividem sempre por 7, mesmo com dias sem registos e com o dia de hoje a meio
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Começar a usar a app: 8 biberões de 100 ml ontem e 1 hoje. (2) Diário > Semana > «PDF para o pediatra».
- O que aconteceu: «Média ... 129 ml» e «1,3» refeições, com cinco linhas a zero (dias anteriores ao primeiro registo). No mês completo, os dias inteiros têm 7 refeições e em média 213 ml de biberão, e o PDF diz 6,6 e 196 porque conta hoje (até às 12:30) como um dia inteiro. O mesmo no resumo em texto, na ligação e na vista Semana.
- O que era esperado: média só dos dias completos com registos, com indicação de quantos dias foram, e hoje assinalado como incompleto.
- Captura: capturas/3-pediatra/pdf-dois-dias-1.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### MAE-05: PDF, resumo e ligação só cobrem 7 dias; não há forma de exportar o último mês
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Ter febre de 05/12 a 07/12. (2) Diário > Semana: PDF, «Resumo em texto» e «Ligação para o pediatra»; Mais > Dados e privacidade > «Resumo semanal».
- O que aconteceu: todos cobrem 16/12 a 22/12. O episódio de 39,2 °C e as 5 tomas desses dias não aparecem (só a pergunta escrita pela Mãe o menciona). Não há escolha de período. Só «Exportar CSV/JSON», que não serve para mostrar na consulta.
- O que era esperado: escolher 7, 30 dias ou «desde a última consulta», ou pelo menos uma secção com as febres e a medicação do último mês.
- Captura: capturas/3-pediatra/pdf-1.jpg
- Gravidade: 2
- Confiança: confirmado duas vezes

### MAE-06: A lista de Saúde corta aos 40 registos sem avisar e a febre pode desaparecer
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Ter Vitamina D diária, temperaturas e medicação durante um mês. (2) Bebé > Saúde, descer até ao fim.
- O que aconteceu: a lista (temperaturas, medicação, sintomas e notas misturados) acaba em 02/12; a temperatura de 24/11 não aparece. No contexto limpo, com mais tomas de Vitamina D, a febre de 39,2 °C de 06/12 já não aparece. Não há «ver mais», filtro nem aviso.
- O que era esperado: todo o histórico (por partes), com filtro por tipo.
- Captura: capturas/3-pediatra/bebe-saude-fim.jpg
- Gravidade: 2
- Confiança: confirmado duas vezes
- Opinião: a Vitamina D diária ocupa a maior parte dos 40 lugares (`slice(0, 40)` em `vHealth`).

### MAE-07: Não há gráfico de temperatura nem de medicação, e chegar a um dia antigo custa muitos toques
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Diário > Semana. (2) Diário > Dia e tocar em «‹» até 05/12.
- O que aconteceu: a Semana tem sono, refeições, biberão e fraldas, só dos últimos 7 dias; nenhum gráfico de temperatura ou medicação em lado nenhum que eu tenha encontrado (Hoje, Diário, Bebé). Para ver 05/12 foram 17 toques, sem seletor de data. O cartão do dia mostra refeições, sono e fraldas, mas não a temperatura máxima nem a medicação.
- O que era esperado: curva de temperatura com as tomas marcadas e salto direto para uma data.
- Captura: capturas/3-pediatra/diario-dia-febre.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### MAE-08: Faltam a tabela de medições no PDF e os percentis no resumo e na ligação
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Registar três medições e os valores ao nascer. (2) Criar o PDF, o resumo em texto e a ligação.
- O que aconteceu: o PDF tem só os três gráficos e «Última medição: 5,45 (entre os percentis 15 e 50)», sem data nem unidade; não há lista das medições com datas e valores (nos gráficos não há valores nos pontos). O resumo em texto tem só a última medição e nenhum percentil. A ligação tem as três medições, sem percentis e sem o peso e comprimento ao nascer.
- O que era esperado: tabela com data, idade, peso, comprimento, PC e percentil de cada um, nos três formatos.
- Captura: capturas/3-pediatra/pdf-2.jpg e capturas/3-pediatra/ligacao-pediatra.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### MAE-09: Em imperial, o PDF mistura °F com ml, kg e cm
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Mais > Língua, país e unidades > Unidades: Imperial. (2) Criar o PDF. (3) Abrir Bebé > Peso.
- O que aconteceu: no PDF as temperaturas saem em °F (100,9 °F), mas a coluna é «Biberão (ml)» com valores em ml e os gráficos são «Peso (kg)», «Comprimento (cm)», «Perímetro cefálico (cm)». No ecrã Peso, o gráfico está em kg e a lista por baixo em lb e in.
- O que era esperado: um só sistema de unidades em cada documento e ecrã.
- Captura: capturas/3-pediatra/pdf-imperial-1.jpg
- Gravidade: 3
- Confiança: visto uma vez

### MAE-10: A cor das fezes repete-se dezenas de vezes
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Registar fraldas com cocó amarelo durante a semana. (2) Criar PDF ou resumo.
- O que aconteceu: «amarelo» aparece 17 vezes seguidas, a ocupar várias linhas.
- O que era esperado: agrupar («amarelo: 17 fraldas, 16/12 a 22/12») e destacar apenas cores fora do habitual.
- Captura: capturas/3-pediatra/resumo-texto.jpg e capturas/3-pediatra/ligacao-pediatra.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes

### MAE-11: Os eixos dos gráficos de crescimento têm valores pouco legíveis
- Persona: Mãe na consulta
- Passos para reproduzir: (1) Bebé > Peso ou página 2 do PDF.
- O que aconteceu: o eixo do peso mostra 2,3 · 4,1 · 5,9 · 7,6 · 9,4; o do comprimento 44 · 51 · 58 · 65 · 71.
- O que era esperado: graduação em valores redondos (por exemplo de 1 em 1 kg e de 5 em 5 cm).
- Captura: capturas/3-pediatra/crescimento-peso.jpg e capturas/3-pediatra/pdf-2.jpg
- Gravidade: 4
- Confiança: confirmado duas vezes
- Opinião: este achado é sobretudo de gosto e leitura, não de erro.

## O que funcionou bem
- Os valores diários do PDF, do resumo e da ligação batem certo com os dados.
- Percentis e ganho de peso corretos; curvas de rapariga quando o sexo é rapariga, com a fonte (OMS) e o aviso de que não é diagnóstico.
- PDF criado de imediato, sem rede, legível, com acentos corretos, perguntas para a consulta e data de geração.
- Ligação para o pediatra: criada em dois toques, abriu com o servidor imitado, diz até quando está disponível e tem botão para imprimir.
- A temperatura de 38,0 °C ou mais aparece assinalada como «Febre».
- «Quanto pesa?» e «Qual é o percentil do peso?» respondem bem.
- Registar medições com vírgula decimal funciona.

## O que não consegui testar
- Partilha nativa do PDF no Android (APK) e impressão num telemóvel real.
- Servidor real da ligação (só imitado), expiração aos 7 dias e anulação da ligação.
- Curvas depois dos 6 meses e curvas de rapaz.
- PDF noutras línguas, voz e microfone.
- Conferência das tabelas da OMS embutidas contra a fonte oficial (sem rede; só conferi os cálculos feitos sobre elas).
