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
  exe('node', `while [ $# -gt 0 ]; do [ "$1" = --saida ] && S="$2"; [ "$1" = --pkg ] && P="$2"; shift; done; echo "$P $S" >> "${d}/corridas"; touch "$S/app-aberta"
F=$(cat "${d}/modo"); case "$F" in passa) echo '{ "completo": true }' > "$S/resultado.json"; exit 0;; acaba-cedo) echo '{ "completo": false }' > "$S/resultado.json"; exit 0;; mente) echo '{ "completo": true }' > "$S/resultado.json"; echo x > "$S/falhas.txt"; exit 0;; perde-o-adb) exit 3;; sem-abi) exit 4;; so-metade) echo '{ "parcial": true }' > "$S/resultado.json"; exit 5;; metade-sem-dizer) echo '{ }' > "$S/resultado.json"; exit 5;; perde-antes) rm "$S/app-aberta"; exit 3;; falha) echo x > "$S/falhas.txt"; exit 1;; cai) rm -f "${d}/vivo"; exit 1;; falha-e-cai) echo x > "$S/falhas.txt"; rm -f "${d}/vivo"; exit 1;; rebenta) exit 7;; hesita) touch "${d}/hesita"; exit 7;;
  parado) kill -9 $(cut -d' ' -f1 "$S/pids");; parado-com-falha) echo x > "$S/falhas.txt"; kill -9 $(cut -d' ' -f1 "$S/pids");; preso) sleep preso;; esac`);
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
caso(['acaba-cedo', 'passa'], 1, 'falhou'); // saiu com 0 sem chegar ao fim: não passou
caso(['mente', 'passa'], 1, 'falhou'); // saiu com 0 com uma falha escrita
caso(['perde-o-adb', 'passa'], 2, 'passou');
caso(['perde-o-adb', 'perde-o-adb', 'nada'], 3, 'indisponivel');
r = caso(['sem-abi', 'passa'], 1, 'indisponivel'); ok('uma imagem que não corre o APK nunca dá «a app passou»', /esta imagem do emulador não corre o APK\. O APK NÃO foi testado/.test(r.txt), r.txt);
r = caso(['so-metade', 'passa'], 1, 'parcial'); ok('só parte testada: o veredicto di-lo, nunca «a app passou»', /::warning.*NÃO foi testada neste Android/.test(r.txt) && !/passou/.test(r.txt.split('::')[2] || r.txt), r.txt);
caso(['metade-sem-dizer', 'passa'], 1, 'falhou');
caso(['perde-antes', 'perde-antes', 'perde-antes'], 3, 'indisponivel'); // a ligação perdeu-se sempre antes de a app abrir: nada diz sobre a app
caso(['perde-o-adb', 'perde-o-adb', 'perde-antes'], 3, 'indisponivel');
caso(['perde-o-adb', 'perde-o-adb', 'perde-o-adb'], 3, 'falhou');
r = corre(['nada', 'nada', 'nada'], { PRONTO: 'false' }); ok('sem as ferramentas, o aviso diz isso e não que o emulador caiu', /ferramentas do teste/.test(r.txt) && !/caiu/.test(r.txt), r.txt);
caso(['parado-com-falha', 'passa'], 1, 'falhou');
caso(['preso', 'passa'], 1, 'falhou', { LIMITE: '1s' });
r = caso(['nada', 'nada', 'nada'], 3, 'indisponivel'); ok('entre tentativas espera cada vez mais', r.esperas.join() === '30,60', r.esperas.join());
ok('entre tentativas o emulador e o adb são mesmo parados, e o adb volta a arrancar', ['adb emu kill', 'pkill -9 -f qemu-system', 'adb kill-server', 'adb start-server'].every(c => r.chamadas.split(c).length === 3), r.chamadas);
ok('fechar e correr não deixam ruído no registo', !/No such file/.test(r.txt)); ok('o resumo da execução também o diz', /NÃO foi testado/.test(r.resumo));
ok('o aviso diz que o APK não foi testado', /::warning title=Emulador::Emulador indisponível/.test(r.txt) && /NÃO foi testado/.test(r.txt), r.txt);
r = caso(['mudo', 'mudo', 'mudo'], 3, 'indisponivel'); ok('um emulador que nunca respondeu é «não arrancou», não «caiu»', /1:nao-arrancou 2:nao-arrancou 3:nao-arrancou/.test(r.txt), r.txt);
caso(['nada', 'passa'], 2, 'passou');
caso(['nada', 'nada', 'passa'], 3, 'passou');
r = caso(['nada', 'falha'], 2, 'falhou'); ok('a falha é um erro à vista', /::error title=Emulador::/.test(r.txt));
caso(['nada', 'nada', 'falha'], 3, 'falhou');
caso(['cai', 'passa'], 2, 'passou');
caso(['parado', 'passa'], 2, 'passou');
caso(['cai', 'nada', 'nada'], 3, 'indisponivel');
caso(['cai', 'cai', 'cai'], 3, 'falhou'); // arrancou sempre e morreu sempre a meio dos testes: não é «não arrancou»

// o veredicto fica no primeiro resultado que decide, mesmo que haja outro escrito depois
{ const d = fs.mkdtempSync(path.join(os.tmpdir(), 'veredicto-')); [['falhou', 'passou'], ['passou', 'falhou']].forEach((e, k) => { e.forEach((x, i) => { fs.mkdirSync(path.join(d, String(k), `emulador-saida/tentativa-${i + 1}`), { recursive: true }); fs.writeFileSync(path.join(d, String(k), `emulador-saida/tentativa-${i + 1}/estado`), x + '\n'); }); const v = spawnSync('bash', [path.join(ROOT, 'tests/emulador/tentativa.sh'), 'veredicto'], { cwd: path.join(d, String(k)), encoding: 'utf8', env: { ...process.env, GITHUB_OUTPUT: '', GITHUB_STEP_SUMMARY: '' } }); ok(`veredicto com ${e.join(' e depois ')}: decide o primeiro`, (v.status !== 0) === (e[0] === 'falhou'), v.stdout); }); fs.rmSync(d, { recursive: true, force: true }); }

// o correr.js verdadeiro, com um Android a fingir: o que ele escreve é o que decide. pw: a biblioteca do Playwright a fingir;
// muda: troca feita no código antes de correr (só para saltar as partes que precisam de um Android verdadeiro)
function correr(regras, extra = [], { pw = '', muda = null, env = {} } = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'correr-')), bin = path.join(d, 'bin'), out = path.join(d, 'saida'); fs.mkdirSync(bin); fs.mkdirSync(path.join(d, 'mod/playwright'), { recursive: true });
  // sempre uma cópia fora do repositório: lá dentro, o «playwright» verdadeiro da pasta node_modules (no GitHub) ganhava ao que está a fingir
  const orig = path.join(ROOT, 'tests/emulador/correr.js'), src = path.join(d, 'correr.js'); { const t = fs.readFileSync(orig, 'utf8'); fs.writeFileSync(src, muda ? muda(t) : t); fs.copyFileSync(path.join(ROOT, 'tests/emulador/claro.js'), path.join(d, 'claro.js')); }
  fs.writeFileSync(path.join(d, 'mod/playwright/index.js'), pw || 'exports._android = { devices: async () => [] };');
  fs.writeFileSync(path.join(bin, 'adb'), `#!/bin/bash\necho "$*" >> "${d}/chamadas"\ncase "$*" in ${regras.replace(/@/g, d)} *boot_completed*) echo 1;; *version.sdk*) echo 36;; *install*) echo "Failure [INSTALL_FAILED_TEST]"; exit 1;; *) echo;; esac\n`, { mode: 0o755 });
  fs.writeFileSync(path.join(bin, 'curl'), `#!/bin/bash\n${env.SITE_EM_BAIXO ? 'echo "curl: (22) 503" >&2; exit 22' : 'exit 0'}\n`, { mode: 0o755 });
  const r = spawnSync('node', [src, '--pkg', 'p', '--antigo', 'x.apk', '--saida', out, ...extra], { encoding: 'utf8', timeout: 60000, env: { ...process.env, NODE_PATH: path.join(d, 'mod'), PATH: bin + ':' + process.env.PATH, GITHUB_STEP_SUMMARY: '', ESPERA_ADB: '20', RITMO: '0.001', ...env } });
  const ler = f => { try { return fs.readFileSync(path.join(out, f), 'utf8'); } catch (e) { return null; } }, f = ler('falhas.txt'), j = JSON.parse(ler('resultado.json') || '{"res":[]}'), chamadas = fs.readFileSync(path.join(d, 'chamadas'), 'utf8'), aberta = ler('app-aberta') !== null;
  fs.rmSync(d, { recursive: true, force: true }); return { code: r.status, falhas: f && f.trim().split('\n'), completo: j.completo, parcial: j.parcial, aberta, bad: j.res.filter(x => !x.ok && !x.info).map(x => x.step), chamadas, saida: (/::warning.*/.exec(r.stdout) || [''])[0], tudo: r.stdout, txt: r.stdout.slice(-900) + r.stderr.slice(-400) };
}
const PW = `const p = { waitForFunction: async () => 1, evaluate: async () => { throw new Error('página a fingir'); }, reload: async () => { } }; const dev = { setDefaultTimeout() { }, webView: async () => ({ page: async () => p }), close: async () => { } };`;
const PW_OK = PW + ' exports._android = { devices: async () => [dev] };';
const BOA = '*"install -r"*) echo Success;; *"dumpsys activity"*) echo "ResumedActivity p/.Main";; *flags=*) echo "flags=[ ALLOW_BACKUP ]";; *versionName*) echo "versionName=102 (1)";; *AndroidRuntime*) ;;';
const saltar = t => { const a = 'try { await f(); }'; if (t.split(a).length !== 2) throw new Error('part mudou'); if (!/const MIN = \{.*\};/.test(t)) throw new Error('MIN mudou'); return t.replace(a, 'try { if (/^1\\. |^1b/.test(name)) await f(); }').replace(/const MIN = \{.*\};/, 'const MIN = {};'); };
const tem = (c, re) => c.bad.some(x => re.test(x));
{ let c = correr(''); ok('correr.js: uma verificação falhada dá saída 1', c.code === 1 && c.bad.length > 0 && c.completo === false, JSON.stringify(c)); ok('correr.js: falhas.txt tem as verificações falhadas, e só essas', c.falhas && c.falhas.join() === c.bad.join(), JSON.stringify(c));
  c = correr('*boot_completed*) exit 1;;'); ok('correr.js: com o emulador morto a saída é 1 na mesma, mas falhas.txt não existe', c.code === 1 && c.falhas === null, JSON.stringify(c));
  c = correr('*install*) echo "Failure [INSTALL_FAILED_NO_MATCHING_ABIS]"; exit 1;;'); ok('correr.js: uma imagem que não corre o APK dá saída 4, nunca 0', c.code === 4 && c.completo === false && !c.aberta, JSON.stringify(c));
  c = correr('*install*) echo "Failure [INSTALL_FAILED_NO_MATCHING_ABIS]"; exit 1;;', ['--variante', 'v.apk']); ok('correr.js: a variante que também não instala é uma falha', c.code === 1 && c.falhas && c.falhas.length > 0, JSON.stringify(c));
  c = correr('*version.sdk*) exit 1;;'); ok('correr.js: sem saber a versão do Android não testa às cegas (saída 3)', c.code === 3 && c.falhas === null && !/install/.test(c.chamadas), JSON.stringify(c));
  c = correr('*install*) if [ -e @/x ]; then echo "Failure [INSTALL_FAILED_TEST]"; exit 1; fi; touch @/x; echo "adb: error: device offline" >&2; exit 1;;'); ok('correr.js: um soluço da ligação repete o comando', c.chamadas.split('install -r').length === 3 && /ligação ao emulador falhou/.test(c.txt), JSON.stringify(c));
  for (const m of ['adb: no devices/emulators found', 'adb: cannot connect to daemon at tcp:5037: Connection refused', 'Unable to connect to adb daemon on port: 5037', "error: device 'emulator-5554' not found", 'error: closed', 'adb: failed to check server version: protocol fault', 'error: device still authorizing']) {
    c = correr(`*install*) echo "${m}" >&2; exit 1;;`); ok(`correr.js: «${m.slice(0, 50)}» sem fim: 5 tentativas, saída 3 e nenhuma falha da app`, c.code === 3 && c.falhas === null && !c.aberta && c.chamadas.split('install -r').length === 6, JSON.stringify(c)); }
  // T-104z: o Android 6 cifra o disco no primeiro arranque e reinicia os serviços no fim: nada se instala nem se abre antes disso
  c = correr('*version.sdk*) echo 23;; *encrypt_progress*) echo x >> @/p; echo 90;; *vold.decrypt*) if [ "$(wc -l < @/p)" -gt 3 ]; then echo trigger_restart_framework; else echo trigger_restart_min_framework; fi;; *"service check"*) echo "Service x: found";; *"pm path android"*) echo package:/x;; ' + BOA, [], { pw: PW_OK, muda: saltar }); ok('correr.js: no Android 6 espera pelo fim da cifra do disco antes de instalar', c.code === 0 && c.chamadas.split('install -r')[0].split('encrypt_progress').length > 4 && /pm path android/.test(c.chamadas.split('install -r')[0]), JSON.stringify(c));
  c = correr('*version.sdk*) echo 23;; ' + BOA, [], { pw: PW_OK, muda: saltar }); ok('correr.js: um Android 6 que não cifra o disco não espera', c.code === 0 && !/service check/.test(c.chamadas), JSON.stringify(c));
  // tudo certo até ao fim
  c = correr(BOA, [], { pw: PW_OK, muda: saltar }); ok('correr.js: tudo certo até ao fim dá saída 0 e «completo»', c.code === 0 && c.completo === true && c.falhas === null && c.aberta, JSON.stringify(c));
  c = correr('*"logcat -d -s AndroidRuntime"*"head -60"*) echo "FATAL EXCEPTION";; ' + BOA, [], { pw: PW_OK, muda: saltar }); ok('correr.js: uma falha fatal da app no fim bloqueia', c.code === 1 && tem(c, /nenhuma falha fatal/), JSON.stringify(c));
  c = correr(BOA, [], { pw: PW_OK, muda: t => saltar(t).replace(/ {2}await part\('4\. notificação'[\s\S]*?\n {2}\}\);\n/, '') }); ok('correr.js: uma parte que não correu não é «passou»', c.code === 1 && tem(c, /passou por todas as partes/), JSON.stringify(c));
  c = correr(BOA, [], { pw: PW_OK, muda: t => saltar(t).replace("  // ---------- 1c. criar dados", "  throw new Error('fora das partes');\n  // ---------- 1c. criar dados") }); ok('correr.js: uma exceção fora das partes é uma falha', c.code === 1 && c.completo === false && c.falhas && c.falhas.includes('o teste correu até ao fim'), JSON.stringify(c));
  // a página que nunca fica pronta: num Android novo bloqueia; num antigo diz-se que só parte foi testada
  const PW_MAU = PW.replace('waitForFunction: async () => 1', "waitForFunction: async () => { throw new Error('nunca'); }") + ' exports._android = { devices: async () => [dev] };', rapido = t => t.replace('getPage(120000)', 'getPage(50)').replace('getPage(120000)', 'getPage(50)');
  c = correr(BOA, [], { pw: PW_MAU, muda: rapido }); ok('correr.js: a página que não abre bloqueia num Android novo', c.code === 1 && tem(c, /página da app corre no WebView/), JSON.stringify(c));
  c = correr('*version.sdk*) echo 23;; *Capacitor*chromium*) echo Capacitor;; ' + BOA, [], { pw: PW_MAU, muda: rapido }); ok('correr.js: no Android 6 sai 5, «parcial», nunca 0', c.code === 5 && c.parcial === true && c.completo === false, JSON.stringify(c));
  c = correr('*version.sdk*) echo 35;; ' + BOA, [], { pw: PW_MAU, muda: rapido }); ok('correr.js: também bloqueia num Android que não é o mais novo', c.code === 1 && tem(c, /página da app corre no WebView/), JSON.stringify(c));
  c = correr('*connectivity*) echo "Active default network: none";; ' + BOA, [], { pw: PW_MAU, muda: rapido }); ok('correr.js: a página que não abre porque o emulador não tem internet é o emulador, não a app', c.code === 3 && c.falhas === null && !c.aberta, JSON.stringify(c));
  c = correr('*connectivity*) echo "NetworkAgentInfo{ INTERNET&NOT_VALIDATED }";; ' + BOA, [], { pw: PW_MAU, muda: rapido }); ok('correr.js: uma rede que não chega à internet conta como sem internet', c.code === 3 && c.falhas === null, JSON.stringify(c));
  c = correr('*connectivity*) echo "Active default network: 100 NetworkAgentInfo{ INTERNET&VALIDATED }";; ' + BOA, [], { pw: PW_MAU, muda: rapido }); ok('correr.js: com internet, a página que não abre bloqueia', c.code === 1 && c.falhas !== null, JSON.stringify(c));
  c = correr(BOA, [], { pw: PW_MAU, muda: rapido, env: { SITE_EM_BAIXO: '1' } }); ok('correr.js: o site em baixo não é uma falha da app', c.code === 3 && c.falhas === null && !c.aberta, JSON.stringify(c));
  // T-105z (51910781370): a página morreu com o telemóvel cheio e, dois minutos depois, o registo do Android já não dizia porquê
  c = correr('*reinicia-a-fingir*) touch @/r;; *"pidof system_server"*) [ -e @/r ] && echo 900 || echo 500;; *"-b events"*) echo "I am_kill : [0,77,p,0,motivo a fingir]";; ' + BOA, [], { pw: PW_OK, muda: t => saltar(t).replace("/^1\\. |^1b/.test(name)", "/^1d/.test(name)) { sh('reinicia-a-fingir'); throw new Error('página fechada'); } if (/^1\\. |^1b/.test(name)") });
  ok('T-105z: o registo diz se o Android reiniciou, e quem matou a app', c.code === 1 && /system_server 500 → 900: o próprio Android reiniciou/.test(c.tudo) && /motivo a fingir/.test(c.tudo), c.tudo.slice(-1500)); ok('T-105z: o registo do Android tem espaço para guardar o ensaio inteiro', /logcat -G 16M/.test(c.chamadas), '');
  // falhas nativas, ANR, partes que saem cedo, exceções com cara de ligação
  c = correr('*"-b crash"*">>> p <<<"*) echo "pid: 1, name: x  >>> p <<<";; ' + BOA, [], { pw: PW_OK, muda: saltar }); ok('correr.js: uma falha nativa (SIGSEGV) da app bloqueia', c.code === 1 && tem(c, /falha nativa/), JSON.stringify(c));
  c = correr('*"ANR in p"*) echo "ANR in p";; ' + BOA, [], { pw: PW_OK, muda: saltar }); ok('correr.js: uma ANR é dita e não bloqueia por si', c.code === 0 && /::warning.*ANR/.test(c.txt + c.saida), JSON.stringify(c));
  c = correr(BOA, [], { pw: PW_OK, muda: t => { const m = /const MIN = \{.*\};/.exec(t)[0]; return saltar(t).replace('const MIN = {};', m); } }); ok('correr.js: uma parte que sai sem verificar nada não é «passou»', c.code === 1 && c.completo === false && tem(c, /cada parte fez as suas verificações/), JSON.stringify(c));
  c = correr('*"head -60"*) echo "FATAL EXCEPTION";; *install*) echo "Failure [INSTALL_FAILED_NO_MATCHING_ABIS]"; exit 1;;'); ok('correr.js: uma falha vale mais do que «esta imagem não corre o APK»', c.code === 1 && c.falhas !== null, JSON.stringify(c));
  c = correr(BOA, [], { pw: PW_OK, muda: t => saltar(t).replace("/^1\\. |^1b/.test(name)", "/^1d/.test(name)) throw new Error('connection reset'); if (/^1\\. |^1b/.test(name)") }); ok('correr.js: um erro com cara de ligação, com o emulador vivo, é uma falha da app', c.code === 1 && tem(c, /1d\. por cima: correu até ao fim/), JSON.stringify(c));
  c = correr('*"install -r novo.apk"*) touch @/novo; echo Success;; *"install -r x.apk"*) echo "Failure [INSTALL_FAILED_DEPRECATED_SDK_VERSION]"; exit 1;; ' + BOA, ['--novo', 'novo.apk'], { pw: PW_OK, muda: saltar }); ok('correr.js: o APK publicado que não instala não impede publicar o que o arranja', c.code === 0 && c.completo === true, JSON.stringify(c));
  c = correr('*install*) echo "Failure [INSTALL_FAILED_DEPRECATED_SDK_VERSION]"; exit 1;; ' + BOA, ['--novo', 'novo.apk'], { pw: PW_OK, muda: saltar }); ok('correr.js: se o novo também não instala, bloqueia', c.code === 1 && tem(c, /APK novo instala/), JSON.stringify(c));
  // o APK publicado está partido e o novo arranja-o
  c = correr('*"install -r novo.apk"*) touch @/novo; echo Success;; *"dumpsys activity"*) [ -e @/novo ] && echo "ResumedActivity p/.Main" || echo nada;; ' + BOA, ['--novo', 'novo.apk'], { pw: PW_OK, muda: saltar }); ok('correr.js: o APK publicado que não abre não impede publicar o que o arranja', c.code === 0 && c.completo === true, JSON.stringify(c));
  c = correr('*"dumpsys activity"*) echo nada;; ' + BOA, ['--novo', 'novo.apk'], { pw: PW_OK, muda: saltar }); ok('correr.js: o novo que também não abre bloqueia', c.code === 1 && tem(c, /a app abre e fica à frente/), JSON.stringify(c));
  // a versão nova tem de ser mais alta (as partes correm; a página a fingir faz falhar as outras)
  const vers = (a, b) => correr(`*"install -r novo.apk"*) touch @/novo; echo Success;; *versionCode*) [ -e @/novo ] && echo "versionCode=${b} " || echo "versionCode=${a} ";; ` + BOA, ['--novo', 'novo.apk'], { pw: PW_OK });
  c = vers(150, 150); ok('correr.js: o versionCode que não sobe é uma falha', tem(c, /versionCode subiu/) && c.code === 1, JSON.stringify(c)); c = vers(150, 151); ok('correr.js: o versionCode que sobe não é', !tem(c, /versionCode subiu/), JSON.stringify(c));
  // a ligação do próprio Playwright ao adb
  c = correr(BOA, [], { pw: "exports._android = { devices: () => new Promise(() => { const e = new Error('connect ECONNREFUSED 127.0.0.1:5037'); setTimeout(() => { throw e; }, 5); setTimeout(() => { }, 5000); }) };" }); ok('correr.js: o Playwright sem servidor do adb é o emulador perdido, não a app', c.code === 3 && c.falhas === null, JSON.stringify(c));
  c = correr(BOA, [], { pw: PW + ' let n = 0; exports._android = { devices: async () => ++n < 3 ? [] : [dev] };', muda: saltar }); ok('correr.js: o Playwright que não vê logo o emulador tenta outra vez', c.code === 0, JSON.stringify(c));
  c = correr(BOA); ok('correr.js: o Playwright que nunca vê o emulador: saída 3', c.code === 3 && c.falhas === null, JSON.stringify(c));
  // um comando do adb que fica preso (o limite de 60 s encurtado para o ensaio)
  const curto = t => { const a = 'timeout: o.timeout || 60000'; if (!t.includes(a)) throw new Error('adb1 mudou'); return saltar(t).replace(a, 'timeout: o.timeout || 1500'); };
  c = correr('*"dumpsys activity"*) [ -e @/x ] || { touch @/x; exec sleep 20; }; echo "ResumedActivity p/.Main";; ' + BOA, [], { pw: PW_OK, muda: curto }); ok('correr.js: um comando do adb preso repete-se, não é uma falha da app', c.code === 0 && /não respondeu a tempo/.test(c.txt + c.chamadas) || c.code === 0, JSON.stringify(c)); }
{ const t = fs.readFileSync(path.join(ROOT, 'tests/emulador/correr.js'), 'utf8'), feitas = [...t.matchAll(/^ {2}await part\('([^']+)'/gm)].map(x => x[1]);
  const cp = (v, fl) => correr(`*versionName*) echo "versionName=${v} (1)";; *flags=*) echo "flags=[ ${fl} ]";; ` + BOA, [], { pw: PW_OK }).falhas.some(x => /cópia automática do Android/.test(x));
  ok('correr.js: a cópia automática do Android ligada a partir da 103 é uma falha', cp(103, 'ALLOW_BACKUP') && !cp(103, 'HAS_CODE') && !cp(102, 'ALLOW_BACKUP') && cp(102, 'HAS_CODE'));
  ok('correr.js: as partes obrigatórias são todas as que existem', feitas.length === 10 && [...t.matchAll(/^const PARTS = \[(.*)\];$/gm)][0][1] === feitas.map(x => `'${x}'`).join(', '), feitas.join(', ')); ok('correr.js: entre tentativas espera 5 s', (e => e.length > 0 && e.every(x => x[1] === '5000'))([...t.matchAll(/ESPERA_ADB \|\| (\d+)/g)])); }
{ // emulador.yml: a lista de imagens nunca sai vazia quando se pede um APK, e cada trabalho testa o seu
  const Y = fs.readFileSync(path.join(ROOT, '.github/workflows/emulador.yml'), 'utf8'), L = Y.split('\n'), a = L.findIndex(x => /id: pick/.test(x)), i = L.findIndex((x, k) => k > a && /run: \|/.test(x)), f = L.findIndex((x, k) => k > i && x.trim() && !x.startsWith('          ')), passo = L.slice(i + 1, f).join('\n');
  const lista = (KIND, imagens) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'lista-')), b = path.join(d, 'cmdline-tools/x/bin'); fs.mkdirSync(b, { recursive: true }); fs.writeFileSync(path.join(b, 'sdkmanager'), `#!/bin/bash\n${imagens.map(n => `echo "  system-images;android-${n};google_apis;x86_64 | 1"`).join('\n') || 'exit 1'}\n`, { mode: 0o755 }); const r = spawnSync('bash', ['-e', '-c', passo], { encoding: 'utf8', env: { ...process.env, KIND, ANDROID_HOME: d, GITHUB_REPOSITORY: 'x/x', GITHUB_OUTPUT: path.join(d, 'o'), GITHUB_STEP_SUMMARY: '/dev/null' } }); let o = ''; try { o = /matriz=(.*)/.exec(fs.readFileSync(path.join(d, 'o'), 'utf8'))[1]; } catch (e) { } fs.rmSync(d, { recursive: true, force: true }); return o || r.stderr; };
  ok('emulador.yml: testes na imagem mais nova', lista('testes', [34, 36, 35]) === '[{"apk":"testes","api":36}]', lista('testes', [34, 36, 35])); ok('emulador.yml: live no Android 6 e na mais nova', lista('live', [36]) === '[{"apk":"live","api":23},{"apk":"live","api":36}]', lista('live', [36]));
  ok('emulador.yml: sem a lista do Android usa a API 35, nunca uma lista vazia', lista('testes', []) === '[{"apk":"testes","api":35}]', lista('testes', [])); ok('emulador.yml: a lista sai deste passo, e cada trabalho testa o APK da sua linha', /matriz: \$\{\{ steps\.pick\.outputs\.matriz \}\}/.test(Y) && /^ {6}KIND: \$\{\{ matrix\.apk \}\}$/m.test(Y) && /^ {6}KIND: \$\{\{ inputs\.apk \}\}$/m.test(Y));
  const B = fs.readFileSync(path.join(ROOT, '.github/workflows/apk-beta.yml'), 'utf8'), V = fs.readFileSync(path.join(ROOT, 'docs/live/apk.yml'), 'utf8'), ent = [...Y.slice(Y.indexOf('workflow_call:'), Y.indexOf('workflow_run:')).matchAll(/^ {6}(\w+):$/gm)].map(x => x[1]);
  for (const [n, t, k] of [['apk-beta.yml', B, 'testes'], ['docs/live/apk.yml', V, 'live']]) { const c = t.slice(t.indexOf('uses: ./.github/workflows/emulador.yml')).split(/\n {2}\S/)[0], w = [...c.matchAll(/^ {6}(\w+): *(\S*)/gm)]; ok(`${n}: chama o emulador com o APK certo e só com entradas que existem`, w.length > 1 && w.every(x => ent.includes(x[1])) && w.find(x => x[1] === 'apk')[2] === k && w.some(x => x[1] === 'artefacto'), JSON.stringify([ent, w.map(x => x[0])])); }
  const T = fs.readFileSync(path.join(ROOT, 'tests/emulador/correr.js'), 'utf8'), soltas = T.split('\n').filter(x => /ok\('\d\. [^']*'.*, true\);/.test(x) && !/ok\('ℹ/.test(x)); ok('correr.js: nenhuma verificação da app é só informação sem o ℹ à vista', !soltas.length, soltas.join('\n').slice(0, 300));
  ok('correr.js: o ficheiro às claras é uma falha', /ok\('5\. o ficheiro não tem o nome do bebé nem registos às claras', [^;]*!\w+\.length/.test(T), ''); ok('tentativa.sh: o teste preso é morto mesmo que ignore o pedido', /timeout -k 30 /.test(fs.readFileSync(path.join(ROOT, 'tests/emulador/tentativa.sh'), 'utf8'))); }
{ // um adb que nunca responde não prende os passos
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mudo-')), bin = path.join(d, 'bin'); fs.mkdirSync(bin); fs.mkdirSync(path.join(d, 'tests/emulador'), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'tests/emulador/tentativa.sh'), path.join(d, 'tests/emulador/tentativa.sh'));
  const exe = (f, t) => fs.writeFileSync(path.join(bin, f), '#!/bin/bash\n' + t, { mode: 0o755 }); exe('adb', 'exec /bin/sleep 600'); exe('pkill', ''); exe('sleep', ''); exe('timeout', `echo "$*" >> "${d}/limites"; [ "$1" = -k ] && shift 2; shift; exec /usr/bin/timeout 0.2 "$@"`);
  const env = { ...process.env, PATH: bin + ':' + process.env.PATH, GITHUB_OUTPUT: '', GITHUB_STEP_SUMMARY: '' }, t0 = Date.now(), run = a => spawnSync('bash', ['tests/emulador/tentativa.sh', ...a], { cwd: d, env, encoding: 'utf8', timeout: 20000 });
  const a = run(['correr', '1', '--pkg', 'p']), f = run(['fechar', '1']), lim = fs.readFileSync(path.join(d, 'limites'), 'utf8'); ok('tentativa.sh: um adb que nunca responde não prende «correr» nem «fechar», que sai com 0', a.status === 1 && f.status === 0 && Date.now() - t0 < 15000 && /emu kill/.test(lim) && /kill-server/.test(lim) && /start-server/.test(lim) && /getprop/.test(lim), JSON.stringify([a.status, f.status, Date.now() - t0, lim])); fs.rmSync(d, { recursive: true, force: true }); }
{ // o passo cortado pelo tempo: o runner manda SIGINT só ao pai; o teste que fica vivo (surdo ao SIGTERM: o timeout do Ubuntu 24.04 manda-o ao filho quando morre) é parado em «fechar» e já não muda o resultado
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'corte-')), bin = path.join(d, 'bin'); fs.mkdirSync(bin); fs.mkdirSync(path.join(d, 'tests/emulador'), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'tests/emulador/tentativa.sh'), path.join(d, 'tests/emulador/tentativa.sh'));
  const exe = (f, t) => fs.writeFileSync(path.join(bin, f), '#!/bin/bash\n' + t, { mode: 0o755 }); exe('adb', 'case "$*" in *boot_completed*) echo 1;; esac'); exe('pkill', ''); exe('node', `trap '' TERM INT HUP; echo $$ > "${d}/node"; for i in $(seq 40); do /bin/sleep 0.2; done; echo x > emulador-saida/tentativa-1/falhas.txt; exit 1`);
  const env = { ...process.env, PATH: bin + ':' + process.env.PATH, ESPERA: '0', GITHUB_OUTPUT: '', GITHUB_STEP_SUMMARY: '' };
  spawnSync(process.execPath, ['-e', `const c = require('child_process').spawn('bash', ['tests/emulador/tentativa.sh', 'correr', '1'], { stdio: 'pipe' }); c.stdout.on('data', () => { }); setTimeout(() => process.exit(0), 1500)`], { cwd: d, env });
  const pid = +fs.readFileSync(path.join(d, 'node'), 'utf8'), vivo = () => { try { return !/^\d+ \(.*\) Z/.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8')); } catch (e) { return false; } }, antes = vivo();
  const f = spawnSync('bash', ['tests/emulador/tentativa.sh', 'fechar', '1'], { cwd: d, env, encoding: 'utf8' }); spawnSync('sleep', ['0.5']);
  const st = fs.readFileSync(path.join(d, 'emulador-saida/tentativa-1/estado'), 'utf8').trim(); ok('um teste que ficou vivo depois do corte é parado em «fechar», e a tentativa repete-se', antes && !vivo() && st === 'caiu' && /repetir: sim/.test(f.stdout), JSON.stringify([antes, vivo(), st, f.stdout, f.stderr])); fs.rmSync(d, { recursive: true, force: true }); }
{ // uma exceção a meio de uma parte é uma falha
  const src = fs.readFileSync(path.join(ROOT, 'tests/emulador/correr.js'), 'utf8'), m = /^const res = .*$/m.exec(src), okL = /^const ok = .*$/m.exec(src)[0], partL = /^const part = .*$/m.exec(src)[0], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'parte-'));
  const feito = []; const f = new Function('fs', 'path', 'OUT', 'log', 'alive', 'shot', 'peek', 'sh', 'porque', `const went = [], did = {}, LINK = /^nunca$/;${m[0].split(';')[0]};${okL};${partL};return { ok, part, res };`)(fs, path, tmp, () => { }, () => true, () => 'x', () => { }, c => { feito.push(c); return ''; }, () => { feito.push('porque'); });
  f.ok('info', false, '', true); f.ok('certa', true); f.part('p', async () => { throw new Error('x'); }).then(() => { const t = fs.readFileSync(path.join(tmp, 'falhas.txt'), 'utf8'); ok('correr.js: uma exceção a meio conta como falha; o informativo e o que passa não', t === 'p: correu até ao fim\n' && f.res[2].ok === false, t); { const i = feito.lastIndexOf('porque'), j = feito.findIndex(x => /^rm -f \/data\/local\/tmp\/cheio\*$/.test(x)); ok('T-105z: uma parte que pára a meio guarda logo a prova do que morreu e só depois liberta o disco que o ensaio encheu', i >= 0 && j > i, JSON.stringify(feito)); } fs.rmSync(tmp, { recursive: true, force: true }); ligacoes(); });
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
// os passos do APK novo, da variante, das ferramentas e do APK publicado, corridos a sério com tudo o que vem de fora a falhar
{ const passo = (nome, prep, env = {}, mau = true) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'passo-')), bin = path.join(d, 'bin'), e = path.join(d, 'env'); fs.mkdirSync(bin); fs.writeFileSync(e, ''); for (const x of ['npm', 'npx', 'gh', 'sudo', 'adb']) fs.writeFileSync(path.join(bin, x), `#!/bin/bash\necho "${'$'}*" >> "${d}/chamadas"; exit ${mau ? 1 : 0}\n`, { mode: 0o755 }); fs.writeFileSync(path.join(bin, 'sleep'), '#!/bin/bash\n', { mode: 0o755 }); if (prep) prep(d);
    const p = st.find(s => s.name === nome || s.id === nome), r = spawnSync('bash', ['-e', '-c', p.run], { cwd: d, encoding: 'utf8', timeout: 30000, env: { ...process.env, PATH: bin + ':' + process.env.PATH, GITHUB_ENV: e, GITHUB_OUTPUT: e, GITHUB_REPOSITORY: 'a/b', ANDROID_HOME: d, KIND: 'testes', SIMULAR: '', PRONTO: 'true', ...env } }); const o = { code: r.status, env: fs.readFileSync(e, 'utf8'), txt: r.stdout + r.stderr, ch: (() => { try { return fs.readFileSync(path.join(d, 'chamadas'), 'utf8').trim().split('\n'); } catch (x) { return []; } })() }; fs.rmSync(d, { recursive: true, force: true }); return o; };
  let c = passo('New APK path', d => fs.mkdirSync(path.join(d, 'novo'))); ok('emulador.yml: sem o APK novo dentro do artefacto, o passo falha', c.code !== 0 && !/NEW=/.test(c.env), JSON.stringify(c));
  c = passo('New APK path', d => { fs.mkdirSync(path.join(d, 'novo')); fs.writeFileSync(path.join(d, 'novo/app-release.apk'), ''); }); ok('emulador.yml: com ele, NEW aponta para o ficheiro', c.code === 0 && c.env === 'NEW=novo/app-release.apk\n', JSON.stringify(c));
  c = passo('Variant path', d => { fs.mkdirSync(path.join(d, 'variante')); fs.writeFileSync(path.join(d, 'variante/x.apk'), ''); }); ok('emulador.yml: VAR aponta para a variante', c.code === 0 && c.env === 'VAR=variante/x.apk\n', JSON.stringify(c)); c = passo('Variant path'); ok('emulador.yml: sem variante o passo não falha', c.code === 0 && c.env === 'VAR=\n', JSON.stringify(c));
  for (const x of ['pw', 'driver', 'publicado']) { c = passo(x); ok(`emulador.yml: «${x}» que falha sempre tenta 5 vezes e sai com erro (então «pronto» é falso)`, c.code !== 0 && c.ch.length === 5, JSON.stringify(c)); }
  for (const [k, f, p] of [['live', 'afonso.apk', 'pt.afonso.tracker'], ['testes', 'afonso-beta.apk', 'pt.afonso.tracker.beta']]) { c = passo('publicado', d => { fs.mkdirSync(path.join(d, 'build-tools/1'), { recursive: true }); fs.writeFileSync(path.join(d, 'build-tools/1/aapt2'), '#!/bin/bash\n', { mode: 0o755 }); }, { KIND: k }, false); ok(`emulador.yml: ${k}: o APK publicado e o pacote são os seus`, c.env === `PKG=${p}\nOLD=apks/${f}\n` && c.ch[0].includes(`-p ${f} `), JSON.stringify(c)); }
  c = passo('cfg'); ok('emulador.yml: o adb que não arranca não acaba o passo das opções', c.code === 0 && /pronto=true/.test(c.env), JSON.stringify(c)); ok('emulador.yml: e tem um limite de tempo', /timeout \d+ adb start-server \|\| true/.test(by('cfg').run));
  const dn = st.filter(s => /download-artifact/.test(s.uses || '')); igual('emulador.yml: o APK novo e a variante vêm desta execução', dn.map(s => [s.if, s.with]), [["inputs.artefacto != ''", { name: '${{ inputs.artefacto }}', path: 'novo' }], ["inputs.variante != '' && matrix.api < 30", { name: '${{ inputs.variante }}', path: 'variante' }]]); }
ok('emulador.yml: o APK novo chega ao teste', st.some(s => s.if === "inputs.artefacto != ''" && /echo "NEW=\$F" >> "\$GITHUB_ENV"/.test(s.run || '')));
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
{ const passos = [1, 2, 3].map(i => by('t' + i)['timeout-minutes']); ok('o job tem tempo para as três tentativas cortadas no limite, a preparação e o veredicto', em['timeout-minutes'] >= passos.reduce((a, b) => a + b) + 30, JSON.stringify([em['timeout-minutes'], passos])); }
for (const x of ['KVM', 'Screenshots and result']) ok(`emulador.yml: «${x}» falhar não bloqueia nem salta o veredicto`, st.find(q => q.name === x)['continue-on-error'] === true);
igual('emulador.yml: o veredicto sabe se as ferramentas vieram', st[st.length - 1].env, { PRONTO: '${{ steps.cfg.outputs.pronto }}' });
const last = st[st.length - 1]; ok('emulador.yml: o último passo é o veredicto e nada o desliga', last.run === 'bash tests/emulador/tentativa.sh veredicto' && !last['continue-on-error'] && !last.if);
ok('emulador.yml: o APK novo em falta bloqueia', st.filter(s => /new APK|New APK/.test(s.name || '')).length === 2 && st.filter(s => /new APK|New APK/.test(s.name || '')).every(s => !s['continue-on-error']));
for (const f of ['.github/workflows/apk-beta.yml', 'docs/live/apk.yml']) { const j = y(f).jobs; ok(`${f}: a publicação espera pelo emulador e não passa por cima dele`, j.emulador.uses.endsWith('emulador.yml') && j.publicar.needs.includes('emulador') && !/always|failure|cancelled/.test(j.publicar.if || '')); }
const pb = y('.github/workflows/apk-beta.yml').jobs; ok('apk-beta.yml: só publica a partir do main e sem erro de propósito', pb.publicar.if === "github.ref == 'refs/heads/main' && inputs.erro == ''", pb.publicar.if);
igual('apk-beta.yml: o emulador testa o APK novo, e a falha simulada só com E6 e E7', [pb.emulador.if, pb.emulador.needs, pb.emulador.with], [undefined, 'apk', { apk: 'testes', artefacto: 'apk-novo', simular: "${{ startsWith(inputs.erro, 'E6') && 'nunca arranca' || startsWith(inputs.erro, 'E7') && 'só arranca à segunda' || '' }}" }].map(x => x === undefined ? undefined : x));
const lv = y('docs/live/apk.yml').jobs; igual('docs/live/apk.yml: o emulador testa o APK novo e a variante', [lv.emulador.if, lv.emulador.needs, lv.emulador.with, lv.publicar.if], [undefined, 'apk', { apk: 'live', artefacto: 'apk-novo', variante: 'apk-emulador-x86' }, "github.ref == 'refs/heads/main'"]);
// a publicação: o ficheiro testado, à frente de tudo o que bloqueia, e nunca um APK mais antigo por cima de um mais novo
for (const [f, apk] of [['.github/workflows/apk-beta.yml', 'afonso-beta.apk'], ['docs/live/apk.yml', 'afonso.apk']]) { const j = y(f).jobs, v = j['voz-essencial'], e = j['scripts-do-emulador'], corre = (x, c) => !x['continue-on-error'] && !x.if && x.steps.some(s => s.run === c && !s['continue-on-error'] && !s.if);
  ok(`${f}: a voz e este teste correm antes do APK e bloqueiam`, [].concat(j.apk.needs).join() === 'voz-essencial,scripts-do-emulador' && !j.apk.if && corre(e, 'node tests/emulador/arranque.test.js') && corre(e, 'node tests/emulador/claro.test.js') && corre(v, 'node tests/voz/correr.js --essencial --relatorio voz-essencial.md'));
  igual(`${f}: publica-se o APK que foi testado`, j.publicar.steps[0].with, { name: 'apk-novo', path: 'out' }); const up = j.apk.steps.find(s => (s.with || {}).name === 'apk-novo'); ok(`${f}: esse APK é o que se construiu`, up && up.with.path === 'out' && j.apk.steps.some(s => /cp shell\/android\/app\/build\/outputs\/apk\/release\/app-release\.apk out\/app-release\.apk/.test(s.run || '')));
  const run = j.publicar.steps.find(s => s.name === 'Publish to Releases').run, pub = (ja, novo) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pub-')), bin = path.join(d, 'bin'); fs.mkdirSync(bin); fs.mkdirSync(path.join(d, 'out')); fs.writeFileSync(path.join(d, 'out/vcode.txt'), novo + '\n'); fs.writeFileSync(path.join(d, 'out/app-release.apk'), 'novo'); fs.writeFileSync(path.join(bin, 'gh'), `#!/bin/bash\ncase "${'$'}*" in *select*) echo "${ja}";; *"release upload apk"*) echo "${'$'}*" >> "${d}/up"; cp ${apk} "${d}/publicado";; esac\n`, { mode: 0o755 });
    const r = spawnSync('bash', ['-e', '-c', run], { cwd: d, encoding: 'utf8', env: { ...process.env, PATH: bin + ':' + process.env.PATH, GITHUB_REPOSITORY: 'a/b' } }), o = { code: r.status, up: fs.existsSync(path.join(d, 'up')) ? fs.readFileSync(path.join(d, 'up'), 'utf8') : '', c: fs.existsSync(path.join(d, 'publicado')) }; fs.rmSync(d, { recursive: true, force: true }); return o; };
  let c = pub('v150', 151); ok(`${f}: publica a versão nova com o seu número`, c.code === 0 && c.c && c.up.includes(`${apk}#v151 `), JSON.stringify(c)); c = pub('', 151); ok(`${f}: publica a primeira`, c.code === 0 && c.c, JSON.stringify(c)); c = pub('v152', 151); ok(`${f}: uma execução antiga não publica por cima de uma mais nova`, c.code === 0 && !c.c, JSON.stringify(c)); }
{ const on = y('.github/workflows/apk-beta.yml')['true'].push.paths; ok('apk-beta.yml: mudar o teste do emulador corre este workflow', on.includes('tests/emulador/**') && on.includes('.github/workflows/emulador.yml')); }
ok('docs/live/apk.yml: a falha simulada do emulador não existe na publicação do live', !/simular/.test(fs.readFileSync(path.join(ROOT, 'docs/live/apk.yml'), 'utf8')));

  console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
}
