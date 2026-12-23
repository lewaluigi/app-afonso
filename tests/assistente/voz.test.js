'use strict';
/* Microfone: APK (Android simulado com um Capacitor falso), app instalada pelo Chrome e Chrome normal (SpeechRecognition simulado).
   Nenhuma falha pode ser silenciosa. Uso: node tests/assistente/voz.test.js [url] */
const { chromium } = require('playwright'); const { demo } = require('./demo.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
// A fake Android. window.__say: sentences to hear; window.__mode: 'ok' | 'denied' | 'forever' | 'network' | 'silent'
// (nothing ever comes) | 'quiet' (listening, no sound) | 'stuck' (nothing, and does not end even when cancelled) | 'hold'.
// window.__inst / window.__supp: offline voices installed / that can be downloaded. window.__dl: 'never' | 'ok' | 'unsupported'.
// A start with engine "device" in a language that is not installed fails as on a real phone (language not supported).
const ANDROID = (o) => {
  window.__calls = []; window.__say = []; window.__perm = o.perm; window.__mode = 'ok'; window.__inst = ['pt-PT']; window.__supp = ['pt-PT', 'pt-BR', 'en-US', 'fr-FR']; window.__dl = 'never'; const L = {};
  window.androidBridge = { postMessage() { } }; // the WebView's message channel exists even when the bridge script is missing
  const cap = {
    isNativePlatform: () => true, Plugins: {}, PluginHeaders: [{ name: 'Speech', methods: [] }],
    addListener(p, ev, cb) { (L[ev] = L[ev] || []).push(cb); return { remove() { L[ev] = (L[ev] || []).filter(x => x !== cb); } }; },
    nativePromise(p, m, a) {
      window.__calls.push([p, m, a]);
      const fire = (ev, d, ms) => setTimeout(() => (L[ev] || []).forEach(f => f(d || {})), ms);
      if (p !== 'Speech') return Promise.reject(new Error('no plugin'));
      if (m === 'available') return Promise.resolve({ available: true, onDevice: true, permission: window.__perm, rationale: window.__mode === 'denied', sdk: 34, bridgeAtStart: true });
      if (m === 'languages') return Promise.resolve({ known: true, installed: window.__inst.slice(), supported: window.__supp.slice(), pending: [], online: [] });
      if (m === 'downloadOffline') {
        if (window.__dl === 'unsupported') return Promise.reject(new Error('unsupported'));
        if (window.__dl === 'ok') { fire('download', { state: 'progress', pct: 40 }, 50); setTimeout(() => window.__inst.push(a.lang), 140); fire('download', { state: 'success', pct: 100 }, 150); }
        return Promise.resolve({ events: true }); // 'never': accepted, then nothing ever comes
      }
      if (m === 'abort') { if (window.__mode !== 'stuck') fire('end', {}, 20); return Promise.resolve({}); }
      if (m === 'openSettings' || m === 'stop') { if (m === 'stop') { fire('end', {}, 30); } return Promise.resolve({}); }
      if (m === 'start') {
        const mode = window.__mode;
        if (mode === 'denied' || mode === 'forever') { const e = mode === 'forever' ? 'not-allowed-forever' : 'not-allowed'; fire('error', { error: e }, 10); fire('end', {}, 20); return Promise.reject(new Error(e)); }
        if (mode === 'silent' || mode === 'stuck') return Promise.resolve({ onDevice: true }); // starts, then nothing ever comes
        if (a.engine === 'device' && !window.__inst.includes(a.lang)) { fire('error', { error: 'language-not-supported' }, 30); fire('end', {}, 40); return Promise.resolve({ onDevice: true }); }
        fire('ready', {}, 10); fire('level', { level: 0.6 }, 20);
        if (mode === 'quiet') return Promise.resolve({}); // listening, but no sound, result or error ever
        fire('speech', {}, 25);
        if (mode === 'network') { fire('error', { error: 'network' }, 40); fire('end', {}, 50); return Promise.resolve({}); }
        if (mode === 'lang') { fire('error', { error: 'language-not-supported' }, 40); fire('end', {}, 50); return Promise.resolve({}); }
        if (mode === 'hold') return Promise.resolve({ onDevice: true }); // listening until stop()
        // continuous recording: every sentence is one session of Android's recogniser, then a restart; listening
        // goes on until stop(). An item { text, final: false } is a session that ends with only its partial result.
        if (a.cont) { let t = 30, seg = 0; for (const it of window.__say.splice(0)) { const o = typeof it === 'string' ? { text: it } : it, w = o.text.split(' '); for (let k = 1; k <= w.length; k++) fire('partial', { text: w.slice(0, k).join(' ') }, t += 4); if (o.final !== false) fire('result', { text: o.text, seg }, t += 8); fire('restart', { seg, ms: 1200, err: o.final === false ? 'no-speech' : '' }, t += 8); seg++; } return Promise.resolve({ onDevice: true }); }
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
    if (s.continuous && !window.__bsay.length) return; // continuous: listening, nothing more said, until stop()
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
  // the microphone of the bottom bar opens the continuous recording (conversa.js): one tap, talk, "Parar e perceber"
  const tap = async p => { if (await p.locator('#lbar [data-a="lgmic"]').isVisible()) await p.click('#lbar [data-a="lgmic"]'); else await p.evaluate(() => EXTRA_ACTIONS.lgmic()); };
  const stop = p => p.evaluate(() => { if (cvRun && !cvRun.mode) EXTRA_ACTIONS.cvstop(); });
  const mic = async (p, ms = 350) => { await tap(p); if (ms) { await p.waitForTimeout(ms); await stop(p); } };

  // ---- APK ----
  // 1. the bridge arrives after the app's scripts (the service worker case): the microphone still works, chosen at the tap
  let p = await page('apk', { perm: 'prompt', late: true });
  await p.waitForTimeout(700);
  await p.evaluate(() => { window.__say = ['fez xixi agora']; }); await mic(p, 0); await p.waitForTimeout(250);
  ok(await p.locator('.micask').count() === 1, 'APK: primeira vez, frase a explicar o microfone');
  await p.click('.micask [data-x="0"]'); await p.waitForTimeout(200);
  ok((await starts(p)).length === 0 && !(await p.evaluate(() => document.querySelector('#toast.on'))), '"Agora não": não liga e não mostra erro');
  await mic(p, 0); await p.waitForTimeout(150); await p.click('.micask [data-x="1"]');
  await p.waitForTimeout(60);
  const live = await p.evaluate(() => ({ rec: document.querySelector('#lbar').classList.contains('rec'), pressed: document.querySelector('#lbar .mic').getAttribute('aria-pressed'), sheet: !!document.querySelector('#sheet #cvtext'), stop: !!document.querySelector('#sheet [data-a="cvstop"]'), cancel: !!document.querySelector('#sheet [data-a="cvcancel"]') }));
  ok(live.rec && live.pressed === 'true' && live.sheet && live.stop && live.cancel, 'enquanto ouve: folha com o texto, "Parar e perceber" e "Cancelar": ' + JSON.stringify(live));
  await p.waitForTimeout(300);
  ok(/fez xixi agora/.test(await p.locator('#cvtext').innerText()), 'o texto aparece enquanto fala');
  await stop(p); await p.waitForTimeout(300);
  const st = await starts(p); ok(st.length === 1 && st[0][2].lang === 'pt-PT' && st[0][2].partial === true, 'liga com a língua da app e resultados parciais');
  ok(await p.locator('#sheet .lgl').count() === 1, 'barra de baixo: o que foi dito chega ao registo');
  ok(!(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec'))), 'no fim, o botão deixa de pulsar');
  await p.evaluate(() => closeSheet());
  // 2. stop half-way: tap again, no error message
  await p.evaluate(() => { window.__mode = 'hold'; }); await mic(p, 0); await p.waitForTimeout(150); await mic(p, 0); await p.waitForTimeout(250);
  ok((await p.evaluate(() => window.__calls.some(c => c[1] === 'stop'))) && !/Sem|parou|começou|ligar/.test(await toastTxt(p).catch(() => '')), 'parar a meio: tocar outra vez para, sem mensagem de erro');
  // 3. logging questions and the assistant by voice
  await p.evaluate(() => { closeSheet(); window.__mode = 'ok'; window.__say = ['o bebé acabou de comer']; }); await tap(p); await p.waitForTimeout(300);
  await stop(p); await p.waitForTimeout(1500);
  // the continuous recording asks on the confirmation sheet itself (at most 3 questions), answered with a tap
  for (const [f, v] of [['type', 'breast'], ['side', 'L'], ['min', '15']]) await p.evaluate(([f, v]) => { const b = [...document.querySelectorAll('#sheet [data-a="lgtq"]')].find(x => x.dataset.v.split('|')[0].split(':')[1] === f && x.dataset.v.endsWith('|' + v)); if (b) b.click(); }, [f, v]);
  await p.waitForTimeout(300);
  ok(await p.locator('#sheet [data-a="lgsave"]').count() === 1, 'depois das respostas, a confirmação (nada guardado sem tocar em Guardar)');
  await p.click('#sheet [data-a="lgsave"]').catch(() => { }); await p.waitForTimeout(300);
  const r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {});
  ok(r.m === 'breast' && r.lm === 15 && !r.rm, 'perguntas do registo respondidas na confirmação: ' + JSON.stringify({ m: r.m, lm: r.lm }));
  await p.click('#view [data-a="askopen"]'); await p.waitForTimeout(400);
  await p.evaluate(() => { window.__say = ['quantas fraldas hoje']; }); await p.click('#sheet [data-a="askmic"]'); await p.waitForTimeout(400);
  ok(/Fraldas/.test(await p.locator('#askout').innerText()), 'assistente: pergunta falada respondida');
  await p.evaluate(() => closeSheet());
  // 4. engines. With internet: always the normal recognizer in the app's language, even with no offline voice at all
  //    (the Pixel case: pt-PT has no offline model). Never a download.
  const lastStart = async p => (await starts(p)).slice(-1)[0][2];
  await p.evaluate(() => { window.__inst = []; window.__say = ['fez xixi agora']; }); await mic(p); await p.waitForTimeout(400);
  let s4 = await lastStart(p);
  ok(s4.engine === 'system' && s4.lang === 'pt-PT' && await p.locator('#sheet .lgl').count() === 1, 'com internet e sem voz offline: funciona logo, reconhecimento normal em pt-PT: ' + JSON.stringify(s4));
  ok(!(await p.evaluate(() => window.__calls.some(c => c[1] === 'downloadOffline'))) && !/Descarregar/.test(await toastTxt(p).catch(() => '')), 'com internet: nunca pede para descarregar');
  await p.evaluate(() => closeSheet());
  //    Without internet, the voice of the app's language when it is installed
  await p.ctx.setOffline(true); await p.evaluate(() => { window.__inst = ['pt-PT', 'en-US']; window.__say = ['fez cocó agora']; }); await mic(p); await p.waitForTimeout(400);
  s4 = await lastStart(p);
  ok(s4.engine === 'device' && s4.lang === 'pt-PT' && await p.locator('#sheet .lgl').count() === 1, 'sem internet com voz pt-PT: no telemóvel, em pt-PT');
  await p.evaluate(() => closeSheet());
  //    ... otherwise another variant of the same language, said once, small
  await p.evaluate(() => { window.__inst = ['pt-BR', 'en-US']; window.__say = ['fez xixi agora']; }); await mic(p); await p.waitForTimeout(150);
  const small = await p.evaluate(() => { const e = document.querySelector('#micsmall'); return e && !e.hidden ? e.textContent : ''; });
  await p.waitForTimeout(300); s4 = await lastStart(p);
  ok(s4.engine === 'device' && s4.lang === 'pt-BR' && await p.locator('#sheet .lgl').count() === 1, 'sem internet sem pt-PT: usa a variante pt-BR e funciona');
  ok(/Sem internet: a usar a voz Português \(Brasil\)/.test(small), 'avisa em pequeno que usa a variante: "' + small + '"');
  await p.evaluate(() => { closeSheet(); document.querySelector('#micsmall').hidden = true; window.__say = ['fez xixi agora']; }); await mic(p); await p.waitForTimeout(400);
  ok(await p.evaluate(() => document.querySelector('#micsmall').hidden), 'o aviso da variante só aparece uma vez');
  await p.evaluate(() => closeSheet());
  //    ... and with no variant at all, a clear message, no download button, nothing started
  const n0 = (await starts(p)).length;
  await p.evaluate(() => { window.__inst = ['en-US']; }); await mic(p); await p.waitForTimeout(300);
  const t4 = await toastTxt(p);
  ok(/Sem internet, o reconhecimento de voz não funciona neste telemóvel\. Usa o microfone do teclado\./.test(t4) && await p.locator('#toast [data-a="micfix"]').count() === 0, 'sem internet e sem variante: mensagem clara, sem botão: "' + t4 + '"');
  ok((await starts(p)).length === n0 && !(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec'))), 'sem internet e sem variante: não liga e o botão não fica preso');
  //    Android 12 (no list of voices) without internet: tries on the phone; a language error becomes the same message
  await p.evaluate(() => { window.__noList = true; }); await p.evaluate(() => { const C = window.Capacitor, np = C.nativePromise; C.nativePromise = (pl, m, a) => m === 'languages' && window.__noList ? Promise.resolve({ known: false }) : np(pl, m, a); });
  await mic(p); await p.waitForTimeout(300);
  ok((await lastStart(p)).engine === 'device' && /Usa o microfone do teclado/.test(await toastTxt(p)), 'sem lista de vozes: tenta no telemóvel e explica quando não dá');
  await p.evaluate(() => { window.__noList = false; }); await p.ctx.setOffline(false);
  // 5. nothing can stay stuck: 12 seconds without a start of sound, a result or an error
  ok(await p.evaluate(() => MIC_WATCH_MS) === 12000, 'limite de 12 segundos');
  await p.evaluate(() => { window.__mode = 'silent'; MIC_WATCH_MS = 500; }); await mic(p, 0); await p.waitForTimeout(900);
  ok(/não começou a ouvir/.test(await toastTxt(p)), 'não começa: avisa ao fim do tempo, nunca em silêncio');
  await p.evaluate(() => { window.__mode = 'quiet'; }); await mic(p, 0); await p.waitForTimeout(900);
  ok(await p.evaluate(() => !!cvRun && !!micCur), 'gravação contínua: o silêncio não para a gravação');
  await stop(p); await p.waitForTimeout(300);
  ok(/Não ouvi nada/.test(await toastTxt(p)) && !(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec'))), 'a ouvir sem som e parar: diz "Não ouvi nada"');
  await p.evaluate(() => { window.__mode = 'stuck'; }); await mic(p, 0); await p.waitForTimeout(2300);
  ok(!(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec') || !!micCur)) && /não começou a ouvir/.test(await toastTxt(p)), 'o Android não responde nem ao cancelar: o botão é libertado na mesma');
  await p.evaluate(() => { window.__mode = 'silent'; window.__inst = ['pt-PT']; }); await mic(p, 0); await p.waitForTimeout(900);
  // 6. the diagnosis
  await p.click('#toast [data-a="micfix"]'); await p.waitForTimeout(500);
  const dg = await p.locator('#sheet').innerText();
  ok(/APK/.test(dg) && /Plugin de voz \(Speech\)\s*sim/.test(dg) && /Voz offline da língua da voz\s*sim/.test(dg) && /Autorização do microfone \(Android\)/.test(dg) && /Últimos eventos/.test(dg) && /no-start/.test(dg), 'diagnóstico: onde, ponte, autorização, voz offline, eventos');
  ok(/Último motor usado\s*Normal \(sistema\) · pt-PT · Com internet: reconhecimento normal do sistema/.test(dg), 'diagnóstico: motor usado e porquê');
  const evs = await p.evaluate(() => LS.get('micLog', []).filter(e => e.ev === 'engine').map(e => e.d));
  ok(evs.length >= 1 && evs.some(x => /^Normal \(sistema\)/.test(x)), 'eventos: o motor de cada tentativa: ' + evs.slice(-3).join(' | '));
  // 6b. the offline voice is optional, only in the diagnosis, with its real state and at most 2 minutes
  ok(await p.evaluate(() => MIC_DL_MS) === 120000 && await p.locator('#sheet [data-a="micdl"]').count() === 1, 'diagnóstico: transferência opcional, limite de 2 minutos');
  await p.evaluate(() => { window.__inst = []; window.__dl = 'never'; MIC_DL_MS = 700; }); await p.click('#sheet [data-a="micdl"]'); await p.waitForTimeout(200);
  ok(/A descarregar a voz offline de pt-PT/.test(await p.locator('#micdl').innerText()), 'a descarregar: estado visível');
  await p.waitForTimeout(800);
  ok(/Não foi possível descarregar em 2 minutos/.test(await p.locator('#micdl').innerText()), 'transferência que nunca acaba: para no limite e diz que não foi possível');
  await p.evaluate(() => { window.__mode = 'ok'; window.__say = ['fez xixi agora']; closeSheet(); }); await mic(p); await p.waitForTimeout(400);
  ok(await p.locator('#sheet .lgl').count() === 1, 'a transferência nunca bloqueia o microfone');
  await p.evaluate(() => { closeSheet(); window.__dl = 'ok'; }); await p.evaluate(() => micDiag()); await p.waitForTimeout(300); await p.click('#sheet [data-a="micdl"]'); await p.waitForTimeout(400);
  ok(/Voz offline de pt-PT instalada/.test(await p.locator('#micdl').innerText()), 'transferência concluída: estado real');
  await p.evaluate(() => { window.__supp = ['en-US']; window.__inst = []; }); await p.click('#sheet [data-a="micdl"]'); await p.waitForTimeout(200);
  ok(/Não disponível para esta língua/.test(await p.locator('#micdl').innerText()), 'língua sem voz offline: "não disponível para esta língua"');
  await p.evaluate(() => { window.__supp = ['pt-PT']; window.__dl = 'unsupported'; }); await p.click('#sheet [data-a="micdl"]'); await p.waitForTimeout(200);
  ok(/Não disponível para esta língua/.test(await p.locator('#micdl').innerText()), 'Android sem transferência: "não disponível"');
  await p.evaluate(() => { LS.set('micDl', { s: 'downloading', lang: 'pt-PT', t: Date.now() - 3 * 60000 }); MIC_DL_MS = 120000; micDlShow(); });
  ok(/Não foi possível descarregar em 2 minutos/.test(await p.locator('#micdl').innerText()), 'uma transferência antiga ainda "a descarregar" aparece como falhada');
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
    await p.evaluate(() => { window.__bsay = ['fez cocó agora']; }); await mic(p, 0); await p.waitForTimeout(40);
    ok(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec')), `${tag}: botão a pulsar enquanto ouve`);
    await p.waitForTimeout(300); await stop(p); await p.waitForTimeout(200);
    ok(await p.locator('#sheet .lgl').count() === 1 && (await p.evaluate(() => window.__bcalls[0])) === 'pt-PT', `${tag}: o que foi dito chega ao registo`);
    await p.evaluate(() => closeSheet());
    await p.evaluate(() => { window.__bmode = 'not-allowed'; }); await mic(p);
    await p.waitForFunction(() => /Como autorizar/.test(document.querySelector('#toast').innerText), null, { polling: 100, timeout: 15000 }).catch(() => { });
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
  const qe = []; q.on('pageerror', e => qe.push(e.message)); q.on('framenavigated', f => qe.push('página: ' + f.url())); // (falhou uma vez no GitHub, 51206999254: enquanto o browser não desenha, a mensagem já escrita conta como invisível; por isso espera até 15 s)
  await q.goto(url); await q.waitForTimeout(300); await q.click('#lbar [data-a="lgmic"]');
  await q.waitForFunction(() => /não tem reconhecimento de voz/.test(document.querySelector('#toast').innerText), null, { polling: 100, timeout: 15000 }).catch(() => { });
  const qm = await q.locator('#toast').innerText(); if (!/não tem reconhecimento de voz/.test(qm)) console.log('✗ estado: ' + JSON.stringify(await q.evaluate(() => { const t = document.querySelector('#toast'); return { toast: t.outerHTML, lingua: LANG, me, micLog: LS.get('micLog', []), folha: document.body.className + ' ' + document.querySelector('#sheet').innerText.slice(0, 200), barra: document.querySelector('#lbar').outerHTML.slice(0, 400), t: performance.now() }; }).catch(e => e.message)) + ' ' + JSON.stringify(qe));
  ok(/não tem reconhecimento de voz/.test(qm), 'navegador sem voz: mensagem clara');
  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); process.exit(fails ? 1 : 0);
})();
