'use strict';
/* A demonstração tem dois meses de dados fictícios, com todos os tipos de registo, sem sobreposições, e nunca toca nos dados do telemóvel.
   node tests/assistente/demonstracao.test.js <endereço da app> */
const { chromium } = require('playwright');
(async () => {
  const url = (process.argv[2] || 'http://127.0.0.1:8080/').replace(/\/?$/, '/'), b = await chromium.launch(); let ok = 0, all = 0;
  const t = (n, v, x) => { all++; if (v) ok++; else console.log(`  ✗ ${n} · ${JSON.stringify(x)}`); };
  // 25/12 (two months across the change of the hour), just after midnight, and a day of March
  for (const at of ['2026-12-25T18:30:00Z', '2026-12-26T00:05:00Z', '2027-04-02T11:00:00Z']) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(), err = [];
    p.on('pageerror', e => err.push(e.message)); await p.clock.setFixedTime(new Date(at));
    await p.route(r => !r.href.startsWith(url), r => r.abort());
    await p.goto(url); await p.waitForFunction(() => typeof recs !== 'undefined' && document.querySelector('#view').children.length > 0);
    const mine = () => p.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('btd:') && /:b:/.test(k)).sort().map(k => k + localStorage.getItem(k)).join('|'));
    const before = await mine(); await p.goto(url + '?demo=1'); await p.waitForFunction(() => typeof recs !== 'undefined' && [...recs.values()].some(r => r.k === 'feed'));
    const st = () => p.evaluate(() => {
      const n = {}, now = Date.now(), v = [...recs.values()]; for (const r of v) n[r.k] = (n[r.k] || 0) + 1;
      const s = list('sleep').slice().sort((a, b) => a.ts - b.ts), days = new Set(list('feed').map(r => day0(r.ts)));
      return { n: Object.entries(n).sort().join(' '), kinds: KINDS.filter(k => !n[k]), days: days.size, over: s.filter((r, i) => i && r.ts < s[i - 1].end).length, open: s.filter(r => !r.end || r.end <= r.ts).length, future: v.filter(r => r.k !== 'appt' && r.ts > now).length, bad: v.filter(r => !clean({ ...r })).length };
    });
    const a = await st();
    t(at + ' todos os tipos de registo', !a.kinds.length, a); t(at + ' dois meses', a.days >= 60 && a.days <= 62, a); t(at + ' sem sonos sobrepostos ou por acabar', !a.over && !a.open, a);
    t(at + ' nada no futuro nem recusado pela app', !a.future && !a.bad, a);
    await p.reload(); await p.waitForFunction(() => typeof recs !== 'undefined' && [...recs.values()].some(r => r.k === 'feed')); const z = await st(); t(at + ' igual depois de recarregar', z.n === a.n, [a.n, z.n]);
    t(at + ' os dados do telemóvel não mudam', await mine() === before, 0);
    await p.goto(url); await p.waitForFunction(() => typeof recs !== 'undefined'); t(at + ' ao sair não fica nada', await p.evaluate(() => !Object.keys(localStorage).some(k => k.startsWith('btd:')) && !list('feed').length), 0);
    t(at + ' sem erros', !err.length, err); await c.close();
  }
  await b.close(); console.log(`Demonstração com dois meses de dados: ${ok}/${all}`); process.exit(ok === all ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
