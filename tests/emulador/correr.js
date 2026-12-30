'use strict';
/* Parte C: o APK num Android a sério (emulador com KVM no GitHub Actions).
   O que os outros testes não veem: a instalação, a ponte do Capacitor dentro do WebView (também com a página vinda da
   cache do service worker), o botão de voltar do Android, a notificação do cronómetro e os seus botões, e o seletor de
   pastas do Android (Storage Access Framework) para as cópias de segurança.
   A página é a que o APK abre (GitHub Pages); nada aqui a substitui, a não ser na parte 8, sem rede, e dito no relatório. O teste fala com o WebView pela depuração remota,
   que as imagens "userdebug" do emulador ligam em todas as apps, e com o Android pelo adb (toques, teclas, capturas).
   Uso: node tests/emulador/correr.js --pkg <pacote> --antigo <apk publicado> [--novo <apk novo>] [--variante <apk x86_64>] --saida <pasta>
   --variante: o mesmo código com as bibliotecas x86_64 juntas, só para a imagem do Android 6 (x86, sem tradução de ARM),
   onde o APK publicado (só arm64) não instala. Nunca é o APK que vai para os telemóveis. */
const { execFileSync, spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const { analisar } = require('./claro.js'), { pagina } = require('./pagina.js');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const PKG = arg('pkg', 'pt.afonso.tracker.beta'), OLD = arg('antigo', ''), NEW = arg('novo', ''), VAR = arg('variante', ''), OUT = arg('saida', 'emulador-saida');
const PASS = 'copia-do-emulador-1';
fs.mkdirSync(OUT, { recursive: true });
const res = []; let shotN = 0, page = null, device = null;
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
process.stdout.on('error', () => { }); // the log may close first (the step ran out of time): that is not a failure of the app
// exit codes: 0 everything checked and right · 1 a check failed · 3 the emulator or adb was lost · 4 this image cannot run the APK
// 5 the app installs and opens, but this Android's WebView is too old to look inside the page: only part was checked
const LOST = 3, NOT_TESTED = 4, PARTIAL = 5;
const adb1 = (args, o = {}) => execFileSync('adb', args, { encoding: o.bin ? 'buffer' : 'utf8', timeout: o.timeout || 60000, maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
// the connection to the emulator failing (not the command) is tried again; if it does not come back, the emulator is gone
const LINK = /ECONNREFUSED 127\.0\.0\.1:5037|connect ECONNREFUSED|device offline|no devices\/emulators found|unable to connect to (the )?(adb )?daemon|cannot connect to daemon|failed to (start|check|initialize) (daemon|server)|protocol fault|error: closed|device '[^']*' not found|device still (authorizing|connecting)|connection reset|transport/i;
const lost = why => { log('o emulador deixou de responder:', why); process.exit(LOST); };
function adb(args, o = {}) {
  for (let i = 1; ; i++) try { return adb1(args, o); } catch (e) {
    // an adb command that never answers is the connection, not the app (soft: the caller expects that it may not answer)
    const t = e.code === 'ETIMEDOUT' ? (o.soft ? '' : 'connection reset: o adb não respondeu a tempo') : ((e.stderr || '') + '').trim() || (e.stdout || '').toString().trim().slice(0, 300); if (!LINK.test(t)) throw e;
    if (i >= 5) { if (o.soft) throw e; lost(t.slice(0, 200)); }
    log(`ligação ao emulador falhou (${t.slice(0, 100)}), nova tentativa ${i}`); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, +process.env.ESPERA_ADB || 5000);
  }
}
const sh = (c, o) => { try { return adb(['shell', c], o).trim(); } catch (e) { return ((e.stdout || '') + (e.stderr || '')).toString().trim() || 'ERRO: ' + e.message; } };
const sleep = ms => new Promise(r => setTimeout(r, ms * (+process.env.RITMO || 1)));
// Playwright talks to the adb server by itself: its lost connection arrives here, outside every try
let aReiniciar = false; // (only while this test itself restarts the phone: Playwright then ends what it had waiting with "Device closed")
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, e => { const t = String(e && e.stack || e); if (aReiniciar && /^Error: Device closed\b/.test(t)) return log('o Playwright largou o emulador, que está a reiniciar'); if (LINK.test(t)) lost(t.slice(0, 200)); ok('o teste correu até ao fim', false, t); finish({}); });
const shot = name => { const f = String(++shotN).padStart(2, '0') + '-' + name + '.png'; try { fs.writeFileSync(path.join(OUT, f), adb(['exec-out', 'screencap', '-p'], { bin: true })); } catch (e) { log('captura falhou', e.message); } return f; };
// a small copy of a screenshot inside the log, for who can read the log but not the artifacts
const peek = f => { try { const b = execFileSync('convert', [path.join(OUT, f), '-resize', '300x', '-quality', '35', 'jpg:-'], { maxBuffer: 8 << 20 }); console.log(`PEEK ${f} ${b.toString('base64')}`); } catch (e) { log('sem cópia pequena de', f, e.message.slice(0, 80)); } };
const front = async () => { sh('cmd statusbar collapse'); if (!inFront()) { launch(); await sleep(3000); } };
// a failed check is written down at once, but only while the emulator answers: a dead emulator is not a failure of the app (tentativa.sh)
const alive = () => { try { return adb1(['shell', 'getprop sys.boot_completed'], { timeout: 20000 }).trim() === '1'; } catch (e) { return false; } };
const ok = (step, cond, detail, info) => { if (!cond && !info && alive()) fs.appendFileSync(path.join(OUT, 'falhas.txt'), step + '\n'); res.push({ step, ok: !!cond, info: !!info, detail: String(detail == null ? '' : detail).slice(0, 600) }); log(cond ? '✓' : info ? 'ℹ' : '✗', step, '·', String(detail == null ? '' : detail).slice(0, 300)); return !!cond; };
// what has to be gone through before the run counts as complete, by name: an end reached too early is not «passou»
const PARTS = ['1. instalar', '1b. chegar à página', '1c. dados', '1d. por cima', '2. ponte', '3. voltar', '4. notificação', '5. pasta', '6. dados seguros', '7. convite', '8. lembretes'];
// and how many checks each one makes at least (run 50938090614, the live APK on API 36): a part that leaves early is not «passou»
const MIN = { '1. instalar': 4, '1c. dados': 1, '1d. por cima': 5, '2. ponte': 10, '3. voltar': 8, '4. notificação': 6, '5. pasta': 9, '7. convite': 2, '8. lembretes': 1 };
const went = [], did = {};
// T-105z: the page closed with the phone full. Who died is written down, the space is freed, the app is opened again and every
// record is compared. The part still fails afterwards (the error is thrown again): this only says what happened
const fechouSe = async (e, reabrir, comparar) => { porque(); sh('rm -f /data/local/tmp/cheio*'); await sleep(1000); let d; try { await reabrir(); d = await comparar(); } catch (x) { d = { erro: String(x && x.message || x) }; } ok('6. telemóvel cheio: a página fechou-se; ao reabrir, os registos estão lá todos', d.antes > 200 && d.falta === 0 && d.mudados === 0, JSON.stringify(d)); throw Object.assign(new Error('a página fechou-se com o telemóvel cheio: ' + (e && e.message || e)), { dito: true }); };
// T-105z: why a part stopped, taken at once. In 51910781370 the page died with the phone full, and two minutes later Android's
// own log (Bluetooth falling every second, with no space) no longer reached that moment. Says who died, does not excuse it
// the three that can die: Android itself, the app, and the WebView that draws its page (a process of its own)
let vivos = null; const quem = () => ({ android: sh('pidof system_server'), app: sh('pidof ' + PKG), webview: sh('ps -A -o PID,NAME | grep webview.*sandboxed_process | sort | tr -s " " | tr "\\n" " "') });
const morreu = (a, b) => !a ? 'sem saber quem estava vivo antes' : a.android !== b.android ? 'morreu o próprio Android (reiniciou), e a app com ele' : a.app !== b.app ? 'morreu a app; o Android não' : a.webview !== b.webview ? 'morreu o WebView que desenha a página; a app e o Android não' : 'não morreu nenhum dos três: só se perdeu a ligação do ensaio à página';
const porque = () => { const agora = quem(), n = shotN; log(`quem morreu: ${morreu(vivos, agora)} · antes ${JSON.stringify(vivos)} · agora ${JSON.stringify(agora)}`);
  log('processos que morreram, e porquê:\n' + sh('logcat -d -v time -b events | grep -E "am_(kill|proc_died|crash|anr|low_memory|wtf)|boot_progress" | tail -40'));
  try { fs.writeFileSync(path.join(OUT, `logcat-erro-${n}.txt`), adb(['logcat', '-d', '-v', 'threadtime', '-b', 'main', '-b', 'system', '-b', 'crash', '-b', 'events'], { timeout: 60000 }).split('\n').slice(-30000).join('\n')); } catch (e) { log('sem o registo inteiro', String(e.message).slice(0, 80)); }
  log('erros à volta:\n' + sh('logcat -d -v time -b main -b system -b crash -t 4000 | grep -E "FATAL|Fatal signal|has died|Killing|lowmemory|lmkd|Watchdog|renderer|No space|ENOSPC" | grep -v bluetooth | tail -40')); };
const part = async (name, f) => { log('==== ' + name); went.push(name); const n0 = res.length; try { await f(); } catch (e) { if (LINK.test(String(e && e.message || e))) { try { adb(['shell', 'true']); } catch (x) { lost(String(x.message)); } } const s = shot('erro'); peek(s); ok(name + ': correu até ao fim', false, (e && e.message || e) + ' · captura ' + s); if (!(e && e.dito)) porque(); sh('rm -f /data/local/tmp/cheio*'); /* (the disk this test filled never stays full for the next part) */ } did[name] = res.length - n0; };

// ---------- Android (UIAutomator pelo adb) ----------
// Only one UIAutomator client at a time: while Playwright's driver is alive "uiautomator dump" reads nothing.
let pwDriver = false;
const dropPw = () => { if (!pwDriver) return; for (const k of ['com.microsoft.playwright.androiddriver', 'com.microsoft.playwright.androiddriver.test']) sh('am force-stop ' + k); pwDriver = false; log('driver do Playwright parado, para o uiautomator do adb voltar a ler o ecrã'); };
function ui(tag) {
  dropPw();
  let xml = ''; for (let i = 0; i < 3 && !/<hierarchy/.test(xml); i++) { sh('uiautomator dump /sdcard/ui.xml'); xml = sh('cat /sdcard/ui.xml'); }
  if (tag) fs.writeFileSync(path.join(OUT, String(shotN).padStart(2, '0') + '-' + tag + '.xml'), xml);
  return parse(xml);
}
// The notification shade never goes idle while a chronometer counts in it (one accessibility event per second), and
// "uiautomator dump" gives up without an idle second. So the system UI is paused for the time of the dump (root on the emulator).
async function uiFrozen(tag) {
  dropPw();
  // first the plain ways, with what they answer (kept in the log)
  for (const cmd of ['uiautomator dump /sdcard/ui.xml', 'uiautomator dump --windows /sdcard/ui.xml']) {
    sh('rm -f /sdcard/ui.xml'); const out = sh(cmd + ' 2>&1', { timeout: 40000, soft: true }), xml = sh('cat /sdcard/ui.xml'); log('leitura do ecrã:', cmd.replace(' /sdcard/ui.xml', ''), '→', out.slice(0, 160), '·', (xml.match(/<node /g) || []).length, 'nós');
    if (/<hierarchy/.test(xml) && (xml.match(/<node /g) || []).length > 3) { fs.writeFileSync(path.join(OUT, String(shotN).padStart(2, '0') + '-' + tag + '.xml'), xml); return parse(xml); }
  }
  for (const ms of [3500, 5500]) {
    const pid = sh('pidof com.android.systemui'); sh('rm -f /sdcard/ui.xml'); sh(`kill -STOP ${pid}`);
    const c = spawn('adb', ['shell', 'uiautomator dump /sdcard/ui.xml'], { stdio: 'ignore' }); const done = new Promise(r => c.on('exit', r));
    await sleep(ms); sh(`kill -CONT ${pid}`); await Promise.race([done, sleep(20000)]); try { c.kill(); } catch (e) { }
    const xml = sh('cat /sdcard/ui.xml'); log('leitura do ecrã com a barra do sistema em pausa', ms, 'ms →', (xml.match(/<node /g) || []).length, 'nós', xml.slice(0, 80)); if (/<hierarchy/.test(xml)) { fs.writeFileSync(path.join(OUT, String(shotN).padStart(2, '0') + '-' + tag + '.xml'), xml); sh('cp /sdcard/ui.xml /sdcard/ui-frozen.xml'); return parse(xml); }
  }
  return [];
}
// The same through Playwright's Android driver (UIAutomator 2 on the device): it also waits for an idle screen, but
// goes on when the wait times out, so it reads the shade while the chronometer counts. Gives the centre of the node.
async function uiPw(text, timeout = 45000) {
  pwDriver = true;
  try { await device.wait({ text }, { timeout }); const i = await device.info({ text }); log('leitura pelo driver do Playwright:', String(text), '→', JSON.stringify({ text: i.text, bounds: i.bounds, clickable: i.clickable })); return { text: i.text, x: Math.round(i.bounds.x + i.bounds.width / 2), y: Math.round(i.bounds.y + i.bounds.height / 2) }; }
  catch (e) { log('leitura pelo driver do Playwright:', String(text), '→ não encontrado ·', String(e && e.message || e).split('\n')[0].slice(0, 200)); return null; }
}
function parse(xml) { const nodes = []; const re = /<node ([^>]*?)\/?>/g; let m; while ((m = re.exec(xml))) { const a = {}; m[1].replace(/([\w-]+)="([^"]*)"/g, (x, k, v) => { a[k] = v.replace(/&amp;/g, '&').replace(/&#10;/g, ' ').replace(/&quot;/g, '"'); }); const b = /\[(\d+),(\d+)\]\[(\d+),(\d+)\]/.exec(a.bounds || ''); if (b) { a.x = (+b[1] + +b[3]) >> 1; a.y = (+b[2] + +b[4]) >> 1; nodes.push(a); } } return nodes; }
// A real finger tap on an element of the page: the place of the WebView on the screen is measured once with a tap on a
// transparent cover (so it touches nothing), then every tap goes through the Android input system.
let cal = null;
async function calibrate() {
  const [w, h] = (/(\d+)x(\d+)/.exec(sh('wm size')) || [0, 1080, 2400]).slice(1).map(Number), sx = w >> 1, sy = Math.round(h * 0.45);
  await page.evaluate(() => { const d = document.createElement('div'); d.id = '__cal'; d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:transparent'; d.addEventListener('pointerdown', e => { window.__calAt = [e.clientX, e.clientY, devicePixelRatio]; e.preventDefault(); e.stopPropagation(); }, true); for (const t of ['click', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup']) d.addEventListener(t, e => { e.preventDefault(); e.stopPropagation(); }, true); document.body.appendChild(d); window.__calAt = null; });
  sh(`input tap ${sx} ${sy}`); await sleep(700);
  const at = await page.evaluate(() => { const v = window.__calAt; const d = document.getElementById('__cal'); if (d) d.remove(); return v; });
  if (!at) throw new Error('a página não recebeu o toque de calibração');
  cal = { dpr: at[2], ox: sx - at[0] * at[2], oy: sy - at[1] * at[2] }; log('calibração do toque', JSON.stringify(cal), `ecrã ${w}x${h}`);
}
async function tapEl(sel) {
  if (!cal) await calibrate();
  const r = await page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.offsetParent !== null || x.getClientRects().length); if (!e) return { err: 'não existe ou não se vê: ' + sel }; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, top = document.elementFromPoint(x, y); return { x, y, on: top && (e === top || e.contains(top) || top.contains(e)), top: top ? top.tagName + '#' + top.id + '.' + top.className + '[' + (top.dataset && top.dataset.a || '') + ']' : 'nada', cls: document.body.className, sheet: document.body.classList.contains('open') ? document.querySelector('#sheet').textContent.slice(0, 120) : '' }; }, sel);
  if (r.err) throw new Error(r.err);
  if (!r.on) throw new Error(`«${sel}» está tapado por ${r.top} (body: ${r.cls}; folha: ${r.sheet})`);
  sh(`input tap ${Math.round(cal.ox + r.x * cal.dpr)} ${Math.round(cal.oy + r.y * cal.dpr)}`); await sleep(800);
}
const find = (nodes, re, key = 'text') => nodes.find(n => re.test(n[key] || ''));
const tap = n => sh(`input tap ${n.x} ${n.y}`);
const resumed = () => { const t = sh('dumpsys activity activities | grep -E "ResumedActivity|mFocusedApp" | head -4'); return t; };
const inFront = () => resumed().includes(PKG + '/');
const launch = () => sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
const prop = k => sh('getprop ' + k);
const vcode = () => (/versionCode=(\d+)/.exec(sh(`dumpsys package ${PKG} | grep versionCode`)) || [])[1] || '?';

// ---------- a página dentro do WebView ----------
async function getPage(timeout = 90000) {
  const t0 = Date.now(); let last = '';
  while (Date.now() - t0 < timeout) {
    try {
      const wv = await device.webView({ pkg: PKG }, { timeout: 15000 }); const p = await wv.page();
      await p.waitForFunction(() => document.readyState === 'complete' && typeof render === 'function' && typeof recs !== 'undefined', null, { timeout: 30000 });
      page = p; vivos = quem(); return p;
    } catch (e) {
      last = e.message; await sleep(2000);
      // after the app really exits (back twice on Hoje) the activity gets a new WebView on the same process: the old
      // connection is dead and Playwright keeps it by socket name, so the device is connected again
      if (/has been closed|Target closed|not connected/i.test(last)) { try { await device.close(); } catch (x) { } try { [device] = await require('playwright')._android.devices(); device.setDefaultTimeout(60000); log('ligação ao emulador refeita'); } catch (x) { last += ' · religar: ' + x.message; } }
    }
  }
  throw new Error('a página da app não ficou pronta no WebView: ' + last.slice(0, 200));
}
// Android's own automatic backup to Google: on up to version 102, off from 103 on (the records never leave by that way)
const vname = () => +((/versionName=(\d+)/.exec(sh(`dumpsys package ${PKG} | grep versionName`)) || [])[1] || 0);
function copiaAndroid(quem) {
  const flags = sh(`dumpsys package ${PKG} | grep -m1 -E "^ +flags=\\["`).trim(), v = vname(), on = /ALLOW_BACKUP/.test(flags);
  ok(`${quem} (${v}): cópia automática do Android para a Google ${v >= 103 ? 'desligada' : 'ligada, como era até à 102'}`, /flags=/.test(flags) && v > 0 && on === v < 103, flags.slice(0, 200));
}
const restart = async () => { sh(`am force-stop ${PKG}`); await sleep(1000); launch(); await sleep(3000); return getPage(); };
const bridge = p => p.evaluate(async () => {
  const c = window.Capacitor, names = c && Array.isArray(c.PluginHeaders) ? c.PluginHeaders.map(x => x.name) : [];
  const call = (pl, m) => Promise.race([c.nativePromise(pl, m, {}).then(r => 'ok ' + JSON.stringify(r).slice(0, 80), e => 'recusou: ' + (e && e.message || e)), new Promise(r => setTimeout(() => r('sem resposta em 8 s'), 8000))]);
  const o = { cap: !!c, native: !!(c && c.isNativePlatform && c.isNativePlatform()), docStart: window.__capDocStart === 1, NATIVE: typeof NATIVE !== 'undefined' && NATIVE, names, online: navigator.onLine, sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller), ver: typeof APP_VER !== 'undefined' ? APP_VER : 0, ua: navigator.userAgent, calls: {} };
  if (c && c.nativePromise) for (const [pl, m] of [['LockCard', 'pending'], ['BackupFolder', 'status'], ['AppUpdate', 'info'], ['Speech', 'available'], ['VoskSpeech', 'models'], ['Nano', 'status']]) if (names.includes(pl)) o.calls[pl] = await call(pl, m);
  return o;
});
const WANT = ['Speech', 'LockCard', 'AppUpdate', 'VoskSpeech', 'BackupFolder', 'Nano', 'LocalNotifications'];
function bridgeOk(tag, b) {
  ok(`${tag}: a ponte do Capacitor está na página (window.Capacitor nativo)`, b.cap && b.native && b.NATIVE, JSON.stringify({ cap: b.cap, native: b.native, NATIVE: b.NATIVE, docStart: b.docStart }));
  const miss = [...WANT, ...(vname() >= 110 ? ['Reminders'] : [])].filter(n => !b.names.includes(n));
  ok(`${tag}: plugins presentes (voz, ecrã bloqueado, atualização, Vosk, pasta das cópias, Nano, notificações)`, !miss.length, miss.length ? 'faltam: ' + miss : b.names.join(', '));
  const bad = Object.entries(b.calls).filter(([k, v]) => !/^ok /.test(v));
  ok(`${tag}: cada plugin responde do lado do Android`, Object.keys(b.calls).length >= 5 && !bad.length, JSON.stringify(b.calls).slice(0, 500));
}
const sig = p => p.evaluate(() => { const a = [...recs.values()].filter(r => r.u > 0).map(r => r.id + ':' + r.u).sort(); return { n: a.length, ev: [...recs.values()].filter(r => r.ts && !r.x).length, name: S().name, h: a.join(',').length + ':' + a.slice(0, 3).join(',') + ':' + a.slice(-3).join(','), me }; });

(async () => {
  const info = { sdk: prop('ro.build.version.sdk'), release: prop('ro.build.version.release'), abis: prop('ro.product.cpu.abilist'), type: prop('ro.build.type'), model: prop('ro.product.model'), webview: sh('dumpsys webviewupdate | grep -iE "Current WebView package" | head -1') };
  log('dispositivo', JSON.stringify(info));
  // without the version the checks for old Androids would be taken for this one
  for (let i = 0; i < 4 && !/^\d+$/.test(info.sdk); i++) { await sleep(+process.env.ESPERA_ADB || 5000); info.sdk = prop('ro.build.version.sdk'); }
  if (!/^\d+$/.test(info.sdk)) lost('não diz a versão do Android: ' + info.sdk);
  const SDK = +info.sdk;
  if (/userdebug|eng/.test(info.type)) { try { adb(['root'], { soft: true }); } catch (e) { } await sleep(3000); try { adb(['wait-for-device'], { timeout: 60000, soft: true }); } catch (e) { } log('root:', sh('id -u')); }
  sh('logcat -G 16M'); sh('logcat -c'); sh('settings put system screen_off_timeout 1800000'); sh('input keyevent KEYCODE_WAKEUP'); sh('wm dismiss-keyguard');

  // ---------- 1. instalar o APK publicado ----------
  let installed = false, usedVar = false, cannot = false, swapped = false;
  // the new APK over the published one, when the published one does not work
  const useNew = () => { let out; try { out = adb(['install', '-r', NEW], { timeout: 240000 }); } catch (e) { out = ((e.stdout || '') + (e.stderr || '')).toString(); } ok('1. o APK novo instala por cima do publicado que não funciona', /Success/.test(out), out.trim().split('\n').slice(-1)[0]); sh('logcat -c'); swapped = true; return /Success/.test(out); };
  await part('1. instalar', async () => {
    // Android 6 encrypts /data on its first start and, when it ends, restarts every service: the app opened in the middle of it would go with them
    // (boot_completed is already 1). Seen in the runs of 24/12, docs/relatorios/e-emulador-api23.md
    if (SDK < 24) {
      const prop = k => sh('getprop ' + k), cifra = () => /^\d+$/.test(prop('vold.encrypt_progress')) && !/trigger_restart_framework/.test(prop('vold.decrypt')), t0 = Date.now();
      let viu = false; while (cifra() && Date.now() - t0 < 240e3) { viu = true; await sleep(2000); }
      if (viu) { let bem = 0; while (bem < 3 && Date.now() - t0 < 300e3) { bem = /found/.test(sh('service check activity')) && !/not found/.test(sh('service check activity') + sh('service check package')) && /^package:/.test(sh('pm path android')) ? bem + 1 : 0; await sleep(2000); } }
      log(viu ? `o Android acabou de cifrar o disco e reiniciou os serviços; esperei ${Math.round((Date.now() - t0) / 1000)} s (vold.decrypt: ${prop('vold.decrypt')})` : `o Android não está a cifrar o disco (progresso «${prop('vold.encrypt_progress')}», vold.decrypt «${prop('vold.decrypt')}»)`);
    }
    let out; try { out = adb(['install', '-r', OLD], { timeout: 240000 }); } catch (e) { out = ((e.stdout || '') + (e.stderr || '')).toString(); }
    const noAbi = /INSTALL_FAILED_NO_MATCHING_ABIS/.test(out);
    installed = ok(`1. o APK publicado instala neste Android (API ${SDK}, ${info.abis})`, /Success/.test(out), out.trim().split('\n').map(x => x.trim()).filter(Boolean).join(' | ') + (noAbi ? ' · o APK só traz bibliotecas arm64-v8a e esta imagem do emulador é x86 sem tradução de ARM' : ''), noAbi || !!NEW);
    if (!installed && noAbi && VAR) {
      try { out = adb(['install', '-r', VAR], { timeout: 240000 }); } catch (e) { out = ((e.stdout || '') + (e.stderr || '')).toString(); }
      installed = usedVar = ok(`1. a variante x86_64 do mesmo código instala neste Android (API ${SDK}): o minSdk e o manifesto servem`, /Success/.test(out), out.trim().split('\n').map(x => x.trim()).filter(Boolean).join(' | '));
    }
    cannot = !installed && noAbi && !VAR;
    // the published one does not install here at all (a newer Android may refuse it): the new one is what has to work
    if (!installed && !noAbi && NEW) installed = useNew();
    if (!installed) return;
    info.vOld = vcode();
    if (SDK >= 33) sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`);
    fs.writeFileSync(path.join(OUT, 'app-aberta'), ''); // from here on the emulator dying may be the app's doing (tentativa.sh)
    launch(); await sleep(8000); shot('aberta');
    // the published APK broken is why the new one is being published: said, and the new one is the one that has to work
    if (NEW && !usedVar && !inFront()) { ok('ℹ 1. o APK publicado abre', false, resumed(), true); useNew(); launch(); await sleep(8000); shot('aberta-novo'); }
    // the services of Android itself gone: the system restarted, and why is only in its own log
    if (/Can't find service/.test(resumed())) {
      const L = sh('logcat -d -v threadtime -b main -b system -b crash -b events').split('\n'), d = L.findIndex(x => /ServiceManager: service '.*' died/.test(x)), cut = x => x.slice(0, 260);
      log(`o próprio Android reiniciou; ${L.length} linhas no registo, a primeira morte na ${d + 1}. O que veio antes:\n` + L.slice(Math.max(0, d - 90), d < 0 ? 90 : d + 3).map(cut).join('\n'));
      log('sinais, exceções e memória:\n' + L.filter(x => /FATAL|Fatal signal|WATCHDOG|\bwatchdog\b|backtrace|Abort message|tombstone|lowmemory|OutOfMemory|Zygote.*exit|VM exiting|am_crash|am_wtf|SurfaceFlinger.*(?:died|error)/.test(x)).slice(0, 40).map(cut).join('\n'));
      log('ficheiros da morte:\n' + sh('ls -l /data/tombstones /data/anr /data/system/dropbox 2>&1 | tail -30; dmesg 2>&1 | grep -iE "oom|killed|segfault|lowmem" | tail -20; cat /proc/meminfo | head -4'));
    }
    ok('1. a app abre e fica à frente', inFront(), resumed());
    const fatal = sh(`logcat -d -s AndroidRuntime:E | grep -A12 "Process: ${PKG}" | head -30`);
    ok('1. sem falha fatal no arranque (logcat)', !fatal, fatal || 'nenhuma');
    copiaAndroid('1. o APK publicado');
  });
  if (!installed) return finish(info, false, cannot);

  const { _android } = require('playwright');
  let pageOk = false;
  await part('1b. chegar à página', async () => {
    for (let i = 1; !device; i++) { [device] = await _android.devices().catch(e => { log('Playwright:', e.message.slice(0, 120)); return []; }); if (device) break; if (i >= 6) lost('o Playwright não vê o emulador'); await sleep(+process.env.ESPERA_ADB || 5000); }
    device.setDefaultTimeout(60000);
    try { try { await getPage(120000); } catch (e) { if (!NEW || usedVar || swapped) throw e; ok('ℹ 1. a página corre no APK publicado', false, e.message, true); useNew(); launch(); await sleep(4000); await getPage(120000); } pageOk = true; } catch (e) {
      // no network in the emulator, or the site down: nothing was seen of the app, and it is not its doing
      const net = sh('dumpsys connectivity | grep -E "Active default network|NetworkAgentInfo"'), semRede = /Active default network: none/.test(net) || /NetworkAgentInfo/.test(net) && !/\bVALIDATED\b/.test(net), [dono, repo] = (process.env.GITHUB_REPOSITORY || 'x/x').split('/'), site = `https://${dono}.github.io/${repo}/${/\.beta$/.test(PKG) ? 'beta/' : ''}`;
      let emBaixo = ''; try { execFileSync('curl', ['-sSfL', '--retry', '2', '--retry-all-errors', '-m', '30', '-o', '/dev/null', site], { stdio: 'pipe' }); } catch (x) { emBaixo = String(x.stderr || x.message).trim().slice(0, 160); }
      if (SDK >= 26 && (semRede || emBaixo)) { try { fs.unlinkSync(path.join(OUT, 'app-aberta')); } catch (x) { } lost(semRede ? 'o Android do emulador não tem internet' : `a página da app não responde também fora do emulador (${emBaixo})`); }
      shot('sem-pagina'); const wvs = sh('cat /proc/net/unix | grep -i devtools | head -5'); ok('1. a página da app corre no WebView deste Android', false, e.message + ' · sockets: ' + (wvs || 'nenhum') + ' · ' + info.webview, SDK < 26); }
  });
  if (!pageOk) {
    // Old WebView (the Android 6 image ships one that cannot be updated on the emulator): what can still be checked from outside
    await part('1e. sem página', async () => {
      const wv = sh('dumpsys package com.google.android.webview | grep -m1 versionName') + ' ' + sh('dumpsys package com.android.webview | grep -m1 versionName'); info.webview = (info.webview + ' ' + wv).trim();
      const cap = sh('logcat -d | grep -E "Capacitor|chromium" | tail -25'); log('logcat (Capacitor, chromium):\n' + cap);
      ok('1. a parte Android da app arranca (o Capacitor regista os plugins no logcat)', /Capacitor/.test(cap), cap.split('\n').slice(0, 3).join(' | ').slice(0, 300));
      peek(shot('o-que-se-ve'));
      let out; try { out = adb(['install', '-r', usedVar ? VAR : NEW || OLD], { timeout: 240000 }); } catch (e) { out = ((e.stdout || '') + (e.stderr || '')).toString(); }
      ok('1. reinstalar por cima funciona', /Success/.test(out), out.trim().split('\n').slice(-1)[0]);
      launch(); await sleep(8000); peek(shot('depois-de-reinstalar'));
      ok('1. a app volta a abrir e fica à frente', inFront(), resumed());
      ok('ℹ neste Android o resto (ponte na página, voltar, notificação, pasta) NÃO foi testado: o teste não consegue falar com este WebView', false, info.webview, true);
    });
    return finish(info, 'partial');
  }

  // ---------- 1c. criar dados ----------
  let before = null;
  await part('1c. dados', async () => {
    await page.evaluate(() => { localStorage.setItem('btp:lang', '"pt"'); LS.set('me', 'Pai'); LS.set('ver', 9999); LS.set('hideInstall', true); });
    await page.reload(); await getPage();
    await page.evaluate(() => { setS({ name: 'Emu', dob: new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10) }, true); for (let i = 0; i < 12; i++) put({ id: newId() + i, k: 'nappy', ts: Date.now() - (i + 1) * 36e5, w: 1 }, true); document.body.classList.remove('open'); render(true); });
    before = await sig(page); shot('dados-criados');
    ok('1. dados criados na app instalada (12 fraldas e o nome do bebé)', before.ev === 12 && before.name === 'Emu', JSON.stringify(before));
  });

  // ---------- 1d. instalar o APK novo por cima ----------
  await part('1d. por cima', async () => {
    const apk = usedVar ? VAR : NEW || OLD; let out; try { out = adb(['install', '-r', apk], { timeout: 240000 }); } catch (e) { out = ((e.stdout || '') + (e.stderr || '')).toString(); }
    info.vNew = vcode();
    ok(usedVar ? '1. reinstalar a variante por cima (neste Android o APK publicado não instala: não é o teste «novo por cima do publicado»)' : NEW ? '1. o APK novo instala por cima do publicado' : '1. reinstalar por cima (não foi dado um APK novo: é o mesmo ficheiro)', /Success/.test(out), `${out.trim().split('\n').slice(-1)[0]} · versionCode ${info.vOld} → ${info.vNew}`);
    if (NEW && !usedVar && !swapped) ok('1. o versionCode subiu', +info.vNew > +info.vOld, `${info.vOld} → ${info.vNew}`);
    if (SDK >= 33) sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`);
    launch(); await sleep(4000); await getPage(); await sleep(1000); shot('depois-de-instalar-por-cima');
    const s = await sig(page);
    ok('1. depois de instalar por cima, os dados continuam lá (os mesmos registos e o nome)', before && s.h === before.h && s.ev === 12 && s.name === 'Emu' && s.me === 'Pai', JSON.stringify(s));
    bridgeOk('1. depois de instalar por cima', await bridge(page)); if (NEW && !usedVar) copiaAndroid('1. o APK novo');
  });

  // ---------- 2. a ponte e os plugins, com a página vinda da rede e da cache do service worker (já com o APK novo:
  // é o APK novo que tem de pôr a ponte no início de cada página) ----------
  await part('2. ponte', async () => {
    const b = await bridge(page); info.ua = b.ua; info.appVer = b.ver; info.pagina = await pagina(page, path.join(__dirname, '../..', PKG.endsWith('.beta') ? 'web-beta' : 'web')); log('a página é a deste commit?', info.pagina); log('ponte (rede)', JSON.stringify(b).slice(0, 900));
    bridgeOk('2. página da rede', b);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1)); 
    if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) { await page.reload(); await getPage(); }
    const sw = await page.evaluate(async () => ({ ctl: !!navigator.serviceWorker.controller, caches: await caches.keys() }));
    ok('2. o service worker controla a página e tem a cache feita', sw.ctl && sw.caches.length > 0, JSON.stringify(sw));
    // sem rede: a página só pode vir da cache do service worker
    sh('cmd connectivity airplane-mode enable'); sh('svc wifi disable'); sh('svc data disable'); await sleep(4000);
    const ping = sh('ping -c 1 -W 2 8.8.8.8 | tail -2');
    await restart(); await sleep(1500); shot('sem-rede');
    const off = await bridge(page); log('ponte (cache)', JSON.stringify(off).slice(0, 900));
    ok('2. sem rede, a app abre na mesma (página vinda da cache do service worker)', off.online === false && off.sw, `navigator.onLine=${off.online}, service worker=${off.sw}, ping: ${ping.slice(0, 80)}`);
    bridgeOk('2. página da cache', off);
    ok('2. página da cache: a ponte vem do script de início de documento (BridgeAtStart)', off.docStart, 'window.__capDocStart=' + off.docStart);
    const s = await sig(page);
    ok('2. sem rede, os dados estão lá', before && s.h === before.h && s.name === 'Emu', JSON.stringify(s));
    sh('cmd connectivity airplane-mode disable'); sh('svc wifi enable'); sh('svc data enable');
    for (let i = 0; i < 20; i++) { await sleep(2000); if (/1 received|1 packets received/.test(sh('ping -c 1 -W 2 8.8.8.8'))) break; }
  });
  sh('cmd connectivity airplane-mode disable'); sh('svc wifi enable'); sh('svc data enable');

  // ---------- 3. botão de voltar do Android ----------
  await part('3. voltar', async () => {
    await front(); await getPage();
    const st = () => page.evaluate(() => ({ tab, msub, open: document.body.classList.contains('open'), toast: document.querySelector('#toast').classList.contains('on') ? document.querySelector('#toast').textContent : '' }))
      .catch(e => ({ fechou: true, emFrente: inFront(), erro: String(e.message).slice(0, 80) })); // the app closed: the page is gone
    const back = async () => { sh('input keyevent KEYCODE_BACK'); await sleep(900); };
    await page.evaluate(() => { document.body.classList.remove('open'); tab = 'home'; msub = ''; render(true); }); await sleep(500);
    await tapEl('#nav [data-a="tab"][data-v="more"], [data-a="tab"][data-v="more"]');
    await tapEl('[data-a="msub"][data-v="family"]');
    await tapEl('[data-a="recget"]');
    let s = await st(); shot('voltar-folha-aberta');
    ok('3. (preparação) Mais › Família e partilha com uma folha aberta', s.tab === 'more' && s.msub === 'family' && s.open, JSON.stringify(s));
    await back(); s = await st(); ok('3. voltar numa folha: fecha a folha e fica na subpágina', !s.open && s.tab === 'more' && s.msub === 'family' && inFront(), JSON.stringify(s));
    await back(); s = await st(); shot('voltar-mais'); ok('3. voltar numa subpágina: vai para Mais', !s.open && s.tab === 'more' && s.msub === '' && inFront(), JSON.stringify(s));
    await back(); s = await st(); ok('3. voltar em Mais: vai para Hoje', s.tab === 'home' && inFront(), JSON.stringify(s));
    const EXIT = await page.evaluate(() => tr('Carrega outra vez para sair'));
    sh('input keyevent KEYCODE_BACK'); await sleep(300); s = await st();
    ok(`3. voltar em Hoje: a app não fecha logo, avisa «${EXIT}» (na língua do telemóvel)`, inFront() && s.toast === EXIT && s.tab === 'home', JSON.stringify(s));
    shot('voltar-hoje'); await sleep(2600);
    // passed the 2 seconds, one press alone does not close the app: it warns again
    sh('input keyevent KEYCODE_BACK'); await sleep(300); s = await st();
    ok('3. passados 2 segundos, um só voltar não fecha a app: volta a avisar', inFront() && s.toast === EXIT, JSON.stringify(s));
    await sleep(2600);
    // two presses in a row (one command, so that both fall inside the 2 seconds)
    sh('input keyevent KEYCODE_BACK KEYCODE_BACK'); await sleep(1800); shot('voltar-saiu');
    ok('3. dois voltar seguidos em Hoje: a app sai para o ecrã principal', !inFront(), resumed());
    launch(); await sleep(3000); await getPage();
    ok('3. ao voltar a abrir, a app está em Hoje com os dados', (await st()).tab === 'home' && (await sig(page)).ev === 12, JSON.stringify(await sig(page)));
  });

  // ---------- 4. notificação do cronómetro e os seus botões ----------
  await part('4. notificação', async () => {
    if (!inFront()) { launch(); await sleep(3000); } await getPage();
    const notif = () => { const all = sh('dumpsys notification --noredact', { timeout: 30000 }); const i = all.indexOf('NotificationRecord(', all.indexOf('pkg=' + PKG) - 400); const blk = i >= 0 ? all.slice(i, i + 6000).split(/\n\s*NotificationRecord\(/)[0] : ''; return blk.includes(PKG) ? blk : ''; };
    await page.evaluate(async () => { LS.set('timerNotif', true); put(ev('feed', { m: 'breast', segs: [{ s: 'L', a: Date.now() - 65000 }], ts: Date.now() - 65000 }), true); render(true); await lockUpdate(); });
    await sleep(2500); let n = notif();
    const spec = await page.evaluate(() => { const c = lockSpec().cards.c0; return { title: c.title, labels: c.actions.map(a => a.label), ids: c.actions.map(a => a.id) }; });
    const labels = spec.labels, TITLE = spec.title, STOP = labels[spec.ids.indexOf('stopfeed')], esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), reStop = new RegExp('^' + esc(STOP) + '$', 'i');
    log('cartão pedido pela página', JSON.stringify(spec));
    ok('4. (preparação) a página pede o cartão do peito com os botões trocar, parar e fralda', spec.ids.join() === 'switch,stopfeed,nappy', JSON.stringify(spec));
    ok('4. com o peito a contar, o Android mostra a notificação do cronómetro', n.includes(TITLE), n ? (n.match(/android\.title=[^\n]*/) || [''])[0] : 'sem notificação desta app: ' + sh('dumpsys notification | grep -c NotificationRecord'));
    ok('4. a notificação tem os três botões', labels.every(l => n.includes(l)), labels.map(l => l + (n.includes(l) ? ' ✓' : ' ✗')).join(', '));
    sh('input keyevent KEYCODE_HOME'); await sleep(1500);
    sh('cmd statusbar expand-notifications'); await sleep(2500); peek(shot('notificacao'));
    let nodes = [], btn = await uiPw(reStop, 30000);
    if (!btn) { const t = await uiPw(new RegExp(esc(TITLE)), 30000); if (t) { sh(`input swipe ${t.x} ${t.y} ${t.x} ${t.y + 500} 300`); await sleep(1500); peek(shot('notificacao-aberta')); btn = await uiPw(reStop, 30000); } }
    if (!btn) { nodes = await uiFrozen('notificacao'); btn = find(nodes, reStop); }
    if (!btn) { const t = find(nodes, new RegExp(esc(TITLE))); const ex = nodes.find(x => /expand|expandir/i.test(x['content-desc'] || '') && t && Math.abs(x.y - t.y) < 200) || find(nodes, /expand|expandir/i, 'content-desc'); if (ex) { tap(ex); await sleep(1500); } else if (t) { sh(`input swipe ${t.x} ${t.y} ${t.x} ${t.y + 500} 300`); await sleep(1500); } peek(shot('notificacao-aberta')); nodes = await uiFrozen('notificacao-aberta'); btn = find(nodes, reStop); }
    if (!ok(`4. o botão «${STOP}» vê-se na notificação`, !!btn, btn ? `em ${btn.x},${btn.y}` : 'textos no ecrã: ' + nodes.map(x => x.text || x['content-desc']).filter(Boolean).slice(0, 40).join(' | '))) { sh('cmd statusbar collapse'); return; }
    tap(btn); await sleep(2500); peek(shot('notificacao-depois-do-toque'));
    n = notif();
    ok('4. depois do toque, a notificação deixa de mostrar o peito a contar', !n.includes(TITLE), n ? (n.match(/android\.title=[^\n]*/) || [''])[0] : 'notificação retirada');
    const q = await page.evaluate(() => window.Capacitor.nativePromise('LockCard', 'pending', {}).then(r => r.items));
    sh('cmd statusbar collapse'); await sleep(800); if (!inFront()) { launch(); await sleep(2500); }
    await page.evaluate(() => lockUpdate()); await sleep(1500);
    const f = await page.evaluate(() => { const r = list('feed').find(x => x.m === 'breast'); return { running: !!running('feed'), end: !!(r && r.end), secs: r && r.end ? Math.round((r.end - r.ts) / 1000) : 0 }; });
    ok('4. o toque feito na notificação entra no diário: o peito ficou parado, com a hora do toque', !f.running && f.end && f.secs >= 60 && f.secs < 600, JSON.stringify(f) + ' · fila do Android: ' + String(q).slice(0, 160));
    shot('depois-da-notificacao');
  });
  sh('cmd statusbar collapse');

  let ligarCopias = null, escolher = null, pastaLs = null;
  // ---------- 5. seletor de pastas da cópia de segurança, com dois bebés ----------
  await part('5. pasta', async () => {
    await front(); await getPage();
    const DIR = '/sdcard/Documents/BebeCopias'; sh(`mkdir -p ${DIR}`); sh(`rm -f ${DIR}/*`);
    const ls = () => sh(`ls ${DIR}`).split(/\s+/).filter(x => /^bebe-copia-.*\.json$/.test(x));
    const docsUi = () => /documentsui|com\.android\.documentsui|DocumentsActivity|PickActivity/i.test(resumed());
    // escolher a pasta no seletor do Android, como uma pessoa: raiz do telemóvel › Documents › BebeCopias › usar esta pasta › permitir
    async function pick(tag) {
      for (let i = 0; i < 14; i++) {
        await sleep(1500); const f = shot(`${tag}-seletor-${i}`), nodes = ui(`${tag}-seletor-${i}`), texts = nodes.map(x => x.text).filter(Boolean);
        const allow = find(nodes, /^(allow|permitir)$/i); if (allow) { tap(allow); await sleep(1500); if (!docsUi()) return true; continue; }
        if (!docsUi() && inFront()) return true;
        const use = find(nodes, /^(use this folder|usar esta pasta)$/i), inside = nodes.some(x => x.text === 'BebeCopias' && +(/\[\d+,(\d+)\]/.exec(x.bounds) || [0, 9999])[1] < 400);
        if (use && inside && use.enabled !== 'false') { tap(use); continue; }
        const dir = find(nodes, /^BebeCopias$/); if (dir && !inside) { tap(dir); continue; }
        const docs = nodes.find(x => x.text === 'Documents' && x['resource-id'] !== 'android:id/title' || x.text === 'Documents'); if (docs && !inside) { tap(docs); continue; }
        const roots = find(nodes, /show roots|mostrar raízes/i, 'content-desc'); if (roots) { tap(roots); await sleep(1200); const r = ui(`${tag}-raizes-${i}`).find(x => /sdk_|Android SDK|emulator|gphone|Internal/i.test(x.text || '') && !/Recent|Download/i.test(x.text)); if (r) { tap(r); continue; } }
        log('seletor: sem passo a dar', f, texts.slice(0, 25).join(' | '));
      }
      return false;
    }
    const state = () => page.evaluate(() => ({ bk: LS.get('bk', {}), prof: PROFILE, out: (document.querySelector('#bk-out') || {}).textContent || '', toast: document.querySelector('#toast').textContent }));
    const turnOn = async tag => {
      await page.evaluate(() => { document.body.classList.remove('open'); A.bkopen(); }); await sleep(700);
      await page.evaluate(p => { for (const i of ['#bk-p1', '#bk-p2']) { const e = document.querySelector(i); e.value = p; e.dispatchEvent(new Event('input', { bubbles: true })); } }, PASS); shot(`${tag}-ligar`);
      await tapEl('[data-a="bkon"]'); await sleep(2500);
      const opened = docsUi(); const picked = opened ? await pick(tag) : null; await sleep(3500); if (!inFront()) { launch(); await sleep(2000); }
      return { opened, picked };
    };
    ligarCopias = turnOn; escolher = pick; pastaLs = ls;
    const a = await turnOn('bebe1'); let s = await state(); shot('bebe1-copias-ligadas');
    ok('5. primeiro bebé: «Escolher pasta e ativar» abre o seletor de pastas do Android', a.opened, resumed());
    ok('5. primeiro bebé: a pasta foi escolhida no seletor (Documents › BebeCopias) e a permissão dada', a.picked === true && s.bk.mode === 'folder' && /BebeCopias/.test(s.bk.folder || ''), JSON.stringify(s.bk) + ' · ' + s.toast);
    let files = ls();
    ok('5. primeiro bebé: a cópia cifrada está na pasta', files.length === 1 && /^bebe-copia-\d{4}-/.test(files[0]), files.join(', ') || 'pasta vazia');
    const head = files[0] ? sh(`head -c 300 ${DIR}/${files[0]}`) : '';
    // o ficheiro é lido como o que é (claro.js): procurar «Emu» no base64 da parte cifrada acertava por acaso
    const aClaro = files[0] ? analisar(sh(`cat ${DIR}/${files[0]}`).trim(), ['Emu', PASS, 'nappy', '"recs"', '"text"']) : [];
    ok('5. o ficheiro não tem o nome do bebé nem registos às claras', !!head && !aClaro.length, aClaro.join(' | ') || head.slice(0, 120));
    // segundo bebé, pela app
    await page.evaluate(() => { document.body.classList.remove('open'); A.babyadd(); }); await sleep(4000); await getPage();
    await page.evaluate(() => { LS.set('me', 'Pai'); me = 'Pai'; setS({ name: 'Bia', dob: new Date(Date.now() - 200 * 864e5).toISOString().slice(0, 10) }, true); for (let i = 0; i < 5; i++) put({ id: newId() + i, k: 'nappy', ts: Date.now() - (i + 1) * 36e5, w: 1 }, true); document.body.classList.remove('open'); render(true); });
    s = await state(); ok('5. segundo bebé criado pela app', s.prof === '2', 'perfil ' + s.prof);
    const b2 = await turnOn('bebe2'); s = await state(); shot('bebe2-copias-ligadas'); files = ls();
    ok('5. segundo bebé: as cópias ficam ligadas na mesma pasta' + (b2.opened ? ' (o seletor voltou a abrir)' : ' (sem voltar a pedir a pasta)'), s.bk.mode === 'folder' && /BebeCopias/.test(s.bk.folder || '') && b2.picked !== false, JSON.stringify(s.bk) + ' · ' + s.toast);
    const f1 = files.filter(x => /^bebe-copia-\d{4}-/.test(x)), f2 = files.filter(x => /^bebe-copia-b2-/.test(x));
    ok('5. na pasta ficam as cópias dos dois bebés, cada uma com o seu nome, sem apagar a do outro', f1.length === 1 && f2.length === 1, files.join(', '));
    await page.evaluate(() => A.bklist()); await sleep(2500); shot('bebe2-lista');
    const l2 = await page.evaluate(() => [...document.querySelectorAll('#bk-out [data-a="bkread"]')].map(x => x.dataset.v));
    ok('5. a lista do segundo bebé só mostra as cópias dele', l2.length === 1 && /^bebe-copia-b2-/.test(l2[0]), l2.join(', ') || (await state()).out.slice(0, 120));
    // depois de fechar e abrir a app, a permissão da pasta continua
    await restart(); const stt = await page.evaluate(() => window.Capacitor.nativePromise('BackupFolder', 'status', {}));
    ok('5. depois de fechar e abrir a app, a pasta continua acessível', stt && stt.ok === true && /BebeCopias/.test(stt.name || ''), JSON.stringify(stt));
  });

  // ---------- 6. dados seguros (versão 103): os dados da 101, tudo apagado, um mês estragado, telemóvel cheio, e
  // desinstalar, instalar e recuperar da pasta. Cada passo compara registo a registo ----------
  await part('6. dados seguros', async () => {
    await front(); await getPage(); const ver = await page.evaluate(() => APP_VER);
    if (ver < 103) return ok('ℹ 6. a página publicada ainda é anterior à 103: dados seguros não testados', false, 'versão ' + ver, true);
    MIN['6. dados seguros'] = 16;
    const canon = l => { const m = new Map(l.filter(r => r.u > 0).map(r => [r.id, JSON.stringify(Object.keys(r).sort().map(k => [k, r[k]]))])); return m; };
    const cmp = (A, B) => { const a = canon(A), b = canon(B); let mud = 0, falta = 0; for (const [i, t] of a) if (!b.has(i)) falta++; else if (b.get(i) !== t) mud++; return { antes: a.size, depois: b.size, falta, mudados: mud, aMais: [...b.keys()].filter(i => !a.has(i)).length }; };
    const igual = d => d.antes > 200 && !d.falta && !d.mudados && !d.aMais, J = JSON.stringify;
    const mem = () => page.evaluate(() => [...recs.values()].map(r => ({ ...r }))), disco = () => page.evaluate(() => LS.get('buckets', []).flatMap(b => LS.get('b:' + b, [])));
    const pronto = async () => { await getPage(); await page.evaluate(async () => { await SV.ready; await svBusy; }); await sleep(1200); };
    const folha = () => page.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : '');
    const antigo = JSON.parse(fs.readFileSync(path.join(__dirname, 'dados-101.json'), 'utf8')), D = Object.keys(antigo).filter(k => k.startsWith('b:')).flatMap(k => JSON.parse(antigo[k]));
    // O WebView só leva o localStorage para o disco segundos depois (até um minuto, com várias escritas). Parar a app antes
    // disso desfaz o que este ensaio lá pôs: em 51226680419 a app abriu com o que havia antes, e parecia perda de dados.
    const noDisco = () => sleep(75000);
    // 6z. o mesmo atraso, visto por quem usa: um registo feito e a app morta logo a seguir (bateria, paragem forçada). Tem de lá estar
    for (const ms of [0, 1500]) { const id = await page.evaluate(ms => put({ id: newId(), k: 'nappy', ts: Date.now(), w: true, note: 'morta ' + ms }, true).id, ms); await sleep(ms); await restart(); await pronto(); ok(`6. T-103m registo feito e a app parada à força ${ms} ms depois: está lá`, await page.evaluate(id => recs.has(id) && !recs.get(id).x && LS.get('buckets', []).flatMap(b => LS.get('b:' + b, [])).some(r => r.id === id), id)); }
    // 6a. o armazenamento deixado pela 101, aberto nesta versão
    await page.evaluate(async o => { LS.off = true; const B = LS_BASE; localStorage.clear(); await new Promise(k => { const q = indexedDB.deleteDatabase(SV_DB); q.onsuccess = q.onerror = q.onblocked = k; }); localStorage.setItem(B + 'p:lang', '"pt"'); for (const k in o) localStorage.setItem(B + ':' + k, o[k]); localStorage.setItem(B + ':hideInstall', 'true'); }, antigo);
    await noDisco(); await restart(); await pronto(); shot('dados-da-101'); let d = cmp(D, await mem()); ok('6. dados da versão 101 abertos nesta: iguais, registo a registo', igual(d), J(d));
    const cp = await page.evaluate(async () => { const m = (await svMetas()).find(x => x.why === 'atualizacao'); return m ? svRead(m) : []; }); d = cmp(D, cp); ok('6. há uma cópia interna de antes da atualização, igual', igual(d), J(d));
    // 6b. o localStorage apagado
    await page.evaluate(() => { LS.off = true; localStorage.clear(); }); await noDisco(); await restart(); await pronto(); await getPage(); let t = await folha(); peek(shot('tudo-apagado'));
    ok('6. localStorage apagado: a app abre a propor recuperar, com data, bebé e número de registos', /Emu/.test(t) && /\d{2}\/\d{2}\/\d{4}/.test(t) && /23\d /.test(t), t.slice(0, 300)); await tapEl('#sheet [data-a="svget"]'); await sleep(1500); d = cmp(D, await disco()); ok('6. localStorage apagado: recuperado com um toque, igual', igual(d), J(d));
    await page.evaluate(() => { LS.set('me', 'Pai'); me = 'Pai'; localStorage.setItem(LS_BASE + 'p:lang', '"pt"'); LS.set('hideInstall', true); LS.set('ver', 9999); }); await noDisco(); await restart(); await pronto();
    // 6c. um mês estragado
    const raw = await page.evaluate(() => { LS.off = true; const b = LS.get('buckets', []).filter(x => /^\d/.test(x)).map(x => [x, localStorage.getItem(LS.pre + 'b:' + x)]).sort((x, y) => y[1].length - x[1].length)[0], s = b[1].slice(0, Math.floor(b[1].length * 0.6)); localStorage.setItem(LS.pre + 'b:' + b[0], s); return s; });
    await noDisco(); await restart(); await pronto(); t = await folha(); peek(shot('mes-estragado')); ok('6. dados estragados: a app diz e propõe recuperar', /Emu/.test(t) && !!await page.$('#sheet [data-a="svget"]'), t.slice(0, 300));
    ok('6. dados estragados: o original ficou guardado, sem mudanças', await page.evaluate(async raw => { for (const m of await svMetas()) if (m.why === 'estragado' && await svText(m.key) === raw) return true; return false; }, raw)); await tapEl('#sheet [data-a="svget"]'); await sleep(1500); d = cmp(D, await disco()); ok('6. dados estragados: recuperado, igual', igual(d), J(d)); await page.evaluate(() => svBack());
    // 6d. telemóvel cheio: a partição dos dados sem espaço
    const boasAntes = await page.evaluate(async () => (await svMetas()).filter(m => m.why !== 'estragado').map(m => m.key)); // lidas antes: sem espaço o Android pode não abrir base nenhuma (51241893918)
    const livre = () => +(sh('df -k /data | tail -1').split(/\s+/)[3] || 0), l0 = livre(); for (let k = 0; k < 5 && livre() > 6000; k++) { const x = Math.max(1, livre() - 3000); sh(`fallocate -l ${x}K /data/local/tmp/cheio${k} || dd if=/dev/zero of=/data/local/tmp/cheio${k} bs=1024 count=${x}`, { timeout: 240000 }); await sleep(1500); } /* o Android apaga caches quando falta espaço, e volta a haver algum (51265742296) */ const l1 = livre(); log('espaço livre (KB)', l0, '→', l1);
    // df also counts what the system keeps for itself, 16384 KB in this image (51335066108, 51339395564): nobody can use it. What counts is whether 1 MB more can be written
    const umMB = () => sh('dd if=/dev/zero of=/data/local/tmp/cheiofim bs=1024 count=1024 2>&1; echo saida=$?; ls -l /data/local/tmp/cheiofim; rm -f /data/local/tmp/cheiofim'), semEspaco = x => /No space left/i.test(x) && !/saida=0/.test(x);
    // Android may clear caches right after the last file (51619003998: 37 MB came back): what is left is filled again, until 1 MB more does not fit
    let mais = umMB(); for (let k = 0; k < 8 && livre() >= 10000 && !semEspaco(mais); k++) { sh(`dd if=/dev/zero of=/data/local/tmp/cheioresto${k} bs=1048576 count=4096`, { timeout: 240000 }); await sleep(1500); mais = umMB(); }
    const semLugar = semEspaco(mais), l2 = livre(); log('escrever mais 1 MB:', mais.replace(/\s+/g, ' ').slice(0, 300));
    let c0, nid, rc, cheio; try { c0 = boasAntes; nid = await page.evaluate(() => { const id = newId(); put({ id, k: 'nappy', ts: Date.now(), w: 1 }, true); return id; }); rc = await page.evaluate(() => svCopy('diaria')); await page.evaluate(() => { tab = 'home'; msub = ''; closeSheet(); render(true); }); await sleep(500); shot('telemovel-cheio');
    cheio = await page.evaluate(async id => ({ aviso: document.querySelector('#bkwarn-slot').innerText, disco: LS.get('buckets', []).flatMap(b => LS.get('b:' + b, [])).some(r => r.id === id), boas: await svMetas().then(l => l.length + ' lidas sem espaço').catch(e => String(e)) }), nid); } catch (e) { await fechouSe(e, async () => { await restart(); await pronto(); }, async () => { const r = cmp(D, await disco()), m = cmp(D, await mem()); return { ...r, naMemoria: m, novo: nid || 'a página fechou-se antes de o registar', pediuRecuperar: (await folha()).slice(0, 120) }; }); }
    ok('6. telemóvel cheio (menos de 10 MB livres, ou já não se consegue escrever 1 MB)', l2 < 10000 || semLugar && l2 < 40000, `${l0} KB → ${l2} KB, mais 1 MB: ${semLugar ? 'sem espaço' : 'coube'}`); ok('6. telemóvel cheio: a cópia fez-se, ou a app avisa que não há espaço; nunca em silêncio', rc.ok || /\S/.test(cheio.aviso), J([rc, cheio.aviso]));
    sh('rm -f /data/local/tmp/cheio*'); await sleep(1000); await restart(); await pronto(); const boas = await page.evaluate(async c0 => { const l = (await svMetas()).filter(m => m.why !== 'estragado'); return { faltam: c0.filter(k => !l.some(m => m.key === k)).length, lidas: await Promise.all(l.map(m => svRead(m).then(x => !!x))) }; }, c0); ok('6. telemóvel cheio: libertado o espaço, as cópias que havia estão lá e continuam boas', c0.length > 0 && boas.lidas.length > 0 && boas.lidas.every(x => x === true), J([c0.length, cheio.boas, boas]));
    d = cmp(D, await disco()); ok('6. telemóvel cheio: depois de libertar espaço não falta nenhum registo', d.antes > 200 && !d.falta && !d.mudados, J({ ...d, novo: cheio.disco }));
    // 6e. desinstalar, instalar outra vez e recuperar da pasta
    if (!ligarCopias) throw new Error('a parte da pasta não correu'); await ligarCopias('antes-de-desinstalar'); const A = await mem(), fs0 = pastaLs(); ok('6. antes de desinstalar há uma cópia na pasta', fs0.length > 0, fs0.join(', ')); await page.evaluate(() => closeSheet());
    let out; try { adb(['uninstall', PKG], { timeout: 120000 }); out = adb(['install', usedVar ? VAR : NEW || OLD], { timeout: 240000 }); } catch (e) { out = ((e.stdout || '') + (e.stderr || '')).toString(); } ok('6. desinstalar e instalar outra vez', /Success/.test(out), out.trim().split('\n').slice(-1)[0]); if (SDK >= 33) sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`);
    launch(); await sleep(6000); cal = null; await pronto(); t = await folha(); shot('reinstalada'); const vazio = canon(await mem()).size; ok('6. reinstalada: vazia, com «recuperar dados» nas boas-vindas', vazio === 0 && !!await page.$('#sheet [data-a="svopen"]'), vazio + ' · ' + t.slice(0, 200));
    await tapEl('#sheet [data-a="svopen"]'); await sleep(1000); await tapEl('#sheet [data-a="svfolder"]'); await sleep(2000); const p = await escolher('reinstalada'); await sleep(3500); if (!inFront()) { launch(); await sleep(2000); } peek(shot('lista-da-pasta')); const ficheiros = await page.evaluate(() => [...document.querySelectorAll('#sv-files [data-a="bkread"]')].map(x => x.dataset.v)); ok('6. reinstalada: a pasta escolhida mostra as cópias', ficheiros.length > 0, J([p, ficheiros]));
    const novo = fs0.filter(x => /^bebe-copia-\d{4}-/.test(x)).sort().pop(); await page.evaluate(v => [...document.querySelectorAll('#sv-files [data-a="bkread"]')].find(x => x.dataset.v === v).click(), novo); await sleep(2500); await page.fill('#bk-rp', PASS); await page.evaluate(() => document.activeElement.blur()); await tapEl('[data-a="bkrestore"]'); await sleep(5000); d = cmp(A, await disco()); shot('recuperada-da-pasta'); ok('6. reinstalada: tudo recuperado da pasta, igual, registo a registo', igual(d), J(d));
  });

  // ---------- 7. a ligação do convite (#j=), como a câmara a abre ----------
  // The camera hands the link to Android as a VIEW intent. The manifests of the APK (apk.yml, apk-beta.yml) have no intent
  // filter for https, so up to 103 a browser is what opens it, with its own data: the app must be left as it was. Which
  // one opened it is written down, not required. The code is made up.
  await part('7. convite', async () => {
    const cod = 'AF2.' + 'emulador'.repeat(6).slice(0, 43), p = await restart(), url = await p.evaluate(() => location.origin + location.pathname) + '#j=' + cod, fam = () => page.evaluate(() => !!syncCfg), antes = await fam();
    const podem = [...new Set(sh(`cmd package query-activities --brief -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${url}'`).match(/[\w.]+\/[\w.$]+/g) || [])]; log('quem pode abrir a ligação do convite:', podem.join(', ') || 'ninguém');
    ok(`7. convite: o APK (${vname()}) ${podem.some(x => x.startsWith(PKG + '/')) ? 'declara-se' : 'não se declara'} capaz de abrir a ligação`, vname() > 103 || !podem.some(x => x.startsWith(PKG + '/')), podem.join(', ') || 'nenhuma atividade');
    sh('input keyevent KEYCODE_HOME'); await sleep(1500); const saida = sh(`am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${url}'`, { timeout: 90000 }); await sleep(6000);
    const frente = resumed(), at = (/([\w.]+)\/([\w.$]+)/.exec(frente) || [''])[0], nenhuma = /unable to resolve|No Activity found/i.test(saida), quem = nenhuma ? 'ninguém' : at.startsWith(PKG + '/') ? 'APK' : /launcher/i.test(at) || !at ? '' : 'browser'; peek(shot('convite-aberto'));
    if (nenhuma) ok('ℹ 7. convite: este Android não tem browser, a ligação não abriu', false, saida.slice(0, 200), true);
    else ok(`7. convite: ligação aberta por: ${quem || '?'}`, !!quem, at + ' · ' + saida.replace(/\s+/g, ' ').slice(0, 300));
    const reg = sh(`logcat -d | grep -F '${cod}' | head -3`); ok('ℹ 7. convite: o código não fica no logcat do Android', !reg, reg ? 'aparece em: ' + reg.replaceAll(cod, '(código)').slice(0, 300) : 'não aparece', true);
    if (quem === 'browser') { sh('am force-stop ' + at.split('/')[0]); await restart(); }
    else await getPage();
    ok('7. convite: a app não entrou em família nenhuma sem perguntar', await fam() === antes, JSON.stringify({ antes }));

    // «Abrir na app» (104): the intent:// that the invite page opens, read by Android itself (am uses Intent.parseUri, as a
    // browser does), with the app closed and with it open. The person is asked, and the code is nowhere in Android afterwards.
    if (vname() < 104) return ok('ℹ 7. convite: este APK ainda não tem «Abrir na app»', false, String(vname()), true);
    const c2 = 'AF2.' + 'abrirnaapp'.repeat(5).slice(0, 43), uri = `intent://convite#Intent;scheme=${PKG};package=${PKG};S.c=${c2};end`, limpo = t => String(t).replaceAll(c2, '(código)').replace(/\s+/g, ' ').slice(0, 300);
    const quemAbre = sh(`cmd package query-activities --brief -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d '${PKG}://convite'`); ok(`${SDK >= 28 ? '' : 'ℹ '}7. convite: o APK recebe o esquema próprio, e só ele`, (quemAbre.match(/[\w.]+\/[\w.$]+/g) || []).every(x => x.startsWith(PKG + '/')) && /InviteActivity/.test(quemAbre), quemAbre.slice(0, 200), SDK < 28); // (Android 6 has no «cmd package»)
    if (!await page.evaluate(() => typeof invStart === 'function')) return ok('ℹ 7. convite: a página publicada ainda é anterior ao «Abrir na app»', false, 'só se testou o manifesto', true);
    // what is on the screen: the question of this very code (compared inside the page), or it waits for the sheet that was open
    const pergunta = async () => { for (let i = 0; i < 20; i++) { const x = await page.evaluate(c => { if (invHeld === c) { document.body.classList.remove('open'); return { espera: true }; } return { certo: pendingJoin === c, folha: document.body.classList.contains('open') ? document.querySelector('#sheet').innerText.slice(0, 80) : '', fam: !!syncCfg }; }, c2); if (x.certo && x.folha) return x; await sleep(700); if (i === 19) return x; } };
    const abrir = async (nome, prep) => { await prep(); const out = sh(`am start -W '${uri}'`, { timeout: 90000 }); await sleep(4000); const naFrente = inFront(); await getPage(); cal = null; const x = antes ? { certo: true, folha: 'já em família' } : await pergunta(); peek(shot('convite-' + nome)); ok(`7. convite: «Abrir na app» com a app ${nome}: abre e pergunta, sem entrar`, naFrente && x.certo && !!x.folha && await fam() === antes, JSON.stringify(x) + ' · ' + limpo(out)); };
    await abrir('fechada', async () => { sh(`am force-stop ${PKG}`); await sleep(1500); });
    ok('7. convite: a página recebe o código uma só vez', await page.evaluate(async () => !((await window.Capacitor.nativePromise('Invite', 'take', {})) || {}).code), '');
    await page.evaluate(() => closeSheet()); await restart(); await sleep(1500); ok('7. convite: depois de recusar e de abrir outra vez, já não pergunta', await page.evaluate(c => pendingJoin !== c && invHeld !== c, c2), '');
    await abrir('aberta', async () => { await front(); });
    const onde = [['logcat', 'logcat -d'], ['atividades', 'dumpsys activity activities'], ['recentes', 'dumpsys activity recents'], ['intents', 'dumpsys activity intents']].filter(([, c]) => +sh(`${c} | grep -F '${c2}' | grep -vc adbd`) > 0).map(x => x[0]); ok('7. convite: o código não fica no logcat nem no que o Android guarda da app', !onde.length, onde.join(', ') || 'não aparece');
    await page.evaluate(() => closeSheet());
    // «Ler QR»: Android asks for the camera only after the tap. Said, not required: the emulator may have no camera
    if (!antes) { await page.evaluate(() => { LS.set('me', 'Pai'); me = 'Pai'; /* (reinstalled in part 6 and nobody chosen: closing a sheet asks "Quem está a registar?", on top of the button) */ closeSheet(); tab = 'more'; msub = 'family'; render(true); }); await sleep(800); sh(`pm revoke ${PKG} android.permission.CAMERA`); await sleep(1500); if (!inFront()) launch(); await getPage(); cal = null; await page.evaluate(() => { closeSheet(); tab = 'more'; msub = 'family'; render(true); }); await sleep(800); await tapEl('#view [data-a="qrread"]'); await sleep(3500); const cam = resumed(); peek(shot('ler-qr')); ok('ℹ 7. convite: «Ler QR» faz o Android perguntar pela câmara', /permissioncontroller|packageinstaller/i.test(cam), cam.slice(0, 200), true); sh('input keyevent KEYCODE_BACK'); await sleep(2000); await front(); await getPage(); await page.evaluate(() => closeSheet()); }
  });

  // ---------- 8. os lembretes de medicamentos da 110: tocam à hora certa com a app fechada, e quanto se atrasam ----------
  // The delay is what the APK itself wrote down (Reminders.java, "log"), read from its file with the app still closed.
  // The page of this commit may not be published yet: its files go into the cache of the service worker, with no network,
  // and the app opens by itself from there, as it does on any phone without internet.
  await part('8. lembretes', async () => {
    await front(); await getPage(); const tem = (await bridge(page)).names.includes('Reminders'), ha = vname() >= 110;
    if (!tem) return ok(ha ? '8. lembretes: o APK tem o alarme dos lembretes' : 'ℹ 8. lembretes: este APK é anterior à 110, não toca lembretes', false, String(vname()), !ha);
    MIN['8. lembretes'] = 28; const PASTA = path.join(__dirname, '../..', PKG.endsWith('.beta') ? 'web-beta' : 'web');
    // --- what Android has, without waking the app
    const guardado = () => { const x = sh(`cat /data/user_de/0/${PKG}/shared_prefs/reminders.xml`), le = (n, d) => { const m = new RegExp(`<string name="${n}">([^<]*)</string>`).exec(x); try { return m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : d; } catch (e) { return d; } }; return { items: le('items', []), log: le('log', []), snooze: le('snooze', {}), shown: le('shown', {}) }; };
    const visiveis = () => sh('dumpsys notification --noredact', { timeout: 30000 }).split(/\n\s*NotificationRecord\(/).slice(1).filter(b => b.includes('pkg=' + PKG) && /channel=reminders|id=7401/.test(b)), vista = nome => visiveis().find(b => b.includes(nome));
    const tocou = async (key, ate, de = 0) => { for (;;) { const l = guardado().log.filter(x => x.key === key && x.rang > de).pop(); if (l || Date.now() > ate) return l || null; await sleep(2000); } }, seg = ms => (ms / 1000).toFixed(1) + ' s';
    const medidas = info.atrasos = {}; const mede = (nome, l, quando) => { const a = l ? l.rang - quando : null; medidas[nome] = l ? seg(a) : 'não tocou'; ok(`8. ${nome}: toca à hora certa (atraso medido: ${medidas[nome]}; limite 60 s)`, l && a >= -1000 && a <= 60000, JSON.stringify(l)); return l; };
    const trancado = () => /(?:KeyguardShowing|mIsShowing|isKeyguardShowing\(\)|\bshowing)=true/.test(sh('dumpsys activity activities; dumpsys window policy', { timeout: 30000 }));
    const fecha = async () => { sh('input keyevent KEYCODE_HOME'); await sleep(2500); sh('am kill ' + PKG); await sleep(1500); let p = sh(`pidof ${PKG}; true`); if (p) { sh('kill -9 ' + p); await sleep(1500); p = sh(`pidof ${PKG}; true`); } return !p; };
    const novo = async (nome, minutos) => { const r = await page.evaluate(([nome, m]) => { const t = Math.ceil((Date.now() + m * 60000) / 60000) * 60000; document.body.classList.remove('open'); remNew({ type: 'uma', name: nome, dose: '2,5 ml', dt: toLocal(t) }); document.querySelector('#sheet [data-a="remsave"]').click(); const r = list('rem').find(r => r.name === nome); return { t, id: r && r.id, key: r && remKey(r.id, t) }; }, [nome, minutos]); for (let i = 0; i < 15 && !guardado().items.some(x => x.key === r.key); i++) await sleep(1000); return r; };
    const botao = async (texto, nome) => { const e = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), re = new RegExp('^' + e(texto) + '$', 'i'); sh('cmd statusbar expand-notifications'); await sleep(2500); let b = await uiPw(re, 20000); if (!b) { const t = await uiPw(new RegExp(e(nome)), 20000); if (t) { sh(`input swipe ${t.x} ${t.y} ${t.x} ${t.y + 500} 300`); await sleep(1500); b = await uiPw(re, 20000); } } if (!b) b = find(await uiFrozen('lembrete'), re); peek(shot('lembrete-' + nome.toLowerCase())); if (b) { tap(b); await sleep(2500); } else sh('cmd statusbar collapse'); return !!b; };
    const tomas = () => page.evaluate(() => list('med').map(r => r.name + '/' + r.by).sort().join());
    // --- the page of this commit
    sh('cmd connectivity airplane-mode enable'); sh('svc wifi disable'); sh('svc data disable'); await sleep(4000); const antes = await pagina(page, PASTA);
    if (antes !== 'igual') {
      const sw = fs.readFileSync(path.join(PASTA, 'sw.js'), 'utf8'), nomes = JSON.parse('[' + /const ASSETS = \[([^\]]*)\]/.exec(sw)[1].replace(/'/g, '"') + ']').filter(f => f !== './'), tipo = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' };
      for (const f of nomes) await page.evaluate(async ([f, b, t]) => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)), base = location.origin + location.pathname.replace(/[^/]*$/, ''); for (const k of (await caches.keys()).filter(k => /^afonso-(?:beta-|v)/.test(k))) { const c = await caches.open(k); for (const n of f === 'index.html' ? [f, ''] : [f]) await c.put(base + n, new Response(u, { headers: { 'content-type': t } })); } }, [f, fs.readFileSync(path.join(PASTA, f)).toString('base64'), tipo[f.split('.').pop()] || 'application/octet-stream']);
    }
    await restart(); const agora = await pagina(page, PASTA); info.pagina8 = antes === 'igual' ? 'a publicada, igual à deste commit' : 'a deste commit, posta na memória da app (a publicada é outra)'; ok('8. (preparação) a página é a deste commit', agora === 'igual', agora + ' · ' + info.pagina8);
    await page.evaluate(() => { LS.set('me', 'Pai'); me = 'Pai'; LS.set('ver', 9999); LS.set('hideInstall', true); setS({ name: 'Emu', dob: new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10) }, true); document.body.classList.remove('open'); tab = 'home'; render(true); }); cal = null; if (SDK >= 33) sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`);
    const [DADO, MAIS10] = await page.evaluate(() => [tr('Dado'), tr('Daqui a 10 min')]); // (in the language the app is in)
    // --- Android's permission for exact alarms: what it is at first, why the app asks, and where it takes the person
    const P = (m, a = {}) => page.evaluate(([m, a]) => window.Capacitor.nativePromise('Reminders', m, a), [m, a]), e0 = await P('state'); log('à chegada:', JSON.stringify({ exact: e0.exact, enabled: e0.enabled }));
    if (SDK >= 31 && e0.exact) { sh(`cmd appops set ${PKG} SCHEDULE_EXACT_ALARM deny`); await sleep(2000); await restart(); }
    if (SDK >= 31) {
      const x = await novo('Autorizar', 60); await sleep(2500); const folha = await page.evaluate(() => { const b = document.querySelector('#sheet [data-a="remexact"]'); return document.body.classList.contains('open') && b ? document.querySelector('#sheet').innerText.slice(0, 300) : ''; }); peek(shot('lembrete-autorizar')); ok('8. sem a autorização, a app explica porque a pede', !!folha, folha.replace(/\s+/g, ' '));
      if (folha) { await tapEl('#sheet [data-a="remexact"]'); await sleep(2500); } const onde = resumed(); peek(shot('lembrete-definicoes')); ok('8. «Autorizar» abre a página do Android «Alarmes e lembretes»', /settings/i.test(onde), onde.slice(0, 200));
      sh(`cmd appops set ${PKG} SCHEDULE_EXACT_ALARM allow`); await sleep(1500); sh('input keyevent KEYCODE_BACK'); await sleep(1000); await restart(); const e1 = await P('state'); ok('8. autorizado: os alarmes passam a ser à hora certa', e1.exact === true && e1.enabled === true, JSON.stringify({ exact: e1.exact, enabled: e1.enabled })); await page.evaluate(id => put({ ...recs.get(id), x: 1 }), x.id); await sleep(1500);
    }
    // --- 1: the app closed
    // (a dose given 1h 55m ago, for the text of the notification of «Ferro»: the phone works out by itself, with the app closed, how long ago it was)
    const dada = await page.evaluate(() => { const ts = Date.now() - 115 * 60000; put({ id: newId() + 'f', k: 'med', name: 'Ferro', ts }); return { ts, texto: remLast({ name: 'Ferro' }, ts + 6e6).text }; });
    const base = await tomas(), a = await novo('Paracetamol', 1.5), fechada = await fecha(), la = mede('app fechada', await tocou(a.key, a.t + 120000), a.t); ok('8. app fechada: estava mesmo fechada, e o aviso está no ecrã com «Dado» e «Daqui a 10 min»', fechada && !!vista('Paracetamol') && [DADO, MAIS10].every(t => vista('Paracetamol').includes(t)), JSON.stringify({ fechada, vista: (vista('Paracetamol') || '').slice(0, 200) })); 
    // --- "In 10 minutes" (it comes back at the end, with the phone already restarted)
    const mais10 = la && await botao(MAIS10, 'Paracetamol'), ate10 = guardado().snooze[a.key] || 0; sh('cmd statusbar collapse'); ok('8. «Daqui a 10 min»: o aviso sai do ecrã e fica marcado, sem abrir a app', mais10 && ate10 > Date.now() + 8 * 60000 && !vista('Paracetamol') && !inFront(), JSON.stringify({ mais10, faltam: ate10 && seg(ate10 - Date.now()) }));
    // --- 2: locked, saving battery and asleep, all together (the worst case). Each one alone comes further down
    const poe = async ({ bloqueia, poupa, dorme }) => { sh('locksettings set-disabled false'); if (poupa) { sh('dumpsys battery unplug'); sh('settings put global low_power 1'); sh('cmd power set-mode 1'); sh(`am set-standby-bucket ${PKG} rare`); } if (bloqueia) { sh('input keyevent KEYCODE_SLEEP'); await sleep(7000); } if (dorme) { sh('dumpsys deviceidle enable'); sh('dumpsys deviceidle force-idle deep'); } const e = { profundo: sh('dumpsys deviceidle get deep'), poupanca: sh('settings get global low_power'), ecra: (/mWakefulness=(\w+)/.exec(sh('dumpsys power | grep mWakefulness=')) || [])[1] || '', trancado: trancado(), fechada: !sh(`pidof ${PKG}; true`) }; e.certo = e.fechada && /Asleep|Dozing/.test(e.ecra) === !!bloqueia && e.trancado === !!bloqueia && (e.poupanca === '1') === !!poupa && /^IDLE$/m.test(e.profundo) === !!dorme; return e; };
    const tira = async () => { sh('dumpsys deviceidle unforce'); sh('dumpsys battery reset'); sh('cmd power set-mode 0'); sh('settings put global low_power 0'); sh('input keyevent KEYCODE_WAKEUP'); await sleep(1500); peek(shot('lembrete-acordado')); sh('wm dismiss-keyguard'); await sleep(1500); };
    const caso = async (nome, remedio, como) => { launch(); await sleep(3000); await getPage(); const x = await novo(remedio, 1); await fecha(); const e = await poe(como); ok(`8. (preparação) ${nome}: o telemóvel está mesmo assim, e a app fechada`, e.certo, JSON.stringify(e)); const l = mede(nome, await tocou(x.key, x.t + 120000), x.t); ok(`8. ${nome}: o aviso está lá`, !!vista(remedio), ''); if (remedio === 'Ferro' && l) { const m = Math.floor((l.rang - dada.ts) / 60000), diz = dada.texto.replace('\u0001', Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'); ok('8. o aviso diz a última toma e há quanto tempo foi, contado na hora em que toca', (vista(remedio) || '').includes(diz), diz + ' · ' + ((vista(remedio) || '').match(/android\.(?:text|bigText)=[^\n]*/g) || []).join(' ')); } await tira(); return x; };
    await caso('ecrã bloqueado, poupança de bateria e sono profundo, tudo junto', 'Ibuprofeno', { bloqueia: 1, poupa: 1, dorme: 1 });
    // --- "Given": opens the dose, still to be confirmed
    const dado = await botao(DADO, 'Ibuprofeno'); await sleep(4000); await getPage(); await sleep(3500); const fo = await page.evaluate(() => ({ aberta: document.body.classList.contains('open'), nome: (document.querySelector('#sheet [name="name"]') || {}).value, dose: (document.querySelector('#sheet [name="dose"]') || {}).value, guardar: !!document.querySelector('#sheet [data-a="save"]') })); peek(shot('lembrete-dado')); ok('8. «Dado», com a app fechada: abre a toma preenchida e por confirmar', dado && fo.aberta && fo.nome === 'Ibuprofeno' && fo.dose === '2,5 ml' && fo.guardar, JSON.stringify(fo)); ok('8. «Dado» não grava nada sozinho, e o aviso fica até se confirmar', await tomas() === base && !!vista('Ibuprofeno'), await tomas());
    cal = null; await tapEl('#sheet [data-a="save"]'); await sleep(5000); const depois = await tomas(); ok('8. depois de «Guardar»: uma só toma', depois === [...base.split(',').filter(Boolean), 'Ibuprofeno/Pai'].sort().join(), depois); ok('8. depois de «Guardar»: o aviso sai do ecrã', !vista('Ibuprofeno'), (vista('Ibuprofeno') || '').slice(0, 200)); await restart(); await sleep(2500); ok('8. aberta outra vez, a app não volta a perguntar por essa toma', await page.evaluate(() => !document.body.classList.contains('open')), '');
    // --- each one alone; the reminder is deleted afterwards, so that the next notification is on its own
    for (const [nome, remedio, como] of [['ecrã bloqueado', 'Ferro', { bloqueia: 1 }], ['poupança de bateria', 'Probiótico', { poupa: 1 }]]) { const x = await caso(nome, remedio, como); launch(); await sleep(3000); await getPage(); const sai = nome === 'ecrã bloqueado'; await page.evaluate(id => { put({ ...recs.get(id), x: 1 }); }, x.id); if (sai) sh('input keyevent KEYCODE_HOME'); /* (the app tells the phone 3 s after a change, or at once when it is left) */ await sleep(5000); ok(`8. apagado o lembrete${sai ? ', e saindo logo da app' : ''}: o aviso sai do ecrã`, !vista(remedio), (vista(remedio) || '').slice(0, 200)); }
    // --- with the app open; the dose logged on the other phone arrives (put as the synchronisation leaves it)
    const c = await novo('Vitamina D', .5); mede('app aberta', await tocou(c.key, c.t + 90000), c.t); const estava = !!vista('Vitamina D'); await page.evaluate(() => { put({ id: newId() + 'm', k: 'med', name: 'Vitamina D', ts: Date.now(), by: 'Mãe' }); }); await sleep(4000); ok('8. o outro já registou: o aviso desaparece', estava && !vista('Vitamina D'), JSON.stringify({ estava }));
    // --- 3: the phone restarts and nobody unlocks it. The code is made up, and only of this emulator
    // («In 10 minutes» may not end while the phone is off: with little time left, it is waited for first)
    const pelo = ate10 - Date.now() > 5 * 60000, dez = async () => mede(pelo ? '«Daqui a 10 min» (o telemóvel reiniciou pelo meio)' : '«Daqui a 10 min»', await tocou(a.key, ate10 + 120000, la ? la.rang : 0), ate10); if (!pelo) await dez(); if (!inFront()) { launch(); await sleep(3000); } await getPage();
    const d = await novo('Antibiótico', 3); await fecha(); const n0 = await (async () => guardado().items.map(x => x.key))(); guardaFalhas(); const pin = sh('locksettings set-pin 1234'); await sleep(1500); const t0 = Date.now(); log('reiniciar', pin); aReiniciar = true; try { await device.close(); } catch (e) { } try { adb1(['reboot'], { timeout: 30000 }); } catch (e) { } await sleep(15000); pwDriver = false;
    let pronto = false; while (!pronto && Date.now() - t0 < 300000) { await sleep(3000); try { pronto = adb1(['shell', 'getprop sys.boot_completed'], { timeout: 10000 }).trim() === '1'; } catch (e) { } } if (!pronto) lost('não voltou depois de reiniciar'); try { adb1(['root'], { timeout: 20000 }); } catch (e) { } await sleep(3000); try { adb1(['wait-for-device'], { timeout: 60000 }); } catch (e) { } const boot = Date.now();
    const porAbrir = sh('dumpsys user | grep -m1 -E "State: "'), semApp = !sh(`dumpsys activity activities | grep -m1 ${PKG}/; true`); log(`reiniciou em ${seg(boot - t0)}`, porAbrir, n0.join()); ok('8. (preparação) o telemóvel reiniciou, e ainda ninguém o desbloqueou nem abriu a app', /RUNNING_LOCKED/.test(porAbrir) && semApp, porAbrir + ' · ' + seg(boot - t0));
    if (boot > d.t) { info.arranque = 'o emulador só voltou depois da hora marcada'; const l = await tocou(d.key, boot + 60000); medidas['telemóvel reiniciado'] = l ? 'tocou ao arrancar' : 'não tocou'; ok('8. telemóvel reiniciado: a hora passou enquanto estava desligado, e toca ao arrancar', !!l, JSON.stringify(l)); } else mede('telemóvel reiniciado, por desbloquear', await tocou(d.key, d.t + 120000), d.t);
    ok('8. telemóvel reiniciado: o aviso está no ecrã', !!vista('Antibiótico'), ''); if (pelo) await dez();
    // --- unlocked again: everything is as it was
    sh('input keyevent KEYCODE_WAKEUP'); await sleep(1000); peek(shot('lembrete-reiniciado')); sh('input keyevent 82'); await sleep(1500); sh('input text 1234'); sh('input keyevent 66'); await sleep(2500); sh('locksettings clear --old 1234'); await sleep(1500); sh('wm dismiss-keyguard'); sh('svc power stayon true'); device = null; for (let i = 0; !device && i < 6; i++) { [device] = await require('playwright')._android.devices().catch(e => { log('Playwright:', e.message.slice(0, 120)); return []; }); if (!device) await sleep(5000); } if (!device) lost('o Playwright não vê o emulador depois de reiniciar'); device.setDefaultTimeout(60000); aReiniciar = false; launch(); await sleep(5000); await getPage(120000); await sleep(1500);
    const fim = await page.evaluate(() => ({ tomas: list('med').length, atrasados: remList().filter(x => x.late).map(x => x.r.name).sort().join(), hoje: document.querySelector('#app, main, body').innerText.includes('Antibiótico') })); peek(shot('lembrete-fim')); ok('8. depois de desbloquear: os dois atrasados estão à vista e nenhuma toma apareceu sozinha', fim.atrasados === 'Antibiótico,Paracetamol' && fim.hoje && fim.tomas === (base ? base.split(',').length : 0) + 2, JSON.stringify(fim));
    log('ATRASOS', JSON.stringify(medidas));
  });
  sh('cmd connectivity airplane-mode disable'); sh('svc wifi enable'); sh('svc data enable');

  finish(info, true);
})().catch(e => { ok('o teste correu até ao fim', false, e && e.stack || e); finish({}); });

// all: every part this Android allows was gone through; cannot: this image does not run the APK at all, nothing was checked
let falhasAntes = { fatal: '', nativa: '', anr: '' }; // (a restart erases Android's log: what the app did before it is kept here)
const falhas = () => ({ fatal: sh(`logcat -d -s AndroidRuntime:E | grep -B2 -A14 "Process: ${PKG}" | head -60`), nativa: sh(`logcat -d -b crash | grep -F -A12 -e ">>> ${PKG} <<<" -e "Cmdline: ${PKG}" | head -40`), anr: sh(`logcat -d -s ActivityManager:E | grep -F "ANR in ${PKG}" | head -5`) });
function guardaFalhas() { falhasAntes = falhas(); }
function finish(info, all, cannot) {
  try { shot('fim'); } catch (e) { }
  const F = falhas(), junto = k => [falhasAntes[k], F[k]].filter(Boolean).join('\n'), fatal = junto('fatal');
  ok('logcat: nenhuma falha fatal da app durante o teste', !fatal, fatal || 'nenhuma');
  // a crash in native code (libvosk.so) does not reach AndroidRuntime: Android writes it in the crash buffer
  const nativa = junto('nativa');
  ok('logcat: nenhuma falha nativa da app durante o teste', !nativa, nativa || 'nenhuma');
  // «a app não responde»: said, but it does not block by itself, because a slow emulator is enough to cause it
  const anr = junto('anr'); if (anr) { console.log('::warning title=Emulador::A app deixou de responder durante algum tempo (ANR): ver o registo'); ok('ℹ logcat: a app respondeu sempre (sem ANR)', false, anr, true); }
  try { fs.writeFileSync(path.join(OUT, 'logcat.txt'), adb(['logcat', '-d', '-v', 'time'], { timeout: 60000 }).split('\n').filter(l => /Capacitor|BridgeAtStart|AndroidRuntime|chromium|afonso|LockCard|DocumentsUI|DEBUG|libc|ANR in/i.test(l)).slice(-4000).join('\n')); } catch (e) { }
  const falta = all === true ? PARTS.filter(p => !went.includes(p)) : []; if (falta.length) { ok('o teste passou por todas as partes', false, 'faltam: ' + falta.join(', ')); all = false; }
  const curtas = all === true ? Object.keys(MIN).filter(p => (did[p] || 0) < MIN[p]) : []; if (curtas.length) { ok('cada parte fez as suas verificações', false, curtas.map(p => `${p}: ${did[p] || 0} de ${MIN[p]}`).join(', ')); all = false; }
  const bad = res.filter(r => !r.ok && !r.info), inf = res.filter(r => !r.ok && r.info);
  const md = [`# Emulador Android: ${PKG}`, '', `- Android ${info.release || '?'} (API ${info.sdk || '?'}), ${info.model || '?'}, ${info.abis || '?'}, imagem ${info.type || '?'}`, `- ${info.webview || ''}`, `- WebView: ${(/Chrome\/[\d.]+/.exec(info.ua || '') || ['?'])[0]} · versão da app na página: ${info.appVer || '?'} · ficheiros deste commit: ${info.pagina || '?'}`, `- APK publicado: versionCode ${info.vOld || '?'}${NEW ? ' · APK novo: versionCode ' + (info.vNew || '?') : ' · sem APK novo (reinstalado o mesmo)'}`, `- Data: ${new Date().toISOString()} · commit ${process.env.GITHUB_SHA || '?'}`, '', `**${res.length - bad.length - inf.length} de ${res.length} verificações passaram**${bad.length ? `, ${bad.length} falharam` : ''}${inf.length ? `, ${inf.length} não se puderam verificar neste Android` : ''}.`, '', '| | Verificação | Detalhe |', '|---|---|---|', ...res.map(r => `| ${r.ok ? '✓' : r.info ? 'ℹ' : '✗'} | ${r.step} | ${r.detail.replace(/\|/g, '/').replace(/\n/g, ' ').slice(0, 300)} |`)].join('\n');
  fs.writeFileSync(path.join(OUT, 'resultado.md'), md + '\n'); fs.writeFileSync(path.join(OUT, 'resultado.json'), JSON.stringify({ completo: all === true, parcial: all === 'partial', info, res }, null, 1));
  console.log('\n' + md); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n\n');
  process.exit(bad.length ? 1 : cannot ? NOT_TESTED : all === 'partial' ? PARTIAL : all === true ? 0 : 1);
}
