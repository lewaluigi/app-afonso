'use strict';
/* Corre o corpo de perguntas no módulo de compreensão e mostra os acertos por língua.
   Uso: node tests/assistente/nlu.test.js [--falhas] [corpus-validacao.js] */
const path = require('path'), { nluParse } = require(path.join(__dirname, '../../web-beta/nlu.js'));
const file = process.argv.slice(2).find(a => a.endsWith('.js')) || 'corpus.js', corpus = require(path.join(__dirname, path.basename(file)));
const now = new Date(2026, 11, 2, 10, 30).getTime(), show = process.argv.includes('--falhas');
const by = {}, fails = [];
let slow = 0, tmax = 0;
for (const [lang, text, ex] of corpus) {
  const app = lang === 'pt-BR' ? 'pt-BR' : lang;
  let ctx = null;
  if (ex.after) { const a = nluParse(ex.after, null, { lang: app, now }); ctx = { intent: a.intent, ent: a.ent, t: now - 60e3 }; }
  const t0 = process.hrtime.bigint(); const r = nluParse(text, ctx, { lang: app, now }); const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  tmax = Math.max(tmax, ms); if (ms > 5) slow++;
  const bad = [];
  const want = Array.isArray(ex.i) ? ex.i : [ex.i];
  if (!want.includes(r.intent)) bad.push(`intenção ${r.intent} (esperada ${want.join('/')})`);
  if (ex.k && r.ent.kind !== ex.k) bad.push(`tipo ${r.ent.kind} (esperado ${ex.k})`);
  if (ex.p && JSON.stringify((r.ent.periods || []).map(p => p.p)) !== JSON.stringify(ex.p)) bad.push(`períodos ${JSON.stringify((r.ent.periods || []).map(p => p.p))} (esperados ${JSON.stringify(ex.p)})`);
  for (const f of ['side', 'color', 'texture', 'milk', 'topic']) if (ex[f] && r.ent[f] !== ex[f]) bad.push(`${f} ${r.ent[f]} (esperado ${ex[f]})`);
  if (ex.cmp && !(r.ent.cmp || []).includes(ex.cmp)) bad.push(`comparação ${JSON.stringify(r.ent.cmp)} (esperada ${ex.cmp})`);
  if (ex.qty && !(r.ent.qty || []).some(q => q.v === ex.qty[0] && q.u === ex.qty[1])) bad.push(`quantidade ${JSON.stringify(r.ent.qty)} (esperada ${ex.qty.join(' ')})`);
  const s = by[lang] = by[lang] || { n: 0, ok: 0 }; s.n++;
  if (bad.length) fails.push(`[${lang}] "${text}"${ex.after ? ` (depois de "${ex.after}")` : ''}: ${bad.join('; ')}  · normalizado: "${r.n}"`); else s.ok++;
}
let N = 0, OK = 0;
for (const l in by) { N += by[l].n; OK += by[l].ok; console.log(`${l.padEnd(6)} ${String(by[l].ok).padStart(3)}/${by[l].n}  ${(by[l].ok / by[l].n * 100).toFixed(1)}%`); }
console.log(`total  ${OK}/${N}  ${(OK / N * 100).toFixed(1)}%   tempo máximo por pergunta: ${tmax.toFixed(2)} ms`);
if (show || fails.length <= 40) fails.forEach(f => console.log('  ✗ ' + f));
process.exit(OK / N >= 0.9 ? 0 : 1);
