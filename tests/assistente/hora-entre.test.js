'use strict';
/* Versão de testes: a hora entre duas ações e as correções ditas na mesma frase.
   - "febre 36,8 às 8 e meia, comeu puré": a hora fica na febre (a ação antes), a amarelo, com a pergunta
     "A hora 08:30 é de qual registo?";
   - duas respostas seguidas no mesmo sentido: esse sentido passa a ser usado sem amarelo (por língua);
   - "dei 3 ml de paracetamol, não, 4 ml", "38,5 o sea 38,9": a correção substitui o valor anterior da mesma ação;
   - desde a versão 95, o live faz o mesmo.
   Serve a pasta web-beta sozinho. Uso: node tests/assistente/hora-entre.test.js */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x != null ? ' · ' + x : '')); } };
const ROOT = path.join(__dirname, '..', '..', 'web-beta'), TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };

(async () => {
  const b = await chromium.launch();
  async function page(host, lang) {
    const ctx = await b.newContext({ locale: 'pt-PT', serviceWorkers: 'block' }), p = await ctx.newPage(); p.errs = [];
    await ctx.route(`http://${host}/**`, async r => { const u = new URL(r.request().url()), f = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { await r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang || 'pt');
    await p.goto(`http://${host}/`); await p.waitForTimeout(300);
    await p.evaluate(() => setS({ name: 'Bebé', dob: '2026-08-01', meds: [] }, true));
    return p;
  }
  // the plan of a text at 18:00: records (kind, time, yellow) and the "de qual registo" questions
  const plan = (p, t) => p.evaluate(t => { const now = new Date().setHours(18, 0, 0, 0), pl = lgPlan(t, now); return { recs: pl.recs.map(r => ({ k: r.k, m: r.m, c: r.c, ml: r.ml, name: r.name, dose: r.dose, t: new Date(r.ts).toTimeString().slice(0, 5), hq: r._hq ? r._hq.why : null })), whom: pl.asks.filter(a => a.f === 'whom' && a.between).length }; }, t);
  // the family answers the question: 'a' (the action before) or 'b' (the action after)
  const answer = (p, t, v) => p.evaluate(([t, v]) => { const now = new Date().setHours(18, 0, 0, 0), pl = lgPlan(t, now); lgDraft = pl.recs; const a = pl.asks.find(a => a.f === 'whom' && a.between); lgwApply(a, v); return lgDraft.map(r => new Date(r.ts).toTimeString().slice(0, 5)); }, [t, v]);
  const T = 'febre 36,8 às 8 e meia, comeu puré';

  let p = await page('127.0.0.1:8799');
  let r = await plan(p, T);
  ok(r.recs[0].k === 'temp' && r.recs[0].t === '08:30' && r.recs[0].hq === 'which' && r.whom === 1, 'hora depois de um valor: fica na ação antes, a amarelo, com a pergunta', JSON.stringify(r));
  ok(r.recs[1].t === '18:00' && !r.recs[1].hq, 'a ação seguinte fica sem a hora', JSON.stringify(r.recs[1]));
  r = await plan(p, 'às 8 e meia comeu puré');
  ok(r.recs[0].t === '08:30' && !r.recs[0].hq && !r.whom, 'hora antes da ação: sem pergunta', JSON.stringify(r));
  // one answer: still asked
  let got = await answer(p, T, 'b');
  ok(got[0] === '18:00' && got[1] === '08:30', 'resposta «do puré»: a hora passa para o puré', JSON.stringify(got));
  r = await plan(p, T);
  ok(r.recs[0].hq === 'which' && r.whom === 1, 'uma só resposta: continua a perguntar', JSON.stringify(r));
  // the second the same way: used without yellow
  await answer(p, T, 'b');
  r = await plan(p, 'fralda com xixi e cocó às 3 da tarde, comeu sopa');
  ok(r.recs[0].t === '18:00' && r.recs[1].t === '15:00' && !r.recs[0].hq && !r.recs[1].hq && !r.whom, 'duas respostas «da ação seguinte»: aplicado sem amarelo', JSON.stringify(r));
  r = await plan(p, T);
  ok(r.recs[1].t === '08:30' && !r.recs[0].hq && !r.recs[1].hq && !r.whom, 'a mesma frase: a hora vai para o puré sem perguntar', JSON.stringify(r));
  // two answers the other way: back to the action before, without yellow
  await p.evaluate(() => LS.set('lrnTime', {}));
  await answer(p, T, 'a'); await answer(p, T, 'a');
  r = await plan(p, T);
  ok(r.recs[0].t === '08:30' && !r.recs[0].hq && !r.whom, 'duas respostas «da ação antes»: aplicado sem amarelo', JSON.stringify(r));
  // the answers are per language
  ok(await p.evaluate(() => JSON.stringify(LS.get('lrnTime', {}))) === '{"pt":["prev","prev"]}', 'respostas guardadas por língua', await p.evaluate(() => JSON.stringify(LS.get('lrnTime', {}))));

  // corrections said in the same phrase replace the value before, of the same action
  for (const [t, chk, m] of [
    ['dei 3 ml de paracetamol, não, 4 ml', x => x.recs.length === 1 && x.recs[0].k === 'med' && x.recs[0].dose === "4 ml" && /paracetamol/i.test(x.recs[0].name), 'pt: «3 ml de paracetamol, não, 4 ml»'],
    ['biberão de 120 ml aliás 150', x => x.recs.length === 1 && x.recs[0].ml === 150, 'pt: «120 ml aliás 150»'],
    ['febre 38,5 ou seja 38,9', x => x.recs.length === 1 && x.recs[0].c === 38.9, 'pt: «38,5 ou seja 38,9»'],
    ['mamou 10 minutos quer dizer 15 minutos na esquerda', x => x.recs.length === 1 && x.recs[0].k === 'feed', 'pt: «10 minutos quer dizer 15»'],
  ]) { r = await plan(p, t); ok(chk(r), m, JSON.stringify(r)); }
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  p = await page('127.0.0.1:8799', 'es');
  for (const [t, chk, m] of [
    ['fiebre 38,5 o sea 38,9', x => x.recs.length === 1 && x.recs[0].c === 38.9, 'es: «38,5 o sea 38,9»'],
    ['le di 2 ml de apiretal o sea 3 ml', x => x.recs.length === 1 && x.recs[0].dose === '3 ml', 'es: «2 ml de apiretal o sea 3 ml»'],
    ['le di o sea 3 ml de apiretal', x => x.recs.length === 1 && x.recs[0].dose === '3 ml', 'es: «o sea» sem valor antes continua a ser enchimento'],
  ]) { r = await plan(p, t); ok(chk(r), m, JSON.stringify(r)); }
  await p.context().close();
  p = await page('127.0.0.1:8799', 'en');
  r = await plan(p, 'gave 3 ml of calpol no 4 ml'); ok(r.recs.length === 1 && r.recs[0].dose === '4 ml', 'en: «3 ml of calpol no 4 ml»', JSON.stringify(r));
  await p.context().close();

  // the live: since version 95, the same yellow and question
  p = await page('afonso.test');
  r = await plan(p, T);
  ok(r.recs[0].t === '08:30' && r.recs[0].hq === 'which' && r.whom === 1, 'live (desde a 95): a mesma pergunta que na versão de testes', JSON.stringify(r));
  await p.context().close();

  // T-103s: «à quatre heures 1 heure» é a hora e quanto durou, e não 4:01 (de manhã, o sono ficava sem duração e guardava-se como nota)
  p = await page('127.0.0.1:8799', 'fr');
  for (const [t, a, z] of [['elle a dormi a quatre heures 1 heure', '04:00', '05:00'], ['elle a dormi à 4 heures 2 heures', '04:00', '06:00'], ['dormi à 4h 1 heure', '04:00', '05:00'], ['elle a dormi à 4 heures 20 minutes', '04:00', '04:20']]) {
    const x = await p.evaluate(t => { const n = new Date(); n.setHours(9, 30, 0, 0); return ledgerParse(t, +n).map(r => [r.k, hm(r.ts), r.end && hm(r.end)]); }, t);
    ok(x.length === 1 && x[0][0] === 'sleep' && x[0][1] === a && x[0][2] === z, `T-103s fr «${t}»`, JSON.stringify(x));
  }
  await b.close();
  console.log(`Hora entre duas ações e correções na frase (versão de testes): ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
