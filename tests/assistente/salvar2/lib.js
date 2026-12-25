'use strict';
/* Base dos ensaios de 103 vindos do tester de perdas de dados. Só 127.0.0.1; servidor de família e GitHub simulados. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { ANDROID_TESTES } = require('../apk-falso.js');
const NEW = process.env.APP || path.join(__dirname, '../../../web-beta');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const canon = r => JSON.stringify(Object.keys(r).sort().map(k => [k, r[k]]));
const cmp = (A, B) => { const a = new Map(A.map(r => [r.id, r])), b = new Map(B.map(r => [r.id, r])); return { antes: A.length, depois: B.length, faltam: [...a.keys()].filter(i => !b.has(i)).length, aMais: [...b.keys()].filter(i => !a.has(i)).length, duplicados: B.length - b.size, mudados: [...a].filter(([i, r]) => b.has(i) && canon(r) !== canon(b.get(i))).length }; };
const igual = d => d.antes > 0 && !d.faltam && !d.aMais && !d.duplicados && !d.mudados;
let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (d === undefined ? '' : ' · ' + JSON.stringify(d))); };
const uns = L => L.filter(r => r.u > 0), vivos = L => L.filter(r => r.u > 0 && !r.x && r.id !== 'settings');
let b; const sites = [];
const cloud = () => ({ fams: {}, recs: [], seq: 0, calls: [], down: false, gh: null });
async function rota(c, sv) {
  await c.route(u => !u.href.startsWith('http://127.0.0.1'), async r => {
    if (!sv || sv.down) return r.abort(); const u = new URL(r.request().url()), H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, j = (s, x) => r.fulfill({ status: s, headers: H, contentType: 'application/json', body: JSON.stringify(x) });
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: H });
    if (u.host === 'api.github.com') { if (!sv.gh) return r.abort(); const x = sv.gh(u.pathname, r.request()); return x ? r.fulfill({ status: x[0], headers: H, contentType: 'application/json', body: typeof x[1] === 'string' ? x[1] : JSON.stringify(x[1]) }) : j(404, {}); }
    const m = /\/rpc\/(\w+)/.exec(u.pathname); if (!m) return r.abort(); const fn = m[1], a = JSON.parse(r.request().postData() || '{}'); sv.calls.push(fn); if (sv.wait) await sv.wait(fn);
    if (fn === 'schema_version') return j(200, { v: 2, fns: ['fam_create', 'rec_pull', 'rec_push', 'fam_delete', 'vault_put', 'vault_get', 'vault_del', 'gvault_put', 'gvault_get', 'gvault_del', 'gaccount_del', 'share_put', 'share_get', 'share_del'], denied: [] });
    if (fn === 'fam_create') { sv.fams[a.p_fam] = a.p_wkey; return j(200, true); }
    if (fn === 'rec_pull') return j(200, sv.recs.filter(x => x.fam === a.p_fam && x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500).map(({ id, u, d, seq }) => ({ id, u, d, seq })));
    if (fn === 'rec_push') { if (sv.fams[a.p_fam] !== a.p_wkey) return j(400, { message: 'forbidden', code: 'P0001' }); for (const x of a.p_rows) { const o = sv.recs.find(y => y.fam === a.p_fam && y.id === x.id); if (o) { if (x.u > o.u) Object.assign(o, x, { seq: ++sv.seq }); } else sv.recs.push({ fam: a.p_fam, ...x, seq: ++sv.seq }); } return j(200, sv.seq); }
    return j(200, null);
  });
}
const pronto = async p => { for (let i = 0; ; i++) try { return await pronta(p); } catch (e) { if (i > 3 || !/context was destroyed|navigation/i.test(e.message)) throw e; } }; // (a app abriu-se outra vez entretanto: espera-se por essa abertura)
const pronta = async p => { await p.waitForTimeout(300); await p.waitForFunction(() => document.readyState === 'complete' && typeof recs !== 'undefined' && typeof S === 'function'); await p.evaluate(async () => { if (typeof SV !== 'undefined') { await Promise.race([(async () => { await SV.ready; await svBusy; })(), new Promise(k => setTimeout(k, 4000))]); } }); await p.waitForTimeout(250); };
async function phone(dir = NEW, o = {}) {
  const s = { dir }; s.srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(s.dir, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(x); }); });
  await new Promise(k => s.srv.listen(0, '127.0.0.1', k)); s.url = `http://127.0.0.1:${s.srv.address().port}/`; sites.push(s);
  const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 390, height: 844 }, hasTouch: true }); await rota(c, o.sv); const fecha = c.close.bind(c); c.close = async () => { for (const p of c.pages()) await p.goto('about:blank').catch(() => { }); await fecha(); }; // nada sai para a rede ao fechar
  if (o.apk) await c.addInitScript(ANDROID_TESTES, { bk: true, nano: false, vosk: false });
  const p = await c.newPage(); p.site = s; p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto(s.url);
  if (!o.novo) { await p.evaluate(() => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('hideInstall', true); localStorage.setItem('btp:lang', '"pt"'); }); await p.reload(); }
  await pronto(p); return p;
}
const janela = async p => { const q = await p.context().newPage(); q.site = p.site; q.errs = []; q.on('pageerror', e => q.errs.push(e.message)); await q.goto(p.site.url); await pronto(q); return q; };
const abre = async p => { await p.reload(); await pronto(p); };
// parar a app, mudar o que está no telemóvel sem ela a correr, e abri-la
const parado = async (p, f, a) => { await p.route('**/vazio.html', r => r.fulfill({ contentType: 'text/html', body: '<p>' })); await p.goto(p.site.url + 'vazio.html'); const x = await p.evaluate(f, a); return x; };
const volta = async p => { await p.goto(p.site.url); await pronto(p); };
// passaram horas: o diário das últimas mudanças (jrPut, T-103m) já expirou, e o que falta só está nas cópias
const horas = p => p.evaluate(() => typeof jrDrop === 'function' && jrDrop(() => true));
const mem = p => p.evaluate(() => [...recs.values()].map(r => ({ ...r })));
const disk = (p, pre = 'bt:') => p.evaluate(pre => JSON.parse(localStorage.getItem(pre + 'buckets') || '[]').flatMap(b => JSON.parse(localStorage.getItem(pre + 'b:' + b) || '[]')), pre);
const fill = (p, N, tag, name = 'Bia', dob = '2026-05-05', dias = 150) => p.evaluate(([N, tag, name, dob, dias]) => {
  setS({ name, dob, bw: 3.2, meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '10:30', on: true }], carers: ['Avó'] }, true); const now = Date.now(), tb = new Set();
  const F = [{ k: 'feed', m: 'bottle', ml: 120, milk: 'formula', note: 'ção "aspas" { } \\ 🍼 <b>' }, { k: 'feed', m: 'breast', lm: 10, rm: 5.5, s0: 'L', s1: 'R', D: 9e5 }, { k: 'nappy', w: 1, d: 1, col: 'yellow' }, { k: 'sleep', type: 'night', loc: 'cot', D: 72e5 }, { k: 'med', mid: 'vitd', name: 'Vitamina D', dose: '1 gota' }, { k: 'temp', c: 37.25 }, { k: 'note', text: 'linha 1\nlinha 2' }];
  for (let i = 0; i < N; i++) { const { D, ...f } = F[i % F.length], ts = now - 6e5 - Math.floor(i * dias * 864e5 / N), r = { id: ts.toString(36).padStart(9, '0') + tag + i.toString(36), ts, u: now, by: i % 2 ? 'Mãe' : 'Pai', ...f }; if (D) r.end = ts + D; if (i % 41 === 40) r.x = 1; recs.set(r.id, r); tb.add(bucketOf(r)); }
  cache = {}; for (const b of tb) { persist(b); touch(b); }
  put({ id: 'g' + tag, k: 'growth', ts: now, kg: 5.12, cm: 58 }, true); put({ ...recs.get('a-v2m'), date: now - 1e8, note: 'dada' }, true); put({ ...recs.get('m-00'), date: now - 2e8 }, true); render(true);
}, [N, tag, name, dob, dias]);
const metas = p => p.evaluate(async () => { await svBusy; return svMetas(); }), copia = (p, why = 'diaria') => p.evaluate(w => svCopy(w), why);
const txt = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : ''), warn = p => p.evaluate(() => { tab = 'home'; render(true); return [...document.querySelectorAll('#bkwarn-slot, .alert')].map(x => x.innerText).join(' | '); });
const toca = async (p, a, v) => { await p.evaluate(([a, v]) => { const el = [...document.querySelectorAll(`[data-a="${a}"]`)].find(x => v == null || x.dataset.v === v); if (!el) throw new Error('sem botão ' + a); el.click(); }, [a, v]); await p.waitForTimeout(700); };
const ficheiro = async (p, text) => { await p.evaluate(() => svSheet()); await p.setInputFiles('#sv-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(text) }); await p.waitForTimeout(900); return p.evaluate(() => (document.querySelector('#bk-out') || {}).innerText || ''); };
const novo = (p, note) => p.evaluate(note => put({ id: newId(), k: 'note', text: note, ts: Date.now() }, true).id, note);
const semIdb = p => p.addInitScript(() => { const o = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, v) { if (/interno/.test(n) && !window.__idbok) throw new Error('fechada'); return o.call(this, n, v); }; });
const corre = async cenas => { b = await chromium.launch(); const only = process.argv[2]; for (const [k, f] of Object.entries(cenas)) if (!only || only.split(',').includes(k)) { console.log('— ' + k); try { await f(); } catch (e) { ok('cena ' + k + ' rebentou: ' + e.message.split('\n')[0], false, e.stack.split('\n').slice(0, 4)); } for (const c of b.contexts()) await c.close(); } await b.close(); for (const s of sites) s.srv.close(); console.log(`\n${n - bad}/${n} passaram`); process.exit(bad ? 1 : 0); };
module.exports = { NEW, cmp, igual, ok, uns, vivos, cloud, pronto, phone, janela, abre, parado, horas, volta, mem, disk, fill, metas, copia, txt, warn, toca, ficheiro, novo, semIdb, corre, canon };
// telemóvel cheio de verdade: o Chromium recusa as escritas na IndexedDB (QuotaExceededError ao fechar a transação)
module.exports.cheio = async (p, sim = true) => { const c = await p.context().newCDPSession(p); const o = new URL(p.site.url).origin; if (sim) { await c.send('Storage.overrideQuotaForOrigin', { origin: o, quotaSize: 1 }); await p.waitForTimeout(32000); /* o Chromium guarda o espaço livre durante 30 s */ } else await c.send('Storage.overrideQuotaForOrigin', { origin: o }); p.__cdp = c; };
module.exports.lidas = p => p.evaluate(async () => { await svBusy; const o = []; for (const m of await svMetas()) { const l = await svRead(m); o.push({ pre: m.pre, why: m.why, n: m.n, gone: !!m.gone, lidos: l ? l.filter(svLive).length : null }); } return o; });
module.exports.doisBebes = async (fn, n1, n2) => { const { phone, fill, pronto } = module.exports; const p = await phone(); await fill(p, n1, 'p'); await p.evaluate(() => babyNew({ me: 'Mãe', ver: 9999 })); await p.waitForTimeout(1200); await pronto(p); await fill(p, n2, 'r', 'Rui', '2026-01-02'); return p; };
module.exports.vai = async (p, v) => { await Promise.all([p.waitForNavigation(), p.evaluate(v => EXTRA_ACTIONS.babygo({ v }), v)]); await module.exports.pronto(p); };

// repositório GitHub simulado
module.exports.github = () => { const f = {}; let n = 0; const g = (path, req) => { const m = /\/contents\/(.*)$/.exec(decodeURIComponent(path)); if (!m) return [200, {}]; const k = m[1]; if (req.method() === 'PUT') { const b = JSON.parse(req.postData()); if (f[k] && b.sha !== f[k].sha) return [f[k] && !b.sha ? 422 : 409, {}]; f[k] = { sha: 's' + ++n, content: b.content }; return [200, { content: { sha: f[k].sha } }]; } if (req.method() === 'DELETE') { delete f[k]; return [200, {}]; } if (f[k]) return /raw/.test(req.headers().accept || '') ? [200, Buffer.from(f[k].content, 'base64').toString()] : [200, { name: k.split('/').pop(), sha: f[k].sha, content: f[k].content }]; const l = Object.keys(f).filter(x => x.startsWith(k + '/')); return l.length ? [200, l.map(x => ({ name: x.split('/').pop(), path: x, sha: f[x].sha }))] : [404, {}]; }; g.f = f; g.ler = k => JSON.parse(Buffer.from(f[k].content, 'base64').toString()); g.por = (k, v) => { f[k] = { sha: 's' + ++n, content: Buffer.from(JSON.stringify(v)).toString('base64') }; }; return g; };
