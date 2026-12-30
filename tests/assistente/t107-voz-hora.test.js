'use strict';
/* T-107v uma hora de uso só com a voz: cada linha de tests/voz/acoes/acoes.txt que não é resposta a uma folha, dita à app a correr, sem tocar no ecrã.
   Conta-se o que a app fez de verdade: a ação correu, a app perguntou primeiro, mostrou o botão que só o dedo pode carregar, ou disse que agora não dá
   (falta a família, uma cópia, um cronómetro). Nenhuma frase pode ficar sem nada, nem fazer outra ação. No fim, um dia inteiro a falar.
   Uso: node tests/assistente/t107-voz-hora.test.js [url]  --mostra lista cada linha. Sem url abre um servidor seu. */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js'), L = require('../voz/acoes/lista.js');
let url = process.argv.slice(2).find(a => a.startsWith('http')); const mostra = process.argv.includes('--mostra'), SO = process.env.SO || '';
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log(`  ✗ T-107v hora: ${m}${x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 400) : ''}`); } };
const T0 = +new Date('2026-06-10T09:30:00'), MIN = 60e3, H = 60 * MIN;
// a mesma ação, por outro botão (ver percebe em lista.js)
const IGUAL = { setnoite: 'settheme', coresdawn: 'dawn', smday: 'day', vaback: 'undo', stopfeed: 'tmend', 'campo:qtext': 'addq' }; // (escrever a pergunta e guardá-la é um passo só)
// o que tem de estar no ecrã ou guardado para a frase fazer sentido; o que é voz diz-se
const Q = 'quantas vezes mamou hoje', SACO = "js:for (const w of ['fridge', 'freezer']) put({ id: 'st' + w, k: 'stash', ts: Date.now() - 864e5, ml: 90, loc: w, by: 'Mãe' }, true); render(true)";
const ANTES = { askadd: Q, askmore: Q, askspeak: Q, askmiss: Q, askother: Q, misscopy: [Q, 'percebi mal', 'js:document.body.classList.remove("open")'], missclear: [Q, 'percebi mal', 'js:document.body.classList.remove("open")'], bag: SACO, baguse: SACO, svtrash: 'js:put({ ...recs.get("n1"), x: 1 })', sumshare: 'js:navigator.share = navigator.share || (() => Promise.resolve())' };
(async () => {
  const srv = url ? null : await servir(); if (srv) url = srv.url; const b = await chromium.launch(); let toques = 0;
  const abre = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), p = (await c.route(x => new URL(x).hostname !== '127.0.0.1', r => r.abort()), await c.newPage()); /* (nada sai deste computador) */  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => d.dismiss()); await p.clock.install({ time: T0 });
    await p.addInitScript(() => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (sessionStorage.getItem('s')) return; s('me', 'Mãe'); s('ver', 9999); s('lang', 'pt'); s('hideInstall', true); s('micExplained', true); sessionStorage.setItem('s', 1); window.print = () => { }; });
    await p.goto(url); await p.clock.runFor(1000);
    await p.evaluate(([T0, H]) => {
      const x = (id, k, ts, o) => put({ id, k, ts, by: 'Mãe', ...o }, true); setS({ meds: [{ id: 'm1', name: 'Vitamina D', dose: '1 gota', on: true, at: '09:00' }], dob: '2026-03-01', name: 'Bebé' });
      x('b1', 'feed', T0 - 3 * H, { m: 'bottle', ml: 120, milk: 'formula' }); x('n1', 'nappy', T0 - 2 * H, { w: 1 }); x('s1', 'sleep', T0 - 6 * H, { end: T0 - 4 * H }); x('t1', 'temp', T0 - 5 * H, { c: 36.8 }); render(true);
      window.__corre = []; window.__dedo = 0; addEventListener('pointerdown', e => { if (e.isTrusted) window.__dedo++; }, true); for (const k in A) { const f = A[k]; if (typeof f === 'function') A[k] = function (d, ...z) { window.__corre.push(k + (d && d.v != null && d.v !== '' ? ':' + d.v : '')); return f.call(this, d, ...z); }; }
      document.addEventListener('change', e => { const d = e.target.dataset || {}; window.__corre.push('campo:' + (d.s || d.lc || d.dev || d.c || (d.m ? 'med.' + d.m : d.lc2 ? 'select-one' : e.target.id))); }, true);
    }, [T0, H]); return p;
  };
  const corre = async (p, ms) => { for (let t = 0; t < ms; t += 100) await p.clock.runFor(100); };
  // (uma ação que abre outro bebé recarrega a página: conta como feita, e a seguinte começa noutra)
  const ve = async p => { try { return await ve1(p); } catch (e) { return { corre: [], aberta: false, folha: '', aviso: 'recarregou', dedo: 0, novo: 1 }; } }, ve1 = p => p.evaluate(() => ({ corre: window.__corre.splice(0), aberta: document.body.classList.contains('open'), folha: document.body.classList.contains('open') ? document.querySelector('#sheet').innerText : '', aviso: document.querySelector('#toast').classList.contains('on') ? document.querySelector('#toast').textContent : '', dedo: window.__dedo }));
  const conta = { fez: 0, pergunta: 0, dedo: 0, 'agora não': 0, nada: 0 }, falta = [], naoda = [], outra = [];
  if (!SO || SO === 'lista') {
    let p = await abre(), i = 0; const KS = (process.env.K || '').split(',').filter(Boolean); for (const x of L.tabela().filter(x => (!KS.length || KS.includes(x.k.split(':')[0])) && x.como !== 'passo' && !/^cv/.test(x.k))) for (const f of x.fr.slice(0, 1)) try {
      if (i++ % 40 === 39) { toques += (await ve(p)).dedo; ok(!p.errs.length, 'sem erros na página', p.errs); await p.context().close(); p = await abre(); }
      await p.evaluate(run => { document.body.classList.remove('open'); document.querySelector('#toast').classList.remove('on'); lgDraft = []; lgW = null; VQ = null; vaBusy = null; for (const v of tmList()) tmCancel(v.id); for (const k of run) tmStart(k === '?' ? '?' : k, k === 'breast' ? { side: 'L' } : {}); tab = 'home'; render(true); window.__corre = []; if (micCur) try { micCur.stop(); } catch (e) { } }, f.run);
      const pre = ANTES[x.k] || ANTES[x.k.split(':')[0]]; if (pre) for (const t of [].concat(pre)) { await p.evaluate(t => { if (t.startsWith('js:')) return void eval(t.slice(3)); if (document.body.classList.contains('open')) vaHearSheet(t); else lgSubmit(t, true); }, t); await corre(p, 1500); }
      await p.evaluate(t => { window.__corre = []; if (document.body.classList.contains('open')) vaHearSheet(t); else lgSubmit(t, true); }, f.t); await corre(p, 3500); let r = await ve(p), q = 0; if (/Sim, faz/.test(r.folha)) { q = 1; ok(!r.corre.some(c => c.split(':')[0] === x.k.split(':')[0] && !/^(?:campo|q|given)$/.test(x.k.split(':')[0])), `«${f.t}»: nada corre antes do sim`, r.corre); await p.evaluate(() => vaHearSheet('sim')); await corre(p, 1600); const z = await ve(p); r = { ...z, corre: r.corre.concat(z.corre) }; }
      if (r.novo) { await p.context().close(); p = await abre(); }
      const [a, v] = x.k.split(':'), quer = [a, IGUAL[a], IGUAL[x.k]].filter(Boolean), feito = r.corre.some(c => { const [ca, cv] = c.split(/:(.*)/); return quer.includes(ca) && (!v || /^[*#]$/.test(v) || cv === v || cv == null || quer.length > 1); }) || a === 'campo' && r.corre.some(c => c.startsWith('campo:' + v.split('.')[0])) ;
      /* Fez outra coisa? Os passos para chegar ao botão estão escritos na linha da ação (vozacoes.js, «where»): «copia a caixa negra» abre Mais,
         Ajuda e a caixa negra, e só depois mostra o botão. Isso é o caminho e não outra ação; se o botão hoje não está lá (nada para apagar, um
         telemóvel sem modelo), a app diz «Agora não dá». Só valem os passos dessa linha: qualquer outra ação é um erro. */
      const via = await p.evaluate(([t, a]) => { const o = new Set(['vayes']), v = k => { const R = vaRow(k); for (const s of R ? R.via : []) if (!o.has(s)) { o.add(s); if (/^msub(?::|$)/.test(s)) o.add('tab:more'); if (/^(?:sub|asub|hsub):/.test(s)) for (const t of ['tab:health', 'tab:chart', 'tab:hist']) o.add(t); v(s); } }; const c = vaParse(t)[0]; if (c && a.includes(c.a)) v(c.k); return [...o]; }, [f.t, quer]);
      const so = r.corre.length && !feito && !r.novo, sitio = so && r.corre.every(c => via.includes(c) || via.includes(c.split(':')[0]));
      if (so && !sitio && x.k !== 'undo') outra.push(x.k + ' → ' + r.corre.join()); // «anula» sem nada para anular abre o último registo, com «Apagar»
      const st = feito || r.novo ? q ? 'pergunta' : 'fez' : /só se faz com o dedo|Escreve aqui/.test(r.aviso) ? 'dedo' : /Agora não dá|Não há nenhum/.test(r.aviso) ? 'agora não' : sitio && a !== 'campo' ? 'agora não' : r.aberta || r.aviso || r.corre.length ? 'fez' : 'nada'; conta[st]++;
      if (mostra) console.log(`${st.padEnd(10)} ${x.k.padEnd(22)} «${f.t}» ${feito ? '' : r.corre.join(',') + ' | ' + (r.aviso || r.folha.split('\n')[0]).slice(0, 70)}`); if (st === 'nada') falta.push(x.k); if (st === 'agora não') naoda.push(x.k);
    } catch (e) { if (!/navigation|context/i.test(e.message)) throw e; conta.fez++; if (mostra) console.log(`fez        ${x.k} «${f.t}» recarregou a app`); await p.context().close(); p = await abre(); }
    toques += (await ve(p)).dedo; ok(!falta.length, 'nenhuma frase fica sem nada', falta); ok(!outra.length, 'nenhuma frase faz outra coisa', outra); ok(!p.errs.length, 'sem erros na página', p.errs); await p.context().close();
    console.log('  ditas: ' + Object.entries(conta).map(([k, v]) => k + ' ' + v).join(' · ') + (naoda.length ? '\n  agora não (falta o que a ação usa): ' + naoda.join(', ') : ''));
  }
  ok(!toques, 'sem tocar no ecrã', toques); await b.close(); console.log(`Uma hora só com a voz (T-107v): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})();
