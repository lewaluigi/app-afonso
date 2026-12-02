'use strict';
/* Guia do assistente: perguntas de cada tema nas 5 línguas encontram o tema certo; as respostas mostram a fonte;
   nenhuma entrada tem doses de medicamentos; com sinais de alarme, a primeira frase é o contacto. Uso: node tests/assistente/guia.test.js [url] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
// no medicine doses anywhere in the guide, in any language
for (const f of ['kb.js', 'kb-en.js', 'kb-es.js', 'kb-fr.js']) {
  const s = fs.readFileSync(path.join(__dirname, '../../web-beta/', f), 'utf8');
  const hit = s.match(/\b\d+(?:[.,]\d+)?\s?(?:UI|IU|mg|mcg|µg|ml\/kg|mg\/kg|gotas|drops|gouttes)\b/g);
  ok(!hit, `${f}: sem doses (${hit && hit.join(', ')})`);
}
const Q = {
  pt: [['como ponho o bebé a arrotar', 'arrotar'], ['dói-me quando dou de mamar', 'pega'], ['como preparo o biberão', 'biberao'], ['como corto as unhas', 'unhas'], ['tem borbulhas na cara', 'pele'], ['como levo o bebé no carro', 'carro'], ['posso dar chupeta', 'chupeta'], ['o bebé tem soluços', 'solucos'], ['estão a nascer os dentes', 'dentes'], ['quando cai o umbigo', 'umbigo'], ['como dar banho', 'banho'], ['o que fazer com as cólicas', 'colicas'], ['como deve dormir o bebé', 'sonoseguro'], ['quando começar a sopa', 'solidos'], ['como congelar leite materno', 'conservar']],
  'pt-BR': [['como faço ele arrotar', 'arrotar'], ['meu peito tá rachado de amamentar', 'pega'], ['como esterilizar a mamadeira', 'biberao'], ['posso dar chupeta pro bebê', 'chupeta'], ['os dentinhos estão nascendo', 'dentes'], ['cadeirinha do carro virada pra trás até quando', 'carro']],
  en: [['how do i burp my baby', 'arrotar'], ['breastfeeding hurts and my nipples are cracked', 'pega'], ['how do i make up a formula bottle', 'biberao'], ['how to cut baby nails', 'unhas'], ['cradle cap on her head', 'pele'], ['how long rear facing car seat', 'carro'], ['is a dummy ok', 'chupeta'], ['baby has hiccups', 'solucos'], ['teething what helps', 'dentes'], ['what to do about colic', 'colicas']],
  es: [['cómo ayudo a eructar al bebé', 'arrotar'], ['me duele al dar el pecho', 'pega'], ['cómo preparar el biberón', 'biberao'], ['cómo cortar las uñas', 'unhas'], ['costra láctea', 'pele'], ['silla de coche a contramarcha', 'carro'], ['puedo darle chupete', 'chupeta'], ['tiene hipo', 'solucos'], ['le están saliendo los dientes', 'dentes']],
  fr: [['comment faire roter bébé', 'arrotar'], ['j ai mal quand j allaite', 'pega'], ['comment préparer le biberon', 'biberao'], ['comment couper les ongles', 'unhas'], ['croûtes de lait', 'pele'], ['siège auto dos à la route', 'carro'], ['la tétine c est bien', 'chupeta'], ['il a le hoquet', 'solucos'], ['poussée dentaire que faire', 'dentes']]
};
(async () => {
  const b = await chromium.launch();
  for (const lang of Object.keys(Q)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(lang => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', lang); set('country', 'PT'); sessionStorage.setItem('s', 1); }, lang);
    await p.goto(url); await p.waitForTimeout(300);
    await p.evaluate(() => { openSheet(askSheetHtml()); });
    for (const [q, id] of Q[lang]) {
      const r = await p.evaluate(q => { askState.ctx = null; const P = nluParse(q, null, {}); P.raw = q; const top = kbSearch(q, 60)[0]; const A = askShow({ ...P, intent: 'guide', alts: [], palts: null }); return { top: top && top.id, src: !!document.querySelector('#askout .src'), intent: P.intent }; }, q);
      ok(r.top === id, `[${lang}] "${q}": tema ${r.top} (esperado ${id})`);
      ok(r.src, `[${lang}] "${q}": mostra a fonte`);
    }
    // a warning sign in a care question: the first thing on screen is who to contact
    const first = await p.evaluate(() => { const q = { pt: 'o bebé tem febre e manchas, o que faço', 'pt-BR': 'meu bebê tá com febre, o que faço', en: 'she has a fever and a rash what do i do', es: 'tiene fiebre y manchas qué hago', fr: 'il a de la fièvre et des taches que faire' }[LANG]; askState.ctx = null; askRun(q); const el = document.querySelector('#askout .askans'); const f = el && el.querySelector('.alert'); return f ? f.textContent.slice(0, 140) : el.textContent.slice(0, 80); });
    ok(/112|SNS|Call|Llama|Appelez/.test(first), `[${lang}] febre: contacto em primeiro: ${first}`);
    ok(!errs.length, `[${lang}] erros: ${errs.join(' | ')}`);
    await ctx.close();
  }
  console.log(`${n - fails}/${n} verificações passaram`); await b.close(); process.exit(fails ? 1 : 0);
})();
