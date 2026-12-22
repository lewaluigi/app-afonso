# Auditoria 5: assistente por texto

Versão 102 de testes (commit fac1f8e), `web-beta/` servida em 127.0.0.1:8905, Chromium 390 x 844, pt-PT, Europe/Lisbon, service worker bloqueado, rede externa bloqueada. 22/12/2026. Relógio fixado às 15:00 (page.clock) antes de cada frase.

## Método

- 60 frases inventadas sem ler `tests/voz`, escritas na barra «Escreve, fala ou pergunta», mais 10 variantes (61 a 70) para delimitar os erros.
- Cada frase num contexto limpo, sobre a mesma base **semeada por JavaScript** (`put()`): hoje biberão 120 ml fórmula às 11:00, peito esquerdo 07:30 (20 min), xixi 12:00, cocó 09:00, sesta 12:30 a 13:45, 36,8 °C às 08:00; ontem biberões 100 e 110 ml, sono 17:00 a 19:00, três fraldas, vitamina D; peso 5,1 kg a 01/12. Bebé nascido a 22/10/2026. Na frase 26 há uma sesta a decorrer desde as 14:00. As frases 53 e 55 têm uma frase anterior guardada.
- Perguntas intermédias: respondidas como um pai responderia («Sim, às …», «As duas», «Fórmula», «10 min», «Os dois»; senão «Saltar») nas frases repetidas; nas restantes da primeira passagem, «Guardar já».
- «Dados» é a diferença em `localStorage` antes e depois de guardar.
- Scripts: `scripts/5-assistente/` (`node run2.js 4 7 8` repete as frases pelo número).

Resultado das 60: **31 certas, 7 parciais, 19 erradas, 3 não percebidas** (estas 3 dizem honestamente que não perceberam).

Perceber contra mostrar: nas frases que deram registo, a folha de confirmação mostrou o mesmo que ficou nos dados. Os erros de dados nascem quase todos na **compreensão**. Os de **apresentação** são: avisos de «não percebi» sobre partes que foram aproveitadas (5, 47, 54) e a pergunta sobre uma hora que não foi dita (ASS-16). Como o ecrã de confirmação mostra o erro, um utilizador atento pode apanhá-lo; nas frases 4, 7, 8, 11, 14, 22, 28, 40, 46 e 55 não há nenhum aviso de erro (no máximo, a hora a amarelo).

## Achados

### ASS-01: perímetro cefálico vira febre ou altura, ou perde-se
- Persona: Pai ou Mãe depois da consulta.
- Passos para reproduzir: 1. Escrever «Perímetro cefálico 39,5» na barra e enviar. 2. Guardar. 3. Ver o Hoje.
- O que aconteceu: ficou uma **temperatura de 39,5 °C «Febre»** e o Hoje passa a mostrar «Contacta já o pediatra ou o SNS 24 / vai à urgência». «Perímetro cefálico 38 centímetros» (65) e «A cabeça mede 39» (66) ficam como **altura** (38 e 39 cm). Em «Na consulta: 5,4 kg, 59 cm e cabeça 39» (47) ficam peso e altura, a cabeça perde-se e o aviso diz que a frase inteira não foi percebida.
- O que era esperado: crescimento com perímetro cefálico (a app tem o campo).
- Captura: capturas/5-assistente/f46-resp.jpg, f46-hoje.jpg, f65-resp.jpg, f66-resp.jpg, f47-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-02: minutos por lado são divididos a meio
- Persona: Mãe ou Pai a registar a mamada.
- Passos: 1. «Esteve a mamar dez minutos de cada lado». 2. «As duas». 3. Guardar. Segundo caso: «Mamou à esquerda 12 minutos e depois 8 à direita», «Sim, às 14:48», guardar.
- O que aconteceu: primeiro caso, esquerda 5 e direita 5 (total 10). Segundo, esquerda 6 e direita 6 (total 12). No primeiro pergunta ainda «Que lado?».
- O que era esperado: 10 + 10; 12 + 8.
- Captura: f04-resp.jpg, f11-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-03: hora de início e de fim da mamada são ignoradas na duração
- Persona: Pai ou Mãe.
- Passos: 1. «Começou a mamar às 14h20 e acabou às 14h45». 2. «Sim, às 14:20», «As duas», «10 min». 3. Guardar.
- O que aconteceu: pergunta quanto tempo mamou (opções até 20 min) e guarda 14:20 a 14:30. Com «Guardar já» fica 14:20 a 14:20 (zero minutos). Igual com «Começou a mamar na esquerda às 10h e acabou às 10h20» (68): pergunta a duração.
- O que era esperado: 14:20 a 14:45 (25 min), sem perguntar a duração.
- Captura: f08-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-04: «menos um quarto» e «menos dez» são ignorados
- Persona: Pai ou Mãe.
- Passos: 1. «Fez um cocozão enorme às três menos um quarto» (relógio às 15:00). 2. Responder à hora proposta e guardar.
- O que aconteceu: propõe e guarda 15:00. «às onze menos um quarto» dá 11:00; «às duas menos dez» dá 14:00; «adormeceu às três menos dez» (48) dá 15:00.
- O que era esperado: 14:45, 10:45, 13:50, 14:50.
- Captura: f62-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes
- Opinião: a pergunta «Foi às 15:00?» convida a dizer que sim.

### ASS-05: «biberão de 150 mas só bebeu 100» cria dois biberões
- Persona: Pai ou Mãe.
- Passos: 1. «Ao meio-dia e meia tomou um biberão de 150 mas só bebeu 100». 2. «Fórmula». 3. Guardar.
- O que aconteceu: dois biberões às 12:30, 150 e 100 ml (250 ml no total), e pergunta «Que leite nos dois biberões?».
- O que era esperado: um biberão de 100 ml.
- Captura: f07-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-06: «adormeceu às 10 e acordou hoje às 6» deixa o bebé a dormir
- Persona: Pai ou Mãe de manhã.
- Passos: 1. «Ontem à noite adormeceu às 10 e acordou hoje às 6». 2. «Sim, às 22:00». 3. Guardar.
- O que aconteceu: sono iniciado ontem às 22:00 **sem fim** e uma nota «acordou hoje às 6». O Hoje mostra «A dormir desde as 22:00, 17:00:04» e o Diário passa a contar 16h 15m de sono.
- O que era esperado: um sono de 22:00 a 06:00.
- Captura: f28-hoje.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-07: as correções criam registos novos em vez de corrigir
- Persona: Pai ou Mãe que se enganou.
- Passos: 1. «Fralda com xixi», guardar. 2. «Engano, era cocó», guardar. Segundo caso: «O último biberão foi às 10h30, não às 11», saltar os ml, guardar.
- O que aconteceu: primeiro, fica a fralda de xixi **e** uma nova de cocó. Segundo, o biberão das 11:00 fica igual e nasce um **biberão novo às 15:00 sem quantidade**; a app pergunta «Quantos ml bebeu?».
- O que era esperado: alterar o registo existente, ou dizer que não sabe corrigir por texto e não criar nada.
- Captura: f55-resp.jpg, f54-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-08: sestas de zero minutos quando falta o início
- Persona: Pai ou Mãe.
- Passos: 1. «Acordou há 5 minutos, tinha adormecido às duas». 2. «Saltar» (ou «Guardar já»). 3. Guardar.
- O que aconteceu: sono de 14:55 a 14:55; «às duas» não é aproveitado (a app pergunta «A que horas adormeceu?» e marca «tinha adormecido» como não percebido). «Acordou às 14h, mamou dos dois lados e fez xixi» (51), sem sono a decorrer, grava 14:00 a 14:00 se se saltar.
- O que era esperado: 14:00 a 14:55; sem início conhecido, não guardar um sono de duração zero.
- Captura: f31-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-09: «no rabinho» é lido como «banho» e a temperatura perde-se
- Persona: Mãe ou Pai com o bebé doente.
- Passos: 1. «Trinta e sete e seis no rabinho». 2. «Sim, às 15:00». 3. Guardar.
- O que aconteceu: fica só uma **nota** com o texto «37 e 6 nora banho»; nenhuma temperatura. «Trinta e oito graus no rabinho» (69) grava 38,0 °C e ainda uma nota «Banho».
- O que era esperado: temperatura 37,6 °C; o texto escrito nunca ser alterado.
- Captura: f37-diario.jpg, f69-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-10: «Fralda seca» é guardada como fezes duras
- Persona: Pai ou Mãe.
- Passos: 1. «Fralda seca». 2. A app pergunta «Xixi, cocó ou os dois?»; saltar ou escolher. 3. Guardar.
- O que aconteceu: fralda com consistência «dura» (`cons: hard`); não há opção «nenhum». Com «Os dois» fica «Fralda: xixi e cocó, dura».
- O que era esperado: fralda seca, sem xixi nem cocó, sem consistência.
- Captura: f22-diario.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-11: «ontem» entra no nome do medicamento
- Persona: Mãe ou Pai.
- Passos: 1. «Dei-lhe o ben-u-ron ontem às quatro da tarde». 2. «Sim, às 16:00». 3. Guardar.
- O que aconteceu: medicamento com o nome **«Ben-u-ron ontem»**. Igual com «Dei-lhe o paracetamol ontem à noite» (67): «Paracetamol ontem», às 15:00 de ontem.
- O que era esperado: «Ben-u-ron», ontem às 16:00.
- Captura: f40-resp.jpg, f67-resp.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-12: duas fraldas com duas horas viram uma, na hora atual
- Persona: Pai ou Mãe.
- Passos: 1. «Duas fraldas de xixi esta manhã, uma às 8 e outra às 10». 2. Guardar.
- O que aconteceu: uma fralda às 15:00; aviso «Não percebi: esta manhã uma e outra às 10».
- O que era esperado: duas fraldas, 08:00 e 10:00.
- Captura: f20.jpg
- Gravidade: 1 (há aviso)
- Confiança: confirmado duas vezes

### ASS-13: água é registada como biberão de leite
- Persona: Pai ou Mãe.
- Passos: 1. «Deu um gole de água, uns 20 ml». 2. «Que leite?»: «Fórmula» ou «Saltar». 3. Guardar.
- O que aconteceu: biberão de 20 ml; o total do dia passa de 120 para 140 ml e a «Última refeição» passa a ser este. A pergunta não tem opção «água».
- O que era esperado: não contar como leite.
- Captura: f14-diario.jpg
- Gravidade: 1
- Confiança: confirmado duas vezes

### ASS-14: nota com sobras da frase do peso
- Persona: Mãe na consulta.
- Passos: 1. «Pesou 5 quilos e 300 gramas na consulta de hoje». 2. Guardar.
- O que aconteceu: peso 5,3 kg (certo) e uma nota «Gramas na consulta de hoje». Sem o «na consulta de hoje» (64) não há nota.
- O que era esperado: só o peso.
- Captura: f44-resp.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### ASS-15: «Afinal foram 120» e «Apaga o último registo» não são aceites
- Persona: Pai às 3 da manhã.
- Passos: 1. «Bebeu 90 ml agora», guardar. 2. «Afinal foram 120». Ou: «Apaga o último registo».
- O que aconteceu: «Não percebi nenhum registo», com botão «Registar»; nada muda. Não indica como corrigir ou apagar.
- O que era esperado: corrigir ou apagar com confirmação, ou dizer onde se faz.
- Captura: f53.jpg, f56.jpg
- Gravidade: 3
- Confiança: visto uma vez

### ASS-16: «Não percebi bem a hora» sem ter sido dita nenhuma hora
- Persona: Pai ou Mãe.
- Passos: 1. «Tem 38 e meio de febre».
- O que aconteceu: antes da confirmação aparece «Não percebi bem a hora. Foi às 15:00?» (agora). Acontece também em 37, 47 (duas vezes, uma por medida) e 48; noutras frases sem hora (35, 39) não pergunta.
- O que era esperado: assumir «agora» sem perguntar.
- Captura: f34-b.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### ASS-17: vacina e soro ficam em texto solto
- Persona: Pai ou Mãe.
- Passos: 1. «Levou a vacina dos dois meses hoje de manhã». 2. «Pus soro no nariz».
- O que aconteceu: a vacina fica como **Nota** (o calendário de vacinas não muda, e o número passa a «2»), hora 15:00 em vez de manhã; o soro fica como **Sintoma**.
- O que era esperado: perguntar se quer marcar a vacina no calendário; soro como cuidado ou nota.
- Captura: f43.jpg, f42.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes

### ASS-18: «Já não tem febre» abre o ecrã de emergência
- Persona: Pai ou Mãe.
- Passos: 1. «Já não tem febre».
- O que aconteceu: abre «Perguntar» com «liga já para o 112», SNS 24 e botões de chamada; nada é registado.
- O que era esperado: registar uma nota, ou responder com as últimas temperaturas.
- Captura: f38.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes
- Opinião: a cautela é defensável, mas a frase é uma boa notícia e a resposta assusta.

### ASS-19: «Quando é que ele mamou pela última vez?» ignora o biberão
- Persona: Avó, Pai ou Mãe.
- Passos: 1. Com peito às 07:30 e biberão às 11:00, perguntar «Quando é que ele mamou pela última vez?».
- O que aconteceu: «há 7h 30m, foi às 07:30» (peito). O cabeçalho diz «Peito · hoje» e há filtros para biberões.
- O que era esperado: a última refeição (11:00), ou dizer as duas.
- Captura: f57.jpg
- Gravidade: 3
- Confiança: confirmado duas vezes
- Opinião: depende do sentido de «mamar»; numa família que usa biberão é a refeição.

### ASS-20: expressões de tempo vagas
- Persona: Pai ou Mãe.
- Passos: 1. «Comeu meia papa de arroz ao almoço». 2. «Passou a tarde a dormitar, uma hora e meia ao todo».
- O que aconteceu: a papa fica às 15:00, sem pergunta, com «ao almoço» no texto do alimento. A segunda não gera registo (diz que não percebeu).
- O que era esperado: perguntar a hora.
- Captura: f09.jpg, f33.jpg
- Gravidade: 3
- Confiança: papa confirmado duas vezes; sesta vista uma vez

### ASS-21: nome do medicamento truncado
- Persona: Pai ou Mãe.
- Passos: 1. «Demos-lhe as gotas para as cólicas há uma hora».
- O que aconteceu: medicamento «Para cólicas» (a hora 14:00 está certa).
- O que era esperado: «Gotas para as cólicas».
- Captura: f41.jpg
- Gravidade: 4
- Confiança: visto uma vez

## Tabela das 60 frases

Relógio: 22/12 15:00. «→ P:» indica pergunta intermédia.

| N.º | Frase | Esperado | Obtido no ecrã | Obtido nos dados | Veredicto |
|---|---|---|---|---|---|
| 1 | O bebé bebeu 90 de leite adaptado há meia hora | biberão 90 ml fórmula 14:30 | Biberão 90 ml, Fórmula | bottle 90 formula 14:30 | Certo |
| 2 | Dei-lhe 120 mililitros de biberão às duas da tarde | 120 ml 14:00 | → P: que leite; Biberão 120 ml | bottle 120 14:00 | Certo |
| 3 | Mamou na mama esquerda durante um quarto de hora | esquerda 15 min | Peito 15 min, esquerda | breast L 15, 14:45 | Certo |
| 4 | Esteve a mamar dez minutos de cada lado | 10 + 10 | → P: lado; Peito 10 min, 5 + 5 | lm 5, rm 5 | Errado (ASS-02) |
| 5 | Bebeu 60 ml de leite materno que eu tinha tirado, agora mesmo | 60 ml materno | Biberão 60; «Não percebi: tinha tirado» | bottle 60 breast 15:00 | Certo (aviso escusado) |
| 6 | Acabou de mamar no peito direito | direita, agora | → P: quanto tempo; Peito direita | breast R, 15:00 a 15:00 (saltado) | Certo |
| 7 | Ao meio-dia e meia tomou um biberão de 150 mas só bebeu 100 | 100 ml 12:30 | 2 registos, 150 e 100 | dois biberões 12:30 | Errado (ASS-05) |
| 8 | Começou a mamar às 14h20 e acabou às 14h45 | 14:20 a 14:45 | → P: hora, lado, duração; Peito 10 min | 14:20 a 14:30 | Errado (ASS-03) |
| 9 | Comeu meia papa de arroz ao almoço | sólidos ao almoço | Sólidos, meia papa arroz ao almoço | solid 15:00 | Parcial (ASS-20) |
| 10 | Tirei 80 ml com a bomba há uma hora | extração 80, 14:00 | Extração 80 ml | pump 80 14:00 | Certo |
| 11 | Mamou à esquerda 12 minutos e depois 8 à direita | 12 + 8 | Peito 12 min, 6 + 6 | lm 6, rm 6, 14:48 | Errado (ASS-02) |
| 12 | Biberão de cento e trinta às 13 e um quarto | 130 ml 13:15 | → P: leite; 130 ml | bottle 130 13:15 | Certo |
| 13 | Ontem à noite por volta das onze bebeu 140 | 140 ml 21/12 23:00 | → P: hora; 140 ml, Ontem | bottle 140 21/12 23:00 | Certo |
| 14 | Deu um gole de água, uns 20 ml | não é leite | → P: que leite; Biberão 20 ml | bottle 20 15:00 | Errado (ASS-13) |
| 15 | Mudei a fralda, tinha xixi | xixi | Fralda: xixi | w1 d0 15:00 | Certo |
| 16 | Fez um cocó mole e amarelo há dez minutos | cocó mole amarelo 14:50 | igual | d1 yellow soft 14:50 | Certo |
| 17 | Fralda com xixi e cocó agora | ambos | Fralda: xixi e cocó | w1 d1 | Certo |
| 18 | Troquei-lhe a fralda às 6 da manhã, estava só molhada | xixi 06:00 | Fralda: xixi | w1 06:00 | Certo |
| 19 | Cocó verde e líquido | cocó verde líquido | igual | d1 green runny | Certo |
| 20 | Duas fraldas de xixi esta manhã, uma às 8 e outra às 10 | 2 xixis 08:00 e 10:00 | 1 fralda; «Não percebi: …» | w1 15:00 | Errado (ASS-12) |
| 21 | Sujou a fralda toda há um quarto de hora | cocó 14:45 | → P: xixi ou cocó; «Fralda» (saltado) | w0 d0 14:45 | Parcial: não assume cocó; saltar grava fralda vazia |
| 22 | Fralda seca | seca | → P; «Fralda, dura» | cons hard | Errado (ASS-10) |
| 23 | Fez um cocozão enorme às três menos um quarto | cocó 14:45 | → P: 15:00?; cocó | d1 15:00 | Errado (ASS-04) |
| 24 | Mudámos a fralda antes de ele adormecer, era só chichi | só xixi | Fralda: xixi | w1 | Certo |
| 25 | Adormeceu agora | sono desde 15:00 | Sesta (a dormir) | sleep 15:00 sem fim | Certo |
| 26 | Já acordou | fim às 15:00 | Acordou até às 15:00 | sesta 14:00 a 15:00 | Certo |
| 27 | Dormiu das 13h às 14h30 | 13:00 a 14:30 | Sesta 1h 30m | 13:00 a 14:30 | Certo |
| 28 | Ontem à noite adormeceu às 10 e acordou hoje às 6 | 22:00 a 06:00 | → P: hora; sesta a dormir + nota | sleep 21/12 22:00 sem fim + note | Errado (ASS-06) |
| 29 | Fez uma sesta de quarenta minutos | 40 min | Sesta 40m | 14:20 a 15:00 | Certo |
| 30 | Está a dormir há meia hora | desde 14:30 | Sesta (a dormir) | 14:30 sem fim | Certo |
| 31 | Acordou há 5 minutos, tinha adormecido às duas | 14:00 a 14:55 | → P: a que horas adormeceu; «Falta a hora» | 14:55 a 14:55 | Errado (ASS-08) |
| 32 | Dormiu a noite toda, das onze às sete | 23:00 a 07:00 | → P: hora; 8h 00m | 21/12 23:00 a 07:00 | Certo |
| 33 | Passou a tarde a dormitar, uma hora e meia ao todo | sono 90 min ou pergunta | «Não percebi nenhum registo» | nada | Não percebido |
| 34 | Tem 38 e meio de febre | 38,5 | → P: hora; 38,5 °C Febre | temp 38,5 15:00 | Certo (ASS-16) |
| 35 | Medi a temperatura há bocado, 37,2 | 37,2 | 37,2 °C | temp 37,2 15:00 | Certo |
| 36 | Às 3 da manhã tinha 38,1 de temperatura | 38,1 03:00 | 38,1 °C Febre | temp 38,1 03:00 | Certo |
| 37 | Trinta e sete e seis no rabinho | 37,6 | → P: hora; Nota «37 e 6 nora banho» | note | Errado (ASS-09) |
| 38 | Já não tem febre | nota ou resposta | ecrã de emergência | nada | Parcial (ASS-18) |
| 39 | Dei a vitamina D | vitamina D | Vitamina D, dado | med vitd | Certo |
| 40 | Dei-lhe o ben-u-ron ontem às quatro da tarde | Ben-u-ron 21/12 16:00 | → P: hora; «Ben-u-ron ontem» | med «Ben-u-ron ontem» 21/12 16:00 | Errado (ASS-11) |
| 41 | Demos-lhe as gotas para as cólicas há uma hora | gotas 14:00 | «Para cólicas» | med 14:00 | Parcial (ASS-21) |
| 42 | Pus soro no nariz | cuidado ou nota | Sintoma | sym | Parcial (ASS-17) |
| 43 | Levou a vacina dos dois meses hoje de manhã | vacina | Nota | note 15:00 | Parcial (ASS-17) |
| 44 | Pesou 5 quilos e 300 gramas na consulta de hoje | 5,3 kg | 5,3 kg + Nota | growth 5,3 + note | Errado (ASS-14) |
| 45 | Mede 58 centímetros | 58 cm | 58 cm | cm 58 | Certo |
| 46 | Perímetro cefálico 39,5 | PC 39,5 | 39,5 °C Febre | temp 39,5 | Errado (ASS-01) |
| 47 | Na consulta: 5,4 kg, 59 cm e cabeça 39 | peso, altura, PC | → P: hora x2; 2 registos + «Não percebi» | kg 5,4; cm 59; sem PC | Errado (ASS-01) |
| 48 | Mamou 15 minutos, fez cocó e adormeceu às três menos dez | sono 14:50 | → P: hora; 3 registos | sleep 15:00 | Errado (ASS-04) |
| 49 | Às 9 bebeu 100 de biberão e depois mudei a fralda com xixi | 100 ml e xixi 09:00 | → P: leite; 2 registos | feed 09:00, nappy 09:00 | Certo |
| 50 | Tinha 37,9 e dei-lhe ben-u-ron | 2 registos | 37,9 °C e Ben-u-ron | temp + med | Certo |
| 51 | Acordou às 14h, mamou dos dois lados e fez xixi | fim 14:00, peito, xixi | → P: adormeceu, duração; 3 registos | sleep 14:00 a 14:00 (saltado) | Errado (ASS-08) |
| 52 | Arrotou, bolsou um bocado e ficou a chorar | sintoma | Sintoma | sym | Certo |
| 53 | (após «Bebeu 90 ml agora») Afinal foram 120 | corrigir para 120 | «Não percebi» | nada | Não percebido (ASS-15) |
| 54 | O último biberão foi às 10h30, não às 11 | mudar hora | → P: ml, leite; «Biberão» + «Não percebi: foi» | biberão novo 15:00 sem ml | Errado (ASS-07) |
| 55 | (após «Fralda com xixi») Engano, era cocó | corrigir | Fralda: cocó | segunda fralda | Errado (ASS-07) |
| 56 | Apaga o último registo | apagar com confirmação | «Não percebi» | nada | Não percebido (ASS-15) |
| 57 | Quando é que ele mamou pela última vez? | 11:00 | «há 7h 30m, 07:30» (peito) | nada | Parcial (ASS-19) |
| 58 | Quantas fraldas fez ontem? | 3 | 3 (2 xixi, 2 cocó) | nada | Certo |
| 59 | Quanto é que dormiu hoje? | 1h 15m | 1h 15m | nada | Certo |
| 60 | Quantos mililitros bebeu hoje? | 120 ml | 120 ml | nada | Certo |

## O que funcionou bem

- Nada é gravado sem a folha de confirmação, e há «Anular» depois de guardar.
- Quantidades em algarismos e por extenso, «há meia hora», «há um quarto de hora», «13 e um quarto», «ontem à noite por volta das onze», noite que atravessa a meia-noite.
- Cor e consistência do cocó (16, 19).
- Frases com várias ações (49, 50) separadas corretamente.
- As respostas sobre fraldas, sono e ml (58 a 60) têm os números certos; as de sono e ml comparam com ontem.
- Quando não percebe de todo (33, 53, 56), diz que não percebeu e não inventa.
- Temperatura de febre registada por texto fica com o alerta no Hoje.

## O que não consegui testar

- Microfone, transcrição de voz (Vosk, Android) e Gemini Nano: só texto.
- Telemóvel real: o campo da hora na confirmação aparece em formato de 12 h cortado («03:00 |») no Chromium sem interface; não sei se acontece no Android, por isso não é achado.
- Inglês, espanhol, francês e português do Brasil; unidades imperiais; dois bebés.
- Aprendizagem a partir de correções feitas na folha e o botão «Percebi mal».
