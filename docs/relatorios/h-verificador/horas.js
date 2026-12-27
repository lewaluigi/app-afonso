'use strict'; /* nbHours só pode pôr avisos: compara a proposta com e sem ela; frases minhas, dados inventados. */
const L = require('./lib.js');
const F = {
  pt: ['mamou às {h}', 'biberão de 120 às {h}', 'dei paracetamol às {h}, 2,5 ml', 'fez cocó às {h} e mamou às {g}', 'dormiu das {g} às {h}', 'dei brufen às {h} e vitamina D às {g}', 'febre de 38 e meio às {h}, dei ben-u-ron 3 ml', 'acordou às {h}', 'mamou às {h} e fez xixi', 'às {h} mamou vinte minutos na esquerda e depois arrotou', 'tomou o antibiótico às {h}', 'dei-lhe a segunda dose de paracetamol às {h} e adormeceu às {g}'],
  'pt-BR': ['mamou às {h}', 'mamadeira de 120 às {h}', 'dei dipirona às {h}, 2,5 ml', 'fez cocô às {h} e mamou às {g}', 'dei paracetamol às {h} e trocou a fralda às {g}'],
  en: ['fed at {h}', 'bottle of 4 oz at {h}', 'gave paracetamol at {h}, 2.5 ml', 'poo at {h} and wee at {g}', 'slept from {g} to {h}', 'gave ibuprofen at {h} and vitamin D at {g}'],
  es: ['mamó a las {h}', 'biberón de 120 a las {h}', 'le di paracetamol a las {h}, 2,5 ml', 'caca a las {h} y pis a las {g}', 'durmió de las {g} a las {h}'],
  fr: ['tétée à {h} heures', 'biberon de 120 à {h} heures', 'donné doliprane à {h} heures, 2,5 ml', 'selles à {h} heures et pipi à {g} heures', 'il a dormi de {g} heures à {h} heures'] };
const NOISE = { pt: ['às novamente', 'às duas primeiras', 'às'], 'pt-BR': ['às novamente'], en: ['at'], es: ['a las primeras'], fr: ['vers'] };
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(); let dup = 0, n = 0, bad = 0, amar = 0, unk = 0, typed = 0; const ex = [], seen = {}; const f = (t, x) => { bad++; seen[t] = (seen[t] || 0) + 1; if (seen[t] <= 4) console.log('✗ ' + t, JSON.stringify(x).slice(0, 900)); };
  for (const lang of Object.keys(F)) {
    const p = await L.phone(b, s.url, { lang, at: '2026-12-23T21:30:00' }); await p.evaluate(() => { frLoad(); }); await p.clock.setFixedTime(new Date('2026-12-23T21:30:00')); await p.waitForFunction(() => !!frModel(), null, { timeout: 2e4 });
    const S = []; let i = 0; const hs = ['8', '9', '10', '11', '14', '15', '17', '20'], put = (t, h, g) => t.replace('{h}', h).replace('{g}', g);
    for (const t of F[lang]) for (let k = 0; k < 8; k++) { const h = hs[(k + 3) % 8], g = hs[k], h2 = hs[(k + 5) % 8], base = put(t, h, g); S.push([[base]], [[base, base]], [[base, put(t, h2, g)]], [[base, put(t, h, h2)]], [[base, base.replace(/ (às|at|a las|à|das|de las|from) .*$/, '')]], [[base], [put(F[lang][(++i) % F[lang].length], h2, g), base]], [[base, NOISE[lang][0], 'olá']], [[base.replace(h, 'x').replace(/(às|at|a las|à) x/, NOISE[lang][k % NOISE[lang].length])]]); }
    // conversa comprida: 25 sessões seguidas
    for (let k = 0; k < 6; k++) S.push(F[lang].concat(F[lang], F[lang], F[lang]).slice(0, 25).map((t, j) => { const A = put(t, hs[(j + k) % 8], hs[(j * 3 + k) % 8]); return j % 3 ? [A] : [A, put(t, hs[(j + k + 2) % 8], hs[(j * 3 + k) % 8])]; }));
    const R = await p.evaluate(S => {
      const org = nbHours, now = Date.now(), snap = () => lgDraft.map(r => Object.fromEntries(Object.entries(r).filter(([k]) => !/^_/.test(k) || k === '_unk' || k === '_dq' || k === '_upd').map(([k, v]) => [k, k === 'id' ? '' : ['ts', 'end'].includes(k) && Math.abs(v - Date.now()) < 6e5 ? 'agora' : v])));
      const run = (sess, talk, on, voice = true) => { nbHours = on ? org : x => x; document.body.classList.remove('open'); lgDraft = []; lgW = null; nbReset(); const T = sess.map(A => { if (A.length < 2) { nbNote({ text: A[0], i: 0, diffs: [], alts: [{ text: A[0] }] }, true); return A[0]; } const k = nbPick(A.map(text => ({ text, conf: -1 }))); nbNote(k, true); return k.text; }).join(', '); const k0 = recs.size; (talk ? lgTalk : t => lgSubmit(t, voice))(T); return { T, R: snap(), hq: lgDraft.filter(r => r._hq).length, nb: lgDraft.filter(r => r._hq && r._hq.nb).length, asks: ((lgCtx && lgCtx.tq || lgW || {}).asks || []).filter(a => a.f === 'when').map(a => a.i), new: recs.size - k0 }; };
      const o = []; for (const s of S) for (const talk of [false, true]) { const off = run(s, talk, false), on = run(s, talk, true), ty = talk ? null : run(s, false, true, false), ty0 = talk ? null : run(s, false, false, false); o.push({ s, talk, off, on, ty, ty0 }); } nbHours = org; document.body.classList.remove('open'); return o;
    }, S);
    for (const x of R) { n++; amar += x.on.nb; const a = JSON.stringify(x.on.R), c = JSON.stringify(x.off.R); if (a !== c) { if (!x.off.R.length && x.on.R.length === 1 && x.on.R[0]._unk) unk++; else f(lang + ' registo mudou', x); } if (x.on.new) f(lang + ' gravou sozinho', x.on); if (x.on.hq < x.off.hq) f(lang + ' perdeu um aviso', x); if (new Set(x.on.asks).size !== x.on.asks.length) dup++; if (x.ty) { if (x.ty.nb || JSON.stringify(x.ty.R) !== JSON.stringify(x.ty0.R)) f(lang + ' texto escrito afetado', x.ty); } }
    // as hipóteses dão outra hora a um medicamento: amarelo sempre
    const m = R.filter(x => /paracetamol|brufen|dipirona|ibuprofen|doliprane/.test(x.s[0][0]) && x.s.length === 1 && x.s[0].length === 2 && x.s[0][0] !== x.s[0][1] && !/novamente|primeiras/.test(x.s[0][1])); for (const x of m) if (!x.on.hq) f(lang + ' medicamento com outra hora sem aviso', [x.s, x.on]);
    if (p.errs.length) f('erro', p.errs); await p.context().close();
  }
  console.log({ frases: n, falhas: bad, avisosNovos: amar, naoPercebi: unk, perguntaDobrada: dup }); await b.close(); s.close();
})();
