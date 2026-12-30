'use strict';
/* Caça aos erros: dois pais usam a app durante N dias simulados, em dois telemóveis e com dois bebés, cada um na sua
   família cifrada. Rede que falha, telemóvel cheio, app morta a meio de gravar, mudança da hora e passagem de ano.
   À parte fica uma lista do que cada um fez (verdade.js); os telemóveis e o servidor são comparados com ela, campo a campo.

   Uso: node tests/assistente/caca/caca.js <pasta da app> <semente> <dias>
   Variáveis: CACA_INICIO=AAAA-MM-DD (por omissão escolhido pela semente: março, outubro ou dezembro), CACA_SEM=morte,cheio,rede,
   texto,copia,simultaneo (desliga), CACA_FIM=<n.º de passos> (pára antes, para reduzir), CACA_DIARIO=<ficheiro> (todos os passos),
   CACA_PORTA=9300 (primeira porta), CACA_VER=1 (escreve cada passo), CACA_RITMO=2 (metade dos registos por dia), CACA_TEMPO=<segundos> (pára e confere). Sai com 1 quando há diferenças. */
process.env.TZ = 'Europe/Lisbon';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { webcrypto: wc } = require('crypto');
const { Verdade, difs, repete, MIN } = require('./verdade.js');
const RAIZ = path.resolve(process.argv[2] || path.join(__dirname, '../../../web-beta')), SEM = +(process.argv[3] || 1), DIAS = +(process.argv[4] || 30), H = 36e5, DIA = 864e5;
const INICIOS = ['2026-03-12', '2026-10-08', '2026-12-10'], INICIO = process.env.CACA_INICIO || INICIOS[SEM % 3], SEMS = new Set((process.env.CACA_SEM || '').split(',')), FIM = +(process.env.CACA_FIM || 1e9);
let R; { let s = SEM * 7919 + 13; R = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const um = a => a[Math.floor(R() * a.length)], ent = (a, b) => a + Math.floor(R() * (b - a + 1)), p2 = n => String(n).padStart(2, '0'), dorme = ms => new Promise(k => setTimeout(k, ms));
const hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); }, local = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + 'T' + hm(t); }, quando = t => local(t).replace('T', ' ');
const chao = t => Math.floor(t / MIN) * MIN, dia0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }, maisDias = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };


let SK = new Date(INICIO + 'T07:10:00').getTime() - Date.now(); const agora = () => Date.now() + SK, passa = ms => { SK += Math.round(ms); };
const V = new Verdade(), diario = [], erros = [], conta = {}, recusas = {}, mais = (o, k) => { o[k] = (o[k] || 0) + 1; }; let passo = 0;
const RITMO = +(process.env.CACA_RITMO || 1); // 2: metade dos registos por dia (para 30 dias caberem em menos tempo)
const TEMPO = +(process.env.CACA_TEMPO || 1e6) * 1e3; // segundos: pára e faz na mesma a conferência final
const NOMES = { A: 'Bia', B: 'Rui' }, NASC = { A: 40, B: 200 };
const nota = (t, o) => { const l = { p: passo, q: quando(agora()), t, ...o }; diario.push(l); if (process.env.CACA_VER) console.log(JSON.stringify(l)); };
function erro(tipo, o) { const e = { tipo, passo, quando: quando(agora()), ...o }; erros.push(e); nota('ERRO ' + tipo, o); console.log(`✗ ${tipo} · passo ${passo} · ${e.quando} · ${JSON.stringify(o).slice(0, 1500)}`); }

// ---------- o servidor imitado, com as regras de supabase/schema.sql ----------
const srv = { fams: {}, recs: new Map(), seq: 0, push: 0, aberto: 0, falha: 0 };
function rpc(fn, a) {
  if (fn === 'fam_create') { srv.fams[a.p_fam] = a.p_wkey; return [200, null]; }
  if (fn === 'rec_pull') return [200, [...srv.recs.values()].filter(x => x.fam === a.p_fam && x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500).map(({ id, u, d, seq }) => ({ id, u, d, seq }))];
  if (fn === 'rec_push') { if (srv.fams[a.p_fam] !== a.p_wkey) return [400, { message: 'forbidden', code: 'P0001' }]; for (const x of a.p_rows) { const k = a.p_fam + '/' + x.id, e = srv.recs.get(k); if (x.d.length > 120000) continue; if (!e || x.u > e.u) { srv.recs.set(k, { fam: a.p_fam, id: x.id, u: x.u, d: x.d, seq: ++srv.seq }); srv.push++; } } return [200, srv.seq]; }
  return [200, null];
}
const FAM = {}; // bebé -> { sec, fam, chave }
const hex = b => Buffer.from(b).toString('hex'), sha = s => wc.subtle.digest('SHA-256', new TextEncoder().encode(s));
async function lerServidor(b) { const f = FAM[b], out = []; for (const x of srv.recs.values()) if (x.fam === f.fam) { const u = Buffer.from(x.d.replace(/-/g, '+').replace(/_/g, '/'), 'base64'); const r = JSON.parse(new TextDecoder().decode(await wc.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, f.chave, u.subarray(12)))); if (r.id !== x.id) erro('servidor: id trocado', { b, a: r.id, x: x.id }); out.push(r); } return out; }

// ---------- os telemóveis ----------
const SHIM = fs.readFileSync(path.join(__dirname, 'pagina.js'), 'utf8'), MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
let porta = +(process.env.CACA_PORTA || 9300);
async function telemovel(br, nome, quem, ordem, atraso) {
  const t = { nome, quem, pre: { [ordem[0]]: 'bt:', [ordem[1]]: 'bt2:' }, atraso, limite: null, rede: 1, semRede: false, pg: null, bebe: ordem[0], avisados: [], ultima: 0 };
  const s = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
    if (p === '/__caca.js') { r.writeHead(200, { 'content-type': 'text/javascript', 'cache-control': 'no-store' }); return r.end(`window.__cfg=${JSON.stringify({ skew: SK + t.atraso, limite: t.limite, fora: t.semRede })};\n` + SHIM); }
    fs.readFile(path.join(RAIZ, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } if (p === '/index.html') b = Buffer.from(String(b).replace('<script src="i18n.js"', '<script src="__caca.js"></script><script src="i18n.js"')); r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream', 'cache-control': 'max-age=3600' }); r.end(b); }); });
  for (;; porta++) { if (porta > 9399) porta = 9300; try { await new Promise((k, n) => { s.once('error', n); s.listen(porta, '127.0.0.1', k); }); break; } catch (e) { if (e.code !== 'EADDRINUSE') throw e; } } t.url = `http://127.0.0.1:${porta++}/`; t.srv = s;
  t.ctx = await br.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', reducedMotion: 'reduce', acceptDownloads: true }); t.ctx.setDefaultTimeout(8000);
  await t.ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, async r => {
    const fn = (r.request().url().match(/rpc\/(\w+)/) || [])[1]; if (!fn || t.semRede) return r.abort('internetdisconnected'); srv.aberto++;
    try { const a = JSON.parse(r.request().postData() || '{}'), x = t.rede < 1 ? t.sorte() : 1; let modo = 'ok'; if (x > t.rede) modo = um2(t, ['antes', 'depois', '500', '500depois', 'lento', 'nunca']); if (modo !== 'ok') { srv.falha++; mais(conta, 'rede: ' + modo); }
      if (modo === 'antes') return await r.abort('connectionreset'); if (modo === '500') return await r.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"x"}' }); if (modo === 'nunca') return; // fica sem resposta até a app desistir
      if (modo === 'lento') await dorme(150 + 400 * t.sorte()); const [st, o] = rpc(fn, a); if (modo === 'depois') return await r.abort('connectionreset'); if (modo === '500depois') return await r.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"x"}' });
      await r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(o) }); } catch (e) { } finally { srv.aberto--; } });
  let z = SEM * 31 + nome.length * 7 + nome.charCodeAt(1); t.sorte = () => { z = Math.imul(z ^ z >>> 13, 0x5bd1e995) + 0x3c6ef372 | 0; return ((z ^ z >>> 15) >>> 0) / 4294967296; };
  // (a primeira abertura: quem regista e nada de avisos de instalar)
  await t.ctx.addInitScript(q => { try { for (const p of ['bt:', 'bt2:']) { if (localStorage.getItem(p + 'me')) continue; for (const [k, v] of [['me', q], ['ver', 9999], ['hideInstall', true]]) localStorage.setItem(p + k, JSON.stringify(v)); } localStorage.setItem('btp:lang', '"pt"'); } catch (e) { } }, quem);
  return t;
}
const um2 = (t, a) => a[Math.floor(t.sorte() * a.length)];
const js = (t, f, a) => t.pg.evaluate(f, a);
// um toque no meio do botão: só vale se é mesmo ele que lá está (senão espera por ele, como o Playwright faz)
async function clica(t, sel) {
  if (/:has\(|#sheet \.tago/.test(sel) || !await js(t, s => { const e = document.querySelector(s); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return false; const f = document.activeElement; if (f && f !== e && /INPUT|TEXTAREA/.test(f.tagName) && !e.contains(f)) f.blur(); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!h || h !== e && !e.contains(h)) return false; h.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.x + 5, clientY: r.y + 5 })); h.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); h.click(); return true; }, sel)) await t.pg.click(sel);
}
async function abre(t) {
  t.pg = await t.ctx.newPage(); t.pg.on('pageerror', e => { if (!t.morrendo) erro('erro de JavaScript', { tel: t.nome, m: e.message, s: String(e.stack).slice(0, 400) }); });
  await t.pg.goto(t.url); await t.pg.waitForSelector('#nav button'); await dorme(60); t.ultima = agora(); t.morrendo = false; await folhas(t); t.bebe = await qual(t);
}
async function fecha(t, morte) { if (!t.pg) return; t.morrendo = true; await t.pg.close().catch(() => { }); t.pg = null; if (morte !== false) { for (const x of t.avisados) nota('avisado e fechado antes de haver espaço', x); t.avisados = []; } }
// folhas que a app abre sozinha: a proposta de recuperar é aceite, as outras fecham-se
async function folhas(t) {
  for (let i = 0; i < 4; i++) {
    const h = await js(t, () => document.body.classList.contains('open') ? (document.querySelector('#sheet h3') || { textContent: '?' }).textContent : ''); if (!h) return;
    if (/^Recuperar dados/.test(h) && await t.pg.$('#sheet #sv-msg')) { mais(conta, 'a app propôs recuperar'); nota('proposta de recuperar', { tel: t.nome, b: t.bebe, txt: await js(t, () => document.querySelector('#sheet').innerText.slice(0, 300)) }); const g = await t.pg.$('#sheet [data-a="svget"]'); if (g) { await g.click(); await dorme(200); const m = await js(t, () => (document.querySelector('#bk-out') || { innerText: '' }).innerText); nota('recuperado', { m: m.slice(0, 200) }); await js(t, () => closeSheet()); continue; } await clica(t, '#sheet [data-a="svskip"]'); await dorme(50); continue; }
    nota('folha aberta fechada', { tel: t.nome, h }); await js(t, () => closeSheet()); await dorme(30);
  }
}
async function calma(t, max = 3000) { const f = Date.now() + max; await dorme(12); while (Date.now() < f) { if (!srv.aberto || t && t.pg && !await js(t, () => syncSt.busy)) return; await dorme(15); } }
// pega no telemóvel: abre-o se estava fechado, acerta-lhe o relógio (os temporizadores vencidos disparam) e muda de bebé pelo ecrã
async function pega(t, b) {
  if (!t.pg) await abre(t); else { await js(t, s => { __acerta(s); __vista(true); }, SK + t.atraso); } if (agora() - t.ultima > 31e3) await livre(t); t.ultima = agora();
  await js(t, f => __rede(!f), t.semRede); await folhas(t); if (R() < .5) await calma(t, 250);
  if (b && t.bebe !== b) await troca(t, b); if (b && t.bebe !== b) return false; { const q = await js(t, () => S().name); if (NOMES[t.bebe] !== q) erro('o simulador perdeu o bebé que está aberto', { tel: t.nome, pensa: t.bebe, aberto: q, ecra: await js(t, () => document.querySelector('#hdr').innerText) }); } await js(t, () => { if (document.body.classList.contains('open')) closeSheet(); }); return true;
}
// o bebé que está aberto é o que o ecrã diz, não o que o simulador pensa
const qual = t => js(t, N => { if (tab !== 'home' && !document.body.classList.contains('open')) A.tab({ v: 'home' }); const e = document.querySelector('#hdr .name'), n = e ? e.textContent.replace(/⇄/, '').trim() : ''; return Object.keys(N).find(b => N[b] === n) || ''; }, NOMES);
async function troca(t, b) {
  await js(t, () => { if (tab !== 'home') A.tab({ v: 'home' }); window.__velha = 1; }); await clica(t, '#hdr [data-a="babies"]'); await clica(t, '#sheet [data-a="babygo"]');
  const vistos = []; let nova = false, m = ''; for (let i = 0; i < 250 && !nova; i++) { try { [nova, m] = await js(t, () => [!window.__velha && !!document.querySelector('#nav button') && typeof bkMerge === 'function', (document.querySelector('#toast') || { innerText: '' }).innerText]); } catch (e) { } if (!nova && /sem espaço/.test(m)) break; if (m && !vistos.includes(m)) vistos.push(m); if (!nova) await dorme(15); }
  if (!nova) { mais(recusas, 'trocar de bebé: ' + m); nota('troca recusada', { tel: t.nome, m }); if (!/sem espaço/.test(m) && !vistos.some(x => /^Armazenamento cheio/.test(x))) /* the same warning in other words, when the switch itself tried to write (toast) */ erro('troca de bebé sem efeito e sem aviso', { tel: t.nome, m, vistos, estado: await js(t, () => ({ porGravar: [...unsaved], hAt, hLeft, folha: document.body.classList.contains('open') ? document.querySelector('#sheet').innerText.slice(0, 200) : '', oculta: document.hidden, bebe: S().name, cur: localStorage.getItem('btp:cur'), morta: __morto })).catch(e => e.message), cheio: t.limite != null }); return; }
  await dorme(30); mais(conta, 'trocas de bebé'); await livre(t, true); /* (só deixa trocar quando já escreveu tudo) */ await folhas(t); t.bebe = await qual(t); if (t.bebe !== b) { mais(conta, 'troca de bebé que reabriu o mesmo'); erro('trocar de bebé reabriu o mesmo bebé, sem aviso', { tel: t.nome, cheio: t.limite != null }); }
}
// houve espaço outra vez e a app teve tempo de escrever: o que ela tinha avisado passa a certo
async function livre(t, ja) {
  if (!t.avisados.length || t.limite != null && !ja || !t.pg) return; const L = t.avisados; t.avisados = []; const d = await disco(t);
  for (const a of L) { const r = d[a.b].find(x => x.id === a.id); if (!r) { erro('avisado que não havia espaço, depois houve, e o registo não foi escrito', a); continue; } const B = V.bebes[a.b]; const i = B.porconfirmar.findIndex(x => x.op === a.op);
    if (i >= 0) { B.porconfirmar.splice(i, 1); V.cria(a.b, a.id, fixa(r), a.op); } else { const v = B.recs.get(a.id); if (v && !a.junto && v.cab.length > 1 && !difs(v.cab[v.cab.length - 1], r).length) v.cab = v.cab.slice(-1); } }
}
const memoria = (t, id) => js(t, id => { const c = r => JSON.parse(JSON.stringify(r)); if (id) { const r = recs.get(id); return r ? c(r) : null; } return [...recs.values()].filter(r => r.u > 0).map(c); }, id);
const disco = async t => { const x = await js(t, () => { const o = {}; for (const p of ['bt:', 'bt2:']) { o[p] = []; for (const k of Object.keys(localStorage)) if (k.startsWith(p + 'b:')) try { o[p].push(...JSON.parse(localStorage.getItem(k))); } catch (e) { o.mal = k; } } return o; }); if (x.mal) erro('mês ilegível no disco', { tel: t.nome, k: x.mal }); const o = {}; for (const b in t.pre) o[b] = x[t.pre[b]].filter(r => r && r.u > 0); return o; };
const fixa = r => { const o = JSON.parse(JSON.stringify(r)); delete o.u; delete o.vt; return o; };
// quando há um registo simultâneo dos dois: ids que a lista ainda não conhece
const novos = (b, L) => L.filter(r => !V.bebes[b].recs.has(r.id) && r.id !== 'settings' && !r.x);

// ---------- uma ação ----------
// O último toque: aqui a app pode morrer (na n-ésima escrita seguinte) e aqui se vê o que ela disse.
async function toca(t, sel, op, tecla) {
  const morte = !SEMS.has('morte') && R() < .035, t0 = agora() + t.atraso; if (op !== 'anular') await js(t, () => { document.querySelector('#toast').innerText = ''; });
  if (morte) await js(t, ([n, x]) => __morre(n, x), [ent(1, 5), R() < .5]);
  if (tecla) await t.pg.press(sel, tecla); else await clica(t, sel); await dorme(morte ? ent(0, 40) : 8);
  let morto = false, txt = ''; [morto, txt] = await js(t, () => [__morto, document.querySelector('#toast').innerText.replace(/\s+/g, ' ').trim()]); const t1 = agora() + t.atraso + 400;
  if (morte) { mais(conta, morto ? 'mortes a meio de uma escrita' : 'mortes logo a seguir ao toque'); nota('morte', { tel: t.nome, op, morto, txt }); await fecha(t); }
  return { t0, t1, morte, morto, txt, cheio: /Armazenamento cheio/.test(txt) };
}
// regista: a ação cria registos. esp(x) dá o que a lista espera, com as horas em intervalo
async function cria(t, b, op, sel, esp, livres = [], tecla) {
  const antes = new Set((await memoria(t)).map(r => r.id)), x = await toca(t, sel, op, tecla), E = [].concat(esp(x)).map(e => ({ by: t.quem, ...e })); mais(conta, op.split(':')[0]); const o = `${passo} ${t.nome} ${op}`;
  nota('cria', { tel: t.nome, b, op, E, txt: x.txt });
  if (x.morte) { E.forEach((e, i) => V.talvez(b, e, livres, o + '#' + i)); return null; }
  const N = (await memoria(t)).filter(r => !antes.has(r.id) && r.by === t.quem && !V.bebes[b].recs.has(r.id)), ids = [];
  for (const e of E) { let i = N.findIndex(r => r.k === e.k && !difs(e, r, livres).length); if (i < 0) { i = N.findIndex(r => r.k === e.k); if (i < 0) { erro('a app não criou o registo', { tel: t.nome, b, op, e, txt: x.txt, N }); continue; } erro('criado com outros valores', { tel: t.nome, b, op, dif: difs(e, N[i], livres), txt: x.txt }); }
    const r = N.splice(i, 1)[0]; ids.push(r.id); if (x.cheio) { V.talvez(b, fixa(r), [], o + r.id); t.avisados.push({ b, id: r.id, op: o + r.id }); mais(recusas, 'telemóvel cheio: avisou ao registar'); } else V.cria(b, r.id, fixa(r), o); }
  for (const r of N) { erro('registo que ninguém fez', { tel: t.nome, b, op, r }); V.cria(b, r.id, fixa(r), o); }
  return x.cheio ? null : ids;
}
// muda um registo que existe. novo(antes, x) dá a versão esperada
async function muda(t, b, op, id, sel, novo, livres = [], extra) {
  const antes = await memoria(t, id), x = await toca(t, sel, op); mais(conta, op.split(':')[0]); if (x.txt && extra && extra.recusa && extra.recusa.test(x.txt)) { mais(recusas, op.split(':')[0] + ': ' + x.txt); nota('recusado', { op, txt: x.txt }); return false; }
  let n = novo(fixa(antes), x); const o = `${passo} ${t.nome} ${op}`; nota('muda', { tel: t.nome, b, op, id, n, txt: x.txt });
  if (!x.morte) { const r = await memoria(t, id), d = difs(n, r, livres); if (d.length) erro('mudado para outros valores', { tel: t.nome, b, op, id, dif: d, antes, txt: x.txt }); n = fixa(r); }
  const junto = V.bebes[b].recs.get(id).cab.length > 1 || !!difs(V.bebes[b].recs.get(id).cab[0], antes).length, e = V.muda(b, id, antes, n, o, x.morte || x.cheio); if (e) erro('o telemóvel mostrava valores que ninguém escreveu', { tel: t.nome, b, id, dif: e, ops: V.bebes[b].recs.get(id).ops });
  if (x.cheio && !x.morte) { mais(recusas, 'telemóvel cheio: avisou ao mudar'); t.avisados.push({ b, id, op: o, junto }); } return !x.morte;
}
const sumiu = async (t, b, id, porque) => { const r = await memoria(t, id); if (!r) erro('registo conhecido que não está no telemóvel', { tel: t.nome, b, id, porque }); };
// a app tem registos na memória que ainda não conta (ver o caso D em casos.js): continua a ser uma falha, só com nome próprio
const velho = t => js(t, () => syncSt.busy && ['sleep', 'feed', 'nappy', 'tummy', 'med', 'temp', 'note', 'pump'].some(k => list(k).filter(r => !r.x).length !== [...recs.values()].filter(r => r.k === k && !r.x).length));
// abre um registo pelo Diário, no dia dele
async function abreRegisto(t, r) {
  await js(t, () => { A.tab({ v: 'home' }); A.tab({ v: 'hist' }); if (hsub !== 'day') A.hsub({ v: 'day' }); }); const n = Math.round((dia0(agora() + t.atraso) - dia0(r.ts)) / DIA); for (let i = 0; i < n; i++) await clica(t, '.daynav [data-v="-1"]');
  const li = await t.pg.$(`#view li[data-id="${r.id}"]`); if (!li) { erro(await velho(t) ? 'ERRO D: recebido do outro telemóvel mas não mostrado durante o envio' : 'o registo não aparece no Diário do dia dele', { tel: t.nome, r, passos: n, ecra: await js(t, ts => ({ dia: new Date(viewDay).toString().slice(0, 21), devia: new Date(day0(ts)).toString().slice(0, 21), agora: new Date().toString().slice(0, 21), tab, hsub, memoria: [...recs.values()].filter(x => day0(x.ts) === viewDay && !x.x).length, txt: document.querySelector('#view').innerText.slice(0, 500) }), r.ts) }); await js(t, () => A.tab({ v: 'home' })); return false; }
  await clica(t, `#view li[data-id="${r.id}"]`); await t.pg.waitForSelector('#sheet [data-a="save"]'); return true;
}
const casa = t => js(t, () => { if (tab !== 'home') A.tab({ v: 'home' }); });
async function escolhe(t, b, f = () => true, dias = 3) { const L = (await memoria(t)).filter(r => !r.x && r.ts > dia0(agora()) - dias * DIA && r.ts <= agora() + t.atraso && V.certo(b, r.id) && f(r)); return L.length ? um(L) : null; }

const toque = x => ({ de: x.t0 - 50, ate: x.t1 }), minuto = x => ({ de: chao(x.t0 - 50), ate: x.t1 });
const FRASES = [ // o que se escreve, e o que uma pessoa entende
  () => { const n = um([60, 75, 90, 110, 120, 140]); return [`biberão de ${n} ml de fórmula`, x => ({ k: 'feed', m: 'bottle', ml: n, milk: 'formula', ts: toque(x) })]; },
  () => { const n = um([50, 80, 100]); return [`biberão ${n} ml de leite materno`, x => ({ k: 'feed', m: 'bottle', ml: n, milk: 'breast', ts: toque(x) })]; },
  () => ['fralda com xixi e cocó', x => ({ k: 'nappy', w: true, d: true, ts: toque(x) })],
  () => ['fralda com xixi', x => ({ k: 'nappy', w: true, ts: toque(x) })],
  () => ['fez cocó amarelo', x => ({ k: 'nappy', d: true, col: 'yellow', ts: toque(x) })],
  () => { const c = um([36.4, 36.9, 37.2, 37.8, 38.4]); return [`temperatura ${String(c).replace('.', ',')}`, x => ({ k: 'temp', c, ts: toque(x) })]; },
  () => { const m = um([20, 45, 90]); return [`fralda com cocó há ${m} minutos`, x => ({ k: 'nappy', d: true, ts: { de: x.t0 - m * MIN - 61e3, ate: x.t1 - m * MIN + 1e3 } })]; },
  () => { const n = um([90, 120]); return [`biberão de ${n} ml de fórmula há 2 horas`, x => ({ k: 'feed', m: 'bottle', ml: n, milk: 'formula', ts: { de: x.t0 - 2 * H - 61e3, ate: x.t1 - 2 * H + 1e3 } })]; },
  (t0) => { const h = chao(t0 - ent(25, 170) * MIN); return [`fralda com xixi às ${hm(h)}`, () => ({ k: 'nappy', w: true, ts: { de: h, ate: h, rep: 1 } })]; },
  (t0) => { const h = chao(t0 - ent(25, 170) * MIN); return [`biberão de 100 ml de fórmula às ${hm(h)}`, () => ({ k: 'feed', m: 'bottle', ml: 100, milk: 'formula', ts: { de: h, ate: h, rep: 1 } })]; },
  () => ['dei paracetamol 2,5 ml', x => ({ k: 'med', name: 'Paracetamol', dose: '2,5 ml', ts: toque(x) })],
  () => ['dei vitamina D', x => ({ k: 'med', name: 'Vitamina D', mid: 'vitd', ts: toque(x) })],
  (t0) => { const h = chao(t0 - ent(40, 170) * MIN); return [`mamou 12 minutos na esquerda às ${hm(h)}`, () => ({ k: 'feed', m: 'breast', lm: 12, s0: 'L', s1: 'L', ts: { de: h, ate: h, rep: 1 }, end: { de: h + 12 * MIN, ate: h + 12 * MIN, rep: 1 } })]; }
];
// O ecrã Hoje da 107 tem cartões em vez dos quatro botões grandes: chega-se à mesma folha pelo cartão (a fralda tem os três botões no próprio cartão).
const cartao = async (t, k) => {
  if (await js(t, () => !!document.querySelector('.tile'))) return clica(t, `.tile[data-v="${k}"]`);
  if (await js(t, k => document.querySelector(`.hjc[data-kind="${k}"] .hjc-h`).getAttribute('aria-expanded') !== 'true', k)) await clica(t, `.hjc[data-kind="${k}"] .hjc-h`);
  if (k !== 'nappy') await clica(t, `.hjc-q [data-a="q"][data-v="${k}"]`);
};
const ACOES = {
  async biberao(t, b) { await casa(t); await cartao(t, 'feed'); const leite = um(['formula', 'breast']); await clica(t, `#sheet [data-n="milk"] [data-v="${leite}"]`); let ml, sel; if (R() < .7) { ml = um([30, 60, 90, 120, 150]); sel = `#sheet [data-a="bottle"][data-v="${ml}"]`; } else { ml = um([95, 37.5, 112, 65.5]); await t.pg.fill('#ml-custom', String(ml).replace('.', ',')); sel = '#sheet [data-a="bottle"][data-v="custom"]'; } return cria(t, b, 'biberão', sel, x => ({ k: 'feed', m: 'bottle', ml, milk: leite, ts: toque(x) })); },
  async repete(t, b) { await casa(t); const [n, L] = await js(t, () => { const e = document.querySelector('#view [data-a="repbottle"]'); return [e && e.innerText, [...recs.values()].filter(r => r.k === 'feed' && r.m === 'bottle' && !r.x && r.ml > 0).sort((x, y) => y.ts - x.ts).map(r => ({ ...r }))]; }); if (!n) return; const ml = parseFloat(n.replace(/^\D+/, '').replace(',', '.')); if (ml !== L[0].ml) erro(await velho(t) ? 'ERRO D: recebido do outro telemóvel mas não mostrado durante o envio' : '«Repetir biberão» com outra quantidade', { n, L: L[0] }); return cria(t, b, 'repetir biberão', '#view [data-a="repbottle"]', x => ({ k: 'feed', m: 'bottle', ml, milk: L[0].milk || 'formula', ts: toque(x) })); },
  async peito(t, b) {
    await casa(t); const run = await js(t, () => { const e = document.querySelector('.run [data-a="stopfeed"]'); return e ? e.closest('.run').dataset.seen.slice(2) : null; });
    if (!run) { await cartao(t, 'feed'); const s = um(['L', 'R']); if (await js(t, () => !document.querySelector('#sheet [data-a="breast"]') && /Peito em curso/.test(document.querySelector('#sheet').innerText))) { mais(conta, 'a mamada do outro telemóvel chegou antes do toque'); return js(t, () => closeSheet()); } return cria(t, b, 'peito', `#sheet [data-a="breast"][data-v="${s}"]`, x => ({ k: 'feed', m: 'breast', segs: [{ s, a: toque(x) }], ts: toque(x) })); }
    if (!V.certo(b, run)) return; const S = r => r.segs[r.segs.length - 1].s === 'L' ? 'R' : 'L';
    if (R() < .4) return muda(t, b, 'trocar de lado', run, '.run [data-a="switch"]', (r, x) => { const g = r.segs.map(y => ({ ...y })); g[g.length - 1].b = toque(x); g.push({ s: S(r), a: toque(x) }); return { ...r, segs: g }; });
    return muda(t, b, 'parar o peito', run, '.run [data-a="stopfeed"]', (r, x) => { const q = { L: 0, R: 0 }, seg = r.segs; let ab = 0; seg.forEach(g => { if (g.b) q[g.s] += g.b - g.a; }); const u = seg[seg.length - 1], lado = s => { const de = q[s] + (u.s === s ? x.t0 - u.a : 0), ate = q[s] + (u.s === s ? x.t1 - u.a : 0); return ate <= 0 ? undefined : { de: de / MIN - .06, ate: ate / MIN + .06 }; }; const { segs, ...o } = r; const l = lado('L'), d = lado('R'); return { ...o, end: toque(x), lm: l, rm: d, s0: seg[0].s, s1: u.s }; }, []);
  },
  async fralda(t, b) { await casa(t); await cartao(t, 'nappy'); const v = um(['w', 'd', 'wd']); return cria(t, b, 'fralda', `:is(.hjc-q,body.open #sheet) [data-a="nappy"][data-v="${v}"]`, x => ({ k: 'nappy', w: v !== 'd', d: v !== 'w', ts: toque(x) })); },
  async cronometro(t, b, k) {
    const nome = k === 'sleep' ? 'sono' : 'bruços', L = (await memoria(t)).filter(r => r.k === k && !r.x && !r.end).sort((x, y) => y.ts - x.ts); let sel;
    await casa(t); const run = await js(t, k => { const e = document.querySelector(`.run [data-a="q"][data-v="${k}"]`), a = k === 'sleep' && document.querySelector('.hj-c[data-run]'), g = document.querySelector(`.rgl[data-kind="${k}"]`); return g ? g.dataset.seen.slice(2) : e ? e.closest('.run').dataset.seen.slice(2) : a ? a.dataset.run : null; }, k);
    if (!!run !== !!L.length) erro(await velho(t) ? 'ERRO D: recebido do outro telemóvel mas não mostrado durante o envio' : 'o ecrã e os registos não dizem o mesmo sobre o que está a contar', { k, run, L }); if (k === 'sleep') sel = '.tile[data-v="sleep"],.hj-go[data-v="sleep"],#view .hjc[data-v="sleep"]';
    if (run) { if (!V.certo(b, run)) return; const outros = L.filter(r => r.id !== run && Math.abs(r.ts - L[0].ts) < 10 * MIN); if (outros.some(r => !V.certo(b, r.id))) return; const antes = {}; for (const r of outros) antes[r.id] = r;
      const ok = await muda(t, b, nome + ': acabou', run, `.run [data-a="q"][data-v="${k}"]${k === 'sleep' ? ',.hj-go[data-v="sleep"],#view .hjc[data-v="sleep"]' : ''},.rgl[data-kind="${k}"] [data-a="tmend"]`, (r, x) => ({ ...r, end: toque(x) })); for (const r of outros) { const n = { ...fixa(r), end: { de: agora() - 9e3 + t.atraso, ate: agora() + 1e3 + t.atraso } }; if (ok) { const m = await memoria(t, r.id); if (difs(n, m).length) erro('começado nos dois ao mesmo tempo: o outro não acabou', { r, m }); V.muda(b, r.id, r, fixa(m), `${passo} ${t.nome} ${nome} duplo`, t.avisados.some(a => a.id === run)); if (t.avisados.some(a => a.id === run)) t.avisados.push({ b, id: r.id, op: 'duplo' }); } else V.muda(b, r.id, r, n, passo + ' duplo', true); } return; }
    if (k === 'tummy' || !await js(t, s => !!document.querySelector(s), sel)) { await clica(t, '#view [data-a="morelog"]'); sel = `#sheet [data-a="q"][data-v="${k}"]`; } // sem sonos nos últimos três dias, o sono está em «Mais registos» (109)
    const h = new Date(agora() + t.atraso).getHours(); return cria(t, b, nome + ': começou', sel, x => k === 'sleep' ? { k, ts: toque(x), type: h >= 19 || h < 7 ? 'night' : 'nap' } : { k, ts: toque(x) }, ['loc']);
  },
  sono(t, b) { return ACOES.cronometro(t, b, 'sleep'); }, brucos(t, b) { return ACOES.cronometro(t, b, 'tummy'); },
  async temperatura(t, b) { await casa(t); await cartao(t, 'temp'); let c; if (R() < .5) { c = um([36.5, 37, 37.5, 38]); await clica(t, `#sheet [data-a="tset"][data-v="${c}"]`); if (R() < .4) { await clica(t, '#sheet [data-a="tstep"][data-v="0.1"]'); c = Math.round(c * 10 + 1) / 10; } } else { c = um([36.7, 37.3, 38.6, 35.9]); await t.pg.fill('#tv', String(c).replace('.', ',')); } return cria(t, b, 'temperatura', '#sheet [data-a="tsave"]', x => ({ k: 'temp', c, ts: toque(x) })); },
  async vitamina(t, b) { await casa(t); await clica(t, '#view [data-a="morelog"]'); await clica(t, '#sheet [data-a="q"][data-v="med"]'); const m = await js(t, () => S().meds.filter(x => x.on !== false && x.name).map(x => [x.id, x.name])); if (!m.length) return; const [mid, name] = um(m); return cria(t, b, 'medicação da lista', `#sheet [data-a="given"][data-v="${mid}"]`, x => ({ k: 'med', mid, name, ts: toque(x) })); },
  async dose(t, b) { await casa(t); await clica(t, '#view [data-a="morelog"]'); await clica(t, '#sheet [data-a="q"][data-v="med"]'); await clica(t, '#sheet [data-a="new"][data-v="med"]'); const name = um(['Paracetamol', 'Ibuprofeno', 'Soro']), dose = um(['2,5 ml', '40 mg', '5 gotas', '1,25 ml']); await t.pg.fill('#sheet [name="name"]', name); await t.pg.fill('#sheet [name="dose"]', dose); let ha = null; if (R() < .4) { ha = um([5, 10, 15, 30]); await clica(t, `#sheet .tago [data-v="${ha}"]`); } const ta = agora() + t.atraso; return cria(t, b, 'medicação com dose', '#sheet [data-a="save"]', x => ({ k: 'med', name, dose, ts: { de: chao(ta - 20e3 - (ha || 0) * MIN), ate: x.t1 - (ha || 0) * MIN } })); },
  async nota(t, b) { await casa(t); await clica(t, '#view [data-a="morelog"]'); await clica(t, '#sheet [data-a="q"][data-v="note"]'); const text = um(['Dormiu bem', 'Chorou muito à tarde', 'Riu-se "alto" & <b>claro</b>', 'Linha um\nlinha dois', 'ç ã é 👶']) + ' ' + passo, mood = R() < .5 ? um(['calm', 'fussy', 'happy']) : null; await t.pg.fill('#sheet [name="text"]', text); if (mood) await clica(t, `#sheet [data-n="mood"] [data-v="${mood}"]`); const ta = agora() + t.atraso; return cria(t, b, 'nota', '#sheet [data-a="save"]', x => ({ k: 'note', text, mood, ts: { de: chao(ta - 20e3), ate: x.t1 } })); },
  async extracao(t, b) { await casa(t); await clica(t, '#view [data-a="morelog"]'); await clica(t, '#sheet [data-a="q"][data-v="pump"]'); const ml = um([40, 85, 62.5]), side = um(['L', 'R', 'B']); await t.pg.fill('#sheet [name="ml"]', String(ml).replace('.', ',')); if (side !== 'B') await clica(t, `#sheet [data-n="side"] [data-v="${side}"]`); const ta = agora() + t.atraso; return cria(t, b, 'extração', '#sheet [data-a="save"]', x => ({ k: 'pump', ml, side, dur: 15, stash: true, loc: 'fridge', ts: { de: chao(ta - 20e3), ate: x.t1 } })); },
  // um registo de outra hora, com data e hora escritas
  async passado(t, b) {
    await casa(t); await clica(t, '#view [data-a="morelog"]'); await clica(t, '#sheet [data-a="addpast"]'); const k = um(['breast', 'bottle', 'sleep', 'nappy', 'temp']), h = chao(agora() + t.atraso - ent(20, 2200) * MIN); await clica(t, `#sheet [data-a="new"][data-v="${k}"]`); await t.pg.fill('#sheet [name="ts"]', local(h)); let e;
    if (k === 'breast') { const l = ent(0, 15), r = ent(l ? 0 : 3, 12); await t.pg.fill('#sheet [name="lm"]', String(l)); await t.pg.fill('#sheet [name="rm"]', String(r)); e = { k: 'feed', m: 'breast', lm: l, rm: r, end: { de: h + (l + r) * MIN, ate: h + (l + r) * MIN, rep: 1 }, ...(l && r ? {} : { s1: l ? 'L' : 'R' }) }; }
    if (k === 'bottle') { await t.pg.fill('#sheet [name="ml"]', '77'); const m = um(['formula', 'breast']); if (!await t.pg.$(`#sheet [data-n="milk"] [data-v="${m}"].on`)) await clica(t, `#sheet [data-n="milk"] [data-v="${m}"]`); e = { k: 'feed', m: 'bottle', ml: 77, milk: m }; }
    if (k === 'sleep') { const f = Math.min(h + ent(10, 200) * MIN, chao(agora() + t.atraso)); if (f <= h) return js(t, () => closeSheet()); await t.pg.fill('#sheet [name="end"]', local(f)); if (local(f) <= local(h)) return js(t, () => closeSheet()); e = { k: 'sleep', type: 'nap', end: { de: f, ate: f, rep: 1 } }; }
    if (k === 'nappy') { await clica(t, '#sheet [data-n="col"] [data-v="green"]'); await js(t, () => 0); e = { k: 'nappy', w: true, col: 'green' }; } if (k === 'temp') { await t.pg.fill('#sheet [name="c"]', '37,4'); e = { k: 'temp', c: 37.4 }; }
    return cria(t, b, 'outra hora: ' + k, '#sheet [data-a="save"]', () => ({ ...e, ts: { de: h, ate: h, rep: 1 } }));
  },
  async texto(t, b) {
    if (SEMS.has('texto')) return; await casa(t); const [f, esp] = um(FRASES)(agora() + t.atraso); await t.pg.fill('#lgin', f); await t.pg.press('#lgin', 'Enter'); await dorme(15); const ta = agora() + t.atraso, op = 'texto: ' + f;
    for (let i = 0; i < 5 && await t.pg.$('#sheet [data-a="lgwsave"]'); i++) { nota('pergunta', { f, q: await js(t, () => document.querySelector('#sheet').innerText.slice(0, 200)) }); mais(conta, 'texto: a app perguntou'); await clica(t, '#sheet [data-a="lgwsave"]'); await dorme(10); }
    if (!await t.pg.$('body.open #sheet [data-a="lgsave"]')) { const s = await js(t, () => [document.body.classList.contains('open'), document.querySelector('#sheet').innerText.slice(0, 300), document.querySelector('#toast').innerText]); erro('texto sem folha para confirmar', { f, s }); return js(t, () => closeSheet()); }
    // um medicamento tem a sua própria confirmação (T-103t): é o toque nela que grava
    let sel = '#sheet [data-a="lgsave"]'; if (await js(t, () => lgDraft.some(r => r.k === 'med'))) { await clica(t, sel); sel = await js(t, () => document.querySelector('#mddose') ? ((document.querySelector('#sheet [data-a="mdheard"]') || document.querySelector('#sheet [data-a="mdnodose"]')).click(), '#sheet [data-a="mdok"]') : ''); if (!sel) { erro('medicamento sem confirmação própria', { f }); return js(t, () => closeSheet()); } }
    return cria(t, b, op, sel, x => { const y = { ...x, t0: ta - 3e3 }; return esp(y); }, ['s0', 's1', 'mid', 'loc']);
  },
  async editar(t, b, r) {
    r = r || await escolhe(t, b); if (!r || !await abreRegisto(t, r)) return; const mud = {}, F = async (n, v) => t.pg.fill(`#sheet [name="${n}"]`, v), chip = async (n, v) => { if (r[n] === v) return; await clica(t, `#sheet [data-n="${n}"] [data-v="${v}"]`); mud[n] = v; }; let ts = null;
    const bool = async (n, v) => { if (!!r[n] === v) return; await clica(t, `#sheet label:has([name="${n}"])`); mud[n] = v; };
    if (r.k === 'feed' && r.m === 'bottle') { const q = ent(0, 2); if (q === 0) { mud.ml = ent(20, 200); await F('ml', String(mud.ml)); } if (q === 1) await chip('milk', r.milk === 'formula' ? 'breast' : 'formula'); if (q === 2) { mud.note = 'nota ' + passo; await F('note', mud.note); } }
    else if (r.k === 'feed') { if (r.segs || R() < .5) { mud.note = 'nota ' + passo; await F('note', mud.note); } else { mud.lm = ent(1, 20); await F('lm', String(mud.lm)); mud.end = r2 => ({ de: r2.ts + (mud.lm + (r.rm || 0)) * MIN - 1, ate: r2.ts + (mud.lm + (r.rm || 0)) * MIN + 1 }); if (!(r.rm > 0)) mud.s1 = 'L'; } }
    else if (r.k === 'nappy') { const q = ent(0, 2); if (q === 0) await chip('col', um(['yellow', 'green', 'brown'])); if (q === 1) await chip('cons', um(['soft', 'seedy'])); if (q === 2) await bool('w', !r.w); }
    else if (r.k === 'sleep') await chip('loc', um(['cot', 'pram', 'arms'])); else if (r.k === 'temp') { mud.c = um([36.6, 37.1, 37.9]); await F('c', String(mud.c).replace('.', ',')); }
    else if (r.k === 'med') { mud.dose = um(['3 ml', '7,5 ml', '60 mg']); await F('dose', mud.dose); } else if (r.k === 'note') { mud.text = 'mudada ' + passo; await F('text', mud.text); } else if (r.k === 'pump') { mud.ml = ent(20, 150); await F('ml', String(mud.ml)); }
    if (R() < .3 && !(r.k === 'feed' && r.segs)) { ts = chao(r.ts) - ent(1, 40) * MIN; await F('ts', local(ts)); mud.ts = { de: ts, ate: ts, rep: 1 }; if (r.k === 'feed' && r.m === 'breast' && !mud.end) mud.end = { de: ts + (r.end - r.ts) - 6e3, ate: ts + (r.end - r.ts) + 6e3, rep: 1 }; // (os minutos guardam-se com uma casa)
      if (typeof mud.end === 'function') { const s = (mud.lm + (r.rm || 0)) * MIN; mud.end = { de: ts + s - 1, ate: ts + s + 1, rep: 1 }; } }
    if (typeof mud.end === 'function') mud.end = mud.end(r); await muda(t, b, 'editar: ' + r.k, r.id, '#sheet [data-a="save"]', a => ({ ...a, ...mud })); if (t.pg) await casa(t); return [r.id];
  },
  async apagar(t, b, r) { r = r || await escolhe(t, b); if (!r || !await abreRegisto(t, r)) return; await clica(t, '#sheet [data-a="delask"]'); if (R() < .15) { await clica(t, '#sheet [data-a="delno"]'); await js(t, () => closeSheet()); const m = await memoria(t, r.id); if (m.x) erro('cancelar apagou', { r }); return; } if (await muda(t, b, 'apagar', r.id, '#sheet [data-a="del"]', a => ({ ...a, x: 1 }))) { await casa(t); if (R() < .35) await anular(t, b, [r.id]); } },
  async repor(t, b) { const L = (await memoria(t)).filter(r => { const v = V.bebes[b].recs.get(r.id); return r.x && v && v.cab.length === 1 && v.cab[0].x; }); if (!L.length) return; const r = um(L); await casa(t); await js(t, () => { A.tab({ v: 'more' }); A.msub({ v: 'data' }); }); await clica(t, '#view [data-a="svopen"]'); await clica(t, '#sheet [data-a="svtrash"]'); const s = `#sheet [data-a="svone"][data-v="${r.id}"]`; await t.pg.waitForSelector('#sheet #sv-trash'); if (!await t.pg.$(s)) { if (r.u > agora() - 29 * DIA) erro('apagado há menos de 30 dias que não está em Apagados recentemente', { r }); return js(t, () => closeSheet()); } await muda(t, b, 'repor apagado', r.id, s, a => { const { x, ...o } = a; return o; }); if (t.pg) await js(t, () => { closeSheet(); A.tab({ v: 'home' }); }); },
  async definicoes(t, b) { if (!V.certo(b, 'settings')) return; await js(t, () => { A.tab({ v: 'more' }); A.msub({ v: 'remind' }); }); const k = um(['gapH', 'wetMin']), v = k === 'gapH' ? um([2.5, 3, 3.5, 5]) : ent(3, 8), s = `#view [data-s="${k}"]`, antes = await memoria(t, 'settings'); if (antes[k] === v || await js(t, s => document.querySelector(s).value, s) === String(v).replace('.', ',')) return casa(t); await t.pg.fill(s, String(v).replace('.', ',')); await muda(t, b, 'definições: ' + k, 'settings', `#view h1`, a => ({ ...a, [k]: v })); if (t.pg) await casa(t); },
  async exportar(t, b) { if (SEMS.has('copia')) return; await js(t, () => { A.tab({ v: 'more' }); A.msub({ v: 'data' }); }); const d = t.pg.waitForEvent('download'); await clica(t, '#view [data-a="export"][data-v="json"]'); const f = path.join(TMP, `copia-${passo}.json`); await (await d).saveAs(f); mais(conta, 'exportar'); const L = JSON.parse(fs.readFileSync(f, 'utf8')).filter(r => r.u > 0), M = await memoria(t); if (JSON.stringify(L) !== JSON.stringify(M)) erro('o ficheiro exportado não é o que o telemóvel tem', { n: L.length, m: M.length }); COPIAS.push({ b, f, p: passo }); nota('exportar', { b, f, n: L.length }); await casa(t); },
  // importar uma cópia antiga: nada do que é mais recente muda, nem volta o que foi apagado; a do outro bebé só avisa
  async importar(t, b) {
    if (!COPIAS.length || SEMS.has('copia')) return; const c = um(COPIAS), antes = await memoria(t); await js(t, () => { A.tab({ v: 'more' }); A.msub({ v: 'data' }); }); nota('importar', { tel: t.nome, b, c }); await t.pg.setInputFiles('#view input[data-c="import"]', c.f); await dorme(80); const s = await js(t, () => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : ''), txt = await js(t, () => document.querySelector('#toast').innerText); mais(conta, c.b === b ? 'importar' : 'importar de outro bebé');
    if (c.b !== b) { if (!/outro bebé|mesmo bebé/.test(s)) erro('importar a cópia de outro bebé não avisou', { s, txt }); else { await clica(t, '#sheet [data-a="impcancel"]').catch(() => { }); const d = await memoria(t); if (JSON.stringify(d.map(x => x.id).sort()) !== JSON.stringify(antes.map(x => x.id).sort())) erro('importar recusado mudou registos', {}); mais(recusas, 'importar a cópia de outro bebé: avisou'); } return casa(t); }
    if (/Não há espaço/.test(s + txt)) mais(recusas, 'importar: sem espaço'); else if (/outro bebé|mesmo bebé/.test(s)) nota('importar: a app perguntou', { s: s.slice(0, 200) });
    const d = new Map((await memoria(t)).map(r => [r.id, r])); for (const r of antes) { const n = d.get(r.id); if (!n) erro('importar tirou um registo', { r }); else if (r.x && !n.x) erro('importar trouxe um apagado de volta', { r }); } await js(t, () => { closeSheet(); }); await casa(t);
  }
};
const TEMPOS = {}; const TMP = fs.mkdtempSync(path.join(process.env.CACA_TMP || require('os').tmpdir(), 'caca-')), COPIAS = [];
async function anular(t, b, ids) {
  const e = await t.pg.$('#toast.on [data-a="undo"], #toast.on [data-a="lgundo"]'); if (!e || ids.length !== 1 || !V.certo(b, ids[0]) && !V.bebes[b].recs.get(ids[0]).cab.every(x => x.x)) return; const v = V.bebes[b].recs.get(ids[0]); if (v.cab.length > 1) return; const a = v.vers.length > 1 ? v.vers[v.vers.length - 2] : null;
  await muda(t, b, 'anular', ids[0], '#toast.on [data-a="undo"], #toast.on [data-a="lgundo"]', r => a ? { ...a } : { ...r, x: 1 });
}
const PESOS = Object.entries({ biberao: 12, repete: 3, peito: 18, fralda: 13, sono: 13, brucos: 3, temperatura: 5, vitamina: 4, dose: 6, nota: 3, extracao: 2, passado: 5, texto: 14, editar: 11, apagar: 4, repor: 2, definicoes: 1, exportar: .7, importar: 1.2 }), TOT = PESOS.reduce((a, x) => a + x[1], 0);
const sorteia = () => { let z = R() * TOT; for (const [k, p] of PESOS) if ((z -= p) < 0) return k; return 'fralda'; };

// ---------- comparar tudo com a lista ----------
async function confere(L, porque) { const tk = Date.now(); try { return await confere1(L, porque); } finally { TEMPOS.conferir = (TEMPOS.conferir || 0) + Date.now() - tk; } }
async function confere1(L, porque) {
  for (const t of L) { t.semRede = false; t.rede = 1; if (t.limite != null) { t.limite = null; if (t.pg) await js(t, () => __cheio(null)); nota('espaço outra vez', { tel: t.nome }); } }
  await dorme(20); passa(70e3); // (o que ficou sem resposta desiste)
  for (let v = 0, quieto = 0; v < 14 && quieto < 2; v++) { const n = srv.push; for (const t of L) for (const b of [t.bebe, t.bebe === 'A' ? 'B' : 'A']) { passa(46e3); await pega(t, b); await calma(t); passa(3e3); await js(t, s => __acerta(s), SK + t.atraso); await calma(t); } quieto = srv.push === n ? quieto + 1 : 0; if (v === 13) erro('os telemóveis não param de enviar', {}); }
  for (const b of ['A', 'B']) {
    const B = V.bebes[b], S = [['servidor', await lerServidor(b)]]; for (const t of L) { S.push([t.nome + ' disco', (await disco(t))[b]]); if (t.bebe === b) S.push([t.nome + ' ecrã', await memoria(t)]); }
    const M = S.map(([n, l]) => [n, new Map(l.map(r => [r.id, r]))]), ids = new Set(M.flatMap(([, m]) => [...m.keys()]));
    // o que podia ter ficado ou não: um registo novo tem de ser um desses, e só um
    for (const id of ids) if (!B.recs.has(id)) { const r = M.map(([, m]) => m.get(id)).find(Boolean), i = B.porconfirmar.findIndex(x => x.esp.k === r.k && !difs(x.esp, r, x.livres).length), onde = M.filter(([, m]) => m.has(id)).map(x => x[0]);
      if (i >= 0) { const [x] = B.porconfirmar.splice(i, 1); V.cria(b, id, fixa(r), x.op); mais(conta, 'incertos que ficaram'); }
      else { const o = b === 'A' ? 'B' : 'A'; erro(V.bebes[o].recs.has(id) ? 'REGISTO DO OUTRO BEBÉ' : 'registo a mais, que ninguém fez', { b, id, onde, r, porconfirmar: B.porconfirmar.filter(x => x.esp.k === r.k).map(x => [x.op, difs(x.esp, r, x.livres)]) }); V.cria(b, id, fixa(r), 'a mais'); } }
    for (const x of B.porconfirmar) mais(conta, 'incertos que não ficaram'); B.porconfirmar = [];
    for (const v of B.recs.values()) {
      let base = null; for (const [n, m] of M) { const r = m.get(v.id); mais(conta, 'comparações'); if (!r) { erro('REGISTO DESAPARECIDO', { b, id: v.id, onde: n, porque, esperado: v.cab, ops: v.ops }); continue; }
        const d = V.mistura(v, r); if (d.length) erro('valor diferente da lista', { b, id: v.id, k: v.k, onde: n, dif: d, ops: v.ops }); if (r.end != null && r.end < r.ts || r.end && r.segs) erro('registo sem sentido', { b, r, ops: v.ops });
        if (base) { if (difs(base, r).length) erro('os telemóveis e o servidor não estão iguais', { b, id: v.id, onde: n, dif: difs(base, r), ops: v.ops }); } else base = r; }
      if (base) { if (v.cab.length > 1) mais(conta, 'com mais de uma versão aceitável, resolvidos'); v.cab = [fixa(base)]; v.vers = [v.cab[0]]; if (v.ops.length > 12) v.ops = v.ops.slice(-12); } else B.recs.delete(v.id);
    }
  }
  mais(conta, 'conferências'); nota('conferência', { porque, erros: erros.length });
}
// o Diário, dia a dia, tal como aparece: as horas de cada linha e os totais
async function confereDiario(t, b, dias) {
  await pega(t, b); await js(t, () => { A.tab({ v: 'hist' }); A.hsub({ v: 'day' }); }); const L = [...V.bebes[b].recs.values()].map(v => ({ ...v.cab[0], id: v.id, k: v.k })).filter(r => !r.x && r.k !== 'settings'), ag = agora() + t.atraso;
  for (let i = 0, d0 = dia0(ag); i < dias; i++, d0 = maisDias(d0, -1)) {
    const d1 = maisDias(d0, 1), D = L.filter(r => r.ts >= d0 && r.ts < d1 || r.k === 'sleep' && r.ts < d0 && (r.end || ag) > d0), no = D.filter(r => r.ts >= d0 && r.ts < d1), sono = L.filter(r => r.k === 'sleep').map(r => [Math.max(r.ts, d0), Math.min(r.end || ag, d1, ag)]).filter(([x, y]) => y > x).sort((x, y) => x[0] - y[0]).reduce((s, [x, y]) => ({ t: s.t + Math.max(0, y - Math.max(x, s.f)), f: Math.max(s.f, y) }), { t: 0, f: 0 }).t /* desde a 104, dois sonos ao mesmo tempo contam uma vez: um dia nunca passa de 24 horas */, ml = no.filter(r => r.m === 'bottle').reduce((s, r) => s + (r.ml || 0), 0), F = no.filter(r => r.k === 'nappy');
    const x = await js(t, () => ({ h: [...document.querySelectorAll('#view .tl li')].map(e => [e.dataset.id, e.querySelector('.tm_').textContent]), c: [...document.querySelectorAll('#view .count b')].map(e => e.textContent), s: [...document.querySelectorAll('#view .count span')].map(e => e.textContent), n: document.querySelector('.daynav b').textContent }));
    const e = D.map(r => r.id + hm(r.ts)).sort().join(), a = x.h.map(z => z.join('')).sort().join(); mais(conta, 'dias do Diário vistos'); if (e !== a) erro('Diário: linhas diferentes da lista', { b, dia: x.n, faltam: D.filter(r => !x.h.some(z => z[0] === r.id)).length, amais: x.h.filter(z => !D.some(r => r.id === z[0])) });
    const m = Math.floor(sono / MIN), ds = m >= 60 ? Math.floor(m / 60) + 'h ' + p2(m % 60) + 'm' : m + 'm', mm = s => { const q = /(?:(\d+)h )?(\d+)m/.exec(s); return (+q[1] || 0) * 60 + +q[2]; };
    if (+x.c[0] !== no.filter(r => r.k === 'feed').length || Math.abs(parseFloat(x.s[0].replace(/.*· /, '').replace(',', '.')) - ml) > .01 || x.c[3] !== `${F.filter(r => r.w).length} / ${F.filter(r => r.d).length}`) erro('Diário: totais diferentes da lista', { b, dia: x.n, x, ml, f: no.filter(r => r.k === 'feed').length }); if (Math.abs(mm(x.c[1]) - m) > 1) erro('Diário: sono do dia diferente da lista', { b, dia: x.n, app: x.c[1], lista: ds });
    await clica(t, '.daynav [data-v="-1"]');
  }
  await casa(t);
}

(async () => {
  const br = await chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] }), t0 = Date.now(); console.log(`caça: app ${RAIZ} · semente ${SEM} · ${DIAS} dias desde ${INICIO} · ritmo ${RITMO} · desligado: ${[...SEMS].join(',') || 'nada'}`);
  const P = await telemovel(br, 'T1', 'Pai', ['A', 'B'], 0), Q = await telemovel(br, 'T2', 'Mãe', ['B', 'A'], SEM % 4 === 3 ? -95e3 : 0), L = [P, Q];
  // os dois bebés no primeiro telemóvel, cada um com a sua família; o segundo entra nas duas, pela ordem contrária
  await abre(P); const espera = (t, f, a) => t.pg.waitForFunction(f, a, { polling: 30 });
  for (const b of ['A', 'B']) { if (b === 'B') { await P.pg.click('#hdr [data-a="babies"]'); await Promise.all([P.pg.waitForEvent('framenavigated'), P.pg.click('#sheet [data-a="babyadd"]')]); await P.pg.waitForSelector('#nav button'); await dorme(100); await folhas(P); }
    const dob = local(agora() - NASC[b] * DIA).slice(0, 10); await js(P, () => { A.tab({ v: 'more' }); A.msub({ v: 'baby' }); }); await P.pg.fill('#view [data-s="name"]', NOMES[b]); await P.pg.click('#view h1'); await P.pg.fill('#view [data-s="dob"]', dob); await P.pg.click('#view h1');
    await js(P, () => A.msub({ v: 'family' })); await P.pg.click('#view [data-a="famask"]'); await P.pg.click('#sheet [data-a="famnew"]'); await espera(P, () => !!syncCfg && !syncSt.busy); const sec = await js(P, () => syncCfg.sec); FAM[b] = { sec, fam: hex(await sha('fam:' + sec)).slice(0, 40), chave: await wc.subtle.importKey('raw', await sha('enc:' + sec), 'AES-GCM', false, ['decrypt']) };
    V.cria(b, 'settings', { k: 'settings', by: 'Pai', name: NOMES[b], dob }, 'perfil'); await js(P, () => A.tab({ v: 'home' })); P.bebe = await qual(P); passa(5e3); await js(P, s => __acerta(s), SK); await calma(P); }
  await abre(Q); for (const b of ['B', 'A']) { if (b === 'A') { await Q.pg.click('#hdr [data-a="babies"]'); await Promise.all([Q.pg.waitForEvent('framenavigated'), Q.pg.click('#sheet [data-a="babyadd"]')]); await Q.pg.waitForSelector('#nav button'); await dorme(100); await folhas(Q); }
    await js(Q, () => { A.tab({ v: 'more' }); A.msub({ v: 'family' }); }); await Q.pg.fill('#view #sy-code', 'AF2.' + FAM[b].sec); await Q.pg.click('#view [data-a="usecode"]'); await espera(Q, () => !!syncCfg && !syncSt.busy && LS.get('cfull', 0) === 1); if (await js(Q, () => S().name) !== NOMES[b]) erro('entrar na família não trouxe o perfil', { b }); await Q.pg.waitForSelector('body.open #sheet #join-n'); await Q.pg.click('#sheet [data-a="close"]'); /* (106: ao entrar numa família sem registos, a app explica porquê; a pessoa fecha) */ await casa(Q); Q.bebe = await qual(Q); }
  await confere(L, 'início');
  const fim = new Date(INICIO + 'T07:10:00').getTime() + DIAS * DIA; let conf = agora() + 3 * DIA;
  while (agora() < fim && passo < FIM) { if (Date.now() - t0 > TEMPO) { console.log(`PAROU POR TEMPO em ${quando(agora())}: não chegou ao fim dos ${DIAS} dias`); break; }
    passo++; const h = new Date(agora()).getHours(), muda1 = [agora() - 4 * H, agora() + 4 * H].map(x => new Date(x).getTimezoneOffset()), perto = muda1[0] !== muda1[1] || Math.abs(dia0(agora() + 2 * H) - agora()) < 2 * H && /-01-01|-12-31/.test(local(agora() + 2 * H)); // à volta da mudança da hora e da passagem de ano há mais registos
    passa(perto ? ent(1, 14) * MIN + ent(0, 59e3) : (h >= 1 && h < 6 ? 1.8 : 1) * -Math.log(1 - R() * .98) * 50 * MIN * RITMO + 12e3); if (perto) mais(conta, 'passos à volta da mudança da hora ou do ano');
    const t = um(L), o = t === P ? Q : P, b = R() < .87 ? t.bebe : t.bebe === 'A' ? 'B' : 'A';
    try {
      // o que acontece ao telemóvel
      if (!SEMS.has('rede')) { if (R() < .05) t.rede = t.rede < 1 ? 1 : um([.75, .5, .2]); if (R() < .04) t.semRede = !t.semRede; if (t.semRede) mais(conta, 'passos sem rede'); }
      if (!SEMS.has('cheio')) { if (t.limite == null ? R() < .012 : R() < .12) { if (t.pg) { t.limite = await js(t, ([on, f]) => __cheio(on ? f : null), [t.limite == null, um([0, 150, 900])]); nota(t.limite == null ? 'espaço outra vez' : 'telemóvel cheio', { tel: t.nome }); } } if (t.limite != null) mais(conta, 'passos com o telemóvel cheio'); }
      if (R() < .06 && t.pg) { await js(t, () => __vista(false)); await dorme(ent(0, 10)); } if (R() < .035 && t.pg) { if (!SEMS.has('morte')) { await js(t, ([n, x]) => { __morre(n, x); syncNow(); }, [ent(1, 6), R() < .5]); await dorme(ent(0, 60)); mais(conta, 'mortes durante a sincronização'); } nota('app fechada', { tel: t.nome }); await fecha(t); }
      const tp = Date.now(), pg = await pega(t, b); TEMPOS.pegar = (TEMPOS.pegar || 0) + Date.now() - tp; if (!pg) continue; const bb = t.bebe;
      if (!SEMS.has('simultaneo') && R() < .035) { // os dois mudam o mesmo registo sem saberem um do outro
        const r = await escolhe(t, bb); if (r) { const x = [t.semRede, o.semRede]; t.semRede = o.semRede = true; if (await pega(o, bb) && await pega(t, bb) && await memoria(o, r.id) && !(await memoria(o, r.id)).x) { mais(conta, 'episódios simultâneos'); await ACOES[um(['editar', 'editar', 'apagar'])](t, bb, r); passa(ent(1, 300) * 1e3); if (await pega(o, bb)) { const r2 = await memoria(o, r.id); if (r2 && !r2.x) await ACOES[um(['editar', 'editar', 'editar', 'apagar'])](o, bb, r2); } } [t.semRede, o.semRede] = x; } continue; }
      const k = sorteia(), tk = Date.now(), ids = await ACOES[k](t, bb); TEMPOS[k] = (TEMPOS[k] || 0) + Date.now() - tk; if (Array.isArray(ids) && ids.length && t.pg && k !== 'editar' && R() < .07) await anular(t, bb, ids);
      if (t.pg && R() < .7) { passa(3e3); await js(t, s => __acerta(s), SK + t.atraso); if (R() < .4) await calma(t, 250); }
    } catch (e) { erro('o passo não se conseguiu fazer', { tel: t.nome, b, m: String(e.message).slice(0, 500), s: String(e.stack).split('\n').filter(x => /caca\.js/.test(x)).slice(0, 3).join(' | ') }); await fecha(t); }
    if (agora() > conf) { await confere(L, 'intermédia'); conf = agora() + 3 * DIA; }
  }
  await confere(L, 'fim'); if (FIM === 1e9) for (const [t, b] of [[P, 'A'], [Q, 'B']]) await confereDiario(t, b, Math.min(DIAS + 2, 32));
  if (process.env.CACA_DIARIO) fs.writeFileSync(process.env.CACA_DIARIO, diario.map(x => JSON.stringify(x)).join('\n'));
  await br.close(); P.srv.close(); Q.srv.close(); fs.rmSync(TMP, { recursive: true, force: true }); const vivos = b => [...V.bebes[b].recs.values()].filter(v => !v.cab[0].x).length;
  console.log(`passos ${passo} · até ${quando(agora())} · ${Math.round((Date.now() - t0) / 1000)} s · Bia ${V.bebes.A.recs.size} registos (${vivos('A')} vivos) · Rui ${V.bebes.B.recs.size} (${vivos('B')} vivos) · servidor ${srv.recs.size}`);
  if (repete.n) conta['horas escritas na hora repetida de outubro, aceites nas duas'] = repete.n; console.log('lista: ' + JSON.stringify(V.n)); console.log('contagens: ' + JSON.stringify(conta)); console.log('tempo (ms): ' + JSON.stringify(TEMPOS)); console.log('recusas com aviso: ' + JSON.stringify(recusas));
  const por = {}; erros.forEach(e => mais(por, e.tipo)); console.log(erros.length ? `✗ ${erros.length} diferenças: ${JSON.stringify(por)}` : '✓ sem diferenças'); process.exit(erros.length ? 1 : 0);
})().catch(e => { console.error(e); if (process.env.CACA_DIARIO) fs.writeFileSync(process.env.CACA_DIARIO, diario.map(x => JSON.stringify(x)).join('\n')); process.exit(2); });
