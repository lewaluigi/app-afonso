'use strict';
/* Bateria do registo por voz e texto, num só comando:
     node tests/voz/correr.js [--n 20000] [--essencial] [--selados] [--selados-novos] [--selados-fds] [--selado-7] [--selado-8] [--sem-ponta] [--antes --raiz pasta-antiga] [--relatorio ficheiro]
   - gerador combinatório (por língua, sem ruído, ruído leve e forte), com semente fixa;
   - conjunto de afinação, regressão permanente (com as falhas reais de "Percebi mal") e, com --selados, os conjuntos selados;
   - invariantes em todas as frases; tempo por frase com o processador 4 vezes mais lento;
   - fluxo de ponta a ponta (ponta-a-ponta.test.js), salvo com --sem-ponta.
   Escreve tests/voz/RELATORIO.md e sai com erro se algum limite não for cumprido. */
const http = require('http'), fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { chromium } = require('playwright');
const GER = require('./gerador.js'), { gerar } = GER, { avaliar } = require('./avaliar.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes(k);
const LANGS = arg('--linguas') ? arg('--linguas').split(',') : GER.LANGS; // --linguas pt,pt-BR: só para afinar mais depressa, não vale como prova
const N = +arg('--n', 20000), SEED = 2026, ROOT = path.resolve(arg('--raiz', path.join(__dirname, '..', '..', 'web-beta'))), OUT = arg('--relatorio', path.join(__dirname, 'RELATORIO.md'));
const LIM = { inv: 1, lvl: [0.99, 0.97, 0.90], selado: 0.02, ms: 50 };
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

function serve() {
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const srv = http.createServer((q, s) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
    fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(b); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

// The same entry point for the new code (lgPlan) and for the version before the corrections (what it would save).
const PAGE = () => {
  window.__oldPlan = (text, now) => {
    const need = lgwNeeds(text), draft = ledgerParse(text, now);
    if (!need) return { recs: draft, asks: [] };
    // before: the follow-up questions were for one record only, and "Guardar já" filled in the rest
    const r = { k: need.kind === 'nappy' ? 'nappy' : 'feed', ts: now };
    const steps = { feed: ['type'], breast: [need.side ? null : 'side', need.min ? null : 'min'], bottle: ['ml', 'milk'], solid: ['food', 'refused'], nappy: ['what'] }[need.kind].filter(Boolean);
    if (need.kind !== 'nappy') r.m = need.kind === 'feed' ? 'breast' : need.kind;
    if (r.m === 'breast') { const m = need.min || 10, s = need.side || nextSide(); r.ts = now - m * 60e3; r.end = now; r.lm = s === 'L' ? m : s === 'B' ? m / 2 : 0; r.rm = s === 'R' ? m : s === 'B' ? m / 2 : 0; r.s0 = s === 'R' ? 'R' : 'L'; r.s1 = s === 'L' ? 'L' : 'R'; }
    if (r.m === 'bottle') r.milk = LS.get('milk', 'formula');
    if (r.k === 'nappy') { r.w = 1; r.d = 0; }
    return { recs: [r], asks: steps.map(f => ({ i: 0, f })) };
  };
  // the bar sends questions, alarms and chat to the assistant: a log sent there is lost
  window.__route = text => { if (typeof lgRoute === 'function') return lgRoute(text); if (typeof ASK_ON === 'function' && ASK_ON()) { const P = nluParse(text, null, {}); if (lgIsQuestion(text) || P.q || ['chat', 'alarm', 'help'].includes(P.intent)) return 'ask'; } return lgIsQuestion(text) ? 'askold' : 'log'; };
  window.__sleep = on => { const id = 'tst-sono'; const r = recs.get(id); if (on && (!r || r.end || r.x)) put({ id, k: 'sleep', ts: Date.now() - 20 * 3600e3 }, true); if (!on && r && !r.x) put({ ...r, x: 1 }, true); };
  window.__voz = (items, old, cold) => items.map(({ text, now, sleeping, talk, corr, sess }) => {
    // timing: as a new phrase on the phone, without the words already looked up
    if (cold && typeof NLU_VOC !== 'undefined' && NLU_VOC) NLU_VOC.near = null;
    const t0 = performance.now(); let plan, err = null;
    // spoken text (the generator's phrases): repaired with the model of phrases, as the app does after the microphone
    if (!old && typeof frFix === 'function') text = frFix(text, now, !!talk).text;
    try { plan = !old && typeof lgPlan === 'function' ? lgPlan(text, now, { talk: !!talk, sleep: sleeping ? { ts: now - 30 * 3600e3 } : null }) : __oldPlan(text, now); if (!old && typeof nbHours === 'function') plan = nbHours(plan, now, { talk: !!talk, sess, sleep: sleeping ? { ts: now - 30 * 3600e3 } : null }); if (talk && !old && typeof lgSortPlan === 'function') plan = lgSortPlan(plan); if (__route(text) !== 'log') plan = { recs: [], asks: [], routed: 1 }; if (corr && !old && typeof vfRead === 'function') { const D = plan.recs.slice(); if (!vfApply(vfRead(corr, D, now), D)) throw new Error('a correção «' + corr + '» não mudou nada'); plan = { ...plan, recs: D }; } }
    catch (e) { err = String(e && e.stack || e).slice(0, 300); plan = { recs: [], asks: [] }; }
    return { recs: plan.recs, asks: plan.asks, ms: performance.now() - t0, err };
  });
};

async function page(b, url, lang) {
  const ctx = await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang, timezoneId: TZ }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
  await p.goto(url); await p.waitForTimeout(400);
  await p.evaluate(() => { setS({ name: 'Bebé', dob: new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), meds: [{ id: 'm1', name: 'Vitamina D', at: '09:00' }] }, true); render(true); });
  await p.evaluate(PAGE);
  // the model of baby phrases of this language (frases.js), when the version has it: loaded before measuring
  await p.evaluate(() => typeof frLoad === 'function' && frLoad()); await p.waitForFunction(() => typeof frModel !== 'function' || !NB_ON() || !!frModel(), null, { timeout: 15000 }).catch(() => { });
  return { p, ctx, errs };
}
const dayStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const nowOf = tod => dayStart() + tod * 60e3;
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

async function run(pg, items, old) {
  const out = [];
  for (const sl of [false, true]) {
    const part = items.filter(x => !!x.sleeping === sl); if (!part.length) continue;
    if (old) await pg.p.evaluate(on => __sleep(on), sl);
    for (let i = 0; i < part.length; i += 400) out.push(...(await pg.p.evaluate(([a, o]) => __voz(a, o), [part.slice(i, i + 400), old])).map((r, k) => ({ ...r, item: part[i + k] })));
  }
  return out;
}
const pct = (a, b) => b ? (100 * a / b).toFixed(1).replace('.', ',') + '%' : '—';
function score(rows) {
  const s = { n: rows.length, recs: 0, hl: 0, hqOff: 0, total: 0, ok: 0, asked: 0, lost: 0, extra: 0, invented: 0, timeBad: 0, limits: 0, errs: 0, confWrong: 0, perfect: 0, silent: 0, unkPhr: 0, unkUsed: 0, unkSpare: 0, ms: [] };
  for (const r of rows) {
    const a = r.res; s.recs += (r.exp || r.f && r.f.exp || []).length; s.hl += a.hl || 0; s.hqOff += a.hqOff || 0; s.total += a.total; s.ok += a.ok; s.asked += a.asked; s.lost += a.lost; s.extra += Math.max(0, a.extra); s.invented += a.invented.length ? 1 : 0; s.timeBad += a.timeBad ? 1 : 0; s.limits += a.limits.length ? 1 : 0; s.errs += r.err ? 1 : 0;
    s.confWrong += a.confWrong ? 1 : 0; s.perfect += a.perfect ? 1 : 0; s.silent += !a.perfect && !(r.asks || []).length && !a.unk ? 1 : 0; s.unkPhr += a.unk ? 1 : 0; s.unkUsed += a.unkUsed || 0; s.unkSpare += a.unkSpare || 0; s.valBad = (s.valBad || 0) + (a.valBad || 0); s.ms.push(r.ms);
  }
  s.acc = s.total ? s.ok / s.total : 1;
  s.invOk = !s.lost && !s.extra && !s.invented && !s.timeBad && !s.limits && !s.errs;
  return s;
}

module.exports = { serve, page, run, score, nowOf, hash, pct };
if (require.main === module) (async () => {
  const old = has('--antes'), srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch(), T0 = Date.now(), R = { lang: {}, sets: {}, worst: [], fails: [], timing: {} };
  // --essencial: only the generated phrases, and only records lost or added (the blocking job in GitHub Actions)
  // times and invented values block, level by level, once they are at zero with the full count of phrases (parts 4 and 5)
  const ESS = has('--essencial'), HORAS = [true, false, false], INV = [true, false, false];
  // the 12 phrases of the script and the two heard on the Pixel, as said and without accents
  const semAc = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const guiao = require('./conjuntos/guiao.js').flatMap(r => [r, [r[0], semAc(r[1]), r[2], r[3], r[4]]]);
  // the same action said two and three times in a short phrase, each with its own amount, side or time (and "xixi e cocó" as one)
  const repetidas = require('./conjuntos/repetidas.js');
  // the real phrases said on the Pixel (conjuntos/reais.txt, with the ones sent by "Percebi mal"): blocking, every one exact
  const reaisF = path.join(__dirname, 'conjuntos', 'reais.txt'), reaisS = fs.existsSync(reaisF) ? require('./conjuntos/reais.js').ler(fs.readFileSync(reaisF, 'utf8')) : [];
  // the set only grows: without the file, or with fewer phrases than the 24 of version 99, the essential run fails
  if (ESS && reaisS.length < 24) { console.error(`reais.txt: ${reaisS.length} frases, eram pelo menos 24 (versão 99). O conjunto das frases reais não pode encolher.`); process.exit(2); }
  const sets = ESS ? [['regressao', require('./conjuntos/regressao.js')], ['guiao', guiao], ['repetidas', repetidas], ['reais', reaisS]] : [['afinar', require('./conjuntos/afinar.js')], ['regressao', require('./conjuntos/regressao.js')], ['guiao', guiao], ['repetidas', repetidas]];
  // two values with two attributes in one phrase (minutes per side, two milks, two temperatures or doses with times...):
  // generated with a fixed seed, 20 per kind and language, at the three noise levels
  const { pares, ambiguas } = require('./pares.js'), PSEEDS = arg('--pares-sementes') ? arg('--pares-sementes').split(',').map(Number) : [SEED, SEED + 7]; // (--pares-sementes: other seeds, a sealed run)
  // (two seeds: the one used while writing the code and one more, SEED + 7, so the 100 % is not that of one sample)
  for (let lv = 0; lv < 3; lv++) sets.push(['pares-' + lv, LANGS.flatMap(lang => PSEEDS.flatMap(sd => pares(lang, 140, sd)).map(f => [lang, f.nivel[lv], f.exp, f.tod]))]);
  // (the hour then a number then ml, either meaning: nothing wrong without yellow)
  for (let lv = 0; lv < 3; lv++) sets.push(['ambiguas-' + lv, LANGS.flatMap(lang => PSEEDS.flatMap(sd => ambiguas(lang, 40, sd)).map(f => [lang, f.nivel[lv], f.exp, f.tod]))]);
  if (!ESS) sets.push(['reais', reaisS]);
  if (!ESS && has('--selados')) sets.push(['selado-1', require('./conjuntos/selado-1.js')], ['selado-2', require('./conjuntos/selado-2.js')]);
  // --selados-novos: the two sealed sets written later (3 and 4), run once at the end, never used to tune
  if (!ESS && has('--selados-novos')) sets.push(['selado-3', require('./conjuntos/selado-3.js')], ['selado-4', require('./conjuntos/selado-4.js')]);
  // --selados-fds: the two sealed sets of the weekend version (5: whole recordings, read as "Parar e perceber" reads them; 6: night dictation), run once
  // --selado-7: whole recordings with actions of the same kind in a row and notes with no action word, written blind; run once
  const TALK = new Set(['selado-5', 'selado-7']);
  if (!ESS && has('--selado-7')) sets.push(['selado-7', require('./conjuntos/selado-7.js')]);
  // --selado-8 (Parte B): phrases as the recognizer returns them, with its mistakes, written blind; run once
  if (!ESS && has('--selado-8')) sets.push(['selado-8', require('./conjuntos/selado-8.js')]);
  if (!ESS && has('--selados-fds')) sets.push(['selado-5', require('./conjuntos/selado-5.js')], ['selado-6', require('./conjuntos/selado-6.js')]);
  const byKind = {};
  await Promise.all(LANGS.map(async lang => {
    const pg = await page(b, url, lang);
    // 1. generator, three noise levels
    const gen = gerar(lang, N, SEED), L = R.lang[lang] = { lvl: [] };
    for (let lv = 0; lv < 3; lv++) {
      const items = gen.map((f, i) => ({ text: f.nivel[lv], now: nowOf(f.tod), sleeping: f.kinds.includes('woke'), i }));
      const rows = (await run(pg, items, old)).map(r => { const f = gen[r.item.i]; return { ...r, f, res: avaliar(f.exp, r, r.item.now) }; });
      L.lvl[lv] = score(rows);
      for (const r of rows) {
        for (const k of new Set(r.f.kinds)) { const x = byKind[k] = byKind[k] || [[0, 0], [0, 0], [0, 0]]; const e = r.f.exp.filter(e => e.t === k).length; x[lv][1] += e; if (r.res.perfect) x[lv][0] += e; }
        if (!r.res.perfect || r.err) R.worst.push({ lang, lv, text: r.item.text, exp: r.f.exp, got: r.recs, asks: r.asks, res: r.res, err: r.err, bad: r.res.lost * 5 + Math.max(0, r.res.extra) * 5 + r.res.invented.length * 4 + r.res.wrong * 3 + r.res.missing });
      }
    }
    // 2. written sets
    for (const [name, rows0] of sets) {
      const mine = rows0.filter(r => r[0] === lang); if (!mine.length) continue;
      const talk0 = TALK.has(name), items = mine.map((r, i) => ({ text: r[1], now: nowOf(r[3] != null ? r[3] : hash(r[1]) % 1440), sleeping: r[2].some(e => e.t === 'woke'), talk: talk0 || !!(r[4] && r[4].talk), corr: r[4] && r[4].corr, i }));
      const rows = (await run(pg, items, old)).map(r => ({ ...r, exp: mine[r.item.i][2], res: avaliar(mine[r.item.i][2], r, r.item.now, r.item.talk ? { best: true, hqOk: true } : /^pares-/.test(name) ? { order: true } : undefined) }));
      (R.sets[name] = R.sets[name] || {})[lang] = score(rows);
      for (const r of rows) if (!r.res.perfect || r.err) R.fails.push({ set: name, lang, text: r.item.text, exp: r.exp, got: r.recs, asks: r.asks, res: r.res, err: r.err });
    }
    // 3. time per phrase on a slower phone (4x), without Gemini Nano
    if (ESS) { await pg.ctx.close(); return; }
    const cdp = await pg.ctx.newCDPSession(pg.p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const sample = gen.slice(0, 1000).map((f, i) => ({ text: f.nivel[i % 3], now: nowOf(f.tod), sleeping: f.kinds.includes('woke'), i }));
    const ms = []; for (let i = 0; i < sample.length; i += 20) ms.push(...(await pg.p.evaluate(([a, o]) => __voz(a, o, true), [sample.slice(i, i + 20), old])).map(r => r.ms));
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    ms.sort((a, b) => a - b); R.timing[lang] = { p50: ms[Math.floor(ms.length / 2)], p99: ms[Math.floor(ms.length * 0.99)], max: ms[ms.length - 1] };
    if (pg.errs.length) R.fails.push({ set: 'página', lang, text: pg.errs.join(' | ').slice(0, 300), exp: [], got: [], res: { errs: ['erro na página'] } });
    await pg.ctx.close();
  }));
  await b.close(); srv.close();
  if (ESS) {
    const out = ['| Língua | Ruído | Frases | Perdidos | A mais | Inventados | Hora errada | Horas a amarelo |', '|---|---|---|---|---|---|---|---|'], bad = [];
    for (const lang of LANGS) R.lang[lang].lvl.forEach((s, lv) => { const nv = ['nenhum', 'leve', 'forte'][lv]; out.push(`| ${lang} | ${nv} | ${s.n} | ${s.lost} | ${s.extra} | ${s.invented} | ${s.timeBad} | ${pct(s.hl, s.recs)} |`); if (s.lost || s.extra || INV[lv] && s.invented || s.errs || HORAS[lv] && s.timeBad) bad.push(`${lang}, ruído ${nv}: ${s.lost} perdidos, ${s.extra} a mais, ${s.invented} com valores inventados, ${s.timeBad} com hora errada${s.errs ? `, ${s.errs} com erro` : ""}`); });
    out.push('', '| Conjunto | Língua | Certas | Perdidos | A mais | Inventados | Trocados sem aviso | Hora errada sem aviso |', '|---|---|---|---|---|---|---|---|');
    for (const [name] of sets) for (const lang of LANGS) { const s = (R.sets[name] || {})[lang]; if (!s) continue; out.push(`| ${name} | ${lang} | ${s.perfect}/${s.n} | ${s.lost} | ${s.extra} | ${s.invented} | ${s.valBad || 0} | ${s.timeBad} |`); // the pairs with noise (levels 1 and 2): what the essential job asks of every noisy phrase, nothing lost, added,
      // invented, swapped or at a wrong time without being shown in yellow (a question or a yellow value is allowed)
      if (/^pares-[12]$|^ambiguas-/.test(name)) { if (s.lost || s.extra || s.invented || s.timeBad || s.valBad || s.limits || s.errs) bad.push(`${name} ${lang}: ${s.lost} perdidos, ${s.extra} a mais, ${s.invented} inventados, ${s.valBad} trocados sem aviso, ${s.timeBad} horas erradas sem aviso, ${s.limits} fora dos limites, ${s.errs} com erro`); }
      else if (s.perfect < s.n) bad.push(`${name} ${lang}: ${s.perfect}/${s.n}`); }
    if (arg('--falhas-conj')) fs.writeFileSync(arg('--falhas-conj'), JSON.stringify(R.fails.map(f => ({ set: f.set, lang: f.lang, text: f.text, exp: f.exp, got: f.got, asks: f.asks, errs: f.res.errs }))));
    // what blocks and what is only the other reading of an ambiguous phrase, shown in yellow, are not the same thing: a
    // green run printed 30 lines with "✗" and looked like a failure (22/12)
    const soft = f => /^pares-[12]$|^ambiguas-/.test(f.set), blocks = f => { if (!soft(f)) return true; const s = score([f]); return !!(s.lost || s.extra || s.invented || s.timeBad || s.valBad || s.limits || s.errs); }, FF = R.fails.filter(f => f.set !== 'página');
    for (const f of FF.filter(blocks).slice(0, 30)) console.log(`✗ ${f.set} «${f.text}»: ${(f.res.errs || []).join('; ')}`);
    const amb = FF.filter(f => !blocks(f)); if (amb.length) console.log(`≈ ${amb.length} frases com ruído ou com duas leituras possíveis ficaram com a outra leitura, a amarelo e com pergunta (permitido, não conta como falha). Exemplos:`); for (const f of amb.slice(0, 5)) console.log(`  ≈ ${f.set} «${f.text}»: ${(f.res.errs || []).join('; ')}`);
    const txt = ['# Voz essencial: registos perdidos e a mais', '', `Gerado por \`node tests/voz/correr.js ${process.argv.slice(2).join(' ')}\` (${N} frases por língua e nível). Os dois números têm de ser zero.`, '', ...out, '', bad.length ? '**Por cumprir:**' : '**Tudo a zero.**', ...bad.map(x => '- ' + x), ''].join('\n');
    fs.writeFileSync(OUT, txt); console.log(txt); for (const x of bad) console.log('✗ ' + x); // (the log of GitHub Actions only shows the lines with ✗)
    // --falhas ficheiro: every phrase not perfect, as JSON, to look at the cases one by one
    if (arg('--falhas')) fs.writeFileSync(arg('--falhas'), JSON.stringify(R.worst.map(x => ({ lang: x.lang, lv: x.lv, text: x.text, exp: x.exp, got: x.got, timeBad: x.res.timeBad, lost: x.res.lost, extra: x.res.extra, errs: x.res.errs }))));
    for (const x of R.worst.filter(w => w.res.lost || w.res.extra > 0).slice(0, 20)) console.log(`✗ «${x.text}» (${x.lang}, nível ${x.lv}) esperado ${JSON.stringify(x.exp)} obtido ${JSON.stringify(x.got)}`);
    process.exit(bad.length ? 1 : 0);
  }

  // 4. end to end
  let e2e = null;
  if (!has('--sem-ponta') && !old) { const r = spawnSync(process.execPath, [path.join(__dirname, 'ponta-a-ponta.test.js'), '--json'], { encoding: 'utf8', maxBuffer: 64e6 }); try { e2e = JSON.parse(r.stdout.trim().split('\n').pop()); } catch (e) { e2e = { ok: 0, n: 1, fails: ['não correu: ' + (r.stderr || r.stdout).slice(-500)] }; } }

  // ---------- limits ----------
  const bad = [];
  for (const lang of LANGS) {
    const L = R.lang[lang];
    L.lvl.forEach((s, lv) => { if (!s.invOk) bad.push(`${lang}, ${['sem ruído', 'ruído leve', 'ruído forte'][lv]}: invariantes`); if (s.acc < LIM.lvl[lv]) bad.push(`${lang}, ${['sem ruído', 'ruído leve', 'ruído forte'][lv]}: ${pct(s.ok, s.total)} campo a campo (mínimo ${LIM.lvl[lv] * 100}%)`); });
    if (L.lvl[2].silent) bad.push(`${lang}, ruído forte: ${L.lvl[2].silent} frases erradas sem pergunta`);
    for (const [name] of sets) { const s = (R.sets[name] || {})[lang]; if (!s) continue; if (!s.invOk) bad.push(`${name} ${lang}: invariantes`); if (name === 'regressao' || name === 'reais' || name === 'guiao' || name === 'repetidas') { if (s.perfect < s.n) bad.push(`${name} ${lang}: ${s.perfect}/${s.n}`); } if (/selado/.test(name) && s.confWrong / s.n >= LIM.selado) bad.push(`${name} ${lang}: errado com confiança ${pct(s.confWrong, s.n)}`); }
    if (R.timing[lang].p99 >= LIM.ms) bad.push(`${lang}: ${R.timing[lang].p99.toFixed(1)} ms por frase (percentil 99)`);
  }
  if (e2e && e2e.ok < e2e.n) bad.push(`ponta a ponta: ${e2e.ok}/${e2e.n}`);

  // ---------- report ----------
  const L = [], g = s => `${pct(s.ok, s.total)}`, inv = s => s.invOk ? 'sim' : `não (${[s.lost && s.lost + ' perdidos', s.extra && s.extra + ' a mais', s.invented && s.invented + ' com valores inventados', s.timeBad && s.timeBad + ' com hora errada', s.limits && s.limits + ' fora dos limites', s.errs && s.errs + ' erros'].filter(Boolean).join(', ')})`;
  L.push(`# Relatório do registo por voz e texto`, '', `Gerado por \`node tests/voz/correr.js${process.argv.slice(2).length ? ' ' + process.argv.slice(2).join(' ') : ''}\` em ${new Date().toISOString().slice(0, 16).replace('T', ' ')} (${Math.round((Date.now() - T0) / 1000)} s). ${old ? '**Versão antes das correções.** ' : ''}Semente ${SEED}, ${N} frases geradas por língua.`, '');
  L.push(bad.length ? `**Limites por cumprir: ${bad.length}.**` : '**Todos os limites cumpridos.**', '', ...bad.map(x => '- ' + x), '');
  L.push('## Gerador combinatório', '', 'Campo a campo: tipo, hora e cada campo dito, certos à primeira (sem contar as respostas às perguntas). "Perguntado" é um campo que faltava e é perguntado. "Sem pergunta" são frases com algum erro que não acabam numa pergunta.', '');
  L.push('| Língua | Ruído | Campo a campo | Frases certas | Perguntado | Invariantes | Errado com confiança | Sem pergunta |', '|---|---|---|---|---|---|---|---|');
  for (const lang of LANGS) R.lang[lang].lvl.forEach((s, lv) => L.push(`| ${lang} | ${['nenhum', 'leve', 'forte'][lv]} | ${g(s)} | ${pct(s.perfect, s.n)} | ${pct(s.asked, s.total)} | ${inv(s)} | ${pct(s.confWrong, s.n)} | ${s.silent} |`));
  L.push('', '### Registos perdidos e a mais, e o "Não percebi"', '', 'Perdidos e a mais têm de ser zero (trabalho `voz-essencial`). Uma parte que a app não percebeu aparece na confirmação como "Não percebi: …", com a opção de a transformar em registo: conta como perguntada, não como perdida. "Sem falta" são partes "Não percebi" em frases em que nenhum registo faltava.', '', '| Língua | Ruído | Perdidos | A mais | Frases com "Não percebi" | Registos em "Não percebi" | Sem falta |', '|---|---|---|---|---|---|---|');
  for (const lang of LANGS) R.lang[lang].lvl.forEach((s, lv) => L.push(`| ${lang} | ${['nenhum', 'leve', 'forte'][lv]} | ${s.lost} | ${s.extra} | ${s.unkPhr} (${pct(s.unkPhr, s.n)}) | ${s.unkUsed} | ${s.unkSpare} |`));
  L.push('', '### Por tipo de ação (frases com essa ação, todas certas)', '', '| Ação | Sem ruído | Leve | Forte |', '|---|---|---|---|');
  for (const [k, x] of Object.entries(byKind).sort()) L.push(`| ${k} | ${x.map(([a, b]) => pct(a, b)).join(' | ')} |`);
  L.push('', '## Conjuntos escritos', '', '| Conjunto | Língua | Frases | Certas | Campo a campo | Errado com confiança | Invariantes |', '|---|---|---|---|---|---|---|');
  for (const [name] of sets) for (const lang of LANGS) { const s = (R.sets[name] || {})[lang]; if (s) L.push(`| ${name} | ${lang} | ${s.n} | ${pct(s.perfect, s.n)} | ${g(s)} | ${pct(s.confWrong, s.n)} | ${inv(s)} |`); }
  L.push('', '## Tempo por frase (processador 4 vezes mais lento, sem Gemini Nano)', '', '| Língua | Mediana | Percentil 99 | Máximo |', '|---|---|---|---|');
  for (const lang of LANGS) { const t = R.timing[lang]; L.push(`| ${lang} | ${t.p50.toFixed(1)} ms | ${t.p99.toFixed(1)} ms | ${t.max.toFixed(1)} ms |`); }
  if (e2e) L.push('', '## Ponta a ponta', '', `${e2e.ok}/${e2e.n} verificações.`, ...(e2e.fails || []).slice(0, 20).map(x => '- ' + x));
  const show = x => `- ${x.lang}${x.lv != null ? ' · ' + ['sem ruído', 'leve', 'forte'][x.lv] : ' · ' + x.set}: «${x.text}»\n  - esperado: \`${JSON.stringify(x.exp)}\`\n  - obtido: \`${JSON.stringify((x.got || []).map(r => require('./avaliar.js').canon(r)).map(({ ts, end, ...o }) => o))}\`${(x.asks || []).length ? ` e pergunta ${x.asks.map(a => a.f).join(', ')}` : ''}\n  - ${x.err ? 'erro: ' + x.err : (x.res.errs || []).join('; ')}`;
  R.worst.sort((a, b) => b.bad - a.bad);
  const seen = new Set(), worst = R.worst.filter(x => { const k = x.lang + x.lv + (x.res.errs || []).join(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 20);
  L.push('', '## As 20 piores falhas do gerador', '', ...(worst.length ? worst.map(show) : ['Nenhuma.']));
  const fl = R.fails.filter(x => !/selado/.test(x.set));
  L.push('', '## Falhas nos conjuntos escritos (sem os selados)', '', ...(fl.length ? fl.slice(0, 40).map(show) : ['Nenhuma.']));
  fs.writeFileSync(OUT, L.join('\n') + '\n');
  console.log(L.slice(0, 12 + LANGS.length * 3 + 6).join('\n'));
  console.log(bad.length ? `\n✗ ${bad.length} limites por cumprir (ver ${path.relative(process.cwd(), OUT)})` : '\n✓ Todos os limites cumpridos');
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
