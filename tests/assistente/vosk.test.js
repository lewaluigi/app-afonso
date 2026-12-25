'use strict';
/* Voz sem internet com o Vosk (APK de testes simulado). Transferências em Mais › Ajuda › Voz sem internet: tamanho,
   progresso real, SHA-256 e endereço do Release, só por Wi-Fi a não ser que se escolha o contrário, retoma depois de uma
   interrupção, SHA errado, sem espaço livre, apagar. Ordem dos motores: com internet o normal; sem internet o Vosk se o
   modelo existir, senão a voz offline do Android, senão a mensagem com "Descarregar voz sem internet"; erro de rede com
   internet passa logo para o Vosk. Mesma interface (12 s sem som, tocar para parar, nada preso), o texto passa pelo
   nlu.js e pelo Nano, e o diagnóstico mostra "Vosk (sem internet) · pt" com o tamanho do modelo.
   Uso: node tests/assistente/vosk.test.js [url]   (por omissão http://127.0.0.1:8767/) */
const { chromium } = require('playwright'); const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + x : '')); } };

(async () => {
  const b = await chromium.launch();
  async function page(o, setup) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT' }), p = await ctx.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(ANDROID_TESTES, o || {});
    await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); set('micExplained', true); localStorage.setItem('btp:lang', '"pt"'); sessionStorage.setItem('s', 1); });
    if (setup) await p.addInitScript(setup);
    await p.goto(url); await p.waitForTimeout(300);
    const dm = demo(122, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    await p.waitForTimeout(1500);
    return p;
  }
  const sheet = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : '');
  const open = async p => { await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.vosksheet(); }); await p.waitForTimeout(300); return sheet(p); };
  const act = async (p, a, v, ms) => { await p.evaluate(([a, v]) => EXTRA_ACTIONS[a]({ v }), [a, v]); await p.waitForTimeout(ms || 400); return sheet(p); };
  const vcalls = (p, m) => p.evaluate(m => window.__vosk.calls.filter(c => c[0] === m).map(c => c[1]), m);
  const toast = p => p.locator('#toast').innerText();
  // the microphone opens the continuous recording (conversa.js): tap, talk, "Parar e perceber" (keep: still listening)
  const mic = async (p, ms, keep) => { await p.evaluate(() => { document.body.classList.remove('open'); EXTRA_ACTIONS.lgmic(); }); await p.waitForTimeout(ms || 600); if (!keep) { await p.evaluate(() => { if (typeof cvRun === 'object' && cvRun && !cvRun.mode) EXTRA_ACTIONS.cvstop(); }); await p.waitForTimeout(400); } };
  const engine = p => p.evaluate(() => LS.get('micEngine', {}));

  // ---- the downloads ----
  let p = await page({});
  let sh = await open(p);
  ok(/Português[\s\S]*31 MB para descarregar[\s\S]*English[\s\S]*39 MB[\s\S]*Español[\s\S]*38 MB[\s\S]*Français[\s\S]*40 MB/.test(sh), 'quatro línguas com o tamanho', sh);
  ok(/Só por Wi-Fi/.test(sh) && await p.evaluate(() => document.querySelector('#voskwifi').checked), 'só por Wi-Fi, ligado por defeito');
  ok(/Apache 2\.0/.test(sh), 'licença indicada');
  await p.evaluate(() => { window.__vosk.dl = 'never'; });
  sh = await act(p, 'voskget', 'pt', 150);
  let d = (await vcalls(p, 'download'))[0] || {};
  ok(d.url === 'https://github.com/lewaluigi/app-afonso/releases/download/voz-modelos/vosk-model-small-pt-0.3.zip' && /^[0-9a-f]{64}$/.test(d.sha256) && d.size === 32453112 && d.wifiOnly === true, 'pedido: Release, SHA-256, tamanho, só Wi-Fi', JSON.stringify(d));
  await p.evaluate(() => { window.__vosk.running = null; window.__vosk.dl = 'ok'; window.__vosk.calls = []; });
  // every state the sheet goes through: on a busy machine one look, at the wrong moment, sees only the end
  await p.evaluate(() => { window.__seen = []; new MutationObserver(() => window.__seen.push(document.querySelector('#sheet').innerText)).observe(document.querySelector('#sheet'), { childList: true, subtree: true, characterData: true }); });
  await act(p, 'voskget', 'pt', 45); sh = (await p.evaluate(() => window.__seen)).find(x => /A descarregar… \d+% \(\d+ de 31 MB\)/.test(x)) || await sheet(p);
  ok(/A descarregar… \d+% \(\d+ de 31 MB\)/.test(sh) && /Parar/.test(sh), 'progresso real em %', sh);
  await p.waitForTimeout(500); sh = await sheet(p);
  ok(/Instalada · 51 MB no telemóvel/.test(sh) && /Apagar/.test(sh), 'concluída e verificada: instalada', sh);

  // interrupted, then resumed from where it stopped
  await p.evaluate(() => { window.__vosk.dl = 'interrupt'; });
  await act(p, 'voskget', 'en', 600); sh = await sheet(p);
  ok(/English[\s\S]*Interrompida: (39|40)%/.test(sh) && /Continuar/.test(sh) && /retomar/.test(sh), 'interrompida: percentagem e Continuar', sh);
  await p.evaluate(() => { window.__vosk.dl = 'ok'; });
  await act(p, 'voskget', 'en', 700); sh = await sheet(p);
  ok(/English[\s\S]*Instalada/.test(sh), 'retomada até ao fim', sh);
  const ev = await p.evaluate(() => window.__vosk.calls.filter(c => c[0] === 'download' && c[1].lang === 'en').length);
  ok(ev === 2, 'a segunda vez continua o mesmo ficheiro (sem apagar o que já veio)');

  // SHA-256 wrong
  await p.evaluate(() => { window.__vosk.dl = 'sha'; });
  await act(p, 'voskget', 'es', 600); sh = await sheet(p);
  ok(/Español[\s\S]*não corresponde ao esperado e foi apagado/.test(sh) && /Español[\s\S]*Descarregar/.test(sh), 'SHA errado: apagado, com mensagem', sh);
  // no free space
  await p.evaluate(() => { window.__vosk.dl = 'ok'; window.__vosk.free = 50e6; });
  await act(p, 'voskget', 'fr', 400); sh = await sheet(p);
  ok(/Français[\s\S]*Não há espaço livre suficiente/.test(sh), 'sem espaço: mensagem', sh);
  // mobile data: refused while "only Wi-Fi" is on, allowed when switched off
  await p.evaluate(() => { window.__vosk.free = 5e9; window.__vosk.wifi = false; });
  await act(p, 'voskget', 'fr', 400); sh = await sheet(p);
  ok(/Français[\s\S]*Sem Wi-Fi/.test(sh), 'sem Wi-Fi: não descarrega', sh);
  await p.evaluate(() => { const c = document.querySelector('#voskwifi'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); });
  await act(p, 'voskget', 'fr', 700); sh = await sheet(p);
  ok(/Français[\s\S]*Instalada/.test(sh), 'com dados móveis escolhidos: descarrega', sh);
  // delete
  await act(p, 'voskdel', 'fr', 400); sh = await sheet(p);
  ok(/Français[\s\S]*40 MB para descarregar/.test(sh), 'apagar', sh);
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // ---- which engine ----
  // online: the normal recognizer, Vosk not used
  p = await page({}, () => { setTimeout(() => { window.__vosk.installed = { pt: 53552717 }; }, 0); });
  await p.evaluate(() => { window.__say = ['biberão de 120 ml']; });
  await mic(p);
  ok((await engine(p)).engine === 'system' && !(await vcalls(p, 'start')).length, 'com internet: reconhecimento normal');
  // offline with the model: Vosk, the text goes on to the confirmation
  await p.context().setOffline(true);
  await p.evaluate(() => { document.body.classList.remove('open'); window.__vosk.say = ['biberão de 120 ml de fórmula']; });
  await mic(p, 800);
  ok((await engine(p)).engine === 'vosk' && (await vcalls(p, 'start')).length === 1, 'sem internet com modelo: Vosk', JSON.stringify(await engine(p)));
  ok(/Percebi 1 registo/.test(await sheet(p)), 'texto do Vosk vai para a confirmação', await sheet(p));
  // through the Nano too when nlu.js is unsure
  await p.evaluate(() => { document.body.classList.remove('open'); window.__nano.calls = []; window.__nano.answer = '{"records":[{"type":"breast","side":"L","duration_min":20}]}'; window.__vosk.say = ['mamou na esquerda']; });
  await mic(p, 1200);
  await p.waitForFunction(() => !/A perceber…/.test(document.querySelector('#sheet').innerText), null, { timeout: 10000 }).catch(() => { }); 
  // the model's 20 minutes were not said: the minutes are asked, never taken from the model
  ok(await p.evaluate(() => window.__nano.calls.length) === 1 && /Quanto tempo mamou\?/.test(await sheet(p)), 'texto do Vosk passa pelo Nano, sem a duração que não foi dita', await sheet(p));
  // the diagnosis
  await p.evaluate(() => { document.body.classList.remove('open'); micDiag(); }); await p.waitForTimeout(700);
  const dg = await p.evaluate(() => document.querySelector('#micdg').innerText);
  ok(/Último motor usado\s*Vosk \(sem internet\) · pt · Modelo de 51 MB/.test(dg), 'diagnóstico: Vosk (sem internet) · pt e tamanho', dg);
  ok(/Voz sem internet \(Vosk\)\s*pt 51 MB/.test(dg), 'diagnóstico: modelos no telemóvel', dg);
  // same interface: tap to stop, nothing stuck
  await p.evaluate(() => { document.body.classList.remove('open'); window.__vosk.mode = 'hold'; window.__vosk.say = ['fralda com xixi']; });
  await mic(p, 300, true);
  ok(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec')), 'a ouvir: botão a pulsar');
  ok(await p.evaluate(() => (document.querySelector('#cvtext') || {}).textContent) === 'fralda', 'texto parcial à medida');
  await p.evaluate(() => EXTRA_ACTIONS.lgmic()); await p.waitForTimeout(400);
  ok(!(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec'))) && /Percebi 1 registo/.test(await sheet(p)), 'tocar para parar: termina com o texto', await sheet(p));
  // no sound: the watchdog (shortened here) frees the button with a message
  await p.evaluate(() => { document.body.classList.remove('open'); window.__vosk.mode = 'quiet'; MIC_WATCH_MS = 700; });
  await mic(p, 2600);
  ok(!(await p.evaluate(() => document.querySelector('#lbar').classList.contains('rec'))) && /Não ouvi nada/.test(await toast(p)), 'sem som: cancela e diz porquê', await toast(p));
  await p.evaluate(() => { window.__vosk.mode = 'ok'; MIC_WATCH_MS = 12000; });
  // offline without the model, with Android's offline voice: that one
  await p.evaluate(() => { window.__vosk.installed = {}; window.__inst = ['pt-PT']; window.__say = ['fralda com xixi']; });
  await mic(p, 800);
  ok((await engine(p)).engine === 'device', 'sem internet sem modelo: voz offline do Android', JSON.stringify(await engine(p)));
  // offline with nothing: the message with the button that opens "Voz sem internet"
  await p.evaluate(() => { document.body.classList.remove('open'); window.__inst = []; });
  await mic(p, 800);
  ok(/Sem internet/.test(await toast(p)) && /Descarregar voz sem internet/.test(await toast(p)), 'sem nada: mensagem com o botão', await toast(p));
  await p.evaluate(() => EXTRA_ACTIONS.micfix()); await p.waitForTimeout(400);
  ok(/Voz sem internet/.test(await sheet(p)), 'o botão abre Voz sem internet');
  await p.context().setOffline(false);
  // online, the normal recognizer fails for lack of network: straight to Vosk
  await p.evaluate(() => { document.body.classList.remove('open'); window.__vosk.installed = { pt: 53552717 }; window.__mode = 'network'; window.__vosk.calls = []; window.__vosk.say = ['fralda com cocó']; });
  await mic(p, 1000);
  const e2 = await engine(p);
  ok(e2.engine === 'vosk' && e2.why === 'vosk-net' && (await vcalls(p, 'start')).length === 1, 'erro de rede: passa logo para o Vosk', JSON.stringify(e2));
  ok(/Percebi 1 registo/.test(await sheet(p)) && !/Sem ligação/.test(await toast(p)), 'erro de rede: sem mensagem de erro, texto do Vosk', await toast(p));
  // online, network error, no model: the usual message
  await p.evaluate(() => { document.body.classList.remove('open'); window.__vosk.installed = {}; });
  await mic(p, 800);
  ok(/Sem ligação ao serviço de voz/.test(await toast(p)), 'erro de rede sem modelo: mensagem habitual', await toast(p));
  ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
  await p.context().close();

  // ---- an APK without the plugin: as before ----
  p = await page({ vosk: false });
  sh = await open(p); ok(/Esta versão do APK não tem a voz sem internet/.test(sh), 'APK sem o plugin: diz que não tem', sh);
  await p.context().close();

  await b.close();
  console.log(`${n - fails}/${n} verificações passaram`);
  process.exit(fails ? 1 : 0);
})();
