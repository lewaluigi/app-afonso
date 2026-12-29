'use strict';
// ---------- the week, seven days side by side ----------
// (contract: docs/107-CONTRATO.md)
/* From 00h on top to 24h at the bottom: sleep in bars, feeds and nappies in marks. The days come from grDays (graficos.js), with
   the numbers of periodos.js.
   A day is complete when it is over and no more than SM_HOLE hours in a row went by without anything logged (a sleep fills the time
   it lasted). Only complete days are in the averages, and with fewer than SM_MIN of them there is no average. */
const SM_HOLE = 10 * 36e5, SM_MIN = 3, SM = [['sleep', 'sono', s => s.sleep, v => dur(v)], ['feed', 'refeições', s => s.feeds, v => grN(v)], ['nappy', 'fraldas', s => s.nappies, v => grN(v)]];
let smK = ''; // only this kind, or everything
function smHole(C, s) {
  const E = [...s.sl.map(x => [x.a, x.b])]; for (const k of PD_KINDS) if (k !== 'sleep') for (const r of pdIn(C, C.L(k), s.d0, s.d1)) E.push([r.ts, Math.max(r.ts, Math.min(pdEnd(C, r), s.d1))]);
  let at = s.d0, m = 0; for (const [a, b] of E.sort((x, y) => x[0] - y[0])) { m = Math.max(m, a - at); at = Math.max(at, b); } return Math.max(m, s.d1 - at);
}
const smFull = (C, s) => !s.today && !s.before && s.rec && s.d1 <= C.now && smHole(C, s) <= SM_HOLE;
// The average of one kind: the complete days in which that kind was logged (none of it in a whole day is not a zero, it was not logged).
function smMean(D, f) { const a = D.filter(s => s.full && f(s) > 0).map(f); return a.length >= SM_MIN ? { v: a.reduce((x, y) => x + y, 0) / a.length, n: a.length } : null; }
const smDays = st => { const C = pctx(); return st.map(s => ({ ...s, full: smFull(C, s) })); };

function smHtml(st) {
  if (!st.some(s => s.rec || s.sleep)) return '';
  const D = smDays(st), H = 530, T = 24, slim = innerWidth < 360 /* the hours written upwards, so that seven columns of 44 px still fit */, L = slim ? 14 : 28, G = (334 - L) / 7, W = 36, M0 = (G - W) / 2, y = (s, t) => T + grPart(s.d0, t) * H, now = Date.now(), nf = D.filter(s => s.full).length, on = k => !smK || smK === k, name = s => s.today && tr('hoje').length < 7 ? tr('hoje') : grWk(s.d0) /* (aujourd'hui does not fit over a column: the name of the day, in bold) */;
  const M = SM.map(([k, n, f, w]) => { const m = smMean(D, f), v = m ? w(m.v) : tr('sem média'); return `<button data-a="smk" data-v="${k}" aria-pressed="${smK === k}" class="${on(k) ? '' : 'off'}" style="--k:var(--sf-${k});--i:var(--sk-${k});--l:var(--sl-${k},transparent)"><b${m ? '' : ' class="no"'}>${esc(v)}</b><span>${esc(tr(n))}</span></button>`; }).join('');
  let g = [0, 6, 12, 18, 24].map(h => { const Y = (T + h / 24 * H).toFixed(1); return `<path class="gl" d="M${L - 2} ${Y}H334"/>${slim ? `<text transform="translate(11 ${Y}) rotate(-90)" text-anchor="${h === 0 ? 'end' : h === 24 ? 'start' : 'middle'}">${p2(h)}h</text>` : `<text x="0" y="${(+Y + 4.5).toFixed(1)}">${p2(h)}h</text>`}`; }).join('');
  g += D.map((s, i) => {
    const X = (L + i * G + M0).toFixed(1), end = s.today ? Math.max(6, y(s, now) - T) : H, at = r => y(s, r.ts).toFixed(1);
    return `<g transform="translate(${X} 0)"><rect class="sm-d${s.full ? ' full' : ''}" y="${T}" width="${W}" height="${end.toFixed(1)}" rx="9"/><g class="sm-sleep${on('sleep') ? '' : ' off'}">${s.sl.map(q => { const a = y(s, q.a), h = Math.max(2, y(s, q.b) - a - 1); return `<rect y="${a.toFixed(1)}" width="${W}" height="${h.toFixed(1)}" rx="${Math.min(8, h / 2).toFixed(1)}"/>`; }).join('')}</g><g class="sm-feed${on('feed') ? '' : ' off'}">${s.F.map(r => `<circle cx="10" cy="${at(r)}" r="7"/>`).join('')}</g><g class="sm-nappy${on('nappy') ? '' : ' off'}">${s.N.map(r => `<path transform="translate(26 ${at(r)})" d="M0 -8.500C4 -3.500 7 -.5 7 2.500A7 7 0 0 1 -7 2.500C-7 -.5 -4 -3.500 0 -8.500Z"/>`).join('')}</g></g>`;
  }).join('');
  const say = s => [grDay(s.d0), s.today ? tr('hoje, até agora') : s.before || !(s.rec || s.sleep) ? tr('sem registos') : s.full ? '' : tr('dia incompleto'), ...(s.rec || s.sleep ? [s.sleep ? tr('sono') + ' ' + dur(s.sleep) : '', s.feeds + ' ' + tr('refeições'), s.nappies + ' ' + tr('fraldas')] : [])].filter(Boolean).join(', ');
  const B = D.map((s, i) => `<button data-a="smday" data-v="${s.d0}" style="left:${((L + i * G) / 334 * 100).toFixed(2)}%;width:${(G / 334 * 100).toFixed(2)}%" aria-label="${esc(tx('Abrir {a}', { a: say(s) }))}"${s.before ? ' disabled' : ''}><span${s.today ? ' class="now"' : ''}>${esc(name(s))}</span></button>`).join('');
  const full = D.filter(s => s.full), tip = smK ? tr('Toca outra vez para ver tudo.') : nf >= SM_MIN ? tr('Toca em cima para ver só uma coisa, ou num dia para o abrir.') : nf ? tx(nf === 1 ? 'Só {a} está completo. Para haver média são precisos {n} dias completos.' : 'Só {a} estão completos. Para haver média são precisos {n} dias completos.', { a: full.map(s => grDay(s.d0)).join(', '), n: SM_MIN }) : tx('Ainda não há dias completos. Para haver média são precisos {n}.', { n: SM_MIN });
  const rows = D.filter(s => !s.before).map(s => [grDay(s.d0), s.sleep ? dur(s.sleep) : '–', s.rec ? String(s.feeds) : '–', s.rec ? String(s.nappies) : '–', tr(s.today ? 'hoje, até agora' : s.full ? 'sim' : 'não')]);
  return `<div class="smw" data-t><h2>${esc(tr('A semana'))}</h2><p class="mute sm-s">${esc(nf >= SM_MIN ? tx('médias por dia, de {n} dias completos', { n: nf }) : tr('sem média: faltam dias completos'))}</p><div class="sm-k" role="group" aria-label="${esc(tr('Ver só uma coisa'))}">${M}</div>
  <div class="card sm-c"><div class="sm-g"><svg viewBox="0 0 334 560" role="img" aria-label="${esc(tr('Sete dias lado a lado, das 00h em cima às 24h em baixo, com sono, refeições e fraldas'))}">${g}</svg>${B}</div><p class="mute" aria-live="polite">${esc(tip)}</p>
  <details class="grt" data-id="sm"${grOpen.has('sm') ? ' open' : ''}><summary>${esc(tr('Ver como tabela'))}</summary><div class="grx"><table><thead><tr>${['Dia', 'Sono', 'Refeições', 'Fraldas', 'Completo'].map(h => `<th scope="col">${esc(tr(h))}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((v, i) => i ? `<td>${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details></div></div>`;
}
Object.assign(EXTRA_ACTIONS, {
  smk(d) { smK = smK === d.v ? '' : d.v; grKeep('smk', () => render(true)); },
  smday(d) { const n = pdCount(+d.v, day0(Date.now())); if (!(n >= 0)) return; grP = 1; grOff = n; grMove = 0; grReset(); enter = true; render(true); scrollTo({ top: 0 }); const b = document.querySelector('#view .grsub .on'); if (b) b.focus({ preventScroll: true }); } // (the period kept for the next time stays the week)
});
['smk', 'smday'].forEach(a => VIEW_OK.add(a));
