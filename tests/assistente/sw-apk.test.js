'use strict';
/* Service worker dentro do APK: a página vem primeiro da rede (com a ponte do Capacitor), a cópia guardada só sem internet
   ou com a rede a demorar mais de 3 s. Fora do APK, fica como estava (primeiro a cópia guardada).
   Testa com o BridgeAtStart a funcionar e desligado. Uso: node tests/assistente/sw-apk.test.js [pasta] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const SRC = process.argv[2] || path.join(__dirname, '../../web-beta'), DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'swapk-')); fs.cpSync(SRC, DIR, { recursive: true });
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const WV = 'Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36';
const FAKE = `window.Capacitor={isNativePlatform:()=>true,Plugins:{},PluginHeaders:[{name:'Speech'}],addListener(){return{remove(){}}},nativePromise(){return Promise.resolve({})}};window.androidBridge={postMessage(){}};`;
let slow = 0, htmlHits = 0, apk = false; // apk: this server plays Capacitor (only the Android app has it)
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
// like Capacitor: HTML asked for as a page by the Android WebView gets the bridge script right after <head>
const srv = http.createServer((q, r) => {
  let f = path.join(DIR, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    const html = path.extname(f) === '.html', page = html && /text\/html/.test(q.headers.accept || '');
    if (page) htmlHits++;
    if (page && apk) d = Buffer.from(String(d).replace('<head>', `<head>\n<script>window.__fromNet=1;${FAKE}</script>`));
    setTimeout(() => { r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); r.end(d); }, page ? slow : 0);
  });
}).listen(+process.env.PORTA || 8794);
const url = `http://127.0.0.1:${+process.env.PORTA || 8794}/`;
(async () => {
  const b = await chromium.launch();
  // T-104s: every file the page asks for is in the list kept for no internet
  { const want = [...fs.readFileSync(path.join(DIR, 'index.html'), 'utf8').matchAll(/<(?:script src|link rel="stylesheet" href)="([^":]+)"/g)].map(m => m[1].split('?')[0]), list = (/const ASSETS = \[([\s\S]*?)\]/.exec(fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8')) || ['', ''])[1], miss = want.filter(f => !list.includes(`'${f}'`)); ok(want.length > 15 && !miss.length, 'T-104s: ficheiros da página fora da cópia sem rede: ' + miss.join(', ')); }
  for (const docStart of [true, false]) {
    const tag = docStart ? 'BridgeAtStart a funcionar' : 'BridgeAtStart desligado';
    apk = true; const ctx = await b.newContext({ userAgent: WV, viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    if (docStart) await ctx.addInitScript(FAKE + 'window.__capDocStart=1;');
    await ctx.addInitScript(() => { if (sessionStorage.getItem('s')) return; localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); sessionStorage.setItem('s', 1); });
    slow = 0; await p.goto(url); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => { }); await p.reload(); await p.waitForTimeout(500);
    const state = () => p.evaluate(() => ({ cap: !!(window.Capacitor && window.Capacitor.PluginHeaders), net: !!window.__fromNet, ctl: !!navigator.serviceWorker.controller, speech: speechBridge() }));
    let s = await state(); ok(s.ctl && s.cap && s.speech && s.net, `${tag}: com rede, a página vem da rede e traz a ponte ${JSON.stringify(s)}`);
    await ctx.setOffline(true); await p.reload(); await p.waitForTimeout(600);
    s = await state(); ok(s.cap && s.speech, `${tag}: sem internet, a cópia guardada também traz a ponte ${JSON.stringify(s)}`);
    await ctx.setOffline(false); slow = 5000; const t0 = Date.now(); await p.reload(); const ms = Date.now() - t0; await p.waitForTimeout(300);
    s = await state(); ok(s.cap && s.speech && ms < 4800, `${tag}: rede lenta (5 s): passa à cópia guardada ao fim de 3 s (${ms} ms) ${JSON.stringify(s)}`);
    slow = 0; ok(!errs.length, `${tag}: sem erros ${errs.join(' | ')}`);
    await ctx.close();
  }
  // outside the APK nothing changes: the page comes from the saved copy first
  apk = false;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage();
  await p.goto(url); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => { }); await p.reload(); await p.waitForTimeout(400);
  const before = htmlHits; slow = 5000; const t0 = Date.now(); await p.reload(); const ms = Date.now() - t0; slow = 0;
  ok(ms < 2500 && !(await p.evaluate(() => !!window.Capacitor)), `fora do APK: abre logo da cópia guardada (${ms} ms), como antes`);
  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); srv.close(); fs.rmSync(DIR, { recursive: true, force: true }); process.exit(fails ? 1 : 0);
})();
