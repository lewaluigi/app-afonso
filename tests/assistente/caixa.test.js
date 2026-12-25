'use strict';
/* A caixa negra (versão 104): os últimos 500 erros e acontecimentos técnicos, no telemóvel.
   - os códigos do código, da lista e de docs/ERROS.md são os mesmos, com texto nas cinco línguas;
   - erros de JavaScript, promessas, ficheiros, plugins nativos, sincronização, cópias, service worker, atualizações, voz e armazenamento ficam com o seu código;
   - NUNCA guarda registos, nomes, texto ditado, chaves ou frases-passe;
   - nada sai do telemóvel sem um toque em Copiar ou Partilhar; o armazenamento cheio esvazia-a a ela e não os registos;
   - o diagnóstico do microfone e o do servidor leem daqui.
   Uso: node tests/assistente/caixa.test.js [pasta] */
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright'); const { ANDROID_TESTES } = require('./apk-falso.js');
let n = 0, fails = 0; const ok = (c, m, x) => { n++; if (!c) { fails++; console.log('  ✗ ' + m + (x ? ' · ' + String(x).slice(0, 600) : '')); } };
const RAIZ = path.join(__dirname, '..', '..'), ROOT = process.argv[2] ? path.resolve(process.argv[2]) : path.join(RAIZ, 'web-beta'), PORT = +process.env.PORTA || 8804, U = `http://127.0.0.1:${PORT}/`;
const TYPES = { html: 'text/html', js: 'application/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png' };
let falta = null;
const srv = http.createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, U).pathname), f = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (falta && p.endsWith(falta) || !f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(fs.readFileSync(f));
});
// palavras que não existem em mais lado nenhum: se uma aparecer na caixa, algo da família foi lá parar
const SEGREDO = { bebe: 'Zulmiro', outro: 'Quitéria', nota: 'berloque amolgado 7391', medico: 'Doutora Valquíria', med: 'Xaropex', dito: 'mamou na esquerda e fez cocó com zurrapa', pass: 'girassol-trombone-42', familia: 'AF2.SegredoDaFamiliaQueNaoPodeSair9', frase: 'papoila macaco vulcão' };
const PALAVRAS = ['zulmiro', 'quitéria', 'berloque', 'amolgado', '7391', 'valquíria', 'xaropex', 'zurrapa', 'esquerda', 'girassol', 'trombone', 'segredodafamilia', 'papoila', 'macaco', 'vulcão'];

(async () => {
  // ---- 1. os códigos ----
  const src = Object.fromEntries(fs.readdirSync(ROOT).filter(f => /\.js$/.test(f)).map(f => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')])), CX = src['caixa.js'];
  const codes = [...CX.matchAll(/'([A-Z]+-\d+)': \['([^']*)'(, 1)?\]/g)].map(m => ({ c: m[1], t: m[2], bad: !!m[3] }));
  const doc = fs.readFileSync(path.join(RAIZ, 'docs/ERROS.md'), 'utf8'), linhas = [...doc.matchAll(/^\| ([A-Z]+-\d+) \| ([^|]*) \| ([^|]*) \| ([^|]*) \|$/gm)].map(m => ({ c: m[1], t: m[2], causa: m[3].trim(), fazer: m[4].trim() }));
  ok(codes.length > 60 && new Set(codes.map(x => x.c)).size === codes.length, 'códigos sem repetidos', codes.length);
  ok(codes.map(x => x.c + x.t).sort().join() === linhas.map(x => x.c + x.t).sort().join(), 'docs/ERROS.md tem os mesmos códigos e textos do código', codes.filter(x => !linhas.some(l => l.c === x.c && l.t === x.t)).map(x => x.c) + ' / ' + linhas.filter(l => !codes.some(x => l.c === x.c && l.t === x.t)).map(x => x.c));
  ok(linhas.every(l => l.causa.length > 10 && l.fazer.length > 5), 'cada código tem causa provável e o que fazer');
  ok(codes.every(x => x.bad === (+x.c.split('-')[1] < 100)), '001 a 099 são falhas, de 101 em diante são acontecimentos');
  const usados = new Set(Object.values(src).flatMap(s => [...s.matchAll(/'([A-Z]+-\d{3})'/g)].map(m => m[1])).filter(c => /^(JS|VOZ|NAT|SYNC|COP|ATU|SW|DAD)-/.test(c)));
  ok([...usados].every(c => codes.some(x => x.c === c)), 'nenhum ficheiro usa um código que não existe', [...usados].filter(c => !codes.some(x => x.c === c)));
  const semUso = codes.filter(x => Object.entries(src).reduce((a, [, s]) => a + s.split("'" + x.c + "'").length - 1, 0) < 2); ok(!semUso.length, 'nenhum código da lista fica por usar', semUso.map(x => x.c));
  { const S = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script[^>]*src="([^"]+)"/g)].map(m => m[1]); ok(S[0] === 'i18n.js' && S[1] === 'caixa.js' && /'caixa\.js'/.test(src['sw.js']), 'só o i18n.js vem antes, e está na cópia sem internet', S.slice(0, 3).join()); }

  await new Promise(r => srv.listen(PORT, '127.0.0.1', r)); const b = await chromium.launch();
  async function page(o = {}) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: o.lang || 'pt-PT', serviceWorkers: o.sw ? 'allow' : 'block', permissions: ['clipboard-read', 'clipboard-write'] }), p = await ctx.newPage(); p.fora = []; p.srv = { mode: 'ok' };
    if (!o.sw) await ctx.route(u => u.origin + '/' !== U, async r => {
      const q = r.request(); p.fora.push(q.url() + ' ' + (q.postData() || '')); if (!/supabase\.co/.test(q.url())) return r.abort(); const fn = q.url().split('/').pop(), m = p.srv.mode;
      if (m === 'abort') return r.abort(); if (m === '500') return r.fulfill({ status: 500, body: '{"message":"boom"}' }); if (m === '404') return r.fulfill({ status: 404, contentType: 'application/json', body: '{"code":"PGRST202","message":"no function"}' });
      if (m === '403') return r.fulfill({ status: 403, contentType: 'application/json', body: '{"code":"42501","message":"denied"}' });
      return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fn === 'rec_pull' ? p.srv.rows || [] : fn === 'schema_version' ? { v: 2, fns: [], denied: [] } : 1) });
    });
    if (o.apk) await p.addInitScript(ANDROID_TESTES, { nano: false, upd: true, bk: true });
    await p.addInitScript(l => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', 1); const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('lang', l || 'pt'); set('hideInstall', 1); set('lgHint', 9); set('swHint', 9); set('micOk', 1); set('micExplained', 1); }, o.lang);
    await p.goto(U); await p.waitForFunction(() => typeof cxAll === 'function' && typeof recs !== 'undefined' && typeof EXTRA_ACTIONS === 'object'); await p.waitForTimeout(200); return p;
  }
  const caixa = p => p.evaluate(() => cxAll()), tem = (L, c, f) => L.some(x => x.c === c && (!f || f(x.d || {}, x)));

  // ---- o único script que vem antes dela: se não chegar, ou vier estragado, fica escrito na mesma ----
  for (const [nome, r0] of [['não chega', { status: 404, body: '' }], ['vem estragado', { status: 200, contentType: 'text/javascript', body: 'const x = ;' }]]) {
    const c = await b.newContext({ serviceWorkers: 'block' }), p = await c.newPage(); await c.route(/\/i18n\.js/, r => r.fulfill(r0)); await p.goto(U).catch(() => { }); await p.waitForTimeout(600);
    const L = await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/p:caixa$/.test(k)) return JSON.parse(localStorage.getItem(k)); return []; }); ok(L.some(x => x.c === 'JS-003' && (x.d || {}).f === 'i18n.js'), `o i18n.js ${nome}: fica na caixa negra`, JSON.stringify(L).slice(0, 300)); await c.close();
  }

  // ---- 2. erros da app, o anel, repetidos, avalanche ----
  {
    const p = await page();
    await p.evaluate(() => { setTimeout(() => { null.x(); }, 0); Promise.reject(new TypeError('coisa sem catch')); const s = document.createElement('script'); s.src = 'nao-existe.js'; document.head.append(s); }); await p.waitForTimeout(400);
    let L = await caixa(p);
    ok(tem(L, 'JS-001', d => /TypeError/.test(d.m)), 'um erro de JavaScript fica com JS-001', JSON.stringify(L)); ok(tem(L, 'JS-002', d => /coisa sem catch/.test(d.m)), 'uma promessa rejeitada fica com JS-002', JSON.stringify(L)); ok(tem(L, 'JS-003', d => d.f === 'nao-existe.js'), 'um ficheiro que não carrega fica com JS-003', JSON.stringify(L));
    await p.evaluate(() => { setTimeout(() => bucketOf(null), 0); }); await p.waitForTimeout(200); L = await caixa(p);
    ok(L.some(x => x.c === 'JS-001' && /^[\w-]+\.js:\d+:\d+$/.test(x.d && x.d.em || '')), 'o erro diz o ficheiro, a linha e a coluna', JSON.stringify(L.map(x => x.d)));
    await p.reload(); await p.waitForTimeout(400); ok(tem(await caixa(p), 'JS-002'), 'fica guardado depois de fechar e abrir');
    await p.evaluate(() => { cxFree(); for (let i = 0; i < 5; i++) cx('SYNC-002', { http: 500, f: 'rec_pull' }); }); L = await caixa(p); ok(L.length === 1 && L[0].n === 5, 'a mesma falha seguida é uma linha com o número de vezes', JSON.stringify(L));
    await p.evaluate(() => { cxFree(); for (let i = 0; i < 640; i++) cx('VOZ-103', { n: i }); cxSave(); }); L = await caixa(p); ok(L.length === 500 && L[0].d.n === 140 && L[499].d.n === 639, 'ficam os últimos 500', L.length);
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem('btp:caixa')).length) === 500, 'também no armazenamento');
    await p.evaluate(() => { cxFree(); cxBurst = [0, 0]; for (let i = 0; i < 300; i++) cx('JS-001', { n: i }); }); L = await caixa(p); ok(L.length === 41 && L[40].c === 'JS-004', 'uma avalanche de erros não esvazia o resto da caixa', L.length);
    ok(await p.evaluate(() => { try { cx('NAO-999'); cx('JS-001', { toString() { throw 1; } }); cxE('JS-001', undefined); cxE('JS-001', null); cxE('JS-001', { message: {} }); return true; } catch (e) { return false; } }), 'a caixa nunca estraga quem a chama');
    await p.context().close();
  }

  // ---- 3. nada da família lá dentro ----
  {
    const p = await page({ apk: true });
    await p.evaluate(async s => {
      setS({ name: s.bebe, dob: Date.now() - 1e10, meds: [{ name: s.med, dose: '3 ml' }] }, true); put({ id: 'n1', k: 'note', ts: Date.now(), note: s.nota, by: 'Mãe' }, true); put({ id: 'm1', k: 'med', ts: Date.now(), name: s.med, note: s.medico }, true);
      localStorage.setItem('btp:list', JSON.stringify(['', '2'])); localStorage.setItem('bt2:recs', '{}'); localStorage.setItem('bt2:r:settings', 'x'); window.profNameReal = window.profName;
    }, SEGREDO);
    // ditar, com e sem erro, e com um erro que traz o texto
    await p.evaluate(s => { window.__say = [s.dito]; }, SEGREDO); await p.click('#lbar [data-a="lgmic"]'); await p.waitForTimeout(900); await p.evaluate(() => EXTRA_ACTIONS.cvstop ? EXTRA_ACTIONS.cvstop() : 0); await p.waitForTimeout(700); await p.evaluate(() => { try { EXTRA_ACTIONS.cvcancel(); } catch (e) { } closeSheet(); });
    await p.evaluate(s => { window.__mode = 'ok'; window.__say = [s.dito]; micStart({ onEnd() { } }); }, SEGREDO); await p.waitForTimeout(700); await p.evaluate(() => { if (micCur) micCur.stop('teste'); }); await p.waitForTimeout(300);
    // erros com o conteúdo na mensagem, de todas as formas: com aspas, sem aspas, JSON partido, endereços, chaves, no ecrã
    await p.evaluate(s => {
      openSheet('<input id="px1"><textarea id="px2"></textarea>'); $('#px1').value = s.pass; $('#px2').value = s.frase;
      const M = [`Falhou "${s.nota}"`, `Falhou ${s.nota} em ${s.medico}`, `«${s.bebe}» não existe`, `nome ${s.bebe.toUpperCase()} inválido`, `chave ${s.familia}`, `https://x.pt/?k=${encodeURIComponent(s.nota)}#${s.pass}`, `palavra ${s.pass}`, `frase ${s.frase}`, `Mail pai@${s.bebe}.pt`, `Unexpected token in "{'name':'${s.med}` , `dose de ${s.med}: 7391`];
      for (const m of M) { setTimeout(() => { throw new Error(m); }, 0); Promise.reject(new Error(m)); Promise.reject(m); cxE('SYNC-007', new Error(m)); cxE('COP-003', { message: m }); cxNat('Speech', 'start', Promise.reject(new Error(m))).catch(() => { }); cx('SYNC-002', { x: m }); cxMicLog('error', 'outro: ' + m); }
      try { JSON.parse('{"note":"' + s.nota + '",,}'); } catch (e) { cxE('DAD-002', e); }
    }, SEGREDO); await p.waitForTimeout(500);
    const cru = await p.evaluate(() => { cxSave(); return localStorage.getItem('btp:caixa') + '\n' + cxText('') + '\n' + cxHtml(); }), low = cru.toLowerCase(), L = await caixa(p);
    // from 105 on: VOZ-114, and only it, keeps the words the app did not understand and the sentence made anonymous
    const v114 = L.filter(x => x.c === 'VOZ-114'), dit = v114.flatMap(x => [x.d.w, x.d.fr]).filter(Boolean).map(x => x.toLowerCase()); let semDito = low; for (const t of dit.sort((a, b) => b.length - a.length)) semDito = semDito.split(t).join('');
    const mais = PALAVRAS.filter(w => !['zurrapa', 'esquerda'].includes(w) && dit.join(' ').includes(w)); ok(!mais.length && dit.every(t => t.length <= 300), 'VOZ-114 só tem palavras do ditado, nunca dos registos, dos nomes ou das chaves', mais);
    // a hora de cada linha ("t":1798173910545) pode ter o 7391 lá dentro: tira-se só esse campo, com os 13 algarismos certos; um 7391 em qualquer outro sítio continua a contar
    const semHora = t => t.replace(/"t":\d{13}(?=[,}])/g, '"t":0'); ok(PALAVRAS.some(w => semHora('{"t":1798173910545,"c":"sync-002","d":{"x":"dose 7391"}}').includes(w)) && !PALAVRAS.some(w => semHora('{"t":1798173910545,"c":"sync-002"}').includes(w)), 'a verificação distingue a hora de uma fuga');
    semDito = semHora(semDito);
    const fuga = PALAVRAS.filter(w => semDito.includes(w)); ok(!fuga.length, 'nem registos, nem nomes, nem texto ditado, nem frases-passe', fuga + ' em ' + (cru.split('\n').find(l => fuga.some(w => l.toLowerCase().includes(w))) || '').slice(0, 300));
    ok(L.length > 20 && L.some(x => /Falhou/.test(JSON.stringify(x.d || ''))), 'e os erros ficaram lá, só sem o conteúdo', L.length);
    ok(tem(L, 'VOZ-104', d => /palavras$/.test(d.x)), 'do que foi dito fica o número de palavras', JSON.stringify(L.filter(x => /^VOZ-1/.test(x.c)).map(x => x.d)));
    // entre aspas pode vir qualquer coisa, também o que a app não conhece: sai sempre
    const asp = await p.evaluate(() => ['"desconhecida"', '“desconhecida”', '«desconhecida»', '`desconhecida`', "'desconhecida'", '"desconhecida sem fim'].map(q => cxTxt('Falhou ' + q))); ok(asp.every(x => x === 'Falhou …'), 'o que vem entre aspas sai, seja o que for', asp.join(' | '));
    const dep = await p.evaluate(() => ['"desconhecida"', '“desconhecida”', '«desconhecida»', '`desconhecida`', "'desconhecida'"].map(q => cxTxt('Falhou ' + q + ' ao gravar'))); ok(dep.every(x => x === 'Falhou … ao gravar'), 'e o que vem depois das aspas fica, para se perceber o erro', dep.join(' | '));
    // o que os antigos deixaram
    await p.evaluate(s => { localStorage.setItem('bt:micLog', JSON.stringify([{ t: 1, ev: 'end', d: 'texto: ' + s.dito }])); }, SEGREDO); await p.reload(); await p.waitForTimeout(400); ok(await p.evaluate(() => localStorage.getItem('bt:micLog')) === null, 'a lista antiga do microfone, que tinha texto ditado, é apagada');
    await p.context().close();
  }

  // ---- 4. a voz e os plugins nativos ----
  {
    const p = await page({ apk: true });
    await p.evaluate(async () => { cxFree(); window.__mode = 'network'; window.__inst = []; micStart({ onEnd() { } }); }); await p.waitForTimeout(700); let L = await caixa(p);
    ok(L.some(x => /^VOZ-0/.test(x.c) && x.d.motor && x.d.ms >= 0 && x.d.pal === 0), 'uma falha da voz diz o motor, a duração e as palavras', JSON.stringify(L));
    ok(await p.evaluate(() => [['no-speech', 1], ['network', 2], ['not-allowed', 3], ['language-not-supported', 4], ['audio-capture', 5], ['no-start', 6], ['client', 7], ['no-api', 8], ['offline-none', 9], ['sem fim depois', 11], ['download pt: x', 12], ['vosk pt: sha', 13]].every(([e, i]) => { cxFree(); cxMicLog('error', e); return cxAll()[0].c === 'VOZ-' + String(i).padStart(3, '0'); })), 'cada erro da voz tem o seu código');
    const nat = await p.evaluate(async () => { const o = {}; for (const [pl, c] of Object.entries({ ...CX_PLUG, Outro: 'NAT-005' })) { cxFree(); let veio = ''; await cxNat(pl, 'x', Promise.reject(new Error('avaria'))).catch(e => { veio = e.message; }); o[pl] = cxAll().some(x => x.c === c && x.d.plugin === pl && x.d.f === 'x') && veio === 'avaria'; } return o; }); ok(Object.values(nat).every(Boolean), 'a falha de cada plugin fica registada e continua para quem chamou', JSON.stringify(nat));
    const ln = await p.evaluate(async () => { cxFree(); window.Capacitor.Plugins = window.Capacitor.Plugins || {}; window.Capacitor.Plugins.LocalNotifications = { schedule: () => Promise.reject(new Error('sem permissão')) }; await nativePlugin('LocalNotifications').schedule({}).catch(() => { }); return cxAll().map(x => x.c); }); ok(ln.includes('NAT-002'), 'um lembrete recusado fica com NAT-002', ln);
    await p.context().close();
  }

  // ---- 5. a sincronização e o diagnóstico do servidor ----
  {
    const p = await page(); await p.evaluate(() => { const k = cb64(crypto.getRandomValues(new Uint8Array(32))); syncCfg = { cloud: 1, fam: crypto.randomUUID(), enc: k, wk: cb64(crypto.getRandomValues(new Uint8Array(24))) }; LS.set('sync', syncCfg); cxFree(); });
    for (const [m, c] of [['abort', 'SYNC-001'], ['500', 'SYNC-002'], ['403', 'SYNC-003'], ['404', 'SYNC-004']]) { p.srv.mode = m; await p.evaluate(async () => { cxFree(); cxBurst = [0, 0]; await cloudSync(false); }); const L = await caixa(p); ok(tem(L, c, d => d.f === 'rec_pull') && L.every(x => x.c === c), `servidor «${m}»: ${c}, uma vez`, JSON.stringify(L)); }
    p.srv.mode = 'ok'; p.srv.rows = [{ id: 'z1', seq: 1, d: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' }]; await p.evaluate(async () => { cxFree(); await cloudSync(false); }); let L = await caixa(p); ok(tem(L, 'SYNC-005', d => d.n === 1), 'um registo que não se abre fica com SYNC-005 e a contagem', JSON.stringify(L)); ok(tem(L, 'SYNC-101'), 'a primeira sincronização boa depois de falhas fica registada', JSON.stringify(L));
    p.srv.mode = '500'; await p.evaluate(async () => { cxFree(); await cloudSync(false); await CLOUD_ACTIONS.srvdiag(); }); const t = await p.evaluate(() => $('#srvev') && $('#srvev').textContent || ''); ok(/SYNC-002/.test(t) && /SYNC-102/.test(t) && !/VOZ/.test(t), 'o diagnóstico do servidor mostra os últimos acontecimentos da caixa negra', t);
    await p.context().close();
  }

  // ---- 6. as cópias ----
  {
    const p = await page({ apk: true });
    const r = await p.evaluate(async s => {
      const cs = () => cxAll().map(x => x.c); put({ id: 'f1', k: 'feed', type: 'bottle', ml: 90, ts: Date.now() }, true); cxFree(); const o = {};
      const salt = crypto.getRandomValues(new Uint8Array(16)), key = await bkDerive(s.pass, salt, BK_IT); await bkKeyPut({ key, salt: bkB64(salt), it: BK_IT }); await bkFolder('pick'); bkSet({ mode: 'folder', folder: 'x', pk: 1 });
      await bkRun('now'); o.feita = cxAll().filter(x => x.c === 'COP-101').map(x => x.d.n); const nome = Object.keys(window.__bk.files)[0], texto = window.__bk.files[nome];
      cxFree(); window.__bk.access = false; await bkRun('now'); o.pasta = cs(); window.__bk.access = true;
      cxFree(); window.__bk.readFail = [nome]; await bkFolder('read', { name: nome }).catch(() => { }); o.leitura = cs();
      openSheet('<div id="bk-out"></div>'); const f = bkParse(texto); cxFree(); await bkTry(f, 'outra-palavra-passe'); o.errada = cs(); cxFree(); await bkTry({ ...f, data: { ...f.data, ct: 'AAAA', d: 'AAAA', data: 'AAAA' } }, s.pass); o.danificada = cs(); cxFree(); await bkTry(f, s.pass); o.reposta = cs();
      cxFree(); { const f0 = crypto.subtle.encrypt; crypto.subtle.encrypt = () => Promise.reject(new Error('sem memória')); const x = await bkRun('now'); o.outra = [cs().join(), x.ok, bkBusy]; crypto.subtle.encrypt = f0; } cxFree(); await bkKeyPut(null); await bkRun('auto'); o.semChave = cs(); o.txt = JSON.stringify(cxAll()); return o;
    }, SEGREDO);
    ok(r.feita.length === 1 && r.feita[0] >= 1, 'COP-101 com a contagem', JSON.stringify(r)); ok(r.pasta.includes('COP-001'), 'pasta sem acesso: COP-001', r.pasta); ok(r.leitura.join() === 'COP-006', 'ficheiro que não se lê: COP-006', r.leitura); ok(r.errada.join() === 'COP-005', 'palavra-passe errada: COP-005', r.errada); ok(r.danificada.join() === 'COP-004', 'ficheiro danificado: COP-004', r.danificada); ok(r.reposta.join() === 'COP-102', 'cópia reposta: COP-102', r.reposta); ok(r.outra.join() === 'COP-003,false,false', 'outra falha da cópia: COP-003, dita e sem prender as seguintes', r.outra); ok(r.semChave.join() === 'COP-002', 'chave perdida: COP-002', r.semChave);
    await p.context().close();
  }

  // ---- 7. armazenamento cheio e dados ilegíveis ----
  {
    const p = await page();
    const r = await p.evaluate(() => {
      cxFree(); for (let i = 0; i < 400; i++) cx('VOZ-103', { x: 'enchimento ' + i }); cxSave(); const antes = cxAll().length;
      let L = 1 << 20, i = 0; while (L > 16) { try { localStorage.setItem('enche' + i, 'x'.repeat(L)); i++; } catch (e) { L >>= 1; } }
      put({ id: 'cheio1', k: 'feed', type: 'bottle', ml: 70, ts: Date.now() }, true); const guardado = Object.keys(localStorage).some(k => /^bt:/.test(k) && localStorage.getItem(k).includes('cheio1'));
      let e = 0; while (e < 200) { try { localStorage.setItem('mais' + e, 'x'.repeat(200)); e++; } catch (x) { break; } } let L2 = 128; while (L2 > 0) { try { localStorage.setItem('fim' + L2, 'x'.repeat(L2)); } catch (x) { } L2 >>= 1; }
      LS.set('grande', 'y'.repeat(4000)); const t = document.querySelector('#toast') ? document.querySelector('#toast').textContent : document.body.innerText; for (const k of Object.keys(localStorage)) if (/^(enche|mais|fim)/.test(k)) localStorage.removeItem(k);
      return { antes, guardado, cod: cxAll().map(x => x.c), t: /Armazenamento cheio/.test(t) };
    });
    ok(r.antes === 400 && r.guardado, 'armazenamento cheio: a caixa negra dá o lugar e o registo fica guardado', JSON.stringify(r)); ok(r.cod.includes('DAD-001') && r.t, 'se mesmo assim não couber: DAD-001 e o aviso', JSON.stringify(r));
    ok(await p.evaluate(() => { cxFree(); localStorage.setItem('bt:x:2026-01', '{partido'); const v = LS.get('x:2026-01', 5); return v === 5 && cxAll().some(x => x.c === 'DAD-002' && x.d.f === 'x'); }), 'um bloco ilegível fica com DAD-002 e diz qual');
    await p.context().close();
  }

  // ---- 8. o service worker e as atualizações ----
  {
    falta = '/kb.js'; const p = await page({ sw: true }); await p.waitForTimeout(3500); let L = await caixa(p); ok(tem(L, 'SW-002', d => /^b?a?/.test(d.v || '')), 'uma instalação do modo sem internet que falha fica com SW-002', JSON.stringify(L)); falta = null; await p.context().close();
    const q = await page({ sw: true }); await q.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 }).catch(() => { }); await q.context().setOffline(true); await q.evaluate(() => fetch('ficheiro-que-nao-ha.js').catch(() => { })); await q.waitForFunction(() => { cxSw(); return cxAll().some(x => x.c === 'SW-003'); }, null, { timeout: 30000, polling: 500 }).catch(() => { }); L = await caixa(q); ok(tem(L, 'SW-003', d => d.f === 'ficheiro-que-nao-ha.js'), 'sem rede e sem cópia: SW-003 com o ficheiro', JSON.stringify(L)); await q.context().close();
    const u = await page(); await u.evaluate(() => { cxSave(); LS.set('updFrom', APP_VER - 1); }); await u.reload(); await u.waitForTimeout(500); ok(tem(await caixa(u), 'ATU-102', d => /→/.test(d.v)), 'a versão nova aberta fica com ATU-102', JSON.stringify(await caixa(u))); await u.context().close();
  }

  // ---- 9. o ecrã, nas cinco línguas ----
  for (const lang of ['pt', 'pt-br', 'en', 'es', 'fr']) {
    const p = await page({ lang }); await p.evaluate(l => { if (LANG !== l) throw new Error(LANG); }, lang).catch(() => { });
    await p.evaluate(() => { cxFree(); cx('JS-001', { m: 'TypeError', em: 'app.js:1:2' }); cx('SYNC-002', { http: 500, f: 'rec_pull' }); cx('VOZ-104', { ev: 'end', x: '3 palavras' }); cxSave(); EXTRA_ACTIONS.cxopen(); }); await p.waitForTimeout(400);
    const li = () => p.evaluate(() => [...document.querySelectorAll('#cxbox li')].map(x => x.textContent)); let l = await li(); ok(l.length === 3 && /VOZ-104/.test(l[0]) && /JS-001/.test(l[2]), lang + ': a lista, com o mais recente em cima', l);
    const semTr = await p.evaluate(L => { if (/^pt/.test(L)) return []; const T = [...Object.values(CX_CODES).map(x => x[0]), ...Object.values(CX_TYPES), 'Caixa negra', 'Só falhas', 'Tudo', 'Esvaziar', 'Nada registado.', 'Caixa negra vazia']; return T.filter(t => !(t in I18N[LANG])); }, lang); ok(!semTr.length, lang + ': tudo traduzido', semTr);
    await p.click('#cxbox [data-v="!"]'); l = await li(); ok(l.length === 2, lang + ': filtro das falhas', l); await p.click('#cxbox [data-v="SYNC"]'); l = await li(); ok(l.length === 1 && /SYNC-002/.test(l[0]), lang + ': filtro por tipo', l);
    const w = await p.evaluate(() => { const s = $('#sheet'); return [s.scrollWidth - s.clientWidth, Math.min(...[...s.querySelectorAll('#cxbox button')].map(b => b.getBoundingClientRect().height))]; }); ok(w[0] <= 0 && w[1] >= 44, lang + ': cabe no ecrã e os botões têm 44 px', w);
    if (lang === 'pt') {
      ok(!p.fora.length, 'nada saiu do telemóvel', p.fora); await p.click('[data-a="cxcopy"]'); await p.waitForTimeout(200); const c = await p.evaluate(() => navigator.clipboard.readText()); ok(/^Caixa negra · Versão \d+/.test(c) && /SYNC-002 O servidor respondeu com erro/.test(c) && !/JS-001/.test(c), 'Copiar leva o que está à vista, com a versão', c);
      const s = await p.evaluate(async () => { let g = null; navigator.share = async d => { g = d; }; await EXTRA_ACTIONS.cxshare(); return g; }); ok(s && s.title === 'Caixa negra' && /SYNC-002/.test(s.text), 'Partilhar abre a partilha do telemóvel', JSON.stringify(s)); ok(!p.fora.length, 'e a app não envia nada', p.fora);
      await p.click('[data-a="cxclear"]'); l = await li(); ok(l.length === 1 && /Nada registado/.test(l[0]), 'Esvaziar', l);
      await p.evaluate(() => { cxMicLog('error', 'no-speech'); micDiag(); }); await p.waitForTimeout(400); const d = await p.evaluate(() => $('#sheet').textContent); ok(/VOZ-001/.test(d), 'o diagnóstico do microfone lê da caixa negra', d.slice(0, 200));
      await p.evaluate(() => { closeSheet(); }); await p.waitForTimeout(200); ok(await p.evaluate(() => VIEW_OK.has('cxopen') && VIEW_OK.has('cxshare')), 'também se abre em modo só de leitura');
    }
    await p.context().close();
  }
  await b.close(); srv.close(); console.log(`${n - fails}/${n} verificações passaram`); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERRO', e); process.exit(1); });
