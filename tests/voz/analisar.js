'use strict';
/* Agrupa as falhas do gerador por causa: node tests/voz/analisar.js <língua> <nível 0|1|2> [quantidade] [conjunto]
   Com um conjunto (afinar, regressao), agrupa as falhas desse conjunto. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const { gerar } = require('./gerador.js'), { avaliar, canon } = require('./avaliar.js');
const ROOT = path.join(__dirname, '..', '..', 'web-beta');
(async () => {
  const [lang, lv0, n0, set] = process.argv.slice(2), lv = +lv0 || 0, n = +n0 || 2000;
  const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(ROOT, p), (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': /\.js$/.test(p) ? 'text/javascript' : /\.css$/.test(p) ? 'text/css' : 'text/html' }); s.end(b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(), p = await (await b.newContext({ timezoneId: Intl.DateTimeFormat().resolvedOptions().timeZone })).newPage();
  p.on('pageerror', e => console.log('erro:', e.message));
  await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
  await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForTimeout(300);
  await p.evaluate(() => { setS({ name: 'Bebé', dob: new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), meds: [{ id: 'm1', name: 'Vitamina D', at: '09:00' }] }, true); });
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const items = set ? require('./conjuntos/' + set + '.js').filter(r => r[0] === lang).map(r => ({ text: r[1], exp: r[2], now: d0.getTime() + (r[3] != null ? r[3] : 900) * 60e3 })) : gerar(lang, n, 2026).map(f => ({ text: f.nivel[lv], exp: f.exp, now: d0.getTime() + f.tod * 60e3 }));
  const res = await p.evaluate(items => items.map(it => { try { if (lgRoute(it.text) !== 'log') return { recs: [], asks: [], err: 'vai para o assistente' }; return lgPlan(it.text, it.now, { sleep: it.exp.some(e => e.t === 'woke') ? { ts: it.now - 30 * 3600e3 } : null }); } catch (e) { return { recs: [], asks: [], err: e.message }; } }), items);
  // LIST=1: every failing phrase once, instead of the groups; LIST=perdidos: only those with records lost or added; LIST=sobra: only those with a "Não percebi" part that hides no record; LIST=sem: wrong with no question
  if (process.env.LIST) { res.forEach((pl, i) => { const a = avaliar(items[i].exp, pl, items[i].now); if (a.perfect || process.env.LIST === 'perdidos' && !a.lost && !a.extra || process.env.LIST === 'sobra' && !a.unkSpare || process.env.LIST === 'horas' && !a.timeBad || process.env.LIST === 'inv' && !a.invented.length || process.env.LIST === 'sem' && ((pl.asks || []).length || a.unk)) return; console.log('«' + items[i].text + '»\n   esp ' + JSON.stringify(items[i].exp) + '\n   obt ' + JSON.stringify(pl.recs.map(canon).map(({ ts, end, ...o }) => ({ ...o, h: new Date(ts).toTimeString().slice(0, 5) }))) + (pl.err ? '\n   ' + pl.err : '') + '\n   ' + a.errs.join('; ')); }); await b.close(); srv.close(); return; }
  const groups = {};
  res.forEach((pl, i) => { const a = avaliar(items[i].exp, pl, items[i].now); if (a.perfect) return; const keys = new Set([...(pl.err ? [pl.err] : []), ...a.errs.map(e => e.replace(/\d+(\.\d+)?/g, '#').replace(/: .*$/, '').replace(/#+:#+/g, '')), ...a.invented.map(x => 'inventado ' + x.replace(/=.*/, ''))]); for (const k of keys) (groups[k] = groups[k] || []).push(i); });
  const top = Object.entries(groups).sort((a, b) => b[1].length - a[1].length).slice(0, +process.env.TOP || 14);
  for (const [k, ids] of top) {
    console.log(`\n${ids.length}× ${k}`);
    for (const i of ids.slice(0, +process.env.EX || 2)) { const a = avaliar(items[i].exp, res[i], items[i].now); console.log('   «' + items[i].text + '»\n     esp ' + JSON.stringify(items[i].exp) + '\n     obt ' + JSON.stringify(res[i].recs.map(canon).map(({ ts, end, ...o }) => ({ ...o, h: new Date(ts).toTimeString().slice(0, 5) }))) + '\n     ' + a.errs.join('; ')); }
  }
  await b.close(); srv.close();
})();
