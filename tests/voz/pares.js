'use strict';
/* Frases com dois valores e dois atributos na mesma frase: cada valor fica com o atributo mais próximo.
   Mama com minutos por lado, dois leites com quantidades, duas temperaturas com horas, duas doses com horas,
   dois sólidos com gramas, bomba por lado, cocó de duas cores com horas. Valores, ordem dos atributos, modelos e
   horas sorteados com semente fixa (duas sementes no trabalho voz-essencial); três níveis de ruído (o mesmo ruído do gerador). Nas 5 línguas.
   Entra no trabalho voz-essencial (bloqueante). */
const { rng, ruido, packs } = require('./gerador.js'), { words, decimal } = require('./numeros.js');

const SIDE = {
  pt: { L: ['na esquerda', 'na mama esquerda', 'do lado esquerdo', 'no peito esquerdo'], R: ['na direita', 'na mama direita', 'do lado direito', 'no peito direito'] },
  en: { L: ['on the left', 'on the left side', 'left side', 'on the left breast'], R: ['on the right', 'on the right side', 'right side', 'on the right breast'] },
  es: { L: ['del izquierdo', 'en el izquierdo', 'del pecho izquierdo', 'en el lado izquierdo'], R: ['del derecho', 'en el derecho', 'del pecho derecho', 'en el lado derecho'] },
  fr: { L: ['à gauche', 'au sein gauche', 'du côté gauche', 'sur le sein gauche'], R: ['à droite', 'au sein droit', 'du côté droit', 'sur le sein droit'] },
};
const PSIDE = {
  pt: { L: ['da esquerda', 'do peito esquerdo', 'da mama esquerda'], R: ['da direita', 'do peito direito', 'da mama direita'] },
  en: { L: ['from the left', 'from the left side', 'on the left'], R: ['from the right', 'from the right side', 'on the right'] },
  es: { L: ['del izquierdo', 'del pecho izquierdo', 'del lado izquierdo'], R: ['del derecho', 'del pecho derecho', 'del lado derecho'] },
  fr: { L: ['à gauche', 'du sein gauche', 'du côté gauche'], R: ['à droite', 'du sein droit', 'du côté droit'] },
};
const MILK = {
  pt: { breast: ['de leite materno', 'de leite do peito'], formula: ['de leite artificial', 'de fórmula', 'de leite em pó', 'de leite adaptado'] },
  en: { breast: ['of breast milk', 'of expressed milk'], formula: ['of formula'] },
  es: { breast: ['de leche materna', 'de leche extraída'], formula: ['de fórmula', 'de leche artificial', 'de leche de fórmula'] },
  fr: { breast: ['de lait maternel', 'de lait tiré'], formula: ['de lait artificiel', 'de lait en poudre', 'de lait infantile'] },
};
const COL = {
  pt: { yellow: 'amarelo', green: 'verde', brown: 'castanho' }, br: { yellow: 'amarelo', green: 'verde', brown: 'marrom' },
  en: { yellow: 'yellow', green: 'green', brown: 'brown' }, es: { yellow: 'amarilla', green: 'verde', brown: 'marrón' }, fr: { yellow: 'jaune', green: 'vert', brown: 'marron' },
};
const FOOD = {
  pt: ['sopa', 'fruta', 'papa', 'puré de cenoura', 'iogurte', 'pera', 'banana', 'arroz'],
  en: ['soup', 'porridge', 'pear', 'banana', 'yoghurt', 'rice', 'carrot puree', 'apple puree'],
  es: ['papilla', 'pera', 'plátano', 'yogur', 'arroz', 'puré de calabaza', 'manzana'],
  fr: ['compote', 'poire', 'banane', 'yaourt', 'riz', 'purée de carottes', 'soupe de légumes'],
};
const MED = { pt: ['paracetamol', 'ben-u-ron', 'brufen', 'ibuprofeno'], br: ['paracetamol', 'tylenol', 'dipirona', 'ibuprofeno'], en: ['Calpol', 'paracetamol', 'ibuprofen', 'Tylenol'], es: ['Apiretal', 'paracetamol', 'Dalsy', 'ibuprofeno'], fr: ['Doliprane', 'paracétamol', 'Advil', 'ibuprofène'] };
const KINDS = ['breast', 'milk', 'temp', 'med', 'solid', 'pump', 'colour'];

function frasePar(R, lang, kind) {
  const L = packs(R, lang), br = lang === 'pt-BR', lg = lang === 'pt-BR' ? 'pt' : lang;
  const dec = x => lang === 'en' ? String(x) : String(x).replace('.', ',');
  const D = x => R.chance(0.15) ? decimal(x, lang) : dec(x);
  const two = (a, b) => { let x = a(); for (let i = 0; i < 20; i++) { const y = b(); if (y !== x) return [x, y]; } return [x, x + 1]; };
  // two clock times, the second later, between 7:00 and 21:00 (and "now" a little after the second)
  const h1 = R.int(7, 17), m1 = R.pick([0, 0, 15, 30, 45, 10, 20, 40]), gap = R.pick([60, 90, 120, 180, 240]), t2 = h1 * 60 + m1 + gap;
  const c1 = L.clock(h1, m1), c2 = L.clock(Math.floor(t2 / 60), t2 % 60), tod0 = Math.min(1439, t2 + R.int(5, 150)), late = (h1 + 12) * 60 + m1 + R.int(5, 50), tod = R.chance(0.3) && late <= 1439 && late > t2 + 150 ? late : tod0;
  // (three times in ten, "now" is just after the first time said again 12 hours later: "às 8 e às 11" said at 20:30, where
  // the latest reading of each time puts the second before the first)
  const at = c => ({ at: c.at, ...(c.h12 ? { h12: true } : {}) });
  const s1 = R.pick(['L', 'R']), s2 = s1 === 'L' ? 'R' : 'L';
  let text, exp;
  if (kind === 'breast') {
    const [a, b] = two(() => R.int(3, 25), () => R.int(3, 25)), S = SIDE[lg], A = R.pick(S[s1]), B = R.pick(S[s2]);
    const mn = { pt: 'minutos', en: 'minutes', es: 'minutos', fr: 'minutes' }[lg], v = { pt: br ? ['mamou', 'mamou no peito'] : ['mamou', 'deu de mamar', 'esteve a mamar'], en: ['fed', 'nursed', 'breastfed'], es: ['mamó', 'tomó pecho', 'le di el pecho'], fr: ['a tété', 'tétée', 'il a tété'] }[lg];
    const et = { pt: 'e', en: 'and', es: 'y', fr: 'et' }[lg], fr = { pt: 'durante', en: 'for', es: 'durante', fr: 'pendant' }[lg];
    text = R.pick([
      `${R.pick(v)} ${a} ${mn} ${A} ${et} ${b} ${B}`,
      `${R.pick(v)} ${a} ${mn} ${A} ${et} ${b} ${mn} ${B}`,
      `${R.pick(v)} ${A} ${a} ${mn} ${et} ${B} ${b} ${mn}`,
      `${R.pick(v)} ${A} ${fr} ${a} ${mn} ${et} ${B} ${fr} ${b}`,
    ]);
    exp = [{ t: 'breast', side: 'B', min: a + b, lm: s1 === 'L' ? a : b, rm: s1 === 'L' ? b : a }];
  } else if (kind === 'milk') {
    const m1 = R.pick(['breast', 'formula']), m2 = m1 === 'breast' ? 'formula' : 'breast', [a, b] = two(() => R.int(3, 18) * 10, () => R.int(2, 12) * 10);
    const M = MILK[lg], et = { pt: 'e', en: 'and', es: 'y', fr: 'et' }[lg], v = { pt: ['dei', 'bebeu', 'tomou'], en: ['gave', 'drank', 'had'], es: ['le di', 'tomó', 'bebió'], fr: ['je lui ai donné', 'a bu', 'il a bu'] }[lg];
    text = R.pick([`${R.pick(v)} ${a} ml ${R.pick(M[m1])} ${et} ${b} ml ${R.pick(M[m2])}`, `${R.pick(v)} ${a} ml ${R.pick(M[m1])} ${et} ${b} ${R.pick(M[m2])}`]);
    exp = [{ t: 'bottle', ml: a, milk: m1 }, { t: 'bottle', ml: b, milk: m2 }];
  } else if (kind === 'temp') {
    const [a, b] = two(() => R.int(365, 399) / 10, () => R.int(365, 399) / 10), et = { pt: 'e', en: 'and', es: 'y', fr: 'et' }[lg];
    const pre = { pt: ['temperatura de', 'teve febre de', 'tinha febre de'], en: ['temperature', 'temperature of', 'had a fever of'], es: ['temperatura de', 'tuvo fiebre de', 'tenía fiebre de'], fr: ['température de', 'fièvre à', 'il avait une fièvre de'] }[lg];
    const gr = { pt: ' graus', en: ' degrees', es: ' grados', fr: ' degrés' }[lg];
    text = R.pick([`${R.pick(pre)} ${D(a)} ${c1.txt} ${et} ${D(b)} ${c2.txt}`, `${R.pick(pre)} ${D(a)}${gr} ${c1.txt} ${et} ${D(b)}${gr} ${c2.txt}`]);
    exp = [{ t: 'temp', c: a, ...at(c1) }, { t: 'temp', c: b, ...at(c2) }];
  } else if (kind === 'med') {
    const [name, name2] = (n => R.chance(0.5) ? n.slice(0, 2) : [n[0], n[0]])(R.shuffle(MED[br ? 'br' : lg])), [a, b] = two(() => R.pick([2, 2.5, 3, 4, 5, 6]), () => R.pick([2, 2.5, 3, 4, 5, 6])), et = { pt: 'e', en: 'and', es: 'y', fr: 'et' }[lg];
    const v = { pt: ['dei', 'dei-lhe', 'tomou'], en: ['gave', 'gave him', 'had'], es: ['le di', 'di', 'tomó'], fr: ['je lui ai donné', 'donné', 'a pris'] }[lg], de = { pt: 'de', en: 'of', es: 'de', fr: 'de' }[lg];
    // the same medicine twice, or two medicines each with its dose and time
    text = name2 !== name ? R.pick([`${R.pick(v)} ${D(a)} ml ${de} ${name} ${c1.txt} ${et} ${D(b)} ml ${de} ${name2} ${c2.txt}`, `${name} ${D(a)} ml ${c1.txt} ${et} ${name2} ${D(b)} ml ${c2.txt}`])
      : R.pick([`${R.pick(v)} ${D(a)} ml ${de} ${name} ${c1.txt} ${et} ${D(b)} ml ${c2.txt}`, `${name} ${D(a)} ml ${c1.txt} ${et} ${D(b)} ml ${c2.txt}`]);
    exp = [{ t: 'med', med: name, dose: `${a} ml`, ...at(c1) }, { t: 'med', med: name2, dose: `${b} ml`, ...at(c2) }];
  } else if (kind === 'solid') {
    const [f1, f2] = R.shuffle(FOOD[lg]).slice(0, 2), [a, b] = two(() => R.int(3, 20) * 10, () => R.int(2, 15) * 10), et = { pt: 'e', en: 'and', es: 'y', fr: 'et' }[lg];
    const v = { pt: ['comeu'], en: ['ate', 'had'], es: ['comió'], fr: ['a mangé'] }[lg], de = { pt: 'de', en: 'of', es: 'de', fr: 'de' }[lg], gw = { pt: 'gramas', en: 'grams', es: 'gramos', fr: 'grammes' }[lg];
    const g = R.pick(['g', gw]);
    text = `${R.pick(v)} ${a} ${g} ${de} ${f1} ${et} ${b} ${g} ${de} ${f2}`;
    exp = [{ t: 'solid', food: f1, g: a }, { t: 'solid', food: f2, g: b }];
  } else if (kind === 'pump') {
    const [a, b] = two(() => R.int(3, 15) * 10, () => R.int(3, 15) * 10), P = PSIDE[lg], et = { pt: 'e', en: 'and', es: 'y', fr: 'et' }[lg];
    const v = { pt: ['tirei', 'extraí'], en: ['pumped', 'expressed'], es: ['me saqué', 'extraje'], fr: ["j'ai tiré", "j'ai exprimé"] }[lg];
    text = R.pick([`${R.pick(v)} ${a} ml ${R.pick(P[s1])} ${et} ${b} ${R.pick(P[s2])}`, `${R.pick(v)} ${a} ml ${R.pick(P[s1])} ${et} ${b} ml ${R.pick(P[s2])}`]);
    exp = [{ t: 'pump', ml: a, side: s1 }, { t: 'pump', ml: b, side: s2 }];
  } else {
    const C = COL[br ? 'br' : lg], [k1, k2] = R.shuffle(Object.keys(C)).slice(0, 2), et = { pt: 'e', en: 'and', es: 'y', fr: 'et' }[lg];
    const poo = { pt: [br ? 'cocô' : 'cocó', `fez ${br ? 'cocô' : 'cocó'}`], en: ['poo', 'dirty nappy'], es: ['caca', 'hizo caca'], fr: ['caca', 'a fait caca'] }[lg];
    text = lg === 'en' ? `${C[k1]} ${R.pick(poo)} ${c1.txt} ${et} ${C[k2]} ${c2.txt}` : `${R.pick(poo)} ${C[k1]} ${c1.txt} ${et} ${C[k2]} ${c2.txt}`;
    exp = [{ t: 'nappy', dirty: true, color: k1, ...at(c1) }, { t: 'nappy', dirty: true, color: k2, ...at(c2) }];
  }
  if (R.chance(0.5)) text = text[0].toUpperCase() + text.slice(1) + '.';
  return { text, exp, kinds: exp.map(e => e.t), kind, tod };
}

function pares(lang, n, seed) {
  const R = rng(seed + 17 + [...lang].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), out = [];
  for (let i = 0; i < n; i++) {
    const f = frasePar(R, lang, KINDS[i % KINDS.length]);
    f.nivel = [f.text, ruido(f.text, lang, 1, R), ruido(f.text, lang, 2, R)];
    out.push(f);
  }
  return out;
}
// The hour then a number in words then ml: "às nove e quarenta e quatro ml" is 4 ml at 9:40 or 44 ml at 9. The meaning is
// drawn at random; the app may read either, but a value or a time that is not the one meant must be shown in yellow.
function ambiguas(lang, n, seed) {
  const R = rng(seed + 29 + [...lang].reduce((a, c) => a * 31 + c.charCodeAt(0), 11)), out = [], lg = lang === 'pt-BR' ? 'pt' : lang, br = lang === 'pt-BR';
  for (let i = 0; i < n; i++) {
    const h = R.int(7, 11), t = R.pick([20, 30, 40, 50]), u = R.int(1, 9), split = R.chance(0.5), med = R.chance(0.5), name = R.pick(MED[br ? 'br' : lg]);
    const w = x => words(x, lang), at = split ? `${h}:${t}` : `${h}:00`, amount = split ? u : t + u;
    const clock = { pt: `às ${w(h)} e ${w(t)} e ${w(u)}`, en: `at ${w(h)} ${R.chance(0.5) ? w(t) + '-' + w(u) : w(t) + ' ' + w(u)}`, es: `a las ${w(h)} y ${w(t)} y ${w(u)}`, fr: `à ${w(h)} heures ${split ? w(t) + ' ' + w(u) : w(t + u)}` }[lg]; // (22/12) with a hyphen or "et" it is one number in written French ("quarante-cinq ml" is 45): with the minutes in the time the two words are apart
    const head = med ? { pt: `dei ${name}`, en: `gave ${name}`, es: `le di ${name}`, fr: `donné ${name}` }[lg] : { pt: br ? 'mamadeira' : 'biberão', en: 'bottle', es: 'biberón', fr: 'biberon' }[lg];
    const text = `${head} ${clock} ml`, exp = [med ? { t: 'med', med: name, dose: `${amount} ml`, at, h12: true } : { t: 'bottle', ml: amount, at, h12: true }];
    const tod = h * 60 + t + R.int(30, 180);
    out.push({ text, exp, kinds: exp.map(e => e.t), kind: 'ambigua', tod, nivel: [text, ruido(text, lang, 1, R), ruido(text, lang, 2, R)] });
  }
  return out;
}
module.exports = { pares, ambiguas, KINDS };
