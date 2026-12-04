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
  ['fr', 'A fait caca marron à 14h et a tété au sein gauche à 13h', [C('14:00'), B('13:00')]]
];
