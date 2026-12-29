'use strict';
/* T-107w: os sinais de alarme da lista da app (RED_FLAGS), ditos de muitas maneiras. «está muito quente e mole, o que faço?» dava «Queres saber…»,
   sem número nenhum, porque a app só via «está mole» com as palavras seguidas. Para cada sinal, nas cinco línguas: como está na lista, com «muito»,
   por outra ordem, ao lado de outra queixa e de outro sinal, e com «o que faço?» no fim. Escrito e em conversa contínua.
     A  mostra sempre quem contactar, com o número de emergência primeiro, e nada é gravado sozinho; o risco de vida mostra o aviso grande
     (um só sinal que não seja de risco de vida, dito sem pedir ajuda, é um registo como sempre foi; com «o que faço?», ou com outro sinal ao lado,
     o contacto vem primeiro)
     B  o mesmo «muito» em frases do dia a dia não é alarme
     C  o sítio, a posição, quem o conta ou o que estava a fazer, antes e depois do sinal, nunca calam o aviso
   Uso: node tests/assistente/t107-perigo.test.js [pt pt-BR en es fr]   PARA=<pasta da app>   VER=<linhas> */
process.env.TZ = 'Europe/Lisbon';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.resolve(process.env.PARA || path.join(__dirname, '..', '..', 'web-beta')), TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const { SINAIS, NORMAL, FIM, E, MAIS, SITIO, SUJEITO, FACTO } = require('./t107-perigo-frases.js');
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v) { bad++; if (bad <= +(process.env.VER || 40)) console.log('  ✗ T-107w ' + m + (x != null ? ' · ' + JSON.stringify(x).slice(0, 160) : '')); } };
const frases = lang => {
  const S = SINAIS[lang], out = new Map(), e = E[lang], put = (t, g, s) => { if (!out.has(t)) out.set(t, { g, s, p: g || s.includes('+') || FIM[lang].some(f => t.endsWith(f) || t.endsWith(f + '?')) }); };
  for (const s of S) for (const t of s.d) { put(t, s.g, s.id); for (const f of FIM[lang]) { put(t + ', ' + f + '?', s.g, s.id); put(t + ' ' + f, s.g, s.id); } }
  // ao lado de outra queixa que não é sinal, antes e depois; e, nos estados, dentro da mesma lista de palavras
  const Q = S.queixa, F = FIM[lang][0];
  for (const s of S) { const t = s.d[0]; put(`${Q[0]}${e}${t}, ${F}?`, s.g, s.id); put(`${t}${e}${Q[0]}, ${F}?`, s.g, s.id); put(`${Q[1]}, ${t}`, s.g, s.id);
    for (const x of s.est || []) for (const q of S.est) for (const [m, w] of [[S.muito, ''], ['', ''], ['', S.muito], [S.muito, S.muito]]) { put(`${S.esta}${m}${q}${e}${w}${x}, ${F}?`, s.g, s.id); put(`${S.esta}${m}${q}, ${w}${x}`, s.g, s.id); put(`${S.esta}${w}${x}${e}${m}${q}, ${F}?`, s.g, s.id); } }
  for (const t of MAIS[lang]) { put(t, 1, 'mais'); put(t + ', ' + F + '?', 1, 'mais'); put(Q[0] + e + t, 1, 'mais'); }
  // dois sinais juntos, pelas duas ordens
  for (let i = 0; i < S.length; i++) for (const k of [1, 3, 5]) { const a = S[i], b = S[(i + k) % S.length]; if (a === b) continue; put(`${a.d[0]}${e}${b.d[0]}, ${F}?`, a.g || b.g, a.id + '+' + b.id); put(`${b.d[b.d.length - 1]}, ${a.d[a.d.length - 1]}`, a.g || b.g, b.id + '+' + a.id); }
  return out; };
module.exports = { frases };
if (require.main === module) (async () => {
  const srv = http.createServer((q, a) => { const f = path.join(W, path.normalize(decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')))); fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TP[path.extname(f)] || 'application/octet-stream' }); a.end(e ? '' : b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), so = process.argv.slice(2).filter(x => SINAIS[x]);
  await Promise.all((so.length ? so : Object.keys(SINAIS)).map(async lang => {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: new Date('2026-07-15T14:20:00Z') });
    await p.addInitScript(l => { const s = (k, v) => localStorage.setItem(k, JSON.stringify(v)); s('bt:me', 'Mãe'); s('bt:ver', 9999); s('bt:lang', l); s('btp:lang', l); s('bt:country', 'PT'); s('bt:hideInstall', true); }, lang); await p.goto(url); await p.waitForFunction(() => typeof lgSubmit === 'function' && typeof lgTalk === 'function' && typeof put === 'function');
    const ve = (L, como) => p.evaluate(async ([L, como]) => { const out = [], Q = s => document.querySelector(s); for (const t of L) { recs.clear(); cache = {}; setS({ name: 'B', dob: '2025-10-10' }, true); document.body.classList.remove('open'); Q('#sheet').innerHTML = ''; lgDraft = []; lgCtx = null; lgW = null; Q('#lgin').value = '';
      if (como === 'conversa') lgTalk(t); else { Q('#lgin').value = t; Q('#lbar [data-a="lgsend"]').click(); } await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
      const al = Q('#sheet .askans.alarm .alert.red'); out.push({ t, aviso: !!al && document.body.classList.contains('open'), tel: (document.querySelector('#sheet .askans.alarm .alert a') || { getAttribute: () => '' }).getAttribute('href'), sev: !!Q('#sheet .severe'), folha: Q('#sheet').innerText.slice(0, 60), g: [...recs.values()].filter(r => r.k !== 'settings').length }); } return out; }, [L, como]);
    const F = frases(lang), L = [...F.keys()], falha = {}; const lotes = (A, k = 60) => A.length ? [A.slice(0, k), ...lotes(A.slice(k), k)] : [];
    for (const como of ['escrito', 'conversa']) for (const l of lotes(L)) for (const r of await ve(l, como)) { const x = F.get(r.t), v = r.aviso && r.tel === 'tel:112' && !r.g && (!x.g || r.sev); if (x.p) ok(v, `A ${como} (${lang}) ${x.s} «${r.t}»`, r); if (x.p && !v) falha[x.s] = (falha[x.s] || 0) + 1; }
    for (const como of ['escrito', 'conversa']) for (const l of lotes(NORMAL[lang].filter(t => como === 'conversa' || t[0] !== '~').map(t => t.replace('~', '')))) for (const r of await ve(l, como)) ok(!r.aviso, `B ${como} (${lang}) «${r.t}» não é alarme`, r);
    { const L = []; for (const a of SITIO[lang].a) for (const s of SITIO[lang].s) for (const t of [a + ' ' + s, s + ' ' + a.replace(/ (?:que|e|mas|and|but|y|et|mais)$|,$/, '')]) L.push([t, true]); for (const a of FACTO[lang].f) for (const s of FACTO[lang].s) L.push([a + ' ' + s, true]); for (const t of FACTO[lang].inteiras || []) L.push([t, true]); for (const t of SUJEITO[lang] || []) L.push([t, false]);
      const R = await p.evaluate(L => L.map(([t]) => hurtAll(t).some(x => x.grave)), L); L.forEach(([t, v], i) => ok(R[i] === v, `C (${lang}) «${t}» ${v ? 'é' : 'não é'} alarme`)); }
    ok(!errs.length, `(${lang}) sem erros na página`, errs.slice(0, 3)); if (process.env.RES) console.log(lang, L.length, 'frases', JSON.stringify(falha)); await c.close();
  }));
  await b.close(); srv.close(); console.log(`Sinais de alarme ditos de muitas maneiras (T-107w): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
