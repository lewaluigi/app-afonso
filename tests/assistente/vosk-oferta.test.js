'use strict';
/* Voz sem internet na versão de testes (Parte B5), com o APK simulado:
   - no primeiro uso do microfone sem internet, sem o modelo Vosk da língua, a app oferece-o (uma vez por língua);
   - com "Sim" sem internet, a transferência fica combinada e começa sozinha quando a internet volta (só por Wi-Fi,
     como sempre);
   - o Vosk dá várias alternativas e a página escolhe com o modelo de frases, como com o Android;
   - desde a versão 95, o live faz o mesmo (oferta e várias alternativas).
   Serve a pasta web-beta sozinho. Uso: node tests/assistente/vosk-oferta.test.js */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright'); const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x != null ? ' · ' + x : '')); } };
const ROOT = path.join(__dirname, '..', '..', 'web-beta'), TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };

(async () => {
  const b = await chromium.launch();
  async function page(host, setup) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', serviceWorkers: 'block' }), p = await ctx.newPage(); p.errs = [];
    await ctx.route(`http://${host}/**`, async r => { const u = new URL(r.request().url()), f = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { await r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(ANDROID_TESTES, { nano: false });
    await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); set('micExplained', true); localStorage.setItem('btp:lang', '"pt"'); sessionStorage.setItem('s', 1); });
    if (setup) await p.addInitScript(setup);
    await p.goto(`http://${host}/`); await p.waitForTimeout(300);
    const dm = demo(122, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    await p.waitForTimeout(300);
    return p;
  }
  const toast = p => p.locator('#toast').innerText();
  const sheet = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : '');
  const vcalls = (p, m) => p.evaluate(m => window.__vosk.calls.filter(c => c[0] === m).map(c => c[1]), m);
  // one recording: tap, talk, "Parar e perceber"
  const mic = async (p, ms) => { await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.lgmic(); }); await p.waitForTimeout(ms || 700); await p.evaluate(() => { if (typeof cvRun === 'object' && cvRun) EXTRA_ACTIONS.cvstop(); }); await p.waitForTimeout(1200); };

  // ---- 1. the first use without internet: offered once, downloaded when the internet is back ----
  let p = await page('127.0.0.1:8798');
  await p.evaluate(() => { window.__inst = ['pt-PT']; window.__say = ['fralda com xixi']; });
  await p.context().setOffline(true);
  await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.lgmic(); }); await p.waitForTimeout(500);
  const t1 = await toast(p);
  ok(/Sem internet\. Queres a voz sem internet de Português \(31 MB\)\?/.test(t1) && !!(await p.$('#toast [data-a="voskwant"]')), 'sem internet sem modelo: oferece a voz sem internet', t1);
  await p.evaluate(() => { if (typeof cvRun === 'object' && cvRun) EXTRA_ACTIONS.cvstop(); }); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => !!LS.get('voskAsked', {}).pt), 'fica lembrado que já foi oferecida');
  await p.evaluate(() => { window.__say = ['fralda com xixi']; window.__toastSeen = []; const el = document.querySelector('#toast'); new MutationObserver(() => window.__toastSeen.push(el.innerText)).observe(el, { childList: true, subtree: true, characterData: true }); });
  await mic(p);
  ok(!(await p.evaluate(() => window.__toastSeen.some(t => /Queres a voz sem internet/.test(t)))), 'só uma vez por língua');
  await p.evaluate(() => EXTRA_ACTIONS.voskwant({ v: 'pt' })); await p.waitForTimeout(200);
  ok(/Combinado: é descarregada quando a internet voltar/.test(await toast(p)) && !(await vcalls(p, 'download')).length, '«Sim» sem internet: combinado, ainda sem transferência', await toast(p));
  await p.evaluate(() => { window.__vosk.dl = 'never'; });
  await p.context().setOffline(false); await p.waitForTimeout(600);
  const dl = (await vcalls(p, 'download'))[0];
  ok(!!dl && dl.lang === 'pt' && dl.wifiOnly === true && /vosk-model-small-pt/.test(dl.url), 'a internet voltou: a transferência começa sozinha (só por Wi-Fi)', JSON.stringify(dl));
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // ---- 2. Vosk's alternatives: the model of phrases chooses ----
  p = await page('127.0.0.1:8798', () => { setTimeout(() => { window.__vosk.installed = { pt: 53552717 }; }, 0); });
  await p.evaluate(() => { if (typeof frLoad === 'function') frLoad(); }); await p.waitForFunction(() => typeof frModel !== 'function' || !!frModel(), null, { timeout: 15000 });
  await p.context().setOffline(true);
  await p.evaluate(() => { window.__vosk.say = [{ text: 'deu biberão de 120 ml de leite materno', alts: ['deu bebé rão de 120 ml de leite materno', 'deu biberão de 120 ml de leite materno', 'deu biberão de 1200 ml de leite materno'] }]; });
  await mic(p, 900);
  const st = (await vcalls(p, 'start'))[0] || {};
  ok(st.max === 5, 'versão de testes: pede 5 alternativas ao Vosk', JSON.stringify(st));
  const sh = await sheet(p);
  ok(/Percebi 1 registo/.test(sh) && /biberão de 120 ml/.test(sh) && !/bebé rão/.test(sh), 'escolhe a alternativa certa', sh);
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // ---- 3. the live version: since version 95, the same as the test version ----
  p = await page('afonso.test', () => { setTimeout(() => { window.__vosk.installed = { pt: 53552717 }; }, 0); });
  await p.context().setOffline(true);
  await p.evaluate(() => { window.__vosk.say = ['fralda com xixi']; });
  await mic(p, 900);
  ok(((await vcalls(p, 'start'))[0] || {}).max > 1, 'live (desde a 95): várias alternativas');
  await p.evaluate(() => { window.__vosk.installed = {}; window.__inst = ['pt-PT']; window.__say = ['fralda com xixi']; window.__toastSeen = []; const el = document.querySelector('#toast'); new MutationObserver(() => window.__toastSeen.push(el.innerText)).observe(el, { childList: true, subtree: true, characterData: true }); });
  await mic(p);
  ok(await p.evaluate(() => window.__toastSeen.some(t => /Queres a voz sem internet/.test(t)) || !!LS.get('voskAsked', {}).pt), 'live (desde a 95): oferece a voz sem internet');
  await p.context().close();

  await b.close();
  console.log(`Voz sem internet (versão de testes): ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
