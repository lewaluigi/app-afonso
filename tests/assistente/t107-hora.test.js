'use strict';
/* T-107n1 · Uma hora com um cronómetro aberto (secção 8 do pedido), com o relógio acelerado do Playwright e dois meses de registos: a memória, os nós
   da página, os ouvintes e os temporizadores não crescem, e em cada segundo só muda o tempo no ecrã, sem voltar a passar por todos os registos.
   Conta-se quantos registos a app percorre em cada segundo (recs e listas compridas). A cada 30 s a app já desenhava tudo outra vez, e pode.
   Uso: node tests/assistente/t107-hora.test.js [hoje,ecra,antes]   APP=<pasta>  VER=1
   «antes» mede a 106 verdadeira com um peito a contar em Hoje: é o controlo, e tem de passar sem nada da 107. */
const L = require('./t107/lib.js'), D = require('./desenho/lib.js'), { ok, MIN, J } = L; let B;
// conta temporizadores vivos e os registos percorridos; instala-se depois do relógio imitado, por cima dele
const espia = () => {
  const vivos = window.__tm = new Map(), si = window.setInterval, ci = window.clearInterval, st = window.setTimeout, ct = window.clearTimeout;
  window.setInterval = function (f, ms, ...a) { const i = si.call(window, f, ms, ...a); vivos.set(i, 'cada ' + ms); return i; }; window.clearInterval = i => { vivos.delete(i); return ci.call(window, i); };
  window.setTimeout = function (f, ms, ...a) { const i = st.call(window, (...b) => { vivos.delete(i); return typeof f === 'function' ? f(...b) : 0; }, ms, ...a); vivos.set(i, 'uma vez ' + ms); return i; }; window.clearTimeout = i => { vivos.delete(i); return ct.call(window, i); };
  window.__per = 0; const AP = Array.prototype; for (const k of ['filter', 'map', 'forEach', 'reduce', 'some', 'every', 'find', 'findIndex', 'flatMap', 'sort', 'slice']) { const o = AP[k]; AP[k] = function (...a) { if (this.length >= 100 && this[0] && typeof this[0] === 'object' && 'k' in this[0]) window.__per += this.length; return o.apply(this, a); }; }
  window.__olha = () => { for (const k of ['values', 'entries', 'forEach', Symbol.iterator]) { const o = Map.prototype[k]; recs[k] = function (...a) { window.__per += this.size; return o.apply(this, a); }; } };
};
async function telemovel(v, abre) {
  const s = await L.site(L.versao(v)), c = await B.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  const at = new Date('2026-12-23T15:00:00'); await p.clock.install({ time: at }); await p.addInitScript(espia); await p.addInitScript(() => { const w = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); w('me', 'Mãe'); w('ver', 9999); w('hideInstall', true); w('theme', 'day'); localStorage.setItem('btp:lang', '"pt"'); });
  await p.goto(s.url); await p.waitForFunction(() => typeof put === 'function' && typeof SV !== 'undefined' && SV.ready); await p.waitForTimeout(400);
  await p.evaluate(() => setS({ name: 'Bebé', dob: '2026-10-05', meds: [{ id: 'm1', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] }, true)); await D.seed(p, D.days(61, +at)); await p.clock.pauseAt(new Date('2026-12-23T15:01:00')); await p.evaluate(abre); await p.evaluate(() => { __olha(); }); p.total = await p.evaluate(() => recs.size); return p;
}
async function mede(cdp, p) { for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage'); const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])); return { mem: Math.round(m.JSHeapUsedSize / 1024), nos: m.Nodes, ouvintes: m.JSEventListeners, tempos: await p.evaluate(() => __tm.size) }; }
// uma hora, um minuto de cada vez, e um minuto contado segundo a segundo
async function hora(m, p, le) {
  const cdp = await p.context().newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable'); const t0 = await p.evaluate(() => Date.now()), v0 = le && await le(p);
  await p.clock.runFor(10 * MIN); const a = await mede(cdp, p); const seg = []; for (let i = 0; i < 60; i++) { await p.evaluate(() => { __per = 0; }); await p.clock.runFor(1000); seg.push(await p.evaluate(() => __per)); }
  for (let i = 0; i < 24; i++) await p.clock.runFor(MIN); const b = await mede(cdp, p); for (let i = 0; i < 24; i++) await p.clock.runFor(MIN); await p.clock.runFor(MIN - 1000); await p.clock.runFor(1000); const z = await mede(cdp, p), dt = await p.evaluate(t => Date.now() - t, t0);
  const pes = seg.filter(x => x > 0), nos = z.nos - a.nos; L.info(m, { registos: p.total, aos10min: a, aos35: b, aos60: z, segundosQuePercorremRegistos: pes.length, porSegundo: Math.max(...seg) });
  ok(`${m}: passou uma hora`, Math.abs(dt - 60 * MIN) < 1500, dt); ok(`${m}: em 60 segundos seguidos, no máximo 6 passam pelos registos`, pes.length <= 6, seg);
  ok(`${m}: a memória não cresce (menos de 700 KB em 50 min)`, z.mem - a.mem < 700, [a.mem, b.mem, z.mem]); ok(`${m}: os nós da página não crescem`, nos <= 60 && z.nos - b.nos <= 60, [a.nos, b.nos, z.nos]); ok(`${m}: nem os ouvintes nem os temporizadores`, z.ouvintes - a.ouvintes <= 3 && z.tempos - a.tempos <= 2, [a, z, await p.evaluate(() => [...__tm.values()])]);
  if (le) { const v = await le(p); ok(`${m}: o tempo no ecrã andou uma hora`, v0 != null && v != null && v - v0 === Math.round(dt / 1000), [v0, v, dt]); } ok(`${m}: sem erros na página`, !p.errs.length, p.errs); await p.context().close();
}
// o maior tempo 0:00 ou 0:00:00 à vista, em segundos
const maior = p => p.evaluate(() => { let o = null; for (const e of document.querySelectorAll(document.body.classList.contains('open') ? '#sheet *' : '#view *')) { const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(), m = /^(?:(\d+):)?(\d{1,2}):(\d\d)$/.exec(t); if (!m || !e.getClientRects().length) continue; const f = parseFloat(getComputedStyle(e).fontSize), s = (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3]; if (!o || f > o.f) o = { f, s }; } return o && o.s; });

// o tempo do peito na faixa de Hoje: no resto do ecrã há horas do dia maiores («Vitamina D 09:05»)
const doPeito = p => p.evaluate(() => { for (const e of document.querySelectorAll('#view *')) { const m = /^(?:(\d+):)?(\d{1,2}):(\d\d)$/.exec(e.children.length ? '' : e.textContent.trim()); if (m && e.getClientRects().length && /^A mamar/.test(e.parentElement.innerText)) return (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3]; } return null; });

const cenas = {
  async antes() { const p = await telemovel(106, () => { A.breast({ v: 'L' }); tab = 'home'; render(true); }); await hora('controlo, a 106 com um peito a contar em Hoje', p, maior); },
  async hoje() { const p = await telemovel(107, () => { for (const k of ['breast', 'pump', 'bottle']) if (!tmStart(k, { side: 'L' }).ok) throw new Error('não começou ' + k); tab = 'home'; render(true); }); await hora('T-107n1 Hoje, com peito, tirar leite e biberão a contar', p, doPeito); },
  async ecra() {
    const p = await telemovel(107, () => { const r = tmStart('breast', { side: 'L' }); if (!r.ok) throw new Error('não começou'); rgTimer(r.r.id); tick(); });
    // quem está com o dedo ou o leitor de ecrã num botão não o perde de baixo
    const b = p.getByRole('dialog').getByRole('button', { name: /^Pausa/ }); await p.clock.runFor(1000); /* (ao abrir, a folha fica com o foco) */ await b.focus(); await p.evaluate(() => { window.__b = document.activeElement; }); await p.clock.runFor(25000); ok('T-107n1 ecrã do cronómetro: o botão em que se está não é refeito em cada segundo', await p.evaluate(() => /Pausa/.test(document.activeElement.textContent) && document.activeElement === window.__b)); await p.evaluate(() => { window.__b = null; });
    await hora('T-107n1 ecrã do cronómetro aberto', p, maior);
  }
};
L.corre(cenas, async () => ({ b: B = await L.chromium.launch({ args: ['--js-flags=--expose-gc'] }) }));
