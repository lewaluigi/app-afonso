'use strict';
/* Terceira volta do tester adversarial (versão 102). Cada ✗ é uma falha reproduzível. Uso: node tests/assistente/adversarial3.test.js [filtro] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const only = process.argv[2] || ''; let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c && !process.env.VER ? '' : ' · ' + JSON.stringify(d))); };
(async () => {
  const R = process.env.APP || path.join(__dirname, '../../web-beta'), srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(R, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${srv.address().port}/`, b = await chromium.launch();
  // servidor pequeno, com as regras do schema.sql. lost(fn): o servidor faz o pedido, mas a resposta perde-se no caminho
  // uma janela que se recarrega demora mais com a máquina cheia: antes de cada pergunta espera-se que a app lá esteja, em vez de um tempo fixo
  const calma = p => { const e = p.evaluate.bind(p); p.evaluate = async (...a) => { await p.waitForFunction(() => document.readyState === 'complete' && typeof recs !== 'undefined' && typeof PROFILE !== 'undefined', null, { polling: 50, timeout: 15000 }).catch(() => { }); return e(...a); }; return p; };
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
    await p.goto(url); await p.waitForTimeout(500); return calma(p);
  };
  const baby = (p, name = 'Bia', dob = '2026-05-05', id = 'bia1') => p.evaluate(([name, dob, id]) => { setS({ name, dob }, true); put({ id, k: 'nappy', ts: Date.now() - 1e6, w: 1 }, true); render(true); }, [name, dob, id]);
  const fam = async p => { await p.evaluate(() => CLOUD_ACTIONS.famnew()); await p.waitForTimeout(500); return p.evaluate(() => syncCfg.sec); };
  const F = 'quatro palavras ao acaso', toast = p => p.textContent('#toast');
  const save = async (p, u, f = F) => { await p.evaluate(() => CLOUD_ACTIONS.recsave()); await p.fill('#rec-user', u); await p.fill('#rec-pass', f); await p.fill('#rec-pass2', f); await p.evaluate(() => CLOUD_ACTIONS.recsaveok()); return await toast(p) + ' | ' + await p.textContent('#sheet'); };
  const del = async (p, u, f = F) => { await p.evaluate(() => CLOUD_ACTIONS.recdel()); await p.fill('#rec-user', u); await p.fill('#rec-pass', f); await p.evaluate(() => CLOUD_ACTIONS.recdelok()); return await toast(p) + ' | ' + (await p.textContent('#sheet')).slice(0, 220); };
  const card = p => p.evaluate(() => ({ recSaved: !!LS.get('recSaved', 0), avisa: cloudCardHtml().includes('não há forma de voltar aos registos') }));
  const T = {
    async apagarRespostaPerdida() { // vault_del done, answer lost; tried again as the app asks
      const p = await mk(); await baby(p); await fam(p); await save(p, 'familia1'); p.lost = fn => fn === 'vault_del'; const t1 = await del(p, 'familia1'); p.lost = null; const t2 = await del(p, 'familia1'), s = await card(p);
      ok('apagar o acesso com nome e frase, com a resposta perdida, e tentar de novo: a app volta a avisar que está sem recuperação', !Object.keys(p.vault).length && !s.recSaved && s.avisa, { noServidor: Object.keys(p.vault).length, t1, t2, ...s }); await p.context().close(); },
    async apagarDesligado() { // phone disconnected, access deleted, same family joined again
      const p = await mk(); await baby(p); const sec = await fam(p); await save(p, 'familia1'); await p.evaluate(() => A.unsync()); const t = await del(p, 'familia1');
      await p.evaluate(async s => { cloudJoin.ok = true; await cloudJoin('AF2.' + s); }, sec); await p.waitForTimeout(500); const s = await card(p);
      ok('desligar o telemóvel, apagar o acesso com nome e frase e voltar a entrar na mesma família: a app avisa que está sem recuperação', !Object.keys(p.vault).length && !s.recSaved && s.avisa, { noServidor: Object.keys(p.vault).length, t, ...s }); await p.context().close(); },
    async guardarRespostaPerdida() { // vault_put done, answer lost; the person then picks another name
      const p = await mk(); await baby(p); await fam(p); p.lost = fn => fn === 'vault_put'; const t1 = await save(p, 'familia1'); p.lost = null; const t2 = await save(p, 'familia2'); const k = Object.keys(p.vault).length;
      ok('guardar o acesso com a resposta perdida e guardar com outro nome: não fica um acesso esquecido no servidor sem a app o dizer', k === 1 || /anterior|antig/i.test(t2), { acessos: k, t1: t1.slice(0, 120), t2 }); await p.context().close(); },
    async familiaRespostaPerdida() { // fam_delete done, answer lost
      const p = await mk(); await baby(p); await fam(p); p.lost = fn => fn === 'fam_delete'; await p.evaluate(() => CLOUD_ACTIONS.famdeleteok()); const t1 = await toast(p); p.lost = null; await p.evaluate(() => CLOUD_ACTIONS.famdeleteok()); const t2 = await toast(p), l = await p.evaluate(() => !!syncCfg);
      ok('apagar a família com a resposta perdida e tentar de novo: a app percebe que já não existe', !l, { t1, t2, continuaLigado: l, familias: Object.keys(p.fams).length }); await p.context().close(); },
    async pendentes() { // window B is sending when A logs something, and A is closed before its own 2.5 s
      for (const two of [false, true]) {
        const p = await mk(); await baby(p); await fam(p); await p.waitForTimeout(500); let q = p;
        if (two) { q = await p.context().newPage(); await q.goto(url); await q.waitForTimeout(700); }
        await p.evaluate(() => { put({ id: newId(), k: 'nappy', ts: Date.now(), w: 1, note: 'um' }); }); await p.waitForTimeout(300);
        let go; const gate = new Promise(k => go = k); p.hold = fn => fn === 'rec_push' ? gate : null;
        const sy = q.evaluate(() => syncNow(true)); await p.waitForTimeout(500); const id = await p.evaluate(() => { const id = newId(); put({ id, k: 'nappy', ts: Date.now(), w: 1, note: 'dois' }); return id; }); await p.waitForTimeout(200);
        if (two) { go(); await sy; await p.close(); } else { go(); await sy; } p.hold = null; await q.waitForTimeout(300); const est = await q.evaluate(() => [LS.get('dirty', []), dirty.size]);
        await q.evaluate(() => { clearTimeout(syncT); }); await q.reload(); await q.waitForTimeout(1000); for (let i = 0; i < 3; i++) await q.evaluate(() => syncNow(true)); await q.waitForTimeout(500);
        const s = { noTelemovel: await q.evaluate(id => recs.has(id), id), noServidor: p.recs.some(r => r.id === id), porEnviar: est, toast: await toast(q) };
        ok((two ? 'duas janelas' : 'controlo, uma janela') + ': registo feito enquanto a sincronização envia, e a janela fechada logo a seguir: chega à família', s.noTelemovel && s.noServidor, s); await q.context().close(); } },
    async outraContaGoogle() { // signed in with the wrong account: can another one be chosen?
      const p = await mk(); await baby(p); await fam(p); await p.evaluate(() => { LS.set('gSaved', 'certa@example.com'); gTok = { t: 't', uid: 'u', email: 'errada@example.com' }; gDelSheet(); });
      const s1 = await p.textContent('#sheet'); await p.click('#sheet [data-a="close"]'); await p.evaluate(() => { tab = 'more'; msub = 'family'; render(true); }); await p.evaluate(() => CLOUD_ACTIONS.gdel()); const s2 = await p.evaluate(() => [...document.querySelectorAll('#sheet button')].map(x => x.dataset.a));
      ok('conta Google errada: há como entrar com a outra sem reiniciar a app', /outra conta/i.test(s1) || s2.includes('gdelgo'), { s1: s1.slice(0, 330), botoes: s2 }); await p.context().close(); },
    async nomesEstranhos() { // names that are code or patterns
      const p = await mk(); await baby(p, '<img src=x onerror=window.X=1>{a}$&'); const t = await p.evaluate(() => { const o = bkOther({ baby: { id: 'b'.repeat(16), name: '{b}$1"><img src=x onerror=window.X=2>', dob: '2026-01-01' }, recs: [] }); bkSheet(); bkOut(bkOtherHtml(o, 'bk')); return document.querySelector('#bk-out').textContent; }); await p.waitForTimeout(300);
      ok('nomes com HTML e {a}: mostrados como texto, sem código a correr', !await p.evaluate(() => window.X) && t.includes('{b}$1"><img') && t.includes('{a}$&'), t); await p.context().close(); },
    async cartaoTraduzido() { // the family card and the header, whole in each language
      for (const lang of ['en', 'es', 'fr']) { const p = await mk(lang); await baby(p, 'Liga', '2026-05-05'); await fam(p);
        const s = await p.evaluate(() => { const o = []; tab = 'more'; msub = 'family'; for (const [err, last] of [['Sem ligação ao servidor', 0], ['', 0], ['', Date.now()]]) { syncSt.err = err; syncSt.last = last; dirty.set('core', 1); LS.set('gSaved', 'contacto@example.com'); render(true); o.push(document.querySelector('#app, main, body').innerText); } msub = ''; render(true); o.push(document.querySelector('#hdr').innerText); return o.join('\n'); });
        ok(lang + ': cartão da família e cabeçalho sem português, com o nome e o email como são', !/Ainda não|alterações por|Erro:|Sem ligação|Acesso guardado/.test(s) && (lang === 'es' || !/\d meses/.test(s)) && s.includes('contacto@example.com') && s.includes('Liga'), s.slice(0, 700)); await p.context().close(); } },
    async tituloRepor() { // "Repor uma cópia" is not under the bar of the button
      const p = await mk(); await baby(p); await p.setViewportSize({ width: 390, height: 844 }); const r = await p.evaluate(() => { bkSheet(); const h = document.querySelector('#sheet h4.apart'), f = h && h.previousElementSibling && [...document.querySelectorAll('#sheet .btn.pri')].map(x => x.getBoundingClientRect()).filter(x => x.top < h.getBoundingClientRect().top).pop(); return h && f ? h.getBoundingClientRect().top - f.bottom : null; });
      ok('o título «Repor uma cópia» fica livre por baixo do botão', r != null && r >= 16, r); await p.context().close(); },
    async erroUmaVez() { // the failure is on the sheet, not also on a toast over it
      const p = await mk(); await baby(p); await fam(p); await p.evaluate(() => { gTok = { t: 't', uid: 'u', email: 'a@example.com' }; gDelSheet(); }); p.lost = fn => fn === 'gaccount_del'; await p.click('#sheet [data-a="gdelok"]'); await p.waitForSelector('#g-err', { timeout: 15000 }).catch(() => { });
      const r = await p.evaluate(async () => { const t = document.querySelector('#toast'), r = [!!document.querySelector('#g-err'), t.classList.contains('on')]; for (let i = 0; i < 15 && +getComputedStyle(t).opacity > .5; i++) await new Promise(k => setTimeout(k, 100)); return [r[0], r[1] || t.classList.contains('on') || +getComputedStyle(t).opacity > .5]; }); /* (o aviso anterior apaga-se com uma animação) */ ok('erro ao apagar a conta: dito uma só vez, na folha', r[0] && !r[1], r); await p.context().close(); },
    async primeiroBebe() { // two windows, a baby each; the first baby is removed: the other window never logs outside the list
      const p = await mk(); await baby(p); await p.evaluate(() => { localStorage.setItem('bt2:b:core', JSON.stringify([{ id: 'settings', k: 'settings', name: 'Dois', u: 5 }])); localStorage.setItem('bt2:buckets', '["core"]'); localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('btp:cur', '2'); });
      await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => localStorage.setItem('btp:cur', '')); const q = calma(await p.context().newPage()); await q.goto(url); await q.waitForTimeout(700);
      const antes = [await p.evaluate(() => PROFILE), await q.evaluate(() => PROFILE)]; await p.evaluate(() => EXTRA_ACTIONS.babydelok({ v: '' })); await q.waitForTimeout(1500);
      const r = await q.evaluate(() => [profIds(), PROFILE, S().name]); ok('primeiro bebé removido noutra janela: esta abre um bebé que está na lista', antes.join() === '2,' && r[0].includes(r[1]) && r[2] === 'Dois', [antes, r]); await p.context().close(); },
    async removerPorEnviar() { // a baby with records its family has not received
      const p = await mk(); await baby(p); const r = await p.evaluate(() => { const s = (k, v) => localStorage.setItem('bt2:' + k, JSON.stringify(v)); s('b:core', [{ id: 'settings', k: 'settings', name: 'Dois', u: 5 }]); s('buckets', ['core']); s('sync', { cloud: 1, fam: 'f', wk: 'w' }); s('cs:core', {}); localStorage.setItem('btp:list', '["","2"]');
        const see = () => { EXTRA_ACTIONS.babydel({ v: '2' }); return !!document.querySelector('#bd-pend'); }, a = see(); s('cs:core', { settings: 5 }); const b = see(); s('cs:core', {}); s('sync', null); return [a, b, see()]; });
      ok('remover um bebé com registos por enviar: a folha avisa; enviados ou sem família, não', r.join() === 'true,false,false', r); await p.context().close(); },
    async emailBrasil() { // the email on the sheets that delete the account, in Brazilian Portuguese
      const p = await mk('pt-BR'); await baby(p, 'Bebé Sousa'); await fam(p);
      const see = () => p.evaluate(() => document.querySelector('#sheet').innerText);
      await p.evaluate(() => { LS.set('gSaved', 'contacto.registo@example.com'); gTok = { t: 't', uid: 'u', email: 'facto@example.com' }; gDelSheet(); }); const s1 = await see(); await p.click('#sheet [data-a="gdelok"]'); await p.waitForTimeout(400); const s2 = await see();
      ok('português do Brasil: os emails nos avisos de apagar a conta Google aparecem como são', !/fato@/.test(s1 + s2) && /contacto\.registo@example\.com/.test(s1) && !/contato|registro@/.test(s1 + s2), { s1: s1.slice(0, 420), s2 });
      const s3 = await p.evaluate(() => { bkSheet(); bkOut(bkOtherHtml(bkOther({ baby: { id: 'b'.repeat(16), name: 'Liga', dob: '2026-01-01' }, recs: [] }), 'bk')); return document.querySelector('#bk-out').innerText; });
      ok('português do Brasil: os nomes dos dois bebés no aviso da cópia aparecem como foram escritos', /Bebé Sousa/.test(s3) && /Liga \(/.test(s3), s3.slice(0, 260)); await p.context().close(); },
    async soVer() { // read-only phone: a copy or a JSON file put in by any way
      const p = await mk(); await p.evaluate(() => { LS.set('viewer', true); LS.set('me', 'Visita'); }); await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => { tab = 'more'; msub = 'data'; render(true); });
      const v = await p.evaluate(() => ({ viewer: VIEWER(), ficheiro: !!document.querySelector('[data-c="import"]'), copia: !!document.querySelector('[data-a="bkopen"]') })); await p.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'bkopen'; document.querySelector('#view').append(b); b.click(); }); v.folha = await p.evaluate(() => !!document.querySelector('#bk-file'));
      ok('só ver: não há por onde repor nem importar', v.viewer && !v.ficheiro && !v.copia && !v.folha, v); await p.context().close(); },
    async voz() {
      const f = (p, t) => p.evaluate(t => lgSortPlan(lgPlan(t, Date.now(), { talk: true })).recs.map(r => ({ k: r.k, ml: r.ml, name: r.name, dose: r.dose, c: r.c, ts: r.ts && new Date(r.ts).toTimeString().slice(0, 5) })), t);
      const C = { pt: [['dei trinta e uma gotas de vitamina d', /^31 /], ['dei quarenta e uma gotas de vitamina d às nove', /^41 /], ['dei cento e uma gotas de vitamina d', /^101 /], ['dei 21 gotas de vitamina d', /^21 /], ['dei vinte e duas gotas de vitamina d', /^22 /], ['às vinte e uma dei uma gota de vitamina d', /^1 /], ['às vinte e uma dei cinco gotas de vitamina d', /^5 /], ['às vinte e uma e trinta dei uma gota de vitamina d', /^1 /], ['dei onze gotas de vitamina d', /^11 /], ['dei uma gota de vitamina d', /^1 /]],
        'pt-BR': [['dei trinta e uma gotas de vitamina d', /^31 /]], en: [['gave twenty one drops of vitamin d', /^21 /], ['gave thirty-one drops of vitamin d', /^31 /], ['gave one drop of vitamin d', /^1 /]], es: [['le di veintiuna gotas de vitamina d', /^21 /], ['le di treinta y una gotas de vitamina d', /^31 /], ['le di una gota de vitamina d', /^1 /]], fr: [['donné vingt et une gouttes de vitamine d', /^21 /], ['donné trente et une gouttes de vitamine d', /^31 /], ['donné soixante et onze gouttes de vitamine d', /^71 /], ['donné une goutte de vitamine d', /^1 /]] };
      for (const l in C) { const p = await mk(l); await baby(p); for (const [t, re] of C[l]) { const r = await f(p, t), m = r.filter(x => x.k === 'med'); ok(`voz ${l}: «${t}»`, m.length === 1 && re.test(m[0].dose || ''), r); } await p.context().close(); } },
    async reporDuasJanelas() { // a copy goes in on one window while the other logs
      const p = await mk(); await baby(p); const q = calma(await p.context().newPage()); await q.goto(url); await q.waitForTimeout(500);
      const imp = p.evaluate(() => { const L = []; for (let i = 0; i < 3000; i++) L.push({ id: (Date.now() - i * 4e6).toString(36).padStart(9, '0') + 'imp' + (i % 10), k: 'nappy', ts: Date.now() - i * 4e6, w: 1, u: 5 + i }); importRecs([...L, { ...recs.get('settings') }], true); return [L.length, recs.size]; });
      const ids = await q.evaluate(async () => { const o = []; for (let i = 0; i < 30; i++) { const id = newId(); put({ id, k: 'nappy', ts: Date.now(), w: 1 }, true); o.push(id); await new Promise(k => setTimeout(k, 15)); } return o; }); const [N] = await imp; await p.waitForTimeout(800); await p.reload(); await p.waitForTimeout(500);
      const s = await p.evaluate(ids => [ids.filter(i => !recs.has(i)).length, [...recs.keys()].filter(k => /imp\d$/.test(k)).length], ids); ok('importar 3000 registos numa janela enquanto a outra regista: nada se perde', !s[0] && s[1] === N, { perdidos: s[0], importados: s[1], N }); await p.context().close(); },
  };
  for (const k in T) if (!only || only.split(',').includes(k)) try { await T[k](); } catch (e) { ok(k + ': o ensaio correu', false, String(e).slice(0, 500)); }
  await b.close(); srv.close(); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
