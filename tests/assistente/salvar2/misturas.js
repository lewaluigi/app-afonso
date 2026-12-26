'use strict';
/* T-103u · Atualização cortada a meio: a app abre com alguns ficheiros da 102 e outros da nova. Uma toma dita por texto ou na conversa
   contínua nunca fica gravada sem confirmação nem se perde sem uma palavra; a app nunca fica em branco; o que estava guardado fica igual.
   Uso: node tests/assistente/salvar2/misturas.js [misturas ao acaso]   PARA=<pasta da app>  SEMENTE=<n> */
const L = require('./lib-ecras.js'), http = require('http'), fs = require('fs'), path = require('path');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
// T-104x: DE=<commit> mistura com outra versão que chegou a telemóveis (a998118 e 9c47843: a dose vinha escrita no campo; 3c1b154: a 103)
const DE = process.env.DE || '', velha = DE ? (() => { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'v-')); require('child_process').execSync(`git archive ${DE} web-beta | tar -x -C "${d}"`, { cwd: path.join(__dirname, '../../..') }); return path.join(d, 'web-beta'); })() : process.env.LIVE && fs.existsSync(path.join(process.env.LIVE, 'v102/web')) ? path.join(process.env.LIVE, 'v102/web') : (() => { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'v102-')); require('child_process').execSync(`git archive 81bf9bf web | tar -x -C "${d}"`, { cwd: path.join(__dirname, '../../..') }); return path.join(d, 'web'); })();
const nova = process.env.PARA || path.join(L.RAIZ, 'web-beta'), FRASE = 'dei 5 ml de brufen agora';
let sd = +process.env.SEMENTE || 1031; const rnd = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648;
const F = fs.readdirSync(nova).filter(f => /\.(js|css|html)$/.test(f) && !/^(sw|ver|privacidade|instalar)/.test(f)), muda = F.filter(f => !fs.existsSync(path.join(velha, f)) || !fs.readFileSync(path.join(velha, f)).equals(fs.readFileSync(path.join(nova, f))));
// as três peças da rede de medicamentos; com as três velhas é a versão velha que trata a frase
const velhaRede = +(/const APP_NET = (\d+)/.exec(fs.readFileSync(path.join(velha, 'app.js'), 'utf8')) || [0, 0])[1];
const REDE = ['app.js', 'ledger.js', 'rede.js'];
(async () => {
  const b = await L.chromium.launch({ args: ['--no-proxy-server'] });
  // um ficheiro velho de cada vez, um novo de cada vez, e misturas ao acaso
  const M = [...muda.map(f => ['só ' + f + ' velho', [f]]), ...muda.map(f => ['só ' + f + ' novo', muda.filter(x => x !== f)])];
  // as três peças da rede de medicamentos, em todas as combinações
  if (DE) for (let k = 1; k < 8; k++) for (const resto of [false, true]) { const v = REDE.filter((f, i) => k >> i & 1); M.push(['velhos: ' + v.join(' ') + (resto ? ' e o resto' : ''), resto ? [...muda.filter(f => !REDE.includes(f)), ...v] : v]); }
  for (let i = 0, n = +process.argv[2] || 24; i < n; i++) { const p = [.2, .5, .8][i % 3], v = muda.filter(() => rnd() < p); M.push(['ao acaso ' + i + ', velhos: ' + v.join(' '), v]); }
  const C = { 'com confirmação': 0, 'com aviso': 0, 'recompõe-se': 0, '102 inteira nas frases': 0 };
  for (const [nome, velhos] of M) for (const modo of ['texto', 'conversa']) {
    const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).slice(1) || 'index.html'; fs.readFile(path.join(velhos.includes(p) ? velha : nova, p), (e, x) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(x); }); }); await new Promise(k => srv.listen(0, '127.0.0.1', k));
    const c = await b.newContext({ serviceWorkers: 'block', timezoneId: 'Europe/Lisbon', locale: 'pt-PT' }), q = await c.newPage(), er = [], al = []; q.on('pageerror', e => er.push(e.message)); q.on('dialog', d => { al.push(d.message()); d.accept().catch(() => { }); });
    await c.addInitScript(() => { if (localStorage.getItem('_sem')) return; const now = Date.now(), d = new Date(now).toISOString().slice(0, 7); localStorage.setItem('_sem', '1'); for (const [k, v] of Object.entries({ me: 'Mãe', ver: 999, lang: 'pt', recs: [{ id: 'settings', k: 'settings', name: 'Bebé', birth: d + '-01', u: 1 }, { id: 'velho', k: 'med', name: 'Ben-u-ron', dose: '2 ml', ts: now - 30 * 36e5, u: 1, by: 'Mãe' }] })) if (k !== 'recs') { localStorage.setItem('bt:' + k, JSON.stringify(v)); localStorage.setItem('btb:' + k, JSON.stringify(v)); } });
    await q.goto(`http://127.0.0.1:${srv.address().port}/`).catch(() => { }); await q.waitForTimeout(1300);
    const est = () => q.evaluate(() => ({ half: !!document.querySelector('#half'), ecra: document.body.innerText.trim().length, meds: (() => { try { return [...recs.values()].filter(r => r.k === 'med' && !r.x && /brufen/i.test(r.name || '')).length; } catch (e) { return -1; } })() })).catch(e => ({ e: e.message }));
    const id = nome + ' [' + modo + ']'; let a = await est(); for (let i = 0; i < 30 && !a.half && !(a.ecra > 60); i++) { await q.waitForTimeout(300); a = await est(); } // a app pode estar a pedir tudo outra vez
    if (a.half || /half an update/.test(er.join())) { C['recompõe-se']++; L.ok(id + ': diz que a atualização ficou a meio', a.half || a.ecra > 60, [a, er]); await c.close(); srv.close(); continue; }
    L.ok(id + ': a app abre com alguma coisa no ecrã', a.ecra > 60, [a, er.slice(0, 3)]);
    if (a.ecra > 60) {
      // T-104p: os ficheiros que usam medidas.js não param sem ele (a página velha não o pede), com um peso já guardado
      const peso = await q.evaluate(() => { const o = []; try { recs.set('g0', { id: 'g0', k: 'growth', kg: 3.2, ts: Date.now() - 36e5, u: 1, by: 'Mãe' }); cache = {}; render(true); weightPoints(); lgSubmit('pesa 2715 e mede 51 cm', false); const s = document.querySelector('#sheet [data-a="lgsave"]'); if (s) s.click(); } catch (e) { o.push(e.message); } try { recs.delete('g0'); for (const [i, r] of [...recs]) if (r.k === 'growth') recs.delete(i); cache = {}; document.body.classList.remove('open'); document.querySelector('#sheet').innerHTML = ''; lgDraft = []; lgCtx = null; render(true); } catch (e) { o.push(e.message); } return o; }); L.ok(id + ': T-104p um peso não para a app', ![...peso, ...er].some(x => /\bms[A-Z]\w* is not defined/.test(x)), [peso, er.slice(0, 3)]);
      const e = await q.evaluate(([f, m]) => { try { m === 'conversa' ? lgTalk(f) : lgSubmit(f, false); } catch (e) { return e.message; } }, [FRASE, modo]); await q.waitForTimeout(500);
      for (let i = 0; i < 4; i++) { const k = await q.$('[data-a="lgsave"]:visible'); if (!k) break; await k.click().catch(() => { }); await q.waitForTimeout(350); if (await q.$('.mdbig:visible, [data-a="mdok"]:visible')) break; }
      a = await est(); const t = await q.evaluate(() => document.body.innerText), conf = /Confirma a toma|Confirmar toma/.test(t), aviso = al.some(x => /ficou a meio/.test(x)), V = velhos.includes('ledger.js') && velhos.includes('app.js'), escrita = await q.evaluate(() => { const e = document.querySelector('#sheet #mddose'); return e ? e.value : ''; });
      if (DE) { if (REDE.every(f => velhos.includes(f))) C['versão velha inteira na rede'] = (C['versão velha inteira na rede'] || 0) + 1; else L.ok(id + ': T-104x a dose não vem escrita', !escrita, [escrita]); L.ok(id + ': T-104x a frase não se perde', conf || aviso, [a, e, er.slice(0, 2), t.slice(-160)]); }
      // uma app.js de antes da regra da dose (rede 1) não serve ao ledger.js novo: a frase volta à caixa e a app diz porquê
      if (DE && velhaRede < 2 && velhos.includes('app.js') && !velhos.includes('ledger.js')) L.ok(id + ': T-104x com a app.js antiga a frase não é lida, e a app diz porquê', aviso && !conf, [a, er.slice(0, 2)]);
      if (V && !DE) { C['102 inteira nas frases']++; } else { L.ok(id + ': nada gravado sem confirmação', a.meds === 0, [a, er.slice(0, 2)]); L.ok(id + ': a toma pede confirmação ou a app diz que não a registou', conf || aviso, [a, e, er.slice(0, 2), t.slice(-160)]); C[conf ? 'com confirmação' : 'com aviso']++; }
    }
    { const f = er.filter(x => /(winOld|placeStart|famHeld|famAskSheet|profStart|svNewId) is not defined/.test(x)); L.ok(id + ': T-105u nenhum ficheiro novo chama o que o antigo não tem', !f.length, f.slice(0, 2)); }
    await c.close(); srv.close();
  }
  console.log('misturas:', JSON.stringify(C)); await L.fim(b);
})();
