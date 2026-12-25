'use strict';
/* O que se cala como conversa (falado.js) nunca leva um registo do bebé atrás, nem o «não» de uma toma (versão 105).
   T-105i: um medicamento negado nunca fica como toma, com conversa antes, sem pausa e nas 5 línguas;
   T-105j: o medicamento de outra pessoa nunca dá o nome à toma do bebé;
   T-105k: o que aconteceu ao bebé depois da conversa fica nos registos, com ou sem pausa, e a conversa não.
   As frases são combinadas aqui (conversa × registo × ligação), para não haver regras feitas à medida de uma frase.
   Uso: node tests/assistente/calado.test.js [pasta da app] */
const path = require('path'), http = require('http'), fs = require('fs'), { chromium } = require('playwright');
const DIR = path.resolve(process.argv[2] && !/^http/.test(process.argv[2]) ? process.argv[2] : path.join(__dirname, '../../web-beta')), TP = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
let n = 0, fails = 0; const por = {}; const ok = (c, m, x) => { n++; if (!c) { fails++; const k = m.slice(0, 6); por[k] = (por[k] || 0) + 1; if (fails <= 60) console.log('  ✗ ' + m + (x ? ' · ' + String(x).slice(0, 300) : '')); } };
const CONVERSA = ['estou cansada', 'fui trabalhar', 'o jantar estava bom', 'a avó está cá', 'o irmão está doente', 'o carro avariou', 'lavei a roupa', 'o gato fugiu', 'a vizinha telefonou', 'bebi um café', 'a máquina avariou', 'não quer dormir', 'pus a sopa ao lume', 'a médica disse para dar água'];
const LIGA = [' e ', ', ', ' ', ' mas '];
const NEGADO = ['não tomou o antibiótico', 'não lhe dei brufen', 'não dei a vitamina', 'não tomou o xarope'];
const FEZ = [['fez xixi às nove', 'nappy'], ['bebeu 90 às dez', 'bottle'], ['mamou às nove', 'breast'], ['chorou muito às nove', 'sym'], ['levou a vacina às onze', 'note'], ['caiu da cama às dez', 'note'], ['fomos ao pediatra às dez', 'note'], ['troquei-lhe a fralda às dez', 'nappy'], ['tirei 80 ml às seis', 'pump'], ['tomou o antibiótico às oito', 'med'], ['febre de 39 às dez', 'temp'], ['acordou às sete', 'sleep']];
const NEG5 = {
  'pt-BR': ['fez xixi mas não dei o remédio', 'estou cansada e não dei dipirona', 'mamou às nove não tomou o antibiótico'],
  en: ['wet nappy but I didn\'t give her calpol', 'slept well but hasn\'t taken the vitamin', 'breastfed at nine not given calpol'],
  es: ['hizo pipí pero no le di apiretal', 'estaba muy irritable no tomó el antibiótico', 'estoy cansada y no le di la vitamina'],
  fr: ['il a fait pipi mais je n\'ai pas donné le doliprane', 'je suis fatiguée et je ne lui ai pas donné la vitamine', 'elle était grognon et n\'a pas pris l\'antibiotique'] };
const DADO5 = { 'pt-BR': 'não dormiu e tomou dipirona às nove', en: 'did not sleep and took calpol at nine', es: 'no durmió y tomó dalsy a las nueve', fr: 'elle n\'a pas dormi et a pris du doliprane à neuf heures' };
(async () => {
  const s = http.createServer((q, a) => fs.readFile(path.join(DIR, path.normalize(decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html')))), (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': TP[path.extname(q.url.split('?')[0]) || '.html'] || 'application/octet-stream' }); a.end(e ? '' : b); }));
  await new Promise(r => s.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${s.address().port}/`, b = await chromium.launch();
  const abre = async l => { const c = await b.newContext({ serviceWorkers: 'block', locale: 'pt-PT', timezoneId: 'Europe/Lisbon' }), p = await c.newPage(); await c.route(u => u.origin + '/' !== U, r => r.abort()); await p.addInitScript(l => { const set = (k, v) => localStorage.setItem(k, JSON.stringify(v)); set('bt:me', 'Mãe'); set('bt:ver', 9999); set('bt:lang', l); set('btp:lang', l); set('bt:hideInstall', 1); }, l); await p.goto(U); await p.waitForFunction(() => typeof lgFlow === 'function' && typeof mdClean === 'function' && document.readyState === 'complete'); await p.waitForTimeout(300); return p; };
  // a folha como a pessoa a vê: o plano, e depois a rede dos medicamentos; escrito na caixa e na conversa contínua
  const le = (p, L) => p.evaluate(L => { const now = new Date('2026-12-22T15:30:00Z').getTime(), un = (t, talk) => { closeSheet(); lgBegin(t, true); if (talk) lgCtx.talk = true; lgFlow(lgPlan(t, now, talk ? { talk: true } : undefined)); const r = lgDraft.map(r => ({ k: r._unk ? 'unk' : r.k === 'feed' ? r.m : r.k, name: r.k === 'med' ? mdClean(r) : '', text: r.text || '', h: new Date(r.ts).getHours() })), falta = mdMissing().length; closeSheet(); return { r, falta }; }; return L.map(t => [un(t), un(t, true)]); }, L);
  const p = await abre('pt'), S = x => x.r.map(r => [r.k, r.h, r.name, r.text].join('|')).join(' ; ');
  { const L = CONVERSA.flatMap(c => NEGADO.flatMap(m => LIGA.map(l => c + l + m))).concat(NEGADO.flatMap(m => ['fez xixi mas ' + m, 'mamou às nove ' + m, 'está com fome e ' + m, m + ' porque quando acordar dou-lhe leite'])), R = await le(p, L);
    L.forEach((t, i) => R[i].forEach((x, k) => ok(!x.r.some(r => r.k === 'med') && (x.falta || x.r.some(r => /não/i.test(r.text))), `T-105i «${t}»${k ? ' (conversa)' : ''}: nenhuma toma, e vê-se`, S(x)))); }
  for (const l in NEG5) { const q = await abre(l), R = await le(q, NEG5[l].concat(DADO5[l])); NEG5[l].forEach((t, i) => R[i].forEach(x => ok(!x.r.some(r => r.k === 'med') && x.r.some(r => r.k === 'note'), `T-105i ${l} «${t}»: nota, nenhuma toma`, S(x)))); R[NEG5[l].length].forEach(x => ok(x.r.filter(r => r.k === 'med').length === 1, `T-105i ${l} «${DADO5[l]}»: a toma dada fica`, S(x))); await q.context().close(); }
  { const L = [], Q = ['o irmão tomou', 'a mãe tomou', 'o avô tomou', 'tomei um'], M = ['brufen', 'paracetamol'], G = [['tomou o antibiótico', /antibi/i], ['dei-lhe o xarope', /xarope/i], ['tomou a vitamina', /vitamina/i]]; for (const a of Q) for (const m of M) for (const [g, re] of G) for (const w of [' e ', ' e o bebé ', ' mas ']) if (!(w === ' e o bebé ' && /^dei/.test(g))) L.push([`${a} ${m}${w}${g} às oito`, re, m]);
    const R = await le(p, L.map(x => x[0])); L.forEach(([t, re, m], i) => R[i].forEach(x => { const d = x.r.filter(r => r.k === 'med' && r.h === 8); ok(d.some(r => re.test(r.name)) && !x.r.some(r => r.k === 'med' && r.name.toLowerCase().includes(m)), `T-105j «${t}»: a toma tem o nome certo`, S(x)); })); }
  { const L = CONVERSA.flatMap(c => FEZ.flatMap(([f, k]) => LIGA.map(l => [c + l + f, k, c]))), R = await le(p, L.map(x => x[0])); L.forEach(([t, k], i) => R[i].forEach((x, q) => ok(x.r.some(r => r.k === k), `T-105k «${t}»${q ? ' (conversa)' : ''}: fica o registo`, S(x)))); }
  // quem o fez foi outro, ou ninguém: continua a não ser do bebé. (Fora daqui, de propósito desde a 104: uma queda avisa sempre, seja de quem for, e um plano com quantidade,
  // «vou dar o biberão de 90», fica à vista para confirmar.)
  { const L = ['o gato fez cocó às dez', 'o irmão vomitou às nove', 'o pai tomou banho às três', 'a mana comeu sopa ao meio-dia', 'o irmão está com febre de 39', 'a mesa mede 90 cm', 'tenho de comprar supositórios', 'a médica disse para dar um supositório às dez', 'a vizinha chorou muito às nove'], R = await le(p, L); L.forEach((t, i) => R[i].forEach(x => ok(!x.r.some(r => r.k !== 'unk'), `T-105k «${t}»: não é registo do bebé`, S(x)))); }
  await b.close(); s.close(); console.log(`calado: ${n - fails}/${n}` + (fails ? ' · falhas ' + JSON.stringify(por) : '')); process.exit(fails ? 1 : 0);
})();
