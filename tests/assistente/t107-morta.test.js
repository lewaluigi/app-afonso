'use strict';
/* T-107n8, T-107n12 · A app morta a meio de um cronómetro, e o relógio que não é de fiar. Pedido, pontos 8, 11, 12 e 13.
   morta: o processo do browser inteiro é morto (SIGKILL), sem aviso, e o mesmo perfil abre outra vez.
   meio: a morte cai entre duas escritas do mesmo gesto: o telemóvel fica com as primeiras n e perde as outras, para todos os n.
   relogio, mudanca, meiaNoite: a hora do telemóvel é mandada pelo ensaio; as durações esperadas estão escritas aqui à mão.
   Uso: node tests/assistente/t107-morta.test.js [cena,cena]   APP=<pasta>  VER=1 */
const L = require('./t107/lib.js'), { ok, MIN, H, J, get, chromium } = L, fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const K = ['breast', 'sleep', 'tummy', 'pump', 'bottle', '?'], zz = ms => new Promise(r => setTimeout(r, ms)); let B;
const r107 = (r, q) => { if (!r || !r.ok) throw new Error(`${q} foi recusado: ${J(r)}`); return r.r; };

// ---------- um telemóvel que se mata ----------
let c, p, dir, s; // off: quanto tempo passou enquanto a app esteve morta
const conta = off => { const D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } }; window.__jrp = 0; const T = IDBDatabase.prototype.transaction; IDBDatabase.prototype.transaction = function (s, m, o) { const t = T.call(this, s, m, o); if (m === 'readwrite' && /agora/.test(this.name)) { window.__jrp++; const f = () => { window.__jrp--; }; t.addEventListener('complete', f); t.addEventListener('abort', f); } return t; }; };
const abre = async (off = 0) => { c = await chromium.launchPersistentContext(dir, { serviceWorkers: 'block', viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' }); p = c.pages()[0]; await p.addInitScript(conta, off); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.goto(s.url); await p.waitForFunction(() => typeof SV !== 'undefined' && SV.ready); await p.evaluate(() => SV.ready); };
// (como em salvar2/morta.js: espera-se só por uma escrita que a app já tenha pedido, um segundo no máximo)
const mata = async () => { const t = Date.now(); while (Date.now() - t < 1000 && await Promise.race([p.evaluate(() => window.__jrp).catch(() => 0), zz(1000)]) > 0) await zz(10); for (const x of execSync(`pgrep -f -- ${dir} || true`).toString().trim().split('\n').filter(Boolean)) try { process.kill(+x, 'SIGKILL'); } catch (e) { } await c.close().catch(() => { }); await zz(300); for (const f of ['SingletonLock', 'SingletonCookie', 'SingletonSocket']) fs.rmSync(path.join(dir, f), { force: true }); };
const inicio = async () => { s = s || await L.site(L.APP); dir = fs.mkdtempSync(path.join(os.tmpdir(), 't107m-')); await abre(); await p.evaluate(() => { me = 'Mãe'; LS.set('me', 'Mãe'); LS.set('ver', 9999); LS.set('hideInstall', true); localStorage.setItem('btp:lang', '"pt"'); setS({ name: 'Bebé', dob: '2026-10-05' }, true); put(ev('nappy', { w: true }), true); closeSheet(); }); await zz(7000); }; // (o localStorage leva segundos a chegar ao disco)
const fim = async () => { await c.close().catch(() => { }); fs.rmSync(dir, { recursive: true, force: true }); };
const estado = () => p.evaluate(() => Object.fromEntries(tmList().map(t => [t.id, { kind: t.kind, start: t.start, ms: t.ms, L: t.L, R: t.R, paused: t.paused, now: Date.now() }])));

// ---------- as escritas de um gesto, contadas e cortadas ----------
// depois da n-ésima escrita (localStorage ou diário em IndexedDB) nada mais chega ao telemóvel, como se a app tivesse morrido ali
const corta = n => { window.__w = 0; const vale = () => ++window.__w <= n, S = Storage.prototype, si = S.setItem, ri = S.removeItem, P = IDBObjectStore.prototype, pu = P.put, de = P.delete; S.setItem = function (k, v) { if (this !== localStorage || vale()) return si.call(this, k, v); }; S.removeItem = function (k) { if (this !== localStorage || vale()) return ri.call(this, k); }; P.put = function (...a) { return vale() ? pu.apply(this, a) : this.count(); }; P.delete = function (...a) { return vale() ? de.apply(this, a) : this.count(); }; };
const forma = r => r ? J({ k: r.k, m: r.m, tm: r.tm, ts: r.ts, end: r.end, segs: r.segs, pz: r.pz, lm: r.lm, rm: r.rm, dur: r.dur, ml: r.ml, x: r.x }) : 'nada';

const cenas = {
  async morta() {
    await inicio(); const ini = await p.evaluate(K => { const o = {}; for (const k of K) { const r = tmStart(k, k === 'breast' || k === 'pump' ? { side: 'L' } : {}); if (!r.ok) throw new Error(k + ' recusado: ' + r.why); o[k] = r.r.id; } return o; }, K); const a = await estado(); await mata(); await abre(37 * MIN); let e = await estado();
    for (const k of K) { const x = e[ini[k]]; ok(`T-107n8 ${k}: app morta logo a seguir ao gesto e aberta 37 min depois: continua a contar, desde a mesma hora`, x && x.kind === k && x.start === a[ini[k]].start && Math.abs(x.ms - (x.now - x.start)) < 5 && x.ms >= 37 * MIN, [a[ini[k]], x]); }
    // cada gesto, e a morte logo a seguir
    const g = await p.evaluate(i => { const o = {}, go = (n, r) => { o[n] = r && r.ok ? recs.get(r.r.id) : { recusado: r && r.why }; }; go('trocar de lado', tmSwitch(i.breast)); go('pausa', tmPause(i.tummy)); go('foi 5 min antes', tmShift(i.sleep, -5)); go('terminar', tmStop(i.pump, { ml: 50 })); go('cancelar', tmCancel(i.bottle)); go('identificar', tmIdentify(i['?'], 'bottle')); return JSON.parse(JSON.stringify(o)); }, ini); await mata(); await abre(52 * MIN);
    for (const [n, r] of Object.entries(g)) { const x = r.id && await get(p, r.id); ok(`T-107n8 ${n}, e a app morre logo a seguir: está feito`, x && forma(x) === forma(r), [r, x]); } ok('T-107n8 identificar, e a app morre: o que estava por identificar não aparece outra vez', (await get(p, ini['?'])).x === 1 && g.identificar.ts === a[ini['?']].start, await get(p, ini['?']));
    e = await estado(); ok('T-107n8 os 15 min com a app morta contam no peito e não contam na pausa dos bruços', e[ini.breast].R >= 15 * MIN && e[ini.breast].R < 16 * MIN && e[ini.tummy].paused && e[ini.tummy].ms < 38 * MIN, e);
    ok('T-107n8 não apareceu nem desapareceu nenhum registo', (await L.mem(p)).filter(r => r.u > 0 && r.id !== 'settings').length === 8, (await L.mem(p)).filter(r => r.u > 0).map(r => r.k)); await fim();
  },
  // a mesma morte, no meio do gesto: fica como antes ou como depois, nunca a meio
  async meio() {
    const G = { 'começar peito': [null, () => tmStart('breast', { side: 'L' }).r], 'trocar de lado': ['breast', i => tmSwitch(i).r], 'pausa no peito': ['breast', i => tmPause(i).r], 'pausa nos bruços': ['tummy', i => tmPause(i).r], 'foi 5 min antes': ['sleep', i => tmShift(i, -5).r], 'terminar o peito': ['breast', i => tmStop(i).r], 'terminar tirar leite': ['pump', i => tmStop(i, { ml: 60 }).r], 'terminar o biberão': ['bottle', i => tmStop(i, { ml: 90 }).r], cancelar: ['sleep', i => tmCancel(i).r], identificar: ['?', i => tmIdentify(i, 'breast', { side: 'L' }).r] };
    for (const [nome, [k, f]] of Object.entries(G)) {
      const mal = [], vi = new Set(); let max = 1, n = 0; for (; n <= max && n < 40; n++) {
        const q = await B.tel(null); await B.no(q, () => { setS({ name: 'Bebé', dob: '2026-10-05' }, true); put(ev('nappy', { w: true }), true); }); const id = k && r107(await B.no(q, k => tmStart(k, { side: 'L' }), k), 'começar').id, antes = id && await get(q, id); B.passa(9 * MIN);
        await q.evaluate(() => new Promise(k => setTimeout(k, 60))); await q.evaluate(corta, n); const r = await B.no(q, f, id); if (!r) throw new Error(nome + ' foi recusado'); const depois = await get(q, id || r.id); await q.waitForTimeout(120); max = Math.max(max, await q.evaluate(() => window.__w)); await B.reabre(q); const x = await get(q, id || r.id), nv = id && r.id !== id ? await get(q, r.id) : null;
        const fx = forma(x); vi.add(fx === forma(antes) ? 'antes' : 'depois'); if (fx !== forma(antes) && fx !== forma(depois)) mal.push([n, x]); if (nome === 'identificar' && (!nv && x.x || nv && (nv.ts !== antes.ts || !nv.segs))) mal.push([n, 'perdeu-se', x, nv]); if ((await L.mem(q)).filter(r => r.k === 'nappy').length !== 1) mal.push([n, 'a fralda']); if (q.errs.length) mal.push([n, q.errs]); await q.context().close();
      }
      ok(`T-107n8 ${nome}, com a app a morrer depois de 0 a ${n - 1} escritas: fica como estava ou como ficou, nunca a meio, e nada se perde`, !mal.length && vi.has('antes') && vi.has('depois'), [mal.slice(0, 3), [...vi]]);
    }
  },
  // T-107n12: o relógio mudado à mão
  async relogio() {
    const q = await B.tel(null); await B.no(q, () => setS({ name: 'Bebé', dob: '2026-10-05' }, true)); const V0 = B.V = Math.ceil(B.V / MIN) * MIN, id = {}; for (const k of K) id[k] = r107(await B.no(q, k => tmStart(k, { side: 'L' }), k), 'começar ' + k).id;
    B.V = V0 + 10 * MIN; r107(await B.no(q, i => tmPause(i), id.bottle), 'pausa'); const antes = Object.fromEntries(await Promise.all(K.map(async k => [k, await get(q, id[k])])));
    B.V = V0 - 40 * MIN; const v = await B.no(q, () => tmList().map(t => [t.kind, t.ms, t.L, t.R, t.long])), tx = await B.hoje(q); ok('T-107n12 relógio 50 min para trás: nenhum tempo é negativo', v.length === 6 && v.every(x => x.slice(1, 4).every(y => !(y < 0))), v); ok('T-107n12 relógio para trás: no ecrã também não', !/[-−]\d+(:|m|h)/.test(tx) && !/NaN|undefined/.test(tx), tx.slice(0, 400));
    const t = await B.no(q, id => [tmStop(id.breast), tmStop(id.sleep), tmStop(id.tummy), tmStop(id.pump), tmStop(id.bottle, { ml: 90 }), tmSwitch(id.breast), tmPause(id.tummy), tmResume(id.bottle)].map(r => [r.ok, r.why]), id); const ag = Object.fromEntries(await Promise.all(K.map(async k => [k, await get(q, id[k])])));
    ok('T-107n12 relógio para trás: terminar é recusado, com o motivo, e nada se grava', t.slice(0, 5).every(x => !x[0] && x[1] === 'when') && K.every(k => ag[k].ts === antes[k].ts && !ag[k].end), [t, ag.sleep]); ok('T-107n12 relógio para trás: trocar, pausa e continuar nunca deixam um troço ao contrário', K.every(k => [...(ag[k].segs || []), ...(ag[k].pz || [])].every(g => g.b == null || g.b >= g.a)), [t.slice(5), ag]);
    // as horas voltam ao certo
    B.V = V0 + 20 * MIN; for (const k of ['breast', 'tummy', 'bottle']) if (forma(ag[k]) !== forma(antes[k])) await B.no(q, r => put({ ...r }, true), antes[k]); const w = await B.no(q, () => Object.fromEntries(tmList().map(t => [t.kind, t.ms / 6e4]))); ok('T-107n12 relógio outra vez certo: 20 min em todos, e 10 no biberão em pausa', K.every(k => w[k] === (k === 'bottle' ? 10 : 20)), w);
    // para a frente: um mês. Nada se fecha sozinho, e a app sabe que está esquecido
    B.V = V0 + 30 * 24 * H; await B.reabre(q); await B.hoje(q); const z = await B.no(q, () => tmList().map(t => [t.kind, t.start, t.long])); ok('T-107n12 relógio um mês para a frente: nada se fecha nem muda sozinho, e a app sabe que é tempo a mais', z.length === 6 && z.every(x => x[1] === V0 && x[2] === true), z);
    B.V = V0 + 20 * MIN; await B.reabre(q); const y = await B.no(q, id => { const r = tmStop(id); return r.ok && [r.r.ts, r.r.end]; }, id.sleep); ok('T-107n12 e de volta ao certo, o sono termina com 20 min', y && y[0] === V0 && y[1] === V0 + 20 * MIN, y);
    const f = await B.no(q, id => [tmStop(id, { at: Date.now() + 6e4 }), tmSetStart(id, Date.now() + 6e4), tmShift(id, 600)].map(r => [r.ok, r.why]), id.tummy); ok('T-107n12 nem fim nem início no futuro', J(f) === J([[false, 'when'], [false, 'order'], [false, 'order']]), f); ok('sem erros na página', !q.errs.length, q.errs); await q.context().close();
  },
  // T-107n12: as noites em que a hora muda, em Lisboa. Outubro: as 02:00 passam a 01:00. Março: a 01:00 passa a 02:00
  async mudanca() {
    for (const [nome, ini, fim, h] of [['outubro', [2026, 9, 25, 0, 30], [2026, 9, 25, 3, 0], 3.5], ['março', [2027, 2, 28, 0, 30], [2027, 2, 28, 3, 0], 1.5]]) {
      const a = new Date(...ini).getTime(), b = new Date(...fim).getTime(); B.V = a; const q = await B.tel(null); await B.no(q, () => setS({ name: 'Bebé', dob: '2026-10-05' }, true)); const id = {}; for (const k of ['sleep', 'pump', 'tummy']) id[k] = r107(await B.no(q, k => tmStart(k, { side: 'L' }), k), 'começar').id;
      B.V = a + 20 * MIN; r107(await B.no(q, i => tmPause(i), id.tummy), 'pausa'); B.V = b - 10 * MIN; r107(await B.no(q, i => tmResume(i), id.tummy), 'continuar'); B.V = b; const v = await B.no(q, () => Object.fromEntries(tmList().map(t => [t.kind, t.ms / 36e5]))); ok(`T-107n12 mudança da hora de ${nome}: das 00:30 às 03:00 são ${h} h a contar, e 30 min nos bruços com pausa`, v.sleep === h && v.pump === h && Math.abs(v.tummy - .5) < 1e-9, v);
      const f = await B.no(q, id => { const t = [tmStop(id.sleep), tmStop(id.pump), tmStop(id.tummy)], d = dayStats(day0(Date.now())); tab = 'hist'; hsub = 'day'; viewDay = day0(Date.now()); render(true); return { ok: t.every(x => x.ok), sono: d.sleep / 36e5, brucos: d.tummy / 6e4, dur: recs.get(id.pump).dur, tx: describe(recs.get(id.sleep))[0] }; }, id); ok(`T-107n12 ${nome}: no diário também`, f.ok && f.sono === h && f.brucos === 30 && f.dur === h * 60 && f.tx.includes(h === 3.5 ? '3h 30m' : '1h 30m'), f); ok('sem erros na página', !q.errs.length, q.errs); await q.context().close();
    }
  },
  async meiaNoite() {
    const m = new Date(2026, 11, 22).getTime(); B.V = m - 10 * MIN; const q = await B.tel(null); await B.no(q, () => setS({ name: 'Bebé', dob: '2026-10-05' }, true)); const id = {}; for (const k of ['breast', 'sleep', 'tummy', 'bottle']) id[k] = r107(await B.no(q, k => tmStart(k, { side: 'L' }), k), 'começar').id;
    B.V = m - 5 * MIN; for (const k of ['breast', 'tummy', 'bottle']) r107(await B.no(q, i => tmPause(i), id[k]), 'pausa'); B.V = m + 5 * MIN; await B.reabre(q); for (const k of ['breast', 'tummy', 'bottle']) r107(await B.no(q, i => tmResume(i), id[k]), 'continuar'); B.V = m + 10 * MIN; const v = await B.no(q, () => Object.fromEntries(tmList().map(t => [t.kind, t.ms / 6e4]))); ok('T-107n12 das 23:50 às 00:10, com pausa das 23:55 às 00:05: 10 min, e 20 no sono', v.breast === 10 && v.tummy === 10 && v.bottle === 10 && v.sleep === 20, v);
    const tx = await B.hoje(q); ok('T-107n12 depois da meia-noite, o ecrã Hoje continua a mostrar os que começaram ontem', /peito|mamar/i.test(tx) && /dormir|sono/i.test(tx) && /bruços/i.test(tx) && /biberão/i.test(tx), tx.slice(0, 500));
    const f = await B.no(q, id => { const t = [tmStop(id.breast), tmStop(id.sleep), tmStop(id.tummy), tmStop(id.bottle, { ml: 100 })], h = dayStats(day0(Date.now())), o = dayStats(day0(Date.now() - 36e5)), r = recs.get(id.breast); return { ok: t.every(x => x.ok), lm: r.lm, ontem: [o.breast, o.ml, o.sleep / 6e4, o.tummy / 6e4], hoje: [h.breast, h.ml, h.sleep / 6e4, h.tummy / 6e4] }; }, id); ok('T-107n12 a refeição e o biberão são do dia em que começaram; sono e bruços repartem-se pelos dois dias, sem a pausa', f.ok && f.lm === 10 && J(f.ontem) === '[1,100,10,5]' && J(f.hoje) === '[0,0,10,5]', f); ok('sem erros na página', !q.errs.length, q.errs); await q.context().close();
  }
};
L.corre(cenas, async () => ({ b: (B = new L.Banco(await chromium.launch())).b }));
