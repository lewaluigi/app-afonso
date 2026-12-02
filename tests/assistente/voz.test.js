'use strict';
/* Voz no APK de testes: a ponte para o reconhecimento de voz do Android, simulada com um Capacitor falso.
   Uso: node tests/assistente/voz.test.js [url] */
const { chromium } = require('playwright'); const { demo } = require('./demo.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
// A fake Android: the "Speech" plugin answers with the next sentence in window.__say.
const FAKE = (perm) => {
  window.__calls = []; window.__say = []; window.__perm = perm; const L = {};
  window.Capacitor = {
    isNativePlatform: () => true, Plugins: {}, PluginHeaders: [{ name: 'Speech', methods: [] }],
    addListener(p, ev, cb) { (L[ev] = L[ev] || []).push(cb); return { remove() { L[ev] = (L[ev] || []).filter(x => x !== cb); } }; },
    nativePromise(p, m, o) {
      window.__calls.push([p, m, o]);
      if (p !== 'Speech') return Promise.reject(new Error('no plugin'));
      if (m === 'available') return Promise.resolve({ available: true, onDevice: true, permission: window.__perm });
      if (m === 'start') {
        if (window.__perm === 'denied') { setTimeout(() => { (L.error || []).forEach(f => f({ error: 'not-allowed' })); (L.end || []).forEach(f => f({})); }, 20); return Promise.reject(new Error('not-allowed')); }
        const t = window.__say.shift() || '';
        setTimeout(() => { (L.partial || []).forEach(f => f({ text: t.split(' ')[0] })); }, 20);
        setTimeout(() => { (L.result || []).forEach(f => f({ text: t })); (L.end || []).forEach(f => f({})); }, 50);
        return Promise.resolve({ onDevice: true });
      }
      return Promise.resolve({});
    }
  };
};
(async () => {
  const b = await chromium.launch();
  async function page(perm, lang) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await p.addInitScript(FAKE, perm);
    await p.addInitScript(lang => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', lang); set('hideInstall', true); sessionStorage.setItem('s', 1); }, lang || 'pt');
    await p.goto(url); await p.waitForTimeout(300);
    const dm = demo(122, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    return p;
  }
  const starts = p => p.evaluate(() => window.__calls.filter(c => c[1] === 'start'));
  // 1. first use: one sentence on why, before Android asks; "Agora não" starts nothing
  let p = await page('prompt');
  ok(await p.evaluate(() => SR === NativeSR), 'a ponte nativa substitui a API do navegador');
  await p.evaluate(() => { window.__say = ['fez xixi agora']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(200);
  ok(await p.locator('.micask').count() === 1, 'primeira vez: frase a explicar o microfone');
  await p.click('.micask [data-x="0"]'); await p.waitForTimeout(150);
  ok((await starts(p)).length === 0, '"Agora não": o microfone não liga');
  await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(150); await p.click('.micask [data-x="1"]'); await p.waitForTimeout(400);
  const st = await starts(p); ok(st.length === 1 && st[0][2].lang === 'pt-PT' && st[0][2].partial === true, 'continuar: liga com a língua da app e resultados parciais: ' + JSON.stringify(st[0] && st[0][2]));
  ok(await p.locator('#sheet .lgl').count() === 1, 'barra de baixo: o que foi dito chega ao registo');
  await p.evaluate(() => closeSheet());
  await p.evaluate(() => { window.__say = ['fez cocó agora']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(400);
  ok(await p.locator('.micask').count() === 0, 'depois da primeira vez já não pergunta');
  await p.evaluate(() => closeSheet());
  // 2. follow-up questions of logging: answered by voice, one after another
  await p.evaluate(() => { window.__say = ['o bebé acabou de comer', 'mama', 'esquerda', 'quinze minutos']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {});
  ok(r.m === 'breast' && r.lm === 15 && !r.rm, 'perguntas de seguimento respondidas por voz: ' + JSON.stringify({ m: r.m, lm: r.lm, rm: r.rm }));
  // 3. the assistant
  await p.click('#view [data-a="askopen"]'); await p.waitForTimeout(400);
  await p.evaluate(() => { window.__say = ['quantas fraldas hoje']; }); await p.click('#sheet [data-a="askmic"]'); await p.waitForTimeout(400);
  ok(/Fraldas/.test(await p.locator('#askout').innerText()), 'assistente: pergunta falada respondida');
  ok(!p.errs.length, 'sem erros: ' + p.errs.join(' | '));
  // 4. permission already given: no explanation; a refused microphone shows the phone's settings message
  p = await page('granted', 'en'); await p.evaluate(() => { window.__say = ['had a wet nappy now']; }); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(400);
  ok(await p.locator('.micask').count() === 0 && (await starts(p))[0][2].lang === 'en-GB', 'permissão já dada: sem explicação; língua inglesa');
  await p.evaluate(() => closeSheet());
  p = await page('denied'); await p.evaluate(() => LS.set('micExplained', true)); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(400);
  ok(/definições do telemóvel/.test(await p.locator('#toast').innerText()), 'microfone recusado: mensagem das definições do telemóvel');
  // 5. without the APK: the browser's own API, nothing else changes
  const ctx = await b.newContext(), q = await ctx.newPage(); await q.goto(url); await q.waitForTimeout(300);
  ok(await q.evaluate(() => SR !== NativeSR && (SR === (window.SpeechRecognition || window.webkitSpeechRecognition))), 'no navegador: a API do navegador');
  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); process.exit(fails ? 1 : 0);
})();
