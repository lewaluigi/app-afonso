'use strict';
/* Um bebé nunca se mistura com outro, e o que a app diz de cada um é o certo. Nasceu dos erros de propósito que os
   outros testes deixavam passar (tester de mutações da versão 102). Uso: node tests/assistente/dois-bebes.test.js [url] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
let url = process.argv[2], n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + JSON.stringify(d))); };
const FNS = ['fam_create', 'rec_pull', 'rec_push', 'fam_delete', 'vault_put', 'vault_get', 'vault_del', 'gvault_put', 'gvault_get', 'gvault_del', 'gaccount_del', 'share_put', 'share_get', 'share_del'];
(async () => {
  let srv; if (!url) { const R = path.join(__dirname, '../../web-beta'); srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(R, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise(k => srv.listen(0, '127.0.0.1', k)); url = `http://127.0.0.1:${srv.address().port}/`; }
  const b = await chromium.launch();
  const mk = async v => {
    const c = await b.newContext({ locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage(); p.calls = []; p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    await c.route(/supabase\.co\//, r => { const u = r.request().url(), fn = (u.match(/rpc\/(\w+)/) || [])[1] || '?', j = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
      if (/auth\/v1\/authorize/.test(u)) { p.auth = u; return r.fulfill({ status: 200, contentType: 'text/html', body: 'Google' }); }
      p.calls.push([fn, r.request().postData() || '']); if (fn === 'schema_version') return j(200, { v: v || 2, fns: FNS, denied: [] }); if (fn === 'gvault_get') return j(200, p.blob || null); return j(200, fn === 'rec_pull' ? p.rows || [] : 1); });
    await p.addInitScript(() => { if (!localStorage.getItem('bt:me')) { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('hideInstall', true); localStorage.setItem('btp:lang', '"pt"'); } });
    await p.goto(url); await p.waitForTimeout(600); await p.evaluate(() => { setS({ name: 'Bia', dob: '2026-05-05' }, true); put({ id: 'bia1', k: 'nappy', ts: Date.now() - 1e6, w: 1 }, true); render(true); }); return p;
  };
  const msg = p => p.evaluate(() => (document.querySelector('#bk-msg') || { textContent: '' }).textContent);
  let p = await mk();
  // each name in its place, in both notices
  await p.evaluate(() => importRecs([{ id: 'settings', name: 'Rui', dob: '2026-01-01', u: 5 }])); await p.waitForTimeout(300);
  let t = await msg(p); ok('importar: o ficheiro é do Rui e o telemóvel está na Bia, por esta ordem', /O ficheiro é de Rui \([^)]*\)\. O bebé aberto neste telemóvel é Bia \(/.test(t), t);
  await p.evaluate(() => { document.querySelector('#sheet').innerHTML = bkOtherHtml(bkOther({ baby: { id: '', name: 'Rui', dob: '2026-01-01' }, recs: [] }), 'bk'); }); t = await msg(p); ok('repor: a cópia é do Rui e o telemóvel está na Bia, por esta ordem', /A cópia é de Rui \([^)]*\)\. O bebé aberto neste telemóvel é Bia \(/.test(t), t);
  // a name that comes in a file is text, never HTML, in the two notices ("outro bebé" and "É o mesmo bebé?")
  await p.evaluate(() => importRecs([{ id: 'settings', name: '<b id="inj">x</b>', dob: '2026-01-01', u: 5 }])); await p.waitForTimeout(300); ok('o nome que vem num ficheiro não entra como HTML', await p.evaluate(() => !document.querySelector('#inj')) && /<b id/.test(await msg(p)), await msg(p));
  ok('o mesmo na pergunta «É o mesmo bebé?»', await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = bkOtherHtml({ id: 'f', name: '<b id="inj">x</b>', dob: '2026-01-01', maybe: true }, 'bk'); return !d.querySelector('#inj'); }));
  // same name and date from another phone: asked ("É o mesmo bebé?"), never called another baby; with most of the records here: no question
  const k4 = await p.evaluate(() => { bkBabyId(); const f = r => { const o = bkOther({ baby: { id: 'f'.repeat(16), name: 'Bia', dob: '2026-05-05' }, recs: r }); return o ? o.maybe ? 'pergunta' : 'outro' : 'mesmo'; }; return [f([]), f([{ id: 'bia1', k: 'nappy', ts: 5 }]), f([{ id: 'x1', k: 'nappy', ts: 5 }, { id: 'x2', k: 'nappy', ts: 5 }, { id: 'bia1', k: 'nappy', ts: 5 }])]; });
  ok('cópia do mesmo bebé feita noutro telemóvel: pergunta, sem dizer que é de outro; com os mesmos registos, nem pergunta', JSON.stringify(k4) === '["pergunta","mesmo","pergunta"]', k4);
  // a copy of another baby only adds: a record with the same id as one of this baby stays as it is here, and the app counts it as left out
  { const x = await p.evaluate(() => { const t = Date.now() - 5e6; put({ id: 'mesmo0000001', k: 'feed', m: 'bottle', milk: 'formula', ml: 90, ts: t }, true); const a = JSON.stringify(recs.get('mesmo0000001')), m = bkMerge([{ id: 'mesmo0000001', k: 'feed', m: 'bottle', milk: 'formula', ml: 240, ts: t, u: Date.now() + 9e5, by: 'Pai' }, { id: 'novo00000001', k: 'nappy', w: 1, ts: t, u: 5, by: 'Pai' }], true); return { igual: JSON.stringify(recs.get('mesmo0000001')) === a, add: m.add, left: m.left, upd: m.upd, novo: recs.has('novo00000001') }; }); ok('cópia de outro bebé com um registo do mesmo identificador: o deste bebé não muda, e o resto junta-se', x.igual && x.add === 1 && x.left === 1 && !x.upd && x.novo, x); }
  // records put back by a copy go on to the family
  await p.evaluate(async () => { cloudAttach(await cloudFromSecret('c'.repeat(43))); await cloudSync(); }); await p.waitForTimeout(400); p.calls.length = 0;
  await p.evaluate(async () => { bkMerge([{ id: 'zz1', k: 'nappy', ts: Date.now() - 1e6, w: 1, u: Date.now() - 1e6 }]); await cloudSync(); }); await p.waitForTimeout(400);
  ok('o registo reposto de uma cópia segue para a família', p.calls.some(([f, d]) => f === 'rec_push' && d.includes('zz1')), p.calls.map(c => c[0]));
  await p.context().close();
  // a newer server than the app knows is fine
  p = await mk(3); await p.evaluate(() => EXTRA_ACTIONS.srvdiag()); await p.waitForTimeout(600); t = await p.textContent('#srvdg'); ok('servidor numa versão mais nova: não pede para o atualizar', !/precisa de ser atualizado|⚠/.test(t) && /Versão 3/.test(t), t);
  // recovering with Google and «Não entrar» / «Entrar mesmo assim»
  p.blob = await p.evaluate(async () => { gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; const k = await gKey('quatro palavras ao acaso'), iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, cu8('c'.repeat(43)))), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return cb64(o); });
  const rec = async () => { await p.evaluate(() => { document.body.classList.remove('open'); return gLoad(); }); await p.fill('#g-pass', 'quatro palavras ao acaso'); await p.click('[data-a="ggetok"]'); await p.waitForSelector('#join-warn', { timeout: 30000 }); };
  await rec(); await p.click('#sheet .row [data-a="close"]'); await p.waitForTimeout(300); ok('recuperar com Google e «Não entrar»: o telemóvel não diz que tem o acesso guardado', await p.evaluate(() => !LS.get('gSaved', '') && !syncCfg));
  await rec(); await p.click('#sheet [data-a="joinok"]'); await p.waitForTimeout(1200); ok('recuperar com Google e «Entrar mesmo assim»: entra e fica com o acesso', await p.evaluate(() => LS.get('gSaved', '') === 'mae@example.com' && !!syncCfg));
  await p.context().close();
  // read-only phone: the button really leaves for Google
  p = await mk(); await p.evaluate(() => { LS.set('viewer', true); gTok = null; CLOUD_ACTIONS.gdel(); }); await p.waitForTimeout(400); await p.click('#sheet [data-a="gdelgo"]'); await p.waitForTimeout(1200); ok('só de leitura: «Iniciar sessão com o Google» para apagar a conta chega ao Google', /authorize/.test(p.auth || ''), p.auth); await p.context().close();
  // a view-only invite, by link and by code, on a phone that has a baby: seen as another baby, the first one untouched, and leaving takes only the other
  for (const how of ['ligação', 'código']) {
    p = await mk(); const x = await p.evaluate(async () => { const c = await cloudFromSecret('d'.repeat(43)), old = syncCfg; syncCfg = c; const row = async (r, seq) => ({ id: r.id, u: r.u, seq, d: await cloudEnc(r) }); const rows = [await row({ id: 'settings', k: 'settings', name: 'Rui', dob: '2026-08-08', u: Date.now() }, 1), await row({ id: 'rui1', k: 'nappy', ts: Date.now() - 2e6, w: 1, u: Date.now() }, 2)]; syncCfg = old; return { rows, code: `AV2.${c.fam}.${c.enc}` }; }); p.rows = x.rows;
    const st = () => p.evaluate(() => ({ perfil: PROFILE, nome: S().name, bia: recs.has('bia1'), rui: recs.has('rui1'), ver: VIEWER() }));
    if (how === 'ligação') await p.evaluate(c => { location.hash = '#j=' + c; joinFromLink(); }, x.code); else await p.evaluate(c => cloudJoin(c, true), x.code);
    await p.waitForTimeout(1200); const a = await st(); ok(`convite só para ver (${how}): nada muda antes de confirmar`, a.bia && !a.rui && a.nome === 'Bia' && !a.ver, a);
    const btn = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a]')].map(e => e.dataset.a)); const go = btn.find(z => !/^(close|who)$/.test(z)); ok(`convite só para ver (${how}): a folha explica e tem um botão`, !!go && /Bia/.test(await p.textContent('#sheet')), [btn, (await p.textContent('#sheet')).slice(0, 200)]);
    if (go) { await p.click(`#sheet [data-a="${go}"]`); await p.waitForTimeout(3500); const c = await st(); ok(`convite só para ver (${how}): abre como outro bebé, sem os registos da Bia`, c.perfil !== a.perfil && c.rui && !c.bia && c.ver && c.nome === 'Rui', c);
      const first = () => p.evaluate(() => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^bt:/.test(k) && localStorage.getItem(k).includes('bia1')) o.push(k); } return o.length; });
      ok(`convite só para ver (${how}): os registos da Bia continuam guardados`, await first() > 0);
      await p.evaluate(() => EXTRA_ACTIONS.viewleave()); await p.waitForTimeout(200); await p.click('#sheet [data-a="viewleaveok"]'); await p.waitForTimeout(2000); ok(`convite só para ver (${how}): «Sair e apagar» não apaga a Bia`, await first() > 0); }
    ok(`convite só para ver (${how}): sem erros na página`, !p.errs.length, p.errs); await p.context().close();
  }
  await b.close(); if (srv) srv.close(); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
