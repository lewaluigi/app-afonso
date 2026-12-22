# Triagem da auditoria (versão 102 de testes, commit fac1f8e)

Cada achado de gravidade 1 e 2 foi reproduzido de novo pela triagem, em contextos limpos (Chromium 390 x 844, pt-PT, Europe/Lisbon, rede externa bloqueada), com scripts próprios em `scripts/triagem/` (`t1.js` a `t8.js`). Capturas em `capturas/triagem/`. Onde houve dados semeados por JavaScript, o script di-lo. Os de gravidade 3 e 4 foram apenas juntos e desduplicados (**não reverificado**), exceto os quatro que a triagem baixou de gravidade.

## Os 10 mais graves

1. **T-01** «Apagar» na folha de edição apaga num toque, sem confirmação, sem «Anular» e sem forma de recuperar (PAI-01, DAD-01, DES-07; personas 1, 4, 7)
2. **T-02** O PDF para o pediatra omite a medicação não configurada (Paracetamol); o resumo em texto não diz dose nem hora (MAE-01, GRA-03, DAD-10; personas 3, 4, 6)
3. **T-03** O assistente ignora o nome do medicamento: conta todos e dá a última toma de outro (MAE-03, GRA-01; personas 3, 6)
4. **T-04** Perguntas sobre «o último mês» respondem com o dia de hoje ou o último registo (MAE-02, GRA-02; personas 3, 6)
5. **T-05** Médias diárias dividem sempre por 7, com dias anteriores ao primeiro registo e o dia de hoje a meio (MAE-04, GRA-06; personas 3, 6)
6. **T-06** «Perímetro cefálico» escrito na barra vira febre de 39,5 °C ou altura, ou perde-se (ASS-01; personas 5)
7. **T-07** Correções por texto criam registos novos em vez de corrigir (ASS-07; personas 5)
8. **T-08** «Adormeceu às 10 e acordou hoje às 6» deixa o bebé a dormir (ASS-06; personas 5)
9. **T-09** Depois dos 6 meses, ecrã e PDF apresentam uma medição antiga como a última (GRA-04; personas 6)
10. **T-10** Sonos sobrepostos somam-se sem aviso (DAD-02; personas 4)

## Contagens (antes → depois da triagem)

| | G1 | G2 | G3 | G4 | Total |
|---|---|---|---|---|---|
| **Total (únicos)** | 29 → 23 | 7 → 2 | 49 → 44 | 18 → 13 | 103 → 82 |
| 1 Pai de madrugada | 2 → 2 | 0 → 0 | 7 → 7 | 2 → 2 | 11 → 11 |
| 2 Avó | 2 → 1 | 4 → 0 | 8 → 12 | 0 → 0 | 14 → 13 |
| 3 Mãe no pediatra | 4 → 4 | 2 → 2 | 3 → 3 | 2 → 2 | 11 → 11 |
| 4 Dados | 2 → 3 | 0 → 0 | 8 → 7 | 3 → 3 | 13 → 13 |
| 5 Assistente | 13 → 13 | 0 → 0 | 7 → 7 | 1 → 1 | 21 → 21 |
| 6 Gráficos | 6 → 6 | 1 → 1 | 6 → 5 | 2 → 2 | 15 → 14 |
| 7 Design | 0 → 1 | 0 → 0 | 10 → 10 | 8 → 6 | 18 → 17 |

Método: «antes» conta cada achado dos sete relatórios uma vez, na persona do agente que o escreveu. «Depois» conta achados únicos: um achado partilhado conta uma só vez no total e uma vez em cada persona (agente) que o reportou, por isso as linhas das personas somam mais do que o total. A persona é quem reportou, não toda a gente que pode ser afetada. Dentro de cada gravidade ordena-se pelo número de personas; os empates seguem o juízo da triagem sobre o risco.

## Lista completa

### Gravidade 1: dados perdidos ou errados

- **T-01** «Apagar» na folha de edição apaga num toque, sem confirmação, sem «Anular» e sem forma de recuperar. Origem: [PAI-01](1-pai-madrugada.md), [DAD-01](4-dados.md), [DES-07](7-design.md). Gravidade 1. Personas: 1, 4, 7. Estado: reproduzido. Passos: Registar biberão 90 ml; tocar no registo; «Apagar». Aviso «Apagado» sem botões; continua apagado depois de recarregar; importar o JSON exportado antes dá «0 registos importados». Nota: É um toque deliberado num botão vermelho ou de apagar, mas colado a «Guardar». Ao deslizar há «Anular» (6 s, segundo PAI-01). A variante com cópia cifrada (DAD-01) não foi reverificada.
- **T-02** O PDF para o pediatra omite a medicação não configurada (Paracetamol); o resumo em texto não diz dose nem hora. Origem: [MAE-01](3-pediatra.md), [GRA-03](6-graficos.md), [DAD-10](4-dados.md). Gravidade 1. Personas: 3, 4, 6. Estado: reproduzido. Passos: Registar Paracetamol e febre; Diário, Semana, «PDF para o pediatra». Só aparece «Vitamina D: registada em 7 dos últimos 7 dias». Nota: DAD-10 (gravidade 3, resumo em texto sem dose nem hora) juntou-se aqui; a parte do texto não foi reverificada.
- **T-03** O assistente ignora o nome do medicamento: conta todos e dá a última toma de outro. Origem: [MAE-03](3-pediatra.md), [GRA-01](6-graficos.md). Gravidade 1. Personas: 3, 6. Estado: reproduzido. Passos: Ter 6 tomas de Paracetamol e 22 de Vitamina D. «Quantas vezes dei paracetamol este mês?» responde 28. «Quando foi o último paracetamol?» responde Vitamina D às 09:00. Nota: Risco clínico: pode levar a decidir mal a dose seguinte.
- **T-04** Perguntas sobre «o último mês» respondem com o dia de hoje ou o último registo. Origem: [MAE-02](3-pediatra.md), [GRA-02](6-graficos.md). Gravidade 1. Personas: 3, 6. Estado: reproduzido. Passos: Com 39,2 °C no início do mês e 36,7 °C ontem, «Que febre teve no último mês?» responde «Temperatura · hoje … 36,7 °C»; nos medicamentos, só a Vitamina D. Nota: A etiqueta «hoje» está visível, mas a pergunta não é respondida nem recusada.
- **T-05** Médias diárias dividem sempre por 7, com dias anteriores ao primeiro registo e o dia de hoje a meio. Origem: [MAE-04](3-pediatra.md), [GRA-06](6-graficos.md). Gravidade 1. Personas: 3, 6. Estado: reproduzido. Passos: 8 biberões de 100 ml ontem e 1 hoje; Semana e PDF mostram média 129 ml e 1,3 refeições.
- **T-06** «Perímetro cefálico» escrito na barra vira febre de 39,5 °C ou altura, ou perde-se. Origem: [ASS-01](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: Escrever «Perímetro cefálico 39,5» (fica temperatura 39,5 «Febre»); «A cabeça mede 39» (fica altura 39 cm); frase da consulta perde a cabeça. Nota: Visível na folha de confirmação; a frase completa da consulta tem aviso.
- **T-07** Correções por texto criam registos novos em vez de corrigir. Origem: [ASS-07](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Fralda com xixi», depois «Engano, era cocó»: ficam duas fraldas. «O último biberão foi às 10h30, não às 11»: nasce um biberão às 15:00 sem ml. Nota: A segunda frase tem aviso «Não percebi: foi».
- **T-08** «Adormeceu às 10 e acordou hoje às 6» deixa o bebé a dormir. Origem: [ASS-06](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: Escrever a frase, confirmar 22:00 e guardar: sono sem fim e uma nota «acordou hoje às 6».
- **T-09** Depois dos 6 meses, ecrã e PDF apresentam uma medição antiga como a última. Origem: [GRA-04](6-graficos.md). Gravidade 1. Personas: 6. Estado: reproduzido. Passos: Bebé de 9 meses, pesos 3,4, 4,9 e 6,35 (semeados): PDF diz «Última medição: 4,9»; o ecrã avalia o percentil dessa. Só com o peso recente, o PDF não tem página de crescimento. Nota: A frase partida «A última medição está .» do relatório não foi reproduzida.
- **T-10** Sonos sobrepostos somam-se sem aviso. Origem: [DAD-02](4-dados.md). Gravidade 1. Personas: 4. Estado: reproduzido. Passos: Diário, + Adicionar, Sono 08:00 a 11:00 e outro 09:00 a 11:00: «5h 00m» de sono em 3 horas. Nota: Variante com dois telemóveis não reverificada.
- **T-11** Minutos por lado divididos a meio. Origem: [ASS-02](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Dez minutos de cada lado» guarda 5+5; «12 à esquerda e depois 8 à direita» guarda 6+6.
- **T-12** Uma pergunta sobre ontem é guardada como refeição de sólidos. Origem: [AVO-02](2-avo.md). Gravidade 1. Personas: 2. Estado: reproduzido. Passos: «mostra o que comeu ontem», «Sim, às 12:36», «Guardar»: sólidos «mostra o que ontem». Nota: Há dois ecrãs antes de guardar e «Anular» no aviso final.
- **T-13** No ecrã de madrugada o mosaico «Fralda» conta só o último xixi. Origem: [PAI-02](1-pai-madrugada.md). Gravidade 1. Personas: 1. Estado: reproduzido. Passos: Xixi às 02:00, cocó às 05:00, ecrã de madrugada: «Fralda 3h 00m». O ecrã normal diz «Cocó agora mesmo».
- **T-14** «Biberão de 150 mas só bebeu 100» cria dois biberões (250 ml). Origem: [ASS-05](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: Escrever a frase, «Fórmula», guardar. Nota: A folha mostra «2 registos».
- **T-15** Hora de início e de fim da mamada não dão a duração. Origem: [ASS-03](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Começou a mamar às 14h20 e acabou às 14h45»: pergunta a duração e guarda 14:20 a 14:30.
- **T-16** «Menos um quarto» e «menos dez» são ignorados. Origem: [ASS-04](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Às três menos um quarto» propõe 15:00; «onze menos um quarto» 11:00; «duas menos dez» 14:00. Nota: A app pergunta a hora, mas já com o valor errado.
- **T-17** «Últimos 7 dias» no assistente soma 8 dias. Origem: [GRA-05](6-graficos.md). Gravidade 1. Personas: 6. Estado: reproduzido. Passos: Biberões diários; «Quantos ml de biberão nos últimos 7 dias?»: 6000 ml em 60 biberões; as 7 barras da Semana somam 5200.
- **T-18** «No rabinho» é lido como «banho» e a temperatura perde-se. Origem: [ASS-09](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Trinta e sete e seis no rabinho» fica só a nota «37 e 6 nora banho».
- **T-19** Sono de duração zero quando falta o início. Origem: [ASS-08](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Acordou há 5 minutos, tinha adormecido às duas», «Saltar», guardar: 14:55 a 14:55. Nota: Tem avisos «Falta a hora» e «Não percebi».
- **T-20** «Ontem» entra no nome do medicamento. Origem: [ASS-11](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Dei-lhe o ben-u-ron ontem às quatro da tarde»: medicamento «Ben-u-ron ontem».
- **T-21** «Fralda seca» é guardada com fezes duras. Origem: [ASS-10](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: Escrever «Fralda seca», «Saltar», guardar: cons = dura, sem xixi nem cocó (com «Os dois»: xixi e cocó, dura).
- **T-22** Duas fraldas com duas horas viram uma, à hora atual. Origem: [ASS-12](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Duas fraldas de xixi esta manhã, uma às 8 e outra às 10»: uma fralda às 15:00. Nota: Há aviso «Não percebi», com botão «Registar».
- **T-23** Água é registada como biberão de leite. Origem: [ASS-13](5-assistente.md). Gravidade 1. Personas: 5. Estado: reproduzido. Passos: «Deu um gole de água, uns 20 ml»: só oferece Fórmula ou Leite materno; conta como refeição.

### Gravidade 2: erro que impede a tarefa

- **T-24** Não há forma de mostrar ou exportar o último mês. Origem: [MAE-05](3-pediatra.md), [GRA-07](6-graficos.md). Gravidade 2. Personas: 3, 6. Estado: reproduzido. Passos: PDF, resumo e ligação só cobrem 7 dias (PDF: 16/12 a 22/12); não há escolha de período. Nota: É uma função em falta. Ligação e resumo não reverificados em separado.
- **T-25** A lista de Saúde corta aos 40 registos sem avisar. Origem: [MAE-06](3-pediatra.md). Gravidade 2. Personas: 3. Estado: reproduzido. Passos: Mais de 40 temperaturas e tomas; Bebé: 40 linhas exatas, sem «ver mais». Nota: O histórico continua no Diário, dia a dia. Uma febre antiga desaparece quando há 40 registos mais recentes; no meu ensaio a de 06/12 ainda cabia.

### Gravidade 3: confusão ou demora

- **T-26** Cronómetro da mama parte o número (madrugada e letra grande). Origem: [PAI-04](1-pai-madrugada.md), [DES-01](7-design.md). Gravidade 3. Personas: 1, 7. Estado: não reverificado. Passos: Cronómetro a mais de 10 min na madrugada, ou letra «Muito grande».
- **T-27** Botões «Ligar 112» ficam no fim das folhas. Origem: [PAI-06](1-pai-madrugada.md), [AVO-08](2-avo.md). Gravidade 3. Personas: 1, 2. Estado: não reverificado. Passos: Folha de febre; «Quando procurar ajuda urgente».
- **T-28** Imperial mistura unidades (PDF, Peso, avisos de febre em °C). Origem: [MAE-09](3-pediatra.md), [DAD-07](4-dados.md). Gravidade 3. Personas: 3, 4. Estado: não reverificado. Passos: Unidades Imperial; PDF e temperatura.
- **T-29** Gráficos sem estado vazio, sem valores ou legenda, texto minúsculo. Origem: [GRA-12](6-graficos.md), [GRA-13](6-graficos.md), [DES-16](7-design.md). Gravidade 3. Personas: 6, 7. Estado: não reverificado. Passos: Semana sem dados; Peso; «quanto comeu hoje?».
- **T-30** Palavras, datas e nomes partidos ou cortados com letra grande. Origem: [AVO-10](2-avo.md), [DES-02](7-design.md), [DES-03](7-design.md). Gravidade 3. Personas: 2, 7. Estado: não reverificado. Passos: Letra grande: Diário, Bebé, Lembretes.
- **T-31** Campo de «Perguntar» estreito, texto de ajuda cortado, tapa sugestões. Origem: [AVO-11](2-avo.md), [DES-12](7-design.md). Gravidade 3. Personas: 2, 7. Estado: não reverificado. Passos: Hoje, Perguntar.
- **T-32** Erros e confirmações só em aviso curto, sem assinalar o campo. Origem: [AVO-14](2-avo.md), [DES-08](7-design.md). Gravidade 3. Personas: 2, 7. Estado: não reverificado. Passos: Guardar formulário incompleto.
- **T-33** Com letra a 150% ou mais, o aviso de registo sai partido e tapa o ecrã. Origem: [AVO-01](2-avo.md). Gravidade 3. Personas: 2. Estado: reproduzido. Passos: Letra base 32 px; biberão 90: aviso de 1079 px de altura, uma letra por linha; a 24 px, 274 px. Nota: BAIXADO de 2 para 3: o registo fica guardado, o aviso sai em menos de 7 s e «Anular» fica parcialmente visível (y de -28 a 67). Reproduzido.
- **T-34** «O que o bebé comeu ontem?» não é percebida e só oferece «hoje». Origem: [AVO-03](2-avo.md). Gravidade 3. Personas: 2. Estado: reproduzido. Passos: Escrever a frase num contexto limpo: «Queres saber…» com «Refeições · hoje». Nota: BAIXADO de 2 para 3: «quanto comeu ontem?» e o Diário respondem. Reproduzido; «o que comeu ontem» respondeu bem quando feita depois de outras perguntas e falhou em contexto limpo.
- **T-35** «Peito» de outra hora grava 10 minutos à esquerda por omissão. Origem: [AVO-04](2-avo.md). Gravidade 3. Personas: 2. Estado: reproduzido. Passos: Registo de outra hora, Peito, mudar só o início, Guardar. Nota: BAIXADO de 1 para 3: a 100% o campo com «10» está visível antes de «Guardar»; só com letra a 200% fica fora do ecrã. Reproduzido.
- **T-36** Não há ajuda de utilização: «ajuda» não é percebida e a página Ajuda só tem diagnósticos. Origem: [AVO-05](2-avo.md), [AVO-06](2-avo.md). Gravidade 3. Personas: 2. Estado: reproduzido. Passos: Escrever «ajuda»: «Não percebi nenhum registo». Mais, Ajuda: diagnósticos, versão e privacidade. Nota: BAIXADO de 2 para 3: em Mais há o cartão «O que esta app faz», que explica as funções. Reproduzido. Visto na triagem (uma vez): esse cartão fala em «Início», «Histórico» e «Definições», nomes que os separadores não têm.
- **T-37** Tempos sem legenda no ecrã de madrugada. Origem: [PAI-03](1-pai-madrugada.md). Gravidade 3. Personas: 1. Estado: não reverificado.
- **T-38** Aviso anterior tapa botões da folha da temperatura. Origem: [PAI-05](1-pai-madrugada.md). Gravidade 3. Personas: 1. Estado: não reverificado.
- **T-39** «Editar» no aviso «Apagado» não faz nada. Origem: [PAI-07](1-pai-madrugada.md). Gravidade 3. Personas: 1. Estado: não reverificado.
- **T-40** Com alertas e cronómetros, os mosaicos da madrugada saem do ecrã. Origem: [PAI-08](1-pai-madrugada.md). Gravidade 3. Personas: 1. Estado: não reverificado.
- **T-41** Cronómetro de mamada esquecido é guardado sem aviso. Origem: [PAI-09](1-pai-madrugada.md). Gravidade 3. Personas: 1. Estado: não reverificado.
- **T-42** Definições e Ajuda escondidas atrás do círculo com a inicial. Origem: [AVO-07](2-avo.md). Gravidade 3. Personas: 2. Estado: não reverificado.
- **T-43** Com letra grande quase não se vê conteúdo em Hoje. Origem: [AVO-09](2-avo.md). Gravidade 3. Personas: 2. Estado: não reverificado.
- **T-44** Registar algo de ontem exige «Registo de outra hora». Origem: [AVO-12](2-avo.md). Gravidade 3. Personas: 2. Estado: não reverificado.
- **T-45** «Só ver» sem explicação de como obter o código. Origem: [AVO-13](2-avo.md). Gravidade 3. Personas: 2. Estado: não reverificado.
- **T-46** Registos de um bebé não são enviados enquanto se vê o outro. Origem: [DAD-03](4-dados.md). Gravidade 3. Personas: 4. Estado: não reverificado.
- **T-47** Dois pais sem rede duplicam a toma de vitamina. Origem: [DAD-04](4-dados.md). Gravidade 3. Personas: 4. Estado: não reverificado.
- **T-48** Registo apagado volta se o outro telemóvel o editar depois. Origem: [DAD-05](4-dados.md). Gravidade 3. Personas: 4. Estado: não reverificado.
- **T-49** Tema, tamanho do texto e unidades são por bebé. Origem: [DAD-06](4-dados.md). Gravidade 3. Personas: 4. Estado: não reverificado.
- **T-50** Entrar com convite avisa como se houvesse registos. Origem: [DAD-08](4-dados.md). Gravidade 3. Personas: 4. Estado: não reverificado.
- **T-51** Reposição conta registos que ninguém vê. Origem: [DAD-09](4-dados.md). Gravidade 3. Personas: 4. Estado: não reverificado.
- **T-52** Sem gráfico de temperatura ou medicação; dia antigo custa muitos toques. Origem: [MAE-07](3-pediatra.md). Gravidade 3. Personas: 3. Estado: não reverificado.
- **T-53** Sem tabela de medições no PDF nem percentis no resumo. Origem: [MAE-08](3-pediatra.md). Gravidade 3. Personas: 3. Estado: não reverificado.
- **T-54** Nota com sobras da frase do peso. Origem: [ASS-14](5-assistente.md). Gravidade 3. Personas: 5. Estado: não reverificado.
- **T-55** «Afinal foram 120» e «Apaga o último registo» não são aceites. Origem: [ASS-15](5-assistente.md). Gravidade 3. Personas: 5. Estado: não reverificado.
- **T-56** «Não percebi bem a hora» sem ter sido dita hora. Origem: [ASS-16](5-assistente.md). Gravidade 3. Personas: 5. Estado: não reverificado.
- **T-57** Vacina e soro ficam em texto solto. Origem: [ASS-17](5-assistente.md). Gravidade 3. Personas: 5. Estado: não reverificado.
- **T-58** «Já não tem febre» abre o ecrã de emergência. Origem: [ASS-18](5-assistente.md). Gravidade 3. Personas: 5. Estado: não reverificado.
- **T-59** «Quando mamou pela última vez?» ignora o biberão. Origem: [ASS-19](5-assistente.md). Gravidade 3. Personas: 5. Estado: não reverificado.
- **T-60** Expressões de tempo vagas ficam à hora atual ou perdem-se. Origem: [ASS-20](5-assistente.md). Gravidade 3. Personas: 5. Estado: não reverificado.
- **T-61** Resumo de dia passado dá PDF da semana atual e mistura dados de hoje. Origem: [GRA-08](6-graficos.md). Gravidade 3. Personas: 6. Estado: não reverificado.
- **T-62** Fraldas não aparecem na barra de 24 horas. Origem: [GRA-09](6-graficos.md). Gravidade 3. Personas: 6. Estado: não reverificado.
- **T-63** «Mais longo» pode exceder o sono total do dia. Origem: [GRA-10](6-graficos.md). Gravidade 3. Personas: 6. Estado: não reverificado.
- **T-64** Fraldas por dia, intervalo e crescimento no mês sem resposta direta. Origem: [GRA-11](6-graficos.md). Gravidade 3. Personas: 6. Estado: não reverificado.
- **T-65** Iniciais dos dias em português nas outras línguas. Origem: [DES-04](7-design.md). Gravidade 3. Personas: 7. Estado: não reverificado.
- **T-66** «→ Direita» por traduzir no cronómetro. Origem: [DES-05](7-design.md). Gravidade 3. Personas: 7. Estado: não reverificado.
- **T-67** «Dar outra vez» num medicamento nunca dado. Origem: [DES-06](7-design.md). Gravidade 3. Personas: 7. Estado: não reverificado.
- **T-68** Alvos abaixo de 44 px na confirmação do texto. Origem: [DES-09](7-design.md). Gravidade 3. Personas: 7. Estado: não reverificado.
- **T-69** Hora cortada em formato de 12 horas. Origem: [DES-10](7-design.md). Gravidade 3. Personas: 7. Estado: não reverificado.

### Gravidade 4: estética

- **T-70** «1 refeições». Origem: [PAI-11](1-pai-madrugada.md), [DAD-13](4-dados.md). Gravidade 4. Personas: 1, 4. Estado: não reverificado.
- **T-71** Cor das fezes repetida dezenas de vezes. Origem: [MAE-10](3-pediatra.md), [GRA-15](6-graficos.md). Gravidade 4. Personas: 3, 6. Estado: não reverificado.
- **T-72** Pontos das fraldas tapam o centro do Relógio. Origem: [GRA-14](6-graficos.md), [DES-15](7-design.md). Gravidade 4. Personas: 6, 7. Estado: não reverificado.
- **T-73** «Perguntar» colado aos mosaicos. Origem: [PAI-10](1-pai-madrugada.md). Gravidade 4. Personas: 1. Estado: não reverificado.
- **T-74** Nome do medicamento truncado. Origem: [ASS-21](5-assistente.md). Gravidade 4. Personas: 5. Estado: não reverificado.
- **T-75** Eixos de crescimento com valores pouco redondos. Origem: [MAE-11](3-pediatra.md). Gravidade 4. Personas: 3. Estado: não reverificado.
- **T-76** Ponto decimal em vez de vírgula. Origem: [DAD-11](4-dados.md). Gravidade 4. Personas: 4. Estado: não reverificado.
- **T-77** CSV imperial com carácter invisível e separadores misturados. Origem: [DAD-12](4-dados.md). Gravidade 4. Personas: 4. Estado: não reverificado.
- **T-78** Quatro textos abaixo do contraste 4,5:1. Origem: [DES-11](7-design.md). Gravidade 4. Personas: 7. Estado: não reverificado.
- **T-79** Diagnóstico do microfone com rótulo na vertical. Origem: [DES-13](7-design.md). Gravidade 4. Personas: 7. Estado: não reverificado.
- **T-80** Traduções que ficam em português. Origem: [DES-14](7-design.md). Gravidade 4. Personas: 7. Estado: não reverificado.
- **T-81** Controlos diferentes para a mesma função. Origem: [DES-17](7-design.md). Gravidade 4. Personas: 7. Estado: não reverificado.
- **T-82** Hierarquia fraca e cor de ação igual à do sono. Origem: [DES-18](7-design.md). Gravidade 4. Personas: 7. Estado: não reverificado.

## Saíram

Nenhum achado de gravidade 1 ou 2 falhou por inteiro a reprodução. Nenhum foi retirado; o que mudou:

- **Baixados para 3:** AVO-01, AVO-03 e AVO-05/06 (de 2), AVO-04 (de 1). Razões em cada entrada.
- **Juntos a outro achado (duplicados):** PAI-01 + DAD-01 + DES-07; MAE-01 + GRA-03 + DAD-10; MAE-03 + GRA-01; MAE-02 + GRA-02; MAE-04 + GRA-06; MAE-05 + GRA-07; PAI-04 + DES-01; PAI-06 + AVO-08; MAE-09 + DAD-07; GRA-12 + GRA-13 + DES-16; AVO-10 + DES-02 + DES-03; AVO-11 + DES-12; AVO-14 + DES-08; AVO-05 + AVO-06; PAI-11 + DAD-13; MAE-10 + GRA-15; GRA-14 + DES-15.
- **Partes que saíram ou ficaram por confirmar:** a frase partida «A última medição está .» (GRA-04) não apareceu no meu ensaio; a recuperação por cópia cifrada (DAD-01) e o sono em dobro com dois telemóveis (DAD-02) não foram reverificados (a primeira foi testada com o JSON, o segundo num só telemóvel); a 200% com «Muito grande» (AVO-01) não foi reverificado; em AVO-03, «o que comeu ontem» pode responder bem depois de outras perguntas.

## O que funcionou bem e não deve ser mexido

- Registo rápido: mamada, troca de lado, fralda e biberão em um ou dois toques, botões grandes e em baixo; o toque duplo em «Xixi» não duplicou (PAI, AVO, DES).
- «Anular» depois de registar e depois de parar mamada ou sono (PAI, ASS).
- Totais por dia certos, incluindo o sono que atravessa a meia-noite, iguais entre Hoje, Diário, Semana, resumo e PDF (PAI, MAE, GRA). Exceção: sonos sobrepostos (DAD-02) e as médias.
- Assistente: nada é gravado sem folha de confirmação; percebe quantidades, horas relativas comuns, cor e consistência do cocó, várias ações numa frase; «hoje», «ontem» e «quanto comeu ontem?» respondem certo (ASS, AVO, GRA).
- Dados: dois bebés não se misturam; funciona sem rede; partilha (servidor imitado) converge sem perdas; cópia cifrada repõe campo a campo sem duplicar; mudar de língua ou unidades não altera o guardado (DAD).
- Curvas da OMS e percentis corretos até aos 6 meses; PDF rápido, sem rede, legível, com perguntas para a consulta; ligação para o pediatra em dois toques (MAE, GRA).
- Alerta de febre com 112 e SNS 24; ecrã de madrugada escuro, legível e com alvos grandes (PAI, DES).
- Contraste de texto bom (só quatro casos abaixo de 4,5:1); sem deslocação horizontal no tamanho normal nas 5 línguas; cores das fezes com nome (DES).

## Limites da triagem

Sem telemóvel real, microfone, Supabase real nem Android: a letra a 200% é simulada no Chromium. Nos scripts de `scripts/4-dados/`, a frase das cópias de teste passou a vir da variável de ambiente `FRASE_TESTE` antes do envio.
