'use strict';
// Uma falha em cada pedido da passagem, de cinco maneiras: não chega, resposta perdida, erro 500, app fechada antes de o
// pedido chegar, app fechada depois de o servidor o cumprir. Depois tenta-se outra vez e compara-se tudo.
const L = require('./lib.js'), MODES = (process.argv[2] || 'antes,perdida,500,fecha-antes,fecha-depois').split(',');
(async () => {
  const srv = await L.serve(), s = L.sample(560), want = L.real(L.union(s.repo, s.phone)), before = L.real(s.phone);
  const run = async (at, mode) => {
    const w = L.world(); L.putFiles(w, s.repo.values()); w.fault = i => i.api === 'gh' ? 'antes' : undefined;
    const c = await L.phone(srv, w, L.seedLS(s.phone)); await L.idle(c.pg); let k = 0, op = '', closed = null, on = true;
    w.fault = i => { if (!on || i.who !== 'A') return; const my = k++; if (at == null || my !== at) return; op = i.op; on = !/fecha/.test(mode);
      if (!/fecha/.test(mode)) return mode; closed = c.pg.close({ runBeforeUnload: false }); return mode === 'fecha-antes' ? 'antes' : 'perdida'; };
    let r; try { r = await L.move(c.pg); } catch (e) { r = 'fechada'; } if (closed) { await closed; await L.sleep(200); r = 'fechada'; } on = false;
    return { w, c, r, op, k };
  };
  const base = await run(null, ''); await L.idle(base.c.pg); const ops = []; { let seen = false; for (const l of base.w.log.slice()) { if (l.op === 'GET /contents/data' && !ops.length) seen = true; if (seen) ops.push(l.op); } } await base.c.close();
  const seq = []; { const lg = base.w.log; let st = lg.length - 1; while (st > 0 && lg[st].op !== 'fam_create') st--; while (st > 0 && lg[st].op !== 'GET /contents/data') st--; for (const l of lg.slice(st)) seq.push(l.op); }
  console.log('pedidos: ' + seq.join(', ')); const P = seq.map((o, i) => i).filter(i => !(seq[i] === 'rec_push' && seq[i - 1] === 'rec_push' && seq[i + 1] === 'rec_push' && i % 4));
  const tab = {};
  for (const mode of MODES) for (const i of P) {
    let { w, c, r, op } = await run(i, mode); const tag = `${mode} no pedido ${i} (${op})`, msg = []; let pg = c.pg;
    if (r === 'fechada') { pg = await c.open(); await L.idle(pg); await pg.waitForTimeout(4600); }
    else await pg.waitForTimeout(300);
    const cfg = await L.ls(pg, 'sync'), dk = L.real(await L.disk(pg)); let stage = r;
    if (cfg && cfg.cloud) stage = 'família'; else { stage = 'GitHub'; if (!cfg || cfg.token !== L.TOKEN) msg.push('perdeu a ligação antiga'); if (w.fams.size) msg.push('ficou ' + w.fams.size + ' família(s) no servidor');
      const lost = [...before].filter(([id, x]) => !dk.get(id) || dk.get(id).u < x.u).length; if (lost) msg.push(lost + ' registos do telemóvel perdidos antes de repetir');
      const r2 = await L.move(pg); if (r2 !== 'done') msg.push('a segunda tentativa deu ' + r2); }
    await L.idle(pg); await pg.waitForTimeout(500); await L.idle(pg); const c2 = await L.ls(pg, 'sync'), sv = c2 && c2.sec ? L.famRecs(w, c2.sec) : new Map(), d1 = L.diff(want, sv), dd = await L.disk(pg), d2 = L.diff(want, L.real(dd));
    if (!d1.ok) msg.push('servidor: ' + d1.txt); if (!d2.ok || dd.dup) msg.push('telemóvel: ' + d2.txt); if (w.fams.size !== 1) msg.push('famílias no fim: ' + w.fams.size); if ((await L.tokenIn(pg)).length) msg.push('o token ficou'); if (w.leak.length) msg.push('dados em claro no servidor'); if (await L.ls(pg, 'ghTry')) msg.push('ghTry ficou');
    L.ok(!msg.length, `${tag}: ${r} -> ${stage}; no fim ${sv.size}/${want.size} no servidor, ${L.real(dd).size}/${want.size} no telemóvel ${msg.join('; ')}`); await c.close();
  }
  await L.end(srv);
})().catch(e => { console.log('REBENTOU', e); process.exit(2); });
