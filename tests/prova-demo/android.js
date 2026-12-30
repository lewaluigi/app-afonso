'use strict';
/* A demonstração no Chrome de um Android a sério (emulador): duas voltas, em português, de dia e de noite, com a captura do ecrã inteiro do telemóvel.
   Só neste ramo. A página é servida por esta máquina (adb reverse). Só dados inventados. */
const { _android } = require('playwright'), { execFileSync } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../web-beta'), OUT = process.argv[2];
const T = { '.js': 'application/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const LINHA = { 'pt-PT': 'Demonstração, dados inventados', 'pt-BR': 'Demonstração, dados inventados', 'en-GB': 'Demo, made-up data', 'es-ES': 'Demostración, datos inventados', 'fr-FR': 'Démonstration, données inventées' };
let mau = 0; const t = (n, v, x) => { console.log(v ? '✓' : '✗', n, v ? '' : JSON.stringify(x)); if (!v) mau++; };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(R) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': (T[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(fs.readFileSync(f)); }).listen(8590);
  const adb = (...x) => execFileSync('adb', x, { encoding: 'utf8' }).trim(); adb('root'); await new Promise(r => setTimeout(r, 5000)); adb('wait-for-device'); adb('reverse', 'tcp:8590', 'tcp:8590');
  // o convite do próprio Chrome para as notificações dele não pode tapar o ecrã; e a app escolhe dia ou noite pelo relógio do telemóvel
  adb('shell', 'settings put global hide_error_dialogs 1; settings put global auto_time 0; settings put global auto_time_zone 0; setprop persist.sys.timezone Europe/Lisbon'); const [d] = await _android.devices(); console.log(d.model(), await d.shell('getprop ro.build.version.release') + '', (await d.shell('dumpsys package com.android.chrome | grep -m1 versionName')) + '');
  for (const locale of ['pt-PT']) for (const [n, colorScheme] of [['dia', 'light'], ['noite', 'dark']]) {
    console.log(`volta ${locale} ${n}: ${new Date().toISOString()}`);
    adb('shell', 'am force-stop com.google.android.apps.nexuslauncher; pm clear com.android.chrome; pm grant com.android.chrome android.permission.POST_NOTIFICATIONS'); // dados frescos em cada volta
    adb('shell', n === 'dia' ? 'date 122915002026.00' : 'date 122922302026.00'); adb('shell', 'am broadcast -a android.intent.action.TIME_SET');
    console.log('  a abrir o Chrome', new Date().toISOString()); const c = await d.launchBrowser({ locale, colorScheme, reducedMotion: 'reduce' }), p = c.pages()[0] || await c.newPage(), U = 'http://localhost:8590/'; const erros = []; p.on('pageerror', e => erros.push(e.message));
    const abre = async q => { await p.goto(U + q); await p.waitForFunction(() => typeof render === 'function' && document.querySelector('#view').children.length > 0); await p.waitForTimeout(1500); }, foto = async k => { await p.waitForTimeout(700); fs.writeFileSync(path.join(OUT, `chrome-${locale}-${n}-${k}.png`), await d.screenshot()); };
    await abre('?demo=1'); const r = await p.evaluate(() => ({ tab, l: (document.querySelector('.demoln') || {}).innerText, inst: document.querySelectorAll('.install').length, folha: document.body.classList.contains('open'), tema: document.documentElement.dataset.theme, h: new Date().getHours(), w: document.documentElement.scrollWidth <= innerWidth }));
    t(`${locale} ${n}: abre em Hoje, com a linha e sem convites`, r.tab === 'home' && (r.l || '').replace(/[\u2060\u200b]/g, '') === LINHA[locale] && !r.inst && !r.folha && r.w && r.h === (n === 'dia' ? 15 : 22), r); console.log('  tema', r.tema, 'hora', r.h); await foto('hoje');
    await p.evaluate(() => { tab = 'more'; msub = ''; render(true); scrollTo(0, 0); }); t(`${locale} ${n}: há «Sair» e «Partilhar»`, await p.evaluate(() => !!document.querySelector('[data-a=demoexit]') && !!document.querySelector('[data-a=demoshare]'))); await foto('mais');
    await p.evaluate(() => { tab = 'health'; render(true); scrollTo(0, 0); }); t(`${locale} ${n}: sem leite fora do prazo`, await p.evaluate(() => !insights().some(i => i.id === 'stashexp'))); await foto('saude'); t(`${locale} ${n}: sem erros`, !erros.length, erros); await c.close();
  }
  console.log(mau ? `${mau} por explicar` : 'tudo certo'); process.exit(mau ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
