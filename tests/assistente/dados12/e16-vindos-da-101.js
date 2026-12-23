'use strict';
/* Telemóveis na 101 mudam o mesmo registo sem rede, atualizam para a 102 e só depois sincronizam: fica a última mudança
   (sétima verificação independente da 102: ficava a mais antiga em 171 de 300 casos). O motor é o do e14: o código verdadeiro da app.
   Uso: node e16-vindos-da-101.js [sementes]   LIVE=<pasta com v101/web> (por omissão sai da história)  APP=<web de outra versão> */
const fs = require('fs'), path = require('path'), RAIZ = path.join(__dirname, '../../..');
const { mundo, rnd, relogio, avanca } = require('./e14-motor.js');
const LIVE = process.env.LIVE || fs.mkdtempSync(path.join(require('os').tmpdir(), 'versoes-')), L101 = path.join(LIVE, 'v101/web'), NOVA = process.env.APP || path.join(RAIZ, 'web-beta');
if (!fs.existsSync(L101)) { fs.mkdirSync(path.join(LIVE, 'v101'), { recursive: true }); require('child_process').execSync(`git archive 6c48a05 web | tar -x -C "${path.join(LIVE, 'v101')}"`, { cwd: RAIZ }); }
const T0 = 1.7976e12, idDe = t => t.toString(36).padStart(9, '0') + 'aaaa';
let mau = 0; const ok = (m, c, d) => { if (!c) mau++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + JSON.stringify(d))); };
const roda = async (W, ordem, vezes) => { for (let k = 0; k < vezes; k++) for (const i of ordem) { W.sinc(i); await W.calma(); } };

(async () => {
  for (const conf of [0, 1]) for (const quem of ['os dois', 'só o que mudou primeiro', 'só o que mudou depois']) for (const primeiro of [0, 1]) {
    relogio(T0); const W = mundo(rnd(5), [L101, L101], { falha: 0, off: 0 }), [a, b] = W.T, id = conf ? 'settings' : idDe(T0), c = conf ? 'intMin' : 'ml';
    a.api.put(conf ? { id, k: 'settings', name: 'a', intMin: 180 } : { id, k: 'feed', m: 'bottle', ml: 90, ts: T0, note: 'base' }); await W.liga(); await roda(W, [0, 1], 2);
    avanca(6e5); a.api.put({ ...a.api.recs.get(id), [c]: 100 }); avanca(36e5); b.api.put({ ...b.api.recs.get(id), [c]: 150 }); avanca(6e4);
    if (quem !== 'só o que mudou depois') { a.v = NOVA; W.abre(0); } if (quem !== 'só o que mudou primeiro') { b.v = NOVA; W.abre(1); }
    await roda(W, primeiro ? [1, 0] : [0, 1], 4); const v = W.T.map(t => t.api.recs.get(id)[c]);
    ok(`${conf ? 'definições' : 'registo'}: atualiza(m) ${quem}, sincroniza primeiro ${primeiro ? 'quem mudou depois' : 'quem mudou primeiro'}: fica a última mudança`, v[0] === 150 && v[1] === 150, v);
  }
  const N = +(process.argv[2] || 300); let velha = 0, dif = 0;
  for (let s = 1; s <= N; s++) { // três telemóveis, quatro mudanças ao acaso, sincronizam por ordem ao acaso
    const R = rnd(s * 31), t0 = T0 + s * 1e6, id = idDe(t0); relogio(t0); const W = mundo(R, [L101, L101, L101], { falha: 0, off: 0 }); let ult;
    W.T[0].api.put({ id, k: 'feed', m: 'bottle', ml: 90, ts: T0 }); await W.liga(); await roda(W, [0, 1, 2], 2);
    for (let i = 0; i < 4; i++) { avanca(1000 + Math.floor(R() * 1e6)); const x = W.T[Math.floor(R() * 3)].api; ult = 100 + i; x.put({ ...x.recs.get(id), ml: ult }); }
    W.T.forEach((t, i) => { t.v = NOVA; W.abre(i); }); await roda(W, [0, 1, 2].sort(() => R() - .5), 4);
    const m = W.T.map(t => t.api.recs.get(id).ml); if (new Set(m).size > 1) dif++; else if (m[0] !== ult) velha++;
  }
  ok(`${N} sementes com três telemóveis: nunca fica a mudança antiga, e ficam todos iguais`, !velha && !dif, { velha, dif });
  console.log(mau ? `${mau} falhas` : 'tudo certo'); process.exit(mau ? 1 : 0);
})().catch(e => { console.log('rebentou', e); process.exit(2); });
