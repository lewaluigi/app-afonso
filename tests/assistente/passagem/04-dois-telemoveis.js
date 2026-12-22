'use strict';
// Dois telemóveis no mesmo repositório: um depois do outro, ao mesmo tempo, com o GitHub em baixo quando o segundo entra; ficheiro danificado; dois bebés.
const L = require('./lib.js'), only = process.argv[2] ? process.argv[2].split(',') : null, T = {};
const join = async (c, sec, espera = true) => { await c.pg.evaluate(s => { document.body.classList.remove('open'); document.querySelectorAll('#ensaio').forEach(x => x.remove()); const e = document.createElement('input'); e.id = 'sy-code'; e.className = 'ens'; e.value = s; document.body.prepend(e); A.usecode(); }, 'AF2.' + sec); await c.pg.click('[data-a="joinok"]'); if (!espera) return c.pg.waitForTimeout(4000); await c.pg.waitForFunction(() => syncCfg && syncCfg.cloud && localStorage.getItem('bt:cfull') === '1', null, { timeout: 60e3 }); await c.pg.evaluate(() => document.querySelectorAll('.ens').forEach(x => x.remove())); await L.idle(c.pg); await c.pg.waitForTimeout(600); await L.idle(c.pg); };
const sync = async pg => { await L.idle(pg); await pg.evaluate(() => syncNow()); await L.idle(pg); };
const two = async (srv, w) => { const s = L.sample(300); L.putFiles(w, s.repo.values()); const a = await L.phone(srv, w, L.seedLS(s.phone), 'A'); await L.idle(a.pg); const b = await L.phone(srv, w, L.seedLS(new Map(), { me: 'Mãe' }), 'B'); await L.idle(b.pg); await sync(a.pg); await sync(b.pg); return { a, b, s }; };
const all3 = async (w, sec, want, a, b, t) => { for (const [n, m] of [['servidor', L.famRecs(w, sec)], ['A', L.real(await L.disk(a.pg))], ['B', L.real(await L.disk(b.pg))]]) { const d = L.diff(want, m); L.ok(d.ok, `${t}: ${n} ${m.size}/${want.size}: ${d.txt}`); } };

T.depois = async srv => { // B tem emendas e registos por enviar quando entra
  const w = L.world(), { a, b } = await two(srv, w); await L.move(a.pg); await L.idle(a.pg); const sec = (await L.ls(a.pg, 'sync')).sec;
  await b.pg.evaluate(() => { A.nappy({ v: 'w' }); const l = [...recs.values()].filter(r => r.k === 'feed' && !r.x); put({ ...l[0], x: 1 }, true); put({ ...l[1], note: 'emenda no B' }, true); });
  await a.pg.evaluate(() => { A.nappy({ v: 'd' }); const l = [...recs.values()].filter(r => r.k === 'feed' && !r.x); put({ ...l[2], note: 'emenda no A' }, true); }); await sync(a.pg); await sync(b.pg);
  const want = L.real(L.union(await L.disk(a.pg), await L.disk(b.pg))); await join(b, sec); await sync(a.pg); await all3(w, sec, want, a, b, 'um depois do outro'); L.ok(!(await L.tokenIn(b.pg)).length, 'B sem token'); await a.close(); await b.close();
};
T.perfil = async srv => { // as definições emendadas no B (mais recentes) antes de entrar na família do mesmo bebé
  for (const enviado of [false, true]) { const w = L.world(), { a, b } = await two(srv, w); await L.move(a.pg); await L.idle(a.pg); const sec = (await L.ls(a.pg, 'sync')).sec;
    if (!enviado) w.fault = i => i.api === 'gh' && i.op.startsWith('PUT') ? 'antes' : undefined;
    await b.pg.evaluate(() => setS({ meds: [...S().meds, { id: 'ferro', name: 'Ferro', everyH: 12, at: '08:00', on: true }], carers: ['Avó', 'Ama'], gapH: 2 })); await sync(b.pg);
    const want = L.real(L.union(await L.disk(a.pg), await L.disk(b.pg))); await join(b, sec); await sync(a.pg); await all3(w, sec, want, a, b, `definições mais recentes no B (${enviado ? 'já no GitHub' : 'por enviar'})`); await a.close(); await b.close(); }
};
T.outrobebe = async srv => { // a família é de outro bebé (nenhum registo em comum): o perfil é o da família, mesmo que o do telemóvel seja mais recente
  const w = L.world(), s = L.sample(60); L.putFiles(w, s.repo.values()); const a = await L.phone(srv, w, null, 'A'); await a.pg.evaluate(() => { me = 'Mãe'; LS.set('me', me); setS({ name: 'Rui', dob: '2026-01-02', gapH: 4 }, true); return A.famnew(); }); await a.pg.waitForFunction(() => syncCfg); await L.idle(a.pg); const sec = (await L.ls(a.pg, 'sync')).sec;
  const b = await L.phone(srv, w, L.seedLS(s.phone), 'B'); await L.idle(b.pg); await b.pg.evaluate(() => setS({ gapH: 2 })); await sync(b.pg); await join(b, sec); await sync(a.pg);
  for (const [n, x] of [['A', a], ['B', b]]) { const p = await x.pg.evaluate(() => [S().name, S().dob, S().gapH].join()); L.ok(p === 'Rui,2026-01-02,4', `família de outro bebé: o perfil do ${n} é o da família: ${p}`); } await a.close(); await b.close();
};
T.aomesmotempo = async srv => {
  const w = L.world(), { a, b } = await two(srv, w); await b.pg.evaluate(() => { A.nappy({ v: 'w' }); }); await a.pg.evaluate(() => { A.nappy({ v: 'd' }); });
  const r = await Promise.all([L.move(a.pg), L.move(b.pg)]); await L.idle(a.pg); await L.idle(b.pg); L.ok(r.filter(x => /outro/.test(JSON.stringify(x))).length === 1 && w.fams.size === 1, 'ao mesmo tempo: um passa e o outro é avisado');
  for (const [t, x] of [[a, r[0]], [b, r[1]]]) if (/outro/.test(JSON.stringify(x))) { await t.pg.click('#sheet [data-v$="mine"]'); await t.pg.waitForSelector('#ghm-done', { timeout: 60e3 }); await L.idle(t.pg); } // insiste, e fica na outra família: o resto do ensaio junta as duas
  console.log('   resultados', r, 'famílias', w.fams.size); const want = L.real(L.union(await L.disk(a.pg), await L.disk(b.pg))), sec = (await L.ls(a.pg, 'sync')).sec;
  await b.pg.evaluate(() => { document.body.classList.remove('open'); A.unsync(); }); await join(b, sec); await sync(a.pg); await all3(w, sec, want, a, b, 'ao mesmo tempo, B desliga e entra na do A'); console.log('   famílias que ficam no servidor: ' + w.fams.size); await a.close(); await b.close();
};
T.githubembaixo = async srv => { // um terceiro telemóvel enviou registos para o GitHub depois de o A passar; o B entra com o GitHub em baixo
  const w = L.world(), { a, b } = await two(srv, w); await L.move(a.pg); await L.idle(a.pg); const sec = (await L.ls(a.pg, 'sync')).sec; const rp = L.repoRecs(w), x = [5000, 5001, 5002].map(i => ({ ...L.rec(1, Date.now()), id: 'zz' + i })).map((r, i) => ({ ...r, id: L.mkid(L.T0 + i, 9000 + i) })); x.forEach(r => rp.set(r.id, r)); w.files.clear(); L.putFiles(w, rp.values());
  w.fault = i => i.api === 'gh' ? 'antes' : undefined; const want = L.real(L.union(await L.disk(b.pg), rp, await L.disk(a.pg))); await b.pg.evaluate(() => { globalThis.ts_ = []; const t = toast; new MutationObserver(() => ts_.push(document.querySelector('#toast') ? document.querySelector('#toast').textContent : '')).observe(document.body, { subtree: true, childList: true, characterData: true }); }); await join(b, sec, false);
  const says = await b.pg.evaluate(() => [...new Set(ts_)].filter(Boolean).join(' / ') + ' | folha: ' + (document.body.classList.contains('open') ? document.querySelector('#sheet').textContent : 'nenhuma')); const tk = (await L.tokenIn(b.pg)).length;
  console.log('   o que a app disse:', says.slice(0, 200)); L.ok(/Não foi possível ler o repositório/.test(says) && tk && !(await L.ls(b.pg, 'sync')).cloud, 'GitHub em baixo ao entrar: a app avisa e nada muda');
  w.fault = null; await b.pg.click('#sheet [data-a="joinok"]:not([data-v])'); await b.pg.waitForFunction(() => syncCfg && syncCfg.cloud && localStorage.getItem('bt:cfull') === '1', null, { timeout: 60e3 }); await L.idle(b.pg); await b.pg.waitForTimeout(600); await L.idle(b.pg); const d = L.diff(want, L.real(await L.disk(b.pg))); L.ok(d.ok && !(await L.tokenIn(b.pg)).length, `GitHub de volta, «Tentar de novo»: ${d.txt}; sem token`); await a.close(); await b.close();
};
T.danificado = async srv => {
  for (const [nome, txt] of [['cortado a meio', t => t.slice(0, t.length / 2)], ['vazio', () => ''], ['objeto em vez de lista', () => '{}'], ['uma linha estragada', t => { const a = JSON.parse(t); a[3] = { id: a[3].id, k: 'nappy' }; a.push(null, 5, 'x', { id: '../x', k: 'feed' }); return JSON.stringify(a); }]]) {
    const w = L.world(), s = L.sample(300); L.putFiles(w, s.repo.values()); const f = [...w.files.keys()].sort().find(k => /2026-/.test(k)), good = L.real(L.repoRecs(w)); w.files.set(f, txt(w.files.get(f))); const healthy = L.real(L.repoRecs(w)), all = L.real(L.union(healthy, s.phone));
    for (const id of [...all.keys()]) if (!all.get(id).ts && all.get(id).k !== 'settings' && all.get(id).k !== 'q') all.delete(id);
    const a = await L.phone(srv, w, L.seedLS(s.phone)); await L.idle(a.pg); const r = await L.move(a.pg); console.log(`   ${nome} (${f}): ${r}; diz: ${(await a.pg.textContent('#sheet')).slice(34, 190)}`);
    if (r === 'gh') { await a.pg.click('#sheet [data-v="local"]'); const r2 = await a.pg.waitForFunction(() => document.querySelector('#ghm-done') ? 'done' : /Não foi possível passar/.test(document.querySelector('#sheet').textContent) ? 'fail' : false, null, { timeout: 60e3 }).then(h => h.jsonValue()); await L.idle(a.pg); const sv = L.famRecs(w, (await L.ls(a.pg, 'sync')).sec || ''); L.ok(r2 === 'done', nome + ': só com os deste telemóvel: ' + r2); const d = L.diff(all, sv); L.ok(L.diff(L.real(s.phone), sv).lost.length === 0, nome + ': nenhum registo do telemóvel falta'); L.ok(d.ok, `${nome}: com os dos ficheiros sãos do repositório, ${sv.size}/${all.size}: ${d.txt}`); }
    else { await L.idle(a.pg); const d = L.diff(all, L.famRecs(w, (await L.ls(a.pg, 'sync')).sec)); L.ok(d.ok, `${nome}: ${d.txt}`); }
    await a.close();
  }
};
T.doisbebes = async srv => {
  const w = L.world(), s = L.sample(300), s2 = L.sample(90), t = new Map([...s2.phone].map(([k, r]) => [k, k === 'settings' ? { ...r, name: 'Bebé Dois' } : r])); L.putFiles(w, s.repo.values());
  // o segundo bebé também usa GitHub (outro repositório); o imitador só tem um, por isso o segundo fica sem rede para o GitHub
  const seed = { ...L.seedLS(s.phone), ...L.seedLS(t, { pre: 'bt2:' }), 'btp:list': ['', '2'], 'btp:cur': 0 }; delete seed['btp:cur']; seed['bt2:sync'] = { repo: 'pessoa/outro', token: L.TOKEN };
  const a = await L.phone(srv, w, seed); await L.idle(a.pg); const b0 = L.canon(await a.pg.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('bt2:')).map(k => [k, localStorage.getItem(k)]))));
  const want = L.real(L.union(s.repo, s.phone)), r = await L.move(a.pg); await L.idle(a.pg); const f1 = await L.ls(a.pg, 'sync'); let d = L.diff(want, L.famRecs(w, f1.sec)); L.ok(r === 'done' && d.ok, `bebé 1: ${d.txt}`);
  const b1 = L.canon(await a.pg.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => k.startsWith('bt2:')).map(k => [k, localStorage.getItem(k)])))); L.ok(b0 === b1, 'bebé 2: nada mexido, byte a byte');
  w.files.clear(); await a.pg.evaluate(() => { localStorage.setItem('btp:cur', '2'); location.reload(); }); await a.pg.waitForTimeout(1500); await a.pg.waitForFunction(() => typeof syncSt !== 'undefined' && PROFILE === '2'); await L.idle(a.pg); const one = L.real(await L.disk(a.pg)); w.files.clear();
  const r2 = await L.move(a.pg); await L.idle(a.pg); const f2 = await L.ls(a.pg, 'sync', 'bt2:'); d = L.diff(L.real(t), L.famRecs(w, f2.sec)); L.ok(r2 === 'done' && d.ok, `bebé 2: ${d.txt}`); L.ok(f1.fam !== f2.fam && w.fams.size === 2, 'duas famílias diferentes'); d = L.diff(want, L.famRecs(w, f1.sec)); L.ok(d.ok, 'família do bebé 1 igual: ' + d.txt); L.ok(L.diff(want, L.real(await L.disk(a.pg, 'bt:'))).ok, 'bebé 1 no telemóvel igual'); L.ok(!(await L.tokenIn(a.pg)).length, 'sem token'); await a.close();
};
(async () => { const srv = await L.serve(); for (const k in T) if (!only || only.includes(k)) { console.log('== ' + k); try { await T[k](srv); } catch (e) { L.ok(false, k + ' rebentou: ' + e.message.slice(0, 400)); } } await L.end(srv); })();
