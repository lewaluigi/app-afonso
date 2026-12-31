'use strict';
/* 111 · O dia do bebé contado como se fala em casa: o último valor dito é o que fica, a conversa à volta não aparece, e nenhum registo se perde.
   Uso: node tests/assistente/t111-corpo.test.js */
const { abre, T } = require('../voz/111/ler.js');
/* [frase, campos de cada registo, por ordem]; «n» é quantos registos ficam (as frases são inventadas) */
const F = {
  pt: [
    ['mamou da direita ai não da esquerda doze minutos', { m: 'breast', s1: 'L', min: 12 }], ['foram cinco na direita e doze na esquerda', { m: 'breast', lm: 12, rm: 5 }],
    ['bebeu cento e vinte não cento e dez', { m: 'bottle', ml: 110 }], ['tinha xixi não espera era cocó', { k: 'nappy', w: 0, d: 1 }], ['a fralda era só xixi ai não também tinha cocó', { k: 'nappy', w: 1, d: 1 }],
    ['despachou 150 em cinco minutos', { m: 'bottle', ml: 150 }], ['só quis 40 o fidalgo', { m: 'bottle', ml: 40 }], ['ele só quis a direita', { m: 'breast', s1: 'R' }], ['fez umas caganitas duras', { k: 'nappy', d: 1, cons: 'hard' }],
    ['130 de suplemento', { m: 'bottle', ml: 130, milk: undefined }], ['capotou às três e dez', { k: 'sleep' }], ['esteve de barriguinha no tapete três minutos', { k: 'tummy', min: 3 }],
    ['cinquenta de leite materno e mais trinta de fórmula', { m: 'bottle', ml: 50, milk: 'breast' }, { m: 'bottle', ml: 30, milk: 'formula' }], ['bebeu noventa às duas e cinquenta às quatro', { m: 'bottle', ml: 90 }, { m: 'bottle', ml: 50 }],
    ['a máquina deu oitenta do lado direito', { k: 'pump', ml: 80 }], ['comeu a sopinha de cenoura toda que eu fiz', { m: 'solid', food: 'sopinha de cenoura' }], ['comeu mamão', { m: 'solid', food: 'mamão' }],
    ['acordou às cinco e mamou vinte minutos do lado direito', { k: 'sleep' }, { m: 'breast', s1: 'R', min: 20 }], ['toma nota que faltam fraldas do tamanho 2', { k: 'note', text: 'Faltam fraldas do tamanho 2' }],
    ['ó mãe tira a panela do lume ele bebeu cem agora', { m: 'bottle', ml: 100 }], ['Dei de mamar pelas 2 e quarenta bebeu um biberão', { m: 'breast' }, { m: 'bottle' }], ['não quis a esquerda mamou só na direita dez minutos', { m: 'breast', s1: 'R', min: 10 }], ['não quer dormir e levou a vacina às onze', { k: 'note' }], ['pus a sopa ao lume e fomos ao pediatra às dez', { k: 'note' }],
    ['mamou às sete e às nove e às onze', { m: 'breast' }, { m: 'breast' }, { m: 'breast' }], ['fez cocó duas vezes', { k: 'nappy', d: 1 }, { k: 'nappy', d: 1 }], ['jantou sopa de legumes, comeu a fruta e fez um xixi', { m: 'solid', food: 'sopa de legumes' }, { m: 'solid', food: 'fruta' }, { k: 'nappy', w: 1 }],
    ['ele não quis mamar'], ['hoje ainda não fez cocó nenhum'], ['ele costuma acordar às três para mamar'], ['quem me dera dormir oito horas seguidas'], ['fez xixi não fez cocó', { k: 'nappy', w: 1, d: 0 }],
    ['biberão de 170 ml às seis e 50 de leite materno', { m: 'bottle', ml: 170, milk: 'breast' }]],
  'pt-BR': [['só quis 50 o mocinho', { m: 'bottle', ml: 50 }], ['troquei ele agora', { k: 'nappy' }], ['mamou no direito não gente foi no esquerdo quinze minutos', { m: 'breast', s1: 'L', min: 15 }], ['tirei 100 na bombinha e coloquei no freezer', { k: 'pump', ml: 100 }, { k: 'stash', ml: 100 }]],
  en: [['he usually wakes at three to nurse', { k: 'note' }], ['woke up at 5 and nursed for 20 minutes on the right', { k: 'sleep' }, { m: 'breast', s1: 'R', min: 20 }]],
  es: [['hoy todavía no ha hecho caca', { k: 'note' }], ['se despertó a las cinco y mamó veinte minutos del derecho', { k: 'sleep' }, { m: 'breast', s1: 'R', min: 20 }]],
  fr: [["elle n'a pas encore fait caca aujourd'hui", { k: 'note' }], ["elle s'est réveillée à 5 heures et a tété vingt minutes à droite", { k: 'sleep' }, { m: 'breast', s1: 'R', min: 20 }]],
};
(async () => {
  const s = await T.site(T.APP), b = await T.chromium.launch(); let n = 0, f = 0; const ok = (c, m, x) => { n++; if (!c) f++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + JSON.stringify(x))); };
  for (const l in F) { const p = await abre(b, s.url, l);
    for (const [q, ...E] of F[l]) { const R = await p.evaluate(q => lgPlan(q, Date.now()).recs.filter(r => !r._unk).map(r => ({ ...r, min: r.end ? Math.round((r.end - r.ts) / 6e4) : undefined })), q); ok(R.length === E.length && E.every((e, i) => Object.keys(e).every(k => R[i][k] === e[k])), `${l} «${q}»`, R); }
    await p.context().close(); }
  console.log(`\n${n - f}/${n} passaram`); await b.close(); process.exit(f ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
