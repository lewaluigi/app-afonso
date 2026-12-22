'use strict';
/* Faz tests/emulador/dados-101.json: o armazenamento que a versão 101 verdadeira (tirada da história) deixa num telemóvel,
   com 240 registos inventados. O ensaio do emulador abre-o na versão nova. Uso: node tests/emulador/fazer-dados-101.js */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
(async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'v101-')); require('child_process').execSync(`git archive 6c48a05 web | tar -x -C "${d}"`, { cwd: path.join(__dirname, '../..') });
  const s = http.createServer((q, r) => { let p = q.url.split('?')[0]; if (p === '/') p = '/index.html'; fs.readFile(d + '/web' + p, (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html' }); r.end(x); }); }); await new Promise(k => s.listen(0, k));
  const b = await chromium.launch(), c = await b.newContext({ locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage(); await p.goto('http://127.0.0.1:' + s.address().port); await p.waitForTimeout(500);
  const o = await p.evaluate(() => { if (APP_VER !== 101) throw new Error('não é a 101'); LS.set('me', 'Pai'); setS({ name: 'Emu', dob: '2026-08-01' }, true); const t0 = Date.UTC(2026, 10, 30, 12), F = [{ k: 'feed', m: 'bottle', ml: 120, note: 'ção "aspas"' }, { k: 'nappy', w: 1, d: 1 }, { k: 'sleep' }, { k: 'med', name: 'Vitamina D', dose: '1 gota' }, { k: 'temp', c: 37.2 }, { k: 'note', text: 'linha 1\nlinha 2' }]; for (let i = 0; i < 240; i++) { const ts = t0 - i * 9 * 36e5, r = { id: ts.toString(36).padStart(9, '0') + 'e' + i.toString(36), ts, ...F[i % 6] }; if (r.k === 'sleep') r.end = ts + 36e5; if (i % 30 === 29) r.x = 1; put(r, true); } const l = {}; for (const k of Object.keys(localStorage)) if (k.startsWith('bt:') && /^bt:(b:|buckets|me|ver)/.test(k)) l[k.slice(3)] = localStorage.getItem(k); return l; });
  fs.writeFileSync(path.join(__dirname, 'dados-101.json'), JSON.stringify(o) + '\n'); console.log(Object.keys(o).join(' '), JSON.stringify(o).length); await b.close(); s.close();
})();
