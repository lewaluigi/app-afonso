'use strict';
/* O guião de 12 frases para repetir no Pixel e as duas frases transcritas no Pixel que falharam.
   Cada linha: [língua, frase, esperado, hora a que foi dita (minutos desde a meia-noite), contexto].
   contexto.sono = false: sem sono a decorrer. Entra na regressão (100%) e no trabalho voz-essencial,
   com e sem acentos, por texto e por voz simulada (ponta-a-ponta.test.js). */
const H = (h, m) => h * 60 + m;
module.exports = [
  ['pt', 'Mamou na mama esquerda às 10 e fez cocó castanho às 11', [{ t: 'breast', side: 'L', at: '10:00', h12: true }, { t: 'nappy', dirty: true, color: 'brown', at: '11:00', h12: true }], H(12, 12)],
  ['pt', 'Mamou 15 minutos na direita há meia hora', [{ t: 'breast', side: 'R', min: 15, ago: 30 }], H(12, 12)],
  ['pt', 'Bebeu 120 ml de leite em pó às 9 e meia', [{ t: 'bottle', ml: 120, milk: 'formula', at: '9:30', h12: true }], H(12, 12)],
  ['pt', 'Mudei a fralda, tinha xixi e cocó amarelo', [{ t: 'nappy', wet: true, dirty: true, color: 'yellow' }], H(12, 12)],
  ['pt', 'Adormeceu às 11 e um quarto', [{ t: 'sleep', at: '11:15', h12: true }], H(12, 12), { sono: false }],
  ['pt', 'Acordou agora', [{ t: 'woke' }], H(12, 12)],
  ['pt', 'Tem 37,8 de febre', [{ t: 'temp', c: 37.8 }], H(12, 12)],
  ['pt', 'Dei a vitamina D às 8', [{ t: 'med', med: 'vitamina d', at: '8:00', h12: true }], H(12, 12)],
  ['pt', 'Mamou na esquerda, não, na direita, às 10', [{ t: 'breast', side: 'R', at: '10:00', h12: true }], H(12, 12)],
  ['pt', 'Bolsou um bocadinho depois de mamar', [{ t: 'symptom', hq: true }], H(12, 12)],
  ['pt', 'Fez xixi às 3 da tarde', [{ t: 'nappy', wet: true, at: '15:00', hq: true }], H(12, 12)],
  ['pt', 'Deu de mamar dos dois lados, dez minutos cada, às 7 da manhã, depois mudei a fralda só com xixi e dormiu até às 9', [{ t: 'breast', side: 'B', min: 20, at: '7:00' }, { t: 'nappy', wet: true, at: '7:20', hq: true }, { t: 'sleep', at: '9:00', h12: true, hq: true }], H(12, 12), { sono: false }],
  // as transcritas no Pixel
  ['pt', 'foi feito … cocó castanho tranquilo às 3:00 da tarde e a vomitou um pouco às 20:00', [{ t: 'nappy', dirty: true, color: 'brown', at: '15:00', hq: true }, { t: 'symptom', at: '20:00', hq: true }], H(12, 9)],
  ['pt', 'mamou na mama esquerda às 10:00 e fez cocó castanho Às mamou 15 minutos na direita à meia-hora bebeu 120 ml de leite em pó às 9:30 mudei a fralda tinha xixi e cocó amarelo adormeceu às 11:15', [{ t: 'breast', side: 'L', at: '10:00', h12: true }, { t: 'nappy', dirty: true, color: 'brown', hq: true }, { t: 'breast', side: 'R', min: 15, ago: 30 }, { t: 'bottle', ml: 120, milk: 'formula', at: '9:30', h12: true }, { t: 'nappy', wet: true, dirty: true, color: 'yellow' }, { t: 'sleep', at: '11:15', h12: true }], H(12, 12), { sono: false }],
  // os casos reais do Pixel (fim de semana), tal como transcritos: ditos às 17:27 e 17:28
  ['pt', 'mamou na mama esquerda às 10:00 e fez cocó castanho Às mamou 15 minutos na direita à meia-hora BP 120.000 litros de leite em pó às 9:30 mudei a fralda tinha xixi e cocó amarelo', [{ t: 'breast', side: 'L', at: '10:00', h12: true }, { t: 'nappy', dirty: true, color: 'brown', hq: true }, { t: 'breast', side: 'R', min: 15, ago: 30 }, { t: 'bottle', ml: 120, milk: 'formula', at: '9:30', h12: true, hv: true }, { t: 'nappy', wet: true, dirty: true, color: 'yellow' }], H(17, 27)],
  ['pt', "tem 38,8 de febre dei a vitamina d'az 8 na mão na esquerda não na direita às 10:00", [{ t: 'temp', c: 38.8 }, { t: 'med', med: 'vitamina d', at: '8:00', h12: true }, { t: 'breast', side: 'R', at: '10:00', h12: true }], H(17, 28)],
  ['pt', 'fissi às 3:00 da tarde deu-te uma m**** dos dois lados deixa-me a de escada às 7:00 da manhã depois mudei a fralda só com xixi e dormiu às 9:00', [{ t: 'nappy', wet: true, at: '15:00' }, { t: 'breast', side: 'B', min: 20, at: '7:00', hv: true }, { t: 'nappy', wet: true, at: '7:20', hq: true }, { t: 'sleep', at: '9:00', h12: true, hq: true }], H(17, 28), { sono: false }],
];
// Os textos certos que a confirmação tem de mostrar (sintomas e notas limpos)
module.exports.textos = { 'Bolsou um bocadinho depois de mamar': ['Bolsou um bocadinho'], 'foi feito … cocó castanho tranquilo às 3:00 da tarde e a vomitou um pouco às 20:00': [null, 'Vomitou um pouco'] };
