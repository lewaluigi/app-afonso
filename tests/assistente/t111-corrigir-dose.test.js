'use strict';
/* 111 · Corrigir uma dose com emendas a meio, nas cinco línguas: abre a toma que está no diário, ou diz que não a encontra; nunca faz outra toma, nem uma nota.
   Uso: node tests/assistente/t111-corrigir-dose.test.js */
const S = require('./t107/lib.js'); let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) { bad++; console.log('  ✗ ' + m + (d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 400))); } };
const F = {
  pt: ['corrige a dose do brufen, foram dois, não, três ml', 'afinal o brufen foram dois ml, não, três, pronto, dois e meio', 'muda a última toma do brufen para cinco, não, quatro ml', 'enganei-me no brufen, foram quatro, aliás, quatro vírgula dois ml', 'o brufen que registei há bocado não foram cinco, foram três, não, quatro ml', 'olha o brufen que apontei às duas estava mal, foram três ml, não, três e meio, pronto três e meio', 'espera, o brufen eram quatro ml, não, minto, cinco, corrige lá isso', 'registei mal o brufen, pus cinco ml e foram três, não, quatro', 'pus cinco ml no brufen mas afinal eram dois, ai não, três', 'a última dose de brufen, muda para quatro, quer dizer, quatro e meio'],
  'pt-BR': ['corrige a dose do brufen, foi dois, não, três ml', 'conserta o brufen, eu falei cinco mas foi três, não, quatro ml', 'na verdade o brufen foi dois ml, não, dois e meio', 'muda a dose do brufen de cinco pra três, não, pra quatro'],
  en: ['correct the brufen dose, it was two, no, three ml', 'hang on the brufen I put down was wrong, it wasn\'t five it was three, no, three and a half', 'I logged five ml of brufen but it was three, wait no, four', 'change the brufen from two to three, no, two and a half ml', 'actually the brufen was five, no wait, four ml'],
  es: ['corrige la dosis del brufen, fueron dos, no, tres ml', 'el brufen que apunté estaba mal, no fueron cinco, fueron tres, no, cuatro ml', 'en realidad el brufen fueron dos ml, no, dos y medio', 'puse cinco ml de brufen pero eran tres, no, cuatro'],
  fr: ["corrige la dose de brufen, c'était deux, non, trois ml", "le brufen que j'ai noté était faux, c'était pas cinq mais trois, non, quatre ml", "en fait le brufen c'était deux ml, non, deux et demi", "j'ai mis cinq ml de brufen mais c'était trois, non, quatre"]
};
/* uma toma nova, com a emenda dita na mesma frase: fica uma, com o último valor */
const NOVA = { pt: ['dei-lhe dois ml de brufen, não, dois e meio', '2,5 ml'], 'pt-BR': ['dei dois ml de brufen não três ml', '3 ml'], en: ['I gave her two ml of brufen, no, two point five', '2.5 ml'], es: ['le di dos ml de brufen, no, dos y medio', '2,5 ml'], fr: ["je lui ai donné deux ml de brufen, non, deux et demi", '2,5 ml'] };
(async () => {
  const { chromium } = require('playwright'), s = await S.site(S.APP), b = await chromium.launch();
  await Promise.all(Object.keys(F).map(async l => {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 393, height: 800 } }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: new Date('2026-12-23T15:20:00') });
    await p.addInitScript(l => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('lang', l); s('hideInstall', true); }, l);
    await p.goto(s.url); await p.waitForFunction(() => typeof askRun === 'function' && typeof lgTalk === 'function' && typeof scOpen === 'function'); await p.evaluate(() => setS({ name: 'Bebé', dob: '2026-10-23', meds: [] }, true));
    const diz = (t, m) => p.evaluate(async ([t, m]) => { document.body.classList.remove('open'); lgDraft = []; lgW = null; SC = null; (m ? lgTalk : lgSubmit)(t); await new Promise(r => setTimeout(r, 20)); return { draft: lgDraft.map(r => [r.k, r.dose || ''].join(' ')), sc: !!SC, tx: document.querySelector('#sheet').innerText.replace(/\s+/g, ' ').slice(0, 260), n: list('med').length + list('note').length }; }, [t, m]);
    for (const com of [0, 1]) { if (com) await p.evaluate(() => put({ id: 'm1', k: 'med', name: 'Brufen', dose: '5 ml', ts: Date.now() - 72e5 }));
      for (const m of [0, 1]) for (const t of F[l]) { const r = await diz(t, m); ok(`${l} ${m ? 'conversa' : 'texto'} ${com ? 'com' : 'sem'} a toma no diário «${t}»`, r.sc && !r.draft.length && r.n === com && (!com || /Brufen · 5 ml/.test(r.tx)), r); }
      const r = await diz(NOVA[l][0], 0); ok(`${l} toma nova «${NOVA[l][0]}»: uma, com ${NOVA[l][1]}`, r.draft.join() === 'med ' + NOVA[l][1], r); }
    ok(l + ': sem erros na página', !errs.length, errs.slice(0, 3)); await c.close();
  }));
  await b.close(); console.log(`${n - bad}/${n} passaram`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
