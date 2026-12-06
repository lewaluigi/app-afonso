'use strict';
// Conjunto selado 8 (Parte B: reconhecimento sem Gemini Nano): frases tal como o
// reconhecimento de voz as devolve, com os seus erros. Palavras coladas ou
// partidas, palavras trocadas por outras parecidas, acentos em falta, numeros
// ora em algarismos ora por extenso, hesitacoes, correcoes a meio da frase,
// gravacoes longas com varias acoes e notas sem palavra de acao. O esperado e
// o que a pessoa quis dizer. Escrito as cegas (sem consultar o codigo).
module.exports = [
  // ---------------------------------------------------------------- pt (PT)
  ['pt', "o bebe mamou na mão esquerda 15 minutos", [
    { t: 'breast', side: 'L', min: 15 } ]],
  ['pt', "fraldacom xixi e coco amarelo", [
    { t: 'nappy', wet: true, dirty: true, color: 'yellow' } ]],
  ['pt', "bibe rão de 120 não 150 ml as 8 da manha", [
    { t: 'bottle', ml: 150, at: '08:00' } ], 600],
  ['pt', "hum tipo dei lhe 2 gotas de vitamina d", [
    { t: 'med', med: 'vitamina D', dose: '2 gotas' } ]],
  ['pt', "adormeceu as duas e um quarto da tarde", [
    { t: 'sleep', at: '14:15' } ], 900],
  ['pt', "bp 90 ml de leite adaptado ha meia hora", [
    { t: 'bottle', ml: 90, milk: 'formula', ago: 30 } ]],
  ['pt', "temperatura 37 e 9 hum nao 38 e 2", [
    { t: 'temp', c: 38.2 } ]],
  ['pt', "a cordou as 6 da manha", [
    { t: 'woke', at: '06:00' } ], 480],
  ['pt', "tirei leite com a bomba cento e dez ml da mama direita", [
    { t: 'pump', ml: 110, side: 'R' } ]],
  ['pt', "pesou 5 quilos e 900 e mede 58 centimetros", [
    { t: 'weight', kg: 5.9 }, { t: 'height', cm: 58 } ]],
  ['pt', "hum entao mamou na mão direita 10 minutos fralda com coco verde ha 20 minutos e esteve muito rabugento", [
    { t: 'breast', side: 'R', min: 10 }, { t: 'nappy', dirty: true, color: 'green', ago: 20 }, { t: 'note' } ]],
  ['pt', "biberao de 100 ml as 7 da manha depois outro biberao de 110 ml as 10 da manha hum fraldasó com xixi e dormiu 40 minutos", [
    { t: 'bottle', ml: 100, at: '07:00' }, { t: 'bottle', ml: 110, at: '10:00' }, { t: 'nappy', wet: true }, { t: 'sleep', min: 40 } ], 720],
  ['pt', "temperatura 38,5 as 3 da manha dei lhe ben-u-ron 4 ml as 3 e 10 da manha depois as 6 da manha estava 37,6 e tossiu muito", [
    { t: 'temp', c: 38.5, at: '03:00' }, { t: 'med', med: 'ben-u-ron', dose: '4 ml', at: '03:10' }, { t: 'temp', c: 37.6, at: '06:00' }, { t: 'symptom' } ], 420],
  ['pt', "comeu sopa de cenoura ao meio dia euh depois papa de fruta as 4 da tarde fralda com coco castanho mole e tomou banho as 7 da tarde", [
    { t: 'solid', food: 'sopa de cenoura', at: '12:00' }, { t: 'solid', food: 'papa de fruta', at: '16:00' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'soft' }, { t: 'bath', at: '19:00' } ], 1200],
  ['pt', "tirei leite 80 ml da esquerda hum nao da direita depois mais 70 ml da esquerda e o pai deu lhe um bibe rão de 60 ml de leite materno", [
    { t: 'pump', ml: 80, side: 'R' }, { t: 'pump', ml: 70, side: 'L' }, { t: 'bottle', ml: 60, milk: 'breast' } ]],
  ['pt', "foi ao pediatra hoje pesou 6 quilos e 400 mede 61 centimetros e o medico disse que esta tudo bem", [
    { t: 'note' }, { t: 'weight', kg: 6.4 }, { t: 'height', cm: 61 }, { t: 'note' } ]],
  ['pt', "esteve de barriga para baixo 10 minutos tipo depois bolsou um bocadinho e depois dormiu das 3 as 4 e meia da tarde", [
    { t: 'tummy', min: 10 }, { t: 'symptom' }, { t: 'sleep', from: '15:00', to: '16:30' } ], 1020],
  ['pt', "fralda com xixi as 9 da manha fralda com xixi outra vez as 11 da manha e fralda com coco amarelo com grumos ao meio dia e meia o bebe esteve sempre a sorrir", [
    { t: 'nappy', wet: true, at: '09:00' }, { t: 'nappy', wet: true, at: '11:00' }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', at: '12:30' }, { t: 'note' } ], 780],
  ['pt', "mamou nas duas maminhas 20 minutos as 5 da manha a cordou as 8 da manha bp 120 ml de leite adaptado as 8 e meia da manha", [
    { t: 'breast', side: 'B', min: 20, at: '05:00' }, { t: 'woke', at: '08:00' }, { t: 'bottle', ml: 120, milk: 'formula', at: '08:30' } ], 600],
  ['pt', "hum tipo teve diarreia deu lhe 2,5 ml de ibuprofeno ha uma hora e a temperatura agora e 37 virgula 4", [
    { t: 'symptom' }, { t: 'med', med: 'ibuprofeno', dose: '2,5 ml', ago: 60 }, { t: 'temp', c: 37.4 } ]],

  // ---------------------------------------------------------------- pt-BR
  ['pt-BR', "mama deira de 150 ml de formula", [
    { t: 'bottle', ml: 150, milk: 'formula' } ]],
  ['pt-BR', "troquei a fralda xixi e coco mole marrom", [
    { t: 'nappy', wet: true, dirty: true, color: 'brown', cons: 'soft' } ]],
  ['pt-BR', "ela mamou no peito esquerdo uh 12 minutos", [
    { t: 'breast', side: 'L', min: 12 } ]],
  ['pt-BR', "tipo dormiu duas horas", [
    { t: 'sleep', min: 120 } ]],
  ['pt-BR', "dei banho faz quinze minutos", [
    { t: 'bath', ago: 15 } ]],
  ['pt-BR', "temperatura trinta e sete e meio não trinta e sete e oito", [
    { t: 'temp', c: 37.8 } ]],
  ['pt-BR', "ficou de bruço 20 minuto", [
    { t: 'tummy', min: 20 } ]],
  ['pt-BR', "dei dipirona 6 gotas as 2 da tarde", [
    { t: 'med', med: 'dipirona', dose: '6 gotas', at: '14:00' } ], 900],
  ['pt-BR', "acordou as sete e quinze da manha", [
    { t: 'woke', at: '07:15' } ], 480],
  ['pt-BR', "tirei leite na bomba 90 ml dos dois peito", [
    { t: 'pump', ml: 90, side: 'B' } ]],
  ['pt-BR', "então tipo mamou no peito direito 15 minutos aí depois mama deira de 60 ml de leite materno fralda com coco amarelo e ela ficou super calminha", [
    { t: 'breast', side: 'R', min: 15 }, { t: 'bottle', ml: 60, milk: 'breast' }, { t: 'nappy', dirty: true, color: 'yellow' }, { t: 'note' } ]],
  ['pt-BR', "mamadeira de 120 ml as 6 da manha ai outra mamadeira de 130 ml as 9 da manha e fralda de xixi as 9 e meia da manha", [
    { t: 'bottle', ml: 120, at: '06:00' }, { t: 'bottle', ml: 130, at: '09:00' }, { t: 'nappy', wet: true, at: '09:30' } ], 660],
  ['pt-BR', "comeu papinha de banana as 10 da manha hum depois comeu sopinha de legumes ao meio dia e meia ai fez coco verde pastoso e dormiu da uma as tres da tarde", [
    { t: 'solid', food: 'papinha de banana', at: '10:00' }, { t: 'solid', food: 'sopinha de legumes', at: '12:30' }, { t: 'nappy', dirty: true, color: 'green', cons: 'soft' }, { t: 'sleep', from: '13:00', to: '15:00' } ], 960],
  ['pt-BR', "febre 38 e 4 as 9 da noite dei paracetamol 10 gotas as 9 e 5 da noite ai as 10 da noite tava 37 e 9 e vomitou", [
    { t: 'temp', c: 38.4, at: '21:00' }, { t: 'med', med: 'paracetamol', dose: '10 gotas', at: '21:05' }, { t: 'temp', c: 37.9, at: '22:00' }, { t: 'symptom' } ], 1350],
  ['pt-BR', "pesou 7 quilos e 100 mediu 65 centimetro hum o pediatra falou que ta tudo otimo e tomou vitamina D 2 gotas", [
    { t: 'weight', kg: 7.1 }, { t: 'height', cm: 65 }, { t: 'note' }, { t: 'med', med: 'vitamina D', dose: '2 gotas' } ]],
  ['pt-BR', "ela tava muito chorona uh mamou nos dois peito 25 minutos e depois dormiu 1 hora e meia", [
    { t: 'note' }, { t: 'breast', side: 'B', min: 25 }, { t: 'sleep', min: 90 } ]],
  ['pt-BR', "tirei 100 ml do esquerdo não 110 ml do esquerdo ai o pai deu mama deira de 90 ml de leite materno faz uma hora e ela dormiu", [
    { t: 'pump', ml: 110, side: 'L' }, { t: 'bottle', ml: 90, milk: 'breast', ago: 60 }, { t: 'sleep' } ]],
  ['pt-BR', "fralda com xixi as 2 da tarde fralda com coco as 4 da tarde ai deu banho as 6 e meia da tarde e ela ficou de bruço 10 minutos", [
    { t: 'nappy', wet: true, at: '14:00' }, { t: 'nappy', dirty: true, at: '16:00' }, { t: 'bath', at: '18:30' }, { t: 'tummy', min: 10 } ], 1170],
  ['pt-BR', "acordou as 5 da manha mamou no peito esquerdo 10 minutos as 5 e 10 da manha ai dormiu de novo das 6 as 8 da manha", [
    { t: 'woke', at: '05:00' }, { t: 'breast', side: 'L', min: 10, at: '05:10' }, { t: 'sleep', from: '06:00', to: '08:00' } ], 540],
  ['pt-BR', "tossiu bastante tipo ela tava bem enjoadinha ai mama deira de 140 ml e coco duro em bolinha", [
    { t: 'symptom' }, { t: 'note' }, { t: 'bottle', ml: 140 }, { t: 'nappy', dirty: true, cons: 'hard' } ]],

  // ---------------------------------------------------------------- en
  ['en', "she nurse on the left side 18 minutes", [
    { t: 'breast', side: 'L', min: 18 } ]],
  ['en', "dia per with pee and poop", [
    { t: 'nappy', wet: true, dirty: true } ]],
  ['en', "bottle of a hundred and twenty ml no wait 140 ml", [
    { t: 'bottle', ml: 140 } ]],
  ['en', "um gave him tylenol 2.5 ml", [
    { t: 'med', med: 'tylenol', dose: '2.5 ml' } ]],
  ['en', "he fell a sleep at 1:15 pm", [
    { t: 'sleep', at: '13:15' } ], 840],
  ['en', "temp is 38 point 3", [
    { t: 'temp', c: 38.3 } ]],
  ['en', "she woke up 20 minutes ago", [
    { t: 'woke', ago: 20 } ]],
  ['en', "pumped 70 ml from the right breast", [
    { t: 'pump', ml: 70, side: 'R' } ]],
  ['en', "bath time at 6:30 pm", [
    { t: 'bath', at: '18:30' } ], 1170],
  ['en', "tummy time five minutes and she spit up", [
    { t: 'tummy', min: 5 }, { t: 'symptom' } ]],
  ['en', "okay so uh fed on the left 10 minutes then a bottle of for mula 60 ml then a wet dia per and she was super smiley", [
    { t: 'breast', side: 'L', min: 10 }, { t: 'bottle', ml: 60, milk: 'formula' }, { t: 'nappy', wet: true }, { t: 'note' } ]],
  ['en', "bottle 90 ml at 6 am another bottle 100 ml at 9 am and poopy diaper yellow and seedy at 9:20 am", [
    { t: 'bottle', ml: 90, at: '06:00' }, { t: 'bottle', ml: 100, at: '09:00' }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', at: '09:20' } ], 660],
  ['en', "ate oatmeal at 8 am um then mashed avocado at noon then green runny poop and she threw up", [
    { t: 'solid', food: 'oatmeal', at: '08:00' }, { t: 'solid', food: 'mashed avocado', at: '12:00' }, { t: 'nappy', dirty: true, color: 'green', cons: 'runny' }, { t: 'symptom' } ], 780],
  ['en', "temperature 38.6 at 2 am gave ibuprofen 3 ml at 2:10 am then at 5 am it was 37.7 she was coughing a lot", [
    { t: 'temp', c: 38.6, at: '02:00' }, { t: 'med', med: 'ibuprofen', dose: '3 ml', at: '02:10' }, { t: 'temp', c: 37.7, at: '05:00' }, { t: 'symptom' } ], 420],
  ['en', "weighed her 5 kilos 600 grams hmm she's 57 cm long and the doctor said she's doing great", [
    { t: 'weight', kg: 5.6 }, { t: 'height', cm: 57 }, { t: 'note' } ]],
  ['en', "pumped 60 ml from the left uh no 80 from the left then 50 from the right and dad gave her a bottle of brest milk 70 ml", [
    { t: 'pump', ml: 80, side: 'L' }, { t: 'pump', ml: 50, side: 'R' }, { t: 'bottle', ml: 70, milk: 'breast' } ]],
  ['en', "she was really fussy then nursed both sides twenty minutes then slept from 3 to 4:30 pm", [
    { t: 'note' }, { t: 'breast', side: 'B', min: 20 }, { t: 'sleep', from: '15:00', to: '16:30' } ], 1020],
  ['en', "wet diaper at 7 am wet diaper again at 10 am poopy diaper brown and hard at 11:30 am and he rolled over for the first time", [
    { t: 'nappy', wet: true, at: '07:00' }, { t: 'nappy', wet: true, at: '10:00' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'hard', at: '11:30' }, { t: 'note' } ], 750],
  ['en', "woke up at 6 am bottle of 120 ml at 6:15 am then tummy time 10 minutes and a bath at 8 am", [
    { t: 'woke', at: '06:00' }, { t: 'bottle', ml: 120, at: '06:15' }, { t: 'tummy', min: 10 }, { t: 'bath', at: '08:00' } ], 540],
  ['en', "gave vitamin d one drop hmm she had a rash on her cheeks and she slept 45 minutes", [
    { t: 'med', med: 'vitamin D', dose: '1 drop' }, { t: 'symptom' }, { t: 'sleep', min: 45 } ]],

  // ---------------------------------------------------------------- es
  ['es', "tomo el pecho isquierdo 15 minutos", [
    { t: 'breast', side: 'L', min: 15 } ]],
  ['es', "panal con pipi y caca amarilla", [
    { t: 'nappy', wet: true, dirty: true, color: 'yellow' } ]],
  ['es', "bibe ron de 150 ml", [
    { t: 'bottle', ml: 150 } ]],
  ['es', "pues le di paracetamol 3 ml", [
    { t: 'med', med: 'paracetamol', dose: '3 ml' } ]],
  ['es', "se durmio a las 3 y media de la tarde", [
    { t: 'sleep', at: '15:30' } ], 960],
  ['es', "temperatura 37 coma 9", [
    { t: 'temp', c: 37.9 } ]],
  ['es', "se desperto hace media hora", [
    { t: 'woke', ago: 30 } ]],
  ['es', "me saque 80 ml del pecho derecho", [
    { t: 'pump', ml: 80, side: 'R' } ]],
  ['es', "baño a las 7 de la tarde", [
    { t: 'bath', at: '19:00' } ], 1200],
  ['es', "boca abajo diez minutos y vomito un poco", [
    { t: 'tummy', min: 10 }, { t: 'symptom' } ]],
  ['es', "pues tomo el pecho derecho 12 minutos despues biberon de formula de 90 ml no perdon de 100 ml panal mojado y estuvo muy risueño", [
    { t: 'breast', side: 'R', min: 12 }, { t: 'bottle', ml: 100, milk: 'formula' }, { t: 'nappy', wet: true }, { t: 'note' } ]],
  ['es', "biberon de 120 ml a las 7 de la mañana otro biberon de 130 ml a las 10 de la mañana y panal con caca verde a las 10 y cuarto de la mañana", [
    { t: 'bottle', ml: 120, at: '07:00' }, { t: 'bottle', ml: 130, at: '10:00' }, { t: 'nappy', dirty: true, color: 'green', at: '10:15' } ], 660],
  ['es', "comio papilla de cereales a las 9 de la mañana eh despues pure de verduras a las 2 de la tarde caca marron dura y tuvo tos", [
    { t: 'solid', food: 'papilla de cereales', at: '09:00' }, { t: 'solid', food: 'pure de verduras', at: '14:00' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'hard' }, { t: 'symptom' } ], 960],
  ['es', "fiebre de 38,7 a las 4 de la mañana le di dalsy 2,5 ml a las 4 y 10 de la mañana luego a las 7 de la mañana 37,8 y tuvo diarrea", [
    { t: 'temp', c: 38.7, at: '04:00' }, { t: 'med', med: 'dalsy', dose: '2,5 ml', at: '04:10' }, { t: 'temp', c: 37.8, at: '07:00' }, { t: 'symptom' } ], 480],
  ['es', "lo pesamos 6 kilos 800 mide 63 centimetros y el pediatra dijo que esta muy bien", [
    { t: 'weight', kg: 6.8 }, { t: 'height', cm: 63 }, { t: 'note' } ]],
  ['es', "me saque 70 ml del izquierdo despues 60 ml del derecho y el papa le dio un bibe ron de leche materna de 80 ml hace una hora", [
    { t: 'pump', ml: 70, side: 'L' }, { t: 'pump', ml: 60, side: 'R' }, { t: 'bottle', ml: 80, milk: 'breast', ago: 60 } ]],
  ['es', "estuvo muy inquieta pues tomo de los dos pechos 20 minutos y durmio de las 4 a las 5 y media de la tarde", [
    { t: 'note' }, { t: 'breast', side: 'B', min: 20 }, { t: 'sleep', from: '16:00', to: '17:30' } ], 1110],
  ['es', "panal mojado a las 8 de la mañana panal mojado otra vez a las 11 de la mañana y panal con caca amarilla con grumos a la una de la tarde se rio muchisimo", [
    { t: 'nappy', wet: true, at: '08:00' }, { t: 'nappy', wet: true, at: '11:00' }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', at: '13:00' }, { t: 'note' } ], 840],
  ['es', "se desperto a las 6 de la mañana tomo el pecho izquierdo 15 minutos a las 6 y 10 de la mañana y baño a las 9 de la mañana", [
    { t: 'woke', at: '06:00' }, { t: 'breast', side: 'L', min: 15, at: '06:10' }, { t: 'bath', at: '09:00' } ], 600],
  ['es', "le di vitamina D 2 gotas eh le salieron granitos en la cara y durmio 50 minutos", [
    { t: 'med', med: 'vitamina D', dose: '2 gotas' }, { t: 'symptom' }, { t: 'sleep', min: 50 } ]],

  // ---------------------------------------------------------------- fr
  ['fr', "tete au sein droit 10 minutes", [
    { t: 'breast', side: 'R', min: 10 } ]],
  ['fr', "couche avec pipi et caca jaune", [
    { t: 'nappy', wet: true, dirty: true, color: 'yellow' } ]],
  ['fr', "bi beron de 180 ml", [
    { t: 'bottle', ml: 180 } ]],
  ['fr', "euh je lui ai donne du doliprane 2,5 ml", [
    { t: 'med', med: 'doliprane', dose: '2,5 ml' } ]],
  ['fr', "il s'est endormi a 14 h 30", [
    { t: 'sleep', at: '14:30' } ], 900],
  ['fr', "temperature 38,2", [
    { t: 'temp', c: 38.2 } ]],
  ['fr', "elle s'est reveillee il y a dix minutes", [
    { t: 'woke', ago: 10 } ]],
  ['fr', "j'ai tire 90 ml au sein gauche", [
    { t: 'pump', ml: 90, side: 'L' } ]],
  ['fr', "bain a 19 h", [
    { t: 'bath', at: '19:00' } ], 1200],
  ['fr', "sur le ventre 15 minutes et elle a regurgite", [
    { t: 'tummy', min: 15 }, { t: 'symptom' } ]],
  ['fr', "alors euh tetee a gauche 12 minutes puis biberon de lait infantil 70 ml couche mouiller et il etait tout souriant", [
    { t: 'breast', side: 'L', min: 12 }, { t: 'bottle', ml: 70, milk: 'formula' }, { t: 'nappy', wet: true }, { t: 'note' } ]],
  ['fr', "biberon de 150 ml a 6 h biberon de 160 ml a 9 h et couche avec caca vert a 9 h 30", [
    { t: 'bottle', ml: 150, at: '06:00' }, { t: 'bottle', ml: 160, at: '09:00' }, { t: 'nappy', dirty: true, color: 'green', at: '09:30' } ], 600],
  ['fr', "il a mange une compote de pomme a 10 h euh puis une puree de carottes a midi caca marron mou et il a tousse", [
    { t: 'solid', food: 'compote de pomme', at: '10:00' }, { t: 'solid', food: 'puree de carottes', at: '12:00' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'soft' }, { t: 'symptom' } ], 780],
  ['fr', "fievre 38,9 a 3 h du matin je lui ai donne de l'advil 3 ml a 3 h 10 puis a 6 h c'etait 37,9 et elle a vomi", [
    { t: 'temp', c: 38.9, at: '03:00' }, { t: 'med', med: 'advil', dose: '3 ml', at: '03:10' }, { t: 'temp', c: 37.9, at: '06:00' }, { t: 'symptom' } ], 420],
  ['fr', "je l'ai pesee 5 kilos 700 elle mesure 58 cm et la pediatre a dit que tout va bien", [
    { t: 'weight', kg: 5.7 }, { t: 'height', cm: 58 }, { t: 'note' } ]],
  ['fr', "j'ai tire 100 ml a droite non 120 ml a droite puis 90 ml a gauche et le papa lui a donne un bi beron de lait maternel de 60 ml", [
    { t: 'pump', ml: 120, side: 'R' }, { t: 'pump', ml: 90, side: 'L' }, { t: 'bottle', ml: 60, milk: 'breast' } ]],
  ['fr', "il etait tres agite euh tetee des deux seins 25 minutes puis il a dormi de 15 h a 16 h 30", [
    { t: 'note' }, { t: 'breast', side: 'B', min: 25 }, { t: 'sleep', from: '15:00', to: '16:30' } ], 1020],
  ['fr', "couche mouillee a 8 h couche mouillee encore a 11 h couche avec caca jaune grumeleux a 13 h et il a fait son premier sourire", [
    { t: 'nappy', wet: true, at: '08:00' }, { t: 'nappy', wet: true, at: '11:00' }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', at: '13:00' }, { t: 'note' } ], 840],
  ['fr', "reveil a 7 h biberon de 120 ml a 7 h 15 puis sur le ventre 10 minutes et bain a 10 h", [
    { t: 'woke', at: '07:00' }, { t: 'bottle', ml: 120, at: '07:15' }, { t: 'tummy', min: 10 }, { t: 'bath', at: '10:00' } ], 660],
  ['fr', "vitamine D 3 gouttes euh il a des boutons sur le visage et il a dormi 40 minutes", [
    { t: 'med', med: 'vitamine D', dose: '3 gouttes' }, { t: 'symptom' }, { t: 'sleep', min: 40 } ]],
];
