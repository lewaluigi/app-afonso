'use strict';
/* Correção por voz na confirmação (web-beta/corrigir.js), só na versão de testes.
   30 correções por língua: 10 tipos (valor, lado, tirar um registo, hora com um registo, hora sem dizer qual com dois
   registos, hora do registo dito, duração, temperatura, conteúdo da fralda, só "não") com 3 variantes cada.
   Quando não se sabe qual registo é, nada muda (nunca adivinha). Também: o botão «Corrigir a falar», a resposta no
   ecrã; desde a versão 95, também no live.
   Uso: node tests/assistente/corrigir.test.js */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.join(__dirname, '..', '..', 'web-beta');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x != null ? ' · ' + x : '')); } };
const H = { pt: { 9: 'nove', 10: 'dez', 11: 'onze' }, en: { 9: 'nine', 10: 'ten', 11: 'eleven' }, es: { 9: 'nueve', 10: 'diez', 11: 'once' }, fr: { 9: 'neuf', 10: 'dix', 11: 'onze' } };
// [base phrase, answer, check(records before, records after, why)]
const T = {
  pt: {
    bottle: (a, b) => [`biberão de ${a} ml de fórmula`, `não, eram ${b}`],
    side: (m, s) => [`deu mama na ${s === 'R' ? 'esquerda' : 'direita'} ${m} minutos`, `foi na ${s === 'R' ? 'direita' : 'esquerda'}`],
    del: v => [`biberão de 120 ml de fórmula e mudei a fralda com xixi`, `${v} a fralda`], delW: ['tira', 'apaga', 'remove'],
    at: h => [`mudei a fralda com cocó`, `não, foi às ${H.pt[h]}`],
    which: h => [`biberão de 120 ml de fórmula e mudei a fralda com xixi`, `não, foi às ${H.pt[h]}`],
    named: h => [`biberão de 120 ml de fórmula e mudei a fralda com xixi`, `a fralda foi às ${H.pt[h]} e meia`],
    len: d => [`dormiu 40 minutos`, `foram ${d} minutos`],
    temp: c => [`tem 38 de febre`, `eram ${Math.floor(c)}${c % 1 ? ' e meio' : ''}`],
    nappy: k => [k === 'w' ? `mudei a fralda com cocó` : `mudei a fralda com xixi`, k === 'w' ? `foi só xixi` : k === 'd' ? `foi só cocó` : `foi xixi e cocó`],
    no: x => [`biberão de 120 ml de fórmula`, x], noW: ['não', 'sim', 'ok']
  },
  en: {
    bottle: (a, b) => [`a bottle of ${a} ml of formula`, `no, it was ${b}`],
    side: (m, s) => [`breastfed on the ${s === 'R' ? 'left' : 'right'} side for ${m} minutes`, `it was the ${s === 'R' ? 'right' : 'left'} side`],
    del: v => [`a bottle of 120 ml of formula and changed a wet diaper`, `${v} the diaper`], delW: ['remove', 'delete', 'drop'],
    at: h => [`changed a dirty diaper`, `no, it was at ${H.en[h]}`],
    which: h => [`a bottle of 120 ml of formula and changed a wet diaper`, `no, it was at ${H.en[h]}`],
    named: h => [`a bottle of 120 ml of formula and changed a wet diaper`, `the diaper was at ${h}:30`],
    len: d => [`slept for 40 minutes`, `it was ${d} minutes`],
    temp: c => [`temperature of 38 degrees`, `it was ${c}`],
    nappy: k => [k === 'w' ? `changed a dirty diaper` : `changed a wet diaper`, k === 'w' ? `it was only wet` : k === 'd' ? `it was only dirty` : `it was wet and dirty`],
    no: x => [`a bottle of 120 ml of formula`, x], noW: ['no', 'yes', 'ok']
  },
  es: {
    bottle: (a, b) => [`biberón de ${a} ml de fórmula`, `no, eran ${b}`],
    side: (m, s) => [`le di el pecho ${s === 'R' ? 'izquierdo' : 'derecho'} ${m} minutos`, `fue el ${s === 'R' ? 'derecho' : 'izquierdo'}`],
    del: v => [`biberón de 120 ml de fórmula y cambié el pañal con pis`, `${v} el pañal`], delW: ['quita', 'borra', 'elimina'],
    at: h => [`cambié el pañal con caca`, `no, fue a las ${H.es[h]}`],
    which: h => [`biberón de 120 ml de fórmula y cambié el pañal con pis`, `no, fue a las ${H.es[h]}`],
    named: h => [`biberón de 120 ml de fórmula y cambié el pañal con pis`, `el pañal fue a las ${H.es[h]} y media`],
    len: d => [`durmió 40 minutos`, `fueron ${d} minutos`],
    temp: c => [`tiene 38 de fiebre`, `eran ${Math.floor(c)}${c % 1 ? ' y medio' : ''}`],
    nappy: k => [k === 'w' ? `cambié el pañal con caca` : `cambié el pañal con pis`, k === 'w' ? `solo fue pis` : k === 'd' ? `solo fue caca` : `fue pis y caca`],
    no: x => [`biberón de 120 ml de fórmula`, x], noW: ['no', 'sí', 'vale']
  },
  fr: {
    bottle: (a, b) => [`biberon de ${a} ml de lait infantile`, `non, c'était ${b}`],
    side: (m, s) => [`tétée au sein ${s === 'R' ? 'gauche' : 'droit'} ${m} minutes`, `c'était le ${s === 'R' ? 'droit' : 'gauche'}`],
    del: v => [`biberon de 120 ml de lait infantile et changé la couche avec pipi`, `${v} la couche`], delW: ['enlève', 'supprime', 'retire'],
    at: h => [`changé la couche avec caca`, `non, c'était à ${H.fr[h]} heures`],
    which: h => [`biberon de 120 ml de lait infantile et changé la couche avec pipi`, `non, c'était à ${H.fr[h]} heures`],
    named: h => [`biberon de 120 ml de lait infantile et changé la couche avec pipi`, `la couche c'était à ${H.fr[h]} heures et demie`],
    len: d => [`il a dormi 40 minutes`, `c'était ${d} minutes`],
    temp: c => [`il a 38 de fièvre`, `c'était ${Math.floor(c)}${c % 1 ? ' et demi' : ''}`],
    nappy: k => [k === 'w' ? `changé la couche avec caca` : `changé la couche avec pipi`, k === 'w' ? `c'était juste pipi` : k === 'd' ? `c'était juste caca` : `c'était pipi et caca`],
    no: x => [`biberon de 120 ml de lait infantile`, x], noW: ['non', 'oui', 'ok']
  }
};
const hr = ts => new Date(ts).getHours() + ':' + String(new Date(ts).getMinutes()).padStart(2, '0');
function cases(lang) {
  const t = T[lang], C = [];
  for (const [a, b] of [[120, 90], [150, 180], [60, 80]]) C.push(['valor', t.bottle(a, b), (A, B) => B.length === 1 && B[0].ml === b]);
  for (const [m, s] of [[10, 'R'], [15, 'L'], [20, 'R']]) C.push(['lado', t.side(m, s), (A, B) => B.length === 1 && B[0].s0 === s && B[0].s1 === s && (s === 'R' ? B[0].rm === m && !B[0].lm : B[0].lm === m && !B[0].rm)]);
  for (const v of t.delW) C.push(['tirar', t.del(v), (A, B) => A.length === 2 && B.length === 1 && B[0].k === 'feed']);
  for (const h of [10, 11, 9]) C.push(['hora', t.at(h), (A, B) => B.length === 1 && hr(B[0].ts) === h + ':00']);
  for (const h of [10, 11, 9]) C.push(['qual', t.which(h), (A, B, why) => why === 'which' && JSON.stringify(A) === JSON.stringify(B)]);
  for (const h of [10, 11, 9]) C.push(['hora do dito', t.named(h), (A, B) => B.length === 2 && hr(B[1].ts) === h + ':30' && B[0].ts === A[0].ts]);
  for (const d of [20, 30, 50]) C.push(['duração', t.len(d), (A, B) => B.length === 1 && B[0].end - B[0].ts === d * 60e3 && B[0].end === A[0].end]);
  for (const c of [38.5, 37.5, 39]) C.push(['temperatura', t.temp(c), (A, B) => B.length === 1 && B[0].c === c]);
  for (const k of ['w', 'd', 'wd']) C.push(['fralda', t.nappy(k), (A, B) => B.length === 1 && !!B[0].w === k.includes('w') && !!B[0].d === k.includes('d')]);
  for (const x of t.noW) C.push(['só não ou sim', t.no(x), (A, B) => JSON.stringify(A) === JSON.stringify(B)]);
  return C;
}
function serve() {
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    fs.readFile(path.join(W, path.normalize(u)), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': /\.js$/.test(u) ? 'text/javascript' : /\.css$/.test(u) ? 'text/css' : 'text/html' }); r.end(b); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}
const init = l => { if (sessionStorage.s) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.s = 1; };
(async () => {
  const srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  for (const lang of Object.keys(T)) {
    const p = await (await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(init, lang); await p.goto(url); await p.waitForTimeout(400);
    await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01' }, true); render(true); });
    let good = 0;
    for (const [kind, [said, answer], check] of cases(lang)) {
      const r = await p.evaluate(([said, answer]) => {
        const now = new Date(2026, 11, 6, 15, 0).getTime(), pl = lgPlan(said, now);
        lgBegin(said, true); lgCtx.words = pl.recs.words || null;
        const A = pl.recs.filter(x => !x._unk).map(x => ({ ...x })), B = A.map(x => ({ ...x })), res = vfRead(answer, B, now); vfApply(res, B);
        const f = x => { const o = {}; for (const k of ['k', 'm', 'ts', 'end', 'ml', 's0', 's1', 'lm', 'rm', 'w', 'd', 'c']) if (x[k] != null) o[k] = x[k]; return o; };
        return { A: A.map(f), B: B.map(f), why: res.why || '' };
      }, [said, answer]);
      const pass = check(r.A, r.B, r.why); if (pass) good++;
      ok(pass, `${lang} ${kind}: «${said}» + «${answer}»`, JSON.stringify(r));
    }
    console.log(`  ${lang}: ${good}/30 correções por voz certas`);
    // on the screen: the answer changes the row and says so; the button is there in the test version
    await p.evaluate(s => lgSubmit(s, true), T[lang].bottle(120, 90)[0]); await p.waitForTimeout(200);
    for (let i = 0; i < 6 && !(await p.$('#lgtext')); i++) { const s = await p.$('#sheet [data-a="lgwskip"]'); if (!s) break; await s.click(); await p.waitForTimeout(80); }
    ok(!!(await p.$('#sheet [data-a="vfmic"]')), lang + ': botão «Corrigir a falar» na confirmação');
    ok(await p.evaluate(a => vfAnswer(a), T[lang].bottle(120, 90)[1]), lang + ': a resposta é usada');
    ok(await p.evaluate(() => lgDraft.length === 1 && lgDraft[0].ml === 90 && !!$('#lgtext')), lang + ': a confirmação mostra o registo corrigido');
    ok(!errs.length, lang + ': sem erros na página', errs.join(' | '));
    await p.context().close();
  }
  // the live version (an address that is not the test version's): since version 95, the same as the test version
  {
    const ctx = await b.newContext({ locale: 'pt-PT' });
    await ctx.route('http://afonso.test/**', async r => { const u = new URL(r.request().url()), f = path.join(W, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { await r.fulfill({ body: fs.readFileSync(f), contentType: /\.js$/.test(f) ? 'text/javascript' : /\.css$/.test(f) ? 'text/css' : 'text/html' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    const p = await ctx.newPage(); await p.addInitScript(init, 'pt'); await p.goto('http://afonso.test/'); await p.waitForTimeout(400);
    await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01' }, true); render(true); lgSubmit('biberão de 120 ml de fórmula', true); }); await p.waitForTimeout(200);
    for (let i = 0; i < 6 && !(await p.$('#lgtext')); i++) { const s = await p.$('#sheet [data-a="lgwskip"]'); if (!s) break; await s.click(); await p.waitForTimeout(80); }
    ok(!!(await p.$('#sheet [data-a="vfmic"]')), 'live (desde a 95): com o botão «Corrigir a falar»');
    ok(await p.evaluate(() => vfAnswer('não, eram 90') && lgDraft[0].ml === 90), 'live (desde a 95): a resposta corrige o valor');
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(`Correção por voz: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
