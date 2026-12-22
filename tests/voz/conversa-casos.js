'use strict';
/* Frases de conversas longas em que a app juntava duas ações numa só, ou perdia uma. Cada uma lida como no fim de uma
   conversa. O esperado: tipo de cada registo e, quando a frase a diz, a hora ou o valor.
     node tests/voz/conversa-casos.js [pasta web] */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '../../web-beta'));
const C = [ // hora a que se fala, frase, esperado
  ['17:40', 'há 2 horas fez xixi fez xixi e cocó castanho há hora e meia de novo', 'nappy 15:40 | nappy 16:10'],
  ['17:40', 'fez xixi fez xixi e está bem-disposto', 'nappy | note'], // a gaguez continua a ser uma só
  ['14:42', 'depois ele tossiu muito tossiu muito às 5 e quinze da madrugada de novo. a seguir está com o nariz a pingar', 'sym | sym 05:15 | sym'],
  ['17:40', 'dei-lhe 3 ml de paracetamol às 14 e a seguir dei-lhe paracetamol dei-lhe paracetamol outra vez', 'med 14:00 | med | med'],
  ['17:40', 'esteve a mamar na maminha direita e também troquei a fralda. foi feito troquei a fralda agora mesmo outra vez', 'feed | nappy | nappy'],
  ['17:40', 'mamada no peito esquerdo mamou há 45 minutos outra vez', 'feed | feed 16:55'],
  ['17:40', 'fez xixi e cocó preto e líquido fralda com cocó de novo', 'nappy | nappy'],
  ['17:40', 'fez xixi e cocó preto na fralda outra vez', 'nappy'],
  ['17:40', 'dormiu 40 minutos. acho que esteve a mamar há meia hora', 'sleep | feed 17:10'],
  ['17:40', 'tomou um biberão de 70 ml às 14 e trinta. acho que ficou a dormir há 2 horas depois riu-se muito às 12h35', 'feed 14:30 | sleep 15:40 | note 12:35'],
  ['17:40', 'tem 39,6 graus há bocado 38,5 de temperatura outra vez 39,3 de temperatura de novo', 'temp =39.6 | temp =38.5 | temp =39.3'],
  ['17:40', 'a febre subiu de 38 para 39', 'temp'],
];
(async () => {
  const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': /\.js$/.test(p) ? 'text/javascript' : /\.css$/.test(p) ? 'text/css' : 'text/html' }); s.end(b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(), p = await (await b.newContext({ serviceWorkers: 'block', locale: 'pt-PT', timezoneId: 'Europe/Lisbon' })).newPage(); let ok = 0;
  await p.addInitScript(() => localStorage.setItem('btp:lang', '"pt"')); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction(() => typeof lgPlan === 'function' && typeof recs !== 'undefined');
  const out = await p.evaluate(C => C.map(([h, t]) => { const d = new Date(2026, 11, 15); const [a, m] = h.split(':'); d.setHours(+a, +m, 0, 0); const r = lgPlan(t, d.getTime(), { talk: true, sleep: null }); return (r.recs || r).map(x => ({ k: x.k, t: new Date(x.ts).toTimeString().slice(0, 5), c: x.c, u: !!x._unk })); }), C);
  C.forEach(([h, t, e], i) => {
    const g = out[i].filter(x => !x.u), left = g.slice(); // cada um dos esperados tem de ter o seu
    const all = e.split(' | ').sort((a, b) => b.length - a.length).every(w => { const [k, v] = w.split(' '), j = left.findIndex(x => x.k === k && (!v || (v[0] === '=' ? x.c === +v.slice(1) : x.t === v))); if (j < 0) return false; left.splice(j, 1); return true; });
    const good = all && !left.length; ok += good; console.log(`${good ? '✓' : '✗'} ${t}${good ? '' : `\n    esperado: ${e}\n    saiu: ${g.map(x => `${x.k} ${x.t}${x.c ? ' =' + x.c : ''}`).join(' | ')}`}`);
  });
  await b.close(); srv.close(); console.log(`${ok}/${C.length} conversas certas`); process.exit(ok === C.length ? 0 : 1);
})();
