'use strict';
// ---------- the Today screen: arc of the day, moon, cards ----------
// (contract: docs/107-CONTRATO.md)

// The moon. face: 'acordada' (eyes open), 'dorme' (closed), 'neutra' (nobody said how the baby is). It is a picture of
// what the text next to it says, so it is hidden from the screen reader. luaG is what is inside, 210 by 210, for another svg.
const LUA_EYES = { acordada: '<g class="an-pisca" fill="var(--lua-ink)"><circle cx="76" cy="92" r="9"/><circle cx="134" cy="92" r="9"/></g>', neutra: '<g fill="var(--lua-ink)"><circle cx="76" cy="92" r="9"/><circle cx="134" cy="92" r="9"/></g>', dorme: '' };
const LUA_LINE = { acordada: 'M86 118Q105 136 124 118', dorme: 'M62 92Q76 106 90 92M120 92Q134 106 148 92M94 122Q105 130 116 122', neutra: 'M88 126H122' };
function luaG(face, z) {
  const f = LUA_LINE[face] ? face : 'neutra';
  return `<g class="an-boia" data-face="${f}"><circle cx="105" cy="105" r="104" fill="var(--pista)"/><circle cx="105" cy="105" r="88" fill="var(--lua)"/><g fill="var(--lua-face)"><circle cx="58" cy="116" r="11"/><circle cx="152" cy="116" r="11"/></g>${LUA_EYES[f]}<path d="${LUA_LINE[f]}" fill="none" stroke="var(--lua-ink)" stroke-width="8" stroke-linecap="round"/></g>${z && f === 'dorme' ? '<g fill="currentColor" font-weight="700" data-notr><text class="an-z" x="178" y="34" font-size="50">z</text><text class="an-z" x="214" y="-14" font-size="66" style="animation-delay:.6s">z</text></g>' : ''}`;
}
function luaSvg(o) {
  const { face = 'neutra', size = 60, z = false } = o || {}, s = Math.max(8, +size || 60);
  return `<svg class="lua" width="${s}" height="${s}" viewBox="0 0 210 210" overflow="visible" aria-hidden="true" focusable="false">${luaG(face, z)}</svg>`;
}
