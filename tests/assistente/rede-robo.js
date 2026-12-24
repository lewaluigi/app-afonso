'use strict';
/* O robô da rede de segurança dos medicamentos: diz ou escreve uma frase, toca em tudo como uma pessoa (Guardar, Confirmar) e conta
   o que viu. Não usa nenhuma função de rede.js: só lê o ecrã e o que ficou gravado.
   abrir(browser, url, lingua) → página; dizer(página, frase, modo, registos) → { ecras, tomas, avisos, gravadas, erro }
     modo: 'texto' (caixa), 'voz' (uma frase dita), 'conversa' (conversa contínua) */
process.env.TZ = process.env.TZ || 'Europe/Lisbon';
const NOW = '2026-12-22T15:00:00Z';
async function abrir(b, url, lang) {
  const c = await b.newContext({ timezoneId: 'Europe/Lisbon', locale: 'pt-PT', serviceWorkers: 'block', viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.erros = [];
  await c.route(u => u.hostname !== '127.0.0.1', r => r.abort()); await p.clock.install({ time: new Date(NOW) }); p.on('pageerror', e => p.erros.push(e.message));
  await p.addInitScript(l => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); s('me', 'Mãe'); s('ver', 9999); s('lang', l); localStorage.setItem('btp:lang', JSON.stringify(l)); s('country', 'PT'); s('hideInstall', true); }, lang);
  await p.goto(url); await p.waitForFunction(() => typeof lgSubmit === 'function' && typeof put === 'function' && typeof lgTalk === 'function');
  await p.evaluate(() => {
    window.__puts = []; const put0 = put; put = function (r, q) { const o = put0(r, q); if (r && r.k === 'med' && window.__on) window.__puts.push({ name: r.name || '', dose: r.dose || '', h: hm(r.ts), x: r.x || 0 }); return o; };
    window.__dizer = (t, modo, R, resp) => {
      window.__on = false; recs.clear(); cache = {}; setS({ name: 'B', dob: '2026-05-01', meds: [{ id: 'vitd', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }] }, true);
      (R || []).forEach((r, i) => recs.set('n' + i, { id: 'n' + i, by: 'Mãe', u: 1, ...r, ts: Date.parse('2026-12-' + r.ts + ':00Z') })); cache = {}; document.body.classList.remove('open'); $('#sheet').innerHTML = ''; lgDraft = []; lgCtx = null; lgW = null; window.__puts = []; window.__on = true; $('#toast').textContent = '';
      const out = { ecras: [], tomas: [], avisos: [], confirmadas: [], gravadas: [], outros: 0 }, txt = e => (e ? e.innerText || e.textContent : '').replace(/\s*\n\s*/g, ' | ').trim(), aviso = s => { if (s && !out.avisos.includes(s)) out.avisos.push(s); };
      const click = s => { const e = $('#sheet ' + s); if (!e) return false; e.click(); return true; };
      if (modo === 'conversa') lgTalk(t); else lgSubmit(t, modo === 'voz');
      for (let n = 0; n < 60 && document.body.classList.contains('open'); n++) {
        const sh = $('#sheet'); out.ecras.push(txt(sh).slice(0, 400)); for (const c of sh.querySelectorAll('.mdmiss p')) aviso(txt(c)); if (sh.querySelector('.mdnone button')) out.linha = true;
        if ($('#mdname')) {
          const v = { name: $('#mdname').value, preenchida: $('#mddose').value, ouvi: (e => e ? e.dataset.v : '')(sh.querySelector('[data-a="mdheard"]')), h: $('#mdtime').value, frase: txt(sh.querySelector('.mdsaid')), opcoes: [...sh.querySelectorAll('.mdpick button')].map(e => e.dataset.a), avisos: [...sh.querySelectorAll('.mdwarn')].map(txt), dose: '', repetida: !!sh.querySelector('.mdtwin'), px: parseFloat(getComputedStyle($('#mddose')).fontSize) }; out.tomas.push(v);
          if (!v.name) $('#mdname').value = 'X'; v.dose = v.ouvi; /* the amount offered; the field itself has to be empty */ if (v.preenchida) out.preenchidas = (out.preenchidas || []).concat([v.name + ' ' + v.preenchida]); click(v.ouvi ? '[data-a="mdheard"]' : '[data-a="mdnodose"]'); const c = { name: $('#mdname').value.trim(), dose: $('#mddose').value.trim(), h: v.h };
          if (resp && resp[out.tomas.length - 1]) { click('[data-a="' + resp[out.tomas.length - 1] + '"]'); continue; }
          out.confirmadas.push(c); if (!click('[data-a="mdok"]')) break; continue; }
        if ($('#sheet [data-a="mdno"]')) { aviso(txt(sh.querySelector('.mdbig'))); click('[data-a="mdno"]'); continue; }
        if ($('#sheet [data-a="lgwsave"]')) { click('[data-a="lgwsave"]'); continue; }
        if (click('[data-a="lgsave"]')) continue; break; }
      window.__on = false; out.gravadas = window.__puts.slice(); out.outros = [...recs.values()].filter(r => r.k !== 'settings' && r.k !== 'med' && !/^n\d+$/.test(r.id)).map(r => r.k + (r.ml ? ' ' + r.ml : '') + (r.text ? ' ' + r.text : '')); return out; };
  });
  return p;
}
const dizer = async (p, t, modo, R, resp) => { p.erros.length = 0; let r; try { r = await p.evaluate(([t, m, R, a]) => window.__dizer(t, m, R, a), [t, modo || 'texto', R || [], resp || null]); } catch (e) { r = { ecras: [], tomas: [], avisos: [], confirmadas: [], gravadas: [], erro: e.message }; } if (p.erros.length) r.erro = p.erros.join(' · '); return r; };
/* Para os outros testes: depois de Guardar, confirma cada toma como uma pessoa. Se a dose vier vazia, escreve a que a app tinha percebido
   (é isso que esses testes medem); as perguntas de medicamento sem toma respondem «Não houve toma». */
const confirmar = async p => { for (let i = 0; i < 20; i++) { const k = await p.evaluate(() => { if (!document.body.classList.contains('open')) return 0; const s = document.querySelector('#sheet'), d = s.querySelector('#mddose'), g = q => { const e = s.querySelector('[data-a="' + q + '"]'); if (e) e.click(); return e ? 1 : 0; }; if (!d) return g('mskeep') || g('mdno'); /* (um valor invulgar para a idade: «É mesmo…») */ const r = lgDraft[mdCur.i]; if (!d.value && r.dose) d.value = r.dose; if (!d.value) g('mdnodose'); return g('mdok'); }); if (!k) return i; await p.waitForTimeout(20); } return 20; };
module.exports = { abrir, dizer, confirmar };
