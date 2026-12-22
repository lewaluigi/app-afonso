'use strict';
// Banco de ensaio: sítio local, telemóveis (contextos do Chromium), servidor da família imitado pelas regras do schema.sql.
const pw = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const NEW = process.env.APP || path.join(__dirname, '../../../web-beta'), LIVE = process.env.LIVE || '', V = v => v === 102 ? NEW : `${LIVE}/v${v}/web`;
const TY = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
let n = 0, bad = 0; const J = JSON.stringify;
const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (d !== undefined ? ' · ' + J(d) : '')); return c; }, info = (m, d) => console.log('i ' + m + (d !== undefined ? ' · ' + J(d) : ''));
const strip = (r, sem) => { const o = {}; for (const k of Object.keys(r).sort()) if (!sem.includes(k)) o[k] = r[k]; return J(o); };
// faltam, a mais, duplicados e diferentes entre duas listas de registos
const dif = (A, B, sem = ['anc', 'vt']) => { const a = new Map(A.map(r => [r.id, r])), b = new Map(B.map(r => [r.id, r])), d = { antes: A.length, depois: B.length, faltam: 0, aMais: 0, duplicados: B.length - b.size, mudados: 0, ex: [] }; for (const [i, r] of a) { const s = b.get(i); if (!s) { d.faltam++; d.ex.push(['falta', i, r.k]); } else if (strip(r, sem) !== strip(s, sem)) { d.mudados++; d.ex.push([strip(r, sem).slice(0, 200), strip(s, sem).slice(0, 200)]); } } for (const i of b.keys()) if (!a.has(i)) { d.aMais++; d.ex.push(['a mais', i]); } d.ex = d.ex.slice(0, 3); if (!d.ex.length) delete d.ex; return d; };
const limpo = d => !d.faltam && !d.aMais && !d.duplicados && !d.mudados;
class Banco {
  async abre() { this.b = await pw.chromium.launch(); this.sites = []; return this; }
  async fecha() { await this.b.close(); for (const s of this.sites) s.srv.close(); }
  servidor() { return { fams: new Map(), recs: new Map(), seq: 0, vault: new Map(), gv: new Map(), users: new Set(['u1', 'u2']), gh: new Map(), log: [], falha: null, ignorados: 0 }; }
  async site(dir) { const o = { dir }; o.srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(o.dir, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TY[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }); }); await new Promise(k => o.srv.listen(0, '127.0.0.1', k)); o.url = `http://127.0.0.1:${o.srv.address().port}/`; this.sites.push(o); return o; }
  async tel(sv, v = 102, me = 'Mãe', init) {
    const s = await this.site(V(v)), c = await this.b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 412, height: 915 }, acceptDownloads: true });
    const p = await c.newPage(); Object.assign(p, { site: s, sv, errs: [], nome: 't' + (sv.nt = (sv.nt || 0) + 1) }); p.on('pageerror', e => { if (!/Access is denied/.test(e.message)) p.errs.push(e.message); }) // (a página about:blank entre aberturas)
    ;
    await c.route(u => !u.href.startsWith('http://127.0.0.1'), r => this.rede(sv, p, r));
    await c.addInitScript(me => { window.__off = +localStorage.getItem('__off') || 0; const D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + window.__off); } static now() { return D.now() + window.__off; } };
      window.__net = false; Object.defineProperty(Navigator.prototype, 'onLine', { get: () => window.__net });
      if (!localStorage.getItem('__i')) { localStorage.setItem('__i', '1'); const w = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); w('me', me); w('ver', 9999); w('hideInstall', true); localStorage.setItem('btp:lang', '"pt"'); localStorage.setItem('bt:lang', '"pt"'); } }, me);
    if (init) await c.addInitScript(init.f, init.a); await p.goto(s.url); await this.pronto(p); return p;
  }
  pronto(p) { return p.waitForFunction(() => { try { return typeof cloudSync === 'function' && typeof A === 'object' && recs.size > 0; } catch (e) { return false; } }); }
  async reabre(p, v) { if (v) p.site.dir = V(v); await p.goto('about:blank'); await p.goto(p.site.url); await this.pronto(p); }
  async bebe(p, id, f) { await p.evaluate(([id, f]) => { f === 'novo' ? EXTRA_ACTIONS.babyadd() : EXTRA_ACTIONS.babygo({ v: id }); }, [id, f]); await p.waitForFunction(id => { try { return PROFILE === id && recs.size > 30 && typeof cloudSync === 'function' && typeof A === 'object'; } catch (e) { return false; } }, id); }
  async sync(p) { return p.evaluate(async () => { window.__net = true; const w = async () => { while (syncSt.busy) await new Promise(k => setTimeout(k, 5)); }; await w(); await syncNow(); await w(); window.__net = false; return syncSt.err; }); }
  async cria(p) { await p.evaluate(async () => { window.__net = true; await CLOUD_ACTIONS.famnew(); while (syncSt.busy) await new Promise(k => setTimeout(k, 5)); window.__net = false; }); await this.sync(p); return p.evaluate(() => 'AF2.' + syncCfg.sec); }
  async entra(p, cod) { await p.evaluate(async c => { window.__net = true; await cloudJoin(c); if (cloudJoin.code) await CLOUD_ACTIONS.joinok(); while (syncSt.busy) await new Promise(k => setTimeout(k, 5)); window.__net = false; }, cod); return this.sync(p); }
  mem(p) { return p.evaluate(() => [...recs.values()].filter(r => r.u > 0).map(r => JSON.parse(JSON.stringify(r)))); }
  disco(p, pre = 'bt:') { return p.evaluate(pre => JSON.parse(localStorage.getItem(pre + 'buckets') || '[]').flatMap(b => JSON.parse(localStorage.getItem(pre + 'b:' + b) || '[]')).filter(r => r.u > 0), pre); }
  async rede(sv, p, r) {
    const url = r.request().url(), pd = r.request().postData(), j = (st, x) => r.fulfill({ status: st, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: x === undefined ? '' : J(x) }).catch(() => { });
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    if (url.startsWith('https://api.github.com/')) return this.github(sv, p, r, j);
    const fn = (url.match(/rpc\/(\w+)/) || [])[1]; if (!fn) return r.abort(); const a = JSON.parse(pd || '{}'), f = sv.falha && sv.falha(fn, p, a); sv.log.push([p.nome, fn, (a.p_rows || []).length]);
    if (f === 'pedido') return r.abort(); const fim = (st, x) => f === 'resposta' ? r.abort().catch(() => { }) : typeof f === 'number' ? j(f, { message: 'x' }) : j(st, x), mal = m => fim(400, { message: m, code: 'P0001' }); if (typeof f === 'number') return j(f, { message: 'erro' });
    const uid = (r.request().headers().authorization || '').replace('Bearer tok-', '');
    if (fn === 'fam_create') { if (sv.fams.has(a.p_fam)) return fim(409, { message: 'dup' }); sv.fams.set(a.p_fam, a.p_wkey); return fim(200, null); }
    if (fn === 'rec_pull') return fim(200, [...sv.recs.values()].filter(x => x.fam === a.p_fam && x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500).map(({ id, u, d, seq }) => ({ id, u, d, seq })));
    if (fn === 'rec_push') { if (sv.fams.get(a.p_fam) !== a.p_wkey) return mal('forbidden'); if (a.p_rows.length > 200) return mal('too_many'); for (const x of a.p_rows) { if (x.d.length > 120000) { sv.ignorados++; continue; } const k = a.p_fam + '|' + x.id, e = sv.recs.get(k); sv.seq++; if (!e || x.u > e.u) sv.recs.set(k, { fam: a.p_fam, ...x, seq: sv.seq }); } return fim(200, sv.seq); }
    if (fn === 'fam_delete') { if (sv.fams.get(a.p_fam) !== a.p_wkey) return mal('forbidden'); sv.fams.delete(a.p_fam); for (const k of [...sv.recs.keys()]) if (k.startsWith(a.p_fam)) sv.recs.delete(k); return fim(200, null); }
    if (fn === 'vault_put') { sv.vault.set(a.p_id, a.p_blob); return fim(200, null); } if (fn === 'vault_get') return fim(200, sv.vault.get(a.p_id) || null); if (fn === 'vault_del') { sv.vault.delete(a.p_id); return fim(200, null); }
    if (/^g/.test(fn)) { if (!uid) return fim(401, { code: '42501', message: 'x' }); if (fn === 'gvault_get') return fim(200, sv.gv.get(uid) || null); if (fn === 'gvault_put') { sv.gv.set(uid, a.p_blob); return fim(200, null); } if (fn === 'gvault_del') { sv.gv.delete(uid); return fim(200, null); } if (fn === 'gaccount_del') { sv.gv.delete(uid); sv.users.delete(uid); return fim(200, null); } }
    return fim(200, null);
  }
  async github(sv, p, r, j) { // API de conteúdos do GitHub, com sha, 409 em conflito
    const u = new URL(r.request().url()), f = sv.falha && sv.falha('gh', p, u.pathname + ' ' + r.request().method()), pt = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/, ''), m = r.request().method(), raw = /raw/.test(r.request().headers().accept || ''); sv.log.push([p.nome, m, pt]);
    if (f === 'pedido') return r.abort(); const fim = (st, x) => f === 'resposta' ? r.abort().catch(() => { }) : j(st, x);
    if (!pt) return fim(200, { private: true, permissions: { push: true } });
    const k = pt.replace('/contents/', ''); 
    if (m === 'PUT') { const b = JSON.parse(r.request().postData()), e = sv.gh.get(k); if (e ? b.sha !== e.sha : b.sha) return fim(b.sha ? 409 : 422, { message: 'sha' }); const sha = 's' + (++sv.seq); sv.gh.set(k, { sha, c: b.content }); return fim(200, { content: { sha } }); }
    if (m === 'DELETE') { sv.gh.delete(k); return fim(200, {}); }
    const e = sv.gh.get(k); if (e) return raw ? r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: Buffer.from(e.c, 'base64') }) : fim(200, { sha: e.sha, content: e.c });
    const L = [...sv.gh].filter(([x]) => x.startsWith(k + '/')).map(([x, e]) => ({ name: x.slice(k.length + 1), sha: e.sha })); return L.length ? fim(200, L) : fim(404, {});
  }
}
// registos de todos os tipos, escritos pela própria app (put e setS)
const SEMEIA = q => { const H = 36e5, now = Date.now(), t = q.tag || '', id = i => (now - i * 7 * H).toString(36).padStart(9, '0') + t + i; setS({ name: q.nome || 'Bia', dob: q.dob || '2026-09-01', bw: 3.2, bl: 50, sex: 'f', carers: ['Avó', 'Tia'], gapH: 3, meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }, { id: 'ferro', name: 'Ferro', everyH: 12, at: '08:00', on: false }], mods: { pump: false, tummy: true, stash: true, miles: true, growth: true, appts: true } }, true);
  for (let i = 0; i < q.n; i++) { const ts = now - i * 7 * H - 5e6, b = { id: id(i), ts, by: i % 3 ? 'Mãe' : 'Pai' }, T = [{ k: 'feed', m: 'bottle', ml: 90 + i, milk: 'formula', note: 'ç ã "' + i + '" <b>' }, { k: 'feed', m: 'breast', lm: 10, rm: 5, s0: 'L', s1: 'R', end: ts + 9e5 }, { k: 'feed', m: 'solid', food: 'pera ' + i, reaction: 'bem' }, { k: 'nappy', w: true, d: true, col: 'yellow', cons: 'soft' }, { k: 'sleep', type: 'nap', loc: 'cot', end: ts + 3e6 }, { k: 'pump', ml: 60, side: 'L', dur: 12 }, { k: 'med', mid: 'vitd', name: 'Vitamina D', dose: '1 gota' }, { k: 'temp', c: 37.4 }, { k: 'note', text: 'nota ' + i + ' 👶\nlinha', mood: 'calm' }, { k: 'sym', text: 'tosse' }, { k: 'tummy', end: ts + 6e5 }, { k: 'stash', ml: 100, loc: 'freezer', locTs: ts }, { k: 'growth', kg: 5.1, cm: 58, hc: 39, date: ts }, { k: 'q', text: 'pergunta ' + i, answer: 'sim' }]; const r = put({ ...b, ...T[i % T.length] }, true); if (i % 23 === 22) put({ ...r, x: 1 }, true); }
  put({ ...recs.get('a-v2m'), done: true, ts: now - 9e8, note: 'braço' }, true); put({ ...recs.get('m-03'), done: true, ts: now - 8e8 }, true); put({ id: newId(), k: 'appt', cat: 'visit', title: 'Pediatra', date: now + 9e8, ts: now + 9e8 }, true); if (q.vivo) put({ id: newId(), k: 'sleep', type: 'night', loc: 'cot', ts: now - 6e5 }, true); return recs.size; };
// enche o localStorage; folga = caracteres livres
const ENCHE = f => { let s = 'x'.repeat(1 << 20), k = 0; while (s.length) { try { localStorage.setItem('lixo' + k, s); k++; } catch (e) { s = s.slice(0, s.length >> 1); } } let livre = 0; localStorage.removeItem('lixo' + (k - 1)); for (let m = 1 << 21; m >= 1; m >>= 1) try { localStorage.setItem('lixofim', 'y'.repeat(livre + m)); livre += m; } catch (e) { } localStorage.setItem('lixofim', 'y'.repeat(Math.max(0, livre - f))); };
const ESVAZIA = () => { for (const k of Object.keys(localStorage)) if (/^lixo/.test(k)) localStorage.removeItem(k); };
module.exports = { Banco, ok, info, dif, limpo, J, V, SEMEIA, ENCHE, ESVAZIA, fim: async B => { await B.fecha(); console.log(`${n - bad}/${n} passaram`); process.exit(bad ? 1 : 0); } };
