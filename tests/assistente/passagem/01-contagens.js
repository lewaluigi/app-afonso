'use strict';
// Contagens antes e depois, id a id e campo a campo: telemóvel, servidor (decifrado aqui) e telemóvel novo que entra com o convite.
const L = require('./lib.js');
(async () => {
  const srv = await L.serve();
  for (const N of (process.argv[2] || '60,1500,6000').split(',').map(Number)) for (const start of ['offline', 'normal']) {
    const w = L.world(), s = L.sample(N); L.putFiles(w, s.repo.values());
    // 'offline': o GitHub só responde quando se carrega no botão, para ser a passagem a juntar os dois lados
    if (start === 'offline') w.fault = i => i.api === 'gh' ? 'antes' : undefined;
    const c = await L.phone(srv, w, L.seedLS(s.phone)); await L.idle(c.pg);
    const want = L.real(L.union(s.repo, s.phone)); w.fault = null; const t = Date.now(), g0 = w.log.length;
    const r = await L.move(c.pg); const secs = ((Date.now() - t) / 1000).toFixed(1); await L.idle(c.pg); await c.pg.waitForTimeout(500);
    const cfg = await L.ls(c.pg, 'sync'); const srvR = L.famRecs(w, cfg.sec);
    console.log(`N=${N} ${start}: antes: repositório ${L.cnt(s.repo)}, telemóvel ${L.cnt(s.phone)}, união ${L.cnt(want)} | depois: servidor ${L.cnt(srvR)}, telemóvel ${L.cnt(await L.disk(c.pg))} em ${secs} s`);
    L.ok(r === 'done', 'passou: ' + r); let d = L.diff(want, srvR); L.ok(d.ok, 'servidor = união: ' + d.txt);
    const dk = await L.disk(c.pg); d = L.diff(want, L.real(dk)); L.ok(d.ok && !dk.dup, 'telemóvel (escrito) = união: ' + d.txt + ', linhas repetidas ' + dk.dup);
    await c.pg.reload(); await c.pg.waitForFunction(() => typeof syncSt !== 'undefined'); await L.idle(c.pg); await c.pg.waitForTimeout(400); d = L.diff(want, L.real(await L.mem(c.pg))); L.ok(d.ok, 'telemóvel depois de reabrir: ' + d.txt);
    L.ok(!(await L.tokenIn(c.pg)).length, 'sem token no telemóvel'); L.ok(w.fams.size === 1, 'famílias no servidor: ' + w.fams.size); L.ok(!w.leak.length, 'nada em claro para o servidor');
    const iC = w.log.findIndex((x, i) => i >= g0 && x.op === 'fam_create'); L.ok(!w.log.slice(iC).some(x => x.api === 'gh'), 'nenhum pedido ao GitHub depois de criar a família');
    const n = await L.phone(srv, w, null, 'N', { hash: '#j=AF2.' + cfg.sec }); await n.pg.click('#sheet [data-a="linkjoin"][data-v="Mãe"]'); await n.pg.waitForFunction(() => syncCfg && localStorage.getItem('bt:cfull') === '1', null, { timeout: 60e3 }); await L.idle(n.pg);
    const nd = await L.disk(n.pg); d = L.diff(want, L.real(nd)); L.ok(d.ok && !nd.dup, `telemóvel novo ${L.cnt(nd)}: ` + d.txt); L.ok(!c.pg.erros.length && !n.pg.erros.length, 'sem erros de JS ' + c.pg.erros.concat(n.pg.erros));
    await c.close(); await n.close();
  }
  await L.end(srv);
})().catch(e => { console.log('REBENTOU', e); process.exit(2); });
