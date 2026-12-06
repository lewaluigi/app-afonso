'use strict';
/* Frases curtas com a mesma ação dita duas e três vezes, cada uma com o seu valor, lado ou hora: um registo por ação.
   E as partes de uma só ação ligadas por "e" sem repetir a palavra ("xixi e cocó", "pipi et caca", "esquerda e
   direita"): um registo. Em todas as línguas, escritas (pontuação, maiúsculas, algarismos) e ditadas (sem pontuação,
   números por extenso), com e sem horas. Entra no trabalho voz-essencial (bloqueante), a 100%.
   Cada linha: [língua, frase, esperado, hora a que foi dita (minutos desde a meia-noite)]. */
const H = (h, m) => h * 60 + m, AT = H(13, 0);
const bo = (ml, at) => ({ t: 'bottle', ml, ...(at ? { at, h12: true } : {}) });
const na = (at, x) => ({ t: 'nappy', ...(at ? { at, h12: true } : {}), ...x });
const br = (side, at, x) => ({ t: 'breast', side, ...(at ? { at, h12: true } : {}), ...x });
const md = (med, at) => ({ t: 'med', med, at, h12: true });
const W = { wet: true }, D = { dirty: true }, WD = { wet: true, dirty: true };
const rows = [
  // português (Portugal)
  ['pt', 'Biberão de 120 ml às 8 e biberão de 90 ml às 10.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['pt', 'biberão de cento e vinte ml às oito e biberão de noventa ml às dez', [bo(120, '8:00'), bo(90, '10:00')]],
  ['pt', 'Biberão de 120 ml e biberão de 90 ml.', [bo(120), bo(90)]],
  ['pt', 'biberão de cento e vinte e biberão de noventa', [bo(120), bo(90)]],
  ['pt', 'Biberão de 120 ml às 8, biberão de 90 ml às 10 e biberão de 60 ml às 12.', [bo(120, '8:00'), bo(90, '10:00'), bo(60, '12:00')]],
  ['pt', 'biberão de cento e vinte às oito biberão de noventa às dez e biberão de sessenta ao meio-dia', [bo(120, '8:00'), bo(90, '10:00'), bo(60, '12:00')]],
  ['pt', 'Bebeu 120 ml às 8 e bebeu 90 ml às 10.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['pt', 'bebeu cento e vinte ml e bebeu noventa ml e bebeu sessenta ml', [bo(120), bo(90), bo(60)]],
  ['pt', 'Fralda às 8 e fralda às 10.', [na('8:00'), na('10:00')]],
  ['pt', 'fralda às oito fralda às dez e fralda ao meio-dia', [na('8:00'), na('10:00'), na('12:00')]],
  ['pt', 'Fralda de xixi às 8 e fralda de cocó às 10.', [na('8:00', W), na('10:00', D)]],
  ['pt', 'Mamou na esquerda às 8 e mamou na direita às 10.', [br('L', '8:00'), br('R', '10:00')]],
  ['pt', 'mamou na esquerda às oito e mamou na direita às dez', [br('L', '8:00'), br('R', '10:00')]],
  ['pt', 'Peito esquerdo às 8 e peito direito às 10.', [br('L', '8:00'), br('R', '10:00')]],
  ['pt', 'Dei Ben-u-ron às 8 e Ben-u-ron ao meio-dia.', [md('ben-u-ron', '8:00'), md('ben-u-ron', '12:00')]],
  ['pt', 'Fez xixi e cocó.', [na(null, WD)]],
  ['pt', 'fez xixi e cocó às nove', [na('9:00', WD)]],
  ['pt', 'Mamou na esquerda e na direita.', [br('B')]],
  ['pt', 'Mudei a fralda, tinha xixi e cocó.', [na(null, WD)]],
  // português (Brasil)
  ['pt-BR', 'Mamadeira de 120 ml às 8 e mamadeira de 90 ml às 10.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['pt-BR', 'mamadeira de cento e vinte e mamadeira de noventa e mamadeira de sessenta', [bo(120), bo(90), bo(60)]],
  ['pt-BR', 'Fralda às 8 e fralda às 10.', [na('8:00'), na('10:00')]],
  ['pt-BR', 'fez xixi e cocô', [na(null, WD)]],
  // inglês
  ['en', 'Bottle of 120 ml at 8 and bottle of 90 ml at 10.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['en', 'bottle of one hundred twenty ml and bottle of ninety ml', [bo(120), bo(90)]],
  ['en', 'Bottle 120 ml, bottle 90 ml, bottle 60 ml.', [bo(120), bo(90), bo(60)]],
  ['en', 'Drank 120 ml at 8 and drank 90 ml at 10.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['en', 'nappy at eight and nappy at ten', [na('8:00'), na('10:00')]],
  ['en', 'Nappy at 8, nappy at 10 and nappy at 12.', [na('8:00'), na('10:00'), na('12:00')]],
  ['en', 'Wee and poo.', [na(null, WD)]],
  ['en', 'nursed on the left and the right', [br('B')]],
  // espanhol
  ['es', 'Biberón de 120 ml a las 8 y biberón de 90 ml a las 10.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['es', 'biberón de ciento veinte y biberón de noventa', [bo(120), bo(90)]],
  ['es', 'Tomó 120 ml a las 8 y tomó 90 ml a las 10.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['es', 'pañal a las ocho y pañal a las diez', [na('8:00'), na('10:00')]],
  ['es', 'Pañal a las 8, pañal a las 10 y pañal a las 12.', [na('8:00'), na('10:00'), na('12:00')]],
  ['es', 'Pis y caca.', [na(null, WD)]],
  // francês
  ['fr', 'Biberon de 120 ml à 8h et biberon de 90 ml à 10h.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['fr', 'biberon de cent vingt et biberon de quatre-vingt-dix', [bo(120), bo(90)]],
  ['fr', 'Il a bu 120 ml à 8h et il a bu 90 ml à 10h.', [bo(120, '8:00'), bo(90, '10:00')]],
  ['fr', 'couche à huit heures et couche à dix heures', [na('8:00'), na('10:00')]],
  ['fr', 'Couche à 8h, couche à 10h et couche à 12h.', [na('8:00'), na('10:00'), na('12:00')]],
  ['fr', 'Pipi et caca.', [na(null, WD)]],
  ['fr', 'pipi et caca', [na(null, WD)]],
];
module.exports = rows.map(r => [r[0], r[1], r[2], AT]);
