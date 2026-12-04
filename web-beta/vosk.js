// ---------- Offline voice with Vosk (test APK, plugin "VoskSpeech") ----------
// Small models (Alpha Cephei, Apache 2.0) for pt, en, es and fr, never inside the APK: downloaded only when the person
// asks, from this app's GitHub Release "voz-modelos", checked for size and SHA-256 (the values below) and kept in the
// app's private storage. Used without internet, and with internet when the normal recognizer fails for lack of network.
const VOSK = {
  pt: { model: 'vosk-model-small-pt-0.3', bytes: 32453112, sha256: '6e1ce909032e1afa7a88e68a3d628ecafff302bdf195befab308826c395e93b7', unpacked: 53552717 },
  en: { model: 'vosk-model-small-en-us-0.15', bytes: 41205931, sha256: '30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498', unpacked: 70898967 },
  es: { model: 'vosk-model-small-es-0.42', bytes: 39817833, sha256: '09b239888f633ef2f0b4e09736e3d9936acfd810bc65d53fad45261762c6511f', unpacked: 60286598 },
  fr: { model: 'vosk-model-small-fr-0.22', bytes: 42233323, sha256: 'cabf6180e177eb9b3a9a9d43a437bd5e549f3a7d09525e5d69a3fed787be12ad', unpacked: 68483807 }
};
const VOSK_NAMES = { pt: 'Português', en: 'English', es: 'Español', fr: 'Français' };
const voskRepo = () => /\.github\.io$/.test(location.hostname) ? location.hostname.split('.')[0] + '/' + location.pathname.split('/')[1] : 'lewaluigi/app-afonso';
const voskUrl = l => `https://github.com/${voskRepo()}/releases/download/voz-modelos/${VOSK[l].model}.zip`;
const voskBridge = () => { const c = window.Capacitor; return !!(c && typeof c.nativePromise === 'function' && Array.isArray(c.PluginHeaders) && c.PluginHeaders.some(p => p.name === 'VoskSpeech')); };
const vosk = (m, o) => window.Capacitor.nativePromise('VoskSpeech', m, o || {});
const voskLang = l => String(l || LANG || 'pt').slice(0, 2).toLowerCase();
const MB = b => Math.max(1, Math.round(b / 1048576));
let voskInfo = null;
async function voskModels() { if (!voskBridge()) return null; try { voskInfo = await vosk('models'); } catch (e) { voskInfo = null; } return voskInfo; }
// The model for this language, if it is on the phone and complete (it was checked when it was unpacked).
async function voskHas(lang) {
  const l = voskLang(lang); if (!VOSK[l] || !voskBridge()) return null;
  const m = await voskModels(), it = m && m.supported !== false && m.installed && m.installed[l];
  return it ? { l, bytes: it.bytes || VOSK[l].unpacked } : null;
}

// ---------- Mais › Ajuda › Voz sem internet ----------
const VOSK_ERR = { wifi: 'Sem Wi-Fi. Liga-te a uma rede Wi-Fi ou desliga a opção "Só por Wi-Fi".', space: 'Não há espaço livre suficiente no telemóvel (são precisos cerca de {a} MB).', sha: 'O ficheiro descarregado não corresponde ao esperado e foi apagado. Tenta outra vez.', offline: 'Sem internet. Tenta quando houver ligação.', busy: 'Já está a descarregar outra língua.', model: 'O ficheiro não tem um modelo de voz válido e foi apagado.', cancelled: 'Transferência parada. Toca em Continuar para retomar.', net: 'A transferência parou. Toca em Continuar para retomar de onde ficou.' };
let voskH = null;
function voskListen() {
  if (voskH || !voskBridge()) return;
  try {
    voskH = window.Capacitor.addListener('VoskSpeech', 'download', d => {
      d = d || {}; const l = d.lang; if (!VOSK[l]) return;
      const code = d.code ? (/^(space|sha|model|cancelled|wifi|offline)$/.test(d.code) ? d.code : 'net') : '';
      devSet('voskDl', { lang: l, s: d.state, got: d.got || 0, total: d.total || VOSK[l].bytes, code, raw: d.code || '', t: Date.now() });
      if (d.state === 'done') { micLog('vosk', l + ': modelo instalado e verificado'); voskModels().then(voskPaint); }
      else if (d.state === 'error') { micLog('error', 'vosk ' + l + ': ' + (d.code || '')); voskModels().then(voskPaint); }
      else voskPaint();
    });
  } catch (e) { }
}
async function voskSheet() {
  openSheet(`<h3>Voz sem internet<button class="btn sm" data-a="close">Fechar</button></h3>
    <p class="mute" style="margin-top:0">Para usar o microfone sem internet. Cada língua é um ficheiro descarregado só quando quiseres, guardado só nesta app. O som é lido no telemóvel e não sai daqui.</p>
    <label class="tog" style="margin-bottom:.6rem"><span>Só por Wi-Fi<br><small>Desliga para descarregar também com dados móveis</small></span><input type="checkbox" role="switch" id="voskwifi" ${devGet('voskWifi', true) !== false ? 'checked' : ''}></label>
    <label class="tog" style="margin-bottom:.6rem"><span>Só palavras de registos (experimental)<br><small>A voz sem internet ouve só as palavras dos registos e os números. Erra menos nestas palavras, mas não escreve outras, como notas.</small></span><input type="checkbox" role="switch" id="voskwords" ${LS.get('voskWords', false) ? 'checked' : ''}></label>
    <div id="voskl" class="card"><p class="mute">A verificar…</p></div>
    <small class="mute" style="display:block;margin-top:.6rem">Modelos Vosk da Alpha Cephei, licença Apache 2.0.</small>`);
  voskListen(); await voskModels(); voskPaint();
}
function voskPaint() {
  const box = $('#voskl'); if (!box) return;
  if (!voskBridge()) { box.innerHTML = `<p class="mute">${esc(tr(NATIVE ? 'Esta versão do APK não tem a voz sem internet.' : 'Só na app Android (APK de testes).'))}</p>`; return; }
  const m = voskInfo || {}, inst = m.installed || {}, part = m.partial || {}, dl = devGet('voskDl', null);
  if (m.supported === false) { box.innerHTML = `<p class="mute">${esc(tr('Este telemóvel não é compatível com a voz sem internet (só telemóveis de 64 bits).'))}</p>`; return; }
  box.innerHTML = Object.keys(VOSK).map(l => {
    const v = VOSK[l], on = inst[l], run = m.running === l;
    const got = run && dl ? dl.got : part[l] || 0, pct = Math.min(100, Math.floor(got / v.bytes * 100));
    let st, btn;
    if (on) { st = tx('Instalada · {a} MB no telemóvel', { a: MB(on.bytes) }); btn = `<button class="btn sm" data-a="voskdel" data-v="${l}">Apagar</button>`; }
    else if (run) { st = dl && dl.s === 'checking' ? tr('A verificar o ficheiro…') : tx('A descarregar… {a}% ({b} de {c} MB)', { a: pct, b: MB(got), c: MB(v.bytes) }); btn = `<button class="btn sm" data-a="voskstop" data-v="${l}">Parar</button>`; }
    else if (got > 0) { st = tx('Interrompida: {a}% ({b} de {c} MB)', { a: pct, b: MB(got), c: MB(v.bytes) }); btn = `<button class="btn sm pri" data-a="voskget" data-v="${l}">Continuar</button><button class="btn sm" data-a="voskdel" data-v="${l}">Apagar</button>`; }
    else { st = tx('{a} MB para descarregar', { a: MB(v.bytes) }); btn = `<button class="btn sm pri" data-a="voskget" data-v="${l}">Descarregar</button>`; }
    const err = dl && dl.lang === l && dl.s === 'error' && !on ? `<small class="warn" style="display:block" data-t>${esc(tx(VOSK_ERR[dl.code] || VOSK_ERR.net, { a: MB(v.bytes + v.unpacked) }))}</small>` : '';
    return `<div class="kv" style="align-items:center"><span><b data-notr>${esc(VOSK_NAMES[l])}</b><br><small data-t>${esc(st)}</small>${err}</span><span style="display:flex;gap:.3rem;flex-shrink:0;align-items:center">${btn}</span></div>`;
  }).join('');
  trDom(box);
}
async function voskGet(l) {
  const v = VOSK[l]; if (!v) return;
  voskListen();
  try {
    await vosk('download', { lang: l, url: voskUrl(l), sha256: v.sha256, size: v.bytes, unpacked: v.unpacked, wifiOnly: devGet('voskWifi', true) !== false });
    devSet('voskDl', { lang: l, s: 'progress', got: (voskInfo && voskInfo.partial && voskInfo.partial[l]) || 0, total: v.bytes, t: Date.now() }); micLog('vosk', l + ': transferência pedida');
  } catch (e) {
    const m = String(e && e.message || e), code = /^(wifi|space|offline|busy)$/.test(m) ? m : 'net';
    devSet('voskDl', { lang: l, s: 'error', code, raw: m, t: Date.now() }); micLog('error', 'vosk ' + l + ': ' + m);
  }
  await voskModels(); voskPaint();
}
Object.assign(EXTRA_ACTIONS, {
  vosksheet() { voskSheet(); },
  voskget(d) { voskGet(d.v); },
  async voskstop(d) { try { await vosk('cancel', { lang: d.v }); } catch (e) { } setTimeout(() => voskModels().then(voskPaint), 600); },
  async voskdel(d) { try { await vosk('remove', { lang: d.v }); micLog('vosk', d.v + ': apagada'); } catch (e) { } const x = devGet('voskDl', null); if (x && x.lang === d.v) devSet('voskDl', null); await voskModels(); voskPaint(); }
});
['vosksheet'].forEach(a => VIEW_OK.add(a));
document.addEventListener('change', e => { if (e.target.id === 'voskwifi') devSet('voskWifi', !!e.target.checked); if (e.target.id === 'voskwords') LS.set('voskWords', !!e.target.checked); });
