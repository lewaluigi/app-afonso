'use strict';
module.exports = [
  // pt
  ['pt', "Olha. Mamou na mama esquerda quinze minutos. Depois fez xixi e cocó amarelo. Pronto. Adormeceu.", [
    { t: 'breast', side: 'L', min: 15 }, { t: 'nappy', wet: true, dirty: true, color: 'yellow' }, { t: 'sleep' } ]],
  ['pt', "Deixa-me ver. As catorze deu-lhe um biberao de cento e vinte ml de leite adaptado. Mudei a fralda so com xixi. Tranquilo. Depois tomou banho.", [
    { t: 'bottle', ml: 120, milk: 'formula', at: '14:00' }, { t: 'nappy', wet: true }, { t: 'bath' } ], 1200],
  ['pt', "Ha meia hora acordou. Mamou nas duas mamas. Pronto foi feito. Fez coco verde e mole.", [
    { t: 'woke', ago: 30 }, { t: 'breast', side: 'B' }, { t: 'nappy', dirty: true, color: 'green', cons: 'soft' } ]],
  ['pt', "Olha. Fralda com xixi as 8 da manha. Pronto. Outra fralda com coco castanho as 10 da manha. Deixa-me ver. Tambem mamou na direita vinte minutos.", [
    { t: 'nappy', wet: true, at: '08:00' }, { t: 'nappy', dirty: true, color: 'brown', at: '10:00' }, { t: 'breast', side: 'R', min: 20 } ], 720],
  ['pt', "Pronto. Bebeu noventa ml de leite materno no biberao. Acho que bolsou um bocadinho. Depois bebeu mais um biberao de sessenta ml. Adormeceu.", [
    { t: 'bottle', ml: 90, milk: 'breast' }, { t: 'symptom' }, { t: 'bottle', ml: 60 }, { t: 'sleep' } ]],
  ['pt', "Olha. Medi a temperatura e estava trinta e oito e dois. Dei-lhe 4 ml de ben-u-ron. Pronto. Ha um quarto de hora tossiu bastante.", [
    { t: 'temp', c: 38.2 }, { t: 'med', med: 'ben-u-ron', dose: '4 ml' }, { t: 'symptom', ago: 15 } ]],
  ['pt', "Fomos ao pediatra. Pesou seis quilos e quatrocentos. Mede sessenta e dois centimetros. Pronto. Tranquilo.", [
    { t: 'note' }, { t: 'weight', kg: 6.4 }, { t: 'height', cm: 62 } ]],
  ['pt', "Deixa-me ver. Tirei cento e dez ml da mama esquerda com a bomba. Depois tirei mais oitenta ml da direita. Pronto. Mamou na esquerda dez minutos.", [
    { t: 'pump', ml: 110, side: 'L' }, { t: 'pump', ml: 80, side: 'R' }, { t: 'breast', side: 'L', min: 10 } ]],
  ['pt', "Olha. Esteve de barriga para baixo dez minutos. Depois tomou banho. Pronto. A mae deu-lhe 2 gotas de vitamina d. Adormeceu logo.", [
    { t: 'tummy', min: 10 }, { t: 'bath' }, { t: 'med', med: 'vitamina d', dose: '2 gotas' }, { t: 'sleep' } ]],
  ['pt', "Pronto. As treze mamou na esquerda e fez xixi. Deixa-me ver. Dormiu quarenta minutos. Acordou bem disposto.", [
    { t: 'breast', side: 'L', at: '13:00' }, { t: 'nappy', wet: true, at: '13:00' }, { t: 'sleep', min: 40 }, { t: 'woke' } ], 1320],
  ['pt', "Olha. Mamou na esquerda nao na direita doze minutos. Fez coco. Tranquilo. A temperatura deu trinta e sete e nove. Dei 3 ml de brufen.", [
    { t: 'breast', side: 'R', min: 12 }, { t: 'nappy', dirty: true }, { t: 'temp', c: 37.9 }, { t: 'med', med: 'brufen', dose: '3 ml' } ]],
  ['pt', "Deixa-me ver. As tres mamou nas duas. Pronto. Fez xixi. Adormeceu ao colo.", [
    { t: 'breast', side: 'B', at: '3:00', h12: true }, { t: 'nappy', wet: true }, { t: 'sleep' } ]],
  ['pt', "Olha. Comeu sopa de abóbora. Depois comeu pera cozida. Acho que fez coco duro. Pronto.", [
    { t: 'solid', food: 'sopa de abóbora' }, { t: 'solid', food: 'pera cozida' }, { t: 'nappy', dirty: true, cons: 'hard' } ]],
  ['pt', "Pronto. Adormeceu as vinte e uma. Acordou as vinte e tres e meia. Mamou na direita. Fralda molhada.", [
    { t: 'sleep', at: '21:00' }, { t: 'woke', at: '23:30' }, { t: 'breast', side: 'R' }, { t: 'nappy', wet: true } ], 1430],
  ['pt', "Olha. Hoje teve diarreia. Fez coco liquido verde. Deixa-me ver. Bebeu cem ml de leite adaptado. Vomitou um bocado.", [
    { t: 'symptom' }, { t: 'nappy', dirty: true, cons: 'runny', color: 'green' }, { t: 'bottle', ml: 100, milk: 'formula' }, { t: 'symptom' } ]],
  ['pt', "Ha duas horas deu banho. Pronto. Ha uma hora mamou na esquerda. Tranquilo. Fez xixi e coco.", [
    { t: 'bath', ago: 120 }, { t: 'breast', side: 'L', ago: 60 }, { t: 'nappy', wet: true, dirty: true } ]],
  ['pt', "Olha. Mamou naesquerda dez minutos. Fezxixi. Pronto. Mudeia fralda outra vez com coco.", [
    { t: 'breast', side: 'L', min: 10 }, { t: 'nappy', wet: true }, { t: 'nappy', dirty: true } ]],
  ['pt', "Deixa-me ver. Mamou na direita as seis da manha. Depois as nove da manha mamou na esquerda. Pronto. Tirei setenta ml com a bomba.", [
    { t: 'breast', side: 'R', at: '06:00' }, { t: 'breast', side: 'L', at: '09:00' }, { t: 'pump', ml: 70 } ], 660],
  ['pt', "Olha. As vinte tomou banho e medi a temperatura trinta e sete e meio. Pronto. Adormeceu.", [
    { t: 'bath', at: '20:00' }, { t: 'temp', c: 37.5, at: '20:00' }, { t: 'sleep' } ], 1380],
  ['pt', "Esteve de brucos quinze minutos. Sorriu pela primeira vez. Olha. Pronto. Fez xixi. Mamou na esquerda oito minutos.", [
    { t: 'tummy', min: 15 }, { t: 'note' }, { t: 'nappy', wet: true }, { t: 'breast', side: 'L', min: 8 } ]],
  ['pt', "Biberao de cento e cinquenta ml de leite adaptado as dezassete. Deixa-me ver. Outro biberao de cento e vinte as vinte. Tranquilo. Fralda com xixi.", [
    { t: 'bottle', ml: 150, milk: 'formula', at: '17:00' }, { t: 'bottle', ml: 120, at: '20:00' }, { t: 'nappy', wet: true } ], 1300],
  ['pt', "Olha. Tirei cento e quarenta ml das duas mamas com a bomba. Pronto. O pai deu-lhe um biberao de noventa ml de leite materno. Depois adormeceu.", [
    { t: 'pump', ml: 140, side: 'B' }, { t: 'bottle', ml: 90, milk: 'breast' }, { t: 'sleep' } ]],
  ['pt', "Deixa-me ver. Pesou cinco quilos e oitocentos. Mede cinquenta e nove centimetros. Dei 2 gotas de vitamina d. Pronto foi feito.", [
    { t: 'weight', kg: 5.8 }, { t: 'height', cm: 59 }, { t: 'med', med: 'vitamina d', dose: '2 gotas' } ]],
  ['pt', "Olha. Dormiu uma hora e meia. Acordou ha dez minutos. Pronto. Mamou na direita.", [
    { t: 'sleep', min: 90 }, { t: 'woke', ago: 10 }, { t: 'breast', side: 'R' } ]],
  ['pt', "Teve tosse. Olha. Tambem tem borbulhas na cara. Medi a temperatura trinta e seis e nove. Tranquilo.", [
    { t: 'symptom' }, { t: 'symptom' }, { t: 'temp', c: 36.9 } ]],
  ['pt', "Fez coco amarelo nao castanho e mole. Depois mamou nas duas mamas vinte minutos. Pronto. Adormeceu. Acordou ha cinco minutos.", [
    { t: 'nappy', dirty: true, color: 'brown', cons: 'soft' }, { t: 'breast', side: 'B', min: 20 }, { t: 'sleep' }, { t: 'woke', ago: 5 } ]],
  ['pt', "As sete da manha acordou, mamou na esquerda e fez xixi. Olha. Deixa-me ver. Ha meia hora tomou banho.", [
    { t: 'woke', at: '07:00' }, { t: 'breast', side: 'L', at: '07:00' }, { t: 'nappy', wet: true, at: '07:00' }, { t: 'bath', ago: 30 } ], 600],
  ['pt', "Comeu papa de cereais. Depois comeu banana esmagada. Olha. Bebeu um biberao de cento e oitenta ml. Fez coco. Tranquilo.", [
    { t: 'solid', food: 'papa de cereais' }, { t: 'solid', food: 'banana esmagada' }, { t: 'bottle', ml: 180 }, { t: 'nappy', dirty: true } ]],
  ['pt', "Tirei leite vinte minutos da esquerda. Pronto. Mamou na direita quinze minutos. Fez xixi. Deixa-me ver. Bolsou.", [
    { t: 'pump', min: 20, side: 'L' }, { t: 'breast', side: 'R', min: 15 }, { t: 'nappy', wet: true }, { t: 'symptom' } ]],
  ['pt', "Ontem as vinte e duas deu banho. Olha. Hoje mamou nas duas mamas. Fez xixi e coco.", [
    { t: 'bath', at: '22:00', yday: true }, { t: 'breast', side: 'B' }, { t: 'nappy', wet: true, dirty: true } ]],
  ['pt', "Pronto. A uma e meia acordou. Mamou na esquerda dez minutos. Fralda com coco amarelo com grumos. Tranquilo.", [
    { t: 'woke', at: '1:30', h12: true }, { t: 'breast', side: 'L', min: 10 }, { t: 'nappy', dirty: true, color: 'yellow', cons: 'seedy' } ]],
  ['pt', "Deu-lhe um biberao de cem ml. Fez xixi. Olha. Mais tarde bebeu outro biberao de oitenta ml. Fez coco outra vez.", [
    { t: 'bottle', ml: 100 }, { t: 'nappy', wet: true }, { t: 'bottle', ml: 80 }, { t: 'nappy', dirty: true } ]],
  ['pt', "Ha meia hora medi a temperatura e tinha trinta e oito e cinco. Dei 5 ml de ben-u-ron. Pronto. Deixa-me ver. Adormeceu.", [
    { t: 'temp', c: 38.5, ago: 30 }, { t: 'med', med: 'ben-u-ron', dose: '5 ml' }, { t: 'sleep' } ]],
  ['pt', "As dezoito esteve de barriga para baixo cinco minutos. Pronto. As dezanove tomou banho. Mamou na direita. Adormeceu.", [
    { t: 'tummy', min: 5, at: '18:00' }, { t: 'bath', at: '19:00' }, { t: 'breast', side: 'R' }, { t: 'sleep' } ], 1260],
  ['pt', "Tirei noventa ml da direita nao da esquerda. Olha. Biberao de noventa ml de leite materno. Pronto. Fez xixi.", [
    { t: 'pump', ml: 90, side: 'L' }, { t: 'bottle', ml: 90, milk: 'breast' }, { t: 'nappy', wet: true } ]],
  ['pt', "Adormeceu as duas. Acordou as quatro e um quarto. Mamou nas duas. Pronto. Fralda molhada.", [
    { t: 'sleep', at: '2:00', h12: true }, { t: 'woke', at: '4:15', h12: true }, { t: 'breast', side: 'B' }, { t: 'nappy', wet: true } ]],
  ['pt', "Chorou muito a tarde toda. Olha. Foi a vacina dos dois meses. Dei 4 ml de ben-u-ron. Pronto. Adormeceu.", [
    { t: 'symptom' }, { t: 'note' }, { t: 'med', med: 'ben-u-ron', dose: '4 ml' }, { t: 'sleep' } ]],
  ['pt', "Olha. Acordou. Mamou nas duas mamas. Fez xixi e coco. Tomou banho. Esteve de brucos dez minutos. Pronto. Comeu sopa de legumes. Bebeu um biberao de cento e vinte ml. Adormeceu.", [
    { t: 'woke' }, { t: 'breast', side: 'B' }, { t: 'nappy', wet: true, dirty: true }, { t: 'bath' }, { t: 'tummy', min: 10 },
    { t: 'solid', food: 'sopa de legumes' }, { t: 'bottle', ml: 120 }, { t: 'sleep' } ]],
  ['pt', "Mamou na direita as dez e fez xixi. Deixa-me ver. Pronto. Bebeu sessenta ml de leite adaptado.", [
    { t: 'breast', side: 'R', at: '10:00', h12: true }, { t: 'nappy', wet: true }, { t: 'bottle', ml: 60, milk: 'formula' } ]],
  ['pt', "Pesou quatro quilos e novecentos. Olha. Mede cinquenta e cinco centimetros. Pronto. Tomou banho. Fez coco amarelo.", [
    { t: 'weight', kg: 4.9 }, { t: 'height', cm: 55 }, { t: 'bath' }, { t: 'nappy', dirty: true, color: 'yellow' } ]],

  // pt-BR
  ['pt-BR', "Olha. Ela mamou no peito esquerdo quinze minutos. Depois fez xixi e cocô. Pronto. Dormiu.", [
    { t: 'breast', side: 'L', min: 15 }, { t: 'nappy', wet: true, dirty: true }, { t: 'sleep' } ]],
  ['pt-BR', "Deu uma mamadeira de cento e vinte ml de fórmula às catorze. Deixa eu ver. Trocou a fralda com xixi. Tranquilo. Outra mamadeira de noventa ml às dezessete.", [
    { t: 'bottle', ml: 120, milk: 'formula', at: '14:00' }, { t: 'nappy', wet: true }, { t: 'bottle', ml: 90, at: '17:00' } ], 1140],
  ['pt-BR', "Medi a febre e deu trinta e oito e um. Dei 10 gotas de dipirona. Pronto. Ele vomitou.", [
    { t: 'temp', c: 38.1 }, { t: 'med', med: 'dipirona', dose: '10 gotas' }, { t: 'symptom' } ]],
  ['pt-BR', "Tirei oitenta ml do peito direito com a bombinha. Olha. Ela tomou banho. Ficou de bruços dez minutos. Acordou faz meia hora.", [
    { t: 'pump', ml: 80, side: 'R' }, { t: 'bath' }, { t: 'tummy', min: 10 }, { t: 'woke', ago: 30 } ]],
  ['pt-BR', "Comeu papinha de banana. Fez cocô duro. Pronto. Pesou seis quilos e duzentos. Foi no pediatra.", [
    { t: 'solid', food: 'papinha de banana' }, { t: 'nappy', dirty: true, cons: 'hard' }, { t: 'weight', kg: 6.2 }, { t: 'note' } ]],

  // en
  ['en', "Okay so. She fed on the left side for twenty minutes. Then she had a wet diaper. Um let me see. Another diaper with yellow poop. She fell asleep.", [
    { t: 'breast', side: 'L', min: 20 }, { t: 'nappy', wet: true }, { t: 'nappy', dirty: true, color: 'yellow' }, { t: 'sleep' } ]],
  ['en', "At 3 pm he had a bottle of one hundred twenty ml of formula. Okay. Gave him 5 ml of tylenol. Temperature was thirty eight point four.", [
    { t: 'bottle', ml: 120, milk: 'formula', at: '15:00' }, { t: 'med', med: 'tylenol', dose: '5 ml' }, { t: 'temp', c: 38.4 } ], 1080],
  ['en', "Let me see. Pumped ninety ml from the right side. So. He had a bath. Tummy time for ten minutes. He woke up half an hour ago.", [
    { t: 'pump', ml: 90, side: 'R' }, { t: 'bath' }, { t: 'tummy', min: 10 }, { t: 'woke', ago: 30 } ]],
  ['en', "He ate pumpkin puree. Then he spat up a bit. Okay. Weighed seven kilos. Length sixty five centimeters.", [
    { t: 'solid', food: 'pumpkin puree' }, { t: 'symptom' }, { t: 'weight', kg: 7 }, { t: 'height', cm: 65 } ]],
  ['en', "Fed on both sides. Okay. Pooped green and runny. He slept for forty five minutes. Woke up. He smiled at daddy.", [
    { t: 'breast', side: 'B' }, { t: 'nappy', dirty: true, color: 'green', cons: 'runny' }, { t: 'sleep', min: 45 }, { t: 'woke' }, { t: 'note' } ]],

  // es
  ['es', "Bueno. Tomó pecho del lado derecho diez minutos. Luego hizo pis. A ver. Otro pañal con caca marrón. Se durmió.", [
    { t: 'breast', side: 'R', min: 10 }, { t: 'nappy', wet: true }, { t: 'nappy', dirty: true, color: 'brown' }, { t: 'sleep' } ]],
  ['es', "A las quince le di un biberón de ciento cincuenta ml de leche de fórmula. Vale. Le puse 2 gotas de vitamina d. Se despertó hace media hora.", [
    { t: 'bottle', ml: 150, milk: 'formula', at: '15:00' }, { t: 'med', med: 'vitamina d', dose: '2 gotas' }, { t: 'woke', ago: 30 } ], 1080],
  ['es', "Me saqué cien ml del pecho izquierdo con el sacaleches. Bueno. Le di el baño. Estuvo boca abajo quince minutos.", [
    { t: 'pump', ml: 100, side: 'L' }, { t: 'bath' }, { t: 'tummy', min: 15 } ]],
  ['es', "Tenía fiebre, treinta y ocho y tres. Le di 4 ml de apiretal. Vomitó un poco. A ver. Comió puré de calabaza.", [
    { t: 'temp', c: 38.3 }, { t: 'med', med: 'apiretal', dose: '4 ml' }, { t: 'symptom' }, { t: 'solid', food: 'puré de calabaza' } ]],
  ['es', "Pesó cinco kilos y quinientos. Mide sesenta centímetros. Bueno. Fuimos al pediatra. Durmió una hora.", [
    { t: 'weight', kg: 5.5 }, { t: 'height', cm: 60 }, { t: 'note' }, { t: 'sleep', min: 60 } ]],

  // fr
  ['fr', "Alors. Il a tété le sein gauche quinze minutes. Ensuite couche avec pipi et caca jaune. Bon. Il s'est endormi.", [
    { t: 'breast', side: 'L', min: 15 }, { t: 'nappy', wet: true, dirty: true, color: 'yellow' }, { t: 'sleep' } ]],
  ['fr', "À quatorze heures biberon de cent vingt ml de lait infantile. Euh voilà. Couche mouillée. Puis un deuxième biberon de quatre-vingt-dix ml.", [
    { t: 'bottle', ml: 120, milk: 'formula', at: '14:00' }, { t: 'nappy', wet: true }, { t: 'bottle', ml: 90 } ], 1080],
  ['fr', "Bon. J'ai tiré quatre-vingts ml au tire-lait côté droit. Il a pris son bain. Il a fait dix minutes sur le ventre. Il s'est réveillé il y a une demi-heure.", [
    { t: 'pump', ml: 80, side: 'R' }, { t: 'bath' }, { t: 'tummy', min: 10 }, { t: 'woke', ago: 30 } ]],
  ['fr', "Il avait trente-huit et deux de température. Je lui ai donné 5 ml de doliprane. Alors. Il a beaucoup toussé.", [
    { t: 'temp', c: 38.2 }, { t: 'med', med: 'doliprane', dose: '5 ml' }, { t: 'symptom' } ]],
  ['fr', "Il a mangé une compote de pomme. Voilà. Il pèse six kilos trois cents. Il mesure soixante et un centimètres. Il a régurgité.", [
    { t: 'solid', food: 'compote de pomme' }, { t: 'weight', kg: 6.3 }, { t: 'height', cm: 61 }, { t: 'symptom' } ]],
];
