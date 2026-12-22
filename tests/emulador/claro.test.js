'use strict';
/* Prova do verificador claro.js com ficheiros feitos pela própria app (bkMake), num Chrome:
     node tests/emulador/claro.test.js [--n 400]
   1. a mesma cópia cifrada n vezes (chave, sal e vetor novos): o verificador nunca acusa nada, e a procura antiga
      (/Emu|nappy|"recs"/ no ficheiro todo) acusa algumas por acaso, sempre dentro do base64;
   2. ficheiros estragados de propósito (sem cifra, nome às claras, só base64...): todos apanhados. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const { analisar } = require('./claro.js'); const N = +(process.argv[process.argv.indexOf('--n') + 1] || 0) || 400;
const ROOT = path.join(__dirname, '../../web-beta'); let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (d ? ' · ' + d : '')); };
(async () => {
  const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, p === '/' ? 'index.html' : p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }[path.extname(p === '/' ? '.html' : p) || '.html'] || 'text/html' }); r.end(b); }); }); await new Promise(k => srv.listen(0, '127.0.0.1', k));
  const b = await chromium.launch(), p = await b.newPage(); await p.addInitScript(() => localStorage.setItem('bt:me', '"Pai"')); await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForTimeout(500);
  const nome = 'Emu', nota = 'Nota secreta do teste', PASS = 'frase-do-teste-123';
  const files = await p.evaluate(async ([nome, nota, PASS, N]) => {
    setS({ name: nome, dob: '2026-10-20' }, true); for (let i = 0; i < 12; i++) put({ id: newId() + i, k: 'nappy', ts: Date.now() - (i + 1) * 36e5, w: 1 }, true); put({ id: newId(), k: 'note', ts: Date.now(), text: nota }, true);
    const o = []; for (let i = 0; i < N; i++) { const salt = bkB64(crypto.getRandomValues(new Uint8Array(16))), it = 250000; const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); o.push((await bkMake({ key, salt, it })).text); } return o;
  }, [nome, nota, PASS, N]);
  await b.close(); srv.close();
  const SEG = [nome, nota, PASS, 'nappy', '"recs"', '"text"'], velho = /Emu|nappy|"recs"/;
  const mal = files.map(f => analisar(f, SEG)).filter(x => x.length); ok(`${N} cópias cifradas pela app: nada às claras`, files.length === N && !mal.length, JSON.stringify(mal[0] || ''));
  const falsos = files.filter(f => velho.test(f)); const fora = falsos.filter(f => { const j = JSON.parse(f); return velho.test(JSON.stringify({ ...j, chk: 0, data: 0, kdf: { ...j.kdf, salt: 0 } })); });
  const len = files[0].length, esp = 1 - Math.pow(1 - 1 / 262144, len);
  ok('a procura antiga acusava cópias cifradas por acaso, só dentro do base64', fora.length === 0, `${falsos.length} de ${N} (${(100 * falsos.length / N).toFixed(1)}%); ficheiros de ${len} letras, por acaso esperam-se ${(100 * esp).toFixed(1)}%${falsos[0] ? `; exemplo: …${/.{12}(?:Emu|nappy).{12}/.exec(falsos[0])[0]}…` : ''}`);
  const J = JSON.parse(files[0]), mk = f => { const j = JSON.parse(files[0]); f(j); return JSON.stringify(j); }, claro = JSON.stringify({ recs: Array.from({ length: 12 }, () => ({ k: 'nappy', name: nome, text: nota })) });
  for (const [m, t] of [['os registos sem cifra, em base64', mk(j => { j.data.ct = Buffer.from(claro).toString('base64'); })], ['os registos sem cifra, em texto', mk(j => { j.data.ct = claro; })], ['um campo a mais com o nome do bebé', mk(j => { j.baby = nome; })], ['o nome dentro da parte cifrada, às claras', mk(j => { j.data.name = nome; })], ['uma nota no meio dos bytes cifrados', mk(j => { const c = Buffer.from(j.data.ct, 'base64'); c.write(nota, 300); j.data.ct = c.toString('base64'); })], ['os registos sem cifra, em UTF-16', mk(j => { j.data.ct = Buffer.from(claro, 'utf16le').toString('base64'); })], ['uma nota em UTF-16 no meio dos bytes cifrados', mk(j => { const c = Buffer.from(j.data.ct, 'base64'); c.write(nota, 300, 'utf16le'); j.data.ct = c.toString('base64'); })], ['a data com um texto', mk(j => { j.made = nome; })], ['a data de nascimento no lugar da data', mk(j => { j.made = 20261020; })], ['o nome no lugar do sal', mk(j => { j.kdf.salt = nome; })], ['o nome no lugar do número de registos', mk(j => { j.n = nome; })], ['sem a parte cifrada', mk(j => { delete j.data; })], ['o ficheiro vazio', ''], ['a lista de registos exportada', claro]])
    ok('apanhado: ' + m, analisar(t, SEG).length > 0, analisar(t, SEG).slice(0, 2).join(' | ').slice(0, 140));
  console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
