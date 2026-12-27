// T-108 design: as quantidades do biberão, os totais do Diário, a próxima consulta e os dados. node t108-desenho.test.js [cena,cena]
const { serve, phone, seed, chromium, HOUR, MIN } = require('./desenho/lib.js');
const R = [], ok = (n, c, x) => { R.push(!!c); console.log((c ? '✓ ' : '✗ ') + n + (c ? '' : ' · ' + JSON.stringify(x))); };
const DAY = 24 * HOUR, TAM = [[360, '', 'day'], [393, '', 'night'], [360, 'xl', 'day'], [320, '', 'day'], [390, '2', 'day'], [320, '2', 'day']], onde = ([w, z, t]) => `${w} px${z ? ', letra ' + (z === '2' ? 'a 200%' : z) : ''}${t === 'night' ? ', de noite' : ''}`;
const abre = async (b, url, [w, z, t], recs) => { const p = await phone(b, url, { width: w }); await p.setViewportSize({ width: w, height: 800 }); const n = await p.evaluate(() => Date.now()); await seed(p, recs(n)); await p.evaluate(([z, t]) => { LS.set('size', z === '2' ? '' : z); LS.set('theme', t); applyTheme(); if (z === '2') document.documentElement.style.fontSize = '200%'; }, [z, t]); return p; };
const larga = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
const cenas = {
  async quantias({ b, url }) {
    for (const T of TAM) for (const ml of [90, 105, 0]) {
      const p = await abre(b, url, T, n => ml ? [{ k: 'feed', m: 'bottle', ml, milk: 'formula', ts: n - 3 * HOUR }] : []);
      const v = await p.evaluate(() => { A.q({ v: 'feed' }); return [...document.querySelectorAll('#sheet .btn.amt')].map(e => { const r = e.getBoundingClientRect(); return [e.dataset.v, Math.round(r.width), Math.round(r.height), e.scrollWidth <= e.clientWidth + 1 && [...e.childNodes].every(c => { const g = document.createRange(); g.selectNodeContents(c); return c.nodeType === 3 || g.getClientRects().length === 1; })]; }); });
      ok(`T-108 refeição a ${onde(T)}, último ${ml || 'nenhum'}: as quantidades têm todas o mesmo tamanho e a palavra cabe`, v.length === (ml === 105 ? 6 : 5) && new Set(v.map(x => x[1])).size === 1 && new Set(v.map(x => x[2])).size === 1 && v.every(x => x[3]), v); await p.context().close(); }
  },
  async totais({ b, url }) {
    for (const T of TAM) { const p = await abre(b, url, T, n => [{ k: 'feed', m: 'bottle', ml: 90, milk: 'formula', ts: n - 3 * HOUR }, { k: 'sleep', type: 'nap', ts: n - 7 * HOUR, end: n - 4.2 * HOUR }, { k: 'sleep', type: 'nap', ts: n - 100 * MIN }]);
      for (const h of ['day', 'clock']) { const v = await p.evaluate(h => { tab = 'hist'; hsub = h; render(true); const B = [...document.querySelectorAll('#view .count b')], q = B.map(e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); }); const s = q[1], l = q[2], um = B.map(e => Math.round(e.getBoundingClientRect().height)); return { lado: Math.abs(s.top - l.top) < 4 ? Math.round(l.left - s.right) : 99, um, q: q.length }; }, h);
        ok(`T-108 Diário, ${h === 'day' ? 'Dia' : 'Relógio'}, a ${onde(T)}: há espaço entre o total de sono e o mais longo, cada um numa linha`, v.q === 4 && v.lado >= 12 && new Set(v.um).size === 1, v); ok('a página não alarga', await larga(p)); }
      await p.context().close(); }
  },
  async consulta({ b, url }) {
    for (const T of TAM) { const p = await abre(b, url, T, n => [{ id: 'p1', k: 'appt', cat: 'visit', title: 'Consulta passada', date: n - 9 * DAY }, { id: 'p2', k: 'appt', cat: 'visit', title: 'Consulta feita', date: n + DAY, done: true }, { id: 'p3', k: 'appt', cat: 'vax', title: 'Vacina de teste', date: n + 2 * DAY }, { id: 'p4', k: 'appt', cat: 'visit', title: 'Consulta de longe', date: n + 9 * DAY }]);
      const le = () => p.evaluate(() => { tab = 'health'; sub = 'appts'; render(true); const e = document.querySelector('#view .hjc.nx'), a = document.querySelector('#view .alert'); return e && { t: e.innerText, id: e.querySelector('[data-id]').dataset.id, antes: !a || !!(e.compareDocumentPosition(a) & 4), n: document.querySelectorAll('.hjc.nx').length }; });
      let v = await le(); ok(`T-108 Consultas a ${onde(T)}: a próxima, por fazer e com data, está no cartão do topo`, v && v.n === 1 && v.antes && v.id === 'p3' && /Próxima vacina/.test(v.t) && /Vacina de teste/.test(v.t) && /Marcada para/.test(v.t), v); ok('a página não alarga', await larga(p));
      await p.click('.hjc.nx [data-id]'); ok('tocar no cartão abre a mesma ficha da lista', await p.evaluate(() => draft && draft.id === 'p3'));
      await p.context().close(); }
    const p = await abre(b, url, TAM[0], n => [{ id: 'f', k: 'appt', cat: 'vax', title: 'Vacina dada', date: n + DAY }]), v = await p.evaluate(() => { tab = 'health'; sub = 'appts'; for (const r of [...list('appt')]) put({ ...r, done: true }, true); render(true); return document.querySelectorAll('.hjc.nx').length; }); ok('sem nada por fazer não há cartão', v === 0, v);
    await p.evaluate(() => { put({ id: 'pm', k: 'appt', cat: 'visit', title: 'Consulta de teste', when: '60 meses', m: 60 }, true); render(true); }); const x = await p.evaluate(() => (document.querySelector('.hjc.nx') || {}).innerText || ''); ok('uma data que vem só da idade diz que é prevista, e nunca que está marcada', /Data prevista pela idade/.test(x) && !/Marcada/.test(x) && /≈/.test(x), x); await p.context().close();
  },
  async dados({ b, url }) {
    for (const T of TAM) { const p = await abre(b, url, T, () => []); const v = await p.evaluate(() => { LS.set('askNew', true); tab = 'more'; msub = 'data'; render(true); return [...document.querySelectorAll('#view .dg')].map(g => [g.querySelector('h3').innerText, [...g.querySelectorAll('button,label.btn')].map(e => (e.dataset.a || 'import') + (e.dataset.v ? ':' + e.dataset.v : '')), new Set([...g.querySelectorAll('.btn')].map(e => Math.round(e.getBoundingClientRect().left))).size <= 2]); });
      ok(`T-108 Dados a ${onde(T)}: Guardar, Exportar e Apagar, com os mesmos botões de antes`, JSON.stringify(v.map(x => x.slice(0, 2))) === JSON.stringify([['Guardar', ['bkopen', 'svopen', 'import']], ['Exportar', ['export:json', 'export:csv', 'summary:week', 'lgmisses', 'askmisses']], ['Apagar', ['askforget']]]) && v.every(x => x[2]), v); ok('a página não alarga', await larga(p)); await p.context().close(); }
  },
};
(async () => { const s = await serve(), b = await chromium.launch(); for (const c of (process.argv[2] || Object.keys(cenas).join()).split(',')) await cenas[c]({ b, url: s.url }); await b.close(); console.log(R.every(Boolean) ? `${R.length}/${R.length} ok` : `${R.filter(x => !x).length}/${R.length} FALHOU`); process.exit(R.every(Boolean) ? 0 : 1); })().catch(e => { console.log('✗ ' + e.stack); process.exit(1); });
