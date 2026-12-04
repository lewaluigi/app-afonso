'use strict';
/* Mostra o que a app percebe de uma ou mais frases: node tests/voz/ver.js <língua> "frase" ["frase"...]
   NOW=12:09 para a hora atual, SONO=0 sem sono a decorrer. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const { canon } = require('./avaliar.js');
const ROOT = path.join(__dirname, '..', '..', 'web-beta');
(async () => {
  const [lang, ...txt] = process.argv.slice(2);
  const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': /\.js$/.test(p) ? 'text/javascript' : /\.css$/.test(p) ? 'text/css' : 'text/html' }); s.end(b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(), p = await (await b.newContext()).newPage();
  p.on('pageerror', e => console.log('erro:', e.message));
  p.on('console', m => { if (/^SPLIT/.test(m.text())) console.log(m.text()); });
  await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForTimeout(300);
  for (const t of txt) {
    const r = await p.evaluate(([t, l, hm, sl, tk]) => { const d = new Date(); if (hm) d.setHours(+hm.split(':')[0], +hm.split(':')[1], 0, 0); const now = +d; return (window.LG_DBG = [], { fixed: vozFix(t, l), cl: lgClauses(lgRepair(vozFix(t, l), lgL()), lgL(), !!tk).map(c => c.map(x => x.w).join(' ')), plan: (x => ({ ...x, words: x.recs.words }))(lgPlan(t, now, { talk: !!tk, ...(sl ? { sleep: { ts: now - 20 * 3600e3 } } : {}) })), dbg: window.LG_DBG, asksF: lgPlan(t, now, { talk: !!tk, ...(sl ? { sleep: { ts: now - 20 * 3600e3 } } : {}) }).asks }); }, [t, lang, process.env.NOW || '', process.env.SONO !== '0', process.env.TALK === '1']);
    if (process.env.CS) console.log("  cs: " + r.plan.recs.map(x => JSON.stringify(x._cs)).join(" ") + " words: " + JSON.stringify(r.plan.words));
    console.log('«' + t + '»\n  corrigido: ' + r.fixed); if (process.env.CL) console.log('  orações: ' + r.cl.join(' | ') + (r.dbg.length ? '\n  palavras de outra ação: ' + r.dbg.join(', ') : ''));
    for (const x of r.plan.recs) { const c = canon(x); console.log('  ' + JSON.stringify({ ...c, ts: new Date(c.ts).toTimeString().slice(0, 5), end: c.end && new Date(c.end).toTimeString().slice(0, 5) }) + (x.text ? '  [' + x.text + ']' : '') + (x._hq ? '  ⚠ hora ' + x._hq.why : '') + (x._hv ? '  ⚠ valor ' + x._hv.f : '')); }
    if (r.plan.asks.length) console.log('  pergunta: ' + r.plan.asks.map(a => a.i + ':' + a.f).join(', '));
    if (process.env.ASK) console.log('  asks: ' + JSON.stringify(r.plan.asks.map(a => ({ ...a, b: a.b && a.b.map(x => x && { t: x.k, ts: new Date(x.ts).toTimeString().slice(0, 5) }) }))));
  }
  await b.close(); srv.close();
})();
