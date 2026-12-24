'use strict';
/* Parte 4 (versão 100): diagnóstico do servidor. A app pergunta schema_version() (supabase/schema.sql) e mostra o que
   falta, por funcionalidade; a app continua a funcionar sem servidor ou com um servidor desatualizado.
   O servidor é imitado aqui (page.route): nada é enviado para o Supabase real.
   Casos: tudo certo; esquema antigo (sem schema_version, erro 404 PGRST202 do PostgREST); uma função em falta;
   uma função sem permissão; versão mais antiga do que a app espera; sem rede; erro 500; resposta que não é JSON; JSON sem a lista de funções.
   Versão 101: sem fam_delete; telemóvel sem rede; 401 e 403; um 404 que não é do PostgREST; campos com o tipo errado; rede lenta;
   o texto copiado sem dados da família.
   Em todos: registar continua a funcionar, a sincronização não perde nada e não há erros na página.
   Uso: node tests/assistente/servidor.test.js [url] */
const { chromium } = require('playwright');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const ALL = ['fam_create', 'rec_pull', 'rec_push', 'fam_delete', 'vault_put', 'vault_get', 'vault_del', 'gvault_put', 'gvault_get', 'gvault_del', 'gaccount_del', 'share_put', 'share_get', 'share_del'];
const CASES = {
  certo: { sv: { v: 2, fns: ALL, denied: [] } },
  antigo: { sv: 404 },
  semShare: { sv: { v: 2, fns: ALL.filter(f => f !== 'share_get'), denied: [] } },
  semPermissao: { sv: { v: 2, fns: ALL, denied: ['rec_push'] }, push: 401 },
  versaoVelha: { sv: { v: 0, fns: ALL, denied: [] } },
  semRede: { sv: 'abort' },
  erro500: { sv: 500 },
  estranho: { sv: '<html>' },
  jsonEstranho: { sv: { ok: true } },
  semSync: { sv: { v: 2, fns: ALL, denied: [] }, pull: 404 },
  // versão 101, depois da verificação independente da Parte 4
  semFamDelete: { sv: { v: 2, fns: ALL.filter(f => f !== 'fam_delete'), denied: [] } },
  offline: { sv: { v: 2, fns: ALL, denied: [] }, offline: true },
  r401: { sv: 401 },
  r403: { sv: 403 },
  html404: { sv: 'html404' },
  deniedTexto: { sv: { v: 2, fns: ALL, denied: 'rec_push' } },
  fnsObjetos: { sv: { v: 2, fns: ALL.map(f => ({ name: f })), denied: [] } },
  lento: { sv: 'slow' },
  // versão 102: the schema is now version 2 (gaccount_del, to delete the Google account)
  esquema1: { sv: { v: 1, fns: ALL.filter(f => f !== 'gaccount_del'), denied: [] } },
  r401chave: { sv: 'key401' },
};
async function page(b, lang, cs) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: lang, timezoneId: 'Europe/Lisbon' });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.calls = [];
  await ctx.route(/supabase\.co\//, async r => {
    const fn = (r.request().url().match(/rpc\/(\w+)/) || [])[1] || '?'; p.calls.push(fn);
    const json = (st, body) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(body) });
    const miss = () => json(404, { code: 'PGRST202', message: `Could not find the function public.${fn} without parameters in the schema cache` });
    if (fn === 'schema_version') {
      const v = cs.sv; if (v === 'abort') return r.abort('internetdisconnected');
      if (v === 404) return miss(); if (v === 500) return json(500, { message: 'boom' });
      if (v === 401) return json(401, { code: '42501', message: 'permission denied for function schema_version' });
      if (v === 403) return json(403, { message: 'Forbidden' });
      if (v === 'key401') return json(401, { message: 'Invalid API key', hint: 'Double check your Supabase `anon` or `service_role` API key.' });
      if (v === 'html404') return r.fulfill({ status: 404, contentType: 'text/html', body: '<html><body>Not Found</body></html>' });
      if (v === 'slow') { await new Promise(ok => setTimeout(ok, 12e3)); return json(200, { v: 2, fns: ALL, denied: [] }).catch(() => {}); }
      if (typeof v === 'string') return r.fulfill({ status: 200, contentType: 'text/html', body: v });
      return json(200, v);
    }
    if (cs.sv === 'abort') return r.abort('internetdisconnected');
    if (fn === 'rec_pull') return cs.pull === 404 ? miss() : json(200, []);
    if (fn === 'rec_push') return cs.push === 401 ? json(401, { code: '42501', message: 'permission denied for function rec_push' }) : json(200, 1);
    return json(200, null);
  });
  await p.addInitScript(lang => {
    if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1');
    const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v));
    set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(lang));
    // a family already on this phone (made up: the server here is imitated)
    set('sync', { cloud: 1, repo: 'familia-do-teste', fam: 'a'.repeat(40), wk: 'b'.repeat(64), enc: 'A'.repeat(43), sec: 'c'.repeat(43) });
  }, lang);
  await p.goto(url); await p.waitForTimeout(600);
  return p;
}
const diag = async p => { await p.evaluate(() => { tab = 'more'; msub = ''; render(true); }); await p.evaluate(() => EXTRA_ACTIONS.srvdiag()); await p.waitForTimeout(500); return p.evaluate(() => (document.querySelector('#srvdg') || {}).textContent || ''); };

(async () => {
  const b = await chromium.launch();
  for (const [name, cs] of Object.entries(CASES)) {
    const p = await page(b, 'pt', cs);
    // the button is in Mais › Ajuda
    await p.evaluate(() => { tab = 'more'; msub = 'help'; render(true); });
    const btn = await p.evaluate(() => { const e = document.querySelector('#view [data-a="srvdiag"]'); return !!e && e.textContent.trim(); });
    if (name === 'certo') ok(btn === 'Diagnóstico do servidor', 'botão Diagnóstico do servidor em Mais › Ajuda: ' + btn);
    if (cs.offline) await p.context().setOffline(true);
    const t0 = Date.now(), t = await diag(p), took = Date.now() - t0;
    if (cs.offline) await p.context().setOffline(false);
    const fix = /precisa de ser atualizado/.test(t);
    if (name === 'certo') ok(/O servidor responde/.test(t) && /Versão 2 \(esta app espera a 2\)/.test(t) && (t.match(/Pronto\./g) || []).length === 4 && !fix, `${name}: tudo pronto: ${t}`);
    if (name === 'antigo') ok(/esquema antigo, sem versão/.test(t) && fix && /supabase\/schema\.sql/.test(t), `${name}: diz que é antigo e o que correr: ${t}`);
    if (name === 'semShare') ok(/Ligação para o pediatra: ⚠ Falta no servidor: share_get/.test(t) && (t.match(/Pronto\./g) || []).length === 3 && fix, `${name}: só o pediatra em falta: ${t}`);
    if (name === 'semPermissao') ok(/Sincronização da família: ⚠ Sem permissão para: rec_push/.test(t) && fix, `${name}: sem permissão mostrado: ${t}`);
    if (name === 'versaoVelha') ok(/Esquema: ⚠ Versão 0 \(esta app espera a 2\)/.test(t) && fix, `${name}: versão antiga, assinalada: ${t}`);
    if (name === 'semRede') ok(/Sem ligação ao servidor/.test(t) && !fix, `${name}: sem rede, sem pedir para atualizar: ${t}`);
    if (name === 'erro500') ok(/erro 500/.test(t) && !fix, `${name}: erro 500: ${t}`);
    if (name === 'jsonEstranho') ok(/Esquema: ⚠ A resposta do servidor não se percebe/.test(t) && fix && !/Pronto\./.test(t), `${name}: JSON sem a lista de funções, assinalado: ${t}`);
    if (name === 'estranho') ok(/Esquema: ⚠ A resposta do servidor não se percebe/.test(t) && fix && !/Pronto\./.test(t), `${name}: resposta estranha, assinalada: ${t}`);
    if (name === 'semFamDelete') ok(/Sincronização da família: ⚠ Falta no servidor: fam_delete/.test(t) && fix, `${name}: falta fam_delete, assinalado: ${t}`);
    if (name === 'offline') ok(/Sem ligação ao servidor/.test(t) && !/antigo/.test(t) && !fix, `${name}: telemóvel sem rede: sem ligação, não esquema antigo: ${t}`);
    if (name === 'r401') ok(/não deixa a app perguntar a versão/.test(t) && fix && /supabase\/schema\.sql/.test(t) && !/Sem ligação/.test(t), `${name}: recusado (42501): diz o que correr: ${t}`);
    // versão 102: a 401 or 403 that is not "permission denied for function" is the gateway refusing the app's key: the schema is not the cure
    if (name === 'r403' || name === 'r401chave') ok(/recusou a chave da app/.test(t) && !fix && !/supabase\/schema\.sql/.test(t) && !/Sem ligação|Pronto\./.test(t), `${name}: chave recusada: não manda correr o schema.sql: ${t}`);
    if (name === 'esquema1') ok(/Esquema: ⚠ Versão 1 \(esta app espera a 2\)/.test(t) && /Recuperação com Google: ⚠ Falta no servidor: gaccount_del/.test(t) && (t.match(/Pronto\./g) || []).length === 3 && fix, `${name}: servidor ainda na versão 1: diz o que falta e o que correr: ${t}`);
    if (name === 'html404') ok(/erro 404/.test(t) && !/antigo/.test(t) && !fix, `${name}: um 404 que não é do PostgREST não é esquema antigo: ${t}`);
    if (name === 'deniedTexto' || name === 'fnsObjetos') ok(/A resposta do servidor não se percebe/.test(t) && !/Pronto\.|Falta no servidor/.test(t) && fix, `${name}: tipos errados, assinalado: ${t}`);
    if (name === 'lento') ok(/não respondeu a tempo/.test(t) && took < 13e3 && !fix, `${name}: rede lenta: diz que não respondeu a tempo (${took} ms): ${t}`);
    ok(/continua a funcionar/.test(t), `${name}: diz que a app continua a funcionar`);
    // the copied diagnosis: no family id, no keys, no records
    if (name === 'certo' || name === 'semShare') {
      await p.evaluate(() => { window.__clip = null; navigator.clipboard.writeText = x => { window.__clip = x; return Promise.resolve(); }; });
      await p.evaluate(() => EXTRA_ACTIONS.srvcopy()); const c = await p.evaluate(() => window.__clip) || '';
      ok(/Diagnóstico do servidor/.test(c) && /esquema esperado 2/.test(c) && /Funções: fam_create/.test(c), `${name}: o diagnóstico copia-se: ${c.slice(0, 120)}`);
      ok(!['a'.repeat(40), 'b'.repeat(64), 'A'.repeat(43), 'c'.repeat(43), 'familia-do-teste', 'Mãe', 'nappy'].some(w => c.includes(w)), `${name}: o texto copiado não tem dados da família`);
    }
    // the app keeps working: a record is saved and stays, whatever the server does
    const before = await p.evaluate(() => recs.size);
    await p.evaluate(() => { document.body.classList.remove('open'); put({ id: newId(), k: 'nappy', ts: Date.now(), w: 1 }); });
    await p.evaluate(() => syncNow(true)); await p.waitForTimeout(800);
    const st = await p.evaluate(() => ({ n: recs.size, err: syncSt.err, dirty: dirty.size, card: (typeof cloudCardHtml === 'function' ? cloudCardHtml() : '') }));
    ok(st.n === before + 1, `${name}: registar continua a funcionar`);
    if (name === 'semSync') ok(/precisa de ser atualizado/.test(st.err) && st.dirty > 0, `${name}: sincronização sem a função: mensagem clara e as alterações ficam por enviar: ${JSON.stringify(st.err)} dirty ${st.dirty}`);
    if (name === 'semPermissao') ok(/recusou o pedido/.test(st.err) && st.dirty > 0, `${name}: escrita recusada: mensagem clara e nada perdido: ${st.err}`);
    if (name === 'certo') ok(!st.err && st.dirty === 0, `${name}: sincroniza sem erro: ${st.err}`);
    await p.reload(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => recs.size) === before + 1, `${name}: o registo fica depois de reabrir`);
    ok(p.errs.length === 0, `${name}: sem erros na página: ${p.errs.join(' | ')}`);
    await p.context().close();
  }
  // ---------- versão 102: deleting from the app what stays on the server besides the family ----------
  {
    const p = await page(b, 'pt', CASES.certo), calls = [];
    await p.context().unroute(/supabase\.co\//);
    let acc = 200, vault = 'QUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVo=';
    await p.context().route(/supabase\.co\//, async r => {
      const u = r.request().url(), fn = (u.match(/rpc\/(\w+)/) || [])[1] || (/auth\/v1\/authorize/.test(u) ? 'authorize' : /auth\/v1\/token/.test(u) ? 'token' : '?');
      calls.push([fn, r.request().postData() || '', r.request().headers().authorization || '', u]);
      const json = (st, body) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(body) });
      if (fn === 'authorize') return r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>Google</body></html>' });
      if (fn === 'token') return json(200, { access_token: 'tok-123', user: { id: '11111111-2222-3333-4444-555555555555', email: 'mae@example.com' } });
      if (fn === 'gaccount_del') return acc === 200 ? json(200, null) : json(404, { code: 'PGRST202', message: 'Could not find the function public.gaccount_del without parameters in the schema cache' });
      if (fn === 'vault_get') return json(200, vault); if (fn === 'rec_pull') return json(200, []); if (fn === 'rec_push') return json(200, 1);
      return json(200, null);
    });
    await p.evaluate(() => { LS.set('gSaved', 'mae@example.com'); LS.set('recSaved', 0); tab = 'more'; msub = 'family'; render(true); });
    const btns = await p.evaluate(() => [...document.querySelectorAll('#view [data-a="gdel"], #view [data-a="recdel"]')].map(e => e.textContent.trim()));
    ok(btns.includes('Apagar a conta Google do servidor') && btns.includes('Apagar o acesso com nome e frase'), 'apagar: os dois botões em Mais › Família e partilha: ' + btns);
    // without a session: the app asks to sign in with Google first, and comes back to the confirmation
    await p.evaluate(() => CLOUD_ACTIONS.gdel()); await p.waitForTimeout(200);
    ok(/inicia sessão com a mesma conta Google/.test(await p.textContent('#sheet')) && !calls.some(c => c[0] === 'gaccount_del'), 'apagar conta: sem sessão, pede primeiro o início de sessão');
    await p.click('#sheet [data-a="gdelgo"]'); await p.waitForTimeout(900);
    const au = calls.find(c => c[0] === 'authorize');
    ok(au && /provider=google/.test(au[3]) && /code_challenge=/.test(au[3]), 'apagar conta: vai ao início de sessão do Google (PKCE)');
    await p.goto(url + '?code=abc123'); await p.waitForTimeout(1200);
    let sh = await p.textContent('#sheet');
    ok(/Apagar a conta Google do servidor\?/.test(sh) && /mae@example\.com/.test(sh) && /a própria conta/.test(sh), 'apagar conta: de volta do Google, a confirmação diz a conta e o que é apagado: ' + sh.slice(0, 160));
    ok(!calls.some(c => c[0] === 'gaccount_del'), 'apagar conta: nada é apagado antes de confirmar');
    // the server still on schema 1 (no gaccount_del): said clearly, nothing marked as deleted
    acc = 404; await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(700);
    ok(/precisa de ser atualizado/.test(await p.evaluate(() => (document.querySelector('#g-err') || {}).textContent || '')) && await p.evaluate(() => LS.get('gSaved', '')) === 'mae@example.com', 'apagar conta: servidor sem a função: diz que precisa de ser atualizado e não marca como apagada');
    acc = 200; await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(700);
    const dc = calls.filter(c => c[0] === 'gaccount_del').pop(); sh = await p.textContent('#sheet');
    ok(dc && dc[2] === 'Bearer tok-123', 'apagar conta: gaccount_del chamado com a sessão da pessoa: ' + (dc && dc[2]));
    ok(/Conta apagada/.test(sh) && /mae@example\.com/.test(sh) && /sem acesso de recuperação/.test(sh), 'apagar conta: confirmação, com o aviso de que a família ficou sem recuperação: ' + sh.slice(0, 200));
    ok(await p.evaluate(() => LS.get('gSaved', '')) === '' && await p.evaluate(() => gTok) === null, 'apagar conta: o telemóvel esquece a conta e a sessão');
    ok(await p.evaluate(() => !!syncCfg && recs.size > 0), 'apagar conta: a família e os registos deste telemóvel não mudam');
    // the access with a name and a phrase: only with both; a wrong pair deletes nothing
    await p.evaluate(() => { document.body.classList.remove('open'); CLOUD_ACTIONS.recdel(); }); await p.waitForTimeout(200);
    vault = null; await p.fill('#rec-user', 'mae-da-bia'); await p.fill('#rec-pass', 'quatro palavras ao acaso'); await p.click('#sheet [data-a="recdelok"]'); await p.waitForTimeout(2500);
    ok(/Nome ou frase incorretos/.test(await p.evaluate(() => document.querySelector('#toast').textContent)) && !calls.some(c => c[0] === 'vault_del'), 'apagar nome e frase: par errado não apaga nada');
    // (a real access of this family, made the way the app makes it: since the second verification the app only forgets
    // this family's saved access when the deleted one decrypts to this family's secret)
    vault = await p.evaluate(async () => { const k = await recKeys('mae-da-bia', 'quatro palavras ao acaso'), iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k.key, new TextEncoder().encode(syncCfg.sec))), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return cb64(o); }); await p.evaluate(() => LS.set('recSaved', 5)); await p.click('#sheet [data-a="recdelok"]'); await p.waitForTimeout(2500);
    const vd = calls.find(c => c[0] === 'vault_del'), vg = calls.filter(c => c[0] === 'vault_get').pop();
    ok(vd && /"p_id":"[0-9a-f]{64}"/.test(vd[1]) && JSON.parse(vd[1]).p_id === JSON.parse(vg[1]).p_id && !/mae-da-bia|quatro palavras/.test(vd[1]), 'apagar nome e frase: vault_del com o identificador calculado, sem o nome nem a frase: ' + (vd && vd[1].slice(0, 40)));
    ok(await p.evaluate(() => LS.get('recSaved', 1)) === 0 && /Acesso apagado do servidor/.test(await p.evaluate(() => (document.querySelector('#rec-gone') || {}).textContent)), 'apagar nome e frase: confirmado');
    ok(p.errs.length === 0, 'apagar: sem erros na página: ' + p.errs.join(' | '));
    await p.context().close();
    // without a family on this phone the buttons are there too (someone who lost the phone and wants the account gone)
    const q = await page(b, 'pt', CASES.certo); await q.evaluate(() => { syncCfg = null; LS.set('sync', null); tab = 'more'; msub = 'family'; render(true); });
    ok(await q.evaluate(() => !!document.querySelector('#view [data-a="gdel"]') && !!document.querySelector('#view [data-a="recdel"]')), 'apagar: os botões também aparecem sem família neste telemóvel');
    await q.context().close();
    // ---- (depois da verificação independente) failures are never said as "deleted", the right account is named, another account's access is kept
    {
      const p = await page(b, 'pt', CASES.certo), calls = [];
      await p.context().unroute(/supabase\.co\//);
      let acc = [200, null], vdel = 200;
      await p.context().route(/supabase\.co\//, async r => {
        const u = r.request().url(), fn = (u.match(/rpc\/(\w+)/) || [])[1] || '?'; calls.push([fn, r.request().headers().authorization || '']);
        const json = (st, body) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(body) });
        if (fn === 'gaccount_del') return json(acc[0], acc[1]);
        if (fn === 'vault_get') return json(200, 'QUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVo='); if (fn === 'vault_del') return json(vdel, vdel === 200 ? null : { code: 'XX000', message: 'boom' });
        if (fn === 'rec_pull') return json(200, []); if (fn === 'rec_push') return json(200, 1);
        return json(200, null);
      });
      const open = async (email, saved) => { await p.evaluate(([email, saved]) => { document.body.classList.remove('open'); LS.set('gSaved', saved); gTok = { t: 'tok-9', uid: 'u', email }; tab = 'more'; msub = 'family'; render(true); CLOUD_ACTIONS.gdel(); }, [email, saved]); await p.waitForTimeout(250); };
      const st = () => p.evaluate(() => ({ sheet: document.body.classList.contains('open') ? document.querySelector('#sheet').textContent : '', toast: document.querySelector('#toast').textContent, saved: LS.get('gSaved', ''), tok: !!gTok }));
      // the server fails (500): not deleted, said so, everything kept to try again
      await open('mae@example.com', 'mae@example.com'); acc = [500, { code: 'XX000', message: 'internal error' }];
      await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(700); let s = await st();
      ok(!/Conta apagada/.test(s.sheet) && /Não foi possível apagar/.test(s.sheet) && s.saved === 'mae@example.com' && s.tok, 'apagar conta: o servidor falha (500): não diz «Conta apagada», e fica tudo para tentar de novo: ' + s.toast);
      // the server refuses (42501): the same
      acc = [403, { code: '42501', message: 'permission denied for function gaccount_del' }];
      await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(700); s = await st();
      ok(!/Conta apagada/.test(s.sheet) && /recusou o pedido/.test(s.sheet) && s.saved === 'mae@example.com', 'apagar conta: o servidor recusa (42501): não diz «Conta apagada»: ' + s.toast);
      // the session expired (401): says so and asks to sign in again, nothing marked as deleted
      acc = [401, { code: 'PGRST301', message: 'JWT expired' }];
      await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(700); s = await st();
      ok(/A sessão expirou/.test(s.toast) && !s.tok && s.saved === 'mae@example.com' && /inicia sessão com a mesma conta Google/.test(s.sheet) && !/Conta apagada/.test(s.sheet), 'apagar conta: sessão expirada: diz, pede novo início de sessão e não marca como apagada: ' + s.toast);
      // signed in with ANOTHER account than the one that holds this family's access: warned before, and the phone keeps what it knows
      await open('outra@example.com', 'mae@example.com'); s = await st();
      ok(await p.evaluate(() => !!document.querySelector('#sheet #g-other')) && /outra@example\.com/.test(s.sheet) && /mae@example\.com/.test(s.sheet), 'apagar conta: outra conta que não a guardada: aviso com as duas contas: ' + s.sheet.slice(0, 220));
      acc = [200, null]; await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(700); s = await st();
      const gone = await p.evaluate(() => (document.querySelector('#sheet #g-gone') || {}).textContent || '');
      ok(/Conta apagada/.test(s.sheet) && /outra@example\.com/.test(gone) && !/mae@example\.com/.test(gone), 'apagar conta: a confirmação diz a conta que foi mesmo apagada: ' + gone);
      ok(s.saved === 'mae@example.com' && /continua guardado em mae@example\.com/.test(s.sheet) && !/sem acesso de recuperação/.test(s.sheet), 'apagar conta: a conta que guarda o acesso desta família continua registada no telemóvel: ' + s.saved);
      ok(calls.filter(c => c[0] === 'gaccount_del').every(c => c[1] === 'Bearer tok-9'), 'apagar conta: sempre com a sessão de quem pediu');
      // the same account: the success sheet names it
      await open('mae@example.com', 'mae@example.com'); ok(await p.evaluate(() => !document.querySelector('#sheet #g-other')), 'apagar conta: a mesma conta: sem o aviso de outra conta');
      await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(700);
      ok(/mae@example\.com/.test(await p.evaluate(() => (document.querySelector('#sheet #g-gone') || {}).textContent || '')) && (await st()).saved === '', 'apagar conta: a mesma conta: confirmação com o email certo e o telemóvel esquece-a');
      // name and phrase: the server fails on the delete itself: not said as deleted
      await p.evaluate(() => { document.body.classList.remove('open'); LS.set('recSaved', 5); CLOUD_ACTIONS.recdel(); }); await p.waitForTimeout(200);
      vdel = 500; await p.fill('#rec-user', 'mae-da-bia'); await p.fill('#rec-pass', 'quatro palavras ao acaso'); await p.click('#sheet [data-a="recdelok"]'); await p.waitForTimeout(2500); s = await st();
      ok(calls.some(c => c[0] === 'vault_del') && !await p.evaluate(() => !!document.querySelector('#rec-gone')) && /Não foi possível apagar/.test(s.toast) && await p.evaluate(() => LS.get('recSaved', 0)) === 5, 'apagar nome e frase: o servidor falha ao apagar: não diz «apagado» e o telemóvel não o esquece: ' + s.toast);
      ok(p.errs.length === 0, 'apagar (falhas): sem erros na página: ' + p.errs.join(' | '));
      await p.context().close();
    }
    // ---- (segunda verificação independente) the other access, upper case, the sheets that say an account was made, the read-only mode
    {
      const p = await page(b, 'pt', CASES.certo), calls = [];
      await p.context().unroute(/supabase\.co\//);
      let vaultFor = null;
      await p.context().route(/supabase\.co\//, async r => {
        const u = r.request().url(), fn = (u.match(/rpc\/(\w+)/) || [])[1] || '?'; calls.push(fn);
        const json = (st, body) => r.fulfill({ status: st, contentType: 'application/json', body: JSON.stringify(body) });
        if (fn === 'vault_get') return json(200, vaultFor); if (fn === 'vault_del') return json(200, null); if (fn === 'gvault_get') return json(200, null);
        if (fn === 'rec_pull') return json(200, []); if (fn === 'rec_push') return json(200, 1);
        return json(200, null);
      });
      // a real access for a family, made the way the app makes it (recKeys + AES-GCM over the family secret)
      const mk = (u, pw, sec) => p.evaluate(async ([u, pw, sec]) => { const k = await recKeys(u, pw), iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k.key, new TextEncoder().encode(sec))), o = new Uint8Array(12 + ct.length); o.set(iv); o.set(ct, 12); return cb64(o); }, [u, pw, sec]);
      const mySec = await p.evaluate(() => syncCfg && syncCfg.sec);
      ok(!!mySec, 'nome e frase: (preparação) este telemóvel está numa família com segredo');
      const del = async (u, pw) => { await p.evaluate(() => { document.body.classList.remove('open'); LS.set('recSaved', 5); CLOUD_ACTIONS.recdel(); }); await p.waitForTimeout(200); await p.fill('#rec-user', u); await p.fill('#rec-pass', pw); await p.click('#sheet [data-a="recdelok"]'); await p.waitForFunction(() => document.querySelector('#rec-gone') || !/A procurar/.test(document.querySelector('#toast').textContent), null, { timeout: 30000 }).catch(() => 0); await p.waitForTimeout(200); return { saved: await p.evaluate(() => LS.get('recSaved', 0)), toast: await p.evaluate(() => (document.querySelector('#rec-gone') || document.querySelector('#toast')).textContent) }; };
      vaultFor = await mk('outra-familia', 'quatro palavras da outra', 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
      let s = await del('outra-familia', 'quatro palavras da outra');
      ok(calls.includes('vault_del') && s.saved === 5 && /Era de outra família/.test(s.toast), 'apagar nome e frase: o acesso apagado era de outra família: o desta continua registado no telemóvel: ' + JSON.stringify(s));
      vaultFor = await mk('mae-da-bia', 'quatro palavras ao acaso', mySec);
      s = await del('mae-da-bia', 'quatro palavras ao acaso');
      ok(s.saved === 0 && /Acesso apagado do servidor/.test(s.toast) && !/outra família/.test(s.toast), 'apagar nome e frase: o acesso apagado era o desta família: o telemóvel esquece-o: ' + JSON.stringify(s));
      // an access that does not open with that name and phrase (damaged): nothing is known of it, so this family's access is kept
      vaultFor = 'QUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVo='; s = await del('qualquer-nome', 'quatro palavras ao acaso');
      ok(calls.includes('vault_del') && s.saved === 5 && /continua guardado/.test(s.toast) && !/Era de outra família/.test(s.toast), 'apagar nome e frase: um acesso que não se abre: o desta família continua registado, sem dizer de quem era: ' + JSON.stringify(s));
      // recovering with a name and phrase on a phone with a baby: «Não entrar» leaves nothing saved; «Entrar mesmo assim» saves it
      vaultFor = await mk('mae-da-bia', 'quatro palavras ao acaso', mySec);
      const rget = async () => { await p.evaluate(() => { document.body.classList.remove('open'); syncCfg = null; LS.set('sync', null); LS.set('recSaved', 0); setS({ name: 'Rita', dob: '2026-05-05' }, true); CLOUD_ACTIONS.recget(); }); await p.waitForTimeout(200); await p.fill('#rec-user', 'mae-da-bia'); await p.fill('#rec-pass', 'quatro palavras ao acaso'); await p.click('#sheet [data-a="recgetok"]'); await p.waitForTimeout(3000); };
      await rget(); ok(await p.evaluate(() => !!document.querySelector('#sheet #join-warn')), 'recuperar com nome e frase num telemóvel com um bebé: aparece o aviso');
      await p.click('#sheet .row [data-a="close"]'); await p.waitForTimeout(200);
      ok(await p.evaluate(() => !syncCfg && LS.get('recSaved', 0) === 0), 'recuperar e «Não entrar»: o telemóvel não fica a dizer que tem o acesso guardado');
      await rget(); await p.click('#sheet [data-a="joinok"]'); await p.waitForTimeout(1500);
      ok(await p.evaluate(() => !!syncCfg && LS.get('recSaved', 0) > 0), 'recuperar e «Entrar mesmo assim»: entra e o acesso fica registado');
      // the same account written with other capitals is the same account
      await p.evaluate(() => { document.body.classList.remove('open'); LS.set('gSaved', 'Mae@Example.com'); gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; CLOUD_ACTIONS.gdel(); }); await p.waitForTimeout(250);
      ok(await p.evaluate(() => !document.querySelector('#sheet #g-other')), 'apagar conta: a mesma conta com outras maiúsculas não é «outra conta»');
      ok(/Iniciar sessão cria a conta no servidor/.test(await p.evaluate(() => { document.body.classList.remove('open'); gTok = null; CLOUD_ACTIONS.gdel(); return document.querySelector('#sheet').textContent; })), 'apagar conta: a folha diz que iniciar sessão cria a conta no servidor');
      // "Recuperar com Google" with nothing saved: says that an account was made, with the button to delete it
      await p.evaluate(async () => { document.body.classList.remove('open'); gTok = { t: 't', uid: 'u', email: 'nova@example.com' }; await gLoad(); }); await p.waitForTimeout(300);
      ok(await p.evaluate(() => !!document.querySelector('#sheet #g-made') && !!document.querySelector('#sheet [data-a="gdel"]')), 'recuperar com Google sem nada guardado: diz que a conta foi criada e tem o botão para a apagar');
      await p.evaluate(() => { document.body.classList.remove('open'); gTok = { t: 't', uid: 'u', email: 'nova@example.com' }; gSaveSheet(); });
      ok(/já criou a conta no servidor/.test(await p.textContent('#sheet')), 'guardar com Google: a folha diz que a conta já foi criada');
      // the read-only mode also has the two delete buttons
      await p.evaluate(() => { document.body.classList.remove('open'); LS.set('viewer', true); tab = 'more'; msub = 'phone'; render(true); });
      ok(await p.evaluate(() => VIEWER() && !!document.querySelector('#view [data-a="gdel"]') && !!document.querySelector('#view [data-a="recdel"]')), 'apagar: os botões também aparecem no modo só de leitura');
      // ... and they work there: a real tap opens each sheet, and the delete goes to the server
      await p.evaluate(() => { document.querySelector('#view details').open = true; }); await p.click('#view [data-a="recdel"]'); await p.waitForTimeout(300);
      ok(await p.evaluate(() => document.body.classList.contains('open') && !!document.querySelector('#sheet #rec-user')), 'apagar (só de leitura): tocar em «Apagar o acesso com nome e frase» abre a folha');
      const nd = calls.filter(c => c === 'vault_del').length; vaultFor = await mk('outra-familia', 'quatro palavras da outra', 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
      await p.fill('#rec-user', 'outra-familia'); await p.fill('#rec-pass', 'quatro palavras da outra'); await p.click('#sheet [data-a="recdelok"]'); await p.waitForTimeout(3000);
      ok(calls.filter(c => c === 'vault_del').length === nd + 1, 'apagar (só de leitura): o toque em «Apagar» chega ao servidor');
      await p.evaluate(() => { document.body.classList.remove('open'); gTok = null; render(true); document.querySelector('#view details').open = true; }); await p.click('#view [data-a="gdel"]'); await p.waitForTimeout(300);
      ok(await p.evaluate(() => document.body.classList.contains('open') && !!document.querySelector('#sheet [data-a="gdelgo"]')), 'apagar (só de leitura): tocar em «Apagar a conta Google do servidor» abre a folha');
      await p.evaluate(() => { document.body.classList.remove('open'); gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; render(true); document.querySelector('#view details').open = true; }); await p.click('#view [data-a="gdel"]'); await p.waitForTimeout(300);
      await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(800);
      ok(calls.includes('gaccount_del'), 'apagar (só de leitura): «Apagar a conta do servidor» chega ao servidor');
      ok(p.errs.length === 0, 'apagar (segunda verificação): sem erros na página: ' + p.errs.join(' | '));
      await p.context().close();
    }
    // joining a family with a baby already on this phone: the sheet says so, by name, before anything changes; a baby with only a name and a date counts
    {
      const p = await page(b, 'pt', CASES.certo);
      const inv = await p.evaluate(() => 'AF2.' + syncCfg.sec);
      await p.evaluate(() => { syncCfg = null; LS.set('sync', null); for (const r of [...recs.values()]) if (r.id !== 'settings') recs.delete(r.id); cache = {}; setS({ name: 'Rita', dob: '2026-05-05' }, true); render(true); });
      const n0 = await p.evaluate(() => recs.size);
      await p.evaluate(c => cloudJoin(c), inv); await p.waitForTimeout(800);
      const sh = await p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').textContent : '');
      ok(/Este telemóvel já tem dados de um bebé/.test(sh) && /Rita/.test(sh) && /outro bebé/.test(sh) && /nome e a data de nascimento passam a ser os da família/.test(sh), 'entrar na família: bebé só com nome e data: aviso com o nome antes de entrar: ' + sh.slice(0, 220));
      ok(await p.evaluate(() => !syncCfg && S().name === 'Rita') && await p.evaluate(() => recs.size) === n0, 'entrar na família: nada muda antes de confirmar');
      await p.click('#sheet [data-a="close"]'); await p.waitForTimeout(200);
      ok(await p.evaluate(() => !syncCfg), 'entrar na família: «Não entrar» não liga a família');
      await p.evaluate(c => cloudJoin(c), inv); await p.waitForTimeout(800); await p.click('#sheet [data-a="joinok"]'); await p.waitForTimeout(1200);
      ok(await p.evaluate(() => !!syncCfg && syncCfg.cloud === 1), 'entrar na família: «Entrar mesmo assim» liga a família');
      await p.context().close();
      const q = await page(b, 'pt', CASES.certo); const inv2 = await q.evaluate(() => 'AF2.' + syncCfg.sec);
      await q.evaluate(() => { syncCfg = null; LS.set('sync', null); for (const r of [...recs.values()]) recs.delete(r.id); cache = {}; persist('core'); render(true); });
      await q.evaluate(c => cloudJoin(c), inv2); await q.waitForTimeout(800);
      ok(await q.evaluate(() => !!syncCfg && !document.querySelector('#sheet [data-a="joinok"]') && /a família ainda não tem nenhum/.test(document.querySelector('#sheet').textContent)), 'entrar na família: telemóvel sem bebé nenhum: entra sem pergunta, e diz que a família ainda não tem registos');
      await q.context().close();
    }
    // (terceira verificação independente) the QR or the link (#j=...), the date in the warning, and a confirmation that counts for one join only
    {
      const p = await page(b, 'pt', CASES.certo);
      const inv = await p.evaluate(() => 'AF2.' + syncCfg.sec);
      const prep = () => p.evaluate(() => { document.body.classList.remove('open'); syncCfg = null; LS.set('sync', null); for (const r of [...recs.values()]) if (r.id !== 'settings') recs.delete(r.id); cache = {}; setS({ name: 'Rita', dob: '2026-05-05' }, true); render(true); });
      await prep(); const n0 = await p.evaluate(() => recs.size);
      await p.evaluate(c => cloudJoin(c), inv); await p.waitForTimeout(800);
      ok(/Rita \(05\/05\/2026\)/.test(await p.textContent('#sheet')), 'entrar na família: o aviso diz o nome e a data de nascimento do bebé deste telemóvel');
      const link = async () => { await prep(); return p.evaluate(c => { location.hash = '#j=' + c; return joinFromLink(); }, inv); };
      ok(await link() && await p.evaluate(() => !!document.querySelector('#sheet #join-warn')) && /Rita \(05\/05\/2026\)/.test(await p.textContent('#sheet')), 'entrar pela ligação ou pelo QR: o mesmo aviso, com o nome e a data: ' + (await p.textContent('#sheet')).slice(0, 200));
      ok(await p.evaluate(() => !syncCfg && S().name === 'Rita') && await p.evaluate(() => recs.size) === n0 && await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a="linkjoin"]')].map(e => e.textContent).join()) === 'Entrar mesmo assim', 'entrar pela ligação: nada muda antes de confirmar, e o botão diz «Entrar mesmo assim»');
      await p.click('#sheet .row [data-a="close"]'); await p.waitForTimeout(200);
      ok(await p.evaluate(() => !syncCfg), 'entrar pela ligação: «Não entrar» não liga a família');
      await link(); await p.click('#sheet [data-a="linkjoin"]'); await p.waitForTimeout(1500);
      ok(await p.evaluate(() => !!syncCfg && syncCfg.cloud === 1), 'entrar pela ligação: «Entrar mesmo assim» liga a família');
      await p.evaluate(() => { LS.set('me', ''); me = ''; }); await link();
      ok(await p.evaluate(() => !!document.querySelector('#sheet #join-warn') && document.querySelectorAll('#sheet [data-a="linkjoin"][data-v]').length === 2 && !!document.querySelector('#sheet [data-a="close"].wide')), 'entrar pela ligação sem saber quem regista: o aviso, Pai e Mãe para entrar mesmo assim, e «Não entrar»');
      await p.evaluate(() => { LS.set('me', 'Mãe'); me = 'Mãe'; });
      // «Entrar mesmo assim» without network: the next join (even of another family) asks again
      await prep(); await p.evaluate(c => cloudJoin(c), inv); await p.waitForTimeout(800);
      await p.route(/rpc\/rec_pull/, r => r.abort()); await p.click('#sheet [data-a="joinok"]'); await p.waitForTimeout(1200); await p.unroute(/rpc\/rec_pull/);
      ok(await p.evaluate(() => !syncCfg) && /Sem ligação/.test(await p.evaluate(() => document.querySelector('#toast').textContent)), 'entrar mesmo assim sem rede: diz que não há ligação e não entra');
      await p.evaluate(c => cloudJoin(c), inv); await p.waitForTimeout(800);
      ok(await p.evaluate(() => !syncCfg && !!document.querySelector('#sheet #join-warn')), 'depois de uma falha de rede, a entrada seguinte volta a mostrar o aviso (a confirmação vale só uma vez)');
      await p.click('#sheet [data-a="joinok"]'); await p.waitForTimeout(1200); await p.evaluate(() => { syncCfg = null; LS.set('sync', null); });
      await p.evaluate(c => cloudJoin(c), inv); await p.waitForTimeout(800);
      ok(await p.evaluate(() => !syncCfg && !!document.querySelector('#sheet #join-warn')), 'depois de entrar mesmo assim, uma entrada seguinte volta a mostrar o aviso');
      ok(p.errs.length === 0, 'entrar (terceira verificação): sem erros na página: ' + p.errs.join(' | '));
      await p.context().close();
    }
    // a phone on the old GitHub sync also has the two delete buttons
    {
      const p = await page(b, 'pt', CASES.certo);
      await p.evaluate(() => { syncCfg = { owner: 'o', repo: 'r', token: 'x', key: null }; tab = 'more'; msub = 'family'; render(true); });
      ok(await p.evaluate(() => !!document.querySelector('#view [data-a="gdel"]') && !!document.querySelector('#view [data-a="recdel"]')), 'apagar: os botões também aparecem num telemóvel ligado pela sincronização antiga');
      await p.context().close();
    }
    // the texts in the other languages
    for (const lang of ['en', 'es', 'fr']) {
      const r = await page(b, lang, CASES.certo);
      await r.evaluate(() => { gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; tab = 'more'; msub = 'family'; render(true); CLOUD_ACTIONS.gdel(); }); await r.waitForTimeout(300);
      const t = await r.textContent('#sheet') + ' ' + await r.evaluate(() => (document.querySelector('#view details') || {}).textContent || '');
      const left = ['Apagar', 'Conta', 'do servidor', 'telemóvel', 'recuperação', 'sessão'].filter(w => t.includes(w)); ok(!left.length, `${lang}: apagar a conta: textos por traduzir: ${left} · ${t.slice(0, 200)}`);
      await r.context().route(/supabase\.co\/rest\/v1\/rpc\/gaccount_del/, x => x.fulfill({ status: 200, contentType: 'application/json', body: 'null' }));
      await r.evaluate(() => LS.set('gSaved', 'pai@example.com')); await r.click('#sheet [data-a="gdelok"]'); await r.waitForTimeout(700);
      const t2 = await r.textContent('#sheet'), left2 = ['Conta apagada', 'A conta', 'foram apagados', 'do servidor', 'continua guardado', 'Fechar'].filter(w => t2.includes(w));
      await r.evaluate(() => { document.body.classList.remove('open'); LS.set('gSaved', 'pai@example.com'); gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; CLOUD_ACTIONS.gdel(); }); await r.waitForTimeout(300);
      const t3 = await r.textContent('#sheet'), left3 = ['Não é a conta', 'telemóvel', 'guardou', 'Se continuares', 'Iniciar sessão', 'cria a conta'].filter(w => t3.includes(w));
      ok(await r.evaluate(() => !!document.querySelector('#sheet #g-other')) && !left3.length, `${lang}: aviso de outra conta traduzido: por traduzir ${left3} · ${t3.slice(0, 200)}`);
      await r.evaluate(() => { document.body.classList.remove('open'); gTok = null; CLOUD_ACTIONS.gdel(); }); const t4 = await r.textContent('#sheet');
      ok(!['Iniciar sessão cria', 'desistires'].some(w => t4.includes(w)) && t4.length > 40, `${lang}: «iniciar sessão cria a conta» traduzido: ${t4.slice(0, 200)}`);
      const inv = await r.evaluate(() => 'AF2.' + syncCfg.sec); await r.evaluate(() => { document.body.classList.remove('open'); syncCfg = null; setS({ name: 'Rita', dob: '2026-05-05' }, true); });
      await r.evaluate(c => cloudJoin(c), inv); await r.waitForTimeout(800); const t5 = await r.textContent('#sheet'), left5 = ['telemóvel', 'Ao entrar', 'família', 'mesmo assim', 'Não entrar', 'outro bebé'].filter(w => t5.includes(w));
      ok(/Rita/.test(t5) && !left5.length, `${lang}: aviso de entrar na família traduzido: por traduzir ${left5} · ${t5.slice(0, 200)}`);
      ok(/mae@example\.com/.test(t2) && /pai@example\.com/.test(t2) && !left2.length, `${lang}: conta apagada: a confirmação está traduzida e diz os emails: por traduzir ${left2} · ${t2.slice(0, 220)}`);
      await r.evaluate(async () => { document.body.classList.remove('open'); gTok = { t: 't', uid: 'u', email: 'nova@example.com' }; await gLoad(); }); await r.waitForTimeout(300); const t6 = await r.textContent('#sheet');
      await r.evaluate(() => { document.body.classList.remove('open'); gTok = { t: 't', uid: 'u', email: 'nova@example.com' }; gSaveSheet(); }); const t7 = await r.textContent('#sheet');
      await r.evaluate(c => { document.body.classList.remove('open'); syncCfg = null; LS.set('sync', null); location.hash = '#j=' + c; joinFromLink(); }, inv); await r.waitForTimeout(300); const t8 = await r.textContent('#sheet');
      const all = [t3, t4, t5, t6, t7, t8].join(' '), left6 = [lang === 'es' ? '' : 'Nada guardado', 'criou', 'desistires', 'podes apagá', 'início de sessão', 'telemóvel', 'Não entrar'].filter(w => w && all.includes(w)); // «Nada guardado» is also Spanish
      ok(!left6.length, `${lang}: «Nada guardado», «Guardar acesso com Google» e o aviso pela ligação traduzidos: por traduzir ${left6}`);
      const tu = lang === 'fr' ? (all.match(/(^|[\s«(])(tu|toi|ton|ta|tes|te)(?=[\s,.!?»)])|(^|[\s«(])t'(?=\w)|-toi\b|\btu as\b/gi) || []) : [], es = lang === 'es' ? (all.match(/teléfono|anotaci[oó]n/gi) || []) : [];
      ok(!tu.length && !es.length, `${lang}: as folhas novas usam o mesmo tratamento e as mesmas palavras que o resto da app («vous», «móvil», «registros»): ${tu.concat(es).join(', ')}`);
      await r.context().close();
    }
  }
  // the 5 languages: nothing left in Portuguese, the copy works
  for (const lang of ['pt-BR', 'en', 'es', 'fr']) {
    const p = await page(b, lang, CASES.semShare);
    const t = await diag(p) + ' ' + await p.textContent('#sheet h3');
    if (lang !== 'pt-BR') { const left = ['Ligação para o pediatra', 'Falta no servidor', 'O servidor responde', 'precisa de ser atualizado', 'continua a funcionar', 'Diagnóstico do servidor', 'Pronto.'].filter(w => t.includes(w)); ok(!left.length, `${lang}: textos por traduzir: ${left}`); }
    else ok(!/telemóvel/.test(t) && /celular/.test(t), `pt-BR: "celular": ${t.slice(0, 160)}`);
    ok(/share_get/.test(t), `${lang}: o nome da função em falta aparece`);
    ok(p.errs.length === 0, `${lang}: sem erros na página: ${p.errs.join(' | ')}`);
    await p.context().close();
  }
  await b.close();
  console.log(`Diagnóstico do servidor: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
