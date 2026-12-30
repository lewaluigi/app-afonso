'use strict';
/* Regressões do teste no Pixel 6 Pro (versão 94, sem Gemini Nano), uma por ponto:
   1. uma parte das palavras que já deu um registo nunca aparece também em "Não percebi";
   2. "Pode ser o mesmo registo" só sai com prova de que são dois (valores e horas ditas diferentes, ou "outra vez");
   3. nenhuma resposta vem pré-selecionada; a da última vez é o primeiro botão; guardar sem responder deixa o campo vazio;
   4. a mesma pergunta para vários registos é feita uma vez ("Que leite nos dois biberões?"), com "Escolher em separado";
   5. "depois" sem hora, a seguir a uma ação com hora: "depois das 07:00", não "agora";
   6. "the" isolado antes de um medicamento ou registo, em português, é "dei";
   7. nomes de medicamentos com a grafia do léxico ("Ben-u-ron");
   8. sem a voz offline da Google para a língua, o diagnóstico oferece a voz sem internet (Vosk).
   Serve a pasta web-beta sozinho, com o APK simulado. Uso: node tests/assistente/pixel-94.test.js */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright'); const { ANDROID_TESTES } = require('./apk-falso.js');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x != null ? ' · ' + x : '')); } };
const ROOT = path.join(__dirname, '..', '..', 'web-beta'), TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };

(async () => {
  const b = await chromium.launch();
  async function page(setup, apk) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', serviceWorkers: 'block' }), p = await ctx.newPage(); p.errs = [];
    await ctx.route('http://127.0.0.1:8796/**', async r => { const u = new URL(r.request().url()), f = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { await r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    p.on('pageerror', e => p.errs.push(e.message));
    if (apk) await p.addInitScript(ANDROID_TESTES, { nano: false });
    await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); set('micExplained', true); localStorage.setItem('btp:lang', '"pt"'); sessionStorage.setItem('s', 1); });
    if (setup) await p.addInitScript(setup);
    await p.goto('http://127.0.0.1:8796/'); await p.waitForTimeout(300);
    await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01', meds: [{ id: 'm1', name: 'aerius', at: '09:00' }] }, true); render(true); });
    return p;
  }
  // the reading of a long talk at 10:00
  const plan = (p, t) => p.evaluate(t => { const now = new Date().setHours(10, 0, 0, 0), pl = lgPlan(t, now, { talk: true }); return pl.recs.map(r => ({ k: r.k, m: r.m, ml: r.ml, name: r.name, unk: r._unk ? r.text : null, dup: !!(r._hv && r._hv.f === 'dup'), hq: r._hq ? r._hq.why : null, t: new Date(r.ts).toTimeString().slice(0, 5) })); }, t);
  const T1 = 'beber 90 ml às 7. depois bebê 100 ml';

  let p = await page();
  // ---- 1. nothing that made a record is also "Não percebi" ----
  for (const t of [T1, 'beber 90 ml às 7 depois bebê 100 ml', 'biberão de 120 às 8. depois bebê 60 ml', 'mamou na esquerda às 6. depois bebê 30 ml']) {
    const r = await plan(p, t);
    ok(!r.some(x => x.unk) && r.filter(x => x.k === 'feed').length === 2, '1. «' + t + '»: sem «Não percebi» de palavras que deram registo', JSON.stringify(r));
  }
  { const t = 'mamou na esquerda. ficou com o cartão todo amarrotado às 3 e 20', r = await plan(p, t); ok(r.some(x => x.unk && /cart/.test(x.unk)), '1. uma parte que não deu registo continua em «Não percebi»', JSON.stringify(r)); }
  // desde a 105 a pele vermelha é percebida como sintoma: a informação não se perde, só muda de sítio
  { const t = 'mamou na esquerda. ficou com a pele toda vermelha nas costas', r = await p.evaluate(t => lgPlan(t, new Date().setHours(10, 0, 0, 0), { talk: true }).recs.map(r => ({ k: r.k, text: r.text || '', unk: !!r._unk })), t); ok(r.some(x => /pele/i.test(x.text) && !x.unk && x.k === 'sym') && r.length === 2, '1. a pele vermelha fica guardada como sintoma', JSON.stringify(r)); }
  { const r = await plan(p, 'mamou na esquerda às 6. depois bebê 30 ml'); ok(r.some(x => x.k === 'feed' && x.m === 'breast') && r.some(x => x.ml === 30 && x.hq === 'then'), '1. a parte que a frase inteira não percebeu, mas percebida sozinha: registo a amarelo em vez de «Não percebi»', JSON.stringify(r)); }

  // ---- 2. "Pode ser o mesmo registo" taken away only with proof that they are two (desde a 96): other values and other
  // times, both said, or "outra vez"/"segunda vez"; "depois" alone is not enough ----
  for (const t of ['biberão de 90 ml às 7. biberão de 100 ml às 9', 'bebeu 90 ml às 7. depois bebeu 100 ml às 9', 'fralda com xixi. outra vez fralda com xixi', 'bebeu 90 ml às 7. bebeu outra vez 100 ml', 'biberão de 90 ml. pela segunda vez biberão de 90 ml', 'biberão de 120 ml às 8 e biberão de 90 ml às 10']) {
    const r = await plan(p, t);
    ok(r.filter(x => x.k === 'feed' || x.k === 'nappy').length === 2 && !r.some(x => x.dup), '2. «' + t + '»: prova de que são dois, sem «Pode ser o mesmo registo»', JSON.stringify(r));
  }
  for (const t of [T1, 'biberão de 90 ml às 7. biberão de 90 ml às 9', 'biberão de 90 ml. a seguir biberão de 90 ml', 'biberão de 90 ml. depois biberão de 90 ml', 'biberão de 90 ml. depois biberão de 100 ml', 'fralda às 8 e fralda às 10']) {
    const r = await plan(p, t);
    ok(r.filter(x => x.k === 'feed' || x.k === 'nappy').length === 2 && r.filter(x => x.dup).length === 2, '2. «' + t + '»: sem prova, os dois ficam com «Pode ser o mesmo registo»', JSON.stringify(r));
  }
  { const r = await plan(p, 'mudei a fralda. tinha xixi e cocó'); ok(r.filter(x => x.k === 'nappy').length < 2 || r.filter(x => x.dup).length === 2, '2. nada os distingue: o aviso continua nos dois', JSON.stringify(r)); }

  // ---- 5. "depois" with no time after an action with one ----
  { const r = await plan(p, T1), b = r.find(x => x.ml === 100);
    ok(b && b.t === '07:00' && b.hq === 'then', '5. o segundo biberão: hora destacada, depois das 07:00', JSON.stringify(r));
    const o = await p.evaluate(t => { const now = new Date().setHours(10, 0, 0, 0), pl = lgPlan(t, now, { talk: true }), r = pl.recs.find(x => x.ml === 100); return lgWhenOpts(r, now).map(x => x[1]); }, T1);
    ok(o[0] === 'Depois das 07:00' && o.includes('Agora') && o.indexOf('Agora') > 0, '5. a primeira sugestão é «Depois das 07:00», não «Agora»', JSON.stringify(o)); }

  // "depois" with no time: the time before, never a length that was not said
  { const d = await p.evaluate(() => { const now = new Date().setHours(23, 19, 0, 0), pl = lgPlan('comeu papa às 2 da manhã. depois mamou na direita', now, { talk: true }), r = pl.recs.find(x => x.k === 'feed' && x.m === 'breast'); return r ? { t: new Date(r.ts).toTimeString().slice(0, 5), min: r.end != null ? Math.round((r.end - r.ts) / 60e3) : 0, lm: r.lm || 0, rm: r.rm || 0 } : null; });
    ok(d && d.min === 0 && !d.lm && !d.rm, '5. «depois» sem hora: nenhuma duração inventada', JSON.stringify(d)); }

  // ---- 6. "the" for "dei" ----
  const vf = t => p.evaluate(t => vozFix(t, 'pt'), t);
  ok(await vf('the ben-u-ron às 9:00') === 'dei ben-u-ron às 9:00', '6. «the ben-u-ron às 9:00» → «dei ben-u-ron às 9:00»', await vf('the ben-u-ron às 9:00'));
  ok(await vf('the 3 ml de brufen') === 'dei 3 ml de brufen' && await vf('the biberão de 120') === 'dei biberão de 120', '6. antes de um número ou de um registo também', await vf('the 3 ml de brufen'));
  ok(await vf('gosto de the beatles') === 'gosto de the beatles' && await p.evaluate(() => vozFix('the bottle at 9', 'en')) === 'the bottle at 9', '6. só em português e só antes de um registo');

  // ---- 7. names as the lexicon writes them ----
  for (const [t, nm] of [['the ben-u-ron às 9:00', 'Ben-u-ron'], ['dei benuron às 9', 'Ben-u-ron'], ['dei 3 ml de brufen', 'Brufen'], ['dei paracetamol', 'Paracetamol'], ['dei aerius', 'aerius']]) {
    const r = await plan(p, t), m = r.find(x => x.k === 'med');
    ok(m && m.name === nm, '7. «' + t + '» → ' + nm, JSON.stringify(r));
  }

  // ---- 3 and 4. the questions on the confirmation of a long talk ----
  await p.evaluate(t => lgTalk(t), T1); await p.waitForTimeout(400);
  let qs = await p.locator('#sheet .lgqi p').allInnerTexts();
  ok(qs.some(q => /^Que leite nos dois biberões\?/.test(q)) && !qs.some(q => /^Que leite\?/.test(q)), '4. uma pergunta para os dois biberões', JSON.stringify(qs));
  ok(await p.locator('#sheet .lgq .btn.pri').count() === 0, '3. nenhuma resposta pré-selecionada na confirmação');
  ok(await p.locator('#sheet [data-a="lgtqsplit"]').count() === 1, '4. com «Escolher em separado»');
  // one answer for both
  await p.click('#sheet .lgqi:has-text("Que leite nos dois") [data-a="lgtq"]:has-text("Leite materno")'); await p.waitForTimeout(200);
  ok(JSON.stringify(await p.evaluate(() => lgDraft.filter(r => r.ml).map(r => r.milk))) === '["breast","breast"]', '4. a resposta vale para os dois', await p.evaluate(() => JSON.stringify(lgDraft.map(r => r.milk))));
  // split: one question each
  await p.evaluate(t => { document.body.classList.remove('open'); lgTalk(t); }, T1); await p.waitForTimeout(400);
  await p.click('#sheet [data-a="lgtqsplit"]'); await p.waitForTimeout(200);
  qs = await p.locator('#sheet .lgqi p').allInnerTexts();
  ok(qs.filter(q => /^Que leite\?/.test(q)).length === 2, '4. «Escolher em separado»: uma pergunta por biberão', JSON.stringify(qs));
  // saved without answering: no milk
  await p.click('#sheet [data-a="lgsave"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => [...recs.values()].filter(r => r.k === 'feed' && r.m === 'bottle' && (r.ml === 90 || r.ml === 100) && !r.x).every(r => !r.milk)), '3. guardado sem responder: o leite fica vazio', await p.evaluate(() => JSON.stringify([...recs.values()].filter(r => r.k === 'feed').map(r => r.milk))));
  // the last milk used comes first, not selected
  await p.evaluate(() => put({ id: 'lb1', k: 'feed', m: 'bottle', ml: 80, milk: 'breast', ts: Date.now() - 864e5 }, true));
  await p.evaluate(() => { document.body.classList.remove('open'); lgSubmit('biberão de 120 ml', false); }); await p.waitForTimeout(400);
  const opts = await p.locator('#sheet .lgqi:has-text("Que leite") [data-a="lgtq"]').allInnerTexts(); // 111: «Que leite?» está na folha dos registos
  ok(opts[0] === 'Leite materno' && await p.locator('#sheet [data-a="lgtq"].pri').count() === 0, '3. a resposta da última vez é o primeiro botão, sem estar selecionada', JSON.stringify(opts));
  // the questions one by one: the same for two records, once
  await p.evaluate(() => { document.body.classList.remove('open'); lgW = null; lgSubmit('às 8 biberão de 120 ml. às 10 biberão de 90 ml', false); }); await p.waitForTimeout(400);
  const h = (await p.locator('#sheet .lgqi p').allInnerTexts()).join(' | ');
  ok(/Que leite nos dois biberões\?/.test(h) && !/Que leite\?/.test(h) && await p.locator('#sheet [data-a="lgtqsplit"]').count() === 1, '4. perguntas uma a uma: uma só para os dois', h);
  await p.click('#sheet .lgqi:has-text("Que leite nos dois") [data-a="lgtq"]:has-text("Fórmula")'); await p.waitForTimeout(300);
  ok(JSON.stringify(await p.evaluate(() => lgDraft.filter(r => r.ml).map(r => r.milk))) === '["formula","formula"]', '4. perguntas uma a uma: a resposta vale para os dois');
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // ---- 8. the offline voice in the diagnosis ----
  const diag = async setup => { const q = await page(setup, true); await q.evaluate(() => EXTRA_ACTIONS.micdiag()); await q.waitForTimeout(700); return q; };
  p = await diag(() => { window.__inst = []; window.__sup = ['pt-PT']; localStorage.setItem('bt:micDl', JSON.stringify({ s: 'unavailable', lang: 'pt-PT', t: Date.now() })); });
  ok(await p.locator('#micoff [data-a="micvosk"]').count() === 1 && await p.locator('#micoff [data-a="micdl"]').count() === 0 && /Descarregar voz sem internet \(\d+ MB\)/.test(await p.locator('#micoff').innerText()), '8. «Não disponível para esta língua»: oferece a voz sem internet (Vosk)', await p.locator('#micoff').innerText());
  await p.context().close();
  p = await diag(() => { window.__inst = []; window.__sup = ['pt-PT']; window.__dlFail = 'unsupported'; });
  ok(await p.locator('#micoff [data-a="micdl"]').count() === 1, '8. antes de tentar: a da Google, que o Android diz ter');
  await p.click('#micoff [data-a="micdl"]'); await p.waitForTimeout(600);
  ok(await p.locator('#micoff [data-a="micvosk"]').count() === 1, '8. a transferência da Google falha: passa logo para a voz sem internet', await p.locator('#sheet').innerText());
  await p.context().close();
  p = await diag(() => { window.__inst = []; window.__sup = ['en-US']; });
  ok(await p.locator('#micoff [data-a="micvosk"]').count() === 1, '8. a Google não tem a língua: a voz sem internet');
  await p.context().close();
  p = await diag(() => { window.__inst = ['pt-PT']; });
  ok(await p.locator('#micoff [data-a="micdl"]').count() === 1, '8. a da Google instalada: fica a da Google');
  ok(!p.errs.length, 'sem erros na página (APK)', p.errs.join(' | '));
  await p.context().close();

  await b.close();
  console.log(`Regressões do Pixel (versão 94): ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
