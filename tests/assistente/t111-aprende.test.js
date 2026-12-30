'use strict';
/* 111 · A app aprende com o uso (web-beta/modos.js), no telemóvel e só com o que a pessoa diz:
   1.ª vez sugestão, 3 confirmações iguais e o registo vem pronto, sempre visto antes de gravar; corrigir faz esquecer; medicamentos, doses,
   temperaturas e perigos nunca se aprendem; o 112 vem sempre antes; ver e apagar em «O que aprendi»; frases que falharam sem nomes, copiadas à mão.
   Uso: node tests/assistente/t111-aprende.test.js */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = process.env.APP || path.join(__dirname, '..', '..', 'web-beta');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x != null ? ' · ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); } };
const T = {
  pt: { w: 'andou no aconchego do canguru durante 20 minutos', d: 'mamou 40', med: 'dei-lhe 3 ml de marota', temp: 'está com 39,2 marotos', tox: 'andou a mastigar uma pilha', plain: 'fez xixi' },
  en: { w: 'she was in the kangaroo wrap for 20 minutes', d: 'he had 40', med: 'gave her 3 ml of wibble', temp: 'she is at 39.2 wibbles', tox: 'she swallowed a battery', plain: 'wet nappy' },
  es: { w: 'estuvo en el canguro durante 20 minutos', d: 'mamó 40', med: 'le di 3 ml de marota', temp: 'está con 39,2 marotos', tox: 'se tragó una pila', plain: 'hizo pis' },
  fr: { w: 'il était dans le kangourou pendant 20 minutes', d: 'il a tété 40', med: 'je lui ai donné 3 ml de marota', temp: 'il est à 39,2 marotos', tox: 'il a avalé une pile', plain: 'il a fait pipi' }
};
(async () => {
  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; fs.readFile(path.join(W, path.normalize(u)), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': /\.js$/.test(u) ? 'text/javascript' : /\.css$/.test(u) ? 'text/css' : 'text/html' }); r.end(b); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  await Promise.all(Object.keys(T).map(async l => {
    const c = await b.newContext({ locale: l === 'pt' ? 'pt-PT' : l }), p = await c.newPage(), errs = [], out = []; p.on('pageerror', e => errs.push(e.message)); p.on('request', q => { if (!q.url().startsWith(url)) out.push(q.url()); });
    await p.addInitScript(l => { if (sessionStorage.s) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.s = 1; }, l);
    await p.goto(url); await p.waitForFunction(() => typeof wyGet === 'function' && typeof lgSubmit === 'function' && !!me); const t = T[l];
    await p.evaluate(() => setS({ name: 'Zulmira', dob: '2026-08-01' }, true));
    const say = x => p.evaluate(x => { document.body.classList.remove('open'); lgSubmit(x); return { d: lgDraft.map(r => ({ k: r._unk ? 'unk' : r.k, m: r.m, way: r._way, min: r.end > r.ts ? Math.round((r.end - r.ts) / 6e4) : 0, ml: r.ml })), q: lgW && lgW.cur && lgW.cur.f, pick: !!document.querySelector('.wypick'), tx: document.querySelector('#sheet').innerText }; }, x);
    const act = (a, v) => p.evaluate(([a, v]) => { EXTRA_ACTIONS[a]({ v }); }, [a, v]), ways = () => p.evaluate(() => wyGet().map(x => [x.k, x.n])), cnt = () => p.evaluate(() => [...recs.values()].filter(r => !r.del).length), base = await cnt(), saved = async () => await cnt() - base;
    const finish = async () => { await p.evaluate(() => { if (lgW) EXTRA_ACTIONS.lgwsave(); }); await act('lgsave'); };
    // a sentence nobody understood: the buttons, with the 20 minutes in place
    let s = await say(t.w); ok(s.pick && !s.d.some(r => r.k !== 'unk'), l + ' · sem ideia: os botões dos registos', s);
    await act('wykind', 'sleep'); ok(await p.evaluate(() => lgDraft.length === 1 && lgDraft[0].k === 'sleep' && Math.round((lgDraft[0].end - lgDraft[0].ts) / 6e4) === 20), l + ' · o botão leva os 20 minutos'); await finish();
    ok(await saved() === 1, l + ' · ficou um registo'); ok(JSON.stringify(await ways()) === '[["sleep",1]]', l + ' · guardou a forma de falar', await ways());
    s = await say(t.w.replace('20', '35')); ok(s.d.length === 1 && s.d[0].k === 'sleep' && s.d[0].way === 2 && s.d[0].min === 35 && s.pick, l + ' · 2.ª vez: sugestão com os 35 minutos e os outros botões', s); ok(await saved() === 1, l + ' · nada gravado sem confirmar'); await finish();
    s = await say(t.w); ok(s.d[0].way === 2, l + ' · 3.ª vez: ainda sugestão', s.d); await finish();
    s = await say(t.w); ok(s.d[0].way === 1 && !s.pick && !s.q, l + ' · depois de 3 iguais: vem pronto', s); ok(await saved() === 3, l + ' · pronto, mas só grava quando a pessoa confirma', await saved());
    // put right: forgotten, and it starts again
    await act('lgwrong'); ok(await p.$('.wypick') != null, l + ' · «Percebi mal» mostra os botões'); await act('wykind', 'tummy'); await finish(); ok(JSON.stringify(await ways()) === '[["tummy",1]]', l + ' · corrigido: esqueceu e recomeçou', await ways());
    // a doubt with two readings
    s = await say(t.d); ok(s.q === 'kind', l + ' · dúvida: duas opções', s); const opt = await p.evaluate(() => { const r = lgDraft[0]; return r.m === 'bottle' ? 'a' : 'b'; });
    await act('lgwans', opt); await finish(); ok((await ways()).some(x => x[0] === 'feed:bottle'), l + ' · guardou a opção escolhida', await ways());
    for (let i = 0; i < 2; i++) { s = await say(t.d); ok(s.q === 'kind' && s.d[0].m === 'bottle', l + ' · a opção escolhida vem primeiro e ainda se pergunta', s); await act('lgwans', 'a'); await finish(); }
    s = await say(t.d); ok(s.q !== 'kind' && s.d[0].m === 'bottle' && s.d[0].ml === 40 && s.d[0].way === 1, l + ' · depois de 3 iguais: já não pergunta', s);
    s = await say(t.d.replace('40', '15')); ok(!(s.d[0] && s.d[0].way), l + ' · 15 não é a mesma forma de falar que 40', s.d);
    // never learned
    const before = JSON.stringify(await ways());
    for (const k of ['med', 'temp']) { await say(t[k]); await p.evaluate(() => { const c = lgCtx; if (!c) return; if (!c.wy) c.wy = { key: 'x y z', own: '', text: c.text }; wyCommit([{ k: 'nappy', w: 1 }]); }); ok(JSON.stringify(await ways()) === before, l + ' · nunca aprende: ' + k, await ways()); }
    await p.evaluate(x => { const k = wyKey(x); wySet([...wyGet(), { l: LANG.slice(0, 2), key: k, say: x, k: 'nappy', n: 9, t: 1 }]); }, t.tox);
    ok(await p.evaluate(x => { document.body.classList.remove('open'); lgDraft = []; lgSubmit(x); return !lgDraft.length && !!askState.open || /112|800 250 250/.test(document.body.innerText); }, t.tox), l + ' · o perigo vem antes do que aprendeu');
    await p.evaluate(() => { wySet(wyGet().slice(0, -1)); });
    // what I learned: see, delete one, delete everything
    await p.evaluate(() => { document.body.className = ''; lrnSheet(); }); ok(await p.$$eval('#sheet [data-a="wydel"]', e => e.length) === 2, l + ' · «O que aprendi» mostra as duas'); await act('wydel', '0'); ok((await ways()).length === 1, l + ' · apaga uma'); await act('wyclear'); ok((await ways()).length === 0, l + ' · apaga tudo');
    // sentences that failed: no names, lines can go, copied only by hand
    await p.evaluate(x => { LS.set('lgFail', []); lgSubmit(x); }, t.w + ' Zulmira'); await p.evaluate(x => { wyFail(x + ' Mãe Zulmira'); }, t.plain); await act('failsheet');
    const ft = await p.evaluate(() => LS.get('lgFail', []).map(x => x.f)); ok(ft.length === 2 && !/zulmira/i.test(ft.join()), l + ' · frases que falharam sem o nome do bebé', ft); await act('faildel', '0'); ok(await p.evaluate(() => LS.get('lgFail', []).length) === 1, l + ' · apaga uma linha');
    const cp = await p.evaluate(async () => { let got = null; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: x => { got = x; return Promise.resolve(); } } }); const a = got; EXTRA_ACTIONS.failcopy(); return [a, got]; }); ok(cp[0] === null && cp[1] === ft[1], l + ' · só copia quando se toca', cp);
    ok(!out.length, l + ' · nada saiu do telemóvel', out.slice(0, 3)); ok(!errs.length, l + ' · sem erros', errs.slice(0, 3)); await c.close();
  }));
  await b.close(); srv.close(); console.log(`Aprender com o uso (111): ${n - fails}/${n}`); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
