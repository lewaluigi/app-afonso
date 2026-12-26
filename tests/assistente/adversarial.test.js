'use strict';
/* Ensaios do tester adversarial (versão 102). Cada ✗ é uma falha reproduzível. Uso: node tests/assistente/adversarial.test.js [filtro] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const only = process.argv[2] || ''; let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : ' · ' + JSON.stringify(d))); };
(async () => {
  const R = process.env.APP || path.join(__dirname, '../../web-beta'), srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(R, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  // a small server: families, records with one sequence for all of them (as rec_seq in schema.sql), vaults
  const mk = async ({ me = true, lang = 'pt' } = {}) => {
    const c = await b.newContext({ locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
    p.calls = []; p.recs = []; p.vault = {}; p.seq = 0; p.hold = null; p.down = null;
    await c.route(/supabase\.co\//, async r => { const fn = (r.request().url().match(/rpc\/(\w+)/) || [])[1] || '?', a = JSON.parse(r.request().postData() || '{}'), j = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {});
      p.calls.push([fn, a]); if (p.down && p.down(fn, a)) return r.abort().catch(() => {}); if (p.hold) await p.hold(fn, a);
      if (fn === 'rec_pull') return j(200, p.recs.filter(x => x.fam === a.p_fam && x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500).map(({ id, u, d, seq }) => ({ id, u, d, seq })));
      if (fn === 'rec_push') { for (const x of a.p_rows) { const o = p.recs.find(y => y.fam === a.p_fam && y.id === x.id); if (o) { if (x.u > o.u) Object.assign(o, x, { seq: ++p.seq }); } else p.recs.push({ fam: a.p_fam, ...x, seq: ++p.seq }); } return j(200, p.seq); }
      if (fn === 'vault_put') p.vault[a.p_id] = a.p_blob; if (fn === 'vault_get') return j(200, p.vault[a.p_id] || null); if (fn === 'vault_del') delete p.vault[a.p_id];
      return j(200, fn === 'gvault_get' ? null : 1); });
    await p.addInitScript(([me, lang]) => { if (!localStorage.getItem('bt:hideInstall')) { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (me) s('me', 'Mãe'); s('ver', 9999); s('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(lang)); } }, [me, lang]);
    await p.goto(url); await p.waitForTimeout(500); return p;
  };
  const baby = (p, name = 'Bia', dob = '2026-05-05', id = 'bia1') => p.evaluate(([name, dob, id]) => { setS({ name, dob }, true); put({ id, k: 'nappy', ts: Date.now() - 1e6, w: 1 }, true); render(true); }, [name, dob, id]);
  const famOf = (p, ch) => p.evaluate(async s => cloudFromSecret(s), ch.repeat(43));
  // puts records of a family on the server; at: the sequence number of the first
  const seed = async (p, cfg, list, at) => { const rows = await p.evaluate(async ([cfg, list]) => { const old = syncCfg; syncCfg = cfg; const o = []; for (const r of list) o.push({ id: r.id, u: r.u, d: await cloudEnc(r) }); syncCfg = old; return o; }, [cfg, list]); for (const r of rows) p.recs.push({ fam: cfg.fam, ...r, seq: at++ }); p.seq = Math.max(p.seq, at); };
  const copyOf = (name, dob, id, u) => ({ baby: { id: 'a'.repeat(16), name, dob }, recs: [{ id: 'settings', k: 'settings', name, dob, bw: 3.2, u }, { id, k: 'nappy', ts: Date.now() - 9e6, w: 1, u }] });
  // the encrypted file, made as bkMake does, and the real restore by passphrase
  const restore = (p, body) => p.evaluate(async body => { bkSheet(); const salt = crypto.getRandomValues(new Uint8Array(16)), key = await bkDerive('cegonha-azul-9', salt, 1000); await bkFromText(JSON.stringify({ app: 'bebe-copia', v: 1, made: Date.now(), n: body.recs.length, kdf: { alg: 'PBKDF2-SHA256', it: 1000, salt: bkB64(salt) }, chk: await bkSeal(key, BK_CHECK), data: await bkSeal(key, JSON.stringify(body)) })); document.querySelector('#bk-rp').value = 'cegonha-azul-9'; await BK_ACTIONS.bkrestore(); return document.querySelector('#bk-out').textContent; }, body);
  const T = {
    async definicoes() { // new phone, one setting touched (never the baby), then the copy
      const p = await mk(); await p.evaluate(() => { tab = 'more'; msub = 'app'; for (const m of ['baby', 'app', 'settings', 'all', 'modules', '']) { msub = m; render(true); if (document.querySelector('#view [data-s="solids"]')) break; } }); const box = await p.$('#view [data-s="solids"]'); if (box) await box.evaluate(e => e.click()); else await p.evaluate(() => setS({ solids: true }, true)); console.log('  (Sólidos ligado ' + (box ? 'no ecrã' : 'por setS') + ')');
      const t = await restore(p, copyOf('Rui', '2026-01-01', 'rui1', Date.now() - 864e5)), s = await p.evaluate(() => [S().name, S().dob, S().bw, recs.has('rui1')]);
      ok('telemóvel novo com uma definição mudada (não o bebé): repor a cópia traz o nome, a data e o peso', s[0] === 'Rui' && s[1] === '2026-01-01' && s[2] === 3.2, [s, t]); await p.context().close(); },
    async definicoesCopiaAntiga() { // the same with a copy made by 101 (no baby id): the control
      const p = await mk(); await p.evaluate(() => setS({ solids: true }, true)); const c = copyOf('Rui', '2026-01-01', 'rui1', Date.now() - 864e5); delete c.baby; const t = await restore(p, c), s = await p.evaluate(() => [S().name, S().dob]);
      ok('controlo: o mesmo com uma cópia feita na 101 (sem identificador do bebé) traz o nome e a data', s[0] === 'Rui' && s[1] === '2026-01-01', [s, t]); await p.context().close(); },
    async cheio() { // the copy did not fit: its baby must not become this profile's
      const p = await mk(); const body = copyOf('Rui', '2026-01-01', 'rui1', Date.now() - 864e5);
      await p.evaluate(() => { const f = Storage.prototype.setItem; window.__f = f; Storage.prototype.setItem = function (k, v) { if (/^bt:b:/.test(k) && v.includes('rui1')) throw new Error('quota'); return f.call(this, k, v); }; });
      const t1 = await restore(p, body); await p.evaluate(() => { Storage.prototype.setItem = window.__f; });
      ok('sem espaço: diz que nada foi mudado (preparação)', /Nada foi mudado/.test(t1), t1);
      await baby(p); const t2 = await restore(p, body), s = await p.evaluate(() => [S().name, recs.has('rui1')]);
      ok('cópia do Rui que não coube num perfil vazio; o perfil passa a ser da Bia; a cópia do Rui volta a avisar', /outro bebé/.test(t2) && !s[1], [t2, s]); await p.context().close(); },
    async corrida() { // wrong family joined, left while its first sync was still running, right one joined
      const p = await mk(), A1 = await famOf(p, 'a'), B1 = await famOf(p, 'd'), u = Date.now() - 1e6;
      await seed(p, B1, [{ id: 'settings', k: 'settings', name: 'Rui', dob: '2026-08-08', u }, { id: 'rui1', k: 'nappy', ts: u, w: 1, u }], 10); await seed(p, A1, [{ id: 'outro1', k: 'nappy', ts: u, w: 1, u }], 5000);
      let go; const gate = new Promise(k => go = k); p.hold = (fn, a) => fn === 'rec_pull' && a.p_fam === A1.fam && a.p_since < 1e14 ? gate : null;
      await p.evaluate(s => cloudJoin('AF2.' + s), 'a'.repeat(43)); await p.waitForTimeout(300); await p.evaluate(() => A.unsync()); await p.evaluate(s => cloudJoin('AF2.' + s), 'd'.repeat(43)); go(); await p.waitForTimeout(800);
      for (let i = 0; i < 3; i++) await p.evaluate(() => syncNow(true)); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(800); await p.evaluate(() => syncNow(true)); await p.waitForTimeout(500);
      const s = await p.evaluate(() => ({ nome: S().name, rui: recs.has('rui1'), outro: recs.has('outro1'), csince: LS.get('csince'), cfull: LS.get('cfull'), err: syncSt.err, ligado: !!syncCfg }));
      ok('sair de uma família e entrar noutra com a primeira sincronização a meio: os registos da segunda chegam', s.rui && s.nome === 'Rui', s); await p.context().close(); },
    async corridaEnvio() { // the same while records are being sent
      const p = await mk(); await baby(p); const A1 = await famOf(p, 'a'), B1 = await famOf(p, 'd'); let go; const gate = new Promise(k => go = k); p.hold = (fn, a) => fn === 'rec_push' && a.p_fam === A1.fam ? gate : null;
      await p.evaluate(async s => { cloudAttach(await cloudFromSecret(s)); syncNow(); }, 'a'.repeat(43)); await p.waitForTimeout(400); await p.evaluate(() => A.unsync());
      await p.evaluate(async s => { cloudJoin.ok = true; await cloudJoin('AF2.' + s); }, 'd'.repeat(43)); go(); await p.waitForTimeout(800); for (let i = 0; i < 3; i++) await p.evaluate(() => syncNow(true)); await p.waitForTimeout(400);
      const ids = p.recs.filter(r => r.fam === B1.fam).map(r => r.id); ok('trocar de família com um envio a meio: os registos do telemóvel chegam à família nova', ids.includes('bia1'), { ids, cs: await p.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter(k => /bt:cs:/.test(k)).map(k => [k, localStorage[k]]))), dirty: await p.evaluate(() => LS.get('dirty')) }); await p.context().close(); },
    async nomeFrase() { // "Alterar nome e frase" and then deleting
      const p = await mk(); await baby(p); await p.evaluate(async s => { cloudAttach(await cloudFromSecret(s)); await cloudSync(); }, 'c'.repeat(43));
      const save = async (u, f) => { await p.evaluate(() => CLOUD_ACTIONS.recsave()); await p.fill('#rec-user', u); await p.fill('#rec-pass', f); await p.fill('#rec-pass2', f); await p.evaluate(() => CLOUD_ACTIONS.recsaveok()); };
      const del = async (u, f) => { await p.evaluate(() => CLOUD_ACTIONS.recdel()); await p.fill('#rec-user', u); await p.fill('#rec-pass', f); await p.evaluate(() => CLOUD_ACTIONS.recdelok()); return p.evaluate(() => document.querySelector('#toast').textContent); };
      await save('familia1', 'quatro palavras ao acaso'); await save('familia2', 'outras palavras ao calhas'); const left = Object.keys(p.vault).length; const sh = await p.textContent('#sheet');
      ok('«Alterar nome e frase»: o acesso antigo sai do servidor, ou a app diz que lá fica', left === 1 || /antig|anterior/i.test(sh), { acessos: left, folha: sh });
      const t = await del('familia1', 'quatro palavras ao acaso'), s = await p.evaluate(() => [LS.get('recSaved', 0), cloudCardHtml().includes('não há forma de voltar aos registos')]);
      ok('apagar o acesso antigo: a app continua a saber que o novo existe', Object.keys(p.vault).length === 1 && s[0] && !s[1], { acessos: Object.keys(p.vault).length, toast: t, recSaved: s[0], dizSemAcesso: s[1] }); await p.context().close(); },
    async chave() { // the key could not be deleted
      const p = await mk(); await baby(p); await p.evaluate(async () => { localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('bt2:me', '"Pai"'); const db = await bkIdb(); await new Promise(k => { const t = db.transaction(BK_ST, 'readwrite'); t.objectStore(BK_ST).put({ salt: 'x' }, 'bt2:key'); t.oncomplete = k; }); });
      const lp = await p.evaluate(() => { const o = IDBObjectStore.prototype.delete; window.__o = o; IDBObjectStore.prototype.delete = function () { this.transaction.abort(); }; EXTRA_ACTIONS.babydelok({ v: '2' }); return profIds(); }); await p.waitForTimeout(500);
      const t = await p.evaluate(() => { IDBObjectStore.prototype.delete = window.__o; return document.querySelector('#toast').textContent; }); await p.reload(); await p.waitForTimeout(6000);
      const s = await p.evaluate(async () => { const db = await bkIdb(); const k = await new Promise(k => { const q = db.transaction(BK_ST).objectStore(BK_ST).get('bt2:key'); q.onsuccess = () => k(!!q.result); }); EXTRA_ACTIONS.babies(); return { chave: k, podeRemover: profIds().includes('2') }; });
      ok('a chave não foi apagada e a app diz «tenta outra vez»: há como tentar (ou a app apaga-a ao reiniciar)', !s.chave || s.podeRemover, { toast: t, ...s }); await p.context().close(); },
    async chaveNova() { // a key turned on after a deletion that failed: the next start must not delete it
      const p = await mk(); await baby(p); await p.evaluate(async () => { bkDropSet([bkId()]); await bkKeyPut({ salt: 'novo' }); }); await p.reload(); await p.waitForTimeout(3000);
      ok('uma chave ligada depois de uma remoção por acabar não é apagada no arranque seguinte', await p.evaluate(async () => { const k = await bkKeyGet(); return !!k && k.salt === 'novo' && !bkDropGet().length; })); await p.context().close(); },
    async janelas() { // two windows of the same browser: up to 101 the last one to write erased what the other had logged
      for (const fam of [false, true]) {
        const p = await mk(); await baby(p); if (fam) { await p.evaluate(async s => { cloudAttach(await cloudFromSecret(s)); await cloudSync(); }, 'e'.repeat(43)); }
        const q = await p.context().newPage(); await q.goto(url); await q.waitForTimeout(500);
        const n = (w, id) => w.evaluate(id => { put({ id, k: 'nappy', ts: Date.now(), w: 1 }); }, id), ids = w => w.evaluate(() => [...recs.values()].filter(r => r.k === 'nappy' && !r.del).map(r => r.id).sort().join());
        for (const id of ['j1', 'j2', 'j3']) await n(p, id); await n(q, 'j4'); await n(p, 'j5'); const t = 'bia1,j1,j2,j3,j4,j5'; for (let i = 0; i < 100 && (await ids(p) !== t || await ids(q) !== t); i++) await p.waitForTimeout(100); // (o aviso entre janelas demora com o processador ocupado)
        ok('duas janelas' + (fam ? ' com família' : '') + ': cada uma mostra o que a outra registou', await ids(p) === t && await ids(q) === t, [await ids(p), await ids(q)]);
        // the event has not arrived: the write itself must look at the disk first
        const r = await p.evaluate(() => { const b = bucketOf(recs.get('j1')), L = LS.get('b:' + b); L.push({ id: 'j6', k: 'nappy', ts: Date.now(), w: 1, u: Date.now() }); L.find(x => x.id === 'j2').w = 0; L.find(x => x.id === 'j2').u += 1e4; localStorage.setItem(LS.pre + 'b:' + b, JSON.stringify(L)); put({ id: 'j7', k: 'nappy', ts: Date.now(), w: 1 }, true); const D = LS.get('b:' + b); return [D.map(x => x.id).sort().join(), D.find(x => x.id === 'j2').w]; });
        ok('duas janelas' + (fam ? ' com família' : '') + ': escrever antes de saber da outra não apaga nada e fica a versão mais nova', r[0] === t + ',j6,j7' && !r[1], r);
        await q.evaluate(() => { const r = { ...recs.get('j1'), del: 1 }; put(r); }); await p.waitForTimeout(300); await n(p, 'j8'); await p.waitForTimeout(300); const x = await q.evaluate(() => recs.get('j1').del); if (fam) { await p.evaluate(() => syncNow(true)); await p.waitForTimeout(600); }
        await p.reload(); await p.waitForTimeout(600); ok('duas janelas' + (fam ? ' com família' : '') + ': o que uma apagou não volta pela outra', x && await ids(p) === 'bia1,j2,j3,j4,j5,j6,j7,j8', await ids(p));
        if (fam) { const s = new Set(p.recs.map(r => r.id)); ok('duas janelas com família: tudo chega ao servidor, uma vez', ['bia1', 'j1', 'j2', 'j3', 'j4', 'j5', 'j6', 'j7', 'j8'].every(i => s.has(i)) && s.size === p.recs.length, [...s]); }
        else { // the baby erased in one window: the other must not write it back
          await q.evaluate(() => { const pre = LS.pre; Object.keys(localStorage).filter(k => k.startsWith(pre)).forEach(k => localStorage.removeItem(k)); }); await p.waitForTimeout(1200); await p.waitForFunction(() => document.readyState === 'complete' && typeof recs !== 'undefined'); // the page starts again: on a slow machine it may still be opening
          ok('apagar o bebé numa janela: a outra recomeça e não o volta a escrever', await p.evaluate(() => !recs.has('j2') && !Object.keys(localStorage).some(k => k.startsWith(LS.pre + 'b:') && localStorage[k].includes('"j2"'))), await ids(p)); }
        ok('duas janelas' + (fam ? ' com família' : '') + ': sem erros', !p.errs.length, p.errs); await p.context().close(); } },
    async verAparte() { // the view-only family opened apart with no network, and something typed meanwhile
      const p = await mk(); await baby(p); const V = await famOf(p, 'd'), u = Date.now() - 1e6; await seed(p, V, [{ id: 'rui1', k: 'nappy', ts: u, w: 1, u }], 10);
      await p.evaluate(c => cloudJoin(c, true), `AV2.${V.fam}.${V.enc}`); p.down = () => true; await p.click('#sheet [data-a="viewapart"]'); await p.waitForTimeout(2500);
      const s1 = await p.evaluate(() => ({ perfil: PROFILE, folha: document.body.classList.contains('open') ? document.querySelector('#sheet').textContent.slice(0, 150) : '', toast: document.querySelector('#toast').textContent, ver: VIEWER(), me, ecra: document.querySelector('#view').textContent.slice(0, 200) }));
      p.down = null; await p.evaluate(() => { put({ id: 'x1', k: 'nappy', ts: Date.now(), w: 1 }, true); }); await p.reload(); await p.waitForTimeout(2000);
      const s2 = await p.evaluate(() => ({ pjoin: LS.get('pjoin', ''), ver: VIEWER(), ligado: !!syncCfg, rui: recs.has('rui1'), folha: document.body.classList.contains('open') ? document.querySelector('#sheet').textContent.slice(0, 150) : '', toast: document.querySelector('#toast').textContent }));
      ok('família só para ver aberta à parte sem rede, com um registo feito entretanto: o convite não se perde em silêncio', s2.ligado || s2.pjoin || /famíl/.test(s2.folha + s2.toast), { s1, s2 }); await p.context().close(); },
    async familiaPorChegar() { // joined, but the family's records did not arrive yet
      const p = await mk(), V = await famOf(p, 'd'), u = Date.now() - 1e6; await seed(p, V, [{ id: 'settings', k: 'settings', name: 'Bia', dob: '2026-05-05', u }, { id: 'bia1', k: 'nappy', ts: u, w: 1, u }], 10);
      p.down = (fn, a) => fn === 'rec_pull' && a.p_since < 1e14; await p.evaluate(s => cloudJoin('AF2.' + s), 'd'.repeat(43)); await p.waitForTimeout(500);
      const t = await restore(p, copyOf('Rui', '2026-01-01', 'rui1', Date.now() - 1e5)); p.down = null; await p.evaluate(() => syncNow(true)); await p.waitForTimeout(800);
      const ids = p.recs.filter(r => r.fam === V.fam).map(r => r.id); ok('telemóvel numa família cujos registos ainda não chegaram: a cópia de outro bebé não entra na família sem aviso', !ids.includes('rui1'), { aviso: t, servidor: ids, nome: await p.evaluate(() => S().name) }); await p.context().close(); },
    async outraConta() { // the account holds the access of the other baby of this phone
      const p = await mk(); await baby(p); await p.evaluate(async s => { cloudAttach(await cloudFromSecret(s)); localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('bt2:gSaved', '"mae@example.com"'); localStorage.setItem('bt2:b:core', JSON.stringify([{ id: 'settings', k: 'settings', name: 'Rui', u: 5 }])); gTok = { t: 't', uid: 'u', email: 'mae@example.com' }; gDelSheet(); }, 'c'.repeat(43));
      const t = await p.textContent('#sheet'); await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(500); const t2 = await p.textContent('#sheet');
      ok('apagar a conta Google que guarda o acesso de outro bebé deste telemóvel: a app diz de que bebé é', /Rui/.test(t + t2), [t, t2]); await p.context().close(); },
    async ghVer() { // the old GitHub read-only code on a phone that has a baby
      const p = await mk(); await baby(p); await p.context().route(/api\.github\.com/, r => r.fulfill({ status: /contents/.test(r.request().url()) ? 404 : 200, contentType: 'application/json', body: JSON.stringify({ private: true, permissions: { push: false } }) }));
      const code = 'AV1.' + Buffer.from(JSON.stringify({ repo: 'a/b', token: 'falso' })).toString('base64'); await p.evaluate(() => EXTRA_ACTIONS.viewer()); await p.evaluate(c => { const i = document.querySelector('#sheet input,#sheet textarea'); i.value = c; }, code); await p.evaluate(() => EXTRA_ACTIONS.viewjoin()); await p.waitForTimeout(800);
      const v = await p.evaluate(() => VIEWER()); if (v) { await p.evaluate(() => { EXTRA_ACTIONS.viewleaveok(); }); await p.waitForTimeout(1500); }
      ok('código de leitura do GitHub num telemóvel com um bebé: sair de «só ver» não apaga o bebé', await p.evaluate(() => recs.has('bia1')), { entrou: v }); await p.context().close(); },
    async gota() { // the new number rule: "uma gota" in the singular is another record, not the end of the number before
      const p = await mk(); await baby(p); const f = t => p.evaluate(t => lgSortPlan(lgPlan(t, Date.now(), { talk: true })).recs.map(r => ({ k: r.k, ml: r.ml, name: r.name, dose: r.dose, ts: r.ts && new Date(r.ts).toTimeString().slice(0, 5), warn: r.lowT || r.ask || r.guess || undefined })), t);
      for (const t of ['biberão de noventa e uma gota de vitamina d', 'bebeu noventa e uma gota de vitamina d', 'bebeu 90 ml e uma gota de vitamina d', 'biberão às vinte e uma gota de vitamina d', 'dei vinte e uma gotas de vitamina d']) { const r = await f(t), sing = !/gotas/.test(t), m = r.find(x => x.k === 'med'); ok(`voz: «${t}»`, sing ? !!m && !/\d\d/.test(m.dose || '') && r.some(x => x.k === 'feed') : !!m && /^21 /.test(m.dose), r); if (process.env.VER) console.log(JSON.stringify(r)); }
      await p.context().close(); },
    async demo() { // the demonstration keeps to itself
      const p = await mk(); await p.goto(url + '?demo=1'); await p.waitForTimeout(800); const k = await p.evaluate(async () => (await recKeys('familia1', 'quatro palavras ao acaso')).id); p.vault[k] = 'QUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVo=';
      await p.evaluate(() => CLOUD_ACTIONS.recdel()); await p.fill('#rec-user', 'familia1'); await p.fill('#rec-pass', 'quatro palavras ao acaso'); await p.evaluate(() => CLOUD_ACTIONS.recdelok()); ok('na demonstração («dados fictícios»), nada é apagado do servidor a sério', !!p.vault[k], await p.textContent('#toast')); await p.context().close(); },
    async brasil() { // "ela abre à parte" tells, it is not an order
      const p = await mk({ lang: 'pt-BR' }); await baby(p); await p.evaluate(() => viewApart('x')); await p.waitForTimeout(200); const t = await p.textContent('#sheet');
      ok('português do Brasil: «ela abre à parte» não passa a «ela abra à parte»', !/ela abra/.test(t), t); await p.context().close(); },
  };
  for (const k in T) if (!only || only.split(',').includes(k)) try { await T[k](); } catch (e) { ok(k + ': o ensaio correu', false, String(e).slice(0, 400)); }
  await b.close(); srv.close(); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
