'use strict';
/* 107, número 27: percorre a app a tocar em tudo o que abre alguma coisa e escreve o que lá está: botões (data-a com data-v),
   campos, ligações, folhas e avisos, com o menor número de toques desde o Hoje. Só dados inventados.
   Uso: node tests/assistente/inventario/ler.js [ficheiro.json]     (APP=<pasta> lê outra versão da app) */
const L = require('../desenho/lib.js'), fs = require('fs');
const NOW = new Date('2026-12-23T15:00:00').getTime(), MIN = 6e4, HOUR = 36e5, DAY = 864e5;
const day0 = new Date('2026-12-23T00:00:00').getTime();
const dias = L.days(14, NOW), feito = r => r.filter(x => x.k !== 'temp');
const um = [{ k: 'nappy', ts: NOW - 40 * MIN, w: 1, d: 0 }];
const extra = [{ k: 'sym', ts: NOW - 5 * HOUR, text: 'Nariz entupido' }, { k: 'note', ts: NOW - 6 * HOUR, text: 'Banho' }, { k: 'pump', ts: NOW - 7 * HOUR, ml: 80, side: 'B', dur: 15 }, { k: 'stash', ts: NOW - 30 * HOUR, ml: 90, loc: 'fridge' }, { k: 'tummy', ts: NOW - 4 * HOUR, end: NOW - 4 * HOUR + 9 * MIN },
  { k: 'feed', m: 'bottle', milk: 'formula', ts: NOW - 50 * MIN, ml: 120 }, { k: 'mile', id: 'mi1', o: 0, title: 'Primeiro sorriso' }, { k: 'q', id: 'q1', text: 'Quando começa a sopa?' }, { k: 'appt', id: 'ap1', cat: 'visit', title: 'Consulta', date: NOW + 5 * DAY }];
// Os estados em que se lê a app inteira. ls: o que está guardado no telemóvel; fundo: quantos toques se seguem.
const ESTADOS = {
  registos: { R: [...dias, ...extra], fundo: 4 },
  vazio: { R: [], fundo: 3 },
  semData: { R: [], set: { dob: '' }, fundo: 1 },
  um: { R: um, fundo: 1 },
  solidos: { R: dias, set: { solids: true }, fundo: 2 },
  peito: { R: [...dias, { k: 'feed', m: 'breast', ts: NOW - 6 * MIN, segs: [{ s: 'L', a: NOW - 6 * MIN }] }], fundo: 2 },
  sono: { R: [...dias, { k: 'sleep', type: 'nap', ts: NOW - 12 * MIN }], fundo: 1 },
  brucos: { R: [...dias, { k: 'tummy', ts: NOW - 3 * MIN }], fundo: 2 },
  simples: { R: [...dias, ...extra], ls: { simple: true }, fundo: 2 },
  madrugada: { R: [...dias, ...extra], ls: { dawn: true, theme: 'night' }, fundo: 2 },
  soVer: { R: dias, ls: { viewer: true, me: 'Visita' }, fundo: 3 },
  doisBebes: { R: dias, ls: { }, dois: true, fundo: 2 }
};
// Os avisos do Hoje, um a um. faz: corre na página, depois dos registos. G: importante, tem de se ver sem deslizar.
const xixis = [2, 4.4, 8, 11, 16, 21].map(h => ({ k: 'nappy', ts: NOW - h * HOUR, w: 1, d: 0 })), base = [...feito(dias), ...xixis], semVit = base.filter(r => !(r.k === 'med' && r.ts > day0));
const AVISOS = {
  febreNovo: { G: 1, R: [...base, { k: 'temp', ts: NOW - HOUR, c: 38.4 }] },
  febre: { G: 1, set: { dob: '2026-06-01' }, R: [...base, { k: 'temp', ts: NOW - HOUR, c: 38.4 }] },
  coco: { G: 1, R: [...base, { k: 'nappy', ts: NOW - HOUR, w: 0, d: 1, col: 'red' }] },
  fraldas: { G: 1, R: base.filter(r => !(r.k === 'nappy' && r.ts > NOW - DAY)) },
  refeicao: { G: 1, set: { dob: '2026-12-01' }, R: base.filter(r => !(r.k === 'feed' && r.ts > NOW - 7 * HOUR)) },
  medicamento: { G: 1, R: semVit },
  github: { G: 1, R: base, faz: "syncCfg = { repo: 'a/b', token: 'x' }; syncSt.last = Date.now()" },
  sincParada: { G: 1, R: base, faz: "syncCfg = { cloud: 1, fam: 'f', sec: '' }; syncSt.err = 'sem rede'; syncSt.errSince = Date.now() - 36e5; syncSt.last = Date.now() - 72e5" },
  semEspaco: { G: 1, R: base, faz: "unsaved.add('data/2026-12')" },
  copiaVelha: { G: 1, R: base, faz: "LS.set('bk', { mode: 'folder', at: Date.now() - 12 * 864e5 })" },
  copiaFalhou: { G: 1, R: base, faz: "LS.set('bk', { mode: 'folder', at: Date.now() - 2 * 864e5, err: 'no-permission' })" },
  copiaSemChave: { G: 1, R: base, faz: "LS.set('bk', { mode: 'folder', at: Date.now() - 2 * 864e5, err: 'no-key' })" },
  copiaInterna: { G: 1, R: base, faz: 'SV.full = true' },
  faltam: { G: 1, R: base, faz: 'SV.pend = { miss: [], lost: [] }' },
  medida: { G: 1, R: [...base, { k: 'growth', ts: NOW - DAY, kg: 5900 }] },
  estiveFora: { R: base, faz: "handFrom = Date.now() - 30 * 36e5; me = 'Pai'" },
  instalar: { R: base, faz: "LS.set('hideInstall', false); installEvt = { prompt() { }, userChoice: Promise.resolve() }" },
  proxima: { R: base },
  febreESemEspaco: { G: 1, R: [...base, { k: 'temp', ts: NOW - HOUR, c: 38.4 }], faz: "unsaved.add('data/2026-12')" },
  febreEMedicamento: { G: 1, R: [...semVit, { k: 'temp', ts: NOW - HOUR, c: 38.4 }] },
  sincECopia: { G: 1, R: base, faz: "syncCfg = { cloud: 1, fam: 'f', sec: '' }; syncSt.err = 'sem rede'; syncSt.errSince = Date.now() - 36e5; syncSt.last = 0; LS.set('bk', { mode: 'folder', at: Date.now() - 12 * 864e5 })" }
};
const MODOS = { normal: {}, simples: { simple: true }, madrugada: { dawn: true, theme: 'night' }, soVer: { viewer: true, me: 'Visita' } };
// O que abre um ecrã ou uma folha. O resto fica na lista e não se toca: grava, sai da app, pede rede, câmara, microfone ou ficheiros.
const ABRE = ['tab', 'tabhist', 'sub', 'hsub', 'msub', 'asub', 'gtopic', 'q', 'morelog', 'addpast', 'new', 'edit', 'askopen', 'openask', 'totips', 'urgent', 'who', 'viewer', 'babies', 'babydel', 'setdob', 'stoolcard', 'summary', 'kb', 'emcard', 'bkopen', 'svopen', 'svtrash', 'svoffer', 'about', 'news', 'npopen', 'cxopen', 'feedback', 'lrnsheet', 'lgmisses', 'askmisses', 'askforget', 'day', 'grp', 'grnav', 'grgrow', 'govisit', 'gtab', 'export', 'delask', 'msopen', 'ghstay', 'ghmove', 'famask', 'famask2', 'recget', 'recdel', 'sharelink', 'bag', 'viewleave', 'scnew'];

// Corre na página: procura em largura, sempre a partir do Hoje. conhecidas: as ações da 106; uma ação que não está lá é nova e toca-se também.
async function anda({ abre, conhecidas, fundo }) {
  const W = ms => new Promise(k => setTimeout(k, ms)), snapR = [...recs.entries()], snapL = Object.entries(localStorage), me0 = me;
  const back = () => { document.body.classList.remove('open'); $('#sheet').innerHTML = ''; draft = null; recs.clear(); for (const [k, r] of snapR) recs.set(k, r); cache = {}; localStorage.clear(); for (const [k, v] of snapL) localStorage.setItem(k, v); me = me0; tab = 'home'; sub = 'log'; hsub = 'day'; msub = ''; asub = 'ask'; growthTab = 'kg'; viewDay = day0(Date.now()); toastOff(); if (typeof grOff !== 'undefined') { grOff = 0; grP = 7; } if (typeof hjReset === 'function') hjReset(); render(true); };
  const TODOS = ['given', 'babygo', 'babydel', 'delgo', 'msopen', 'svget', 'svnew', 'kb', 'asknext', 'scok', 'scnote', 'setme', 'setshift', 'askex', 'askopt', 'scalt', 'baguse'];
  const chave = e => { const d = e.dataset, a = d.a; let v = d.v == null ? '' : d.v; if (a === 'edit') { const r = recs.get(d.id); return 'edit:' + (r ? r.k + (r.m ? '/' + r.m : '') : '?'); } if (TODOS.includes(a) && v) v = '*'; else if (/^\d+([.,]\d+)?$/.test(v) && !['grp', 'setflag', 'msub'].includes(a)) v = '#'; else if (/\d{6,}/.test(v)) v = '*'; return a + (v === '' ? '' : ':' + v) + (d.k && a === 'setflag' ? ':' + d.k : ''); };
  const vis = e => e.checkVisibility ? e.checkVisibility({ checkVisibilityCSS: true }) : e.offsetParent !== null;
  const ler = () => {
    const open = document.body.classList.contains('open'), roots = open ? ['#sheet'] : ['#hdr', '#view', '#lbar', '#nav'], out = new Map();
    for (const q of roots) { const r = $(q); if (!r || r.hidden) continue;
      for (const e of r.querySelectorAll('[data-a]')) if (vis(e)) { const k = chave(e); if (!out.has(k)) out.set(k, e); }
      for (const e of r.querySelectorAll('input,select,textarea')) { const l = e.type === 'file' ? e.closest('label') : e; if (l && vis(l)) out.set('campo:' + (e.dataset.s || e.dataset.lc || e.dataset.dev || e.dataset.m && 'med.' + e.dataset.m || e.dataset.c || e.name || e.id || e.getAttribute('aria-label') || e.type), e); }
      for (const e of r.querySelectorAll('a[href]')) if (vis(e)) out.set('ligacao:' + e.getAttribute('href'), e);
    }
    const h = open ? $('#sheet h3') : null, onde = open ? 'folha: ' + (h ? h.firstChild.textContent.trim() : '?').replace(/\d+/g, '#') : 'ecrã: ' + ({ home: 'Hoje', hist: 'Diário/' + hsub, health: 'Bebé/' + sub, chart: 'Assistente/' + asub, more: 'Mais/' + msub })[tab];
    return { out, onde };
  };
  const achou = {}, ecras = {}, vistos = new Set(), fila = [[]]; let nos = 0;
  while (fila.length) {
    const cam = fila.shift(); back(); let bom = true;
    for (const k of cam) { const e = ler().out.get(k); if (!e) { bom = false; break; } e.click(); await W(/^(svopen|bkopen|svtrash|askopen)/.test(k) ? 90 : 8); }
    if (!bom) continue; const { out, onde } = ler(); nos++;
    const E = ecras[onde] = ecras[onde] || { t: cam.length, campos: [] }; E.campos = [...new Set([...E.campos, ...[...out.keys()].filter(k => /^campo:/.test(k)).map(k => k.slice(6))])].sort();
    for (const k of out.keys()) if (!(k in achou)) achou[k] = { t: cam.length + 1, onde }; // (t: toques até acionar, este incluído)
    const s = onde + '|' + [...out.keys()].sort().join(); if (vistos.has(s) || cam.length >= fundo) continue; vistos.add(s);
    for (const k of out.keys()) { const a = k.split(':')[0]; if (/^(campo|ligacao)$/.test(a)) continue; if (abre.includes(a) || !conhecidas.includes(a)) fila.push([...cam, k]); }
    if (nos > 900) break;
  }
  back(); return { nos, achou, ecras };
}
async function abrir(b, url, st) {
  const p = await L.phone(b, url, { set: st.set || {} }); p.setDefaultTimeout(240e3);
  await p.evaluate(ls => { for (const k in ls) LS.set(k, ls[k]); if (ls.me) me = ls.me; applyTheme(); }, st.ls || {});
  if (st.dois) await p.evaluate(() => { profSave([...profIds(), '2']); render(true); });
  await L.seed(p, st.R); if (st.faz) await p.evaluate(f => { (0, eval)(f); render(true); }, st.faz); return p;
}
const lerAvisos = p => p.evaluate(() => {
  scrollTo(0, 0); const lb = $('#lbar'), nv = $('#nav'), lim = Math.min(innerHeight, ...[lb, nv].filter(e => e && !e.hidden && e.checkVisibility()).map(e => e.getBoundingClientRect().top)), hd = $('#hdr'), topo = hd.checkVisibility() ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
  return [...document.querySelectorAll('#view .alert, #view .bkwarn, #view .card.install, #view .card.hand, #view .nextf, #view .hjm')].map(e => e.matches('.hjm') ? e.parentElement : e).filter(e => e.checkVisibility()).map(e => { const r = e.getBoundingClientRect(), t = e.querySelector('.hjc-t b') || e.querySelector('b') || e.querySelector('span') || e; return { titulo: t.textContent.replace(/\d+/g, '#').replace(/\u2060/g, '').trim(), acoes: [...e.querySelectorAll('[data-a],a[href]')].map(x => x.dataset.a || x.getAttribute('href')), vista: r.top >= topo - 1 && r.bottom <= lim + 1, baixo: Math.round(r.bottom), lim: Math.round(lim) }; });
});
// mais: toques a mais que se seguem; um cartão que abre os seus botões gasta um, e o ensaio continua a exigir «no máximo mais um toque»
async function ler(b, url, conhecidas, mais = 0) {
  const out = { ecras: {}, estados: {}, avisos: {} };
  if (!conhecidas) { const p = await abrir(b, url, { R: [] }); conhecidas = [...new Set([...fonte(), ...await p.evaluate(() => Object.keys(A))])].sort(); await p.context().close(); } out.acoes = conhecidas;
  await fila(Object.entries(ESTADOS).map(([n, st]) => async () => { const p = await abrir(b, url, st), r = await p.evaluate(anda, { abre: ABRE, conhecidas, fundo: st.fundo + (st.fundo < 2 ? mais : 0) }); if (p.errs.length) throw new Error(n + ': ' + p.errs[0]); await p.context().close(); out.estados[n] = r; }));
  await fila(Object.entries(AVISOS).map(([n, st]) => async () => { for (const m in MODOS) { const p = await abrir(b, url, { ...st, ls: MODOS[m] }); (out.avisos[n] = out.avisos[n] || {})[m] = await lerAvisos(p); if (p.errs.length) throw new Error(n + ' ' + m + ': ' + p.errs[0]); await p.context().close(); } }));
  return out;
}
async function fila(T) { const Q = [...T]; await Promise.all([0, 1].map(async () => { while (Q.length) await Q.shift()(); })); }
// As ações escritas no código da app: { nome(…) {…} } nas listas de ações, e as que os botões chamam.
function fonte(dir) { const s = new Set(); dir = dir || L.APP; for (const f of fs.readdirSync(dir)) if (/\.js$/.test(f) && !/^(kb|lang|palavras|jsqr)/.test(f)) for (const m of fs.readFileSync(dir + '/' + f, 'utf8').matchAll(/data-a=\\?["']([a-zA-Z0-9]+)/g)) s.add(m[1]); return [...s].sort(); }
module.exports = { ler, anda, abrir, lerAvisos, fonte, ESTADOS, AVISOS, MODOS, ABRE, NOW };
if (require.main === module) (async () => {
  const { chromium } = require('playwright'), s = await L.serve(), b = await chromium.launch(), r = await ler(b, s.url); await b.close(); s.close();
  const v = +process.env.VERSAO || + (/APP_VER = (\d+)/.exec(fs.readFileSync(L.APP + '/extras.js', 'utf8')) || [])[1], j = { versao: v, ...r }; delete j.ecras;
  const ord = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, ord(o[k])])) : o;
  const linha = o => JSON.stringify(ord(o)); let t = '{\n "versao": ' + linha(v) + ',\n "acoes": ' + linha(j.acoes) + ',\n "estados": {\n' + Object.keys(ESTADOS).map(e => `  ${linha(e)}: {\n   "ecras": {\n` + Object.keys(j.estados[e].ecras).sort().map(k => `    ${linha(k)}: ${linha(j.estados[e].ecras[k])}`).join(',\n') + `\n   },\n   "achou": {\n` + Object.keys(j.estados[e].achou).sort().map(k => `    ${linha(k)}: ${linha(j.estados[e].achou[k])}`).join(',\n') + '\n   }\n  }').join(',\n') + '\n },\n "avisos": {\n' + Object.keys(AVISOS).map(a => `  ${linha(a)}: ${linha(j.avisos[a])}`).join(',\n') + '\n }\n}\n';
  if (process.argv[2]) fs.writeFileSync(process.argv[2], t); else process.stdout.write(t);
  for (const e in j.estados) console.error(e, j.estados[e].nos, 'nós,', Object.keys(j.estados[e].achou).length, 'botões e campos,', Object.keys(j.estados[e].ecras).length, 'ecrãs e folhas'); console.error('avisos:', Object.entries(j.avisos).map(([k, m]) => k + ' ' + m.normal.length).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
