'use strict';
// T-102b: site e APK, de testes e live, só saem com «Verificar tudo» verde no mesmo commit. GitHub imitado; nada sai daqui.
const http = require('http'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../..'), S = 'a'.repeat(40), O = 'b'.repeat(40); let n = 0, bad = 0;
const PUB = /release\s+(upload|create|edit)\s+(-\S+\s+)*["']?(apk\b|\$)|releases\/\S*assets/;
const ok = (t, c, d) => { n++; if (!c) bad++; console.log(`${c ? '✓' : '✗'} ${t}${c || d === undefined ? '' : ' · ' + JSON.stringify(d)}`); };
const y = f => JSON.parse(execFileSync('python3', ['-c', 'import yaml,json,sys; print(json.dumps(yaml.safe_load(open(sys.argv[1])), default=str))', path.join(ROOT, f)], { encoding: 'utf8' }));
const ex = (conclusion, o = {}) => ({ id: 1, head_sha: S, status: conclusion ? 'completed' : 'in_progress', conclusion: conclusion || null, html_url: 'u', run_attempt: 1, ...o });
(async () => {
  let resp, pedidos = 0, urls = []; const srv = http.createServer((q, r) => { pedidos++; urls.push(q.url); const x = typeof resp === 'function' ? resp(pedidos, q.url) : resp; if (x === 'cai') return q.socket.destroy(); r.writeHead(x.code || 200, { 'content-type': 'application/json' }); r.end(x.txt !== undefined ? x.txt : JSON.stringify({ workflow_runs: x })); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const api = `http://127.0.0.1:${srv.address().port}`;
  const corre = (r, espera = '0', sha = S, vazio = '10') => new Promise(k => { resp = r; pedidos = 0; const c = spawn('node', [path.join(ROOT, 'tools/porta-verificar.js'), '--repo', 'a/b', '--sha', sha, '--espera', espera, '--sem-execucao', vazio, '--passo', '0.05', '--api', api], { env: { ...process.env, GH_TOKEN: '', NO_PROXY: '127.0.0.1' } }); let t = ''; c.stdout.on('data', d => t += d); c.stderr.on('data', d => t += d); c.on('close', code => k({ code, t: t.trim(), pedidos })); });
  const nega = async (t, r, e, sha) => { const x = await corre(r, e, sha); ok('não publica: ' + t, x.code === 1 && /::error::/.test(x.t), x); };
  let x = await corre([ex('success')]); ok('publica com a verificação verde neste commit', x.code === 0, x);
  ok('pergunta pelo «Verificar tudo» deste commit, e não por outro workflow', urls.every(u => u.startsWith(`/repos/a/b/actions/workflows/verificar.yml/runs?head_sha=${S}`)), urls);
  for (const c of ['failure', 'cancelled', 'timed_out', 'skipped', 'neutral', 'action_required', 'stale', 'startup_failure']) await nega('acabou em ' + c, [ex(c)]);
  await nega('nenhuma execução', []); await nega('verde só noutro commit (o filtro do GitHub não chega)', [ex('success', { head_sha: O })]);
  await nega('a mais recente falhou, uma antiga passou', [ex('success', { id: 1 }), ex('failure', { id: 2 })]); await nega('a mais recente está a correr, uma antiga passou', [ex('success', { id: 1 }), ex('', { id: 2 })]);
  await nega('repetiram uma execução antiga e essa repetição, a mais recente, falhou', [ex('success', { id: 2, run_started_at: '2026-12-22T10:00:00Z' }), ex('failure', { id: 1, run_attempt: 2, run_started_at: '2026-12-22T11:00:00Z' })]);
  { const t = Date.now(); x = await corre([], '1', S, '0.005'); ok('sem execução neste commit, recusa sem gastar a espera toda e diz o que fazer', x.code === 1 && Date.now() - t < 20000 && /Lança «Verificar tudo»/.test(x.t), x); }
  x = await corre([ex('failure', { id: 1 }), ex('success', { id: 2 })]); ok('publica quando a mais recente passou', x.code === 0, x);
  await nega('GitHub responde 403', { code: 403, txt: '{}' }); await nega('GitHub responde 500', { code: 500, txt: '' }); await nega('resposta que não é JSON', { txt: '<html>' }); await nega('resposta sem a lista', { txt: '{}' }); await nega('sem ligação', 'cai');
  await nega('sha curto', [ex('success')], '0', 'abc1234'); await nega('limite de espera inválido', [ex('success')], 'xx');
  x = await corre(k => k < 3 ? [ex('')] : [ex('success')], '1'); ok('espera pela verificação que ainda corre e publica quando acaba verde', x.code === 0 && x.pedidos === 3, x);
  x = await corre(k => k < 3 ? 'cai' : [ex('success')], '1'); ok('uma falha de rede passageira não impede para sempre', x.code === 0, x);
  x = await corre(k => k < 3 ? [ex('')] : [ex('failure')], '1'); ok('espera e recusa quando acaba vermelha', x.code === 1 && x.pedidos === 3, x);
  await nega('a espera acaba sem resultado', [ex('')], '0.005');
  srv.close();
  // «Verificar tudo» corre todas as zonas, com as provas longas, e nada o dá por verde sem estar
  const vw = y('.github/workflows/verificar.yml'), zs = execFileSync('node', [path.join(ROOT, 'tools/verificar.js'), '--lista'], { encoding: 'utf8' }).split('\n').filter(l => /^[a-z]+ +\S/.test(l) && !l.startsWith("*")).map(l => l.split(' ')[0]).sort();
  ok('verificar.yml corre todas as zonas', zs.length >= 9 && JSON.stringify([...vw.jobs.zona.strategy.matrix.zona].sort()) === JSON.stringify(zs), [vw.jobs.zona.strategy.matrix, zs]);
  ok('verificar.yml: nada o deixa verde com uma falha', !/continue-on-error|\|\| *true|\|\| *:/.test(fs.readFileSync(path.join(ROOT, '.github/workflows/verificar.yml'), 'utf8')) && Object.values(vw.jobs).every(j => !('if' in j)) && vw.jobs.zona.steps.some(s => !('if' in s) && /set -o pipefail\n.*verificar\.js --tudo --zona/.test(s.run || '')));
  // os workflows: tudo o que publica depende da porta, sem forma de a saltar
  const porta = y('.github/workflows/porta.yml'), pj = porta.jobs.verificado, st = pj.steps[pj.steps.length - 1];
  ok('porta.yml corre a porta para o commit em causa e nada a desliga', st.run === 'node tools/porta-verificar.js --repo "$GITHUB_REPOSITORY" --sha "$GITHUB_SHA" --espera 90' && !('if' in pj) && !('continue-on-error' in pj) && pj.steps.every(s => !('if' in s) && !('continue-on-error' in s)), pj);
  const pub = { '.github/workflows/pages.yml': ['deploy'], '.github/workflows/apk-beta.yml': ['porta', 'publicar'], 'docs/live/apk.yml': ['publicar'] };
  // o apk.yml que está no .github só muda quando se publica no live: a partir daí tem de ser o de docs/live
  const igualLive = +(fs.readFileSync(path.join(ROOT, 'web/extras.js'), 'utf8').match(/APP_VER = (\d+)/) || [0, 999])[1] >= 102; if (igualLive) pub['.github/workflows/apk.yml'] = ['publicar'];
  // uma ação de terceiros podia publicar sem a porta: só as conhecidas, em todos os workflows (a do emulador só faz de telemóvel)
  for (const f of [...fs.readdirSync(path.join(ROOT, '.github/workflows')).map(x => '.github/workflows/' + x), ...fs.readdirSync(path.join(ROOT, 'docs/live')).filter(x => x.endsWith('.yml')).map(x => 'docs/live/' + x)]) {
    const fora = Object.values(y(f).jobs).flatMap(j => [j, ...(j.steps || [])]).map(s => s.uses).filter(u => u && !/^(actions\/(checkout|setup-node|setup-java|setup-python|cache|upload-artifact|download-artifact|configure-pages|upload-pages-artifact|deploy-pages)@v\d+|reactivecircus\/android-emulator-runner@v2|\.\/\.github\/workflows\/(porta|emulador)\.yml)$/.test(u)); ok(`${f}: só ações conhecidas (uma de terceiros podia publicar)`, !fora.length, fora); }
  for (const [f, js] of Object.entries(pub)) { const w = y(f), v = w.jobs.verificado || {};
    ok(`${f}: chama a porta, com licença para ler as execuções`, v.uses === './.github/workflows/porta.yml' && !('if' in v) && w.permissions.actions === 'read', [v, w.permissions]);
    for (const j of js) ok(`${f}: «${j}» espera pela porta`, [].concat(w.jobs[j].needs).includes('verificado') && !/always|failure|cancelled/.test(w.jobs[j].if || ''), w.jobs[j].needs);
    if (f.endsWith('pages.yml')) ok(`${f}: só publica a partir do main`, w.jobs.deploy.if === "github.ref == 'refs/heads/main'");
    const solto = Object.entries(w.jobs).filter(([k, j]) => !js.includes(k) && (j.steps || []).some(s => /deploy-pages/.test(s.uses || '') || PUB.test(s.run || ''))).map(([k]) => k); ok(`${f}: nenhum outro trabalho publica`, !solto.length, solto); }
  // T-105z: o que uma publicação exige também está em «Verificar tudo»: senão só falha depois do push para o main (51910781385)
  { const { P } = require(path.join(ROOT, 'tools/verificar.js')), limpa = a => a.join(' ').replace(/ --relatorio \S+/g, ''), tem = new Set(P.map(p => limpa(p.cmd).replace(/ \{url\}/g, '')));
    for (const f of ['pages', 'apk-beta', 'apk']) { const w = y(`.github/workflows/${f}.yml`), c = Object.values(w.jobs).flatMap(j => j.steps || []).flatMap(s => (s.run || '').split('\n')).flatMap(l => l.match(/node tests\/[^|;&"']+/g) || []).map(x => limpa(x.trim().split(/\s+/)));
      const falta = c.filter(x => !tem.has(x)); ok(`${f}.yml: «Verificar tudo» corre os mesmos ensaios (${c.length})`, c.length > 5 && !falta.length, falta); } }
  // T-105g: publicar nos testes nunca pode arrancar o APK do live (aconteceu a 24/12 com a android-src-proximo)
  { const on = y('docs/live/apk.yml'), p = ((on.on || on.true || {}).push || {}).paths; ok('docs/live/apk.yml: só arranca quando o próprio ficheiro muda', JSON.stringify(p) === '[".github/workflows/apk.yml"]', p);
    ok('docs/live/publicar.sh: muda sempre o apk.yml', /echo "# live: versão .*>> \.github\/workflows\/apk\.yml/.test(fs.readFileSync(path.join(ROOT, 'docs/live/publicar.sh'), 'utf8'))); }
  const outros = fs.readdirSync(path.join(ROOT, '.github/workflows')).filter(f => !pub['.github/workflows/' + f] && f !== 'apk.yml' && new RegExp('deploy-pages|' + PUB.source).test(fs.readFileSync(path.join(ROOT, '.github/workflows', f), 'utf8'))); ok('nenhum outro workflow publica o site ou o APK', !outros.length, outros);
  console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
