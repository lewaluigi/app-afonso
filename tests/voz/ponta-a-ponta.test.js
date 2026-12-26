'use strict';
/* Registo por voz de ponta a ponta, pelo microfone do APK simulado (apk-falso.js), nas 5 línguas.
   Cada frase entra pelo botão do microfone da barra de baixo e vai até à confirmação e ao Guardar. Cenários, à vez:
   - reconhecimento normal com internet, sem Gemini Nano;
   - Nano disponível com a resposta certa, Nano com menos registos do que os ditos, Nano com JSON inválido;
   - sem internet, com a voz Vosk.
   Verifica, em todas: a confirmação mostra todos os registos das regras (nenhum desaparece, o Nano só junta), nada é
   guardado antes de tocar em Guardar, o que fica guardado é o que estava na confirmação, o texto ouvido aparece no topo,
   o motor de voz é o certo e não há erros na página. Também: silêncio, interrupção, Cancelar, Anular, dicas ao reconhecedor, mãos livres
   (perguntas e resumo lidos em voz alta, "sim" guarda, "não" não guarda) e a frase real do Pixel.
   Uso: node tests/voz/ponta-a-ponta.test.js [--n 110] [--json]   (--n frases geradas por língua) */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const { ANDROID_TESTES } = require('../assistente/apk-falso.js'), { gerar, LANGS } = require('./gerador.js'), { canon, avaliar } = require('./avaliar.js');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, JSON_OUT = process.argv.includes('--json');
const N = +arg('--n', 110), ROOT = path.join(__dirname, '..', '..', 'web-beta'), MIN = 60e3;
const log = (...a) => { if (!JSON_OUT) console.log(...a); };

function serve() {
  const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
  const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[/\\])+/, '')); fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(b); }); });
  return new Promise(r => srv.listen(0, '127.0.0.1', () => r(srv)));
}
// The expected records as the model would answer them (the schema of NANO_INSTR).
const NT = { woke: 'wake' };
function gold(exp) {
  return { records: exp.map(e => {
    const r = { type: NT[e.t] || e.t };
    if (e.at) r.time = e.at.padStart(5, '0'); if (e.ago != null) r.minutes_ago = e.ago; if (e.from) r.time = e.from.padStart(5, '0');
    if (e.min != null) r.duration_min = e.min; if (e.side) r.side = e.side;
    if (e.ml != null) { r.amount = e.ml; r.unit = 'ml'; } if (e.milk) r.milk = e.milk;
    if (e.wet) r.wet = true; if (e.dirty) r.dirty = true; if (e.color) r.color = e.color; if (e.cons) r.consistency = e.cons;
    if (e.c != null) { r.temp = e.c; r.temp_unit = 'C'; } if (e.med) r.medicine = e.med; if (e.dose) r.dose = e.dose; if (e.food) r.foods = e.food;
    return r;
  }) };
}
const NANO_OK = e => e.every(x => !['weight', 'height', 'bath'].includes(x.t));
const SCEN = ['normal', 'nano', 'nano-menos', 'nano-json', 'vosk'];
const FIELDS = ['t', 'side', 'min', 'ml', 'milk', 'wet', 'dirty', 'color', 'cons', 'c', 'med', 'dose', 'food', 'kg', 'cm'];
const near = (a, b) => a == null && b == null || a != null && b != null && Math.abs(a - b) <= 1.5 * MIN;
// a record of the confirmation keeps everything the rules found (the model may only add)
function keeps(g, r) {
  const a = canon(g), b = canon(r);
  if (a.t !== b.t || !near(a.ts, b.ts)) return 'tipo ou hora: ' + JSON.stringify([a.t, b.t]);
  for (const f of FIELDS) if (b[f] != null && JSON.stringify(a[f]) !== JSON.stringify(b[f])) return `${b.t}.${f}: ${a[f]} em vez de ${b[f]}`;
  return '';
}
const sameRec = (g, r) => { const a = canon(g), b = canon(r); return a.t === b.t && near(a.ts, b.ts) && near(a.end, b.end) && FIELDS.every(f => JSON.stringify(a[f]) === JSON.stringify(b[f])); };

// "woke" is saved by closing the running sleep at that time
const closes = (g, r) => { const a = canon(g), b = canon(r); return b.t === 'woke' && a.t === 'sleep' && near(a.end, b.ts); };
// T-19 (104, decision of the version, not a looser check): woke up with no sleep running and no start said is kept as the
// note "Acordou" at that time, never as a sleep of zero minutes, and the confirmation has to have said "Acordou"
const wokeNote = (g, r, row) => r.k === 'sleep' && r._woke && !r._upd && r.end === r.ts && g.k === 'note' && near(g.ts, r.end) && !!g.text && row.includes(g.text);

async function page(b, lang) {
  const ctx = await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang, viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(ANDROID_TESTES, {});
  await p.addInitScript(() => { setTimeout(() => { window.__vosk.installed = { pt: 53552717, en: 41205931, es: 41090154, fr: 41346304 }; }, 0); window.__ttsLog = []; });
  await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, lang);
  await p.goto(srv.url); await p.waitForTimeout(500);
  await p.evaluate(() => { setS({ name: 'Bebé', dob: new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10), meds: [{ id: 'm1', name: 'Vitamina D', at: '09:00' }] }, true); render(true); });
  await p.waitForTimeout(300);
  return { p, ctx, errs };
}
const live = p => p.evaluate(() => [...recs.values()].filter(r => !r.x).length);
// the microphone opens the continuous recording (conversa.js): tap, talk, "Parar e perceber"; next: what the
// recogniser hears after that (the "sim" of hands-free), since the recording takes every phrase given before it
// a tap on the microphone of the bottom bar (with a sheet over it, the same action, as "Parar e perceber" does)
// On a busy machine the click can reach the app and still be given up at 1.5 s: tapping again then would be the second tap, that stops the
// recording half way through the sentence. The second one is only made if the first changed nothing. (Not proved to be the cause of the 649/650 of 23/12: see e-assistente.md)
const TAP_MS = +process.env.TAP_MS || 1500, micOn = p => p.evaluate(() => !!(micCur || cvRun)), tapMic = async p => { const on = await micOn(p); await p.click('#lbar .mic', { timeout: TAP_MS }).catch(async () => { if (await micOn(p) === on) await p.evaluate(() => EXTRA_ACTIONS.lgmic()); }); };
const rec = async (p, next, ms) => { await tapMic(p); await p.waitForTimeout(ms || 600); await p.waitForFunction(() => !window.__pend, null, { timeout: 15000 }).catch(() => { }); await p.evaluate(n => { if (n) window.__say = n; if (typeof cvRun === 'object' && cvRun && !cvRun.mode) EXTRA_ACTIONS.cvstop(); }, next || null); };
// wait until the questions or the confirmation are up (or nothing comes)
const waitSheet = (p, ms) => p.evaluate(ms => new Promise(res => { let n = 0; (function poll() { const s = document.body.classList.contains('open') && document.querySelector('#sheet [data-a="lgsave"], #sheet [data-a="lgwsave"]'); if (s || ++n * 30 > ms) return res(s ? s.dataset.a : ''); setTimeout(poll, 30); })(); }), ms || 6000);
// counted in polls, not with Date.now(): the clock is fixed in some cases
const idle = p => p.evaluate(() => new Promise(res => { let n = 0; (function poll() { if (typeof micCur === 'undefined' || !micCur || ++n > 130) return res(); setTimeout(poll, 30); })(); }));
const clean = p => p.evaluate(() => { for (const r of [...recs.values()]) if (!r.x && !/^tst-/.test(r.id)) put({ ...r, x: 1 }, true); if (document.body.classList.contains('open')) closeSheet(); lgW = null; lgDraft = []; lgCtx = null; });

let srv;
(async () => {
  const s0 = await serve(); srv = { url: `http://127.0.0.1:${s0.address().port}/` };
  const b = await chromium.launch(), out = { n: 0, ok: 0, fails: [], byScen: {}, special: [] };
  const fail = (lang, what, text, why) => out.fails.push(`${lang} · ${what} · «${text}» · ${why}`);
  await Promise.all(LANGS.map(async lang => {
    const pg = await page(b, lang), p = pg.p;
    // ---------- generated phrases through the microphone, scenario after scenario ----------
    const gen = gerar(lang, N, 4242);
    for (let i = 0; i < gen.length; i++) {
      const f = gen[i], text = f.nivel[i % 2], sc = SCEN[i % SCEN.length], nano = sc.startsWith('nano');
      const g = gold(f.exp), menos = { records: g.records.slice(0, Math.max(0, g.records.length - 1)) };
      const answer = sc === 'nano' ? (NANO_OK(f.exp) ? JSON.stringify(g) : '{"records":[]}') : sc === 'nano-menos' ? JSON.stringify(menos) : 'x';
      await p.evaluate(([text, sc, answer, woke]) => {
        const id = 'tst-sono', r = recs.get(id); if (woke && (!r || r.x)) put({ id, k: 'sleep', ts: Date.now() - 20 * 3600e3 }, true); if (!woke && r && !r.x) put({ ...r, x: 1 }, true);
        window.__nano.status = sc.startsWith('nano') ? 'available' : 'unavailable'; window.__nano.mode = sc === 'nano-json' ? 'json' : 'gold'; window.__nano.answer = answer; window.__nano.calls = [];
        LS.set('micEngine', {}); if (sc === 'vosk') window.__vosk.say = [text]; else window.__say = [text];
      }, [text, sc, answer, f.kinds.includes('woke')]);
      if (sc === 'vosk') await pg.ctx.setOffline(true);
      const c0 = await live(p);
      await rec(p);
      let st = await waitSheet(p, 6000);
      if (st === 'lgwsave') { await idle(p); await p.click('#sheet [data-a="lgwsave"]'); st = await waitSheet(p, 2000); }
      const S = out.byScen[sc] = out.byScen[sc] || { n: 0, ok: 0 }; S.n++; out.n++;
      const view = await p.evaluate(text => ({ draft: lgDraft.map(r => ({ ...r })), shown: document.querySelectorAll('#sheet .lgrow').length, rows: [...document.querySelectorAll('#sheet .lgrow')].map(x => x.innerText), heard: ($('#lgtext') || {}).value || '', ref: lgSortPlan(lgPlan(text, lgCtx && lgCtx.t || Date.now(), { talk: true })).recs, eng: LS.get('micEngine', {}).engine, calls: window.__nano.calls.length }), text);
      if (sc === 'vosk') await pg.ctx.setOffline(false);
      const bad = [];
      if (st !== 'lgsave') { if (view.ref.length) bad.push('sem confirmação'); }
      else {
        if (view.shown !== view.draft.length) bad.push(`a confirmação mostra ${view.shown} de ${view.draft.length} registos`);
        if (view.heard !== text) bad.push(`texto ouvido «${view.heard}»`);
        if (view.draft.length < view.ref.length) bad.push(`${view.ref.length - view.draft.length} registo(s) perdido(s)`);
        view.ref.forEach((r, k) => { const w = view.draft[k] ? keeps(view.draft[k], r) : 'falta'; if (w) bad.push('regras → confirmação: ' + w); });
        const added = view.draft.slice(view.ref.length);
        if (added.length && !(sc === 'nano' && added.every(r => r._nano))) bad.push(`${added.length} registo(s) a mais`);
        if (!nano || sc === 'nano-json') view.draft.forEach((r, k) => { if (view.ref[k] && !sameRec(r, view.ref[k])) bad.push('diferente das regras: ' + JSON.stringify(canon(r))); });
        if (sc === 'nano' && NANO_OK(f.exp)) { const a = avaliar(f.exp, { recs: view.draft, asks: [] }, Date.now()); if (a.invented.length) bad.push('inventado: ' + a.invented.join(', ')); }
        if (await live(p) !== c0) bad.push('guardado antes de Guardar');
        // the parts shown as "Não percebi: …" are not saved; with nothing else there is no Guardar
        const keep = view.draft.filter(r => !r._unk);
        if (!keep.length) { if (await p.locator('#sheet [data-a="lgsave"]').count()) bad.push('Guardar sem registos'); await clean(p); }
        else { await p.click('#sheet [data-a="lgsave"]'); await require('../assistente/rede-robo.js').confirmar(p); } await p.waitForTimeout(60);
        const saved = keep.length ? await p.evaluate(() => LS.get('lgLast', []).map(id => recs.get(id)).filter(Boolean)) : [];
        if (await live(p) !== c0 + keep.length - keep.filter(r => r._upd).length && !keep.some(r => r._upd)) bad.push(`registos novos: ${await live(p) - c0} em vez de ${keep.length}`);
        if (saved.length !== keep.length) bad.push(`guardados ${saved.length} de ${keep.length}`);
        view.rows = view.rows.filter((x, k) => !view.draft[k] || !view.draft[k]._unk); view.draft = keep;
        saved.forEach((r, k) => { if (Object.keys(r).some(x => x[0] === '_' && x !== '_upd')) bad.push('marca de trabalho guardada'); if (view.draft[k] && !sameRec(r, view.draft[k]) && !closes(r, view.draft[k]) && !wokeNote(r, view.draft[k], view.rows[k] || '')) bad.push('guardado diferente da confirmação: ' + JSON.stringify([canon(r), canon(view.draft[k])])); });
        // Anular, one phrase in ten
        if (i % 10 === 3 && keep.length) { await p.click('#toast [data-a="lgundo"]').catch(() => bad.push('sem botão Anular')); await p.waitForTimeout(60); if (await live(p) !== c0) bad.push('Anular não desfez'); }
      }
      if (view.eng !== (sc === 'vosk' ? 'vosk' : 'system')) bad.push('motor ' + view.eng);
      if (bad.length) fail(lang, sc, text, bad.join('; ')); else { S.ok++; out.ok++; }
      await idle(p); await clean(p);
    }
    // ---------- special cases ----------
    const special = async (what, fn) => { if (process.env.PROG) console.error(lang, what); out.n++; let why = ''; try { why = await fn(); } catch (e) { why = String(e.message || e).split('\n')[0]; } if (why) fail(lang, what, '', why); else out.ok++; out.special.push(what); await idle(p); await clean(p); };
    const W = { pt: ['o bebé acabou de comer', 'mama', 'esquerda', 'quinze minutos'], 'pt-BR': ['o bebê acabou de comer', 'peito', 'esquerdo', 'quinze minutos'], en: ['the baby just ate', 'breast', 'left', 'fifteen minutes'], es: ['el bebé acaba de comer', 'pecho', 'izquierdo', 'quince minutos'], fr: ['le bébé vient de manger', 'sein', 'gauche', 'quinze minutes'] }[lang];
    const YES = { pt: 'sim', 'pt-BR': 'sim', en: 'yes', es: 'sí', fr: 'oui' }[lang], NO = { pt: 'não', 'pt-BR': 'não', en: 'no', es: 'no', fr: 'non' }[lang];
    await p.evaluate(() => { window.__nano.status = 'unavailable'; });
    // the recogniser gets the logging phrases of this language as hints; Vosk gets the word list only when chosen
    await special('dicas ao reconhecedor', async () => {
      const W = { pt: 'mamou', 'pt-BR': 'mamadeira', en: 'breastfed', es: 'mamó', fr: 'a tété' }[lang];
      const st = await p.evaluate(() => { const c = window.__calls.filter(c => c[0] === 'Speech' && c[1] === 'start'); return c.length ? c[c.length - 1][2] : null; });
      if (!st || !Array.isArray(st.bias) || !st.bias.includes(W)) return 'sem dicas no reconhecedor normal: ' + JSON.stringify(st && st.bias && st.bias.slice(0, 3));
      const vs = await p.evaluate(() => window.__vosk.calls.filter(c => c[0] === 'start').map(c => c[1]));
      if (!vs.length || vs.some(v => v.words)) return 'Vosk com lista de palavras sem a opção ligada';
      await p.evaluate(() => LS.set('voskWords', true)); await pg.ctx.setOffline(true);
      await p.evaluate(t => { window.__vosk.say = [t]; window.__vosk.calls = []; }, { pt: 'fez xixi', 'pt-BR': 'fez xixi', en: 'did a wee', es: 'hizo pis', fr: 'a fait pipi' }[lang]);
      await rec(p); await waitSheet(p, 6000); await pg.ctx.setOffline(false); await p.evaluate(() => LS.set('voskWords', false));
      const v2 = await p.evaluate(() => window.__vosk.calls.filter(c => c[0] === 'start').map(c => c[1]));
      const w2 = v2.length && v2[v2.length - 1].words;
      return Array.isArray(w2) && w2.includes(W.split(' ').pop()) ? '' : 'Vosk sem lista de palavras com a opção ligada';
    });
    await special('silêncio', async () => { const c0 = await live(p); await p.evaluate(() => { window.__mode = 'quiet'; }); await rec(p, null, 1500); await p.waitForTimeout(800); const r = await p.evaluate(() => ({ open: document.body.classList.contains('open'), rec: document.querySelector('#lbar').classList.contains('rec'), mic: !!micCur })); await p.evaluate(() => { window.__mode = 'ok'; }); return r.open || r.rec || r.mic ? 'ficou à espera: ' + JSON.stringify(r) : await live(p) !== c0 ? 'guardou' : ''; });
    await special('interrupção', async () => { const c0 = await live(p); await p.evaluate(() => { window.__mode = 'hold'; }); await tapMic(p); await p.waitForTimeout(200); await tapMic(p); await p.waitForTimeout(400); await p.evaluate(() => { window.__mode = 'ok'; }); const open = await p.evaluate(() => document.body.classList.contains('open')); return open ? 'abriu folha' : await live(p) !== c0 ? 'guardou' : ''; });
    await special('Cancelar', async () => { const c0 = await live(p); await p.evaluate(() => { window.__say = [{ pt: 'fralda com xixi', 'pt-BR': 'fralda com xixi', en: 'wet nappy', es: 'pañal con pis', fr: 'couche avec pipi' }[LANG] || 'fralda com xixi']; }); await rec(p); if (await waitSheet(p) !== 'lgsave') return 'sem confirmação'; await p.click('#sheet h3 [data-a="close"]'); await p.waitForTimeout(100); return await live(p) !== c0 ? 'guardou' : ''; });
    await special('mãos livres: sim guarda', async () => {
      const c0 = await live(p); await p.evaluate(([w]) => { LS.set('handsFree', true); window.__ttsLog = []; window.__say = [w.slice(1).join(' ')]; }, [W]);
      await rec(p, [YES]); await p.waitForFunction(c0 => [...recs.values()].filter(r => !r.x).length > c0, c0, { timeout: 30000 }).catch(() => { });
      const r = await p.evaluate(() => ({ rec: recs.get(LS.get('lgLast', [])[0]) || {}, tts: window.__ttsLog.slice() }));
      if (!(r.rec.m === 'breast' && r.rec.lm === 15 && !r.rec.rm)) return 'não guardou a mamada: ' + JSON.stringify({ m: r.rec.m, lm: r.rec.lm, rm: r.rec.rm }) + ' · lido: ' + r.tts.join(' / ');
      if (!r.tts.some(t => /\?$/.test(t))) return 'não leu o resumo com a pergunta: ' + r.tts.join(' / ');
      return '';
    });
    await special('mãos livres: não, não guarda', async () => {
      const c0 = await live(p); await p.evaluate(([y]) => { window.__ttsLog = []; window.__say = [{ pt: 'fralda com xixi', 'pt-BR': 'fralda com xixi', en: 'wet nappy', es: 'pañal con pis', fr: 'couche avec pipi' }[LANG]]; }, [NO]);
      await rec(p, [NO]); await p.waitForTimeout(3000);
      const r = await p.evaluate(() => ({ open: !!document.querySelector('#sheet [data-a="lgsave"]') && document.body.classList.contains('open'), tts: window.__ttsLog.slice() }));
      await p.evaluate(() => LS.set('handsFree', false));
      return await live(p) !== c0 ? 'guardou com "não"' : !r.open ? 'a confirmação fechou' : !r.tts.length ? 'não leu o resumo' : '';
    });
    if (lang === 'pt') await special('mãos livres: resumo em frases e "sim" guarda', async () => {
      const t0 = new Date(); t0.setHours(12, 0, 0, 0); await p.clock.setFixedTime(t0);
      const c0 = await live(p); await p.evaluate(() => { LS.set('handsFree', true); window.__ttsLog = []; window.__say = ['peito esquerdo às 10 15 minutos e fralda com cocó castanho às 11']; });
      await rec(p, ['sim']); await p.waitForFunction(c0 => [...recs.values()].filter(r => !r.x).length >= c0 + 2, c0, { timeout: 30000 }).catch(() => { });
      const r = await p.evaluate(() => ({ n: [...recs.values()].filter(r => !r.x).length, tts: window.__ttsLog.slice() }));
      await p.evaluate(() => LS.set('handsFree', false));
      const want = 'Peito à esquerda, 15 minutos às 10:00. Fralda com cocó castanho às 11:00. Guardo?';
      if (!r.tts.includes(want)) return 'resumo lido: ' + r.tts.join(' / ');
      return r.n < c0 + 2 ? 'não guardou com "sim"' : '';
    });
    if (lang === 'pt') await special('frase do Pixel', async () => {
      const t0 = new Date(); t0.setHours(15, 30, 0, 0); await p.clock.setFixedTime(t0);
      await p.evaluate(() => { window.__say = ['Mamou na mama esquerda às 13 e fez cocó castanho às 14']; });
      await rec(p); let st = await waitSheet(p); if (st === 'lgwsave') { await idle(p); await p.click('#sheet [data-a="lgwsave"]'); st = await waitSheet(p); }
      const d = await p.evaluate(() => lgDraft.map(r => ({ k: r.k, m: r.m, s: r.s1 || r.s0, lm: r.lm, d: r.d, col: r.col, h: new Date(r.ts).getHours(), mi: new Date(r.ts).getMinutes() })));
      if (d.length !== 2) return `${d.length} registos: ${JSON.stringify(d)}`;
      const [a, n] = d; if (!(a.k === 'feed' && a.m === 'breast' && (a.s === 'L' || a.lm > 0) && a.h % 12 === 1 && a.mi === 0)) return 'mamada: ' + JSON.stringify(a);
      if (!(n.k === 'nappy' && n.d && n.col === 'brown' && n.h % 12 === 2 && n.mi === 0)) return 'fralda: ' + JSON.stringify(n);
      return '';
    });
    // ---------- the 12 phrases of the script and the two heard on the Pixel: by voice and typed, with and without accents ----------
    if (lang === 'pt') {
      const G = require('./conjuntos/guiao.js'), semAc = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      for (const [, text0, exp, mins] of G) for (const text of [text0, semAc(text0)]) for (const how of ['voz', 'texto']) {
        out.n++; out.special.push('guião (voz e texto, com e sem acentos)');
        const d = new Date(); d.setHours(Math.floor(mins / 60), mins % 60, 0, 0); await p.clock.setFixedTime(d);
        const woke = exp.some(e => e.t === 'woke');
        await p.evaluate(([text, how, woke]) => { const id = 'tst-sono', r = recs.get(id); if (woke) put({ id, k: 'sleep', ts: Date.now() - 3 * 3600e3 }, true); else if (r && !r.x) put({ ...r, x: 1 }, true); window.__nano.status = 'unavailable'; LS.set('micEngine', {}); if (how === 'voz') window.__say = [text]; else { const el = $('#lgin'); el.value = text; } $('#toast').classList.remove('on'); }, [text, how, woke]);
        if (how === 'voz') await rec(p); else await p.click('#lbar [data-a="lgsend"]');
        let st = await waitSheet(p, 6000); const bad = [];
        const asked = await p.evaluate(() => lgW && lgW.cur ? lgW.cur.f : lgCtx && lgCtx.talk ? (lgTalkAsks()[0] || {}).f || '' : '');
        if (exp.some(e => e.hq) && asked !== 'when') bad.push('a primeira pergunta não é a da hora: ' + asked);
        if (st === 'lgwsave') { await idle(p); await p.click('#sheet [data-a="lgwsave"]'); st = await waitSheet(p, 2000); }
        await p.waitForTimeout(how === 'voz' ? 400 : 50);
        const v = await p.evaluate(text => ({ draft: lgDraft.map(r => ({ ...r })), asks: lgPlan(text, Date.now()).asks, head: ($('#sheet h3') || {}).textContent || '', hq: document.querySelectorAll('#sheet .lghq').length, unk: document.querySelectorAll('#sheet .lgunk').length, toast: $('#toast').classList.contains('on') ? $('#toast').textContent : '', hues: new Set([...document.querySelectorAll('#sheet .lgheard span')].map(x => x.className)).size, heard: ($('#sheet .lgheard') || {}).textContent || '' }), text);
        // by voice the confirmation shows the records in the order of their times: paired by the best match
        const a = avaliar(exp, { recs: v.draft, asks: v.asks }, +d, how === 'voz' ? { best: true } : undefined);
        if (st !== 'lgsave') bad.push('sem confirmação');
        if (!a.perfect) bad.push(a.errs.join('; ') || 'não perfeito');
        const n = exp.length; if (!new RegExp(how === 'voz' ? 'Confirma o que percebi' : n === 1 ? 'Percebi 1 registo' : `Percebi ${n} registos`).test(v.head)) bad.push('título: ' + v.head);
        if (v.unk) bad.push(v.unk + ' partes "Não percebi"');
        if (v.hq !== exp.filter(e => e.hq).length) bad.push(`${v.hq} horas a amarelo em vez de ${exp.filter(e => e.hq).length}`);
        if (/Não ouvi nada/.test(v.toast)) bad.push('"Não ouvi nada" por cima da confirmação');
        if (v.heard.replace(/\s+/g, ' ').trim() !== text.replace(/\s+/g, ' ').trim()) bad.push('texto ouvido incompleto no topo: ' + v.heard); else if (v.hues < Math.min(n, 6)) bad.push(`${v.hues} cores no texto para ${n} registos`);
        const tx0 = (G.textos || {})[text0]; if (tx0) tx0.forEach((t, k) => { if (t && v.draft[k] && v.draft[k].text !== t) bad.push(`texto «${v.draft[k].text}» em vez de «${t}»`); });
        if (st === 'lgsave') { const c0 = await live(p); await p.click('#sheet [data-a="lgsave"]'); await require('../assistente/rede-robo.js').confirmar(p); await p.waitForTimeout(60); const saved = await p.evaluate(() => LS.get('lgLast', []).map(id => recs.get(id)).filter(Boolean)); if (saved.length !== n) bad.push(`guardados ${saved.length} de ${n}`); if (saved.some(r => Object.keys(r).some(x => x[0] === '_'))) bad.push('marca de trabalho guardada'); }
        if (bad.length) fail(lang, 'guião ' + how, text, bad.join('; ')); else out.ok++;
        await idle(p); await clean(p);
      }
      await p.clock.setFixedTime(new Date(Date.now()));
    }
    if (pg.errs.length) { out.n++; fail(lang, 'página', '', 'erros: ' + pg.errs.slice(0, 3).join(' | ')); }
    await pg.ctx.close();
  }));
  await b.close(); s0.close();
  if (JSON_OUT) console.log(JSON.stringify({ ok: out.ok, n: out.n, byScen: out.byScen, fails: out.fails.slice(0, 60) }));
  else {
    for (const [k, v] of Object.entries(out.byScen)) log(`${k.padEnd(11)} ${v.ok}/${v.n}`);
    log(`casos especiais por língua: ${[...new Set(out.special)].join(', ')}`);
    if (out.fails.length) log('\n✗ ' + out.fails.slice(0, 40).join('\n✗ '));
    log(`\n${out.ok}/${out.n} de ponta a ponta`);
  }
  process.exit(out.ok === out.n ? 0 : 1);
})();
