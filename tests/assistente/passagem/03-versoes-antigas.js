'use strict';
// Dados feitos pelas versões antigas (v63, v81, v83, v101): ligam o GitHub elas próprias, dois telemóveis trocam registos, e a 103 abre-os e passa.
const L = require('./lib.js');
const link = async (pg, me) => { await pg.evaluate(me => { me_ = me; globalThis.me_ = me; }, me).catch(() => { }); await pg.evaluate(async ([m, repo, token]) => { me = m; LS.set('me', m); document.body.classList.remove('open'); const e = document.createElement('input'); e.id = 'sy-code'; e.value = 'AF1.' + btoa(JSON.stringify({ repo, token })); document.body.append(e); await A.usecode(); e.remove(); }, [me, L.REPO, L.TOKEN]); await pg.waitForFunction(() => syncCfg && syncCfg.token); await L.idle(pg); };
const sync = async pg => { await L.idle(pg); await pg.evaluate(() => syncNow()); await L.idle(pg); };
(async () => {
  const srv = await L.serve();
  for (const v of (process.argv[2] || 'v63,v81,v83,v101').split(',')) {
    const w = L.world(); srv.root = L.OLD(v);
    const a = await L.phone(srv, w, null, 'A'), b = await L.phone(srv, w, null, 'B'); await link(a.pg, 'Pai'); await link(b.pg, 'Mãe');
    const bulk = Array.from({ length: 1100 }, (_, i) => L.rec(i, 0)).map(r => { delete r.u; return r; });
    // registos feitos pela própria put() da versão antiga, metade em cada telemóvel
    await a.pg.evaluate(l => { const p = persist, t = touch; const bs = new Set(); for (const r of l) { r.u = Date.now(); recs.set(r.id, r); bs.add(bucketOf(r)); } cache = {}; bs.forEach(b => { p(b); t(b); }); for (const r of l.slice(0, 30)) put({ ...recs.get(r.id), note: 'emenda antiga' }, true); }, bulk.slice(0, 600));
    await a.pg.evaluate(() => { setS({ name: 'Bebé Teste', dob: '2026-09-10', carers: ['Avó'] }); A.nappy({ v: 'wd' }); A.breast({ v: 'L' }); put({ ...recs.get('m-00'), done: true, ts: Date.now() }, true); put({ ...recs.get('a-v2m'), done: true, date: Date.now() }, true); put({ id: newId(), k: 'growth', ts: Date.now(), kg: 5.2, cm: 58 }, true); put({ id: newId(), k: 'q', text: 'pergunta antiga' }, true); });
    await sync(a.pg);
    await b.pg.evaluate(l => { const bs = new Set(); for (const r of l) { r.u = Date.now(); recs.set(r.id, r); bs.add(bucketOf(r)); } cache = {}; bs.forEach(b => { persist(b); touch(b); }); }, bulk.slice(600)); await sync(b.pg); await sync(b.pg);
    await b.pg.evaluate(() => { const l = [...recs.values()].filter(r => r.k === 'nappy' && r.u); for (const r of l.slice(0, 25)) put({ ...r, x: 1 }, true); for (const r of l.slice(25, 50)) put({ ...r, col: 'green' }, true); }); await sync(b.pg);
    // sem rede: cada um faz mais, sem enviar
    w.fault = i => i.api === 'gh' ? 'antes' : undefined;
    await a.pg.evaluate(() => { const l = [...recs.values()].filter(r => r.k === 'temp'); for (const r of l.slice(0, 9)) put({ ...r, x: 1 }, true); for (const r of l.slice(9, 20)) put({ ...r, c: 37.4 }, true); A.nappy({ v: 'w' }); }); await L.idle(a.pg);
    const da = await L.disk(a.pg), db = await L.disk(b.pg), rp = L.repoRecs(w), want = L.real(L.union(da, rp)), zero = [...L.union(da, rp).values()].filter(r => !(r.u > 0) && !/^(a|m)-/.test(r.id)).length;
    await a.pg.close(); srv.root = L.NEW; a.pg = await a.open(); await L.idle(a.pg); w.fault = null;
    const m0 = L.real(await L.disk(a.pg)); L.ok(L.diff(L.real(da), m0).ok, `${v}: a 103 abre o que a antiga gravou: ${L.diff(L.real(da), m0).txt}`);
    const r = await L.move(a.pg); await L.idle(a.pg); await a.pg.waitForTimeout(500); const cfg = await L.ls(a.pg, 'sync'), sv = cfg.sec ? L.famRecs(w, cfg.sec) : new Map(), dk = await L.disk(a.pg);
    console.log(`${v}: antes: telemóvel A ${L.cnt(da)}, repositório ${L.cnt(rp)}, união ${L.cnt(want)}, sem data de alteração ${zero} | depois: servidor ${L.cnt(sv)}, telemóvel ${L.cnt(dk)}`);
    L.ok(r === 'done' && L.diff(want, sv).ok, `${v}: passagem ${r}; servidor: ${L.diff(want, sv).txt}`); L.ok(L.diff(want, L.real(dk)).ok && !dk.dup, `${v}: telemóvel: ${L.diff(want, L.real(dk)).txt}`); L.ok(!(await L.tokenIn(a.pg)).length, v + ': sem token'); 
    // o B fica na versão antiga mais um pouco, regista, e só depois passa para a 103 e entra na família
    w.fault = null; await b.pg.evaluate(() => { A.nappy({ v: 'd' }); const r = [...recs.values()].find(r => r.k === 'note' && r.u && !r.x); put({ ...r, text: 'emendada no B' }, true); }); await sync(b.pg);
    const want2 = L.real(L.union(want, await L.disk(b.pg))); await b.pg.close(); b.pg = await b.open(); await L.idle(b.pg);
    await b.pg.evaluate(c => { document.body.classList.remove('open'); const e = document.createElement('input'); e.id = 'sy-code'; e.value = c; document.body.append(e); A.usecode().then(() => e.remove()); }, 'AF2.' + cfg.sec); await b.pg.click('[data-a="joinok"]'); await b.pg.waitForFunction(() => syncCfg.cloud && localStorage.getItem('bt:cfull') === '1', null, { timeout: 60e3 }); await L.idle(b.pg); await b.pg.waitForTimeout(500); await L.idle(b.pg); await a.pg.evaluate(() => syncNow()); await L.idle(a.pg);
    for (const [n, m] of [['servidor', L.famRecs(w, cfg.sec)], ['A', L.real(await L.disk(a.pg))], ['B', L.real(await L.disk(b.pg))]]) L.ok(L.diff(want2, m).ok, `${v}: depois de o B entrar, ${n} ${m.size}/${want2.size}: ${L.diff(want2, m).txt}`);
    L.ok(!(await L.tokenIn(b.pg)).length && !w.leak.length, v + ': B sem token, nada em claro'); await a.close(); await b.close();
  }
  await L.end(srv);
})().catch(e => { console.log('REBENTOU', e); process.exit(2); });
