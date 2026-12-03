/* The language chosen by hand stays chosen: after restarting the app, after an update (new cache version and news)
   and in a second baby added later. The microphone diagnostics show the language in use and whether it was chosen.
   Uso: node tests/assistente/lingua-escolha.test.js [url]   (por omissão http://127.0.0.1:8767/) */
'use strict';
const { chromium } = require('playwright');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/';
let ok = 0, bad = 0;
const check = (name, cond, extra) => { if (cond) ok++; else { bad++; console.log('  ✗ ' + name + (extra ? ' · ' + extra : '')); } };

(async () => {
  const b = await chromium.launch();
  // a Spanish phone: Auto starts in Spanish
  const ctx = await b.newContext({ locale: 'es-ES' }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('_t')) { localStorage.setItem('_t', '1'); localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '1'); } });
  await p.goto(url); await p.waitForTimeout(500);
  check('automática: segue a língua do telemóvel', await p.evaluate(() => LANG) === 'es');

  // choose French by hand in Mais › Língua (the select reloads the app)
  await p.evaluate(() => { tab = 'more'; msub = 'lang'; render(true); });
  await Promise.all([p.waitForNavigation(), p.evaluate(() => { const s = document.querySelector('select[data-lc2="lang"]'); s.value = 'fr'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
  await p.waitForTimeout(400);
  check('escolha manual aplicada', await p.evaluate(() => [LANG, document.documentElement.lang].join()) === 'fr,fr');
  check('texto do ecrã em francês', /Aujourd'hui/.test(await p.evaluate(() => document.querySelector('#nav').textContent)));

  // restart: a new page in the same storage
  await p.close(); const p2 = await ctx.newPage(); p2.on('pageerror', e => errs.push(e.message));
  await p2.goto(url); await p2.waitForTimeout(400);
  check('mantém-se depois de reiniciar', await p2.evaluate(() => LANG) === 'fr');

  // update: an older version stored, the news shown, the service worker replaced
  await p2.evaluate(() => { LS.set('ver', APP_VER - 3); });
  await p2.reload(); await p2.waitForTimeout(500);
  check('mantém-se depois de uma atualização', await p2.evaluate(() => [LANG, LS.get('lang', 'auto')].join()) === 'fr,fr');
  await p2.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p2.reload(); await p2.waitForTimeout(500);
  check('mantém-se com a cache apagada', await p2.evaluate(() => LANG) === 'fr');

  // diagnostics: the language in use, and that it was chosen
  await p2.evaluate(() => { document.body.classList.remove('open'); micDiag(); });
  await p2.waitForTimeout(500);
  const diag = await p2.evaluate(() => document.querySelector('#micdg').innerText);
  check('diagnóstico mostra a língua da app', /Langue de l'app\s*Français · choisie dans Plus/.test(diag), diag.split('\n').slice(0, 6).join(' | '));

  // a second baby added later keeps the language
  await p2.evaluate(() => { document.body.classList.remove('open'); });
  await Promise.all([p2.waitForNavigation().catch(() => { }), p2.evaluate(() => EXTRA_ACTIONS.babyadd())]);
  await p2.waitForTimeout(500);
  check('segundo bebé com a mesma língua', await p2.evaluate(() => [PROFILE, LANG].join()) === '2,fr');

  // Auto again: back to the phone's language
  await p2.evaluate(() => { tab = 'more'; msub = 'lang'; render(true); });
  await Promise.all([p2.waitForNavigation(), p2.evaluate(() => { const s = document.querySelector('select[data-lc2="lang"]'); s.value = 'auto'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
  await p2.waitForTimeout(400);
  check('voltar a Auto', await p2.evaluate(() => LANG) === 'es');
  check('sem erros na página', !errs.length, errs.join(' | '));
  await b.close();
  console.log(`${ok}/${ok + bad} verificações passaram`);
  process.exit(bad ? 1 : 0);
})();
