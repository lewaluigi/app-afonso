'use strict';
/* Aprender com a família (web-beta/aprender.js), só na versão de testes:
   20 correções simuladas (5 por língua) de palavras que o reconhecimento ouve sempre mal. A 1.ª vez a família corrige
   escrevendo, a 2.ª a app sugere (sublinhado) e a família aceita com um toque, a 3.ª a app corrige sozinha.
   Também: devolver o que foi ouvido desliga a reparação; números e trocas que não soam parecido nunca se aprendem;
   Mais › Ajuda lista as reparações e apaga-as; as notas da família entram nas pistas; desde a versão 95, o live faz o mesmo.
   Uso: node tests/assistente/aprender.test.js */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.join(__dirname, '..', '..', 'web-beta');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x != null ? ' · ' + x : '')); } };
const CASES = {
  pt: [['dei-lhe 4 ml de ben o ron', 'dei-lhe 4 ml de ben-u-ron'], ['dormiu na al cofa 40 minutos', 'dormiu na alcofa 40 minutos'], ['tomou o aérios', 'tomou o aerius'], ['fralda com cocó esverdiado', 'fralda com cocó esverdeado'], ['comeu papa de abobra', 'comeu papa de abóbora']],
  en: [['gave him 2 ml of calpole', 'gave him 2 ml of calpol'], ['he napped in the bassinette for 40 minutes', 'he napped in the bassinet for 40 minutes'], ['he ate some avocardo', 'he ate some avocado'], ['tummy time on the play matt for 10 minutes', 'tummy time on the play mat for 10 minutes'], ['gave him the vitamin dee', 'gave him the vitamin d']],
  es: [['le di 2 ml de a piretal', 'le di 2 ml de apiretal'], ['durmió en el moises 40 minutos', 'durmió en el moisés 40 minutos'], ['comió puré de calabasa', 'comió puré de calabaza'], ['pañal con caca berdosa', 'pañal con caca verdosa'], ['tomó la vitamina dé', 'tomó la vitamina d']],
  fr: [['je lui ai donné 2 ml de doli prane', 'je lui ai donné 2 ml de doliprane'], ['il a dormi dans le couffain 40 minutes', 'il a dormi dans le couffin 40 minutes'], ['il a mangé une purée de poti ron', 'il a mangé une purée de potiron'], ['couche avec caca verdatre', 'couche avec caca verdâtre'], ['il a pris la vitamine dé', 'il a pris la vitamine d']]
};
function serve() {
  const srv = http.createServer((q, r) => {
    let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
    fs.readFile(path.join(W, path.normalize(u)), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': /\.js$/.test(u) ? 'text/javascript' : /\.css$/.test(u) ? 'text/css' : 'text/html' }); r.end(b); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}
(async () => {
  const srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  const open = async lang => {
    const p = await (await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { if (sessionStorage.s) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.s = 1; }, lang);
    await p.goto(url); await p.waitForTimeout(400);
    await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01', meds: [{ id: 'm1', name: 'Aerius', at: '09:00' }] }, true); render(true); frLoad(); });
    await p.waitForFunction(() => !!frModel(), null, { timeout: 15000 });
    return { p, errs };
  };
  // to the confirmation, past the questions (Saltar)
  const confirm = async p => {
    for (let i = 0; i < 8; i++) { if (await p.$('#lgtext')) return true; const s = await p.$('#sheet [data-a="lgwskip"]'); if (!s) break; await s.click(); await p.waitForTimeout(80); }
    return !!(await p.$('#lgtext'));
  };
  const say = async (p, t) => { await p.evaluate(t => lgSubmit(t, true), t); await p.waitForTimeout(150); return confirm(p); };
  const save = async p => { const s = await p.$('#sheet [data-a="lgsave"]'); if (s) { await s.click(); await require('./rede-robo.js').confirmar(p); } await p.waitForTimeout(120); };
  const box = p => p.$eval('#lgtext', e => e.value).catch(() => null);
  const type = async (p, v) => { await p.$eval('#lgtext', (e, v) => { e.value = v; }, v); await p.evaluate(() => lgReread()); await p.waitForTimeout(80); await confirm(p); };
  // the underlined words that are in what was heard and not in the right words
  const tap = async (p, heard, right) => {
    const R = new Set(right.toLowerCase().split(' '));
    for (const e of await p.$$('#sheet .nbw')) { const t = (await e.textContent()).toLowerCase(); if (t.split(' ').some(w => !R.has(w)) && heard.toLowerCase().includes(t)) return e; }
    return null;
  };
  const recs = (p, t) => p.evaluate(t => JSON.stringify(lgPlan(t, 1e12).recs.map(x => [x.k, x.m, x.ml, x.name, x.food, x.dose, x.text])), t);

  for (const lang of Object.keys(CASES)) {
    const { p, errs } = await open(lang);
    for (const [heard, right] of CASES[lang]) {
      const tag = `${lang} «${heard}»`;
      // 1st: the family types the right words and saves
      ok(await say(p, heard), tag + ': confirmação (1.ª)');
      if (await box(p) !== right) {
        await type(p, right); await save(p);
        // 2nd: offered, underlined; one tap takes it
        // (or already right: the word put right is a word of the family for the model of phrases)
        await say(p, heard); const u = await box(p) === right ? null : await tap(p, heard, right);
        ok(!!u || await box(p) === right, tag + ': 2.ª vez sugerida (sublinhada) ou já certa', await box(p));
        if (u) { await u.click(); const o = await p.$('.nbpop [data-a="nbuse"]'); if (o) await o.click(); await p.waitForTimeout(80); await confirm(p); }
        ok(await box(p) === right, tag + ': 2.ª vez certa com um toque', await box(p));
      }
      await save(p);
      // 3rd: made by itself, the records those of the right words
      await say(p, heard); const t3 = await box(p);
      ok(t3 === right, tag + ': 3.ª vez certa sozinha', t3);
      ok(t3 != null && await recs(p, t3) === await recs(p, right), tag + ': os registos da 3.ª vez são os das palavras certas');
      await save(p);
    }
    ok(!errs.length, lang + ': sem erros na página', errs.join(' | '));
    await p.context().close();
  }
  // giving back what was heard turns a repair off; numbers and unlike words are never learned
  {
    const { p } = await open('pt');
    const learn = async (heard, right) => { for (let i = 0; i < 2; i++) { await say(p, heard); await type(p, right); await save(p); } };
    await learn('dormiu na al cofa 40 minutos', 'dormiu na alcofa 40 minutos');
    await say(p, 'dormiu na al cofa 30 minutos'); ok(await box(p) === 'dormiu na alcofa 30 minutos', 'aprendida, também noutra frase', await box(p));
    const u = await tap(p, 'dormiu na alcofa 30 minutos', 'dormiu na al cofa 30 minutos'); if (u) { await u.click(); const o = await p.$('.nbpop [data-a="nbuse"]'); if (o) await o.click(); await p.waitForTimeout(80); await confirm(p); }
    ok(await box(p) === 'dormiu na al cofa 30 minutos', 'um toque devolve o que foi ouvido', await box(p)); await save(p);
    await say(p, 'dormiu na al cofa 30 minutos'); ok(await box(p) === 'dormiu na al cofa 30 minutos', 'devolvida: a reparação fica desligada', await box(p)); await save(p);
    await learn('biberão de 16 ml de fórmula', 'biberão de 160 ml de fórmula');
    await learn('mudei a fralda com xixi', 'dei biberão de fórmula');
    const R = await p.evaluate(() => lrnGet().map(r => r.from + '→' + r.to + ':' + r.n));
    ok(!R.some(r => /16|fralda/.test(r)), 'números e trocas que não soam parecido nunca se aprendem', R.join(' '));
    // Mais › Ajuda: the list, and deleting one
    await p.evaluate(() => { document.body.classList.remove('open'); A.lrnsheet(); });
    const rows = await p.$$eval('#sheet [data-a="lrndel"]', e => e.length); ok(rows === 1, 'Mais › Ajuda lista as reparações aprendidas', rows);
    const txt = await p.$eval('#sheet', e => e.innerText); ok(/al cofa/.test(txt) && /alcofa/.test(txt) && /desligada/.test(txt), 'mostra o que foi ouvido, a correção e o estado', txt.slice(0, 300));
    await p.click('#sheet [data-a="lrndel"]'); ok(await p.evaluate(() => lrnGet().length) === 0, 'apagar tira a reparação');
    await p.evaluate(() => { document.body.className = ''; tab = 'more'; msub = 'all'; render(true); }); ok(!!(await p.$('[data-a="lrnsheet"]')), 'botão «Reparações aprendidas» em Mais › Ajuda');
    // the family's words in its notes go into the hints and the model
    await p.evaluate(() => { put({ id: 'n1', k: 'note', ts: Date.now() - 6e5, text: 'foi ao Quiroprático' }); put({ id: 'n2', k: 'note', ts: Date.now() - 3e5, text: 'consulta no quiroprático amanhã' }); });
    const fam = await p.evaluate(() => vozLexicon().family); ok(fam.includes('quiroprático'), 'as palavras das notas entram nas pistas', fam.join(', '));
    ok(await p.evaluate(() => { frFix('x'); return FR.fam.has('quiropratico'); }), 'e no modelo de frases');
    await p.context().close();
  }
  // the live version (an address that is not the test version's): since version 95, the same as the test version
  {
    const ctx = await b.newContext({ locale: 'pt-PT' });
    await ctx.route('http://afonso.test/**', async r => { const u = new URL(r.request().url()), f = path.join(W, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { await r.fulfill({ body: fs.readFileSync(f), contentType: /\.js$/.test(f) ? 'text/javascript' : /\.css$/.test(f) ? 'text/css' : 'text/html' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    const p = await ctx.newPage();
    await p.addInitScript(() => { if (sessionStorage.s) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); set('lrnRules', [{ l: 'pt', from: 'al cofa', to: 'alcofa', n: 3, t: 1 }]); sessionStorage.s = 1; });
    await p.goto('http://afonso.test/'); await p.waitForTimeout(400);
    await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01' }, true); render(true); });
    ok(await p.evaluate(() => !TEST_ONLY()), 'live: o endereço não é o da versão de testes');
    ok(await p.evaluate(() => lrnApply('dormiu na al cofa').text) === 'dormiu na alcofa', 'live (desde a 95): a reparação aprendida é usada');
    ok(await p.evaluate(() => lrnCommit('deu bibe rão de 90', 'deu biberão de 90', null).length) >= 0, 'live (desde a 95): aprender não falha');
    await p.evaluate(() => { tab = 'more'; msub = 'all'; render(true); }); ok(!!(await p.$('[data-a="lrnsheet"]')), 'live (desde a 95): com o botão «Reparações aprendidas»');
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log(`Aprender com a família: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
