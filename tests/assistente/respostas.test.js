'use strict';
/* Respostas do assistente no navegador: carrega a versão de testes da app, junta nlu.js, askdata.js e answer.js
   (ainda não ligados à app), põe dados de demonstração e faz perguntas.
   Uso: node tests/assistente/respostas.test.js [url] [--textos]   (url por omissão: http://127.0.0.1:8767/) */
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright');
const { demo } = require('./demo.js');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/', dumpTexts = process.argv.includes('--textos');
const ROOT = path.join(__dirname, '../../web-beta/');
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const Q = {
  pt: ['quando mamou?', 'quantas fraldas hoje?', 'quanto dormiu esta noite', 'está a dormir mais?', 'hoje vs ontem fraldas', 'quando é a próxima mamada', 'quando é a próxima vacina', 'é normal dormir tanto?', 'quanto pesa', 'o que fazer com as cólicas', 'não respira bem', 'como partilho com o outro telemóvel', 'regista biberão de 90', 'obrigado', 'estou exausta', 'o que aconteceu esta noite', 'qual é o próximo lado', 'quanto leite na reserva', 'que idade tem', 'já dei a vitamina?', 'quantos ml bebeu hoje', 'cocó', 'quantas fraldas na semana', 'xpto abc def', 'quando foi o último banho', 'quantas mamadas ontem', 'qual o sono mais longo esta semana', 'quanta temperatura'],
  'pt-BR': ['quando ele mamou?', 'quantas mamadeiras hoje', 'tá dormindo mais?', 'como compartilho com o pai'],
  en: ['when did he last feed?', 'how many nappies today', 'how long did she sleep last night', 'is he sleeping more?', 'next feed', 'is it normal to poo 5 times a day', 'what can i do for colic', 'she is not breathing', 'how do i share with my partner', 'thanks', 'what happened overnight', 'which side next', 'how old is she', 'did we give the vitamin today', 'how many feeds yesterday'],
  es: ['¿cuándo mamó?', 'cuántos pañales hoy', 'cuánto durmió anoche', '¿está durmiendo más?', 'próxima toma', 'qué hacer con los cólicos', 'no respira', 'cómo comparto con mi pareja', 'gracias', 'qué pasó esta noche', 'qué lado toca', 'cuántas tomas ayer'],
  fr: ['quand a-t-il tété ?', 'combien de couches aujourd hui', 'combien de temps a-t-il dormi cette nuit', 'est-ce qu il dort plus ?', 'prochaine tétée', 'que faire pour les coliques', 'il ne respire pas', 'comment partager avec mon conjoint', 'merci', 'que s est-il passé cette nuit', 'quel sein maintenant', 'combien de tétées hier']
};
const EVIL = '<img src=x onerror="window.__xss=1">"\'&';
(async () => {
  const b = await chromium.launch(), texts = new Set();
  for (const [age, langs] of [[21, ['pt', 'pt-BR', 'en', 'es', 'fr']], [122, ['pt', 'en']], [274, ['pt', 'fr']], [null, ['pt']]]) for (const lang of langs) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.addInitScript(([lang]) => { if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', lang); set('country', 'PT'); set('hideInstall', true); sessionStorage.setItem('s', 1); }, [lang]);
    await p.goto(url); await p.waitForTimeout(300);
    await p.waitForFunction(() => window.askWarm === true, null, { timeout: 15000 }).catch(() => ok(false, 'T-104w: o assistente não se preparou com a app parada')); // (ninguém pergunta no primeiro segundo; o limite de 100 ms por resposta não mudou)
    if (!await p.evaluate(() => typeof askRun === 'function')) for (const f of ['nlu.js', 'askdata.js', 'answer.js']) await p.addScriptTag({ url: new URL(f, url).href });
    const now = Date.now(), dm = age == null ? null : demo(age, now);
    await p.evaluate(([recs, settings]) => {
      if (settings) { setS(settings, true); for (const r of recs) put({ ...r }, true); }
      // words of the Portuguese texts that never appear in this language's translations: left untranslated
      const W = t => String(t).toLowerCase().normalize('NFC').match(/[a-zà-ÿ]{3,}/g) || [];
      const pt = new Set(TR.flatMap(r => W(r[0]))), col = { en: 1, es: 2, fr: 3 }[LANG], tg = new Set(col ? TR.flatMap(r => W(r[col])) : []);
      for (const k in KB_L[LANG] || {}) for (const x of KB_L[LANG][k].flat(2)) for (const w of W(x)) tg.add(w);
      window.untranslated = text => col ? [...new Set(W(text).filter(w => pt.has(w) && !tg.has(w)))] : [];
      Object.assign(A, ASK_ACTIONS); const d = document.createElement('div'); d.id = 'askout'; document.body.prepend(d); render(true);
    }, [dm ? dm.recs : [], dm ? { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds, bw: 3.3 } : null]);
    const tag = `[${age == null ? 'sem dados' : age + ' dias'} · ${lang}]`;
    for (const q of Q[lang] || Q.pt) {
      const r = await p.evaluate(q => { const c0 = askState.ctx, t0 = performance.now(); const A = askRun(q); let ms = performance.now() - t0; const c1 = askState.ctx; /* one time alone may hold a pause of the machine: over the limit, the same question is timed twice more and the middle one counts, as in tempo.test.js */ if (ms >= 100) { const M = [ms]; for (let i = 0; i < 2; i++) { askState.ctx = c0; const t = performance.now(); askRun(q); M.push(performance.now() - t); } ms = M.sort((a, b) => a - b)[1]; askState.ctx = c1; } const el = document.getElementById('askout'); return { ms, html: el.innerHTML, text: el.innerText, intent: A && A.intent, leaves: [...el.querySelectorAll('*')].flatMap(e => [...e.childNodes].filter(x => x.nodeType === 3 && x.nodeValue.trim()).map(x => x.nodeValue.trim())) }; }, q);
      ok(r.text.trim().length > 3, `${tag} "${q}": resposta vazia`);
      ok(!/undefined|NaN|null|\[object/.test(r.text), `${tag} "${q}": valor estranho na resposta: ${r.text.slice(0, 160)}`);
      ok(r.ms < 100, `${tag} "${q}": ${r.ms.toFixed(1)} ms`);
      if (lang === 'pt') r.leaves.forEach(x => texts.add(x));
      if (!/^pt/.test(lang)) { const bad = await p.evaluate(leaves => leaves.filter(x => !x.includes('Primeiro banho na banheira grande') && untranslated(x).length).map(x => x + ' [' + untranslated(x).join(',') + ']'), r.leaves); ok(!bad.length, `${tag} "${q}": texto por traduzir: ${bad.slice(0, 3).join(' | ')}`); }
    }
    // the reading on top: change period and kind, the answer is redone at once
    if (age === 21 && lang === 'pt') {
      await p.evaluate(() => askRun('quantas fraldas hoje'));
      const a = await p.$eval('#askout .askbig', e => e.textContent);
      await p.click('#askout [data-a="askp"][data-v="yday"]'); const b2 = await p.$eval('#askout .askint small', e => e.textContent);
      ok(/ontem/.test(b2), 'mudar o período para ontem: ' + b2);
      await p.click('#askout [data-a="askk"][data-v="dirty"]'); const c = await p.$eval('#askout .askint small', e => e.textContent);
      ok(/cocó/.test(c) && /ontem/.test(c), 'mudar o tipo mantém o período: ' + c);
      await p.evaluate(() => askRun('quantas pupus hoje'));
      await p.click('#askout [data-a="askk"][data-v="dirty"]');
      const voc = await p.evaluate(() => LS.get('askVocab', {}));
      ok(voc.pupus === 'dirty', 'a correção do tipo fica no vocabulário local: ' + JSON.stringify(voc));
      const again = await p.evaluate(() => { askState.ctx = null; const A = askRun('quantas pupus ontem'); return A.interp && A.interp.kind; });
      ok(again === 'dirty', 'a palavra aprendida é usada na pergunta seguinte: ' + again);
      // clarification: two options and "Outra coisa"
      await p.evaluate(() => { askState.ctx = null; askRun('cocó'); });
      const opts = await p.$$eval('#askout .askopts button', e => e.map(x => x.textContent));
      ok(opts.length === 3 && /Outra coisa/.test(opts[2]), 'esclarecimento com duas opções e "Outra coisa": ' + opts.join(' | '));
      await p.click('#askout [data-a="askopt"][data-v="0"]');
      ok(await p.$('#askout .askbig') !== null, 'escolher uma opção responde logo');
      // period doubt
      await p.evaluate(() => { askState.ctx = null; askRun('quantas fraldas na semana'); });
      { const w = await p.evaluate(() => [document.querySelectorAll('#askout .askopts button').length, (document.querySelector('#askout .askbig') || {}).textContent || '']); ok(w[0] >= 2 || /\d/.test(w[1]), 'pergunta com semana: responde com um número ou pergunta qual: ' + JSON.stringify(w)); }
      // follow-up
      const f = await p.evaluate(() => { askState.ctx = null; askRun('quantas fraldas hoje'); const A = askRun('e ontem?'); return A.interp && A.interp.period && A.interp.period.p; });
      ok(f === 'yday', 'seguimento "e ontem?" mantém o tipo e muda o período: ' + f);
      // user text never reaches the page unescaped
      await p.evaluate(e => { askState.ctx = null; askRun(e); askRun('regista ' + e); askRun('quando ' + e); }, EVIL);
      const xss = await p.evaluate(() => [window.__xss || 0, document.querySelectorAll('#askout img').length]);
      ok(xss[0] === 0 && xss[1] === 0, 'texto do utilizador sempre escapado: ' + JSON.stringify(xss));
      // read aloud: the button is there and builds the sentence in the app language
      await p.evaluate(() => { askState.ctx = null; askRun('quantas fraldas hoje'); }); ok(await p.$('#askout [data-a="askspeak"]') !== null || !await p.evaluate(() => 'speechSynthesis' in window), 'botão de ler em voz alta');
    }
    // danger to life: one sentence with the emergency number, one big button, nothing about SNS 24 on top
    if (age === 21) {
      const SEV = { pt: ['não respira', 'o bebé está roxo', 'não reage', 'está a ter uma convulsão', 'engasgou-se e não respira bem'], 'pt-BR': ['ele não tá respirando', 'boca roxa', 'engasgou'], en: ['baby is not breathing', 'her lips are blue', 'he is having a seizure', 'she is choking', 'he is unresponsive'], es: ['no respira', 'está morado', 'tiene una convulsión', 'se ha atragantado', 'no reacciona'], fr: ['il ne respire plus', 'elle devient bleue', 'il fait une convulsion', 'elle s étouffe', 'il ne réagit pas'] }[lang];
      for (const q of SEV) {
        const r = await p.evaluate(q => { askState.ctx = null; askRun(q); const el = document.getElementById('askout'), al = el.querySelector('.alert.severe'), btn = al && al.querySelector('a.callbig'); return { sev: !!al, head: al ? al.querySelector('.sev').textContent : '', href: btn ? btn.getAttribute('href') : '', bw: btn ? btn.getBoundingClientRect().width : 0, aw: al ? al.getBoundingClientRect().width : 1, inAlert: al ? al.textContent : '' }; }, q);
        ok(r.sev && /\b112\b/.test(r.head) && r.href === 'tel:112' && r.bw >= r.aw * 0.8 && !/SNS|808/.test(r.inAlert), `${tag} risco de vida "${q}": ${JSON.stringify(r)}`);
      }
      const other = await p.evaluate(() => { askState.ctx = null; askRun(LANG === 'en' ? 'she has a fever of 39' : LANG === 'es' ? 'tiene fiebre de 39' : LANG === 'fr' ? 'elle a de la fièvre à 39' : 'tem febre de 39'); return [!!document.querySelector('#askout .alert.severe'), !!document.querySelector('#askout .alert.red')]; });
      ok(!other[0] && other[1], `${tag} febre continua como alarme normal, não de risco de vida: ${other}`);
    }
    if (age === null) { const r = await p.evaluate(() => { askState.ctx = null; return askRun('quando mamou').empty; }); ok(r === true, 'sem dados: diz que não há registos e não inventa'); }
    if (lang === 'pt' && age === 274) { const v = await p.evaluate(() => { localStorage.setItem('bt:viewer', 'true'); return [askRun('regista biberão de 90').lead, askRun('quando mamou').act]; }); ok(/só de leitura/.test(v[0]) && !v[1], 'modo só de leitura: pergunta sim, regista não: ' + JSON.stringify(v)); }
    ok(!errs.length, `${tag} erros na página: ${errs.join(' | ')}`);
    await ctx.close();
  }
  if (dumpTexts) fs.writeFileSync(path.join(__dirname, '../../../textos-assistente.txt'), [...texts].sort().join('\n'));
  console.log(`${n - fails}/${n} verificações passaram`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
