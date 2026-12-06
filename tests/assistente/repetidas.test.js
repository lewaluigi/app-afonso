'use strict';
/* A mesma ação dita duas e três vezes numa frase curta, cada uma com o seu valor, lado ou hora: um registo por ação
   ("biberão de 120 ml às 8 e biberão de 90 ml às 10" dava só um no live 95). E as partes de uma só ação ligadas por "e"
   sem repetir a palavra ("xixi e cocó", "pipi et caca", "esquerda e direita"): um registo.
   Em todas as línguas, escritas (como estão) e ditadas (sem pontuação nem maiúsculas, reparadas como as do microfone),
   com e sem horas, e na gravação contínua. As frases são as de tests/voz/conjuntos/repetidas.js (também no voz-essencial).
   Serve a pasta web-beta sozinho. Uso: node tests/assistente/repetidas.test.js */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const ROWS = require('../voz/conjuntos/repetidas.js');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x != null ? ' · ' + x : '')); } };
const ROOT = path.join(__dirname, '..', '..', 'web-beta'), TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };
const spoken = t => t.toLowerCase().replace(/[.,;!?]/g, ' ').replace(/\s+/g, ' ').trim();

(async () => {
  const b = await chromium.launch();
  async function page(lang) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang === 'pt' ? 'pt-PT' : lang, serviceWorkers: 'block' }), p = await ctx.newPage(); p.errs = [];
    await ctx.route('http://127.0.0.1:8797/**', async r => { const u = new URL(r.request().url()), f = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { await r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
    await p.goto('http://127.0.0.1:8797/'); await p.waitForTimeout(300);
    await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01', meds: [] }, true); render(true); });
    await p.evaluate(() => typeof frLoad === 'function' && frLoad()); await p.waitForFunction(() => typeof frModel !== 'function' || !NB_ON() || !!frModel(), null, { timeout: 15000 }).catch(() => { });
    return p;
  }
  const kindOf = e => e.t === 'bottle' || e.t === 'breast' ? 'feed' : e.t;
  for (const lang of [...new Set(ROWS.map(r => r[0]))]) {
    const p = await page(lang);
    for (const [, text, exp, at] of ROWS.filter(r => r[0] === lang)) {
      for (const [how, t, talk] of [['escrita', text, false], ['ditada', spoken(text), false], ['na gravação contínua', spoken(text), true]]) {
        const got = await p.evaluate(([t, at, how, talk]) => { const now = new Date().setHours(0, 0, 0, 0) + at * 60e3, x = how === 'escrita' ? t : (typeof frFix === 'function' ? frFix(t, now, talk).text : t);
          return lgPlan(x, now, { talk }).recs.map(r => ({ k: r.k, ml: r.ml || null, unk: !!r._unk })); }, [t, at, how, talk]);
        const recs = got.filter(r => !r.unk);
        ok(recs.length === exp.length && !got.some(r => r.unk) && exp.every((e, i) => recs[i] && recs[i].k === kindOf(e) && (e.ml == null || recs[i].ml === e.ml)), `${lang}, ${how}: «${t}» → ${exp.length} registo(s)`, JSON.stringify(got));
      }
    }
    ok(!p.errs.length, lang + ': sem erros na página', p.errs.join(' | '));
    await p.context().close();
  }
  // in the app: typed in the bar, the confirmation shows the two bottles
  { const p = await page('pt');
    await p.evaluate(() => lgSubmit('biberão de 120 ml às 8 e biberão de 90 ml às 10', false)); await p.waitForTimeout(300);
    const d = await p.evaluate(() => lgDraft.map(r => r.ml));
    ok(d.length === 2 && d[0] === 120 && d[1] === 90, 'na barra: a confirmação mostra os dois biberões', JSON.stringify(d));
    await p.context().close(); }
  await b.close();
  console.log(`Ações iguais repetidas numa frase: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
