'use strict';
/* T-107n8, T-107n13 · Atualizar da 104, da 105 e da 106 verdadeiras para a 107, com dois meses de registos inventados e três cronómetros a contar
   (peito, sono e bruços), pelo service worker verdadeiro, e voltar atrás. Nem um registo a menos, a mais ou diferente, e cada cronómetro
   com a mesma hora de início. Depois, os cronómetros novos da 107 sobrevivem à volta atrás e à atualização seguinte.
   Uso: node tests/assistente/t107-atualizar.test.js [104,105,106]   APP=<pasta>  VER=1 */
const L = require('./t107/lib.js'), D = require('./desenho/lib.js'), { ok, MIN, J } = L, NOVA = +/APP_VER = (\d+)/.exec(require('fs').readFileSync(L.APP + '/extras.js', 'utf8'))[1];
const vis = (p, v) => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => v === 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }, v);
const pronta = async p => { await p.waitForFunction(() => document.readyState === 'complete' && typeof put === 'function' && typeof SV !== 'undefined' && SV.ready); await p.evaluate(() => Promise.race([SV.ready, new Promise(k => setTimeout(k, 4000))])); await p.waitForTimeout(400); };
// a versão publicada muda, e a app volta ao ecrã como no Android: é ela que se atualiza sozinha
async function publica(p, s, dir, v) {
  await p.evaluate(() => { window.__m = 1; }); s.dir = dir; await vis(p, 'hidden'); await vis(p, 'visible');
  const foi = await p.waitForFunction(v => !window.__m && typeof APP_VER !== 'undefined' && APP_VER === v, v, { timeout: 30000 }).then(() => true).catch(() => false); if (!foi) throw new Error(`a app não passou para a ${v}`); await pronta(p);
}
const conta = R => ({ registos: R.length, apagados: R.filter(r => r.x).length });
const T = p => p.evaluate(() => Object.fromEntries(tmList().map(t => [t.kind, { id: t.id, start: t.start, paused: t.paused, ms: t.ms, L: t.L, R: t.R, agora: Date.now() }])));
const perto = (a, b) => Math.abs(a - b) < 5000;

const cena = v => async ({ b }) => {
  const s = await L.site(L.versao(v), '/beta/'), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' }), p = await c.newPage(), errs = [], m = `T-107n13 ${v} → ${NOVA}`; p.on('pageerror', e => errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.addInitScript(() => { if (localStorage.getItem('btb:me')) return; const w = (k, x) => localStorage.setItem('btb:' + k, JSON.stringify(x)); w('me', 'Mãe'); w('ver', 9999); w('hideInstall', true); w('micExplained', true); w('newsQuiet', 1); localStorage.setItem('btbp:lang', '"pt"'); });
  await p.goto(s.url); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await pronta(p); ok(`${m}: começa na ${v} verdadeira, com o service worker a mandar`, await p.evaluate(v => APP_VER === v && !!navigator.serviceWorker.controller, v));
  // dois meses de registos, pela gravação da própria versão antiga
  const R = D.days(61, Date.now() - 3 * 36e5).map((r, i) => ({ ...r, id: r.ts.toString(36).padStart(9, '0') + 'v' + i.toString(36), u: r.ts + 1000, by: i % 2 ? 'Mãe' : 'Pai', ...(i % 53 === 52 ? { x: 1 } : {}), ...(i % 19 === 3 ? { note: 'ção "aspas" { } \\ <b> 🍼 ' + i } : {}) }));
  await p.evaluate(R => {
    setS({ name: 'Bebé', dob: '2026-10-05', bw: 3.2, sex: 'f', carers: ['Avó'], meds: [{ id: 'm1', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] }, true); const bs = new Set(); for (const r of R) { recs.set(r.id, r); bs.add(bucketOf(r)); } cache = {}; for (const b of bs) persist(b);
    const n = Date.now(); put({ id: newId() + 'q', k: 'q', text: 'uma pergunta' }, true); put({ id: newId() + 's', k: 'sym', text: 'tosse', ts: n - 9e6 }, true); put({ id: newId() + 'p', k: 'pump', ts: n - 8e6, ml: 80, side: 'B', dur: 15, stash: true, loc: 'fridge' }, true); put({ id: newId() + 'e', k: 'stash', ts: n - 8e6, ml: 60, loc: 'freezer' }, true); put({ id: newId() + 'f', k: 'feed', m: 'solid', food: 'pera', ts: n - 7e6 }, true); put({ id: newId() + 'z', k: 'feed', m: 'bottle', milk: 'formula', ts: n - 6e6 }, true); put({ id: newId() + 'y', k: 'pump', ts: n - 5e6, side: 'L' }, true); /* (um biberão e um tirar leite antigos sem quantidade nem fim: nunca estão a contar) */ put({ ...recs.get('a-v2m'), date: n - 1e8, note: 'dada' }, true);
    A.q({ v: 'sleep' }); A.q({ v: 'tummy' }); A.breast({ v: 'L' }); render(true); // os três cronómetros, pelos botões da versão antiga
  }, R); await p.waitForTimeout(1100); await p.evaluate(() => { A.switch(); const a = [['sleep', 50], ['tummy', 7], ['feed', 21]]; for (const [k, q] of a) { const r = running(k), d = q * 6e4; put({ ...r, ts: r.ts - d, ...(r.segs ? { segs: r.segs.map((g, i) => ({ ...g, a: g.a - (i ? 9 * 6e4 : d), ...(g.b ? { b: g.b - 9 * 6e4 } : {}) })) } : {}) }, true); } render(true); });
  const antes = await L.mem(p), ini = await p.evaluate(() => ({ breast: running('feed'), sleep: running('sleep'), tummy: running('tummy') })); ok(`${m}: há dois meses de registos e três cronómetros a contar`, antes.length > 700 && ini.breast && ini.sleep && ini.tummy, conta(antes));

  await publica(p, s, L.APP, NOVA); let d = L.dif(antes, await L.mem(p)), e = L.dif(antes, await L.disco(p)); ok(`${m}: nem um registo a menos, a mais ou diferente, na memória e no telemóvel`, d.nada && e.nada, [d, e]); ok(`${m}: sem erros ao abrir`, !errs.length, errs);
  const t = await T(p); for (const k of ['breast', 'sleep', 'tummy']) ok(`${m}: ${k} continua a contar com a mesma hora de início`, t[k] && t[k].id === ini[k].id && t[k].start === ini[k].ts && !t[k].paused && perto(t[k].ms, t[k].agora - ini[k].ts), [t[k], ini[k]]);
  ok(`${m}: o peito tem os dois lados, cada um com o seu tempo`, perto(t.breast.L, 12 * MIN) && perto(t.breast.R, 9 * MIN), t.breast); ok(`${m}: um biberão e um tirar leite antigos sem fim não aparecem a contar`, J(Object.keys(t).sort()) === J(['breast', 'sleep', 'tummy']), t);

  // a 107 mexe nos três e começa os dela
  const feito = await p.evaluate(async () => { const o = {}, go = (n, r) => { o[n] = r && r.ok; return r && r.r; }; go('pausa', tmPause(tmRun('tummy').id)); const pu = go('leite', tmStart('pump', { side: 'L' })), bo = go('biberão', tmStart('bottle')), id = go('por identificar', tmStart('?')); go('pausa no biberão', tmPause(bo.id)); for (const r of [pu, bo, id]) go('início ' + r.k, tmShift(r.id, -6)); return o; }); ok(`${m}: a 107 faz pausa em bruços e começa tirar leite, biberão e um por identificar`, Object.values(feito).every(Boolean), feito);
  const meio = await L.mem(p), t1 = await T(p); await publica(p, s, L.versao(v), v); d = L.dif(meio, await L.mem(p)); e = L.dif(meio, await L.disco(p)); ok(`${m} → ${v}: ao voltar atrás, os mesmos registos, também os cronómetros novos`, d.nada && e.nada, [d, e]);
  ok(`${m} → ${v}: peito, sono e bruços continuam a contar na ${v}`, await p.evaluate(i => running('feed').id === i.breast.id && running('sleep').id === i.sleep.id && running('tummy').id === i.tummy.id && running('sleep').ts === i.sleep.ts, ini)); ok(`${m} → ${v}: os ecrãs abrem`, !errs.length && await p.evaluate(() => { for (const x of ['home', 'hist', 'health', 'more']) { tab = x; render(true); } tab = 'home'; render(true); return true; }), errs);
  await p.evaluate(() => { A.stopfeed(); if (document.body.classList.contains('open')) closeSheet(); }); const peito = await L.get(p, ini.breast.id); ok(`${m} → ${v}: a ${v} termina o peito com os minutos certos`, Math.abs(peito.lm - 12) < .3 && Math.abs(peito.rm - 9) < .5 && peito.end > peito.ts, peito);

  const fim = await L.mem(p); await publica(p, s, L.APP, NOVA); d = L.dif(fim, await L.mem(p)); ok(`${v} → ${NOVA} outra vez: tudo igual`, d.nada, d); const t2 = await T(p); ok(`${v} → ${NOVA} outra vez: os cinco que faltavam continuam, com o mesmo início e as mesmas pausas`, ['sleep', 'tummy', 'pump', 'bottle', '?'].every(k => t2[k] && t2[k].id === t1[k].id && t2[k].start === t1[k].start && t2[k].paused === t1[k].paused) && !t2.breast && perto(t2.tummy.ms, t1.tummy.ms) && perto(t2.bottle.ms, t1.bottle.ms), [t1, t2]);
  const f = await p.evaluate(([a, b]) => { const x = tmStop(a, { ml: 70 }), y = tmStop(b, { ml: 110 }); return [x.ok && x.r, y.ok && y.r]; }, [t1.pump.id, t1.bottle.id]); ok(`${v} → ${NOVA} outra vez: tirar leite e biberão terminam com a quantidade`, f[0].ml === 70 && f[0].dur > 0 && f[0].lm > 0 && !f[0].tm && !f[0].segs && f[1].ml === 110 && f[1].end > f[1].ts && !f[1].tm, f);
  ok(`${m}: sem erros em todo o caminho`, !errs.length, errs); L.info(`${m}: registos`, { antes: conta(antes), depois: conta(await L.mem(p)) }); await c.close();
};
L.corre({ 104: cena(104), 105: cena(105), 106: cena(106) }, async () => ({ b: await L.chromium.launch() }));
