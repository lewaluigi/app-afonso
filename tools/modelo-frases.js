'use strict';
/* Constrói o modelo de frases de bebé (web-beta/frases/<língua>.js): n-gramas (1, 2 e 3 palavras) por língua, a partir
   do gerador de frases dos testes (tests/voz/gerador.js, sem ruído e com ruído leve), com o português de Portugal e
   do Brasil juntos. Corre no build do site e do APK de testes; o ficheiro gerado também fica no repositório.
   Cada língua fica abaixo de 1 MB. Uso: node tools/modelo-frases.js [--n 30000] [--verificar] */
const fs = require('fs'), path = require('path');
const { gerar } = require('../tests/voz/gerador.js');
// the generator's hesitations that are never a word of the language ("é", "tipo", "like" are words too, and stay)
const FILL = { pt: new Set(['hum', 'ahn', 'ne']), en: new Set(['um', 'uh', 'er', 'hmm']), es: new Set(['eh', 'em']), fr: new Set(['euh', 'bah', 'hum']) };
const { frTok } = require('../web-beta/frases.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('--n', 30000), MAXB = 1 << 20;
const flat = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const B36 = n => n.toString(36);
const out = {};
for (const [lc, langs] of [['pt', ['pt', 'pt-BR']], ['en', ['en']], ['es', ['es']], ['fr', ['fr']]]) {
  const uni = new Map(), bi = new Map(), tri = new Map(), surf = new Map();
  for (const l of langs) for (const f of gerar(l, N, 9090)) for (const t of [f.nivel[0], f.nivel[1]]) {
    // the written forms, to give the repaired words back with their accents
    for (const w of String(t).toLowerCase().split(/[^\p{L}\p{N}]+/u)) if (w && !/\d/.test(w)) { const k = flat(w), m = surf.get(k) || new Map(); m.set(w, (m.get(w) || 0) + 1); surf.set(k, m); }
    // the hesitations the generator adds ("hum", "tipo") are not part of what a parent means: left out
    const H = FILL[lc], T = frTok(t).filter(w => !H.has(w));
    for (let i = 0; i < T.length; i++) {
      uni.set(T[i], (uni.get(T[i]) || 0) + 1);
      if (i > 0) { const k = T[i - 1] + ' ' + T[i]; bi.set(k, (bi.get(k) || 0) + 1); }
      if (i > 1) { const k = T[i - 2] + ' ' + T[i - 1] + ' ' + T[i]; tri.set(k, (tri.get(k) || 0) + 1); }
    }
  }
  // the smallest counts go first until the language fits in 1 MB
  for (let cut = 2; ; cut++) {
    const V = [...uni.entries()].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]), id = new Map(V.map(([w], i) => [w, i]));
    const B = [...bi.entries()].filter(([k, c]) => c >= cut && k.split(' ').every(w => id.has(w))).map(([k, c]) => k.split(' ').map(w => B36(id.get(w))).concat(B36(c)).join('.'));
    const T = [...tri.entries()].filter(([k, c]) => c >= cut + 1 && k.split(' ').every(w => id.has(w))).map(([k, c]) => k.split(' ').map(w => B36(id.get(w))).concat(B36(c)).join('.'));
    const best = w => { const m = surf.get(w); return m ? [...m.entries()].sort((a, b) => b[1] - a[1])[0][0] : w; };
    const D = { v: V.map(([w]) => best(w)).join(' '), u: V.map(([, c]) => B36(c)).join(','), b: B.join(','), t: T.join(',') };
    const size = Buffer.byteLength(JSON.stringify(D));
    if (size < MAXB * 0.95) { out[lc] = D; console.log(`${lc}: ${V.length} palavras, ${B.length} pares, ${T.length} trios, ${(size / 1024).toFixed(0)} KB (mínimo ${cut})`); break; }
  }
}
// one file per language (web-beta/frases/<língua>.js), loaded only for the app's language
const DIR = path.join(__dirname, '..', 'web-beta', 'frases'); let bad = 0;
if (!fs.existsSync(DIR)) fs.mkdirSync(DIR);
for (const lc in out) {
  const f = path.join(DIR, lc + '.js'), txt = `// Gerado por tools/modelo-frases.js: não editar à mão. Modelo de frases de bebé (n-gramas), ${lc}.\n(typeof self === 'object' ? self : global).FR_DATA = Object.assign((typeof self === 'object' ? self : global).FR_DATA || {}, { ${lc}: ${JSON.stringify(out[lc])} });\n`;
  if (process.argv.includes('--verificar')) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== txt) { console.log(lc + '.js não corresponde ao gerador: corre node tools/modelo-frases.js'); bad = 1; } }
  else fs.writeFileSync(f, txt);
}
process.exit(bad);
