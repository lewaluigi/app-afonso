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
  exe('adb', `case "$*" in *boot_completed*) [ -e "${d}/vivo" ] && echo 1;; esac; [ -e "${d}/vivo" ]`);
  exe('sleep', `[ "$1" = preso ] && exec /bin/sleep 60; echo "$1" >> "${d}/esperas"`);
  exe('pkill', 'exit 0');
  exe('node', `while [ $# -gt 0 ]; do [ "$1" = --saida ] && S="$2"; [ "$1" = --pkg ] && P="$2"; shift; done; echo "$P $S" >> "${d}/corridas"
F=$(cat "${d}/modo"); case "$F" in passa) exit 0;; falha) echo x > "$S/falhas.txt"; exit 1;; cai) rm -f "${d}/vivo"; exit 1;; falha-e-cai) echo x > "$S/falhas.txt"; rm -f "${d}/vivo"; exit 1;; rebenta) exit 7;;
  parado) kill -9 $(ps -o ppid= -p $PPID) ;; parado-com-falha) echo x > "$S/falhas.txt"; kill -9 $(ps -o ppid= -p $PPID);; preso) sleep preso;; esac`);
  const out = path.join(d, 'out'), sh = a => { fs.writeFileSync(out, ''); const r = spawnSync('bash', ['tests/emulador/tentativa.sh', ...a], { cwd: d, encoding: 'utf8', env: { ...process.env, PATH: bin + ':' + process.env.PATH, GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: path.join(d, 'resumo'), ESPERA: '30', ...env } }); return { code: r.status, txt: r.stdout + r.stderr, out: Object.fromEntries(fs.readFileSync(out, 'utf8').split('\n').filter(Boolean).map(l => l.split('='))) }; };
  let corridas = 0;
  for (let i = 1; i <= 3; i++) {
    const m = plano[i - 1]; corridas++;
    if (m && m !== 'nada') { fs.writeFileSync(path.join(d, 'modo'), m); if (m !== 'mudo') fs.writeFileSync(path.join(d, 'vivo'), ''); sh(['correr', String(i), '--pkg', 'p']); }
    try { fs.unlinkSync(path.join(d, 'vivo')); } catch (e) { }
    if (sh(['fechar', String(i)]).out.repetir !== 'sim') break;
  }
  const v = sh(['veredicto']), esperas = fs.existsSync(path.join(d, 'esperas')) ? fs.readFileSync(path.join(d, 'esperas'), 'utf8').split('\n').filter(x => +x >= 30).map(Number) : [];
  const testes = fs.existsSync(path.join(d, 'corridas')) ? fs.readFileSync(path.join(d, 'corridas'), 'utf8').trim().split('\n') : [];
  fs.rmSync(d, { recursive: true, force: true });
  return { corridas, bloqueia: v.code !== 0, estado: v.out.estado, txt: v.txt, esperas, testes };
}
const caso = (plano, corridas, estado, env) => { const r = corre(plano, env); ok(`[${plano.join(', ') || 'nada chegou a correr'}] → ${corridas} tentativa(s), ${estado}, ${estado === 'falhou' ? 'bloqueia' : 'não bloqueia'}`, r.corridas === corridas && r.estado === estado && r.bloqueia === (estado === 'falhou'), JSON.stringify(r)); return r; };

let r = caso(['passa'], 1, 'passou'); ok('uma tentativa que passa não espera', !r.esperas.length); ok('os argumentos chegam ao teste, cada tentativa na sua pasta', r.testes[0] === 'p emulador-saida/tentativa-1', r.testes[0]);
r = caso(['falha', 'passa', 'passa'], 1, 'falhou'); ok('uma falha da app não é repetida até passar', r.testes.length === 1);
caso(['rebenta', 'passa'], 1, 'falhou');
caso(['falha-e-cai', 'passa'], 1, 'falhou');
caso(['parado-com-falha', 'passa'], 1, 'falhou');
caso(['preso', 'passa'], 1, 'falhou', { LIMITE: '1s' });
r = caso(['nada', 'nada', 'nada'], 3, 'indisponivel'); ok('entre tentativas espera cada vez mais', r.esperas.join() === '30,60', r.esperas.join());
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

// os workflows usam mesmo isto
const y = f => JSON.parse(execFileSync('python3', ['-c', 'import yaml,json,sys; print(json.dumps(yaml.safe_load(open(sys.argv[1])), default=str))', path.join(ROOT, f)], { encoding: 'utf8' }));
const em = y('.github/workflows/emulador.yml').jobs.emulador, st = em.steps, by = id => st.find(s => s.id === id) || {};
for (const i of [1, 2, 3]) {
  const t = by('t' + i), f = by('f' + i);
  ok(`emulador.yml, tentativa ${i}: arranca do zero, a falha não acaba o job, e corre tentativa.sh`, /android-emulator-runner/.test(t.uses || '') && t['continue-on-error'] === true && t.with['force-avd-creation'] === true && new RegExp(`tentativa\\.sh correr ${i} `).test(t.with.script) && f.run === `bash tests/emulador/tentativa.sh fechar ${i}`);
  ok(`emulador.yml, tentativa ${i}: só corre quando faz falta`, i === 1 ? t.if === f.if && /pronto/.test(t.if) : t.if === f.if && t.if === `steps.f${i - 1}.outputs.repetir == 'sim'`, t.if);
}
const cfg = by('cfg').run || '', lim = +(/ T=(\d+)/.exec(cfg) || [])[1];
ok('emulador.yml: sem snapshot e com mais tempo para arrancar', /[" ]-no-snapshot /.test(cfg) && lim >= 1200, cfg.slice(0, 200));
ok('emulador.yml: o tempo do job chega para as três tentativas', em['timeout-minutes'] >= 3 * lim / 60 + 35 + 10 && [1, 2, 3].every(i => by('t' + i)['timeout-minutes'] >= lim / 60 + 35));
const last = st[st.length - 1]; ok('emulador.yml: o último passo é o veredicto e nada o desliga', last.run === 'bash tests/emulador/tentativa.sh veredicto' && !last['continue-on-error'] && !last.if);
ok('emulador.yml: o APK novo em falta bloqueia', st.filter(s => /new APK|New APK/.test(s.name || '')).length === 2 && st.filter(s => /new APK|New APK/.test(s.name || '')).every(s => !s['continue-on-error']));
for (const f of ['.github/workflows/apk-beta.yml', 'docs/live/apk.yml']) { const j = y(f).jobs; ok(`${f}: a publicação espera pelo emulador e não passa por cima dele`, j.emulador.uses.endsWith('emulador.yml') && j.publicar.needs.includes('emulador') && !/always|failure|cancelled/.test(j.publicar.if || '')); }
const pb = y('.github/workflows/apk-beta.yml').jobs; ok('apk-beta.yml: um APK com erro de propósito nunca é publicado', /inputs\.erro == ''/.test(pb.publicar.if));
ok('docs/live/apk.yml: a falha simulada do emulador não existe na publicação do live', !/simular/.test(fs.readFileSync(path.join(ROOT, 'docs/live/apk.yml'), 'utf8')));

console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
