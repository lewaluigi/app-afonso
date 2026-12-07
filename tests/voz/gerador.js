'use strict';
/* Gerador combinatório de frases de registo, com o resultado esperado de cada uma (formato em FORMATO.md).
   Reprodutível: a mesma semente dá sempre as mesmas frases. Uso: gerar(língua, quantidade, semente).
   Cada frase vem em três níveis: sem ruído, ruído leve e ruído forte (erros típicos do reconhecimento de voz). */
const { words, decimal } = require('./numeros.js');

function rng(seed) {
  let a = seed >>> 0;
  const r = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = {
    r, int: (a, b) => a + Math.floor(r() * (b - a + 1)), pick: a => a[Math.floor(r() * a.length)], chance: p => r() < p,
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  };
  return R;
}
const p2 = n => String(n).padStart(2, '0');
const hhmm = (h, m) => `${h}:${p2(m)}`;

// ---------- language packs ----------
// Each action builder returns { v: the verb part, f: [field parts], rec: expected record, sj: takes a baby subject,
// time: false when no time should be added, range: (h,m,h2,m2) => text when the action can take a "from-to" range }.
function packs(R, lang) {
  const W = (n, g) => words(n, lang, g);
  const N = (n, g) => R.chance(0.25) ? W(n, g) : String(n);                 // most numbers typed as digits
  const D = x => { const s = String(x); return R.chance(0.2) ? decimal(x, lang) : lang === 'en' ? s : s.replace('.', ','); };
  const P = {};
  // ---------------- Português (Portugal e Brasil) ----------------
  const ptPack = br => {
    const cc = br ? 'cocô' : 'cocó', bib = br ? 'mamadeira' : 'biberão', bebe = br ? 'o bebê' : 'o bebé';
    const durT = min => {
      if (min === 15 && R.chance(0.5)) return R.pick(['um quarto de hora', 'quinze minutos']);
      if (min === 30 && R.chance(0.6)) return 'meia hora';
      if (min === 60) return R.pick(['uma hora', '1 hora']);
      if (min === 90) return R.pick(['hora e meia', 'uma hora e meia']);
      if (min > 60 && min % 60 && R.chance(0.5)) return `${R.pick(['uma hora', '1 hora'])} e ${N(min - 60)} minutos`;
      if (min % 60 === 0) return `${N(min / 60, 'f')} horas`;
      return `${N(min)} ${R.pick(['minutos', 'minutos', 'min'])}`;
    };
    const clockCore = (h, m, lead) => {
      // returns { txt (without "às"), at, h12 }
      const k = R.r();
      if (h === 12 && m === 0 && k < 0.3) return { txt: 'meio-dia', at: '12:00', noon: 1 };
      if (h === 0 && m === 0 && k < 0.5) return { txt: R.pick(['meia-noite', 'meia-noite e pouco']), at: '0:00', noon: 1 };
      if (h >= 13 && k < 0.6) {
        const f = m ? R.pick(['{h}h{mm}', '{h}:{mm}', '{h} e {m}', '{h}h{mm}']) : R.pick(['{h}', '{h}h', '{h} horas', '{h}h']);
        return { txt: f.replace('{h}', R.chance(0.15) ? W(h, 'f') : h).replace('{mm}', p2(m)).replace('{m}', N(m)), at: hhmm(h, m) };
      }
      const hh = h % 12 || 12;
      let t = hh === 1 ? (R.chance(0.6) ? 'uma' : '1') : R.chance(0.4) ? W(hh, 'f') : String(hh);
      if (m === 30) t += R.pick([' e meia', ' e 30', ' e trinta']); else if (m === 15) t += R.pick([' e um quarto', ' e 15', ' e quinze']); else if (m) t += ' e ' + N(m);
      const suf = h >= 1 && h <= 5 ? ' da madrugada' : h >= 6 && h <= 11 ? ' da manhã' : h >= 12 && h <= 19 ? ' da tarde' : ' da noite';
      if (h !== 0 && R.chance(0.35)) return { txt: t + suf, at: hhmm(h, m) };
      return { txt: t, at: hhmm(hh, m), h12: true };
    };
    const art = c => c.noon ? (c.txt.startsWith('meia') ? 'à ' : 'ao ') : /^(uma|1)\b/.test(c.txt) ? 'à ' : R.pick(['às ', 'às ', 'pelas ']);
    return {
      subj: br ? ['o bebê', 'ele', 'ela', 'o neném'] : ['o bebé', 'ele', 'ela', 'a bebé'],
      join: [' e ', ' e ', ' e depois ', ', ', ', depois ', ' depois ', ' e também ', ', também ', ' ', '. '],
      corr: ['não', 'quer dizer', 'aliás', 'ou melhor', 'digo'],
      clock(h, m) { const c = clockCore(h, m); return { txt: art(c) + c.txt, at: c.at, h12: c.h12 }; },
      ago(min) {
        const fz = br && R.chance(0.4) ? 'faz ' : 'há ';
        if (min === 30) return fz + 'meia hora'; if (min === 15 && R.chance(0.5)) return fz + 'um quarto de hora';
        if (min === 60) return fz + 'uma hora'; if (min === 90) return fz + R.pick(['uma hora e meia', 'hora e meia']);
        if (min % 60 === 0) return fz + `${N(min / 60, 'f')} horas`; return fz + `${N(min)} minutos`;
      },
      vague: br ? ['agora há pouco', 'agorinha', 'faz pouco', 'agora mesmo'] : ['há bocado', 'há pouco', 'agora mesmo', 'há um bocadinho'],
      range(h, m, h2, m2) { const a = clockCore(h, m), b = clockCore(h2, m2); if (a.noon || b.noon || !!a.h12 !== !!b.h12) return null; return { txt: `das ${a.txt} às ${b.txt}`, from: a.at, to: b.at, h12: a.h12 }; },
      dur: durT,
      acts: {
        breast() {
          const vs = [['mamou', 1], ['mamou', 1], ['esteve a mamar', 1], [br ? 'amamentei' : 'dei de mamar', 0], ['dei mama', 0], ['mamada', 0]];
          const [v, sj] = R.pick(vs), rec = { t: 'breast' }, f = [];
          if (R.chance(0.8)) {
            rec.side = R.pick(['L', 'R', 'B', 'L', 'R']);
            const w = { L: ['esquerda', 'esquerdo'], R: ['direita', 'direito'] }[rec.side];
            f.push(rec.side === 'B' ? R.pick(['nas duas', 'nas duas mamas', 'dos dois lados', 'em ambas as mamas', br ? 'nos dois peitos' : 'nas duas maminhas']) : R.pick([`na ${w[0]}`, `na mama ${w[0]}`, `do lado ${w[1]}`, `no peito ${w[1]}`, `na maminha ${w[0]}`]));
          }
          if (R.chance(0.7)) { rec.min = R.pick([5, 8, 10, 12, 15, 15, 20, 25, 30]); { const dt = durT(rec.min); f.push((/^\d/.test(dt) ? R.pick(['', 'durante ', 'uns ']) : R.pick(['', 'durante '])) + dt); } }
          return { v, sj, f, rec, rangeOk: !rec.min };
        },
        bottle() {
          const rec = { t: 'bottle' }, f = [], ml = R.int(3, 24) * 10, k = R.int(0, 4);
          let v;
          if (R.chance(0.9)) rec.ml = ml;
          const mlT = (R.chance(0.15) ? W(ml) : ml) + R.pick([' ml', ' ml', ' mililitros', 'ml']);
          if (!rec.ml) v = R.pick([`bebeu ${br ? 'uma' : 'um'} ${bib}`, `tomou ${br ? 'a' : 'o'} ${bib}`, `deu-se ${br ? 'a' : 'o'} ${bib}`]);
          else if (k === 0) v = `bebeu ${mlT}`; else if (k === 1) v = `${bib} de ${mlT}`; else if (k === 2) v = `tomou ${br ? 'uma' : 'um'} ${bib} de ${mlT}`; else if (k === 3) v = `${bib} de ${ml}`; else v = `bebeu ${mlT} ${br ? 'na mamadeira' : 'no biberão'}`;
          if (R.chance(0.5)) { rec.milk = R.pick(['breast', 'formula']); f.push(rec.milk === 'breast' ? R.pick(['de leite materno', 'de leite materno', 'de leite do peito']) : R.pick(['de fórmula', 'de leite adaptado', 'de leite artificial', 'de leite em pó'])); }
          return { v, sj: /^(bebeu|tomou)/.test(v), f, rec };
        },
        solid() {
          const food = R.pick(['sopa', 'sopa de abóbora', 'papa de aveia', 'pera', 'maçã cozida', 'banana', 'puré de batata', 'iogurte', 'sopa de legumes', 'cenoura', 'arroz', 'papa de fruta', 'pêssego', 'sopa e pera']);
          return { v: R.pick(['comeu', 'comeu', 'almoçou', 'jantou', 'comeu um pouco de']) + ' ' + food, sj: 1, f: [], rec: { t: 'solid', food } };
        },
        pump() {
          const rec = { t: 'pump', ml: R.int(4, 20) * 10 }, f = [];
          const v = R.pick([`tirei ${N(rec.ml)} ml`, `extraí ${N(rec.ml)} ml`, `tirei ${N(rec.ml)} ml de leite`, `tirei ${N(rec.ml)} ml com a bomba`]);
          if (R.chance(0.4)) { rec.side = R.pick(['L', 'R', 'B']); f.push({ L: 'da esquerda', R: 'da direita', B: 'das duas' }[rec.side]); }
          if (R.chance(0.3)) { rec.min = R.pick([10, 15, 20]); f.push('durante ' + durT(rec.min)); }
          return { v, sj: 0, f, rec };
        },
        nappy() {
          const k = R.pick(['w', 'd', 'wd', 'd', 'w', 'n']), rec = { t: 'nappy' };
          if (k.includes('w')) rec.wet = true; if (k.includes('d')) rec.dirty = true;
          let v = k === 'w' ? R.pick(['fez xixi', 'fralda com xixi', 'fralda molhada', 'fez xixi na fralda']) : k === 'd' ? R.pick([`fez ${cc}`, `fralda com ${cc}`, `fez ${cc}`]) : k === 'wd' ? R.pick([`fez xixi e ${cc}`, `fralda com xixi e ${cc}`, `fez ${cc} e xixi`]) : R.pick(['mudei a fralda', 'troquei a fralda']);
          const f = [];
          if (rec.dirty && v.endsWith(cc)) {
            if (R.chance(0.5)) { rec.color = R.pick(['yellow', 'green', 'brown', 'brown', 'black', 'white', 'red']); f.push({ yellow: 'amarelo', green: R.pick(['verde', 'esverdeado']), brown: br ? 'marrom' : 'castanho', black: 'preto', white: R.pick(['esbranquiçado', 'branco']), red: 'vermelho' }[rec.color]); }
            if (R.chance(0.4)) { rec.cons = R.pick(['runny', 'soft', 'seedy', 'hard', 'mucousy']); f.push({ runny: 'líquido', soft: R.pick(['mole', 'pastoso']), seedy: R.pick(['com grumos', 'granulado']), hard: 'duro', mucousy: 'com muco' }[rec.cons]); }
          }
          return { v, sj: /^fez/.test(v), f, rec, keepOrder: 1, adjJoin: R.pick([' ', ' e ']) };
        },
        sleep() {
          const k = R.int(0, 2), rec = { t: 'sleep' };
          if (k === 0) return { v: R.pick(['adormeceu', 'adormeceu', 'foi dormir', br ? 'pegou no sono' : 'ficou a dormir']), sj: 1, f: [], rec };
          if (k === 1) { rec.min = R.pick([20, 30, 40, 45, 60, 75, 90, 120]); return { v: R.pick(['dormiu', 'dormiu', 'fez uma sesta de', br ? 'tirou uma soneca de' : 'dormiu uma sesta de']), sj: 1, f: [durT(rec.min)], rec, keepOrder: 1 }; }
          return { v: R.pick(['dormiu', 'fez uma sesta']), sj: 1, f: [], rec, needRange: 1 };
        },
        woke() { return { v: R.pick(['acordou', 'acordou', 'já acordou', 'despertou']), sj: 1, f: [], rec: { t: 'woke' } }; },
        temp() {
          const c = R.int(365, 399) / 10, rec = { t: 'temp', c }, half = Math.round(c * 10) % 10 === 5 && R.chance(0.3);
          const ct = half ? `${Math.floor(c)} e meio` : D(c);
          return { v: R.pick([`tem ${ct} de febre`, `teve febre de ${ct}`, `temperatura de ${ct}`, `tem ${ct} graus`, `${ct} de temperatura`, `a temperatura estava nos ${ct}`]), sj: 0, f: [], rec };
        },
        med() {
          const name = R.pick(br ? ['paracetamol', 'tylenol', 'dipirona', 'vitamina D', 'ibuprofeno'] : ['ben-u-ron', 'paracetamol', 'brufen', 'vitamina D', 'ibuprofeno']);
          const rec = { t: 'med', med: name }; let dose = null;
          if (R.chance(0.6)) { const u = /vitamina/.test(name) ? 'gotas' : R.pick(['ml', 'ml', 'gotas']); const q = u === 'ml' ? R.pick([2, 2.5, 3, 4, 5, 6]) : R.int(1, 10); dose = `${u === 'ml' ? D(q) : N(q, 'f')} ${u}`; rec.dose = `${q} ${u}`; }
          const v = dose ? R.pick([`dei ${dose} de ${name}`, `dei-lhe ${dose} de ${name}`, `tomou ${dose} de ${name}`]) : R.pick([`dei ${name}`, `tomou ${name}`, `dei-lhe ${name}`, `dei o ${name}`]);
          return { v, sj: /^tomou/.test(v), f: [], rec };
        },
        weight() {
          const kg = R.int(30, 110) / 10, rec = { t: 'weight', kg }, a = Math.floor(kg), g = Math.round((kg - a) * 1000);
          const v = g && R.chance(0.35) ? `pesa ${N(a)} quilos e ${g}` : R.pick([`pesa ${D(kg)} kg`, `pesou ${D(kg)} quilos`, `está com ${D(kg)} quilos`, `pesa ${D(kg)} quilos`]);
          return { v, sj: 1, f: [], rec, time: false };
        },
        height() { const cm = R.int(48, 85), rec = { t: 'height', cm }; return { v: R.pick([`mede ${N(cm)} cm`, `mede ${N(cm)} centímetros`, `tem ${N(cm)} centímetros de comprimento`]), sj: 1, f: [], rec, time: false }; },
        bath() { return { v: R.pick(['tomou banho', 'dei banho', 'tomou banho', 'banho']), sj: 0, f: [], rec: { t: 'bath' } }; },
        tummy() {
          const rec = { t: 'tummy' }, f = []; let v = R.pick(['esteve de bruços', 'ficou de bruços', 'esteve de barriga para baixo']);
          if (R.chance(0.85)) { rec.min = R.pick([3, 5, 5, 10, 10, 15, 20]); if (R.chance(0.3)) v = `fez ${durT(rec.min)} de bruços`; else f.push(durT(rec.min)); }
          return { v, sj: 1, f, rec };
        },
        symptom() { return { v: R.pick(['vomitou', 'bolsou', 'tossiu muito', 'chorou muito', 'tem o nariz entupido', 'tem borbulhas', 'teve cólicas', 'soluçou muito', 'está com o nariz a pingar']), sj: 1, f: [], rec: { t: 'symptom' } }; },
        note() { return { v: R.pick(['sorriu', 'riu-se muito', 'está muito bem-disposto', 'palrou imenso', 'foi passear', 'agarrou o brinquedo', 'olhou para o móbil muito tempo', 'esteve muito bem-disposto', 'estava rabugento', 'esteve rabugento a tarde toda', 'esteve muito calmo', 'estava muito agitado', 'esteve todo contente']), sj: 1, f: [], rec: { t: 'note' } }; }
      },
      bebe
    };
  };
  P.pt = ptPack(false); P['pt-BR'] = ptPack(true);

  // ---------------- English ----------------
  {
    const durT = min => {
      if (min === 15 && R.chance(0.4)) return 'a quarter of an hour';
      if (min === 30 && R.chance(0.6)) return 'half an hour';
      if (min === 60) return R.pick(['an hour', 'one hour', '1 hour']);
      if (min === 90) return R.pick(['an hour and a half', 'one and a half hours']);
      if (min % 60 === 0) return `${N(min / 60)} hours`;
      return `${N(min)} ${R.pick(['minutes', 'minutes', 'mins', 'min'])}`;
    };
    const clockCore = (h, m) => {
      if (h === 12 && m === 0 && R.chance(0.4)) return { txt: 'noon', at: '12:00', noon: 1 };
      if (h === 0 && m === 0 && R.chance(0.6)) return { txt: R.pick(['midnight', 'just after midnight']), at: '0:00', noon: 1 };
      const hh = h % 12 || 12; let t;
      const k = R.int(0, 3);
      if (m === 0) t = R.pick([`${hh}`, `${hh} o'clock`, `${R.chance(0.3) ? W(hh) : hh}`]);
      else if (m === 30 && k === 0) t = `half past ${R.chance(0.4) ? W(hh) : hh}`;
      else if (m === 15 && k === 0) t = `quarter past ${R.chance(0.4) ? W(hh) : hh}`;
      else if (k === 1) t = `${hh}:${p2(m)}`;
      else t = `${R.chance(0.3) ? W(hh) : hh} ${m < 10 ? 'oh ' + W(m) : R.chance(0.5) ? W(m) : m}`;
      const suf = h < 12 ? R.pick([' am', ' in the morning', 'am']) : h < 18 ? R.pick([' pm', ' in the afternoon', 'pm']) : R.pick([' pm', ' in the evening', ' at night']);
      if (h !== 0 && R.chance(0.4)) return { txt: t + suf, at: hhmm(h, m) };
      return { txt: t, at: hhmm(hh, m), h12: true };
    };
    P.en = {
      subj: ['the baby', 'he', 'she', 'baby'], bebe: 'the baby',
      join: [' and ', ' and ', ' and then ', ', ', ', then ', ' then ', ' and also ', ', also ', ' ', '. '],
      corr: ['no', 'I mean', 'sorry', 'actually'],
      clock(h, m) { const c = clockCore(h, m); return { txt: (c.noon ? 'at ' : R.pick(['at ', 'at ', 'around '])) + c.txt, at: c.at, h12: c.h12 }; },
      ago(min) {
        if (min === 30) return 'half an hour ago'; if (min === 15 && R.chance(0.5)) return 'a quarter of an hour ago';
        if (min === 60) return 'an hour ago'; if (min === 90) return 'an hour and a half ago';
        if (min % 60 === 0) return `${N(min / 60)} hours ago`; return `${N(min)} minutes ago`;
      },
      vague: ['a little while ago', 'just now', 'a bit ago', 'earlier'],
      range(h, m, h2, m2) { const a = clockCore(h, m), b = clockCore(h2, m2); if (a.noon || b.noon || !!a.h12 !== !!b.h12 || /[ap]m|morning|afternoon|evening|night/.test(a.txt)) return null; return { txt: `from ${a.txt} ${R.pick(['to', 'until', 'till'])} ${b.txt}`, from: a.at, to: b.at, h12: a.h12 }; },
      dur: durT,
      acts: {
        breast() {
          const [v, sj] = R.pick([['nursed', 1], ['fed', 1], ['breastfed', 1], ['had a breastfeed', 1], ['I breastfed', 0], ['breastfeed', 0]]), rec = { t: 'breast' }, f = [];
          if (R.chance(0.8)) { rec.side = R.pick(['L', 'R', 'B', 'L', 'R']); f.push(rec.side === 'B' ? R.pick(['on both sides', 'both sides', 'on both breasts']) : R.pick([`on the ${rec.side === 'L' ? 'left' : 'right'}`, `${rec.side === 'L' ? 'left' : 'right'} side`, `on the ${rec.side === 'L' ? 'left' : 'right'} breast`, `from the ${rec.side === 'L' ? 'left' : 'right'}`])); }
          if (R.chance(0.7)) { rec.min = R.pick([5, 8, 10, 12, 15, 15, 20, 25, 30]); f.push(R.pick(['', 'for ', 'for about '] ) + durT(rec.min)); }
          return { v, sj, f, rec, rangeOk: !rec.min };
        },
        bottle() {
          const rec = { t: 'bottle' }, f = [], ml = R.int(3, 24) * 10, k = R.int(0, 3); let v;
          if (R.chance(0.9)) rec.ml = ml;
          const mlT = (R.chance(0.15) ? W(ml) : ml) + R.pick([' ml', ' ml', ' millilitres', 'ml']);
          if (!rec.ml) v = R.pick(['had a bottle', 'drank a bottle', 'took a bottle']);
          else if (k === 0) v = `drank ${mlT}`; else if (k === 1) v = `had a ${mlT} bottle`; else if (k === 2) v = `bottle of ${mlT}`; else v = `took ${mlT}`;
          if (R.chance(0.5)) { rec.milk = R.pick(['breast', 'formula']); f.push(rec.milk === 'breast' ? R.pick(['of breast milk', 'of expressed milk', 'breast milk']) : R.pick(['of formula', 'formula'])); }
          return { v, sj: !/^bottle/.test(v), f, rec };
        },
        solid() { const food = R.pick(['porridge', 'pumpkin soup', 'pear', 'banana', 'mashed potato', 'yoghurt', 'carrot puree', 'rice', 'apple puree', 'peach', 'vegetable soup']); return { v: R.pick(['ate', 'ate', 'had some', 'ate a bit of']) + ' ' + food, sj: 1, f: [], rec: { t: 'solid', food } }; },
        pump() {
          const rec = { t: 'pump', ml: R.int(4, 20) * 10 }, f = [];
          const v = R.pick([`pumped ${N(rec.ml)} ml`, `I pumped ${N(rec.ml)} ml`, `expressed ${N(rec.ml)} ml`]);
          if (R.chance(0.4)) { rec.side = R.pick(['L', 'R', 'B']); f.push({ L: 'from the left', R: 'from the right', B: 'from both sides' }[rec.side]); }
          if (R.chance(0.3)) { rec.min = R.pick([10, 15, 20]); f.push('for ' + durT(rec.min)); }
          return { v, sj: 0, f, rec };
        },
        nappy() {
          const k = R.pick(['w', 'd', 'wd', 'd', 'w', 'n']), rec = { t: 'nappy' }, nap = R.pick(['nappy', 'diaper']);
          if (k.includes('w')) rec.wet = true; if (k.includes('d')) rec.dirty = true;
          const v = k === 'w' ? R.pick([`wet ${nap}`, 'did a wee', 'peed', `${nap} with pee`]) : k === 'd' ? R.pick([`dirty ${nap}`, 'did a poo', 'pooped', `${nap} with poo`]) : k === 'wd' ? R.pick([`wet and dirty ${nap}`, 'did a wee and a poo', 'peed and pooped']) : `changed a ${nap}`;
          const f = [];
          if (rec.dirty && /poo|pooped|dirty/.test(v)) {
            if (R.chance(0.5)) { rec.color = R.pick(['yellow', 'green', 'brown', 'brown', 'black', 'white', 'red']); f.push({ yellow: 'yellow', green: R.pick(['green', 'greenish']), brown: 'brown', black: 'black', white: R.pick(['pale', 'white']), red: 'red' }[rec.color]); }
            if (R.chance(0.4)) { rec.cons = R.pick(['runny', 'soft', 'seedy', 'hard', 'mucousy']); f.push({ runny: R.pick(['runny', 'watery']), soft: 'soft', seedy: 'seedy', hard: 'hard', mucousy: 'with mucus' }[rec.cons]); }
            if (f.length) return { v, sj: !/nappy|diaper/.test(v), f: [], rec, post: ', ' + R.pick(['it was ', 'poo was ', '']) + f.join(' and ') };
          }
          return { v, sj: !/nappy|diaper/.test(v), f, rec };
        },
        sleep() {
          const k = R.int(0, 2), rec = { t: 'sleep' };
          if (k === 0) return { v: R.pick(['fell asleep', 'fell asleep', 'went to sleep', 'went down for a nap']), sj: 1, f: [], rec };
          if (k === 1) { rec.min = R.pick([20, 30, 40, 45, 60, 75, 90, 120]); return { v: R.pick(['slept', 'slept for', 'napped for', 'had a nap of']), sj: 1, f: [durT(rec.min)], rec, keepOrder: 1 }; }
          return { v: R.pick(['slept', 'napped']), sj: 1, f: [], rec, needRange: 1 };
        },
        woke() { return { v: R.pick(['woke up', 'woke up', 'is awake', 'woke']), sj: 1, f: [], rec: { t: 'woke' } }; },
        temp() { const c = R.int(365, 399) / 10; return { v: R.pick([`temperature ${D(c)}`, `has a fever of ${D(c)}`, `temp was ${D(c)}`, `${D(c)} degrees`, `temperature of ${D(c)} degrees`]), sj: 0, f: [], rec: { t: 'temp', c } }; },
        med() {
          const name = R.pick(['Calpol', 'paracetamol', 'ibuprofen', 'vitamin D', 'Tylenol']), rec = { t: 'med', med: name }; let dose = null;
          if (R.chance(0.6)) { const u = /vitamin/.test(name) ? 'drops' : R.pick(['ml', 'ml', 'drops']); const q = u === 'ml' ? R.pick([2, 2.5, 3, 4, 5]) : R.int(1, 10); dose = `${u === 'ml' ? D(q) : N(q)} ${u}`; rec.dose = `${q} ${u}`; }
          const v = dose ? R.pick([`gave ${dose} of ${name}`, `gave her ${dose} of ${name}`, `${dose} of ${name}`]) : R.pick([`gave ${name}`, `gave him ${name}`, `had ${name}`, `gave the ${name}`]);
          return { v, sj: /^had/.test(v), f: [], rec };
        },
        weight() { const kg = R.int(30, 110) / 10; return { v: R.pick([`weighs ${D(kg)} kg`, `weighed ${D(kg)} kilos`, `weight ${D(kg)} kg`]), sj: 1, f: [], rec: { t: 'weight', kg }, time: false }; },
        height() { const cm = R.int(48, 85); return { v: R.pick([`measures ${N(cm)} cm`, `is ${N(cm)} cm long`, `length ${N(cm)} centimetres`]), sj: 1, f: [], rec: { t: 'height', cm }, time: false }; },
        bath() { return { v: R.pick(['had a bath', 'bath time', 'gave a bath', 'bath']), sj: 0, f: [], rec: { t: 'bath' } }; },
        tummy() { const rec = { t: 'tummy' }, f = []; const v = R.pick(['tummy time', 'did tummy time', 'had tummy time']); if (R.chance(0.85)) { rec.min = R.pick([3, 5, 5, 10, 10, 15, 20]); f.push(R.pick(['', 'for ']) + durT(rec.min)); } return { v, sj: !/^tummy/.test(v), f, rec }; },
        symptom() { return { v: R.pick(['threw up', 'vomited', 'spat up', 'coughed a lot', 'cried a lot', 'has a rash', 'had colic', 'has hiccups', 'has a runny nose']), sj: 1, f: [], rec: { t: 'symptom' } }; },
        note() { return { v: R.pick(['smiled', 'laughed a lot', 'went for a walk', 'grabbed the toy', 'was very happy', 'babbled a lot', 'was very grumpy', 'was really cranky', 'was in a great mood', 'was very calm', 'was very fussy']), sj: 1, f: [], rec: { t: 'note' } }; }
      }
    };
  }

  // ---------------- Español ----------------
  {
    const durT = min => {
      if (min === 15 && R.chance(0.5)) return 'un cuarto de hora';
      if (min === 30 && R.chance(0.6)) return 'media hora';
      if (min === 60) return R.pick(['una hora', '1 hora']);
      if (min === 90) return R.pick(['hora y media', 'una hora y media']);
      if (min % 60 === 0) return `${N(min / 60, 'f')} horas`;
      return `${N(min)} ${R.pick(['minutos', 'minutos', 'min'])}`;
    };
    const clockCore = (h, m) => {
      if (h === 12 && m === 0 && R.chance(0.3)) return { txt: 'mediodía', at: '12:00', noon: 1 };
      if (h === 0 && m === 0 && R.chance(0.6)) return { txt: R.pick(['medianoche', 'medianoche y pico']), at: '0:00', noon: 1 };
      if (h >= 13 && R.chance(0.4)) { const t = m ? R.pick([`${h}:${p2(m)}`, `${h} y ${N(m)}`]) : `${h}`; return { txt: t, at: hhmm(h, m), f24: 1 }; }
      const hh = h % 12 || 12;
      let t = hh === 1 ? 'una' : R.chance(0.4) ? W(hh, 'f') : String(hh);
      if (m === 30) t += R.pick([' y media', ' y 30']); else if (m === 15) t += R.pick([' y cuarto', ' y 15']); else if (m) t += ' y ' + N(m);
      const suf = h >= 1 && h <= 5 ? ' de la madrugada' : h >= 6 && h <= 11 ? ' de la mañana' : h >= 12 && h <= 20 ? ' de la tarde' : ' de la noche';
      if (h !== 0 && R.chance(0.35)) return { txt: t + suf, at: hhmm(h, m) };
      return { txt: t, at: hhmm(hh, m), h12: true };
    };
    const art = c => c.noon ? (c.txt.startsWith('media') ? 'a ' : 'al ') : c.txt.startsWith('una') ? 'a la ' : R.pick(['a las ', 'a las ', 'sobre las ']);
    P.es = {
      subj: ['el bebé', 'la bebé', 'el niño', 'la niña'], bebe: 'el bebé',
      join: [' y ', ' y ', ' y después ', ', ', ', luego ', ' después ', ' y también ', ', también ', ' ', '. '],
      corr: ['no', 'digo', 'mejor dicho', 'quiero decir'],
      clock(h, m) { const c = clockCore(h, m); return { txt: art(c) + c.txt, at: c.at, h12: c.h12 }; },
      ago(min) {
        if (min === 30) return 'hace media hora'; if (min === 15 && R.chance(0.5)) return 'hace un cuarto de hora';
        if (min === 60) return 'hace una hora'; if (min === 90) return 'hace hora y media';
        if (min % 60 === 0) return `hace ${N(min / 60, 'f')} horas`; return `hace ${N(min)} minutos`;
      },
      vague: ['hace un rato', 'ahora mismo', 'hace poco', 'hace un ratito'],
      range(h, m, h2, m2) { const a = clockCore(h, m), b = clockCore(h2, m2); if (a.noon || b.noon || !!a.h12 !== !!b.h12 || / de la /.test(a.txt)) return null; return { txt: R.chance(0.5) ? `de ${a.txt} a ${b.txt}` : `de ${a.txt.startsWith('una') ? 'la' : 'las'} ${a.txt} a ${b.txt.startsWith('una') ? 'la' : 'las'} ${b.txt}`, from: a.at, to: b.at, h12: a.h12 }; },
      dur: durT,
      acts: {
        breast() {
          const [v, sj] = R.pick([['mamó', 1], ['mamó', 1], ['tomó pecho', 1], ['le di el pecho', 0], ['le di teta', 0], ['toma de pecho', 0]]), rec = { t: 'breast' }, f = [];
          if (R.chance(0.8)) { rec.side = R.pick(['L', 'R', 'B', 'L', 'R']); const w = rec.side === 'L' ? 'izquierd' : 'derech'; f.push(rec.side === 'B' ? R.pick(['de los dos lados', 'de ambos pechos', 'en los dos pechos']) : R.pick([`del lado ${w}o`, `del pecho ${w}o`, `en el ${w}o`, `de la teta ${w}a`])); }
          if (R.chance(0.7)) { rec.min = R.pick([5, 8, 10, 12, 15, 15, 20, 25, 30]); f.push(R.pick(['', 'durante ', 'unos ']) + durT(rec.min)); }
          return { v, sj, f, rec, rangeOk: !rec.min };
        },
        bottle() {
          const rec = { t: 'bottle' }, f = [], ml = R.int(3, 24) * 10, k = R.int(0, 3); let v;
          if (R.chance(0.9)) rec.ml = ml;
          const mlT = (R.chance(0.15) ? W(ml) : ml) + R.pick([' ml', ' ml', ' mililitros', 'ml']);
          if (!rec.ml) v = R.pick(['tomó un biberón', 'se tomó el biberón', 'bebió un biberón']);
          else if (k === 0) v = `bebió ${mlT}`; else if (k === 1) v = `tomó un biberón de ${mlT}`; else if (k === 2) v = `biberón de ${mlT}`; else v = `se tomó ${mlT}`;
          if (R.chance(0.5)) { rec.milk = R.pick(['breast', 'formula']); f.push(rec.milk === 'breast' ? R.pick(['de leche materna', 'de leche materna', 'de leche extraída']) : R.pick(['de fórmula', 'de leche artificial', 'de leche de fórmula'])); }
          return { v, sj: !/^biber/.test(v), f, rec };
        },
        solid() { const food = R.pick(['papilla', 'puré de calabaza', 'pera', 'plátano', 'puré de patata', 'yogur', 'papilla de frutas', 'arroz', 'manzana', 'crema de verduras']); return { v: R.pick(['comió', 'comió', 'se comió', 'comió un poco de']) + ' ' + food, sj: 1, f: [], rec: { t: 'solid', food } }; },
        pump() {
          const rec = { t: 'pump', ml: R.int(4, 20) * 10 }, f = [];
          const v = R.pick([`me saqué ${N(rec.ml)} ml`, `saqué ${N(rec.ml)} ml`, `extraje ${N(rec.ml)} ml`, `con el sacaleches saqué ${N(rec.ml)} ml`]);
          if (R.chance(0.4)) { rec.side = R.pick(['L', 'R', 'B']); f.push({ L: 'del izquierdo', R: 'del derecho', B: 'de los dos' }[rec.side]); }
          if (R.chance(0.3)) { rec.min = R.pick([10, 15, 20]); f.push('durante ' + durT(rec.min)); }
          return { v, sj: 0, f, rec };
        },
        nappy() {
          const k = R.pick(['w', 'd', 'wd', 'd', 'w', 'n']), rec = { t: 'nappy' };
          if (k.includes('w')) rec.wet = true; if (k.includes('d')) rec.dirty = true;
          const v = k === 'w' ? R.pick(['hizo pis', 'hizo pipí', 'pañal mojado', 'pañal con pis']) : k === 'd' ? R.pick(['hizo caca', 'hizo caca', 'pañal sucio', 'pañal con caca']) : k === 'wd' ? R.pick(['hizo pis y caca', 'pañal con pis y caca', 'hizo caca y pis']) : R.pick(['cambié el pañal', 'le cambié el pañal']);
          const f = [];
          if (rec.dirty && /caca$/.test(v)) {
            if (R.chance(0.5)) { rec.color = R.pick(['yellow', 'green', 'brown', 'brown', 'black', 'white', 'red']); f.push({ yellow: 'amarilla', green: R.pick(['verde', 'verdosa']), brown: 'marrón', black: 'negra', white: R.pick(['blanca', 'blanquecina']), red: 'roja' }[rec.color]); }
            if (R.chance(0.4)) { rec.cons = R.pick(['runny', 'soft', 'seedy', 'hard', 'mucousy']); f.push({ runny: 'líquida', soft: R.pick(['blanda', 'pastosa']), seedy: 'con grumos', hard: 'dura', mucousy: 'con mocos' }[rec.cons]); }
          }
          return { v, sj: /^hizo/.test(v), f, rec, keepOrder: 1, adjJoin: R.pick([' ', ' y ']) };
        },
        sleep() {
          const k = R.int(0, 2), rec = { t: 'sleep' };
          if (k === 0) return { v: R.pick(['se durmió', 'se durmió', 'se quedó dormido', 'lo acosté']), sj: 1, f: [], rec };
          if (k === 1) { rec.min = R.pick([20, 30, 40, 45, 60, 75, 90, 120]); return { v: R.pick(['durmió', 'durmió', 'hizo una siesta de', 'echó una siesta de']), sj: 1, f: [durT(rec.min)], rec, keepOrder: 1 }; }
          return { v: R.pick(['durmió', 'hizo la siesta']), sj: 1, f: [], rec, needRange: 1 };
        },
        woke() { return { v: R.pick(['se despertó', 'se despertó', 'ya se despertó', 'despertó']), sj: 1, f: [], rec: { t: 'woke' } }; },
        temp() { const c = R.int(365, 399) / 10; return { v: R.pick([`tiene ${D(c)} de fiebre`, `tuvo fiebre de ${D(c)}`, `temperatura de ${D(c)}`, `${D(c)} grados`, `tiene ${D(c)} grados`]), sj: 0, f: [], rec: { t: 'temp', c } }; },
        med() {
          const name = R.pick(['Apiretal', 'paracetamol', 'Dalsy', 'vitamina D', 'ibuprofeno']), rec = { t: 'med', med: name }; let dose = null;
          if (R.chance(0.6)) { const u = /vitamina/.test(name) ? 'gotas' : R.pick(['ml', 'ml', 'gotas']); const q = u === 'ml' ? R.pick([2, 2.5, 3, 4, 5]) : R.int(1, 10); dose = `${u === 'ml' ? D(q) : N(q, 'f')} ${u}`; rec.dose = `${q} ${u}`; }
          const v = dose ? R.pick([`le di ${dose} de ${name}`, `${dose} de ${name}`, `tomó ${dose} de ${name}`]) : R.pick([`le di ${name}`, `tomó ${name}`, `le di el ${name}`]);
          return { v, sj: /^tomó/.test(v), f: [], rec };
        },
        weight() { const kg = R.int(30, 110) / 10; return { v: R.pick([`pesa ${D(kg)} kg`, `pesó ${D(kg)} kilos`, `pesa ${D(kg)} kilos`]), sj: 1, f: [], rec: { t: 'weight', kg }, time: false }; },
        height() { const cm = R.int(48, 85); return { v: R.pick([`mide ${N(cm)} cm`, `mide ${N(cm)} centímetros`]), sj: 1, f: [], rec: { t: 'height', cm }, time: false }; },
        bath() { return { v: R.pick(['se bañó', 'le di un baño', 'baño', 'tomó un baño']), sj: 0, f: [], rec: { t: 'bath' } }; },
        tummy() { const rec = { t: 'tummy' }, f = []; const v = R.pick(['estuvo boca abajo', 'tiempo boca abajo', 'lo puse boca abajo']); if (R.chance(0.85)) { rec.min = R.pick([3, 5, 5, 10, 10, 15, 20]); f.push(R.pick(['', 'durante ']) + durT(rec.min)); } return { v, sj: /^estuvo/.test(v), f, rec }; },
        symptom() { return { v: R.pick(['vomitó', 'regurgitó', 'tosió mucho', 'lloró mucho', 'tiene mocos', 'tiene granitos', 'tuvo cólicos', 'tiene hipo']), sj: 1, f: [], rec: { t: 'symptom' } }; },
        note() { return { v: R.pick(['sonrió', 'se rió mucho', 'fuimos de paseo', 'agarró el juguete', 'estuvo muy contento', 'balbuceó mucho', 'estuvo muy gruñón', 'estaba de mal humor', 'estuvo de muy buen humor', 'estuvo muy calmado', 'estaba muy inquieto']), sj: 1, f: [], rec: { t: 'note' } }; }
      }
    };
  }

  // ---------------- Français ----------------
  {
    const durT = min => {
      if (min === 15 && R.chance(0.5)) return "un quart d'heure";
      if (min === 30 && R.chance(0.6)) return 'une demi-heure';
      if (min === 60) return R.pick(['une heure', '1 heure']);
      if (min === 90) return 'une heure et demie';
      if (min % 60 === 0) return `${N(min / 60, 'f')} heures`;
      return `${N(min)} ${R.pick(['minutes', 'minutes', 'min'])}`;
    };
    const clockCore = (h, m) => {
      if (h === 12 && m === 0 && R.chance(0.4)) return { txt: 'midi', at: '12:00', noon: 1 };
      if (h === 0 && m === 0 && R.chance(0.6)) return { txt: R.pick(['minuit', 'minuit et quelques']), at: '0:00', noon: 1 };
      const k = R.r();
      if (h >= 13 && k < 0.7) { const t = m ? R.pick([`${h}h${p2(m)}`, `${h} heures ${N(m)}`, `${h}h ${m}`]) : R.pick([`${h}h`, `${h} heures`]); return { txt: t, at: hhmm(h, m) }; }
      const hh = h % 12 || 12, hw = hh === 1 ? 'une heure' : `${R.chance(0.3) ? W(hh) : hh} heures`;
      let t = R.chance(0.5) ? `${hh}h` : hw;
      if (m === 30) t += R.pick([' et demie', '30']); else if (m === 15) t += R.pick([' et quart', '15']); else if (m) t += (/h$/.test(t) ? '' : ' ') + p2(m);
      const suf = h >= 1 && h <= 11 ? ' du matin' : h >= 12 && h <= 18 ? " de l'après-midi" : ' du soir';
      if (h !== 0 && R.chance(0.35)) return { txt: t.replace(/(\d)(\d\d)$/, '$1$2') + suf, at: hhmm(h, m) };
      return { txt: t, at: hhmm(hh, m), h12: true };
    };
    P.fr = {
      subj: ['le bébé', 'il', 'elle', 'bébé'], bebe: 'le bébé',
      join: [' et ', ' et ', ' et puis ', ', ', ', ensuite ', ' puis ', ' et aussi ', ', aussi ', ' ', '. '],
      corr: ['non', 'je veux dire', 'enfin', 'pardon'],
      clock(h, m) { const c = clockCore(h, m); return { txt: R.pick(['à ', 'à ', 'vers ']) + c.txt, at: c.at, h12: c.h12 }; },
      ago(min) {
        if (min === 30) return 'il y a une demi-heure'; if (min === 15 && R.chance(0.5)) return "il y a un quart d'heure";
        if (min === 60) return 'il y a une heure'; if (min === 90) return 'il y a une heure et demie';
        if (min % 60 === 0) return `il y a ${N(min / 60, 'f')} heures`; return `il y a ${N(min)} minutes`;
      },
      vague: ["tout à l'heure", 'il y a un moment', "à l'instant", 'il y a peu'],
      range(h, m, h2, m2) { const a = clockCore(h, m), b = clockCore(h2, m2); if (a.noon || b.noon || !!a.h12 !== !!b.h12 || / du | de l/.test(a.txt)) return null; return { txt: `de ${a.txt} à ${b.txt}`, from: a.at, to: b.at, h12: a.h12 }; },
      dur: durT,
      acts: {
        breast() {
          const [v, sj] = R.pick([['a tété', 1], ['a tété', 1], ['a pris le sein', 1], ["je l'ai allaité", 0], ['tétée', 0], ["j'ai donné le sein", 0]]), rec = { t: 'breast' }, f = [];
          if (R.chance(0.8)) { rec.side = R.pick(['L', 'R', 'B', 'L', 'R']); f.push(rec.side === 'B' ? R.pick(['des deux côtés', 'aux deux seins', 'les deux seins']) : R.pick([`à ${rec.side === 'L' ? 'gauche' : 'droite'}`, `au sein ${rec.side === 'L' ? 'gauche' : 'droit'}`, `côté ${rec.side === 'L' ? 'gauche' : 'droit'}`])); }
          if (R.chance(0.7)) { rec.min = R.pick([5, 8, 10, 12, 15, 15, 20, 25, 30]); f.push(R.pick(['', 'pendant ', 'environ ']) + durT(rec.min)); }
          return { v, sj, f, rec, rangeOk: !rec.min };
        },
        bottle() {
          const rec = { t: 'bottle' }, f = [], ml = R.int(3, 24) * 10, k = R.int(0, 3); let v;
          if (R.chance(0.9)) rec.ml = ml;
          const mlT = (R.chance(0.15) ? W(ml) : ml) + R.pick([' ml', ' ml', ' millilitres', 'ml']);
          if (!rec.ml) v = R.pick(['a pris un biberon', 'a bu un biberon', 'biberon']);
          else if (k === 0) v = `a bu ${mlT}`; else if (k === 1) v = `biberon de ${mlT}`; else if (k === 2) v = `a pris un biberon de ${mlT}`; else v = `a bu un biberon de ${mlT}`;
          if (R.chance(0.5)) { rec.milk = R.pick(['breast', 'formula']); f.push(rec.milk === 'breast' ? R.pick(['de lait maternel', 'de lait maternel', 'de lait tiré']) : R.pick(['de lait infantile', 'de lait artificiel', 'de lait en poudre'])); }
          return { v, sj: /^a /.test(v), f, rec };
        },
        solid() { const food = R.pick(['compote', 'purée de carottes', 'poire', 'banane', 'purée de potiron', 'yaourt', 'compote de pomme', 'riz', 'soupe de légumes', 'pêche']); return { v: R.pick(['a mangé', 'a mangé', 'a mangé un peu de']) + ' ' + food, sj: 1, f: [], rec: { t: 'solid', food } }; },
        pump() {
          const rec = { t: 'pump', ml: R.int(4, 20) * 10 }, f = [];
          const v = R.pick([`j'ai tiré ${N(rec.ml)} ml`, `tiré ${N(rec.ml)} ml`, `j'ai tiré ${N(rec.ml)} ml au tire-lait`]);
          if (R.chance(0.4)) { rec.side = R.pick(['L', 'R', 'B']); f.push({ L: 'à gauche', R: 'à droite', B: 'des deux côtés' }[rec.side]); }
          if (R.chance(0.3)) { rec.min = R.pick([10, 15, 20]); f.push('pendant ' + durT(rec.min)); }
          return { v, sj: 0, f, rec };
        },
        nappy() {
          const k = R.pick(['w', 'd', 'wd', 'd', 'w', 'n']), rec = { t: 'nappy' };
          if (k.includes('w')) rec.wet = true; if (k.includes('d')) rec.dirty = true;
          const v = k === 'w' ? R.pick(['a fait pipi', 'couche mouillée', 'couche avec pipi']) : k === 'd' ? R.pick(['a fait caca', 'a fait caca', 'couche sale', 'couche avec caca']) : k === 'wd' ? R.pick(['a fait pipi et caca', 'couche avec pipi et caca']) : R.pick(["j'ai changé la couche", 'change de couche']);
          const f = [];
          if (rec.dirty && /caca$/.test(v)) {
            if (R.chance(0.5)) { rec.color = R.pick(['yellow', 'green', 'brown', 'brown', 'black', 'white', 'red']); f.push({ yellow: 'jaune', green: R.pick(['vert', 'verdâtre']), brown: 'marron', black: 'noir', white: R.pick(['blanc', 'pâle']), red: 'rouge' }[rec.color]); }
            if (R.chance(0.4)) { rec.cons = R.pick(['runny', 'soft', 'seedy', 'hard', 'mucousy']); f.push({ runny: 'liquide', soft: R.pick(['mou', 'pâteux']), seedy: 'grumeleux', hard: 'dur', mucousy: 'glaireux' }[rec.cons]); }
          }
          return { v, sj: /^a fait/.test(v), f, rec, keepOrder: 1, adjJoin: R.pick([' ', ' et ']) };
        },
        sleep() {
          const k = R.int(0, 2), rec = { t: 'sleep' };
          if (k === 0) return { v: R.pick(["s'est endormi", "s'est endormie", "je l'ai couché", 'est parti dormir']), sj: 1, f: [], rec };
          if (k === 1) { rec.min = R.pick([20, 30, 40, 45, 60, 75, 90, 120]); return { v: R.pick(['a dormi', 'a dormi', 'a fait une sieste de']), sj: 1, f: [durT(rec.min)], rec, keepOrder: 1 }; }
          return { v: R.pick(['a dormi', 'a fait la sieste']), sj: 1, f: [], rec, needRange: 1 };
        },
        woke() { return { v: R.pick(["s'est réveillé", "s'est réveillée", 'est réveillé']), sj: 1, f: [], rec: { t: 'woke' } }; },
        temp() { const c = R.int(365, 399) / 10; return { v: R.pick([`a ${D(c)} de fièvre`, `fièvre à ${D(c)}`, `température de ${D(c)}`, `${D(c)} degrés`, `température ${D(c)}`]), sj: 0, f: [], rec: { t: 'temp', c } }; },
        med() {
          const name = R.pick(['Doliprane', 'paracétamol', 'Advil', 'vitamine D', 'ibuprofène']), rec = { t: 'med', med: name }; let dose = null;
          if (R.chance(0.6)) { const u = /vitamine/.test(name) ? 'gouttes' : R.pick(['ml', 'ml', 'gouttes']); const q = u === 'ml' ? R.pick([2, 2.5, 3, 4, 5]) : R.int(1, 10); dose = `${u === 'ml' ? D(q) : N(q, 'f')} ${u}`; rec.dose = `${q} ${u}`; }
          const v = dose ? R.pick([`donné ${dose} de ${name}`, `je lui ai donné ${dose} de ${name}`, `${dose} de ${name}`]) : R.pick([`donné du ${name}`, `je lui ai donné du ${name}`, `a pris du ${name}`]);
          return { v, sj: /^a pris/.test(v), f: [], rec };
        },
        weight() { const kg = R.int(30, 110) / 10; return { v: R.pick([`pèse ${D(kg)} kg`, `pèse ${D(kg)} kilos`, `poids ${D(kg)} kg`]), sj: 1, f: [], rec: { t: 'weight', kg }, time: false }; },
        height() { const cm = R.int(48, 85); return { v: R.pick([`mesure ${N(cm)} cm`, `mesure ${N(cm)} centimètres`, `taille ${N(cm)} cm`]), sj: 1, f: [], rec: { t: 'height', cm }, time: false }; },
        bath() { return { v: R.pick(['a pris son bain', 'bain', 'je lui ai donné le bain', 'a pris un bain']), sj: 0, f: [], rec: { t: 'bath' } }; },
        tummy() { const rec = { t: 'tummy' }, f = []; const v = R.pick(['sur le ventre', 'a été sur le ventre', 'temps sur le ventre']); if (R.chance(0.85)) { rec.min = R.pick([3, 5, 5, 10, 10, 15, 20]); f.push(R.pick(['', 'pendant ']) + durT(rec.min)); } return { v, sj: /^a /.test(v), f, rec }; },
        symptom() { return { v: R.pick(['a vomi', 'a régurgité', 'a beaucoup toussé', 'a beaucoup pleuré', 'a le nez bouché', 'a des boutons', 'a eu des coliques', 'a le hoquet']), sj: 1, f: [], rec: { t: 'symptom' } }; },
        note() { return { v: R.pick(['a souri', 'a beaucoup ri', 'on est allés se promener', 'a attrapé le jouet', 'était très content', 'a beaucoup gazouillé', 'était grognon', 'était de mauvaise humeur', 'était de très bonne humeur', 'était très calme', 'était très agité']), sj: 1, f: [], rec: { t: 'note' } }; }
      }
    };
  }
  return P[lang];
}

const KINDS = ['breast', 'bottle', 'solid', 'pump', 'nappy', 'sleep', 'woke', 'temp', 'med', 'weight', 'height', 'bath', 'tummy', 'symptom', 'note'];
const WEIGHT = { breast: 6, bottle: 5, nappy: 6, sleep: 4, woke: 2, solid: 3, pump: 2, temp: 2, med: 2, weight: 1, height: 1, bath: 1, tummy: 2, symptom: 2, note: 1 };
const BAG = KINDS.flatMap(k => Array(WEIGHT[k]).fill(k));

// One phrase with 1 to 3 actions.
function frase(R, lang) {
  const L = packs(R, lang), n = R.pick([1, 1, 1, 2, 2, 2, 3, 3]);
  let kinds = [];
  for (let i = 0; i < n; i++) { let k; do k = R.pick(BAG); while (kinds.includes(k) && k !== 'nappy' || k === 'nappy' && kinds.includes('nappy') || k === 'woke' && kinds.includes('sleep') || k === 'sleep' && kinds.includes('woke') && false); kinds.push(k); }
  // "acordou" closes the sleep that is going on: it never comes after a new sleep in the same phrase
  if (kinds.includes('woke') && kinds.includes('sleep')) kinds = ['woke', ...kinds.filter(k => k !== 'woke')];
  // clock times go forward in the phrase, the way people tell what happened
  let clockH = R.int(0, 23), clockM = R.pick([0, 0, 0, 15, 30, 45, 10, 20, 40, 50, 5]);
  const parts = [], exp = [], starts = []; let lead = null, corrected = false;
  kinds.forEach((k, i) => {
    const a = L.acts[k](), rec = { ...a.rec };
    let fields = a.keepOrder ? a.f.slice() : R.shuffle(a.f);
    // a correction in the middle: "na esquerda, não, na direita" / "às três, quer dizer, às três e meia" / "120, não, 150 ml"
    let timeTxt = null, timeLead = false;
    if (a.needRange || a.rangeOk && R.chance(0.08) || k === 'tummy' && !rec.min && R.chance(0.3)) {
      const d = a.needRange ? R.pick([20, 30, 45, 60, 90]) : k === 'tummy' ? R.pick([5, 10]) : R.pick([10, 15, 20]); let h2 = clockH, m2 = clockM + d; h2 = (h2 + Math.floor(m2 / 60)) % 24; m2 %= 60;
      const rg = h2 >= clockH ? L.range(clockH, clockM, h2, m2) : null;
      if (rg) { timeTxt = rg.txt; rec.from = rg.from; rec.to = rg.to; if (rg.h12) rec.h12 = true; }
      else if (a.needRange) { rec.min = d; fields.push(L.dur(d)); }
    }
    if (!timeTxt && a.time !== false && R.chance(0.55)) {
      const tk = R.r();
      if (tk < 0.62) { const c = L.clock(clockH, clockM); timeTxt = c.txt; rec.at = c.at; if (c.h12) rec.h12 = true; }
      else if (tk < 0.88) { const m = R.pick([5, 10, 15, 20, 30, 40, 45, 60, 90, 120, 180]); timeTxt = L.ago(m); rec.ago = m; }
      else timeTxt = R.pick(L.vague);
    }
    if (timeTxt && rec.at && R.chance(0.04) && !corrected) {
      // wrong time first, then the right one
      const c0 = L.clock((clockH + 23) % 24, clockM); if (c0.at !== rec.at) { timeTxt = `${c0.txt}, ${R.pick(L.corr)}, ${timeTxt}`; corrected = true; }
    }
    if (!corrected && rec.side && R.chance(0.08)) {
      const i0 = fields.findIndex(x => /esquerd|direit|left|right|izquierd|derech|gauche|droit/.test(x));
      if (i0 >= 0) { const sw = { esquerda: 'direita', direita: 'esquerda', esquerdo: 'direito', direito: 'esquerdo', left: 'right', right: 'left', izquierdo: 'derecho', derecho: 'izquierdo', izquierda: 'derecha', derecha: 'izquierda', gauche: 'droite', droite: 'gauche', droit: 'gauche' }; const wrong = fields[i0].replace(/\b(esquerda|direita|esquerdo|direito|left|right|izquierdo|derecho|izquierda|derecha|gauche|droite|droit)\b/, w => sw[w]); if (wrong !== fields[i0]) { fields[i0] = `${wrong}, ${R.pick(L.corr)}, ${fields[i0]}`; corrected = true; } }
    }
    if (!corrected && rec.ml && k === 'bottle' && R.chance(0.06)) {
      const wrong = rec.ml + R.pick([-30, -20, 20, 30]);
      if (wrong > 0) { const s = String(rec.ml); a.v = a.v.replace(new RegExp(`\\b${s}\\b`), `${wrong}, ${R.pick(L.corr)}, ${s}`); if (a.v.includes(`${wrong}, `)) corrected = true; }
    }
    let verb = a.v;
    if (i === 0 && a.sj && R.chance(0.3)) verb = R.pick(L.subj) + ' ' + verb;
    const adj = a.adjJoin && fields.length ? ' ' + fields.join(a.adjJoin) : fields.length ? ' ' + fields.join(' ') : '';
    let clause = verb + adj + (a.post || '');
    if (timeTxt) {
      const pos = R.r();
      if (pos < 0.25 && !/,/.test(timeTxt)) { clause = timeTxt + ' ' + clause; if (i === 0) timeLead = true; starts[i] = true; }
      else if (pos < 0.45 && fields.length && !a.adjJoin && !a.post) clause = verb + ' ' + timeTxt + adj;
      else clause = clause + ' ' + timeTxt;
    }
    if (i === 0 && timeLead && (rec.at || rec.ago != null)) lead = { at: rec.at, h12: rec.h12, ago: rec.ago };
    else if (i > 0 && lead && !timeTxt && a.time !== false) { if (lead.at) { rec.at = lead.at; if (lead.h12) rec.h12 = true; } else rec.ago = lead.ago; }
    // the next clock time is a little later
    clockM += R.pick([10, 15, 20, 30, 45]); clockH = (clockH + Math.floor(clockM / 60)) % 24; clockM %= 60;
    if (clockH === 0 && i < kinds.length - 1) { clockH = 23; clockM = 50; }
    parts.push(clause); exp.push(rec);
  });
  let text = parts[0];
  // a clause that starts with its time needs a pause or a joining word before it, or the time reads as the previous one's
  for (let i = 1; i < parts.length; i++) { let j = R.pick(L.join); if (starts[i]) while (j === ' ') j = R.pick(L.join); text += j + (j === '. ' ? parts[i][0].toUpperCase() + parts[i].slice(1) : parts[i]); }
  text = text[0].toUpperCase() + text.slice(1) + (R.chance(0.5) ? '.' : '');
  return { lang, text, exp, kinds, n, corrected };
}

// ---------- transcription noise ----------
const HESIT = { pt: ['hum', 'é', 'tipo', 'ahn', 'pronto'], 'pt-BR': ['hum', 'é', 'tipo', 'ahn', 'né'], en: ['um', 'uh', 'er', 'like', 'hmm'], es: ['eh', 'este', 'pues', 'em', 'o sea'], fr: ['euh', 'bah', 'hum', 'ben', 'genre'] };
const HOMO = {
  pt: [[/\bcocó\b/g, ['coco', 'cocô', 'cocos', 'có có']], [/\bxixi\b/g, ['chichi', 'xixis', 'xi xi']], [/\bbiberão\b/g, ['biberon', 'bibrão', 'beberão']], [/\bmamou\b/g, ['mamô', 'mamo']], [/\bbruços\b/g, ['brussos', 'bruço']], [/\bmamada\b/g, ['mamadas']], [/\bfralda\b/g, ['fraldas']], [/\bhá\b/g, ['a', 'à']], [/\bàs\b/g, ['as', 'há']]],
  en: [[/\bpoo\b/g, ['pooh', 'poop']], [/\bwee\b/g, ['we', 'wii']], [/\bright\b/g, ['write', 'rite']], [/\bnappy\b/g, ['nappie', 'napi']], [/\bbottle\b/g, ['bottel', 'battle']], [/\bnursed\b/g, ['nurse', 'nursd']], [/\bleft\b/g, ['lefts']]],
  es: [[/\bcaca\b/g, ['ca ca', 'kaka', 'cacas']], [/\bpis\b/g, ['piss', 'pi']], [/\bbiberón\b/g, ['biberon', 'viberón']], [/\bhace\b/g, ['ase', 'a se']], [/\bhizo\b/g, ['iso', 'hiso']], [/\ba las\b/g, ['alas']], [/\bmamó\b/g, ['mamo', 'mamá']]],
  fr: [[/\bcaca\b/g, ['ca ca', 'kaka', 'cacas']], [/\bpipi\b/g, ['pi pi', 'pipis']], [/\btété\b/g, ['tête', 'tétait', 'téter']], [/\bsein\b/g, ['saint', 'sain']], [/\bil y a\b/g, ['il ya', 'ilya']], [/\bgauche\b/g, ['goche']], [/\bbiberon\b/g, ['bibron', 'biberons']]]
};
HOMO['pt-BR'] = [[/\bcocô\b/g, ['coco', 'cocó', 'cocos', 'cô cô']], ...HOMO.pt.filter(x => !/cocó/.test(x[0].source))];
const CROSS = { pt: [[/\bbiberão\b/g, 'mamadeira'], [/\bcocó\b/g, 'cocô'], [/\bbebé\b/g, 'bebê'], [/\bcastanho\b/g, 'marrom'], [/\bestá a dormir\b/g, 'está dormindo']], 'pt-BR': [[/\bmamadeira\b/g, 'biberão'], [/\bcocô\b/g, 'cocó'], [/\bbebê\b/g, 'bebé'], [/\bmarrom\b/g, 'castanho'], [/\bneném\b/g, 'bebé']] };
// words long enough for the recogniser to split in two
const SPLIT = { pt: ['biberão', 'mamadeira', 'esquerda', 'direita', 'adormeceu', 'acordou', 'temperatura', 'paracetamol', 'mililitros', 'fralda', 'depois', 'mamou', 'bruços', 'vomitou', 'minutos'], en: ['breastfed', 'nappy', 'diaper', 'asleep', 'bottle', 'formula', 'temperature', 'paracetamol', 'minutes', 'pooped', 'tummy'], es: ['biberón', 'izquierdo', 'derecho', 'durmió', 'despertó', 'temperatura', 'paracetamol', 'minutos', 'pañal', 'después'], fr: ['biberon', 'gauche', 'endormi', 'réveillé', 'température', 'paracétamol', 'minutes', 'couche', 'maternel'] };
SPLIT['pt-BR'] = SPLIT.pt;
const deacc = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

function ruido(text, lang, level, R) {
  if (level === 0) return text;
  let t = text.toLowerCase().replace(/[.,](?!\d)|[;:!?](?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
  const H = HESIT[lang] || HESIT.pt;
  const insert = w => { const a = t.split(' '); a.splice(R.int(0, a.length), 0, w); t = a.join(' '); };
  const repeat = () => { const a = t.split(' '), i = R.int(0, a.length - 1); if (/^\d/.test(a[i])) return; a.splice(i, 0, a[i]); t = a.join(' '); };
  if (level === 1) {
    if (lang.startsWith('pt')) t = t.replace(/\bàs\b/g, () => R.chance(0.5) ? 'as' : 'às');
    if (R.chance(0.3)) insert(R.pick(H));
    if (R.chance(0.25)) repeat();
    if (R.chance(0.35)) t = t.replace(/(?<![\d.,])\b(\d{1,3})\b(?![.,:h]\d)/, (m, d) => words(+d, lang));
    if (R.chance(0.5)) t = deacc(t);
    return t.replace(/\s+/g, ' ').trim();
  }
  // strong: two to four recogniser errors on top of the light noise
  const ops = R.shuffle(['split', 'glue', 'homo', 'homo', 'ml', 'cross', 'rep', 'hes', 'nums']).slice(0, R.int(2, 4));
  if (lang.startsWith('pt')) t = t.replace(/\bàs\b/g, 'as');
  for (const op of ops) {
    if (op === 'split') { const w = (SPLIT[lang] || []).filter(x => new RegExp(`\\b${x}\\b`).test(t)); if (w.length) { const x = R.pick(w), cut = R.int(2, x.length - 3); t = t.replace(new RegExp(`\\b${x}\\b`), x.slice(0, cut) + ' ' + x.slice(cut)); } }
    else if (op === 'glue') { const a = t.split(' '), c = a.map((w, i) => i).filter(i => i < a.length - 1 && /^[a-zà-ÿ]{2,6}$/.test(a[i]) && /^[a-zà-ÿ]{2,8}$/.test(a[i + 1])); if (c.length) { const i = R.pick(c); a.splice(i, 2, a[i] + a[i + 1]); t = a.join(' '); } }
    else if (op === 'homo') { const hs = (HOMO[lang] || []).filter(([re]) => { re.lastIndex = 0; return re.test(t); }); if (hs.length) { const [re, alts] = R.pick(hs); re.lastIndex = 0; t = t.replace(re, () => R.pick(alts)); } }
    else if (op === 'ml') t = t.replace(/(\d|\b[a-zé]+) ?ml\b/g, (m, a) => a + ' ' + R.pick(['mil', 'm l', 'mls', 'emele'].slice(0, lang.startsWith('pt') || lang === 'es' ? 4 : 3)));
    else if (op === 'cross' && CROSS[lang]) { for (const [re, w] of CROSS[lang]) if (R.chance(0.7)) t = t.replace(re, w); }
    else if (op === 'rep') { repeat(); if (R.chance(0.5)) repeat(); }
    else if (op === 'hes') { insert(R.pick(H)); insert(R.pick(H)); }
    else if (op === 'nums') t = t.replace(/(?<![\d.,])\b(\d{1,3})\b(?![.,:h]\d)/g, (m, d) => R.chance(0.7) ? words(+d, lang) : m);
  }
  if (R.chance(0.7)) t = deacc(t);
  return t.replace(/\s+/g, ' ').trim();
}

function gerar(lang, n, seed) {
  const R = rng(seed + [...lang].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), out = [];
  for (let i = 0; i < n; i++) {
    const f = frase(R, lang);
    f.nivel = [f.text, ruido(f.text, lang, 1, R), ruido(f.text, lang, 2, R)];
    f.tod = R.int(0, 1439); // time of day of "now", in minutes, for this phrase
    out.push(f);
  }
  return out;
}
module.exports = { gerar, frase, ruido, rng, packs, HESIT, LANGS: ['pt', 'pt-BR', 'en', 'es', 'fr'] };
if (require.main === module) {
  const lang = process.argv[2] || 'pt', n = +process.argv[3] || 15;
  for (const f of gerar(lang, n, 2026)) console.log(JSON.stringify(f.exp), '\n  0:', f.nivel[0], '\n  1:', f.nivel[1], '\n  2:', f.nivel[2]);
}
