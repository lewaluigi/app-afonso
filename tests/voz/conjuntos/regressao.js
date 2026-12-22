'use strict';
/* Regressão permanente: tem de passar a 100%. O exemplo real que falhou no Pixel ("só registou a mamada, o cocó
   perdeu-se") e as variações dele. As falhas reais enviadas por "Percebi mal" entram em reais.txt. */
const B = (at, extra) => ({ t: 'breast', side: 'L', ...(at ? { at } : {}), ...extra });
const C = (at, extra) => ({ t: 'nappy', dirty: true, color: 'brown', ...(at ? { at } : {}), ...extra });
module.exports = [
  ['pt', 'Mamou na mama esquerda às 13 e fez cocó castanho às 14', [B('13:00'), C('14:00')]],
  ['pt', 'mamou na mama esquerda as 13 e fez coco castanho as 14', [B('13:00'), C('14:00')]],
  ['pt', 'mamou na mama esquerda às 13 e fez cocô castanho às 14', [B('13:00'), C('14:00')]],
  ['pt', 'Mamou na mama esquerda às 13h e fez cocó castanho às 14h', [B('13:00'), C('14:00')]],
  ['pt', 'mamou na mama esquerda as 13h e fez coco castanho as 14h', [B('13:00'), C('14:00')]],
  ['pt', 'mamou na mama esquerda as 13 fez coco castanho as 14', [B('13:00'), C('14:00')]],
  ['pt', 'Mamou na mama esquerda às treze e fez cocó castanho às catorze', [B('13:00'), C('14:00')]],
  ['pt', 'mamou na mama esquerda a 13 e fez coco castanho a 14', [B('13:00'), C('14:00')]],
  ['pt', 'Fez cocó castanho às 14 e mamou na mama esquerda às 13', [C('14:00'), B('13:00')]],
  ['pt', 'fez coco castanho as 14 e mamou na mama esquerda as 13', [C('14:00'), B('13:00')]],
  ['pt', 'Mamou na mama esquerda às 13, fez cocó castanho às 14 e bebeu 120 ml às 15', [B('13:00'), C('14:00'), { t: 'bottle', ml: 120, at: '15:00' }]],
  ['pt', 'mamou na mama esquerda as 13 e fez coco castanho as 14 e depois fez xixi', [B('13:00'), C('14:00'), { t: 'nappy', wet: true }]],
  ['pt', 'Mamou na mama esquerda às 13 e fez cocó castanho', [B('13:00'), C()]],
  ['pt', 'Às 13 mamou na mama esquerda e fez cocó castanho', [B('13:00'), C('13:00')]],
  ['pt', 'Mamou na mama esquerda à uma e fez cocó castanho às duas', [B('1:00', { h12: true }), C('2:00', { h12: true })]],
  ['pt', 'Mamou na mama esquerda 15 minutos às 13 e fez cocó castanho às 14', [B('13:00', { min: 15 }), C('14:00')]],
  ['pt', 'mamou na mama esquerda as 13 e fez coco castanho e mole as 14', [B('13:00'), C('14:00', { cons: 'soft' })]],
  ['pt', 'hum mamou na mama esquerda as 13 e e fez coco castanho as 14', [B('13:00'), C('14:00')]],
  ['pt-BR', 'Mamou no peito esquerdo às 13 e fez cocô marrom às 14', [B('13:00'), C('14:00')]],
  ['pt-BR', 'mamou no peito esquerdo as 13 e fez coco marrom as 14', [B('13:00'), C('14:00')]],
  ['pt-BR', 'Fez cocô marrom às 14 e mamou no peito esquerdo às 13', [C('14:00'), B('13:00')]],
  ['en', 'Fed on the left at 13:00 and did a brown poo at 14:00', [B('13:00'), C('14:00')]],
  ['en', 'nursed on the left breast at 1 pm and had a brown poo at 2 pm', [B('13:00'), C('14:00')]],
  ['en', 'did a brown poo at 2pm and fed on the left at 1pm', [C('14:00'), B('13:00')]],
  ['es', 'Mamó del pecho izquierdo a las 13 e hizo caca marrón a las 14', [B('13:00'), C('14:00')]],
  ['es', 'mamo del pecho izquierdo a las 13 y hizo caca marron a las 14', [B('13:00'), C('14:00')]],
  ['es', 'Hizo caca marrón a las 14 y mamó del pecho izquierdo a las 13', [C('14:00'), B('13:00')]],
  ['fr', 'A tété au sein gauche à 13h et a fait un caca marron à 14h', [B('13:00'), C('14:00')]],
  ['fr', 'a tete au sein gauche a 13h et a fait caca marron a 14h', [B('13:00'), C('14:00')]],
  ['fr', 'A fait caca marron à 14h et a tété au sein gauche à 13h', [C('14:00'), B('13:00')]],
  // the dictation's own mistakes (Parte 3): capitals, homophones, glued and split words, fillers inside a time
  ['pt', 'Mamou Na Esquerda À Uma Hora', [{ t: 'breast', side: 'L', ago: 60 }]],
  ['pt', 'o bebé bebe 90 ml às 2', [{ t: 'bottle', ml: 90, at: '2:00', h12: true }]],
  ['pt', 'mudeia fralda com xixi', [{ t: 'nappy', wet: true }]],
  ['pt', 'Tomou um biberão de 160 ml de leite do peito às 5 mamada na mama direita uns 10 min', [{ t: 'bottle', ml: 160, milk: 'breast', at: '5:00', h12: true }, { t: 'breast', side: 'R', min: 10 }]],
  ['pt', 'Dei mama das 7 e 5 às sete e 20', [{ t: 'breast', from: '7:05', to: '7:20', h12: true }]],
  ['pt', 'fez uma sesta das 11 e 55 da manhã às 12 e quinze da tarde', [{ t: 'sleep', from: '11:55', to: '12:15' }]],
  ['pt', 'Comeu banana às dez e dez e também pelas dez e 40 esteve de bruços 5 minutos', [{ t: 'solid', food: 'banana', at: '10:10', h12: true }, { t: 'tummy', min: 5, at: '10:40', h12: true }]],
  ['pt', 'soluçou muito àstrês é e 30', [{ t: 'symptom', at: '3:30', h12: true }]],
  ['pt', 'tomou e um biberao de 110 ml de leite tipo do do peito', [{ t: 'bottle', ml: 110, milk: 'breast' }]],
  ['es', 'durmió 30 minu tos tos', [{ t: 'sleep', min: 30 }]],
  ['en', 'around 8 thirty peed and poopedand nurse 40 minutes ago from the left', [{ t: 'nappy', wet: true, dirty: true, at: '8:30', h12: true }, { t: 'breast', side: 'L', ago: 40 }]],
  // versão 99: os números sem "ml" junto do leite ("bebeu cento e vinte de fórmula"), também com os dois leites na mesma frase
  ...[['pt', 'bebeu 120 de leite materno e 30 de leite artificial', 120, 'breast', 30, 'formula'],
    ['pt', 'dei 90 de leite em pó e 40 ml de leite do peito', 90, 'formula', 40, 'breast'],
    ['pt', 'biberão de 120 de leite materno e 30 de fórmula', 120, 'breast', 30, 'formula'],
    ['pt-BR', 'tomou 150 de leite materno e 60 de fórmula', 150, 'breast', 60, 'formula'],
    ['en', 'drank 120 of breast milk and 30 of formula', 120, 'breast', 30, 'formula'],
    ['en', 'bottle of 120 breast milk and 30 formula', 120, 'breast', 30, 'formula'],
    ['en', 'gave 100 of formula and 50 ml of expressed milk', 100, 'formula', 50, 'breast'],
    ['es', 'tomó 120 de leche materna y 30 de fórmula', 120, 'breast', 30, 'formula'],
    ['es', 'le di 90 de leche artificial y 60 ml de leche extraída', 90, 'formula', 60, 'breast'],
    ['fr', 'a bu 120 de lait maternel et 30 de lait infantile', 120, 'breast', 30, 'formula'],
    ['fr', 'il a bu 90 de lait en poudre et 60 ml de lait tiré', 90, 'formula', 60, 'breast']
  ].map(([l, f, a, ma, b, mb]) => [l, f, [{ t: 'bottle', ml: a, milk: ma }, { t: 'bottle', ml: b, milk: mb }]]),
  ['pt', 'bebeu 120 ml de leite materno e 30 de leite artificial', [{ t: 'bottle', ml: 120, milk: 'breast' }, { t: 'bottle', ml: 30, milk: 'formula' }]],
  ['pt', 'mamou 10 minutos na mama esquerda e bebeu 30 de fórmula', [{ t: 'breast', side: 'L', min: 10 }, { t: 'bottle', ml: 30, milk: 'formula' }]],
  ['en', 'At quarter past 12 drank a bottle of breast milk', [{ t: 'bottle', milk: 'breast', at: '12:15', h12: true }]],
  // 22/12: «vinte e uma gotas» ficava com a dose de 1 gota, sem nenhum aviso (também trinta e uma, em espanhol e em francês)
  ['pt', 'dei vinte e uma gotas de vitamina d às nove da manhã', [{ t: 'med', med: 'Vitamina D', dose: '21 gotas', at: '09:00' }]],
  ['pt', 'às dez da manhã dei trinta e uma gotas de aero-om', [{ t: 'med', med: 'Aero-om', dose: '31 gotas', at: '10:00' }]],
  ['pt-BR', 'dei vinte e uma gotas de dipirona às nove da manhã', [{ t: 'med', med: 'Dipirona', dose: '21 gotas', at: '09:00' }]],
  ['es', 'le di treinta y una gotas de apiretal a las nueve de la mañana', [{ t: 'med', med: 'Apiretal', dose: '31 gotas', at: '09:00' }]],
  ['fr', 'donné trente et une gouttes de doliprane à neuf heures du matin', [{ t: 'med', med: 'Doliprane', dose: '31 gouttes', at: '09:00' }]],
  // no singular é outro registo: 90 ml e uma gota, nunca 91 gotas
  ['pt', 'bebeu noventa e uma gota de vitamina d', [{ t: 'bottle', ml: 90 }, { t: 'med', med: 'Vitamina D', dose: '1 gota' }]],
  ['es', 'tomó un biberón de noventa ml y una gota de vitamina d', [{ t: 'bottle', ml: 90 }, { t: 'med', med: 'Vitamina D', dose: '1 gota' }]],
  ['fr', 'a bu quatre-vingts ml et une goutte de vitamine d', [{ t: 'bottle', ml: 80 }, { t: 'med', med: 'Vitamine D', dose: '1 goutte' }]],
  // «vitamina k2» ficava com o nome da vitamina D da lista de medicação da família
  ['pt', 'dei 3 gotas de vitamina k2', [{ t: 'med', med: 'vitamina k2', dose: '3 gotas' }]],
  // a hora «à 1» apagava o «a 1» de «mamada 10»: a mamada desaparecia
  ['pt', 'mamada 10 minutos à 1', [{ t: 'breast', min: 10, at: '1:00', h12: true }]],
  ['pt', 'fralda às 2 e mamada 15 minutos à 1', [{ t: 'nappy', at: '2:00', h12: true }, { t: 'breast', min: 15, at: '1:00', h12: true }]],
  // o valor de agora é o segundo; «quarenta e cinco minutos» não é febre
  ['pt', 'a febre subiu de 38 para 39 graus', [{ t: 'temp', c: 39 }]],
  ['pt', 'a febre baixou dos trinta e nove para os trinta e sete e meio', [{ t: 'temp', c: 37.5 }]],
  ['pt', 'dormiu uma sesta de quarenta e cinco minutos e tem 37,6 de febre', [{ t: 'sleep', min: 45 }, { t: 'temp', c: 37.6 }]],
  ['pt', 'tirei leite há um e quarto de hora', [{ t: 'pump', ago: 15 }]],
  ['pt', 'comeu papa às 9, também há. 45 minutos esteve de barriga para baixo', [{ t: 'solid', food: 'papa', at: '9:00', h12: true }, { t: 'tummy', ago: 45 }]],
  // o que ficou no biberão desconta-se; a mesma ação a várias horas são vários registos
  ['pt', 'bebeu 150 mas ficaram 30', [{ t: 'bottle', ml: 120 }]],
  ['pt', 'fez xixi às 9, às 11 e à uma', [{ t: 'nappy', wet: true, at: '9:00', h12: true }, { t: 'nappy', wet: true, at: '11:00', h12: true }, { t: 'nappy', wet: true, at: '1:00', h12: true }]],
  ['pt', 'tem 38 de febre. depois fez cocó e contou trinta e oito', [{ t: 'temp', c: 38 }, { t: 'nappy', dirty: true }]],
  // «quarenta» longe de uma palavra de febre não é febre
  ['pt', 'tomou ben-u-ron. tirei 80 ml da direita. depois extraí quarenta mil', [{ t: 'med', med: 'Ben-u-ron' }, { t: 'pump', ml: 80, side: 'R' }, { t: 'pump', ml: 40 }]]
];
