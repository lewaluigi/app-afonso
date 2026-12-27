'use strict';
/* Horas erradas sem aviso com várias hipóteses (T-106h): frases do gerador, cinco hipóteses com os erros do ditado
   (hipoteses.js), escolhidas e lidas pelas funções da app. Mede também o custo: horas a amarelo quando se ouviu bem.
   Uso: node tests/voz/horas-hipoteses.js [--n 400] [--semente 5501] [--linguas pt,fr] [--raiz pasta-da-app] */
const { chromium } = require('playwright'), { serve, page, run, nowOf } = require('./correr.js'), { gerar, rng, LANGS } = require('./gerador.js'), { avaliar } = require('./avaliar.js'), { hyps } = require('./hipoteses.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, N = +arg('--n', 400), SEED = +arg('--semente', 5501);
(async () => {
  const srv = await serve(), b = await chromium.launch(), url = `http://127.0.0.1:${srv.address().port}/`;
  console.log('| Língua | Hipóteses | Horas erradas sem aviso | de medicamentos | Perdidos | A mais | Horas a amarelo |\n|---|---|---|---|---|---|---|');
  for (const lang of arg('--linguas', LANGS.join(',')).split(',')) {
    const pg = await page(b, url, lang), R = rng(SEED + lang.length), G = gerar(lang, N, SEED), low = t => t.toLowerCase().replace(/[.,;:!?](?!\d)/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [nome, H] of [['com erros', G.map(f => hyps(low(f.nivel[0]), R))], ['sem a certa', G.map(f => { const t = low(f.nivel[0]); const x = hyps(t, R).filter(x => x !== t); return x.length ? x : [t]; })], ['iguais', G.map(f => { const t = low(f.nivel[0]); return [t, t, t]; })]]) {
      const items = []; for (const [i, f] of G.entries()) { const now = nowOf(f.tod), x = await pg.p.evaluate(([A, now]) => { const k = nbPick(A.map(text => ({ text, conf: -1 })), now); nbReset(); nbNote(k, true); return { text: k.text, sess: typeof nbReadings === 'function' ? nbReadings() : null }; }, [H[i], now]); items.push({ ...x, now, sleeping: f.sleeping, f }); }
      let bad = 0, med = 0, lost = 0, extra = 0, recs = 0, hq = 0;
      for (const r of await run(pg, items)) { const a = avaliar(r.item.f.exp, r, r.item.now); bad += a.timeBad; { const m = a.errs.filter(e => /^hora de med/.test(e)).length; med += m; if (m && process.argv.includes('--ver')) console.log('   ', r.item.f.nivel[0], '→', r.item.text, JSON.stringify(r.item.sess)); } lost += a.lost; extra += a.extra; for (const x of r.recs) if (!x._unk) { recs++; hq += !!x._hq; } }
      console.log(`| ${lang} | ${nome} | ${bad} | ${med} | ${lost} | ${extra} | ${(100 * hq / recs).toFixed(1).replace('.', ',')}% |`);
    }
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
