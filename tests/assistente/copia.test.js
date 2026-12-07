'use strict';
/* Parte 3 (versão 99): cópia de segurança automática e cifrada, sem conta Google.
   - App Android (plugin BackupFolder simulado em apk-falso.js): pasta escolhida pela pessoa, uma cópia por dia e a cada
     20 registos mudados, ficam as 7 mais recentes; pasta sem acesso; aviso discreto depois de 7 dias.
   - Browser: a cópia é um ficheiro descarregado; lembrete no máximo uma vez por semana.
   - Repor: palavra-passe errada, ficheiro danificado, ficheiro que não é uma cópia, repor por cima de dados que já existem
     (sem duplicar, fica a versão mais recente, os apagados continuam apagados), repor num telemóvel limpo.
   - Dois bebés no mesmo telemóvel (versão 101): uma pasta para a app, cada bebé com as suas cópias.
   - As 5 línguas: nenhum texto novo fica em português em en, es e fr; no Brasil "senha".
   O relógio, as sementes e os dados de demonstração não são mudados: o "há 25 horas" e o "há 8 dias" são a data da
   última cópia guardada (LS 'bk'), como ficaria depois de o telemóvel estar parado esse tempo.
   Uso: node tests/assistente/copia.test.js [url] */
const { chromium } = require('playwright'); const { demo } = require('./demo.js'); const { ANDROID_TESTES } = require('./apk-falso.js');
const url = process.argv[2] || 'http://127.0.0.1:8767/';
let n = 0, fails = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('  ✗ ' + m); } };
const PASS = 'cegonha-azul-9', PASS8 = 'azul-123', LANGS = ['pt', 'pt-BR', 'en', 'es', 'fr'];
const PT_NEW = ['Cópia de segurança cifrada', 'Palavra-passe', 'Repor uma cópia', 'Escolher pasta', 'Ativar e descarregar', 'Junta os registos', 'Guarda-a num sítio', 'Última cópia', 'Escolher ficheiro'];

async function page(b, { lang = 'pt', apk = true, big = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: lang, timezoneId: 'Europe/Lisbon', acceptDownloads: true });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(lang => {
    if (location.protocol !== 'http:' || sessionStorage.getItem('s')) return;
    const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v));
    set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); localStorage.setItem('btp:lang', JSON.stringify(lang)); sessionStorage.setItem('s', '1');
  }, lang);
  if (apk) await p.addInitScript(ANDROID_TESTES, { bk: true });
  await p.goto('about:blank'); await p.goto(url); await p.waitForTimeout(400);
  const dm = demo(60, Date.now());
  await p.evaluate(([recs, s, big]) => { setS(s, true); for (const r of recs) put({ ...r }, true); if (big) document.documentElement.style.fontSize = '200%'; render(true); }, [dm.recs, { name: 'Bebé', dob: dm.settings.dob, meds: dm.settings.meds, solids: true }, big]);
  return p;
}
const act = (p, a, v) => p.evaluate(([a, v]) => (EXTRA_ACTIONS[a] || A[a])({ v }), [a, v]);
const toastTxt = p => p.evaluate(() => document.querySelector('#toast').textContent);
const out = p => p.evaluate(() => { const o = document.querySelector('#bk-out'); return o ? o.textContent : ''; });
const snap = p => p.evaluate(() => { const a = [...recs.values()].map(r => JSON.stringify(r)).sort(); return { n: a.length, h: a.join('\n') }; });
const bkSt = p => p.evaluate(() => LS.get('bk', {}));
const files = p => p.evaluate(() => Object.keys(window.__bk.files).sort());
const writes = p => p.evaluate(() => window.__bk.calls.filter(c => c[0] === 'write').length);
const setBk = (p, o) => p.evaluate(o => LS.set('bk', { ...LS.get('bk', {}), ...o }), o);
const auto = p => p.evaluate(() => bkAuto());
async function turnOn(p, p1 = PASS, p2 = PASS) {
  await act(p, 'bkopen'); await p.fill('#bk-p1', p1); await p.fill('#bk-p2', p2);
  await p.click('[data-a="bkon"]'); await p.waitForTimeout(1500);
}
// add k new records, as a person would with the + buttons
const addRecs = (p, k) => p.evaluate(k => { for (let i = 0; i < k; i++) put({ id: newId() + i, k: 'nappy', ts: Date.now() - i * 6e4, w: 1 }, true); render(true); }, k);

(async () => {
  const b = await chromium.launch();

  // ---------- A. Android app: folder, encryption, keep 7, every 20, daily, folder without access ----------
  {
    const p = await page(b);
    await act(p, 'bkopen');
    ok(/Ainda não há cópias cifradas/.test(await p.textContent('#sheet')), 'A: sem cópias, o estado diz que ainda não há');
    ok(await p.$('[data-a="bkon"]') && /Escolher pasta e ativar/.test(await p.textContent('[data-a="bkon"]')), 'A: no APK, o botão é escolher pasta');
    // passphrase too short / not the same: nothing happens, no folder asked
    await turnOn(p, '1234567', '1234567');
    ok(/8 ou mais caracteres/.test(await toastTxt(p)), 'A: palavra-passe com 7 caracteres recusada: ' + await toastTxt(p));
    await turnOn(p, PASS, PASS + 'x');
    ok(/não são iguais/.test(await toastTxt(p)), 'A: palavras-passe diferentes recusadas');
    ok((await p.evaluate(() => window.__bk.calls.length)) === 0 && !(await bkSt(p)).mode, 'A: sem palavra-passe válida, nenhuma pasta pedida');
    // folder chooser cancelled
    await p.evaluate(() => { window.__bk.pick = 'cancelled'; });
    await turnOn(p);
    ok(/Nenhuma pasta escolhida/.test(await toastTxt(p)) && !(await bkSt(p)).mode, 'A: escolha de pasta cancelada não ativa nada');
    ok(!(await p.evaluate(() => bkKeyGet())), 'A: cancelado não guarda chave');
    await p.evaluate(() => { window.__bk.pick = 'ok'; });
    // turned on: the first copy goes to the folder
    const before = await snap(p);
    await turnOn(p);
    let st = await bkSt(p), fl = await files(p);
    ok(st.mode === 'folder' && st.folder === 'Cópias do bebé' && st.at > Date.now() - 60e3 && st.n === before.n, 'A: ativo, com a pasta e a data: ' + JSON.stringify(st));
    ok(fl.length === 1 && /^bebe-copia-\d{4}-\d\d-\d\d-\d{4}\.json$/.test(fl[0]), 'A: primeira cópia na pasta: ' + fl);
    const f0 = await p.evaluate(n => window.__bk.files[n], fl[0]);
    // nothing readable in the file: not the records, not the passphrase, not the names
    const J = JSON.parse(f0);
    ok(J.app === 'bebe-copia' && J.v === 1 && J.kdf.it === 250000 && J.kdf.alg === 'PBKDF2-SHA256' && J.n === before.n, 'A: cabeçalho do ficheiro');
    // (the encrypted parts are base64 and may hold "Pai" by chance: the check is on everything else, and on the base64 alphabet)
    const plain = JSON.stringify({ ...J, chk: 0, data: 0 }), b64 = x => /^[A-Za-z0-9+/=]+$/.test(x);
    ok(!/Mãe|Pai|nappy|bottle|"ts"|Bebé|cegonha|recs/.test(plain) && b64(J.data.ct) && b64(J.data.iv) && b64(J.chk.ct) && J.data.ct.length > 1000, 'A: o ficheiro não tem nada legível: ' + plain.slice(0, 160));
    ok(!(await p.evaluate(() => JSON.stringify(localStorage))).includes(PASS), 'A: a palavra-passe não fica guardada');
    const kExtract = await p.evaluate(async () => { const k = await bkKeyGet(); try { await crypto.subtle.exportKey('raw', k.key); return 'exportou'; } catch (e) { return 'não'; } });
    ok(kExtract === 'não', 'A: a chave guardada não se pode ler');
    // the copy opens with the passphrase and holds every record as it is
    const dec = await p.evaluate(async ([t, pw]) => { const b = await bkUnlock(bkParse(t), pw); return b && b.recs ? b.recs.map(r => JSON.stringify(r)).sort().join('\n') : b; }, [f0, PASS]);
    ok(dec === before.h, 'A: a cópia decifrada é igual aos registos');
    ok((await p.textContent('#toast')).includes('Cópia feita'), 'A: aviso "Cópia feita"');
    ok(/Última cópia: \d\d\/\d\d\/\d{4} \d\d:\d\d/.test(await p.textContent('#bk-st')), 'A: a folha mostra a data da última cópia');

    // keep the 7 newest: 9 older copies already there and a file of someone else
    await p.evaluate(() => { for (let d = 1; d <= 9; d++) window.__bk.files['bebe-copia-2026-01-0' + d + '-1200.json'] = '{}'; window.__bk.files['notas-da-mae.json'] = 'x'; });
    const pre = (await files(p)).filter(x => x.startsWith('bebe-copia-'));
    await act(p, 'bknow'); await p.waitForTimeout(800);
    fl = await files(p);
    const own = fl.filter(x => x.startsWith('bebe-copia-'));
    // expected: the 7 newest of what was there plus the new copy (two copies a minute apart have two names)
    const newName = await p.evaluate(() => bkName(LS.get('bk', {}).at)), want = [...new Set(pre.concat(newName))].sort().slice(-7);
    ok(own.length === 7, 'A: ficam 7 cópias: ' + own.length);
    ok(own.join(' ') === want.join(' ') && own.includes(newName) && !own.includes('bebe-copia-2026-01-01-1200.json'), 'A: apagadas as mais antigas, fica a nova: ' + own.join(' ') + ' | esperado: ' + want.join(' '));
    ok(fl.includes('notas-da-mae.json'), 'A: ficheiros de outros na pasta ficam');

    // every 20 records changed
    await setBk(p, { at: Date.now() });
    let w0 = await writes(p);
    await addRecs(p, 19); await auto(p);
    ok(await writes(p) === w0, 'A: 19 registos novos: ainda sem cópia');
    await addRecs(p, 1); await auto(p);
    ok(await writes(p) === w0 + 1, 'A: ao 20.º registo novo, cópia automática');
    // a record edited counts as changed, as well as a new one
    await setBk(p, { at: Date.now() }); w0 = await writes(p);
    await p.evaluate(() => { const l = [...recs.values()].filter(r => r.k === 'feed').slice(0, 20); for (const r of l) put({ ...r, note: 'mudado' }, true); });
    await auto(p);
    ok(await writes(p) === w0 + 1, 'A: 20 registos editados também contam');
    // once a day
    w0 = await writes(p);
    // time passing: the last copy and every record change move back together (nothing changed since the copy)
    const ago = h => p.evaluate(h => { const d = h * 3600e3; for (const r of recs.values()) r.u = Math.min(r.u || 0, Date.now()) - d - 60e3; LS.set('bk', { ...LS.get('bk', {}), at: Date.now() - d }); new Set([...recs.values()].map(bucketOf)).forEach(persist); }, h);
    await ago(23); await auto(p);
    ok(await writes(p) === w0, 'A: há 23 horas: ainda sem cópia');
    await ago(25); await auto(p);
    ok(await writes(p) === w0 + 1, 'A: há 25 horas: cópia diária');
    ok((await bkSt(p)).at > Date.now() - 60e3, 'A: a data da última cópia muda');

    // folder without access (permission taken back, or the folder deleted)
    await p.evaluate(() => { window.__bk.access = false; }); await setBk(p, { at: Date.now() - 25 * 3600e3 });
    await act(p, 'close'); await p.evaluate(() => { tab = 'home'; render(true); });
    w0 = await writes(p); await auto(p);
    st = await bkSt(p);
    ok(st.err === 'no-access' && st.errAt > 0, 'A: sem acesso, o erro fica guardado: ' + JSON.stringify(st.err));
    ok(/cópia de segurança automática falhou/.test(await p.evaluate(() => (document.querySelector('#bkwarn-slot') || {}).textContent || '')), 'A: aviso discreto em Hoje quando falha');
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot .bkwarn [data-a="bklater"]')), 'A: no APK, o aviso de falha não se pode esconder');
    const calls0 = await p.evaluate(() => window.__bk.calls.length); await auto(p);
    ok(await p.evaluate(() => window.__bk.calls.length) === calls0, 'A: depois de falhar, espera 15 minutos antes de tentar outra vez');
    await setBk(p, { errAt: Date.now() - 14 * 60e3 }); await auto(p);
    ok(await p.evaluate(() => window.__bk.calls.length) === calls0, 'A: 14 minutos depois da falha: ainda não tenta');
    await setBk(p, { errAt: Date.now() - 16 * 60e3 }); await auto(p);
    ok(await p.evaluate(() => window.__bk.calls.length) > calls0, 'A: 16 minutos depois da falha: tenta outra vez');
    await act(p, 'bkopen');
    ok(/já não tem acesso à pasta/.test(await p.textContent('#bk-st')), 'A: a folha diz que perdeu o acesso à pasta');
    await act(p, 'bklist');
    ok(/já não tem acesso à pasta/.test(await out(p)), 'A: lista de cópias sem acesso: mensagem, sem erro');
    // choosing the folder again fixes it
    await act(p, 'bkpick'); await p.waitForTimeout(800);
    st = await bkSt(p);
    ok(!st.err && st.at > Date.now() - 60e3, 'A: escolher a pasta outra vez resolve e faz a cópia');
    await act(p, 'close'); await p.evaluate(() => render(true));
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot .bkwarn')), 'A: sem aviso depois de resolvido');

    // 7 days without a copy: discreet warning in Hoje and in Mais; 6 days: nothing
    await p.evaluate(() => { window.__bk.access = true; }); await setBk(p, { at: Date.now() - 6 * 864e5 - 3600e3 });
    await p.evaluate(() => render(true));
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot .bkwarn')), 'A: 6 dias sem cópia: sem aviso');
    await setBk(p, { at: Date.now() - 8 * 864e5 - 3600e3 });
    await p.evaluate(() => render(true));
    ok(/há 8 dias/.test(await p.evaluate(() => (document.querySelector('#bkwarn-slot') || {}).textContent || '')), 'A: 8 dias sem cópia: aviso em Hoje');
    await p.evaluate(() => { tab = 'more'; msub = 'data'; render(true); });
    ok(/Última cópia: .*Há 8 dias/.test(await p.evaluate(() => document.querySelector('#view, main, body').textContent)), 'A: Mais mostra a data e "Há 8 dias"');
    await act(p, 'bkopen');
    ok(/Há 8 dias/.test(await p.textContent('#bk-st')), 'A: a folha mostra "Há 8 dias"');
    await act(p, 'close'); await p.evaluate(() => { tab = 'home'; render(true); });

    // ---------- restore over data that already exists ----------
    await act(p, 'bknow'); await p.waitForTimeout(800);
    const atCopy = await snap(p);
    // after the copy: one record deleted (tombstone), one edited, two new ones; and one lost (removed from this phone)
    const ch = await p.evaluate(() => {
      const fs = [...recs.values()].filter(r => r.k === 'feed' && !r.x);
      const del = fs[0], ed = fs[1], lost = fs[2];
      put({ ...del, x: 1 }, true); put({ ...ed, note: 'editado depois da cópia' }, true);
      const a = put({ id: newId() + 'a', k: 'nappy', ts: Date.now(), d: 1 }, true), c = put({ id: newId() + 'b', k: 'nappy', ts: Date.now(), w: 1 }, true);
      recs.delete(lost.id); cache = {}; persist(bucketOf(lost));
      return { del: del.id, ed: ed.id, lost: lost.id, lostJ: JSON.stringify(lost), news: [a.id, c.id] };
    });
    const mid = await snap(p);
    await act(p, 'bkopen'); await act(p, 'bklist');
    const chips = await p.$$eval('#bk-out [data-a="bkread"]', a => a.map(x => x.dataset.v));
    ok(chips.length === 7 && chips[0] > chips[6], 'A: lista das 7 cópias, a mais recente primeiro');
    await p.click(`#bk-out [data-a="bkread"][data-v="${chips[0]}"]`); await p.waitForTimeout(1200);
    const after = await snap(p), msg = await out(p);
    ok(/1 registos repostos/.test(msg), 'A: repor por cima: só 1 registo reposto (o perdido): ' + msg);
    ok(after.n === mid.n + 1 && after.n === atCopy.n + 2, `A: sem duplicados: ${atCopy.n} na cópia, ${mid.n} antes, ${after.n} depois`);
    const r = await p.evaluate(c => ({ del: recs.get(c.del).x, ed: recs.get(c.ed).note, lost: JSON.stringify(recs.get(c.lost)), news: c.news.every(i => recs.has(i)) }), ch);
    ok(r.del === 1, 'A: o apagado depois da cópia continua apagado');
    ok(r.ed === 'editado depois da cópia', 'A: o editado depois da cópia fica com a versão mais recente');
    ok(r.lost === ch.lostJ, 'A: o registo perdido volta igual');
    ok(r.news, 'A: os registos novos ficam');
    // restoring the same copy again changes nothing
    await p.click(`#bk-out [data-a="bkread"][data-v="${chips[0]}"]`).catch(() => { });
    await act(p, 'bklist'); await p.click(`#bk-out [data-a="bkread"][data-v="${chips[0]}"]`); await p.waitForTimeout(1200);
    ok((await snap(p)).h === after.h && /^0 registos repostos/.test(await out(p)), 'A: repor duas vezes não muda nada: ' + await out(p));
    // a record that is older on this phone than in the copy: the copy's version replaces it, with the same id (no duplicate)
    { const old1 = await p.evaluate(c => { const r = [...recs.values()].filter(x => !x.x && ![c.del, c.ed, c.lost, ...c.news].includes(x.id)).sort((a, b) => b.ts - a.ts)[5]; const o = { ...r, note: 'versão antiga', u: (r.u || 0) - 60e3 }; recs.set(r.id, o); cache = {}; persist(bucketOf(o)); return { id: r.id, note: r.note, n: [...recs.values()].length }; }, ch);
      await act(p, 'bklist'); await p.click(`#bk-out [data-a="bkread"][data-v="${chips[0]}"]`); await p.waitForTimeout(1200);
      const g = await p.evaluate(id => ({ note: recs.get(id).note, n: [...recs.values()].length, same: (k => [...recs.values()].filter(x => k(x) === k(recs.get(id))).length)(x => JSON.stringify({ ...x, id: 0, u: 0 })) }), old1.id);
      ok(g.note === old1.note && g.n === old1.n && g.same === 1 && /^1 registos repostos/.test(await out(p)), `A: registo mais antigo neste telemóvel: fica a versão da cópia, com o mesmo id e sem duplicar (${JSON.stringify(g)} · ${await out(p)})`); }
    const after2 = await snap(p);
    // what was restored is kept after closing the app
    const fileText = await p.evaluate(n => window.__bk.files[n], chips[0]);
    await p.reload(); await p.waitForTimeout(600);
    const re = await snap(p), A1 = after2.h.split('\n'), B1 = re.h.split('\n');
    ok(re.h === after2.h, 'A: o reposto fica guardado depois de reabrir: ' + A1.filter(x => !B1.includes(x)).slice(0, 2).join(' ') + ' / ' + B1.filter(x => !A1.includes(x)).slice(0, 2).join(' '));
    ok(p.errs.length === 0, 'A: sem erros na página: ' + p.errs.join(' | '));

    // ---------- restore on a clean phone: wrong passphrase, damaged file, not a copy ----------
    const q = await page(b, { apk: false });
    await q.evaluate(() => { for (const id of [...recs.keys()]) recs.delete(id); cache = {}; for (const bk of LS.get('buckets', [])) LS.set('b:' + bk, []); render(true); });
    const empty = await snap(q);
    const pick = async (text, name = 'bebe-copia-teste.json') => { await act(q, 'bkopen'); await q.setInputFiles('#bk-file', { name, mimeType: 'application/json', buffer: Buffer.from(text) }); await q.waitForTimeout(700); };
    await pick('isto não é json');
    ok(/não é uma cópia da app/.test(await out(q)) && (await snap(q)).h === empty.h, 'B: ficheiro que não é JSON: recusado, nada mudado');
    await pick(JSON.stringify({ recs: [] }));
    ok(/não é uma cópia da app/.test(await out(q)), 'B: JSON de outra coisa: recusado');
    await pick(fileText);
    ok(/Cópia de .* com \d+ registos/.test(await out(q)) && await q.$('#bk-rp'), 'B: noutro telemóvel, pede a palavra-passe da cópia');
    await q.fill('#bk-rp', 'cegonha-azul-8'); await q.click('[data-a="bkrestore"]'); await q.waitForTimeout(1500);
    ok(/Palavra-passe errada/.test(await out(q)) && (await snap(q)).h === empty.h, 'B: palavra-passe errada: avisa e nada muda');
    ok(await q.$('#bk-rp'), 'B: depois do erro, pode tentar outra vez');
    // damaged: a few characters changed in the middle of the encrypted records
    const Jd = JSON.parse(fileText), ct = Jd.data.ct, mi = ct.length >> 1;
    Jd.data.ct = ct.slice(0, mi) + (ct[mi] === 'A' ? 'B' : 'A') + ct.slice(mi + 1);
    await pick(JSON.stringify(Jd)); await q.fill('#bk-rp', PASS); await q.click('[data-a="bkrestore"]'); await q.waitForTimeout(1500);
    ok(/danificado/.test(await out(q)) && (await snap(q)).h === empty.h, 'B: ficheiro danificado: avisa e nada muda: ' + await out(q));
    // cut in half (an interrupted copy)
    await pick(fileText.slice(0, fileText.length >> 1));
    ok(/não é uma cópia da app ou está danificado/.test(await out(q)) && (await snap(q)).h === empty.h, 'B: ficheiro cortado a meio: avisa e nada muda');
    // the right passphrase: everything back
    await pick(fileText); await q.fill('#bk-rp', PASS); await q.click('[data-a="bkrestore"]'); await q.waitForTimeout(1500);
    const back = await snap(q);
    const inFile = await q.evaluate(async ([t, pw]) => (await bkUnlock(bkParse(t), pw)).recs.map(r => JSON.stringify(clean(r))).sort().join('\n'), [fileText, PASS]);
    ok(back.h === inFile && back.n > 100, `B: com a palavra-passe certa, tudo reposto (${back.n} registos)`);
    ok(new RegExp(back.n + ' registos repostos').test(await out(q)), 'B: diz quantos foram repostos: ' + await out(q));
    ok(q.errs.length === 0, 'B: sem erros na página: ' + q.errs.join(' | '));
    await q.context().close();

    // the key gone from this browser (site data cleared) with the copies still on: said in Hoje and in the sheet, not silent
    { const keep = await p.evaluate(() => bkKeyGet());
      await p.evaluate(() => bkKeyPut(null)); const r0 = await p.evaluate(() => bkRun('now'));
      await p.evaluate(() => { tab = 'home'; render(true); renderBkWarn(); });
      ok(r0.err === 'no-key' && /chave das cópias cifradas já não está/.test(await p.evaluate(() => (document.querySelector('#bkwarn-slot') || {}).textContent || '')), 'A: sem a chave: aviso em Hoje (' + r0.err + ')');
      await act(p, 'bkopen');
      ok(/chave das cópias cifradas já não está/.test(await p.textContent('#bk-st')), 'A: sem a chave: a folha diz o que fazer');
      await act(p, 'close'); await p.evaluate(k => bkKeyPut(k), keep); await setBk(p, { err: '', errAt: 0 }); }

    // turning it off: the key is forgotten, the folder released
    await act(p, 'bkoff');
    ok(!(await p.evaluate(() => bkKeyGet())) && !(await bkSt(p)).mode && await p.evaluate(() => window.__bk.calls.some(c => c[0] === 'forget')), 'A: desligar apaga a chave e larga a pasta');
    await p.context().close();
  }

  // ---------- C. browser: the copy is a download, a reminder at most once a week ----------
  {
    const p = await page(b, { apk: false });
    await act(p, 'bkopen');
    ok(/Ativar e descarregar/.test(await p.textContent('[data-a="bkon"]')), 'C: no browser, o botão é descarregar');
    await p.fill('#bk-p1', PASS8); await p.fill('#bk-p2', PASS8);
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click('[data-a="bkon"]')]);
    ok(dl && /^bebe-copia-\d{4}-\d\d-\d\d-\d{4}\.json$/.test(dl.suggestedFilename()), 'C: a primeira cópia é descarregada: ' + (dl && dl.suggestedFilename()));
    const txt = dl ? require('fs').readFileSync(await dl.path(), 'utf8') : '';
    ok(!!(await p.evaluate(t => bkParse(t), txt)) && !/Mãe|nappy/.test(txt), 'C: o ficheiro descarregado está cifrado');
    await p.waitForTimeout(300);
    let st = await bkSt(p);
    ok(st.mode === 'download' && st.at > 0 && st.nag > 0, 'C: palavra-passe com 8 caracteres aceite; modo descarregar, com data');
    // the passphrase is nowhere in this browser: localStorage, sessionStorage, IndexedDB
    { const dump = await p.evaluate(async () => { const db = await bkIdb(); const all = await new Promise(ok => { const q = db.transaction(BK_ST).objectStore(BK_ST).getAll(); q.onsuccess = () => ok(q.result); q.onerror = () => ok([]); }); return JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + JSON.stringify(all) + JSON.stringify(all.map(v => Object.keys(v))); });
      ok(!dump.includes(PASS8) && !dump.includes('azul-12'), 'C: a palavra-passe não fica em lado nenhum do browser'); }
    // no automatic downloads
    await setBk(p, { at: Date.now() - 3 * 864e5 }); let auto0 = 0; p.on('download', () => auto0++);
    await auto(p); await p.waitForTimeout(400);
    ok(auto0 === 0, 'C: no browser não há descargas automáticas');
    await act(p, 'close');
    // 8 days without a copy, reminder 3 days ago: nothing; reminder 8 days ago: the warning, which can wait a week
    await setBk(p, { at: Date.now() - 8 * 864e5, nag: Date.now() - 3 * 864e5 }); await p.evaluate(() => { tab = 'home'; render(true); });
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot .bkwarn')), 'C: lembrete há 3 dias: nada');
    await setBk(p, { nag: Date.now() - 6.9 * 864e5 }); await p.evaluate(() => render(true));
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot .bkwarn')), 'C: lembrete há 6,9 dias: ainda nada');
    await setBk(p, { nag: Date.now() - 7 * 864e5 - 6e4 }); await p.evaluate(() => render(true));
    ok(/há 8 dias/.test(await p.evaluate(() => (document.querySelector('#bkwarn-slot') || {}).textContent || '')), 'C: lembrete há 7 dias: volta');
    await setBk(p, { nag: Date.now() - 8 * 864e5 }); await p.evaluate(() => render(true));
    ok(/há 8 dias/.test(await p.evaluate(() => (document.querySelector('#bkwarn-slot') || {}).textContent || '')), 'C: lembrete semanal em Hoje');
    await p.click('#bkwarn-slot [data-a="bklater"]');
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot .bkwarn')) && (await bkSt(p)).nag > Date.now() - 60e3, 'C: × esconde o lembrete por uma semana');
    await p.evaluate(() => render(true));
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot .bkwarn')), 'C: continua escondido depois de voltar a Hoje');
    // a copy now from the warning
    await setBk(p, { nag: Date.now() - 8 * 864e5 }); await p.evaluate(() => render(true));
    await p.click('#bkwarn-slot [data-a="bkopen"]');
    const [dl2] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.click('[data-a="bknow"]')]);
    ok(!!dl2, 'C: "Descarregar cópia agora" descarrega');
    await act(p, 'close'); await p.evaluate(() => render(true));
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot .bkwarn')), 'C: depois da cópia, sem aviso');
    // the key stays: a copy made here opens here without asking
    await act(p, 'bkopen'); await p.setInputFiles('#bk-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(txt) }); await p.waitForTimeout(1200);
    ok(/^0 registos repostos/.test(await out(p)), 'C: repor a própria cópia no mesmo browser: nada duplicado: ' + await out(p));
    // the key gone from this browser (site data cleared): said in Hoje when the app opens, even with the reminder hidden
    await act(p, 'close');
    await p.evaluate(() => bkKeyPut(null)); await setBk(p, { nag: Date.now(), at: Date.now() - 864e5 });
    await p.evaluate(() => { bkKeyChecked = false; tab = 'home'; render(true); }); await auto(p);
    ok(/chave das cópias cifradas já não está/.test(await p.evaluate(() => (document.querySelector('#bkwarn-slot') || {}).textContent || '')), 'C: sem a chave no browser: aviso em Hoje');
    ok(await p.evaluate(() => !document.querySelector('#bkwarn-slot [data-a="bklater"]')), 'C: sem a chave: o aviso não se esconde com ×');
    ok(p.errs.length === 0, 'C: sem erros na página: ' + p.errs.join(' | '));
    await p.context().close();
  }

  // ---------- E. two babies on the same phone: one folder for the app, each baby with its own copies ----------
  {
    const p = await page(b);
    const old1 = ['bebe-copia-2026-01-01-1200.json', 'bebe-copia-2026-01-02-1200.json', 'bebe-copia-2026-01-03-1200.json', 'bebe-copia-2026-01-04-1200.json', 'bebe-copia-2026-01-05-1200.json', 'bebe-copia-2026-01-06-1200.json', 'bebe-copia-2026-01-07-1200.json', 'bebe-copia-2026-01-08-1200.json'];
    await turnOn(p);
    await p.evaluate(o => { for (const n of o) window.__bk.files[n] = '{}'; }, old1);
    const mine1 = (await files(p)).filter(f => /^bebe-copia-\d{4}-/.test(f));
    // the second baby (profile 2): the page reopens with it, the folder's files stay
    const keep = await p.evaluate(() => JSON.stringify(window.__bk.files));
    await p.evaluate(() => localStorage.setItem('btp:cur', '2')); await p.reload(); await p.waitForTimeout(500);
    await p.evaluate(f => { window.__bk.files = JSON.parse(f); window.__bk.name = 'Outra pasta'; }, keep);
    ok(await p.evaluate(() => PROFILE) === '2', 'E: segundo bebé aberto');
    await p.evaluate(() => { setS({ name: 'Bebé 2', dob: new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10) }, true); for (let i = 0; i < 5; i++) put({ id: newId() + i, k: 'nappy', ts: Date.now() - i * 36e5, w: 1 }, true); render(true); });
    await turnOn(p);
    let fl = await files(p); const b2 = fl.filter(f => /^bebe-copia-b2-\d{4}-/.test(f));
    ok(b2.length === 1, 'E: a cópia do segundo bebé tem o nome dele (bebe-copia-b2-…): ' + b2);
    ok(mine1.every(f => fl.includes(f)), 'E: as cópias do primeiro bebé ficam todas (' + mine1.length + ')');
    ok(JSON.parse(await p.evaluate(() => localStorage.getItem('bt:bk'))).folder === 'Outra pasta', 'E: a pasta nova passa a ser a do primeiro bebé também');
    await act(p, 'bkopen');
    ok(/mesma para todos os bebés/.test(await p.textContent('#bk-st')), 'E: a folha diz que a pasta é a mesma para todos os bebés');
    // 8 old copies of the second baby: 7 kept, and still none of the first baby's touched
    await p.evaluate(() => { for (let d = 1; d <= 8; d++) window.__bk.files['bebe-copia-b2-2026-02-0' + d + '-1200.json'] = '{}'; });
    await act(p, 'bknow'); await p.waitForTimeout(800); fl = await files(p);
    ok(fl.filter(f => /^bebe-copia-b2-/.test(f)).length === 7, 'E: ficam 7 cópias do segundo bebé: ' + fl.filter(f => /^bebe-copia-b2-/.test(f)).length);
    ok(mine1.every(f => fl.includes(f)), 'E: «ficam 7» no segundo bebé não apaga cópias do primeiro');
    await act(p, 'bklist');
    ok(await p.evaluate(() => document.querySelectorAll('#bk-out [data-a="bkread"]').length) === 7, 'E: a lista para repor só mostra as cópias deste bebé');
    // turning it off for the second baby keeps the folder of the first
    const f0 = await p.evaluate(() => window.__bk.calls.filter(c => c[0] === 'forget').length);
    await act(p, 'bkoff');
    ok(await p.evaluate(() => window.__bk.calls.filter(c => c[0] === 'forget').length) === f0, 'E: desligar no segundo bebé não larga a pasta do primeiro');
    ok(JSON.parse(await p.evaluate(() => localStorage.getItem('bt:bk'))).mode === 'folder', 'E: o primeiro bebé continua com as cópias ligadas');
    ok(p.errs.length === 0, 'E: sem erros na página: ' + p.errs.join(' | '));
    await p.context().close();
  }

  // ---------- D. the 5 languages, light and 200 % font: texts, Guardar visible ----------
  for (const lang of LANGS) for (const big of [false, true]) {
    const p = await page(b, { lang, big });
    await act(p, 'bkopen');
    await p.waitForTimeout(500); // the sheet slides in (0,3 s)
    const t = await p.textContent('#sheet');
    if (['en', 'es', 'fr'].includes(lang)) { const left = PT_NEW.filter(w => t.includes(w)); ok(!left.length, `D ${lang}: textos por traduzir: ${left}`); }
    if (lang === 'pt-BR') ok(/senha/i.test(t) && !/palavra-passe|telemóvel/i.test(t), 'D pt-BR: "senha" e não "palavra-passe": ' + t.slice(0, 200));
    const btn = await p.evaluate(() => { const e = document.querySelector('[data-a="bkon"]'); e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.bottom <= innerHeight + 1 && r.top >= 0 && (h === e || e.contains(h)) ? true : `${Math.round(r.top)}-${Math.round(r.bottom)} de ${innerHeight}, por cima: ${h && h.tagName}.${h && h.className}#${h && h.id}`; });
    ok(btn === true, `D ${lang}${big ? ' 200%' : ''}: o botão de ativar fica visível e livre: ${btn}`);
    ok(await p.evaluate(() => { const sh = document.querySelector('#sheet'); return sh.scrollWidth <= sh.clientWidth + 1; }), `D ${lang}${big ? ' 200%' : ''}: nada sai da largura de 390 px`);
    await p.fill('#bk-p1', PASS); await p.fill('#bk-p2', PASS); await p.click('[data-a="bkon"]'); await p.waitForTimeout(1500);
    const t2 = await p.textContent('#sheet') + ' ' + await toastTxt(p);
    if (['en', 'es', 'fr'].includes(lang)) { const left = PT_NEW.concat(['Cópia feita', 'Fazer cópia agora', 'Na pasta']).filter(w => t2.includes(w)); ok(!left.length, `D ${lang}: textos por traduzir depois de ativar: ${left}`); }
    await setBk(p, { at: Date.now() - 9 * 864e5 }); await act(p, 'close'); await p.evaluate(() => { tab = 'home'; render(true); });
    const w = await p.evaluate(() => (document.querySelector('#bkwarn-slot') || {}).textContent || '');
    ok(/9/.test(w) && (lang.startsWith('pt') || !/cópia de segurança/i.test(w)), `D ${lang}: aviso dos 9 dias traduzido: ${w}`);
    ok(p.errs.length === 0, `D ${lang}: sem erros na página: ` + p.errs.join(' | '));
    await p.context().close();
  }

  await b.close();
  console.log(`Cópia de segurança cifrada: ${n - fails}/${n}`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
