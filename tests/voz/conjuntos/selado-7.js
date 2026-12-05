'use strict';
// Conjunto selado 7: gravacoes longas com varias acoes do mesmo tipo e valores
// parecidos, numeros entre acoes, notas sem palavra de acao e horas
// relativas/absolutas misturadas. Escrito as cegas (sem consultar o codigo).
module.exports = [
  // ---------------------------------------------------------------- pt (PT)
  ['pt', "Entao. Biberao de 90 ml as 7 da manha. Depois. Outro biberao de cem ml as dez da manha. Ah, e esteve muito bem-disposto.", [
    { t: 'bottle', ml: 90, at: '07:00' }, { t: 'bottle', ml: 100, at: '10:00' }, { t: 'note' } ], 720],
  ['pt', "Pronto, vamos la. Mamou dez minutos na esquerda. Hum. Depois mamou outra vez, doze minutos na direita. E fralda so com xixi ha meia hora.", [
    { t: 'breast', side: 'L', min: 10 }, { t: 'breast', side: 'R', min: 12 }, { t: 'nappy', wet: true, ago: 30 } ]],
  ['pt', "Temperatura trinta e sete virgula oito as duas da tarde. Pronto. Depois as quatro da tarde medi outra vez e estava 38,1. Dei-lhe 4 ml de paracetamol as quatro e um quarto da tarde. Coitadinho, chorou muito.", [
    { t: 'temp', c: 37.8, at: '14:00' }, { t: 'temp', c: 38.1, at: '16:00' }, { t: 'med', med: 'paracetamol', dose: '4 ml', at: '16:15' }, { t: 'note' } ], 1020],
  ['pt', "Biberao de 120 ml as 9 mamou 15 minutos na esquerda. Pronto. Depois fralda com coco amarelo mole as dez e meia da manha.", [
    { t: 'bottle', ml: 120, at: '09:00', h12: true }, { t: 'breast', side: 'L', min: 15 }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'soft', at: '10:30' } ], 720],
  ['pt', "Olha. Esteve muito rabugento. Hum. Dormiu quarenta minutos. Acordou ha dez minutos. E depois riu-se muito.", [
    { t: 'note' }, { t: 'sleep', min: 40 }, { t: 'woke', ago: 10 }, { t: 'note' } ]],
  ['pt', "Duas fraldas. A primeira as tres da tarde so com xixi. Hum. A segunda as cinco da tarde com coco verde. Tambem lhe dei banho ha vinte minutos.", [
    { t: 'nappy', wet: true, at: '15:00' }, { t: 'nappy', dirty: true, color: 'green', at: '17:00' }, { t: 'bath', ago: 20 } ], 1080],
  ['pt', "Deixa ver. Ibuprofeno 2 ml as 6 da manha. Depois, paracetamol 5 ml as nove da manha. A temperatura estava 38,3 tambem as nove da manha. Esteve muito chorao.", [
    { t: 'med', med: 'ibuprofeno', dose: '2 ml', at: '06:00' }, { t: 'med', med: 'paracetamol', dose: '5 ml', at: '09:00' }, { t: 'temp', c: 38.3, at: '09:00' }, { t: 'note' } ], 600],
  ['pt', "Bom. Biberao de leite materno de oitenta ml ha duas horas. Depois. Biberao de leite de formula de noventa ml ha meia hora. Ficou muito calminho.", [
    { t: 'bottle', ml: 80, milk: 'breast', ago: 120 }, { t: 'bottle', ml: 90, milk: 'formula', ago: 30 }, { t: 'note' } ]],
  ['pt', "Mamou nas duas maminhas vinte minutos as onze da manha. Depois comeu papa de fruta ao meio-dia. Depois dormiu do meio-dia e meia a uma e meia da tarde.", [
    { t: 'breast', side: 'B', min: 20, at: '11:00' }, { t: 'solid', food: 'papa de fruta', at: '12:00' }, { t: 'sleep', from: '12:30', to: '13:30' } ], 840],
  ['pt', "A mae tirou leite. Sessenta ml da esquerda. Depois. Mais cinquenta ml da direita. Ah, e ele esteve muito bem-disposto, sempre a sorrir.", [
    { t: 'pump', ml: 60, side: 'L' }, { t: 'pump', ml: 50, side: 'R' }, { t: 'note' } ]],
  ['pt', "Pesei-o hoje, seis quilos e trezentos. Mede sessenta e dois centimetros. Hum. Foi ao pediatra as dez da manha. E la portou-se muito bem.", [
    { t: 'weight', kg: 6.3 }, { t: 'height', cm: 62 }, { t: 'note', at: '10:00' }, { t: 'note' } ]],
  ['pt', "Ultimo biberao, cento e cinquenta ml as oito da noite. Depois dormiu das oito e meia as dez da noite. Hum. Chorou muito. Mamou cinco minutos na direita.", [
    { t: 'bottle', ml: 150, at: '20:00' }, { t: 'sleep', from: '20:30', to: '22:00' }, { t: 'note' }, { t: 'breast', side: 'R', min: 5 } ], 1320],
  ['pt', "Esteve de barriga para baixo dez minutos as nove da manha. Depois outra vez de barriga para baixo quinze minutos ha uma hora. Riu-se imenso.", [
    { t: 'tummy', min: 10, at: '09:00' }, { t: 'tummy', min: 15, ago: 60 }, { t: 'note' } ]],
  ['pt', "Fralda com coco preto. Hum. Duas gotas de vitamina D. Depois. Outra fralda so com xixi ha cinco minutos.", [
    { t: 'nappy', dirty: true, color: 'black' }, { t: 'med', med: 'vitamina D', dose: '2 gotas' }, { t: 'nappy', wet: true, ago: 5 } ]],
  ['pt', "Comeu sopa de abobora as seis da tarde. Depois biberao de cem ml as sete da tarde. Banho as sete e meia. Esteve muito rabugento antes do banho.", [
    { t: 'solid', food: 'sopa de abobora', at: '18:00' }, { t: 'bottle', ml: 100, at: '19:00' }, { t: 'bath', at: '19:30' }, { t: 'note' } ], 1200],
  ['pt', "Temperatura trinta e sete e meio ha uma hora. Pronto. Temperatura trinta e oito ha dez minutos. Dei-lhe tres ml de ben-u-ron.", [
    { t: 'temp', c: 37.5, ago: 60 }, { t: 'temp', c: 38, ago: 10 }, { t: 'med', med: 'ben-u-ron', dose: '3 ml' } ]],
  ['pt', "Mamou doze minutos na esquerda as onze. Depois mamou dez minutos na esquerda outra vez as duas da tarde. Fralda com xixi e coco castanho as duas e um quarto da tarde.", [
    { t: 'breast', side: 'L', min: 12, at: '11:00', h12: true }, { t: 'breast', side: 'L', min: 10, at: '14:00' }, { t: 'nappy', wet: true, dirty: true, color: 'brown', at: '14:15' } ]],
  ['pt', "Hum. Chorou muito ha meia hora. Depois acalmou e dormiu vinte minutos. Acordou agora mesmo. Mamou oito minutos na direita.", [
    { t: 'note', ago: 30 }, { t: 'sleep', min: 20 }, { t: 'woke' }, { t: 'breast', side: 'R', min: 8 } ]],
  ['pt', "Biberao de noventa ml as sete. Depois biberao de cem ml as dez. Hum. Fralda com coco amarelo granuloso ha quinze minutos.", [
    { t: 'bottle', ml: 90, at: '07:00', h12: true }, { t: 'bottle', ml: 100, at: '10:00', h12: true }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', ago: 15 } ], 660],
  ['pt', "Fralda com coco verde liquido as oito da manha. Fralda com coco verde liquido outra vez as onze da manha. Vomitou. Temperatura 37,2.", [
    { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '08:00' }, { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '11:00' }, { t: 'symptom' }, { t: 'temp', c: 37.2 } ]],
  ['pt', "Esteve muito bem-disposto. Depois as duas da tarde mamou oito minutos na direita. Hum. Depois mamou seis minutos na esquerda. Pronto.", [
    { t: 'note' }, { t: 'breast', side: 'R', min: 8, at: '14:00' }, { t: 'breast', side: 'L', min: 6 } ]],
  ['pt', "Tirei cento e vinte ml da direita as seis da manha. Depois o pai deu-lhe um biberao de oitenta ml de leite materno as nove da manha. Dormiu uma hora e meia.", [
    { t: 'pump', ml: 120, side: 'R', at: '06:00' }, { t: 'bottle', ml: 80, milk: 'breast', at: '09:00' }, { t: 'sleep', min: 90 } ]],
  ['pt', "Banho as seis da tarde. Depois mediu sessenta e tres centimetros e pesou seis quilos e meio. Mamou vinte e cinco minutos nas duas. Riu-se muito no banho.", [
    { t: 'bath', at: '18:00' }, { t: 'height', cm: 63 }, { t: 'weight', kg: 6.5 }, { t: 'breast', side: 'B', min: 25 }, { t: 'note' } ], 1200],
  ['pt', "A mae deu-lhe paracetamol 3 ml ha duas horas. Depois. Ibuprofeno 2,5 ml ha vinte minutos. A temperatura estava 38,4. E agora esta 37,9.", [
    { t: 'med', med: 'paracetamol', dose: '3 ml', ago: 120 }, { t: 'med', med: 'ibuprofeno', dose: '2,5 ml', ago: 20 }, { t: 'temp', c: 38.4 }, { t: 'temp', c: 37.9 } ]],
  ['pt', "Estava rabugento as dez da manha. Dormiu das dez e meia as onze e um quarto. Depois comeu banana. Fralda com coco castanho duro.", [
    { t: 'note', at: '10:00' }, { t: 'sleep', from: '10:30', to: '11:15' }, { t: 'solid', food: 'banana' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'hard' } ]],

  // ---------------------------------------------------------------- pt-BR
  ['pt-BR', "Então. Mamadeira de cem ml às sete da manhã. Aí depois outra mamadeira de cento e dez ml às dez da manhã. Ele tava super de bom humor.", [
    { t: 'bottle', ml: 100, at: '07:00' }, { t: 'bottle', ml: 110, at: '10:00' }, { t: 'note' } ], 720],
  ['pt-BR', "Mamou dez minutos no peito esquerdo. Daí mamou de novo, doze minutos no direito. Tipo. Troquei fralda de xixi faz meia hora.", [
    { t: 'breast', side: 'L', min: 10 }, { t: 'breast', side: 'R', min: 12 }, { t: 'nappy', wet: true, ago: 30 } ]],
  ['pt-BR', "Febre de trinta e sete e oito às duas da tarde. Aí às quatro da tarde medi de novo, trinta e oito e um. Dei dipirona, oito gotas, às quatro e quinze da tarde. Chorou demais.", [
    { t: 'temp', c: 37.8, at: '14:00' }, { t: 'temp', c: 38.1, at: '16:00' }, { t: 'med', med: 'dipirona', dose: '8 gotas', at: '16:15' }, { t: 'note' } ], 1020],
  ['pt-BR', "Mamadeira de cento e vinte ml às 9 mamou 15 minutos no esquerdo. Aí depois fralda com cocô amarelo mole às dez e meia da manhã.", [
    { t: 'bottle', ml: 120, at: '09:00', h12: true }, { t: 'breast', side: 'L', min: 15 }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'soft', at: '10:30' } ], 720],
  ['pt-BR', "Ele tava muito irritado. Hum. Dormiu cinquenta minutos. Acordou faz dez minutos. Depois deu muita risada.", [
    { t: 'note' }, { t: 'sleep', min: 50 }, { t: 'woke', ago: 10 }, { t: 'note' } ]],
  ['pt-BR', "Duas fraldas. A primeira às três da tarde, só xixi. A segunda às cinco da tarde com cocô verde. Também dei banho faz vinte minutos.", [
    { t: 'nappy', wet: true, at: '15:00' }, { t: 'nappy', dirty: true, color: 'green', at: '17:00' }, { t: 'bath', ago: 20 } ], 1080],
  ['pt-BR', "Ibuprofeno três ml às seis da manhã. Depois paracetamol cinco ml às nove da manhã. A temperatura tava trinta e oito e três também às nove da manhã. Ficou muito chorão.", [
    { t: 'med', med: 'ibuprofeno', dose: '3 ml', at: '06:00' }, { t: 'med', med: 'paracetamol', dose: '5 ml', at: '09:00' }, { t: 'temp', c: 38.3, at: '09:00' }, { t: 'note' } ], 600],
  ['pt-BR', "Mamadeira de leite materno de oitenta ml faz duas horas. Aí. Mamadeira de fórmula de noventa ml faz meia hora. Ficou bem calminho.", [
    { t: 'bottle', ml: 80, milk: 'breast', ago: 120 }, { t: 'bottle', ml: 90, milk: 'formula', ago: 30 }, { t: 'note' } ]],
  ['pt-BR', "Mamou nos dois peitos vinte minutos às onze da manhã. Depois comeu papinha de fruta ao meio-dia. Dormiu do meio-dia e meia até uma e meia da tarde.", [
    { t: 'breast', side: 'B', min: 20, at: '11:00' }, { t: 'solid', food: 'papinha de fruta', at: '12:00' }, { t: 'sleep', from: '12:30', to: '13:30' } ], 840],
  ['pt-BR', "A mãe tirou leite. Setenta ml do esquerdo. Depois mais sessenta ml do direito. E ela tava muito de bom humor, sorrindo o tempo todo.", [
    { t: 'pump', ml: 70, side: 'L' }, { t: 'pump', ml: 60, side: 'R' }, { t: 'note' } ]],
  ['pt-BR', "Pesei hoje, cinco quilos e oitocentos. Mediu cinquenta e nove centímetros. Foi no pediatra às dez da manhã.", [
    { t: 'weight', kg: 5.8 }, { t: 'height', cm: 59 }, { t: 'note', at: '10:00' } ]],
  ['pt-BR', "Última mamadeira, cento e cinquenta ml às oito da noite. Depois dormiu das oito e meia até as dez da noite. Chorou muito. Mamou cinco minutos no peito direito.", [
    { t: 'bottle', ml: 150, at: '20:00' }, { t: 'sleep', from: '20:30', to: '22:00' }, { t: 'note' }, { t: 'breast', side: 'R', min: 5 } ], 1320],
  ['pt-BR', "Ficou de bruços dez minutos às nove da manhã. Depois de novo de bruços quinze minutos faz uma hora. Deu muita risada.", [
    { t: 'tummy', min: 10, at: '09:00' }, { t: 'tummy', min: 15, ago: 60 }, { t: 'note' } ]],
  ['pt-BR', "Fralda com cocô preto. Hum. Duas gotas de vitamina D. Depois outra fralda só de xixi faz cinco minutos.", [
    { t: 'nappy', dirty: true, color: 'black' }, { t: 'med', med: 'vitamina D', dose: '2 gotas' }, { t: 'nappy', wet: true, ago: 5 } ]],
  ['pt-BR', "Comeu sopinha de abóbora às seis da tarde. Aí mamadeira de cem ml às sete da noite. Banho às sete e meia. Tava muito manhoso antes do banho.", [
    { t: 'solid', food: 'sopinha de abobora', at: '18:00' }, { t: 'bottle', ml: 100, at: '19:00' }, { t: 'bath', at: '19:30' }, { t: 'note' } ], 1200],
  ['pt-BR', "Temperatura trinta e sete e meio faz uma hora. Temperatura trinta e oito faz dez minutos. Dei três ml de paracetamol.", [
    { t: 'temp', c: 37.5, ago: 60 }, { t: 'temp', c: 38, ago: 10 }, { t: 'med', med: 'paracetamol', dose: '3 ml' } ]],
  ['pt-BR', "Mamou doze minutos no esquerdo às onze. Depois mamou dez minutos no esquerdo de novo às duas da tarde. Fralda com xixi e cocô marrom às duas e quinze da tarde.", [
    { t: 'breast', side: 'L', min: 12, at: '11:00', h12: true }, { t: 'breast', side: 'L', min: 10, at: '14:00' }, { t: 'nappy', wet: true, dirty: true, color: 'brown', at: '14:15' } ]],
  ['pt-BR', "Chorou muito faz meia hora. Aí acalmou e dormiu vinte minutos. Acordou agora. Mamou oito minutos no direito.", [
    { t: 'note', ago: 30 }, { t: 'sleep', min: 20 }, { t: 'woke' }, { t: 'breast', side: 'R', min: 8 } ]],
  ['pt-BR', "Mamadeira de noventa ml às sete. Depois mamadeira de cem ml às dez. Fralda com cocô amarelo granulado faz quinze minutos.", [
    { t: 'bottle', ml: 90, at: '07:00', h12: true }, { t: 'bottle', ml: 100, at: '10:00', h12: true }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', ago: 15 } ], 660],
  ['pt-BR', "Fralda com cocô verde líquido às oito da manhã. Fralda com cocô verde líquido de novo às onze da manhã. Vomitou. Temperatura trinta e sete e dois.", [
    { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '08:00' }, { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '11:00' }, { t: 'symptom' }, { t: 'temp', c: 37.2 } ]],
  ['pt-BR', "Tava super bem-humorado. Às duas da tarde mamou oito minutos no direito. Depois mamou seis minutos no esquerdo.", [
    { t: 'note' }, { t: 'breast', side: 'R', min: 8, at: '14:00' }, { t: 'breast', side: 'L', min: 6 } ]],
  ['pt-BR', "Tirei cento e vinte ml do direito às seis da manhã. Depois o pai deu mamadeira de oitenta ml de leite materno às nove da manhã. Dormiu uma hora e meia.", [
    { t: 'pump', ml: 120, side: 'R', at: '06:00' }, { t: 'bottle', ml: 80, milk: 'breast', at: '09:00' }, { t: 'sleep', min: 90 } ]],
  ['pt-BR', "Banho às seis da tarde. Mediu sessenta e três centímetros e pesou seis quilos e meio. Mamou vinte e cinco minutos nos dois peitos. Deu muita risada no banho.", [
    { t: 'bath', at: '18:00' }, { t: 'height', cm: 63 }, { t: 'weight', kg: 6.5 }, { t: 'breast', side: 'B', min: 25 }, { t: 'note' } ], 1200],
  ['pt-BR', "A mãe deu paracetamol três ml faz duas horas. Depois ibuprofeno dois ml faz vinte minutos. Temperatura tava trinta e oito e quatro. Agora trinta e sete e nove.", [
    { t: 'med', med: 'paracetamol', dose: '3 ml', ago: 120 }, { t: 'med', med: 'ibuprofeno', dose: '2 ml', ago: 20 }, { t: 'temp', c: 38.4 }, { t: 'temp', c: 37.9 } ]],
  ['pt-BR', "Tava irritado às dez da manhã. Dormiu das dez e meia até onze e quinze. Depois comeu banana amassada. Fralda com cocô marrom duro.", [
    { t: 'note', at: '10:00' }, { t: 'sleep', from: '10:30', to: '11:15' }, { t: 'solid', food: 'banana amassada' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'hard' } ]],

  // ---------------------------------------------------------------- en
  ['en', "Okay. Bottle of 90 ml at 7 am. Then. Another bottle, 100 ml at 10 am. Oh and he was in a really good mood.", [
    { t: 'bottle', ml: 90, at: '07:00' }, { t: 'bottle', ml: 100, at: '10:00' }, { t: 'note' } ], 720],
  ['en', "So she fed ten minutes on the left. Um. Then fed again, twelve minutes on the right. And a wet diaper half an hour ago.", [
    { t: 'breast', side: 'L', min: 10 }, { t: 'breast', side: 'R', min: 12 }, { t: 'nappy', wet: true, ago: 30 } ]],
  ['en', "Temperature 37.8 at 2 pm. Then at 4 pm I checked again and it was 38.1. Gave him 5 ml of acetaminophen at 4:15 pm. Poor thing cried a lot.", [
    { t: 'temp', c: 37.8, at: '14:00' }, { t: 'temp', c: 38.1, at: '16:00' }, { t: 'med', med: 'acetaminophen', dose: '5 ml', at: '16:15' }, { t: 'note' } ], 1020],
  ['en', "Bottle of 120 ml at 9 fed 15 minutes on the left. Then a poopy diaper, yellow and soft, at 10:30 am.", [
    { t: 'bottle', ml: 120, at: '09:00', h12: true }, { t: 'breast', side: 'L', min: 15 }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'soft', at: '10:30' } ], 720],
  ['en', "He was super fussy. Uh. Slept forty minutes. Woke up ten minutes ago. Then laughed a lot.", [
    { t: 'note' }, { t: 'sleep', min: 40 }, { t: 'woke', ago: 10 }, { t: 'note' } ]],
  ['en', "Two diapers. First one at 3 pm, just wet. Second one at 5 pm with green poop. Also gave her a bath twenty minutes ago.", [
    { t: 'nappy', wet: true, at: '15:00' }, { t: 'nappy', dirty: true, color: 'green', at: '17:00' }, { t: 'bath', ago: 20 } ], 1080],
  ['en', "Ibuprofen 2 ml at 6 am. Then acetaminophen 4 ml at 9 am. Temp was 38.3, also at 9 am. She was really whiny.", [
    { t: 'med', med: 'ibuprofen', dose: '2 ml', at: '06:00' }, { t: 'med', med: 'acetaminophen', dose: '4 ml', at: '09:00' }, { t: 'temp', c: 38.3, at: '09:00' }, { t: 'note' } ], 600],
  ['en', "Right. Bottle of breast milk, eighty ml, two hours ago. Then. Formula bottle, ninety ml, half an hour ago. She was really calm after.", [
    { t: 'bottle', ml: 80, milk: 'breast', ago: 120 }, { t: 'bottle', ml: 90, milk: 'formula', ago: 30 }, { t: 'note' } ]],
  ['en', "Nursed on both sides twenty minutes at 11 am. Then fruit puree at noon. Then napped from 12:30 to 1:30 pm.", [
    { t: 'breast', side: 'B', min: 20, at: '11:00' }, { t: 'solid', food: 'fruit puree', at: '12:00' }, { t: 'sleep', from: '12:30', to: '13:30' } ], 840],
  ['en', "Mom pumped. Sixty ml from the left. Then. Another fifty ml from the right. And he was in a great mood, smiling the whole time.", [
    { t: 'pump', ml: 60, side: 'L' }, { t: 'pump', ml: 50, side: 'R' }, { t: 'note' } ]],
  ['en', "Weighed him today, six point three kilos. Sixty two centimeters long. Went to the pediatrician at 10 am.", [
    { t: 'weight', kg: 6.3 }, { t: 'height', cm: 62 }, { t: 'note', at: '10:00' } ]],
  ['en', "Last bottle, one hundred fifty ml at 8 pm. Then slept from 8:30 to 10 pm. Cried a lot. Nursed five minutes on the right.", [
    { t: 'bottle', ml: 150, at: '20:00' }, { t: 'sleep', from: '20:30', to: '22:00' }, { t: 'note' }, { t: 'breast', side: 'R', min: 5 } ], 1320],
  ['en', "Tummy time ten minutes at 9 am. Then tummy time again, fifteen minutes, an hour ago. Laughed a ton.", [
    { t: 'tummy', min: 10, at: '09:00' }, { t: 'tummy', min: 15, ago: 60 }, { t: 'note' } ]],
  ['en', "Diaper with black poop. Um. Two drops of vitamin D. Then another wet diaper five minutes ago.", [
    { t: 'nappy', dirty: true, color: 'black' }, { t: 'med', med: 'vitamin D', dose: '2 drops' }, { t: 'nappy', wet: true, ago: 5 } ]],
  ['en', "Ate pumpkin puree at 6 pm. Then a bottle of 100 ml at 7 pm. Bath at 7:30. Was really cranky before the bath.", [
    { t: 'solid', food: 'pumpkin puree', at: '18:00' }, { t: 'bottle', ml: 100, at: '19:00' }, { t: 'bath', at: '19:30' }, { t: 'note' } ], 1200],
  ['en', "Temp 37.5 an hour ago. Okay. Temp 38 ten minutes ago. Gave 3 ml of acetaminophen.", [
    { t: 'temp', c: 37.5, ago: 60 }, { t: 'temp', c: 38, ago: 10 }, { t: 'med', med: 'acetaminophen', dose: '3 ml' } ]],
  ['en', "Fed twelve minutes on the left at 11. Then fed ten minutes on the left again at 2 pm. Wet and poopy diaper, brown, at 2:15 pm.", [
    { t: 'breast', side: 'L', min: 12, at: '11:00', h12: true }, { t: 'breast', side: 'L', min: 10, at: '14:00' }, { t: 'nappy', wet: true, dirty: true, color: 'brown', at: '14:15' } ]],
  ['en', "Cried a lot half an hour ago. Then calmed down and slept twenty minutes. Just woke up. Nursed eight minutes on the right.", [
    { t: 'note', ago: 30 }, { t: 'sleep', min: 20 }, { t: 'woke' }, { t: 'breast', side: 'R', min: 8 } ]],
  ['en', "Bottle of 90 ml at 7. Then bottle of 100 ml at 10. Seedy yellow poop fifteen minutes ago.", [
    { t: 'bottle', ml: 90, at: '07:00', h12: true }, { t: 'bottle', ml: 100, at: '10:00', h12: true }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', ago: 15 } ], 660],
  ['en', "Runny green poop at 8 am. Runny green poop again at 11 am. He threw up. Temperature 37.2.", [
    { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '08:00' }, { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '11:00' }, { t: 'symptom' }, { t: 'temp', c: 37.2 } ]],
  ['en', "She was in a really good mood. At 2 pm nursed eight minutes on the right. Um. Then six minutes on the left.", [
    { t: 'note' }, { t: 'breast', side: 'R', min: 8, at: '14:00' }, { t: 'breast', side: 'L', min: 6 } ]],
  ['en', "Pumped 120 ml from the right at 6 am. Then dad gave her a bottle of 80 ml breast milk at 9 am. She slept an hour and a half.", [
    { t: 'pump', ml: 120, side: 'R', at: '06:00' }, { t: 'bottle', ml: 80, milk: 'breast', at: '09:00' }, { t: 'sleep', min: 90 } ]],
  ['en', "Bath at 6 pm. Measured sixty three centimeters and weighed six and a half kilos. Nursed twenty five minutes on both sides. Laughed a lot in the bath.", [
    { t: 'bath', at: '18:00' }, { t: 'height', cm: 63 }, { t: 'weight', kg: 6.5 }, { t: 'breast', side: 'B', min: 25 }, { t: 'note' } ], 1200],
  ['en', "Mom gave acetaminophen 3 ml two hours ago. Then. Ibuprofen 2 ml twenty minutes ago. Temperature was 38.4. Now it's 37.9.", [
    { t: 'med', med: 'acetaminophen', dose: '3 ml', ago: 120 }, { t: 'med', med: 'ibuprofen', dose: '2 ml', ago: 20 }, { t: 'temp', c: 38.4 }, { t: 'temp', c: 37.9 } ]],
  ['en', "He was grumpy at 10 am. Slept from 10:30 to 11:15. Then had some banana. Hard brown poop.", [
    { t: 'note', at: '10:00' }, { t: 'sleep', from: '10:30', to: '11:15' }, { t: 'solid', food: 'banana' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'hard' } ]],

  // ---------------------------------------------------------------- es
  ['es', "Bueno. Biberón de 90 ml a las 7 de la mañana. Después. Otro biberón de ciento diez ml a las 10 de la mañana. Ah, y estuvo muy contento.", [
    { t: 'bottle', ml: 90, at: '07:00' }, { t: 'bottle', ml: 110, at: '10:00' }, { t: 'note' } ], 720],
  ['es', "Tomó el pecho izquierdo diez minutos. Eh. Después otra vez, el derecho doce minutos. Pañal mojado hace media hora.", [
    { t: 'breast', side: 'L', min: 10 }, { t: 'breast', side: 'R', min: 12 }, { t: 'nappy', wet: true, ago: 30 } ]],
  ['es', "Temperatura treinta y siete coma ocho a las dos de la tarde. Después a las cuatro de la tarde la volví a medir y estaba en 38,1. Le di 4 ml de paracetamol a las cuatro y cuarto de la tarde. Lloró mucho.", [
    { t: 'temp', c: 37.8, at: '14:00' }, { t: 'temp', c: 38.1, at: '16:00' }, { t: 'med', med: 'paracetamol', dose: '4 ml', at: '16:15' }, { t: 'note' } ], 1020],
  ['es', "Biberón de 120 ml a las 9 tomó 15 minutos del pecho izquierdo. Después pañal con caca amarilla blanda a las diez y media de la mañana.", [
    { t: 'bottle', ml: 120, at: '09:00', h12: true }, { t: 'breast', side: 'L', min: 15 }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'soft', at: '10:30' } ], 720],
  ['es', "Estuvo muy gruñón. Mmm. Durmió cuarenta minutos. Se despertó hace diez minutos. Después se rio mucho.", [
    { t: 'note' }, { t: 'sleep', min: 40 }, { t: 'woke', ago: 10 }, { t: 'note' } ]],
  ['es', "Dos pañales. El primero a las tres de la tarde, solo pipí. El segundo a las cinco de la tarde con caca verde. También la bañé hace veinte minutos.", [
    { t: 'nappy', wet: true, at: '15:00' }, { t: 'nappy', dirty: true, color: 'green', at: '17:00' }, { t: 'bath', ago: 20 } ], 1080],
  ['es', "Ibuprofeno 2 ml a las 6 de la mañana. Después paracetamol 5 ml a las 9 de la mañana. La temperatura estaba en 38,3 también a las 9 de la mañana. Estuvo muy llorón.", [
    { t: 'med', med: 'ibuprofeno', dose: '2 ml', at: '06:00' }, { t: 'med', med: 'paracetamol', dose: '5 ml', at: '09:00' }, { t: 'temp', c: 38.3, at: '09:00' }, { t: 'note' } ], 600],
  ['es', "A ver. Biberón de leche materna de ochenta ml hace dos horas. Después. Biberón de fórmula de noventa ml hace media hora. Se quedó muy tranquilo.", [
    { t: 'bottle', ml: 80, milk: 'breast', ago: 120 }, { t: 'bottle', ml: 90, milk: 'formula', ago: 30 }, { t: 'note' } ]],
  ['es', "Tomó de los dos pechos veinte minutos a las once de la mañana. Después papilla de fruta al mediodía. Luego durmió de las doce y media a la una y media de la tarde.", [
    { t: 'breast', side: 'B', min: 20, at: '11:00' }, { t: 'solid', food: 'papilla de fruta', at: '12:00' }, { t: 'sleep', from: '12:30', to: '13:30' } ], 840],
  ['es', "La mamá se sacó leche. Sesenta ml del izquierdo. Después cincuenta ml del derecho. Y estuvo de muy buen humor, sonriendo todo el rato.", [
    { t: 'pump', ml: 60, side: 'L' }, { t: 'pump', ml: 50, side: 'R' }, { t: 'note' } ]],
  ['es', "Lo pesé hoy, seis kilos trescientos. Mide sesenta y dos centímetros. Fue al pediatra a las diez de la mañana.", [
    { t: 'weight', kg: 6.3 }, { t: 'height', cm: 62 }, { t: 'note', at: '10:00' } ]],
  ['es', "Último biberón, ciento cincuenta ml a las ocho de la noche. Después durmió de las ocho y media a las diez de la noche. Lloró mucho. Tomó el pecho derecho cinco minutos.", [
    { t: 'bottle', ml: 150, at: '20:00' }, { t: 'sleep', from: '20:30', to: '22:00' }, { t: 'note' }, { t: 'breast', side: 'R', min: 5 } ], 1320],
  ['es', "Boca abajo diez minutos a las nueve de la mañana. Después otra vez boca abajo quince minutos hace una hora. Se rio muchísimo.", [
    { t: 'tummy', min: 10, at: '09:00' }, { t: 'tummy', min: 15, ago: 60 }, { t: 'note' } ]],
  ['es', "Pañal con caca negra. Eh. Dos gotas de vitamina D. Después otro pañal solo con pipí hace cinco minutos.", [
    { t: 'nappy', dirty: true, color: 'black' }, { t: 'med', med: 'vitamina D', dose: '2 gotas' }, { t: 'nappy', wet: true, ago: 5 } ]],
  ['es', "Comió puré de calabaza a las seis de la tarde. Después biberón de cien ml a las siete de la tarde. Baño a las siete y media. Estuvo muy irritable antes del baño.", [
    { t: 'solid', food: 'pure de calabaza', at: '18:00' }, { t: 'bottle', ml: 100, at: '19:00' }, { t: 'bath', at: '19:30' }, { t: 'note' } ], 1200],
  ['es', "Temperatura 37,5 hace una hora. Temperatura 38 hace diez minutos. Le di tres ml de paracetamol.", [
    { t: 'temp', c: 37.5, ago: 60 }, { t: 'temp', c: 38, ago: 10 }, { t: 'med', med: 'paracetamol', dose: '3 ml' } ]],
  ['es', "Pecho izquierdo doce minutos a las once. Después otra vez pecho izquierdo diez minutos a las dos de la tarde. Pañal con pipí y caca marrón a las dos y cuarto de la tarde.", [
    { t: 'breast', side: 'L', min: 12, at: '11:00', h12: true }, { t: 'breast', side: 'L', min: 10, at: '14:00' }, { t: 'nappy', wet: true, dirty: true, color: 'brown', at: '14:15' } ]],
  ['es', "Lloró mucho hace media hora. Después se calmó y durmió veinte minutos. Se acaba de despertar. Tomó ocho minutos del derecho.", [
    { t: 'note', ago: 30 }, { t: 'sleep', min: 20 }, { t: 'woke' }, { t: 'breast', side: 'R', min: 8 } ]],
  ['es', "Biberón de 90 ml a las 7. Después biberón de 100 ml a las 10. Pañal con caca amarilla grumosa hace quince minutos.", [
    { t: 'bottle', ml: 90, at: '07:00', h12: true }, { t: 'bottle', ml: 100, at: '10:00', h12: true }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', ago: 15 } ], 660],
  ['es', "Caca verde líquida a las ocho de la mañana. Caca verde líquida otra vez a las once de la mañana. Vomitó. Temperatura 37,2.", [
    { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '08:00' }, { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '11:00' }, { t: 'symptom' }, { t: 'temp', c: 37.2 } ]],
  ['es', "Estuvo muy contenta. A las dos de la tarde tomó ocho minutos del derecho. Después seis minutos del izquierdo.", [
    { t: 'note' }, { t: 'breast', side: 'R', min: 8, at: '14:00' }, { t: 'breast', side: 'L', min: 6 } ]],
  ['es', "Me saqué ciento veinte ml del derecho a las seis de la mañana. Después el papá le dio un biberón de ochenta ml de leche materna a las nueve de la mañana. Durmió hora y media.", [
    { t: 'pump', ml: 120, side: 'R', at: '06:00' }, { t: 'bottle', ml: 80, milk: 'breast', at: '09:00' }, { t: 'sleep', min: 90 } ]],
  ['es', "Baño a las seis de la tarde. Midió sesenta y tres centímetros y pesó seis kilos y medio. Tomó de los dos pechos veinticinco minutos. Se rio mucho en el baño.", [
    { t: 'bath', at: '18:00' }, { t: 'height', cm: 63 }, { t: 'weight', kg: 6.5 }, { t: 'breast', side: 'B', min: 25 }, { t: 'note' } ], 1200],
  ['es', "La mamá le dio paracetamol 3 ml hace dos horas. Después. Ibuprofeno 2 ml hace veinte minutos. La temperatura estaba en 38,4. Ahora 37,9.", [
    { t: 'med', med: 'paracetamol', dose: '3 ml', ago: 120 }, { t: 'med', med: 'ibuprofeno', dose: '2 ml', ago: 20 }, { t: 'temp', c: 38.4 }, { t: 'temp', c: 37.9 } ]],
  ['es', "Estaba gruñón a las diez de la mañana. Durmió de las diez y media a las once y cuarto. Después comió plátano. Pañal con caca marrón dura.", [
    { t: 'note', at: '10:00' }, { t: 'sleep', from: '10:30', to: '11:15' }, { t: 'solid', food: 'platano' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'hard' } ]],

  // ---------------------------------------------------------------- fr
  ['fr', "Bon. Biberon de 90 ml à 7 heures du matin. Après. Un autre biberon de 100 ml à 10 heures du matin. Ah, et il était de très bonne humeur.", [
    { t: 'bottle', ml: 90, at: '07:00' }, { t: 'bottle', ml: 100, at: '10:00' }, { t: 'note' } ], 720],
  ['fr', "Alors. Tétée au sein gauche dix minutes. Euh. Puis encore une fois au sein droit douze minutes. Couche mouillée il y a une demi-heure.", [
    { t: 'breast', side: 'L', min: 10 }, { t: 'breast', side: 'R', min: 12 }, { t: 'nappy', wet: true, ago: 30 } ]],
  ['fr', "Température trente-sept huit à quatorze heures. Puis à seize heures j'ai repris et c'était 38,1. Je lui ai donné 4 ml de paracétamol à seize heures quinze. Il a beaucoup pleuré.", [
    { t: 'temp', c: 37.8, at: '14:00' }, { t: 'temp', c: 38.1, at: '16:00' }, { t: 'med', med: 'paracetamol', dose: '4 ml', at: '16:15' }, { t: 'note' } ], 1020],
  ['fr', "Biberon de 120 ml à 9 heures tétée 15 minutes au sein gauche. Ensuite couche avec caca jaune mou à dix heures et demie.", [
    { t: 'bottle', ml: 120, at: '09:00' }, { t: 'breast', side: 'L', min: 15 }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'soft', at: '10:30' } ], 720],
  ['fr', "Il était très grognon. Euh. Il a dormi quarante minutes. Il s'est réveillé il y a dix minutes. Après il a beaucoup ri.", [
    { t: 'note' }, { t: 'sleep', min: 40 }, { t: 'woke', ago: 10 }, { t: 'note' } ]],
  ['fr', "Deux couches. La première à quinze heures, juste pipi. La deuxième à dix-sept heures avec caca vert. Je lui ai aussi donné le bain il y a vingt minutes.", [
    { t: 'nappy', wet: true, at: '15:00' }, { t: 'nappy', dirty: true, color: 'green', at: '17:00' }, { t: 'bath', ago: 20 } ], 1080],
  ['fr', "Ibuprofène 2 ml à 6 heures du matin. Puis paracétamol 5 ml à 9 heures du matin. La température était à 38,3 aussi à 9 heures du matin. Elle était très pleurnicheuse.", [
    { t: 'med', med: 'ibuprofene', dose: '2 ml', at: '06:00' }, { t: 'med', med: 'paracetamol', dose: '5 ml', at: '09:00' }, { t: 'temp', c: 38.3, at: '09:00' }, { t: 'note' } ], 600],
  ['fr', "Voilà. Biberon de lait maternel de quatre-vingts ml il y a deux heures. Puis. Biberon de lait infantile de quatre-vingt-dix ml il y a une demi-heure. Elle était très calme après.", [
    { t: 'bottle', ml: 80, milk: 'breast', ago: 120 }, { t: 'bottle', ml: 90, milk: 'formula', ago: 30 }, { t: 'note' } ]],
  ['fr', "Tétée des deux seins vingt minutes à onze heures. Puis compote de fruits à midi. Puis sieste de midi et demi à treize heures trente.", [
    { t: 'breast', side: 'B', min: 20, at: '11:00' }, { t: 'solid', food: 'compote de fruits', at: '12:00' }, { t: 'sleep', from: '12:30', to: '13:30' } ], 840],
  ['fr', "La maman a tiré son lait. Soixante ml à gauche. Puis. Encore cinquante ml à droite. Et il était de super bonne humeur, toujours en train de sourire.", [
    { t: 'pump', ml: 60, side: 'L' }, { t: 'pump', ml: 50, side: 'R' }, { t: 'note' } ]],
  ['fr', "Je l'ai pesé aujourd'hui, six kilos trois cents. Il mesure soixante-deux centimètres. Il est allé chez le pédiatre à dix heures du matin.", [
    { t: 'weight', kg: 6.3 }, { t: 'height', cm: 62 }, { t: 'note', at: '10:00' } ]],
  ['fr', "Dernier biberon, cent cinquante ml à vingt heures. Puis il a dormi de vingt heures trente à vingt-deux heures. Il a beaucoup pleuré. Tétée au sein droit cinq minutes.", [
    { t: 'bottle', ml: 150, at: '20:00' }, { t: 'sleep', from: '20:30', to: '22:00' }, { t: 'note' }, { t: 'breast', side: 'R', min: 5 } ], 1320],
  ['fr', "Sur le ventre dix minutes à neuf heures du matin. Puis encore sur le ventre quinze minutes il y a une heure. Il a ri aux éclats.", [
    { t: 'tummy', min: 10, at: '09:00' }, { t: 'tummy', min: 15, ago: 60 }, { t: 'note' } ]],
  ['fr', "Couche avec caca noir. Euh. Deux gouttes de vitamine D. Puis une autre couche juste pipi il y a cinq minutes.", [
    { t: 'nappy', dirty: true, color: 'black' }, { t: 'med', med: 'vitamine D', dose: '2 gouttes' }, { t: 'nappy', wet: true, ago: 5 } ]],
  ['fr', "Il a mangé une purée de potiron à dix-huit heures. Puis un biberon de cent ml à dix-neuf heures. Bain à dix-neuf heures trente. Il était très grognon avant le bain.", [
    { t: 'solid', food: 'puree de potiron', at: '18:00' }, { t: 'bottle', ml: 100, at: '19:00' }, { t: 'bath', at: '19:30' }, { t: 'note' } ], 1200],
  ['fr', "Température 37,5 il y a une heure. Température 38 il y a dix minutes. Je lui ai donné trois ml de paracétamol.", [
    { t: 'temp', c: 37.5, ago: 60 }, { t: 'temp', c: 38, ago: 10 }, { t: 'med', med: 'paracetamol', dose: '3 ml' } ]],
  ['fr', "Tétée douze minutes à gauche à onze heures. Puis encore dix minutes à gauche à quatorze heures. Couche avec pipi et caca marron à quatorze heures quinze.", [
    { t: 'breast', side: 'L', min: 12, at: '11:00' }, { t: 'breast', side: 'L', min: 10, at: '14:00' }, { t: 'nappy', wet: true, dirty: true, color: 'brown', at: '14:15' } ]],
  ['fr', "Il a beaucoup pleuré il y a une demi-heure. Puis il s'est calmé et il a dormi vingt minutes. Il vient de se réveiller. Tétée huit minutes à droite.", [
    { t: 'note', ago: 30 }, { t: 'sleep', min: 20 }, { t: 'woke' }, { t: 'breast', side: 'R', min: 8 } ]],
  ['fr', "Biberon de 90 ml à 7 heures. Puis biberon de 100 ml à 10 heures. Couche avec caca jaune grumeleux il y a quinze minutes.", [
    { t: 'bottle', ml: 90, at: '07:00' }, { t: 'bottle', ml: 100, at: '10:00' }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy', ago: 15 } ], 660],
  ['fr', "Caca vert liquide à huit heures du matin. Caca vert liquide encore à onze heures du matin. Il a vomi. Température 37,2.", [
    { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '08:00' }, { t: 'nappy', dirty: true, color: 'green', cons: 'runny', at: '11:00' }, { t: 'symptom' }, { t: 'temp', c: 37.2 } ]],
  ['fr', "Elle était de très bonne humeur. À quatorze heures tétée huit minutes à droite. Euh. Puis six minutes à gauche.", [
    { t: 'note' }, { t: 'breast', side: 'R', min: 8, at: '14:00' }, { t: 'breast', side: 'L', min: 6 } ]],
  ['fr', "J'ai tiré cent vingt ml à droite à six heures du matin. Puis le papa lui a donné un biberon de quatre-vingts ml de lait maternel à neuf heures du matin. Elle a dormi une heure et demie.", [
    { t: 'pump', ml: 120, side: 'R', at: '06:00' }, { t: 'bottle', ml: 80, milk: 'breast', at: '09:00' }, { t: 'sleep', min: 90 } ]],
  ['fr', "Bain à dix-huit heures. Il mesure soixante-trois centimètres et pèse six kilos et demi. Tétée des deux seins vingt-cinq minutes. Il a beaucoup ri dans le bain.", [
    { t: 'bath', at: '18:00' }, { t: 'height', cm: 63 }, { t: 'weight', kg: 6.5 }, { t: 'breast', side: 'B', min: 25 }, { t: 'note' } ], 1200],
  ['fr', "La maman lui a donné du paracétamol 3 ml il y a deux heures. Puis. Ibuprofène 2 ml il y a vingt minutes. La température était à 38,4. Maintenant 37,9.", [
    { t: 'med', med: 'paracetamol', dose: '3 ml', ago: 120 }, { t: 'med', med: 'ibuprofene', dose: '2 ml', ago: 20 }, { t: 'temp', c: 38.4 }, { t: 'temp', c: 37.9 } ]],
  ['fr', "Il était grognon à dix heures du matin. Il a dormi de dix heures et demie à onze heures et quart. Puis il a mangé de la banane. Couche avec caca marron dur.", [
    { t: 'note', at: '10:00' }, { t: 'sleep', from: '10:30', to: '11:15' }, { t: 'solid', food: 'banane' }, { t: 'nappy', dirty: true, color: 'brown', cons: 'hard' } ]],
];
