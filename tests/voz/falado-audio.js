'use strict';
/* Do som ao registo, em português europeu: o que o Vosk ouviu de cada frase de conjuntos/falado-pt.txt (tools/piper-falado.py)
   passa pela app como no telemóvel (várias hipóteses, reparação, registos). Mede, por ruído: palavras certas do
   reconhecimento, palavras de registo que chegaram ao texto, e registos certos.
   Uso: node tests/voz/falado-audio.js --ouvido ouvido.jsonl [--raiz pasta] [--relatorio f.md] [--json f.json] */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const { serve, page, run, score, nowOf, hash, pct } = require('./correr.js'), { avaliar } = require('./avaliar.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const flat = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
// words of a that are also in b, in order
const lcs = (a, b) => { const T = Array(b.length + 1).fill(0); for (const x of a) { let d = 0; for (let j = 1; j <= b.length; j++) { const t = T[j]; T[j] = x === b[j - 1] ? d + 1 : Math.max(T[j], T[j - 1]); d = t; } } return T[b.length]; };
(async () => {
  const L = fs.readFileSync(arg('--conjunto', path.join(__dirname, 'conjuntos', 'falado-pt.txt')), 'utf8').split('\n').filter(x => x.startsWith('{')).map(x => JSON.parse(x));
  const H = fs.readFileSync(arg('--ouvido'), 'utf8').split('\n').filter(Boolean).map(x => JSON.parse(x));
  const srv = await serve(), b = await chromium.launch(), pg = await page(b, `http://127.0.0.1:${srv.address().port}/`, 'pt'), rows = [];
  const items = []; for (const h of H) { const o = L[h.i], now = nowOf(o.h != null ? o.h : hash(o.f) % 1440); const { t, sess } = await pg.p.evaluate(([alts, now]) => { const k = alts.length > 1 ? nbPick(alts.map(text => ({ text, conf: -1 })), now) : null; if (typeof nbReadings !== 'function') return { t: k ? k.text : alts[0] || '' }; /* as the app keeps them after the microphone */ nbReset(); if (k) nbNote(k, true); return { t: k ? k.text : alts[0] || '', sess: nbReadings() }; }, [h.alts, now]); items.push({ text: t, sess, now, sleeping: o.e.some(e => e.t === 'woke'), h, o }); }
  for (const r of await run(pg, items)) { const { h, o } = r.item; rows.push({ ...r, z: h.z, o, raw: h.alts[0], res: avaliar(o.e, r, r.item.now) }); }
  // the words after the app's repair, to count the ones of a record that got through
  for (const r of rows) r.fix = await pg.p.evaluate(([t, now]) => { const f = typeof frFix === 'function' ? frFix(t, now).text : t; return typeof vozFix === 'function' ? vozFix(f, 'pt') : f; }, [r.item.text, r.item.now]);
  await b.close(); srv.close();
  const V = (/APP_VER = '?(\d+)/.exec(fs.readFileSync(path.join(path.resolve(arg('--raiz', path.join(__dirname, '..', '..', 'web-beta'))), 'extras.js'), 'utf8')) || [])[1];
  const line = (n, R) => { let w = 0, wo = 0, p = 0, po = 0; for (const r of R) { const a = flat(r.o.f), c = flat(r.raw), P = r.o.p.flatMap(flat); w += a.length; wo += lcs(a, c); p += P.length; po += lcs(P, c); } const s = score(R), e = R.reduce((x, r) => x + r.o.e.length, 0);
    return `| ${n} | ${R.length} | ${pct(wo, w)} | ${pct(po, p)} | ${pct(s.perfect, s.n)} | ${e} | ${s.lost} | ${s.extra} | ${s.invented} | ${s.timeBad} | ${pct(s.hl, R.reduce((x, r) => x + r.recs.filter(y => !y._unk).length, 0))} |`; };
  const Z = [...new Set(rows.map(r => r.z))];
  const md = ['# Do som ao registo, em português europeu', '', `Comando: \`node tests/voz/falado-audio.js ${process.argv.slice(2).join(' ')}\` · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · versão ${V}`, '', 'Voz sintética (Piper, pt_PT) ouvida pelo Vosk português pequeno, que é brasileiro. Não substitui um telemóvel real.', '',
    '| Ruído | Gravações | Palavras certas (Vosk) | Palavras de registo ouvidas | Frases com tudo certo | Registos esperados | Perdidos | A mais | Valores inventados | Horas erradas sem aviso | Horas a amarelo |', '|---|---|---|---|---|---|---|---|---|---|---|', ...Z.map(z => line(z, rows.filter(r => r.z === z))), line('total', rows), ''].join('\n');
  console.log(md); if (arg('--relatorio')) fs.writeFileSync(arg('--relatorio'), md);
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(rows.map(r => ({ z: r.z, f: r.o.f, raw: r.raw, use: r.item.text, fix: r.fix, errs: r.res.errs, inv: r.res.invented, ok: r.res.perfect, recs: r.recs.map(x => [x.k + (x.m ? ':' + x.m : ''), x.ts, x.end, x._t ? 1 : 0, x._hq ? x._hq.why : '', x._unk ? 1 : 0]), now: r.item.now, alts: r.item.h.alts }))));
})().catch(e => { console.error(e); process.exit(1); });
