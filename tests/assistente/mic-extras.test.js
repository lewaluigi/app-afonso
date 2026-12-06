'use strict';
/* O microfone do Pixel (versão 85): o reconhecimento do Android acabava com erro 7 um segundo depois de começar,
   sem som, por causa dos extras (dicas, pausas longas, palavras tapadas). Aqui, com o APK simulado:
   - com extras, erro 7 ao fim de 1 s; sem extras funciona: a página tenta logo outra vez sem extras, o texto chega,
     e o telemóvel deixa de usar esses extras (também com um plugin antigo, que só manda o erro);
   - gravação contínua com erros 7 e 6 seguidos: nunca acaba sozinha, só com Parar; o diagnóstico mostra os reinícios;
   - diagnóstico: extras usados e desligados, rede de segurança, teste de cada extra e voz sem internet (Vosk) quando
     o Android não tem a voz offline da língua.
   Serve a pasta web-beta sozinho (não precisa de servidor). Uso: node tests/assistente/mic-extras.test.js */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright'); const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + x : '')); } };
const ROOT = path.join(__dirname, '..', '..', 'web-beta'), TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };

(async () => {
  const b = await chromium.launch();
  async function page(setup) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', serviceWorkers: 'block' }), p = await ctx.newPage(); p.errs = [];
    await ctx.route('http://127.0.0.1:8799/**', async r => { const u = new URL(r.request().url()), f = path.join(ROOT, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); try { await r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[f.split('.').pop()] || 'application/octet-stream' }); } catch (e) { await r.fulfill({ status: 404, body: '' }); } });
    p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(ANDROID_TESTES, { nano: false });
    await p.addInitScript(() => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', 'pt'); set('hideInstall', true); set('micExplained', true); localStorage.setItem('btp:lang', '"pt"'); localStorage.setItem('btp:micExplained', 'true'); sessionStorage.setItem('s', 1); });
    if (setup) await p.addInitScript(setup);
    await p.goto('http://127.0.0.1:8799/'); await p.waitForTimeout(300);
    const dm = demo(122, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    return p;
  }
  const st = p => p.evaluate(() => ({ starts: window.__starts || [], log: LS.get('micLog', []).map(x => x.ev + ' ' + x.d), noX: micNoX(), rec: !!micCur, text: (document.querySelector('#cvtext') || {}).textContent || '', toast: document.querySelector('#toast.on') ? document.querySelector('#toast').innerText : '' }));
  const cancel = p => p.evaluate(() => EXTRA_ACTIONS.cvcancel());

  // ---- 1. the Pixel: error 7 after 1 second with extras, works without; continuous recording ----
  for (const old of [false, true]) {
    const tag = old ? 'plugin antigo: ' : '';
    const p = await page();
    await p.evaluate(o => { window.__mode = 'x7'; window.__x7old = o; window.__say = ['mamou na esquerda às 10']; }, old);
    await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(1600);
    let s = await st(p);
    ok(s.starts.length === 2 && s.starts[0].extras && s.starts[1].extras === '', tag + 'erro 7 em 1 s com extras: outra vez logo, sem extras', JSON.stringify(s.starts));
    ok(s.log.some(l => /^fallback .*1\d\d\d ms|^fallback .*android error 7/.test(l)), tag + 'o diagnóstico regista a rede de segurança', s.log.join(' | '));
    ok(/mamou na esquerda/.test(s.text) && s.rec, tag + 'o texto chega e a gravação continua', s.text);
    ok(!/não ouvi|Não ouvi|erro/i.test(s.toast), tag + 'sem aviso de erro', s.toast);
    await p.waitForTimeout(2300); s = await st(p);
    ok(['bias', 'silence', 'mask'].every(k => s.noX.includes(k)), tag + 'sem extras funcionou: este telemóvel deixa de os usar', JSON.stringify(s.noX));
    ok(s.log.some(l => /^fallback-ok/.test(l)), tag + 'o diagnóstico regista que sem extras funciona');
    await cancel(p); await p.waitForTimeout(300);
    await p.evaluate(() => { window.__say = ['fez xixi']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(800); s = await st(p);
    ok(s.starts.length === 3 && s.starts[2].extras === '' && /fez xixi/.test(s.text), tag + 'na gravação seguinte já começa sem extras', JSON.stringify(s.starts.slice(2)) + ' ' + s.text);
    await cancel(p);
    ok(!p.errs.length, tag + 'sem erros na página', p.errs.join(' | '));
    await p.context().close();
  }

  // ---- 2. one listen (not continuous): the same fallback, the text arrives ----
  {
    const p = await page();
    await p.evaluate(() => { window.__mode = 'x7'; window.__say = ['fez cocó']; window.__got = null; micStart({ onEnd(t, e) { window.__got = [t, e]; } }); });
    await p.waitForTimeout(1800); const got = await p.evaluate(() => window.__got), s = await st(p);
    ok(got && got[0] === 'fez cocó' && !got[1], 'escuta simples: sem extras, o texto chega sem erro', JSON.stringify(got));
    ok(s.starts.length === 2 && s.starts[1].extras === '', 'escuta simples: uma só repetição, sem extras', JSON.stringify(s.starts));
    await p.context().close();
  }

  // ---- 3. a phone that works with extras: never dropped; a late error 7 (after 2 s) is not the extras' fault ----
  {
    const p = await page();
    await p.evaluate(() => { window.__mode = 'ok'; window.__say = ['deu biberão de 120 ml']; window.__got = null; micStart({ onEnd(t) { window.__got = t; } }); });
    await p.waitForTimeout(800); let s = await st(p);
    ok(s.starts.length === 1 && s.starts[0].extras && !s.noX.length && !s.log.some(l => /^fallback/.test(l)), 'com extras a funcionar: nada muda', JSON.stringify(s));
    await p.evaluate(() => { window.__mode = 'quiet'; window.__got = null; micStart({ onEnd(t, e) { window.__got = [t, e]; } }); });
    await p.waitForTimeout(2300); s = await st(p);
    ok(s.starts.length === 2 && !s.log.some(l => /^fallback/.test(l)), 'a ouvir em silêncio mais de 2 s: sem rede de segurança', JSON.stringify(s.starts));
    await p.evaluate(() => micCur && micCur.stop('teste'));
    await p.context().close();
  }

  // ---- 4. continuous recording: errors 7 and 6 one after another never end it; only Parar ----
  {
    const p = await page(() => localStorage.setItem('btp:micNoX', JSON.stringify(['bias', 'silence', 'mask'])));
    await p.evaluate(() => { window.__mode = 'e7'; });
    await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(6000);
    let s = await st(p);
    const rs = Math.max(0, ...s.log.map(l => +(l.match(/^restart sessão (\d+)/) || [0, 0])[1]));
    ok(s.rec && rs >= 4, 'erros 7 e 6 seguidos: a gravação continua', rs + ' reinícios · ' + s.log.slice(-6).join(' | '));
    ok(s.starts.length >= 5, 'cada sessão recomeça', String(s.starts.length));
    ok(!s.toast, 'sem aviso de erro durante a gravação', s.toast);
    await p.evaluate(() => { window.__mode = 'ok'; window.__say = ['mudei a fralda']; }); await p.waitForTimeout(2500); s = await st(p);
    ok(/mudei a fralda/.test(s.text), 'depois dos erros, o que se diz ainda é ouvido', s.text);
    await p.evaluate(() => EXTRA_ACTIONS.cvstop()); await p.waitForTimeout(1500); s = await st(p);
    ok(!s.rec && s.log.some(l => /^stop Parar e perceber/.test(l)), 'só acaba com Parar', s.log.slice(-4).join(' | '));
    const rows = await p.evaluate(() => cvDiagRows().map(r => r.join(': ')).join('\n'));
    ok(/\(\d+ reinícios\)/.test(rows) && +(rows.match(/\((\d+) reinícios\)/) || [])[1] >= 4, 'o diagnóstico mostra os reinícios', rows.split('\n')[0]);
    ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
    await p.context().close();
  }

  // ---- 5. diagnosis: extras, test of each extra, offline voice ----
  {
    const p = await page();
    await p.evaluate(() => { window.__mode = 'x7'; window.__inst = ['en-US']; window.__sup = ['en-US']; });
    await p.evaluate(() => EXTRA_ACTIONS.micdiag()); await p.waitForTimeout(1200);
    let t = await p.evaluate(() => document.querySelector('#sheet').innerText);
    ok(/Extras do reconhecimento usados/.test(t) && /Extras desligados neste telemóvel\s*nenhum/.test(t), 'diagnóstico: extras usados e desligados', t.slice(0, 300));
    ok(/Descarregar voz sem internet \(32 MB\)/.test(t) && !/Descarregar voz offline/.test(t), 'sem voz offline da Google para pt: oferece o Vosk (32 MB)', (t.match(/Descarregar[^\n]*/g) || []).join(' | '));
    await p.click('#sheet [data-a="micvosk"]'); await p.waitForTimeout(300);
    ok(/Voz sem internet/.test(await p.evaluate(() => document.querySelector('#sheet').innerText)), 'o botão abre a voz sem internet (Vosk)');
    await p.evaluate(() => EXTRA_ACTIONS.micdiag()); await p.waitForTimeout(800);
    await p.click('#sheet [data-a="micprobe"]'); await p.waitForTimeout(13000);
    t = await p.evaluate(() => document.querySelector('#sheet').innerText); const noX = await p.evaluate(() => micNoX());
    ok(['bias', 'silence', 'mask'].every(k => noX.includes(k)), 'teste um a um: os 3 extras falham sozinhos e ficam desligados', JSON.stringify(noX));
    ok(/Teste dos extras\s*sem extras: funciona · dicas: falha/.test(t) && /Teste concluído/.test(t), 'o diagnóstico mostra o resultado de cada extra', (t.match(/Teste dos extras[^\n]*\n?[^\n]*/) || [''])[0]);
    await p.click('#sheet [data-a="micxreset"]'); await p.waitForTimeout(500);
    ok(!(await p.evaluate(() => micNoX())).length && /Extras desligados neste telemóvel\s*nenhum/.test(await p.evaluate(() => document.querySelector('#sheet').innerText)), 'voltar a usar todos');
    await p.evaluate(() => { window.__sup = ['pt-PT', 'en-US']; EXTRA_ACTIONS.micdiag(); }); await p.waitForTimeout(1000);
    t = await p.evaluate(() => document.querySelector('#sheet').innerText);
    ok(/Descarregar voz offline/.test(t) && !/voz sem internet \(/.test(t), 'com a voz offline da Google disponível: o botão da Google fica');
    for (const L of ['en', 'es', 'fr']) {
      await p.evaluate(L => { window.__sup = ['de-DE']; LANG = L; EXTRA_ACTIONS.micdiag(); }, L); await p.waitForTimeout(900);
      const u = await p.evaluate(() => document.querySelector('#sheet').innerText);
      ok(!/Extras do reconhecimento|Descarregar voz sem internet|Testar extras|Voltar a usar/.test(u), L + ': textos novos traduzidos', (u.match(/.*(Extras do|sem internet|Testar extras|Voltar a usar).*/g) || []).join(' | '));
    }
    ok(!p.errs.length, 'sem erros na página', p.errs.join(' | '));
    await p.context().close();
  }
  await b.close();
  console.log(`Microfone e extras do Android: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
