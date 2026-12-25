'use strict';
/* Ensaios do tester adversarial da versão 102, segunda ronda (duas janelas, dois bebés, recuperação, línguas), e as
   verificações que faltavam para quatro erros de propósito que os outros testes deixavam passar.
   Uso: node tests/assistente/adversarial2.test.js [filtro,filtro] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const only = process.argv[2] || ''; let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + JSON.stringify(d))); };
(async () => {
  const R = process.env.APP || path.join(__dirname, '../../web-beta'), srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(R, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  // a small server: families, records with one sequence for all of them (as rec_seq in schema.sql), vaults
  // uma janela que se recarrega demora mais com a máquina cheia: antes de cada pergunta espera-se que a app lá esteja, em vez de um tempo fixo
  const calma = p => { const e = p.evaluate.bind(p); p.evaluate = async (...a) => { await p.waitForFunction(() => document.readyState === 'complete' && typeof recs !== 'undefined' && typeof PROFILE !== 'undefined', null, { polling: 50, timeout: 15000 }).catch(() => { }); return e(...a); }; return p; };
  const mk = async ({ me = true, lang = 'pt' } = {}) => {
    const c = await b.newContext({ locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    p.calls = []; p.recs = []; p.vault = {}; p.seq = 0; p.hold = null; p.down = null;
    await c.route(/supabase\.co\//, async r => { const fn = (r.request().url().match(/rpc\/(\w+)/) || [])[1] || '?', a = JSON.parse(r.request().postData() || '{}'), j = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      p.calls.push([fn, a]); if (p.down && p.down(fn, a)) return r.abort().catch(() => {}); if (p.hold) await p.hold(fn, a);
      if (fn === 'rec_pull') return j(200, p.recs.filter(x => x.fam === a.p_fam && x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500).map(({ id, u, d, seq }) => ({ id, u, d, seq })));
      if (fn === 'rec_push') { for (const x of a.p_rows) { const o = p.recs.find(y => y.fam === a.p_fam && y.id === x.id); if (o) { if (x.u > o.u) Object.assign(o, x, { seq: ++p.seq }); } else p.recs.push({ fam: a.p_fam, ...x, seq: ++p.seq }); } return j(200, p.seq); }
      if (fn === 'vault_put') p.vault[a.p_id] = a.p_blob; if (fn === 'vault_get') return j(200, p.vault[a.p_id] || null); if (fn === 'vault_del') delete p.vault[a.p_id];
      return j(200, fn === 'gvault_get' ? p.gv || null : 1); });
    await p.addInitScript(([me, lang]) => { if (!localStorage.getItem('bt:hideInstall')) { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (me) s('me', 'Mãe'); s('ver', 9999); s('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(lang)); } }, [me, lang]);
    await p.goto(url); await p.waitForTimeout(500); return calma(p);
  };
  const baby = (p, name = 'Bia', dob = '2026-05-05', id = 'bia1') => p.evaluate(([name, dob, id]) => { setS({ name, dob }, true); put({ id, k: 'nappy', ts: Date.now() - 1e6, w: 1 }, true); render(true); }, [name, dob, id]);
  const famOf = (p, ch) => p.evaluate(async s => cloudFromSecret(s), ch.repeat(43));
  // puts records of a family on the server; at: the sequence number of the first
  const seed = async (p, cfg, list, at) => { const rows = await p.evaluate(async ([cfg, list]) => { const old = syncCfg; syncCfg = cfg; const o = []; for (const r of list) o.push({ id: r.id, u: r.u, d: await cloudEnc(r) }); syncCfg = old; return o; }, [cfg, list]); for (const r of rows) p.recs.push({ fam: cfg.fam, ...r, seq: at++ }); p.seq = Math.max(p.seq, at); };
  const copyOf = (name, dob, id, u) => ({ baby: { id: 'a'.repeat(16), name, dob }, recs: [{ id: 'settings', k: 'settings', name, dob, bw: 3.2, u }, { id, k: 'nappy', ts: Date.now() - 9e6, w: 1, u }] });
  // the encrypted file, made as bkMake does, and the real restore by passphrase
  const restore = (p, body) => p.evaluate(async body => { bkSheet(); const salt = crypto.getRandomValues(new Uint8Array(16)), key = await bkDerive('cegonha-azul-9', salt, 1000); await bkFromText(JSON.stringify({ app: 'bebe-copia', v: 1, made: Date.now(), n: body.recs.length, kdf: { alg: 'PBKDF2-SHA256', it: 1000, salt: bkB64(salt) }, chk: await bkSeal(key, BK_CHECK), data: await bkSeal(key, JSON.stringify(body)) })); document.querySelector('#bk-rp').value = 'cegonha-azul-9'; await BK_ACTIONS.bkrestore(); return document.querySelector('#bk-out').textContent; }, body);
  const N = 'familia1', F = 'quatro palavras ao acaso';
  const save = async (p, u, f) => { await p.evaluate(() => CLOUD_ACTIONS.recsave()); await p.fill('#rec-user', u); await p.fill('#rec-pass', f); await p.fill('#rec-pass2', f); await p.evaluate(() => CLOUD_ACTIONS.recsaveok()); return p.textContent('#sheet'); };
  const win = async p => { const q = calma(await p.context().newPage()); q.errs = []; q.on('pageerror', e => q.errs.push(e.message)); await q.goto(url); await q.waitForTimeout(500); return q; };
  const attach = (p, ch) => p.evaluate(async s => { cloudAttach(await cloudFromSecret(s)); await cloudSync(); }, ch.repeat(43));
  // what a family has on the server, opened with its key
  const open = (p, cfg) => p.evaluate(async ([cfg, rows]) => { const old = syncCfg; syncCfg = cfg; const o = []; for (const r of rows) o.push(await cloudDec(r.d)); syncCfg = old; return o; }, [cfg, p.recs.filter(r => r.fam === cfg.fam)]);
  const goBaby = async (p, id) => { await p.evaluate(id => localStorage.setItem('btp:cur', id), id); await p.reload(); await p.waitForTimeout(600); };
  const T = {
    async sairSoVer() { // leaving "só ver" takes the key of the encrypted copies with it
      const p = await mk(); await baby(p); await p.evaluate(async () => { await bkKeyPut({ salt: 'x' }); LS.set('viewer', true); LS.set('me', 'Visita'); }); const antes = await p.evaluate(async () => !!(await bkKeyGet()));
      await p.evaluate(() => { EXTRA_ACTIONS.viewleaveok(); }).catch(() => {}); await p.waitForTimeout(1500); ok('sair do modo só de leitura apaga a chave das cópias', antes && !await p.evaluate(async () => !!(await bkKeyGet())), { antes }); await p.context().close(); },
    async contaOutroBebe() { // the Google account deleted here held the other baby's access: that baby warns again; and saving over it warns first
      const p = await mk(); await baby(p); await attach(p, 'c'); await p.evaluate(() => { localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('bt2:gSaved', '"mae@example.com"'); gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; }); p.gv = 'eA=='; await p.evaluate(() => { gSaveSheet(); }); await p.waitForTimeout(400);
      ok('guardar numa conta Google que já tem uma família: a app avisa antes', /Esta conta já guarda o acesso de uma família/.test(await p.textContent('#sheet')), await p.textContent('#sheet')); await p.evaluate(async () => { gDelSheet(); await CLOUD_ACTIONS.gdelok(); });
      ok('apagar a conta Google: o outro bebé deixa de aparecer como guardado', await p.evaluate(() => !JSON.parse(localStorage.getItem('bt2:gSaved') || '""')), await p.evaluate(() => localStorage.getItem('bt2:gSaved'))); await p.context().close(); },
    async eOMesmo() { // "É o mesmo bebé": said once for this copy, it is not asked again
      const p = await mk(); await baby(p); await p.evaluate(() => { LS.set('bkBaby', 'c'.repeat(16)); }); const body = { baby: { id: 'b'.repeat(16), name: 'Bia', dob: '2026-05-05' }, recs: [{ id: 'settings', k: 'settings', name: 'Bia', dob: '2026-05-05', u: 5 }, { id: 'velho1', k: 'nappy', ts: Date.now() - 1e6, w: 1, u: 9 }] };
      const t = await restore(p, body); const tem = !!await p.$('#sheet [data-a="bksame"]'); if (tem) await p.click('#sheet [data-a="bksame"]'); await p.waitForTimeout(300); const t2 = await restore(p, body);
      ok('«É o mesmo bebé» fica dito para esta cópia', tem && await p.evaluate(() => LS.get('bkSame', []).length === 1) && !/É o mesmo bebé\?/.test(t2), [t, t2]); await p.context().close(); },
    async janelasEntrar() { // two windows of the same baby; one joins a family, the other logs a weight
      for (const two of [false, true]) {
        const p = await mk(); await baby(p, 'Bebé novo', '2026-06-06', 'meu1'); const V = await famOf(p, 'd'), u = Date.now() - 864e5;
        await seed(p, V, [{ id: 'settings', k: 'settings', name: 'Bia', dob: '2026-05-05', u }, { id: 'bia1', k: 'nappy', ts: u, w: 1, u }], 10);
        const q = two ? await win(p) : p; await p.evaluate(async s => { cloudJoin.ok = true; await cloudJoin('AF2.' + s); }, 'd'.repeat(43)); await p.waitForTimeout(1800); // the other window starts again
        const antes = await p.evaluate(() => S().name); await q.evaluate(() => { put({ id: 'peso1', k: 'growth', ts: Date.now(), date: Date.now(), kg: 4 }); }); await p.waitForTimeout(500); await p.evaluate(() => syncNow(true)); await p.waitForTimeout(800);
        const srv = (await open(p, V)).find(r => r.id === 'settings');
        ok((two ? 'duas janelas' : 'controlo, uma janela') + ': entrar numa família e registar um peso não muda o nome nem a data do bebé da família', antes === 'Bia' && srv.name === 'Bia' && srv.dob === '2026-05-05', { antes, servidor: [srv.name, srv.dob], ecra: await p.evaluate(() => S().name) }); await p.context().close(); } },
    async janelasTrocar() { // one window changes family, the other one stays (in memory) in the first
      for (const two of [false, true]) {
        const p = await mk(), A1 = await famOf(p, 'a'), B1 = await famOf(p, 'd'), u = Date.now() - 1e6; await attach(p, 'a'); const q = two ? await win(p) : null;
        await p.evaluate(() => A.unsync()); await p.evaluate(async s => { cloudJoin.ok = true; await cloudJoin('AF2.' + s); }, 'd'.repeat(43)); await p.waitForTimeout(1800);
        await seed(p, A1, [{ id: 'rui1', k: 'nappy', ts: u, w: 1, u }], p.seq + 5000); if (q) { await q.evaluate(() => syncNow(true)); await q.waitForTimeout(500); }
        await p.evaluate(() => syncNow(true)); await p.waitForTimeout(700); const ids = p.recs.filter(r => r.fam === B1.fam).map(r => r.id);
        const ecra = await p.evaluate(() => recs.has('rui1')); await p.evaluate(() => { const r = { ...recs.get('rui1') }; if (r.id) put({ ...r, d: 1 }); }); await p.evaluate(() => syncNow(true)); await p.waitForTimeout(500); const seg = p.recs.filter(r => r.fam === B1.fam).map(r => r.id);
        ok((two ? 'duas janelas' : 'controlo, uma janela') + ': sair de uma família e entrar noutra: um registo novo da primeira não aparece na segunda (nem lá chega ao ser corrigido)', !ecra && !seg.includes('rui1'), { noEcra: ecra, segunda: ids, segundaDepoisDeCorrigir: seg }); await p.context().close(); } },
    async janelasDesligar() { // "Desligar este telemóvel" in one window
      const p = await mk(); await baby(p); const A1 = await famOf(p, 'a'); await attach(p, 'a'); const q = await win(p); await p.evaluate(() => A.unsync()); await p.waitForTimeout(1200);
      const tp = await p.textContent('#toast'); await q.evaluate(() => { put({ id: 'depois1', k: 'nappy', ts: Date.now(), w: 1 }); }); await q.waitForTimeout(3500);
      ok('duas janelas: depois de «Desligar este telemóvel» numa, a outra deixa de enviar', !p.recs.some(r => r.fam === A1.fam && r.id === 'depois1'), { toast: tp, enviados: p.recs.map(r => r.id) }); await p.context().close(); },
    async janelasFantasma() { // baby 2 open in one window and removed in the other
      const p = await mk(); await baby(p); await p.evaluate(() => { localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('bt2:me', '"Mãe"'); localStorage.setItem('bt2:ver', '9999'); localStorage.setItem('bt2:hideInstall', 'true'); });
      const q = await win(p); await q.evaluate(() => { EXTRA_ACTIONS.babygo({ v: '2' }); }).catch(() => {}); await q.waitForTimeout(1200); await baby(q, 'Rui', '2026-01-01', 'rui1'); const pq = await q.evaluate(() => PROFILE);
      await p.evaluate(() => { EXTRA_ACTIONS.babydelok({ v: '2' }); }); await q.waitForTimeout(2000);
      const s = await q.evaluate(() => ({ perfil: PROFILE, lista: profIds() }));
      ok('bebé 2 aberto numa janela e removido na outra: a janela não fica num bebé que já não está na lista', pq === '2' && s.lista.includes(s.perfil), { antes: pq, ...s });
      await q.evaluate(() => { put({ id: 'fant1', k: 'nappy', ts: Date.now(), w: 1 }); }); await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => { EXTRA_ACTIONS.babyadd(); }).catch(() => {}); await p.waitForTimeout(1500);
      const n = await p.evaluate(() => ({ perfil: PROFILE, lista: profIds(), herdou: recs.has('fant1') })); ok('um bebé novo começa sem registos de outro', !n.herdou, n); await p.context().close(); },
    async janelasCheio() { // the restore does not fit: everything goes back, also with another window open
      for (const two of [false, true]) {
        const p = await mk(); await baby(p); const q = two ? await win(p) : p;
        await p.evaluate(() => { const f = Storage.prototype.setItem; window.__f = f; const process_wait = 0; Storage.prototype.setItem = function (k, v) { if (/^bt:b:/.test(k) && v.includes('cresc9')) { const t = Date.now(); while (Date.now() - t < +(process_wait || 0)); throw new Error('quota'); } return f.call(this, k, v); }; });
        const u = Date.now() - 1e6, body = { baby: { id: 'a'.repeat(16), name: 'Bia', dob: '2026-05-05' }, recs: [{ id: 'settings', k: 'settings', name: 'Bia', dob: '2026-05-05', u: 5 }, { id: 'velho1', k: 'nappy', ts: u, w: 1, u }, { id: 'cresc9', k: 'growth', ts: u, date: u, kg: 4, u }] };
        const t = await restore(p, body); await p.evaluate(() => { Storage.prototype.setItem = window.__f; }); await p.waitForTimeout(400); await q.evaluate(() => { put({ id: 'novo1', k: 'nappy', ts: Date.now(), w: 1 }); }); await p.waitForTimeout(400);
        // a record with an id that is not a time goes to the 1970 bucket, the same for 'velho1' and 'novo1'
        const d = await p.evaluate(() => Object.keys(localStorage).filter(k => /^bt:b:/.test(k)).some(k => localStorage[k].includes('velho1')));
        ok((two ? 'duas janelas' : 'controlo, uma janela') + ': cópia que não coube («Nada foi mudado»): nada dela fica no telemóvel', /Nada foi mudado/.test(t) && !d, { t, ficou: d }); await p.context().close(); } },
    async fraseDoisBebes() { // the same name and phrase for the two babies of this phone
      const p = await mk(); await baby(p); await attach(p, 'c'); await save(p, N, F); await p.evaluate(() => { localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('bt2:me', '"Mãe"'); localStorage.setItem('bt2:ver', '9999'); }); await goBaby(p, '2'); await baby(p, 'Rui', '2026-01-01', 'rui1'); await attach(p, 'd');
      const sh = await save(p, N, F), sec = await p.evaluate(async ([n, f, v]) => { const k = await recKeys(n, f), b = cunb64(v[k.id]); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, k.key, b.subarray(12))); }, [N, F, p.vault]);
      await goBaby(p, ''); const s = await p.evaluate(() => ({ recSaved: !!LS.get('recSaved', 0), avisa: cloudCardHtml().includes('não há forma de voltar aos registos') }));
      ok('mesmo nome e frase nos dois bebés: o acesso do primeiro não é substituído em silêncio', sec[0] === 'c' || s.avisa || /substitu|outro bebé|outra família/i.test(sh), { acessoNoServidor: sec[0] === 'c' ? 'Bia' : 'Rui', folha: sh.slice(0, 200), bia: s }); await p.context().close(); },
    async apagarFraseOutroBebe() { // the access of the other baby of this phone, deleted from this one
      const p = await mk(); await baby(p); await attach(p, 'c'); await save(p, N, F); await p.evaluate(() => { localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('bt2:me', '"Mãe"'); localStorage.setItem('bt2:ver', '9999'); }); await goBaby(p, '2');
      await p.evaluate(() => CLOUD_ACTIONS.recdel()); await p.fill('#rec-user', N); await p.fill('#rec-pass', F); await p.evaluate(() => CLOUD_ACTIONS.recdelok()); const t = await p.textContent('#toast'), left = Object.keys(p.vault).length; await goBaby(p, '');
      const s = await p.evaluate(() => ({ recSaved: !!LS.get('recSaved', 0), avisa: cloudCardHtml().includes('não há forma de voltar aos registos') }));
      ok('apagar, a partir de um bebé, o acesso com nome e frase do outro: o outro volta a avisar que está sem recuperação', left === 0 && !s.recSaved && s.avisa, { toast: t, noServidor: left, bia: s }); await p.context().close(); },
    async cancelarMeio() { // closing the sheet while the passphrase is being worked out
      const p = await mk(); await baby(p); const body = { baby: { id: 'a'.repeat(16), name: 'Bia', dob: '2026-05-05' }, recs: [{ id: 'settings', k: 'settings', name: 'Bia', dob: '2026-05-05', u: 5 }, { id: 'velho1', k: 'nappy', ts: Date.now() - 1e6, w: 1, u: 9 }] };
      await p.evaluate(() => { const l = JSON.stringify(1); LS.set('bkBaby', ''); }); await p.evaluate(async body => { bkSheet(); const salt = crypto.getRandomValues(new Uint8Array(16)), key = await bkDerive('cegonha-azul-9', salt, 3000000); await bkFromText(JSON.stringify({ app: 'bebe-copia', v: 1, made: Date.now(), n: 2, kdf: { alg: 'PBKDF2-SHA256', it: 3000000, salt: bkB64(salt) }, chk: await bkSeal(key, BK_CHECK), data: await bkSeal(key, JSON.stringify(body)) })); }, body);
      await p.fill('#bk-rp', 'cegonha-azul-9'); await p.click('#sheet [data-a="bkrestore"]'); await p.click('#sheet [data-a="close"]'); const fechada = await p.evaluate(() => !document.body.classList.contains('open') && !recs.has('velho1')); await p.waitForTimeout(6000);
      const s = await p.evaluate(() => ({ entrou: recs.has('velho1'), toast: document.querySelector('#toast').textContent })); ok('fechar a folha a meio de repor (antes de a cópia abrir): nada é reposto', fechada && !s.entrou, { fechada, ...s }); await p.context().close(); },
    async linguas() { // every sheet and message of 102, in the five languages: no Portuguese left (pt-BR: no European forms)
      for (const lang of ['pt-BR', 'en', 'es', 'fr']) { const p = await mk({ lang }); await baby(p); await attach(p, 'c'); const out = {};
        const grab = async (k, f, a) => { await p.evaluate(f, a); await p.waitForTimeout(120); out[k] = await p.evaluate(() => document.querySelector('#sheet').innerText); };
        await grab('gdel', () => CLOUD_ACTIONS.gdel()); await grab('gdelsheet', () => { gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; LS.set('gSaved', 'pai@example.com'); localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('bt2:gSaved', '"mae@example.com"'); localStorage.setItem('bt2:b:core', JSON.stringify([{ id: 'settings', k: 'settings', name: 'Rui', u: 5 }])); gDelSheet(); });
        await grab('gsave', () => gSaveSheet()); await grab('gload', () => gLoad()); await grab('gdelok', async () => { gDelSheet(); await CLOUD_ACTIONS.gdelok(); }); await grab('recdel', () => CLOUD_ACTIONS.recdel()); await grab('apart', () => viewApart('x')); await grab('join', () => openSheet(joinWarnHtml()));
        for (const kind of ['bk', 'imp']) for (const o of [{ name: 'Rui', dob: '2026-01-01' }, { name: '', dob: '' }, { name: 'Rui', dob: '', maybe: true }, { name: 'Rui', dob: '', maybe: true, wait: true }]) await grab(kind + JSON.stringify(o), ([o, k]) => { openSheet('<div id="bk-out"></div>'); bkOut(bkOtherHtml(o, k)); }, [o, kind]);
        await grab('cheio', () => { openSheet('<div id="bk-out"></div>'); bkOut(bkFullHtml() + '<p>' + bkLeft({ left: 3 }) + '</p>'); }); await grab('babydel', () => EXTRA_ACTIONS.babydel({ v: '2' })); await grab('news', () => EXTRA_ACTIONS.news()); await grab('erase', () => { openSheet(cloudEraseHtml()); document.querySelector('#sheet details').open = true; });
        for (const t of ['A chave das cópias deste bebé ainda não foi apagada: a app tenta outra vez ao abrir', 'Reinicia a app e tenta outra vez', 'Este telemóvel já tem dados de um bebé. Adiciona primeiro um bebé novo e usa lá o código.', 'Acesso apagado do servidor', 'Acesso antigo apagado do servidor. O acesso atual desta família continua guardado', 'Acesso apagado do servidor. O acesso desta família continua guardado', 'Acesso apagado do servidor. Era de outra família: o acesso desta continua guardado', 'O servidor não respondeu a tempo. Tenta de novo: se a conta já tiver sido apagada, a app diz.', 'Não foi possível apagar: tenta de novo', 'Não foi possível apagar: sem rede', 'A sessão expirou: inicia sessão outra vez', 'Não disponível na demonstração', 'Nada foi mudado.', 'Armazenamento cheio: exporta os dados']) { await p.evaluate(t => toast(t), t); out['toast ' + t] = await p.textContent('#toast'); }
        const re = lang === 'pt-BR' ? /telemóve|\becrã|ficheiro|palavra-passe|\bregisto|bebé(?![a-z])|(?<!com)partilh|(?<![A-Za-zÀ-ÿ])(és tu|pede-te|teu|tua|podes|queres|guardaste|desistires|apagares|repuseres|continuares|importares|adiciona|inicia sessão|usa lá|reinicia|liberta)(?![A-Za-zÀ-ÿ])/i : /(?<![A-Za-zÀ-ÿ])(não|cópia|telemóvel|apagad[oa]|apagar|família|registos|também|ficheiro|você|conta Google|nome e frase)(?![A-Za-zÀ-ÿ])/i;
        if (process.env.VER) console.log(lang, JSON.stringify(out, null, 1)); const badL = Object.entries(out).filter(([k, v]) => re.test(k.startsWith('news') ? v.slice(0, 420) : v)).map(([k, v]) => [k, v.split('\n').filter(x => re.test(x)).slice(0, 3)]);
        ok(lang + ': as folhas e mensagens da 102 sem português de Portugal por traduzir', !badL.length, badL); await p.context().close(); } },
  };
  for (const k in T) if (!only || only.split(',').includes(k)) try { await T[k](); } catch (e) { ok(k + ': o ensaio correu', false, String(e).slice(0, 400)); }
  await b.close(); srv.close(); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
