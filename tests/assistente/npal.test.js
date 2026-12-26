'use strict';
/* Palavras não percebidas (versão 105): o que a app não usou de um ditado fica numa lista por frequência, no telemóvel.
   - só com a voz, nunca com o que se escreve; fica só a palavra: a frase nunca é guardada (T-105l);
   - uma palavra usada, um enchimento conhecido ou um nome da família nunca entram;
   - "Copiar" leva a lista com o motor de voz; "Esvaziar" apaga-a; nada sai para a rede.
   Uso: node tests/assistente/npal.test.js */
const { serve } = require('../voz/correr.js'); const { chromium } = require('playwright');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + String(x).slice(0, 500) : '')); } };
(async () => {
  const s = await serve(), U = `http://127.0.0.1:${s.address().port}/`, b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
  const fora = []; await ctx.route(u => u.origin + '/' !== U, r => { fora.push(r.request().url() + (r.request().postData() || '')); return r.abort(); });
  const p = await ctx.newPage(); await p.addInitScript(() => { const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', 'pt'); set('hideInstall', 1); set('micEngine', { engine: 'android-offline' }); });
  await p.goto(U); await p.waitForFunction(() => typeof npNote === 'function' && typeof recs !== 'undefined'); await p.waitForTimeout(300);
  await p.evaluate(() => { setS({ name: 'Zulmiro' }, true); put({ id: 'n1', k: 'note', ts: Date.now() - 6e6, text: 'o berloque amolgado da prima' }); });
  const dita = async (t, voz = true, talk = false) => { await p.evaluate(([t, voz, talk]) => { closeSheet(); lgBegin(t, voz); if (talk) lgCtx.talk = true; lgFlow(lgPlan(t, Date.now(), talk ? { talk: true } : undefined)); }, [t, voz, talk]); await p.waitForTimeout(700); /* a app trata disto quando está livre (requestIdleCallback): espera-se pela vez, e não só pelo relógio */ await p.evaluate(async () => { for (let i = 0; i < 3; i++) await new Promise(k => requestIdleCallback(k)); }); return p.evaluate(() => npList()); };
  let L = await dita('mamou dez minutos na esquerda e fez xixi'); ok(!L.length, 'uma frase toda usada não deixa nada', JSON.stringify(L));
  L = await dita('mamou dez minutos na esquerda zangarilho', false); ok(!L.length, 'o que se escreve não entra na lista', JSON.stringify(L));
  L = await dita('mamou dez minutos na esquerda zangarilho'); ok(L.length === 1 && L[0].w === 'zangarilho' && L[0].n === 1 && L[0].mt === 'android-offline', 'a palavra que não foi usada fica, com o motor', JSON.stringify(L));
  ok(L[0] && !('fr' in L[0]) && !/mamou|esquerda/.test(JSON.stringify(L) + await p.evaluate(() => localStorage.getItem(NP_KEY) + npText())), 'sem a frase (T-105l)', JSON.stringify(L));
  L = await dita('bebeu 120 ml zangarilho às 10'); ok(L[0].n === 2 && L.length === 1, 'a mesma palavra conta, não se repete', JSON.stringify(L));
  L = await dita('o zulmiro bebeu 120 ml com o berloque amolgado zangarilho e a Hermengarda viu'); const j = JSON.stringify(L) + await p.evaluate(() => localStorage.getItem(CX_KEY) + JSON.stringify(cxAll()));
  ok(L[0].n === 3 && !/zulmiro|berloque|amolgado|hermengarda/i.test(j), 'nomes da família, palavras das notas e nomes com maiúscula nunca ficam', j);
  ok(await p.evaluate(() => cxAll().some(x => x.c === 'VOZ-114' && x.d.motor === 'android-offline' && x.d.pal === 1) && !/zangarilho/.test(JSON.stringify(cxAll()) + cxText('') + localStorage.getItem(CX_KEY))), 'na caixa negra fica só quantas foram e o motor, com VOZ-114 (T-105l)');
  // a long talk: in pieces, a word far into it is found, and only once
  L = await dita(Array(12).fill('mamou na esquerda e depois fez xixi').join(' e ') + ' trapizonga', true, true); await p.waitForTimeout(2500); L = await p.evaluate(() => npList()); ok(L.some(x => x.w === 'trapizonga' && x.n === 1), 'numa conversa longa também', JSON.stringify(L.map(x => [x.w, x.n])));
  ok(L[0].w === 'zangarilho', 'por frequência');
  // the sheet
  await p.evaluate(() => { closeSheet(); EXTRA_ACTIONS.npopen(); }); await p.waitForTimeout(300); const h = await p.evaluate(() => document.querySelector('#sheet').innerText); ok(/zangarilho ×3/.test(h) && /Copiar/.test(h) && /Esvaziar/.test(h), 'a lista mostra as palavras e quantas vezes', h);
  await p.click('#sheet [data-a="npcopy"]'); await p.waitForTimeout(200); const c = await p.evaluate(() => navigator.clipboard.readText()); ok(/^Palavras não percebidas · Versão \d+/.test(c) && /3× zangarilho · pt · android-offline/.test(c), 'Copiar leva tudo', c);
  await p.evaluate(() => { const m = npGet(); m['pt:x'] = { w: '<img src=x onerror=window.mau=1>', l: 'pt', n: 9, t: 1, fr: ['<b id=mau>'], mt: '' }; localStorage.setItem(NP_KEY, JSON.stringify(m)); npSheet(); }); await p.waitForTimeout(200); ok(await p.evaluate(() => !window.mau && !document.querySelector('#mau')), 'o texto nunca é HTML');
  await p.click('#sheet [data-a="npclear"]'); await p.waitForTimeout(200); ok(await p.evaluate(() => !npList().length && /Nenhuma palavra por perceber/.test(document.querySelector('#sheet').innerText)), 'Esvaziar apaga a lista');
  await p.evaluate(() => { closeSheet(); tab = 'more'; try { moreSub = 'help'; } catch (e) { } render(true); }); ok(await p.evaluate(() => typeof VIEW_OK === 'object' && VIEW_OK.has('npopen')), 'também num telemóvel só de leitura');
  await p.evaluate(() => { localStorage.setItem(NP_KEY, '{"a":3,"b":null'); }); ok(await p.evaluate(() => npList().length === 0), 'dados estragados não partem a lista');
  ok(!fora.some(x => /zangarilho|trapizonga/.test(x)), 'nada disto vai para a rede', fora);
  await b.close(); s.close(); console.log(`palavras não percebidas: ${n - fails}/${n}`); process.exit(fails ? 1 : 0);
})();
