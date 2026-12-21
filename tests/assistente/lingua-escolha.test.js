/* The language belongs to the phone, not to a baby. Chosen by hand, it stays chosen after restarting the app, after an
   update and with the cache cleared; changing it with any baby open changes it for all; choices saved per baby by
   earlier versions become one (the open baby's). The microphone diagnostics show the language in use.
   Uso: node tests/assistente/lingua-escolha.test.js [url]   (por omissão http://127.0.0.1:8767/) */
'use strict';
const { chromium } = require('playwright');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/';
let ok = 0, bad = 0;
const check = (name, cond, extra) => { if (cond) ok++; else { bad++; console.log('  ✗ ' + name + (extra ? ' · ' + extra : '')); } };

// the app has loaded and drawn its first screen (a fixed wait was too short on a busy machine)
const ready = p => p.waitForFunction(() => document.readyState === 'complete' && typeof hLeave === 'function' && document.querySelector('#nav') && document.querySelector('#nav').textContent.length > 0, null, { timeout: 20000 });

(async () => {
  const b = await chromium.launch();
  // a Spanish phone: Auto starts in Spanish
  const ctx = await b.newContext({ locale: 'es-ES' }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('_t')) { localStorage.setItem('_t', '1'); localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '1'); } });
  await p.goto(url); await ready(p);
  check('automática: segue a língua do telemóvel', await p.evaluate(() => LANG) === 'es');

  // choose French by hand in Mais › Língua (the select reloads the app)
  await p.evaluate(() => { tab = 'more'; msub = 'lang'; render(true); });
  await Promise.all([p.waitForNavigation(), p.evaluate(() => { const s = document.querySelector('select[data-lc2="lang"]'); s.value = 'fr'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
  // wait for the first screen after the reload (a fixed 400 ms was not always enough on a busy machine)
  await p.waitForFunction(() => document.querySelector('#nav') && document.querySelector('#nav').textContent.length > 0, null, { timeout: 10000 }).catch(() => { });
  check('escolha manual aplicada', await p.evaluate(() => [LANG, document.documentElement.lang].join()) === 'fr,fr');
  { const nav = await p.evaluate(() => document.querySelector('#nav').textContent); check('texto do ecrã em francês', /Aujourd'hui/.test(nav), nav); }

  // restart: a new page in the same storage
  await p.close(); const p2 = await ctx.newPage(); p2.on('pageerror', e => errs.push(e.message));
  await p2.goto(url); await ready(p2);
  check('mantém-se depois de reiniciar', await p2.evaluate(() => LANG) === 'fr');

  // update: an older version stored, the news shown, the service worker replaced
  await p2.evaluate(() => { LS.set('ver', APP_VER - 3); });
  await p2.reload(); await ready(p2);
  check('mantém-se depois de uma atualização', await p2.evaluate(() => [LANG, langGet()].join()) === 'fr,fr');
  await p2.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); if (r) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); });
  await p2.reload(); await ready(p2);
  check('mantém-se com a cache apagada', await p2.evaluate(() => LANG) === 'fr');

  // diagnostics: the language in use, and that it was chosen
  await p2.evaluate(() => { document.body.classList.remove('open'); micDiag(); });
  await ready(p2);
  const diag = await p2.evaluate(() => document.querySelector('#micdg').innerText);
  check('diagnóstico mostra a língua da app', /Langue de l'app\s*Français · choisie dans Plus/.test(diag), diag.split('\n').slice(0, 6).join(' | '));

  // a second baby added later keeps the language
  await p2.evaluate(() => { document.body.classList.remove('open'); });
  await Promise.all([p2.waitForNavigation().catch(() => { }), p2.evaluate(() => EXTRA_ACTIONS.babyadd())]);
  await ready(p2);
  check('segundo bebé com a mesma língua', await p2.evaluate(() => [PROFILE, LANG].join()) === '2,fr');

  // changing it with the second baby open changes it for the first too
  await p2.evaluate(() => { tab = 'more'; msub = 'lang'; render(true); });
  await Promise.all([p2.waitForNavigation(), p2.evaluate(() => { const s = document.querySelector('select[data-lc2="lang"]'); s.value = 'en'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
  await ready(p2);
  check('mudada no segundo bebé', await p2.evaluate(() => [PROFILE, LANG].join()) === '2,en');
  await Promise.all([p2.waitForNavigation().catch(() => { }), p2.evaluate(() => EXTRA_ACTIONS.babygo({ v: '' }))]);
  await ready(p2);
  check('o primeiro bebé fica com a mesma língua', await p2.evaluate(() => [PROFILE, LANG].join()) === ',en');
  check('guardada uma só vez, no telemóvel', await p2.evaluate(() => Object.keys(localStorage).filter(k => /:lang$/.test(k)).sort().join()) === 'btp:lang');

  // Auto again: back to the phone's language
  await p2.evaluate(() => { tab = 'more'; msub = 'lang'; render(true); });
  await Promise.all([p2.waitForNavigation(), p2.evaluate(() => { const s = document.querySelector('select[data-lc2="lang"]'); s.value = 'auto'; s.dispatchEvent(new Event('change', { bubbles: true })); })]);
  await ready(p2);
  check('voltar a Auto', await p2.evaluate(() => LANG) === 'es');
  check('sem erros na página', !errs.length, errs.join(' | '));

  // choices saved per baby by an earlier version become one: the open baby's wins, the per-baby keys go away
  const mig = async (stored, cur) => {
    const c = await b.newContext({ locale: 'pt-PT' }), q = await c.newPage(), e2 = [];
    q.on('pageerror', e => e2.push(e.message));
    await q.addInitScript(([stored, cur]) => { if (localStorage.getItem('_t')) return; localStorage.setItem('_t', '1'); localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '1'); localStorage.setItem('btp:list', '["","2"]'); if (cur) localStorage.setItem('btp:cur', cur); for (const k in stored) localStorage.setItem(k, JSON.stringify(stored[k])); }, [stored, cur]);
    await q.goto(url); await q.waitForTimeout(400);
    const r = await q.evaluate(() => [LANG, Object.keys(localStorage).filter(k => /:lang$/.test(k)).sort().join(' ')]);
    await q.reload(); await q.waitForTimeout(300);
    r.push(await q.evaluate(() => LANG)); r.push(e2.length);
    await c.close(); return r;
  };
  let r = await mig({ 'bt:lang': 'es', 'bt2:lang': 'fr' }, '2');
  check('migração: fica a do bebé aberto (o segundo)', r.join() === 'fr,btp:lang,fr,0', r.join());
  r = await mig({ 'bt:lang': 'es', 'bt2:lang': 'fr' }, '');
  check('migração: fica a do bebé aberto (o primeiro)', r.join() === 'es,btp:lang,es,0', r.join());
  r = await mig({ 'bt2:lang': 'en' }, '');
  check('migração: o bebé aberto sem escolha fica com a do outro', r.join() === 'en,btp:lang,en,0', r.join());
  r = await mig({}, '');
  check('sem escolha antiga: Auto, nada guardado', r.join() === 'pt,,pt,0', r.join());
  await b.close();
  console.log(`${ok}/${ok + bad} verificações passaram`);
  process.exit(bad ? 1 : 0);
})();
