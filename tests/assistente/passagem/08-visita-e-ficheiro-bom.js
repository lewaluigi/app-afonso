'use strict';
// (a) onde a visita cola o convite novo; (b) um mês antigo danificado trava os meses sãos seguintes, no telemóvel que passa; (c) entrar por convite com um ficheiro danificado.
const L = require('./lib.js');
(async () => {
  const srv = await L.serve();
  { const w = L.world(), s = L.sample(60); L.putFiles(w, s.repo.values()); const v = await L.phone(srv, w, L.seedLS(s.repo, { viewer: true }), 'V'); await L.idle(v.pg); await v.pg.evaluate(() => document.body.classList.remove('open')); await v.pg.click('#hdr .pill.av').catch(() => { }); await L.sleep(400);
    const seen = await v.pg.evaluate(() => [...document.querySelectorAll('[data-a="viewer"], #view-code, #sy-code')].filter(e => e.offsetParent).length); console.log('(a) campo ou botão visível para a visita colar um convite, depois de tocar no botão do topo: ' + seen); await v.close(); }
  for (const via of ['botão, só com os deste telemóvel', 'convite']) {
    const w = L.world(), s = L.sample(1500), mine = new Map([...s.phone].slice(-60)); L.putFiles(w, s.repo.values()); const f = [...w.files.keys()].sort()[0]; const all = L.repoRecs(w); w.files.set(f, w.files.get(f).slice(0, -40)); const healthy = L.repoRecs(w), want = L.real(L.union(healthy, mine));
    const a = await L.phone(srv, w, L.seedLS(mine), 'A'); await L.idle(a.pg); let sec;
    if (via === 'convite') { const b = await L.phone(srv, w, null, 'B'); await b.pg.evaluate(() => { me = 'Mãe'; LS.set('me', me); return A.famnew(); }); await b.pg.waitForFunction(() => syncCfg); sec = (await L.ls(b.pg, 'sync')).sec; await a.pg.evaluate(s => { cloudJoin.ok = true; return cloudJoin('AF2.' + s, false); }, sec); L.ok(/danificados/.test(await a.pg.textContent('#sheet')), 'por convite, a app diz que há um ficheiro danificado'); await a.pg.click('#sheet [data-v="nogh"]'); await a.pg.waitForFunction(() => localStorage.getItem('bt:cfull') === '1'); console.log('    a app disse: ' + await a.pg.evaluate(() => (document.querySelector('#toast') || {}).textContent)); }
    else { const r = await L.move(a.pg); await a.pg.click('#sheet [data-v="local"]'); await a.pg.waitForSelector('#ghm-done', { timeout: 60e3 }); sec = (await L.ls(a.pg, 'sync')).sec; }
    await L.idle(a.pg); await L.sleep(800); await L.idle(a.pg); const sv = L.famRecs(w, sec), d = L.diff(want, sv); d.lost = d.lost.filter(i => i !== 'settings'); L.ok(!d.lost.length, `(${via}) danificado só ${f} (${L.cnt(all)} no repositório, ${L.cnt(healthy)} em ficheiros sãos, ${L.cnt(mine)} no telemóvel): servidor ${sv.size}/${want.size}, de fora ${d.lost.length} registos de ficheiros sãos; token ainda no telemóvel: ${(await L.tokenIn(a.pg)).length > 0}`); await a.close();
  }
  await L.end(srv);
})().catch(e => { console.log('REBENTOU', e); process.exit(2); });
