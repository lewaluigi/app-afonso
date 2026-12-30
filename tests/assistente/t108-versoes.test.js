'use strict';
/* T-108-34 · Os dados novos da 108 (docs/108-CONTRATO.md, secção 2) lidos pelas versões verdadeiras 104, 105, 106 e 107, e de volta. Pedido, ponto 34.
   Cenas, uma por versão: le104 (entra na família quando os dados já lá estão, abre tudo, mexe no que conhece, e a 108 volta a encontrar os campos novos),
   volta104 (um só telemóvel com dois meses de registos: antiga → 108 → antiga → 108, pelo service worker verdadeiro), aberto104 (onde a versão antiga
   mostra ao utilizador uma coisa que o contrato diz que ela não mostra: achados, ver docs/relatorios/108-medidas/contrato-achados.txt).
   Uso: node tests/assistente/t108-versoes.test.js [le104,volta104,…]   APP=<pasta da 108>  VER=1 */
const L = require('./t108/lib.js'), D = require('./desenho/lib.js'), { ok, H, MIN, J } = L; let B;
const VS = [104, 105, 106, 107], limpo = s => s.replace(/\s+/g, ' ');
const MAU = /undefined|NaN|\[object|conseguiu ler|conseguiram ler|a atualização da app ficou a meio/i;
const falta = (a, b) => { const o = []; for (const i of L.ids) for (const k in a[i] || { '(registo)': 1 }) if (!b[i] || !a[i] || J(a[i][k]) !== J(b[i][k])) o.push([i, k, a[i] && a[i][k], b[i] && b[i][k]]); return o; };

// abre todos os ecrãs e folhas onde os dados aparecem; devolve erros e textos impossíveis
const abre = p => p.evaluate(async src => {
  const MAU = new RegExp(src, 'i'), mal = [], W = ms => new Promise(k => setTimeout(k, ms)), ve = q => { const t = document.querySelector('#view').innerText + ' ' + (document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : ''), m = MAU.exec(t); if (m) mal.push([q, t.slice(Math.max(0, m.index - 60), m.index + 60)]); };
  const faz = async (q, f) => { try { await f(); await W(5); ve(q); } catch (e) { mal.push([q, e.message]); } if (document.body.classList.contains('open')) closeSheet(); };
  for (const t of ['home', 'health', 'chart', 'more']) await faz(t, () => { tab = t; msub = ''; render(true); }); for (const h of ['day', 'clock', 'week']) await faz('hist/' + h, () => { tab = 'hist'; hsub = h; viewDay = day0(Date.now()); render(true); });
  for (const m of ['baby', 'data', 'fam', 'family', 'meds', 'help']) await faz('more/' + m, () => { tab = 'more'; msub = m; render(true); }); tab = 'home'; render(true);
  for (const r of [...recs.values()].filter(r => !r.x && ['sym', 'note'].includes(r.k))) await faz('editar ' + r.id, () => A.edit({ id: r.id }));
  for (const v of ['day', 'week']) await faz('resumo ' + v, () => A.summary({ v })); await faz('PDF', () => buildReport()); await faz('CSV', () => csv()); await faz('emergência', () => (EXTRA_ACTIONS.emcard || A.urgent)({})); await faz('recuperar', () => svSheet()); await faz('dados', () => { tab = 'home'; me = 'Pai'; handFrom = Date.now() - 30 * 36e5; render(true); }); me = 'Mãe'; render(true); return mal;
}, MAU.source);

const le = v => async () => {
  const m = `T-108-34 dados da 108 na ${v}`, sv = B.servidor(), [a] = await B.familia(sv, [108]), agora = B.V;
  await L.escreve(a, (p, f, x) => B.no(p, f, x), agora); await B.reabre(a); await B.sync(a); const antes = L.campos(await L.mem(a)), esc = Object.fromEntries([...L.registos(agora), ...L.confirma(agora), { id: 'settings', k: 'settings', ...L.definicoes() }].map(r => [r.id, L.campos([r])[r.id]]));
  ok(`${m}: a 108 guarda-os como o contrato os escreve, também depois de fechar e abrir`, !falta(esc, antes).length, falta(esc, antes));
  // o telemóvel antigo entra na família quando os dados já lá estão
  const o = await B.tel(sv, v), cod = await a.evaluate(() => 'AF2.' + syncCfg.sec); B.passa(2000);
  const entrou = await B.no(o, async c => { window.__net = true; await cloudJoin(c); if (cloudJoin.code) await CLOUD_ACTIONS.joinok(); while (syncSt.busy) await new Promise(k => setTimeout(k, 4)); window.__net = false; const t = document.body.innerText; if (document.body.classList.contains('open')) closeSheet(); return { t, maus: joinSeen ? [...joinSeen.bad] : [], caixa: typeof cxAll === 'function' ? cxAll().map(x => x.c) : [] }; }, cod);
  const L2 = [a, o]; await B.sync(o); ok(`${m}: não aparece aviso de registo que não se conseguiu ler`, !MAU.test(entrou.t) && !entrou.maus.length && !entrou.caixa.includes('SYNC-005'), [MAU.exec(entrou.t), entrou.maus, entrou.caixa]);
  let f = falta(antes, L.campos(await L.mem(o))); ok(`${m}: chegam todos os campos novos, na memória`, !f.length, f); await B.reabre(o); f = falta(antes, L.campos(await L.disco(o))); ok(`${m}: e no telemóvel, depois de fechar e abrir`, !f.length, f);
  const tx = limpo(await B.hoje(o)); const mal = await B.no(o, () => 0).then(() => abre(o)); ok(`${m}: todos os ecrãs e folhas abrem, sem textos impossíveis`, !mal.length && !o.errs.length && !MAU.test(tx), [mal.slice(0, 4), o.errs]);
  const dia = limpo(await B.no(o, () => { tab = 'hist'; hsub = 'day'; viewDay = day0(Date.now()); render(true); return document.querySelector('#view').innerText; })); ok(`${m}: no Diário leem-se os sintomas por extenso e a nota`, /Cólicas/.test(dia) && /Acordou às 02:40/.test(dia), dia.slice(0, 600));
  ok(`${m}: um sintoma acabado não aparece como cronómetro, sono ou tempo a contar`, await o.evaluate(() => !running('sleep') && !running('feed') && !running('tummy') && (typeof tmList !== 'function' || !tmList().length)));
  await B.assenta(sv, L2); ok(`${m}: abrir tudo não escreveu nada`, !falta(antes, L.campos(await L.mem(a))).length, falta(antes, L.campos(await L.mem(a))));

  // a versão antiga mexe no que conhece, pelas folhas dela
  const edita = (id, campo, val) => B.no(o, ([id, campo, val]) => { A.edit({ id }); const e = document.querySelector(`#sheet [name="${campo}"]`); if (!e) return 'sem o campo ' + campo; e.value = val; e.dispatchEvent(new Event('input', { bubbles: true })); A.save(); const x = document.querySelector('#err'); return document.body.classList.contains('open') ? 'não gravou: ' + (x ? x.textContent : '') : ''; }, [id, campo, val]);
  B.passa(MIN); const r1 = await edita('s-2', 'text', 'Cólicas e gases'), r2 = await edita('n-1', 'text', 'Acordou duas vezes'), r3 = await edita('s-1', 'text', 'Tosse seca'); ok(`${m}: a ${v} corrige o texto de um sintoma e de uma nota`, !r1 && !r2 && !r3, [r1, r2, r3]);
  await B.no(o, () => { setS({ name: 'Bebé B', gapH: 3, meds: [...S().meds, { id: 'ferro', name: 'Ferro', everyH: 24, at: '10:00', on: true }] }, true); A.setshift({ v: 'Pai' }); }); await B.assenta(sv, L2);
  const M = await L.mem(a), esp = JSON.parse(J(antes)); esp['s-2'].text = 'Cólicas e gases'; esp['n-1'].text = 'Acordou duas vezes'; esp['s-1'].text = 'Tosse seca'; f = falta(esp, L.campos(M));
  ok(`${m}: depois disso a 108 encontra os campos novos como estavam`, !f.length, f); const s = M.find(r => r.id === 'settings'); ok(`${m}: e o que a ${v} mudou`, s.name === 'Bebé B' && s.gapH === 3 && s.shift === 'Pai' && s.meds.length === 2, s);
  // apagar e anular, e repor uma cópia da própria versão antiga
  B.passa(MIN); await B.no(o, () => { put({ ...recs.get('s-3'), x: 1 }, true); undoRec('s-3'); }); const copia = await L.mem(o); await B.no(o, c => { bkMerge(c, false, true); }, copia); await B.assenta(sv, L2); f = falta(esp, L.campos(await L.mem(a))); ok(`${m}: apagar, anular e repor uma cópia na ${v} também não os perde`, !f.length && !(await L.get(a, 's-3')).x, f);
  // a 108 muda campos novos ao mesmo tempo que a antiga muda os que conhece, sem internet nos dois
  for (const ord of [[a, o], [o, a]]) {
    const n = ord[0] === a ? 'primeiro a 108' : `primeiro a ${v}`; B.passa(MIN); await B.no(a, t => { setS({ alg: { ...S().alg, a3_t: 'Ovo ' + t, a3_k: 'alergia', a3_c: 'suspeita', a3_d: '2026-12-20' }, fo: { ...S().fo, dorme: 'No berço ' + t } }, true); put({ ...recs.get('s-2'), end: Date.now() }, true); put({ ...recs.get('n-1'), pa: 'Pai' }, true); }, n);
    B.passa(MIN); await B.no(o, n => { setS({ name: n, bw: 3.3 }, true); put({ ...recs.get('s-2'), text: 'Cólicas, ' + n }, true); put({ ...recs.get('n-1'), text: 'Nota, ' + n }, true); }, n); for (const p of ord) await B.sync(p); await B.assenta(sv, L2);
    for (const p of L2) { const s = await L.get(p, 'settings'), y = await L.get(p, 's-2'), q = await L.get(p, 'n-1'); ok(`${m}: mudanças ao mesmo tempo, ${n}: ficam as duas (na ${p.v})`, s.alg.a3_t === 'Ovo ' + n && s.alg.a1_t === L.ALG.a1.t && s.fo.dorme === 'No berço ' + n && s.fo.come === L.FO.come && s.name === n && y.end > y.ts && y.text === 'Cólicas, ' + n && y.sy[0] === 'colicas' && q.pa === 'Pai' && q.tp === 1 && q.text === 'Nota, ' + n, [s.alg, s.fo, s.name, y, q]); }
  }
  await B.certo(m, sv, L2, ['settings']);
};

// ---------- dois meses num só telemóvel, pelo service worker verdadeiro ----------
const vis = (p, v) => p.evaluate(v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); Object.defineProperty(document, 'hidden', { configurable: true, get: () => v === 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }, v);
const pronta = async p => { await p.waitForFunction(() => document.readyState === 'complete' && typeof put === 'function' && typeof SV !== 'undefined' && SV.ready); await p.evaluate(() => Promise.race([SV.ready, new Promise(k => setTimeout(k, 4000))])); };
const ATUAL = +/APP_VER = (\d+)/.exec(require('fs').readFileSync(require('path').join(L.APP, 'extras.js'), 'utf8'))[1]; // a versão que está na pasta (108 ou depois)
async function publica(p, s, dir, v) { await p.evaluate(() => { window.__m = 1; }); s.dir = dir; await vis(p, 'hidden'); await vis(p, 'visible'); if (!await p.waitForFunction(v => !window.__m && typeof APP_VER !== 'undefined' && APP_VER === v, v, { timeout: 30000 }).then(() => true).catch(() => false)) throw new Error(`a app não passou para a ${v}`); await pronta(p); }
const volta = v => async ({ b }) => {
  const m = `T-108-34 ${v} → 108`, s = await L.site(L.versao(v), '/beta/'), c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => r.abort());
  await p.addInitScript(() => { if (localStorage.getItem('btb:me')) return; const w = (k, x) => localStorage.setItem('btb:' + k, JSON.stringify(x)); w('me', 'Mãe'); w('ver', 9999); w('hideInstall', true); w('micExplained', true); w('newsQuiet', 1); localStorage.setItem('btbp:lang', '"pt"'); });
  await p.goto(s.url); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await pronta(p); ok(`${m}: começa na ${v} verdadeira`, await p.evaluate(v => APP_VER === v && !!navigator.serviceWorker.controller, v));
  const agora = Date.now(), R = D.days(61, agora - 3 * H).map((r, i) => ({ ...r, id: r.ts.toString(36).padStart(9, '0') + 'v' + i.toString(36), u: r.ts + 1000, by: i % 2 ? 'Mãe' : 'Pai', ...(i % 53 === 52 ? { x: 1 } : {}) }));
  await p.evaluate(R => { setS({ name: 'Bebé', dob: '2026-10-05', bw: 3.2, meds: [{ id: 'm1', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] }, true); const bs = new Set(); for (const r of R) { recs.set(r.id, r); bs.add(bucketOf(r)); } cache = {}; for (const b of bs) persist(b); put({ id: 'velho', k: 'sym', text: 'febre à noite', ts: Date.now() - 9e6 }, true); render(true); }, R);
  const a0 = await L.mem(p); ok(`${m}: há dois meses de registos`, a0.length > 700, a0.length); const igual = async (q, A, sem) => { const x = L.dif(A, await L.mem(p), sem), y = L.dif(A, await L.disco(p), sem); ok(`${m}: ${q}`, x.nada && y.nada, [x, y]); };
  await publica(p, s, L.APP, ATUAL); await igual('ao passar para a 108, nem um registo a menos, a mais ou diferente', a0); ok(`${m}: um sintoma antigo, escrito à mão, fica como estava`, J(a0.find(r => r.id === 'velho')) === J(await L.get(p, 'velho')));
  await L.escreve(p, (p, f, x) => p.evaluate(([src, x]) => (0, eval)('(' + src + ')')(x), [f.toString(), x]), agora); const a1 = await L.mem(p); ok(`${m}: a 108 grava os dados novos`, L.ids.every(i => a1.some(r => r.id === i)));
  await publica(p, s, L.versao(v), v); await igual(`ao voltar à ${v}, tudo igual, também os campos novos`, a1); const mal = await abre(p); ok(`${m}: de volta à ${v}, todos os ecrãs abrem com os dados novos lá dentro`, !mal.length && !errs.length, [mal.slice(0, 4), errs]);
  await p.evaluate(() => { setS({ gapH: 3 }, true); put({ ...recs.get('s-2'), text: 'Cólicas e gases' }, true); put({ id: 'fralda', k: 'nappy', w: true, ts: Date.now() }, true); }); const a2 = await L.mem(p); await publica(p, s, L.APP, ATUAL); await igual('outra vez na 108, tudo igual', a2);
  const f = falta(L.campos(a1), L.campos(await L.mem(p))); ok(`${m}: os campos novos sobreviveram ao vaivém; só mudou o texto que a ${v} mudou`, f.length === 1 && f[0][0] === 's-2' && f[0][1] === 'text', f); ok(`${m}: sem erros em todo o caminho`, !errs.length, errs);
};

// ---------- o que o contrato diz que a versão antiga não mostra ----------
const aberto = v => async () => {
  const m = `T-108-34 contrato na ${v}`, sv = B.servidor(), F = await B.familia(sv, [108, v]), [a, o] = F; await L.escreve(a, (p, f, x) => B.no(p, f, x), B.V);
  await B.no(a, () => { put({ id: 'n-vazia', k: 'note', ts: Date.now() - 5 * 6e4, tp: 1, pa: 'Mãe', text: '' }, true); }); await B.assenta(sv, F);
  const lixo = limpo(await B.no(o, () => { svTrash(); const t = document.querySelector('#sheet').innerText; closeSheet(); return t; })); ok(`${m}: a confirmação (rc-) não aparece em «Apagados recentemente»`, /Nada foi apagado/.test(lixo), lixo);
  await B.no(o, i => svRevive([i]), 'rc-' + L.TEL_A); const q = await B.no(o, () => list('q').length); ok(`${m}: ninguém a pode «Repor» e transformar numa pergunta vazia`, q === 0, { perguntas: q }); const und = await B.no(o, () => summaryText('week').split('\n').filter(l => /undefined/.test(l))); ok(`${m}: o resumo para o médico não fica com «undefined»`, !und.length, und);
  const nota = await B.no(o, () => describe(recs.get('n-vazia'))); ok(`${m}: uma passagem de turno sem nota livre diz o que é`, !!nota[1], nota);
  // «Já passou» às 10:00 na 108; a versão antiga acerta o início para depois disso (não mostra o fim, por isso recusa sem dizer porquê, ou grava um fim antes do início)
  await B.no(a, () => { put({ id: 's-9', k: 'sym', ts: Date.now() - 9e6, end: Date.now() - 6e6, sy: ['tosse'], text: 'Tosse' }, true); }); await B.assenta(sv, F);
  const r = await B.no(o, () => { A.edit({ id: 's-9' }); const e = document.querySelector('#sheet [name=ts]'); e.value = toLocal(Date.now() - 3e6); e.dispatchEvent(new Event('input', { bubbles: true })); A.save(); const ab = document.body.classList.contains('open'), t = document.querySelector('#sheet').innerText.replace(/\s+/g, ' ') + ' ' + (document.querySelector('#toast.on') || { innerText: '' }).innerText; if (ab) closeSheet(); return { ab, t }; }), s = await L.get(o, 's-9'); ok(`${m}: acertar a hora de um sintoma já passado grava, e o fim continua depois do início`, !r.ab && s.end > s.ts, { r, s });
};
// a alternativa para a confirmação: o mesmo registo com um u pequeno, que só sobe, em vez da hora de agora
const proposta = v => async () => {
  const m = `T-108-34 confirmação com u pequeno na ${v}`, sv = B.servidor(), F = await B.familia(sv, [108, v, 108]), [a, o, c] = F;
  const grava = (p, n) => B.no(p, ([r, n]) => { const x = { ...r, u: n, em: Date.now() }; recs.set(x.id, x); cache = {}; persist(bucketOf(x)); touch(bucketOf(x)); }, [L.confirma(B.V)[0], n]), id = 'rc-' + L.TEL_A;
  for (const n of [1, 2, 3]) { B.passa(10 * MIN); await grava(a, n); await B.assenta(sv, F); const x = await L.get(a, id); for (const p of [o, c]) ok(`${m}: a ${n}.ª confirmação chega à ${p.v}`, J(x) === J(await L.get(p, id)), [x, await L.get(p, id)]); }
  const lixo = limpo(await B.no(o, () => { svTrash(); const t = document.querySelector('#sheet').innerText; closeSheet(); return t; })); ok(`${m}: não aparece em «Apagados recentemente»`, /Nada foi apagado/.test(lixo), lixo); await B.reabre(o); await B.assenta(sv, F); ok(`${m}: continua lá depois de fechar e abrir`, (await L.get(o, id)).u === 3); await B.certo(m, sv, F);
};
const cenas = {}; for (const [n, f] of [['le', le], ['volta', volta], ['aberto', aberto], ['proposta', proposta]]) for (const v of VS) cenas[n + v] = f(v);
L.corre(cenas, async () => ({ b: (B = new L.Banco(await L.chromium.launch())).b }));
