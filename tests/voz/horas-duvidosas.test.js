'use strict';
/* T-106h: a hora de um registo que vem de palavras duvidosas, ou em que as hipóteses do reconhecimento não concordam, fica a
   amarelo com pergunta, no percurso da app (o que o microfone entrega → nbPick/nbNote → lgSubmit ou lgTalk → a confirmação).
   As frases (conjuntos/horas-novas.json) foram escritas antes de afinar a regra. Uso: node tests/voz/horas-duvidosas.test.js [pasta da app] */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const DIR = path.resolve(process.argv[2] && !/^http/.test(process.argv[2]) ? process.argv[2] : path.join(__dirname, '../../web-beta')), C = require('./conjuntos/horas-novas.json');
const TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' };
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + String(x).slice(0, 300) : '')); } };
(async () => {
  const s = http.createServer((q, a) => fs.readFile(path.join(DIR, path.normalize(decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')))), (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TP[path.extname(q.url.split('?')[0]) || '.html'] || 'application/octet-stream' }); a.end(e ? '' : b); }));
  await new Promise(r => s.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${s.address().port}/`, b = await chromium.launch(), pages = {};
  const open = async l => {
    if (pages[l]) return pages[l]; const c = await b.newContext({ serviceWorkers: 'block', locale: l === 'pt' ? 'pt-PT' : l, timezoneId: 'Europe/Lisbon' }), p = await c.newPage(); p.on('pageerror', e => ok(false, 'erro na página', e.message));
    await p.clock.setFixedTime(new Date('2026-12-22T12:00:00Z'));
    await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(l)); sessionStorage.setItem('s', 1); }, l);
    await p.goto(U); await p.waitForFunction(() => typeof lgSubmit === 'function' && typeof nbPick === 'function'); await p.evaluate(() => { setS({ name: 'Bebé', dob: '2026-08-22', meds: [] }, true); render(true); frLoad(); });
    await p.waitForFunction(() => !!frModel(), null, { timeout: 15000 });
    // o que o microfone faz com as hipóteses de cada sessão (extras.js: nb), e depois a frase pela app
    await p.evaluate(() => { window.__diz = (sess, talk) => { closeSheet(); lgDraft = []; lgW = null; nbReset(); const T = sess.map(A => { if (A.length < 2) return A[0]; const k = nbPick(A.map(text => ({ text, conf: -1 }))); nbNote(k, true); return k.text; }).join(', '); (talk ? lgTalk : t => lgSubmit(t, true))(T); return __folha(); };
      window.__folha = () => lgDraft.map((r, i) => ({ k: r._unk ? 'unk' : lgKind(r), h: hm(r._upd ? r.end : r.ts), hq: r._hq ? r._hq.why : '', nb: !!(r._hq && r._hq.nb), text: r.text || '', ask: !!(((lgCtx && lgCtx.tq || lgW || {}).asks || []).some(a => a.f === 'when' && a.i === i) || lgW && lgW.cur && lgW.cur.f === 'when' && lgW.cur.i === i) })); });
    return pages[l] = p;
  };
  const diz = async (l, now, sess, talk) => { const p = await open(l); await p.clock.setFixedTime(new Date(Date.parse('2026-12-22T00:00:00Z') + now * 6e4)); return p.evaluate(([s, t]) => __diz(s, t), [sess, !!talk]); }, S = R => R.map(r => [r.k, r.h, r.hq, r.text].join('|')).join(' ; ');
  // 1. as frases em dúvida: a hora do registo a amarelo, e a app pergunta por ela; ditas de uma vez e na conversa contínua
  for (const d of C.duvida) for (const talk of [false, true]) {
    const R = await diz(d.lang || 'pt', d.now, [d.alts], talk), X = R.filter(r => r.k === d.k), m = `${d.n}${talk ? ' (conversa)' : ''}: «${d.alts[0]}»`;
    ok(X.length && X.every(r => r.hq), m + ': a hora fica a amarelo', S(R)); ok(X.some(r => r.ask), m + ': e é perguntada', S(R));
  }
  // 2. as mesmas palavras em todas as hipóteses, ou hipóteses que só mudam o resto: nada a mais a amarelo
  for (const [t, now] of C.claras) for (const A of [[t], [t, t + ' pronto', t]]) { const R = await diz('pt', now, [A]); ok(!R.some(r => r.nb), `«${t}»${A.length > 1 ? ' (três hipóteses)' : ''}: bem ouvida, sem pergunta a mais`, S(R)); ok(R.some(r => r.k !== 'unk'), `«${t}»: fica registada`, S(R)); }
  // 3. várias sessões: só a hora em que as hipóteses não concordam
  { const R = await diz('pt', 1000, [['mamou às nove', 'mamou às nove'], ['fez cocó às dez', 'fez cocó às doze', 'fez cocó às dez'], ['dormiu das onze ao meio-dia']], true);
    ok(R.some(r => r.k === 'nappy' && r.hq), 'três sessões: a do meio a amarelo', S(R)); ok(R.some(r => r.k === 'breast') && !R.some(r => r.k !== 'nappy' && r.nb), 'três sessões: as outras não', S(R)); }
  // 4. o medicamento que só outra hipótese ouviu
  { const R = await diz('pt', 900, [['vitória de banho às duas', 'vitória de banho às duas', 'supositório de banho às duas', 'vitória do banho às duas']]); ok(R.length && R.filter(r => r.k !== 'unk').every(r => r.hq), 'outra hipótese ouviu um medicamento: a hora a amarelo', S(R)); }
  { const R = await diz('es', 1000, [['le di el paracetamol hace 1 hora y le di el pecho', 'le di el paracetamol hace 13 horas y le di el pecho', 'le di el paracetamol hace 3 horas y le di el pecho']]); ok(R.some(r => r.k === 'med' && r.hq && r.ask), 'a hora do medicamento é perguntada, e não só de quem é', S(R)); }
  // a hora cortada que outro registo herdou, com uma só hipótese
  { const R = await diz('pt', 720, [['às duas primeiras mamou e fez cocó']]); ok(R.filter(r => r.k !== 'unk').length === 2 && R.every(r => r.hq), 'hora cortada: também a amarelo em quem a herdou', S(R)); }
  // 5. nada encontrado na escolhida, mas outra hipótese tem um registo: o que se ouviu fica à vista, sem registo inventado
  { const p = await open('pt'), R = await p.evaluate(() => { closeSheet(); lgDraft = []; lgW = null; nbReset(); nbNote({ text: 'a vizinha telefonou', i: 0, diffs: [], alts: [{ text: 'a vizinha telefonou' }, { text: 'mamou às nove' }] }, true); lgSubmit('a vizinha telefonou', true); return [__folha(), document.body.classList.contains('open')]; }); ok(R[0].length === 1 && R[0][0].k === 'unk' && R[1], 'fica «Não percebi: …»', S(R[0]));
    const Q = await p.evaluate(() => { closeSheet(); lgDraft = []; lgW = null; nbReset(); nbNote({ text: 'a vizinha telefonou', i: 0, diffs: [], alts: [{ text: 'a vizinha telefonou' }, { text: 'a vizinha telefona' }] }, true); lgSubmit('a vizinha telefonou', true); return __folha(); }); ok(!Q.length, 'só conversa: continua calada', S(Q)); }
  // 6. escrito à mão: nenhuma dúvida de som, mesmo com hipóteses de uma gravação anterior
  { const p = await open('pt'), R = await p.evaluate(() => { closeSheet(); lgDraft = []; lgW = null; nbReset(); nbNote({ text: 'mamou às nove', i: 0, diffs: [], alts: [{ text: 'mamou às nove' }, { text: 'mamou às onze' }] }, true); lgSubmit('mamou às nove', false); return __folha(); }); ok(R.length === 1 && !R[0].hq, 'escrito: sem pergunta', S(R)); }
  // 7. o texto corrigido à mão e lido outra vez: com a hora posta certa já não há dúvida; sem mexer nela, continua
  for (const [v, w] of [['mamou às oito', false], ['mamou às nove na esquerda', true]]) { await diz('pt', 720, [['mamou às nove', 'mamou às onze', 'mamou às nove']], true); const p = await open('pt'), R = await p.evaluate(v => { const el = document.querySelector('#lgtext'); el.value = v; lgReread(); return __folha(); }, v); ok(R.length === 1 && !!R[0].hq === w, `texto corrigido «${v}»: ${w ? 'continua' : 'já não'} a amarelo`, S(R)); }
  await b.close(); s.close(); console.log(`horas-duvidosas (T-106h): ${n - fails} de ${n} certas`); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
