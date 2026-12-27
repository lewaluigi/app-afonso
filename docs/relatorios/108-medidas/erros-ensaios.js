'use strict';
/* Erros postos de propósito numa cópia da app: cada ensaio da 108 tem de os apanhar. E uma referência mínima, também só na cópia, que prova que
   os ensaios que esperam pelas partes (limpeza dos campos e confirmação) se conseguem cumprir com o contrato tal como está.
   Uso: node docs/relatorios/108-medidas/erros-ensaios.js [nome,nome] */
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process'), RAIZ = path.join(__dirname, '../../..'), T = 'tests/assistente/';
const C = (f, a, b) => ({ f, a, b }), so = process.argv[2] ? process.argv[2].split(',') : null;
const E = {
  'limpa-sy': ['clean() deita fora o sy', [C('app.js', "  delete r.anc;", "  delete r.sy; delete r.anc;")], ['t108-versoes.test.js', 'le104']],
  'limpa-alg': ['clean() deita fora as alergias', [C('app.js', "  delete r.anc;", "  delete r.alg; delete r.anc;")], ['t108-versoes.test.js', 'le107,volta107']],
  'tipo-novo': ['a passagem de turno grava-se com um tipo novo', [C('app.js', "const EVENT_KINDS = ['feed',", "const EVENT_KINDS = ['turno', 'feed',"), C('app.js', "function put(r, quiet) {", "function put(r, quiet) { if (r.tp) r.k = 'turno';")], ['t108-versoes.test.js', 'le106']],
  'objeto-inteiro': ['alg, fo e tur juntam-se inteiros, e não chave a chave', [C('cloud.js', 'else if (both(isObj)) {', "else if (!['alg', 'fo', 'tur'].includes(k) && both(isObj)) {")], ['t108-dois.test.js', 'objetos', { V: '107' }]],
  'fim-perde-se': ['numa junção, o fim de um sintoma perde-se', [C('cloud.js', "vtFit(at); o.u = at.$ = u;", "if (o.k === 'sym') delete o.end; vtFit(at); o.u = at.$ = u;")], ['t108-dois.test.js', 'sintoma', { V: '108' }]],
  'nota-sem-dono': ['quem recebe o turno perde-se ao enviar', [C('cloud.js', 'for (const r of part) { const c = { ...r };', 'for (const r of part) { const c = { ...r }; delete c.pa;')], ['t108-dois.test.js', 'passagem', { V: '105' }]],
  'mais-um-toque': ['a fralda passa a pedir confirmação', [C('app.js', "  nappy(d) { const n", "  nappy(d) { if (!d.sim) return openSheet(`<button data-a=\"nappy\" data-v=\"${d.v}\" data-sim=\"1\">Confirmar</button>`); const n")], ['t108-toques.js', 'fralda, xixi', { N: '1' }]],
  'dose-escrita': ['a dose de um medicamento vem preenchida', [C('app.js', "const r = map[k] || ev(k);", "const r = map[k] || ev(k, k === 'med' ? { dose: '5 ml' } : {});")], ['t108-toques.js', 'medicamento conhecido, com a dose', { N: '1' }]],
  'registo-lento': ['gravar uma fralda leva mais 0,4 s', [C('app.js', "  nappy(d) { const n", "  nappy(d) { for (const t = performance.now(); performance.now() - t < 400;); const n")], ['t108-toques.js', 'fralda, xixi', { N: '3' }]],
  'botao-saiu': ['o botão de repetir o biberão desaparece', [C('hoje.js', "(rep ? hjBtn('repbottle'", "(false ? hjBtn('repbottle'")], ['t108-inventario.test.js', 'ecras']],
  'frase-saiu': ['«repete o último biberão» deixa de ter frase', [C('vozacoes.js', '\nrepbottle¦', '\nq:note¦')], ['t108-inventario.test.js', 'voz']],
  'abre-devagar': ['a app faz mais 60 ms de trabalho ao abrir (240 no processador lento)', [C('app.js', "'use strict';", "'use strict'; for (const t = performance.now(); performance.now() - t < 240;);")], ['t108-arranque.js', '', { N: '7' }]],
  'chamada-sem-nome': ['«O que dizer ao telefone» muda de nome', [C('assist.js', '>O que dizer ao telefone</button>', '>Outra coisa</button>')], ['t108-historias.js', '3'], /FALTA em «O Pai abre o que dizer ao telefone»/]
};
// a referência: o mínimo que cumpre a secção 2 do contrato para clean() e para a confirmação. Não é código para a app.
const LIMPA = `
{ const c0 = clean, obj = x => !!x && typeof x === 'object' && !Array.isArray(x), tx1 = (s, n) => typeof s === 'string' && s.length <= n, so = (o, f) => Object.fromEntries(Object.entries(o).filter(([k, v]) => f(v))); clean = function (r0) { const r = c0(r0); if (!r) return r;
  if ('sy' in r && !(Array.isArray(r.sy) && (r.sy = r.sy.filter(x => tx1(x, 30)).slice(0, 20)).length)) delete r.sy; if ('tp' in r && r.tp !== 1) delete r.tp; if ('pa' in r && !tx1(r.pa, 20)) delete r.pa; if ('em' in r && !(typeof r.em === 'number' && isFinite(r.em))) delete r.em;
  if ('rc' in r) { if (!obj(r.rc)) delete r.rc; else r.rc = so(r.rc, n => typeof n === 'number' && isFinite(n)); } if ('tur' in r && !obj(r.tur)) delete r.tur; if ('fo' in r) { if (!obj(r.fo)) delete r.fo; else r.fo = so(r.fo, v => tx1(v, 2000)); } if ('alg' in r) { if (!obj(r.alg)) delete r.alg; else r.alg = so(r.alg, a => obj(a) && tx1(a.t, 200) && ['alergia', 'doença'].includes(a.k) && ['médico', 'suspeita'].includes(a.c)); } return r; }; }`;
const CONFIRMA = `
{ const s0 = cloudSync, meu = () => { let t = LS.get('tel', ''); if (!t) LS.set('tel', t = newId().slice(0, 20)); return t; }, todos = () => [...recs.values()].filter(r => /^rc-/.test(r.id));
  cloudSync = async function (m) { await s0(m); if (syncSt.err || syncSt.busy || !syncCfg || !navigator.onLine || dirty.size || unsaved.size || VIEWER()) return; const T = meu(), id = 'rc-' + T, eu = recs.get(id) || { id, k: 'q', x: 1, u: 0, rc: {} }, now = Date.now(); if (now - LS.get('rcAt', 0) < 6e5) return;
    const topo = Math.max(0, ...[...recs.values()].filter(r => !/^rc-/.test(r.id)).map(r => r.u || 0)), rc = { ...eu.rc }; let novo = false; for (const r of todos()) if (r.id !== id && r.em && rc[r.id.slice(3)] !== r.em) { rc[r.id.slice(3)] = r.em; novo = true; } if (topo > LS.get('rcTopo', 0)) novo = true; if (!novo) return;
    const x = { ...eu, by: me, rc, u: eu.u + 1, em: topo > LS.get('rcTopo', 0) ? now : eu.em || now }; recs.set(id, x); cache = {}; if (!persist(bucketOf(x))) return; LS.set('rcTopo', topo); LS.set('rcAt', now); touch(bucketOf(x)); await s0(false); }; }
const rcTexto = () => { const T = LS.get('tel', ''), n = [...recs.values()].filter(r => r.u > 0 && !/^rc-/.test(r.id) && cSent(bucketOf(r))[r.id] !== r.u).length; return [...recs.values()].filter(r => /^rc-/.test(r.id) && r.id !== 'rc-' + T).map(r => r.rc && r.rc[T] ? '<p>O telemóvel de ' + esc(r.by || '') + ' recebeu tudo até às ' + hm(r.rc[T]) + '</p>' : '<p>Ainda não confirmado</p>').join('') + (n ? '<p>' + n + (n === 1 ? ' registo por enviar' : ' registos por enviar') + '</p>' : ''); };`;
const BOAS = {
  'referencia-limpeza': ['com uma limpeza que cumpre o contrato, eLimpa passa', [{ f: 'app.js', junta: LIMPA }], ['t108-dois.test.js', 'eLimpa']],
  'referencia-confirmacao': ['com uma confirmação que cumpre o contrato (e u pequeno), eConfirma passa', [{ f: 'cloud.js', junta: CONFIRMA }, C('cloud.js', '<p><b>Ligado à família</b></p>', '<p><b>Ligado à família</b></p>${rcTexto()}')], ['t108-dois.test.js', 'eConfirma']],
  'referencia-pingue-pongue': ['a mesma, mas cada confirmação provoca outra: eConfirma apanha', [{ f: 'cloud.js', junta: CONFIRMA.replace('if (!novo) return;', '').replace('< 6e5', '< 3e4') }, C('cloud.js', '<p><b>Ligado à família</b></p>', '<p><b>Ligado à família</b></p>${rcTexto()}')], ['t108-dois.test.js', 'eConfirma'], /✗.*pingue-pongue/]
};
let mal = 0, n = 0;
const corre = (k, [nome, M, [f, a, env = {}], pede], quer) => {
  if (so && !so.includes(k)) return; const d = fs.mkdtempSync(path.join(os.tmpdir(), 't108-erro-')), w = path.join(d, 'web-beta'); fs.cpSync(path.join(RAIZ, 'web-beta'), w, { recursive: true });
  for (const m of M) { const p = path.join(w, m.f); let s = fs.readFileSync(p, 'utf8'); if (m.junta) s += '\n' + m.junta + '\n'; else { if (s.split(m.a).length < 2) throw new Error(`${k}: o texto a mudar já não está em ${m.f}: ${m.a}`); s = s.replace(m.a, () => m.b); } fs.writeFileSync(p, s); }
  const r = spawnSync('node', [T + f, ...(a ? [a] : [])], { cwd: RAIZ, env: { ...process.env, ...env, APP: w, CAPTURAS: path.join(d, 'cap') }, encoding: 'utf8', maxBuffer: 1e8, timeout: 460e3 }), out = r.stdout + r.stderr, x = out.split('\n').filter(l => /✗|FALHOU|PIOROU|Error:|→ \d/.test(l)), c = quer === 'passa' ? r.status === 0 : r.status === 1 && (pede ? pede.test(out) : x.length > 0);
  n++; if (!c) mal++; console.log(`${c ? '✓' : '✗ FUGIU'} ${k}: ${nome} · ${f} ${a} · saída ${r.status}${x.length ? ` · ${x.length} linha(s): ${(pede ? x.find(l => pede.test(l)) || x[0] : x[0]).trim().slice(0, 230)}` : ''}`); fs.rmSync(d, { recursive: true, force: true });
};
for (const k in E) corre(k, E[k], 'falha'); for (const k in BOAS) corre(k, BOAS[k], BOAS[k][3] ? 'falha' : 'passa'); console.log(`${n - mal}/${n}`); process.exit(mal ? 1 : 0);
