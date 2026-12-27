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
    ok('T-107c3: cada tema tem o seu fundo', new Set(CORES.map(c => tab[c + ' day']['--tema'].join())).size === 7); for (const m of ['night', 'dim', 'dawn']) ok(`T-107c3: ${m} ganha sempre ao tema`, JSON.stringify(tab['lavanda ' + m]) === JSON.stringify(tab['estrelado ' + m]));
    // um cartão da cor do fundo leva um contorno que se vê
    const perdidos = []; for (const c of CLAROS) { await poe(p, [c, 'day']); for (const k of TIPOS) { const f = tab[c + ' day'], d = Math.hypot(...[0, 1, 2].map(i => f['--sf-' + k][i] - f['--tema'][i])); if (d > 30) continue; const l = (await p.evaluate(`(${LE})(["--sl-${k}"], "--tema")`))['--sl-' + k]; if (R(l, f['--tema']) < 3 || R(l, f['--sf-' + k]) < 3) perdidos.push([c, k, Math.round(d), R(l, f['--tema']), R(l, f['--sf-' + k])]); } }
    ok('T-107c4: um cartão quase da cor do fundo (a refeição no Pêssego) tem um contorno de 3 para 1', !perdidos.length, perdidos);
    // de madrugada só vermelhos sobre preto: nenhum nome com verde ou azul a sobressair
    await poe(p, ['ceu', 'dawn']); const css = fs.readFileSync(path.join(L.APP, 'app.css'), 'utf8'), nomes = [...new Set([...css.matchAll(/(?:^|[;{\s])(--[\w-]+):\s*(?:#|rgba?\(|color-mix)/g)].map(m => m[1]))].filter(k => !/^--(c|h|c2|c3|fz-.*)$/.test(k)), dw = await p.evaluate(`(${LE})(${JSON.stringify(nomes)}, "--bg")`), frio = nomes.filter(k => { const [r, g, z] = dw[k]; return r + g + z > 0 && (g > r * .5 || z > r * .5) || lum(dw[k]) > .3; });
    ok(`T-107c5: de madrugada os ${nomes.length} nomes são vermelhos ou pretos`, nomes.length > 60 && !frio.length, frio.map(k => [k, dw[k]])); ok('sem erros na página', !p.errs.length, p.errs); await p.context().close();
  }
};
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(); for (const k of Object.keys(T)) { if (only && !only.split(',').includes(k)) continue; try { await T[k]({ b, url: s.url }); } catch (e) { ok(k + ': o ensaio correu', false, String(e.message || e).split('\n')[0]); } }
  await b.close(); s.close(); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
