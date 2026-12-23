'use strict';
/* A regra «endereco» de tools/regras.js e tools/ver-endereco-apk.sh apanham mesmo uma mudança de endereço?
   Cada caso muda uma coisa numa cópia e a verificação tem de falhar; sem mudança nenhuma, tem de passar.
   Uso: node tests/publicacao/endereco.test.js */
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const R = path.join(__dirname, '../..'), T = fs.mkdtempSync(path.join(os.tmpdir(), 'endereco-')), F = ['.github/workflows', 'docs/live', 'docs/ARQUITETURA.md', 'docs/HANDOVER.md', 'tools', 'web', 'web-beta'];
for (const f of F) fs.cpSync(path.join(R, f), path.join(T, f), { recursive: true });
let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : '\n' + d)); };
const corre = (repo = 'lewaluigi/app-afonso') => { const r = cp.spawnSync('node', [path.join(T, 'tools/regras.js'), '--raiz', T, '--so', 'endereco', '--repo', repo], { encoding: 'utf8' }); return { mau: r.status !== 0 && /✗ endereco/.test(r.stdout), bom: r.status === 0, s: r.stdout + r.stderr }; };
const muda = (nome, f, a, b) => { const p = path.join(T, f), t = fs.readFileSync(p, 'utf8'); if (!t.includes(a)) return ok(nome + ': o texto a mudar existe', false, f + ' · ' + a); fs.writeFileSync(p, t.replace(a, b)); const r = corre(); fs.writeFileSync(p, t); ok(nome, r.mau && r.s.includes('✗ ' + f) && !r.s.split('\n').some(l => /^  ✗ /.test(l) && !l.includes('✗ ' + f)), r.s); }; // a falha aponta para o ficheiro mudado, e só para ele
{ const r = corre(); ok('sem mudanças, passa', r.bom, r.s); }
for (const x of ['outro/app-afonso', 'lewaluigi/diario-do-bebe', 'lewaluigi/App-Afonso']) { const r = corre(x); ok(`repositório chamado «${x}»: falha, sem tocar em ficheiros`, r.mau && r.s.includes(`se «${x}»`) || r.mau && r.s.includes(`chama-se «${x}»`), r.s); }
const URL_ = 'https://${{ github.repository_owner }}.github.io/${{ github.event.repository.name }}/';
for (const f of ['.github/workflows/apk.yml', '.github/workflows/apk-beta.yml', '.github/workflows/aab-play.yml', 'docs/live/apk.yml']) {
  muda(`${f}: outro domínio`, f, URL_, 'https://bebe.example/'); muda(`${f}: outra pasta`, f, URL_, URL_ + 'app/');
  muda(`${f}: endereço escrito no "server"`, f, '"url": "${APP_URL}"', '"url": "https://bebe.example/"'); muda(`${f}: outro nome interno (hostname)`, f, '"androidScheme": "https"', '"androidScheme": "https", "hostname": "bebe"');
  muda(`${f}: outro appId`, f, '"appId": "pt.afonso.tracker"', '"appId": "pt.bebe.app"'); }
muda('apk-beta.yml: os testes passam a abrir o live', '.github/workflows/apk-beta.yml', URL_ + 'beta/', URL_); muda('apk-beta.yml: outro applicationIdSuffix', '.github/workflows/apk-beta.yml', 'applicationIdSuffix ".beta"', 'applicationIdSuffix ".testes"');
muda('apk-beta.yml: APP_URL trocado mais à frente', '.github/workflows/apk-beta.yml', '          APK=shell/', '          echo "APP_URL=https://bebe.example/" >> "$GITHUB_ENV"\n          APK=shell/');
muda('apk-beta.yml: deixa de ver o APK pronto', '.github/workflows/apk-beta.yml', '          sh "$GITHUB_WORKSPACE/tools/ver-endereco-apk.sh"', '          # sh "$GITHUB_WORKSPACE/tools/ver-endereco-apk.sh"'); muda('docs/live/apk.yml: deixa de ver o APK pronto', 'docs/live/apk.yml', 'ver-endereco-apk.sh" "$APK" live', 'ver-endereco-apk.sh" "$APK" testes');
muda('ver-endereco-apk.sh: outro endereço esperado', 'tools/ver-endereco-apk.sh', 'quer=https://lewaluigi.github.io/app-afonso/ ;;', 'quer=https://bebe.example/ ;;');
muda('pages.yml: a pasta dos testes muda de nome', '.github/workflows/pages.yml', 'mkdir site/beta && cp', 'mkdir site/testes && cp'); muda('pages.yml: o live sai da raiz', '.github/workflows/pages.yml', 'cp -r web/. site/', 'cp -r web/. site/app/');
muda('manifest: outro start_url', 'web-beta/manifest.webmanifest', '"start_url": "./"', '"start_url": "/"'); muda('ARQUITETURA sem o aviso', 'docs/ARQUITETURA.md', '## O endereço não muda', '## Outra coisa'); muda('HANDOVER com outro endereço no aviso', 'docs/HANDOVER.md', 'https://lewaluigi.github.io/app-afonso/', 'https://bebe.example/');
{ const p = path.join(T, 'web/CNAME'); fs.writeFileSync(p, 'bebe.example\n'); const r = corre(); fs.rmSync(p); ok('domínio próprio (CNAME): falha', r.mau && r.s.includes('✗ web/CNAME'), r.s); }
// o APK pronto: um ficheiro com a mesma estrutura, feito aqui
const apk = c => { const p = path.join(T, 'x.apk'); cp.execFileSync('python3', ['-c', 'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1],"w"); z.writestr("assets/capacitor.config.json" if sys.argv[2] else "outro", sys.argv[2]); z.close()', p, c ? JSON.stringify(c) : '']); return p; };
const ve = (c, q) => cp.spawnSync('sh', [path.join(T, 'tools/ver-endereco-apk.sh'), apk(c), q], { encoding: 'utf8' }), S = 'https://lewaluigi.github.io/app-afonso/';
for (const [m, c, q, bom] of [['APK do live certo', { server: { url: S, androidScheme: 'https' } }, 'live', 1], ['APK de testes certo', { server: { url: S + 'beta/' } }, 'testes', 1], ['APK de testes com o endereço do live', { server: { url: S } }, 'testes'], ['APK do live com o dos testes', { server: { url: S + 'beta/' } }, 'live'], ['APK com outro domínio', { server: { url: 'https://bebe.example/' } }, 'live'], ['APK sem endereço (a app dentro do APK)', { server: {} }, 'live'], ['APK com hostname', { server: { url: S, hostname: 'bebe' } }, 'live'], ['APK sem configuração', null, 'live']]) { const r = ve(c, q); ok(`${m}: ${bom ? 'passa' : 'falha'}`, bom ? r.status === 0 : r.status !== 0, r.stdout + r.stderr); }
fs.rmSync(T, { recursive: true, force: true }); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
