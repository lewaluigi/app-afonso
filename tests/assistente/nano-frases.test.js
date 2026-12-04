'use strict';
/* 100 frases difíceis (corpus-nano.js, 20 por língua: pt, pt-BR, en, es, fr), escritas à parte sem ver o código.
   Compara o que vai para a confirmação (ou para as perguntas de seguimento) com o nlu.js sozinho e com o nlu.js mais o
   Gemini Nano simulado. O Nano simulado responde o esperado, em JSON do esquema, mas falha de propósito numa em cada
   cinco frases em que é chamado (JSON inválido, valor absurdo, tipo desconhecido, demora de 3 s): nesses casos tem de
   ficar o resultado do nlu.js. Os ganhos com o modelo verdadeiro serão menores do que os daqui: este teste mede o
   caminho (quando se chama, validação, recurso ao nlu.js), não a qualidade do modelo.
   Falha se uma frase certa só com o nlu.js ficar errada com o Nano, ou se uma resposta errada do Nano passar.
   Uso: node tests/assistente/nano-frases.test.js [url] [--falhas] */
const { chromium } = require('playwright'); const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
const CORPUS = require('./corpus-nano.js');
const url = process.argv.slice(2).find(a => a.startsWith('http')) || 'http://127.0.0.1:8767/', SHOW = process.argv.includes('--falhas');

// The expected records, as the model would answer them (the schema of NANO_INSTR).
function gold(exp) {
  return JSON.stringify({ records: exp.map(e => {
    const r = { type: e.k };
    if (e.at) r.time = e.at; if (e.ago != null) r.minutes_ago = e.ago;
    if (e.min != null) r.duration_min = e.min; if (e.side) r.side = e.side;
    if (e.ml != null && e.k !== 'temp') { r.amount = e.ml; r.unit = 'ml'; } if (e.milk) r.milk = e.milk;
    if (e.w) r.wet = true; if (e.d) r.dirty = true; if (e.col) r.color = e.col; if (e.cons) r.consistency = e.cons;
    if (e.c != null) { r.temp = e.c; r.temp_unit = 'C'; } if (e.med) r.medicine = e.med; if (e.food) r.foods = e.food;
    return r;
  }) });
}

(async () => {
  const b = await chromium.launch(), res = { nlu: 0, nano: 0, asked: 0, accepted: 0, dropped: 0, worse: [], leaked: [], byLang: {} }, fails = [];
  for (const lang of ['pt', 'pt-BR', 'en', 'es', 'fr']) {
    const rows = CORPUS.filter(r => r[0] === lang);
    const ctx = await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(ANDROID_TESTES, {});
    await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
    await p.goto(url); await p.waitForTimeout(300);
    const dm = demo(200, Date.now()); await p.evaluate(([recs, s]) => { setS(s, true); for (const r of recs) put({ ...r }, true); render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds }]);
    await p.waitForTimeout(1600);
    const out = await p.evaluate(async ([rows, golds]) => {
      const now = Date.now(), MINS = 60e3, norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
      // what would be shown: records of the confirmation sheet, or the record the follow-up questions start from
      const canon = r => {
        if (r._need) return { k: r._need.kind === 'feed' ? 'feed' : r._need.kind, side: r._need.side || undefined, min: r._need.min || undefined, milk: r._need.milk || undefined };
        if (r._upd) return { k: 'wake', ts: r.end };
        if (r.k === 'feed') { if (r.m === 'breast') { const l = r.lm || 0, rr = r.rm || 0; return { k: 'breast', side: l > 0 && rr > 0 ? 'B' : l > 0 ? 'L' : rr > 0 ? 'R' : r.s0 && r.s1 && r.s0 !== r.s1 ? 'B' : r.s1 || r.s0, min: Math.round(l + rr) || Math.round((r.end - r.ts) / MINS) || undefined, ts: r.ts, end: r.end }; } if (!r.m) return { k: 'feed', ts: r.ts }; if (r.m === 'bottle') return { k: 'bottle', ml: r.ml, milk: r.milk, ts: r.ts }; return { k: 'solid', food: r.food, ts: r.ts }; }
        if (r.k === 'sleep') return { k: 'sleep', min: r.end ? Math.round((r.end - r.ts) / MINS) : undefined, ts: r.ts };
        if (r.k === 'tummy') return { k: 'tummy', min: Math.round((r.end - r.ts) / MINS), ts: r.ts };
        if (r.k === 'med') return { k: 'med', med: r.name, ts: r.ts };
        return { ...r, ts: r.ts };
      };
      const atMs = (hhmm) => { const [h, m] = hhmm.split(':').map(Number), d = new Date(now); d.setHours(h, m, 0, 0); let t = d.getTime(); if (t > now + 5 * MINS) t -= 864e5; return t; };
      const same = (got, exp) => {
        if (got.length !== exp.length) return false;
        return exp.every((e, i) => {
          const g = canon(got[i]);
          if (g.k !== e.k) return false;
          if (e.side && g.side !== e.side) return false;
          if (e.min != null && !(Math.abs((g.min || 0) - e.min) <= 1)) return false;
          if (e.ml != null && e.k !== 'temp' && !(Math.abs((g.ml || 0) - e.ml) <= 2)) return false;
          if (e.milk && g.milk !== e.milk) return false;
          if (e.w && !g.w) return false; if (e.d && !g.d) return false;
          if (e.col && g.col !== e.col) return false; if (e.cons && g.cons !== e.cons) return false;
          if (e.c != null && !(Math.abs((g.c || 0) - e.c) < 0.06)) return false;
          if (e.med && !(norm(g.med).includes(norm(e.med).split(' ')[0]) || norm(e.med).includes(norm(g.med).split(' ')[0] || '#'))) return false;
          if (e.food && !(norm(g.food) && (norm(g.food).includes(norm(e.food)) || norm(e.food).includes(norm(g.food))))) return false;
          const ts = e.k === 'breast' && e.ago == null && !e.at ? null : g.ts; // a breastfeed told without a time ends now
          if (e.ago != null && !(ts != null && Math.abs(ts - (now - e.ago * MINS)) <= 3 * MINS)) return false;
          if (e.at && !(ts != null && [0, 12, -12].some(h => Math.abs(ts - atMs(e.at) - h * 36e5) <= 3 * MINS))) return false;
          return true;
        });
      };
      const prep = exp => {
        // a sleep going on for "acordou"; none for "adormeceu"
        for (const r of list('sleep').filter(r => !r.end)) put({ ...r, end: r.ts + 30 * MINS }, true);
        if (exp.some(e => e.k === 'wake')) put({ id: 'tst-sleep-' + Math.random().toString(36).slice(2, 8), k: 'sleep', ts: now - 20 * 36e5 }, true);
      };
      // what the confirmation would show; a conflict between the rules and the model is asked, so the person picks the right one
      const nluPlan = text => { const plan = lgPlan(text); return { plan, show: plan.recs }; };
      const picked = m => { const recs = m.recs.map(r => ({ ...r })); for (const a of m.asks) { if (a.f === 'pick') lgSetVal(recs[a.i], a.field, a.b); if (a.f === 'kind') recs[a.i] = { ...a.alt }; } return recs; };
      const res = [];
      for (let i = 0; i < rows.length; i++) {
        const [, text, exp] = rows[i]; prep(exp);
        const a = nluPlan(text), nluOk = same(a.show, exp);
        let used = false, accepted = false, show = a.show, fault = null;
        if (NANO_ON() && nanoWanted(a.plan, text)) {
          used = true;
          // one in five calls fails on purpose
          const k = res.filter(x => x.used).length % 5;
          fault = k === 4 ? ['json', 'absurd', 'type', 'slow'][Math.floor(res.filter(x => x.used).length / 5) % 4] : null;
          window.__nano.mode = fault && fault !== 'slow' ? fault : 'gold'; window.__nano.delay = fault === 'slow' ? 3000 : 150; window.__nano.answer = golds[i];
          const c = await nanoUnderstand(text, Date.now());
          if (c) { accepted = true; const m = lgMerge(a.plan, c.recs); show = m.recs; if (m.asks.some(x => x.f === 'pick' || x.f === 'kind') && !same(show, exp) && same(picked(m), exp)) show = picked(m); }
        }
        res.push({ text, used, accepted, fault, nluOk, nanoOk: same(show, exp), got: JSON.stringify(show.map(canon)).slice(0, 220) });
      }
      return res;
    }, [rows, rows.map(r => gold(r[2]))]);
    const L = res.byLang[lang] = { n: rows.length, nlu: 0, nano: 0 };
    for (const r of out) {
      if (r.nluOk) { res.nlu++; L.nlu++; } if (r.nanoOk) { res.nano++; L.nano++; }
      if (r.used) res.asked++; if (r.accepted) res.accepted++; if (r.used && !r.accepted) res.dropped++;
      if (r.nluOk && !r.nanoOk) res.worse.push(lang + ': ' + r.text + ' → ' + r.got);
      if (r.fault && r.accepted) res.leaked.push(lang + ': ' + r.text + ' (' + r.fault + ')');
      if (!r.nanoOk && SHOW) fails.push(`${lang} · ${r.used ? r.accepted ? 'Nano' : 'Nano descartado' : 'só nlu'} · ${r.text}\n      ${r.got}`);
    }
    if (errs.length) res.worse.push(lang + ': erros na página: ' + errs.join(' | '));
    await ctx.close();
  }
  await b.close();
  console.log('Língua   nlu.js sozinho   nlu.js + Nano simulado');
  for (const [l, v] of Object.entries(res.byLang)) console.log(`${l.padEnd(8)} ${String(v.nlu).padStart(3)}/${v.n}           ${String(v.nano).padStart(3)}/${v.n}`);
  console.log(`Total    ${res.nlu}/100           ${res.nano}/100`);
  console.log(`Nano chamado em ${res.asked} frases (nlu.js sem certeza ou com pormenor em falta): ${res.accepted} aceites, ${res.dropped} descartadas (falhas de propósito: JSON inválido, absurdo, tipo desconhecido, demora).`);
  if (SHOW) console.log('\nAinda erradas:\n  ' + fails.join('\n  '));
  if (res.worse.length) console.log('\n✗ Pior com o Nano:\n  ' + res.worse.join('\n  '));
  if (res.leaked.length) console.log('\n✗ Resposta errada do Nano aceite:\n  ' + res.leaked.join('\n  '));
  const bad = res.worse.length + res.leaked.length;
  console.log(bad ? `${bad} falhas` : 'Sem falhas: nada piorou e nenhuma resposta errada passou.');
  process.exit(bad ? 1 : 0);
})();
