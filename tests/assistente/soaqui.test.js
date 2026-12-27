'use strict';
/* De origem, nada sai do telemóvel (versão 103, partes a e g). Regista todos os pedidos de rede da página e do service worker
   durante um dia de uso normal, sem ligar nada: só os ficheiros da própria app e, no APK, a pergunta pela última versão.
   Depois liga cada função e confirma que o aviso do que sai aparece antes e que nada foi às claras.
   Uso: node tests/assistente/soaqui.test.js [cena,cena] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { ANDROID_TESTES } = require('./apk-falso.js');
const DIR = process.env.APP || path.join(__dirname, '../../web-beta'), only = (process.argv[2] || '').startsWith('http') ? '' : process.argv[2] || ''; let n = 0, bad = 0;
const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c && !process.env.VER || d === undefined ? '' : ' · ' + JSON.stringify(d))); };
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const SEGREDOS = ['Zebedeu', 'nota-muito-privada', 'Xaroparcano', '2026-03-17', 'frase-ditada-secreta'];
(async () => {
  const b = await chromium.launch();
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); let body = ''; q.on('data', c => body += c); q.on('end', () => own.push({ m: q.method, u: q.url, b: body })); if (p === '/') p = '/index.html'; fs.readFile(path.join(DIR, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(x); }); });
  const own = []; await new Promise(k => srv.listen(0, '127.0.0.1', k)); const url = `http://127.0.0.1:${srv.address().port}/`;
  const phone = async (o = {}) => {
    const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', viewport: { width: 390, height: 844 }, acceptDownloads: true }), fora = [];
    await c.route(u => !u.href.startsWith('http://127.0.0.1'), async r => { const q = r.request(); fora.push({ m: q.method(), u: q.url(), b: q.postData() || '', h: JSON.stringify(await q.allHeaders()) }); const fn = (q.url().match(/rpc\/(\w+)/) || [])[1]; if (!fn) return r.abort(); return r.fulfill({ status: 200, contentType: 'application/json', body: fn === 'rec_push' ? '1' : fn === 'rec_pull' ? '[]' : fn === 'share_put' ? JSON.stringify(new Date(Date.now() + 6e8).toISOString()) : 'null' }); });
    c.on('request', q => { if (/^wss?:/.test(q.url())) fora.push({ m: 'WS', u: q.url(), b: '' }); }); if (o.apk) await c.addInitScript(ANDROID_TESTES, { bk: true, upd: true, nano: false, vosk: false });
    const p = await c.newPage(); p.on('websocket', w => fora.push({ m: 'WS', u: w.url(), b: '' })); p.fora = fora; p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); own.length = 0; await p.goto(url); await p.waitForTimeout(800); return p;
  };
  const txt = p => p.evaluate(() => document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : ''), toca = async (p, a) => { await p.evaluate(a => { const el = document.querySelector(`#sheet [data-a="${a}"], #view [data-a="${a}"]`); if (!el) throw new Error('sem botão ' + a); el.click(); }, a); await p.waitForTimeout(500); };
  const usa = async p => { // o primeiro uso e um dia inteiro, pelos botões e pelas funções da app
    await p.fill('#sheet [data-s="name"]', 'Zebedeu'); await p.fill('#sheet [data-s="dob"]', '2026-03-17'); await p.evaluate(() => document.activeElement.blur()); await p.waitForTimeout(200); await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a="setme"]')][1].click()); await p.waitForTimeout(500); await p.evaluate(() => { const b = document.querySelector('#sheet [data-a="msfno"]'); if (b) b.click(); }); await p.waitForTimeout(500); /* (108, ponto C: as medidas ao nascer vêm antes das cópias; «Agora não») */
  };
  const dia = async p => {
    await p.evaluate(async () => {
      closeSheet(); const t = Date.now(); for (const r of [{ k: 'feed', m: 'bottle', ml: 90 }, { k: 'sleep', end: t - 1e6 }, { k: 'nappy', w: 1, d: 1 }, { k: 'med', name: 'Xaroparcano', dose: '2 ml' }, { k: 'temp', c: 38.4 }, { k: 'note', text: 'nota-muito-privada' }, { k: 'sym', text: 'tosse' }, { k: 'pump', ml: 50 }, { k: 'growth', kg: 5, cm: 55 }]) { put({ id: newId(), ts: t - 2e6, ...r }); await new Promise(k => setTimeout(k, 15)); }
      for (const x of ['home', 'hist', 'health', 'more']) { tab = x; render(true); await new Promise(k => setTimeout(k, 60)); } for (const g of MORE_GROUPS) { tab = 'more'; msub = g[0]; render(true); await new Promise(k => setTimeout(k, 40)); }
      A.summary({ v: 'week' }); await new Promise(k => setTimeout(k, 100)); closeSheet(); await svCopy('diaria'); await svSheet(); svTrash(); closeSheet(); const J = JSON.parse(JSON.stringify([...recs.values()])); importRecs(J); closeSheet(); syncNow(); checkNotify();
    });
    await p.evaluate(() => { const i = document.querySelector('#lgin'); if (i) { i.value = 'frase-ditada-secreta biberão 60 ml'; i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); } }); await p.waitForTimeout(600); await p.evaluate(() => closeSheet());
    await p.evaluate(() => { dispatchEvent(new Event('online')); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(1500);
  };
  const limpo = l => l.filter(x => SEGREDOS.some(s => (x.u + x.b + (x.h || '')).includes(s) || (x.u + x.b).includes(encodeURIComponent(s))));
  const cenas = {
    async origem() {
      for (const apk of [false, true]) { const p = await phone({ apk }), q = apk ? 'APK' : 'browser'; await usa(p); await dia(p); const n0 = await p.evaluate(() => [...recs.values()].filter(svLive).length); ok(`${q}: (houve mesmo uso: ${n0} registos)`, n0 >= 9);
        const mau = p.fora.filter(x => !(apk && x.m === 'GET' && !x.b && /^https:\/\/api\.github\.com\/repos\/[\w.-]+\/[\w.-]*\/releases\/tags\/apk$/.test(x.u) && !/authorization/i.test(x.h))); ok(`${q}: de origem, nenhum pedido para fora${apk ? ' além da pergunta pela última versão' : ''}`, !mau.length, mau.map(x => x.m + ' ' + x.u));
        const meu = own.filter(x => x.m !== 'GET' || x.b || !/^\/([\w./-]*)(\?(apk|a)=\w+)?$/.test(x.u)); ok(`${q}: ao próprio site só se pedem ficheiros, sem dados`, own.length > 5 && !meu.length, meu); ok(`${q}: nenhum texto privado em nenhum pedido`, !limpo([...p.fora, ...own]).length, limpo([...p.fora, ...own]).map(x => x.u)); ok(`${q}: sem erros na página`, !p.errs.length, p.errs); await p.context().close(); } },
    async avisos() {
      const p = await phone(); await usa(p); await dia(p); await p.evaluate(() => { tab = 'more'; msub = 'family'; render(true); }); await toca(p, 'famask'); ok('família: diz o que sai antes de criar, e ainda nada saiu', /O que sai deste telemóvel/.test(await txt(p)) && !p.fora.length, p.fora.length); await toca(p, 'famnew'); await p.waitForTimeout(1500); await p.evaluate(() => syncNow());
      await p.waitForTimeout(800); const env = p.fora.filter(x => /rec_push/.test(x.u)); ok('família: só depois disso há envios, e vão cifrados', env.length > 0 && !limpo(p.fora).length && p.fora.every(x => /supabase\.co\/rest\/v1\/rpc\//.test(x.u)), [env.length, limpo(p.fora).length]);
      const a = p.fora.length; await p.evaluate(() => { tab = 'more'; msub = 'family'; render(true); }); await toca(p, 'gask'); ok('conta Google: diz o que sai antes de abrir a página da Google', /O que sai deste telemóvel/.test(await txt(p)) && /email/.test(await txt(p)) && !p.fora.slice(a).some(x => /auth/.test(x.u))); await p.evaluate(() => closeSheet());
      await p.evaluate(() => EXTRA_ACTIONS.sharelink()); const s0 = p.fora.filter(x => /share_put/.test(x.u)).length; ok('pediatra: diz o que sai antes de criar a ligação', /O que sai deste telemóvel/.test(await txt(p)) && !s0); await toca(p, 'sharemake'); await p.waitForTimeout(800); ok('pediatra: o resumo vai cifrado', p.fora.filter(x => /share_put/.test(x.u)).length === 1 && !limpo(p.fora).length); ok('avisos: sem erros na página', !p.errs.length, p.errs); await p.context().close();
      const q = await phone(); await usa(q); await q.evaluate(() => { closeSheet(); tab = 'more'; msub = 'family'; render(true); }); await toca(q, 'gask'); ok('recuperar com Google: o mesmo aviso, sem sair nada', /O que sai deste telemóvel/.test(await txt(q)) && !q.fora.length); await q.context().close(); },
    async primeiro() { // g) primeiro uso e reinstalação
      for (const apk of [true, false]) { const p = await phone({ apk }); ok('boas-vindas: há «Já usei a app: recuperar dados»', /Já usei a app: recuperar dados/.test(await txt(p))); await toca(p, 'svopen'); ok('que abre Recuperar dados, com a pasta ou um ficheiro', /Escolher ficheiro/.test(await txt(p)) && (!apk || /Procurar na pasta/.test(await txt(p)))); await toca(p, 'svback'); ok('e volta às boas-vindas', /Bem-vindo/.test(await txt(p)));
        await usa(p); const t = await txt(p); ok(`${apk ? 'APK' : 'browser'}: depois sugere as cópias, diz que sem elas se perde tudo e que a palavra-passe não se recupera`, (apk ? /Escolher a pasta das cópias/ : /Ligar as cópias cifradas/).test(t) && /perdem-se todos/.test(t) && /não se recupera/.test(t), t); await toca(p, 'bkopen'); ok('o botão abre as cópias cifradas', !!await p.$('#bk-p1')); await p.reload(); await p.waitForTimeout(800); ok('não volta a aparecer sozinho', !/Guarda os registos/.test(await txt(p))); await p.context().close(); } },
  };
  for (const [k, f] of Object.entries(cenas)) if (!only || only.split(',').includes(k)) { try { await f(); } catch (e) { ok('cena ' + k + ': ' + e.message.split('\n')[0], false, e.stack.split('\n').slice(0, 4)); } }
  await b.close(); srv.close(); console.log(`\n${n - bad}/${n} passaram`); process.exit(bad ? 1 : 0);
})();
