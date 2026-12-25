'use strict';
/* Tester adversarial da Parte A (versão 102). Cada bloco descreve o que a app devia fazer; os que falham são falhas da app.
   O servidor é imitado em memória (nada sai para a rede).
   Uso: node tests/assistente/robustez.test.js [url] [letras dos blocos, por exemplo AC] */
const { chromium } = require('playwright'); const { ANDROID_TESTES } = require('./apk-falso.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/', only = process.argv[3] || '';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) fails++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const PASS = 'cegonha-azul-9', EMAIL = 'mae@example.com';

async function page(b, { apk = false, me = 'Mãe', lat = {} } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', acceptDownloads: true });
  const srv = { fams: {}, vault: {}, g: {}, calls: [], seq: 0, lat };
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, async r => {
    const u = r.request().url(), fn = (u.match(/rpc\/(\w+)/) || [])[1]; if (!fn) return r.abort();
    const a = JSON.parse(r.request().postData() || '{}'); srv.calls.push(fn);
    if (srv.lat[fn]) await new Promise(k => setTimeout(k, srv.lat[fn]));
    let o = null;
    if (fn === 'fam_create') srv.fams[a.p_fam] = {};
    else if (fn === 'fam_delete') delete srv.fams[a.p_fam];
    else if (fn === 'rec_push') { for (const x of a.p_rows) (srv.fams[a.p_fam] = srv.fams[a.p_fam] || {})[x.id] = { ...x, seq: ++srv.seq }; }
    else if (fn === 'rec_pull') { srv.pulls = (srv.pulls || 0) + 1; if (srv.cut && a.p_since < 1e14 && srv.pulls === srv.cut) { srv.cut = 0; return r.abort(); } o = Object.values(srv.fams[a.p_fam] || {}).filter(x => x.seq > a.p_since).sort((x, y) => x.seq - y.seq).slice(0, 500); }
    else if (fn === 'vault_put') srv.vault[a.p_id] = a.p_blob;
    else if (fn === 'vault_get') o = srv.vault[a.p_id] || null;
    else if (fn === 'vault_del') delete srv.vault[a.p_id];
    else if (fn === 'gvault_put') srv.g.x = a.p_blob;
    else if (fn === 'gvault_get') o = srv.g.x || null;
    else if (fn === 'gaccount_del') srv.g = {};
    await r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: JSON.stringify(o) }).catch(() => { });
  });
  const p = await ctx.newPage(); p.errs = []; p.srv = srv; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(me => {
    if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return;
    const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v));
    if (me) set('me', me); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', '"pt"'); sessionStorage.setItem('s', '1');
  }, me);
  if (apk) await p.addInitScript(ANDROID_TESTES, { bk: true });
  await p.goto(url); await p.waitForTimeout(500); return p;
}
const act = (p, a, v) => p.evaluate(([a, v]) => { A[a]({ v }); }, [a, v]);
const go = async (p, a, v) => { await p.evaluate(() => { window.__antes = 1; }); await act(p, a, v); for (let i = 0; i < 200; i++) { if (await p.evaluate(() => !window.__antes && document.readyState === 'complete' && typeof bkMerge === 'function').catch(() => false)) return p.waitForTimeout(300); await p.waitForTimeout(100); } throw new Error(a + ': a página não voltou a carregar'); };
const txt = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, s);
const isOpen = p => p.evaluate(() => document.body.classList.contains('open'));
const baby = (p, name, dob, k, note) => p.evaluate(([name, dob, k, note]) => { setS({ name, dob }, true); for (let i = 0; i < k; i++) put({ id: newId() + i, k: 'note', ts: Date.now() - i * 6e4, text: note + ' ' + i }, true); render(true); }, [name, dob, k, note]);
const notes = p => p.evaluate(() => list('note').map(r => r.text).sort());
// a real copy of the baby open now, made by the app with a passphrase
const makeCopy = (p, pass = PASS) => p.evaluate(async pass => { const salt = crypto.getRandomValues(new Uint8Array(16)), key = await bkDerive(pass, salt, 1000); return (await bkMake({ key, salt: bkB64(salt), it: 1000 })).text; }, pass);
const pick = async (p, text) => { if (!await isOpen(p) || !await p.$('#bk-file')) await act(p, 'bkopen'); await p.setInputFiles('#bk-file', { name: 'c.json', mimeType: 'application/json', buffer: Buffer.from(text) }); await p.waitForTimeout(400); };
const card = p => p.evaluate(() => { document.body.classList.remove('open'); tab = 'more'; msub = 'family'; render(true); return document.querySelector('#view').textContent.replace(/\s+/g, ' '); });
const T = {};

// A. "Só ver" (AV2) on a phone that already has a baby: as with "registar", nothing is mixed or lost in silence
T.A = async b => {
  const o = await page(b); await baby(o, 'Bia', '2026-01-02', 2, 'da Bia'); await act(o, 'famnew'); await o.waitForTimeout(1200);
  const inv = await o.evaluate(() => `AV2.${syncCfg.fam}.${syncCfg.enc}`);
  const p = await page(b); p.srv.fams = o.srv.fams; await baby(p, 'Rita', '2026-05-05', 3, 'da Rita');
  await p.evaluate(c => { location.hash = '#j=' + c; joinFromLink(); }, inv);
  const sh = await txt(p, '#sheet');
  ok(/já tem dados de um bebé|Rita/.test(sh), 'A: convite «só ver» num telemóvel com a Rita: avisa que já há dados de um bebé: ' + sh);
  ok(!await p.$('#sheet [data-a="linkjoin"]') && !!await p.$('#sheet [data-a="viewapart"]'), 'A: a família só se pode ver à parte');
  const ns = await notes(p), nm = await p.evaluate(() => S().name);
  ok(!(ns.some(x => /Rita/.test(x)) && ns.some(x => /Bia/.test(x))), `A: um toque em «Ver registos» não mistura os dois bebés em silêncio: nome agora ${nm}; notas ${ns.join(', ')}`);
  ok(nm === 'Rita' , 'A: o perfil da Rita não muda sem aviso: ' + nm);
  // seen apart, as another baby; the first one stays as it was
  await go(p, 'viewapart'); await p.waitForTimeout(1500); let v = await p.evaluate(() => ({ n: S().name, viewer: VIEWER(), t: list('note').map(r => r.text), pj: localStorage.getItem('bt2:pjoin') }));
  ok(v.n === 'Bia' && v.viewer && v.t.length === 2 && v.t.every(x => /Bia/.test(x)) && v.pj === null, 'A: a família da Bia abre à parte, só para ver: ' + JSON.stringify(v));
  await go(p, 'viewleaveok'); await go(p, 'babygo', ''); await p.evaluate(async c => { await cloudJoin(c, true); }, inv); ok((await notes(p)).length === 3 && !await p.evaluate(() => VIEWER() || !!syncCfg), 'A: pelo código escrito também não mistura');
  await act(p, 'viewleave'); const lv = '(já saiu)';
  const left = await notes(p); ok(left.filter(x => /Rita/.test(x)).length === 3, `A: sair do modo só de leitura não apaga os registos da Rita (aviso dado: ${lv.slice(0, 160)}): ficaram ${left.length}`);
  await o.context().close(); await p.context().close();
};

// B. storage full: records that were not written are not announced as restored
T.B = async b => {
  const o = await page(b); await baby(o, 'Bia', '2026-01-02', 300, 'nota comprida '.repeat(20)); const c = await makeCopy(o); await o.context().close();
  const p = await page(b);
  await p.evaluate(() => { let s = 'x'.repeat(1 << 20), i = 0; while (s.length > 64) { try { localStorage.setItem('outro:' + i++, s); } catch (e) { s = s.slice(0, s.length >> 1); } } });
  await pick(p, c); await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(900);
  const m = await txt(p, '#bk-out'), t = await txt(p, '#toast'); await p.reload(); await p.waitForTimeout(600); const k = (await notes(p)).length;
  ok(k === 300 || !/registos repostos/.test(m), `B: armazenamento cheio: a app disse «${m.slice(0, 60)}» e «${t}», e depois de reabrir há ${k} de 300 registos`);
  await p.context().close();
};

// C. the account is one, the babies are two: what is deleted for one is not announced as saved in the other
T.C = async b => {
  const p = await page(b); await baby(p, 'Bia', '2026-01-02', 1, 'da Bia');
  const save = async () => { await act(p, 'famnew'); await p.waitForTimeout(900); await p.evaluate(e => { gTok = { t: 't', uid: 'u', email: e }; A.gsave({}); }, EMAIL); await p.fill('#g-pass', 'quatro palavras ao acaso'); await p.fill('#g-pass2', 'quatro palavras ao acaso'); await p.click('[data-a="gsaveok"]'); await p.waitForTimeout(1500); };
  await save(); const b1 = p.srv.g.x;
  await go(p, 'babyadd'); await baby(p, 'Rita', '2026-05-05', 1, 'da Rita'); await save();
  const warn = p.srv.g.x !== b1; await go(p, 'babygo', ''); let c = await card(p);
  ok(!(warn && /Acesso guardado na conta Google/.test(c)), 'C: guardar o acesso da Rita substituiu o da Bia no servidor, e a Bia continua a dizer: ' + (c.match(/Acesso guardado[^.]*\.com/) || [''])[0]);
  await go(p, 'babygo', '2'); await p.evaluate(e => { gTok = { t: 't', uid: 'u', email: e }; A.gdel({}); }, EMAIL); await p.click('[data-a="gdelok"]'); await p.waitForTimeout(600);
  ok(/Conta apagada/.test(await txt(p, '#sheet')) && !p.srv.g.x, 'C: (preparação) conta apagada a partir da Rita');
  await go(p, 'babygo', ''); c = await card(p);
  ok(!/Acesso guardado na conta Google/.test(c), 'C: depois de apagar a conta, a Bia não diz que o acesso está guardado nela: ' + (c.match(/Acesso guardado[^.]*\.com/) || [''])[0]);
  await p.context().close();
};

// D. a new family has no recovery access: the mark of the family deleted before does not stay
T.D = async b => {
  const p = await page(b); await baby(p, 'Bia', '2026-01-02', 1, 'da Bia'); await act(p, 'famnew'); await p.waitForTimeout(900);
  await act(p, 'recsave'); await p.fill('#rec-user', 'mae-da-bia'); await p.fill('#rec-pass', 'quatro palavras ao acaso'); await p.fill('#rec-pass2', 'quatro palavras ao acaso'); await p.click('[data-a="recsaveok"]'); await p.waitForTimeout(2500);
  const s1 = await p.evaluate(() => syncCfg.sec); await act(p, 'famdelete'); await p.click('[data-a="famdeleteok"]'); await p.waitForTimeout(600); await act(p, 'famnew'); await p.waitForTimeout(900);
  const c = await card(p); ok(await p.evaluate(s => syncCfg && syncCfg.sec !== s, s1), 'D: (preparação) família nova');
  ok(/Sem isto, se perderes o telemóvel/.test(c), 'D: família nova sem acesso guardado: a app avisa que não há forma de voltar (o acesso no servidor é o da família apagada): ' + (c.match(/Convidar só para ver(.{0,120})/) || [])[1]);
  await p.context().close();
};

// E. double taps on a slow network or a slow phone
T.E = async b => {
  const p = await page(b, { lat: { gaccount_del: 700, vault_get: 100, vault_del: 500 } }); await baby(p, 'Bia', '2026-01-02', 5, 'da Bia');
  await p.evaluate(e => { gTok = { t: 't', uid: 'u', email: e }; A.gdel({}); }, EMAIL);
  await p.evaluate(async () => { const x = document.querySelector('[data-a="gdelok"]'); x.click(); await new Promise(r => setTimeout(r, 250)); (document.querySelector('[data-a="gdelok"]') || x).click(); }); /* (os dois toques na própria página: com o processador ocupado, o segundo chegava depois de a resposta fechar a folha) */ await p.waitForTimeout(1800);
  ok(p.srv.calls.filter(c => c === 'gaccount_del').length === 1 && !p.errs.length, `E: dois toques em «Apagar a conta do servidor»: um só pedido e nenhum erro: ${p.srv.calls.filter(c => c === 'gaccount_del').length} pedidos, erros: ${p.errs.join(' | ')}`);
  await p.evaluate(async () => { const k = await recKeys('mae-da-bia', 'quatro palavras ao acaso'); await cloudRpc('vault_put', { p_id: k.id, p_blob: 'A'.repeat(60) }); });
  await act(p, 'recdel'); await p.fill('#rec-user', 'mae-da-bia'); await p.fill('#rec-pass', 'quatro palavras ao acaso');
  await p.click('[data-a="recdelok"]'); await p.waitForTimeout(700); await p.click('[data-a="recdelok"]').catch(() => { });
  const seen = []; for (let i = 0; i < 40; i++) { const t = await txt(p, '#toast'); if (seen[seen.length - 1] !== t) seen.push(t); await p.waitForTimeout(100); }
  ok(!Object.keys(p.srv.vault).length && !/incorretos/.test(seen.join('|')), 'E: dois toques em «Apagar do servidor» (nome e frase): apagado e a app não diz «incorretos»: ' + seen.join(' → '));
  const c = await makeCopy(p); await p.context().close();
  const q = await page(b); await pick(q, c.replace(/"it":1000/, '"it":1000')); await q.fill('#bk-rp', PASS);
  await q.evaluate(() => { const x = document.querySelector('[data-a="bkrestore"]'); x.click(); x.click(); }); await q.waitForTimeout(900);
  const m = await txt(q, '#bk-out'); ok((await notes(q)).length === 5 && !/^0 registos repostos/.test(m), 'E: dois toques em «Repor»: a mensagem final diz quantos entraram: ' + m);
  await q.context().close();
};

// F. strange copies: something is always said, and nothing in the file becomes part of the page
T.F = async b => {
  const o = await page(b); await baby(o, 'Bia', '2026-01-02', 2, 'da Bia'); const c = JSON.parse(await makeCopy(o)); await o.context().close();
  const p = await page(b);
  await pick(p, JSON.stringify({ ...c, n: '<button data-a="famdelete" id="mau">Repor</button>' }));
  ok(!await p.$('#mau'), 'F: o número de registos do ficheiro não entra como HTML na folha (botão da app metido por um ficheiro): ' + await p.evaluate(() => (document.querySelector('#bk-out p') || {}).innerHTML));
  await pick(p, JSON.stringify({ ...c, kdf: { ...c.kdf, salt: 'AAAAA' } })); if (await p.$('#bk-rp')) { await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(600); }
  ok(!!await p.$('#bk-msg') && !p.errs.length, `F: cópia com o sal danificado: a app diz alguma coisa: mensagem «${await txt(p, '#bk-msg')}», erros: ${p.errs.join(' | ')}`);
  await pick(p, JSON.stringify({ ...c, chk: { ...c.chk, iv: 'AAAAA' } })); if (await p.$('#bk-rp')) { await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(600); }
  ok(!/Palavra-passe errada/.test(await txt(p, '#bk-msg')), 'F: verificação danificada com a palavra-passe certa: não diz que a palavra-passe está errada: ' + await txt(p, '#bk-msg'));
  await p.context().close();
};

// G. twins that both have no real name yet ("Bebé") and share the date; two copies with known, different ids
T.G = async b => {
  const p = await page(b); await baby(p, 'Bebé', '2026-05-05', 2, 'gémeo um'); const c = await makeCopy(p);
  await go(p, 'babyadd'); await baby(p, 'Bebé', '2026-05-05', 2, 'gémeo dois'); await makeCopy(p); // gives this one its own id too
  await pick(p, c); await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(700);
  ok(/outro bebé/.test(await txt(p, '#bk-out')) && !await p.$('[data-a="bksame"]') && (await notes(p)).length === 2, `G: gémeos com o mesmo nome por omissão e a mesma data, identificadores diferentes: avisa antes de juntar: ${(await txt(p, '#bk-out')).slice(0, 100)}; notas ${(await notes(p)).length}`);
  await p.context().close();
};

// N. the same baby on two phones, or twins on two phones: same name and date, another id. The app asks; "yes" restores all
T.N = async b => {
  const o = await page(b); await baby(o, 'Rita', '2026-05-05', 3, 'da Rita'); const c = await makeCopy(o); await o.context().close();
  const p = await page(b); await baby(p, 'Rita', '2026-05-05', 1, 'deste telemóvel'); await makeCopy(p);
  await pick(p, c); await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(700);
  ok(/É o mesmo bebé\?/.test(await txt(p, '#bk-out')) && (await notes(p)).length === 1, 'N: mesmo nome e data, feita noutro telemóvel: pergunta antes de juntar: ' + (await txt(p, '#bk-out')).slice(0, 160));
  await p.click('[data-a="bkcancel"]'); ok((await notes(p)).length === 1, 'N: «Não, cancelar» não muda nada');
  await pick(p, c); await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(500); await p.click('[data-a="bksame"]'); await p.waitForTimeout(400);
  ok((await notes(p)).length === 4 && /^3 registos repostos|^[4-9] registos repostos/.test(await txt(p, '#bk-out')), 'N: «Sim, é o mesmo» repõe: ' + await txt(p, '#bk-out'));
  await pick(p, c); await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(500);
  ok(/^0 registos repostos/.test(await txt(p, '#bk-out')), 'N: já respondido para essa cópia: não volta a perguntar: ' + await txt(p, '#bk-out')); await p.context().close();
};

// O. storage full while importing a file or synchronising: nothing half done, and what did not fit is asked for again
T.O = async b => {
  const p = await page(b); await baby(p, 'Rita', '2026-05-05', 2, 'da Rita');
  const cheio = () => p.evaluate(() => { let s = 'x'.repeat(1 << 20), i = 0; while (s.length > 64) { try { localStorage.setItem('outro:' + i++, s); } catch (e) { s = s.slice(0, s.length >> 1); } } });
  await cheio(); await p.evaluate(() => { const l = []; for (let i = 0; i < 300; i++) l.push({ id: 'n' + (1e12 + i).toString(36) + 'abcd', k: 'note', ts: Date.now() - i * 864e5 / 4, text: 'comprida '.repeat(30), u: Date.now() }); importRecs(l, true, true); });
  const t = await txt(p, '#sheet'); ok(/Não há espaço/.test(t) && (await notes(p)).length === 2, 'O: importar sem espaço: diz que não há espaço e nada muda: ' + t.slice(0, 120));
  await p.reload(); await p.waitForTimeout(500); ok((await notes(p)).length === 2, 'O: depois de reabrir, os registos de antes estão lá');
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('outro:')) localStorage.removeItem(k); }); await act(p, 'famnew'); await p.waitForTimeout(1200); await cheio();
  await p.evaluate(async () => { const f = window.fetch, rows = []; for (let i = 0; i < 100; i++) { const r = { id: 'n' + (2e12 + i).toString(36) + 'abcd', k: 'note', ts: Date.now() - i * 1e6, text: 'da família '.repeat(30), u: Date.now() }; rows.push({ id: r.id, u: r.u, d: await cloudEnc(r) }); } await cloudRpc('rec_push', { p_fam: syncCfg.fam, p_wkey: syncCfg.wk, p_rows: rows }); await cloudSync(true); });
  ok(/Armazenamento cheio/.test(await p.evaluate(() => syncSt.err)), 'O: sincronizar sem espaço: diz a falha, não «Sincronizado»');
  await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('outro:')) localStorage.removeItem(k); }); await p.reload(); await p.waitForTimeout(700); await p.evaluate(() => cloudSync(true)); await p.waitForTimeout(500);
  await p.reload(); await p.waitForTimeout(600); ok((await notes(p)).length === 102, 'O: com espaço outra vez, chega tudo: ' + (await notes(p)).length + ' de 102'); await p.context().close();
};

// P. the network fails between two pages of 500: nothing seen on the screen is missing after opening again; and a phone
// that lost records that way in an older version gets them back by itself
T.P = async b => {
  const o = await page(b); await baby(o, 'Bia', '2026-01-02', 1300, 'da Bia'); await act(o, 'famnew'); await o.waitForFunction(() => syncSt.last && !syncSt.busy && !dirty.size, null, { timeout: 60000 }); const inv = await o.evaluate(() => 'AF2.' + syncCfg.sec);
  const p = await page(b); p.srv.fams = o.srv.fams; p.srv.pulls = 0; p.srv.cut = 3; // 1 is the check before joining, 2 the first page, 3 the second
  await p.evaluate(async c => { await cloudJoin(c, false); }, inv); await p.waitForFunction(() => !syncSt.busy && syncSt.err, null, { timeout: 30000 }).catch(() => { });
  const mem = (await notes(p)).length, disk = () => p.evaluate(() => LS.get('buckets', []).flatMap(b => LS.get('b:' + b, [])).filter(r => r.k === 'note').length); ok(mem > 0 && mem < 1300 && await disk() === mem, `P: a rede falhou a meio: o que se vê está gravado: ${mem} no ecrã, ${await disk()} gravados`);
  await p.evaluate(() => cloudSync(true)); await p.reload(); await p.waitForTimeout(900); ok((await notes(p)).length === 1300, `P: com rede outra vez e a app reaberta: ${(await notes(p)).length} de 1300`);
  await p.evaluate(() => { for (const b of LS.get('buckets', [])) if (/^\d/.test(b)) LS.set('b:' + b, LS.get('b:' + b, []).slice(0, 5)); localStorage.removeItem('bt:cfull'); }); // as 101 left it: the place read is the last one, the records are not here
  await p.reload(); await p.waitForFunction(() => syncSt.last && !syncSt.busy && LS.get('cfull', 0), null, { timeout: 30000 }).catch(() => { }); await p.reload(); await p.waitForTimeout(700); ok((await notes(p)).length === 1300, `P: um telemóvel a que a versão antiga perdeu registos recupera-os sozinho: ${(await notes(p)).length} de 1300`);
  await o.context().close(); await p.context().close();
};

// Q. a new phone where the welcome screens were filled in before restoring: the copy comes in whole
T.Q = async b => {
  const o = await page(b); await baby(o, 'Rita', '2026-05-05', 3, 'da Rita');
  await o.evaluate(() => { setS({ bw: 3.2, bl: 49, meds: [...S().meds, { id: 'parac', name: 'Paracetamol', everyH: 6, at: '', on: true }] }, true); put({ ...recs.get('a-v2m'), done: true, ts: Date.now() }, true); put({ ...recs.get('m-00'), done: true, ts: Date.now() }, true); put({ ...recs.get('m-05'), x: 1 }, true); });
  const foto = p => p.evaluate(() => JSON.stringify([S().name, S().dob, S().bw, S().bl, S().meds.map(m => m.id), !!recs.get('a-v2m').done, !!recs.get('m-00').done, !!recs.get('m-05').x, list('note').length])), q = await foto(o), c = await makeCopy(o); await o.context().close();
  for (const [t, st] of [['só com o nome', { name: 'Rita' }], ['só com a data', { dob: '2026-05-05' }], ['com nome e data', { name: 'Rita', dob: '2026-05-05' }], ['vazio', null]]) {
    const p = await page(b); if (st) await p.evaluate(s => setS(s, true), st);
    await pick(p, c); await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(500);
    const y = await p.$('[data-a="bksame"]'); if (st && !(st.name && st.dob)) ok(!!y, `Q: telemóvel novo, ${t}: pergunta se é o mesmo bebé: ` + (await txt(p, '#bk-out')).slice(0, 120)); if (y) { await y.click(); await p.waitForTimeout(400); }
    await p.reload(); await p.waitForTimeout(500); const a = await foto(p); ok(a === q, `Q: telemóvel novo, ${t}: fica tudo o que a cópia tinha: ${a} | ${q}`); await p.context().close();
  }
  const p = await page(b); await baby(p, 'Rita', '2026-05-05', 1, 'x'); await p.evaluate(() => setS({ bw: 3 }, true)); await pick(p, c); await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(500);
  ok(await p.evaluate(() => S().bw === 3), 'Q: o que já foi preenchido neste telemóvel, mais recente, não recua'); await p.context().close();
};

// R. this phone's clock is behind: a correction made here is still newer than what it corrects
T.R = async b => {
  const p = await page(b); const r = await p.evaluate(() => { const f = Date.now() + 10 * 60e3, id = newId(); recs.set(id, { id, k: 'note', ts: Date.now(), text: 'a', u: f }); put({ ...recs.get(id), text: 'b' }, true); return recs.get(id).u > f; }); ok(r, 'R: com o relógio atrasado, a correção fica mais recente do que o registo corrigido'); await p.context().close();
};

// H. "Repor mesmo assim": what was left out is not described as "already the same"
T.H = async b => {
  const p = await page(b); await baby(p, 'Bia', '2026-01-02', 2, 'da Bia'); await p.evaluate(() => { put({ ...recs.get('a-v2m'), done: true, ts: Date.now() }, true); put({ ...recs.get('m-00'), done: true, ts: Date.now() }, true); }); const c = await makeCopy(p);
  await go(p, 'babyadd'); await baby(p, 'Rita', '2026-05-05', 1, 'da Rita'); await pick(p, c); await p.fill('#bk-rp', PASS); await p.click('[data-a="bkrestore"]'); await p.waitForTimeout(600); await p.click('[data-a="bkforce"]'); await p.waitForTimeout(500);
  const m = await txt(p, '#bk-out'), v = await p.evaluate(() => !!recs.get('a-v2m').done);
  ok(!v && /2 ficaram de fora/.test(m) && /^2 registos repostos/.test(m), `H: a vacina e o marco da cópia ficaram de fora (feito: ${v}) e a app diz: ${m}`);
  await p.context().close();
};

// I. a phone that goes to read-only and leaves: "os registos são apagados", and the key of the copies too
T.I = async b => {
  const p = await page(b); await baby(p, 'Bia', '2026-01-02', 1, 'da Bia'); await p.evaluate(async () => { const s = crypto.getRandomValues(new Uint8Array(16)); await bkKeyPut({ key: await bkDerive('cegonha-azul-9', s, 1000), salt: bkB64(s), it: 1000 }); LS.set('viewer', true); });
  await go(p, 'viewleaveok'); ok(!await p.evaluate(() => bkKeyGet()), 'I: «Sair e apagar os dados deste telemóvel» apaga também a chave das cópias');
  await p.context().close();
};

// J. double tap on "Criar família": one family, not an orphan left on the server that nobody can delete
T.J = async b => {
  const p = await page(b, { lat: { fam_create: 400 } }); await baby(p, 'Bia', '2026-01-02', 1, 'da Bia'); await card(p);
  await p.click('#view [data-a="famask"]'); await p.waitForTimeout(400); await p.click('#sheet [data-a="famnew"]'); await p.waitForTimeout(150); await p.click('#sheet [data-a="famnew"]'); await p.waitForTimeout(1500);
  ok(p.srv.calls.filter(c => c === 'fam_create').length === 1, 'J: dois toques em «Criar família»: famílias criadas no servidor: ' + p.srv.calls.filter(c => c === 'fam_create').length);
  await p.context().close();
};

// K. the demonstration: the delete button must not start a Google sign-in (it would create an account and never come back to the end)
T.K = async b => {
  const p = await page(b); await p.goto(url + '?demo=1'); await p.waitForTimeout(700); const nav = []; p.on('request', r => { if (/auth\/v1\/authorize/.test(r.url())) nav.push(r.url()); });
  await card(p); const has = !!await p.$('#view [data-a="gdel"]'); if (has) { await act(p, 'gdel'); const x = await p.$('#sheet [data-a="gdelgo"]'); if (x) await x.click(); await p.waitForTimeout(500); }
  ok(!nav.length, `K: na demonstração, apagar a conta não leva ao início de sessão (botão visível: ${has}; pedidos: ${nav.length}, a voltar para ${nav[0] ? decodeURIComponent(nav[0].match(/redirect_to=([^&]*)/)[1]) : ''})`);
  // back from Google, as the browser would come back: to the address without ?demo=1
  if (nav[0]) { await p.goto(decodeURIComponent(nav[0].match(/redirect_to=([^&]*)/)[1]) + '?code=abc'); await p.waitForTimeout(900); const t = await txt(p, '#toast'); ok(!/não foi concluído/.test(t), 'K: ao voltar do Google (a conta já foi criada), a app não perde o pedido: ' + t); }
  await p.context().close();
};

// L. the server does not answer: the person is told, the sheet does not wait for ever
T.L = async b => {
  const p = await page(b, { lat: { gaccount_del: 60000 } }); await p.evaluate(e => { gTok = { t: 't', uid: 'u', email: e }; A.gdel({}); }, EMAIL); await p.click('[data-a="gdelok"]'); await p.waitForTimeout(20000);
  const on = await p.evaluate(() => document.querySelector('#toast').classList.contains('on') ? document.querySelector('#toast').textContent : ''), sh = await txt(p, '#sheet');
  ok(/não respondeu|Não foi possível|tenta/i.test(on + sh), 'L: servidor sem responder há 20 s ao apagar a conta: a app diz alguma coisa: aviso «' + on + '»');
  await p.context().close();
};

// M. the Google sheets in the other languages (texts from cloud.js, one sheet at a time)
T.M = async b => {
  for (const lang of ['en', 'es', 'fr']) {
    const p = await page(b); await p.evaluate(l => localStorage.setItem('btp:lang', JSON.stringify(l)), lang); await p.reload(); await p.waitForTimeout(500);
    await p.evaluate(e => { gTok = { t: 't', uid: 'u', email: e }; gSaveSheet(); }, EMAIL); const a = await txt(p, '#sheet'); await p.evaluate(() => gLoad()); await p.waitForTimeout(300); const c = await txt(p, '#sheet');
    const left = ['Escolhe uma frase', 'fica guardado nesta conta', 'não tem nenhuma família'].filter(w => (a + c).includes(w));
    ok(!left.length, `M ${lang}: folhas do Google por traduzir: ${left.join(' · ')}`); await p.context().close();
  }
};

(async () => {
  const b = await chromium.launch();
  for (const k of Object.keys(T)) if (!only || only.includes(k)) { try { await T[k](b); } catch (e) { ok(false, k + ': o ensaio parou: ' + e.message.split('\n')[0]); } }
  await b.close(); console.log(`${n - fails}/${n}`); process.exit(fails ? 1 : 0);
})();
