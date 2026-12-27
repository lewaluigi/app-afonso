/* Arranque da 106 e da 107 com dois meses de registos: a mesma página, aberta de novo, em voltas alternadas.
   Uso: V106=<pasta web-beta da 106> node docs/relatorios/107-medidas/arranque.js   N=15 RATE=4 */
const path = require('path'), A = path.join(__dirname, '../../../tests/assistente/'), D = require(A + 'desenho/lib.js'), L = require(A + 't107/lib.js');
const N = +process.env.N || 15, RATE = +process.env.RATE || 4, med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
(async () => {
  const B = await L.chromium.launch(), V = [['106', process.env.V106], ['107', path.join(__dirname, '../../../web-beta')]], P = {}, O = {};
  for (const [n, d] of V) {
    /* sem o relógio dos ensaios, que também falsifica performance.now */
    const s = await L.site(d), x = await B.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await x.newPage(); await x.route(u => u.hostname !== '127.0.0.1', r => r.abort());
    await p.addInitScript(() => { if (localStorage.getItem('bt:me')) return; for (const [k, v] of [['me', 'Mãe'], ['ver', 9999], ['lang', 'pt'], ['country', 'PT'], ['hideInstall', true]]) localStorage.setItem('bt:' + k, JSON.stringify(v)); });
    await p.goto(s.url); await p.waitForFunction(() => typeof put === 'function' && typeof SV !== 'undefined' && SV.ready); const H = new Date(); H.setSeconds(0, 0);
    await p.evaluate(R => { setS({ name: 'Bebé', dob: '2026-09-15' }, true); let i = 0; for (const r of R) put({ ...r, id: 'm' + String(i++).padStart(11, '0') }, true); render(true); }, D.days(60, H.toISOString().slice(0, 19))); await p.waitForTimeout(4000);
    await p.addInitScript(() => { const o = () => performance.now(), M = window.__m = {}; new MutationObserver((l, ob) => { const v = document.querySelector('#view'); if (v && v.children.length && /há |ago/.test(v.textContent)) { M.t = o(); ob.disconnect(); } }).observe(document, { childList: true, subtree: true }); });
    const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: RATE }); await c.send('Performance.enable'); P[n] = [p, c]; O[n] = { ecra: [], codigo: [] };
  }
  for (let i = 0; i < N + 2; i++) for (const n of i % 2 ? ['107', '106'] : ['106', '107']) {
    const [p, c] = P[n]; await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__m && __m.t, null, { timeout: 30000, polling: 50 });
    const t = await p.evaluate(() => ({ t: __m.t, n: recs.size })), m = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])); if (i < 2) { if (!i) console.log(n, 'registos', t.n); continue; } O[n].ecra.push(t.t); O[n].codigo.push(m.ScriptDuration * 1000); await p.waitForTimeout(600);
  }
  for (const k of ['ecra', 'codigo']) { const a = med(O['106'][k]), b = med(O['107'][k]); console.log(k === 'ecra' ? 'registos no ecrã' : 'código até aí', '| 106', a.toFixed(0), 'ms [' + Math.min(...O['106'][k]).toFixed(0) + '-' + Math.max(...O['106'][k]).toFixed(0) + ']', '| 107', b.toFixed(0), 'ms [' + Math.min(...O['107'][k]).toFixed(0) + '-' + Math.max(...O['107'][k]).toFixed(0) + ']', '|', ((b / a - 1) * 100).toFixed(1) + '%'); }
  process.exit();
})();
