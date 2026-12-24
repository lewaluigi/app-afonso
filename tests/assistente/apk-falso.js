'use strict';
/* Um APK de testes simulado, para os testes do Gemini Nano e da voz sem internet (Vosk). Corre dentro da página
   (page.addInitScript(ANDROID_TESTES, opções)), por isso não usa nada de fora.
   - Speech (reconhecimento do Android): window.__mode 'ok' | 'network' | 'quiet' | 'hold' | 'x7' | 'e7'; window.__say: frases a ouvir;
     window.__inst: vozes offline instaladas.
   - Nano: window.__nano = { status, version, delay (ms), mode: 'gold' | 'json' | 'absurd' | 'type' | 'field' | 'error',
     answer (texto fixo) }; em 'gold' a resposta vem de window.__nanoAnswer(texto), se existir. calls: pedidos feitos.
   - VoskSpeech: window.__vosk = { installed, partial, free, wifi, online, dl: 'ok' | 'interrupt' | 'sha' | 'never',
     mode: 'ok' | 'quiet' | 'hold', say: [frases], calls }.
   - AppUpdate (atualizações): window.__upd = { versionCode, sdk, canInstall, wifi, path, pathFrom,
     install: 'silent' | 'confirm' | 'refuse', calls }. 'silent': o Android instala sem pedir (a app reinicia com a
     versão nova: path 'silent-asked'); 'confirm': o Android pede confirmação (path 'confirm'); 'refuse': recusa.
   - BackupFolder (cópias de segurança numa pasta escolhida): window.__bk = { files: { nome: texto }, access, pick:
     'ok' | 'cancelled' | 'no-access', name, calls }. Como o plugin verdadeiro, só lista, lê e apaga ficheiros
     "bebe-copia-*.json"; access false é a pasta sem acesso (permissão retirada ou pasta apagada); readFail: [nomes] faz
     falhar uma vez a leitura desses ficheiros (um erro passageiro da pasta).
   - Invite («Abrir na app», 104): { invite: código } abre a app com esse convite ('' : sem nenhum); window.__invite(código) é o
     mesmo com a app já aberta. Como o plugin verdadeiro, fica só em memória e a página recebe-o uma vez.
   opções: { nano: false } sem o plugin Nano; { vosk: false } sem o VoskSpeech; { upd: true } com o AppUpdate;
   { bk: true } com o BackupFolder. */
const ANDROID_TESTES = (o) => {
  o = o || {};
  window.__calls = []; window.__say = []; window.__perm = 'granted'; window.__mode = 'ok'; window.__inst = ['pt-PT'];
  window.__nano = { status: 'available', version: 'gemini-nano-v2', delay: 200, mode: 'gold', answer: null, calls: [] };
  window.__vosk = { installed: {}, partial: {}, free: 5e9, wifi: true, online: true, dl: 'ok', mode: 'ok', say: [], calls: [], running: null };
  const L = {}, key = (p, ev) => p + ':' + ev;
  window.androidBridge = { postMessage() { } };
  window.__pend = 0; // what the fake phone still has to say: whoever taps "Parar" as a person does waits for it
  const fire = (p, ev, d, ms) => { window.__pend++; setTimeout(() => { window.__pend--; (L[key(p, ev)] || []).forEach(f => f(d || {})); }, ms); };
  const heads = [{ name: 'Speech', methods: [] }];
  if (o.nano !== false) heads.push({ name: 'Nano', methods: [] });
  if (o.vosk !== false) heads.push({ name: 'VoskSpeech', methods: [] });
  if (o.upd) heads.push({ name: 'AppUpdate', methods: [] });
  if (o.bk) heads.push({ name: 'BackupFolder', methods: [] });
  if (o.invite != null) {
    heads.push({ name: 'Invite', methods: [] }); let first = ''; try { first = sessionStorage.getItem('__inv') ? '' : o.invite; sessionStorage.setItem('__inv', '1'); } catch (e) { }
    const I = { code: first }; window.__inviteTake = () => { const c = I.code; I.code = ''; return Promise.resolve(c ? { code: c } : {}); }; window.__invite = c => { I.code = c; fire('Invite', 'invite', {}, 5); };
  }
  window.__bk = { files: {}, access: true, pick: 'ok', name: 'Cópias do bebé', chosen: false, calls: [] };
  const bkOwn = n => typeof n === 'string' && n.startsWith('bebe-copia-') && n.endsWith('.json') && !n.includes('/') && n.length < 120;
  const bk = (m, a) => {
    const B = window.__bk; B.calls.push([m, a && a.name || '']);
    const no = e => Promise.reject(new Error(e));
    if (m === 'pick') { if (B.pick !== 'ok') return no(B.pick); B.chosen = true; B.access = true; return Promise.resolve({ ok: true, name: B.name }); }
    if (m === 'status') return Promise.resolve({ chosen: B.chosen, ok: B.chosen && B.access, name: B.name });
    if (m === 'forget') { B.chosen = false; return Promise.resolve(); }
    if (['write', 'read', 'remove'].includes(m) && !bkOwn(a.name)) return no('bad-name');
    if (!B.chosen) return no('no-folder');
    if (!B.access) return no('no-access');
    if (m === 'write') { B.files[a.name] = a.data; return Promise.resolve({ ok: true }); }
    if (m === 'list') return Promise.resolve({ files: Object.keys(B.files).filter(bkOwn).map(n => ({ name: n, size: B.files[n].length, modified: 0 })) });
    if (m === 'read') { if (B.readFail && B.readFail.includes(a.name)) { B.readFail = B.readFail.filter(x => x !== a.name); return no('io'); } return a.name in B.files ? Promise.resolve({ data: B.files[a.name] }) : no('not-found'); }
    if (m === 'remove') { delete B.files[a.name]; return Promise.resolve(); }
    return Promise.resolve({});
  };
  // AppUpdate keeps its state across reloads like the real SharedPreferences (sessionStorage stands in for them)
  const U0 = { versionCode: 120, sdk: 34, canInstall: true, wifi: true, path: '', pathFrom: 0, install: 'confirm', calls: [] };
  try { window.__upd = Object.assign(U0, JSON.parse(sessionStorage.getItem('__upd') || '{}')); } catch (e) { window.__upd = U0; }
  const usave = () => sessionStorage.setItem('__upd', JSON.stringify(window.__upd));
  const upd = (m, a) => {
    const U = window.__upd; U.calls.push([m, a]); usave();
    if (m === 'info') return Promise.resolve({ versionCode: U.versionCode, versionName: '1.' + U.versionCode, packageName: 'pt.afonso.tracker', canInstall: U.canInstall, sdk: U.sdk, wifi: U.wifi, path: U.path, pathFrom: U.pathFrom, pathAt: 0 });
    if (m === 'clearPath') { U.path = ''; U.pathFrom = 0; usave(); return Promise.resolve({}); }
    if (m === 'downloadAndInstall') return U.canInstall ? Promise.resolve({}) : Promise.reject(new Error('needs-permission'));
    if (m === 'install') {
      if (U.sdk < 31) return Promise.reject(new Error('old-android'));
      if (!U.canInstall) return Promise.reject(new Error('needs-permission'));
      if (a.wifiOnly && !U.wifi) return Promise.reject(new Error('not-wifi'));
      U.pathFrom = U.versionCode;
      if (U.install === 'refuse') { U.path = 'failed: INSTALL_FAILED_USER_RESTRICTED'; usave(); return Promise.reject(new Error('install: refused')); }
      U.path = U.install === 'silent' ? 'silent-asked' : 'confirm';
      U.versionCode = U.next || U.versionCode + 1; usave(); // installed (with or without the person's confirmation)
      return Promise.resolve({ path: 'silent-asked' });
    }
    return Promise.resolve({});
  };
  const speech = (m, a) => {
    if (m === 'available') return Promise.resolve({ available: true, onDevice: true, permission: window.__perm, sdk: 35, bridgeAtStart: true });
    if (m === 'languages') return Promise.resolve({ known: true, installed: window.__inst.slice(), supported: (window.__sup || ['pt-PT', 'en-US']).slice(), pending: [], online: [] });
    // window.__dlFail: Google's offline voice cannot be downloaded ('unsupported': "Não disponível para esta língua")
    if (m === 'downloadOffline' && window.__dlFail) return Promise.reject(new Error(window.__dlFail));
    if (m === 'abort') { fire('Speech', 'end', {}, 20); return Promise.resolve({}); }
    if (m === 'stop') { fire('Speech', 'end', {}, 30); return Promise.resolve({}); }
    if (m === 'start') {
      const mode = window.__mode;
      if (a.engine === 'device' && !window.__inst.includes(a.lang)) { fire('Speech', 'error', { error: 'language-not-supported' }, 30); fire('Speech', 'end', {}, 40); return Promise.resolve({ onDevice: true }); }
      // the extras the real plugin would use (hints, long pauses in continuous mode, no masked words)
      const xo = a.extras || {}, used = ['bias', 'silence', 'mask'].filter(k => xo[k] !== false && (k !== 'bias' || (a.bias || []).length) && (k !== 'silence' || a.cont)).concat(a.max > 1 ? ['max'] : []).join(',');
      (window.__starts = window.__starts || []).push({ extras: used, cont: !!a.cont, max: a.max || 1 });
      // several readings: { text, alts: [texto, …] } gives up to a.max hypotheses (the first is the engine's first)
      const al = o => o.alts && a.max > 1 ? o.alts.slice(0, a.max).map((t, k) => ({ text: t, conf: o.conf ? o.conf[k] : -1 })) : undefined;
      fire('Speech', 'ready', { extras: used }, 10);
      // 'x7': with any extra, Android's recogniser ends with error 7 after 1 second, with no sound (the Pixel); without
      // extras it works. __x7old: an older plugin, with only the error (the page measures the time itself)
      if (mode === 'x7' && used) { fire('Speech', 'error', window.__x7old ? { error: 'no-speech', detail: 'android error 7' } : { error: 'no-speech', detail: 'android error 7 · 1000 ms · extras ' + used, early: true, code: 7, ms: 1000, extras: used }, 1000); fire('Speech', 'end', {}, 1010); return Promise.resolve({}); }
      // 'e7': every session ends at once with error 7 or 6 and nothing heard (the page starts it again)
      if (mode === 'e7') { const n = window.__e7 = (window.__e7 || 0) + 1; fire('Speech', 'error', { error: 'no-speech', detail: 'android error ' + (n % 2 ? 7 : 6) }, 300); fire('Speech', 'end', {}, 310); return Promise.resolve({}); }
      if (mode === 'quiet') return Promise.resolve({});
      if (mode === 'network') { fire('Speech', 'error', { error: 'network' }, 40); fire('Speech', 'end', {}, 50); return Promise.resolve({}); }
      fire('Speech', 'speech', {}, 25);
      if (mode === 'hold') return Promise.resolve({});
      // continuous recording (a.cont): every item of __say is one session of Android's recogniser, then a restart;
      // listening goes on until stop(). { text, final: false }: a session that ends with only its partial result.
      if (a.cont) { let t = 30, seg = 0; for (const it of window.__say.splice(0)) { const o = typeof it === 'string' ? { text: it } : it, w = o.text.split(' '); for (let k = 1; k <= w.length; k++) fire('Speech', 'partial', { text: w.slice(0, k).join(' ') }, t += 4); if (o.final !== false) fire('Speech', 'result', { text: o.alts && a.max > 1 ? o.alts[0] : o.text, alts: al(o), seg }, t += 8); fire('Speech', 'restart', { seg, ms: 1200, err: o.final === false ? 'no-speech' : '' }, t += 8); seg++; } return Promise.resolve({ onDevice: a.engine === 'device' }); }
      const it = window.__say.shift() || '', t = typeof it === 'string' ? it : it.alts && a.max > 1 ? it.alts[0] : it.text;
      fire('Speech', 'partial', { text: t.split(' ')[0] }, 30); fire('Speech', 'result', { text: t, alts: typeof it === 'string' ? undefined : al(it) }, 120); fire('Speech', 'end', {}, 140);
      return Promise.resolve({ onDevice: a.engine === 'device' });
    }
    return Promise.resolve({});
  };
  const nano = (m, a) => {
    const N = window.__nano;
    if (m === 'status') return Promise.resolve({ status: N.status, version: N.status === 'available' ? N.version : undefined, sdk: 35, device: 'Google Pixel (simulado)' });
    if (m === 'download') {
      if (N.dl === 'never') return Promise.resolve({ state: 'started' }); // accepted; Android keeps downloading
      fire('Nano', 'download', { state: 'started', total: 1000, got: 0 }, 20); fire('Nano', 'download', { state: 'progress', total: 1000, got: 400 }, 60);
      setTimeout(() => { N.status = 'available'; }, 100); fire('Nano', 'download', { state: 'done', total: 1000, got: 1000 }, 110);
      return Promise.resolve({ state: 'started' });
    }
    if (m === 'extract') {
      N.calls.push(a);
      if (N.status !== 'available') return Promise.reject(new Error('unavailable'));
      return new Promise((res, rej) => {
        const lim = a.timeout || 2500;
        if (N.delay > lim) return setTimeout(() => rej(new Error('timeout')), lim);
        setTimeout(() => {
          const md = N.mode;
          if (md === 'error') return rej(new Error('BUSY'));
          const text = md === 'json' ? 'Claro! Aqui está o registo: biberão de 120 ml'
            : md === 'absurd' ? '{"records":[{"type":"bottle","amount":5000,"unit":"ml"}]}'
            : md === 'type' ? '{"records":[{"type":"pizza","notes":"x"}]}'
            : md === 'field' ? '{"records":[{"type":"bottle","amount":120,"unit":"ml","name":"Mãe"}]}'
            : N.answer != null ? N.answer : window.__nanoAnswer ? window.__nanoAnswer(a.text) : '{"records":[]}';
          res({ text, ms: N.delay });
        }, N.delay);
      });
    }
    return Promise.resolve({});
  };
  const vosk = (m, a) => {
    const V = window.__vosk; V.calls.push([m, a]);
    if (m === 'models') { const inst = {}; for (const l in V.installed) inst[l] = { bytes: V.installed[l], info: '{}' }; return Promise.resolve({ installed: inst, partial: { ...V.partial }, running: V.running, free: V.free, wifi: V.wifi, online: V.online }); }
    if (m === 'download') {
      if (!/^https:\/\/github\.com\//.test(a.url) || !/^[0-9a-f]{64}$/.test(a.sha256)) return Promise.reject(new Error('bad-args'));
      if (V.running) return Promise.reject(new Error('busy'));
      if (!V.online) return Promise.reject(new Error('offline'));
      if (a.wifiOnly && !V.wifi) return Promise.reject(new Error('wifi'));
      const have = V.partial[a.lang] || 0;
      if (V.free < a.size - have + a.unpacked) return Promise.reject(new Error('space'));
      V.running = a.lang; const l = a.lang, T = a.size, ev = (d, ms) => fire('VoskSpeech', 'download', { lang: l, total: T, ...d }, ms);
      if (V.dl === 'never') return Promise.resolve();
      ev({ state: 'progress', got: Math.max(have, Math.round(T * 0.2)) }, 30);
      if (V.dl === 'interrupt') { ev({ state: 'progress', got: Math.round(T * 0.4) }, 60); setTimeout(() => { V.partial[l] = Math.round(T * 0.4); V.running = null; }, 80); ev({ state: 'error', got: Math.round(T * 0.4), code: 'network: Connection reset' }, 90); return Promise.resolve(); }
      ev({ state: 'progress', got: Math.round(T * 0.7) }, 60); ev({ state: 'checking', got: T }, 80);
      if (V.dl === 'sha') { setTimeout(() => { delete V.partial[l]; V.running = null; }, 90); ev({ state: 'error', got: 0, code: 'sha' }, 100); return Promise.resolve(); }
      setTimeout(() => { delete V.partial[l]; V.installed[l] = a.unpacked; V.running = null; }, 90); ev({ state: 'done', got: T }, 100);
      return Promise.resolve();
    }
    if (m === 'cancel') { setTimeout(() => { V.partial[a.lang] = V.partial[a.lang] || 1000; V.running = null; }, 10); fire('VoskSpeech', 'download', { lang: a.lang, state: 'error', code: 'cancelled' }, 20); return Promise.resolve(); }
    if (m === 'remove') { delete V.installed[a.lang]; delete V.partial[a.lang]; return Promise.resolve(); }
    if (m === 'start') {
      if (!V.installed[a.lang]) return Promise.reject(new Error('no-model'));
      fire('VoskSpeech', 'ready', { engine: 'vosk' }, 10);
      if (V.mode === 'quiet') return Promise.resolve({ engine: 'vosk' });
      // several readings: { text, alts: [texto, …] } gives up to a.max alternatives (the first is Vosk's first)
      const one = it => typeof it === 'string' ? { text: it } : it, alv = o => o.alts && a.max > 1 ? o.alts.slice(0, a.max).map(x => ({ text: x, conf: -1 })) : undefined, txt = o => o.alts && a.max > 1 ? o.alts[0] : o.text;
      const o0 = one(V.say.shift() || ''), t = txt(o0);
      fire('VoskSpeech', 'speech', {}, 30); fire('VoskSpeech', 'partial', { text: t.split(' ')[0] }, 40);
      if (V.mode === 'hold') { V.held = t; return Promise.resolve({ engine: 'vosk' }); }
      // continuous (a.cont): every sentence ends with a pause and Vosk goes on listening until stop()
      if (a.cont) { let ms = 120, seg = 0; for (const o of [o0].concat(V.say.splice(0).map(one))) { if (!o.text) continue; fire('VoskSpeech', 'result', { text: txt(o), alts: alv(o), seg }, ms); fire('VoskSpeech', 'restart', { seg, ms: 900, err: '' }, ms + 5); ms += 40; seg++; } return Promise.resolve({ engine: 'vosk' }); }
      fire('VoskSpeech', 'result', { text: t, alts: alv(o0) }, 120); fire('VoskSpeech', 'end', {}, 140);
      return Promise.resolve({ engine: 'vosk' });
    }
    if (m === 'stop') { fire('VoskSpeech', 'result', { text: V.held || '' }, 20); fire('VoskSpeech', 'end', {}, 30); V.held = ''; return Promise.resolve(); }
    if (m === 'abort') { fire('VoskSpeech', 'end', {}, 20); return Promise.resolve(); }
    return Promise.resolve({});
  };
  window.Capacitor = {
    isNativePlatform: () => true, Plugins: {}, PluginHeaders: heads,
    addListener(p, ev, cb) { const k = key(p, ev); (L[k] = L[k] || []).push(cb); return { remove() { L[k] = (L[k] || []).filter(x => x !== cb); } }; },
    nativePromise(p, m, a) {
      window.__calls.push([p, m, a]);
      if (!heads.some(h => h.name === p)) return Promise.reject(new Error('no plugin ' + p));
      return p === 'Speech' ? speech(m, a || {}) : p === 'Nano' ? nano(m, a || {}) : p === 'AppUpdate' ? upd(m, a || {}) : p === 'BackupFolder' ? bk(m, a || {}) : p === 'Invite' ? window.__inviteTake() : vosk(m, a || {});
    }
  };
};
module.exports = { ANDROID_TESTES };
