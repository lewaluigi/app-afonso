'use strict';
/* Gravação contínua simulada ("modo conversa"), da voz aos registos na confirmação:
     node tests/voz/conversas.js [--n 5000] [--relatorio ficheiro.md]
   - Gerador de conversas: 1 a 5 minutos, 2 a 10 ações, em várias frases do gerador, com palavras de enchimento
     ("olha", "pronto", "deixa-me ver"…), "depois"/"a seguir", correções, horas relativas e ruído do ditado.
   - Cada conversa é cortada em sessões do reconhecedor do Android: nas pausas e às vezes a meio da frase, com
     resultados parciais perdidos, parciais repetidos, sessões que acabam só com o parcial e sessões que repetem o fim
     da anterior. As sessões juntam-se com o código da app (conversa.js).
   - Invariantes: nenhuma palavra perdida nem a mais ao juntar as sessões; na confirmação, nenhum registo perdido,
     nenhum a mais, nada inventado e as horas certas ou a amarelo.
   Sai com erro se uma palavra se perder ou sobrar, se um valor sair dos limites ou houver um erro; com --estrito,
   também com registos perdidos, a mais, inventados ou horas erradas sem amarelo. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const G0 = require('./gerador.js'), { frase, ruido, rng } = G0, LANGS = process.argv.includes('--linguas') ? process.argv[process.argv.indexOf('--linguas') + 1].split(',') : G0.LANGS, // (--linguas fr: only some, to look at one)
  { avaliar } = require('./avaliar.js');
const { cvNew, cvHear, cvEnd, cvText, cvWords } = require('../../web-beta/conversa.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const STRICT = process.argv.includes('--estrito'), N = +arg('--n', 5000), SEED = +arg('--semente', 4242), ROOT = path.resolve(arg('--raiz', path.join(__dirname, '..', '..', 'web-beta'))), OUT = arg('--relatorio', null);
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

// what people say between the records, that is not a record
const FILL = {
  pt: ['olha', 'pronto', 'deixa-me ver', 'acho que', 'foi feito', 'tranquilo', 'então'],
  'pt-BR': ['olha', 'pronto', 'deixa eu ver', 'acho que', 'foi feito', 'tranquilo', 'então'],
  en: ['well', 'okay so', 'let me see', 'I think', 'that was it', 'all good', 'so'],
  es: ['mira', 'vale', 'a ver', 'creo que', 'ya está', 'tranquilo', 'entonces'],
  fr: ['alors', 'bon', 'voyons', 'je crois que', "c'est fait", 'tranquille', 'donc']
};
// kinds that people do twice in a row, and the words that say it is another one
const REPEAT = ['breast', 'bottle', 'nappy', 'solid', 'pump', 'temp', 'med', 'tummy', 'symptom'];
const AGAIN = { pt: ['outra vez', 'de novo'], 'pt-BR': ['de novo', 'outra vez'], en: ['again'], es: ['otra vez', 'de nuevo'], fr: ['encore', 'de nouveau'] };
const ALSO = { pt: ['também'], 'pt-BR': ['também'], en: ['also'], es: ['también'], fr: ['aussi'] };
const AND = { pt: 'e', 'pt-BR': 'e', en: 'and', es: 'y', fr: 'et' };
const S_REP = { n: 0 };
// sentence starters that do not change the time
const THEN = { pt: ['depois', 'a seguir'], 'pt-BR': ['depois', 'em seguida'], en: ['then', 'after that'], es: ['después', 'luego'], fr: ['ensuite', 'après'] };
const ENDS = { pt: ['foi feito', 'tranquilo'], 'pt-BR': ['foi feito', 'tranquilo'], en: ['that was it', 'all good'], es: ['ya está', 'tranquilo'], fr: ["c'est fait", 'tranquille'] };

// One conversation: phrases of the generator, 2 to 10 actions, with fillers and noise.
function conversa(R, lang) {
  const want = R.int(2, 10), said = [], exp = []; let n = 0, kinds = [], guard = 0;
  while (n < want && guard++ < 40) {
    const f = frase(R, lang);
    // "acordou" only closes a sleep that was going on before the conversation; one sleep at most
    if (f.kinds.includes('woke') && said.length || f.kinds.includes('sleep') && kinds.includes('sleep') || f.kinds.includes('woke') && kinds.includes('woke')) continue;
    if (n + f.exp.length > 10) continue;
    let t = ruido(f.text, lang, R.pick([0, 0, 1, 1, 2]), R).replace(/[.]$/, '');
    const startsTime = /^\d|^(às|as|à|a las|à|at|il y a|há|ha|hace|vers|por volta|cerca)\b/i.test(t);
    if (said.length && !startsTime && R.chance(0.25)) t = R.pick(THEN[lang]) + ' ' + t[0].toLowerCase() + t.slice(1);
    if (R.chance(0.3)) t = R.pick(FILL[lang].slice(0, 4)) + ' ' + t[0].toLowerCase() + t.slice(1);
    if (said.length && key(said[said.length - 1]) === key(t)) continue;
    said.push(t); if (R.chance(0.15)) said.push(R.pick(ENDS[lang]));
    exp.push(...f.exp); kinds.push(...f.kinds); n += f.exp.length;
    // one more of the same kind right after ("fralda com xixi. depois fralda com cocó", "mamou na esquerda e também na
    // direita", "fez cocó outra vez"): two records, never joined into one
    const K = f.kinds[f.kinds.length - 1];
    for (let rep = 0; rep < 2 && REPEAT.includes(K) && n < 10 && R.chance(rep ? 0.3 : 0.6); rep++) {
      // most of the time with a value close to the last one (90 and 100 ml, 10 and 12 minutes, 37,8 and 38,1)
      const val = e => e && (e.ml != null ? e.ml : e.min != null ? e.min : e.c != null ? e.c : e.dose ? parseFloat(String(e.dose).replace(',', '.')) : null), v0 = val(exp[exp.length - 1]), near = v0 != null && R.chance(0.7);
      let g = null; for (let z = 0; z < 300 && !g; z++) { const x = frase(R, lang); if (x.exp.length === 1 && x.kinds[0] === K && !x.corrected && (!near || z > 250 || val(x.exp[0]) != null && val(x.exp[0]) !== v0 && Math.abs(val(x.exp[0]) - v0) <= Math.max(0.5, 0.35 * v0))) g = x; }
      if (g) {
        let u = ruido(g.text, lang, R.pick([0, 0, 1, 2]), R).replace(/[.]$/, ''); u = u[0].toLowerCase() + u.slice(1);
        const how = R.pick(['then', 'then', 'again', 'also']);
        u = how === 'again' ? u + ' ' + R.pick(AGAIN[lang]) : R.pick(how === 'also' ? ALSO[lang] : THEN[lang]) + ' ' + u;
        // in the same sentence, or after a pause
        if (R.chance(0.35)) said[said.length - 1] += R.pick([', ', ' e ', ' ']).replace(' e ', ' ' + AND[lang] + ' ') + u; else said.push(u);
        exp.push(...g.exp); kinds.push(K); n += 1; S_REP.n++;
      }
    }
  }
  return { lang, said, exp, kinds, sleeping: kinds.includes('woke') };
}

// The recogniser: one session per pause (and sometimes a cut in the middle of a phrase), partial results on the way.
function sessoes(R, said) {
  const segs = [];
  for (const s of said) {
    const w = s.split(/\s+/).filter(Boolean);
    if (w.length >= 6 && R.chance(0.2)) { const c = R.int(2, w.length - 3); segs.push(w.slice(0, c), w.slice(c)); } // a pause mid-sentence
    else if (segs.length && R.chance(0.15)) segs[segs.length - 1].push(...w); // no pause between two phrases
    else segs.push(w);
  }
  const ev = []; let prevPartial = false;
  segs.forEach((w, i) => {
    let heard = w;
    // the recogniser repeats the end of the last session at the start of this one

    for (let k = 1; k <= heard.length; k++) { if (k < heard.length && R.chance(0.35)) continue; ev.push(['p', heard.slice(0, k).join(' ')]); if (R.chance(0.1)) ev.push(['p', heard.slice(0, k).join(' ')]); }
    prevPartial = !R.chance(0.8);
    if (!prevPartial) ev.push(['f', heard.join(' ')]); // else: the session ends with only its partial result
    ev.push(['end', R.chance(0.1) ? 'no-speech' : '']);
    // the same final result delivered twice (a second session with the same text)
    if (!prevPartial && heard.length >= 2 && R.chance(0.03)) ev.push(['f', heard.join(' ')], ['end', '']);
  });
  // a few empty sessions (silence)
  for (let k = R.int(0, 2); k > 0; k--) { const at = ev.map((e, i) => e[0] === 'end' ? i + 1 : -1).filter(i => i > 0); ev.splice(R.pick([0, ...at]), 0, ['end', 'no-speech']); }
  return { segs, ev };
}
function juntar(ev) {
  let now = 1e6; const s = cvNew(now);
  for (const [t, x] of ev) { now += 400; if (t === 'p') cvHear(s, x, false); else if (t === 'f') cvHear(s, x, true); else cvEnd(s, x, now); }
  return cvText(s, false);
}
const key = w => String(w).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const keys = t => cvWords(t).map(key).filter(Boolean);

function serve() {
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const srv = http.createServer((q, s) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
    fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(b); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}
async function page(b, url, lang) {
  const ctx = await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang, timezoneId: TZ }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
  if (process.env.DOUBT) await p.addInitScript(d => { window.LG_DOUBT = d; }, process.env.DOUBT.split(',').map(Number));
  await p.goto(url); await p.waitForTimeout(400);
  await p.evaluate(() => {
    setS({ name: 'Bebé', dob: new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), meds: [{ id: 'm1', name: 'Vitamina D', at: '09:00' }] }, true); render(true);
    // the whole text, read the way "Parar e perceber" reads it: talk mode, then sorted by time
    window.__talk = items => items.map(({ text, now, sleeping }) => {
      let plan, err = null;
      // the text as the app reads it after the microphone: repaired with the model of phrases (test version)
      if (typeof frFix === 'function') text = frFix(text, now, true).text;
      try { plan = lgPlan(text, now, { talk: true, sleep: sleeping ? { ts: now - 30 * 3600e3 } : null }); if (typeof nbHours === 'function') plan = nbHours(plan, now, { talk: true, sleep: sleeping ? { ts: now - 30 * 3600e3 } : null }); plan = lgSortPlan(plan); }
      catch (e) { err = String(e && e.stack || e).slice(0, 300); plan = { recs: [], asks: [] }; }
      return { recs: plan.recs, asks: plan.asks, err, brief: typeof lgBrief === 'function' && plan.recs.length ? plan.recs.filter(r => !r._unk).length : 0 };
    });
  });
  // the model of baby phrases of this language (frases.js), when the version has it: loaded before measuring
  await p.evaluate(() => typeof frLoad === 'function' && frLoad()); await p.waitForFunction(() => typeof frModel !== 'function' || !NB_ON() || !!frModel(), null, { timeout: 15000 }).catch(() => { });
  return { p, ctx, errs };
}
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

(async () => {
  const srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/index.html`, b = await chromium.launch();
  const R0 = {}, bad = [], fails = [], open = [];
  await Promise.all(LANGS.map(async lang => {
    const R = rng(SEED + [...lang].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), pg = await page(b, url, lang);
    const S = R0[lang] = { n: 0, acts: 0, segs: 0, mid: 0, rep: 0, partOnly: 0, wordsLost: 0, wordsExtra: 0, lost: 0, extra: 0, extraHl: 0, dupHl: 0, invented: 0, valBad: 0, timeBad: 0, hl: 0, unk: 0, limits: 0, errs: 0, perfect: 0, mins: 0 };
    const items = [];
    for (let i = 0; i < N; i++) {
      const c = conversa(R, lang), { segs, ev } = sessoes(R, c.said), text = juntar(ev);
      // no word lost nor added between sessions
      const a = keys(c.said.join(' ')), g = keys(text);
      if (a.join(' ') !== g.join(' ')) { const lostW = a.filter(w => !g.includes(w)).length, extraW = Math.max(0, g.length - a.length); S.wordsLost += lostW || (g.length < a.length ? 1 : 0); S.wordsExtra += extraW; fails.push({ lang, kind: 'palavras', said: c.said.join(' | '), text }); }
      S.segs += segs.length; S.rep += ev.filter(e => e[0] === 'end').length - segs.length; S.partOnly += segs.length - ev.filter(e => e[0] === 'f').length;
      S.mins += Math.min(5, Math.max(1, a.length / 110)); // about 110 words a minute, with pauses
      items.push({ text, now: dayStart() + R.int(0, 1439) * 60e3, sleeping: c.sleeping, c });
    }
    for (let i = 0; i < items.length; i += 250) {
      const part = items.slice(i, i + 250), out = await pg.p.evaluate(a => __talk(a), part.map(({ text, now, sleeping }) => ({ text, now, sleeping })));
      out.forEach((o, k) => {
        const it = part[k], res = avaliar(it.c.exp, o, it.now, { hqOk: true, best: true });
        if (process.argv.includes('--motivos')) { S.why = S.why || {}; for (const r of o.recs) if (r._hq && !r._unk) S.why[r._hq.why] = (S.why[r._hq.why] || 0) + 1; if (process.env.MOTEX) { S.ex = S.ex || []; if (S.ex.length < 40 && o.recs.some(r => r._hq && r._hq.why === process.env.MOTEX && !r._unk)) S.ex.push({ text: it.text, now: it.now, recs: o.recs.filter(r => !r._unk).map(r => ({ k: r.k, m: r.m, t: new Date(r.ts).toTimeString().slice(0, 5), hq: r._hq && r._hq.why })) }); } } // (--motivos: the yellow times counted by reason)
        S.n++; S.acts += it.c.exp.length; S.lost += res.lost; S.extra += Math.max(0, res.extra); S.extraHl += res.extraHl || 0; S.dupHl += (res.dupSpare || 0) - (res.extraHl || 0); S.invented += res.invented.length; S.valBad += res.valBad || 0; S.timeBad += res.timeBad; S.hl += res.hl; S.unk += res.unk; S.limits += res.limits.length; S.errs += o.err ? 1 : 0;
        if (res.perfect) S.perfect++;
        if ((res.lost || res.extra > 0 || res.invented.length || res.valBad || res.timeBad || res.limits.length || o.err) && (fails.length < +(process.env.MAXF || 400) || res.limits.length || o.err)) fails.push({ lang, kind: 'registos', text: it.text, now: new Date(it.now).toTimeString().slice(0, 5), exp: it.c.exp, got: o.recs.map(r => { const x = {}; for (const f of ['k', 'm', 'ml', 'lm', 'rm', 'w', 'd', 'c', 'name', 'dose', 'kg', 'cm', 'food', '_unk']) if (r[f] != null) x[f] = r[f]; x.t = new Date(r.ts).toTimeString().slice(0, 5); if (r._hq) x.hq = r._hq.why; if (r._hv) x.hv = r._hv.f; return x; }), extra: res.extra, errs: res.errs.concat(res.invented.map(x => 'inventado: ' + x), o.err || []), limits: res.limits });
      });
    }
    if (pg.errs.length) bad.push(`${lang}: erro na página: ${pg.errs[0]}`);
    await pg.ctx.close();
  }));
  await b.close(); srv.close();
  const L = ['# Gravação contínua simulada', '', `Gerado por \`node tests/voz/conversas.js${process.argv.slice(2).length ? ' ' + process.argv.slice(2).join(' ') : ''}\`: ${N} conversas por língua (1 a 5 minutos, 2 a 10 ações, ${S_REP.n} pares de ações do mesmo tipo seguidas), cortadas em sessões do reconhecedor e juntadas pela app.`, '',
    '| Língua | Conversas | Ações | Sessões | Sessões só com parcial | Palavras perdidas | Palavras a mais | Registos perdidos | A mais sem destaque | A mais a amarelo ("pode ser o mesmo") | A mais com a hora a amarelo | Inventados | Valores trocados sem destaque | Hora errada sem amarelo | Fora dos limites | Horas a amarelo | Não percebi | Conversas certas |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
  for (const lang of LANGS) {
    const S = R0[lang]; L.push(`| ${lang} | ${S.n} | ${S.acts} | ${S.segs} | ${S.partOnly} | ${S.wordsLost} | ${S.wordsExtra} | ${S.lost} | ${S.extra} | ${S.dupHl} | ${S.extraHl} | ${S.invented} | ${S.valBad} | ${S.timeBad} | ${S.limits} | ${S.hl} | ${S.unk} | ${(100 * S.perfect / S.n).toFixed(1).replace('.', ',')}% |`);
    // blocking: no word lost or added between sessions, no value out of limits, no error; with --estrito, the records too
    for (const [k, nm] of [['wordsLost', 'palavras perdidas'], ['wordsExtra', 'palavras a mais'], ['limits', 'valores fora dos limites'], ['errs', 'erros'], ...(STRICT ? [['lost', 'registos perdidos'], ['extra', 'registos a mais'], ['invented', 'valores inventados'], ['valBad', 'valores trocados sem destaque'], ['timeBad', 'horas erradas sem amarelo']] : [])]) if (S[k]) bad.push(`${lang}: ${S[k]} ${nm}`);
    for (const [k, nm] of [['lost', 'registos perdidos'], ['extra', 'registos a mais'], ['invented', 'valores inventados'], ['valBad', 'valores trocados sem destaque'], ['timeBad', 'horas erradas sem amarelo']]) if (!STRICT && S[k]) open.push(`${lang}: ${S[k]} ${nm} em ${S.acts} ações (${(100 * S[k] / S.acts).toFixed(2).replace('.', ',')}%)`);
  }
  L.push('', bad.length ? `**Invariantes por cumprir: ${bad.length}.**` : '**Todos os invariantes que bloqueiam cumpridos** (nenhuma palavra perdida ou a mais entre sessões, valores nos limites, sem erros).', '', ...bad.map(x => '- ' + x));
  if (open.length) L.push('', '### Por resolver (não bloqueia; `--estrito` para bloquear)', '', 'Frases de várias sessões que a app ainda junta ou separa mal. Cada uma aparece na confirmação, onde se corrige antes de guardar.', '', ...open.map(x => '- ' + x));
  if (fails.length) L.push('', '## Primeiras falhas', '', ...fails.slice(0, 30).map(f => f.kind === 'palavras' ? `- ${f.lang} · palavras: dito «${f.said}» · junto «${f.text}»` : `- ${f.lang} · ${f.now}: «${f.text}»\n  - esperado: \`${JSON.stringify(f.exp)}\`\n  - obtido: \`${JSON.stringify(f.got)}\`\n  - ${f.errs.join('; ')}`));
  const txt = L.join('\n') + '\n';
  if (OUT) fs.writeFileSync(OUT, txt);
  if (process.argv.includes('--motivos')) for (const lang of LANGS) { console.log('motivos ' + lang + ': ' + JSON.stringify(R0[lang].why || {})); if (process.env.MOTEX) fs.writeFileSync(process.env.MOTEX_F || 'motex.json', JSON.stringify(R0[lang].ex || [], null, 1)); }
  if (process.env.FAILS) fs.writeFileSync(process.env.FAILS, JSON.stringify(fails, null, 1));
  console.log(txt.split('\n## Primeiras falhas')[0]);
  console.log(bad.length ? `✗ ${bad.length} invariantes por cumprir: ${bad.join('; ')}` : '✓ Todos os invariantes cumpridos');
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
