'use strict';
/* T-108b · Estado da partilha: o que os outros telemóveis confirmaram ter recebido. Pedido, pontos 4 a 6; desenho em docs/108-CONTRATO.md, secção 2.
   A regra: a app nunca diz que o outro recebeu algo que não recebeu. A cena «acaso» compara, passo a passo, o que está escrito com o que o outro tem mesmo.
   Uso: node tests/assistente/t108-partilha.test.js [cena,cena]   APP=<pasta>  VER=1  SEM=<sementes>  V=104,105,106,107 (cena «velhas») */
const L = require('./t107/lib.js'), { ok, MIN, H, J, get, disco } = L, fs = require('fs'), os = require('os'), path = require('path'), { execSync } = require('child_process');
const LB = L; let B; const DIA = 24 * H, nova = 108;
// as versões verdadeiras, da história do repositório: a 104 tal como está no live, a 105, a 106 e a 107
const VERD = { 104: ['c65c666', 'web'], 105: ['c65c666', 'web-beta'], 106: ['089e436', 'web-beta'], 107: ['879e3e5', 'web-beta'] }; let tmp = null;
async function verdadeira(v) {
  if (B.S[v]) return; if (!tmp) { tmp = fs.mkdtempSync(path.join(os.tmpdir(), 't108-')); process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true })); }
  const [c, p] = VERD[v], d = path.join(tmp, 'v' + v); fs.mkdirSync(d); execSync(`git archive ${c} ${p} | tar -x -C "${d}"`, { cwd: L.RAIZ }); const w = path.join(d, p);
  if (!new RegExp(`APP_VER = ${v}\\b`).test(fs.readFileSync(path.join(w, 'extras.js'), 'utf8'))) throw new Error(`${c}:${p} não é a ${v}`); B.S[v] = await L.site(w);
}
const familia = async (n, sk = []) => { const sv = B.servidor(), F = await B.familia(sv, Array.isArray(n) ? n : Array(n).fill(nova), sk); if (F.length > 1) for (let i = 0; i < 3; i++) await tudo([...F].reverse()); return { sv, F, a: F[0], b: F[1], c: F[2] }; };
const fecha = async F => { for (const p of F) await p.context().close(); };
const regista = (p, o = {}) => B.no(p, o => put({ id: newId(), k: 'nappy', ts: Date.now(), w: 1, ...o }, true).id, o);
const cartao = p => B.no(p, net => { closeSheet(); window.__net = !!net; tab = 'more'; msub = 'family'; render(true); return [...document.querySelectorAll('#pa-st li')].map(e => e.innerText.replace(/\s+/g, ' ').trim()).concat((window.__net = false) || []); }, p.net);
const hora = (p, t) => p.evaluate(t => hm(t), t);
const sem = L => L.filter(r => !/^rc-/.test(r.id)); // (a confirmação anda à parte: chega na volta seguinte)
const rcs = sv => [...sv.recs.values()].filter(x => /^rc-/.test(x.id)); // no servidor
const eu = (p, q) => B.no(p, q => { const s = paS(); return q ? { ate: Object.entries(s.t).map(([d, t]) => [d, paUntil(s, t, paPend())]), d: s.d, E: s.E } : s; }, q);
const ate = async (p, q) => { const d = (await eu(q)).d; return (await eu(p, 1)).ate.filter(x => x[0] === d).map(x => x[1])[0] || 0; };
const tudo = async (L, min = 11) => { B.passa(min * MIN); for (const p of L) await B.sync(p); };

const cenas = {
  async dois() {
    const { sv, a, b, F } = await familia(2); await B.no(b, () => { me = 'Pai'; LS.set('me', 'Pai'); }); B.passa(20 * MIN);
    const i = await regista(a), t = B.V; await B.sync(a); let c = await cartao(a); ok('enviado e ainda sem resposta: não diz que o outro recebeu até agora', !c.join().includes('até às ' + await hora(a, t)), c);
    await B.sync(b); ok('o outro tem-no', !!await get(b, i)); await B.sync(a); a.net = 1; c = await cartao(a); ok(`«Recebeu tudo até às ${await hora(a, t)}»`, c.length === 2 && c[1] === `Telemóvel do Pai Recebeu tudo até às ${await hora(a, t)}.`, c); ok('e nada por enviar', /Este telemóvel Não há nada por enviar\./.test(c[0]), c);
    B.passa(2 * H); c = await cartao(a); a.net = 0; ok('passadas duas horas sem mudar nada: a mesma hora, e diz que nada mudou desde então', c[1].includes(await hora(a, t)) && /Desde então nada mudou aqui/.test(c[1]), c);
    for (let k = 0; k < 3; k++) { B.passa(MIN); await regista(a); } c = await cartao(a); ok('sem internet: diz «Sem internet» e «3 registos por enviar»', /Sem internet\. 3 registos por enviar\./.test(c[0]) && c[1].includes(await hora(a, t)) && !/Desde então/.test(c[1]), c);
    ok('nos registos fica só como apagada', (await L.mem(a)).concat(await L.mem(b), await disco(a), await disco(b)).filter(r => /^rc-/.test(r.id)).every(r => r.x === 1 && r.k === 'q' && r.u < 100));
    ok('no servidor há uma por telemóvel, cifrada', rcs(sv).length === 2 && rcs(sv).every(x => !/Pai|Mãe|"em"/.test(x.d)), rcs(sv).map(x => x.id));
    const r = await a.evaluate(async d => { const r = await cloudDec(d); return Object.keys(r).sort(); }, rcs(sv)[0].d); ok('leva só a hora e quem (e as marcas do próprio registo)', J(r) === J(['as', 'by', 'em', 'fm', 'id', 'k', 'n', 'rc', 'u', 'v', 'x']), r);
    await fecha(F);
  },
  // o outro telemóvel não conseguiu guardar: não confirma
  async cheio() {
    const { a, b, F } = await familia(2); B.passa(20 * MIN); const h0 = await ate(a, b), i = await regista(a), t = B.V; await B.sync(a);
    await B.no(b, () => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/bt:b:/.test(k)) throw new DOMException('cheio', 'QuotaExceededError'); return __set.call(this, k, v); }; });
    await tudo([b, a, b, a]); ok('armazenamento cheio no outro: não aparece como recebido', await ate(a, b) < t, [await ate(a, b), t, h0]); ok('e lá o registo não ficou', !(await disco(b)).some(r => r.id === i));
    await B.no(b, () => { Storage.prototype.setItem = __set; }); await tudo([b, a]); await tudo([b, a]); ok('com espaço outra vez: recebe e confirma', (await disco(b)).some(r => r.id === i) && await ate(a, b) >= t, [await ate(a, b), t]);
    // cheio no próprio: sem sítio para anotar o que enviou, não promete
    B.passa(20 * MIN); await B.no(a, () => { window.__set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/bt:pa$/.test(k)) throw new DOMException('cheio', 'QuotaExceededError'); return __set.call(this, k, v); }; }); const n = rcs(a.sv).find(x => x.id === 'rc-' + F.length) || 0, u0 = J(rcs(a.sv).map(x => x.u)); await regista(a); await B.sync(a); ok('sem espaço para a anotar, a confirmação não segue, e os registos seguem', J(rcs(a.sv).map(x => x.u)) === u0 && await B.no(a, () => !dirty.size && !syncSt.err)); await fecha(F);
  },
  // relógios errados nos dois: só conta o de quem lê
  async relogios() {
    const { a, b, F } = await familia(2, [-2 * H, 3 * H]); B.passa(20 * MIN); const t = B.V - 2 * H; await regista(a); await B.sync(a); await B.sync(b); await B.sync(a); let c = await cartao(a); ok('um atrasado 2 h e o outro adiantado 3 h: a hora é a de quem lê', c[1].includes(await hora(a, t)), [c, await hora(a, t)]);
    B.passa(11 * MIN); await regista(b); await B.sync(b); await B.sync(a); await B.sync(b); c = await cartao(b); ok('e ao contrário também', c[1].includes(await hora(b, B.V + 3 * H)), c);
    // o relógio de quem envia volta atrás: o que se regista a seguir não está recebido, mesmo com hora «anterior»
    B.passa(20 * MIN); await regista(a); await tudo([a, b, a]); const h1 = await ate(a, b); a.skew -= 90 * MIN; B.passa(5 * MIN); const i = await regista(a), u = (await get(a, i)).u; ok('relógio atrasado 90 min: por enviar, a hora dita recua para antes dele', await ate(a, b) < u, [await ate(a, b), u, h1]);
    await B.sync(a); ok('enviado e por confirmar: continua antes dele', await ate(a, b) < u && !await get(b, i), [await ate(a, b), u]); await tudo([a, b, a]); await tudo([a, b, a]); ok('confirmado: passa a hora dele', await ate(a, b) >= u && !!await get(b, i)); await fecha(F);
  },
  // um registo com data antiga que só segue agora (vem de uma cópia)
  async tarde() {
    const { a, b, F } = await familia(2); B.passa(20 * MIN); await regista(a); await tudo([a, b, a]); const h0 = await ate(a, b), velho = B.V - 30 * DIA; ok('antes: confirmado até há pouco', B.V - h0 < H);
    await B.no(a, u => { const r = clean({ id: u.toString(36).padStart(9, '0') + 'velho', k: 'note', text: 'de uma cópia', ts: u, u, by: 'Pai' }); recs.set(r.id, r); persist(bucketOf(r)); touch(bucketOf(r)); cache = {}; }, velho); ok('por enviar: já não diz que recebeu tudo até há pouco', await ate(a, b) < velho, [await ate(a, b), velho]);
    await B.sync(a); ok('enviado, sem confirmação: idem', await ate(a, b) < velho); await tudo([a, b, a]); await tudo([b, a]); ok('confirmado: volta à hora de agora', B.V - await ate(a, b) < H, [await ate(a, b), B.V]); await fecha(F);
  },
  // a mudança ficou para trás porque o outro mudou o mesmo registo primeiro
  async atropelo() {
    const { a, b, F } = await familia(2), i = await regista(a); await tudo([a, b, a]); await tudo([a, b, a]); B.passa(MIN); await B.no(a, i => put({ ...recs.get(i), note: 'da Mãe' }, true), i); const u = (await get(a, i)).u; B.passa(MIN); await B.no(b, i => put({ ...recs.get(i), d: 1 }, true), i); B.passa(11 * MIN);
    // o b envia entre a leitura e o envio do a
    let feito = 0; const p0 = F[0]; await p0.context().route(/rpc\/rec_push/, async r => { if (!feito) { feito = 1; await B.sync(b); } await r.fallback(); }); await B.sync(a);
    ok('o servidor ficou com a mudança do outro', feito && !(await get(b, i)).note, await get(b, i)); B.passa(11 * MIN); await B.sync(b); await B.sync(a); ok('a mudança que não chegou ao outro não aparece como recebida', await ate(a, b) < u || (await get(b, i)).note === 'da Mãe', [await ate(a, b), u, await get(b, i)]);
    await tudo([a, b, a]); await tudo([b, a]); const x = await get(b, i); ok('e no fim chega, e então sim', x.note === 'da Mãe' && x.d === 1 && await ate(a, b) >= u, x); await fecha(F);
  },
  // registos que o outro não consegue ler
  async ilegivel() {
    const { sv, a, b, F } = await familia(2); B.passa(20 * MIN); const i = await regista(a), t = B.V; await B.sync(a); const k = [...sv.recs.keys()].find(k => k.endsWith(i)), bom = sv.recs.get(k); sv.recs.set(k, { ...bom, d: 'AAAA' + bom.d.slice(4) }); await tudo([b, a, b, a]); ok('o outro não o conseguiu ler: não confirma', await ate(a, b) < t, [await ate(a, b), t]);
    const c = await cartao(b); ok('e lá diz porquê', /não conseguiu ler\. Enquanto for assim, não confirma nada aos outros/.test(c[0]), c); sv.recs.set(k, { ...bom, seq: ++sv.seq }); await tudo([b, a]); await tudo([b, a]); ok('quando se consegue ler, confirma', await ate(a, b) >= t); await fecha(F);
  },
  // dois telemóveis com «Mãe»; um deles deixa de se usar
  async iguais() {
    const { a, F } = await familia(3); B.passa(20 * MIN); await regista(a); await tudo([...F, a]); let c = await cartao(a); ok('dois «Telemóvel da Mãe», numerados e com a última notícia de cada um', c.length === 3 && /^Telemóvel da Mãe \(1\).*Última notícia/.test(c[1]) && /^Telemóvel da Mãe \(2\).*Última notícia/.test(c[2]), c);
    await B.no(a, () => document.querySelector('#pa-st [data-a=pahide]').click()); c = await cartao(a); ok('«Já não se usa» tira-o da lista', c.length === 2 && !/\(/.test(c[1]), c); B.passa(11 * MIN); await regista(a); await tudo(F); await tudo(F); ok('e volta se der notícias', (await cartao(a)).length === 3); B.passa(31 * DIA); await B.sync(a); ok('30 dias sem notícias: sai da lista e fica «ainda não confirmado»', /Os outros telemóveis Ainda não confirmado/.test((await cartao(a))[1]), await cartao(a)); await fecha(F);
  },
  // telemóvel novo com tudo o que estava no antigo (a transferência do Android leva o armazenamento inteiro): os dois com a mesma marca
  async copiado() {
    const { sv, a, b, F } = await familia(2); B.passa(20 * MIN); await regista(a); await tudo([a, b, a]); const D = await b.evaluate(() => JSON.stringify({ ...localStorage })), n = await B.tel(sv, nova); await n.evaluate(d => { localStorage.clear(); for (const [k, v] of Object.entries(JSON.parse(d))) localStorage.setItem(k, v); }, D); await B.reabre(n); F.push(n);
    ok('os dois começam com a mesma marca', (await eu(n)).d === (await eu(b)).d); B.passa(11 * MIN); const j = await regista(n), u = (await get(n, j)).u; await B.sync(a); ok('no novo, o que está por enviar não aparece como recebido', await ate(n, a) < u, [await ate(n, a), u]); await regista(b); for (let k = 0; k < 4; k++) await tudo([n, b, a]);
    ok('ao darem um pelo outro, um deles muda de marca', (await eu(n)).d !== (await eu(b)).d); ok('e cada um sabe do outro', await ate(n, b) >= u && await ate(b, n) > 0, [await eu(n, 1), await eu(b, 1)]); await fecha(F);
  },
  // sair e voltar, outra família, outro bebé, reinstalar
  async voltar() {
    const { sv, a, b, F } = await familia(2), cod = await a.evaluate(() => 'AF2.' + syncCfg.sec); B.passa(20 * MIN); await regista(a); await tudo([a, b, a]); const d0 = (await eu(b)).d; await B.no(b, () => A.unsync()); const i = await regista(a), u = (await get(a, i)).u; await tudo([a, a]); ok('o outro saiu da família: o que se regista depois não aparece como recebido', await ate(a, b).catch(() => 0) < u && (await eu(a, 1)).ate[0][1] < u, await eu(a, 1));
    ok('fora da família não mostra estado da partilha', (await cartao(b)).length === 0); const entra = async (p, c) => B.no(p, async c => { window.__net = true; await cloudJoin(c); if (cloudJoin.code) await CLOUD_ACTIONS.joinok(); while (syncSt.busy) await new Promise(k => setTimeout(k, 4)); if (document.body.classList.contains('open')) closeSheet(); window.__net = false; }, c);
    await entra(b, cod); await tudo([b, a]); await tudo([b, a]); ok('volta: recebe e confirma outra vez, com a mesma marca', (await eu(b)).d === d0 && await ate(a, b) >= u, [await ate(a, b), u]);
    // outra família: marca nova, nada da anterior
    await B.no(b, async () => { A.unsync(); window.__net = true; await CLOUD_ACTIONS.famnew(); window.__net = false; }); await B.sync(b); const s = await eu(b); ok('noutra família: outra marca e lista vazia', s.d !== d0 && !Object.keys(s.t).length && !s.E.length, s); ok('e quem está sozinho na família não escreve nenhuma, nem leva a antiga', !rcs(sv).some(x => x.fam === s.f) && !(await L.mem(b)).some(r => /^rc-/.test(r.id)));
    // um registo rc- da primeira família que uma versão antiga leve para a segunda não conta
    await B.no(b, async () => { const r = { id: 'rc-aaaabbbbcccc', k: 'q', x: 1, u: 5, by: 'Pai', em: 1, rc: { [paS().d]: Date.now() }, fm: 'outra123' }; window.__net = true; await cloudRpc('rec_push', { p_fam: syncCfg.fam, p_wkey: syncCfg.wk, p_rows: [{ id: r.id, u: r.u, d: await cloudEnc(r) }] }); window.__net = false; }); await B.sync(b); ok('uma confirmação de outra família não conta', !Object.keys((await eu(b)).t).length, await eu(b));
    // apagar a família
    await B.no(b, async () => { window.__net = true; await CLOUD_ACTIONS.famdeleteok(); window.__net = false; }); ok('família apagada: sem estado', (await cartao(b)).length === 0); await fecha(F);
  },
  async bebes() {
    const { a, b, F } = await familia(2); await tudo([a, b, a]); const d = (await eu(a)).d; const k = await B.no(a, () => { const t = localStorage.getItem('bt:pa'); return [!!t, Object.keys(localStorage).filter(k => /:pa$/.test(k))]; }); ok('o estado é do bebé aberto (bt:pa)', k[0] && k[1].length === 1, k);
    await a.evaluate(() => { localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('btp:cur', '"2"'); }); const chave = await a.evaluate(() => LS_BASE); await fecha(F); ok('base das chaves', chave === 'bt', chave); ok('marca guardada', d.length > 8);
  },
  // quem só vê
  async soVer() {
    const { sv, a, F } = await familia(1), cod = await a.evaluate(() => `AV2.${syncCfg.fam}.${syncCfg.enc}`), v = await B.tel(sv, nova); let n = 0; await v.context().route(/rpc\/rec_push/, r => { n++; return r.fallback(); }); await B.no(v, async c => { window.__net = true; recs.delete('settings'); await cloudJoin(c, true); while (syncSt.busy) await new Promise(k => setTimeout(k, 4)); window.__net = false; }, cod);
    ok('está em Só ver', await v.evaluate(() => VIEWER() && !!syncCfg)); await tudo([v, a]); await tudo([v, a]); ok('só ver: não envia nada', n === 0 && rcs(sv).length === 0, [n, rcs(sv).length]); const t = await B.no(v, () => { tab = 'more'; render(true); return document.querySelector('#view').innerText; }); ok('e diz que não confirma', /Este telemóvel só vê: não envia nada, nem confirma aos outros/.test(t), t.slice(0, 400));
    const c = await cartao(a); ok('no outro: ainda não confirmado, nunca uma hora', /Ainda não confirmado/.test(c[1]) && !/Recebeu/.test(c.join()), c); await fecha([v, ...F]);
  },
  // sem pingue-pongue, e no máximo uma vez em 10 minutos
  async poupado() {
    const { sv, F } = await familia(3); await tudo(F); await tudo(F); await tudo(F); const conta = () => J(rcs(sv).map(x => x.u)); let u = conta(); for (let k = 0; k < 20; k++) await tudo(F, 12); ok('sem registos novos: quatro horas de sincronizações sem uma única confirmação enviada', conta() === u);
    const E = {}; let v = 0; for (const p of F) await p.context().route(/rpc\/rec_push/, r => { const L = JSON.parse(r.request().postData()).p_rows; for (const x of L) if (/^rc-/.test(x.id)) (E[x.id] = E[x.id] || []).push(B.V); return r.fallback(); });
    for (let k = 0; k < 60; k++) { B.passa(MIN); await regista(F[v++ % 3]); for (const p of F) await B.sync(p); } const mais = Math.max(...Object.values(E).map(x => x.length)), perto = Math.min(...Object.values(E).flatMap(x => x.slice(1).map((t, i) => t - x[i]))); ok('uma hora com 60 registos: no máximo 6 ou 7 por telemóvel, com 10 minutos entre elas', mais <= 7 && perto >= 10 * MIN, [E, mais, perto / MIN]); await fecha(F);
  },
  // cópias e exportação
  async copias() {
    await verdadeira(107); const { sv, a, b, F } = await familia([nova, 107]); await regista(b); await tudo([b, a, b]); await tudo([a, b]); const D = await L.mem(b); ok('a 107 guarda a confirmação como registo apagado', D.some(r => /^rc-/.test(r.id) && r.x === 1), D.filter(r => /^rc-/.test(r.id)));
    const e = await B.no(a, async () => { let o = ''; const v = window.download; download = (n, t) => { o += t; }; A.export({ v: 'json' }); A.export({ v: 'csv' }); download = v; const g = bkSeal; bkSeal = async (k, t) => { o += t; return ''; }; try { await bkMake({ it: 1, salt: '', key: 0 }); } finally { bkSeal = g; } return o; }); ok('na 108 não sai em nenhuma exportação', !/rc-/.test(e) && e.length > 5000 && (await L.mem(a)).some(r => /^rc-/.test(r.id)), e.length);
    const n = await B.tel(null, nova), antes = (await L.mem(n)).length; await B.no(n, async arr => { await importRecs(arr); }, D); await n.waitForTimeout(300); const t = await n.evaluate(() => { const b = document.querySelector('#sheet .btn.pri'); if (b && document.body.classList.contains('open')) b.click(); return 1; }); await n.waitForTimeout(500); const M = await L.mem(n); ok('uma cópia feita na 107 e reposta na 108 não traz confirmações', M.length > antes && !M.some(r => /^rc-/.test(r.id)) && !(await disco(n)).some(r => /^rc-/.test(r.id)), [antes, M.length]);
    // o telemóvel que estava na 107 passa para a 108
    const at = await b.evaluate(() => JSON.stringify({ ...localStorage })), m = await B.tel(sv, nova); await m.evaluate(d => { localStorage.clear(); for (const [k, v] of Object.entries(JSON.parse(d))) localStorage.setItem(k, v); }, at); await B.reabre(m); B.passa(11 * MIN); await regista(a); const u = B.V; await tudo([a, m, a]); await tudo([a, m, a]); await tudo([a, m, a]); ok('e passa a confirmar', await ate(a, m) >= u, await cartao(a)); ok('sem erros nem registos a menos', !m.errs.length && L.dif(sem(await B.vivos(a)), sem(await B.vivos(m))).nada, [m.errs, L.dif(sem(await B.vivos(a)), sem(await B.vivos(m)))]); await fecha([n, m, ...F]);
  },
  // as versões 104 a 107 verdadeiras: nenhum ecrã, lista, contagem ou mensagem muda por causa da confirmação
  async velhas() {
    const ecras = p => B.no(p, async () => {
      const o = {}, le = k => { o[k] = [document.querySelector('#hdr'), document.querySelector('#view'), document.body.classList.contains('open') ? document.querySelector('#sheet') : null].filter(Boolean).map(e => e.innerText).join('\n'); };
      const vai = (k, f) => { try { f(); le(k); } catch (e) { o[k] = 'ERRO ' + e.message; } if (document.body.classList.contains('open')) closeSheet(); };
      for (const t of ['home', 'hist', 'health', 'more', 'assist', 'chart']) vai(t, () => { tab = t; sub = ''; msub = ''; asub = ''; render(true); });
      for (const s of ['day', 'week', 'list', 'all']) vai('hist ' + s, () => { tab = 'hist'; hsub = s; render(true); });
      for (const s of ['growth', 'miles', 'appts', 'stash', 'help', 'q', 'visit']) vai('saúde ' + s, () => { tab = 'health'; sub = s; render(true); });
      for (const s of ['all', 'family', 'baby', 'phone', 'remind', 'lang', 'mods', 'data', 'help']) vai('mais ' + s, () => { tab = 'more'; msub = s; render(true); });
      vai('recuperar', () => A.svopen()); await new Promise(k => setTimeout(k, 250)); A.svopen(); await new Promise(k => setTimeout(k, 250)); le('recuperar'); closeSheet();
      vai('resumo', () => A.summary({ v: 'day' })); vai('dia', () => { tab = 'home'; render(true); }); o.csv = csv(); vai('lixo', () => svTrash()); LS.set('bk', { ...bkState(), at: Date.now() - 48 * 36e5 }); o.semana = summaryText('week'); o.copia = String(bkChanged()); o.apagados = String(typeof svDel === 'function' ? svDel().length : 0); o.perguntas = String(list('q').length); try { o.relatorio = JSON.stringify(buildReport()).slice(0, 5000); } catch (e) { } return o;
    });
    for (const v of (process.env.V || '104,105,106,107').split(',').map(Number)) {
      await verdadeira(v); const { sv, a, b, F } = await familia([nova, v]), m = `a ${v} verdadeira`; B.passa(20 * MIN); await regista(b); await B.sync(b); await regista(a); await tudo([a, b, a]); await tudo([a, b]);
      const N = (await L.mem(b)).filter(r => /^rc-/.test(r.id)); ok(`${m}: recebe a confirmação e guarda-a sem perder campos`, N.length === 1 && N[0].x === 1 && N[0].em > 0 && N[0].u < 100, N);
      const com = await ecras(b); await B.no(b, () => { for (const k of [...recs.keys()]) if (/^rc-/.test(k)) recs.delete(k); cache = {}; }); const sem = await ecras(b), dif = Object.keys(com).filter(k => com[k] !== sem[k]); ok(`${m}: ${Object.keys(com).length} ecrãs, listas e contagens iguais com e sem ela`, !dif.length && Object.keys(com).length > 25 && !/rc-/.test(J(com)), dif.map(k => [k, com[k].slice(0, 200), sem[k].slice(0, 200)])); ok(`${m}: nada na lista de apagados`, com.apagados === '0', com.apagados);
      await B.reabre(b); const s0 = sv.seq; await B.sync(b); await B.sync(b); ok(`${m}: não a reenvia`, sv.seq === s0, [s0, sv.seq]);
      const av = await b.evaluate(() => document.querySelector('#toast').innerText); ok(`${m}: nenhuma mensagem sobre registos por ler`, !/não conseguiu ler/.test(av), av);
      let c = await cartao(a); ok(`${m}: antes de haver prova, «ainda não confirmado»`, c.length === 2 && /Ainda não confirmado/.test(c[1]) && !/antiga/.test(c[1]), c);
      await B.no(b, () => { me = 'Pai'; LS.set('me', 'Pai'); }); await regista(b); await B.sync(b); await B.sync(a); ok(`${m}: um só registo ainda não prova nada`, !/antiga/.test((await cartao(a)).join())); for (let k = 0; k < 6; k++) { B.passa(6 * MIN); await regista(b); await B.sync(b); await B.sync(a); } c = await cartao(a); ok(`${m}: depois de vários registos do Pai sem marca da 108, «Versão antiga da app», sem erro`, /Telemóvel do Pai Versão antiga da app: não envia confirmação/.test(c.join()) && !/Recebeu/.test(c.join()), c); ok(`${m}: sem erros na página`, !b.errs.length && !a.errs.length, [a.errs, b.errs]); await fecha(F);
    }
    // entre duas 108 nunca aparece «versão antiga», mesmo com registos em nome de outra pessoa ou corrigidos pelo outro
    const { a, b, F } = await familia(2); await B.no(b, () => { me = 'Pai'; LS.set('me', 'Pai'); }); B.passa(20 * MIN); const i = await regista(b); await B.sync(b); await B.sync(a); for (let k = 0; k < 12; k++) { B.passa(3 * MIN); await regista(b); await B.sync(b); await B.sync(a); } ok('duas 108: os registos do Pai não o dão como versão antiga', !/antiga/.test((await cartao(a)).join()), await cartao(a)); await B.no(a, i => put({ ...recs.get(i), note: 'x' }, true), i); await regista(a, { by: 'Pai' }); await tudo([a, b, a]); ok('nem um registo dele corrigido, ou feito em nome dele', !/antiga/.test((await cartao(a)).concat(await cartao(b)).join())); await fecha(F);
  },
  // As marcas ligadas, como vão para os telemóveis: dois na 108, e a mesma família com uma 104 e uma 105 verdadeiras. Cada registo feito, mudado
  // ou apagado aqui é seguido até ao fim: nada se perde, nada se repete, nada apagado volta, nada aparece apagado sem ninguém o apagar.
  // E em cada telemóvel, tudo o que se vê é igual com e sem as marcas: histórico, gráficos, PDF, exportações e «Apagados recentemente».
  async mistura() {
    const mostra = p => B.no(p, async () => {
      const o = {}, le = k => { const S = document.body.classList.contains('open') ? document.querySelector('#sheet').innerHTML : ''; o[k] = document.querySelector('#hdr').innerHTML + document.querySelector('#view').innerHTML + S; if (S) closeSheet(); };
      for (const t of ['home', 'health']) { tab = t; sub = ''; render(true); le(t); } for (const h of ['day', 'clock', 'week']) { tab = 'hist'; hsub = h; render(true); le('Diário ' + h); }
      for (const v of ['day', 'week']) { A.summary({ v }); le('resumo ' + v); o['texto ' + v] = summaryText(v); const r = buildReport(v); o['PDF ' + v] = typeof r === 'string' ? r : Array.from(r).join(); } svTrash(); le('Apagados recentemente'); o.csv = csv(); o.apagados = JSON.stringify(typeof svDel === 'function' ? svDel() : []); o.perguntas = String(list('q').length); return o;
    });
    for (const VS of [[108, 108], [108, 108, 104, 105]]) for (const sem of (process.env.SEM || '1,2').split(',').map(Number)) {
      for (const v of VS) if (v !== 108) await verdadeira(v); const { sv, F } = await familia(VS), m = `${VS.join(' + ')}, semente ${sem}`, criados = new Map(), apag = new Map(); await B.no(F[1], () => { me = 'Pai'; LS.set('me', 'Pai'); }); let s = sem * 104729, ops = 0; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      for (const r of await B.vivos(F[0])) if (!/^rc-/.test(r.id) && r.id !== 'settings') r.x ? apag.set(r.id, 1) : criados.set(r.id, null);
      sv.down = () => { const x = rnd(); return x < .05 ? 'pedido' : x < .1 ? 'resposta' : null; };
      for (let k = 0; k < 140; k++) {
        const p = F[Math.floor(rnd() * F.length)], x = rnd(); B.passa(1000 + Math.floor(rnd() * 5 * MIN)); if (x < .04) await B.reabre(p);
        else if (x < .3) { const q = rnd(), id = await regista(p, q < .4 ? { by: p === F[1] ? 'Pai' : 'Mãe' } : q < .7 ? { k: 'feed', m: 'bottle', ml: 60 + k, milk: 'formula' } : q < .85 ? { k: 'temp', c: 37.1 } : { k: 'med', name: 'Paracetamol', dose: '2,5 ml' }); criados.set(id, null); ops++; }
        else if (x < .5) { const r = await B.no(p, ([z, k]) => { const L = [...recs.values()].filter(r => !r.x && r.ts && r.u > 0); if (!L.length) return null; const r = L[Math.floor(z * L.length)], ap = z * 1000 % 1 < .4; put(ap ? { ...r, x: 1 } : { ...r, note: 'mudado ' + k }, true); return [r.id, ap, 'mudado ' + k]; }, [rnd(), k]); if (r) { ops++; if (r[1]) apag.set(r[0], 1); else { apag.delete(r[0]); criados.set(r[0], r[2]); } } }
        else await B.sync(p);
      }
      sv.down = null; for (let k = 0; k < 4; k++) await tudo(F); const parou = await B.assenta(sv, F), M = await Promise.all(F.map(p => B.vivos(p))), D = await Promise.all(F.map(async p => (await disco(p)).filter(r => r.u > 0))), S = [...sv.recs.values()], id = L => L.map(r => r.id), rc = L => id(L).filter(i => /^rc-/.test(i)).sort().join();
      ok(`${m}: marcas ligadas, uma por cada 108 e nenhuma das antigas (${ops} mudanças)`, rc(M[0]).split(',').length === 2 && [...M, ...D].every(L => rc(L) === rc(M[0])) && rc(S) === rc(M[0]) && ops > 40, [M.map(rc), rc(S)]);
      ok(`${m}: memória, disco e servidor iguais em todos, com as marcas, e os envios param`, parou && [...M, ...D].every(L => LB.dif(M[0], L).nada) && S.length === M[0].length && S.every(x => M[0].some(r => r.id === x.id && r.u === x.u)), { parou, n: [...M, ...D].map(L => L.length), servidor: S.length });
      for (const [i, p] of F.entries()) { const T = new Map(M[i].map(r => [r.id, r])), q = `${m}, ${p.nome} na ${p.v}`;
        const perdidos = [...criados.keys()].filter(i => !T.has(i)), valor = [...criados].filter(([i, n]) => n && !apag.has(i) && T.get(i).note !== n), voltou = [...apag.keys()].filter(i => !T.get(i) || !T.get(i).x), sozinho = [...T.values()].filter(r => r.x && !apag.has(r.id) && !/^rc-/.test(r.id)), dobro = D[i].length - new Set(id(D[i])).size, estranhos = id(M[i]).filter(i => !criados.has(i) && !apag.has(i) && i !== 'settings' && !/^rc-/.test(i));
        ok(`${q}: nada se perde, repete, volta ou aparece apagado sozinho (${criados.size} registos, ${apag.size} apagados)`, !perdidos.length && !valor.length && !voltou.length && !sozinho.length && !dobro && !estranhos.length && apag.size > 5, { perdidos, valor, voltou, sozinho, dobro, estranhos });
        await mostra(p); /* (o que aparece pela primeira vez traz a animação de entrada: a comparação é entre duas vezes em que já foi visto) */ const com = await mostra(p); await B.no(p, () => { for (const k of [...recs.keys()]) if (/^rc-/.test(k)) recs.delete(k); cache = {}; }); const semM = await mostra(p), dif = Object.keys(com).filter(k => com[k] !== semM[k]); ok(`${q}: histórico, gráficos, PDF, exportação e apagados iguais com e sem as marcas (${Object.keys(com).length} vistas)`, !dif.length && !/rc-/.test(J(com).replace(/src-|orc-/g, '')) && com['PDF week'].length > 2000 && com['Diário week'].length > 2000 && com.apagados.length > 20, [dif, com['PDF week'].length, com.apagados.length]); ok(`${q}: sem erros na página`, !p.errs.length, p.errs); }
      await fecha(F);
    }
  },
  // ao acaso: três telemóveis, registos, correções, apagados, redes que falham, relógios que saltam, app fechada a meio
  async acaso() {
    for (const sem of (process.env.SEM || '1,2,3,4').split(',').map(Number)) {
      let s = sem * 7919; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, de = L => L[Math.floor(rnd() * L.length)]; const { sv, F } = await familia(3), feito = F.map(() => []); let mau = null, viu = 0, n = 0;
      sv.down = () => { const x = rnd(); return x < .06 ? 'pedido' : x < .12 ? 'resposta' : null; };
      for (let k = 0; k < 160 && !mau; k++) {
        const i = Math.floor(rnd() * 3), p = F[i], x = rnd(); B.passa(Math.floor(rnd() * 6 * MIN));
        if (x < .04) p.skew += Math.round((rnd() - .5) * 4 * H); else if (x < .07) await B.reabre(p); else if (x < .42) { const id = await regista(p, { by: de(['Pai', 'Mãe']) }); feito[i].push([id, (await get(p, id)).u, B.V + p.skew]); }
        else if (x < .55) { const r = await B.no(p, z => { const L = [...recs.values()].filter(r => r.k === 'nappy' && !r.x); if (!L.length) return null; const r = L[Math.floor(z * L.length)], q = put(z < .3 ? { ...r, x: 1 } : { ...r, note: 'n' + z }, true); return [q.id, q.u]; }, rnd()); if (r) feito[i].push([...r, B.V + p.skew]); }
        else await B.sync(p);
        // a prova: tudo o que este telemóvel mudou até à hora que mostra está mesmo no outro
        const d = await Promise.all(F.map(q => eu(q))); for (let j = 0; j < 3; j++) { const A8 = await eu(F[j], 1); for (const [m, h] of A8.ate) { const q = F[d.findIndex(z => z.d === m)]; if (!q || !h) continue; n++; const falta = feito[j].filter(f => f[1] <= h || f[2] <= h && f[1] <= h); if (falta.length) viu++; const T = await q.evaluate(L => L.filter(([id, u]) => !(recs.get(id) && recs.get(id).u >= u)), falta); const D2 = T; if (D2.length) { mau = { passo: k, quem: F[j].nome, outro: q.nome, ate: h, falta: D2 }; break; } } if (mau) break; }
      }
      ok(`semente ${sem}: em ${n} leituras do cartão (${viu} com registos), nunca diz que recebeu o que não recebeu`, !mau && viu > 20, mau); sv.down = null; for (let k = 0; k < 5; k++) await tudo(F, 200); for (const p of F) { const E = await eu(p, 1), u = Math.max(0, ...feito[F.indexOf(p)].map(f => f[1])); ok(`semente ${sem}: no fim, com rede, os outros dois confirmaram tudo ao ${p.nome}`, E.ate.filter(x => x[1]).length >= 2 && !p.errs.length, [E, u, p.errs]); } await fecha(F);
    }
  }
};
L.corre(cenas, async () => ({ b: (B = new L.Banco(await L.chromium.launch())).b }));
