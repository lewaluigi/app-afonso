'use strict';
/* As três tentativas do emulador (tentativa.sh) sem emulador: um adb e um node a fingir, e os passos pela ordem do
   emulador.yml. O que interessa: uma falha da app bloqueia sempre; um emulador que não arranca nunca bloqueia.
   Uso: node tests/emulador/arranque.test.js */
const { spawnSync, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..', '..'); let n = 0, bad = 0;
const ok = (t, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + t + (c ? '' : ' · ' + (d || ''))); };

// Cada tentativa: 'nada' não arranca; 'mudo' arranca mas o adb não responde; 'passa'; 'falha' (verificação falhada);
// 'cai' (o emulador morre a meio); 'falha-e-cai' (falha vista antes de morrer); 'rebenta' (o teste acaba mal com o emulador vivo);
// 'parado' (o passo é cortado a meio); 'parado-com-falha'; 'preso' (o teste não acaba, o emulador está vivo).
function corre(plano, env = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'arranque-')), bin = path.join(d, 'bin'); fs.mkdirSync(bin); fs.mkdirSync(path.join(d, 'tests/emulador'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'tests/emulador/tentativa.sh'), path.join(d, 'tests/emulador/tentativa.sh'));
  const exe = (f, s) => fs.writeFileSync(path.join(bin, f), '#!/bin/bash\n' + s, { mode: 0o755 });
  exe('adb', `echo "adb $*" >> "${d}/chamadas"; case "$*" in *boot_completed*) if [ -e "${d}/hesita" ]; then rm "${d}/hesita"; exit 1; fi; [ -e "${d}/vivo" ] && echo 1;; esac; [ -e "${d}/vivo" ]`);
  exe('sleep', `[ "$1" = preso ] && exec /bin/sleep 60; echo "$1" >> "${d}/esperas"`);
  exe('pkill', `echo "pkill $*" >> "${d}/chamadas"`);
  exe('node', `while [ $# -gt 0 ]; do [ "$1" = --saida ] && S="$2"; [ "$1" = --pkg ] && P="$2"; shift; done; echo "$P $S" >> "${d}/corridas"
F=$(cat "${d}/modo"); case "$F" in passa) exit 0;; falha) echo x > "$S/falhas.txt"; exit 1;; cai) rm -f "${d}/vivo"; exit 1;; falha-e-cai) echo x > "$S/falhas.txt"; rm -f "${d}/vivo"; exit 1;; rebenta) exit 7;; hesita) touch "${d}/hesita"; exit 7;;
  parado) kill -9 $(ps -o ppid= -p $PPID) ;; parado-com-falha) echo x > "$S/falhas.txt"; kill -9 $(ps -o ppid= -p $PPID);; preso) sleep preso;; esac`);
  const out = path.join(d, 'out'), sh = a => { fs.writeFileSync(out, ''); const r = spawnSync('bash', ['tests/emulador/tentativa.sh', ...a], { cwd: d, encoding: 'utf8', env: { ...process.env, PATH: bin + ':' + process.env.PATH, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: path.join(d, 'resumo'), ...env } }); return { code: r.status, txt: r.stdout + r.stderr, out: Object.fromEntries(fs.readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l => l.split('='))) }; };
  let corridas = 0;
  for (let i = 1; i <= 3; i++) {
    const m = plano[i - 1]; corridas++;
    if (m && m !== 'nada') { fs.writeFileSync(path.join(d, 'modo'), m); if (m !== 'mudo') fs.writeFileSync(path.join(d, 'vivo'), ''); sh(['correr', String(i), '--pkg', 'p']); }
    try { fs.unlinkSync(path.join(d, 'vivo')); } catch (e) { }
    if (sh(['fechar', String(i)]).out.repetir !== 'sim') break;
  }
  const v = sh(['veredicto']), esperas = fs.existsSync(path.join(d, 'esperas')) ? fs.readFileSync(path.join(d, 'esperas'), 'utf8').split('\n').filter(x => +x >= 30).map(Number) : [];
  const testes = fs.existsSync(path.join(d, 'corridas')) ? fs.readFileSync(path.join(d, 'corridas'), 'utf8').trim().split('\n') : [];
  const ler = f => { try { return fs.readFileSync(path.join(d, f), 'utf8'); } catch (e) { return ''; } }, chamadas = ler('chamadas'), resumo = ler('resumo');
  fs.rmSync(d, { recursive: true, force: true });
  return { chamadas, resumo, corridas, bloqueia: v.code !== 0, estado: v.out.estado, txt: v.txt, esperas, testes };
}
const caso = (plano, corridas, estado, env) => { const r = corre(plano, env); ok(`[${plano.join(', ') || 'nada chegou a correr'}] → ${corridas} tentativa(s), ${estado}, ${estado === 'falhou' ? 'bloqueia' : 'não bloqueia'}`, r.corridas === corridas && r.estado === estado && r.bloqueia === (estado === 'falhou'), JSON.stringify(r)); return r; };

let r = caso(['passa'], 1, 'passou'); ok('uma tentativa que passa não espera', !r.esperas.length); ok('os argumentos chegam ao teste, cada tentativa na sua pasta', r.testes[0] === 'p emulador-saida/tentativa-1', r.testes[0]);
r = caso(['falha', 'passa', 'passa'], 1, 'falhou'); ok('uma falha da app não é repetida até passar', r.testes.length === 1);
caso(['rebenta', 'passa'], 1, 'falhou');
caso(['hesita', 'passa'], 1, 'falhou'); // o adb falha uma resposta: o emulador está vivo, é uma falha da app
caso(['falha-e-cai', 'passa'], 1, 'falhou');
caso(['parado-com-falha', 'passa'], 1, 'falhou');
caso(['preso', 'passa'], 1, 'falhou', { LIMITE: '1s' });
r = caso(['nada', 'nada', 'nada'], 3, 'indisponivel'); ok('entre tentativas espera cada vez mais', r.esperas.join() === '30,60', r.esperas.join());
ok('entre tentativas o emulador e o adb são mesmo parados, e o adb volta a arrancar', ['adb emu kill', 'pkill -9 -f qemu-system', 'adb kill-server', 'adb start-server'].every(c => r.chamadas.split(c).length === 3), r.chamadas);
ok('o resumo da execução também o diz', /NÃO foi testado/.test(r.resumo));
ok('o aviso diz que o APK não foi testado', /::warning title=Emulador::Emulador indisponível/.test(r.txt) && /NÃO foi testado/.test(r.txt), r.txt);
caso(['mudo', 'mudo', 'mudo'], 3, 'indisponivel');
caso(['nada', 'passa'], 2, 'passou');
caso(['nada', 'nada', 'passa'], 3, 'passou');
r = caso(['nada', 'falha'], 2, 'falhou'); ok('a falha é um erro à vista', /::error title=Emulador::/.test(r.txt));
caso(['nada', 'nada', 'falha'], 3, 'falhou');
caso(['cai', 'passa'], 2, 'passou');
caso(['parado', 'passa'], 2, 'passou');
caso(['cai', 'nada', 'nada'], 3, 'indisponivel');
caso(['cai', 'cai', 'cai'], 3, 'falhou'); // arrancou sempre e morreu sempre a meio dos testes: não é «não arrancou»

// o correr.js verdadeiro, com um Android a fingir em que a instalação falha: o que ele escreve é o que decide
function correr(vivo) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'correr-')), bin = path.join(d, 'bin'), out = path.join(d, 'saida'); fs.mkdirSync(bin);
  fs.writeFileSync(path.join(bin, 'adb'), `#!/bin/bash\ncase "$*" in *boot_completed*) ${vivo ? 'echo 1' : 'exit 1'};; *install*) echo "Failure [INSTALL_FAILED_TEST]"; exit 1;; *) echo;; esac\n`, { mode: 0o755 });
  const r = spawnSync('node', [path.join(ROOT, 'tests/emulador/correr.js'), '--pkg', 'p', '--antigo', 'x.apk', '--saida', out], { encoding: 'utf8', timeout: 60000, env: { ...process.env, PATH: bin + ':' + process.env.PATH, GITHUB_STEP_SUMMARY: '' } });
  const falhas = fs.existsSync(path.join(out, 'falhas.txt')) ? fs.readFileSync(path.join(out, 'falhas.txt'), 'utf8').trim().split('\n') : null, res = JSON.parse(fs.readFileSync(path.join(out, 'resultado.json'), 'utf8')).res;
  fs.rmSync(d, { recursive: true, force: true }); return { code: r.status, falhas, bad: res.filter(x => !x.ok && !x.info).map(x => x.step), res };
}
{ let c = correr(true); ok('correr.js: uma verificação falhada dá saída 1', c.code === 1 && c.bad.length > 0, JSON.stringify(c)); ok('correr.js: falhas.txt tem as verificações falhadas, e só essas', c.falhas && c.falhas.join() === c.bad.join(), JSON.stringify(c));
  c = correr(false); ok('correr.js: com o emulador morto a saída é 1 na mesma, mas falhas.txt não existe', c.code === 1 && c.falhas === null, JSON.stringify(c)); }
{ // uma exceção a meio de uma parte é uma falha
  const src = fs.readFileSync(path.join(ROOT, 'tests/emulador/correr.js'), 'utf8'), m = /^const res = .*$/m.exec(src), okL = /^const ok = .*$/m.exec(src)[0], partL = /^const part = .*$/m.exec(src)[0], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parte-'));
  const f = new Function('fs', 'path', 'OUT', 'log', 'alive', 'shot', 'peek', `${m[0].split(';')[0]};${okL};${partL};return { ok, part, res };`)(fs, path, tmp, () => { }, () => true, () => 'x', () => { });
  f.ok('info', false, '', true); f.ok('certa', true); f.part('p', async () => { throw new Error('x'); }).then(() => { const t = fs.readFileSync(path.join(tmp, 'falhas.txt'), 'utf8'); ok('correr.js: uma exceção a meio conta como falha; o informativo e o que passa não', t === 'p: correu até ao fim\n' && f.res[2].ok === false, t); fs.rmSync(tmp, { recursive: true, force: true }); ligacoes(); });
}

function ligacoes() {
// os workflows usam mesmo isto
const y = f => JSON.parse(execFileSync('python3', ['-c', 'import yaml,json,sys; print(json.dumps(yaml.safe_load(open(sys.argv[1])), default=str))', path.join(ROOT, f)], { encoding: 'utf8' }));
const em = y('.github/workflows/emulador.yml').jobs.emulador, st = em.steps, by = id => st.find(s => s.id === id) || {};
for (const i of [1, 2, 3]) {
  const t = by('t' + i), f = by('f' + i);
  ok(`emulador.yml, tentativa ${i}: arranca do zero, a falha não acaba o job, e corre tentativa.sh`, /android-emulator-runner/.test(t.uses || '') && t['continue-on-error'] === true && t.with['force-avd-creation'] === true && new RegExp(`tentativa\\.sh correr ${i} `).test(t.with.script) && f.run === `bash tests/emulador/tentativa.sh fechar ${i}`);
  ok(`emulador.yml, tentativa ${i}: só corre quando faz falta`, i === 1 ? t.if === f.if && /pronto/.test(t.if) : t.if === f.if && t.if === `steps.f${i - 1}.outputs.repetir == 'sim'`, t.if);
}
const igual = (t, a, b) => ok(t, JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a));
for (const i of [1, 2, 3]) igual(`emulador.yml, tentativa ${i}: todos os argumentos, ligados aos valores certos`, by('t' + i).with, { 'api-level': '${{ matrix.api }}', target: 'google_apis', arch: 'x86_64', profile: 'pixel_6', 'disable-animations': true, 'force-avd-creation': true, 'emulator-boot-timeout': '${{ steps.cfg.outputs.t' + i + ' }}', 'emulator-options': '${{ steps.cfg.outputs.o' + i + ' }}', script: 'bash tests/emulador/tentativa.sh correr ' + i + ' --pkg "$PKG" --antigo "$OLD" ${NEW:+--novo "$NEW"} ${VAR:+--variante "$VAR"}' });
ok('emulador.yml: o job não engole a falha', em['continue-on-error'] === undefined && em.if === "needs.imagens.outputs.matriz != '[]'", em.if);
igual('emulador.yml: «pronto» depende do que veio de fora', by('cfg').env, { SIMULAR: '${{ inputs.simular }}', PRONTO: "${{ steps.pw.outcome == 'success' && steps.driver.outcome == 'success' && steps.publicado.outcome == 'success' }}" });
for (const x of ['pw', 'driver', 'publicado']) ok(`emulador.yml: ${x} vem de fora, se falhar não bloqueia`, by(x)['continue-on-error'] === true);
ok('emulador.yml: a primeira tentativa corre quando está tudo pronto', by('t1').if === "steps.cfg.outputs.pronto == 'true'", by('t1').if);
ok('emulador.yml: o APK novo chega ao teste', st.some(s => s.if === "inputs.artefacto != ''" && /echo "NEW=\$\(ls novo\/\*\.apk \| head -1\)" >> "\$GITHUB_ENV"/.test(s.run || '')));
// o passo das opções, corrido a sério
const opc = (SIMULAR, PRONTO = 'true') => { const f = path.join(os.tmpdir(), 'cfg-' + process.pid); fs.writeFileSync(f, ''); spawnSync('bash', ['-e', '-c', by('cfg').run], { env: { ...process.env, SIMULAR, PRONTO, GITHUB_OUTPUT: f } }); const o = Object.fromEntries(fs.readFileSync(f, 'utf8').trim().split('\n').map(l => { const k = l.indexOf('='); return [l.slice(0, k), l.slice(k + 1)]; })); fs.unlinkSync(f); return o; };
{ const a = opc(''), b = opc('nunca arranca'), c = opc('só arranca à segunda'), mau = o => / -avd nao-existe/.test(o);
  ok('opções: normal, as três iguais, sem snapshot, 1200 s', [1, 2, 3].every(i => /^-no-snapshot /.test(a['o' + i]) && !mau(a['o' + i]) && +a['t' + i] >= 1200) && a.pronto === 'true', JSON.stringify(a));
  ok('opções: «nunca arranca» estraga as três; «só à segunda» só a primeira', [1, 2, 3].every(i => mau(b['o' + i])) && mau(c.o1) && !mau(c.o2) && !mau(c.o3), JSON.stringify([b, c])); ok('opções: sem ferramentas não está pronto', opc('', 'false').pronto === 'false'); }
{ const seg = v => +v.slice(0, -1) * 60, L = /LIMITE:-(\d+m)\}/.exec(fs.readFileSync(path.join(ROOT, 'tests/emulador/tentativa.sh'), 'utf8'))[1]; ok('o limite do teste é de 20 minutos ou mais e cabe no passo, depois do arranque', seg(L) >= 1200 && seg(L) + 1200 + 300 <= 60 * by('t1')['timeout-minutes'] && +(/ T=(\d+)/.exec(by('cfg').run) || [])[1] <= 1200, L); }
// que APK se testa em cada push: o passo «imagens» corrido a sério, com o gh e o sdkmanager a fingir
{ const d = fs.mkdtempSync(path.join(os.tmpdir(), 'img-')), run = y('.github/workflows/emulador.yml').jobs.imagens.steps.find(s => s.id === 'pick').run; fs.mkdirSync(path.join(d, 'cmdline-tools/x/bin'), { recursive: true });
  fs.writeFileSync(path.join(d, 'cmdline-tools/x/bin/sdkmanager'), '#!/bin/bash\necho "system-images;android-36;google_apis;x86_64"\n', { mode: 0o755 });
  const m = KIND => { const f = path.join(d, 'o'); fs.writeFileSync(f, ''); spawnSync('bash', ['-e', '-c', run], { env: { ...process.env, KIND, ANDROID_HOME: d, GITHUB_REPOSITORY: 'a/b', GITHUB_OUTPUT: f, GITHUB_STEP_SUMMARY: path.join(d, 's') } }); return JSON.parse(fs.readFileSync(f, 'utf8').split('=').slice(1).join('=')); };
  igual('matriz: testes', m('testes'), [{ apk: 'testes', api: 36 }]); igual('matriz: live', m('live'), [{ apk: 'live', api: 23 }, { apk: 'live', api: 36 }]); fs.rmSync(d, { recursive: true, force: true }); }
const cfg = by('cfg').run || '', lim = +(/ T=(\d+)/.exec(cfg) || [])[1];
ok('emulador.yml: sem snapshot e com mais tempo para arrancar', /[" ]-no-snapshot /.test(cfg) && lim >= 1200, cfg.slice(0, 200));
ok('emulador.yml: o tempo do job chega para as três tentativas', em['timeout-minutes'] >= 3 * lim / 60 + 35 + 10 && [1, 2, 3].every(i => by('t' + i)['timeout-minutes'] >= lim / 60 + 35));
const last = st[st.length - 1]; ok('emulador.yml: o último passo é o veredicto e nada o desliga', last.run === 'bash tests/emulador/tentativa.sh veredicto' && !last['continue-on-error'] && !last.if);
ok('emulador.yml: o APK novo em falta bloqueia', st.filter(s => /new APK|New APK/.test(s.name || '')).length === 2 && st.filter(s => /new APK|New APK/.test(s.name || '')).every(s => !s['continue-on-error']));
for (const f of ['.github/workflows/apk-beta.yml', 'docs/live/apk.yml']) { const j = y(f).jobs; ok(`${f}: a publicação espera pelo emulador e não passa por cima dele`, j.emulador.uses.endsWith('emulador.yml') && j.publicar.needs.includes('emulador') && !/always|failure|cancelled/.test(j.publicar.if || '')); }
const pb = y('.github/workflows/apk-beta.yml').jobs; ok('apk-beta.yml: só publica a partir do main e sem erro de propósito', pb.publicar.if === "github.ref == 'refs/heads/main' && inputs.erro == ''", pb.publicar.if);
igual('apk-beta.yml: o emulador testa o APK novo, e a falha simulada só com E6 e E7', [pb.emulador.if, pb.emulador.needs, pb.emulador.with], [undefined, 'apk', { apk: 'testes', artefacto: 'apk-novo', simular: "${{ startsWith(inputs.erro, 'E6') && 'nunca arranca' || startsWith(inputs.erro, 'E7') && 'só arranca à segunda' || '' }}" }].map(x => x === undefined ? undefined : x));
const lv = y('docs/live/apk.yml').jobs; igual('docs/live/apk.yml: o emulador testa o APK novo e a variante', [lv.emulador.if, lv.emulador.needs, lv.emulador.with, lv.publicar.if], [undefined, 'apk', { apk: 'live', artefacto: 'apk-novo', variante: 'apk-emulador-x86' }, "github.ref == 'refs/heads/main'"]);
ok('docs/live/apk.yml: a falha simulada do emulador não existe na publicação do live', !/simular/.test(fs.readFileSync(path.join(ROOT, 'docs/live/apk.yml'), 'utf8')));

  console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
}
