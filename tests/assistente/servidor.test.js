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
const ALL = ['fam_create', 'rec_pull', 'rec_push', 'fam_delete', 'vault_put', 'vault_get', 'vault_del', 'gvault_put', 'gvault_get', 'gvault_del', 'share_put', 'share_get', 'share_del'];
const CASES = {
  certo: { sv: { v: 1, fns: ALL, denied: [] } },
  antigo: { sv: 404 },
  semShare: { sv: { v: 1, fns: ALL.filter(f => f !== 'share_get'), denied: [] } },
  semPermissao: { sv: { v: 1, fns: ALL, denied: ['rec_push'] }, push: 401 },
  versaoVelha: { sv: { v: 0, fns: ALL, denied: [] } },
  semRede: { sv: 'abort' },
  erro500: { sv: 500 },
  estranho: { sv: '<html>' },
  jsonEstranho: { sv: { ok: true } },
  semSync: { sv: { v: 1, fns: ALL, denied: [] }, pull: 404 },
  // versão 101, depois da verificação independente da Parte 4
  semFamDelete: { sv: { v: 1, fns: ALL.filter(f => f !== 'fam_delete'), denied: [] } },
  offline: { sv: { v: 1, fns: ALL, denied: [] }, offline: true },
  r401: { sv: 401 },
  r403: { sv: 403 },
  html404: { sv: 'html404' },
  deniedTexto: { sv: { v: 1, fns: ALL, denied: 'rec_push' } },
  fnsObjetos: { sv: { v: 1, fns: ALL.map(f => ({ name: f })), denied: [] } },
  lento: { sv: 'slow' },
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
      if (v === 'html404') return r.fulfill({ status: 404, contentType: 'text/html', body: '<html><body>Not Found</body></html>' });
      if (v === 'slow') { await new Promise(ok => setTimeout(ok, 12e3)); return json(200, { v: 1, fns: ALL, denied: [] }).catch(() => {}); }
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
    if (name === 'certo') ok(/O servidor responde/.test(t) && /Versão 1 \(esta app espera a 1\)/.test(t) && (t.match(/Pronto\./g) || []).length === 4 && !fix, `${name}: tudo pronto: ${t}`);
    if (name === 'antigo') ok(/esquema antigo, sem versão/.test(t) && fix && /supabase\/schema\.sql/.test(t), `${name}: diz que é antigo e o que correr: ${t}`);
    if (name === 'semShare') ok(/Ligação para o pediatra: ⚠ Falta no servidor: share_get/.test(t) && (t.match(/Pronto\./g) || []).length === 3 && fix, `${name}: só o pediatra em falta: ${t}`);
    if (name === 'semPermissao') ok(/Sincronização da família: ⚠ Sem permissão para: rec_push/.test(t) && fix, `${name}: sem permissão mostrado: ${t}`);
    if (name === 'versaoVelha') ok(/Esquema: ⚠ Versão 0 \(esta app espera a 1\)/.test(t) && fix, `${name}: versão antiga, assinalada: ${t}`);
    if (name === 'semRede') ok(/Sem ligação ao servidor/.test(t) && !fix, `${name}: sem rede, sem pedir para atualizar: ${t}`);
    if (name === 'erro500') ok(/erro 500/.test(t) && !fix, `${name}: erro 500: ${t}`);
    if (name === 'jsonEstranho') ok(/Esquema: ⚠ A resposta do servidor não se percebe/.test(t) && fix && !/Pronto\./.test(t), `${name}: JSON sem a lista de funções, assinalado: ${t}`);
    if (name === 'estranho') ok(/Esquema: ⚠ A resposta do servidor não se percebe/.test(t) && fix && !/Pronto\./.test(t), `${name}: resposta estranha, assinalada: ${t}`);
    if (name === 'semFamDelete') ok(/Sincronização da família: ⚠ Falta no servidor: fam_delete/.test(t) && fix, `${name}: falta fam_delete, assinalado: ${t}`);
    if (name === 'offline') ok(/Sem ligação ao servidor/.test(t) && !/antigo/.test(t) && !fix, `${name}: telemóvel sem rede: sem ligação, não esquema antigo: ${t}`);
    if (name === 'r401' || name === 'r403') ok(/não deixa a app perguntar a versão/.test(t) && fix && /supabase\/schema\.sql/.test(t) && !/Sem ligação/.test(t), `${name}: recusado: diz o que correr: ${t}`);
    if (name === 'html404') ok(/erro 404/.test(t) && !/antigo/.test(t) && !fix, `${name}: um 404 que não é do PostgREST não é esquema antigo: ${t}`);
    if (name === 'deniedTexto' || name === 'fnsObjetos') ok(/A resposta do servidor não se percebe/.test(t) && !/Pronto\.|Falta no servidor/.test(t) && fix, `${name}: tipos errados, assinalado: ${t}`);
    if (name === 'lento') ok(/não respondeu a tempo/.test(t) && took < 13e3 && !fix, `${name}: rede lenta: diz que não respondeu a tempo (${took} ms): ${t}`);
    ok(/continua a funcionar/.test(t), `${name}: diz que a app continua a funcionar`);
    // the copied diagnosis: no family id, no keys, no records
    if (name === 'certo' || name === 'semShare') {
      await p.evaluate(() => { window.__clip = null; navigator.clipboard.writeText = x => { window.__clip = x; return Promise.resolve(); }; });
      await p.evaluate(() => EXTRA_ACTIONS.srvcopy()); const c = await p.evaluate(() => window.__clip) || '';
      ok(/Diagnóstico do servidor/.test(c) && /esquema esperado 1/.test(c) && /Funções: fam_create/.test(c), `${name}: o diagnóstico copia-se: ${c.slice(0, 120)}`);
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
