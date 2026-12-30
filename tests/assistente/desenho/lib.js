'use strict';
/* Peças comuns dos ensaios da 106 (desenho.test.js) e das capturas (docs/relatorios/h-capturas.js). Só dados inventados. */
process.env.TZ = 'Europe/Lisbon';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const APP = process.env.APP || path.join(__dirname, '../../../web-beta'), MIN = 6e4, HOUR = 36e5;
const p2 = x => String(x).padStart(2, '0'), dmy = t => { const d = new Date(t); return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`; }, hm = t => { const d = new Date(t); return p2(d.getHours()) + ':' + p2(d.getMinutes()); };
const clean = s => String(s).replace(/[\u2060\u200b]/g, ''), H = m => { m = Math.floor(m + 1e-7); return m >= 60 ? Math.floor(m / 60) + 'h ' + p2(m % 60) + 'm' : m + 'm'; }, one = v => String(Math.round(v * 10) / 10).replace('.', ',');
async function serve() {
  const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(APP, path.normalize(p)), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
  await new Promise(k => srv.listen(0, '127.0.0.1', k)); return { url: `http://127.0.0.1:${srv.address().port}/`, close: () => srv.close() };
}
// A phone with nothing on it but the baby. theme: day, night, dim (ainda mais escuro) or dawn; font: the letter of the system in percent.
async function phone(b, url, o = {}) {
  const { lang = 'pt', units = 'm', at = o.theme === 'dim' ? '2026-12-23T03:10:00' : '2026-12-23T15:00:00', w = 390, h = 844, theme = 'day', font = 100, size = '', dsf = 1, set = {}, motion = 'reduce', tz = 'Europe/Lisbon' } = o;
  const c = await b.newContext({ locale: 'pt-PT', timezoneId: tz, serviceWorkers: 'block', viewport: { width: w, height: h }, deviceScaleFactor: dsf, reducedMotion: motion, hasTouch: true }), p = await c.newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await c.route(u => u.hostname !== '127.0.0.1', r => { p.errs.push('pedido para fora: ' + r.request().url().split('?')[0]); return r.abort(); });
  if (!o.real) await p.clock.install({ time: new Date(at) });
  // real: o relógio da máquina a andar, acertado para a hora do ensaio (o simulado também finge a hora do dedo, event.timeStamp)
  else await p.addInitScript(d => { const D = Date; window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + d); } static now() { return D.now() + d; } }; }, new Date(at) - Date.now());
  await p.addInitScript(([lang, units, theme, size]) => { const s = (k, v) => localStorage.setItem('bt:' + k, JSON.stringify(v)); if (localStorage.getItem('bt:me')) return; s('me', 'Mãe'); s('ver', 9999); s('lang', lang); s('country', 'PT'); s('hideInstall', true); s('units', units); if (size) s('size', size); s('theme', theme === 'day' ? 'day' : 'night'); if (theme === 'dawn') s('dawn', true); }, [lang, units, theme, size]);
  if (font !== 100) await p.addInitScript(f => { const put = () => { const s = document.createElement('style'); s.textContent = `html{font-size:${16 * f / 100}px!important}`; document.documentElement.append(s); }; if (document.documentElement) put(); else document.addEventListener('DOMContentLoaded', put); }, font);
  await p.goto(url); await p.waitForFunction(() => typeof put === 'function' && typeof askRun === 'function'); await p.waitForTimeout(250);
  await p.evaluate(s => { setS(s, true); render(true); }, { name: 'Bebé', dob: '2026-09-13', sex: 'f', meds: [{ id: 'm1', name: 'Vitamina D', everyH: 24, at: '09:00', on: true }], ...set }); p.lang = lang; return p;
}
// Replaces every record; ids are given here.
const seed = (p, R) => p.evaluate(R => { const cfg = recs.get('settings'); recs.clear(); if (cfg) recs.set('settings', cfg); cache = {}; let i = 0; for (const r of R) { const id = r.id || 'n' + String(i++).padStart(11, '0'); recs.set(id, { by: 'Mãe', u: 1, ...r, id }); } cache = {}; if (typeof askState !== 'undefined') askState.ctx = null; render(true); }, R);
// The same as a person would leave behind: n days, up to "now" (a date), with feeds, sleeps, nappies, some fever and a dose.
function days(n, now) {
  const R = [], D = new Date(now), at = (d, h, m = 0) => new Date(D.getFullYear(), D.getMonth(), D.getDate() - d, h, m).getTime(), add = r => { if (r.ts <= +D) R.push(r.end > +D ? { ...r, end: +D } : r); };
  for (let d = n - 1; d >= 0; d--) {
    if (d < n - 1) add({ k: 'sleep', type: 'night', ts: at(d + 1, 21, 30 - d % 3 * 10), end: at(d, 5 + d % 2, 40) });
    for (const [h, m] of [[6, 10], [9, 20], [12, 15 + d % 4 * 5], [15, 30], [18, 40]]) add(h === 9 || h === 15 ? { k: 'feed', m: 'bottle', milk: 'formula', ts: at(d, h, m), ml: 90 + (d * 7 + h) % 5 * 10 } : { k: 'feed', m: 'breast', ts: at(d, h, m), end: at(d, h, m + 16), s0: 'L', s1: 'R', lm: 9 - d % 2, rm: 6 + d % 3 });
    add({ k: 'sleep', type: 'nap', ts: at(d, 10), end: at(d, 11, 10 + d % 3 * 15) }); add({ k: 'sleep', type: 'nap', ts: at(d, 13, 30), end: at(d, 14, 45) });
    for (const h of [6, 9, 13, 17, 20]) add({ k: 'nappy', ts: at(d, h, 35), w: h !== 13 || d % 3 ? 1 : 0, d: h === 9 || h === 13 ? 1 : 0, ...(h === 9 ? { col: 'yellow' } : {}) });
    add({ k: 'med', ts: at(d, 9, 5), name: 'Vitamina D', mid: 'm1', dose: '3 gotas' });
    if (d === 2 || d === 3) { add({ k: 'temp', ts: at(d, 8), c: 38.2 + (3 - d) * .4 }); add({ k: 'med', ts: at(d, 8, 20), name: 'Paracetamol', dose: '2,5 ml' }); add({ k: 'temp', ts: at(d, 14), c: 37.4 }); }
  }
  if (n > 1) add({ k: 'temp', ts: at(1, 10), c: 36.8 }); for (let d = n - 1; d >= 0; d -= 21) if (n > 6) add({ k: 'growth', ts: at(d, 11), kg: Math.round((5.9 - d * .024) * 100) / 100, cm: Math.round((60.5 - d * .1) * 10) / 10, hc: Math.round((40 - d * .03) * 10) / 10 });
  return R;
}
// The PDF as it is written: text, page, place, size.
const pdfText = bytes => { const L = require('../relatorio-ler.js'); return L.antiga(L.pdfText(bytes)); }; // (o relatório de 108 e o resto, lidos do mesmo sítio)
const pdfLines = pages => { const row = new Map(); pages.forEach((pg, pi) => { for (const i of pg) { const q = pi + ':' + Math.round(i.y); (row.get(q) || row.set(q, []).get(q)).push(i); } }); return [...row.values()].map(r => r.sort((a, c) => a.x - c.x).map(i => i.t).filter(t => t !== '')); };
const ask = (p, q) => p.evaluate(q => { askState.ctx = null; if (!document.querySelector('#askout')) openSheet(askSheetHtml()); askRun(q); const el = document.querySelector('#askout'); return { all: el.textContent.replace(/\s+/g, ' ').replace(/[\u2060]/g, ''), big: ((el.querySelector('.askbig') || {}).textContent || '').replace(/[\u2060]/g, '') }; }, q);
// The charts as a person reads them: the number in large, what is under it and the table with every value.
const charts = (p, per) => p.evaluate(per => {
  if (document.body.classList.contains('open')) closeSheet(); tab = 'hist'; hsub = 'week'; EXTRA_ACTIONS.grp({ v: String(per) }); render(true); const o = {}, t = (c, s) => ((c.querySelector(s) || {}).textContent || '').replace(/[\u2060\u200b]/g, '');
  for (const c of document.querySelectorAll('#view [data-gr]')) o[c.dataset.gr] = { h: t(c, 'h3'), big: t(c, '.grn b'), unit: t(c, '.grn span'), sub: t(c, '.grs'), leg: t(c, '.legend'), rows: [...c.querySelectorAll('tbody tr')].map(r => [...r.children].map(x => x.textContent.replace(/[\u2060\u200b]/g, ''))), text: [...c.querySelectorAll('svg text')].map(x => x.textContent) };
  return o;
}, per);
// The independent calculation: every minute asleep is one mark in a list, so what overlaps is marked once. Nothing of the app is used.
function truth(R, now) {
  const M0 = Math.min(now, ...R.map(x => x.ts)), first = Math.floor(M0 / MIN) - 1, on = new Uint8Array(Math.ceil(now / MIN) - first + 2), nt = new Uint8Array(on.length);
  for (const x of R) if (x.k === 'sleep') for (let m = Math.floor(x.ts / MIN); m < Math.floor((x.end == null ? now : x.end) / MIN); m++) { on[m - first] = 1; if (x.type === 'night') nt[m - first] = 1; }
  const per = (from, to) => { const a = R.filter(x => x.ts >= from && x.ts < to), f = a.filter(x => x.k === 'feed'), s = (l, g) => l.reduce((u, x) => u + g(x), 0); let z = 0, n = 0; for (let m = Math.max(from / MIN, first); m < Math.min(to, now) / MIN; m++) { z += on[m - first] || 0; n += nt[m - first] || 0; }
    return { any: a.length > 0, feeds: f.length, bm: s(f.filter(x => x.m === 'breast'), x => x.lm || x.rm ? (x.lm || 0) + (x.rm || 0) : (x.end - x.ts) / MIN), ml: s(f.filter(x => x.m === 'bottle'), x => x.ml), sleep: z, night: n, nap: a.filter(x => x.k === 'nappy').length, wet: a.filter(x => x.k === 'nappy' && x.w).length, dirty: a.filter(x => x.k === 'nappy' && x.d).length }; };
  const d = new Date(now), mid = o => new Date(d.getFullYear(), d.getMonth(), d.getDate() + o).getTime(), list = c => { const out = []; for (let o = 1 - c; o <= 0; o++) out.push({ t: mid(o), z: mid(o + 1), today: o === 0, ...per(mid(o), mid(o + 1)) }); return out; };
  const fs = R.filter(x => x.k === 'feed').map(x => x.ts).sort((a, c) => a - c), gaps = (a, z) => fs.map((t, i) => [t, i ? (t - fs[i - 1]) / MIN : 0]).filter(q => q[0] >= a && q[0] < z && q[1] >= 10 && q[1] <= 720).map(q => q[1]), middle = a => { a = [...a].sort((x, y) => x - y); const i = a.length >> 1; return a.length ? a.length % 2 ? a[i] : (a[i - 1] + a[i]) / 2 : null; };
  return { per, mid, days: list, gaps, middle, mean: (l, k) => { const g = l.filter(x => x.any && !x.today); return g.length ? { n: g.length, v: g.reduce((u, x) => u + x[k], 0) / g.length } : { n: 0, v: null }; } };
}
// Every text in sight, with its contrast against what is really behind it (WCAG 2): [ratio, text]. The colours are read by a canvas, so color-mix and alpha count.
const contrast = (p, root = 'body') => p.evaluate(root => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = 'rgba(0,0,0,0)'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, out = [];
  const w = document.createTreeWalker(document.querySelector(root), NodeFilter.SHOW_TEXT); let t;
  while (t = w.nextNode()) { const s = t.textContent.trim(), e = t.parentElement; if (!s || !e || /^(SCRIPT|STYLE|OPTION)$/.test(e.tagName) || e.closest('[aria-hidden=true],details:not([open])>:not(summary)')) continue;
    const r = document.createRange(); r.selectNodeContents(t); const q = r.getBoundingClientRect(), cs = getComputedStyle(e); if (!q.width || !q.height || cs.visibility === 'hidden') continue;
    const up = []; let op = 1; for (let x = e; x; x = x.parentElement) { up.push(x); op *= +getComputedStyle(x).opacity; } if (op < .05) continue;
    let bg = [255, 255, 255, 1]; for (const x of up.reverse()) bg = over(rgba(getComputedStyle(x).backgroundColor), bg); const fg = rgba(e.namespaceURI.endsWith('svg') ? cs.fill : cs.color); fg[3] *= op; const c = over(fg, bg), a = lum(c), b = lum(bg);
    out.push([Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 100) / 100, s.slice(0, 40), e.className && e.className.baseVal === undefined ? e.className : e.tagName]); }
  return out; }, root);
// What does not fit: words cut in the middle, text that runs out of its box, wider than the screen, fields whose text or hint is cut, and what is tapped with less than 44 px.
const fits = (p, root = 'body') => p.evaluate(root => {
  const R = document.querySelector(root), out = [], seen = e => { const q = e.getBoundingClientRect(), c = getComputedStyle(e); return q.width > 0 && q.height > 0 && c.visibility !== 'hidden' && !e.closest('[aria-hidden=true],details:not([open])>:not(summary)'); }, name = e => (e.textContent || e.placeholder || e.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const W = document.documentElement; if (W.scrollWidth > innerWidth + 1) out.push(['mais largo do que o ecrã', W.scrollWidth]); if (R !== document.body && R.scrollWidth > R.clientWidth + 1) out.push(['folha mais larga do que o ecrã', R.scrollWidth]);
  const w = document.createTreeWalker(R, NodeFilter.SHOW_TEXT), cv = document.createElement('canvas').getContext('2d'); let t;
  while (t = w.nextNode()) { const e = t.parentElement; if (!t.data.trim() || !seen(e) || /^(SCRIPT|STYLE|OPTION|TEXTAREA)$/.test(e.tagName) || e.namespaceURI.endsWith('svg')) continue;
    for (const m of t.data.matchAll(/[^\s\-\/·]+/g)) { const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); const q = [...r.getClientRects()].filter(x => x.width > 0), y = new Set(q.map(x => Math.round(x.top))); if (y.size > 1) { /* the language's own hyphenation, in a word that is told to use it and would fit whole, is not a cut */ let bl = e; while (getComputedStyle(bl).display === 'inline') bl = bl.parentElement; const bc = getComputedStyle(bl); if (bc.hyphens === 'auto' && q.reduce((u, x) => u + x.width, 0) <= bl.clientWidth - parseFloat(bc.paddingLeft) - parseFloat(bc.paddingRight)) continue; out.push(['palavra partida', m[0], name(e)]); } }
    { const r = document.createRange(); r.selectNodeContents(t); let bl = e; while (getComputedStyle(bl).display === 'inline') bl = bl.parentElement; const q = r.getBoundingClientRect(), z = bl.getBoundingClientRect(); if (q.width > 1 && (q.right > z.right + 2 || q.left < z.left - 2) && !/auto|scroll/.test(getComputedStyle(bl).overflowX)) out.push(['texto fora da caixa', name(bl)]); }
    for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (/hidden|clip/.test(c.overflowX) && x.scrollWidth > x.clientWidth + 1) { out.push(['texto cortado', name(x)]); break; } if (/auto|scroll/.test(c.overflowX)) break; } }
  for (const e of R.querySelectorAll('input,textarea,select')) { if (!seen(e) || e.disabled) continue; const c = getComputedStyle(e), box = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); cv.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; if (/^(text|search|)$/.test(e.type) && e.tagName === 'INPUT') { for (const x of [e.value, e.placeholder]) if (x && cv.measureText(x).width > box + 1) { out.push(['campo cortado', x.slice(0, 60)]); break; } }
    if (/^(time|date|datetime-local)$/.test(e.type)) { const i = e.cloneNode(); i.style.cssText += ';width:max-content!important;min-width:0;flex:none;position:absolute;visibility:hidden'; e.parentElement.append(i); const n = i.offsetWidth; i.remove(); if (n > e.offsetWidth + 1) out.push(['hora ou data cortada', e.value, e.offsetWidth, n]); } }
  for (const e of R.querySelectorAll('button,a[href],input,select,summary,[role=button]')) { if (!seen(e) || e.disabled) continue; const l = e.closest('label') || e, q = l.getBoundingClientRect(); if (q.height < (e.closest('.hjl') ? 24 : 43.5) /* 109: as linhas da lista de refeições têm a altura do modelo */ || q.width < 43.5) out.push(['alvo pequeno', name(e) || e.className || e.type, Math.round(q.width), Math.round(q.height)]); }
  const k = new Set(); return out.filter(x => !k.has(x.join()) && k.add(x.join())); }, root);
// What is wrong in the drawings of the charts on screen: text on text, text on a bar or a dot, text out of the card or under 12 px, marks of two kinds that look the same,
// marks with less than 3 to 1 against the card. The room around a letter in its box (a quarter of the height, above and below) is not an overlap.
const drawn = p => p.evaluate(() => {
  const out = [], hit = (a, b, k) => a.left < b.right - 1 && b.left < a.right - 1 && a.top + a.height * k < b.bottom - b.height * k && b.top + b.height * k < a.bottom - a.height * k;
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), px = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); }, lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }, ratio = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); };
  for (const c of document.querySelectorAll('#view .grc')) { const s = c.querySelector('svg.gr'), id = c.dataset.gr; if (!s) continue; const C = c.getBoundingClientRect(), S = s.getBoundingClientRect(), k = S.width / s.viewBox.baseVal.width, card = px(getComputedStyle(c).backgroundColor);
    const T = [...s.querySelectorAll('text')].filter(t => t.textContent.trim() && getComputedStyle(t).display !== 'none').map(t => [t.textContent, t.getBoundingClientRect(), t]), M = [...s.querySelectorAll('.b path,.b circle,.b rect:not(.tk)')].map(m => [m, m.getBoundingClientRect()]).filter(m => m[1].width);
    T.forEach(([t, a, e], i) => { if (a.left < C.left + 2 || a.right > C.right - 2 || a.top < C.top) out.push([id, 'texto fora do cartão', t]); if (parseFloat(getComputedStyle(e).fontSize) * k < 11.95) out.push([id, 'letra com menos de 12 px', t]); for (const [u, b] of T.slice(i + 1)) if (hit(a, b, .25)) out.push([id, 'texto sobre texto', t, u]); const m = M.find(m => hit(a, m[1], .15)); if (m) out.push([id, 'texto sobre uma marca', t]); });
    const h = [...c.querySelectorAll('.grs,.grr')].map(e => e.getBoundingClientRect()); for (const [t, a] of T) if (h.some(q => a.top + a.height * .25 < q.bottom - 2 && a.bottom - a.height * .25 > q.top + 2)) out.push([id, 'texto do desenho sobre a frase', t]);
    const look = m => { const q = getComputedStyle(m); return [q.fill, q.fillOpacity, q.opacity, q.stroke].join(); }, f1 = s.querySelector('.b:not(.now) rect.f1,.b:not(.now) path.f1'), f2 = s.querySelector('.b:not(.now) rect.f2,.b:not(.now) path.f2'), now = s.querySelector('.now .f1');
    // the second kind and today differ in shape or pattern from the first, not only in a paler or another colour
    if (f1 && f2 && !/url/.test(getComputedStyle(f2).fill)) out.push([id, 'segunda série só com outra cor', look(f1), look(f2)]); if (now) { const q = getComputedStyle(now); if (q.stroke === 'none' || ratio(px(q.stroke), card) < 3) out.push([id, 'hoje só mais claro']); if (!c.querySelector('.legend .kn')) out.push([id, 'hoje sem legenda']); }
    for (const m of [f1, now, s.querySelector('.h1'), s.querySelector('circle.f1'), s.querySelector('.fm'), s.querySelector('.mid'), s.querySelector('.avg')]) if (m) { const q = getComputedStyle(m), w = q.stroke !== 'none' && (q.fill === 'none' || m === now || m.tagName === 'line') ? q.stroke : q.fill, r = ratio(px(w), card) ; if (!/url/.test(w) && r < 3) out.push([id, 'marca com pouco contraste', m.getAttribute('class'), +r.toFixed(2)]); }
    // a scale of quantities has its unit
    if (/^(ml|min|gap|sleep|temp)$/.test(id) && [...s.querySelectorAll('text[text-anchor=end]')].some(t => /^\d+([.,]\d)?$/.test(t.textContent)) && !T.some(t => /^(ml|oz|min|h|°[CF])$/.test(t[0]))) out.push([id, 'escala sem unidade']); }
  if (/NaN|undefined|Infinity/.test(document.querySelector('#view').innerHTML)) out.push(['valor impossível']); const u = new Set(); return out.filter(x => !u.has(x.join()) && u.add(x.join()));
});
module.exports = { drawn, contrast, fits, chromium, serve, phone, seed, days, pdfText, pdfLines, ask, charts, truth, APP, MIN, HOUR, p2, dmy, hm, clean, H, one, fs, path };
