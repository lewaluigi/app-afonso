'use strict';
// Biblioteca dos ensaios do verificador (2.ª ronda da 104): servidor, página com dados, frase pela barra, botão principal, recarga.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const S = process.env.VER_BASE || path.join(__dirname, '..');
const DIR = { 104: process.env.V104 || path.join(__dirname, '../../../web-beta'), 103: process.env.V103 || path.join(S, 'v103/web-beta'), 102: process.env.V102 || path.join(S, 'v102/web') };
const TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/json' };
const serve = (getDir, port = 0) => new Promise(r => { const s = http.createServer((q, a) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = getDir(p); if (!f) { a.writeHead(503); return a.end(); } fs.readFile(path.join(f, path.normalize(p)), (e, b) => { if (e) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': TP[path.extname(p)] || 'application/octet-stream' }); a.end(b); }); }); s.listen(port, '127.0.0.1', () => r(s)); });
let seq = 0; const mkId = ts => Math.floor(ts).toString(36).padStart(9, '0') + (seq++).toString(36).padStart(4, '0').slice(-4);
const EV = ['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'note', 'sym', 'tummy', 'stash'];
const bucket = r => { if (!EV.includes(r.k)) return 'core'; const d = new Date(parseInt(r.id.slice(0, 9), 36)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const store = (R, lang, settings = {}) => {
  const b = {}; const all = [{ id: 'settings', k: 'settings', name: 'Bebé', dob: '2026-08-01', u: 1, meds: [], ...settings }, ...R.map(r => ({ id: mkId(r.ts), by: 'Mãe', u: r.ts, ...r }))];
  for (const r of all) (b[bucket(r)] = b[bucket(r)] || []).push(r);
  const o = { 'bt:me': '"Mãe"', 'bt:ver': '9999', 'btp:lang': JSON.stringify(lang), 'bt:buckets': JSON.stringify(Object.keys(b)) };
  for (const k in b) o['bt:b:' + k] = JSON.stringify(b[k]); return o;
};
async function open(br, url, { st, now, tz = 'Europe/Lisbon', sw = 'block' }) {
  const c = await br.newContext({ timezoneId: tz, locale: 'pt-PT', serviceWorkers: sw, viewport: { width: 400, height: 850 } }); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.clock.install({ time: new Date(now) });
  await p.addInitScript(st => { if (!localStorage.getItem('_sem')) { for (const k in st) localStorage.setItem(k, st[k]); localStorage.setItem('_sem', '1'); } }, st);
  await p.goto(url); await p.waitForFunction(() => typeof put === 'function' && document.querySelector('#lgin')); return { c, p };
}
const dump = p => p.evaluate(() => { const o = []; for (const k of Object.keys(localStorage)) if (/^bt:b:\d/.test(k)) o.push(...JSON.parse(localStorage.getItem(k))); return o.filter(r => !r.x); });
const loc = (t, tz) => new Intl.DateTimeFormat('pt-PT', { timeZone: tz || 'Europe/Lisbon', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(t).replace(', ', ' ');
const one = r => { const { id, by, u, vt, ts, end, k, ...x } = r; return k + ' ' + loc(ts) + (end && end !== ts ? '-' + loc(end) : '') + ' ' + Object.entries(x).filter(e => e[1] != null && e[1] !== '').map(([a, b]) => a + '=' + (typeof b === 'object' ? JSON.stringify(b) : b)).join(' '); };
const sheet = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText.replace(/\s*\n\s*/g, ' | ').slice(0, 700) : (document.querySelector('#toast.on') ? 'TOAST ' + document.querySelector('#toast').innerText : ''));
// escreve a frase na barra, Enter, e carrega no botão principal até a folha fechar
async function say(p, text, { main = true, max = 5 } = {}) {
  await p.fill('#lgin', text); await p.press('#lgin', 'Enter'); await p.waitForTimeout(120); await p.clock.runFor(400);
  const seen = [await sheet(p)]; if (main) for (let i = 0; i < max; i++) {
    const b = p.locator('#sheet [data-a="lgsave"], #sheet [data-a="lgwsave"], #sheet .btn.pri[data-a^="sc"], #sheet .btn.red[data-a="scok"]').first(); if (!(await p.evaluate(() => document.body.classList.contains('open'))) || !(await b.count())) break;
    await b.click({ timeout: 3000 }).catch(e => seen.push('CLIQUE FALHOU')); await p.clock.runFor(500); seen.push(await sheet(p));
  } return seen;
}
async function reloadDump(p) { await p.reload(); await p.waitForFunction(() => typeof put === 'function' && document.querySelector('#lgin')); return p.evaluate(() => ['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'note', 'sym', 'tummy', 'stash', 'growth', 'bath'].flatMap(k => list(k))); }
module.exports = { DIR, serve, store, open, dump, one, say, sheet, reloadDump, chromium, mkId, loc };
