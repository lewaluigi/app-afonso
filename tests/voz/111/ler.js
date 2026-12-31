'use strict';
/* 111 · O que a pessoa vê depois de dizer uma frase: entra pelo mesmo sítio do microfone (lgSubmit) e lê o ecrã e os registos, nunca as funções de dentro.
   abre(b, url, lang) → página pronta; le(p, casos) → [{ recs, ask, opts, perigo, ordens, conta, lembrete, gravou, rota, ms }]. */
const T = require('../../assistente/t107/lib.js');
const hm = t => new Date(t).toTimeString().slice(0, 5);
const NOW = new Date(2026, 11, 23, 16, 40).getTime(); // quarta-feira
async function abre(b, url, lang = 'pt') {
  const c = await b.newContext({ locale: lang === 'pt' ? 'pt-PT' : lang, timezoneId: 'Europe/Lisbon', viewport: { width: 393, height: 800 }, serviceWorkers: 'block' }), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('dialog', d => { p.errs.push('aviso: ' + d.message().slice(0, 120)); d.dismiss().catch(() => { }); });
  await p.route(u => !String(u).startsWith(url), r => r.abort());
  await p.addInitScript(([now, lang]) => {
    const R = Date, off = now - R.now(); window.__off = off; class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + window.__off); } static now() { return R.now() + window.__off; } } window.Date = D;
    if (sessionStorage.getItem('s')) return; const set = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); set('me', 'Mãe'); set('ver', 9999); set('hideInstall', true); set('handsFree', false); localStorage.setItem('btp:lang', JSON.stringify(lang)); sessionStorage.setItem('s', '1');
  }, [NOW, lang]);
  await p.goto(url + '/index.html'); await p.waitForFunction(() => typeof lgSubmit === 'function' && typeof put === 'function' && typeof vaOrders === 'function' && document.querySelector('nav')); await p.waitForTimeout(400);
  await p.evaluate(() => { try { document.body.classList.remove('open'); } catch (e) { } window.confirm = () => false; });
  return p;
}
const NA = ({ f, now, aContar, idade, alts }) => {
  const limpa = () => { document.body.classList.remove('open'); const to = document.querySelector('#toast'); if (to) { to.classList.remove('on'); to.textContent = ''; } try { vaBusy = null; vaLeft = null; VT = null; } catch (e) { } try { lgW = null; lgDraft = []; lgCtx = null; } catch (e) { } try { mdCur = null; } catch (e) { } try { askQ = ''; } catch (e) { } try { remD = null; } catch (e) { } try { lgAlso = null; } catch (e) { } tab = 'home'; };
  const poe = r => put({ id: r.id || newId(), ...r }, true);
  limpa(); for (const r of [...recs.values()]) if (r.k !== 'settings' && !r.x && !/^(profile|bebe)/.test(r.id)) put({ ...r, x: 1 }, true);
  const H = 36e5; setS({ dob: toLocal(now - (idade || 8) * 7 * 864e5).slice(0, 10), meds: [{ id: 'm-d', name: 'Vitamina D', dose: '5 gotas', time: '09:00' }] }, true);
  poe({ k: 'feed', m: 'breast', ts: now - 3 * H, end: now - 3 * H + 15 * 6e4, lm: 15, rm: 0, s0: 'L', s1: 'L' }); poe({ k: 'feed', m: 'bottle', ts: now - 6 * H, ml: 90, milk: 'formula' }); poe({ k: 'nappy', ts: now - 2 * H, w: 1, d: 0 });
  if (aContar) { try { ({ breast: () => A.breast({ v: 'L' }), sleep: () => A.q({ v: 'sleep' }), pump: () => A.q({ v: 'pump' }), tummy: () => A.q({ v: 'tummy' }) }[aContar] || (() => { }))(); } catch (e) { } }
  render(true); limpa(); const antes = new Map([...recs].map(([k, r]) => [k, JSON.stringify(r)])), t0 = performance.now(); let err = null, ordens = [];
  try { if (typeof vaParse === 'function') ordens = (vaParse(f, { now: Date.now(), run: aContar ? [{ id: 'x', kind: aContar, side: 'L', paused: false }] : [] }) || []).map(c => c.a + (c.v != null && c.v !== '' ? ':' + c.v : '')); } catch (e) { }
  const corridas = [], vr0 = window.vaRun; try { vaRun = async c => { corridas.push(c.a + (c.v != null && c.v !== '' ? ':' + c.v : '') + (c.k && c.k !== c.a && /^new:appt/.test(c.k) ? ' ' + c.k : '')); return vr0(c); }; } catch (e) { }
  try { nbReset(); if (alts) { const k = nbPick(alts.map(x => typeof x === 'string' ? { text: x, conf: -1 } : { ...x, conf: -1 }), Date.now()); nbNote(k, true); f = k ? k.text : ''; } } catch (e) { err = 'alts: ' + e.message; } /* como fica depois do microfone */
  try { lgSubmit(f, true); } catch (e) { err = String(e.message).slice(0, 160); }
  try { vaRun = vr0; } catch (e) { } let fv = f; try { const z = typeof snRead === 'function' && snRead(f, aContar ? [{ id: 'x', kind: aContar, side: 'L', paused: false }] : []); if (z && z.k === 'timer') fv = z.text; } catch (e) { } for (const c of corridas) if (!ordens.includes(c)) ordens.push(c); /* o que correu mesmo */
  let vr = [], nlu = null; try { vr = vaRead(fv, { lc: vaLc(), now: Date.now(), run: aContar ? [{ id: 'x', kind: aContar, side: 'L', paused: false }] : [], pend: aContar ? 'side' : null }).map(c => ({ do: c.do, kind: c.kind, side: c.side })); } catch (e) { } const ms = performance.now() - t0; try { const P = nluParse(f, null, { vocab: {} }); nlu = { intent: P.intent, q: !!P.q, conf: P.conf }; } catch (e) { } const  open = document.body.classList.contains('open'), sh = document.querySelector('#sheet'), vis = open ? sh : document.querySelector('#app') || document.body, txt = (vis.innerText || '').replace(/[\u2060\u200b]/g, '');
    const tira = r => { const o = {}; for (const k in r) if (k[0] !== '_' || k === '_upd' || k === '_unk' || k === '_hq' || k === '_hv' || r.k === 'med') o[k] = r[k]; return o; };
  try { if (open && (0, eval)('typeof draft === "object" && draft && draft.k') === 'appt' && sh.querySelector('[data-a="save"]')) ordens.push('new:appt'); } catch (e) { } /* a folha da consulta */
  const gravou = [], conta = []; for (const [k, r] of recs) { if (k === 'settings' || r.x && !antes.has(k)) continue; if (antes.get(k) !== JSON.stringify(r)) (r.run || r.live || r.paused !== undefined || !r.end && /^(feed|sleep|pump|tummy)$/.test(r.k) && !r.ml ? conta : gravou).push(tira(r)); }
  const rasc = open || (typeof lgDraft !== 'undefined' && lgDraft && lgDraft.length) ? (lgDraft || []).map(tira) : [];
  const botoes = open ? [...sh.querySelectorAll('button[data-a]')].map(b => b.dataset.a + (b.dataset.v ? ':' + b.dataset.v : '') + '|' + b.innerText.replace(/\s+/g, ' ').trim().slice(0, 50)) : [];
  const severo = open && !!sh.querySelector('.severe, .callbig, a[href^="tel:"]');
  const w = typeof lgW !== 'undefined' && lgW && lgW.cur ? lgW.cur : null, res = { recs: rasc, pergunta: w ? { f: w.f, i: w.i } : null, h: open ? (sh.querySelector('h3') || {}).innerText : '', open, tab: tab + (typeof asub !== 'undefined' ? '/' + asub : ''), askQ: typeof askQ !== 'undefined' ? askQ : '', botoes, perigo: severo, ordens, vr, nlu, conta, gravou, lembrete: open && document.querySelector('#rem-end, #sheet [name="nd"], #sheet [data-a="remsave"]') && typeof remD !== 'undefined' && remD ? { ...remD, was: undefined } : open && typeof lgAlso !== 'undefined' && lgAlso && document.querySelector('#lgalso') ? { ...lgAlso } : null, toast: (document.querySelector('#toast.on') || {}).innerText || '', txt: txt.slice(0, 700), ms, err, ...(alts ? { ouvido: f } : {}) };
  limpa(); return res;
};
async function le(p, casos) { const out = []; for (const c of casos) out.push(await p.evaluate(`(${NA.toString()})(${JSON.stringify({ now: NOW, ...c })})`)); return out; }
module.exports = { abre, le, NOW, T };
if (require.main === module) (async () => {
  const s = await T.site(T.APP), b = await T.chromium.launch(), i = process.argv.indexOf('--l'), p = await abre(b, s.url, i > 0 ? process.argv[i + 1] : 'pt'); const F = process.argv.slice(2).filter((x, k, a) => x !== '--l' && a[k - 1] !== '--l');
  for (const [k, r] of (await le(p, F.map(f => ({ f })))).entries()) { const m = new Date(NOW); console.log('«' + F[k] + '»\n   ', JSON.stringify({ ...r, txt: undefined, botoes: r.botoes.slice(0, 7), recs: r.recs.map(x => ({ ...x, ts: x.ts && hm(x.ts), end: x.end && hm(x.end) })) })); } console.log(p.errs.slice(0, 5)); process.exit();
})();

