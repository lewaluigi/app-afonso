'use strict';
/* pagina.js num browser a sério, com a app e um service worker: o mesmo APP_VER com outro conteúdo não é a mesma página.
   E espera-site.sh com um site a fingir. Uso: node tests/emulador/pagina.test.js */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn, spawnSync } = require('child_process');
const { pagina } = require('./pagina.js'); const ROOT = path.join(__dirname, '../..'); let n = 0, bad = 0;
const ok = (t, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + t + (c ? '' : ' · ' + JSON.stringify(d))); };
const T = { js: 'text/javascript', html: 'text/html; charset=utf-8', css: 'text/css' };
const A = { 'index.html': '<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="app.css"></head><body><script src="extras.js" defer></script><script src="app.js" defer></script></body></html>\n', 'extras.js': 'const APP_VER = 105;\n', 'app.js': "/* construção A, com acentos */ window.pronto = 1; navigator.serviceWorker.register('sw.js');\n", 'app.css': 'body{color:green}\n', 'frases/pt.js': 'const F = 1;\n', 'sw.js': "self.addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open('a').then(c=>c.addAll(['./','app.js','extras.js','app.css'])))});self.addEventListener('activate',e=>e.waitUntil(clients.claim()));self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));\n" };
const pasta = f => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pagina-')); for (const k in f) { fs.mkdirSync(path.dirname(path.join(d, k)), { recursive: true }); fs.writeFileSync(path.join(d, k), f[k]); } return d; };
const site = f => new Promise(k => { const s = http.createServer((q, r) => { let p = q.url.split('?')[0].slice(1) || 'index.html'; const o = typeof f === 'function' ? f() : f; if (!o || !(p in o)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[p.split('.').pop()], 'cache-control': 'no-store' }); r.end(o[p]); }).listen(0, '127.0.0.1', () => k({ url: `http://127.0.0.1:${s.address().port}/`, fecha: () => { s.closeAllConnections(); s.close(); } })); });
(async () => {
  const { chromium } = require('playwright'), b = await chromium.launch(), dA = pasta(A), outra = f => ({ ...A, ...f });
  const abre = async (f, sw) => { const s = await site(f), c = await b.newContext(), p = await c.newPage(); await p.goto(s.url); await p.waitForFunction(() => window.pronto); if (sw) { await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(200); await p.reload(); await p.waitForFunction(() => window.pronto && navigator.serviceWorker.controller); } return { p, s, c }; };
  const ve = async (f, sw) => { const { p, s, c } = await abre(f, sw), r = await pagina(p, dA); await c.close(); s.fecha(); return r; };
  let r = await ve(A); ok('a página deste commit é igual', r === 'igual', r); r = await ve(A, true); ok('também quando vem da cache do service worker', r === 'igual', r);
  r = await ve(outra({ 'index.html': A['index.html'].replace('<head>', '<head><script type="text/javascript">window.ponte=1</script>') })); ok('a ponte que o Capacitor põe no HTML não conta como diferença', r === 'igual', r);
  // dois envios da 105: o número é o mesmo e um só ficheiro mudou
  for (const [f, t] of [['app.js', A['app.js'].replace('construção A', 'construção B')], ['app.css', 'body{color:blue}\n'], ['index.html', A['index.html'].replace('<body>', '<body class="b">')], ['extras.js', 'const APP_VER = 105; \n']]) { r = await ve(outra({ [f]: t })); ok(`mesmo APP_VER, outro ${f}: não é a página deste commit`, r.startsWith('diferente: ') && r.includes(f), r); }
  r = await ve(outra({ 'index.html': A['index.html'].replace('<script src="extras.js" defer></script>', '') })); ok('um script que falta conta', /extras\.js não está a correr/.test(r), r);
  { // a página corre o ficheiro antigo, mas o site e a cache já dão o novo: conta o que está a correr
    let f = outra({ 'app.js': A['app.js'].replace('construção A', 'construção velha') }); const { p, s, c } = await abre(() => f); f = A; r = await pagina(p, dA); ok('conta o que está a correr, e não o que o site já tem', /app\.js/.test(r), r); await c.close(); s.fecha(); }
  { const p = await b.newPage(); await p.close(); r = await pagina(p, dA); ok('uma página que não se consegue ler nunca é «igual»', /^não se conseguiu ler/.test(r), r); }
  await b.close();
  // espera-site.sh: espera, com limite, e diz se o site não saiu
  const raiz = pasta({}), bin = path.join(raiz, 'bin'); fs.mkdirSync(bin); fs.cpSync(dA, path.join(raiz, 'web-beta'), { recursive: true });
  const corre = (url, deploy, env = {}) => new Promise(k => { fs.writeFileSync(path.join(bin, 'gh'), `#!/bin/bash\n${deploy}\n`, { mode: 0o755 }); const e = path.join(raiz, 'env'); fs.writeFileSync(e, ''); const t = Date.now(), c = spawn('sh', [path.join(ROOT, 'tests/emulador/espera-site.sh'), 'testes'], { cwd: raiz, env: { ...process.env, PATH: bin + ':' + process.env.PATH, SITE: url, ESPERA: '0.1', VEZES: '15', GITHUB_ENV: e, GITHUB_SHA: 'abc', no_proxy: '127.0.0.1', ...env } }); let o = ''; c.stdout.on('data', x => o += x); c.stderr.on('data', x => o += x); c.on('close', code => k({ code, o, env: fs.readFileSync(e, 'utf8').trim(), s: (Date.now() - t) / 1000 })); });
  let s = await site(A), x = await corre(s.url, 'echo success'); ok('o site já tem este commit: segue logo', x.code === 0 && x.env === '' && /já tem os ficheiros deste commit/.test(x.o), x); s.fecha();
  let k = 0; s = await site(() => ++k < 12 ? outra({ 'app.js': 'velho' }) : A); x = await corre(s.url, 'echo'); ok('mesmo APP_VER e outros ficheiros: espera até o site ter os deste commit', x.code === 0 && x.env === '' && k >= 12, x); s.fecha();
  s = await site(outra({ 'app.js': 'velho' })); x = await corre(s.url, 'echo'); ok('com limite: se nunca chegar, diz que o site não saiu', x.code === 0 && x.env === 'SITE_NAO_SAIU=o site não ficou com os ficheiros deste commit dentro do limite' && /app\.js/.test(x.o), x);
  { const f = await site(outra({ 'frases/pt.js': 'velho' })), y = await corre(f.url, 'echo'); ok('os ficheiros das pastas de dentro também contam', y.env !== '' && /frases\/pt\.js/.test(y.o), y); f.fecha(); }
  x = await corre(s.url, 'echo failure', { VEZES: '300' }); ok('a publicação do site falhou: não espera até ao limite', x.env === 'SITE_NAO_SAIU=a publicação do site falhou (failure)' && x.s < 20, x); s.fecha();
  s = await site(A); x = await corre(s.url, 'echo failure'); ok('a publicação falhou mas o site já tem os mesmos ficheiros: segue', x.env === '', x); s.fecha();
  fs.rmSync(raiz, { recursive: true, force: true }); fs.rmSync(dA, { recursive: true, force: true });
  console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
