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
  ['en', 'around 8 thirty peed and poopedand nurse 40 minutes ago from the left', [{ t: 'nappy', wet: true, dirty: true, at: '8:30', h12: true }, { t: 'breast', side: 'L', ago: 40 }]]
];
