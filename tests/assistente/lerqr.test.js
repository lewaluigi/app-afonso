'use strict';
/* «Ler QR» dentro da app e «Abrir na app» na página do convite (104). Uso: node tests/assistente/lerqr.test.js [caso,caso]
   A câmara é a do Chromium com um vídeo verdadeiro do QR (--use-file-for-fake-video-capture): nada é lido às escondidas.
   Os telemóveis têm os dados separados e o servidor de família é simulado; contam-se os registos dos dois lados.
   T-104q1 QR lido · T-104q2 QR que não serve · T-104q3 sem câmara ou recusada · T-104q4 a câmara desliga-se sempre ·
   T-104a1 a página do convite · T-104a2 a app recebe o convite · T-104p ponta a ponta · T-104s onde não está o código.
   RAIZ=<outra cópia do repositório> corre o mesmo contra outro código (na 103 falha). */
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm');
const L = require('./salvar2/lib-ecras.js'), { ok, toca, txt } = L;
const CHROME = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', WV = CHROME.replace('Pixel 8)', 'Pixel 8; wv)');
const N = 23, quais = (process.argv[2] || '').split(',').filter(Boolean), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'lerqr-'));
const conta = p => p.evaluate(() => [...recs.values()].filter(r => r.ts && !r.x).length);
const guardados = async p => { await L.abre(p); return conta(p); };
const espera = (p, f, a, ms = 9000) => p.waitForFunction(f, a, { timeout: ms }).then(() => true).catch(() => false);
const entrou = p => espera(p, () => syncCfg && syncCfg.cloud && !syncSt.busy && LS.get('cfull', 0) === 1);
const fecha = async (...l) => { for (const p of l) await p.context().close(); };
// o QR tal como a app o desenha (qr.js), num vídeo de 640x480 com margem, um pouco desfocado e com ruído
const QR = (() => { const c = { TextEncoder }; vm.createContext(c); vm.runInContext(fs.readFileSync(path.join(__dirname, '../../web-beta/qr.js'), 'utf8') + ';this.m=qrMatrix;', c); return c.m; })();
function video(text) {
  const W = 640, H = 480, y = Buffer.alloc(W * H, 200), uv = Buffer.alloc(W * H / 2, 128), m = text && QR(text); if (text && !m) throw new Error('QR grande demais');
  if (m) { const n = m.length, k = 8, x0 = (W - n * k) >> 1, y0 = (H - n * k) >> 1; for (let j = -4 * k; j < (n + 4) * k; j++) for (let i = -4 * k; i < (n + 4) * k; i++) { const a = Math.floor(j / k), b = Math.floor(i / k), preto = a >= 0 && b >= 0 && a < n && b < n && m[a][b]; const px = x0 + i, py = y0 + j; if (px >= 0 && py >= 0 && px < W && py < H) y[py * W + px] = preto ? 40 : 225; } }
  const z = Buffer.from(y); let sem = 7; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const p = j * W + i; sem = (sem * 1103515245 + 12345) & 0x7fffffff; z[p] = Math.max(0, Math.min(255, ((y[p] * 4 + y[p - 1] + y[p + 1] + y[p - W] + y[p + W]) >> 3) + (sem >> 16) % 21 - 10)); }
  const f = path.join(TMP, 'q' + Math.random().toString(36).slice(2) + '.y4m'), q = Buffer.concat([Buffer.from('FRAME\n'), z, uv]); fs.writeFileSync(f, Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420mpeg2\n`), q, q, q])); return f;
}
(async () => {
  const s = await L.site('web-beta'), b = await L.chromium.launch();
  const camara = v => L.chromium.launch({ channel: 'chromium', /* o completo: o headless reduzido não tem câmara */ args: ['--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + video(v)] });
  // cada câmara pedida fica à vista do teste, para saber se foi desligada
  const olho = () => { const M = navigator.mediaDevices; window.__cam = []; if (!M) return; const g = M.getUserMedia.bind(M); M.getUserMedia = async o => { window.__pedido = (window.__pedido || 0) + 1; const x = await g(o); window.__cam.push(...x.getTracks()); return x; }; };
  const ligadas = p => p.evaluate(() => [(window.__cam || []).length, window.__cam.filter(t => t.readyState === 'live').length]);
  const telem = async (br, w, o) => { const p = await L.telemovel(br, s, { w, ...o }); p.diz = []; p.on('console', m => p.diz.push(m.text())); return p; };
  const APK = (x = {}) => ({ apk: { invite: '', ...x }, ua: WV });
  const pai = async (w, n = N) => { const p = await telem(b, w, APK()); if (n) await L.enche(p, n); await L.familia(p); await toca(p, 'famask'); await toca(p, 'famnew', null, 1200); await espera(p, () => syncCfg && !syncSt.busy && !dirty.size); return p; };
  const codigo = (p, v) => p.evaluate(v => v ? `AV2.${syncCfg.fam}.${syncCfg.enc}` : 'AF2.' + syncCfg.sec, v);
  const mae = async (br, w, o = {}) => { const p = await telem(br, w, { ...APK(), ls: { me: 'Mãe' }, perm: ['clipboard-read', 'clipboard-write', 'camera'], ...o }); await p.evaluate(olho); return p; };
  const web = (w, c, o = {}) => telem(b, w, { ua: CHROME, novo: true, hash: '#j=' + c, ...o });
  const viva = p => espera(p, () => window.__cam.some(t => t.readyState === 'live')); // a câmara demora a ligar com o processador ocupado
  const ler = async (p, ms = 500) => { await L.familia(p); await toca(p, 'qrread', null, ms); };
  // o que o Android faz com o intent://: só o entrega à app do pacote pedido, com os extras
  const intent = u => { const m = /^intent:\/\/convite#Intent;(.*);end$/.exec(u); if (!m) return null; const o = {}; for (const x of m[1].split(';')) { const i = x.indexOf('='); o[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1)); } return o; };
  const espia = p => p.evaluate(() => { window.__foi = []; window.invGo = u => { window.__foi.push(u); }; });
  const tudo = p => p.evaluate(async () => { const o = { ls: { ...localStorage }, ss: { ...sessionStorage }, idb: {}, cache: [] }; for (const d of await indexedDB.databases()) { const db = await new Promise(k => { const q = indexedDB.open(d.name); q.onsuccess = () => k(q.result); q.onerror = () => k(null); }); if (!db) continue; for (const n of db.objectStoreNames) o.idb[d.name + '/' + n] = await new Promise(k => { const q = db.transaction(n).objectStore(n).getAll(); q.onsuccess = () => k(JSON.stringify(q.result)); q.onerror = () => k('?'); }); db.close(); } for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) o.cache.push(r.url); return o; });
  const tem = (o, seg, pre = '') => Object.entries(o).flatMap(([k, v]) => typeof v === 'string' ? (v.includes(seg) || k.includes(seg) ? [pre + k] : []) : v ? tem(v, seg, pre + k + ':') : []);
  const casos = {
    async lido() { // T-104q1
      const w = L.mundo(), P = await pai(w), c = await codigo(P), br = await camara(s.url + '#j=' + c), A = await mae(br, w, { sw: true });
      ok('T-104q1 antes de tocar em «Ler QR» não há leitor carregado nem câmara pedida', await A.evaluate(() => !window.jsQR && !document.querySelector('script[src="jsqr.js"]') && !window.__pedido));
      await ler(A, 300); ok('T-104q1 QR verdadeiro lido pela câmara: pergunta «Entrar nesta família?»', await espera(A, () => /Entrar nesta família\?/.test(document.querySelector('#sheet').innerText)), await txt(A));
      const l = await ligadas(A); ok('T-104q1 depois de ler, a câmara está desligada', l[0] > 0 && l[1] === 0, l); ok('T-104q1 e ainda não entrou em família nenhuma', await A.evaluate(() => !syncCfg));
      await toca(A, 'linkjoin', null, 300); await entrou(A); const n = [await guardados(P), await guardados(A)]; ok(`T-104q1 os dois telemóveis com ${N} registos`, n.join() === [N, N].join(), n);
      ok('T-104q1 sem erros na página', !A.errs.length, A.errs); await fecha(A); await br.close();
      const v = await codigo(P, 1), br2 = await camara(s.url + '#j=' + v), V = await mae(br2, w); await ler(V, 300); ok('T-104q1 convite só para ver: o mesmo caminho', await espera(V, () => /Ver os registos desta família\?/.test(document.querySelector('#sheet').innerText)), await txt(V)); await fecha(V, P); await br2.close();
    },
    async errado() { // T-104q2
      const w = L.mundo(), bom = 'AF2.' + 'a'.repeat(43);
      for (const [q, v] of [['um site qualquer', 'https://exemplo.invalid/menu'], ['um convite noutro endereço', 'https://exemplo.invalid/#j=' + bom], ['esta app, sem convite', null], ['javascript', 'javascript:alert(1)//#j=' + bom], ['um código cortado', 'AF2.cortado']]) {
        const br = await camara(v || s.url + '?a=feed'), A = await mae(br, w), u0 = A.url(), idas = []; A.on('request', r => { if (r.isNavigationRequest()) idas.push(r.url()); }); await ler(A, 300);
        ok(`T-104q2 ${q}: diz que não é um convite`, await espera(A, () => /Esse QR não é um convite desta app/.test(document.querySelector('#sheet').innerText)), await txt(A));
        ok(`T-104q2 ${q}: não abre nada, não entra, e a câmara continua para tentar outro`, A.url() === u0 && !idas.length && A.context().pages().length === 1 && await A.evaluate(() => !syncCfg && !pendingJoin) && (await ligadas(A))[1] === 1, [A.url(), idas]);
        if (v) ok(`T-104q2 ${q}: não mostra o que lá estava`, !(await txt(A)).includes('exemplo') && !(await txt(A)).includes('cortado')); await fecha(A); await br.close();
      }
      const br = await camara('AF2.' + 'b'.repeat(43)), A = await mae(br, w); await ler(A, 300); ok('T-104q2 um QR só com o código também serve', await espera(A, () => /Entrar nesta família\?/.test(document.querySelector('#sheet').innerText)), await txt(A)); await fecha(A); await br.close();
    },
    async sem() { // T-104q3
      const w = L.mundo(), br = await camara(''), A = await mae(br, w, { perm: ['clipboard-read'] }); await ler(A, 900); await espera(A, () => /A câmara foi recusada/.test(document.querySelector('#sheet').innerText)); let t = await txt(A);
      ok('T-104q3 câmara recusada: di-lo e oferece colar o código', /A câmara foi recusada/.test(t) && /Colar o código/.test(t) && /Ligar a câmara/.test(t), t); await toca(A, 'qrpaste'); ok('T-104q3 «Colar o código» leva ao sítio de colar', await A.evaluate(() => document.activeElement.id === 'sy-code' && !document.body.classList.contains('open')));
      await A.context().grantPermissions(['camera'], { origin: new URL(s.url).origin }); await ler(A, 1200); await viva(A); ok('T-104q3 autorizada depois: a câmara liga', (await ligadas(A))[1] === 1, await txt(A)); ok('T-104q3 com a câmara ligada: vê-se a imagem e não o botão de a ligar', await A.isVisible('#qr-v') && !await A.isVisible('#sheet [data-a="qrread"]')); await toca(A, 'close'); await fecha(A);
      const falha = async (nome, prep, re, o = {}) => { const p = await mae(br, w, o); await p.evaluate(prep); await ler(p, 700); await espera(p, x => new RegExp(x).test(document.querySelector('#sheet').innerText), re.source); const x = await txt(p); ok(`T-104q3 ${nome}`, re.test(x) && /Colar o código/.test(x) && !await p.isVisible('#qr-v') && await p.isVisible('#sheet [data-a="qrread"]'), x); await fecha(p); };
      await falha('telemóvel sem câmara', () => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('x', 'NotFoundError')); }, /Não encontrei nenhuma câmara/);
      await falha('câmara ocupada por outra app', () => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('x', 'NotReadableError')); }, /Não foi possível ligar a câmara/);
      await falha('browser que não dá a câmara', () => { Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true }); }, /Aqui não é possível usar a câmara/);
      await falha('APK antigo, sem a permissão: pede para atualizar', () => 0, /Atualiza a app/, { apk: true });
      const p = await mae(br, w); await p.route(/jsqr\.js/, r => r.abort()); await ler(p, 700); ok('T-104q3 leitor que não carrega: di-lo, sem ligar a câmara', /Não foi possível abrir o leitor/.test(await txt(p)) && (await ligadas(p))[0] === 0, await txt(p)); await p.unroute(/jsqr\.js/); await p.click('#sheet [data-a="qrread"]'); await p.waitForTimeout(1200); await p.waitForFunction(() => window.__cam.some(t => t.readyState === 'live'), null, { timeout: 10000 }).catch(() => { }); ok('T-104q3 e tentar outra vez funciona', (await ligadas(p))[1] === 1, await txt(p));
      await p.evaluate(() => { const d = Date.now; Date.now = () => d() + 16000; }); ok('T-104q3 sem QR à frente: ao fim de um tempo di-lo', await espera(p, () => /Ainda não li nenhum QR/.test(document.querySelector('#sheet').innerText)), await txt(p)); await fecha(p); await br.close();
    },
    async desliga() { // T-104q4
      const w = L.mundo(), br = await camara('');
      for (const [q, f] of [['«Fechar»', p => toca(p, 'close')], ['tocar fora', p => p.evaluate(() => document.querySelector('#scrim').click())], ['o botão de voltar do telemóvel', p => p.evaluate(() => history.back())], ['outra folha por cima', p => p.evaluate(() => openSheet('<h3>Outra</h3>'))], ['«Colar o código»', p => toca(p, 'qrpaste')], ['a app sair do ecrã', p => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); })]]) {
        const p = await mae(br, w); await ler(p, 1200); await viva(p); const a = await ligadas(p); await f(p); await p.waitForTimeout(400); const d = await ligadas(p); ok(`T-104q4 ${q}: desliga a câmara`, a[1] === 1 && d[1] === 0, [a, d]); await fecha(p);
      }
      const p = await mae(br, w); await p.evaluate(() => { const M = navigator.mediaDevices, g = M.getUserMedia; M.getUserMedia = async o => { await new Promise(r => setTimeout(r, 900)); return g(o); }; }); await ler(p, 200); await toca(p, 'close', null, 1500); await espera(p, () => window.__cam.length > 0); await p.waitForTimeout(300); const l = await ligadas(p); ok('T-104q4 fechada enquanto o telemóvel ainda pergunta pela câmara: não fica ligada', l[0] === 1 && l[1] === 0 && !await txt(p), l); await fecha(p); await br.close();
    },
    async pagina() { // T-104a1
      const w = L.mundo(), P = await pai(w, 2), c = await codigo(P), seg = c.slice(4); let B = await web(w, c); await espia(B); const t = await txt(B);
      ok('T-104a1 browser Android: «Abrir na app», e «Copiar código» para quando não abrir', /Abrir na app[\s\S]*Se a app não abrir[\s\S]*Copia o código e cola-o na app em Mais › Família e partilha[\s\S]*Copiar código[\s\S]*Continuar no browser/.test(t), t);
      await toca(B, 'invapp', null, 200); const u = (await B.evaluate(() => window.__foi))[0], i = intent(u) || {}; ok('T-104a1 vai para o pacote do live, com o esquema dele e o código só como extra', i.package === 'pt.afonso.tracker' && i.scheme === 'pt.afonso.tracker' && i['S.c'] === c && u.split(seg).length === 2, u && u.replace(seg, '(código)'));
      ok('T-104a1 sem a app, o browser volta a esta página, e esse endereço não leva o código', i['S.browser_fallback_url'] === s.url + '#semapp', i['S.browser_fallback_url']);
      await B.evaluate(x => { location.href = x; }, i['S.browser_fallback_url'] || '#'); await B.waitForTimeout(500); const d = await txt(B); ok('T-104a1 app que não está instalada: sem página de erro, di-lo e fica «Copiar código»', /A app não abriu/.test(d) && await B.evaluate(() => document.querySelector('[data-a="invcopy"]').classList.contains('pri')) && !/semapp/.test(B.url()), [B.url(), d]);
      await toca(B, 'invcopy'); ok('T-104a1 e o código copia-se na mesma', await B.evaluate(() => navigator.clipboard.readText()) === c); await fecha(B);
      B = await web(w, c); await espia(B); await toca(B, 'invapp', null, 3000); ok('T-104a1 browser que não faz nada: ao fim de um momento diz o que fazer', /A app não abriu/.test(await txt(B)), await txt(B)); await toca(B, 'invweb'); ok('T-104a1 «Continuar no browser» continua a servir', /Entrar nesta família\?/.test(await txt(B))); await fecha(B);
      B = await web(w, c, { hash: '#semapp' }); ok('T-104a1 se o browser carregar a página outra vez: explica, sem ecrã vazio nem endereço estranho', /A app não abriu/.test(await B.textContent('#toast')) && /Bem-vindo/.test(await txt(B)) && !/semapp/.test(B.url()), [B.url(), await txt(B)]); await fecha(B);
      B = await web(w, c, { ua: WV }); ok('T-104a1 página dentro de outra app: sem «Abrir na app», que daria erro', !/Abrir na app/.test(await txt(B)) && /Copiar código/.test(await txt(B)), await txt(B)); await fecha(B);
      const C = await b.newContext({ userAgent: CHROME, locale: 'pt-PT', serviceWorkers: 'block' }); await C.route(/\/beta\//, async r => { const x = await r.fetch({ url: r.request().url().replace('/beta/', '/') }); await r.fulfill({ response: x }); }); const T = await C.newPage(); await T.goto(s.url + 'beta/#j=' + c); await L.pronto(T); await espia(T); await toca(T, 'invapp', null, 200); const j = intent((await T.evaluate(() => window.__foi))[0]) || {}; ok('T-104a1 na versão de testes vai para o pacote de testes', j.package === 'pt.afonso.tracker.beta' && j.scheme === 'pt.afonso.tracker.beta' && j['S.browser_fallback_url'] === s.url + 'beta/#semapp', { ...j, 'S.c': '' }); await C.close(); await fecha(P);
    },
    async recebe() { // T-104a2
      const w = L.mundo(), P = await pai(w), c = await codigo(P); let A = await mae(b, w, APK({ invite: c })); // app fechada
      A.on('console', m => A.diz.push(m.text())); ok('T-104a2 app fechada: abre e pergunta «Entrar nesta família?»', await espera(A, () => /Entrar nesta família\?/.test(document.querySelector('#sheet').innerText)), await txt(A)); ok('T-104a2 não entra sozinha', await A.evaluate(() => !syncCfg)); await toca(A, 'close'); await L.abre(A); ok('T-104a2 recusado: abrir a app outra vez já não o traz', !/família/.test(await txt(A)) && await A.evaluate(() => !syncCfg && !pendingJoin), await txt(A));
      await A.evaluate(c => window.__invite(c), c); ok('T-104a2 app já aberta: a mesma pergunta', await espera(A, () => /Entrar nesta família\?/.test(document.querySelector('#sheet').innerText)), await txt(A)); await toca(A, 'linkjoin', null, 300); await entrou(A); const n = [await guardados(P), await guardados(A)]; ok(`T-104a2 depois de aceitar: ${N} e ${N}`, n.join() === [N, N].join(), n);
      await A.evaluate(c => window.__invite(c), c); await A.waitForTimeout(300); ok('T-104a2 já ligada a uma família: di-lo e não muda nada', /já está ligado a uma família/.test(await A.textContent('#toast')) && await conta(A) === N); await fecha(A);
      A = await mae(b, w); await A.evaluate(() => openSheet('<h3>Confirma a toma</h3><input id="meio" value="2,5 ml">')); await A.evaluate(c => window.__invite(c), c); await A.waitForTimeout(400); ok('T-104a2 com um registo a meio: não o tapa, e avisa', /Confirma a toma/.test(await txt(A)) && await A.evaluate(() => document.querySelector('#meio').value === '2,5 ml') && /Convite recebido/.test(await A.textContent('#toast')), await txt(A)); await A.evaluate(() => closeSheet()); ok('T-104a2 e aparece quando esse ecrã fecha', await espera(A, () => document.body.classList.contains('open') && /Entrar nesta família\?/.test(document.querySelector('#sheet').innerText)), await txt(A)); await fecha(A);
      A = await telem(b, w, { ...APK({ invite: c }), novo: true }); ok('T-104a2 app por estrear: pergunta logo, com quem regista', await espera(A, () => /Entrar nesta família\?[\s\S]*Quem está a registar\?/.test(document.querySelector('#sheet').innerText)), await txt(A)); await toca(A, 'close'); ok('T-104a2 e «Agora não» leva às boas-vindas', /Bem-vindo/.test(await txt(A)), await txt(A)); await fecha(A);
      A = await mae(b, w); await A.evaluate(() => window.__invite('AF2.mau')); await A.waitForTimeout(300); ok('T-104a2 código que não presta: di-lo, sem o mostrar', /não é válido/.test(await A.textContent('#toast')) && !/AF2/.test(await A.textContent('#toast')) && !await txt(A)); await fecha(A, P);
    },
    async ponta() { // T-104p: quem convida (APK), a Mãe com o APK, e um terceiro que fica no browser
      const w = L.mundo(), P = await pai(w), c = await codigo(P), B = await web(w, c), A = await mae(b, w); ok('T-104p antes: o APK da Mãe tem 0 registos', await conta(A) === 0); await espia(B); await toca(B, 'invapp', null, 200); const i = intent((await B.evaluate(() => window.__foi))[0]) || {};
      await A.evaluate(c => window.__invite(c), i['S.c'] || ''); await espera(A, () => /Entrar nesta família/.test(document.querySelector('#sheet').innerText)); await toca(A, 'linkjoin', null, 300).catch(() => 0); await entrou(A); await espera(A, () => /Recebidos/.test(document.querySelector('#toast').textContent)); const m = await A.textContent('#toast'); ok(`T-104p o convite do browser abriu no APK: «Recebidos ${N} registos»`, m === `Recebidos ${N} registos`, m); ok('T-104p e o browser não entrou em família nenhuma', await B.evaluate(() => !syncCfg) && await conta(B) === 0);
      const C = await web(w, c); await toca(C, 'invweb'); await toca(C, 'linkjoin', 'Mãe', 300); await entrou(C); let n = [await guardados(P), await guardados(A), await guardados(C)]; ok(`T-104p quem convida, APK e browser: ${N}, ${N} e ${N}`, n.join() === [N, N, N].join(), n);
      const novo = (p, k) => p.evaluate(k => { put({ id: newId(), k: 'nappy', ts: Date.now() - k * 6e4, w: 1 }, true); return syncNow(); }, k); await novo(A, 1); await novo(C, 2); await novo(P, 3); for (const p of [A, C, P]) await p.evaluate(() => syncNow());
      const ids = p => p.evaluate(() => [...recs.values()].filter(r => r.ts && !r.x).map(r => r.id).sort().join()); n = [await guardados(P), await guardados(A), await guardados(C)]; const I = [await ids(P), await ids(A), await ids(C)]; ok(`T-104p um registo novo em cada um: ${N + 3} nos três, e os mesmos`, n.join() === [N + 3, N + 3, N + 3].join() && I[0] === I[1] && I[1] === I[2], n); await fecha(P, A, B, C);
    },
    async segredo() { // T-104s
      const w = L.mundo(), P = await pai(w), c = await codigo(P), seg = c.slice(4), br = await camara(s.url + '#j=' + c), A = await mae(br, w), B = await web(w, c, { sw: true }), D = await mae(b, w, APK({ invite: c })); s.own.length = 0; const html = p => p.evaluate(() => document.documentElement.outerHTML);
      await ler(A, 300); await espera(A, () => /Entrar nesta família/.test(document.querySelector('#sheet').innerText)); await espia(B); await toca(B, 'invapp', null, 3000);
      for (const [q, p] of [['«Ler QR», antes de aceitar', A], ['«Abrir na app», no browser', B], ['convite entregue à app', D]]) { const a = await tudo(p), x = tem(a, seg); ok(`T-104s ${q}: o código não está guardado em lado nenhum`, !x.length && !(await html(p)).includes(seg) && !p.url().includes(seg), x); }
      ok('T-104s nem no histórico do browser que esta página controla', !(await (await B.context().newCDPSession(B)).send('Page.getNavigationHistory')).entries.some(e => e.url.includes(seg)));
      for (const p of [A, D]) { await toca(p, 'linkjoin', null, 300); await entrou(p); await p.waitForTimeout(500); const x = tem(await tudo(p), seg); ok('T-104s depois de entrar só está no acesso à família deste telemóvel (bt:sync)', x.join() === 'ls:bt:sync', x); }
      const rel = async p => p.evaluate(async () => { micDiag(); await new Promise(r => setTimeout(r, 600)); const a = document.querySelector('#sheet').innerText; return a + JSON.stringify(LS.get('micLog', [])) + fbText('ensaio', true); }); for (const p of [A, D]) { const x = await rel(p); ok('T-104s nem no diário do microfone, no diagnóstico ou no relatório', x.length > 200 && !x.includes(seg), x.length); }
      ok('T-104s nunca foi num pedido, nem à consola', w.req.length > 3 && !w.req.some(r => (r.u + r.b + r.h).includes(seg)) && !s.own.some(r => (r.u + r.b).includes(seg)) && ![P, A, B, D].some(p => p.diz.some(x => x.includes(seg)))); ok('T-104s sem erros na página', ![P, A, B, D].some(p => p.errs.length), [P, A, B, D].map(p => p.errs)); await fecha(P, A, B, D); await br.close();
    },
    async linguas() { // as frases novas nas outras línguas
      const w = L.mundo(), br = await camara(''); for (const [l, re] of [['en', /Scan QR[\s\S]*Point the camera[\s\S]*Paste the code/], ['es', /Leer QR[\s\S]*Apunta la cámara[\s\S]*Pegar el código/], ['fr', /Lire le QR[\s\S]*Pointez l'appareil photo[\s\S]*Coller le code/], ['pt-BR', /Ler QR[\s\S]*Aponte a câmera[\s\S]*Colar o código/]]) { const p = await mae(br, w, { lang: l, perm: [] }); await ler(p, 900); const t = await txt(p); ok(`«Ler QR» em ${l}`, re.test(t) && !/recusada\. Para a usar, autoriza-a/.test(t), t); await fecha(p); } await br.close();
      const p = await mae(b, w, { lang: 'pt-BR' }), BRs = { // português do Brasil: as ordens e o «você» certos
        'A app não abriu. Se não a tens neste telemóvel, ou se é uma versão antiga, copia o código ou continua no browser.': 'A app não abriu. Se você não a tem neste celular, ou se é uma versão antiga, copie o código ou continue no browser.',
        'A app não abriu. Abre outra vez o convite e copia o código.': 'A app não abriu. Abra outra vez o convite e copie o código.',
        'Convite recebido. Aparece quando fechares este ecrã.': 'Convite recebido. Aparece quando você fechar esta tela.',
        'Esta versão da app ainda não pode usar a câmara. Atualiza a app, ou cola o código.': 'Esta versão da app ainda não pode usar a câmera. Atualize a app, ou cole o código.',
        'Não foi possível ligar a câmara. Fecha outras apps que a estejam a usar, ou cola o código.': 'Não foi possível ligar a câmera. Feche outras apps que a estejam usando, ou cole o código.',
        'Ainda não li nenhum QR. Aproxima o telemóvel, com boa luz, ou cola o código.': 'Ainda não li nenhum QR. Aproxime o celular, com boa luz, ou cole o código.' };
      for (const [k, v] of Object.entries(BRs)) { const r = await p.evaluate(k => tr(k), k); ok(`pt-BR: «${v.slice(0, 60)}…»`, r === v, r); }
      const d = await p.evaluate(() => tr('No outro telemóvel, abre a app em Mais › Família e partilha, toca em «Ler QR» e aponta ao QR que está mais abaixo.') + ' ' + tr('Ou envia o código por um canal privado. No outro telemóvel, cola-o na app em Mais › Família e partilha.')); ok('pt-BR: ecrã de quem convida', d === 'No outro celular, abra a app em Mais › Família e compartilhamento, toque em «Ler QR» e aponte para o QR que está mais abaixo. Ou envie o código por um canal privado. No outro celular, cole-o na app em Mais › Família e compartilhamento.', d); await fecha(p);
    },
  };
  for (const [k, f] of Object.entries(casos)) if (!quais.length || quais.includes(k)) { console.log('\n== ' + k); try { await f(); } catch (e) { ok(k + ': correu até ao fim', false, String(e && e.message || e).split('\n')[0]); } }
  fs.rmSync(TMP, { recursive: true, force: true }); await L.fim(b, s);
})();
