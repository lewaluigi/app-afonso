'use strict';
/* Ponta a ponta do Vosk com voz sintética (Parte B7): frases do gerador ditas pelo espeak-ng (vozes MBROLA), com e sem
   ruído rosa, ouvidas pelo Vosk (os modelos pequenos que o APK de testes descarrega, com até 5 alternativas) e lidas
   pela app. Mede os registos certos "sem modelo" (o texto do Vosk tal como vem) e "com modelo" (as alternativas
   escolhidas pelo modelo de frases e o texto reparado por ele, como na versão de testes).
   Precisa de: espeak-ng com mbrola-pt1/br1/us1/es1/fr1, ffmpeg, python3 com o pacote vosk, e os modelos em
   --modelos (uma pasta por língua: pt, en, es, fr). Corre no relatório da noite (voz-relatorio.yml).
   Uso: node tests/voz/vosk-audio.js --modelos pasta [--n 25] [--relatorio ficheiro.md] */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const { chromium } = require('playwright');
const { gerar } = require('./gerador.js'), { avaliar } = require('./avaliar.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('--n', 25), OUT = arg('--relatorio', null), MODELS = arg('--modelos', null), ROOT = path.join(__dirname, '..', '..', 'web-beta');
const PY = arg('--python', process.env.PYTHON || 'python3');
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
// language → voice and model folder (pt-BR uses the Portuguese model, which is Brazilian)
const L = { pt: ['mb-pt1', 'pt'], 'pt-BR': ['mb-br1', 'pt'], en: ['mb-us1', 'en'], es: ['mb-es1', 'es'], fr: ['mb-fr1', 'fr'] };
const NOISE = [0, 0.03];
// how people say units (the voice reads "ml" letter by letter)
const SAY = { pt: [[/\bml\b/g, 'mililitros']], 'pt-BR': [[/\bml\b/g, 'mililitros']], en: [[/\bml\b/g, 'millilitres']], es: [[/\bml\b/g, 'mililitros']], fr: [[/\bml\b/g, 'millilitres']] };

function serve() {
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
  const srv = http.createServer((q, s) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
    fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(b); });
  });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}

(async () => {
  if (!MODELS) { console.error('Falta --modelos'); process.exit(2); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vosk-audio-')), rows = [], ex = [];
  const srv = await serve(), url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  for (const lang of Object.keys(L)) {
    const [voice, mdir] = L[lang], model = path.join(MODELS, mdir);
    if (!fs.existsSync(model)) { console.log(`${lang}: sem modelo em ${model}, saltado`); continue; }
    const gen = gerar(lang, N, 991), items = [];
    gen.forEach((f, i) => { let t = f.nivel[0]; for (const [re, w] of SAY[lang]) t = t.replace(re, w); for (const z of NOISE) items.push({ id: `${i}:${z}`, text: t, noise: z }); });
    const src = path.join(tmp, lang + '.in.json'), dst = path.join(tmp, lang + '.out.json');
    fs.writeFileSync(src, JSON.stringify(items));
    const t0 = Date.now(), r = spawnSync(PY, [path.join(__dirname, '..', '..', 'tools', 'vosk-audio.py'), model, voice, src, dst], { encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0) { console.error(lang, 'falhou:', (r.stderr || '').slice(-800)); process.exitCode = 1; continue; }
    const heard = JSON.parse(fs.readFileSync(dst, 'utf8'));
    console.log(`${lang}: ${heard.length} gravações ouvidas em ${Math.round((Date.now() - t0) / 1000)} s`);
    const ctx = await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang, timezoneId: TZ }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
    await p.goto(url); await p.waitForTimeout(400);
    await p.evaluate(() => { setS({ name: 'Bebé', dob: new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), meds: [{ id: 'm1', name: 'Vitamina D', at: '09:00' }] }, true); render(true); frLoad(); });
    await p.waitForFunction(() => !!frModel(), null, { timeout: 20000 }).catch(() => { });
    const jobs = heard.map(h => { const [i] = h.id.split(':'), f = gen[+i]; return { h, i: +i, now: new Date(new Date().setHours(0, 0, 0, 0) + f.tod * 60e3).getTime() }; });
    const res = await p.evaluate(J => J.map(({ h, now }) => {
      const plan = t => { try { return { recs: ledgerParse(t, now) }; } catch (e) { return { recs: [] }; } };
      const raw = h.alts[0] || '';
      const pk = h.alts.length > 1 ? nbPick(h.alts.map(t => ({ text: t, conf: -1 })), now) : null, chosen = pk ? pk.text : raw;
      const fx = frFix(chosen, now);
      return { raw, fixed: fx.text, a: plan(raw), b: plan(fx.text) };
    }), jobs);
    res.forEach((r, k) => {
      const { h, i, now } = jobs[k], f = gen[i], a = avaliar(f.exp, r.a, now), c = avaliar(f.exp, r.b, now);
      rows.push({ lang, noise: h.noise, A: a, B: c });
      if (ex.length < 16 && (lang === 'pt' || lang === 'en') && r.raw !== r.fixed) ex.push([lang, f.nivel[0], r.raw, r.fixed]);
    });
    if (errs.length) { console.log(lang, 'erros na página:', errs.slice(0, 3).join(' | ')); process.exitCode = 1; }
    await ctx.close();
  }
  await b.close(); srv.close();
  const pc = (a, n) => n ? (100 * a / n).toFixed(1).replace('.', ',') + '%' : '—';
  const good = e => !e.lost && !e.extra && e.ok === e.total, sum = (R, k, f) => R.reduce((s, r) => s + (r[k][f] || 0), 0);
  const lines = ['# Vosk de ponta a ponta com voz sintética', '', `${N} frases do gerador por língua, ditas pelo espeak-ng (vozes MBROLA), sem ruído e com ruído rosa, ouvidas pelo Vosk com até 5 alternativas.`, '',
    '| Língua | Ruído | Gravações | Frases com os registos todos certos, sem modelo | Com modelo | Registos certos (campos) sem modelo | Com modelo | Perdidos sem / com | A mais sem / com |', '|---|---|---|---|---|---|---|---|---|'];
  for (const l of Object.keys(L)) for (const z of NOISE) {
    const R = rows.filter(r => r.lang === l && r.noise === z); if (!R.length) continue;
    lines.push(`| ${l} | ${z ? 'com' : 'sem'} | ${R.length} | ${pc(R.filter(r => good(r.A)).length, R.length)} | ${pc(R.filter(r => good(r.B)).length, R.length)} | ${pc(sum(R, 'A', 'ok'), sum(R, 'A', 'total'))} | ${pc(sum(R, 'B', 'ok'), sum(R, 'B', 'total'))} | ${sum(R, 'A', 'lost')} / ${sum(R, 'B', 'lost')} | ${sum(R, 'A', 'extra')} / ${sum(R, 'B', 'extra')} |`);
  }
  if (rows.length) lines.push(`| total | | ${rows.length} | ${pc(rows.filter(r => good(r.A)).length, rows.length)} | ${pc(rows.filter(r => good(r.B)).length, rows.length)} | ${pc(sum(rows, 'A', 'ok'), sum(rows, 'A', 'total'))} | ${pc(sum(rows, 'B', 'ok'), sum(rows, 'B', 'total'))} | ${sum(rows, 'A', 'lost')} / ${sum(rows, 'B', 'lost')} | ${sum(rows, 'A', 'extra')} / ${sum(rows, 'B', 'extra')} |`);
  if (ex.length) lines.push('', 'Exemplos em que o modelo mudou o texto (dito → Vosk → com modelo):', '', ...ex.map(([l, s, a, c]) => `- ${l}: «${s}» → «${a}» → «${c}»`));
  const txt = lines.join('\n') + '\n'; console.log(txt); if (OUT) fs.writeFileSync(OUT, txt);
  if (!rows.length) process.exitCode = 1;
  // the model must never make things worse overall
  if (rows.length && sum(rows, 'B', 'ok') < sum(rows, 'A', 'ok')) { console.log('O modelo piorou os registos certos.'); process.exitCode = 1; }
})().catch(e => { console.error(e); process.exit(1); });
