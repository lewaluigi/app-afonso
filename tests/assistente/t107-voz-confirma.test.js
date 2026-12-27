'use strict';
/* T-107v67: nenhuma ação que pede confirmação corre sem perguntar primeiro. São todas as linhas «c» e «C» de VA_T (vozacoes.js), mais «apaga o
   último…» e os valores do bebé e dos medicamentos; a lista sai da app a correr, e uma linha nova entra sozinha.
   «C»: a pergunta é deste ficheiro («Ouvi: …. Faço isto?»), e antes do «sim» o botão não corre. «c»: a pergunta é da app, e antes da resposta
   nada muda: nem registos, nem definições, nem pedidos para fora. Onde o botão não existe hoje (falta família, cópias, outro bebé), põe-se um
   botão igual no ecrã, para a ação correr mesmo. Uso: node tests/assistente/t107-voz-confirma.test.js [url]   K=<chave>,…   --mostra */
const { chromium } = require('playwright'), { servir } = require('./t107-servir.js'), L = require('../voz/acoes/lista.js');
let url = process.argv.slice(2).find(a => a.startsWith('http')); const mostra = process.argv.includes('--mostra'), KS = (process.env.K || '').split(',').filter(Boolean);
let n = 0, bad = 0; const ok = (v, m, x) => { n++; if (!v) { bad++; console.log(`  ✗ T-107v67 ${m}${x !== undefined ? ' · ' + JSON.stringify(x).slice(0, 400) : ''}`); } };
const T0 = +new Date('2026-06-10T09:30:00'), H = 36e5;
(async () => {
  const srv = url ? null : await servir(); if (srv) url = srv.url; const b = await chromium.launch();
  const abre = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, locale: 'pt-PT', timezoneId: 'Europe/Lisbon', serviceWorkers: 'block' }), fora = []; await c.route(x => new URL(x).hostname !== '127.0.0.1', r => { fora.push(r.request().url()); return r.abort(); });
    const p = await c.newPage(); p.fora = fora; p.dlg = 0; p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => { p.dlg++; d.dismiss(); }); p.on('download', () => fora.push('ficheiro')); await p.clock.install({ time: T0 });
    await p.addInitScript(() => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (sessionStorage.getItem('s')) return; s('me', 'Mãe'); s('ver', 9999); s('lang', 'pt'); s('hideInstall', true); s('micExplained', true); localStorage.setItem('btp:list', '["","2"]'); localStorage.setItem('bt2:b:core', JSON.stringify([{ id: 'settings', name: 'Outro bebé', u: 1 }])); localStorage.setItem('bt2:buckets', '["core"]'); sessionStorage.setItem('s', 1); });
    await p.goto(url); await p.clock.runFor(1000);
    await p.evaluate(([T0, H]) => {
      setS({ meds: [{ id: 'm1', name: 'Vitamina D', dose: '1 gota', on: true, at: '09:00' }], dob: '2026-03-01', name: 'Bebé' }); const x = (id, k, ts, o) => put({ id, k, ts, by: 'Mãe', ...o }, true);
      x('b1', 'feed', T0 - 3 * H, { m: 'bottle', ml: 120, milk: 'formula' }); x('n1', 'nappy', T0 - 2 * H, { w: 1 }); x('s1', 'sleep', T0 - 6 * H, { end: T0 - 4 * H }); x('st1', 'stash', T0 - 24 * H, { ml: 90, loc: 'fridge' }); x('st2', 'stash', T0 - 30 * H, { ml: 60, loc: 'freezer' }); render(true);
      window.__corre = []; for (const k in A) { const f = A[k]; if (typeof f === 'function') A[k] = function (d, ...z) { window.__corre.push(k); return f.call(this, d, ...z); }; }
      document.addEventListener('change', e => { const d = e.target.dataset || {}; window.__corre.push('campo'); }, true);
      /* Tudo o que se guarda: registos e definições. De fora ficam só marcas que a app escreve sozinha ao abrir um ecrã, sem mexer em dados de
         ninguém: caixa negra, o número interno das cópias deste bebé (svId, svOk) quando se viu a pasta das cópias (bk) e a hora em que se viu o ecrã (seen). */
      window.__estado = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!/^(?:btp:caixa|bt:(?:svId|svOk|bk|seen))$/.test(k)) o[k] = localStorage.getItem(k); } return JSON.stringify([[...recs.values()].sort((a, b) => a.id < b.id ? -1 : 1), o, me]); };
    }, [T0, H]); return p;
  };
  const corre = async (p, ms) => { for (let t = 0; t < ms; t += 100) await p.clock.runFor(100); };
  const ve = p => p.evaluate(() => ({ corre: window.__corre.splice(0), sim: !!document.querySelector('body.open #sheet [data-a="vayes"]'), folha: document.body.classList.contains('open') ? document.querySelector('#sheet').innerText.slice(0, 300) : '', aviso: document.querySelector('#toast').classList.contains('on') ? document.querySelector('#toast').textContent : '', e: window.__estado() }));
  const dif = (a, b) => { const x = JSON.parse(a), y = JSON.parse(b), o = []; for (const k of new Set([...Object.keys(x[1]), ...Object.keys(y[1])])) if (x[1][k] !== y[1][k]) o.push(k); if (JSON.stringify(x[0]) !== JSON.stringify(y[0])) o.push('registos'); if (x[2] !== y[2]) o.push('quem'); return o; };
  let p = await abre(), i = 0; const T = await p.evaluate(() => vaRows().filter(r => /^[cC]$/.test(r.how)).map(r => ({ k: r.k, a: r.a, v: r.v, val: r.val, how: r.how }))), conta = { ficheiro: 0, app: 0, 'agora não dá': 0 };
  // a frase de cada linha: a que a própria app lê como sendo essa linha
  const frases = L.tabela().flatMap(x => x.fr.map(f => f.t)).concat('liga o lembrete da vitamina D', 'marca a vitamina D como dada', 'marca os lembretes da vitamina D às dez'), de = await p.evaluate(F => { const o = {}; for (const t of F) { const c = vaParse(t); if (c.length === 1 && !c.rest) (o[c[0].k] = o[c[0].k] || []).push([t, c[0].val != null || c[0].a === 'given']); } return o; }, frases);
  ok(T.length >= 50, 'a lista das ações que pedem confirmação', T.length);
  const soltas = await p.evaluate(() => vaRows().filter(r => /^[lw]$/.test(r.how) && r.a !== 'delask' && /(?:del|clear|off|disc|drop|unsync|export|skip|wipe)$/.test(r.a) && r.a !== 'askclear').map(r => r.k)); ok(!soltas.length, 'nenhuma ação que apaga ou manda dados está como «logo» (askclear só limpa a pergunta escrita)', soltas);
  const casos = T.flatMap(r => (de[r.k] || []).slice(0, 2).map(([t, val]) => ({ ...r, t, C: r.how === 'C' || r.a === 'given' || r.a === 'campo' && val }))); for (const r of T) ok(!!de[r.k], `${r.k} tem uma frase que a faz`);
  for (const t of ['apaga o último registo', 'apaga a última fralda', 'apaga o último biberão']) casos.push({ k: 'delask', a: 'del', t, app: 1 });
  const nova = async () => { ok(!p.errs.length, 'sem erros na página', p.errs); await p.context().close(); p = await abre(); };
  for (const c of casos) try {
    if (KS.length && !KS.includes(c.k.split(/[:=]/)[0]) && !KS.includes(c.k)) continue; if (i++ % 12 === 11) await nova();
    for (const falso of [0, 1]) {
      const e0 = await p.evaluate(() => { document.body.classList.remove('open'); document.querySelector('#toast').classList.remove('on'); document.querySelectorAll('.falso').forEach(x => x.remove()); lgDraft = []; lgW = null; VQ = null; vaBusy = null; VT = null; tab = 'home'; render(true); window.__corre = []; return window.__estado(); }); p.fora.length = 0; p.dlg = 0;
      if (falso) await p.evaluate(c => { localStorage.setItem('btp:list', '["","2"]'); const x = document.createElement('button'); x.className = 'falso'; x.dataset.a = c.a; if (c.v != null) x.dataset.v = /^[*{]/.test(c.v) ? '' : c.v; const V = { babydel: '2', backupask: '2026-06-09' }; if (V[c.a]) x.dataset.v = V[c.a]; x.textContent = 'x'; x.style.cssText = 'position:fixed;top:0;left:0;z-index:99;width:44px;height:44px'; document.body.append(x); }, c);
      await p.evaluate(t => lgSubmit(t, true), c.t); await corre(p, 2600); let r = await ve(p); const nome = `${c.k} «${c.t}»${falso ? ' (botão posto)' : ''}`, mudou = dif(e0, r.e), nao = /Agora não dá/.test(r.aviso), app = !nao && (r.folha || p.dlg || /outra vez/i.test(r.aviso)); // (sem o botão, a app abre o sítio e diz que não dá: experimenta-se com um botão posto)
      ok(!mudou.length, `${nome}: nada muda antes da resposta`, [mudou, r.corre, r.aviso]); ok(!p.fora.length, `${nome}: nada sai do telemóvel antes da resposta`, p.fora);
      if (c.C) { ok(r.sim && !r.corre.includes(c.a), `${nome}: pergunta primeiro e o botão não corre`, [r.corre, r.folha.slice(0, 80), r.aviso]); conta.ficheiro++; }
      const estado = c.C ? 'ficheiro' : app ? 'app' : 'agora não dá'; if (!c.C && (falso || app)) { ok(app || /Agora não dá|Não há nenhum/.test(r.aviso) || !r.corre.includes(c.a), `${nome}: a app pergunta`, [r.corre, r.aviso]); conta[estado]++; }
      if (mostra) console.log(`${estado.padEnd(13)} ${nome} → ${r.corre.join()} | ${(r.aviso || r.folha.split('\n')[0] || (p.dlg ? 'pergunta do telemóvel' : '')).slice(0, 80)}`);
      if (r.folha) { await p.evaluate(() => vaHearSheet('não')); await corre(p, 1500); r = await ve(p); const m = dif(e0, r.e); ok(!m.length && !(c.C && r.corre.includes(c.a)), `${nome}: com «não» nada muda`, [m, r.corre, r.aviso]); }
      if (c.C || app || c.app) break;
    }
  } catch (e) { ok(false, `${c.k} «${c.t}»: a página não muda de sítio antes da resposta`, e.message.split('\n')[0]); await p.context().close(); p = await abre(); }
  ok(!p.errs.length, 'sem erros na página', p.errs); await b.close(); console.log('  perguntas: ' + Object.entries(conta).map(([k, v]) => k + ' ' + v).join(' · ')); console.log(`Confirmar antes de fazer, pela voz (T-107v67): ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})();
