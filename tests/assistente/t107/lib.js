'use strict';
/* Peças comuns dos ensaios de Ensaios da 107 (t107-atualizar, t107-dois, t107-morta, t107-hora, t107-toques). Só dados inventados.
   As versões antigas são as verdadeiras, tiradas da história do repositório (num clone sem história: git fetch --unshallow).
   O servidor de família é imitado com as regras de supabase/schema.sql (dados102c.test.js); nada sai desta máquina.
   APP=<pasta> corre contra outra versão da app. VER=1 mostra os pormenores também do que passa. */
process.env.TZ = 'Europe/Lisbon';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const RAIZ = path.join(__dirname, '../../..'), APP = path.resolve(process.env.APP || path.join(RAIZ, 'web-beta')), MIN = 6e4, H = 36e5, J = JSON.stringify;
const COMMIT = { 104: 'abbb826', 105: 'c65c666', 106: '8b7042d' }; let tmp = null; const lidas = {};
// a pasta da app de uma versão: 104, 105 e 106 verdadeiras, ou a nova
function versao(v) {
  if (!COMMIT[v]) return APP; if (lidas[v]) return lidas[v]; if (!tmp) { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't107-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); }
  const d = path.join(tmp, 'v' + v); fs.mkdirSync(d); execSync(`git archive ${COMMIT[v]} web-beta | tar -x -C "${d}"`, { cwd: RAIZ }); const w = path.join(d, 'web-beta');
  if (!new RegExp(`APP_VER = ${v}\\b`).test(fs.readFileSync(path.join(w, 'extras.js'), 'utf8'))) throw new Error(`o commit ${COMMIT[v]} não é a versão ${v}`); return lidas[v] = w;
}
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const sites = [];
// um site; o.dir pode mudar a meio (uma publicação). monta: '/' ou '/beta/'
async function site(dir, monta = '/') {
  const o = { dir }, srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (!p.startsWith(monta)) { r.writeHead(404); return r.end(); } p = '/' + p.slice(monta.length); if (p.endsWith('/')) p += 'index.html'; if (p === '/vazio.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<p>'); } fs.readFile(path.join(o.dir, path.normalize(p)), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); sites.push(srv); return Object.assign(o, { srv, url: `http://127.0.0.1:${srv.address().port}${monta}` });
}

// ---------- resultados ----------
let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c && !process.env.VER || d === undefined ? '' : ' · ' + J(d).slice(0, 900))); return !!c; };
const info = (m, d) => console.log('i ' + m + (d === undefined ? '' : ' · ' + J(d)));
// corre as cenas pedidas (argumento 1: cena,cena). Uma cena que rebenta conta como falha, com a mensagem, e as outras correm na mesma
async function corre(cenas, prepara) {
  const a = process.argv[2] || '', only = a.startsWith('http') || !a ? null : a.split(','), mal = only && only.filter(x => !cenas[x]); if (mal && mal.length) { console.error('cena desconhecida: ' + mal + '. Existem: ' + Object.keys(cenas)); process.exit(2); }
  const x = await prepara(); for (const [k, f] of Object.entries(cenas)) if (!only || only.includes(k)) { console.log('— ' + k); try { await f(x); } catch (e) { ok(`${k}: a cena chega ao fim`, false, e.message.split('\n').filter(l => l.trim()).slice(0, 3).join(' | ')); if (process.env.VER) console.log(e.stack); } for (const c of x.b.contexts()) await c.close().catch(() => { }); }
  await x.b.close(); for (const s of sites) s.close(); console.log(`\n${n - bad}/${n} passaram`); process.exit(bad ? 1 : 0);
}

// ---------- comparar registos ----------
const canon = r => J(Object.keys(r).sort().map(k => [k, r[k]]));
// o que falta, o que há a mais e o que mudou, campo a campo. sem: campos que se deixam de fora
function dif(A, B, sem = []) {
  const a = new Map(A.map(r => [r.id, r])), b = new Map(B.map(r => [r.id, r])), d = { faltam: [...a.keys()].filter(i => !b.has(i)), aMais: [...b.keys()].filter(i => !a.has(i)), dobro: B.length - b.size, mudou: [] };
  for (const [i, r] of a) if (b.has(i)) for (const k of new Set([...Object.keys(r), ...Object.keys(b.get(i))])) if (!sem.includes(k) && J(r[k]) !== J(b.get(i)[k])) d.mudou.push([i, k, r[k], b.get(i)[k]]);
  d.nada = !d.faltam.length && !d.aMais.length && !d.dobro && !d.mudou.length; d.mudou = d.mudou.slice(0, 5); d.faltam = d.faltam.slice(0, 5); d.aMais = d.aMais.slice(0, 5); return d;
}
const mem = p => p.evaluate(() => [...recs.values()].map(r => JSON.parse(JSON.stringify(r)))), disco = p => p.evaluate(() => JSON.parse(localStorage.getItem(LS.pre + 'buckets') || '[]').map(b => 'b:' + b).concat('rem').flatMap(k => JSON.parse(localStorage.getItem(LS.pre + k) || '[]')));
const get = (p, id) => p.evaluate(id => recs.get(id) ? JSON.parse(JSON.stringify(recs.get(id))) : null, id);
const texto = p => p.evaluate(() => [document.querySelector('#view'), document.body.classList.contains('open') ? document.querySelector('#sheet') : null, document.querySelector('#toast.on')].filter(Boolean).map(e => e.innerText).join('\n').replace(/[\u2060\u200b]/g, ''));

// ---------- telemóveis com a hora mandada pelo ensaio ----------
// B.V: a hora certa, a mesma para todos; só anda com B.passa(ms). p.skew: quanto o relógio desse telemóvel está errado.
// A rede só existe durante sync(): nada corre sozinho.
class Banco {
  constructor(b, t0 = Date.UTC(2026, 11, 22, 10)) { this.b = b; this.V = t0; this.S = {}; }
  servidor() { return { fams: {}, recs: new Map(), seq: 0, down: null, np: 0 }; }
  async tel(sv, v = 107, skew = 0) {
    const s = this.S[v] = this.S[v] || await site(versao(v)), c = await this.b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 412, height: 915 }, hasTouch: true }), p = await c.newPage(); Object.assign(p, { v, skew, sv, site: s, errs: [], nome: 'p' + (sv ? ++sv.np : 0) + '/' + v });
    await c.route(u => !u.href.startsWith('http://127.0.0.1'), async r => {
      const fn = (r.request().url().match(/rpc\/(\w+)/) || [])[1]; if (!fn || !sv) return r.abort(); const a = JSON.parse(r.request().postData() || '{}'), j = (st, x) => r.fulfill({ status: st, contentType: 'application/json', body: J(x) }).catch(() => { }), q = sv.down && sv.down(fn, p); if (q === 'pedido') return r.abort();
      if (fn === 'fam_create') { sv.fams[a.p_fam] = a.p_wkey; return j(200, null); }
      if (fn === 'rec_pull') { const L = [...sv.recs.values()].filter(x => x.fam === a.p_fam && x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500).map(({ id, u, d, seq }) => ({ id, u, d, seq })); return q ? r.abort() : j(200, L); }
      if (fn === 'rec_push') { if (sv.fams[a.p_fam] !== a.p_wkey) return j(400, { message: 'forbidden', code: 'P0001' }); if (a.p_rows.length > 200) return j(400, { message: 'too_many' }); for (const x of a.p_rows) { const k = a.p_fam + x.id, e = sv.recs.get(k); if (!e || x.u > e.u) sv.recs.set(k, { fam: a.p_fam, ...x, seq: ++sv.seq }); } return q ? r.abort() : j(200, sv.seq); }
      return j(200, null); });
    await c.addInitScript(t => {
      const D = Date; window.__t = +localStorage.getItem('__t') || t; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(window.__t); } static now() { return window.__t; } };
      window.__net = false; Object.defineProperty(Navigator.prototype, 'onLine', { get: () => window.__net });
      if (!localStorage.getItem('bt:hideInstall')) { const w = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); w('me', 'Mãe'); w('ver', 9999); w('hideInstall', true); localStorage.setItem('btp:lang', '"pt"'); } }, this.V + skew);
    p.on('pageerror', e => p.errs.push(e.message)); await p.goto(s.url); await this.pronto(p); return p;
  }
  async pronto(p) { await p.waitForFunction(() => typeof cloudSync === 'function' && typeof A === 'object' && typeof SV !== 'undefined' && SV.ready); await p.evaluate(() => Promise.race([SV.ready, new Promise(k => setTimeout(k, 4000))])); }
  passa(ms) { this.V += ms; }
  // corre f no telemóvel, à hora dele
  no(p, f, a) { return p.evaluate(([src, a, t]) => { window.__t = t; localStorage.setItem('__t', String(t)); try { lastTap = ['', 0]; } catch (e) { } return (0, eval)('(' + src + ')')(a); }, [f.toString(), a, this.V + p.skew]); }
  async sync(p) { await this.no(p, async () => { window.__net = true; const w = async () => { while (syncSt.busy) await new Promise(k => setTimeout(k, 4)); }; await w(); await syncNow(); await w(); window.__net = false; }); }
  async reabre(p) { await this.no(p, () => 0); await p.reload(); await this.pronto(p); }
  // a app no ecrã Hoje, desenhada de novo a esta hora
  async hoje(p) { await this.no(p, () => { if (document.body.classList.contains('open')) closeSheet(); tab = 'home'; render(true); tick(); }); return texto(p); }
  async familia(sv, vs, skews = []) {
    const L = []; for (let i = 0; i < vs.length; i++) L.push(await this.tel(sv, vs[i], skews[i] || 0)); const p = L[0];
    await this.no(p, () => { setS({ name: 'Bebé', dob: '2026-10-05', bw: 3.2, meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] }, true); const n = Date.now(), H = 36e5; for (let i = 0; i < 6; i++) put({ id: newId() + 'b' + i, k: 'feed', m: 'bottle', ml: 100 + i, milk: 'formula', note: 'n' + i, ts: n - (i + 1) * 4 * H }, true); for (let i = 0; i < 4; i++) put({ id: newId() + 's' + i, k: 'sleep', type: 'nap', loc: 'cot', ts: n - (i + 1) * 5 * H, end: n - (i + 1) * 5 * H + H }, true); put({ id: newId() + 'm', k: 'feed', m: 'breast', ts: n - 9 * H, end: n - 9 * H + 15 * 6e4, lm: 9, rm: 6, s0: 'L', s1: 'R' }, true); put({ id: newId() + 'p', k: 'pump', ts: n - 7 * H, ml: 80, side: 'B', dur: 15 }, true); put({ id: newId() + 't', k: 'tummy', ts: n - 6 * H, end: n - 6 * H + 5 * 6e4 }, true); put({ id: newId() + 'x', k: 'note', text: 'nota', ts: n - 5 * H }, true); });
    this.passa(1000); await this.no(p, async () => { window.__net = true; await CLOUD_ACTIONS.famnew(); window.__net = false; }); await this.sync(p); const cod = await p.evaluate(() => 'AF2.' + syncCfg.sec);
    for (const q of L.slice(1)) { this.passa(1000); await this.no(q, async c => { window.__net = true; await cloudJoin(c); if (cloudJoin.code) await CLOUD_ACTIONS.joinok(); while (syncSt.busy) await new Promise(k => setTimeout(k, 4)); if (document.body.classList.contains('open')) closeSheet(); window.__net = false; }, cod); await this.sync(q); }
    this.passa(1000); await this.sync(p); for (const q of L) await this.sync(q); this.base = await this.vivos(p); return L;
  }
  async vivos(p) { return (await mem(p)).filter(r => r.u > 0); }
  // o que a app deixou para daqui a 3 s verdadeiros (os lembretes, e a linha que cada telemóvel escreve de si no turno) faz-se já, à hora do ensaio:
  // numa máquina lenta calhava entre a leitura da memória e a do disco, e pareciam diferentes
  pendente(p) { return this.no(p, async () => { if (typeof scheduleNative !== 'function') return; clearTimeout(nnT); await scheduleNative(); }); }
  // todos sincronizam até ninguém ter nada a enviar; a ordem é a da lista
  async assenta(sv, L, pend) { let calmo = 0; for (let v = 0; v < 12 && calmo < 2; v++) { const a = sv.seq; for (const p of L) { this.passa(700); if (pend) await this.pendente(p); await this.sync(p); } calmo = sv.seq === a ? calmo + 1 : 0; } return calmo >= 2; }
  // memória, disco e servidor iguais em todos, e os registos que já lá estavam como estavam
  async certo(m, sv, L, sem = []) {
    const para = await this.assenta(sv, L, true), M = await this.vivos(L[0]), R = []; for (const p of L) R.push(dif(M, await this.vivos(p)), dif(M, (await disco(p)).filter(r => r.u > 0)));
    const S = [...sv.recs.values()], u = new Map(M.map(r => [r.id, r.u])), base = dif(this.base.filter(r => !sem.includes(r.id)), M.filter(r => this.base.some(x => x.id === r.id && !sem.includes(x.id)))), errs = L.flatMap(p => p.errs);
    ok(m + ': os telemóveis e o servidor ficam iguais, e os envios param', para && R.every(d => d.nada) && S.length === M.length && S.every(x => u.get(x.id) === x.u), { para, dif: R.filter(d => !d.nada)[0], servidor: S.length, memoria: M.length });
    ok(m + ': os outros registos ficam como estavam, e ninguém dá erros', base.nada && !errs.length, { base, errs }); return M;
  }
}
module.exports = { RAIZ, APP, MIN, H, J, chromium, versao, site, ok, info, corre, canon, dif, mem, disco, get, texto, Banco };
