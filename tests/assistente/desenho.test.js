'use strict';
/* 106: desenho e gráficos. Uso: node tests/assistente/desenho.test.js [ensaio,ensaio]   (APP=<pasta> corre contra outra versão)
   Cada ensaio tem o código T-xx da triagem (docs/auditoria/TRIAGEM.md). Os números esperados são contados aqui, minuto a minuto,
   sem usar nada da app (desenho/lib.js, truth). */
const L = require('./desenho/lib.js'), { phone, seed, days, charts, ask, truth, H, one, dmy, clean, MIN } = L;
let n = 0, bad = 0; const ok = (m, c, d) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m + (c || d === undefined ? '' : ' · ' + JSON.stringify(d).slice(0, 700))); };
const only = (process.argv[2] || '').startsWith('http') ? '' : process.argv[2] || '';

const T = {
  // T-05 T-10 T-17: the charts, the PDF, the summary and the assistant give the same number, and it is the right one
  async contas({ b, url }) {
    const at = (Y, M, D, h, m = 0) => new Date(Y, M, D, h, m).getTime(), bot = (ts, ml) => ({ k: 'feed', m: 'bottle', ts, ml, milk: 'formula' }), sl = (ts, end, type = 'nap') => ({ k: 'sleep', ts, end, type });
    const mess = []; for (let d = 1; d < 12; d++) { if (d === 3 || d === 6) continue; for (let i = 0; i < 3 + d % 3; i++) mess.push(bot(at(2026, 9, 28 - d, 2 + i * 4, d), 60 + d * 5)); mess.push(sl(at(2026, 9, 28 - d, 13), at(2026, 9, 28 - d, 15)), sl(at(2026, 9, 28 - d, 14), at(2026, 9, 28 - d, 15, 30)), sl(at(2026, 9, 27 - d, 22), at(2026, 9, 28 - d, 6, 15), 'night'), sl(at(2026, 9, 27 - d, 23), at(2026, 9, 28 - d, 5), 'night'), { k: 'nappy', ts: at(2026, 9, 28 - d, 9), w: 1, d: d % 2 }); }
    const S = [['0 dias', '2026-12-23T15:00:00', () => []], ['1 dia', '2026-12-23T15:00:00', x => days(1, x)], ['7 dias', '2026-12-23T15:00:00', x => days(7, x)], ['90 dias', '2026-12-23T15:00:00', x => days(90, x)],
      ['sonos sobrepostos, dias sem registos e a hora de inverno (25/10/2026)', '2026-10-28T12:00:00', () => mess], ['a hora de verão (28/03/2027)', '2027-03-31T12:00:00', x => days(8, x)],
      ['um sono a decorrer desde ontem', '2026-12-23T09:00:00', x => [...days(4, x).filter(r => r.k !== 'sleep' || r.ts < at(2026, 11, 22, 18)), { k: 'sleep', type: 'night', ts: at(2026, 11, 22, 21), end: null }]]];
    for (const [name, now, mk] of S) {
      const p = await phone(b, url, { at: now, set: { dob: '2026-09-13' } }), R = mk(now); await seed(p, R); const N = await p.evaluate(() => Date.now()), X = truth(R, N), bads = []; let cmp = 0;
      const eq = (w, got, want) => { cmp++; got = String(clean(got)); if (got !== String(want)) bads.push(`${w}: a app diz «${got}», a conta à parte «${want}»`); };
      for (const per of [7, 30]) {
        const l = X.days(per), C = await charts(p, per), D0 = x => dmy(x.t).slice(0, 5), un = (v, a, z) => v + ' ' + (v === '1' ? a : z);
        for (const [id, f, k] of [['sleep', H, 'sleep'], ['feeds', v => un(one(v), 'vez', 'vezes'), 'feeds'], ['ml', v => Math.round(v) + ' ml', 'ml'], ['min', v => Math.round(v) + ' min', 'bm'], ['nappy', v => un(one(v), 'fralda', 'fraldas'), 'nap']]) {
          const c = C[id], a = X.mean(l, k); if (!c) { eq(`gráfico ${id}, ${per} dias, não existe`, l.reduce((u, x) => u + x[k], 0), 0); continue; }
          const val = x => { const r = c.rows.find(r => r[0].endsWith(D0(x))); return !r || r[1] === 'sem registos' ? '–' : r[1] + (id === 'nappy' ? ` ${r[2]}/${r[3]}` : id === 'sleep' ? ` ${r[2]}+${r[3]}` : ''); };
          eq(`gráfico ${id}, ${per} dias`, l.map(val).join(' | '), l.map(x => x.any || k === 'sleep' && x.sleep ? f(x[k]) + (id === 'nappy' ? ` ${x.wet}/${x.dirty}` : id === 'sleep' ? ` ${H(x.night)}+${H(x.sleep - x.night)}` : '') : '–').join(' | '));
          eq(`gráfico ${id}, média de ${per} dias`, a.n ? c.big + ' ' + (/média de \d+ dias?: .*?(?=hoje, até agora|$)/.exec(c.leg) || [''])[0] : /sem média: ainda não há dias completos/.test(c.sub), a.n ? `${f(a.v)} média de ${a.n} ${a.n === 1 ? 'dia' : 'dias'}: ${f(a.v)}` : 'true');
        }
        const G = C.gap, gp = l.map(x => X.gaps(x.t, x.z)), mid = X.middle(gp.filter((g, i) => l[i].any && !l[i].today).flat());
        if (!G) eq(`intervalo, ${per} dias, sem gráfico`, gp.flat().length, 0); else { eq(`intervalo por dia, ${per} dias`, l.map(x => { const r = G.rows.find(r => r[0].endsWith(D0(x))); return !r || r[1] === 'sem registos' ? '–' : r[1]; }).join(' | '), gp.map(g => g.length ? H(X.middle(g)) : '–').join(' | ')); if (mid != null) eq(`intervalo, ${per} dias`, G.big, H(mid)); }
        const [bytes, text] = await p.evaluate(k => { repP = { k, a: 0, b: 0 }; return [Array.from(buildReport()), summaryText(repRange())]; }, String(per)), lines = L.pdfLines(L.pdfText(bytes)), m = k => X.mean(l, k), nn = m('feeds').n;
        eq(`PDF, ${per} dias`, lines.filter(x => /^\d\d\/\d\d\/\d{4}( \(até agora\))?$/.test(x[0]) && x.length > 2).map(x => [x[0].slice(0, 10), ...x.slice(1, 5), ...x.slice(6, 8)].join('|')).join('\n'), l.filter(x => x.any).map(x => [dmy(x.t), x.feeds, Math.round(x.bm), x.ml, H(x.sleep), x.wet, x.dirty].join('|')).join('\n'));
        eq(`PDF, médias de ${per} dias`, (r => r ? [r[0], ...r.slice(1, 5), ...r.slice(6, 8)].join('|') : '')(lines.find(x => /^Média \(/.test(x[0]))), nn ? [`Média (${nn} ${nn === 1 ? 'dia' : 'dias'})`, one(m('feeds').v), Math.round(m('bm').v), Math.round(m('ml').v), H(m('sleep').v), one(m('wet').v), one(m('dirty').v)].join('|') : '');
        eq(`resumo, médias de ${per} dias`, (clean(text).split('\n').find(x => /médias?.*dias? completos?/i.test(x)) || '').replace(/^.*?(?=\d+ dias? completo)/, ''), nn ? `${nn} ${nn === 1 ? 'dia completo' : 'dias completos'} com registos: ${one(m('feeds').v)} refeições · ${Math.round(m('ml').v)} ml de biberão · sono ${H(m('sleep').v)} · ${one(m('wet').v)} xixi / ${one(m('dirty').v)} cocó` : 'Sem médias: não há dias completos com registos neste período.');
        const W = X.per(l[0].t, l[per - 1].z), q = per === 7 ? 'nos últimos 7 dias' : 'nos últimos 30 dias', v = (c, x) => c ? x : '';
        for (const [t, w] of [[`quanto dormiu ${q}`, v(W.any || W.sleep, H(W.sleep))], [`quantas refeições ${q}`, v(W.any, W.feeds)], [`quantos ml de biberão ${q}`, v(W.any, W.ml + ' ml')], [`média de sono ${q}`, v(m('sleep').n, H(m('sleep').v))], [`em média quantas refeições por dia ${q}`, v(nn, one(m('feeds').v))]]) if (R.length) eq(`assistente, «${t}»`, (await ask(p, t)).big, w);
      }
      ok(`T-05 T-10 T-17 ${name}: gráficos, PDF, resumo e assistente iguais à conta à parte (${cmp} comparações)`, !bads.length, bads.slice(0, 3)); ok(`${name}: sem erros`, !p.errs.length, p.errs); await p.context().close();
    }
  },
  // T-33 T-38 T-39: the message after an entry or a deletion
  async aviso({ b, url }) {
    const see = p => p.evaluate(() => { const t = document.querySelector('#toast'), r = t.getBoundingClientRect(), hit = [...t.querySelectorAll('button')].every(x => { const q = x.getBoundingClientRect(), e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return q.x >= r.x && q.right <= r.right + .5 && e && e.closest('button') === x; });
      return { on: t.classList.contains('on'), say: t.innerText.replace(/\s+/g, ' ').trim(), high: Math.round(r.height), in: r.x >= 0 && r.right <= innerWidth && r.y >= 0 && r.bottom <= innerHeight && t.scrollWidth <= t.clientWidth + 1, hit, acts: [...t.querySelectorAll('button')].map(x => x.dataset.a) }; });
    for (const [font, size, lang, w] of [[100, '', 'pt', 390], [150, '', 'es', 390], [200, '', 'pt', 390], [200, 'xl', 'fr', 390], [200, 'xl', 'en', 320]]) {
      const p = await phone(b, url, { font, size, lang, w }), at = `letra a ${font}%${size ? ' e «Muito grande»' : ''}, ${w} px, ${lang}`; await seed(p, days(2, '2026-12-23T15:00:00')); await p.evaluate(() => { document.body.classList.remove('open'); render(true); });
      const n0 = await p.evaluate(() => list('feed').length); await p.evaluate(() => A.repbottle({})); await p.waitForTimeout(50); let s = await see(p); ok(`T-33 biberão registado, ${at}: o aviso não passa de um terço do ecrã e os botões tocam-se`, s.on && s.high <= 844 / 3 && s.in && s.hit && s.acts.join() === 'undo,edit', s);
      const id = await p.evaluate(() => list('feed').sort((a, c) => c.ts - a.ts)[0].id); await p.evaluate(id => A.delgo({ v: id }), id); await p.waitForTimeout(50); s = await see(p); ok(`T-39 T-33 registo apagado, ${at}: o aviso tem só «Anular»`, s.on && s.high <= 844 / 3 && s.in && s.hit && s.acts.join() === 'undo', s);
      const g = await p.evaluate(() => list('feed').length); await p.click('#toast [data-a="undo"]'); ok(`apagar e anular, ${at}: o registo volta`, g === n0 && await p.evaluate(id => list('feed').some(r => r.id === id), id), [g, n0]);
      ok(`aviso, ${at}: sem erros`, !p.errs.length, p.errs); await p.context().close();
    }
    for (const [theme, font] of [['day', 100], ['dawn', 100], ['dawn', 150], ['day', 200]]) {
      const p = await phone(b, url, { theme, font }); await seed(p, days(1, '2026-12-23T15:00:00')); await p.evaluate(() => { A.repbottle({}); }); await p.waitForTimeout(50); await p.evaluate(() => A.q({ v: 'temp' })); await p.waitForTimeout(50);
      const s = await p.evaluate(() => { const t = document.querySelector('#toast'), r = t.getBoundingClientRect(), on = t.classList.contains('on'); return [on, [...document.querySelectorAll('#sheet button,#sheet input')].filter(x => { const q = x.getBoundingClientRect(); return on && q.width && q.bottom > r.top && q.top < r.bottom && q.right > r.left && q.left < r.right; }).map(x => x.textContent || x.name)]; });
      ok(`T-38 aviso ainda à vista e folha da temperatura, ${theme}, letra a ${font}%: nenhum botão da folha fica tapado`, !s[1].length, s); await p.context().close();
    }
  },
  // T-78 T-82: the contrast of every text of 14 screens in the 4 palettes, and the colour of what is tapped apart from the colour of sleep
  async cores({ b, url }) {
    const V = { Hoje: () => { document.body.classList.remove('open'); tab = 'home'; }, 'Hoje a mamar': () => { put({ id: 'mamarrrrrrrr', k: 'feed', m: 'breast', ts: Date.now() - 9e5, segs: [{ s: 'L', a: Date.now() - 9e5 }], end: null }); tab = 'home'; }, Dia: () => { recs.delete('mamarrrrrrrr'); cache = {}; tab = 'hist'; hsub = 'day'; }, Gráficos: () => { hsub = 'week'; }, 'Gráficos de um dia': () => { if (typeof EXTRA_ACTIONS.grp === 'function') EXTRA_ACTIONS.grp({ v: '1' }); }, Saúde: () => { tab = 'health'; sub = 'log'; }, Peso: () => { sub = 'growth'; }, Consultas: () => { sub = 'appts'; }, 'Leite guardado': () => { put({ id: 'leiteeeeeeee', k: 'stash', ts: Date.now() - 2 * 864e5, ml: 100, loc: 'fridge' }); sub = 'stash'; }, Alimentar: () => { sub = 'log'; A.q({ v: 'feed' }); }, Fralda: () => A.q({ v: 'nappy' }), Temperatura: () => A.q({ v: 'temp' }), Perguntar: () => { openSheet(askSheetHtml()); askRun('quantas refeições hoje'); }, Sugestões: () => { document.body.classList.remove('open'); tab = 'health'; sub = 'log'; render(true); const d = document.createElement('div'); d.innerHTML = tipCard({ k: 'note', lvl: 'tip', t: 'Um', x: 'Dois' }) + tipCard({ k: 'sleep', lvl: 'good', t: 'Um', x: 'Dois' }) + tipCard({ k: 'nappy', lvl: 'watch', t: 'Um', x: 'Dois' }); $('#view').prepend(d); } };
    for (const [theme, name] of [['day', 'claro'], ['night', 'escuro'], ['dim', 'ainda mais escuro'], ['dawn', 'madrugada']]) {
      const p = await phone(b, url, { theme, set: { mods: { pump: true, stash: true, tummy: true, growth: true, appts: true, miles: true } } }); await seed(p, days(8, await p.evaluate(() => Date.now()))); const low = []; let all = 0;
      for (const [k, f] of Object.entries(V)) { await p.evaluate(`{ const f = ${f}; f(); if (!document.body.classList.contains('open') && !String(f).includes('tipCard')) render(true); }`); await p.waitForTimeout(60); const l = await L.contrast(p); all += l.length; const dis = await p.evaluate(() => [...document.querySelectorAll('button:disabled')].map(x => x.textContent.trim())); for (const x of l) if (x[0] < 4.5 && !dis.includes(x[1])) low.push([k, ...x]); }
      ok(`T-78 ${name}: ${all} textos em 14 ecrãs com contraste de 4,5 ou mais`, !low.length && all > 300, low.length ? low : all);
      const c = await p.evaluate(() => { document.body.classList.remove('open'); tab = 'home'; render(true); const g = getComputedStyle(document.documentElement), v = x => g.getPropertyValue(x).trim(), css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).map(r => r.cssText).join(' '); const used = new Set([...css.matchAll(/var\((--[\w-]+)\)/g)].map(m => m[1])), un = [...used].filter(k => !v(k) && !css.includes(k + ':')); return { action: v('--action'), sleep: v('--sleep'), poo: v('--poo'), sym: v('--sym'), nav: getComputedStyle(document.querySelector('#nav button.on')).color, undef: un, bar: document.querySelector('meta[name=theme-color]').content, bg: v('--bg') }; });
      ok(`T-82 ${name}: a cor do que se toca não é a do sono, e nenhuma variável fica por definir`, c.action && c.poo && (theme === 'dawn' ? c.sym === '#d65038' : c.action !== c.sleep) && !c.undef.length, c); ok(`${name}: a barra do navegador tem a cor do fundo`, c.bar === c.bg, c); ok(`${name}: sem erros`, !p.errs.length, p.errs); await p.context().close();
    }
  }
};
(async () => {
  const s = await L.serve(), b = await L.chromium.launch(); for (const k of Object.keys(T)) { if (only && !only.split(',').includes(k)) continue; try { await T[k]({ b, url: s.url }); } catch (e) { ok(k + ': o ensaio correu', false, String(e.message || e).split('\n')[0]); } }
  await b.close(); s.close(); console.log(`\n${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
