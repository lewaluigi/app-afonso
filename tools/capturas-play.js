'use strict';
/* Capturas de ecrã para a ficha da Play Store: 1080 x 1920 (9:16), nas 5 línguas, com os dados de demonstração.
   Uso: node tools/capturas-play.js [url] [pasta]   (por omissão http://127.0.0.1:8767/ e docs/play/capturas)
   Não muda nada na app: abre a página com dados de demonstração num browser sem histórico. */
const { chromium } = require('playwright'); const { demo } = require('../tests/assistente/demo.js');
const fs = require('fs'), path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8767/', out = process.argv[3] || 'docs/play/capturas';
const LANGS = ['pt', 'pt-BR', 'en', 'es', 'fr'];
const SHOTS = [
  ['1-hoje', p => p.evaluate(() => { tab = 'home'; render(true); scrollTo(0, 0); })],
  ['2-historico', p => p.evaluate(() => { tab = 'hist'; render(true); scrollTo(0, 0); })],
  ['3-crescimento', p => p.evaluate(() => { tab = 'health'; sub = 'growth'; render(true); scrollTo(0, 0); })],
  ['4-refeicao', p => p.evaluate(() => { tab = 'home'; render(true); A.q({ v: 'feed' }); })],
  ['5-copia-cifrada', p => p.evaluate(() => { tab = 'more'; msub = 'data'; render(true); EXTRA_ACTIONS.bkopen(); })],
];
(async () => {
  const b = await chromium.launch(); let n = 0;
  for (const lang of LANGS) {
    const dir = path.join(out, lang); fs.mkdirSync(dir, { recursive: true });
    const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: lang, timezoneId: 'Europe/Lisbon', colorScheme: 'light' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(lang => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(lang)); }, lang);
    await p.goto(url); await p.waitForTimeout(500);
    const dm = demo(95, Date.now());
    await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds, solids: true }]);
    for (const [name, go] of SHOTS) {
      await p.evaluate(() => { document.body.classList.remove('open'); const t = document.querySelector('#toast'); if (t) t.classList.remove('on'); });
      await go(p); await p.waitForTimeout(700);
      await p.screenshot({ path: path.join(dir, name + '.png') }); n++;
    }
    if (errs.length) { console.error(lang + ': ' + errs.join(' | ')); process.exitCode = 1; }
    await ctx.close();
  }
  await b.close(); console.log(`${n} capturas em ${out}`);
})().catch(e => { console.error(e); process.exit(2); });
