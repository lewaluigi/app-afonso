'use strict';
/* Registos por texto e voz (104): os achados T-06 a T-23, T-54 a T-60 e T-74 da auditoria.
   1) percebe-frases.txt: variantes nas cinco línguas, cada uma com o que tem de ficar guardado;
   2) corrigir e apagar por texto (T-07, T-55) na interface: mostra antes e depois, nada muda sem o botão, e "Anular" repõe;
   3) um sono sem início nunca fica com zero minutos (T-19), e a água não é uma refeição (T-23), já guardados.
   Uso: node tests/assistente/percebe.test.js [endereço] [--so T-20] */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const W = path.join(__dirname, '..', '..', 'web-beta'), AGORA = '2026-12-22T15:00:00Z', SO = (i => i > 0 ? process.argv[i + 1] : '')(process.argv.indexOf('--so'));
const by = {}; let n = 0, fails = 0;
const ok = (t, c, m) => { n++; by[t] = by[t] || [0, 0]; by[t][1]++; if (c) by[t][0]++; else { fails++; console.log(`  ✗ ${t} ${m}`); } };
const serve = () => new Promise(r => { const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' }; const s = http.createServer((q, a) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(W, path.normalize(p)), (e, b) => { if (e) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); a.end(b); }); }).listen(0, '127.0.0.1', () => r(s)); });
const pagina = async (b, url, l) => {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/Lisbon', locale: 'pt-PT', serviceWorkers: 'block' }), p = await c.newPage();
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: new Date(AGORA) });
  await p.addInitScript(l => { localStorage.setItem('bt:me', '"Mãe"'); localStorage.setItem('bt:ver', '9999'); localStorage.setItem('btp:lang', JSON.stringify(l)); }, l);
  p.on('pageerror', e => { fails++; console.log('  ✗ erro na página: ' + e.message); });
  await p.goto(url); await p.waitForFunction(() => typeof lgPlan === 'function' && typeof lgRoute === 'function' && typeof put === 'function'); return p;
};
const ler = (p, f) => p.evaluate(f => {
  const now = Date.now(), P = lgPlan(f, now, {}), h = x => { const d = new Date(x), n = Math.round((day0(now) - day0(x)) / 864e5); return (n ? n + 'd ' : '') + d.toTimeString().slice(0, 5); };
  const s = P.recs.map(r => { const o = []; if (r._unk) o.push('NÃO PERCEBI:' + r.text); else { o.push(r.k === 'feed' ? r.m || 'feed' : r.k);
    if (r.k === 'feed') { if (r.m === 'breast') o.push('E' + (r.lm || 0) + ' D' + (r.rm || 0)); if (r.ml) o.push(r.ml + 'ml'); if (r.food) o.push(r.food); } if (r.k === 'nappy') o.push((r.w ? 'x' : '-') + (r.d ? 'c' : '-') + (r.cons || '') + (r.note ? 'seca' : '')); if (r.k === 'med') o.push('[' + r.name + ']' + (r.dose || '')); if (r.k === 'temp') o.push(r.c); if (r.k === 'growth') o.push(['kg', 'cm', 'hc'].filter(k => r[k] != null).map(k => k + r[k]).join(' ')); if (r.text) o.push('"' + r.text + '"'); }
    o.push((r.end != null ? h(r.ts) + '-' + h(r.end) : h(r.ts)) + (r._hq ? '?' : '')); return o.join(' '); }).join(' + ');
  return (lgRoute(f) === 'log' ? '' : 'PERGUNTA ') + s;
}, f);

// ---- corrigir e apagar ----
const at = (h, d = 22) => Date.parse(`2026-12-${d}T${h}:00Z`);
const B = {
  bib: [{ id: 'b0', k: 'feed', m: 'bottle', ml: 90, milk: 'formula', ts: at('08:00') }, { id: 'b1', k: 'feed', m: 'bottle', ml: 100, milk: 'formula', ts: at('11:00') }],
  xixi: [{ id: 'n0', k: 'nappy', w: 1, d: 1, ts: at('07:30') }, { id: 'n1', k: 'nappy', w: 1, d: 0, ts: at('14:50') }],
  mama: [{ id: 'm1', k: 'feed', m: 'breast', s0: 'L', s1: 'L', lm: 12, rm: 0, ts: at('14:00'), end: at('14:12') }],
  sono: [{ id: 's1', k: 'sleep', ts: at('12:30'), end: at('14:00') }],
  med: [{ id: 'd1', k: 'med', name: 'Ben-u-ron', dose: '2,5 ml', ts: at('10:00') }, { id: 't1', k: 'temp', c: 38.2, ts: at('09:50') }],
  misto: [{ id: 'b1', k: 'feed', m: 'bottle', ml: 100, milk: 'formula', ts: at('11:00') }, { id: 'n1', k: 'nappy', w: 1, d: 0, ts: at('11:10') }, { id: 's1', k: 'sleep', ts: at('12:00'), end: at('13:00') }],
  noite: [{ id: 'b1', k: 'feed', m: 'bottle', ml: 100, milk: 'formula', ts: at('23:00', 21) }], nada: []
};
const DEL = { x: 1 };
// [código, língua, registos, frase, id do que muda (null: nada pode mudar), campos novos]
const C = [
  ['T-07', 'pt', 'xixi', 'Enganei-me, era cocó', 'n1', { w: 0, d: 1 }], ['T-07', 'pt', 'xixi', 'Engano, tinha xixi e cocó', 'n1', { w: 1, d: 1 }], ['T-07', 'pt', 'xixi', 'Afinal também tinha cocó', 'n1', { w: 1, d: 1 }],
  ['T-07', 'pt', 'bib', 'Foi às 10h45, não às 11', 'b1', { ts: at('10:45') }], ['T-07', 'pt', 'bib', 'Não foi às 11, foi às 10 e um quarto', 'b1', { ts: at('10:15') }], ['T-07', 'pt', 'bib', 'O último biberão foi às 10h40', 'b1', { ts: at('10:40') }],
  ['T-07', 'pt', 'bib', 'Corrige, foram 80 e não 90', 'b0', { ml: 80 }], ['T-07', 'pt', 'bib', 'Em vez de 100 foram 130', 'b1', { ml: 130 }], ['T-07', 'pt', 'bib', 'Desculpa, foi leite materno', 'b1', { milk: 'breast' }],
  ['T-07', 'pt', 'mama', 'Desculpa, era na direita', 'm1', { s0: 'R', s1: 'R', lm: 0, rm: 12 }], ['T-07', 'pt', 'mama', 'Afinal foram 20 minutos', 'm1', { lm: 20, end: at('14:20') }], ['T-07', 'pt', 'sono', 'Afinal acordou às 13h40', 's1', { end: at('13:40') }],
  ['T-07', 'pt', 'sono', 'Engano, adormeceu às 12h15', 's1', { ts: at('12:15') }], ['T-07', 'pt', 'med', 'Engano, foi brufen', 'd1', { name: 'Brufen' }], ['T-07', 'pt', 'med', 'O ben-u-ron foi às 9 e meia, não às 10', 'd1', { ts: at('09:30') }],
  ['T-07', 'pt', 'med', 'A dose foi 3 ml, não 2,5', 'd1', { dose: '3 ml' }], ['T-07', 'pt', 'med', 'Afinal a febre era 37,8', 't1', { c: 37.8 }], ['T-07', 'pt', 'misto', 'A fralda afinal foi às 11h30', 'n1', { ts: at('11:30') }], ['T-07', 'pt', 'noite', 'Afinal foi às 10 e meia', 'b1', { ts: at('22:30', 21) }],
  // «só dei»: a dose muda e o nome fica; «às 4 e meia» às 15:00 não pode ser a que ainda não chegou
  ['T-07', 'pt', 'med', 'Afinal só dei 3 ml de ben-u-ron', 'd1', { dose: '3 ml' }], ['T-07', 'pt', 'bib', 'Afinal foi às 4 e meia', 'b1', { ts: at('04:30') }],
  // já está assim, ou não há registo que sirva: nada muda e nada nasce
  ['T-07', 'pt', 'med', 'Não foi brufen, foi ben-u-ron', null], ['T-07', 'pt', 'nada', 'Engano, era cocó', null], ['T-07', 'pt', 'bib', 'Afinal foi de manhã', null],
  ['T-07', 'pt-BR', 'xixi', 'Errei, era cocô', 'n1', { w: 0, d: 1 }], ['T-07', 'pt-BR', 'bib', 'Foi às 10h45, não às 11', 'b1', { ts: at('10:45') }],
  ['T-07', 'en', 'xixi', 'Mistake, it was poo', 'n1', { w: 0, d: 1 }], ['T-07', 'en', 'bib', 'The last bottle was at 10:30, not 11', 'b1', { ts: at('10:30') }], ['T-07', 'en', 'med', 'Sorry, it was ibuprofen', 'd1', { name: 'Ibuprofen' }],
  ['T-07', 'es', 'xixi', 'Me equivoqué, era caca', 'n1', { w: 0, d: 1 }], ['T-07', 'es', 'bib', 'No fue a las 11, fue a las 10:30', 'b1', { ts: at('10:30') }], ['T-07', 'fr', 'xixi', "Je me suis trompé, c'était caca", 'n1', { w: 0, d: 1 }], ['T-07', 'fr', 'bib', "C'était à 10h30, pas à 11h", 'b1', { ts: at('10:30') }],
  ['T-55', 'pt', 'bib', 'Afinal foram 120', 'b1', { ml: 120 }], ['T-55', 'pt', 'misto', 'Afinal foram 130 ml', 'b1', { ml: 130 }], ['T-55', 'pt', 'bib', 'Foram 110', 'b1', { ml: 110 }], ['T-55', 'pt', 'bib', 'Apaga o último registo', 'b1', DEL], ['T-55', 'pt', 'misto', 'Apaga o último biberão', 'b1', DEL], ['T-55', 'pt', 'xixi', 'Elimina isso', 'n1', DEL],
  ['T-55', 'pt-BR', 'bib', 'Na verdade foram 120', 'b1', { ml: 120 }], ['T-55', 'pt-BR', 'bib', 'Apaga o último registro', 'b1', DEL], ['T-55', 'en', 'bib', 'Actually it was 120', 'b1', { ml: 120 }], ['T-55', 'en', 'bib', 'Delete the last entry', 'b1', DEL],
  ['T-55', 'es', 'bib', 'En realidad fueron 120', 'b1', { ml: 120 }], ['T-55', 'es', 'bib', 'Borra el último registro', 'b1', DEL], ['T-55', 'fr', 'bib', "Finalement c'était 120", 'b1', { ml: 120 }], ['T-55', 'fr', 'bib', 'Supprime le dernier enregistrement', 'b1', DEL]
];
// o que não é uma correção segue o caminho de sempre
const NAO = [['bib', 'Biberão de 120 às 14'], ['misto', 'Afinal o cocó tinha sangue'], ['bib', 'Afinal não respira bem'], ['xixi', 'Engano, está roxo e não respira'], ['med', 'Afinal tem 39,9 de febre e não acorda'], ['med', 'Engano, engoliu 2 comprimidos'], ['med', 'Engano, dei 3 doses a mais de ben-u-ron'], ['bib', 'Foi ao médico hoje'], ['bib', 'Quantos biberões foram ontem?'], ['bib', 'Mudei a fralda, tinha xixi'], ['bib', 'Apaga todos os registos']];
const TIRA = r => { const o = { ...r }; delete o.u; delete o.by; return JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]])); };
const vivo = p => p.evaluate(() => [...recs.values()].filter(r => r.k && r.k !== 'cfg' && !r.x && r.ts).map(r => ({ ...r })));
const semear = async (p, S) => { await p.evaluate(S => { for (const r of [...recs.values()]) if (r.k && r.ts && !r.x) put({ ...r, x: 1 }, true); for (const r of S) { recs.delete(r.id); put({ ...r }, true); } LS.set('lgLast', []); document.body.classList.remove('open'); render(true); }, S); };

(async () => {
  const s = process.argv[2] && /^http/.test(process.argv[2]) ? null : await serve(), url = s ? `http://127.0.0.1:${s.address().port}/` : process.argv[2], b = await chromium.launch();
  try {
    const F = fs.readFileSync(path.join(__dirname, 'percebe-frases.txt'), 'utf8').split('\n').filter(l => /^T-/.test(l)).map(l => { const m = /^(\S+) (\S+)\|([^|]*)\|(.*)$/.exec(l); return m.slice(1); }).filter(x => !SO || x[0] === SO);
    for (const l of ['pt', 'pt-BR', 'en', 'es', 'fr']) {
      const p = await pagina(b, url, l);
      for (const [t, , f, e] of F.filter(x => x[1] === l)) { const g = await ler(p, f); ok(t, g === e, `${l} «${f}»\n      esperado ${e}\n      ficou    ${g}`); }
      for (const [t, , set, f, id, ch] of C.filter(x => x[1] === l && (!SO || x[0] === SO))) {
        await semear(p, B[set]); const antes = await vivo(p), T = `${l} [${set}] «${f}»`;
        // o que a pessoa vê: a lista com o registo certo para abrir, e nada muda
        if (await p.evaluate(() => typeof scDirect !== 'undefined')) {
          await p.evaluate(f => { scDirect = false; lgSubmit(f); }, f); await p.waitForTimeout(60);
          const v = await p.evaluate(() => ({ prop: !!document.querySelector('#sheet [data-a="scok"]'), ids: [...document.querySelectorAll('#sheet [data-a="edit"]')].map(b => b.dataset.id) }));
          ok(t, !v.prop && (!id || v.ids.includes(id)) && JSON.stringify((await vivo(p)).map(TIRA)) === JSON.stringify(antes.map(TIRA)), T + ' a lista devia ter o registo certo, sem propor nada: ' + JSON.stringify(v));
          await p.evaluate(() => { scDirect = true; closeSheet(); }); await p.waitForTimeout(60); await semear(p, B[set]);
        }
        await p.evaluate(f => { lgSubmit(f); }, f); await p.waitForTimeout(60);
        const meio = await vivo(p); if (JSON.stringify(meio.map(TIRA)) !== JSON.stringify(antes.map(TIRA))) { ok(t, false, T + ' mudou dados sem confirmar'); continue; }
        const folha = await p.evaluate(() => document.body.classList.contains('open') ? (document.querySelector('#sheet') || document.body).innerText : ''), btn = p.locator('[data-a="scok"]');
        if (!id) { ok(t, !(await btn.count()) && await p.locator('[data-a="lgsave"]').count() === 0 && /\S/.test(folha), T + ' devia dizer que nada mudou: ' + folha.slice(0, 120).replace(/\s+/g, ' ')); continue; }
        if (!(await btn.count())) { ok(t, false, T + ' não abriu a correção: ' + folha.slice(0, 120).replace(/\s+/g, ' ')); continue; }
        if (!ch.x && !(await p.locator('.scwas').count() && await p.locator('.scnow').count())) { ok(t, false, T + ' sem antes e depois'); continue; }
        await btn.click(); await p.waitForTimeout(60); const fim = await vivo(p), alvo = B[set].find(r => r.id === id), novo = { ...alvo, ...ch }, esp = B[set].filter(r => r.id !== id || !ch.x).map(r => r.id === id ? novo : r);
        ok(t, JSON.stringify(fim.map(TIRA).sort()) === JSON.stringify(esp.map(TIRA).sort()), `${T}\n      esperado ${JSON.stringify(esp)}\n      ficou    ${JSON.stringify(fim.map(r => JSON.parse(JSON.stringify(r))))}`);
        // e "Anular" repõe tudo
        const un = p.locator('#toast button, .toast button').first(); if (await un.count()) { await un.click(); await p.waitForTimeout(60); ok(t, JSON.stringify((await vivo(p)).map(TIRA).sort()) === JSON.stringify(antes.map(TIRA).sort()), T + ' Anular não repôs'); } else ok(t, false, T + ' sem Anular');
      }
      if (l === 'pt' && (!SO || SO === 'T-07')) {
        for (const [set, f] of NAO) { await semear(p, B[set]); const r = await p.evaluate(f => typeof scOpen === 'function' ? scOpen(f) : 'sem', f); ok('T-07', r === false, `«${f}» tratada como correção (${r})`); }
        // «É um registo novo» lê a frase da maneira de sempre
        await semear(p, B.bib); await p.evaluate(() => { lgSubmit('Afinal bebeu 120'); }); await p.waitForTimeout(60); const nv = p.locator('[data-a="scnew"]'); if (await nv.count()) { await nv.click(); await p.waitForTimeout(100); }
        ok('T-07', await p.evaluate(() => typeof lgDraft !== 'undefined' && lgDraft && lgDraft.length === 1 && lgDraft[0].ml === 120), '«É um registo novo» não abriu o registo');
      }
      if (l === 'pt' && (!SO || /T-(19|23)/.test(SO))) {
        const guarda = async f => { await semear(p, []); await p.evaluate(f => { lgSubmit(f); }, f); for (let k = 0; k < 6; k++) { await p.waitForTimeout(80); const a = await p.evaluate(() => { const q = s => [...document.querySelectorAll(s)].find(x => x.offsetParent); const x = q('[data-a="lgsave"]'), y = q('[data-a="lgwskip"], [data-a="lgwnow"], [data-a="lgwall"]') || [...document.querySelectorAll('#sheet button')].find(z => /Saltar/.test(z.textContent)); if (y) { y.click(); return 1; } if (x) { x.click(); return 2; } return 0; }); if (a !== 1) break; } await p.waitForTimeout(120); return vivo(p); };
        for (const f of ['Acordou há 5 minutos', 'Despertou às 13h30', 'Acordou agora']) { const r = await guarda(f); ok('T-19', r.length === 1 && !r.some(x => x.k === 'sleep' && x.end === x.ts), `«${f}» guardou ${JSON.stringify(r)}`); }
        for (const f of ['Bebeu 30 ml de água', 'Dei-lhe um chá, 40 ml']) { const r = await guarda(f); ok('T-23', r.length === 1 && r[0].k === 'note' && /30 ml|40 ml/.test(r[0].text), `«${f}» guardou ${JSON.stringify(r)}`); }
      }
      await p.context().close();
    }
  } finally { await b.close(); if (s) s.close(); }
  for (const t of Object.keys(by).sort()) console.log(`  ${t}: ${by[t][0]}/${by[t][1]}`);
  console.log(`Percebe (104): ${n - fails}/${n}`); process.exit(fails ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1); });
