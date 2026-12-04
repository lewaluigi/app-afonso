'use strict';
/* Atualizações: app pelo Chrome (service worker novo → barra "Atualizar") e APK (Release no GitHub → descarregar e instalar).
   Uso: node tests/assistente/atualizar.test.js [pasta]   (serve uma cópia da versão de testes, ou da pasta dada, numa porta própria) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const SRC = process.argv[2] || path.join(__dirname, '../../web-beta'), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'upd-'));
fs.cpSync(SRC, DIR, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const srv = http.createServer((q, r) => { let f = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(d); }); }).listen(8791);
const url = 'http://127.0.0.1:8791/';
(async () => {
  const b = await chromium.launch();
  // ---- app from Chrome ----
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); localStorage.setItem('bt:lang', '"pt"'); sessionStorage.setItem('s', 1); });
  await p.goto(url); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => { });
  await p.reload(); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 });
  ok(!(await p.locator('#updbar:not([hidden])').count()), 'sem versão nova: sem barra');
  // a new version is published
  const sw = path.join(DIR, 'sw.js'); fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace(/const V = PRE \+ '(\d+)'/, (m, v) => `const V = PRE + '${+v + 1}'`));
  await p.fill('#lgin', 'texto a meio'); // something typed but not sent
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); // the app comes back to the screen
  await p.waitForSelector('#updbar:not([hidden])', { timeout: 15000 }).catch(() => { });
  ok(await p.locator('#updbar [data-a="updnow"]').count() === 1, 'versão nova: barra "Há uma versão nova. Atualizar"');
  // a record half-done is never lost: with a sheet open the reload waits
  await p.evaluate(() => A.q({ v: 'temp' })); await p.waitForTimeout(300);
  await p.click('#updbar [data-a="updnow"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.body.classList.contains('open')) && /Guarda ou fecha/.test(await p.locator('#toast').innerText()), 'registo aberto: não recarrega, pede para guardar ou fechar');
  await p.evaluate(() => closeSheet()); await p.waitForTimeout(200);
  await Promise.all([p.waitForEvent('load'), p.click('#updbar [data-a="updnow"]')]); await p.waitForTimeout(600);
  ok(await p.inputValue('#lgin') === 'texto a meio', 'depois de atualizar, o texto escrito na barra continua lá');
  ok(!(await p.locator('#updbar:not([hidden])').count()), 'depois de atualizar, a barra desaparece');
  ok(!errs.length, 'sem erros: ' + errs.join(' | '));
  // ---- APK ----
  const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), q = await ctx2.newPage(); const errs2 = []; q.on('pageerror', e => errs2.push(e.message));
  let apiHits = 0, rel = 'v160';
  await ctx2.route('https://api.github.com/**', r => { apiHits++; r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ assets: [{ name: 'afonso.apk', label: rel, browser_download_url: 'https://github.com/o/r/releases/download/apk/afonso.apk' }, { name: 'afonso-beta.apk', label: 'v170', browser_download_url: 'https://github.com/o/r/releases/download/apk/afonso-beta.apk' }] }) }); });
  await q.addInitScript(() => {
    window.__calls = []; window.__canInstall = false; const L = {};
    window.androidBridge = { postMessage() { } };
    window.Capacitor = { isNativePlatform: () => true, Plugins: {}, PluginHeaders: [{ name: 'AppUpdate' }],
      addListener(p, ev, cb) { (L[ev] = L[ev] || []).push(cb); return { remove() { } }; },
      nativePromise(p, m, a) { window.__calls.push([p, m, a]);
        if (m === 'info') return Promise.resolve({ versionCode: 150, versionName: '58 (150)', canInstall: window.__canInstall });
        if (m === 'downloadAndInstall') { (L.progress || []).forEach(f => f({ pct: 40 })); return new Promise(r => setTimeout(r, 200)); }
        return Promise.resolve({}); } };
    if (sessionStorage.getItem('s')) return; localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); localStorage.setItem('bt:lang', '"pt"'); sessionStorage.setItem('s', 1);
  });
  // the app is served from a path like /app-afonso/ in real life; the test page reads owner and repo from the address
  await q.goto(url); await q.waitForTimeout(400);
  await q.evaluate(() => apkCheck(true)); await q.waitForTimeout(300);
  ok(await q.locator('#updbar [data-a="apkupd"]').count() === 1, 'APK: versão do Release (v160) maior do que a instalada (150): "Atualização disponível"');
  await q.click('#updbar [data-a="apkupd"]'); await q.waitForTimeout(300);
  ok(/Autorizar atualizações/.test(await q.locator('#sheet').innerText()), 'sem autorização para instalar: frase a explicar antes');
  await q.click('#sheet [data-a="apkallow"]'); await q.waitForTimeout(100);
  ok(await q.evaluate(() => window.__calls.some(c => c[1] === 'openInstallSettings')), 'abre a definição "instalar apps" desta app');
  await q.evaluate(() => { window.__canInstall = true; }); await q.click('#updbar [data-a="apkupd"]'); await q.waitForTimeout(80);
  ok(/40/.test(await q.locator('#updbar').innerText()), 'mostra o progresso do download');
  await q.waitForTimeout(400);
  const dl = await q.evaluate(() => window.__calls.find(c => c[1] === 'downloadAndInstall'));
  ok(dl && /afonso\.apk$/.test(dl[2].url), 'o APK do live descarrega o afonso.apk: ' + JSON.stringify(dl && dl[2]));
  const hits = apiHits; await q.reload(); await q.waitForTimeout(600); await q.evaluate(() => apkCheck()); await q.waitForTimeout(300);
  ok(apiHits === hits && await q.locator('#updbar [data-a="apkupd"]').count() === 1, 'no máximo uma consulta a cada 6 horas (a barra continua a aparecer)');
  ok(/58 \(150\)/.test(await q.evaluate(async () => { msub = 'help'; tab = 'more'; render(true); return document.querySelector('#view').innerText; })), 'Mais › Ajuda mostra a versão da app e do APK');
  // "Procurar atualizações" in Mais › Ajuda: asks right away, even inside the 6 hours
  const h0 = apiHits; await q.evaluate(() => document.getElementById('updbar').hidden = true);
  await q.click('#view [data-a="updcheck"]'); await q.waitForTimeout(500);
  ok(apiHits === h0 + 1 && await q.locator('#updbar:not([hidden]) [data-a="apkupd"]').count() === 1, 'Procurar atualizações: consulta já e mostra a barra');
  rel = 'v150'; await q.evaluate(() => document.getElementById('updbar').hidden = true);
  await q.click('#view [data-a="updcheck"]'); await q.waitForTimeout(500);
  ok(/A app está atualizada/.test(await q.locator('#toast').innerText()) && !(await q.locator('#updbar:not([hidden])').count()), 'Procurar atualizações sem versão nova: "A app está atualizada"');
  ok(!errs2.length, 'APK sem erros: ' + errs2.join(' | '));
  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); srv.close(); fs.rmSync(DIR, { recursive: true, force: true }); process.exit(fails ? 1 : 0);
})();
