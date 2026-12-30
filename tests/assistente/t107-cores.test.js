'use strict';
/* 107: temas, cores com nome e animações (docs/107-CONTRATO.md, secção 3).
   Uso: node tests/assistente/t107-cores.test.js [ensaio,ensaio]   (APP=<pasta> corre contra outra versão)
   Os contrastes medem-se pelo que está pintado: as cores passam por um canvas, por isso contam as misturas e as transparências. */
const L = require('./desenho/lib.js'), { phone, seed, days, fs, path } = L;
let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 1500))); };
const only = (process.argv[2] || '').startsWith('http') ? '' : process.argv[2] || '';

const CORES = ['lavanda', 'ceu', 'menta', 'pessego', 'rosa', 'baunilha', 'estrelado'], CLAROS = CORES.slice(0, 6), TIPOS = ['feed', 'nappy', 'med', 'sleep', 'pump', 'tummy', 'temp'];
// os modos em que a app se pode ver: os sete temas de dia, e a noite, a noite funda e a madrugada por cima do primeiro e do último
const MODOS = [...CORES.map(c => [c, 'day']), ...['lavanda', 'estrelado'].flatMap(c => [[c, 'night'], [c, 'dim'], [c, 'dawn']])];
const poe = (p, [cor, m]) => p.evaluate(([cor, m]) => { const E = document.documentElement; E.dataset.cor = cor; E.dataset.theme = m === 'day' ? 'day' : 'night'; E.toggleAttribute('data-deep', m === 'dim'); E.toggleAttribute('data-dawn', m === 'dawn'); }, [cor, m]);
// a cor de cada nome, como fica pintada por cima de um fundo (outro nome)
const LE = (names, over) => { const s = document.createElement('i'); document.body.append(s); const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = (x, b) => { s.style.color = `var(${x})`; const c = getComputedStyle(s).color; cv.clearRect(0, 0, 1, 1); if (b) { cv.fillStyle = `rgb(${b.join()})`; cv.fillRect(0, 0, 1, 1); } cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }; const base = over && px(over), o = {}; for (const k of names) o[k] = px(k, base); s.remove(); return o; };
const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, R = (a, b) => { a = lum(a); b = lum(b); return Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 100) / 100; };

// as marcas das peças novas (registos.js e semana.js), cada uma contra o que tem mesmo por trás: [contraste, o quê]
// Não medido, de propósito: a cor do leite contra o vidro vazio (1,2 a 1,8). O nível só repete o número que está por cima, e uma linha com 3:1 riscava esse número.
const MARCAS = root => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = 'rgba(0,0,0,0)'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; }, over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const $1 = q => [...document.querySelector(root).querySelectorAll(q)].find(e => e.getClientRects().length), st = e => getComputedStyle(e), fundo = e => { const up = []; for (let x = e; x; x = x.parentElement) up.push(x); let b = [255, 255, 255, 1]; for (const x of up.reverse()) b = over(rgba(st(x).backgroundColor), b); return b; };
  const com = (e, prop, b) => { const c = rgba(st(e)[prop]); c[3] *= +st(e).opacity; return over(c, b); }, out = [], um = (nome, c, b) => { const x = lum(c), y = lum(b); out.push([Math.round((Math.max(x, y) + .05) / (Math.min(x, y) + .05) * 100) / 100, nome]); };
  let e = $1('.rgc .rga'); if (e) { const f = fundo(e.closest('.rgc')); um('volta dos segundos na folha', com(e, 'stroke', f), f); um('volta dos segundos na pista', com(e, 'stroke', f), com($1('.rgc .rgp'), 'stroke', f)); }
  e = $1('.rgs [aria-pressed=true]'); if (e) um('lado a contar', com(e, 'borderTopColor', fundo(e)), fundo(e));
  for (const q of ['.rgk', '.rgg', '.sm-k']) { const a = $1(q + ' [aria-pressed=true]'), z = $1(q + ' [aria-pressed=false]'); if (a && z && q !== '.sm-k') um('escolhido em ' + q + ' ao pé dos outros', fundo(a), fundo(z)); }
  e = $1('.rg .rgb.pri'); if (e) um('botão principal na folha', fundo(e), fundo(e.parentElement));
  e = $1('.btv svg'); if (e) { const f = fundo(e.parentElement), v = com(e.querySelector('rect[rx="36"]:not(clipPath *)'), 'fill', f), l = com(e.querySelector('.an-onda path'), 'fill', v), r = e.querySelector('path[stroke-width]');  for (const q of ['.btv input', '.btv label span']) { const c = $1(q); um('letra ' + q + ' no leite', com(c, 'color', l), l); um('letra ' + q + ' no vidro', com(c, 'color', v), v); } um('riscos no vidro', com(r, 'stroke', v), v); um('riscos no leite', com(r, 'stroke', l), l); }
  e = $1('.sm-g'); if (e) { const c = fundo(e), s = com($1('.sm-sleep rect').parentElement, 'fill', c); for (const d of ['.sm-d.full', '.sm-d:not(.full)']) if ($1(d)) um('sono em ' + d, s, com($1(d), 'fill', c)); for (const k of ['.sm-feed', '.sm-nappy']) { const m = $1(k); um(k + ' e o seu contorno', com(m, 'fill', c), com(m, 'stroke', c)); } }
  return out;
};
// ícones e barras à vista contra o que têm por trás: [contraste, o quê]
const DESENHO = () => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = 'rgba(0,0,0,0)'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; }, over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const fundo = e => { const up = []; for (let x = e; x; x = x.parentElement) up.push(x); let b = [255, 255, 255, 1]; for (const x of up.reverse()) b = over(rgba(getComputedStyle(x).backgroundColor), b); return b; }, low = []; let n = 0;
  const um = (e, cor, op, nome) => { const q = e.getBoundingClientRect(), s = getComputedStyle(e); if (!q.width || !q.height || s.visibility === 'hidden' || e.closest('button:disabled,.ok,summary~*')) return; n++; const b = fundo(e.parentElement), f = rgba(cor); f[3] *= op; const c = over(f, b), x = lum(c), y = lum(b), r = (Math.max(x, y) + .05) / (Math.min(x, y) + .05); if (r < 3) low.push([Math.round(r * 100) / 100, nome]); };
  for (const e of document.querySelectorAll('svg.i')) um(e, getComputedStyle(e).stroke, 1, 'ícone em ' + ((e.closest('button,li,.card') || e.parentElement).textContent.trim().slice(0, 30) || e.parentElement.className));
  for (const e of document.querySelectorAll('.bar24 i,.legend i:not([class]),.sumr .dot,.pill .dot')) { const s = getComputedStyle(e); um(e, s.backgroundColor, +s.opacity, (e.closest('.bar24') ? 'barra ' : 'marca ') + (e.className || e.parentElement.textContent)); }
  for (const e of document.querySelectorAll('.mrow .d,.tl .d,.quick .ico,.tipc .d')) um(e, getComputedStyle(e).backgroundColor, 1, 'círculo de ' + (e.closest('.mrow,.tl li,button') || e).textContent.trim().slice(0, 25));
  for (const e of document.querySelectorAll('.tht svg path:last-of-type')) um(e.closest('svg'), getComputedStyle(e).stroke, 1, 'arco do tema');
  for (const e of document.querySelectorAll('.tog input')) um(e, e.checked ? getComputedStyle(e).backgroundColor : getComputedStyle(e).borderTopColor, 1, 'interruptor');
  for (const e of document.querySelectorAll('[aria-pressed=true].on')) um(e, getComputedStyle(e).backgroundColor, 1, 'escolhido: ' + e.textContent.trim().slice(0, 20));
  return { n, low };
};

// ---------- cores soltas ----------
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi, FUN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*[\d.]/gi;
const NOME = /(?:color|background|fill|stroke|border(?:-\w+)*|outline|shadow)\s*[:=]\s*["'`]?[^;"'`}]*?(?<![-\w])(white|black|red|green|blue|yellow|orange|pink|purple|gr[ae]y|silver|brown|gold|navy|teal|crimson|beige|ivory|salmon|coral|lavender|indigo|violet|tomato|khaki)\b(?![-\w(])/gi;
// as únicas exceções, cada uma com a sua razão
const EXCECOES = [
  ['qr.js', /<rect width="100%" height="100%" fill="#fff"\/>|fill="#000"\/><\/svg>/g, 'o código QR é preto sobre branco em todos os temas, para a câmara o ler'],
  ['app.js', /\.trim\(\) \|\| '#f2f2f7'/g, 'theme-color da barra do navegador, se o CSS ainda não chegou']
];
const semNotas = s => s.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')), achados = s => [HEX, FUN, NOME].flatMap(r => [...s.matchAll(r)]).map(m => [s.slice(0, m.index).split('\n').length, m[0].slice(-60)]);
// o CSS sem os blocos de definições: regras que começam por :root e só têm nomes (--x)
function foraDasDefinicoes(css) { return semNotas(css).replace(/(?<=^|\})(\s*)((?::root(?:\[[^\]]+\])*|\.th-\w+)(?:,\.th-\w+)?)\{([^{}]*)\}/g, (m, sp, sel, corpo) => sp + sel + '{' + corpo.replace(/(?<=^|;|\{)(\s*)--[\w-]+:[^;]*/g, x => x.replace(/[^\n]/g, ' ')) + '}'); }

const T = {
  // T-107c1: nenhuma cor fora das definições de app.css
  async soltas() {
    const solto = foraDasDefinicoes(fs.readFileSync(path.join(L.APP, 'app.css'), 'utf8')), c = achados(solto);
    ok('T-107c1: app.css não tem cores fora das definições', !c.length, c);
    const js = []; for (const f of fs.readdirSync(L.APP).filter(f => /\.js$/.test(f) && !/^(jsqr|palavras)\.js$/.test(f))) { let s = fs.readFileSync(path.join(L.APP, f), 'utf8'); for (const [g, r] of EXCECOES) if (g === f) s = s.replace(r, ''); for (const [l, x] of achados(s)) js.push(`${f}:${l} ${x}`); }
    ok('T-107c1: nem o JavaScript', !js.length, js);
    const v = fs.readFileSync(path.join(L.APP, 'ver.html'), 'utf8').match(/<style>([\s\S]*)<\/style>/)[1].replace(/:root\{[^}]*\}/g, ''); ok('T-107c1: nem o resumo partilhado (ver.html)', !achados(v).length, achados(v));
    // o próprio detetor apanha cada forma de escrever uma cor
    const mau = ['a{color:#123456}', 'a{color:#abc}', 'a{background:rgba(1,2,3,.4)}', 'a{background:rgb(0 0 0 / .3)}', 'a{border:1px solid red}', 'a{--c:#fff}', 'a{color:hsl(10 20% 30%)}', '@media print{a{color:white}}', ':root .x{color:#fff}', ':root{color:#fff}'].filter(s => !achados(foraDasDefinicoes(s)).length), bom = [':root{--x:#fff}', ':root[data-cor=ceu]{--x:rgba(1,2,3,.4);--y:#000}', 'a{color:var(--red);white-space:nowrap}', 'a{color:color-mix(in srgb,var(--red) 20%,transparent)}'].filter(s => achados(foraDasDefinicoes(s)).length);
    ok('T-107c1: o detetor apanha as dez formas e não se engana nas certas', !mau.length && !bom.length, [mau, bom]);
  },
  // T-107c2: os nomes do contrato existem em todos os temas e modos, com o contraste que o seu uso pede
  async nomes({ b, url }) {
    const p = await phone(b, url), low = [], ver = async (modo, sobre, nomes, min) => { const f = await p.evaluate(`(${LE})(${JSON.stringify([sobre])})`), o = await p.evaluate(`(${LE})(${JSON.stringify(nomes)}, ${JSON.stringify(sobre)})`); for (const k of nomes) { const r = R(o[k], f[sobre]); if (r < min) low.push([modo.join(' '), k + ' sobre ' + sobre, r, min]); } }, tab = {};
    const TODOS = ['--tema', '--bg', '--tema-ink', '--tema-mute', '--action', '--arco', '--pista', '--on', '--on-sb', '--lua', '--lua-ink', '--lua-face', '--nuvem', '--estrela', '--pill', '--pill1', '--vidro', '--leite', '--tampa', '--leite-ink', ...TIPOS.flatMap(k => ['sf', 'sk', 'si', 'sb', 'sl'].map(x => `--${x}-${k}`))];
    for (const m of MODOS) {
      await poe(p, m); const falta = await p.evaluate(T => { const g = getComputedStyle(document.documentElement); return T.filter(k => !g.getPropertyValue(k).trim()); }, TODOS); if (falta.length) low.push([m.join(' '), 'por definir', falta]);
      for (const s of ['--card', '--bg', '--fill']) await ver(m, s, ['--ink', '--mute', '--action', '--red', ...(s === '--fill' ? [] : ['--feed', '--sleep', '--nappy', '--pump', '--med', '--temp', '--tummy', '--sym', '--note', '--amber'])], 4.5);
      await ver(m, '--btn', ['--ink'], 4.5); await ver(m, '--tema', ['--tema-ink', '--tema-mute'], 4.5); await ver(m, '--tema', ['--arco', '--action'], 3); await ver(m, '--pista', ['--arco'], 3);
      await ver(m, '--action', ['--on'], 4.5); await ver(m, '--redbg', ['--red'], 4.5); await ver(m, '--amberbg', ['--amber'], 4.5); await ver(m, '--infobg', ['--ink'], 4.5); await ver(m, '--lua', ['--lua-ink'], 3); await ver(m, '--vidro', ['--leite-ink'], 3); await ver(m, '--leite', ['--leite-ink'], 3); await ver(m, '--run-btn', ['--run-ink'], 4.5); await ver(m, '--btn', ['--mute'], 3);
      for (const k of TIPOS) {
        await ver(m, '--sf-' + k, ['--sk-' + k], 4.5); await ver(m, '--sf-' + k, ['--si-' + k, '--sb-' + k], 3); await ver(m, '--sb-' + k, ['--on-sb'], 4.5);
        // a letra em cima do botão claro e do botão escolhido desse cartão
        await p.evaluate(k => { const e = document.createElement('div'); e.style.cssText = `position:fixed;top:0;left:0;z-index:99;background:var(--sf-${k});color:var(--sk-${k})`; e.innerHTML = '<b style="background:var(--pill);color:var(--pill-ink)">um</b><b style="background:var(--pill1);color:var(--pill1-ink)">dois</b>'; e.id = 'pil'; document.body.append(e); }, k);
        for (const x of await L.contrast(p, '#pil')) if (x[0] < 4.5) low.push([m.join(' '), 'botão ' + x[1] + ' em ' + k, x[0], 4.5]); await p.evaluate(() => document.querySelector('#pil').remove());
      }
      tab[m.join(' ')] = await p.evaluate(`(${LE})(${JSON.stringify([...TIPOS.flatMap(k => ['--sf-' + k, '--sk-' + k, '--si-' + k, '--sb-' + k]), '--tema', '--bg'])})`);
    }
    ok(`T-107c2: os nomes de cor estão definidos nos ${MODOS.length} modos e passam no contraste`, !low.length, low);
    const S = o => JSON.stringify(Object.fromEntries(Object.entries(o).filter(([k]) => /^--s/.test(k)))); ok('T-107c3: refeição, fralda, medicação, sono e febre têm as mesmas cores nos seis temas de dia', CLAROS.every(c => S(tab[c + ' day']) === S(tab['lavanda day'])));
    ok('T-107c3: cada tema tem o seu fundo', new Set(CORES.map(c => tab[c + ' day']['--tema'].join())).size === 7); const cores = [...new Set([...fs.readFileSync(path.join(L.APP, 'app.css'), 'utf8').matchAll(/(?:^|[;{\s])(--[\w-]+):\s*(?:#|rgba?\(|color-mix)/g)].map(m => m[1]))].filter(k => !/^--(c|h|c2|c3)$/.test(k));
    for (const m of ['night', 'dim', 'dawn']) { const f = {}; for (const c of CORES) { await poe(p, [c, m]); f[c] = await p.evaluate(`(${LE})(${JSON.stringify(cores)})`); } const dif = CORES.flatMap(c => cores.filter(k => f[c][k].join() !== f.lavanda[k].join()).map(k => c + ' ' + k)); ok(`T-107c3: ${m} ganha sempre ao tema, nos ${cores.length} nomes`, cores.length > 60 && !dif.length, dif); }
    // um cartão da cor do fundo leva um contorno que se vê
    const perdidos = []; for (const c of CLAROS) { await poe(p, [c, 'day']); for (const k of TIPOS) { const f = tab[c + ' day'], d = Math.hypot(...[0, 1, 2].map(i => f['--sf-' + k][i] - f['--tema'][i])); if (d > 30) continue; const l = (await p.evaluate(`(${LE})(["--sl-${k}"], "--tema")`))['--sl-' + k]; if (R(l, f['--tema']) < 3 || R(l, f['--sf-' + k]) < 3) perdidos.push([c, k, Math.round(d), R(l, f['--tema']), R(l, f['--sf-' + k])]); } }
    ok('T-107c4: um cartão quase da cor do fundo (a refeição no Pêssego) tem um contorno de 3 para 1', !perdidos.length, perdidos);
    // de madrugada só vermelhos sobre preto: nenhum nome com verde ou azul a sobressair
    await poe(p, ['ceu', 'dawn']); const css = fs.readFileSync(path.join(L.APP, 'app.css'), 'utf8'), nomes = [...new Set([...css.matchAll(/(?:^|[;{\s])(--[\w-]+):\s*(?:#|rgba?\(|color-mix)/g)].map(m => m[1]))].filter(k => !/^--(c|h|c2|c3|fz-.*)$/.test(k)), dw = await p.evaluate(`(${LE})(${JSON.stringify(nomes)}, "--bg")`), frio = nomes.filter(k => { const [r, g, z] = dw[k]; return r + g + z > 0 && (g > r * .5 || z > r * .5) || lum(dw[k]) > .3; });
    ok(`T-107c5: de madrugada os ${nomes.length} nomes são vermelhos ou pretos`, nomes.length > 60 && !frio.length, frio.map(k => [k, dw[k]])); ok('sem erros na página', !p.errs.length, p.errs); await p.context().close();
  },
  // T-107c6: o que está mesmo desenhado: texto 4,5; ícones, barras e marcas dos gráficos 3
  async ecras({ b, url }) {
    const V = { Hoje: () => { document.body.classList.remove('open'); tab = 'home'; }, 'Hoje a mamar': () => { put({ id: 'mamarrrrrrrr', k: 'feed', m: 'breast', ts: Date.now() - 9e5, segs: [{ s: 'L', a: Date.now() - 9e5 }], end: null }); }, Dia: () => { recs.delete('mamarrrrrrrr'); cache = {}; tab = 'hist'; hsub = 'day'; }, Relógio: () => { hsub = 'clock'; }, Gráficos: () => { hsub = 'week'; }, Saúde: () => { tab = 'health'; sub = 'log'; }, Peso: () => { sub = 'growth'; }, Mais: () => { tab = 'more'; msub = ''; }, 'Mais, tudo': () => { msub = 'all'; }, 'Cores da app': () => A.cores(), Alimentar: () => A.q({ v: 'feed' }), Fralda: () => A.q({ v: 'nappy' }), 'Cor do cocó': () => editSheet({ id: 'x', k: 'nappy', ts: Date.now(), d: 1, col: 'yellow' }, true), Temperatura: () => A.q({ v: 'temp' }), 'Quem regista': () => A.who(), Perguntar: () => { openSheet(askSheetHtml()); askRun('quantas refeições hoje'); } };
    for (const [cor, m] of MODOS) {
      const p = await phone(b, url, { theme: m, set: { mods: { pump: true, stash: true, tummy: true, growth: true, appts: true, miles: true } } }), low = []; let txt = 0, des = 0; await seed(p, days(8, await p.evaluate(() => Date.now()))); await p.evaluate(c => { if (typeof thSet === 'function') thSet(c); else document.documentElement.dataset.cor = c; }, cor);
      for (const [k, f] of Object.entries(V)) {
        await p.evaluate(`{ const f = ${f}; f(); if (!document.body.classList.contains('open')) render(true); }`); await p.waitForTimeout(40);
        const l = await L.contrast(p), dis = await p.evaluate(() => [...document.querySelectorAll('button:disabled')].map(x => x.textContent.trim())); txt += l.length; for (const x of l) if (x[0] < 4.5 && !dis.includes(x[1])) low.push([k, ...x]);
        const g = await p.evaluate(`(${DESENHO})()`); des += g.n; for (const x of g.low) low.push([k, ...x]); if (k === 'Gráficos' || k === 'Peso') for (const x of await L.drawn(p)) if (x[1] === 'marca com pouco contraste') low.push([k, ...x]);
      }
      ok(`T-107c6 ${cor} ${m}: ${txt} textos e ${des} ícones e barras em 16 ecrãs com contraste`, !low.length && txt > 400 && des > 100, low.length ? low : [txt, des]); ok(`${cor} ${m}: sem erros`, !p.errs.length, p.errs); await p.context().close();
    }
  },
  // T-107c7: a escolha: na hora, sem recarregar, só deste telemóvel
  async escolha({ b, url }) {
    const p = await phone(b, url, { set: {} }); await seed(p, days(2, '2026-12-23T15:00:00')); await p.evaluate(() => { window.__fica = 1; tab = 'more'; msub = ''; render(true); });
    ok('T-107c7: sem escolha, o tema é Lavanda', await p.evaluate(() => document.documentElement.dataset.cor) === 'lavanda'); ok('T-107c7: Mais tem as Cores da app', !!await p.$('#view [data-a=cores]')); await p.click('#view [data-a=cores]'); await p.waitForTimeout(350);
    const FOTO = () => JSON.stringify([Object.keys(localStorage).filter(k => !/:cor$|caixa$/.test(k)).sort().map(k => k + localStorage.getItem(k)), [...recs.values()], typeof dirty === 'undefined' ? 0 : [...dirty]]), antes = await p.evaluate(FOTO), v = [];
    for (const c of CORES) { v.push(await p.evaluate(c => { document.querySelector(`#thbox [data-v=${c}]`).click(); const E = document.documentElement, B = document.querySelector(`#thbox [data-v=${c}]`); return [E.dataset.cor === c, getComputedStyle(E).getPropertyValue('--bg').trim(), B.getAttribute('aria-pressed') === 'true' && document.querySelectorAll('#thbox .thg [aria-pressed=true]').length === 1 && !!B.querySelector('.tht-ok'), localStorage.getItem('btp:cor') === JSON.stringify(c)]; }, c)); await p.waitForTimeout(60); }
    ok('T-107c7: cada toque muda a cor no mesmo instante, marca a escolhida (com um sinal, não só a cor) e guarda-a', v.every(x => x[0] && x[2] && x[3]) && new Set(v.map(x => x[1])).size === 7, v); await p.waitForTimeout(700); ok('T-107c7: sem recarregar a página', await p.evaluate(() => window.__fica) === 1); ok('T-107c7: a barra do navegador acompanha', await p.evaluate(() => document.querySelector('meta[name=theme-color]').content === getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()));
    // nunca nos registos, no que se envia, nem no que se copia
    const depois = await p.evaluate(FOTO); ok('T-107c8: escolher a cor não muda nenhum registo, nada por enviar, nem outra chave', antes === depois, depois.length - antes.length);
    const copia = await p.evaluate(async () => { const T = [], d = download, s = bkSeal; window.download = download = (n, t) => { T.push(String(t)); }; bkSeal = async (k, t) => { T.push(t); return s(k, t); }; try { A.export({ v: 'json' }); A.export({ v: 'csv' }); const k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']); await bkMake({ key: k, salt: 'x', it: 1 }).catch(e => T.push('')); } finally { download = d; bkSeal = s; } return T; }).catch(e => [String(e.message)]);
    ok('T-107c8: nem o ficheiro exportado nem a cópia de segurança levam a cor', copia.filter(x => x.length > 200).length >= 3 && !copia.some(x => /estrelado|"cor"|p:cor/.test(x)), copia.map(x => [x.length, x.slice(0, 60)]));
    const fonte = Object.fromEntries(['cloud.js', 'backup.js'].map(f => [f, fs.readFileSync(path.join(L.APP, f), 'utf8')])); ok('T-107c8: a sincronização e a cópia não conhecem a escolha', !Object.values(fonte).some(t => /p:cor|thNow|thSet|TH_KEY/.test(t)));
    // o leitor de ecrã e o teclado
    const foco = await p.evaluate(() => { const e = document.querySelector('#thbox [data-v=menta]'); e.focus(); e.click(); return [document.activeElement.dataset.v, document.querySelector('#thbox .thg').getAttribute('aria-label')]; }); ok('T-107c7: quem usa o teclado fica no botão em que tocou', foco[0] === 'menta' && !!foco[1], foco);
    // fechar e abrir; e outro bebé
    await p.reload(); await p.waitForFunction(() => typeof put === 'function'); ok('T-107c7: fica depois de fechar e abrir', await p.evaluate(() => document.documentElement.dataset.cor) === 'menta');
    await p.evaluate(() => { localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('btp:cur', '2'); localStorage.setItem('bt2:me', '"Mãe"'); }); await p.reload(); await p.waitForFunction(() => typeof put === 'function'); ok('T-107c7: mudar de bebé não a perde', await p.evaluate(() => [PROFILE, document.documentElement.dataset.cor].join()) === '2,menta'); await p.evaluate(() => { thSet('rosa'); localStorage.setItem('btp:cur', ''); }); await p.reload(); await p.waitForFunction(() => typeof put === 'function'); ok('T-107c7: e a do outro bebé é a mesma', await p.evaluate(() => document.documentElement.dataset.cor) === 'rosa');
    // outra janela do mesmo telemóvel
    const q = await p.context().newPage(); await q.goto(url); await q.waitForFunction(() => typeof thSet === 'function'); await q.evaluate(() => thSet('ceu')); await p.waitForTimeout(150); ok('T-107c7: a outra janela aberta acompanha', await p.evaluate(() => document.documentElement.dataset.cor) === 'ceu'); await q.close();
    for (const mau of ['"vermelho"', '{', 'null', '7', '"__proto__"']) { await p.evaluate(m => localStorage.setItem('btp:cor', m), mau); await p.reload(); await p.waitForFunction(() => typeof put === 'function'); const r = await p.evaluate(() => [document.documentElement.dataset.cor, thSet('nada'), thSet(null)]); if (r.join() !== 'lavanda,false,false') ok('T-107c7: uma escolha estragada (' + mau + ') volta a Lavanda', false, r); }
    ok('T-107c7: uma escolha estragada volta a Lavanda, sem erros', !p.errs.length, p.errs);
    const cheio = await p.evaluate(() => { const s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'btp:cor') throw new DOMException('cheio', 'QuotaExceededError'); return s.call(this, k, v); }; const r = [thSet('rosa'), thNow(), document.documentElement.dataset.cor]; applyTheme(); r.push(document.documentElement.dataset.cor); Storage.prototype.setItem = s; return r; }); ok('T-107c7: com o telemóvel cheio a cor vale enquanto a app está aberta', cheio.join() === 'true,rosa,rosa,rosa', cheio); await p.context().close();
    // quem só vê também escolhe; e não muda mais nada
    const w = await phone(b, url, {}); await w.evaluate(() => { LS.set('viewer', true); me = 'Visita'; LS.set('me', me); tab = 'more'; render(true); }); await w.click('#view [data-a=cores]'); await w.waitForTimeout(350); await w.click('#thbox [data-v=ceu]'); await w.click('#thbox [data-a=setnoite][data-v=night]'); const vw = await w.evaluate(() => [document.documentElement.dataset.cor, document.documentElement.dataset.theme, !!document.querySelector('#thbox [data-lc],#thbox [data-a=coresdawn]')]); ok('T-107c7: no modo Só ver também se escolhe', vw.join() === 'ceu,night,false', vw); await w.context().close();
  },
  // T-107c9: De noite é o ajuste que já existia: ninguém perde a sua escolha
  async noite({ b, url }) {
    for (const [guardado, at, tema] of [['auto', '2026-12-23T15:00:00', 'day'], ['auto', '2026-12-23T22:00:00', 'night'], ['auto', '2026-12-23T06:59:00', 'night'], ['auto', '2026-12-23T07:00:00', 'day'], ['auto', '2026-12-23T20:59:00', 'day'], ['auto', '2026-12-23T21:00:00', 'night'], ['night', '2026-12-23T15:00:00', 'night'], ['day', '2026-12-23T23:00:00', 'day'], [null, '2026-12-23T23:00:00', 'night']]) {
      const c = await b.newContext({ locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block', viewport: { width: 390, height: 844 } }), p = await c.newPage(); await p.clock.install({ time: new Date(at) }); await p.addInitScript(g => { if (localStorage.getItem('bt:me')) return; const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('hideInstall', true); if (g) s('theme', g); localStorage.setItem('btp:cor', '"ceu"'); }, guardado);
      // sem temas.js nem app.js: é assim que a página está no primeiro instante
      await c.route(/\/(app|temas)\.js/, r => r.abort()); await p.goto(url); const cedo = await p.evaluate(() => [document.documentElement.dataset.cor, document.documentElement.dataset.theme]);
      await c.unroute(/\/(app|temas)\.js/); await p.goto(url); await p.waitForFunction(() => typeof put === 'function'); const r = await p.evaluate(() => { const o = [document.documentElement.dataset.theme]; A.cores(); o.push(document.querySelector('#thbox [data-a=setnoite][aria-pressed=true]').dataset.v, localStorage.getItem('bt:theme')); return o; });
      ok(`T-107c9: ${guardado || 'sem escolha'} às ${at.slice(11, 16)}: ${tema}, no primeiro instante e depois, e a escolha fica`, cedo.join() === 'ceu,' + tema && r[0] === tema && r[1] === (guardado || 'auto') && r[2] === (guardado && JSON.stringify(guardado)), [cedo, r]);
      if (guardado === 'night') { const s = await p.evaluate(() => { const o = []; for (const v of ['day', 'auto', 'night']) { document.querySelector(`#thbox [data-a=setnoite][data-v=${v}]`).click(); o.push(document.documentElement.dataset.theme, LS.get('theme'), document.querySelectorAll('#thbox .on').length); } return o; }); ok('T-107c9: Nunca, Automático e Sempre mudam na hora', s.join() === 'day,day,1,day,auto,1,night,night,1', s); }
      await c.close();
    }
    { const p = await phone(b, url, { theme: 'dim' }); const a = await p.evaluate(async () => { const E = document.documentElement, o = [E.hasAttribute('data-deep')]; A.cores(); const i = document.querySelector('#thbox [data-lc=deep]'); i.click(); o.push(E.hasAttribute('data-deep'), LS.get('deep')); i.click(); o.push(E.hasAttribute('data-deep')); document.querySelector('#thbox [data-a=coresdawn]').click(); await new Promise(r => setTimeout(r, 50)); o.push(E.hasAttribute('data-dawn'), document.body.classList.contains('open'), !!document.querySelector('.dawnx')); return o; }); ok('T-107c9: «Ainda mais escuro» e o ecrã de madrugada abrem-se daqui', a.join() === 'true,false,false,true,true,false,true', a);
      await p.route(/\/(app|temas)\.js/, r => r.abort()); await p.goto(url); ok('T-107c9: a madrugada está posta desde o primeiro instante', await p.evaluate(() => document.documentElement.hasAttribute('data-dawn') && document.documentElement.hasAttribute('data-deep'))); await p.context().close(); }
    { // antes de se saber a cor, não se pinta nenhuma
      const c = await b.newContext({ serviceWorkers: 'block' }), p = await c.newPage(); await c.route(/\.js$/, r => r.abort()); await p.goto(url); const f = await p.evaluate(() => [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).backgroundColor]); ok('T-107c10: antes de se saber a cor escolhida não se pinta outra', f.every(x => x === 'rgba(0, 0, 0, 0)'), f); await c.close(); }
  },
  // T-107c10: com os ficheiros a chegar devagar, a primeira pintura já é com a cor e a noite deste telemóvel (sem clarão)
  async clarao({ b, url }) {
    const c = await b.newContext({ serviceWorkers: 'block' }), p = await c.newPage(); await c.route(/\.js$/, async r => { await new Promise(f => setTimeout(f, 400)); await r.continue(); });
    await p.addInitScript(() => { localStorage.setItem('bt:theme', '"night"'); localStorage.setItem('btp:cor', '"menta"'); new MutationObserver(() => { const E = document.documentElement; if (E && E.dataset.cor && !window.__cor) window.__cor = [performance.now(), E.dataset.cor, E.dataset.theme]; }).observe(document, { subtree: true, attributes: true, childList: true }); });
    await p.goto(url); await p.waitForTimeout(600); const r = await p.evaluate(() => [window.__cor, (performance.getEntriesByName('first-paint')[0] || {}).startTime]); ok('T-107c10: a primeira pintura só acontece depois de a cor e a noite estarem postas', r[0] && r[0][1] === 'menta' && r[0][2] === 'night' && r[1] >= r[0][0] - 20, r); await c.close();
  },
  // T-107c11: as animações: só transform e opacity, e param quando devem
  async animacoes({ b, url }) {
    const css = semNotas(fs.readFileSync(path.join(L.APP, 'app.css'), 'utf8')), N = ['an-nuvem', 'an-boia', 'an-pisca', 'an-z', 'an-onda'], K = N.map(k => (css.match(new RegExp(`@keyframes ${k}\\{((?:[^{}]*\\{[^{}]*\\})*)\\}`)) || [])[1] || ''), props = [...new Set(K.flatMap(k => [...k.matchAll(/[{;]\s*([\w-]+)\s*:/g)].map(m => m[1])))];
    ok('T-107c11: as cinco animações existem e só mudam transform e opacity', K.every(Boolean) && props.every(x => /^(transform|opacity)$/.test(x)), [K.map(k => k.length), props]);
    for (const motion of ['no-preference', 'reduce']) {
      const p = await phone(b, url, { motion }); await p.evaluate(N => { const d = document.createElement('div'); d.id = 'anis'; d.style.cssText = 'position:fixed;top:0;left:0;z-index:99'; d.innerHTML = N.map(k => `<i class="${k}" style="display:block;width:9px;height:9px"></i>`).join('') + '<i class="an-nivel"></i><button class="btn">b</button><div class="run">r</div>'; document.body.append(d); }, N);
      const ver = () => p.evaluate(N => { const g = s => getComputedStyle(document.querySelector('#anis ' + s)); return [N.filter(k => g('.' + k).animationName === k).length, g('.an-nivel').transitionProperty === 'transform' && g('.an-nivel').transitionDuration !== '0s', N.every(k => g('.' + k).pointerEvents === 'none'), document.getAnimations().filter(a => a.playState === 'running' && a.effect.target.closest('#anis')).length]; }, N);
      const parado = r => r[0] === 0 && !r[1] && r[3] === 0, n = await ver(); if (motion === 'reduce') { ok('T-107c12: com «reduzir movimento» estão paradas', parado(n), n); const t = await p.evaluate(() => [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => /reduced-motion/.test(r.conditionText || '')).some(r => /:active[^{]*\{[^}]*transform: none/.test(r.cssText))); ok('T-107c12: e os botões não encolhem', t); await p.context().close(); continue; }
      ok('T-107c11: de dia mexem-se, e nenhuma apanha um toque', n[0] === 5 && n[1] && n[2] && n[3] >= 5, n);
      await p.evaluate(() => document.documentElement.setAttribute('data-dawn', '')); let r = await ver(); ok('T-107c12: de madrugada param', parado(r), r); await p.evaluate(() => document.documentElement.removeAttribute('data-dawn'));
      const esconde = h => p.evaluate(h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, h);
      await esconde(true); r = await ver(); ok('T-107c12: com o ecrã escondido param', parado(r), r); await esconde(false); r = await ver(); ok('T-107c12: e voltam quando o ecrã volta', r[0] === 5, r);
      const enc = await p.evaluate(() => { const S = [...document.styleSheets].flatMap(s => [...s.cssRules]).filter(r => /button:active/.test(r.selectorText || '') && /scale/.test(r.cssText)); return S.length; }); ok('T-107c11: os botões encolhem ao toque', enc >= 1, enc); await p.context().close();
    }
    { // pouca bateria, quando o telemóvel o diz; e um telemóvel que não diz
      const p = await phone(b, url, { motion: 'no-preference' }); const tem = await p.evaluate(() => typeof navigator.getBattery); await p.addInitScript(() => { const B = new EventTarget(); B.level = .9; B.charging = false; window.__B = B; Object.defineProperty(Navigator.prototype, 'getBattery', { configurable: true, value: () => Promise.resolve(B) }); }); await p.reload(); await p.waitForFunction(() => typeof put === 'function');
      const r = await p.evaluate(() => { const o = [], q = () => o.push(document.documentElement.hasAttribute('data-quieto')); q(); __B.level = .15; __B.dispatchEvent(new Event('levelchange')); q(); __B.charging = true; __B.dispatchEvent(new Event('chargingchange')); q(); __B.charging = false; __B.level = .21; __B.dispatchEvent(new Event('levelchange')); q(); return o; }); ok('T-107c12: param com 20% de bateria ou menos, e não a carregar', r.join() === 'false,true,false,false', [tem, r]);
      await p.addInitScript(() => { delete Navigator.prototype.getBattery; }); await p.reload(); await p.waitForFunction(() => typeof put === 'function'); ok('T-107c12: sem essa informação mexem-se, sem erros', !await p.evaluate(() => document.documentElement.hasAttribute('data-quieto')) && !p.errs.length, p.errs);
      // um toque na cor responde logo, com as animações ligadas
      const t = await p.evaluate(() => { A.cores(); const t0 = performance.now(); document.querySelector('#thbox [data-v=ceu]').click(); return [document.documentElement.dataset.cor, document.getAnimations().some(a => /view-transition/.test(a.effect.pseudoElement || ''))]; }); ok('T-107c11: a cor muda no próprio toque, sem uma transição a prender o ecrã', t.join() === 'ceu,false', t); await p.context().close(); }
  },
  // T-107c14: as peças novas (folha dos cronómetros em cada tipo, biberão, faixa de Hoje, semana) em todas as cores e modos
  async poupa({ b, url }) { // o céu só existe no arco do dia, que desde a 109 cada um liga (LS 'arco') // T-107c15: o Hoje parado não pode repintar o céu a cada instante (gastava 28% de um processador; em passos, 4%)
    for (const dorme of [false, true]) { const p = await phone(b, url); await p.evaluate(() => LS.set('arco', true)); await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.evaluate(d => { recs.clear(); cache = {}; const t = Date.now(); recs.set('n1', { id: 'n1', k: 'sleep', type: 'nap', ts: t - 36e5, by: 'Mãe', u: 1, ...(d ? {} : { end: t - 18e5 }) }); cache = {}; tab = 'home'; render(true); }, dorme);
      const R = await p.evaluate(() => { const o = {}; for (const a of document.getAnimations()) { const e = a.effect, k = a.animationName, d = e.getTiming().duration; if (e.getTiming().iterations !== Infinity || !/^an-/.test(k) || o[k]) continue; a.pause(); let n = 0, u = ''; for (let t = 0; t < d; t += 1000 / 60) { a.currentTime = t + d * 4; const c = getComputedStyle(e.target), v = c.transform + c.opacity; if (v !== u) n++; u = v; } o[k] = Math.round(n / d * 1e4) / 10; } return o; });
      const nome = dorme ? 'a dormir' : 'acordado', K = Object.keys(R); ok(`T-107c15 Hoje ${nome}: o céu mexe (${K.join(', ')})`, K.includes('an-nuvem') && K.includes('an-boia'), R); ok(`T-107c15 Hoje ${nome}: cada desenho muda no máximo 10 vezes por segundo`, K.every(k => R[k] <= 10), R); await p.context().close(); }
    // T-107c16: ao sair e ao voltar ao Hoje, a cor da barra de cima e do microfone muda de uma vez; aos poucos, custava o triplo do trabalho e atrasava o toque seguinte
    const p = await phone(b, url); await p.emulateMedia({ reducedMotion: 'no-preference' }); await seed(p, days(3, '2026-12-23T15:00:00'));
    for (const [de, a] of [['home', 'health'], ['health', 'home'], ['home', 'hist']]) { const r = await p.evaluate(async ([de, a]) => { tab = de; render(true); await new Promise(r => setTimeout(r, 700)); tab = a; render(true); await new Promise(r => requestAnimationFrame(r)); return document.getAnimations().filter(x => /color|shadow/.test(x.transitionProperty || '')).map(x => x.transitionProperty + ' ' + (x.effect.target.id || x.effect.target.className || x.effect.target.tagName)); }, [de, a]); ok(`T-107c16 de ${de} para ${a}: nenhuma cor muda aos poucos`, !r.length, r); }
    await p.context().close(); },
  async pecas({ b, url }) {
    const todos = CORES.flatMap(c => [[c, 'day'], [c, 'night'], [c, 'dim'], [c, 'dawn']]);
    const p = await phone(b, url, { motion: 'reduce' }); await seed(p, days(9, '2026-12-23T15:00:00')); const low = {}, soma = {}, faltou = []; let mt = 0;
    const mede = async (nome, root, marcas) => { for (const m of todos) { await poe(p, m);
        // o tempo está por cima do círculo desenhado, que não é um fundo de CSS: põe-se o mesmo como fundo para a medida o ver
        await p.evaluate(() => { const w = document.querySelector('.rgw'), e = document.querySelector('.rgm'); if (w && e) { const f = getComputedStyle(w).fill; e.style.background = f === 'none' ? 'transparent' : f; } const l = document.querySelector('.btv label'), o = document.querySelector('.an-onda path'); if (l && o) l.style.background = getComputedStyle(o).fill; }); const t = await L.contrast(p, root), g = (await p.evaluate(`(${MARCAS})('${root}')`)).filter(x => !marcas || marcas.test(x[1])); if (t.length < 2) faltou.push([nome, ...m, t.length]); (soma[nome] = soma[nome] || [0, 0])[0] += t.length; soma[nome][1] += g.length; mt += g.length; for (const x of t) if (x[0] < 4.5) (low[nome] = low[nome] || []).push([...m, 'texto', x[0], x[1].slice(0, 24)]); for (const x of g) if (x[0] < (/^letra/.test(x[1]) ? 4.5 : 3)) (low[nome] = low[nome] || []).push([...m, 'marca', x[0], x[1]]); } await poe(p, ['lavanda', 'day']); };
    await p.evaluate(() => { const s = S(); if (s && s.mods) { s.mods.pump = true; s.mods.tummy = true; } });
    for (const k of ['breast', 'sleep', 'pump', 'tummy', '?', 'bottle']) {
      if (k !== 'bottle') { await p.evaluate(k => { closeSheet(); rgTimer(k); }, k); await p.waitForTimeout(120); if (await p.$('#sheet .rg')) await mede('começar ' + k, '#sheet'); else faltou.push(['começar ' + k]); }
      const r = await p.evaluate(k => { closeSheet(); const r = tmStart(k, { side: k === 'breast' || k === 'pump' ? 'L' : undefined, at: Date.now() - 12 * 6e4 }); if (r.ok) rgTimer(r.r.id); return [r.ok, r.why]; }, k); await p.waitForTimeout(120); if (r[0] && await p.$('#sheet .rg')) { await mede('a contar ' + k, '#sheet'); await p.evaluate(() => closeSheet()); } else { faltou.push(['a contar ' + k, r]); continue; }
      await p.evaluate(() => { const h = document.createElement('div'); h.id = 'fx'; h.innerHTML = rgStrip(Date.now()); document.body.prepend(h); }); await mede('faixa ' + k, '#fx', /^$/); await p.evaluate(() => { document.querySelector('#fx').remove(); });
    }
    await p.evaluate(() => rgBottle({ ml: 120 })); await p.waitForTimeout(120); await mede('biberão', '#sheet'); await p.evaluate(() => closeSheet());
    await p.evaluate(() => { tab = 'hist'; hsub = 'week'; render(); }); await p.waitForTimeout(250); if (!await p.$('.smw')) faltou.push(['semana']); else { await mede('semana', '.smw'); await p.click('.sm-k [data-v=sleep]'); await p.waitForTimeout(150); await mede('semana só com o sono', '.smw', /^sono/); }
    for (const k of Object.keys(soma)) ok(`T-107c14 ${k}: ${soma[k][0]} textos e ${soma[k][1]} marcas em ${todos.length} modos`, !low[k], low[k]); ok('T-107c14: todas as peças foram medidas', !faltou.length && Object.keys(soma).length >= 14 && mt > 300, [faltou, Object.keys(soma), mt]); ok('T-107c14: sem erros na página', !p.errs.length, p.errs); await p.context().close();
  },
  // T-107c13: o ecrã Cores da app cabe com letra grande e em 320 px, nas cinco línguas
  async cabe({ b, url }) {
    for (const [lang, w, font] of [['pt', 390, 100], ['pt', 320, 100], ['pt', 320, 200], ['pt-BR', 390, 200], ['en', 320, 200], ['es', 320, 200], ['fr', 320, 200], ['fr', 320, 100]]) {
      const p = await phone(b, url, { lang, w, font, theme: font === 200 ? 'night' : 'day' }); await seed(p, days(2, '2026-12-23T15:00:00')); await p.evaluate(() => A.cores()); await p.waitForTimeout(350); const f = await L.fits(p, '#sheet'), t = await p.evaluate(() => document.querySelector('#thbox').innerText);
      ok(`T-107c13 ${lang}, ${w} px, letra ${font}%: nada cortado nem pequeno`, !f.length, f); if (!/^pt/.test(lang)) ok(`T-107c13 ${lang}: traduzido`, !/Cada pessoa|De noite|Automático(?!s)|escurece|Pêssego|Assim/.test(lang === 'es' ? t.replace('Automático', '') : t), t); ok('sem erros na página', !p.errs.length, p.errs); await p.context().close();
    }
  }
};
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(); for (const k of Object.keys(T)) { if (only && !only.split(',').includes(k)) continue; try { await T[k]({ b, url: s.url }); } catch (e) { ok(k + ': o ensaio correu', false, String(e.message || e).split('\n')[0]); } }
  await b.close(); s.close(); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
