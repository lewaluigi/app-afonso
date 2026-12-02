'use strict';
/* Corre o corpo de perguntas no módulo de compreensão e mostra os acertos por língua.
   Uso: node tests/assistente/nlu.test.js [--falhas] [corpus-validacao.js] */
const path = require('path'), { nluParse } = require(path.join(__dirname, '../../web-beta/nlu.js'));
const file = process.argv.slice(2).find(a => a.endsWith('.js')) || 'corpus.js', corpus = require(path.join(__dirname, path.basename(file)));
const now = new Date(2026, 11, 2, 10, 30).getTime(), show = process.argv.includes('--falhas');
const by = {}, fails = [], asks = [];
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
  // três resultados: certo (responde sem perguntar e acerta), esclarecimento (pergunta "queres saber X ou Y?" ou diz que não percebeu), errado com confiança (responde sem perguntar e erra)
  const asked = r.intent === 'unknown' || (r.alts || []).length > 0 || !!r.palts;
  // a period question offers the right option when the intent is right and the period said is among the two proposed
  const hit = (r.alts || []).some(a => want.includes(a)) || !!r.palts && want.includes(r.intent) && (!ex.p || r.palts.includes(ex.p[0]));
  const s = by[lang] = by[lang] || { n: 0, ok: 0, ask: 0, askHit: 0, bad: 0 }; s.n++;
  const where = `[${lang}] "${text}"${ex.after ? ` (depois de "${ex.after}")` : ''}`;
  if (asked) { s.ask++; if (hit) s.askHit++; asks.push(`${where}: pergunta ${JSON.stringify(r.palts || r.alts)} (esperada ${want.join('/')}${ex.p ? ' ' + ex.p.join(',') : ''})`); }
  else if (bad.length) { s.bad++; fails.push(`${where}: ${bad.join('; ')}  · normalizado: "${r.n}"`); } else s.ok++;
}
const T = { n: 0, ok: 0, ask: 0, askHit: 0, bad: 0 }, pc = (a, b) => (a / b * 100).toFixed(1).padStart(5) + '%';
console.log('língua   certo  esclarec.  errado c/ confiança  opção certa proposta');
for (const l in by) { const s = by[l]; for (const k in T) T[k] += s[k]; console.log(`${l.padEnd(6)}  ${pc(s.ok, s.n)}  ${pc(s.ask, s.n)}     ${pc(s.bad, s.n)}            ${s.askHit}/${s.ask}`); }
console.log(`total   ${pc(T.ok, T.n)}  ${pc(T.ask, T.n)}     ${pc(T.bad, T.n)}   (${T.n} frases; certo + esclarecimento ${pc(T.ok + T.ask, T.n)}; esclarecimentos com a opção certa: ${T.askHit}/${T.ask})   tempo máximo: ${tmax.toFixed(2)} ms`);
if (show) { fails.forEach(f => console.log('  ✗ ' + f)); asks.forEach(f => console.log('  ? ' + f)); }
process.exit(T.bad / T.n < 0.03 ? 0 : 1);
