'use strict';
/* Microfone: APK (Android simulado com um Capacitor falso), app instalada pelo Chrome e Chrome normal (SpeechRecognition simulado).
   Nenhuma falha pode ser silenciosa. Uso: node tests/assistente/voz.test.js [url] */
const { chromium } = require('playwright'); const { demo } = require('./demo.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
// A fake Android. window.__say: sentences to hear; window.__mode: 'ok' | 'denied' | 'forever' | 'network' | 'silent' | 'lang'.
const ANDROID = (o) => {
  window.__calls = []; window.__say = []; window.__perm = o.perm; window.__mode = 'ok'; const L = {};
  window.androidBridge = { postMessage() { } }; // the WebView's message channel exists even when the bridge script is missing
  const cap = {
    isNativePlatform: () => true, Plugins: {}, PluginHeaders: [{ name: 'Speech', methods: [] }],
    addListener(p, ev, cb) { (L[ev] = L[ev] || []).push(cb); return { remove() { L[ev] = (L[ev] || []).filter(x => x !== cb); } }; },
    nativePromise(p, m, a) {
      window.__calls.push([p, m, a]);
      const fire = (ev, d, ms) => setTimeout(() => (L[ev] || []).forEach(f => f(d || {})), ms);
      if (p !== 'Speech') return Promise.reject(new Error('no plugin'));
      if (m === 'available') return Promise.resolve({ available: true, onDevice: true, permission: window.__perm, rationale: window.__mode === 'denied', sdk: 34, bridgeAtStart: true });
      if (m === 'languages') return Promise.resolve({ known: true, installed: ['pt-PT'], supported: ['pt-PT', 'en-GB', 'fr-FR'], online: [] });
      if (m === 'openSettings' || m === 'downloadOffline' || m === 'stop' || m === 'abort') { if (m === 'stop') { fire('end', {}, 30); } return Promise.resolve({}); }
      if (m === 'start') {
        const mode = window.__mode;
        if (mode === 'denied' || mode === 'forever') { const e = mode === 'forever' ? 'not-allowed-forever' : 'not-allowed'; fire('error', { error: e }, 10); fire('end', {}, 20); return Promise.reject(new Error(e)); }
        if (mode === 'silent') return Promise.resolve({ onDevice: true }); // starts, then nothing ever comes
        fire('ready', {}, 10); fire('level', { level: 0.6 }, 20);
        if (mode === 'network') { fire('error', { error: 'network' }, 40); fire('end', {}, 50); return Promise.resolve({}); }
        if (mode === 'lang') { fire('error', { error: 'language-not-supported' }, 40); fire('end', {}, 50); return Promise.resolve({}); }
        if (mode === 'hold') return Promise.resolve({ onDevice: true }); // listening until stop()
        const t = window.__say.shift() || '';
        fire('partial', { text: t.split(' ')[0] }, 30);
        fire('result', { text: t }, 120); fire('end', {}, 140);
        return Promise.resolve({ onDevice: true });
      }
      return Promise.resolve({});
    }
  };
  if (o.late) setTimeout(() => { window.Capacitor = cap; }, 600); // the bridge arrives after the app's scripts ran
  else if (!o.none) window.Capacitor = cap;
};
// The browser's SpeechRecognition, simulated: window.__bsay and window.__bmode ('ok' | 'not-allowed' | 'network').
const BROWSER = (o) => {
  window.__bsay = []; window.__bmode = 'ok'; window.__bcalls = [];
  if (o.standalone) { const mm = window.matchMedia.bind(window); window.matchMedia = q => /display-mode: standalone/.test(q) ? { matches: true, addEventListener() { }, addListener() { } } : mm(q); }
  window.webkitSpeechRecognition = class { constructor() { this.lang = ''; } start() { window.__bcalls.push(this.lang); const s = this, m = window.__bmode;
    setTimeout(() => s.onstart && s.onstart(), 10);
    if (m !== 'ok') { setTimeout(() => s.onerror && s.onerror({ error: m }), 30); setTimeout(() => s.onend && s.onend(), 40); return; }
    const t = window.__bsay.shift() || ''; const res = (txt, fin) => { const r = [{ transcript: txt }]; r.isFinal = fin; return { results: [r] }; };
    setTimeout(() => s.onresult && s.onresult(res(t.split(' ')[0], false)), 30); setTimeout(() => s.onresult && s.onresult(res(t, true)), 80); setTimeout(() => s.onend && s.onend(), 100); }
    stop() { setTimeout(() => this.onend && this.onend(), 10); } abort() { this.stop(); } };
  window.SpeechRecognition = window.webkitSpeechRecognition; // recent Chrome has both names
};
(async () => {
  const b = await chromium.launch();
  async function page(kind, o, lang) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); p.ctx = ctx; p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(kind === 'apk' ? ANDROID : BROWSER, o || {});
    await p.addInitScript(lang => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', lang); set('hideInstall', true); sessionStorage.setItem('s', 1); }, lang || 'pt');
    await p.goto(url); await p.waitForTimeout(300);
    const dm = demo(122, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    return p;
  }
  const starts = p => p.evaluate(() => (window.__calls || []).filter(c => c[1] === 'start'));
  const toastTxt = p => p.locator('#toast').innerText();
  const mic = async p => { await p.click('#lbar [data-a="lgmic"]'); };

  // ---- APK ----
  // 1. the bridge arrives after the app's scripts (the service worker case): the microphone still works, chosen at the tap
  let p = await page('apk', { perm: 'prompt', late: true });
  await p.waitForTimeout(700);
  await p.evaluate(() => { window.__say = ['fez xixi agora']; }); await mic(p); await p.waitForTimeout(250);
  ok(await p.locator('.micask').count() === 1, 'APK: primeira vez, frase a explicar o microfone');
  await p.click('.micask [data-x="0"]'); await p.waitForTimeout(200);
  ok((await starts(p)).length === 0 && !(await p.evaluate(() => document.querySelector('#toast.on'))), '"Agora não": não liga e não mostra erro');
  await mic(p); await p.waitForTimeout(150); await p.click('.micask [data-x="1"]');
  await p.waitForTimeout(60);
  const live = await p.evaluate(() => ({ rec: document.querySelector('#lbar').classList.contains('rec'), pressed: document.querySelector('#lbar .mic').getAttribute('aria-pressed'), text: document.querySelector('#lgin').value, ph: document.querySelector('#lgin').placeholder, lvl: document.querySelector('#lbar .mic').style.getPropertyValue('--lvl') }));
  ok(live.rec && live.pressed === 'true' && /A ouvir/.test(live.ph), 'enquanto ouve: botão ativo e "A ouvir… toca outra vez para parar": ' + JSON.stringify(live));
  await p.waitForTimeout(400);
  const st = await starts(p); ok(st.length === 1 && st[0][2].lang === 'pt-PT' && st[0][2].partial === true, 'liga com a língua da app e resultados parciais');
  ok(await p.locator('#sheet .lgl').count() === 1, 'barra de baixo: o que foi dito chega ao registo');
  ok(!(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec'))), 'no fim, o botão deixa de pulsar');
  await p.evaluate(() => closeSheet());
  // 2. stop half-way: tap again, no error message
  await p.evaluate(() => { window.__mode = 'hold'; }); await mic(p); await p.waitForTimeout(150); await mic(p); await p.waitForTimeout(250);
  ok((await p.evaluate(() => window.__calls.some(c => c[1] === 'stop'))) && !/Não|Sem/.test(await toastTxt(p).catch(() => '')), 'parar a meio: tocar outra vez para, sem mensagem de erro');
  // 3. logging questions and the assistant by voice
  await p.evaluate(() => { window.__mode = 'ok'; window.__say = ['o bebé acabou de comer', 'mama', 'esquerda', 'quinze minutos']; }); await mic(p); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {});
  ok(r.m === 'breast' && r.lm === 15 && !r.rm, 'perguntas do registo respondidas por voz: ' + JSON.stringify({ m: r.m, lm: r.lm }));
  await p.click('#view [data-a="askopen"]'); await p.waitForTimeout(400);
  await p.evaluate(() => { window.__say = ['quantas fraldas hoje']; }); await p.click('#sheet [data-a="askmic"]'); await p.waitForTimeout(400);
  ok(/Fraldas/.test(await p.locator('#askout').innerText()), 'assistente: pergunta falada respondida');
  await p.evaluate(() => closeSheet());
  // 4. no internet and no offline voice; a language that is not installed
  await p.ctx.setOffline(true); await p.evaluate(() => { window.__mode = 'network'; }); await mic(p); await p.waitForTimeout(300);
  ok(/Sem internet e sem voz offline/.test(await toastTxt(p)), 'sem internet: mensagem clara');
  await p.click('#toast [data-a="micfix"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => window.__calls.some(c => c[1] === 'downloadOffline' && c[2].lang === 'pt-PT')), 'botão "Descarregar voz offline"');
  await p.ctx.setOffline(false); await p.evaluate(() => { window.__mode = 'lang'; }); await mic(p); await p.waitForTimeout(300);
  ok(/não está instalada/.test(await toastTxt(p)), 'língua sem voz instalada: mensagem clara');
  // 5. the watchdog: started but nothing ever comes
  await p.evaluate(() => { window.__mode = 'silent'; MIC_WATCH_MS = 500; }); await mic(p); await p.waitForTimeout(900);
  ok(/não começou a ouvir/.test(await toastTxt(p)), 'nada acontece: avisa ao fim do tempo, nunca em silêncio');
  // 6. the diagnosis
  await p.click('#toast [data-a="micfix"]'); await p.waitForTimeout(500);
  const dg = await p.locator('#sheet').innerText();
  ok(/APK/.test(dg) && /Plugin de voz \(Speech\)\s*sim/.test(dg) && /Voz offline para pt-PT\s*sim/.test(dg) && /Autorização do microfone \(Android\)/.test(dg) && /Últimos eventos/.test(dg) && /no-start/.test(dg), 'diagnóstico: onde, ponte, autorização, voz offline, eventos');
  ok(!p.errs.length, 'APK sem erros: ' + p.errs.join(' | '));
  // 7. permission refused, and refused for good
  p = await page('apk', { perm: 'prompt' }); await p.evaluate(() => { LS.set('micExplained', true); window.__mode = 'denied'; }); await mic(p); await p.waitForTimeout(300);
  ok(/Sem autorização do microfone/.test(await toastTxt(p)) && /Autorizar/.test(await toastTxt(p)), 'autorização recusada: mensagem e botão "Autorizar"');
  await p.evaluate(() => { window.__mode = 'forever'; }); await mic(p); await p.waitForTimeout(300);
  ok(/Abrir definições/.test(await toastTxt(p)), 'recusada para sempre: botão "Abrir definições"');
  await p.click('#toast [data-a="micfix"]'); await p.waitForTimeout(100);
  ok(await p.evaluate(() => window.__calls.some(c => c[1] === 'openSettings')), 'abre as definições da app no Android');
  // 8. permission already given and the app in another language than the phone
  p = await page('apk', { perm: 'granted' }, 'fr'); await p.evaluate(() => { window.__say = ['a fait pipi maintenant']; }); await mic(p); await p.waitForTimeout(400);
  ok(await p.locator('.micask').count() === 0 && (await starts(p))[0][2].lang === 'fr-FR', 'autorização dada: sem explicação; francês na app → fr-FR');
  // 9. the APK without the bridge at all: a clear message, and the diagnosis says why
  p = await page('apk', { perm: 'granted', none: true }); await mic(p); await p.waitForTimeout(200);
  ok(/Reconhecimento de voz indisponível neste telemóvel/.test(await toastTxt(p)), 'APK sem ponte: mensagem clara');
  await p.click('#toast [data-a="micfix"]'); await p.waitForTimeout(400);
  ok(/Plugin de voz \(Speech\)\s*não/.test(await p.locator('#sheet').innerText()), 'diagnóstico mostra a ponte em falta');

  // ---- app installed from Chrome, and Chrome ----
  for (const standalone of [true, false]) {
    const tag = standalone ? 'app pelo Chrome' : 'Chrome';
    p = await page('browser', { standalone });
    await p.evaluate(() => { window.__bsay = ['fez cocó agora']; }); await mic(p); await p.waitForTimeout(40);
    ok(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec')), `${tag}: botão a pulsar enquanto ouve`);
    await p.waitForTimeout(300);
    ok(await p.locator('#sheet .lgl').count() === 1 && (await p.evaluate(() => window.__bcalls[0])) === 'pt-PT', `${tag}: o que foi dito chega ao registo`);
    await p.evaluate(() => closeSheet());
    await p.evaluate(() => { window.__bmode = 'not-allowed'; }); await mic(p); await p.waitForTimeout(200);
    ok(/Sem autorização do microfone/.test(await toastTxt(p)) && /Como autorizar/.test(await toastTxt(p)), `${tag}: autorização recusada com ajuda`);
    await p.click('#toast [data-a="micfix"]'); await p.waitForTimeout(200);
    ok(/Chrome/.test(await p.locator('#sheet').innerText()), `${tag}: explica como autorizar`);
    await p.evaluate(() => closeSheet());
    const dg2 = await p.evaluate(async () => (await micDiagData()).map(x => x.join(': ')).join('\n'));
    ok(new RegExp(standalone ? 'App instalada pelo Chrome' : 'Navegador').test(dg2) && /Reconhecimento de voz do navegador: sim/.test(dg2), `${tag}: diagnóstico certo`);
    ok(!p.errs.length, `${tag} sem erros: ` + p.errs.join(' | '));
  }
  // a browser without speech recognition: says so
  const ctx = await b.newContext(), q = await ctx.newPage(); await q.addInitScript(() => { for (const k of ['webkitSpeechRecognition', 'SpeechRecognition']) Object.defineProperty(window, k, { value: undefined, configurable: true }); });
  await q.addInitScript(() => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); localStorage.setItem('bt:lang', '"pt"'); sessionStorage.setItem('s', 1); });
  await q.goto(url); await q.waitForTimeout(300); await q.click('#lbar [data-a="lgmic"]'); await q.waitForTimeout(200);
  ok(/não tem reconhecimento de voz/.test(await q.locator('#toast').innerText()), 'navegador sem voz: mensagem clara');
  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); process.exit(fails ? 1 : 0);
})();
