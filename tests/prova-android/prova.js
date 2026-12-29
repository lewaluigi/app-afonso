'use strict';
/* Prova da 108 num Android a sério, antes de publicar. Não decide publicação nenhuma e não entra em nenhuma outra bateria.
   Instala o APK publicado com a página 104 e registos inventados, passa a página para a 108 e instala por cima o APK de ensaio. As duas
   páginas são servidas nesta máquina (servidor.js), com o endereço que o APK abre: nada na app é mudado.
   As ferramentas do princípio (adb, toques, leitura do ecrã, página no WebView) são as de tests/emulador/correr.js, copiadas. */
const { execFileSync, spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const { analisar } = require('../emulador/claro.js'), { pagina } = require('../emulador/pagina.js');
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
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, e => { const t = String(e && e.stack || e); if (LINK.test(t)) lost(t.slice(0, 200)); ok('o teste correu até ao fim', false, t); finish({}); });
const shot = name => { const f = String(++shotN).padStart(2, '0') + '-' + name + '.png'; try { fs.writeFileSync(path.join(OUT, f), adb(['exec-out', 'screencap', '-p'], { bin: true })); } catch (e) { log('captura falhou', e.message); } return f; };
// a small copy of a screenshot inside the log, for who can read the log but not the artifacts
const peek = f => { try { const b = execFileSync('convert', [path.join(OUT, f), '-resize', '300x', '-quality', '35', 'jpg:-'], { maxBuffer: 8 << 20 }); console.log(`PEEK ${f} ${b.toString('base64')}`); } catch (e) { log('sem cópia pequena de', f, e.message.slice(0, 80)); } };
const front = async () => { sh('cmd statusbar collapse'); if (!inFront()) { launch(); await sleep(3000); } };
// a failed check is written down at once, but only while the emulator answers: a dead emulator is not a failure of the app (tentativa.sh)
const alive = () => { try { return adb1(['shell', 'getprop sys.boot_completed'], { timeout: 20000 }).trim() === '1'; } catch (e) { return false; } };
const ok = (step, cond, detail, info) => { if (!cond && !info && alive()) fs.appendFileSync(path.join(OUT, 'falhas.txt'), step + '\n'); res.push({ step, ok: !!cond, info: !!info, detail: String(detail == null ? '' : detail).slice(0, 600) }); log(cond ? '✓' : info ? 'ℹ' : '✗', step, '·', String(detail == null ? '' : detail).slice(0, 300)); return !!cond; };
// what has to be gone through before the run counts as complete, by name: an end reached too early is not «passou»
const PARTS = ['1. instalar', '1b. chegar à página', '1c. dados', '1d. por cima', '2. ponte', '3. voltar', '4. notificação', '5. pasta', '6. dados seguros', '7. convite'];
// and how many checks each one makes at least (run 50938090614, the live APK on API 36): a part that leaves early is not «passou»
const MIN = { '1. instalar': 4, '1c. dados': 1, '1d. por cima': 5, '2. ponte': 10, '3. voltar': 8, '4. notificação': 6, '5. pasta': 9, '7. convite': 2 };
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
      if (SDK < 24) { if (page && page.fecha) page.fecha(); const pid = (sh('ps').split('\n').find(l => l.trim().endsWith(' ' + PKG)) || '').trim().split(/\s+/)[1]; if (!pid) throw new Error('a app não está a correr'); const p = await require('./cdp.js').pagina(adb, pid); await p.waitForFunction(() => document.readyState === 'complete' && typeof render === 'function' && typeof recs !== 'undefined'); return page = p; }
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
  const miss = WANT.filter(n => !b.names.includes(n));
  ok(`${tag}: plugins presentes (voz, ecrã bloqueado, atualização, Vosk, pasta das cópias, Nano, notificações)`, !miss.length, miss.length ? 'faltam: ' + miss : b.names.join(', '));
  const bad = Object.entries(b.calls).filter(([k, v]) => !/^ok /.test(v));
  ok(`${tag}: cada plugin responde do lado do Android`, Object.keys(b.calls).length >= 5 && !bad.length, JSON.stringify(b.calls).slice(0, 500));
}
const sig = p => p.evaluate(() => { const a = [...recs.values()].filter(r => r.u > 0).map(r => r.id + ':' + r.u).sort(); return { n: a.length, ev: [...recs.values()].filter(r => r.ts && !r.x).length, name: S().name, h: a.join(',').length + ':' + a.slice(0, 3).join(',') + ':' + a.slice(-3).join(','), me }; });

// ======================================================================================================= a prova da 108
const S104 = arg('site104'), S108 = arg('site108'), ESTADO = arg('estado'), REG = arg('registo'), J = JSON.stringify, NOVO = () => VAR || NEW;
const servir = d => fs.writeFileSync(ESTADO, d);
// a captura vai também para o registo, às fatias: nem sempre se consegue ir buscar o artefacto
const foto = nome => { const f = shot(nome); try { const b = execFileSync('convert', [path.join(OUT, f), '-resize', '720x', '-quality', '80', 'jpg:-'], { maxBuffer: 8 << 20 }).toString('base64'); for (let i = 0; i * 3000 < b.length; i++) console.log(`FOTO ${f.replace(/\.png$/, '')} ${i} ${b.slice(i * 3000, (i + 1) * 3000)}`); } catch (e) { log('sem foto', f, e.message.slice(0, 80)); } return f; };
const instala = apk => { try { return adb(['install', '-r', apk], { timeout: 300000 }); } catch (e) { return ((e.stdout || '') + (e.stderr || '')).toString(); } };
const js = (f, a) => page.evaluate(f, a);
// tudo o que está guardado, registo a registo, com todos os campos
const tudo = () => js(() => { const ord = v => Array.isArray(v) ? v.map(ord) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, ord(v[k])])) : v, o = {}; for (const [id, r] of recs) o[id] = JSON.stringify(ord(r)); return o; });
// dos registos de antes: quais faltam e quais mudaram. As definições podem ganhar campos na versão nova, não podem perder nem mudar os que tinham
function difere(antes, agora) {
  const falta = [], mudou = [], campos = {}; for (const [id, v] of Object.entries(antes)) { if (!(id in agora)) { falta.push(id); continue; } if (agora[id] === v) continue; const a = JSON.parse(v), b = JSON.parse(agora[id]), k = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(x => J(a[x]) !== J(b[x])); (k.every(x => !(x in a)) ? (campos[id] = k) : mudou.push(id + ':' + k.join('+'))); }
  return { antes: Object.keys(antes).length, agora: Object.keys(agora).length, falta, mudou, ganharam: campos };
}
const iguais = (nome, antes, d) => ok(nome, d.antes > 500 && !d.falta.length && !d.mudou.length, J({ ...d, falta: d.falta.slice(0, 8), mudou: d.mudou.slice(0, 8), nFalta: d.falta.length, nMudou: d.mudou.length }));
const limpa = async () => { await js(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); if (document.body.classList.contains('open')) closeSheet(); }); await sleep(500); };
const vai = async (t, sub_) => { await limpa(); await js(([t, s]) => { tab = t; msub = ''; if (t === 'hist') hsub = s || 'day'; if (t === 'health') sub = s || 'log'; render(true); scrollTo(0, 0); }, [t, sub_]); await sleep(900); };
// a barra do sistema em baixo, em píxeis do ecrã, dita pelo Android
let SDK = 0; const ecra = () => (/(\d+)x(\d+)/.exec(sh('wm size').split('\n').pop()) || [0, 1080, 2400]).slice(1).map(Number);
function barra() {
  const t = sh('dumpsys window', { timeout: 60000 }), [w, h] = ecra(); let c = [];
  for (const m of t.matchAll(/type=(?:ITYPE_)?navigation_?[bB](?:ars|AR) frame=\[(\d+),(\d+)\]\[(\d+),(\d+)\]/gi)) c.push(m.slice(1).map(Number));
  if (!c.length) for (const m of t.matchAll(/Window #\d+ Window\{[^}]*NavigationBar[^}]*\}[\s\S]*?mFrame=\[(\d+),(\d+)\]\[(\d+),(\d+)\]/g)) c.push(m.slice(1).map(Number));
  if (SDK < 24) { const m = /mStable=\((\d+),(\d+)\)-\((\d+),(\d+)\)/.exec(t); if (m) return { topo: +m[4], h, w }; log('sem mStable', (t.match(/m(?:Stable|Content|Cur)=\S+/g) || []).slice(0, 5).join(' ')); }
  c = c.filter(q => q[3] >= h - 2 && q[2] - q[0] > w * .8 && q[3] - q[1] < h * .15 && q[3] > q[1]); return c.length ? { topo: Math.min(...c.map(q => q[1])), h, w } : null;
}
// os botões e campos que se veem na página, e até onde chegam no ecrã. dentro: só os que estão presos em baixo (barra da app, folha)
const medeBaixo = (onde) => js(onde => { const o = []; for (const e of document.querySelectorAll(onde)) { if (!e.getClientRects().length) continue; const b = e.getBoundingClientRect(); if (b.width < 2 || b.bottom <= 0 || b.top >= innerHeight) continue; o.push({ t: (e.textContent || e.getAttribute('aria-label') || e.id || e.tagName).trim().slice(0, 30), b: b.bottom }); } return o.sort((a, b) => b.b - a.b); }, onde);
async function livres(nome, B) {
  if (!cal) await calibrate(); const L = [];
  const junta = (q, l) => { for (const x of l.slice(0, 3)) L.push({ q, t: x.t, fim: Math.round(cal.oy + x.b * cal.dpr) }); };
  for (const [t, s] of [['home'], ['hist', 'week'], ['health']].slice(SDK < 24 ? 1 : 0)) {
    await vai(t, s); junta(t + ' barra da app', await medeBaixo('#nav button')); junta(t + ' barra dos cronómetros', await medeBaixo('#lbar button'));
    await js(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(500); const nav = await js(() => document.querySelector('#nav').getBoundingClientRect().top), u = await medeBaixo('#view button, #view a, #view input'), ult = u[0]; if (ult && ult.b > nav + 1) L.push({ q: t + ' último botão tapado pela barra da app', t: ult.t, fim: 99999 });
  }
  for (const q of ['turno', 'biberão', 'resumo']) {
    await vai(SDK < 24 ? 'health' : 'home'); const abriu = await js(q => { try { if (q === 'turno') (EXTRA_ACTIONS.turno || A.turno)({}); else if (q === 'resumo') A.summary({ v: 'per' }); else A.new({ v: 'feed' }); } catch (e) { return String(e); } return document.body.classList.contains('open') ? 'sim' : 'não abriu'; }, q); await sleep(700);
    if (abriu === 'sim') { await js(() => { const s = document.querySelector('#sheet'); s.scrollTop = s.scrollHeight; }); await sleep(400); junta('folha ' + q, await medeBaixo('#sheet button, #sheet a, #sheet input, #sheet textarea')); } else log('folha', q, abriu);
  }
  await vai(SDK < 24 ? 'health' : 'home'); const pior = L.reduce((a, x) => x.fim > a.fim ? x : a, { fim: 0 }), mg = await js(() => ({ dito: window.__margens || null, sab: getComputedStyle(document.documentElement).getPropertyValue('--mg-b').trim(), h: innerHeight }));
  ok(nome, L.length > 8 && B && pior.fim <= B.topo + Math.ceil(cal.dpr), J({ barraComeca: B && B.topo, ecra: B && B.h, pior, medidos: L.length, mg })); return pior;
}
async function tocaBarra(nome) { cal = null; const v = []; await vai(SDK < 24 ? 'health' : 'home'); for (const t of ['hist', 'health', 'home']) { await tapEl(`#nav [data-v="${t}"]`); v.push([t, await js(() => tab), inFront()]); } ok(nome, v.every(x => x[0] === x[1] && x[2]), J(v)); }
const modo = async m => { const n = 'com.android.internal.systemui.navbar.' + m; log('navegação', m, sh(`cmd overlay enable-exclusive --category ${n}`)); await sleep(6000); cal = null; await restart(); await sleep(2500); return barra(); };
const blocos = () => sh('dumpsys notification --noredact', { timeout: 30000 }).split(/\n\s*(?=NotificationRecord\()/).filter(x => x.startsWith('NotificationRecord(') && x.slice(0, 400).includes('pkg=' + PKG)), avisos = () => { const t = blocos(); return t.length ? t : (sh('dumpsys notification').split(/\n\s*(?=NotificationRecord\()/).filter(x => x.startsWith('NotificationRecord(') && x.slice(0, 400).includes('pkg=' + PKG))); };
const titulo = b => (/android\.title=(?:String \()?([^\n]*)/.exec(b) || [])[1] || '';
// como o Android faz quando precisa de memória, ou quando a pessoa a tira da lista: o processo acaba, a app não está em lado nenhum
const fechaApp = async () => { sh('input keyevent KEYCODE_HOME'); await sleep(2500); for (let i = 0; i < 6 && sh('pidof ' + PKG).match(/^\d/) ; i++) { sh('am kill ' + PKG); await sleep(2000); } const p = SDK < 24 ? sh(`ps | grep ${PKG}`) : sh('pidof ' + PKG); return !new RegExp(SDK < 24 ? PKG.replace(/\./g, '\\.') : '\\d').test(p); };
const barraAbre = () => SDK < 24 ? sh('service call statusbar 1') : sh('cmd statusbar expand-notifications'), barraFecha = () => SDK < 24 ? sh('service call statusbar 2') : sh('cmd statusbar collapse');

(async () => {
  const D = require('../assistente/desenho/lib.js'), info = { sdk: prop('ro.build.version.sdk'), release: prop('ro.build.version.release') }; SDK = +info.sdk; log('dispositivo', J(info), sh('dumpsys webviewupdate | grep -iE "Current WebView" | head -1'));
  sh('logcat -G 16M'); sh('logcat -c'); sh('settings put system screen_off_timeout 1800000'); sh('input keyevent KEYCODE_WAKEUP'); sh('wm dismiss-keyguard'); if (SDK < 24) sh('input keyevent 82');
  let antes = null, T0 = null, parou = false;

  await part('1. 104 publicada, com registos', async () => {
    servir(S104); const o = instala(VAR ? arg('variante104') : OLD); if (!ok(VAR ? '1. a 104 publicada instala (a variante x86_64 dela, a que o emulador do Android 6 corre)' : '1. o afonso.apk publicado instala', /Success/.test(o), o.trim().split('\n').pop())) { parou = true; return; }
    info.vOld = vcode(); if (SDK >= 33) sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`); for (let i = 0; i < 40 && !/bytes from/.test(sh('ping -c 1 -W 2 ' + arg('site')) + sh('ping -c 1 -W 2 10.0.2.2')) ; i++) await sleep(3000); if (SDK >= 24) for (let i = 0; i < 40 && !/Active default network: \d/.test(sh('dumpsys connectivity | grep "Active default network"')); i++) await sleep(3000); await sleep(5000); launch(); await sleep(12000); shot('104-aberta');
    for (let i = 0; SDK >= 24 && !device && i < 8; i++) { [device] = await require('playwright')._android.devices().catch(() => []); if (!device) await sleep(4000); } if (SDK >= 24) { if (!device) lost('o Playwright não vê o emulador'); device.setDefaultTimeout(60000); }
    for (let i = 0; i < 3; i++) try { await getPage(60000); break; } catch (e) { if (i === 2) throw e; log('a página não abriu, outra vez:', e.message.slice(0, 160)); sh('am force-stop ' + PKG); launch(); await sleep(8000); } await js(() => { LS.set('lang', 'pt'); LS.set('country', 'PT'); LS.set('ver', 9999); LS.set('hideInstall', true); LS.set('micExplained', true); LS.set('timerNotif', true); LS.set('me', 'Pai'); }); if (SDK < 24) await js(() => { LS.set('timerNotif', false); }); /* no Android 6 o cartão do cronómetro fecha a app: ver a parte 11 */ await page.reload(); await getPage();
    const v = await js(() => ({ v: APP_VER, ua: navigator.userAgent, nat: NATIVE })); info.ua = v.ua; const p = await pagina(page, S104); ok('1. abre a página 104, servida nesta máquina, com os ficheiros que estão no main', v.v === 104 && v.nat && p === 'igual', J(v) + ' · ' + p);
    const R = D.days(60, new Date().toISOString().slice(0, 19)); await js(R => {
      const t = Date.now(), dia = 864e5; setS({ name: 'Bebé', dob: new Date(t - 88 * dia).toISOString().slice(0, 10), shift: 'Pai', meds: [{ id: 'm1', name: 'Vitamina D', dose: '3 gotas', everyH: 24, at: '09:00', on: true }] }, true); let i = 0; for (const r of R) put({ ...r, id: 'pv' + String(i++).padStart(10, '0') }, true);
      put(ev('note', { text: 'Nota inventada: dormiu melhor de lado, «aspas» e emoji 🍼' }), true); put(ev('appt', { cat: 'appt', title: 'Consulta dos 2 meses', date: t - 20 * dia, done: true }), true); put(ev('appt', { cat: 'appt', title: 'Consulta dos 4 meses', date: t + 12 * dia }), true); put(ev('pump', { ts: t - 5 * 36e5, ml: 80 }), true); put(ev('tummy', { ts: t - 4 * 36e5, end: t - 4 * 36e5 + 6e5 }), true);
      const x = ev('nappy', { w: 1, ts: t - 50 * 6e4 }); put(x, true); put({ ...x, x: 1 }, true);
      put(ev('sleep', { type: 'nap', ts: t - 34 * 6e4 }), true); put(ev('feed', { m: 'breast', ts: t - 12 * 6e4, segs: [{ s: 'L', a: t - 12 * 6e4 }] }), true); render(true); }, R);
    await sleep(1500); await restart(); antes = await tudo(); T0 = await js(() => ({ peito: (running('feed') || {}).ts, sono: (running('sleep') || {}).ts })); ok('1. registos criados na 104, com um peito e um sono a contar; fechada e aberta, estão guardados', Object.keys(antes).length > 500 && T0.peito && T0.sono, `${Object.keys(antes).length} registos · ` + J(T0)); foto('104-hoje');
  });
  if (parou) return fim(info);

  await part('2. a página passa para a 108, ainda com o APK antigo', async () => {
    servir(S108); let v = 0, n = 0; for (; n < 5 && v !== 108; n++) { await restart(); await sleep(9000); for (let k = 0; k < 6; k++) try { await getPage(); v = await js(() => APP_VER); break; } catch (e) { log('a página estava a mudar:', e.message.split('\n')[0]); await sleep(2500); } log('abertura', n + 1, 'página', v); }
    await sleep(3000); await getPage(); const p = await pagina(page, S108); ok('2. a página nova entra sozinha, e os ficheiros são os do b53f328', v === 108 && p === 'igual', `ao fim de ${n} abertura(s) · ${p}`); iguais('2. com a 108 no APK antigo, nenhum registo se perdeu nem mudou', antes, difere(antes, await tudo())); await vai('home'); foto('108-no-apk-antigo');
    await livres('2. no APK antigo, os botões de baixo ficam livres da barra do sistema', barra());
  });

  await part('3. o APK de ensaio por cima', async () => {
    const o = instala(NOVO()); info.vNew = vcode(); ok('3. o APK do b53f328 instala por cima do publicado, com a mesma assinatura', /Success/.test(o) && +info.vNew > +info.vOld, `${o.trim().split('\n').pop()} · versionCode ${info.vOld} → ${info.vNew} · ${vname()}`);
    if (SDK >= 33) sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`); launch(); await sleep(6000); await getPage(); await sleep(1500);
    const v = await js(() => APP_VER), p = await pagina(page, S108); ok('3. a app abre, com a página 108 servida nesta máquina', inFront() && v === 108 && p === 'igual', `${v} · ${p}`); iguais('3. depois de atualizar por cima, nenhum registo se perdeu nem mudou', antes, difere(antes, await tudo()));
    const t = await js(() => ({ peito: (running('feed') || {}).ts, sono: (running('sleep') || {}).ts })); ok('3. o peito e o sono continuam a contar, com a mesma hora de início', t.peito === T0.peito && t.sono === T0.sono, J([T0, t])); bridgeOk('3. APK de ensaio', await bridge(page));
    const m = await js(() => window.__margens || null); ok('3. o APK novo diz à página as margens do sistema', !!m && [m.t, m.r, m.b, m.l].every(x => typeof x === 'number'), J(m));
    const q = await js(() => { const n = recs.size; put(ev('nappy', { w: 1 }), false); return recs.size - n; }); await restart(); ok('3. um registo novo na 108 fica guardado depois de fechar e abrir', q === 1 && Object.keys(await tudo()).length === Object.keys(antes).length + 1, String(q));
  });

  await part('4. barra do sistema', async () => {
    if (SDK >= 29) for (const [m, n] of [['threebutton', 'três botões'], ['gestural', 'gestos']]) { const B = await modo(m); await livres(`4. ${n}: os botões de baixo ficam livres da barra do sistema`, B); await tocaBarra(`4. ${n}: um toque de dedo em cada botão de baixo abre o ecrã certo`); await vai('home'); foto('barra-' + m); }
    else { cal = null; await livres('4. três botões (o Android 6 não tem gestos): os botões de baixo ficam livres da barra do sistema', barra()); await tocaBarra('4. três botões: um toque de dedo em cada botão de baixo abre o ecrã certo'); await vai('home'); foto('barra-tres-botoes'); }
  });

  await part('5. ecrãs', async () => {
    await vai('home'); foto('ecra-hoje'); await vai('hist', 'week'); foto('ecra-graficos'); await js(() => scrollTo(0, innerHeight * .8)); await sleep(600); foto('ecra-graficos-2'); await vai('health'); foto('ecra-saude');
    await vai('home'); if (SDK < 24) { await vai('health'); await js(() => EXTRA_ACTIONS.turno({})); } else await tapEl('#view [data-a="turno"]'); await sleep(800); foto('ecra-passar-o-turno'); ok('5. «Passar o turno» abre com um toque', await js(() => /Passar o turno/.test(document.querySelector('#sheet').textContent) && document.body.classList.contains('open')), '');
    await limpa(); await vai('hist', 'week'); await js(() => document.querySelector('#view [data-a="pdf"]').scrollIntoView({ block: 'center' })); await sleep(600); foto('ecra-relatorio-escolha'); const e = await js(() => document.documentElement.scrollWidth - innerWidth); ok('5. a página não sai para o lado', e <= 1, String(e));
  });

  await part('6. relatório do pediatra', async () => {
    await vai('hist', 'week'); await tapEl('#view [data-a="summary"]'); await sleep(900); foto('ecra-resumo'); ok('6. «Resumo em texto» abre', await js(() => document.body.classList.contains('open') && document.querySelector('#sheet').textContent.length > 300), '');
    await limpa(); await vai('hist', 'week'); await tapEl('#view [data-a="pdf"]'); await sleep(6000); const r = resumed(), f = foto('relatorio-partilhar'), N = ui('partilhar'), txt = N.map(x => x.text || x['content-desc']).filter(Boolean).slice(0, 40).join(' | ');
    ok('6. «PDF para o pediatra» abre a partilha do Android', /Chooser|Resolver|intentresolver/i.test(r) || /resumo-/.test(txt) || SDK < 24 && !inFront(), r.slice(0, 200) + ' · ' + txt.slice(0, 300) + ' · ' + f);
    const pdfs = sh(`ls /data/data/${PKG}/cache`).split(/\s+/).filter(x => /\.pdf$/.test(x)); let n = 0, t = ''; if (pdfs[0]) { const b = adb(['exec-out', `cat /data/data/${PKG}/cache/${pdfs[0]}`], { bin: true }); fs.writeFileSync(path.join(OUT, 'relatorio.pdf'), b); try { const P = require('../assistente/relatorio-ler.js').pdfText(b); n = P.length; t = P.map(p => p.map(i => i.t).join(' ')).join(' '); } catch (e) { t = 'não se leu: ' + e.message; } if (b.slice(0, 5).toString() !== '%PDF-') n = 0;
      try { execFileSync('pdftoppm', ['-r', '70', '-png', path.join(OUT, 'relatorio.pdf'), path.join(OUT, 'relatorio-pagina')]); for (const g of fs.readdirSync(OUT).filter(x => /^relatorio-pagina/.test(x))) { const b64 = execFileSync('convert', [path.join(OUT, g), '-quality', '80', 'jpg:-'], { maxBuffer: 8 << 20 }).toString('base64'); for (let i = 0; i * 3000 < b64.length; i++) console.log(`FOTO ${g.replace('.png', '')} ${i} ${b64.slice(i * 3000, (i + 1) * 3000)}`); } } catch (e) { log('sem páginas', e.message.slice(0, 100)); } }
    ok('6. o ficheiro partilhado é um PDF inteiro, com o texto do relatório', n >= 1 && n <= 4 && /Beb/.test(t), `${pdfs.join(', ') || 'nenhum'} · ${n} páginas · ${t.slice(0, 200)}`);
    // entregue a sério a uma app deste Android, se houver alguma que receba PDF
    const alvo = N.find(x => /^(print|imprimir)$/i.test(x.text || '')) || N.find(x => /^(drive|save to drive|bluetooth|gmail|messages|mensagens|messaging)$/i.test(x.text || '')); if (alvo) { tap(alvo); await sleep(5000); foto('relatorio-entregue'); ok(`6. escolhida a app «${alvo.text}», o Android entrega-lhe o ficheiro`, !inFront() && !/Chooser|Resolver|intentresolver/i.test(resumed()), resumed().slice(0, 200)); } else ok('ℹ 6. entregar o PDF a outra app: este emulador não mostra nenhuma que o receba', false, txt.slice(0, 200), true);
    for (let i = 0; i < 4 && !inFront(); i++) { sh('input keyevent KEYCODE_BACK'); await sleep(1500); } if (!inFront()) launch(); await sleep(2500); await getPage(); ok('6. de volta à app, continua no mesmo ecrã', inFront() && await js(() => tab) === 'hist', await js(() => tab));
  });

  await part('7. pasta das cópias', async () => {
    await front(); await getPage(); const DIR = '/sdcard/Documents/BebeCopias'; sh(`mkdir -p ${DIR}`); const ls = () => sh(`ls ${DIR}`).split(/\s+/).filter(x => /^bebe-copia-.*\.json$/.test(x)), docsUi = () => /documentsui|DocumentsActivity|PickActivity|FilesActivity/i.test(resumed());
    await limpa(); await js(() => A.bkopen()); await sleep(800); await js(p => { for (const i of ['#bk-p1', '#bk-p2']) { const e = document.querySelector(i); e.value = p; e.dispatchEvent(new Event('input', { bubbles: true })); } }, PASS); cal = null; await tapEl('[data-a="bkon"]'); await sleep(3000);
    ok('7. «Escolher pasta e ativar» abre o seletor do Android', docsUi(), resumed().slice(0, 200)); let feito = false;
    for (let i = 0; i < 16 && !feito; i++) { await sleep(1500); shot('seletor-' + i); const N = ui('seletor-' + i), allow = find(N, /^(allow|permitir)$/i); if (allow) { tap(allow); await sleep(1500); if (!docsUi()) feito = true; continue; } if (!docsUi() && inFront()) { feito = true; break; }
      const use = find(N, /^(use this folder|usar esta pasta|select|select ["“].*["”])$/i), dentro = N.some(x => x.text === 'BebeCopias' && +(/\[\d+,(\d+)\]/.exec(x.bounds) || [0, 9999])[1] < 400) || !!find(N, /^select ["“]BebeCopias/i); if (use && dentro && use.enabled !== 'false') { tap(use); continue; }
      const dir = find(N, /^BebeCopias$/); if (dir && !dentro) { tap(dir); continue; } const docs = find(N, /^Documents$/); if (docs && !dentro) { tap(docs); continue; }
      if (SDK < 24 && !i) { const mm = find(N, /more options|mais opções/i, 'content-desc'); if (mm) { tap(mm); await sleep(1200); const M = ui('menu'), x = find(M, /show (internal|sd|device)/i); log('menu do seletor:', M.map(y => y.text).filter(Boolean).join(' | ')); if (x) tap(x); else sh('input keyevent KEYCODE_BACK'); await sleep(1200); } }
      const roots = find(N, /show roots|mostrar raízes/i, 'content-desc'); if (roots) { tap(roots); await sleep(1200); const r = ui('raizes-' + i).find(x => /sdk_|Android SDK|emulator|gphone|Internal/i.test(x.text || '') && !/Recent|Download/i.test(x.text)); if (r) { tap(r); continue; } log('raízes:', ui('raizes').map(y => y.text).filter(Boolean).join(' | ')); const [w, h] = ecra(); sh(`input swipe ${w * .7 | 0} ${h >> 1} 10 ${h >> 1} 200`); await sleep(800); continue; }
      const mais = find(N, /more options|mais opções/i, 'content-desc'); if (mais) { tap(mais); await sleep(1000); const x = find(ui('menu-' + i), /show (internal storage|SD card|advanced)/i); if (x) { tap(x); continue; } sh('input keyevent KEYCODE_BACK'); } log('seletor: sem passo', N.map(x => x.text || x['content-desc']).filter(Boolean).slice(0, 25).join(' | ')); }
    await sleep(4000); if (!inFront()) { launch(); await sleep(2000); } await getPage(); const bk = await js(() => LS.get('bk', {})), F = ls(), t = F[0] ? sh(`cat ${DIR}/${F[0]}`).trim() : ''; foto('copia-ligada');
    ok('7. a cópia ficou na pasta escolhida', feito && bk.mode === 'folder' && F.length === 1 && t.length > 2000, J({ mode: bk.mode, pasta: bk.folder, F, letras: t.length })); if (t) { const c = analisar(t, ['Vitamina D', 'Nota inventada', PASS, '"recs"', '"text"']); ok('7. o ficheiro está cifrado: nada à vista', !c.length, c.join(' | ') || 'nada'); }
    await js(() => { A.bklist(); }); await sleep(2500); const l = await js(() => [...document.querySelectorAll('#bk-out [data-a="bkread"]')].map(x => x.dataset.v)); if (l[0]) { await js(v => A.bkread({ v }), l[0]); await sleep(5000); const s = await js(() => document.querySelector('#bk-out').textContent); foto('copia-lida'); ok('7. a app lê a cópia que está na pasta', /\d/.test(s) && !/danificado|já não tem acesso/.test(s), s.replace(/\s+/g, ' ').slice(0, 260)); } else ok('7. a app lê a cópia que está na pasta', false, 'a lista está vazia');
    await limpa(); await restart(); const st = await js(() => window.Capacitor.nativePromise('BackupFolder', 'status', {})); ok('7. fechada e aberta a app, a pasta continua acessível', st && st.ok === true, J(st)); iguais('7. a cópia não mexeu nos registos', antes, difere(antes, await tudo()));
  });

  await part('8. voltar atrás', async () => {
    await front(); await getPage(); cal = null; const st = () => js(() => ({ tab, msub, open: document.body.classList.contains('open') })).catch(() => ({ fechou: true })), back = async () => { sh('input keyevent KEYCODE_BACK'); await sleep(1000); };
    await vai('home'); await tapEl('[data-a="tab"][data-v="more"]'); await tapEl('[data-a="msub"][data-v="family"]'); await tapEl('[data-a="recget"]'); let s = await st(); const c = [s]; await back(); c.push(await st()); await back(); c.push(await st()); await back(); c.push(await st());
    ok('8. botão de voltar: fecha a folha, depois a subpágina, depois volta a Hoje', c[0].open && !c[1].open && c[1].msub === 'family' && c[2].tab === 'more' && !c[2].msub && c[3].tab === 'home' && inFront(), J(c));
    if (SDK >= 29) { const [w, h] = ecra(); await tapEl('#nav [data-v="health"]'); sh(`input swipe 1 ${h >> 1} ${w * .5 | 0} ${h >> 1} 180`); await sleep(1500); s = await st(); ok('8. gesto de voltar, do lado do ecrã: volta a Hoje', s.tab === 'home' && inFront(), J(s)); await sleep(2600); }
    await back(); s = inFront(); await sleep(2600); ok('8. um voltar em Hoje não fecha a app', s, ''); sh('input keyevent KEYCODE_BACK KEYCODE_BACK'); await sleep(2200); ok('8. dois voltar seguidos em Hoje: sai', !inFront(), resumed().slice(0, 160)); launch(); await sleep(3500); await getPage(); iguais('8. aberta outra vez, com os registos todos', antes, difere(antes, await tudo()));
  });

  await part('9. app fechada e ecrã bloqueado', async () => {
    await front(); await getPage(); await vai('home'); const L = await js(async () => { const r = await enableNativeNotif(); const d = new Date(Date.now() + 4 * 6e4), h = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); d.setSeconds(0, 0); setS({ meds: [...S().meds, { id: 'mprova', name: 'Remédio de prova', dose: '1 gota', everyH: 24, at: h, on: true }] }, true); await scheduleNative(); await lockUpdate(); return { r, on: LS.get('nativeNotif', false), at: +d, h, ids: LS.get('nnIds', []).length }; }); log('lembrete', J(L));
    ok('9. (preparação) lembrete marcado para daqui a 4 minutos, e entregue ao Android', L.on && L.ids > 0 && sh('dumpsys alarm', { timeout: 60000 }).includes(PKG), J(L)); await sleep(1500);
    const foi = await fechaApp(); ok('9. a app ficou mesmo fechada (sem processo)', foi, sh(SDK < 24 ? `ps | grep ${PKG}` : 'pidof ' + PKG) || 'sem processo');
    const C = avisos().find(x => /Chronometer|chronometer/.test(x)) || avisos()[0] || ''; if (SDK < 24) ok('ℹ 9. cronómetro na barra de notificações: não se testa no Android 6, porque é ele que fecha a app (parte 11)', false, '', true); else ok('9. com a app fechada, o cronómetro continua na barra de notificações', /showChronometer=(?:Boolean \()?true|android\.showChronometer=/.test(C), titulo(C) + ' · ' + (/when=\S*/.exec(C) || [''])[0]);
    barraAbre(); await sleep(3000); foto('cronometro-app-fechada-1'); await sleep(20000); foto('cronometro-app-fechada-2'); barraFecha(); await sleep(1000);
    sh('locksettings set-disabled false'); if (SDK < 24) sh('settings put secure lockscreen.disabled 0'); sh('input keyevent KEYCODE_SLEEP'); await sleep(2500); const P = sh('dumpsys power | grep -E "mWakefulness=|Display Power"'); ok('9. (preparação) ecrã apagado', /Asleep|Dozing|OFF/.test(P), P.replace(/\s+/g, ' '));
    let R = '', q = 0; const lim = L.at + 14 * 6e4; while (Date.now() < lim && !R) { await sleep(5000); R = avisos().find(x => /Remédio de prova/.test(x)) || ''; q = Date.now(); }
    ok('9. com a app fechada e o ecrã bloqueado, o lembrete chegou', !!R, R ? `${titulo(R)} · ${Math.round((q - L.at) / 1000)} s depois da hora marcada` : 'não chegou em 14 minutos'); if (R && q - L.at > 120e3) log('ATRASO do lembrete', Math.round((q - L.at) / 1000), 's');
    sh('input keyevent KEYCODE_WAKEUP'); await sleep(2500); const K = sh('dumpsys window | grep -iE "mDreamingLockscreen|isKeyguardShowing|mShowingLockscreen|keyguardShowing|showing=" | head -4').replace(/\s+/g, ' '); foto('ecra-bloqueado'); log('bloqueio', K); ok('ℹ 9. o ecrã de bloqueio estava à frente quando o lembrete chegou', /=true/.test(K), K, true);
    sh('wm dismiss-keyguard'); if (SDK < 24) sh('input keyevent 82'); await sleep(1500); launch(); await sleep(6000); await getPage(); const z = await js(() => { const r = running('feed'), s = running('sleep'); return { peito: r && r.ts, sono: s && s.ts, agora: Date.now(), txt: document.querySelector('#view').textContent.replace(/\s+/g, ' ').slice(0, 200) }; }); foto('cronometro-ao-reabrir');
    ok('9. ao abrir outra vez, os cronómetros continuaram, com a mesma hora de início', z.peito === T0.peito && z.sono === T0.sono, J(z) + ` · peito há ${Math.round((z.agora - z.peito) / 6e4)} min`);
    const d = difere(antes, await tudo()); d.mudou = d.mudou.filter(x => !/^settings:(?:meds|u|meds\+u|u\+meds)$/.test(x)); iguais('9. no fim, todos os registos da 104 lá estão, iguais (nas definições só entrou o remédio de prova)', antes, d);
  });
  // o que a passagem de 29/12 mostrou: areNotificationsEnabled só existe a partir do Android 7. Feito no fim, e de propósito
  if (SDK < 24) await part('11. Android 6: um cronómetro com o aviso ligado', async () => {
    fatalAntes = sh(`logcat -d -s AndroidRuntime:E | grep -A14 "Process: ${PKG}" | head -40`); await front(); await getPage(); const m = await tudo(), viva = () => new RegExp(PKG.replace(/\./g, '\\.') + '$', 'm').test(sh('ps').replace(/\r/g, '')); await js(() => { LS.set('timerNotif', true); setTimeout(() => lockUpdate(), 300); }); await sleep(6000); foto('android6-cronometro'); const c1 = sh('logcat -d -b events | grep am_crash | grep -c ' + PKG), v1 = viva(); sh('am force-stop ' + PKG); await sleep(1000); launch(); await sleep(15000); foto('android6-ao-reabrir'); const c2 = sh('logcat -d -b events | grep am_crash | grep -c ' + PKG);
    ok('11. com o aviso do cronómetro ligado, a app não se fecha', +c1 === 0, `falhas: ${c1} · viva: ${v1}`); ok('11. e volta a abrir com o cronómetro a contar', +c2 === +c1, `falhas ao todo: ${c2}`);
    // uma página vazia, com o mesmo endereço, desliga o aviso: só para poder olhar para os registos
    const d = path.join(OUT, 'vazia', 'web'); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), '<!doctype html><script>localStorage.setItem("bt:timerNotif","false")</script>ok'); servir(path.resolve(d)); sh('am force-stop ' + PKG); await sleep(1000); launch(); await sleep(10000); servir(S108); await restart(); const z = difere(m, await tudo()); iguais('11. depois das falhas, os registos estão todos', m, z);
  });
  return fim(info);
})().catch(e => { ok('a prova correu até ao fim', false, e && e.stack || e); fim({}); });

let fatalAntes = null;
function finish(i) { fim(i); }
function fim(info) {
  const fatal = sh(`logcat -d -s AndroidRuntime:E | grep -A14 "Process: ${PKG}" | head -40`), nativa = sh(`logcat -d -b crash | grep -F -A12 -e ">>> ${PKG} <<<" -e "Cmdline: ${PKG}" | head -40`); const F = fatalAntes === null ? fatal || nativa : fatalAntes; ok('10. nenhuma falha fatal da app durante a prova' + (fatalAntes === null ? '' : ' (antes da parte 11)'), !F, F || 'nenhuma');
  const anr = sh(`logcat -d -s ActivityManager:E | grep -F "ANR in ${PKG}" | head -5`); if (anr) ok('ℹ 10. a app respondeu sempre', false, anr, true);
  const Q = fs.readFileSync(REG, 'utf8').split('\n').filter(Boolean), n = p => Q.filter(x => x.startsWith(p)).length, a = path.basename(path.dirname(S104)) + '/' + path.basename(S104), b = path.basename(path.dirname(S108)) + '/' + path.basename(S108); ok('10. as páginas vieram desta máquina, e não do GitHub Pages', n(a) > 20 && n(b) > 20, `104: ${n(a)} pedidos, 108: ${n(b)} pedidos · 404: ${[...new Set(Q.filter(x => / 404 /.test(x)))].slice(0, 5).join(', ') || 'nenhum'}`);
  const mal = res.filter(r => !r.ok && !r.info), md = [`# Prova da 108 · Android ${info.release || '?'} (API ${info.sdk || '?'})`, '', `- WebView ${(/Chrome\/[\d.]+/.exec(info.ua || '') || ['?'])[0]} · versionCode ${info.vOld} → ${info.vNew}`, `**${res.filter(r => r.ok).length} de ${res.filter(r => !r.info).length + res.filter(r => r.info && r.ok).length}**, ${mal.length} falharam`, '', ...res.map(r => `- ${r.ok ? '✓' : r.info ? 'ℹ' : '✗'} ${r.step} · ${r.detail.replace(/\n/g, ' ')}`)].join('\n');
  fs.writeFileSync(path.join(OUT, 'resultado.md'), md); console.log('\n' + md); if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + '\n'); process.exit(mal.length ? 1 : 0);
}
