'use strict';
// T-102b: site e APK, de testes e live, só saem com «Verificar tudo» verde no mesmo commit. GitHub imitado; nada sai daqui.
const http = require('http'), path = require('path'), fs = require('fs'), { spawn, execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '../..'), S = 'a'.repeat(40), O = 'b'.repeat(40); let n = 0, bad = 0;
const ok = (t, c, d) => { n++; if (!c) bad++; console.log(`${c ? '✓' : '✗'} ${t}${c || d === undefined ? '' : ' · ' + JSON.stringify(d)}`); };
const y = f => JSON.parse(execFileSync('python3', ['-c', 'import yaml,json,sys; print(json.dumps(yaml.safe_load(open(sys.argv[1])), default=str))', path.join(ROOT, f)], { encoding: 'utf8' }));
const ex = (conclusion, o = {}) => ({ id: 1, head_sha: S, status: conclusion ? 'completed' : 'in_progress', conclusion: conclusion || null, html_url: 'u', run_attempt: 1, ...o });
(async () => {
  let resp, pedidos = 0; const srv = http.createServer((q, r) => { pedidos++; const x = typeof resp === 'function' ? resp(pedidos, q.url) : resp; if (x === 'cai') return q.socket.destroy(); r.writeHead(x.code || 200, { 'content-type': 'application/json' }); r.end(x.txt !== undefined ? x.txt : JSON.stringify({ workflow_runs: x })); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); const api = `http://127.0.0.1:${srv.address().port}`;
  const corre = (r, espera = '0', sha = S) => new Promise(k => { resp = r; pedidos = 0; const c = spawn('node', [path.join(ROOT, 'tools/porta-verificar.js'), '--repo', 'a/b', '--sha', sha, '--espera', espera, '--passo', '0.05', '--api', api], { env: { ...process.env, GH_TOKEN: '', NO_PROXY: '127.0.0.1' } }); let t = ''; c.stdout.on('data', d => t += d); c.stderr.on('data', d => t += d); c.on('close', code => k({ code, t: t.trim(), pedidos })); });
  const nega = async (t, r, e, sha) => { const x = await corre(r, e, sha); ok('não publica: ' + t, x.code === 1 && /::error::/.test(x.t), x); };
  let x = await corre([ex('success')]); ok('publica com a verificação verde neste commit', x.code === 0, x);
  for (const c of ['failure', 'cancelled', 'timed_out', 'skipped', 'neutral', 'action_required', 'stale', 'startup_failure']) await nega('acabou em ' + c, [ex(c)]);
  await nega('nenhuma execução', []); await nega('verde só noutro commit (o filtro do GitHub não chega)', [ex('success', { head_sha: O })]);
  await nega('a mais recente falhou, uma antiga passou', [ex('success', { id: 1 }), ex('failure', { id: 2 })]); await nega('a mais recente está a correr, uma antiga passou', [ex('success', { id: 1 }), ex('', { id: 2 })]);
  x = await corre([ex('failure', { id: 1 }), ex('success', { id: 2 })]); ok('publica quando a mais recente passou', x.code === 0, x);
  await nega('GitHub responde 403', { code: 403, txt: '{}' }); await nega('GitHub responde 500', { code: 500, txt: '' }); await nega('resposta que não é JSON', { txt: '<html>' }); await nega('resposta sem a lista', { txt: '{}' }); await nega('sem ligação', 'cai');
  await nega('sha curto', [ex('success')], '0', 'abc1234'); await nega('limite de espera inválido', [ex('success')], 'xx');
  x = await corre(k => k < 3 ? [ex('')] : [ex('success')], '1'); ok('espera pela verificação que ainda corre e publica quando acaba verde', x.code === 0 && x.pedidos === 3, x);
  x = await corre(k => k < 3 ? 'cai' : [ex('success')], '1'); ok('uma falha de rede passageira não impede para sempre', x.code === 0, x);
  x = await corre(k => k < 3 ? [ex('')] : [ex('failure')], '1'); ok('espera e recusa quando acaba vermelha', x.code === 1 && x.pedidos === 3, x);
  await nega('a espera acaba sem resultado', [ex('')], '0.005');
  srv.close();
  // os workflows: tudo o que publica depende da porta, sem forma de a saltar
  const porta = y('.github/workflows/porta.yml'), pj = porta.jobs.verificado, st = pj.steps[pj.steps.length - 1];
  ok('porta.yml corre a porta para o commit em causa e nada a desliga', st.run === 'node tools/porta-verificar.js --repo "$GITHUB_REPOSITORY" --sha "$GITHUB_SHA" --espera 90' && !pj.if && !pj['continue-on-error'] && pj.steps.every(s => !s.if && !s['continue-on-error']), pj);
  const pub = { '.github/workflows/pages.yml': ['deploy'], '.github/workflows/apk-beta.yml': ['porta', 'publicar'], 'docs/live/apk.yml': ['publicar'] };
  // o apk.yml que está no .github só muda quando se publica no live: a partir daí tem de ser o de docs/live
  const igualLive = +(fs.readFileSync(path.join(ROOT, 'web/extras.js'), 'utf8').match(/APP_VER = (\d+)/) || [0, 999])[1] >= 102; if (igualLive) pub['.github/workflows/apk.yml'] = ['publicar'];
  for (const [f, js] of Object.entries(pub)) { const w = y(f), v = w.jobs.verificado || {};
    ok(`${f}: chama a porta, com licença para ler as execuções`, v.uses === './.github/workflows/porta.yml' && !v.if && w.permissions.actions === 'read', [v, w.permissions]);
    for (const j of js) ok(`${f}: «${j}» espera pela porta`, [].concat(w.jobs[j].needs).includes('verificado') && !/always|failure|cancelled/.test(w.jobs[j].if || ''), w.jobs[j].needs);
    const solto = Object.entries(w.jobs).filter(([k, j]) => !js.includes(k) && (j.steps || []).some(s => /deploy-pages/.test(s.uses || '') || /release upload apk\b/.test(s.run || ''))).map(([k]) => k); ok(`${f}: nenhum outro trabalho publica`, !solto.length, solto); }
  const outros = fs.readdirSync(path.join(ROOT, '.github/workflows')).filter(f => !pub['.github/workflows/' + f] && f !== 'apk.yml' && /deploy-pages|release upload apk\b/.test(fs.readFileSync(path.join(ROOT, '.github/workflows', f), 'utf8'))); ok('nenhum outro workflow publica o site ou o APK', !outros.length, outros);
  console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
