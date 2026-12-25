'use strict';
/* O convite da família entre dois telemóveis, com os dados separados e um servidor de família simulado (103).
   O problema real: o QR é uma ligação https, a câmara abre-a no browser e os registos ficam lá, não na app.
   Conta os registos dos dois lados. Uso: node tests/assistente/convite.test.js [caso,caso]
   RAIZ=<outra cópia do repositório> corre o mesmo contra outro código (na 103 sem o aviso tem de falhar). */
const L = require('./salvar2/lib-ecras.js'), { ok, toca, txt } = L;
const CHROME = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', WV = CHROME.replace('Pixel 8)', 'Pixel 8; wv)');
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const N = 23, quais = (process.argv[2] || '').split(',').filter(Boolean);
const conta = p => p.evaluate(() => [...recs.values()].filter(r => r.ts && !r.x).length);
const guardados = async p => { await L.abre(p); return conta(p); }; // o que ficou mesmo no telemóvel, depois de fechar e abrir
const espera = (p, f, a) => p.waitForFunction(f, a, { timeout: 8000 }).then(() => true).catch(() => false);
const entrou = p => espera(p, () => syncCfg && syncCfg.cloud && !syncSt.busy && LS.get('cfull', 0) === 1);
const fecha = async (...l) => { for (const p of l) await p.context().close(); };
(async () => {
  const b = await L.chromium.launch(), s = await L.site('web-beta');
  const telem = async (w, o) => { const p = await L.telemovel(b, s, { w, ...o }); p.diz = []; p.on('console', m => p.diz.push(m.text())); return p; };
  const pai = async (w, n = N) => { const p = await telem(w, { apk: true, ua: WV }); if (n) await L.enche(p, n); await L.familia(p); await toca(p, 'famask'); await toca(p, 'famnew', null, 1200); await espera(p, () => syncCfg && !syncSt.busy && !dirty.size); return p; };
  const codigo = (p, v) => p.evaluate(v => v ? `AV2.${syncCfg.fam}.${syncCfg.enc}` : 'AF2.' + syncCfg.sec, v);
  const mae = (w, o = {}) => telem(w, { apk: true, ua: WV, ls: { me: 'Mãe' }, ...o }), web = (w, c, o = {}) => telem(w, { ua: CHROME, novo: true, hash: '#j=' + c, ...o });
  const cola = async (p, c) => { await L.familia(p); await p.fill('#view #sy-code', c); await toca(p, 'usecode', null, 900); };
  const casos = {
    async problema() { // (a) a câmara abre o browser: avisa antes, e o APK fica sem nada
      const w = L.mundo(), P = await pai(w), c = await codigo(P), A = await mae(w), B = await web(w, c), t = await txt(B);
      ok('browser Android: diz primeiro «Tens a app instalada?» e onde colar o código', /Tens a app instalada\?/.test(t) && /Copia o código e cola-o na app em Mais › Família e partilha/.test(t), t);
      const bt = await B.evaluate(() => [...document.querySelectorAll('#sheet .btn')].map(x => [x.textContent, x.classList.contains('pri')]));
      // 104, pedido do dono: «Abrir na app» passa a ser o primeiro e o que está em destaque; «Copiar código» fica logo a seguir, para quando a app não abrir (lerqr.test.js, T-104a1)
      ok('«Abrir na app» em destaque e primeiro, depois «Copiar código», e «Continuar no browser» no fim', JSON.stringify(bt) === '[["Abrir na app",true],["Copiar código",false],["Continuar no browser",false]]', bt);
      if (await B.$('[data-a="invweb"]')) await toca(B, 'invweb'); await toca(B, 'linkjoin', 'Mãe', 300); await entrou(B); await espera(B, () => /Recebidos/.test(document.querySelector('#toast').textContent));
      const m = await B.textContent('#toast'); ok(`continuar no browser: «Recebidos ${N} registos»`, m === `Recebidos ${N} registos`, m);
      const n = [await guardados(P), await guardados(B), await guardados(A)]; ok(`o problema, contado: quem convida ${N}, browser ${N}, APK do outro telemóvel 0`, n.join() === [N, N, 0].join(), n); await fecha(P, A, B);
    },
    async solucao() { // (b) copiar no browser, colar no APK
      const w = L.mundo(), P = await pai(w), c = await codigo(P), A = await mae(w), B = await web(w, c); await toca(B, 'invcopy');
      const cp = await B.evaluate(() => navigator.clipboard.readText()); ok('«Copiar código» no browser copia o código inteiro', cp === c); ok('e diz o que fazer a seguir', /Código copiado\. Abre a app/.test(await txt(B)), await txt(B));
      ok('nada entrou na família pelo browser', await B.evaluate(() => !syncCfg) && await conta(B) === 0);
      await cola(A, cp); await entrou(A); await espera(A, () => /Recebidos/.test(document.querySelector('#toast').textContent)); const m = await A.textContent('#toast'); ok(`colado no APK: «Recebidos ${N} registos»`, m === `Recebidos ${N} registos`, m);
      const n = [await guardados(P), await guardados(A)]; ok(`os dois APK com o mesmo número: ${N}`, n[0] === N && n[1] === N, n);
      await A.evaluate(() => { put({ id: newId(), k: 'nappy', ts: Date.now(), w: 1 }, true); return syncNow(); }); await P.evaluate(() => syncNow()); const d = [await guardados(P), await guardados(A)]; ok('um registo novo no APK dela aparece no outro', d.join() === [N + 1, N + 1].join(), d); await fecha(P, A, B);
    },
    async soVer() { // convite só para ver: o mesmo caminho serve
      const w = L.mundo(), P = await pai(w), c = await codigo(P, 1), A = await mae(w), B = await web(w, c); ok('só ver: o mesmo aviso no browser', /Tens a app instalada/.test(await txt(B))); await toca(B, 'invweb'); ok('só ver: depois pergunta como até aqui', /Ver os registos desta família/.test(await txt(B)), await txt(B));
      await cola(A, c); ok('só ver colado em Família e partilha: pergunta antes, não entra logo', /Ver os registos desta família/.test(await txt(A)) && await A.evaluate(() => !syncCfg), await txt(A)); await toca(A, 'linkjoin', null, 300); await entrou(A); const n = await guardados(A); ok(`só ver no APK: ${N} registos, sem poder registar`, n === N && await A.evaluate(() => VIEWER() && !syncCfg.wk && !syncCfg.sec), n); await fecha(P, A, B);
    },
    async outros() { // onde nada muda: APK, iPhone, computador, app instalada pelo browser; e quem já está ligado no browser é avisado na mesma
      const w = L.mundo(), P = await pai(w, 2), c = await codigo(P);
      for (const [q, o] of [['APK', { apk: true, ua: WV }], ['iPhone', { ua: IPHONE }], ['computador', {}]]) { const p = await telem(w, { novo: true, hash: '#j=' + c, ...o }), t = await txt(p); ok(`${q}: pergunta logo se entra, sem o aviso do browser`, /Entrar nesta família\?/.test(t) && !/Tens a app instalada/.test(t), t); await fecha(p); }
      const p = await telem(w, { ua: CHROME }), pwa = await p.evaluate(() => { const m = window.matchMedia; window.matchMedia = q => /standalone/.test(q) ? { matches: true } : m(q); location.hash = '#j=AF2.' + 'a'.repeat(43); joinFromLink(); return document.querySelector('#sheet').innerText; }); ok('app instalada pelo browser: sem o aviso', /Entrar nesta família\?/.test(pwa), pwa); await fecha(p);
      const B = await web(w, c); await toca(B, 'invweb'); await toca(B, 'linkjoin', 'Mãe', 300); await entrou(B); await B.goto('about:blank'); await B.goto(s.url + '#j=' + c); await L.pronto(B); ok('quem já entrou pelo browser e volta a apontar a câmara vê o aviso', /Tens a app instalada/.test(await txt(B)), await txt(B)); await toca(B, 'invweb'); ok('e, se continuar, sabe que já está ligado', /já está ligado a uma família/.test(await B.textContent('#toast')) && !await txt(B)); await fecha(P, B);
      const v = await web(w, c); await toca(v, 'invweb'); await toca(v, 'close'); ok('«Agora não» num browser por estrear leva às boas-vindas', /Bem-vindo/.test(await txt(v)), await txt(v)); await fecha(v);
      const m = await web(w, 'AF2.cortado'); ok('convite cortado: diz que não é válido, limpa o endereço e segue', /Esse código não é válido/.test(await m.textContent('#toast')) && !/#j=/.test(m.url()) && /Bem-vindo/.test(await txt(m)), m.url()); await fecha(m);
    },
    async copiar() { // sem autorização para a área de transferência
      const w = L.mundo(), P = await pai(w, 2), c = await codigo(P), nega = p => p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new DOMException('x', 'NotAllowedError')); });
      let B = await web(w, c); await nega(B); await toca(B, 'invcopy'); ok('sem autorização: copia da maneira antiga', await B.evaluate(() => navigator.clipboard.readText()) === c && /Código copiado/.test(await txt(B))); await fecha(B);
      B = await web(w, c); await nega(B); await B.evaluate(() => { document.execCommand = () => false; }); await toca(B, 'invcopy'); const r = await B.evaluate(() => { const t = document.querySelector('#code-txt'); return t && [t.value, t.value.slice(t.selectionStart, t.selectionEnd), t.readOnly]; }); ok('sem nenhuma maneira: mostra o código, já selecionado', !!r && r[0] === c && r[1] === c && r[2], r && r[2]); ok('e não diz que copiou', !/Código copiado/.test(await txt(B)) && /Não foi possível copiar/.test(await txt(B)), await txt(B)); await fecha(B);
      await L.familia(P); await toca(P, 'faminvite', 'full'); const t = await txt(P); ok('ecrã do convite: explica os dois casos', /já tem a app[\s\S]*cola-o na app em Mais › Família e partilha[\s\S]*Copiar código[\s\S]*não tem a app[\s\S]*abre no browser/.test(t), t); ok('ecrã do convite: «Copiar código» em destaque, e o QR', !!await P.$('#sheet .btn.pri.wide[data-a="famcopy"]') && !!await P.$('#sheet .qr svg'));
      await toca(P, 'famcopy', 'full'); ok('ecrã do convite: copia e di-lo', await P.evaluate(() => navigator.clipboard.readText()) === c && /Convite para registar copiado/.test(await P.textContent('#toast')));
      await nega(P); await P.evaluate(() => { document.execCommand = () => false; toastOff(); document.querySelector('#toast').textContent = ''; }); await toca(P, 'famcopy', 'full'); ok('ecrã do convite: sem autorização mostra o código e não diz que copiou', await P.evaluate(() => document.querySelector('#code-txt').value) === c && !/copiado/.test(await P.textContent('#toast'))); await fecha(P);
    },
    async porque() { // não chegou nada: porquê
      let w = L.mundo(), P = await pai(w, 0), c = await codigo(P), A = await mae(w); await cola(A, c); await entrou(A); await A.waitForTimeout(300); ok('família sem registos: di-lo', /Não chegou nenhum registo, porque a família ainda não tem nenhum/.test(await txt(A)), await txt(A)); await fecha(A);
      A = await mae(w); await A.context().setOffline(true); await A.route(/rpc/, r => r.abort()); await cola(A, c); ok('sem rede: não entra e diz porquê', /Não entraste na família/.test(await txt(A)) && /Sem ligação à internet/.test(await txt(A)) && await A.evaluate(() => !syncCfg), await txt(A)); await A.context().setOffline(false); await A.unroute(/rpc/); await toca(A, 'joinretry', null, 900); ok('«Tentar outra vez», já com rede: entra', await entrou(A)); await fecha(A);
      A = await mae(w); await A.route(/rec_pull/, r => r.fulfill({ status: 500, body: '{}' })); await cola(A, c); ok('erro do servidor: di-lo', /O servidor deu um erro/.test(await txt(A)), await txt(A)); await fecha(A);
      A = await mae(w); await cola(A, 'AF2.' + 'x'.repeat(43)); ok('família que não existe: di-lo, e lembra o código inteiro', /já não existe no servidor/.test(await txt(A)) && /código inteiro/.test(await txt(A)) && await A.evaluate(() => !syncCfg), await txt(A)); await fecha(A);
      A = await mae(w); await cola(A, 'AF2.meio'); ok('código inválido: di-lo', /não é válido/.test(await A.textContent('#toast')) && await A.evaluate(() => !syncCfg)); await fecha(A);
      A = await mae(w, { novo: true, ls: {} }); await A.evaluate(c => cloudJoin(c, true), await codigo(P, 1)); await entrou(A); await A.waitForTimeout(300); ok('só ver, família vazia ou apagada: não afirma qual', /ainda não tem nenhum, ou já foi apagada/.test(await txt(A)), await txt(A)); await fecha(A, P);
      // a ligação cai a meio: nunca diz que chegou o que falta, e acaba por dizer o número certo
      w = L.mundo(); P = await pai(w, 620); c = await codigo(P); A = await mae(w); let k = 0; await A.route(/rec_pull/, r => ++k === 3 ? r.abort() : r.fallback()); await cola(A, c); await espera(A, () => /faltam/.test(document.querySelector('#sheet').textContent)); let t = await txt(A), n = await conta(A); ok('a meio: diz quantos chegaram e que faltam os restantes', new RegExp(`Recebidos ${n} registos\\. Ainda faltam os restantes`).test(t) && n > 0 && n < 620, [n, t]);
      await toca(A, 'close'); await A.evaluate(() => syncNow()); t = await A.textContent('#toast'); ok('depois: «Recebidos 620 registos»', t === 'Recebidos 620 registos' && await guardados(A) === 620, t); await fecha(A);
      A = await mae(w); await A.route(/rec_pull/, async r => { const x = await (async () => { const F = w.fams.get(JSON.parse(r.request().postData()).p_fam); return [...F.rows.values()].filter(y => y.seq > JSON.parse(r.request().postData()).p_since).slice(0, 7).map(y => ({ ...y, d: 'AAAA' + y.d.slice(4) })); })(); return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(x) }); }); await cola(A, c); await entrou(A); await A.waitForTimeout(300); t = await txt(A); ok('registos que não se conseguem ler: di-lo, e não os conta como recebidos', /Chegaram 7 registos que este telemóvel não conseguiu ler/.test(t) && !/Recebid/.test(t), t); await fecha(A, P);
    },
    async segredo() { // o código não fica em lado nenhum, nem sai do telemóvel
      const w = L.mundo(), P = await pai(w), c = await codigo(P), seg = c.slice(4), B = await web(w, c, { sw: true }); s.own.length = 0;
      const tudo = p => p.evaluate(async () => { const o = { ls: { ...localStorage }, ss: { ...sessionStorage }, idb: {}, cache: [] }; for (const d of await indexedDB.databases()) { const db = await new Promise(k => { const q = indexedDB.open(d.name); q.onsuccess = () => k(q.result); q.onerror = () => k(null); }); if (!db) continue; for (const n of db.objectStoreNames) o.idb[d.name + '/' + n] = await new Promise(k => { const q = db.transaction(n).objectStore(n).getAll(); q.onsuccess = () => k(JSON.stringify(q.result)); q.onerror = () => k('?'); }); db.close(); } for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) o.cache.push(r.url); return o; });
      const tem = (o, pre = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'string' ? (v.includes(seg) || k.includes(seg) ? [pre + k] : []) : v ? tem(v, pre + k + ':') : []), hist = async p => (await (await p.context().newCDPSession(p)).send('Page.getNavigationHistory')).entries.map(e => e.url).filter(u => u.includes(seg));
      await toca(B, 'invcopy'); let a = await tudo(B); ok('aviso no browser: o código não está guardado em lado nenhum', !tem(a).length && !(await hist(B)).length && !B.url().includes(seg) && !(await B.evaluate(() => document.documentElement.outerHTML)).includes(seg), tem(a));
      await toca(B, 'invweb'); await B.route(/rec_pull/, r => r.abort()); await toca(B, 'linkjoin', 'Mãe', 700); ok('numa falha, a mensagem não traz o código', !(await B.evaluate(() => document.documentElement.outerHTML)).includes(seg) && /Não entraste/.test(await txt(B)), await txt(B)); await B.unroute(/rec_pull/); await toca(B, 'joinretry', null, 500); await entrou(B); await B.waitForTimeout(600); a = await tudo(B);
      ok('depois de entrar só está no acesso à família deste telemóvel (bt:sync), sem o qual não sincroniza', tem(a).join() === 'ls:bt:sync', tem(a));
      ok('nunca foi num pedido (endereço, corpo ou cabeçalhos)', w.req.length > 3 && !w.req.some(r => (r.u + r.b + r.h).includes(seg)) && !s.own.some(r => (r.u + r.b).includes(seg)), w.req.filter(r => (r.u + r.b + r.h).includes(seg)).map(r => r.u)); ok('nem à consola', ![...P.diz, ...B.diz].some(x => x.includes(seg))); ok('sem erros na página', !P.errs.length && !B.errs.length, [P.errs, B.errs]); await fecha(P, B);
    },
  };
  for (const [k, f] of Object.entries(casos)) if (!quais.length || quais.includes(k)) { console.log('\n== ' + k); try { await f(); } catch (e) { ok(k + ': correu até ao fim', false, String(e && e.message || e).split('\n')[0]); } }
  await L.fim(b, s);
})();
