'use strict';
/* Bateria das várias hipóteses do reconhecimento (n-best, web-beta/hipoteses.js).
   Para as frases do gerador (sem ruído e com ruído leve), cria 5 hipóteses como as do Android: a certa e 4 com erros
   realistas do ditado (palavras coladas e partidas, vogais e consoantes trocadas, palavras curtas perdidas, números
   parecidos). A certa nem sempre vem em primeiro. Mede quantas vezes a escolha final é a certa (o mesmo texto) e
   quantas dá os registos certos, contra ficar sempre com a primeira hipótese do motor.
   Com --sem-certa, nenhuma das 5 é a certa: mede o que se recupera juntando as hipóteses.
   Uso: node tests/voz/hipoteses.js [--n 300] [--linguas pt,fr] [--sem-certa] [--relatorio ficheiro.md] */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { gerar, rng, LANGS } = require('./gerador.js'), { avaliar } = require('./avaliar.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('--n', 300), OUT = arg('--relatorio', null), ROOT = path.join(__dirname, '..', '..', 'web-beta');
const SEM = process.argv.includes('--sem-certa'), LS_ = (arg('--linguas', '') || LANGS.join(',')).split(',');
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

function serve() {
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const srv = http.createServer((q, s) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
    fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(b); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

// The mistakes a recogniser makes, on a phrase already written as heard (lower case, numbers in digits).
const SWAP = [[/v/g, 'b'], [/b/g, 'v'], [/ss/g, 'ç'], [/ch/g, 'x'], [/x/g, 'ch'], [/lh/g, 'li'], [/nh/g, 'ni'], [/z/g, 's'], [/s\b/g, 'z'], [/qu/g, 'k'], [/ão\b/g, 'am'], [/e\b/g, 'i'], [/o\b/g, 'u'], [/ou/g, 'o'], [/ph/g, 'f'], [/th/g, 't'], [/ll/g, 'y'], [/eau/g, 'o'], [/er\b/g, 'é']];
function corrupt(text, R) {
  let w = text.split(' ').filter(Boolean); const n = R.pick([1, 1, 2]);
  for (let k = 0; k < n && w.length > 1; k++) {
    const i = R.int(0, w.length - 1), x = w[i], op = R.pick(['glue', 'split', 'vowel', 'cons', 'cons', 'drop', 'num', 'num', 'near']);
    if (op === 'glue' && i < w.length - 1 && !/\d/.test(x + w[i + 1])) w.splice(i, 2, x + w[i + 1]);
    else if (op === 'split' && x.length >= 6 && !/\d/.test(x)) { const c = R.int(2, x.length - 3); w.splice(i, 1, x.slice(0, c), x.slice(c)); }
    else if (op === 'vowel' && x.length >= 4 && !/\d/.test(x)) { const vs = [...x].map((c, j) => /[aeiou]/.test(c) ? j : -1).filter(j => j > 0); if (vs.length) { const j = R.pick(vs); w[i] = x.slice(0, j) + R.pick('aeiou'.replace(x[j], '').split('')) + x.slice(j + 1); } }
    else if (op === 'cons' && !/\d/.test(x)) { const s = SWAP.filter(([re]) => { re.lastIndex = 0; return re.test(x); }); if (s.length) { const [re, to] = R.pick(s); re.lastIndex = 0; w[i] = x.replace(re, to); } }
    else if (op === 'drop' && x.length <= 3 && !/\d/.test(x)) w.splice(i, 1);
    else if (op === 'num') { const ds = w.map((y, j) => /^\d+$/.test(y) ? j : -1).filter(j => j >= 0); if (ds.length) { const j = R.pick(ds), v = +w[j]; w[j] = String(R.pick([v >= 100 ? v % 100 : v * 10, v + 10, Math.max(1, v - 10), v >= 10 ? Math.floor(v / 10) : v + 100])); } }
    else if (op === 'near' && x.length >= 5 && !/\d/.test(x)) w[i] = x.slice(0, -2) + R.pick(['ar', 'er', 'ou', 'eu', 'am']);
  }
  return w.join(' ');
}
// 5 hypotheses: 4 different wrong ones and the right one, at a position that is often not the first
function hyps(text, R) {
  const out = new Set(); let guard = 0;
  while (out.size < (SEM ? 5 : 4) && guard++ < 40) { const c = corrupt(text, R); if (c !== text) out.add(c); }
  const L = [...out]; if (SEM) return L; L.splice(Math.min(L.length, R.pick([0, 0, 1, 1, 2, 3, 4])), 0, text);
  return L;
}

module.exports = { hyps };
if (require.main === module) (async () => {
  const srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch(), rows = [], ex = [];
  for (const lang of LS_) {
    const ctx = await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang, timezoneId: TZ }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
    await p.goto(url); await p.waitForTimeout(400);
    await p.evaluate(() => { setS({ name: 'Bebé', dob: new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), meds: [{ id: 'm1', name: 'Vitamina D', at: '09:00' }] }, true); render(true); });
    const R = rng(4242 + lang.length), gen = gerar(lang, N, 77), items = [];
    gen.forEach((f, i) => { for (const lvl of [0, 1]) { const t = f.nivel[lvl].toLowerCase().replace(/[.,;:!?](?!\d)/g, ' ').replace(/\s+/g, ' ').trim(); const H = hyps(t, R); if (H.length > 1) items.push({ i, lvl, right: H.indexOf(t), H, now: new Date(new Date().setHours(0, 0, 0, 0) + f.tod * 60e3).getTime() }); } });
    for (let k = 0; k < items.length; k += 200) {
      const res = await p.evaluate(part => part.map(it => {
        const p = nbPick(it.H.map(t => ({ text: t, conf: -1 })), it.now), first = it.H[0];
        const plan = t => { try { return { recs: ledgerParse(t, it.now) }; } catch (e) { return { recs: [] }; } };
        return { pick: p.i, diffs: p.diffs.length, best: plan(p.text), first: plan(first) };
      }), items.slice(k, k + 200));
      res.forEach((r, j) => { const it = items[k + j], f = gen[it.i], a = avaliar(f.exp, r.best, it.now), o = avaliar(f.exp, r.first, it.now);
        const okR = !a.lost && !a.extra && a.ok === a.total, okF = !o.lost && !o.extra && o.ok === o.total;
        rows.push({ lang, lvl: it.lvl, same: r.pick === it.right, firstRight: it.right === 0, okR, okF, offered: r.pick === it.right || r.diffs > 0 });
        if (r.pick !== it.right && !okR && ex.length < 12 && lang === 'pt') ex.push([it.H[it.right], it.H[r.pick]]); });
    }
    if (errs.length) console.log(lang, 'erros na página:', errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  await b.close(); srv.close();
  const pc = (a, n) => n ? (100 * a / n).toFixed(1).replace('.', ',') + '%' : '—';
  const lines = ['# Várias hipóteses do reconhecimento (n-best)', '', `${N} frases do gerador por língua, sem ruído e com ruído leve; 5 hipóteses cada, ${SEM ? 'nenhuma é a certa' : 'a certa em primeiro só em cerca de 30%'}.`, '',
    '| Língua | Escolha certa (texto) | Registos certos com a escolha | Registos certos com a 1.ª hipótese |', '|---|---|---|---|'];
  for (const l of [...LS_, 'total']) { const r = l === 'total' ? rows : rows.filter(x => x.lang === l); lines.push(`| ${l} | ${pc(r.filter(x => x.same).length, r.length)} | ${pc(r.filter(x => x.okR).length, r.length)} | ${pc(r.filter(x => x.okF).length, r.length)} |`); }
  const all = rows.length, same = rows.filter(x => x.same).length, okR = rows.filter(x => x.okR).length, okF = rows.filter(x => x.okF).length;
  lines.push('', `Quando a escolha não é a certa, a certa fica disponível para escolher com um toque em ${pc(rows.filter(x => !x.same && x.offered).length, rows.filter(x => !x.same).length)} dos casos.`);
  if (ex.length) lines.push('', 'Exemplos (pt) em que a escolha não deu os registos certos (certa → escolhida):', '', ...ex.map(([a, c]) => `- «${a}» → «${c}»`));
  const txt = lines.join('\n') + '\n'; console.log(txt); if (OUT) fs.writeFileSync(OUT, txt);
  // the choice must beat taking the engine's first reading
  process.exit(okR > okF && (SEM || same > all * 0.5) ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
