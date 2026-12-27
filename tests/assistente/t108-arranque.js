'use strict';
/* T-108-36 · A abertura com dois meses de registos: a 108 no máximo 10% mais lenta do que a 107. As versões abrem à vez, na mesma máquina e no mesmo navegador.
   ecrã: do pedido da página até os registos se verem em Hoje. código: o tempo de JavaScript até aí. Sem relógio falso, que também falsificava performance.now.
   Uso: node tests/assistente/t108-arranque.js [--base]     N=25 (voltas)  RATE=4 (processador mais lento)  APP=<pasta da 108>
   --base: a 107 contra ela própria, para saber quanto a medida oscila sem nada ter mudado. Sai com 1 se a mediana do ecrã ou do código passar os 10%. */
const L = require('./t108/lib.js'), D = require('./desenho/lib.js'), N = +process.env.N || 25, RATE = +process.env.RATE || 4, BASE = process.argv.includes('--base'), LIMITE = 1.10;
const quarto = a => [...a].sort((x, y) => x - y)[a.length >> 2]; // (numa máquina cheia, o quarto mais rápido oscila menos do que a mediana; só para ler o resultado, o limite é da mediana)
const med = a => { a = [...a].sort((x, y) => x - y); const i = a.length >> 1; return a.length % 2 ? a[i] : (a[i - 1] + a[i]) / 2; };
(async () => {
  const B = await L.chromium.launch(), V = [['107', L.versao(107)], BASE ? ['107 outra vez', L.versao(107)] : ['108', L.APP]], P = {}, O = {}, H = new Date(); H.setSeconds(0, 0);
  for (const [n, d] of V) {
    const s = await L.site(d), x = await B.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await x.newPage(); await x.route(u => u.hostname !== '127.0.0.1', r => r.abort()); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(() => { if (localStorage.getItem('bt:me')) return; for (const [k, v] of [['me', 'Mãe'], ['ver', 9999], ['lang', 'pt'], ['country', 'PT'], ['hideInstall', true]]) localStorage.setItem('bt:' + k, JSON.stringify(v)); });
    await p.goto(s.url); await p.waitForFunction(() => typeof put === 'function' && typeof SV !== 'undefined' && SV.ready);
    await p.evaluate(R => { setS({ name: 'Bebé', dob: '2026-09-15' }, true); let i = 0; for (const r of R) put({ ...r, id: 'm' + String(i++).padStart(11, '0') }, true); render(true); }, D.days(60, H.toISOString().slice(0, 19))); await p.evaluate(() => SV.ready);
    await p.addInitScript(() => { const M = window.__m = {}; new MutationObserver((l, ob) => { const v = document.querySelector('#view'); if (v && v.children.length && /há |ago/.test(v.textContent)) { M.t = performance.now(); ob.disconnect(); } }).observe(document, { childList: true, subtree: true }); });
    const c = await x.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: RATE }); await c.send('Performance.enable'); P[n] = [p, c]; O[n] = { ecra: [], codigo: [] };
  }
  const q = V.map(v => v[0]); console.log(`# abertura com dois meses de registos · ${q.join(' contra ')} · ${N} voltas à vez, mais 3 de aquecimento · processador ${RATE}x mais lento`);
  for (let i = 0; i < N + 3; i++) for (const n of i % 2 ? [...q].reverse() : q) {
    const [p, c] = P[n]; await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__m && __m.t, null, { timeout: 30000, polling: 50 }); const t = await p.evaluate(() => ({ t: __m.t, n: recs.size })), m = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
    if (!i) console.log(`${n}: ${t.n} registos`); if (i > 2) { O[n].ecra.push(t.t); O[n].codigo.push(m.ScriptDuration * 1000); } await p.evaluate(() => new Promise(k => requestIdleCallback(k, { timeout: 5000 }))); // o que a app faz depois de abrir não conta na volta da outra
  }
  let mal = 0; const [a, b] = q; for (const [k, nome] of [['ecra', 'registos no ecrã'], ['codigo', 'código até aí']]) { const x = med(O[a][k]), y = med(O[b][k]), f = v => `${med(v).toFixed(0)} ms [${Math.min(...v).toFixed(0)}-${Math.max(...v).toFixed(0)}]`, par = med(O[a][k].map((v, i) => O[b][k][i] / v)); if (y > x * LIMITE) mal++; console.log(`${nome} | ${a} ${f(O[a][k])} | ${b} ${f(O[b][k])} | ${((y / x - 1) * 100).toFixed(1)}% | volta a volta ${((par - 1) * 100).toFixed(1)}% | melhor quarto ${((quarto(O[b][k]) / quarto(O[a][k]) - 1) * 100).toFixed(1)}%`); }
  const e = q.flatMap(n => P[n][0].errs); if (e.length) { mal++; console.log('erros: ' + e[0]); } console.log(mal ? 'FALHOU: passou os 10%, ou houve erros' : 'ok: dentro dos 10%'); await B.close(); process.exit(mal ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
