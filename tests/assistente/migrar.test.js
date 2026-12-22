'use strict';
/* Parte B (versão 103): a sincronização antiga por GitHub.
   1. Quem não a usa já não a consegue ligar (formulários, códigos AF1 e AV1, ações).
   2. Quem a tem ligada vê o aviso «sem cifra» (no cartão e em Hoje) e o botão «Passar para a família cifrada».
   3. A migração: lê o repositório uma última vez, cria a família, envia tudo cifrado, confirma no servidor e só
      então desliga o GitHub. Contagens antes e depois, nada duplicado, nada perdido; qualquer falha deixa tudo como estava.
   O GitHub e o servidor são imitados aqui, em memória (page.route): nada sai deste computador.
   Dados de exemplo fixos (sem acaso): 400 registos no repositório (o que «o outro telemóvel» já enviou) e 350 no
   telemóvel, 200 dos quais comuns (uns mais recentes no telemóvel, outros no repositório, outros iguais), com apagados.
   Uso: node tests/assistente/migrar.test.js [url] */
const { chromium } = require('playwright');
const crypto = require('crypto');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const TOKEN = 'tok-SEGREDO-de-exemplo', REPO = 'pessoa/dados-bebe';
const ALL = ['fam_create', 'rec_pull', 'rec_push', 'fam_delete', 'vault_put', 'vault_get', 'vault_del', 'gvault_put', 'gvault_get', 'gvault_del', 'gaccount_del', 'share_put', 'share_get', 'share_del'];

// ---------- sample data ----------
const BASE = Date.UTC(2026, 11, 10, 12), H = 36e5, U0 = Date.UTC(2026, 11, 11);
const rid = i => (BASE - i * 2 * H).toString(36).padStart(9, '0') + 'x' + String(i).padStart(3, '0');
const bucket = r => { if (r.k === 'settings') return 'core'; const d = new Date(parseInt(r.id.slice(0, 9), 36)); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const rec = (i, u, extra) => ({ id: rid(i), k: i % 3 === 0 ? 'nappy' : i % 3 === 1 ? 'feed' : 'sleep', ts: BASE - i * 2 * H, ...(i % 3 === 0 ? { w: 1 } : i % 3 === 1 ? { m: 'bottle', ml: 60 + i % 90 } : { e: BASE - i * 2 * H + H }), by: 'Pai', u, ...extra });
function sample() {
  const repo = new Map(), phone = new Map();
  // 0..399 are in the repository; 0..199 are also on the phone
  for (let i = 0; i < 400; i++) repo.set(rid(i), rec(i, U0 + i, i >= 390 ? { x: 1 } : {})); // 10 deleted ones in the repository only
  for (let i = 0; i < 200; i++) {
    if (i < 60) phone.set(rid(i), rec(i, U0 + i + 5000, { note: 'mudado no telemóvel' }));      // newer on the phone
    else if (i < 120) { phone.set(rid(i), rec(i, U0 + i - 5000)); repo.set(rid(i), rec(i, U0 + i, { note: 'mudado no outro telemóvel' })); } // newer in the repository
    else phone.set(rid(i), rec(i, U0 + i));                                                     // the same
  }
  for (let i = 50; i < 55; i++) phone.set(rid(i), rec(i, U0 + i + 5000, { x: 1 }));            // deleted on the phone, still alive in the repository
  for (let i = 400; i < 550; i++) phone.set(rid(i), rec(i, U0 + i, i >= 545 ? { x: 1 } : {})); // 150 only on the phone (never sent)
  repo.set('settings', { id: 'settings', k: 'settings', name: 'Nome antigo', dob: '2026-09-01', u: U0 - 9000 });
  phone.set('settings', { id: 'settings', k: 'settings', name: 'Clara', dob: '2026-09-01', u: U0 + 9000 });
  const union = new Map(repo); for (const [id, r] of phone) if (!union.has(id) || r.u > union.get(id).u) union.set(id, r);
  return { repo, phone, union };
}
const byBucket = m => { const o = {}; for (const r of m.values()) (o[bucket(r)] = o[bucket(r)] || []).push(r); return o; };
const alive = m => [...m.values()].filter(r => r.ts && !r.x).length;

// ---------- the imitated GitHub and server ----------
function world(repoRecs) {
  const w = { gh: 'up', ghCalls: 0, ghPuts: 0, files: new Map(), shaN: 0, fams: new Map(), seq: 0, calls: [], pushed: [], knob: {} };
  if (repoRecs) for (const [b, arr] of Object.entries(byBucket(repoRecs))) w.files.set(b, { sha: 's' + (++w.shaN), txt: '[\n' + arr.map(r => JSON.stringify(r)).join(',\n') + '\n]\n' });
  return w;
}
async function routes(ctx, w) {
  await ctx.route(/api\.github\.com\//, async r => {
    w.ghCalls++; const q = r.request(), m = /\/repos\/[^/]+\/[^/]+(.*)$/.exec(new URL(q.url()).pathname) || [], path = m[1] || '';
    const json = (st, body) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(body) });
    if (!/Bearer tok-SEGREDO-de-exemplo$/.test(q.headers().authorization || '')) return json(401, { message: 'Bad credentials' });
    if (w.gh === 'down') return json(500, { message: 'down' }); if (w.gh === '401') return json(401, { message: 'Bad credentials' });
    if (path === '') return json(200, { private: true, permissions: { push: true } });
    if (path === '/contents/data') return w.files.size ? json(200, [...w.files].map(([b, f]) => ({ name: b + '.json', sha: f.sha }))) : json(404, {});
    const f = /^\/contents\/data\/([\w-]+)\.json$/.exec(path);
    if (f && q.method() === 'GET') { const fl = w.files.get(f[1]); return fl ? json(200, { sha: fl.sha, content: Buffer.from(fl.txt).toString('base64') }) : json(404, {}); }
    if (f && q.method() === 'PUT') { w.ghPuts++; const body = JSON.parse(q.postData()), fl = w.files.get(f[1]); if (fl && body.sha !== fl.sha) return json(409, {}); const sha = 's' + (++w.shaN); w.files.set(f[1], { sha, txt: Buffer.from(body.content, 'base64').toString() }); return json(200, { content: { sha } }); }
    if (/^\/contents\/passou-/.test(path)) { const M = w.mark; // the note that one phone already moved
      if (q.method() === 'GET') return M ? json(200, { sha: M.sha, content: M.c }) : json(404, {});
      if (q.method() === 'PUT') { if (M) return json(422, {}); w.mark = { sha: 'm' + (++w.shaN), c: JSON.parse(q.postData()).content }; return json(201, { content: { sha: w.mark.sha } }); }
      if (M && JSON.parse(q.postData()).sha === M.sha) { w.mark = null; return json(200, {}); } return json(409, {}); }
    if (/^\/contents\/backups/.test(path)) return q.method() === 'PUT' ? (w.ghPuts++, json(201, { content: { sha: 'b' } })) : json(404, {});
    return json(404, {});
  });
  await ctx.route(/supabase\.co\//, async r => {
    const fn = (r.request().url().match(/rpc\/(\w+)/) || [])[1] || '?'; let a = {}; try { a = JSON.parse(r.request().postData() || '{}'); } catch (e) { }
    w.calls.push(fn);
    if (w.knob.hold) await w.knob.hold(fn);
    const json = (st, body) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(body) });
    if (fn === 'schema_version') return json(200, { v: 2, fns: ALL, denied: [] });
    if (fn === 'fam_create') { if (w.knob.create500) return json(500, { message: 'boom' }); if (w.fams.has(a.p_fam)) return json(400, { message: 'exists' }); w.fams.set(a.p_fam, { wk: a.p_wkey, rows: new Map() }); return json(200, null); }
    const fam = w.fams.get(a.p_fam);
    if (fn === 'rec_pull') { if (!fam) return json(200, []); return json(200, [...fam.rows.values()].filter(x => x.seq > (a.p_since || 0)).sort((x, y) => x.seq - y.seq).slice(0, 500)); }
    if (fn === 'rec_push') {
      if (!fam || fam.wk !== a.p_wkey) return json(400, { message: 'forbidden' });
      if (a.p_rows.length > 200) return json(400, { message: 'too_many' });
      const nth = w.calls.filter(c => c === 'rec_push').length;
      if (w.knob.pushFailAt && nth >= w.knob.pushFailAt) return json(500, { message: 'boom' });
      let rows = a.p_rows; if (w.knob.dropOne && nth === 2) rows = rows.slice(1); // the server "loses" one record without saying so
      for (const x of rows) { w.pushed.push(x.id); const o = fam.rows.get(x.id); if (!o || x.u > o.u) fam.rows.set(x.id, { id: x.id, u: x.u, d: x.d, seq: ++w.seq }); }
      return json(200, w.seq);
    }
    if (fn === 'fam_delete') { if (!fam || fam.wk !== a.p_wkey) return json(400, { message: 'forbidden' }); w.fams.delete(a.p_fam); return json(200, null); }
    return json(200, null);
  });
}
async function phone(b, w, o = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: o.lang || 'pt-PT', timezoneId: 'Europe/Lisbon' });
  await routes(ctx, w);
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(o => {
    if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1');
    const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v));
    set('me', 'Pai'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(o.lang || 'pt'));
    if (o.sync) set('sync', o.sync); if (o.viewer) { set('viewer', true); set('me', 'Visita'); }
    if (o.recs) { set('buckets', Object.keys(o.recs)); for (const b in o.recs) set('b:' + b, o.recs[b]); set('dirty', Object.keys(o.recs)); }
  }, { lang: o.lang, sync: o.gh === false ? null : { repo: REPO, token: TOKEN }, viewer: o.viewer, recs: o.recs ? byBucket(o.recs) : null });
  await p.goto(url + (o.hash || '')); await p.waitForTimeout(700);
  return p;
}
const family = p => p.evaluate(() => { tab = 'more'; msub = 'family'; render(true); return document.querySelector('#app, main, body').innerHTML; });
const st = p => p.evaluate(() => ({ sync: JSON.parse(localStorage.getItem('bt:sync')), n: [...recs.values()].filter(r => r.u > 0).length, alive: [...recs.values()].filter(r => r.ts && !r.x).length, ids: [...recs.values()].filter(r => r.u > 0).map(r => r.id + ':' + r.u).sort().join(','), ls: JSON.stringify(Object.entries(localStorage)), toast: document.querySelector('#toast').textContent, sheet: document.body.classList.contains('open') ? document.querySelector('#sheet').textContent : '' }));
const waitFor = async (p, sel, ms = 20000) => { try { await p.waitForSelector(sel, { timeout: ms }); return true; } catch (e) { return false; } };
const idle = async p => { for (let i = 0; i < 100; i++) { if (!await p.evaluate(() => syncSt.busy)) return; await p.waitForTimeout(100); } };
const sig = m => [...m.values()].filter(r => r.u > 0).map(r => r.id + ':' + r.u).sort().join(',');
const af1 = 'AF1.' + Buffer.from(JSON.stringify({ repo: REPO, token: TOKEN })).toString('base64'), av1 = 'AV1.' + Buffer.from(JSON.stringify({ repo: REPO, token: TOKEN })).toString('base64');

(async () => {
  const b = await chromium.launch();
  const D = sample(), N = [...D.union.values()].filter(r => r.u > 0).length;
  ok(N === 551 && D.repo.size === 401 && D.phone.size === 351, `(dados de exemplo) 401 no repositório, 351 no telemóvel, 551 na união: ${D.repo.size}, ${D.phone.size}, ${N}`);

  // ---------- A. who does not use it can no longer connect it ----------
  {
    const w = world(D.repo), p = await phone(b, w, { gh: false });
    const h = await family(p);
    ok(!/sy-repo|sy-token|data-a="connect"|data-a="copycode"|view-token|data-a="viewcode"/.test(h), 'A: Família e partilha sem formulário nem botões para ligar um repositório');
    ok(!/GitHub/.test(h.replace(/<details[^>]*>\s*<summary[^>]*>Apagar acessos[\s\S]*?<\/details>/, '')), 'A: quem não usa não vê a palavra GitHub no cartão da sincronização');
    ok(/data-a="famask"/.test(h), 'A: a família cifrada continua lá (Criar família)');
    ok(await p.evaluate(() => typeof tryConnect === 'undefined' && !A.connect && !A.copycode && !A.viewcode), 'A: a função e as ações de ligar já não existem na app');
    await p.fill('#sy-code', af1); await p.click('[data-a="usecode"]'); await p.waitForTimeout(500);
    let s = await st(p);
    ok(/já não pode ser ligada/.test(s.toast) && s.sync === null, 'A: um código AF1 (do outro telemóvel) já não liga: ' + s.toast);
    await p.evaluate(() => A.viewer()); await p.fill('#view-code', av1); await p.click('[data-a="viewjoin"]'); await p.waitForTimeout(500);
    s = await st(p);
    ok(/já não pode ser ligada/.test(s.toast) && s.sync === null && !/"bt:viewer","true"/.test(s.ls), 'A: um código AV1 (só ver) já não liga: ' + s.toast);
    ok(w.ghCalls === 0, 'A: nenhum pedido ao GitHub: ' + w.ghCalls);
    ok(!s.ls.includes(TOKEN), 'A: o token do código não ficou guardado');
    ok(await p.evaluate(() => !alerts().some(a => a.id === 'ghplain')), 'A: sem aviso em Hoje para quem não usa');
    ok(p.errs.length === 0, 'A: sem erros na página: ' + p.errs.join(' | '));
    await p.context().close();
  }

  // ---------- B. connected: the warning and the migration ----------
  let invite = '', w1, p1;
  {
    const w = w1 = world(D.repo); w.gh = 'down'; // the phone has not managed to sync yet: what is only in the repository is not on the phone
    const p = p1 = await phone(b, w, { recs: D.phone });
    await idle(p);
    const h = await family(p), s0 = await st(p);
    ok(s0.n === 351 && s0.ids === sig(D.phone), `B: antes: 351 registos no telemóvel: ${s0.n}`);
    ok(/id="gh-warn"/.test(h) && /sem cifra/.test(h) && /data-a="ghmove"[^>]*>Passar para a família cifrada</.test(h), 'B: o cartão tem o aviso «sem cifra» e o botão «Passar para a família cifrada»');
    ok(!/data-a="copycode"|AF1|view-token/.test(h), 'B: já não dá códigos para ligar outro telemóvel ao GitHub');
    await p.evaluate(() => { tab = 'home'; msub = ''; render(true); });
    ok(await p.evaluate(() => { const a = [...document.querySelectorAll('.alert')].find(x => /sem cifra/.test(x.textContent)); return !!a && !!a.querySelector('[data-a="ghmove"]'); }), 'B: Hoje mostra o aviso «sem cifra» com o botão');
    w.gh = 'up'; const gh0 = w.ghPuts;
    await p.click('.alert [data-a="ghmove"]'); await p.waitForTimeout(300);
    ok(/351 registos/.test((await st(p)).sheet) && /Se alguma coisa falhar, fica tudo como está/.test((await st(p)).sheet), 'B: a folha diz quantos registos tem o telemóvel e o que vai acontecer');
    await p.click('#sheet [data-a="ghmovego"]');
    ok(await waitFor(p, '#ghm-done'), 'B: a migração chegou ao fim');
    await idle(p);
    const s1 = await st(p), fam = [...w.fams.values()][0];
    ok(/551 registos enviados cifrados e confirmados/.test(s1.sheet), 'B: a folha diz 551 registos enviados e confirmados: ' + s1.sheet.slice(0, 160));
    ok(w.fams.size === 1 && fam.rows.size === N, `B: no servidor: ${fam ? fam.rows.size : '?'} registos (esperados ${N})`);
    ok(s1.n === N && s1.ids === sig(D.union), `B: no telemóvel: ${s1.n} registos, os mesmos da união (antes 351 no telemóvel e 401 no repositório, 201 comuns)`);
    ok(s1.alive === alive(D.union), `B: registos visíveis (não apagados): ${s1.alive}, esperados ${alive(D.union)}`);
    ok(new Set(w.pushed).size === w.pushed.length && w.pushed.length === N, `B: nada enviado duas vezes: ${w.pushed.length} envios para ${new Set(w.pushed).size} registos`);
    // every row on the server opens with the family key and is the record the phone has
    const cmp = await p.evaluate(async rows => { let bad = 0; for (const x of rows) { const r = await cloudDec(x.d); if (JSON.stringify(r) !== JSON.stringify(recs.get(x.id))) bad++; } return bad; }, [...fam.rows.values()]);
    ok(cmp === 0, 'B: cada registo do servidor abre com a chave da família e é igual ao do telemóvel (diferentes: ' + cmp + ')');
    ok([...fam.rows.values()].every(x => !/Clara|nappy|bottle|mudado/.test(x.d)), 'B: no servidor não há nada às claras');
    const pick = await p.evaluate(ids => ids.map(i => recs.get(i)), [rid(0), rid(100), rid(52), rid(395), rid(547), rid(300), rid(450), 'settings']);
    ok(pick[0].note === 'mudado no telemóvel' && pick[1].note === 'mudado no outro telemóvel', 'B: em cada registo comum ganhou o mais recente (telemóvel ou repositório)');
    ok(pick[2].x === 1 && pick[3].x === 1 && pick[4].x === 1, 'B: os apagados continuam apagados (não voltam)');
    ok(pick[5] && !pick[5].x && pick[6] && !pick[6].x, 'B: o que só estava no repositório e o que só estava no telemóvel estão lá');
    ok(pick[7].name === 'Clara', 'B: o nome do bebé é o mais recente: ' + pick[7].name);
    ok(s1.sync && s1.sync.cloud === 1 && !s1.sync.token && !s1.ls.includes(TOKEN), 'B: o GitHub foi desligado e o token já não está no telemóvel');
    ok(w.ghPuts === gh0, 'B: a migração não enviou mais nada às claras para o GitHub: ' + (w.ghPuts - gh0));
    const h2 = await family(p);
    ok(/id="gh-was"/.test(h2) && h2.includes(REPO) && /Delete this repository/.test(h2), 'B: a app lembra que o repositório antigo continua no GitHub e como o apagar');
    ok(!/id="gh-warn"/.test(h2) && /<b>Ligado à família<\/b>/.test(h2), 'B: o cartão passa a ser o da família');
    ok(await p.evaluate(() => !alerts().some(a => a.id === 'ghplain')), 'B: o aviso de Hoje desaparece');
    // afterwards: a new record goes to the family only; nothing is sent again
    const ghAfter = w.ghCalls, pushedAfter = w.pushed.length;
    await p.evaluate(() => { document.body.classList.remove('open'); put({ id: newId(), k: 'nappy', ts: Date.now(), w: 1 }, true); }); await p.evaluate(() => syncNow(true)); await idle(p); await p.waitForTimeout(300); await idle(p);
    ok(fam.rows.size === N + 1 && w.pushed.length === pushedAfter + 1, `B: um registo novo: servidor com ${fam.rows.size}, enviados ${w.pushed.length - pushedAfter} (só o novo)`);
    await p.reload(); await p.waitForTimeout(900); await idle(p);
    const s2 = await st(p);
    ok(s2.n === N + 1 && s2.sync.cloud === 1 && w.pushed.length === pushedAfter + 1, 'B: depois de reabrir a app: os mesmos registos, na família, sem reenviar nada');
    ok(w.ghCalls === ghAfter, 'B: depois da migração, nem um pedido ao GitHub: ' + (w.ghCalls - ghAfter));
    await family(p); await p.click('[data-a="ghwasok"]'); await p.waitForTimeout(200);
    ok(!/id="gh-was"/.test(await family(p)), 'B: «Já apaguei» tira o lembrete');
    invite = await p.evaluate(() => 'AF2.' + syncCfg.sec);
    ok(p.errs.length === 0, 'B: sem erros na página: ' + p.errs.join(' | '));
  }

  // ---------- C. the other phones, still on GitHub, join the new family with an invite ----------
  {
    const mine = new Map([...D.repo].filter(([id], i) => i < 100)); for (let i = 600; i < 603; i++) mine.set(rid(i), rec(i, U0 + i));
    const p = await phone(b, w1, { recs: mine }); await idle(p);
    const h = await family(p), fam = [...w1.fams.values()][0], before = fam.rows.size;
    ok(/id="gh-warn"/.test(h) && /id="sy-code"/.test(h), 'C: o segundo telemóvel (ainda no GitHub) vê o aviso e pode colar um convite da família');
    await p.fill('#sy-code', invite); await p.click('[data-a="usecode"]'); await p.waitForTimeout(600);
    ok(/Entrar nesta família\?/.test((await st(p)).sheet) && /id="join-warn"|Este telemóvel já tem dados de um bebé/.test((await st(p)).sheet), 'C: pergunta antes de partilhar os registos que já tem (o aviso de entrar numa família da versão 102)');
    await p.click('#sheet [data-a="joinok"]'); await p.waitForTimeout(1500); await idle(p); await p.waitForTimeout(500); await idle(p);
    const s = await st(p);
    ok(s.sync && s.sync.cloud === 1 && !s.ls.includes(TOKEN), 'C: o segundo telemóvel passou para a família e esqueceu o token');
    ok(fam.rows.size === before + 3, `C: o servidor ganhou só os 3 registos novos deste telemóvel: ${before} → ${fam.rows.size}`);
    ok(s.n === before + 3 && s.alive === alive(D.union) + 1 + 3, `C: o segundo telemóvel tem tudo, sem nenhum registo a dobrar: ${s.n} (esperados ${before + 3}), visíveis ${s.alive} (esperados ${alive(D.union) + 4})`);
    await p1.evaluate(() => syncNow(true)); await idle(p1); await p1.waitForTimeout(300); await idle(p1);
    const a = await st(p1);
    ok(a.n === before + 3 && a.ids === s.ids, `C: os dois telemóveis ficam com os mesmos registos: ${a.n} e ${s.n}`);
    ok(p.errs.length === 0 && p1.errs.length === 0, 'C: sem erros na página: ' + p.errs.concat(p1.errs).join(' | '));
    await p.context().close();
    // by link (QR code): before version 103 a phone on GitHub was told "already in a family"
    const p3 = await phone(b, w1, { recs: new Map([...D.repo].filter(([id], i) => i < 20)), hash: '#j=' + invite }); await p3.waitForTimeout(500);
    ok(/Entrar nesta família/.test((await st(p3)).sheet), 'C: o convite por ligação (QR) abre num telemóvel que ainda está no GitHub');
    await p3.context().close(); await p1.context().close();
  }

  // ---------- D. failures: everything stays as it was ----------
  const small = () => { const m = new Map([...D.phone].filter(([id], i) => i < 120)); m.set('settings', D.phone.get('settings')); return m; };
  const smallRepo = () => { const m = new Map([...D.repo].filter(([id], i) => i < 150)); m.set('settings', D.repo.get('settings')); return m; };
  const start = async (knob, gh) => { const w = world(smallRepo()); Object.assign(w.knob, knob); if (gh) w.gh = gh; const p = await phone(b, w, { recs: small() }); await idle(p); await p.evaluate(() => A.ghmove()); await p.waitForTimeout(200); const s0 = await st(p); await p.click('#sheet [data-a="ghmovego"]'); return { w, p, s0 }; };
  const want = (() => { const u = new Map(smallRepo()); for (const [id, r] of small()) if (!u.has(id) || r.u > u.get(id).u) u.set(id, r); return u; })();
  {
    // the server fails in the middle of the upload
    const { w, p } = await start({ pushFailAt: 3 });
    ok(await waitFor(p, '#sheet .alert.red'), 'D1: envio a falhar a meio: a folha diz que não foi possível');
    await idle(p); const s = await st(p);
    ok(/Nada foi mudado: este telemóvel continua ligado ao GitHub/.test(s.sheet), 'D1: diz que nada foi mudado: ' + s.sheet.slice(0, 140));
    ok(s.sync && s.sync.repo === REPO && s.sync.token === TOKEN && !s.sync.cloud, 'D1: continua ligado ao GitHub');
    ok(w.fams.size === 0 && w.calls.includes('fam_delete'), 'D1: a família a meio foi apagada do servidor (não ficam restos)');
    ok(s.ids === sig(want), 'D1: os registos do telemóvel são os da última leitura do repositório, nenhum a menos');
    w.knob.pushFailAt = 0; await p.click('#sheet [data-a="ghmovego"]');
    ok(await waitFor(p, '#ghm-done'), 'D1: «Tentar de novo», já com o servidor bom, chega ao fim');
    const fam = [...w.fams.values()][0];
    ok(fam && fam.rows.size === [...want.values()].filter(r => r.u > 0).length, `D1: e o servidor fica com todos: ${fam && fam.rows.size}`);
    ok(p.errs.length === 0, 'D1: sem erros na página: ' + p.errs.join(' | ')); await p.context().close();
  }
  {
    // the server answers "ok" but keeps one record less
    const { w, p } = await start({ dropOne: 1 });
    ok(await waitFor(p, '#sheet .alert.red'), 'D2: o servidor perde um registo sem avisar: a confirmação apanha');
    await idle(p); const s = await st(p), tot = [...want.values()].filter(r => r.u > 0).length;
    ok(new RegExp(`o servidor tem ${tot - 1} de ${tot} registos`).test(s.sheet), 'D2: diz quantos faltam: ' + s.sheet.slice(0, 160));
    ok(s.sync && s.sync.token === TOKEN && !s.sync.cloud && w.fams.size === 0, 'D2: continua no GitHub e a família incompleta foi apagada');
    ok(p.errs.length === 0, 'D2: sem erros na página: ' + p.errs.join(' | ')); await p.context().close();
  }
  {
    // GitHub refuses the token: the last read is not possible
    const { w, p, s0 } = await start({}, '401');
    ok(await waitFor(p, '#sheet .alert.amber'), 'D3: o GitHub recusa o token: a folha diz que não conseguiu ler o repositório');
    await idle(p); let s = await st(p);
    ok(/Não foi possível ler o repositório do GitHub/.test(s.sheet) && /Nada foi mudado/.test(s.sheet) && /fica de fora/.test(s.sheet), 'D3: explica o que fica de fora sem essa leitura');
    ok(!w.calls.includes('fam_create') && s.sync.token === TOKEN && s.ids === s0.ids, 'D3: nada foi criado nem mudado');
    await p.click('#sheet [data-a="ghmovego"][data-v="local"]');
    ok(await waitFor(p, '#ghm-done'), 'D3: «Passar só com os registos deste telemóvel» chega ao fim');
    s = await st(p); const fam = [...w.fams.values()][0];
    ok(fam && fam.rows.size === s0.n && s.n === s0.n && s.ids === s0.ids && s.sync.cloud === 1, `D3: o servidor fica com os ${s0.n} registos do telemóvel: ${fam && fam.rows.size}`);
    ok(p.errs.length === 0, 'D3: sem erros na página: ' + p.errs.join(' | ')); await p.context().close();
  }
  {
    const { w, p } = await start({ create500: 1 });
    ok(await waitFor(p, '#sheet .alert.red'), 'D4: o servidor não cria a família: a folha diz que não foi possível');
    await idle(p); const s = await st(p);
    ok(s.sync.token === TOKEN && !s.sync.cloud && w.fams.size === 0 && !w.calls.includes('rec_push'), 'D4: continua no GitHub, nada enviado');
    ok(p.errs.length === 0, 'D4: sem erros na página: ' + p.errs.join(' | ')); await p.context().close();
  }
  {
    const w = world(smallRepo()), p = await phone(b, w, { recs: small() }); await idle(p);
    await p.evaluate(() => A.ghmove()); await p.waitForTimeout(200); await p.context().setOffline(true); await p.waitForTimeout(200);
    await p.click('#sheet [data-a="ghmovego"]'); await p.waitForTimeout(500);
    const s = await st(p);
    ok(/Sem rede/.test(s.toast) && s.sync.token === TOKEN && w.fams.size === 0, 'D5: sem rede: avisa e não muda nada: ' + s.toast);
    await p.context().close();
  }

  // ---------- E. a visitor (view only) on GitHub ----------
  {
    const w = world(smallRepo()), p = await phone(b, w, { viewer: true }); await idle(p);
    const al = await p.evaluate(() => { tab = 'home'; render(true); const a = [...document.querySelectorAll('.alert')].find(x => /sem cifra/.test(x.textContent)); return a ? [a.textContent, !!a.querySelector('[data-a="ghmove"]')] : null; });
    ok(al && /convite novo/.test(al[0]) && al[1] === false, 'E: a visita vê o aviso e a quem pedir um convite novo, sem botão de migrar: ' + al);
    ok(await p.evaluate(() => { tab = 'more'; msub = ''; render(true); return [...document.querySelectorAll('.alert')].some(x => /sem cifra/.test(x.textContent)); }), 'E: o aviso também está em Mais, no cartão do modo só de leitura');
    await p.evaluate(() => A.ghmove()); await p.waitForTimeout(200);
    ok(!(await st(p)).sheet && w.fams.size === 0, 'E: a visita não consegue migrar');
    ok(p.errs.length === 0, 'E: sem erros na página: ' + p.errs.join(' | ')); await p.context().close();
  }

  // ---------- F. the warning and the migration in the other languages ----------
  for (const lang of ['en', 'es', 'fr']) {
    const w = world(smallRepo()), p = await phone(b, w, { recs: small(), lang }); await idle(p);
    const PT = /registos|sem cifra|telemóvel|Passar |família|repositório|Ligado|Desligar|convite|Nada foi|Tentar/;
    await family(p); const card = await p.evaluate(() => document.querySelector('#gh-warn').closest('.card').innerText);
    ok(!PT.test(card), `F ${lang}: cartão traduzido: ${(card.match(PT) || [''])[0]} · ${card.slice(0, 120)}`);
    const al = await p.evaluate(() => { tab = 'home'; msub = ''; render(true); return [...document.querySelectorAll('.alert')].map(x => x.innerText).join(' '); });
    ok(al.length > 20 && !PT.test(al), `F ${lang}: aviso de Hoje traduzido: ${al.slice(0, 120)}`);
    await p.evaluate(() => A.ghmove()); await p.waitForTimeout(200); let s = await st(p);
    ok(!PT.test(s.sheet), `F ${lang}: folha da migração traduzida: ${(s.sheet.match(PT) || [''])[0]}`);
    w.knob.create500 = 1; await p.click('#sheet [data-a="ghmovego"]'); await waitFor(p, '#sheet .alert.red'); await idle(p); s = await st(p);
    ok(s.sheet.length > 40 && !PT.test(s.sheet), `F ${lang}: folha de falha traduzida: ${(s.sheet.match(PT) || [''])[0]} · ${s.sheet.slice(0, 140)}`);
    w.knob.create500 = 0; await p.click('#sheet [data-a="ghmovego"]'); await waitFor(p, '#ghm-done'); s = await st(p);
    ok(s.sheet.length > 40 && !PT.test(s.sheet), `F ${lang}: folha final traduzida: ${(s.sheet.match(PT) || [''])[0]} · ${s.sheet.slice(0, 140)}`);
    ok(p.errs.length === 0, `F ${lang}: sem erros na página: ` + p.errs.join(' | ')); await p.context().close();
  }

  // ---------- G. two windows of the same app, and an app closed half way ----------
  {
    const w = world(D.repo), p = await phone(b, w, { recs: D.phone }), q = await p.context().newPage(); await idle(p); await q.goto(url); await q.waitForTimeout(700); await idle(q); await idle(p);
    let go; const gate = new Promise(k => go = k); w.knob.hold = fn => fn === 'rec_push' ? gate : null;
    await p.evaluate(() => { ghMoveSheet(); ghMove(); }); for (let i = 0; i < 100 && !w.calls.includes('rec_push'); i++) await p.waitForTimeout(100);
    await q.evaluate(() => ghMove()); const t = await q.textContent('#toast');
    ok(/Já está a passar noutra janela/.test(t) && w.fams.size === 1, 'G1: a segunda janela não faz outra família: ' + t + ' · ' + w.fams.size);
    const novos = await q.evaluate(() => { const o = []; for (let i = 0; i < 5; i++) { const id = newId(); put({ id, k: 'nappy', ts: Date.now() - i * 1000, w: 1 }, true); o.push(id); } return o; });
    const novo = await p.evaluate(() => { const id = newId(); put({ id, k: 'nappy', ts: Date.now(), w: 1 }, true); return id; }); await p.waitForTimeout(300);
    w.knob.hold = null; go(); ok(await waitFor(p, '#ghm-done'), 'G1: a passagem chega ao fim'); await p.waitForTimeout(3500); await p.evaluate(() => syncNow()); await idle(p); await q.waitForTimeout(500);
    const fam = [...w.fams.values()][0], ids = fam ? [...fam.rows.keys()] : [];
    ok(w.fams.size === 1 && ids.length === N + 6 && [...novos, novo].every(i => ids.includes(i)), `G1: registos feitos nas duas janelas durante a passagem chegam todos: ${ids.length} de ${N + 6}`);
    const a = await st(p), c = await st(q); ok(a.ids === c.ids && a.n === N + 6 && c.sync.cloud && !c.ls.includes(TOKEN), `G1: as duas janelas ficam iguais e na família: ${a.n}, ${c.n}`);
    ok(p.errs.length === 0, 'G1: sem erros na página: ' + p.errs.join(' | ')); await p.context().close();
  }
  {
    const w = world(D.repo), p = await phone(b, w, { recs: D.phone }); await idle(p); w.knob.hold = fn => fn === 'rec_push' ? new Promise(() => { }) : null;
    await p.evaluate(() => { ghMoveSheet(); ghMove(); }); for (let i = 0; i < 100 && !w.calls.includes('rec_push'); i++) await p.waitForTimeout(100);
    ok(w.fams.size === 1, 'G2: (a família está a meio)'); w.knob.hold = null; await p.reload(); await p.waitForTimeout(5000); await idle(p);
    let s = await st(p); ok(w.fams.size === 0 && s.sync.token === TOKEN && !s.sync.cloud, 'G2: app fechada a meio: continua no GitHub e a família a meio é apagada do servidor: ' + w.fams.size);
    await p.evaluate(() => { ghMoveSheet(); ghMove(); }); ok(await waitFor(p, '#ghm-done'), 'G2: passar outra vez chega ao fim'); await idle(p);
    const fam = [...w.fams.values()][0]; s = await st(p); ok(w.fams.size === 1 && fam.rows.size === N && s.n === N, `G2: todos, uma vez cada: ${fam && fam.rows.size} no servidor, ${s.n} no telemóvel`);
    ok(p.errs.length === 0, 'G2: sem erros na página: ' + p.errs.join(' | ')); await p.context().close();
  }

  // ---------- H. "Ficar só neste telemóvel": nothing lost, nothing sent any more, counted before and after ----------
  {
    const w = world(D.repo), p = await phone(b, w, { recs: D.phone }); await idle(p); await family(p); ok(!await p.$('#view [data-a="unsync"]') && !!await p.$('[data-a="ghmove"]') && !!await p.$('[data-a="ghstay"]'), 'H: quem usa o GitHub vê as duas saídas');
    // another phone writes to the repository just before: it is fetched first
    const nr = rec(700, U0 + 99999), bk = bucket(nr), fl = w.files.get(bk), l = fl ? JSON.parse(fl.txt) : []; w.files.set(bk, { sha: 's' + (++w.shaN), txt: JSON.stringify([...l, nr]) });
    await p.click('[data-a="ghstay"]'); await p.waitForTimeout(200); await p.click('[data-a="ghstayok"]'); ok(await waitFor(p, '#gh-stay'), 'H: chega ao fim'); const s = await st(p), t = await p.textContent('#gh-stay'), c = t.match(/\d+/g) || [];
    ok(s.n === N + 1 && s.ids.includes(nr.id), `H: ficam todos, com o que faltava do repositório: ${s.n} de ${N + 1}`); ok(c.length === 2 && c[0] === c[1] && +c[0] > 0, 'H: mostra as contagens antes e depois, iguais: ' + t);
    ok(s.sync === null && !s.ls.includes(TOKEN), 'H: a chave do repositório sai do telemóvel'); const g0 = w.ghCalls; await p.evaluate(() => { put({ id: newId(), k: 'nappy', ts: Date.now(), w: 1 }); return syncNow(); }); await p.reload(); await p.waitForTimeout(2500); ok(w.ghCalls === g0 && !w.calls.length, `H: depois disso nada vai para o GitHub nem para o servidor: ${w.ghCalls - g0}, ${w.calls.length}`);
    ok((await st(p)).n === N + 2, 'H: e nada se perde ao reabrir'); ok(!p.errs.length, 'H: sem erros: ' + p.errs.join(' | ')); await p.context().close();
  }
  {
    const w = world(D.repo), p = await phone(b, w, { recs: D.phone }); await idle(p); const n0 = (await st(p)).n; w.gh = 'down'; await family(p); await p.click('[data-a="ghstay"]'); await p.waitForTimeout(200); await p.click('[data-a="ghstayok"]'); ok(await waitFor(p, '#gh-miss'), 'H: sem resposta do GitHub, avisa e não desliga sem perguntar'); ok((await st(p)).sync.token === TOKEN, 'H: continua ligado'); await p.click('[data-a="ghstayok"]'); ok(await waitFor(p, '#gh-stay') && (await st(p)).n === n0, 'H: «Ficar mesmo assim» desliga sem perder nada'); await p.context().close();
  }

  await b.close();
  console.log(`Sincronização antiga por GitHub e migração: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
