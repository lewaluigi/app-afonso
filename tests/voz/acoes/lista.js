'use strict';
/* A lista de todas as ações da app (107, ponto 41), tirada do código e não de memória: as ações que a app tem a correr (A), os botões
   escritos no código (data-a, data-v) e os que se veem ao percorrer a app (docs/relatorios/107-inventario-106.json).
     node tests/voz/acoes/lista.js              falha se houver uma ação sem frase, uma frase a mais, ou uma ação que ninguém faz a falar
     node tests/voz/acoes/lista.js --escrever   gera docs/VOZ-ACOES.md
     node tests/voz/acoes/lista.js --faltam     mostra cada frase que ainda não faz a sua ação
   «Já se faz» quer dizer: a app leu a frase e percebeu essa ação, na página a correr. Não quer dizer que alguém a disse a um telemóvel. */
const fs = require('fs'), path = require('path'), L = require('../../assistente/desenho/lib.js'), I = require('../../assistente/inventario/ler.js');
const ROOT = path.join(__dirname, '../../..'), DOC = path.join(ROOT, 'docs/VOZ-ACOES.md'), has = k => process.argv.includes(k);
const linhas = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n');
function tabela() {
  const T = []; let g = '';
  for (const l of linhas('acoes.txt')) { if (l.startsWith('## ')) { g = l.slice(3); continue; } if (!l.trim() || l[0] === '#') continue; const [k, como, fr] = l.split(' | '); if (!fr || !/^(logo|confirma|dedo|passo)$/.test(como)) throw new Error('linha mal escrita: ' + l);
    T.push({ k, g, como, fr: fr.split(';').map(f => { const m = /^\s*(?:\[([^\]]*)\]\s*)?(.*?)\s*$/.exec(f); return { run: m[1] ? m[1].split(',') : [], t: m[2] }; }) }); }
  return T;
}
const mecanicos = () => linhas('mecanicos.txt').filter(l => l.trim() && l[0] !== '#').map(l => { const [k, porque] = l.split(' | '); if (!porque) throw new Error('sem justificação: ' + l); return { k, porque }; });
// Os valores que se conhecem de cada ação: os escritos no código e os vistos no ecrã.
function literais() {
  const s = new Set();
  for (const f of fs.readdirSync(L.APP)) if (/\.js$/.test(f) && !/^(kb|lang|palavras|jsqr)/.test(f)) for (const m of fs.readFileSync(path.join(L.APP, f), 'utf8').matchAll(/data-a=\\?["']([a-zA-Z0-9]+)\\?["'](?: data-v=\\?["']([^"'$]*)\\?["'])?/g)) s.add(m[1] + (m[2] ? ':' + m[2] : ''));
  const inv = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/relatorios/107-inventario-106.json'), 'utf8'));
  for (const e in inv.estados) for (const [k, x] of Object.entries(inv.estados[e].achou)) { if (/^ligacao:/.test(k)) continue; if (/^campo:/.test(k)) { s.add(/^folha/.test(x.onde) ? 'campo:folha' : k); continue; } s.add(k.replace(/^edit:.*/, 'edit').replace(/^(setflag:\d):.*/, '$1').replace(/^(day|grnav):#$/, '$1:1').replace(/:\*$/, '')); }
  return s;
}
// (um botão escrito sem valor, porque o valor se calcula, conta como servido quando há linhas para os valores dele)
const serve = (k, t) => !k.includes(':') && t.startsWith(k + ':') || t === k || t.endsWith(':*') && (k === t.slice(0, -2) || k.startsWith(t.slice(0, -1))) || !t.includes(':') && k.split(':')[0] === t;
// Na página: que ações é que a app percebe numa frase, pelo mesmo caminho da barra e do microfone.
function percebe({ t, run }) {
  const now = Date.now(), out = new Set(), R = run.map((k, i) => ({ id: 'x' + i, kind: k, side: k === 'breast' ? 'L' : null, paused: false }));
  if (typeof vaParse === 'function') for (const c of vaParse(t, { now, run: R }) || []) out.add(c.a + (c.v != null && c.v !== '' ? ':' + c.v : ''));
  const K = { sleep: 'q:sleep', tummy: 'q:tummy', pump: 'q:pump' }, pend = run.includes('?') ? 'kind' : run.length ? 'side' : null;
  for (const c of vaRead(t, { lc: 'pt', now, run: R, pend })) {
    if (c.do === 'start') { if (c.kind === 'breast') { out.add('q:feed'); if (c.side) out.add('breast:' + c.side); } else if (K[c.kind]) out.add(K[c.kind]); }
    else if (c.do === 'stop') out.add('stopfeed'); else if (c.do === 'switch') out.add('switch'); else if (c.do === 'cancel') out.add('vaundo'); else if (c.do === 'ident' || c.do === 'side') out.add('vaans:*');
  }
  if (!out.size && !run.length) {
    if (lgRoute(t) === 'log') { for (const r of lgPlan(t, now, {}).recs) { if (r._unk) continue; out.add('lgsend'); out.add('campo:lgin'); const m = r.k === 'feed' ? r.m : r.k; out.add('new:' + m); if (m === 'bottle' && r.ml) { out.add('bottle:#'); out.add('bottle:custom'); } if (m === 'nappy') out.add('nappy:' + (r.w && r.d ? 'wd' : r.d ? 'd' : 'w')); if (m === 'med' && S().meds.some(x => x.id === r.mid || x.name === r.name)) out.add('given:*'); } }
    else { const P = nluParse(t, null, {}); if (P.q) for (const k of ['ask', 'asksend', 'campo:askq']) out.add(k); }
  }
  return [...out];
}
const COMO = { logo: 'faz logo e dá para anular ou voltar', confirma: 'pede confirmação', dedo: 'abre no sítio certo; o resto é com o dedo', passo: 'resposta a uma folha aberta' };
async function tudo() {
  const s = await L.serve(), b = await L.chromium.launch();
  try {
    const p = await L.phone(b, s.url, {}), T = tabela(), M = mecanicos(), nomes = await p.evaluate(() => Object.keys(A)), lit = literais(), U = new Set(lit);
    for (const n of [...nomes, ...I.fonte()]) if (![...lit].some(k => k.split(':')[0] === n)) U.add(n);
    const semFrase = [...U].filter(k => ![...T, ...M].some(x => serve(k, x.k))).sort(), dois = T.filter((x, i) => T.findIndex(y => y.k === x.k) !== i || M.some(m => m.k === x.k)).map(x => x.k);
    const vivos = new Set([...U].map(k => k.split(':')[0])), aMais = [...T, ...M].filter(x => !vivos.has(x.k.split(':')[0])).map(x => x.k);
    for (const x of T) for (const f of x.fr) { f.leu = await p.evaluate(percebe, f); f.ok = f.leu.some(k => k === x.k || x.k.endsWith(':*') && k.startsWith(x.k.slice(0, -1))); }
    for (const x of T) x.ok = x.fr.every(f => f.ok);
    return { U: [...U].sort(), T, M, semFrase, dois, aMais, erros: p.errs };
  } finally { await b.close(); s.close(); }
}
function doc(r) {
  const ok = r.T.filter(x => x.ok).length, o = ['# O que se faz a falar', '', 'Gerado por `node tests/voz/acoes/lista.js --escrever`. Não se muda à mão: as frases estão em `tests/voz/acoes/acoes.txt`.', '',
    `Ações com frase: **${r.T.length}**. Já se fazem a falar: **${ok}**. Faltam: **${r.T.length - ok}**. Botões que não precisam de frase: ${r.M.length}.`, '',
    '«Já se faz» quer dizer que a app, a correr no navegador, percebeu todas as frases dessa linha. Não é um teste com pessoas nem num telemóvel.', ''];
  let g = ''; for (const x of r.T) { if (x.g !== g) { g = x.g; const G = r.T.filter(y => y.g === g); o.push('', `## ${g} (${G.filter(y => y.ok).length} de ${G.length})`, '', '| Ação | Frases | Como | Estado |', '|---|---|---|---|'); }
    o.push(`| \`${x.k}\` | ${x.fr.map(f => '«' + f.t + '»' + (f.run.length ? ' (com um cronómetro a contar)' : '')).join('<br>')} | ${COMO[x.como]} | ${x.ok ? 'já se faz' : 'falta'} |`); }
  o.push('', '## Botões que não precisam de frase', '', '| Botão | Porquê |', '|---|---|', ...r.M.map(m => `| \`${m.k}\` | ${m.porque} |`), ''); return o.join('\n').replace(/\n{3,}/g, '\n\n');
}
module.exports = { tabela, mecanicos, literais, tudo, doc, serve };
if (require.main === module) tudo().then(r => {
  let bad = 0; const ok = (m, c, d) => { if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c || !d ? '' : ': ' + d)); }, falta = r.T.filter(x => !x.ok), d = doc(r);
  if (has('--escrever')) fs.writeFileSync(DOC, d);
  if (has('--faltam')) for (const x of falta) for (const f of x.fr) if (!f.ok) console.log(`  ${x.k} «${f.t}» percebeu: ${f.leu.join(', ') || 'nada'}`);
  ok(`as ${r.U.length} ações e valores do código têm frase ou justificação`, !r.semFrase.length, r.semFrase.join(', '));
  ok('nenhuma linha para ações que já não existem', !r.aMais.length, r.aMais.join(', ')); ok('nenhuma ação em duas linhas', !r.dois.length, r.dois.join(', '));
  ok('a página não deu erros', !r.erros.length, r.erros.join(' · '));
  ok('docs/VOZ-ACOES.md está em dia', fs.existsSync(DOC) && fs.readFileSync(DOC, 'utf8') === d, 'corre com --escrever');
  ok(`todas as ações se fazem a falar (${r.T.length - falta.length} de ${r.T.length})`, !falta.length, 'faltam ' + falta.length);
  process.exit(bad ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
