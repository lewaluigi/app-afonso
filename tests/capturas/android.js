'use strict';
/* Capturas no emulador, com o APK já feito e ainda por publicar: a notificação com o cronómetro e o widget com o microfone.
   1. instala o APK publicado e começa um peito e um sono na página publicada; 2. instala o APK novo por cima e abre a página desta
   pasta (trocar.js): os cronómetros têm de continuar com a mesma hora de início; 3. notificação; 4. widget no ecrã principal, posto à mão,
   como uma pessoa; 5. toque no microfone do widget. Só dados inventados. Não decide publicação nenhuma: quem decide é tests/emulador.
   Uso: node tests/capturas/android.js <apk publicado> <apk novo> <pasta de saída> */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), { trocar } = require('./trocar.js'), { pagina } = require('../emulador/pagina.js');
const [OLD, NEW, OUT] = process.argv.slice(2), PKG = 'pt.afonso.tracker.beta', WEB = path.join(__dirname, '../../web-beta'), J = JSON.stringify; fs.mkdirSync(OUT, { recursive: true });
const adb = (a, o = {}) => execFileSync('adb', a, { encoding: o.bin ? 'buffer' : 'utf8', timeout: o.t || 60000, maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
const sh = c => { try { return adb(['shell', c]).trim(); } catch (e) { return 'ERRO ' + String(e.stderr || e.message).slice(0, 200); } }, espera = ms => new Promise(r => setTimeout(r, ms));
let n = 0, mau = 0, device, page; const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a), ok = (m, c, d) => { if (!c) mau++; log(c ? '✓' : '✗', m, d === undefined ? '' : '· ' + (typeof d === 'string' ? d : J(d)).slice(0, 500)); return c; };
// a captura fica no artefacto e, mais pequena, no registo, às fatias (nem sempre se consegue ir buscar o artefacto)
const foto = nome => { const f = path.join(OUT, String(++n).padStart(2, '0') + '-' + nome + '.png'); fs.writeFileSync(f, adb(['exec-out', 'screencap', '-p'], { bin: true })); const b = execFileSync('convert', [f, '-resize', '720x', '-quality', '82', 'jpg:-'], { maxBuffer: 8 << 20 }).toString('base64'); for (let i = 0; i * 3000 < b.length; i++) console.log(`FOTO ${path.basename(f, '.png')} ${i} ${b.slice(i * 3000, (i + 1) * 3000)}`); return f; };
const nos = nome => { let x = ''; for (let i = 0; i < 4 && !/<hierarchy/.test(x); i++) { sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml'); x = sh('cat /sdcard/ui.xml'); } if (nome) fs.writeFileSync(path.join(OUT, String(n).padStart(2, '0') + '-' + nome + '.xml'), x);
  return [...x.matchAll(/<node ([^>]*?)\/?>/g)].map(m => { const a = {}; m[1].replace(/([\w-]+)="([^"]*)"/g, (_, k, v) => { a[k] = v.replace(/&amp;/g, '&').replace(/&#10;/g, ' '); }); const b = /\[(\d+),(\d+)\]\[(\d+),(\d+)\]/.exec(a.bounds || '') || []; return { t: a.text || '', d: a['content-desc'] || '', id: a['resource-id'] || '', c: a.class || '', x: (+b[1] + +b[3]) >> 1, y: (+b[2] + +b[4]) >> 1, h: b[4] - b[2] }; }); };
const diz = N => N.map(e => e.t || e.d).filter(Boolean).slice(0, 60).join(' | '), acha = (N, re) => N.find(e => re.test(e.t) || re.test(e.d)), toca = e => sh(`input tap ${e.x} ${e.y}`), longo = (x, y) => sh(`input swipe ${x} ${y} ${x} ${y} 1200`);
const abre = () => sh(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`), casa = async () => { sh('cmd statusbar collapse'); sh('input keyevent KEYCODE_HOME'); await espera(2000); };
async function liga() {
  for (let i = 0; i < 25; i++) try { if (!device) { [device] = await require('playwright')._android.devices(); device.setDefaultTimeout(30000); } const p = await (await device.webView({ pkg: PKG }, { timeout: 15000 })).page(); await p.waitForFunction(() => document.readyState === 'complete' && typeof render === 'function' && typeof recs !== 'undefined', null, { timeout: 30000 }); return page = p; } catch (e) { log('à espera da página:', String(e.message).split('\n')[0].slice(0, 120)); try { await device.close(); } catch (x) { } device = null; await espera(3000); }
  throw new Error('a página não ficou pronta');
}
const conta = () => page.evaluate(() => ({ v: APP_VER, peito: (running('feed') || {}).ts, idp: (running('feed') || {}).id, sono: (running('sleep') || {}).ts, ids: (running('sleep') || {}).id, n: recs.size }));
const cartao = () => { const t = sh('dumpsys notification --noredact'), i = t.indexOf('pkg=' + PKG); return i < 0 ? '' : t.slice(i, i + 5000); };

(async () => {
  log(adb(['install', '-r', OLD], { t: 240000 }).trim()); for (const p of ['POST_NOTIFICATIONS', 'RECORD_AUDIO']) sh(`pm grant ${PKG} android.permission.${p}`); sh('settings put system screen_off_timeout 1800000'); sh('svc power stayon true');
  abre(); await espera(9000); await liga();
  await page.evaluate(() => localStorage.setItem('btbp:lang', '"pt"')); await page.reload(); await liga(); // (o emulador está em inglês)
  await page.evaluate(() => { LS.set('ver', 9999); LS.set('hideInstall', true); LS.set('micExplained', true); LS.set('timerNotif', true); me = 'Mãe'; LS.set('me', me); const t = Date.now(); setS({ name: 'Bebé', dob: '2026-10-05' }, true);
    for (let i = 1; i < 9; i++) { put(ev('feed', { m: 'bottle', ml: 90, milk: 'formula', ts: t - i * 3 * 36e5 }), true); put(ev('nappy', { w: 1, ts: t - i * 2 * 36e5 }), true); }
    put(ev('sleep', { type: 'nap', ts: t - 34 * 6e4 }), true); put(ev('feed', { m: 'breast', ts: t - 12 * 6e4, segs: [{ s: 'L', a: t - 12 * 6e4 }] }), true); closeSheet(); render(true); });
  await espera(1500); const antes = await conta(); ok('na página publicada: um peito e um sono a contar', antes.peito && antes.sono, antes); foto('publicada-a-contar');

  await device.close(); device = null; log(adb(['install', '-r', NEW], { t: 240000 }).trim()); log(sh(`dumpsys package ${PKG} | grep -E "versionCode|versionName"`)); abre(); await espera(7000); await liga(); await trocar(page, WEB); await espera(2500);
  const depois = await conta(); ok('atualização direta, no Android: a página é a deste ramo, ficheiro a ficheiro', await pagina(page, WEB) === 'igual', [antes.v, depois.v]);
  ok('atualização direta, no Android: o peito e o sono continuam, com a mesma hora de início, e nenhum registo se perde', depois.peito === antes.peito && depois.idp === antes.idp && depois.sono === antes.sono && depois.ids === antes.ids && depois.n === antes.n, [antes, depois]);
  await page.evaluate(() => { tab = 'home'; closeSheet(); render(true); return lockUpdate(); }); await espera(1500); foto('107-hoje');

  await casa(); const c = cartao(); ok('a notificação do cronómetro está no Android', /android\.title=/.test(c), (c.match(/android\.(?:title|text)=[^\n]*/g) || []).join(' · '));
  sh('cmd statusbar expand-notifications'); await espera(3000); foto('notificacao');
  const T = await page.evaluate(() => lockSpec().cards.c0.title); try { const i = await device.info({ text: T }), y = Math.round(i.bounds.y + i.bounds.height / 2), x = Math.round(i.bounds.x + i.bounds.width / 2); sh(`input swipe ${x} ${y} ${x} ${y + 600} 400`); await espera(1500); } catch (e) { log('cartão não encontrado para abrir:', String(e.message).split('\n')[0]); }
  foto('notificacao-aberta'); for (const k of ['com.microsoft.playwright.androiddriver', 'com.microsoft.playwright.androiddriver.test']) sh('am force-stop ' + k);

  // o widget, posto como uma pessoa o põe: dedo no ecrã principal, Widgets, a app, o widget, adicionar
  await casa(); const [w, h] = (/(\d+)x(\d+)/.exec(sh('wm size')) || [0, 1080, 2400]).slice(1).map(Number); let N, e, posto = () => /WidgetProvider/.test(sh('dumpsys appwidget').split(/\nWidgets:/)[1] || '');
  for (const y of [.42, .55, .3]) { longo(w >> 1, Math.round(h * y)); await espera(1800); N = nos('menu'); e = acha(N, /^widgets$/i); if (e) break; log('sem menu:', diz(N)); await casa(); }
  if (ok('o ecrã principal abre o menu dos widgets', !!e, diz(N))) {
    toca(e); await espera(3500); foto('lista-de-widgets');
    for (let i = 0; i < 25; i++) { N = nos(i ? '' : 'widgets'); e = acha(N, /^Beb[eé] \(testes\)/i); if (e) break; sh(`input swipe ${w >> 1} ${Math.round(h * .8)} ${w >> 1} ${Math.round(h * .45)} 500`); await espera(900); }
    if (ok('a app está na lista de widgets', !!e, diz(N))) {
      toca(e); await espera(2500); N = nos('widgets-da-app'); foto('widget-na-lista'); e = acha(N, /Registo r[aá]pido/i);
      if (!e) { sh(`input swipe ${w >> 1} ${Math.round(h * .8)} ${w >> 1} ${Math.round(h * .5)} 500`); await espera(1200); N = nos('widgets-da-app-2'); e = acha(N, /Registo r[aá]pido/i); }
      if (ok('o widget «Registo rápido» aparece', !!e, diz(N))) {
        const alvo = N.filter(z => /WidgetCell|widget_preview/i.test(z.c + z.id)).find(z => Math.abs(z.y - e.y) < 500) || { x: e.x, y: e.y - 150 }; toca(alvo); await espera(1500); N = nos('adicionar'); const a = acha(N, /^\+? ?add( widget)?$|^adicionar/i); if (a) { toca(a); await espera(2500); }
        if (!posto()) { log('sem botão para adicionar, arrasta-se:', diz(N)); sh(`input draganddrop ${alvo.x} ${alvo.y} ${w >> 1} ${Math.round(h * .4)} 3000`); await espera(3000); }
      }
    }
  }
  ok('o widget está no ecrã principal', posto(), (sh('dumpsys appwidget').match(/provider=[^\n]*afonso[^\n]*/g) || []).join(' ').slice(0, 300)); await casa(); foto('widget');
  N = nos('ecra-principal'); const B = ['Xixi', 'Cocó', 'Biberão', 'Sono', 'Falar'].map(t => [t, !!acha(N, new RegExp('^' + t + '$'))]); ok('o widget tem os quatro botões e o microfone', B.every(x => x[1]), B);
  e = acha(N, /^Falar$/); if (e) {
    // quando aparece cada parte, contado desde o pedido da página: o cabeçalho, o Hoje e a folha «A ouvir»
    await page.addInitScript(() => { const T = window.__quando = {}, q = { cabecalho: () => (document.querySelector('#hdr') || {}).textContent.trim(), hoje: () => document.querySelector('#view .hj'), folha: () => document.body.classList.contains('open') && document.querySelector('#cvtext') && document.querySelector('#cvtext').getBoundingClientRect().top < innerHeight }, f = () => { for (const k in q) try { if (!T[k] && q[k]()) T[k] = Math.round(performance.now()); } catch (e) { } requestAnimationFrame(f); }; f(); });
    toca(e); for (const s of [2, 4, 7, 11]) { await espera(1500); foto(`microfone-do-widget-${s}s`); }
    const r = await page.evaluate(() => { const s = document.querySelector('#sheet').getBoundingClientRect(); return { v: APP_VER, a: typeof cvRun !== 'undefined' && !!cvRun, quando: window.__quando, folha: [Math.round(s.top), innerHeight, document.querySelector('#sheet').innerText.slice(0, 120)], hoje: document.querySelector('#view').children.length, pedidos: performance.getEntriesByType('resource').length, carregou: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd) }; }).catch(x => ({ erro: String(x.message).slice(0, 200) }));
    ok('tocar no microfone abre a app já a ouvir, com a folha à vista', sh('dumpsys activity activities | grep -E "ResumedActivity" | head -2').includes(PKG) && r.a && r.folha[0] < r.folha[1] && r.hoje > 0, r); }
  log(mau ? `${mau} por fazer ou a falhar` : 'tudo feito'); process.exit(mau ? 1 : 0);
})().catch(e => { log('✗ parou:', e && e.stack || e); try { foto('onde-parou'); } catch (x) { } process.exit(1); });
