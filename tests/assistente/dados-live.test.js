'use strict';
/* Dados guardados no telemóvel nunca se perdem: abre a versão anterior do live, cria registos, troca os ficheiros pela
   versão nova no mesmo endereço e confirma que tudo continua lá. Uso: node tests/assistente/dados-live.test.js <pasta antiga> <pasta nova> */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const [OLD, NEW] = process.argv.slice(2); if (!OLD || !NEW) { console.log('uso: dados-live.test.js <antiga> <nova>'); process.exit(2); }
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'live-')); fs.cpSync(OLD, DIR, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const PORTA = +process.env.PORTA || 8793;
const srv = http.createServer((q, r) => { let f = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(d); }); }).listen(PORTA);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); localStorage.setItem('bt:lang', '"pt"'); sessionStorage.setItem('s', 1); });
  await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForTimeout(800);
  // what a family has after a few days, written through the old version's own functions
  const before = await p.evaluate(() => {
    const H = 36e5, now = Date.now();
    setS({ name: 'Bebé', dob: new Date(now - 40 * 864e5).toISOString().slice(0, 10), bw: 3.2 }, true);
    put({ ...ev('feed', { m: 'bottle', ml: 120, milk: 'formula' }), ts: now - 2 * H }, true);
    put({ ...ev('feed', { m: 'breast', lm: 10, rm: 5 }), ts: now - 5 * H, end: now - 5 * H + 15 * 6e4 }, true);
    put({ ...ev('nappy', { w: 1, d: 1, col: 'yellow' }), ts: now - 3 * H }, true);
    put({ ...ev('sleep', { type: 'night' }), ts: now - 10 * H, end: now - 4 * H }, true);
    put({ ...ev('temp', { c: 37.2 }), ts: now - 6 * H }, true);
    put({ ...ev('note', { text: 'nota de teste' }), ts: now - 1 * H }, true);
    LS.set('askVocab', { pupus: 'dirty' }); LS.set('theme', 'night'); LS.set('lang', 'en');
    const ids = [...recs.values()].filter(r => !r.x).map(r => r.id).sort();
    return { ids, keys: Object.keys(localStorage).filter(k => k.startsWith('bt:')).sort(), name: S().name, dob: S().dob };
  });
  await p.waitForTimeout(500);
  // the new version is published at the same address
  fs.rmSync(DIR, { recursive: true, force: true }); fs.cpSync(NEW, DIR, { recursive: true });
  await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.update(); });
  await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(1200);
  const after = await p.evaluate(() => ({ lang: LANG, phoneLang: localStorage.getItem('btp:lang'), ver: APP_VER, ids: [...recs.values()].filter(r => !r.x).map(r => r.id).sort(), keys: Object.keys(localStorage).filter(k => k.startsWith('bt:')).sort(), name: S().name, dob: S().dob, vocab: LS.get('askVocab', {}), theme: LS.get('theme', ''), view: document.querySelector('#view').innerText }));
  ok(after.ids.length === before.ids.length && after.ids.every((x, i) => x === before.ids[i]), `todos os registos continuam (${before.ids.length} → ${after.ids.length})`);
  // the language moved from the baby to the phone (bt:lang → btp:lang); every other key stays
  ok(before.keys.every(k => after.keys.includes(k) || k === 'bt:lang' && after.phoneLang === '"en"'), 'nenhuma chave guardada desapareceu');
  ok(after.lang === 'en', 'a língua escolhida na versão anterior mantém-se (' + after.lang + ')');
  ok(after.name === before.name && after.dob === before.dob, 'definições do bebé mantidas');
  ok(after.vocab.pupus === 'dirty' && after.theme === 'night', 'vocabulário do assistente e tema mantidos');
  ok(/120/.test(after.view) || /Biberão|biberão|Bottle|bottle/.test(after.view), 'o ecrã Hoje mostra os registos antigos');
  ok(!errs.length, 'sem erros: ' + errs.join(' | '));
  console.log(`versão nova ${after.ver} · ${n - fails}/${n} verificações passaram`); await b.close(); srv.close(); fs.rmSync(DIR, { recursive: true, force: true }); process.exit(fails ? 1 : 0);
})();
