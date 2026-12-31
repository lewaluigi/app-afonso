'use strict';
/* Registo com perguntas de seguimento ("o bebé acabou de comer"): no máximo 3, depois sempre a confirmação com todos os registos; nada é guardado sem tocar em Guardar. Uso: node tests/assistente/registo.test.js [url] */
const { chromium } = require('playwright'); const { demo } = require('./demo.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
(async () => {
  const b = await chromium.launch();
  for (const lang of ['pt', 'en', 'es', 'fr']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(lang => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', lang); sessionStorage.setItem('s', 1); }, lang);
    await p.goto(url); await p.waitForTimeout(300);
    const dm = demo(122, Date.now());
    await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    const T = { pt: ['o bebé acabou de comer', 'deu o biberão', 'comeu sólidos', 'mudei a fralda', 'mamou 15 minutos na esquerda'], en: ['the baby just ate', 'had a bottle', 'ate some solids', 'changed a nappy', 'fed 15 minutes on the left'], es: ['el bebé acaba de comer', 'tomó el biberón', 'comió sólidos', 'cambié el pañal', 'mamó 15 minutos del izquierdo'], fr: ['le bébé vient de manger', 'a pris un biberon', 'a mangé des solides', 'j ai changé la couche', 'a tété 15 minutes à gauche'] }[lang];
    const tag = `[${lang}]`, count = () => p.evaluate(() => [...recs.values()].filter(r => !r.x).length);
    const say = async t => { await p.evaluate(t => lgSubmit(t), t); await p.waitForTimeout(250); };
    const head = () => p.$eval('#sheet h3', e => e.firstChild.textContent.trim()).catch(() => '');
    const confirm = async () => { const on = await p.locator('#sheet [data-a="lgsave"]').count() === 1; if (on) { await p.click('#sheet [data-a="lgsave"]'); await p.waitForTimeout(250); } return on; };
    // 1. "acabou de comer": breast or bottle, then side, then how long: 3 questions at most, then the confirmation
    let c0 = await count(); await say(T[0]);
    ok(await p.locator('#sheet [data-a="lgwans"]').count() === 3, `${tag} pergunta 1 com 3 botões (${await head()})`);
    ok(await p.locator('#sheet [data-a="lgwskip"]').count() === 1 && await p.locator('#sheet [data-a="lgwsave"]').count() === 1, `${tag} "Saltar" e "Guardar já"`);
    await p.click('#sheet [data-a="lgwans"] >> nth=0'); await p.waitForTimeout(200);      // Mama
    await p.click('#sheet [data-a="lgwans"] >> nth=1'); await p.waitForTimeout(200);      // the other side
    const q3 = await head(); await p.click('#sheet [data-a="lgwans"] >> nth=0'); await p.waitForTimeout(300);
    ok(await count() === c0, `${tag} nada guardado antes da confirmação`);
    ok(await confirm(), `${tag} depois das perguntas, a confirmação (${await head()})`);
    let r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {});
    ok(await count() === c0 + 1 && r.m === 'breast' && r.end - r.ts > 4 * 60e3 && (r.lm > 0) !== (r.rm > 0), `${tag} mamada guardada com lado e duração: ${JSON.stringify({ m: r.m, lm: r.lm, rm: r.rm })} (3.ª pergunta: ${q3})`);
    ok(!(await p.evaluate(() => document.body.classList.contains('open'))), `${tag} a folha fecha ao guardar`);
    // 2. a bottle without ml: ml (likely answers), then the milk
    c0 = await count(); await say(T[1]);
    const mls = await p.$$eval('#sheet [data-a="lgwans"]', e => e.map(x => x.dataset.v));
    ok(mls.length >= 2 && mls.every(v => +v > 0), `${tag} ml prováveis: ${mls}`);
    await p.click('#sheet [data-a="lgwans"] >> nth=0'); await p.waitForTimeout(200); await p.click('#sheet [data-a="lgwans"] >> nth=0'); await p.waitForTimeout(300); await confirm();
    r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {}); ok(await count() === c0 + 1 && r.m === 'bottle' && r.ml == mls[0], `${tag} biberão de ${r.ml} ml guardado`);
    // 3. solids: what was eaten (typed)
    c0 = await count(); await say(T[2]);
    await p.fill('#lgwtext', 'cenoura'); await p.press('#lgwtext', 'Enter'); await p.waitForTimeout(300); await confirm();
    r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {}); ok(await count() === c0 + 1 && r.m === 'solid' && r.food === 'cenoura', `${tag} sólidos: ${r.food}`);
    // 4. nappy: one question; the answer can be said
    c0 = await count(); await say(T[3]);
    await p.evaluate(lang => lgwHear({ pt: 'os dois', en: 'both', es: 'los dos', fr: 'les deux' }[lang]), lang); await p.waitForTimeout(300); await confirm();
    r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {}); ok(await count() === c0 + 1 && r.w === 1 && r.d === 1, `${tag} fralda por voz: xixi e cocó`);
    // 5. a spoken answer that fills two steps at once: "esquerda, quinze minutos"
    await say(T[0]); await p.click('#sheet [data-a="lgwans"] >> nth=0'); await p.waitForTimeout(150);
    await p.evaluate(lang => lgwHear({ pt: 'esquerda quinze minutos', en: 'left fifteen minutes', es: 'izquierdo quince minutos', fr: 'gauche quinze minutes' }[lang]), lang); await p.waitForTimeout(300); await confirm();
    r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {}); ok(r.m === 'breast' && r.lm === 15 && !r.rm, `${tag} resposta falada preenche lado e tempo: ${JSON.stringify({ lm: r.lm, rm: r.rm })}`);
    // 6. "Guardar já" goes straight to the confirmation, nothing invented; "Saltar" moves on
    c0 = await count(); await say(T[0]); await p.click('#sheet [data-a="lgwsave"]'); await p.waitForTimeout(300);
    ok(await count() === c0 && await p.locator('#sheet [data-a="lgsave"]').count() === 1, `${tag} "Guardar já" abre a confirmação sem guardar`);
    await confirm(); r = await p.evaluate(() => recs.get(LS.get('lgLast', [])[0]) || {});
    ok(await count() === c0 + 1 && !r.lm && !r.rm && !r.ml, `${tag} sem respostas, nada inventado: ${JSON.stringify({ k: r.k, m: r.m, lm: r.lm, rm: r.rm, ml: r.ml })}`);
    await say(T[1]); await p.click('#sheet [data-a="lgwskip"]'); await p.waitForTimeout(200);
    ok(/leite|milk|leche|lait/i.test(await head()), `${tag} "Saltar" passa à pergunta seguinte: ${await head()}`);
    await p.evaluate(() => closeSheet());
    // 7. a detailed sentence needs no questions: the usual confirmation
    await say(T[4]); ok(await p.locator('#sheet .lgl').count() === 1 && await p.locator('#sheet [data-a="lgwans"]').count() === 0, `${tag} frase completa: confirmação normal, sem perguntas`);
    await p.evaluate(() => closeSheet());
    // 8. a part not understood: "Não percebi: …", never saved unless turned into a record
    if (lang === 'pt') {
      let c1 = await count(); await say('mamou 10 minutos na esquerda e depois fez blá blá');
      ok(await p.locator('#sheet .lgunk').count() === 1 && /Não percebi: «.*blá/.test(await p.locator('#sheet .lgunk').innerText()), `${tag} "Não percebi: …" na confirmação`);
      ok(/Percebi 1 registo/.test(await head()), `${tag} o cabeçalho conta só os registos: ${await head()}`);
      await confirm(); ok(await count() === c1 + 1, `${tag} Guardar não guarda a parte não percebida`);
      c1 = await count(); await say('mamou 10 minutos na esquerda e depois fez blá blá');
      await p.click('#sheet .lgunk [data-a="lgunk"]'); await p.waitForTimeout(150);
      await p.click('#sheet [data-a="lgunkk"][data-v$=":note"]'); await p.waitForTimeout(150);
      ok(await p.locator('#sheet .lgunk').count() === 0 && /Percebi 2 registos/.test(await head()), `${tag} Registar › Nota: passa a registo`);
      await confirm(); const last = await p.evaluate(() => LS.get('lgLast', []).map(id => recs.get(id)).filter(Boolean).map(r => [r.k, r.text || '']));
      ok(await count() === c1 + 2 && last.some(([k, t]) => k === 'note' && /blá/.test(t)), `${tag} a nota guarda as palavras ditas: ${JSON.stringify(last)}`);
      // a nappy: the usual form, nothing filled in; "Voltar" puts the part back
      await say('blá blá blá'); ok(await p.locator('#sheet [data-a="lgsave"]').count() === 0 && await p.locator('#sheet [data-a="wykind"]').count() > 3, `${tag} palavras soltas sem ação: nada para guardar, e os botões dos registos (111)`);
      await say('fez tipo xi'); ok(await p.locator('#sheet [data-a="lgsave"]').count() === 0 && await p.locator('#sheet .lgunk').count() === 1, `${tag} só partes não percebidas: sem botão Guardar`);
      await p.click('#sheet .lgunk [data-a="lgunk"]'); await p.waitForTimeout(150); await p.click('#sheet [data-a="lgunkk"][data-v$=":nappy"]'); await p.waitForTimeout(150);
      ok(await p.locator('#sheet [data-a="lgeditok"]').count() === 1, `${tag} Registar › Fralda abre o formulário`);
      await p.click('#sheet [data-a="lgback"]'); await p.waitForTimeout(150);
      ok(await p.locator('#sheet .lgunk').count() === 1, `${tag} Voltar repõe a parte não percebida`);
      await p.evaluate(() => closeSheet());
    }
    // 8. "Percebi mal" then Guardar: kept on this phone, and the copied text becomes a test of tests/voz (conjuntos/reais.txt)
    if (lang === 'pt') {
      // the time said can be up to 5 minutes ahead of the clock: it is kept as now, never in the future. Both moments, on purpose
      // (this used to depend on the clock of the machine: it failed when it ran at 13:59)
      for (const [h, m, fica] of [[15, 0, '14:00'], [13, 58, '13:58']]) {
      const agora = new Date(); // (15:00 and then 13:58: the clock of the phone goes back, and the reading of the first is not used again)
       agora.setHours(h, m, 20, 0); await p.clock.setSystemTime(agora); await p.evaluate(() => LS.set('lgMiss', [])); await say('mamou na mama esquerda às 13 e fez cocó castanho às 14');
      await p.click('#sheet [data-a="lgwsave"]').catch(() => { }); await p.waitForTimeout(200); await p.click('#sheet [data-a="lgwrong"]').catch(() => { }); await p.waitForTimeout(150); await confirm();
      const txt = await p.evaluate(() => lgMissText()), got = require('../voz/conjuntos/reais.js').ler(txt);
      ok(got.length === 1 && got[0][0] === 'pt' && /cocó castanho/.test(got[0][1]), `${tag} às ${h}:${String(m).padStart(2, '0')}, "Percebi mal": o texto copiado traz a linha para os testes`);
      ok(got.length === 1 && JSON.stringify(got[0][2]) === '[{"t":"breast","side":"L","at":"13:00"},{"t":"nappy","dirty":true,"color":"brown","at":"' + fica + '"}]', `${tag} às ${h}:${String(m).padStart(2, '0')}, "Percebi mal": registos finais no formato dos testes: ${got[0] && JSON.stringify(got[0][2])}`);
      }
    }
    ok(!errs.length, `${tag} erros: ${errs.join(' | ')}`);
    await ctx.close();
  }
  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); process.exit(fails ? 1 : 0);
})();
