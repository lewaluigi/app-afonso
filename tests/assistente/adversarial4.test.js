'use strict';
/* Quarta volta do tester adversarial (versão 102). Cada ✗ é uma falha reproduzível. Uso: node tests/assistente/adversarial4.test.js [filtro] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const only = process.argv[2] || ''; let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c && !process.env.VER ? '' : ' · ' + JSON.stringify(d))); };
(async () => {
  const R = process.env.APP || path.join(__dirname, '../../web-beta'), srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(R, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  // servidor pequeno, com as regras do schema.sql. lost(fn): o servidor faz o pedido, mas a resposta perde-se no caminho
  const mk = async (lang = 'pt') => {
    const c = await b.newContext({ locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    p.recs = []; p.fams = {}; p.vault = {}; p.seq = 0; p.hold = null; p.lost = null;
    await c.route(/supabase\.co\//, async r => {
      const fn = (r.request().url().match(/rpc\/(\w+)/) || [])[1] || '?', a = JSON.parse(r.request().postData() || '{}'); if (p.hold) await p.hold(fn, a);
      const j = (s, o) => p.lost && p.lost(fn, a) ? r.abort().catch(() => {}) : r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      if (fn === 'fam_create') { p.fams[a.p_fam] = a.p_wkey; return j(200, null); }
      if (fn === 'fam_delete') { if (p.fams[a.p_fam] !== a.p_wkey) return j(400, { message: 'forbidden', code: 'P0001' }); delete p.fams[a.p_fam]; p.recs = p.recs.filter(x => x.fam !== a.p_fam); return j(200, null); }
      if (fn === 'rec_pull') return j(200, p.recs.filter(x => x.fam === a.p_fam && x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500).map(({ id, u, d, seq }) => ({ id, u, d, seq })));
      if (fn === 'rec_push') { if (p.fams[a.p_fam] !== a.p_wkey) return j(400, { message: 'forbidden', code: 'P0001' }); for (const x of a.p_rows) { const o = p.recs.find(y => y.fam === a.p_fam && y.id === x.id); if (o) { if (x.u > o.u) Object.assign(o, x, { seq: ++p.seq }); } else p.recs.push({ fam: a.p_fam, ...x, seq: ++p.seq }); } return j(200, p.seq); }
      if (fn === 'vault_put') { p.vault[a.p_id] = a.p_blob; return j(200, null); } if (fn === 'vault_get') return j(200, p.vault[a.p_id] || null); if (fn === 'vault_del') { delete p.vault[a.p_id]; return j(200, null); }
      return j(200, null); });
    await p.addInitScript(lang => { if (!localStorage.getItem('bt:hideInstall')) { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(lang)); } }, lang);
    await p.goto(url); await p.waitForTimeout(500); return p;
  };
  const baby = (p, name = 'Bia', dob = '2026-05-05', id = 'bia1') => p.evaluate(([name, dob, id]) => { setS({ name, dob }, true); put({ id, k: 'nappy', ts: Date.now() - 1e6, w: 1 }, true); render(true); }, [name, dob, id]);
  const fam = async p => { await p.evaluate(() => CLOUD_ACTIONS.famnew()); await p.waitForTimeout(500); return p.evaluate(() => syncCfg.sec); };
  const F = 'quatro palavras ao acaso', toast = p => p.textContent('#toast');
  const save = async (p, u, f = F) => { await p.evaluate(() => CLOUD_ACTIONS.recsave()); await p.fill('#rec-user', u); await p.fill('#rec-pass', f); await p.fill('#rec-pass2', f); await p.evaluate(() => CLOUD_ACTIONS.recsaveok()); return await toast(p) + ' | ' + await p.textContent('#sheet'); };
  const del = async (p, u, f = F) => { await p.evaluate(() => CLOUD_ACTIONS.recdel()); await p.fill('#rec-user', u); await p.fill('#rec-pass', f); await p.evaluate(() => CLOUD_ACTIONS.recdelok()); return await toast(p) + ' | ' + (await p.textContent('#sheet')).slice(0, 220); };
  const card = p => p.evaluate(() => ({ recSaved: !!LS.get('recSaved', 0), avisa: cloudCardHtml().includes('não há forma de voltar aos registos') }));
  const go = async (p, id) => { await p.evaluate(id => localStorage.setItem('btp:cur', id), id); await p.reload(); await p.waitForTimeout(600); };
  const T = {
    async soVerOutraConta() { // só ver: o botão «Usar outra conta Google» da folha de apagar a conta
      for (const viewer of [false, true]) { const p = await mk(); if (viewer) { await p.evaluate(() => { LS.set('viewer', true); LS.set('me', 'Visita'); }); await p.reload(); await p.waitForTimeout(500); }
        await p.evaluate(() => { gStart = async a => { window.__g = a; }; gTok = { t: 't', uid: 'u', email: 'errada@example.com' }; gDelSheet(); }); await p.click('#sheet [data-a="gswap"]'); await p.waitForTimeout(300); const r = await p.evaluate(() => [VIEWER(), window.__g || null, !!gTok]);
        ok((viewer ? 'só ver' : 'controlo, com registo') + ': «Usar outra conta Google» na folha de apagar a conta faz alguma coisa', r[0] === viewer && r[1] === 'del', { so_ver: r[0], inicio: r[1], continuaNaMesmaConta: r[2] }); await p.context().close(); } },
    async pastaLenta() { // Android: a cópia está a ser lida da pasta (lenta) e a pessoa sai da folha
      for (const outra of [false, true]) { const p = await mk(); await baby(p); await p.evaluate(async () => {
          const salt = bkB64(crypto.getRandomValues(new Uint8Array(16))), key = await bkDerive('cegonha-azul-9', bkU8(salt), 1000); await bkKeyPut({ key, salt, it: 1000 }); LS.set('bk', { mode: 'folder', folder: 'x', pk: 1, at: Date.now(), n: 1 });
          put({ id: 'apaguei1', k: 'nappy', ts: Date.now() - 5e6, w: 1 }, true); const c = await bkMake({ key, salt, it: 1000 }); recs.delete('apaguei1'); [...LS.get('buckets', [])].forEach(b => LS.set('b:' + b, bucketRecs(b))); cache = {};
          window.Capacitor = { PluginHeaders: [{ name: 'BackupFolder' }], nativePromise: (n, m) => m === 'read' ? new Promise(k => setTimeout(() => k({ data: c.text }), 1200)) : Promise.resolve({ files: [{ name: c.name }] }) }; bkSheet(); await BK_ACTIONS.bklist(); });
        const antes = await p.evaluate(() => recs.has('apaguei1')); await p.click('#sheet [data-a="bkread"]'); await p.click('#sheet [data-a="close"]'); if (outra) await p.evaluate(() => EXTRA_ACTIONS.babies()); await p.waitForTimeout(2500);
        const r = await p.evaluate(() => [recs.has('apaguei1'), document.querySelector('#sheet').innerText.slice(0, 80)]);
        ok('fechar a folha enquanto a cópia é lida da pasta' + (outra ? ', e abrir outra folha' : '') + ': nada é reposto', !antes && !r[0], { antes, entrou: r[0], folha: r[1] }); await p.context().close(); } },
    async googleSubstitui() { // a conta já guarda o acesso de outra família, e a pergunta ao servidor falha ou demora
      for (const como of ['responde', 'falha', 'demora']) { const p = await mk(); await baby(p); await fam(p); p.gv = 'OUTRA'; let solta; const porta = new Promise(k => solta = k);
        await p.route(/rpc\/gvault_/, async r => { const u = r.request().url(); if (/gvault_put/.test(u)) { p.gv = JSON.parse(r.request().postData()).p_blob; return r.fulfill({ status: 200, contentType: 'application/json', body: 'null' }); } if (como === 'falha') return r.abort(); if (como === 'demora') await porta; return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify('b3V0cmE') }).catch(() => {}); });
        await p.evaluate(() => { gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; gSaveSheet(); }); await p.waitForTimeout(400); const antes = await p.textContent('#sheet'); await p.fill('#g-pass', F); await p.fill('#g-pass2', F); await p.click('#sheet [data-a="gsaveok"]'); await p.waitForTimeout(2500); const depois = await p.textContent('#sheet'); solta();
        ok(`conta Google com o acesso de outra família, a pergunta ao servidor ${como}: não é substituído em silêncio`, p.gv === 'OUTRA' || /já guarda o acesso/.test(antes + depois), { substituido: p.gv !== 'OUTRA', depois: depois.slice(0, 120) }); await p.context().close(); } },
    async googleTrocaConta() { // o acesso passa da conta A para a conta B: o da A fica no servidor
      const p = await mk(); await baby(p); await fam(p); await p.evaluate(() => { LS.set('gSaved', 'a@example.com'); gTok = { t: 't', uid: 'u', email: 'b@example.com' }; gSaveSheet(); }); await p.waitForTimeout(300); const s1 = await p.textContent('#sheet'); await p.fill('#g-pass', F); await p.fill('#g-pass2', F); await p.click('#sheet [data-a="gsaveok"]'); await p.waitForFunction(() => LS.get('gSaved', '') === 'b@example.com' && !document.querySelector('#g-pass2'), null, { timeout: 20000 }).catch(() => { }); await p.waitForTimeout(300); const s2 = await p.textContent('#sheet');
      ok('guardar o acesso noutra conta Google: a app diz que o da primeira conta continua no servidor (como faz com nome e frase)', /a@example\.com/.test(s1 + s2), { s1: s1.slice(0, 260), s2, gSaved: await p.evaluate(() => LS.get('gSaved', '')) }); await p.context().close(); },
    async googleSemEmail() { // sessão sem email
      const p = await mk(); await baby(p); await fam(p); await p.evaluate(() => { gTok = { t: 't', uid: 'u', email: '' }; gSaveSheet(); }); await p.fill('#g-pass', F); await p.fill('#g-pass2', F); await p.click('#sheet [data-a="gsaveok"]'); await p.waitForTimeout(2000);
      await p.evaluate(() => gDelSheet()); const s1 = await p.textContent('#sheet'); await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(500); const r = await p.evaluate(() => [LS.get('gSaved', ''), document.querySelector('#sheet').textContent]);
      ok('conta Google sem email: apagada a conta, a app não continua a dizer que o acesso está guardado', r[0] === '' && !/Não é a conta/.test(s1), { s1: s1.slice(0, 260), gSaved: r[0], s2: r[1].slice(0, 260) }); await p.context().close(); },
    async sessaoExpirada() { // sessão do Google expirada (401) ao recuperar e ao guardar
      const p = await mk(); await p.route(/rpc\/gvault_/, r => r.fulfill({ status: 401, contentType: 'application/json', body: '{"code":"PGRST301","message":"JWT expired"}' })); const t = [];
      await p.evaluate(() => { gStart = async a => { window.__g = a; }; gTok = { t: 'velho', uid: 'u', email: 'a@example.com' }; }); for (let i = 0; i < 2; i++) { await p.evaluate(() => CLOUD_ACTIONS.gget()); await p.waitForTimeout(300); t.push(await toast(p)); }
      const r = await p.evaluate(() => [!!gTok, window.__g || null, document.body.classList.contains('open')]); ok('sessão do Google expirada ao tocar em «Recuperar com Google»: a app deixa iniciar sessão outra vez', !r[0] || !!r[1] || r[2], { avisos: t, continuaComASessaoVelha: r[0] }); await p.context().close(); },
    async diagnosticoFechado() { // o servidor demora; a pessoa fecha a folha e volta a tocar
      const p = await mk(); await p.route(/rpc\/schema_version/, () => {}); await p.evaluate(() => { tab = 'more'; msub = 'help'; render(true); }); await p.click('#view [data-a="srvdiag"]'); await p.waitForTimeout(300); await p.click('#sheet [data-a="close"]'); await p.waitForTimeout(900); await p.click('#view [data-a="srvdiag"]'); await p.waitForTimeout(500);
      const r = await p.evaluate(() => [document.body.classList.contains('open'), document.querySelector('#toast').classList.contains('on')]); ok('diagnóstico do servidor: fechado a meio e tocado outra vez, abre', r[0] || r[1], { folhaAberta: r[0], aviso: r[1] }); await p.context().close(); },
    async erroPendurado() { // o servidor responde 500 e o corpo nunca acaba (ligação presa)
      const p = await mk(); await baby(p); await fam(p); const r = await p.evaluate(async () => { const f = window.fetch, st = window.setTimeout; window.setTimeout = (g, t, ...a) => st(g, t >= 15e3 ? 1000 : t, ...a); window.fetch = async (u, o) => new Response(new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode('{"mess')); if (o && o.signal) o.signal.addEventListener('abort', () => c.error(new DOMException('x', 'AbortError'))); } }), { status: 500 }); const x = await Promise.race([cloudRpc('rec_pull', {}).then(() => 'ok', e => 'erro: ' + e.message), new Promise(k => st(() => k('PRESO'), 4000))]); window.fetch = f; window.setTimeout = st; return x; });
      ok('servidor que responde com erro e prende a ligação a meio: o pedido acaba (limite de tempo)', r !== 'PRESO', r); await p.context().close(); },
    async importarRepetidos() { // ficheiro com o mesmo registo duas vezes, sem espaço no telemóvel
      const p = await mk(); await baby(p); const r = await p.evaluate(() => { const st = recs.get('settings'), f = Storage.prototype.setItem, u = Date.now() - 1e6; Storage.prototype.setItem = function (k, v) { if (/^bt:b:/.test(k) && v.includes('cresc9')) throw new Error('quota'); return f.call(this, k, v); };
        importRecs([{ ...st }, { id: 'rep1', k: 'nappy', ts: u, w: 1, u }, { id: 'rep1', k: 'nappy', ts: u, w: 1, d: 1, u: u + 1 }, { id: 'cresc9', k: 'growth', ts: u, date: u, kg: 4, u }]); Storage.prototype.setItem = f; return [document.querySelector('#sheet').textContent.slice(0, 160), recs.has('rep1'), Object.keys(localStorage).some(k => /^bt:b:/.test(k) && localStorage[k].includes('rep1'))]; });
      ok('importar um ficheiro com um registo repetido que não cabe («Nada foi mudado»): nada fica', /Nada foi mudado/.test(r[0]) && !r[1] && !r[2], r); await p.context().close(); },
    async sairSoVerSegundo() { // família «só ver» aberta à parte (bebé 2); sair e voltar ao bebé 1
      const p = await mk(); await baby(p); await p.evaluate(() => { localStorage.setItem('btp:list', '["","2"]'); for (const [k, v] of [['viewer', true], ['me', 'Visita'], ['ver', 9999], ['hideInstall', true]]) localStorage.setItem('bt2:' + k, JSON.stringify(v)); }); await go(p, '2'); await p.evaluate(() => EXTRA_ACTIONS.viewleaveok()).catch(() => {}); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ perfil: PROFILE, lista: profIds(), folhaAberta: document.body.classList.contains('open'), folha: document.querySelector('#sheet').innerText.slice(0, 300), bia: JSON.stringify(localStorage['bt:b:core']).includes('Bia') }));
      // o que se pode tocar à vista: a folha tapa o cabeçalho; sem escolher quem regista, nada leva de volta
      r.botoes = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a]')].map(x => x.dataset.a)); r.recarregar = (await p.reload(), await p.waitForTimeout(600), await p.evaluate(() => PROFILE));
      const volta = r.perfil === '' || r.recarregar === '' || r.botoes.some(x => /^bab/.test(x)); r.depoisDeEscolherMae = await p.evaluate(() => { const m = document.querySelector('#sheet [data-a="setme"][data-v="Mãe"]'); if (m) m.click(); return [me, profIds(), !!document.querySelector('#hdr [data-a="babies"]')]; });
      ok('sair do modo só de leitura aberto à parte: volta ao bebé deste telemóvel, ou há um botão para lá ir', volta && r.bia, r); await p.context().close(); },
    async errosTraduzidos() { // os erros do servidor na sincronização e ao apagar, em cada língua
      for (const lang of ['pt-BR', 'en', 'es', 'fr']) { const p = await mk(lang); await baby(p); await fam(p); let modo; await p.route(/rpc\/(fam_delete|rec_pull)/, r => modo === 'rede' ? r.abort() : r.fulfill({ status: modo[0], contentType: 'application/json', body: JSON.stringify(modo[1]) })); const out = [];
        for (modo of [[500, {}], [404, { code: 'PGRST202' }], [401, { code: '42501' }], [400, { message: 'family_full' }], [503, {}], 'rede']) { await p.evaluate(() => CLOUD_ACTIONS.famdeleteok()); out.push(await toast(p)); await p.evaluate(() => syncNow(true)); out.push(await toast(p)); await p.evaluate(() => { tab = 'more'; msub = 'family'; render(true); }); out.push(await p.evaluate(() => (document.querySelector('#view small') || {}).textContent)); }
        await p.evaluate(() => { syncSt.err = 'O servidor não respondeu'; render(true); toast('Sincronização: O servidor não respondeu'); }); out.push(await toast(p), await p.evaluate(() => document.querySelector('#view small').textContent)); await p.evaluate(() => toast('Não foi possível apagar: O servidor não respondeu')); out.push(await toast(p));
        const re = lang === 'pt-BR' ? /telemóvel|registo|ser atualizado \(Mais › Ajuda.*partilha|família atingiu o limite de registos/ : /Não foi|servidor (?:precisa|recusou|não)|Sincronização:|Sem (?:ligação|permissão)|ligação|A família|Mais ›|Erro:|exporta os/; const m = [...new Set(out.filter(t => re.test(t)))];
        ok(lang + ': erros do servidor traduzidos na sincronização e ao apagar a família', !m.length, m); if (process.env.VER) console.log(out); await p.context().close(); } },
  };
  for (const k in T) if (!only || only.split(',').includes(k)) try { await T[k](); } catch (e) { ok(k + ': o ensaio correu', false, String(e).slice(0, 500)); }
  await b.close(); srv.close(); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
