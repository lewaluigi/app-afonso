'use strict';
/* T-108a · A barra do Android não tapa «Hoje», «Diário», «Bebé», nem o fim de nenhum ecrã ou folha. Pedido, ponto 1.
   Duas camadas: a app nova diz as margens (window.__margens); a app já instalada não diz nada, e a página defende-se sozinha.
   Só se prova aqui a página. O lado nativo (MainActivity) precisa de um Android.  Uso: node tests/assistente/t108-margens.test.js [cena,cena]   APP=<pasta> */
const L = require('./salvar2/lib-ecras.js'), { ok } = L, quais = (process.argv[2] || '').split(',').filter(Boolean);
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', AND = 'Mozilla/5.0 (Linux; Android 16; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36', CHR = AND.replace('; wv', '');
(async () => {
  const b = await L.chromium.launch(), s = await L.site(process.env.APP || 'web-beta');
  const tel = async o => { const p = await L.telemovel(b, s, { apk: true, ua: AND, ...o }); await L.enche(p, 12, 'Bia'); await p.evaluate(() => { closeSheet(); toastOff(); render(true); }); await p.waitForTimeout(400); return p; };
  const diz = (p, m) => p.evaluate(m => { window.__margens = m; window.dispatchEvent(new Event('margens')); }, m), fecha = p => p.context().close();
  // o que fica por baixo da barra: qualquer coisa em que se toca, nos ecrãs (até ao fim) e nas folhas (até ao fim)
  const tapado = (p, M, menu) => p.evaluate(async ([M, menu]) => {
    const mau = [], W = innerWidth, H = innerHeight, S = 'button,input,select,textarea,a[href]', pausa = () => new Promise(k => requestAnimationFrame(() => requestAnimationFrame(k)));
    const ve = (onde, raiz) => { for (const e of raiz.querySelectorAll(S)) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || !e.checkVisibility() || getComputedStyle(e).visibility === 'hidden' || e.closest('[hidden]') || r.top >= H) continue; if (r.bottom > H - M.b + .5 || r.left < M.l - .5 || r.right > W - M.r + .5 && r.left < W) { if (!e.closest('.scroll,.hscroll,.chips,.tabs,.seg,.strip') || r.bottom > H - M.b + .5) mau.push([onde, (e.textContent || e.name || e.id || e.className).trim().slice(0, 24), Math.round(r.left), Math.round(r.right), Math.round(r.bottom)]); } } };
    if (menu) return ve('menu', document.querySelector('#nav')), mau;
    for (const [t, m] of [['home'], ['hist'], ['health'], ['chart'], ...['', 'all', 'family', 'baby', 'phone', 'remind', 'data', 'help'].map(m => ['more', m])]) { tab = t; sub = ''; msub = m || ''; render(true); scrollTo(0, 1e6); await pausa(); await pausa(); const n = document.querySelector('#nav').getBoundingClientRect(); ve('menu em ' + t, document.querySelector('#nav')); const L = [...document.querySelectorAll('#view ' + S.split(',').join(',#view '))].filter(e => e.offsetParent && e.checkVisibility() && e.getBoundingClientRect().height), u = L.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom)[0]; if (u && u.getBoundingClientRect().bottom > n.top + .5 && n.height) mau.push(['fim de ' + t + '/' + (m || ''), u.textContent.trim().slice(0, 20), u.getBoundingClientRect().bottom, n.top]); }
    const F = { biberao: () => A.add({ v: 'bottle' }), quem: () => A.who(), resumo: () => A.summary({ v: 'day' }), convite: () => typeof paInv === 'function' && paInv(), soVer: () => A.viewer() };
    for (const k in F) { try { closeSheet(); F[k](); } catch (e) { continue; } if (!document.body.classList.contains('open')) continue; await new Promise(k => setTimeout(k, 450)); const f = document.querySelector('#sheet'); f.scrollTop = 1e6; await pausa(); const r = f.getBoundingClientRect(); ve('folha ' + k, f); if (r.top < M.t - .5) mau.push(['folha ' + k + ' em cima', r.top]); } closeSheet(); tab = 'home'; render(true); return mau;
  }, [M, menu]);
  const casos = {
    async instalada() { // a app que já está no telemóvel: não diz nada, e a barra dos três botões tem 48 px
      for (const o of [{ larg: 390 }, { larg: 320, h: 640 }, { larg: 390, zoom: 200 }, { larg: 390, tema: 'madrugada' }]) { const p = await tel(o), m = await tapado(p, { t: 0, r: 0, b: 48, l: 0 }); ok(`APK sem margens, ${JSON.stringify(o)}: nada debaixo da barra`, !m.length, m.slice(0, 6)); await fecha(p); }
      const p = await tel({ larg: 844, h: 390 }), m = await tapado(p, { t: 0, r: 48, b: 24, l: 48 }); ok('deitado: nada debaixo da barra, nem dos lados', !m.length, m.slice(0, 6)); const g = await p.evaluate(() => ['t', 'r', 'b', 'l'].map(k => document.documentElement.style.getPropertyValue('--mg-' + k)).join()); ok('deitado: guarda lugar dos dois lados, para os três botões', g === '0px,48px,24px,48px', g); await fecha(p);
      const q = await tel({ larg: 390 }); await q.evaluate(() => toast('Guardado')); const t = await q.evaluate(() => new Promise(k => setTimeout(() => k(document.querySelector('#toast').getBoundingClientRect().bottom), 400))); ok('a mensagem fica por cima do menu e da barra', t <= 844 - 48, t); await fecha(q);
    },
    async teclado() { // com o teclado aberto, a página encolhe: não sobra um vazio
      const p = await tel({ larg: 390 }), v = () => p.evaluate(() => ['t', 'r', 'b', 'l'].map(k => document.documentElement.style.getPropertyValue('--mg-' + k)).join()); ok('sem teclado: 48 em baixo', await v() === '0px,0px,48px,0px', await v());
      await p.evaluate(() => { Object.defineProperty(window, 'innerHeight', { get: () => 520, configurable: true }); dispatchEvent(new Event('resize')); }); ok('com teclado: zero', await v() === '0px,0px,0px,0px', await v()); await p.evaluate(() => { delete window.innerHeight; Object.defineProperty(window, 'innerHeight', { get: () => 844, configurable: true }); dispatchEvent(new Event('resize')); }); ok('fechado: volta', await v() === '0px,0px,48px,0px', await v()); await fecha(p);
    },
    async nova() { // a app da 108 diz as margens certas: valem essas
      const p = await tel({ larg: 390 }), v = () => p.evaluate(() => ['t', 'r', 'b', 'l'].map(k => document.documentElement.style.getPropertyValue('--mg-' + k)).join());
      for (const M of [{ t: 24, r: 0, b: 24, l: 0 }, { t: 40, r: 0, b: 48, l: 0 }, { t: 0, r: 48, b: 0, l: 30 }]) { await diz(p, M); await p.waitForTimeout(150); ok(`a app diz ${JSON.stringify(M)}: vale isso`, await v() === `${M.t}px,${M.r}px,${M.b}px,${M.l}px`, await v()); const m = await tapado(p, M); ok('e nada fica tapado', !m.length, m.slice(0, 6)); }
      await diz(p, { t: 0, r: 0, b: 0, l: 0 }); ok('diz zero (Android 14, ou teclado aberto): zero, sem adivinhar', await v() === '0px,0px,0px,0px', await v()); await diz(p, { t: 'x', r: -5, b: 9999, l: null }); ok('valores sem sentido não contam', await v() === '0px,0px,0px,0px', await v());
      await p.evaluate(() => { window.__margens = { t: 0, r: 0, b: 31, l: 0 }; dispatchEvent(new Event('resize')); }); ok('ao rodar, vale o que a app disse por último', await v() === '0px,0px,31px,0px', await v()); await fecha(p);
    },
    async outros() { // browser, iPhone, app instalada pelo browser: nada muda
      for (const [n, o] of [['Chrome Android', { apk: false, ua: CHR }], ['iPhone', { apk: false, ua: IPHONE }]]) { const p = await tel(o), r = await p.evaluate(() => { const c = getComputedStyle(document.body), n = document.querySelector('#nav').getBoundingClientRect(); return [c.marginLeft, c.marginRight, innerHeight - n.bottom, getComputedStyle(document.documentElement).getPropertyValue('--mg-b') || '0px']; }); ok(`${n}: sem margens inventadas`, r.join() === '0px,0px,0,0px', r); await fecha(p); }
      const css = require('fs').readFileSync(require('path').join(L.RAIZ, process.env.APP || 'web-beta', 'app.css'), 'utf8').replace(/:root\{--env-b[^}]*\}/, ''); ok('todas as margens de cima e de baixo passam pelo mesmo sítio', !/env\(safe-area-inset-(top|bottom)/.test(css), (css.match(/.{60}env\(safe-area-inset-(top|bottom).{10}/g) || []).slice(0, 3));
    }
  };
  for (const k of Object.keys(casos)) if (!quais.length || quais.includes(k)) { console.log('— ' + k); try { await casos[k](); } catch (e) { ok(k + ': a cena chega ao fim', false, e.message.slice(0, 400)); } } await L.fim(b, s);
})();
