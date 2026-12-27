'use strict';
// ---------- colours of the app: one choice per phone ----------
/* (contract: docs/107-CONTRATO.md, section 3) The colours themselves are only in app.css; here is which theme this phone uses.
   The choice is of the phone, whatever baby is open, so its key is next to the language's ("btp:cor") and not among the keys of
   a baby: it is never in a record, in the family's sync or in a backup file. The night (LS 'theme': auto, night, day), "even darker"
   and the small-hours screen keep the settings they always had, and win over the theme. */
const TH = [['lavanda', 'Lavanda'], ['ceu', 'Céu'], ['menta', 'Menta'], ['pessego', 'Pêssego'], ['rosa', 'Rosa'], ['baunilha', 'Baunilha'], ['estrelado', 'Céu estrelado']];
const TH_NIGHT = [['auto', 'Automático'], ['night', 'Sempre'], ['day', 'Nunca']], TH_KEY = DEMO ? 'btd:cor' : LS_BASE + 'p:cor';
const thOk = c => TH.some(t => t[0] === c);
let thMem = ''; // a phone with no room at all: the choice lasts while the app is open
const thNow = () => { if (thMem) return thMem; try { const c = JSON.parse(localStorage.getItem(TH_KEY)); if (thOk(c)) return c; } catch (e) { } return 'lavanda'; };
const thName = c => (TH.find(t => t[0] === (c || thNow())) || TH[0])[1];
function thApply() { const c = thNow(), E = document.documentElement; if (E.dataset.cor !== c) E.dataset.cor = c; }
function thSet(c) {
  if (!thOk(c)) return false; const v = JSON.stringify(c); thMem = '';
  try { localStorage.setItem(TH_KEY, v); } catch (e) { try { cxFree(); localStorage.setItem(TH_KEY, v); } catch (e2) { thMem = c; } }
  thApply(); if (typeof lookSoon === 'function') lookSoon(); return true; // (the bar of the browser follows)
}
thApply(); addEventListener('storage', e => { if (e.key === TH_KEY) { thApply(); if (typeof lookSoon === 'function') lookSoon(); } }); // another window of the same phone

// ---------- animations stop with the screen hidden and with little battery, when the phone says so ----------
let thLow = false;
const thQuiet = () => document.documentElement.toggleAttribute('data-quieto', document.hidden || thLow);
document.addEventListener('visibilitychange', thQuiet); thQuiet();
if (typeof navigator.getBattery === 'function') try { navigator.getBattery().then(b => { const f = () => { thLow = !b.charging && b.level <= .2; thQuiet(); }; for (const t of ['levelchange', 'chargingchange']) b.addEventListener(t, f); f(); }, () => { }); } catch (e) { }

// ---------- Mais › Cores da app ----------
// the moon is the one of Hoje (hoje.js); a plain one if it did not come
const thMoon = (face, size) => typeof luaSvg === 'function' ? luaSvg({ face, size }) : `<svg width="${size}" height="${size}" viewBox="0 0 210 210" aria-hidden="true"><circle cx="105" cy="105" r="104" fill="var(--lua-aro)"/><circle cx="105" cy="105" r="88" fill="var(--lua)"/><g fill="var(--lua-face)"><circle cx="58" cy="116" r="11"/><circle cx="152" cy="116" r="11"/></g>${face === 'dorme' ? '<path d="M62 92Q76 106 90 92M120 92Q134 106 148 92" fill="none" stroke="var(--lua-ink)" stroke-width="8" stroke-linecap="round"/>' : '<g class="an-pisca" fill="var(--lua-ink)"><circle cx="76" cy="92" r="9"/><circle cx="134" cy="92" r="9"/></g>'}<path d="${face === 'neutra' ? 'M88 124H122' : 'M86 118Q105 136 124 118'}" fill="none" stroke="var(--lua-ink)" stroke-width="8" stroke-linecap="round"/></svg>`;
const thArc = '<svg viewBox="0 0 62 34" aria-hidden="true"><path d="M7 30A24 24 0 0 1 55 30" stroke="var(--pista)"/><path d="M7 30A24 24 0 0 1 43 9.2" stroke="var(--arco)"/><circle cx="44" cy="10" r="7" fill="var(--lua)"/></svg>';
const thTick = '<svg class="i tht-ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function thHtml() {
  const c = thNow(), m = LS.get('theme', 'auto'), night = document.documentElement.dataset.theme === 'night', rs = running('sleep'), ls = !rs && list('sleep').find(x => x.end), ts = rs ? rs.ts : ls && ls.end;
  const tile = ([k, n]) => `<button class="tht th-${k}" data-a="setcor" data-v="${k}" aria-pressed="${c === k}">${thArc}<span>${n}</span>${c === k ? thTick : ''}</button>`;
  return `<p class="mute thp">Cada pessoa escolhe a sua, só neste telemóvel.</p>
    <div class="thv">${thMoon(rs ? 'dorme' : ls ? 'acordada' : 'neutra', 88)}<div>${ts ? `<span>${Date.now() - ts < MIN ? (rs ? 'A dormir' : 'Acordado') : rs ? 'A dormir há' : 'Acordado há'}</span><b data-ago="${ts}"></b>` : '<b class="w">Assim fica o ecrã Hoje</b>'}<span class="thb">Assim ficam os botões</span></div></div>
    ${night ? '<p class="thn" role="status">Agora o ecrã está no modo de noite. A cor que escolheres vê-se de dia.</p>' : ''}
    <div class="thg" role="group" aria-label="Cores da app">${TH.slice(0, 6).map(tile).join('')}
    <button class="tht wide th-estrelado" data-a="setcor" data-v="estrelado" aria-pressed="${c === 'estrelado'}"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="24" cy="23" r="14" fill="var(--lua)"/><g fill="var(--estrela)"><circle cx="5" cy="9" r="1.8"/><circle cx="40" cy="6" r="1.6"/><circle cx="4" cy="34" r="1.6"/></g></svg><span><b>Céu estrelado</b><small>cores fortes sobre azul-escuro</small></span>${c === 'estrelado' ? thTick : ''}</button></div>
    <div class="card"><p class="thd"><b id="thnl">De noite</b><span>escurece sozinha das 21:00 às 07:00, para não encandear</span></p>
      <div class="seg" role="group" aria-labelledby="thnl">${TH_NIGHT.map(([v, l]) => `<button data-a="setnoite" data-v="${v}" class="${m === v ? 'on' : ''}" aria-pressed="${m === v}">${l}</button>`).join('')}</div>
      ${VIEWER() ? '' : `<label class="tog" style="margin-top:var(--s2)"><span>Ainda mais escuro de madrugada<br><small>Das 00:00 às 05:00, quando o modo noturno está ativo</small></span><input type="checkbox" role="switch" data-lc="deep" ${LS.get('deep', true) ? 'checked' : ''}></label>
      <button class="btn wide" data-a="coresdawn" style="margin-top:var(--s2)">Abrir ecrã de madrugada</button>`}</div>`;
}
// the same sheet with what changed; who is using the keyboard or a screen reader stays on the button that was tapped
function thPaint() {
  const b = document.querySelector('#thbox'); if (!b) return; const f = b.contains(document.activeElement) ? document.activeElement.dataset : null, k = f && f.a && `[data-a="${f.a}"]${f.v ? `[data-v="${f.v}"]` : ''}`;
  b.innerHTML = thHtml(); trDom(b); if (typeof tick === 'function') tick(); const e = k && b.querySelector(k); if (e) e.focus({ preventScroll: true });
}
// the line in Mais that opens the screen
const thRow = () => `<button class="mrow" data-a="cores" aria-haspopup="dialog"><span class="d thi">${thArc}</span><span class="b"><b>Cores da app</b><span>${thName()}</span></span><span class="chev" aria-hidden="true">›</span></button>`;
Object.assign(EXTRA_ACTIONS, {
  cores() { openSheet(`<h3>Cores da app<button class="btn sm" data-a="close">Fechar</button></h3><div id="thbox">${thHtml()}</div>`); if (typeof tick === 'function') tick(); },
  // at once: no crossfade of the page, which would hold the next tap
  setcor(d) { if (thSet(d.v)) { thPaint(); render(true); } },
  setnoite(d) { if (!TH_NIGHT.some(x => x[0] === d.v)) return; LS.set('theme', d.v); applyTheme(); thPaint(); render(true); },
  coresdawn() { closeSheet(); if (!LS.get('dawn', false)) A.dawn(); }
});
for (const a of ['cores', 'setcor', 'setnoite']) VIEW_OK.add(a); // who only sees also chooses colours
