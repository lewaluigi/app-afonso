'use strict';
/* Base dos ensaios da passagem GitHub -> família cifrada. GitHub (API de conteúdos) e servidor (supabase/schema.sql)
   imitados em memória; nada sai deste computador. Escrito de raiz, sem usar tests/. */
const { chromium } = require('playwright'), crypto = require('crypto'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.env.RAIZ || path.join(__dirname, '../../..')), NEW = path.join(ROOT, 'web-beta'), OLD = v => (process.env.VERSOES || '/home/testes/live') + '/' + v + '/web';
const TOKEN = 'tok-de-ensaio-NAO-REAL', REPO = 'pessoa/dados';
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function serve() { const s = { root: NEW }; const h = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(s.root, path.normalize(p)), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }); }); await new Promise(o => h.listen(0, '127.0.0.1', o)); s.url = `http://127.0.0.1:${h.address().port}/`; s.close = () => h.close(); return s; }
const bucket = r => r.k === 'mile' ? 'miles' : !['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'note', 'sym', 'tummy', 'stash'].includes(r.k) ? 'core' : (d => d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'))(new Date(parseInt(r.id.slice(0, 9), 36)));
const sha = s => crypto.createHash('sha1').update(s).digest('hex'), s256 = s => crypto.createHash('sha256').update(s).digest('hex');
function world() { return { files: new Map(), fams: new Map(), seq: 0, log: [], leak: [], fault: null }; }
const putFiles = (w, recs) => { const o = {}; for (const r of recs) (o[bucket(r)] = o[bucket(r)] || []).push(r); for (const b in o) w.files.set('data/' + b + '.json', '[\n' + o[b].map(r => JSON.stringify(r)).join(',\n') + '\n]\n'); };
const repoRecs = w => { const m = new Map(); for (const [p, t] of w.files) if (p.startsWith('data/')) { let a = []; try { a = JSON.parse(t); } catch (e) { continue; } if (Array.isArray(a)) for (const r of a) if (r && r.id) m.set(r.id, r); } return m; };
/* fault(info) -> undefined | 'antes' (não chega) | 'perdida' (chega e a resposta perde-se) | '500' | número de ms de espera */
async function routes(ctx, w, who = '') {
  const go = async (route, info, work) => {
    w.log.push(info); let f = w.fault && await w.fault(info); if (typeof f === 'number') { await sleep(f); f = null; }
    try {
      if (f === 'antes') return await route.abort('failed'); if (f === '500') return await route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"boom"}' });
      if (f === 'fica') return; // nunca responde
      const [st, body, type] = work(); if (f === 'perdida') return await route.abort('failed');
      await route.fulfill({ status: st, contentType: type || 'application/json', body: typeof body === 'string' && type ? body : JSON.stringify(body) });
    } catch (e) { }
  };
  await ctx.route(u => !/^127\.0\.0\.1$/.test(u.hostname), r => { w.log.push({ who, op: 'FORA ' + r.request().url() }); return r.abort(); });
  await ctx.route(/api\.github\.com\//, r => {
    const q = r.request(), u = new URL(q.url()), p = decodeURIComponent(u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/, '')), M = q.method(), raw = /raw/.test(q.headers().accept || '');
    return go(r, { who, api: 'gh', op: M + ' ' + p, t: Date.now() }, () => {
      if ((q.headers().authorization || '') !== 'Bearer ' + TOKEN) return [401, { message: 'Bad credentials' }];
      if (p === '') return [200, { private: true, permissions: { push: true } }];
      const f = p.replace(/^\/contents\//, ''), cur = w.files.get(f);
      if (M === 'GET') {
        if (cur != null) { if (raw) return [200, cur, 'application/vnd.github.raw+json']; const big = Buffer.byteLength(cur) > 1048576; return [200, { type: 'file', name: path.basename(f), path: f, sha: sha(cur), size: Buffer.byteLength(cur), encoding: big ? 'none' : 'base64', content: big ? '' : Buffer.from(cur).toString('base64').replace(/(.{60})/g, '$1\n') }]; }
        const l = [...w.files].sort((x, y) => x[0] < y[0] ? -1 : 1).filter(([n]) => n.startsWith(f + '/')).map(([n, t]) => ({ type: 'file', name: path.basename(n), path: n, sha: sha(t), size: Buffer.byteLength(t) })); return l.length ? [200, l] : [404, { message: 'Not Found' }];
      }
      const b = JSON.parse(q.postData());
      if (M === 'PUT') { if (cur != null && !b.sha) return [422, { message: 'sha wasn\'t supplied' }]; if (b.sha && (cur == null || b.sha !== sha(cur))) return [409, { message: 'does not match' }]; const t = Buffer.from(b.content, 'base64').toString(); w.files.set(f, t); return [cur == null ? 201 : 200, { content: { sha: sha(t) } }]; }
      if (M === 'DELETE') { if (cur == null) return [404, {}]; if (b.sha !== sha(cur)) return [409, {}]; w.files.delete(f); return [200, {}]; }
      return [404, {}];
    });
  });
  await ctx.route(/supabase\.co\//, r => {
    const fn = (r.request().url().match(/rpc\/(\w+)/) || [])[1] || '?', txt = r.request().postData() || '{}', a = JSON.parse(txt);
    return go(r, { who, api: 'sb', op: fn, n: a.p_rows && a.p_rows.length, fam: a.p_fam, t: Date.now() }, () => {
      const ex = m => [400, { code: 'P0001', message: m }], fam = w.fams.get(a.p_fam);
      // (three bytes, «"k"», turn up by chance in one of some 60 000 encrypted records: the name with its colon does not, and what is in clear can be read almost whole)
      const claro = x => { const b = Buffer.from(x.d, 'base64url'), t = b.toString('latin1'), lidos = b.filter(c => c > 31 && c < 127).length / b.length; if (process.env.ACASO && /"k"|"ts"/.test(t)) console.log('    acaso:', fn, x.id, 'bytes que se leem', lidos.toFixed(2), 'de', b.length); return /"(?:k|ts|id|u)":/.test(t) || lidos > .8; };
      if (/\\?"(k|ts|name|by|token)\\?":/.test(txt) || txt.includes(TOKEN) || (a.p_rows || []).some(x => Object.keys(x).sort().join() !== 'd,id,u' || !/^[\w-]+$/.test(x.d) || claro(x))) w.leak.push(fn);
      if (fn === 'fam_create') { if (fam) return [409, { code: '23505', message: 'duplicate key' }]; w.fams.set(a.p_fam, { wk: s256(a.p_wkey), rows: new Map() }); return [204, null]; }
      if (fn === 'rec_pull') return [200, fam ? [...fam.rows.values()].filter(x => x.seq > (a.p_since || 0)).sort((x, y) => x.seq - y.seq).slice(0, 500) : []];
      if (fn === 'rec_push') {
        if (!fam || fam.wk !== s256(a.p_wkey || '')) return ex('forbidden'); if (a.p_rows.length > 200) return ex('too_many'); if (fam.rows.size + a.p_rows.length > 60000) return ex('family_full');
        if (a.p_rows.some(x => !Number.isInteger(x.u))) return [400, { code: '22P02', message: 'invalid input syntax for type bigint' }];
        for (const x of a.p_rows) { if (x.d.length > 120000) continue; const o = fam.rows.get(x.id); if (!o || x.u > o.u) fam.rows.set(x.id, { id: x.id, u: x.u, d: x.d, seq: ++w.seq }); }
        return [200, Math.max(0, ...[...fam.rows.values()].map(x => x.seq))];
      }
      if (fn === 'fam_delete') { if (!fam || fam.wk !== s256(a.p_wkey || '')) return ex('forbidden'); w.fams.delete(a.p_fam); return [204, null]; }
      if (fn === 'schema_version') return [200, { v: 2, fns: [], denied: [] }];
      return [404, { code: 'PGRST202', message: 'no' }];
    });
  });
}
// o que o servidor tem, decifrado aqui com o segredo da família
function famRecs(w, sec) {
  const id = s256('fam:' + sec).slice(0, 40), key = crypto.createHash('sha256').update('enc:' + sec).digest(), f = w.fams.get(id), m = new Map(); if (!f) return m;
  for (const row of f.rows.values()) { const b = Buffer.from(row.d, 'base64url'), d = crypto.createDecipheriv('aes-256-gcm', key, b.subarray(0, 12)); d.setAuthTag(b.subarray(-16)); const r = JSON.parse(Buffer.concat([d.update(b.subarray(12, -16)), d.final()]).toString()); if (r.id !== row.id || r.u !== row.u) throw new Error('linha trocada'); m.set(r.id, r); }
  return m;
}
const canon = r => JSON.stringify(Object.keys(r).sort().map(k => [k, r[k]]));
// tudo o que alguém escreveu (u > 0); as sementes (u: 0) são iguais em todos os telemóveis e a app cria-as sozinha
const real = m => new Map([...m].filter(([, r]) => r.u > 0));
function union(...ms) { const o = new Map(); for (const m of ms) for (const [id, r] of m) if (!o.has(id) || (r.u || 0) > (o.get(id).u || 0)) o.set(id, r); return o; }
function diff(want, got) {
  const lost = [], extra = [], fields = [];
  for (const [id, r] of want) { const g = got.get(id); if (!g) { lost.push(id); continue; } if (canon(r) !== canon(g)) for (const k of new Set([...Object.keys(r), ...Object.keys(g)])) if (JSON.stringify(r[k]) !== JSON.stringify(g[k])) fields.push(`${id}.${k}: ${JSON.stringify(r[k])} -> ${JSON.stringify(g[k])}`); }
  for (const id of got.keys()) if (!want.has(id)) extra.push(id);
  return { lost, extra, fields, ok: !lost.length && !extra.length && !fields.length, txt: `perdidos ${lost.length}, a mais ${extra.length}, campos diferentes ${fields.length}${fields.length ? ' [' + fields.slice(0, 3).join(' | ').slice(0, 300) + ']' : ''}${lost.length ? ' [' + lost.slice(0, 3) + ']' : ''}` };
}
const cnt = m => { const a = [...real(m).values()]; return `${a.length} (${a.filter(r => r.x).length} apagados)`; };
// o que está escrito no telemóvel (não o que está em memória); também conta linhas repetidas
async function disk(pg, pre = 'bt:') {
  const o = await pg.evaluate(pre => { const g = k => JSON.parse(localStorage.getItem(pre + k)); return { rows: (g('buckets') || []).flatMap(b => g('b:' + b) || []), keys: (g('buckets') || []).length }; }, pre);
  const m = new Map(o.rows.map(r => [r.id, r])); m.dup = o.rows.length - m.size; return m;
}
const mem = async pg => new Map(await pg.evaluate(() => [...recs].map(([k, r]) => [k, JSON.parse(JSON.stringify(r))])));
const ls = (pg, k, pre = 'bt:') => pg.evaluate(k => JSON.parse(localStorage.getItem(k)), pre + k);
const tokenIn = pg => pg.evaluate(t => [...Object.keys(localStorage).filter(k => localStorage.getItem(k).includes(t)), ...Object.keys(sessionStorage).filter(k => sessionStorage.getItem(k).includes(t))], TOKEN);
// ---------- dados fixos ----------
const H = 36e5, NOW = Date.now(), T0 = NOW - 2 * H, KN = ['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'note', 'sym', 'tummy', 'stash'];
const mkid = (t, i) => t.toString(36).padStart(9, '0') + (i % 1679616).toString(36).padStart(4, '0');
function rec(i, u, more = {}) {
  const ts = T0 - i * 97 * 60e3, k = KN[i % 10], b = { id: mkid(ts, i), k, ts, by: i % 2 ? 'Pai' : 'Mãe', u };
  const X = { feed: i % 20 ? { m: 'breast', segs: [{ s: 'L', a: ts, b: ts + 6e5 }], lm: 10, rm: 0, s1: 'L', end: ts + 6e5 } : { m: 'bottle', ml: 60 + i % 90, milk: 'formula' }, sleep: { end: ts + H, type: 'nap', loc: 'cot' }, nappy: { w: true, d: i % 4 === 0, col: 'yellow' }, pump: { ml: 40.5, side: 'L' }, med: { mid: 'vitd', name: 'Vitamina D' }, temp: { c: 36.7 }, note: { text: 'nota ' + i + ' «çãé» 👶' }, sym: { text: 'tosse' }, tummy: { end: ts + 3e5 }, stash: { ml: 80, loc: 'fridge', date: ts } };
  return { ...b, ...X[k], ...more };
}
// repositório e telemóvel com tudo o que interessa: N ao todo; terços só no repositório, comuns, só no telemóvel
function sample(N) {
  const repo = new Map(), phone = new Map(), U = T0 - 5 * H, A = Math.floor(N / 3), add = (m, r) => m.set(r.id, r);
  for (let i = 0; i < N; i++) {
    const r = rec(i, U - i * 1000);
    if (i < A) add(repo, i % 15 === 0 ? { ...r, x: 1 } : r);                             // só no repositório (alguns apagados)
    else if (i < 2 * A) { const c = i % 6;                                                 // nos dois
      if (c === 0) { add(repo, r); add(phone, { ...r, note: 'emenda no telemóvel', u: r.u + 500 }); }
      else if (c === 1) { add(phone, r); add(repo, { ...r, note: 'emenda no outro', u: r.u + 500 }); }
      else if (c === 2) { add(repo, r); add(phone, { ...r, x: 1, u: r.u + 500 }); }
      else if (c === 3) { add(phone, r); add(repo, { ...r, x: 1, u: r.u + 500 }); }
      else { add(repo, r); add(phone, { ...r }); } }
    else add(phone, i % 15 === 0 ? { ...r, x: 1 } : r);                                   // só no telemóvel
  }
  add(repo, { id: 'settings', k: 'settings', name: 'Velho', dob: '2026-09-01', gapH: 3, u: U }); add(phone, { id: 'settings', k: 'settings', name: 'Bebé Um', dob: '2026-09-01', gapH: 5, carers: ['Avó'], meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }], u: U + 900 });
  add(repo, { id: 'g1', k: 'growth', ts: U, kg: 4.25, cm: 55.5, u: U }); add(phone, { id: 'm-00', k: 'mile', title: 'Primeiro sorriso social', o: 0, done: true, ts: U, u: U }); add(phone, { id: 'q1', k: 'q', text: 'pergunta', u: U });
  return { repo, phone };
}
function seedLS(phone, o = {}) {
  const pre = o.pre || 'bt:', by = {}, d = {}; for (const r of phone.values()) (by[bucket(r)] = by[bucket(r)] || []).push(r);
  for (const b in by) d[pre + 'b:' + b] = by[b]; const bs = Object.keys(by);
  return { ...d, [pre + 'buckets']: bs, [pre + 'dirty']: o.viewer ? [] : bs, [pre + 'sync']: { repo: REPO, token: TOKEN }, [pre + 'me']: o.viewer ? 'Visita' : o.me || 'Pai', ...(o.viewer ? { [pre + 'viewer']: true } : {}), [pre + 'ver']: 103, btpx: 0, 'btp:lang': 'pt', [pre + 'lastBackup']: '', ...(o.extra || {}) };
}
let br; const browser = async () => br || (br = await chromium.launch({ args: ['--disable-dev-shm-usage', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] /* nada sai da máquina, nem um pedido que escape ao route quando a janela fecha */ }));
// um telemóvel: contexto próprio
async function phone(srv, w, seed, who = 'A', opt = {}) {
  const c = await (await browser()).newContext({ serviceWorkers: 'block', viewport: { width: 390, height: 800 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' }); await routes(c, w, who);
  if (opt.init) await c.addInitScript(opt.init);
  if (seed) { await c.addInitScript(s => { if (localStorage.getItem('semeado')) return; for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); localStorage.setItem('semeado', '1'); }, seed); }
  c.open = async (u = '') => { const p = await c.newPage(); p.erros = []; p.on('pageerror', e => p.erros.push(e.message)); await p.goto(srv.url + u); await p.waitForFunction(() => typeof syncSt !== 'undefined' && typeof A !== 'undefined'); return p; };
  c.pg = await c.open(opt.hash || ''); return c;
}
const idle = pg => pg.waitForFunction(() => !syncSt.busy && (typeof ghMove === 'undefined' || !ghMove.busy), null, { timeout: 60e3 });
// passar pelos botões; devolve 'done' | 'gh' | 'fail'
async function move(pg, local) {
  await pg.evaluate(() => { A.ghmove(); }); await pg.click('#sheet [data-a="ghmovego"]' + (local ? '[data-v="local"]' : ':not([data-v])')); return moveEnd(pg);
}
const moveEnd = pg => pg.waitForFunction(() => document.querySelector('#ghm-done') ? 'done' : document.querySelector('#ghm-other') ? 'outro' : document.querySelector('#ghm-big') ? 'big' : /Não foi possível ler o repositório/.test(document.querySelector('#sheet').textContent) ? 'gh' : /Não foi possível passar/.test(document.querySelector('#sheet').textContent) ? 'fail' : false, null, { timeout: 90e3 }).then(h => h.jsonValue(), async e => { console.log('  ✗ à espera do fim da passagem, no ecrã: ' + await pg.evaluate(() => [document.body.className, document.querySelector('#sheet').innerText.replace(/\s+/g, ' ').slice(0, 400), JSON.stringify(ghMove), syncSt.busy, syncSt.err, 'aviso: ' + document.querySelector('#toast').innerText].join(' · ')).catch(x => x.message)); throw e; });
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? '  ok  ' : '  ✗   ') + m); return c; };
async function end(srv) { if (br) await br.close(); srv.close(); console.log(`\n${n - bad} de ${n} verificações certas${bad ? ', ' + bad + ' FALHARAM' : ''}`); process.exit(bad ? 1 : 0); }
module.exports = { serve, world, putFiles, repoRecs, routes, famRecs, real, union, diff, cnt, disk, mem, ls, tokenIn, rec, sample, seedLS, phone, idle, move, moveEnd, ok, end, sleep, OLD, NEW, TOKEN, REPO, T0, H, mkid, bucket, canon, browser };
