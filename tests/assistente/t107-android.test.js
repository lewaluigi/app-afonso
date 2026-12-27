'use strict';
/* 107: widget, notificação e ecrã bloqueado (números 14 e 50). Uso: node tests/assistente/t107-android.test.js   (APP=<pasta> corre contra outra versão)
   O telemóvel é imitado: um plugin LockCard falso, com a mesma máquina de estados do LockCardModel.java. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const APP = path.resolve(process.env.APP || path.join(__dirname, '../../web-beta')), ROOT = path.join(__dirname, '../..');
let n = 0, bad = 0; const ok = (t, c, x) => { n++; if (!c) { bad++; console.log('✗ ' + t + (x === undefined ? '' : ' · ' + JSON.stringify(x))); } };
const T0 = new Date('2026-12-20T15:00:00').getTime(), MIN = 60e3;
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(APP, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  await new Promise(k => srv.on('listening', k)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  const phone = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.clock.install({ time: T0 }); await p.clock.resume();
    await p.addInitScript(o => { if (o.native) { window.Capacitor = { isNativePlatform: () => true, Plugins: { LockCard: { show: async a => { window.CARD = JSON.parse(a.card); return { shown: true, enabled: true }; }, hide: async () => { window.CARD = null; }, pending: async () => ({ items: JSON.stringify(window.Q || {}) }), ack: async () => { window.Q = {}; } } } }; } if (!sessionStorage.seeded) { sessionStorage.seeded = 1; if (o.me !== null) localStorage.setItem('bt:me', JSON.stringify('Mãe')); if (o.viewer) localStorage.setItem('bt:viewer', 'true'); } }, { me: o.me, native: o.native !== false, viewer: o.viewer });
    await p.goto(url + (o.q || '')); await p.waitForFunction(() => typeof A === 'object' && !!document.querySelector('#view')?.children.length); return p;
  };
  // ---- 14: todos os cronómetros no cartão, com o tempo que vai ser gravado
  { const p = await phone(); ok('T-107-14: a app abre', !p.errs.length, p.errs);
    for (const [k, o, title, stop] of [['pump', { side: 'L' }, 'Tirar leite à esquerda', 'stoppump'], ['pump', { side: 'B' }, 'Tirar leite dos dois lados', 'stoppump'], ['bottle', {}, 'Biberão a contar', ''], ['?', {}, 'Cronómetro por identificar', ''], ['tummy', {}, 'Tempo de bruços', 'stoptummy'], ['sleep', {}, 'A dormir', 'wake'], ['breast', { side: 'R' }, 'Peito à direita', 'stopfeed']]) {
      const r = await p.evaluate(async ([k, o]) => { const s = tmStart(k, { ...o, at: Date.now() - 12 * 60e3 }), a = lockSpec(lockNow(), 'timers'); let pz = null; if (k !== 'sleep') { tmPause(s.r.id, { at: Date.now() - 2 * 60e3 }); pz = lockSpec(lockNow(), 'timers'); } const c = a.cards.c0, z = pz && pz.cards.c0; tmCancel(s.r.id); return { ok: s.ok, title: c.title, acts: c.actions.map(x => x.id), base: Date.now() - a.timers[c.chrono], paused: z && { chrono: z.chrono, text: z.text, acts: z.actions.map(x => x.id) } }; }, [k, o]);
      ok(`T-107-14: ${title}: aparece no cartão, com 12 minutos`, r.ok && r.title === title && Math.abs(r.base - 12 * MIN) < 5000, r);
      ok(`T-107-14: ${title}: ${stop ? 'pode terminar-se' : 'termina-se na app, sem inventar a quantidade nem o tipo'}`, stop ? r.acts.includes(stop) : r.acts.every(a => ['nappy', 'wet', 'dirty', 'both'].includes(a)), r.acts);
      if (r.paused) ok(`T-107-14: ${title} em pausa: o tempo do cartão não anda e diz que está em pausa`, r.paused.chrono === '' && /pausa/.test(r.paused.text) && !r.paused.acts.some(a => /^switch/.test(a)), r.paused);
    }
    // depois de uma pausa já acabada, o cartão conta só o tempo que conta
    const q = await p.evaluate(() => { const t = Date.now(), s = tmStart('pump', { side: 'L', at: t - 20 * 6e4 }); tmPause(s.r.id, { at: t - 15 * 6e4 }); tmResume(s.r.id, { at: t - 5 * 6e4 }); const a = lockSpec(lockNow(), 'timers'), v = Date.now() - a.timers[a.cards.c0.chrono]; tmCancel(s.r.id); return v; }); ok('T-107-14: a pausa não conta no cartão (10 minutos, e não 20)', Math.abs(q - 10 * MIN) < 5000, q);
    // qualquer mistura de cronómetros: todos os botões levam a um cartão que existe, dentro do limite do telemóvel (64)
    const M = await p.evaluate(() => { let max = 0; const miss = new Set(); for (const f of ['', 'L', 'R']) for (const l of ['', 'L', 'R', 'B']) for (const g of [0, 1]) for (const z of [false, true]) for (const t of [false, true]) for (const i of [false, true]) for (const q of [false, true]) for (const h of ['', 'breast', 'pump', 'breast,pump,bottle,tummy,?']) for (const m of ['all', 'timers']) { const a = lockSpec({ st: { f, l, b: !!g, z, t, i, q, h, m: 0, n: 'L' }, timers: {}, bottle: 0 }, m), K = Object.keys(a.cards); max = Math.max(max, K.length); for (const c of Object.values(a.cards)) { if (c.actions.length > 3) miss.add('mais de 3 botões'); for (const x of c.actions) { if (!a.cards[x.go]) miss.add(x.go); if (!/^[a-z]{1,12}$/.test(x.id) || x.label.length > 24) miss.add(x.id + ' ' + x.label); } } } return { max, miss: [...miss] }; });
    ok('T-107-14: todos os botões do cartão levam a um cartão que existe (no máximo 60)', M.max <= 60 && !M.miss.length, M);
    // toques feitos com a app fechada: ficam com a hora do toque
    const L = await p.evaluate(() => { const t = Date.now(), s = tmStart('pump', { side: 'L', at: t - 10 * 6e4 }); const a = lockApply('switchpump', t - 4 * 6e4, 'x1'), z = lockApply('stoppump', t - 6e4, 'x2'), r = recs.get(s.r.id), again = lockApply('stoppump', t, 'x3'); return { a, z, again, end: t - r.end, lm: r.lm, rm: r.rm, dur: r.dur, tm: r.tm }; });
    ok('T-107-14: trocar e terminar no ecrã bloqueado gravam a hora do toque', L.a && L.z && !L.again && L.end === MIN && L.lm === 6 && L.rm === 3 && L.dur === 9 && !L.tm, L);
    ok('T-107-14: sem erros', !p.errs.length, p.errs); await p.context().close(); }
  // ---- 50: widget
  { const p = await phone(); const S = await p.evaluate(() => { const c = () => list('sleep').map(r => !!r.end); const o = [c()]; quickAction('sleep'); o.push(c()); quickAction('sleep'); o.push(c()); return o; }); ok('T-107-50: o botão Sono alterna e nunca abre dois sonos', JSON.stringify(S) === '[[],[false],[true]]', S);
    const D = await p.evaluate(() => { tmStart('sleep', { at: Date.now() - 36e5 }); quickAction('sleep'); return list('sleep').filter(r => !r.end).length; }); ok('T-107-50: com um sono começado noutro lado, o botão termina-o', D === 0, D); await p.context().close(); }
  { const p = await phone(), r = await p.evaluate(() => { let o = 0; cvOpen = () => { o++; }; quickAction('mic'); return o; }).catch(e => e.message); ok('T-107-50: o microfone do widget abre a app já a ouvir', r === 1, r); await p.context().close(); }
  { const p = await phone({ viewer: true }), r = await p.evaluate(() => { let o = 0; try { cvOpen = () => { o++; }; } catch (e) { } quickAction('mic'); quickAction('sleep'); quickAction('wet'); return { o, s: list('sleep').length + list('nappy').length, t: document.querySelector('#toast').textContent }; }); ok('T-107-50: em Só ver, o widget não grava nem ouve, e diz porquê', r.o === 0 && r.s === 0 && /Só ver/.test(r.t), r); await p.context().close(); }
  { const p = await phone({ q: '?a=mic' }); await p.waitForTimeout(400); const r = await p.evaluate(() => (document.querySelector('#sheet')?.textContent || '') + ' | ' + document.querySelector('#toast').textContent); ok('T-107-50: sem voz no telemóvel, diz-se o que fazer em vez de nada acontecer', /microfone|voz|ouvir/i.test(r), r.slice(0, 300)); ok('T-107-50: o endereço fica limpo', !/a=mic/.test(p.url()), p.url()); await p.context().close(); }
  // ---- o que está no APK
  const J = fs.readFileSync(ROOT + '/android-src/java/WidgetProvider.java', 'utf8'), X = fs.readFileSync(ROOT + '/android-src/res/layout/widget.xml', 'utf8'), acts = [.../ACTIONS = \{([^}]*)\}/.exec(J)[1].matchAll(/"(\w+)"/g)].map(m => m[1]), ids = [.../BUTTONS = \{([^}]*)\}/.exec(J)[1].matchAll(/R\.id\.(\w+)/g)].map(m => m[1]);
  ok('T-107-50: o widget tem Xixi, Cocó, Biberão, Sono e microfone, cada um com a sua ação', acts.join() === 'wet,dirty,repbottle,sleep,mic' && ids.length === acts.length && ids.every(i => X.includes('@+id/' + i + '"')), { acts, ids });
  ok('T-107-50: o microfone do widget tem nome para o leitor de ecrã', /w_mic"[^>]*contentDescription="[^"]+"/.test(X));
  console.log(`${n - bad}/${n}`); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
