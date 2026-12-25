'use strict';
/* Base comum dos guiões do tester. Servidores falsos (Supabase e GitHub) e registo de TODOS os pedidos. Nada vai à rede. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { ANDROID_TESTES } = require('../apk-falso.js');
const RAIZ = process.env.RAIZ || path.join(__dirname, '../../..'), T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const REPO = 'pais/dados', TOKEN = 'tok-de-ensaio';
// uma zona horária onde agora são 2 a 4 da manhã / meio-dia, para ter a madrugada verdadeira
const zona = h => { let d = (h - new Date().getUTCHours() + 24) % 24; if (d > 12) d -= 24; return d === 0 ? 'Etc/GMT' : 'Etc/GMT' + (d > 0 ? '-' : '+') + Math.abs(d); };
async function site(dir) { const s = { dir: path.join(RAIZ, dir), own: [] }; s.srv = http.createServer((q, r) => { let b = ''; q.on('data', c => b += c); q.on('end', () => { s.own.push({ m: q.method, u: q.url, b }); let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(s.dir, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(x); }); }); }); await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`; return s; }
const mundo = () => ({ fams: new Map(), vault: new Map(), gvault: null, conta: false, share: new Map(), gh: new Map(), sha: 0, seq: 0, req: [], ghDown: false });
async function rede(ctx, w) {
  await ctx.route(u => !u.href.startsWith('http://127.0.0.1'), async r => {
    const q = r.request(), u = q.url(), m = q.method(), body = q.postData() || ''; w.req.push({ m, u, b: body, h: JSON.stringify(await q.allHeaders()) });
    const J = (s, x) => r.fulfill({ status: s, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(x) });
    if (/api\.github\.com/.test(u)) {
      if (w.ghDown) return r.abort(); const f = u.split('/repos/' + REPO)[1]; if (f == null) return J(404, {});
      const p = f.split('?')[0]; if (p === '') return J(200, { private: true, permissions: { push: true } });
      if (p === '/contents/data') { const l = [...w.gh].filter(([k]) => k.startsWith('data/')); return l.length ? J(200, l.map(([k, v]) => ({ name: k.slice(5), sha: v.sha }))) : J(404, {}); }
      const k = p.replace('/contents/', ''); const o = w.gh.get(k); if (m === 'GET') return o ? J(200, { sha: o.sha, content: o.c }) : J(404, {}); if (m === 'DELETE') { w.gh.delete(k); return J(200, {}); }
      const sha = 's' + (++w.sha); w.gh.set(k, { sha, c: JSON.parse(body).content }); return J(200, { content: { sha } });
    }
    if (/auth\/v1\/authorize/.test(u)) { const back = new URL(u).searchParams.get('redirect_to'); w.conta = true; return r.fulfill({ status: 302, headers: { location: back + '?code=abc' } }); }
    if (/auth\/v1\/token/.test(u)) return J(200, { access_token: 'tok', user: { id: 'uid-1', email: 'pai@example.com' } });
    const fn = (u.match(/rpc\/(\w+)/) || [])[1]; if (!fn) return r.abort(); let a = {}; try { a = JSON.parse(body || '{}'); } catch (e) { } const F = w.fams.get(a.p_fam);
    if (fn === 'fam_create') { w.fams.set(a.p_fam, { wk: a.p_wkey, rows: new Map() }); return J(200, null); }
    if (fn === 'fam_delete') { w.fams.delete(a.p_fam); return J(200, null); }
    if (fn === 'rec_pull') return J(200, F ? [...F.rows.values()].filter(x => x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500) : []);
    if (fn === 'rec_push') { if (!F || F.wk !== a.p_wkey) return J(400, { message: 'forbidden' }); for (const x of a.p_rows) { const o = F.rows.get(x.id); if (!o || x.u > o.u) F.rows.set(x.id, { ...x, seq: ++w.seq }); } return J(200, w.seq); }
    if (fn === 'vault_put') { w.vault.set(a.p_id, a.p_blob); return J(200, null); } if (fn === 'vault_get') return J(200, w.vault.get(a.p_id) || null); if (fn === 'vault_del') { w.vault.delete(a.p_id); return J(200, null); }
    if (fn === 'gvault_put') { w.gvault = a.p_blob; return J(200, null); } if (fn === 'gvault_get') return J(200, w.gvault);
    if (fn === 'share_put') { w.share.set(a.p_id, a.p_blob); return J(200, new Date(Date.now() + 7 * 864e5).toISOString()); } if (fn === 'share_get') return J(200, w.share.has(a.p_id) ? { blob: w.share.get(a.p_id), exp: new Date(Date.now() + 6e8).toISOString() } : null); if (fn === 'share_del') { w.share.delete(a.p_id); return J(200, null); }
    return J(200, null);
  });
}
/* o: { w, lang, tema: day|night|madrugada, w390, h, zoom, apk, novo, ls: {chave: valor}, sw, ua, perm } */
async function telemovel(b, s, o = {}) {
  const c = await b.newContext({ locale: { pt: 'pt-PT', 'pt-BR': 'pt-BR', en: 'en-GB', es: 'es-ES', fr: 'fr-FR' }[o.lang || 'pt'], timezoneId: o.tema === 'madrugada' ? zona(3) : o.tz || 'Europe/Lisbon', viewport: { width: o.larg || 390, height: o.h || 844 }, hasTouch: true, serviceWorkers: o.sw ? 'allow' : 'block', acceptDownloads: true, proxy: { server: 'http://127.0.0.1:9', bypass: '127.0.0.1' } /* porta morta: o que escapar à interceção não sai da máquina */, permissions: o.perm || ['clipboard-read', 'clipboard-write'], ...(o.ua ? { userAgent: o.ua } : {}) });
  c.mundo = o.w || mundo(); const fecha = c.close.bind(c); c.close = async () => { for (const x of c.pages()) await x.goto('about:blank').catch(() => { }); await fecha(); }; // sem app aberta, nenhum pedido fica a meio quando a interceção acaba
  await rede(c, c.mundo); if (o.apk) await c.addInitScript(ANDROID_TESTES, { bk: true, upd: true, nano: false, vosk: false, ...(o.apk === true ? {} : o.apk) });
  await c.addInitScript(o => { try { if (localStorage.getItem('posto')) return; localStorage.setItem('posto', '1'); localStorage.setItem('btp:lang', JSON.stringify(o.lang || 'pt')); const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (!o.novo) { set('me', 'Pai'); set('ver', 9999); set('hideInstall', true); } if (o.tema) set('theme', o.tema === 'day' ? 'day' : 'night'); for (const k in o.ls || {}) set(k, o.ls[k]); } catch (e) { } }, { lang: o.lang, novo: o.novo, tema: o.tema, ls: o.ls });
  if (o.zoom) await c.addInitScript(z => { const f = () => { if (document.documentElement) document.documentElement.style.fontSize = z + '%'; }; f(); document.addEventListener('DOMContentLoaded', f); }, o.zoom);
  const p = await c.newPage(); p.w = c.mundo; p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(s.url + (o.hash || '')); await pronto(p); return p;
}
const pronto = async p => { await p.waitForFunction(() => document.readyState === 'complete' && typeof recs !== 'undefined' && typeof S === 'function'); await p.evaluate(async () => { if (typeof SV !== 'undefined') { await SV.ready; await svBusy; } }); await p.waitForTimeout(450); };
const abre = async p => { await p.reload(); await pronto(p); };
const enche = (p, n = 40, nome = 'Zebedeu') => p.evaluate(([n, nome]) => { setS({ name: nome, dob: '2026-10-05', bw: 3.2 }, true); const now = Date.now(); const F = [{ k: 'feed', m: 'bottle', ml: 120, milk: 'formula' }, { k: 'nappy', w: 1, d: 1 }, { k: 'sleep', D: 36e5 }, { k: 'temp', c: 37.2 }, { k: 'note', text: 'nota-muito-privada de um pai cansado às quatro da manhã' }, { k: 'med', name: 'Xaroparcano', dose: '2 ml' }, { k: 'growth', kg: 5.1, cm: 58 }]; for (let i = 0; i < n; i++) { const { D, ...f } = F[i % F.length], ts = now - 6e5 - i * 54e5; put({ id: ts.toString(36).padStart(9, '0') + 'z' + i.toString(36), ts, by: i % 2 ? 'Mãe' : 'Pai', ...f, ...(D ? { end: ts + D } : {}) }, true); } render(true); }, [n, nome]);
const txt = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : '');
const toca = async (p, a, v, ms = 500) => { const s = `[data-a="${a}"]` + (v == null ? '' : `[data-v="${v}"]`), l = p.locator('#sheet ' + s + ', #view ' + s + ', #toast ' + s).filter({ visible: true }).first(); await l.click({ timeout: 4000 }); await p.waitForTimeout(ms); };
const familia = p => p.evaluate(() => { closeSheet(); tab = 'more'; msub = 'family'; render(true); });
let n = 0, mau = 0; const ok = (m, c, d) => { n++; if (!c) mau++; console.log((c ? '✓ ' : '✗ ') + m + (c && !process.env.VER || d === undefined ? '' : ' · ' + JSON.stringify(d))); return c; };
const fim = async (b, ...ss) => { await b.close(); ss.forEach(s => s.srv.close()); console.log(`\n${n - mau}/${n} passaram`); process.exit(mau ? 1 : 0); };
module.exports = { chromium, site, mundo, telemovel, pronto, abre, enche, txt, toca, familia, ok, fim, REPO, TOKEN, zona, RAIZ };
