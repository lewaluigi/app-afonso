'use strict';
/* Atualizações sem perguntar.
   Site (service worker verdadeiro, servido em /beta/): a versão nova aplica-se sozinha quando a app volta ao ecrã;
   com uma folha aberta ou texto por enviar, espera até ficar livre; depois, "Atualizado para a versão X" com
   "O que há de novo"; nenhum registo se perde; nunca aparece "Há uma versão nova".
   APK (AppUpdate simulado em apk-falso.js): a primeira atualização feita pela app pede confirmação; as seguintes
   instalam-se sozinhas em segundo plano e em Wi-Fi; sem Wi-Fi, recusadas, em Android antigo ou sem autorização,
   fica o aviso "Atualização disponível"; nunca com uma folha aberta; o caminho fica no diagnóstico.
   Uso: node tests/assistente/atualizar.test.js [--pasta web-beta|web] */
const http = require('http'), path = require('path'), fs = require('fs');
const { chromium } = require('playwright'); const { ANDROID_TESTES } = require('./apk-falso.js');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x != null ? ' · ' + x : '')); } };
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DIR = arg('--pasta', 'web-beta'), ROOT = path.join(__dirname, '..', '..', DIR), MOUNT = DIR === 'web' ? '/app/' : '/beta/';
const TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };
const BASE = +(/const APP_VER = (\d+)/.exec(fs.readFileSync(path.join(ROOT, 'extras.js'), 'utf8'))[1]);
let VER = BASE;
// the files as a new version would serve them: another cache name in sw.js and another APP_VER in extras.js
let presa = false; // the new version stays installed and outside, as the browser sometimes does
function body(f) {
  let b = fs.readFileSync(f);
  if (/sw\.js$/.test(f)) b = Buffer.from(String(b).replace(/const V = PRE \+ '\d+'/, `const V = PRE + '${VER}'`));
  if (presa && /sw\.js$/.test(f)) b = Buffer.from(String(b).replace(/\.then\(\(\) => self\.skipWaiting\(\)\)/, ''));
  if (/extras\.js$/.test(f)) b = Buffer.from(String(b).replace(/const APP_VER = \d+;/, `const APP_VER = ${VER};`));
  return b;
}
const RELEASE = v => ({ assets: [{ name: 'afonso-beta.apk', label: 'v' + v, browser_download_url: 'https://github.com/x/y/releases/download/apk/afonso-beta.apk' }, { name: 'afonso.apk', label: 'v' + v, browser_download_url: 'https://github.com/x/y/releases/download/apk/afonso.apk' }] });

(async () => {
  const srv = http.createServer((q, s) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (!p.startsWith(MOUNT)) { s.writeHead(404); return s.end(); }
    p = p.slice(MOUNT.length - 1); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p));
    try { const b = body(f); s.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); } catch (e) { s.writeHead(404); s.end(); }
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}${MOUNT}`;
  const b = await chromium.launch();
  // the storage prefix of the test version (/beta/) is "btb", the live's "bt"
  const init = () => { if (sessionStorage.getItem('s')) return; const B = /\/beta\//.test(location.pathname) ? 'btb' : 'bt', set = (k, v) => localStorage.setItem(B + ':' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); set('micExplained', true); localStorage.setItem(B + 'p:lang', '"pt"'); sessionStorage.setItem('s', 1); };
  // the app leaves the screen and comes back, as Android does with the WebView
  const vis = (p, v) => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => v === 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }, v);
  // (the live may still be a version from before the black box, 105: its diary of the microphone is read where that version keeps it)
  const log = p => p.evaluate(() => (typeof cxMic === 'function' ? cxMic(10) : LS.get('micLog', [])).filter(x => x.ev === 'update').map(x => x.d).join(' | '));
  const reloaded = async (p, ms) => { try { await p.waitForFunction(() => !window.__m, null, { timeout: ms || 15000 }); await p.waitForLoadState('load'); await p.waitForTimeout(1200); return true; } catch (e) { return false; } };

  // ================= the site =================
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT' }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(init);
    VER = BASE; await p.goto(url); await p.waitForTimeout(500);
    await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(800);
    ok(await p.evaluate(() => !!navigator.serviceWorker.controller), 'o service worker controla a página');
    await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01', meds: [] }, true); put({ id: 'keep1', k: 'nappy', ts: Date.now() - 6e5, w: 1, d: 0, by: 'Mãe' }, true); render(true); closeSheet(); });

    // 1. a new version, no sheet open: applied by itself when the app comes back
    await p.evaluate(() => { window.__m = 1; }); VER = BASE + 1;
    await vis(p, 'hidden'); await vis(p, 'visible');
    const r1 = await reloaded(p);
    ok(r1, 'sem folha aberta: a versão nova aplica-se sozinha ao voltar ao ecrã');
    ok(await p.evaluate(v => APP_VER === v, VER), 'a página é a versão nova', await p.evaluate(() => APP_VER));
    const t1 = await p.locator('#toast').innerText().catch(() => '');
    ok(new RegExp(`Atualizado para a versão ${VER}`).test(t1) && !!(await p.$('#toast [data-a="news"]')), 'aviso pequeno «Atualizado para a versão X» com «O que há de novo»', t1);
    ok(!(await p.$('#updbar:not([hidden])')) || !/versão nova/i.test(await p.locator('#updbar').innerText().catch(() => '')), 'nunca aparece «Há uma versão nova. Atualizar»');
    await p.evaluate(() => EXTRA_ACTIONS.news()); await p.waitForTimeout(200);
    ok(await p.evaluate(() => document.body.classList.contains('open') && /Novidades/.test(document.querySelector('#sheet').innerText)), '«O que há de novo» abre as novidades');
    await p.evaluate(() => closeSheet());
    ok(await p.evaluate(() => !!recs.get('keep1') || !!(typeof cache === 'object' && Object.values(cache).flat().some(r => r && r.id === 'keep1'))) || await p.evaluate(() => JSON.stringify(localStorage).includes('keep1')), 'o registo de antes continua lá');

    // 2. a sheet open (a record being confirmed): it waits, then applies as soon as the sheet closes
    await p.evaluate(() => { window.__m = 1; openSheet('<h3>Confirmar</h3><p>registo a meio</p><input id="x1" value="120">'); }); VER = BASE + 2;
    await vis(p, 'hidden'); await vis(p, 'visible');
    await p.waitForTimeout(5000);
    ok(await p.evaluate(() => window.__m === 1 && document.body.classList.contains('open')), 'com uma folha aberta: não atualiza');
    ok(/à espera \(folha\)/.test(await log(p)), 'diagnóstico: à espera da folha', await log(p));
    await p.evaluate(() => closeSheet());
    ok(await reloaded(p), 'a folha fechou: atualiza logo a seguir');
    ok(await p.evaluate(v => APP_VER === v, VER) && /Atualizado para a versão/.test(await p.locator('#toast').innerText().catch(() => '')), 'versão nova e aviso');

    // 3. text typed and not sent: waits; once sent (the box empty), applies
    await p.evaluate(() => { window.__m = 1; const el = document.querySelector('#lgin'); if (el) el.value = 'fralda com xixi'; }); VER = BASE + 3;
    const hasBox = await p.evaluate(() => !!document.querySelector('#lgin'));
    await vis(p, 'hidden'); await vis(p, 'visible'); await p.waitForTimeout(5000);
    ok(!hasBox || await p.evaluate(() => window.__m === 1), 'com texto por enviar: não atualiza');
    await p.evaluate(() => { const el = document.querySelector('#lgin'); if (el) el.value = ''; });
    ok(await reloaded(p), 'o texto foi enviado: atualiza');

    // 4. a new version while the person is using the app (no return to the screen): waits for the next return
    await p.evaluate(() => { window.__m = 1; }); await p.keyboard.press('Shift'); VER = BASE + 4;
    await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update())); await p.waitForTimeout(5000);
    ok(await p.evaluate(() => window.__m === 1), 'a meio do uso: não recarrega por baixo da pessoa');
    await vis(p, 'hidden'); await vis(p, 'visible');
    const r4 = await reloaded(p);
    ok(r4, 'na volta seguinte ao ecrã: atualiza');
    ok(await p.evaluate(() => JSON.stringify(localStorage).includes('keep1')), 'depois de 4 atualizações, o registo continua lá');
    ok(!errs.length, 'site: sem erros na página', errs.join(' | '));
    await ctx.close();

    // (only with the first page closed: this step serves a much newer version for a while, and the browser, which looks for updates by itself after a
    // reload, gave it to that page too. It reloaded in the middle of step 4 and the test broke there: run 52481875766)
    // (corrected in 105: a live from before still has the defect, and the check starts to count by itself when 105 gets there)
    // 3b. T-105a: the browser leaves the new version installed without letting it in (seen in 1 of 200 updates). Here its first skipWaiting() does nothing
    if (BASE < 105) console.log(`  ℹ T-105a não se aplica: a ${BASE} ainda tem esse defeito, corrigido na 105`);
    else {
      const c3 = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT' }), q = await c3.newPage(); await q.addInitScript(init); const antes = VER;
      await q.goto(url); await q.evaluate(() => navigator.serviceWorker.ready); await q.reload(); await q.waitForTimeout(800); await q.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-01', meds: [] }, true); put({ id: 'preso1', k: 'nappy', ts: Date.now() - 6e5, w: 1, by: 'Mãe' }, true); closeSheet(); window.__m = 1; });
      presa = true; VER = antes + 100; await vis(q, 'hidden'); await vis(q, 'visible'); const r = await reloaded(q, 25000);
      ok(r && await q.evaluate(v => APP_VER === v, VER), 'T-105a: a versão instalada que o browser não deixou entrar entra na mesma', await log(q));
      ok(await q.evaluate(() => recs.has('preso1')), 'T-105a: e os registos continuam lá'); presa = false; VER = antes; await c3.close();
    }
  }

  // ================= the APK =================
  async function apk(setup, rel) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', serviceWorkers: 'block' }), p = await ctx.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    p.rel = rel; await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(RELEASE(p.rel)) }));
    if (setup) await p.addInitScript(setup);
    await p.addInitScript(ANDROID_TESTES, { upd: true, nano: false });
    await p.addInitScript(init);
    VER = BASE; await p.goto(url); await p.waitForTimeout(6500); // apkCheck runs 5 s after opening
    return p;
  }
  const bar = p => p.evaluate(() => { const el = document.querySelector('#updbar'); return el && !el.hidden ? el.innerText : ''; });
  const calls = (p, m) => p.evaluate(m => window.__upd.calls.filter(c => c[0] === m).length, m);
  const restart = async p => { await p.reload(); await p.waitForTimeout(6500); };

  // a. Android 14, first update made by the app: through PackageInstaller, Android asks to confirm
  let p = await apk(null, 121);
  ok(/Atualização disponível/.test(await bar(p)), 'APK: versão nova no Release: «Atualização disponível»', await bar(p));
  await p.evaluate(() => EXTRA_ACTIONS.apkupd()); await p.waitForTimeout(500);
  ok(await calls(p, 'install') === 1 && await calls(p, 'downloadAndInstall') === 0, 'Android 12+: instala pelo PackageInstaller');
  await restart(p);
  ok(/instalada com a confirmação do Android · v120 → v121/.test(await log(p)), 'diagnóstico: primeira atualização com confirmação', await log(p));
  ok(await p.evaluate(() => LS.get('apkByApp', 0) === 1), 'a app passa a ser a que instalou');
  // b. the next one: in the background, on Wi-Fi, without asking
  await p.evaluate(() => { window.__upd.install = 'silent'; sessionStorage.setItem('__upd', JSON.stringify(window.__upd)); LS.set('apkChecked', 0); }); p.rel = 122;
  await p.evaluate(() => apkCheck(true)); await vis(p, 'hidden'); await p.waitForTimeout(600);
  ok(await calls(p, 'install') === 2 && await p.evaluate(() => window.__upd.calls.filter(c => c[0] === 'install').pop()[1].wifiOnly === true), 'em segundo plano e em Wi-Fi: instala sem pedir');
  await restart(p);
  ok(/instalada sozinha, sem pedir · v121 → v122/.test(await log(p)), 'diagnóstico: instalada sozinha', await log(p));
  ok(!(await bar(p)), 'sem aviso depois de instalada');
  // c. no Wi-Fi: nothing in the background, the notice stays
  await p.evaluate(() => { window.__upd.wifi = false; sessionStorage.setItem('__upd', JSON.stringify(window.__upd)); }); p.rel = 123;
  const vc = () => p.evaluate(() => window.__upd.versionCode);
  let v0 = await vc();
  await p.evaluate(() => apkCheck(true)); await vis(p, 'hidden'); await p.waitForTimeout(600); await vis(p, 'visible'); await p.waitForTimeout(300);
  ok(await vc() === v0 && /em segundo plano não \(not-wifi\)/.test(await log(p)) && /Atualização disponível/.test(await bar(p)), 'sem Wi-Fi: não instala em segundo plano e fica o aviso', await bar(p));
  // d. never with a sheet open (a record being confirmed)
  await p.evaluate(() => { window.__upd.wifi = true; sessionStorage.setItem('__upd', JSON.stringify(window.__upd)); openSheet('<h3>Confirmar</h3><input value="1">'); });
  let c0 = await calls(p, 'install');
  await p.evaluate(() => apkCheck(true)); await vis(p, 'hidden'); await p.waitForTimeout(600); await vis(p, 'visible');
  ok(await calls(p, 'install') === c0 && await vc() === v0, 'com uma folha aberta: não instala');
  await p.evaluate(() => closeSheet());
  // e. Android refuses: the notice stays and the diagnosis says so
  await p.evaluate(() => { window.__upd.install = 'refuse'; sessionStorage.setItem('__upd', JSON.stringify(window.__upd)); });
  await vis(p, 'hidden'); await p.waitForTimeout(600);
  await restart(p);
  ok(/recusada/.test(await log(p)) && /Atualização disponível/.test(await bar(p)), 'recusada: diagnóstico e aviso «Atualização disponível»', await log(p) + ' / ' + await bar(p));
  ok(!p.errs.length, 'APK: sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // f. Android 11: the Android installer as before, nothing in the background
  p = await apk(() => { if (!sessionStorage.getItem('__upd')) sessionStorage.setItem('__upd', JSON.stringify({ sdk: 30, versionCode: 120 })); }, 121);
  await p.evaluate(() => LS.set('apkByApp', 1));
  await vis(p, 'hidden'); await p.waitForTimeout(600); await vis(p, 'visible');
  ok(await calls(p, 'install') === 0, 'Android antigo: nada em segundo plano');
  await p.evaluate(() => EXTRA_ACTIONS.apkupd()); await p.waitForTimeout(500);
  ok(await calls(p, 'downloadAndInstall') === 1 && await calls(p, 'install') === 0, 'Android antigo: instalador do Android, como antes');
  await p.context().close();

  // g. not allowed to install apps: explains and opens the settings, as before
  p = await apk(() => { if (!sessionStorage.getItem('__upd')) sessionStorage.setItem('__upd', JSON.stringify({ canInstall: false, versionCode: 120 })); }, 121);
  await p.evaluate(() => EXTRA_ACTIONS.apkupd()); await p.waitForTimeout(400);
  ok(await p.evaluate(() => /Autorizar atualizações/.test(document.querySelector('#sheet').innerText) && document.body.classList.contains('open')), 'sem autorização: explica e abre as definições');
  ok(await calls(p, 'install') === 0, 'sem autorização: não tenta instalar');
  await p.context().close();

  await b.close(); srv.close();
  console.log(`Atualizações sem perguntar (${DIR}): ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
