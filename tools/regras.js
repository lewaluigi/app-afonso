'use strict';
/* Regras do código que se verificam sem abrir a app (menos de 5 segundos):
     versao      APP_VER igual à versão do sw.js, com novidades escritas; se a app mudou, a versão subiu; web/ igual a web-beta/ no live
     ficheiros   tudo o que o index.html carrega existe e está na lista do sw.js
     sintaxe     cada ficheiro lê-se sem erro, e nenhum nome é declarado em dois ficheiros da página
     html        nenhum dado escrito pela família entra em HTML sem esc()
     tokens      cores, tamanhos de letra, cantos e espaços só com as variáveis de app.css
     textos      cada frase mostrada tem tradução em lang.js; sem travessões duplos
     endereco    o endereço da app (APK, workflows, pastas do site) é sempre o mesmo: os registos estão presos a ele
     mapa        cada parte da verificação está explicada em docs/MAPA-DE-TESTES.md; o guião diz a versão certa
   Uso: node tools/regras.js [--raiz pasta] [--so html,tokens] [--base commit]
   Cada falha diz o ficheiro, a linha e o que fazer. As exceções estão em tools/regras-excecoes.json, cada uma com a sua razão. */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const R = path.resolve(arg('--raiz', path.join(__dirname, '..'))), W = path.join(R, 'web-beta'), so = arg('--so') ? arg('--so').split(',') : null;
const rd = f => fs.readFileSync(path.join(R, f), 'utf8'), EX = JSON.parse(rd('tools/regras-excecoes.json')), bad = [], used = new Set(); let checks = 0;
const fail = (rule, where, what) => bad.push({ rule, where, what });
// an exception is the rule, the file and a piece of the line; each one has its reason, and one that no longer matches is a failure
const okEx = (rule, file, text) => { const i = EX.findIndex(e => e.regra === rule && e.ficheiro === file && text.includes(e.texto)); if (i >= 0) used.add(i); return i >= 0; };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]).sort();
const JS = fs.readdirSync(W).filter(f => f.endsWith('.js')).sort(), verOf = t => +(/APP_VER = '?(\d+)/.exec(t) || [])[1];
const lineOf = (s, i) => s.slice(0, i).split('\n').length;

/* A small reader of JavaScript: gives the strings, and the template literals with their pieces, wherever they are nested */
function lex(s) {
  const strs = [], tpls = []; let i = 0;
  const code = end => { // reads code until the closing brace of a ${ }, or the end of the file
    let depth = 0, prev = '';
    while (i < s.length) {
      const c = s[i], d = s[i + 1];
      if (c === '/' && d === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
      if (c === '/' && d === '*') { i = s.indexOf('*/', i) + 2; continue; }
      if (c === '"' || c === "'") { const a = i++; let v = ''; while (s[i] !== c) { if (s[i] === '\\') { v += s[i + 1] === 'n' ? '\n' : s[i + 1]; i += 2; } else v += s[i++]; } i++; strs.push({ i: a, v }); prev = 'x'; continue; }
      if (c === '`') { tpl(); prev = 'x'; continue; }
      if (c === '/' && !(/[\w)\]$]/.test(prev) && !/\b(?:return|typeof|case|in|of|else|do)$/.test(s.slice(Math.max(0, i - 12), i).trimEnd()))) { i++; let cls = false; while (i < s.length && (cls || s[i] !== '/')) { if (s[i] === '\\') i++; else if (s[i] === '[') cls = true; else if (s[i] === ']') cls = false; i++; } i++; while (/[a-z]/.test(s[i])) i++; prev = 'x'; continue; }
      if (c === '{') depth++; if (c === '}') { if (end && !depth) return; depth--; }
      if (!/\s/.test(c)) prev = c; i++;
    }
  };
  const tpl = () => { const a = i++, T = { i: a, parts: [], ex: [] }; let v = ''; while (s[i] !== '`') { if (s[i] === '\\') { v += s[i + 1]; i += 2; } else if (s[i] === '$' && s[i + 1] === '{') { T.parts.push(v); v = ''; i += 2; const b = i; code(true); T.ex.push({ i: b, v: s.slice(b, i) }); i++; } else v += s[i++]; } i++; T.parts.push(v); tpls.push(T); };
  code(false); return { strs, tpls };
}
const LEX = {}; const lx = f => LEX[f] || (LEX[f] = lex(fs.readFileSync(path.join(W, f), 'utf8')));

const RULES = {
  sintaxe() { // a name declared twice, in one file or in two of the same page, leaves the whole file out and the app does not open
    const vm = require('vm'), seen = new Map();
    for (const f of JS) { checks++; try { new vm.Script(fs.readFileSync(path.join(W, f), 'utf8'), { filename: f }); } catch (e) { fail('sintaxe', 'web-beta/' + (e.stack || '').split('\n')[0], e.message); } }
    // one function may be in two files when its text is the same in both (halfUp: either file may be the old one)
    const corpo = (n, f) => (new RegExp('^(?:async )?function ' + n.replace(/\$/g, '\\$') + '\\([\\s\\S]*?\\n\\}\\n', 'm').exec(fs.readFileSync(path.join(W, f), 'utf8')) || [f])[0], igual = (n, a, b) => corpo(n, a) === corpo(n, b);
    for (const [, f] of rd('web-beta/index.html').matchAll(/<script src="([^"?]+)/g)) if (fs.existsSync(path.join(W, f))) for (const m of fs.readFileSync(path.join(W, f), 'utf8').matchAll(/^(?:const|let|class|(?:async )?function\*?) +([\w$]+)/gm)) { checks++; if (seen.has(m[1]) && seen.get(m[1]) !== f && !igual(m[1], f, seen.get(m[1]))) fail('sintaxe', 'web-beta/' + f, `«${m[1]}» já está declarado em ${seen.get(m[1])}`); seen.set(m[1], f); }
  },
  versao() {
    const v = verOf(rd('web-beta/extras.js')), sw = rd('web-beta/sw.js'), vs = +(/const V = [^\n]*?(\d+)'/.exec(sw) || [])[1]; checks++;
    if (!v) return fail('versao', 'web-beta/extras.js', 'não encontro APP_VER');
    if (vs !== v) fail('versao', 'web-beta/sw.js', `a versão do sw.js é ${vs} e APP_VER é ${v}: têm de ser iguais, senão os telemóveis não atualizam`);
    if (!new RegExp(`^\\s*\\[${v}, \\[`, 'm').test(rd('web-beta/extras.js'))) fail('versao', 'web-beta/extras.js', `a versão ${v} não tem novidades escritas`);
    const g = d => Object.fromEntries(walk(path.join(R, d)).map(f => [path.relative(path.join(R, d), f), fs.readFileSync(f)]));
    if (fs.existsSync(path.join(R, 'web/extras.js'))) { const vw = verOf(rd('web/extras.js')); checks++; if (vw > v) fail('versao', 'web/', `o live (${vw}) está à frente da versão de testes (${v})`);
      if (vw === v) { const a = g('web'), b = g('web-beta'), D = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(f => !a[f] || !b[f] || !a[f].equals(b[f])); if (D.length) fail('versao', 'web/', `mesma versão (${v}) mas ficheiros diferentes de web-beta/: ${D.slice(0, 6).join(', ')}. Se a app mudou, sobe a versão; se é para publicar, copia web-beta/ para web/`); } }
    // the app changed since the last publication (the base commit): the version must be higher
    const git = (...a) => cp.spawnSync('git', ['-C', R, ...a], { encoding: 'utf8', maxBuffer: 1e8 }), base = arg('--base', process.env.REGRAS_BASE || 'origin/main'), old = git('show', `${base}:web-beta/extras.js`);
    if (old.status) console.log(`  versao: sem o commit de base (${base}); a subida da versão só foi vista contra web/`);
    else { checks++; const ch = git('diff', '--name-only', base, '--', 'web-beta').stdout.trim().split('\n').filter(Boolean); if (ch.length && verOf(old.stdout) >= v) fail('versao', 'web-beta/', `a app mudou desde ${base} (${ch.slice(0, 5).join(', ')}) e a versão continua ${v}: sobe APP_VER, a versão do sw.js e escreve as novidades`); }
  },
  ficheiros() {
    const h = rd('web-beta/index.html'), sw = rd('web-beta/sw.js'), L = [...h.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|png|svg|webmanifest))"/g)].map(m => m[1].replace(/^\.\//, ''));
    for (const f of new Set(L)) { checks++; if (!fs.existsSync(path.join(W, f))) fail('ficheiros', 'web-beta/index.html', `${f} não existe`); if (/\.(js|css)$/.test(f) && !sw.includes(f)) fail('ficheiros', 'web-beta/sw.js', `${f} é usado pelo index.html e não está na lista do sw.js: sem rede a app não abria`); }
    for (const f of JS) { checks++; if (!L.includes(f) && !['sw.js', 'ver.js'].includes(f)) fail('ficheiros', 'web-beta/' + f, 'não é carregado pelo index.html'); }
  },
  html() {
    // fields that hold what a person wrote (or that came from another phone, a file or the recogniser)
    const DATA = /(?:\.|\b)(?:name|note|text|food|brand|by|title|place|doctor|dose|email|reason|msg|message|label|heard|raw|obs|lbl|q)\b(?!\s*(?:\(|=(?!=))|\s*\?\.?\s*['"`])/, SAFE = /^(?:esc|escA|nameHtml|encodeURIComponent|Number|Math\.\w+|ic|hm|dur|dmy|r1|dc|p2)\(/;
    // nameHtml() is trusted below because it escapes by itself: that is checked here
    checks++; if (!/const nameHtml = n =>[^\n]*'<span data-notr>' \+ esc\(n\) \+ '<\/span>' : esc\(tr\(n\)\);/.test(fs.readFileSync(path.join(W, 'app.js'), 'utf8'))) fail('html', 'web-beta/app.js', 'nameHtml() deixou de usar esc()');
    for (const f of JS) for (const T of lx(f).tpls) {
      if (!/<[a-z/!]/i.test(T.parts.join(''))) continue;
      for (const e of T.ex) {
        const v = e.v.replace(/\b(?:esc|nameHtml)\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\)/g, '0').replace(/`[^`]*`/g, '').replace(/'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g, "''").trim(); checks++;
        // a test ("x.note ? … : …", "x.note && …") does not write it
        const w = v.replace(/([{,]\s*)\w+\s*:/g, '$1').replace(/(?:!|\b)[\w$.[\]()]*\s*(?:===?|!==?|>=?|<=?)\s*[\w$.'"\-]+/g, '0').replace(/[!\w$.[\]]+(?:\([^()]*\))?\s*(?=\?(?![.?])|&&)/g, '');
        if (SAFE.test(v) || !DATA.test(w)) continue;
        const src = fs.readFileSync(path.join(W, f), 'utf8'), n = lineOf(src, e.i), txt = '${' + e.v + '}'; if (okEx('html', f, txt)) continue;
        fail('html', `web-beta/${f}:${n}`, `${txt.slice(0, 140)} entra em HTML sem esc()`);
      }
    }
  },
  tokens() {
    const s = rd('web-beta/app.css').replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')), i = s.search(/\*\{box-sizing/) , L = s.split('\n'), from = lineOf(s, i);
    L.forEach((l, k) => { if (k + 1 < from || /^\s*--/.test(l) || /^@font-face/.test(l)) return; checks++;
      for (const m of l.matchAll(/([\w-]+):([^;{}]+)(?=[;}]|$)/g)) { const [, p, v0] = m; if (p.startsWith('--')) continue; const v = v0.replace(/var\([^()]*(?:\([^()]*\))?[^()]*\)/g, 'V'), at = `web-beta/app.css:${k + 1}`, full = `${p}:${v0}`;
        const say = w => { if (!okEx('tokens', 'app.css', full)) fail('tokens', at, `${full.slice(0, 110)}: ${w}`); };
        if (/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(v)) say('cor escrita à mão, usa uma variável do topo do ficheiro');
        else if (p === 'font-size' && /\d*\.?\d+(?:rem|px)/.test(v) || p === 'font' && /\d*\.?\d+(?:rem|px)/.test(v)) say('tamanho de letra fora de --t-*');
        else if (/^border(?:-\w+)*-radius$/.test(p) && /[\d.]+(?:rem|px)/.test(v)) say('canto fora de --r-*');
        else if (/^(?:padding|margin|gap|row-gap|column-gap)(?:-\w+)*$/.test(p) && /(?<![\w.])-?\d*\.?\d+(?:rem|px)/.test(v.replace(/\b1px\b/g, ''))) say('espaço fora de --s*'); } });
  },
  textos() {
    const rows = new Set(require('vm').runInNewContext(rd('web-beta/lang.js').split('\nfor (const [pt')[0] + '\n;TR', {}).map(r => r[0]));
    const pt = x => /[a-zà-ú]{3}/i.test(x);
    for (const f of JS) { if (/^(lang|kb.*|ver|sw|nlu|ledger|falado|vozfix|frases|npal)\.js$/.test(f)) continue; const s = fs.readFileSync(path.join(W, f), 'utf8');
      for (const { i, v } of lx(f).strs) { const b = s.slice(Math.max(0, i - 8), i); if (!/(?:\btr|\btx|\btoast)\($/.test(b)) continue; checks++; if (!pt(v) || rows.has(v) || rows.has(v + '{a}') || rows.has(v.replace(/\.$/, '')) || okEx('textos', f, v)) continue; fail('textos', `web-beta/${f}:${lineOf(s, i)}`, `«${v.slice(0, 100)}» não tem linha em lang.js`); }
    }
    for (const f of [...JS.filter(f => !/^kb-|^sw|^lang/.test(f))]) { const s = fs.readFileSync(path.join(W, f), 'utf8'); for (const { i, v } of [...lx(f).strs, ...lx(f).tpls.map(t => ({ i: t.i, v: t.parts.join('') }))]) if (/[\wà-ú)] ?— ?[\wà-ú]|[a-zà-ú] -- [a-zà-ú]/i.test(v) && !okEx('textos', f, v)) fail('textos', `web-beta/${f}:${lineOf(s, i)}`, `travessão duplo em «${v.slice(0, 90)}»`); }
  },
  endereco() { // docs/ARQUITETURA.md, «O endereço não muda». The workflows build the address from the name of the repository: it is worked out here as GitHub does
    const SITE = 'https://lewaluigi.github.io/app-afonso/', W0 = '.github/workflows/', por = 'os registos dos telemóveis estão presos ao endereço antigo (docs/ARQUITETURA.md)';
    const git = cp.spawnSync('git', ['-C', R, 'remote', 'get-url', 'origin'], { encoding: 'utf8' }).stdout || '', repo = arg('--repo', process.env.GITHUB_REPOSITORY || (/([^/:]+\/[^/]+?)(?:\.git)?\s*$/.exec(git) || [])[1] || 'lewaluigi/app-afonso'), [dono, nome] = repo.split('/');
    const real = v => v.trim().replace(/^(['"])(.*)\1$/, '$2').replace(/\$\{\{\s*github\.repository_owner\s*\}\}/g, dono).replace(/\$\{\{\s*github\.event\.repository\.name\s*\}\}/g, nome).replace(/\$\{\{\s*github\.repository\s*\}\}/g, repo);
    checks++; if (repo !== 'lewaluigi/app-afonso') fail('endereco', 'GitHub', `o repositório chama-se «${repo}» e tem de se chamar «lewaluigi/app-afonso»: ${por}`);
    for (const [f, quer, sufixo] of [[W0 + 'apk.yml', SITE], ['docs/live/apk.yml', SITE], [W0 + 'aab-play.yml', SITE], [W0 + 'apk-beta.yml', SITE + 'beta/', 1]]) {
      const t = rd(f), U = [...t.matchAll(/^\s*(?:export\s+)?["']?APP_URL["']?\s*[:=]\s*(.+)$/gm)], L = lineOf(t, U[0] ? U[0].index : 0); checks += 4;
      if (U.length !== 1 || /APP_URL=/.test(t)) fail('endereco', f, `APP_URL tem de ser dito uma só vez (está ${U.length})`); else if (real(U[0][1]) !== quer) fail('endereco', `${f}:${L}`, `o APK passava a abrir «${real(U[0][1])}» em vez de «${quer}»: ${por}`);
      const S = [...t.matchAll(/"server"\s*:\s*(\{[^}]*\}?[^}\n]*\})/g)].map(m => m[1].replace(/\s/g, '')); if (S.length !== 1 || S[0] !== '{"url":"${APP_URL}","androidScheme":"https"}') fail('endereco', f, `o "server" do APK tem de ser só { "url": "\${APP_URL}", "androidScheme": "https" }: ${por}`);
      const id = [...t.matchAll(/"appId"\s*:\s*"([^"]*)"/g)].map(m => m[1]); if (id.length !== 1 || id[0] !== 'pt.afonso.tracker') fail('endereco', f, 'o "appId" tem de ser «pt.afonso.tracker»: com outro, o Android instala uma segunda app, vazia');
      const sf = [...t.matchAll(/applicationIdSuffix\s+"([^"]*)"/g)].map(m => m[1]); if (sufixo ? sf.length !== 1 || sf[0] !== '.beta' : sf.length) fail('endereco', f, `o applicationIdSuffix é «${sf.join(', ') || 'nenhum'}»: ${sufixo ? 'nos testes tem de ser «.beta»' : 'o live não tem'}`); }
    for (const [f, q] of [[W0 + 'apk-beta.yml', 'testes'], ['docs/live/apk.yml', 'live']]) { checks++; if (!new RegExp(`^\\s*sh \\S*tools/ver-endereco-apk\\.sh" "\\$APK" ${q}\\s*$`, 'm').test(rd(f))) fail('endereco', f, `falta ver o endereço no APK pronto (sh tools/ver-endereco-apk.sh "$APK" ${q})`); }
    checks++; for (const x of ['live) quer=' + SITE + ' ;;', 'testes) quer=' + SITE + 'beta/ ;;']) if (!rd('tools/ver-endereco-apk.sh').includes(x)) fail('endereco', 'tools/ver-endereco-apk.sh', `o endereço esperado mudou (falta «${x}»): ${por}`);
    const pg = rd(W0 + 'pages.yml'); checks++; for (const x of ['mkdir site && cp -r web/. site/\n', 'mkdir site/beta && cp -r "$([ -d web-beta ] && echo web-beta || echo web)"/. site/beta/\n', 'path: site\n']) if (!pg.includes(x)) fail('endereco', W0 + 'pages.yml', `o live fica na raiz do site e os testes em beta/ (falta «${x.trim()}»): ${por}`);
    for (const f of fs.readdirSync(path.join(R, W0))) { checks++; const t = real(rd(W0 + f)); for (const m of t.matchAll(/https?:\/\/[^\s"'`\/]*\.github\.io[^\s"'`]*/g)) if (!m[0].startsWith(SITE)) fail('endereco', `${W0 + f}:${lineOf(t, m.index)}`, `«${m[0]}» não é o endereço da app: ${por}`); if (/\bcname\b/i.test(t)) fail('endereco', W0 + f, `um domínio próprio muda o endereço: ${por}`); }
    for (const d of ['', 'web/', 'web-beta/']) { checks++; if (fs.existsSync(path.join(R, d + 'CNAME'))) fail('endereco', d + 'CNAME', `um domínio próprio muda o endereço: ${por}`); }
    for (const d of ['web/', 'web-beta/']) if (fs.existsSync(path.join(R, d + 'manifest.webmanifest'))) { checks++; const m = JSON.parse(rd(d + 'manifest.webmanifest')); if (m.start_url !== './' || m.scope !== './' || m.id !== undefined) fail('endereco', d + 'manifest.webmanifest', 'start_url e scope têm de ser «./», e sem id: a app instalada pelo browser abria noutro sítio'); }
    for (const [f, x] of [['docs/ARQUITETURA.md', '\n## O endereço não muda\n'], ['docs/HANDOVER.md', '**O endereço não muda:**']]) { checks++; const i = rd(f).indexOf(x); if (i < 0 || !rd(f).slice(i, i + 400).includes(SITE)) fail('endereco', f, `falta o aviso de que ${SITE} não pode mudar`); }
  },
  mapa() {
    const m = rd('docs/MAPA-DE-TESTES.md'), names = [...m.matchAll(/`([\w*-]+)`/g)].map(x => x[1]), parts = [], add = (z, n) => parts.push([z, n]);
    require(path.join(R, 'tools/verificar-lista.js'))({ add, app: add, A: f => f, V: '', ROOT: R, TUDO: true });
    for (const [z, n] of parts) { checks++; if (!names.some(x => x === n || x.endsWith('*') && n.startsWith(x.slice(0, -1)))) fail('mapa', 'docs/MAPA-DE-TESTES.md', `a parte «${n}» (zona ${z}) não está explicada`); }
    const g = (/^Versão (\d+)/m.exec(rd('docs/GUIAO-5-MINUTOS.md')) || [])[1], v = verOf(rd('web-beta/extras.js')); checks++; if (+g !== v) fail('mapa', 'docs/GUIAO-5-MINUTOS.md', `diz «Versão ${g}» e a app é a ${v}`);
  }
};
for (const [k, fn] of Object.entries(RULES)) if (!so || so.includes(k)) { const n = bad.length, c = checks; fn(); console.log(`${bad.length === n ? '✓' : '✗'} ${k.padEnd(10)} ${checks - c} pontos vistos${bad.length === n ? '' : `, ${bad.length - n} falhas`}`); }
if (!so) EX.forEach((e, i) => { if (!used.has(i)) fail('excecoes', 'tools/regras-excecoes.json', `a exceção «${e.regra} · ${e.ficheiro} · ${e.texto.slice(0, 60)}» já não é precisa: apaga-a`); if (!e.razao) fail('excecoes', 'tools/regras-excecoes.json', `«${e.texto.slice(0, 60)}» não tem razão escrita`); });
for (const b of bad) console.log(`  ✗ ${b.where}: ${b.what}`);
console.log(bad.length ? `\n${bad.length} falhas` : `\n${checks}/${checks} pontos vistos, tudo certo`); process.exit(bad.length ? 1 : 0);
