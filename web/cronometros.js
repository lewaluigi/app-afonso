'use strict';
// ---------- timers: the model (peito, sono, bruços, tirar leite, biberão, por identificar) ----------
// (contract: docs/107-CONTRATO.md, section 2)
/* Everything that starts, changes or ends a timer goes through here: a tap, the voice, the widget and the lock screen.
   What is kept is the hour it began, the pauses and the changes of side, never a counter: closing the app, a restart or a
   flat battery change nothing. Nothing here draws or says anything; whoever calls shows the message and "Anular".
   Which records are counting is said by pdLive (periodos.js), the same test that keeps them out of the sums. */
const TM_KINDS = ['breast', 'sleep', 'tummy', 'pump', 'bottle', '?'], TM_TEXT = 'Cronómetro por identificar';
const TM_SIDES = ['breast', 'pump'], TM_SKEW = 5 * 60e3; // two phones are never at the very same minute: up to here the later hour is taken
// From how long on it was probably forgotten. Only to ask when it ended; it is never closed by itself.
const TM_LONG = { breast: 90, tummy: 60, pump: 90, bottle: 90, '?': 180, sleep: 14 * 60 };
const tmLongMs = kind => (TM_LONG[kind] || 180) * 60e3;

const tmBare = r => r.k === 'feed' ? r.m : r.k === 'note' ? '?' : r.k;
const tmKindOf = r => r && !r.x && pdLive(r) ? tmBare(r) : null;
const tmHasSegs = r => Array.isArray(r.segs) && r.segs.length > 0;
const tmSegs = r => pdSegs(r).map(g => ({ ...g })), tmPz = r => pdPauses(r).map(p => ({ ...p }));
const tmOpen = r => { const a = tmHasSegs(r) ? r.segs : pdPauses(r), l = a[a.length - 1]; return !!l && l.b == null; };
const tmPaused = r => r.k !== 'sleep' && (tmHasSegs(r) ? !tmOpen(r) : tmOpen(r));
// The last hour the record knows: nothing that comes next can be before it.
const tmLast = r => Math.max(r.ts, ...pdSegs(r).flatMap(g => [g.a, g.b || 0]), ...pdPauses(r).flatMap(p => [p.a, p.b || 0]));

function tmShow(r, now) {
  const kind = tmBare(r), segs = pdSegs(r), both = kind === 'pump' && r.side === 'B', ms = pdDur({ now }, r), one = s => segs.filter(g => g.s === s).reduce((n, g) => n + Math.max(0, (g.b == null ? now : g.b) - g.a), 0);
  return { r, id: r.id, kind, start: r.ts, ms, paused: tmPaused(r), side: both ? 'B' : segs.length ? segs[segs.length - 1].s : null, both, L: both ? ms : one('L'), R: both ? ms : one('R'), long: now - r.ts >= tmLongMs(kind) };
}
// (asked every second by the screen: the records are only gone through again after something changed)
const tmRecs = () => cache['@tm'] || (cache['@tm'] = [...recs.values()].filter(tmKindOf).sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1)));
const tmList = now => tmRecs().map(r => tmShow(r, now || Date.now()));
// (with two of the same kind, from two phones, it is the newest, as in running(): the button and the lock screen speak of the same one)
const tmRun = kind => tmRecs().filter(r => tmBare(r) === kind).pop() || null;
const tmView = (id, now) => { const r = recs.get(id); return tmKindOf(r) ? tmShow(r, now || Date.now()) : null; };
function tmDupes() { const L = tmList(), out = []; for (const k of TM_KINDS) { const a = L.filter(x => x.kind === k); for (let i = 1; i < a.length; i++) out.push([a[i - 1], a[i]]); } return out; }

const tmNo = (why, r) => ({ ok: false, r: r || null, was: null, why, ask: null });
function tmPut(r, was, more) { const w = was ? { ...was } : null, n = put(r, true); return { ok: true, r: n, was: w, why: '', ask: null, ...more }; }
// The hour of a gesture. Said by the person: not in the future, not before "low". Now: when this phone's clock is a little
// behind the one that began, the hour is the last one known; far behind, nobody can tell the hour and it has to be asked.
function tmAt(at, low, why) {
  const now = Date.now(); if (at == null) return now >= low ? { t: now } : low - now <= TM_SKEW ? { t: low } : { why: 'when' };
  if (!isFinite(at) || at > now + 1e3) return { why: 'when' };
  return at < low ? { why } : { t: Math.max(low, Math.min(+at, now)) };
}
const tmGet = id => { const r = recs.get(id); return VIEWER() ? { no: tmNo('viewer', r) } : !tmKindOf(r) ? { no: tmNo('gone', r) } : { r, kind: tmBare(r) }; };
const tmSide = s => s === 'L' || s === 'R';
// A new record of that kind that began at ts, with those pauses. side0: nobody said the side, it is the suggested one.
function tmNew(kind, ts, o, pauses) {
  const both = kind === 'pump' && !tmSide(o.side), side = both ? 'L' : tmSide(o.side) ? o.side : nextSide(), pz = pauses || [];
  if (TM_SIDES.includes(kind)) {
    const segs = []; let a = ts; for (const p of pz) { if (p.a > a || !segs.length) segs.push({ s: side, a, b: p.a }); a = p.b; if (a == null) break; } if (a != null) segs.push({ s: side, a });
    return kind === 'breast' ? { k: 'feed', m: 'breast', ts, segs } : { k: 'pump', tm: 1, ts, side: both ? 'B' : side, segs };
  }
  const p = pz.length ? { pz } : {}, h = new Date(ts).getHours();
  return kind === 'sleep' ? { k: 'sleep', ts, type: h >= 19 || h < 7 ? 'night' : 'nap', loc: (list('sleep')[0] || {}).loc || 'cot' } : kind === 'tummy' ? { k: 'tummy', ts, ...p }
    : kind === 'bottle' ? { k: 'feed', m: 'bottle', tm: 1, ts, milk: o.milk || LS.get('milk', null) || 'formula', ...p } : { k: 'note', tm: 1, ts, text: TM_TEXT, ...p };
}
const tmAsk = (kind, o) => ({ ask: kind === 'breast' && tmRun('sleep') ? 'woke' : null, side0: TM_SIDES.includes(kind) && !['L', 'R', 'B'].includes(o.side) });

function tmStart(kind, o = {}) {
  if (VIEWER()) return tmNo('viewer'); if (!TM_KINDS.includes(kind)) return tmNo('kind'); if (o.id && recs.has(o.id)) return tmNo('gone', recs.get(o.id)); // (id: the same for the same tap on the lock screen, that may be read twice)
  const run = tmRun(kind); if (run) return tmNo('running', run);
  const T = tmAt(o.at, 1, 'when'); if (T.why) return tmNo(T.why);
  if (kind === 'bottle' && o.milk) LS.set('milk', o.milk);
  return tmPut({ id: o.id || newId(), ...tmNew(kind, T.t, o) }, null, tmAsk(kind, o));
}
// Changing the side of a paused timer also goes on with it.
function tmSwitch(id, o = {}) {
  const { r, kind, no } = tmGet(id); if (no) return no; if (!TM_SIDES.includes(kind) || !tmHasSegs(r)) return tmNo('kind', r); if (r.side === 'B' && kind === 'pump') return tmNo('both', r);
  const segs = tmSegs(r), cur = segs[segs.length - 1], side = tmSide(o.side) ? o.side : cur.s === 'L' ? 'R' : 'L'; if (side === cur.s && cur.b == null) return tmNo('same', r);
  const T = tmAt(o.at, tmLast(r), 'order'); if (T.why) return tmNo(T.why, r);
  if (cur.b == null) cur.b = T.t; segs.push({ s: side, a: T.t }); return tmPut({ ...r, segs, ...(kind === 'pump' ? { side } : {}) }, r);
}
// The side was wrong, or was said after the timer began: the stretch that is counting is of the other side, from its start.
function tmSetSide(id, side) {
  const { r, kind, no } = tmGet(id); if (no) return no; if (!TM_SIDES.includes(kind) || !tmHasSegs(r) || !tmSide(side) && !(side === 'B' && kind === 'pump')) return tmNo('kind', r);
  const segs = tmSegs(r), two = new Set(segs.map(g => g.s)).size > 1; if (side === 'B' && two) return tmNo('order', r);
  if (side === 'B' || r.side === 'B') for (const g of segs) g.s = side === 'B' ? 'L' : side; else for (let i = segs.length - 1, s = segs[i].s; i >= 0 && segs[i].s === s; i--) segs[i].s = side;
  return tmPut({ ...r, segs, ...(kind === 'pump' ? { side } : {}) }, r);
}
function tmPause(id, o = {}) {
  const { r, kind, no } = tmGet(id); if (no) return no; if (kind === 'sleep') return tmNo('nopause', r); if (tmPaused(r)) return tmNo('paused', r);
  const T = tmAt(o.at, tmLast(r), 'order'); if (T.why) return tmNo(T.why, r);
  if (tmHasSegs(r)) { const segs = tmSegs(r); const cur = segs[segs.length - 1]; cur.b = cur.p = T.t; return tmPut({ ...r, segs }, r); } // (p: see pdSegs)
  return tmPut({ ...r, pz: [...tmPz(r), { a: T.t }] }, r);
}
function tmResume(id, o = {}) {
  const { r, kind, no } = tmGet(id); if (no) return no; if (kind === 'sleep') return tmNo('nopause', r); if (!tmPaused(r)) return tmNo('counting', r);
  const T = tmAt(o.at, tmLast(r), 'order'); if (T.why) return tmNo(T.why, r);
  if (tmHasSegs(r)) { const segs = tmSegs(r); segs.push({ s: segs[segs.length - 1].s, a: T.t }); return tmPut({ ...r, segs }, r); }
  const pz = tmPz(r); pz[pz.length - 1].b = T.t; return tmPut({ ...r, pz }, r);
}
// The start only moves while nothing else happened after it: never into the future, nor past a change of side or a pause.
function tmSetStart(id, ts) {
  const { r, no } = tmGet(id); if (no) return no; if (!(isFinite(ts) && ts > 0)) return tmNo('when', r);
  const segs = tmSegs(r), pz = tmPz(r), top = Math.min(Date.now(), ...segs.slice(0, 1).map(g => g.b == null ? Infinity : g.b), ...pz.slice(0, 1).map(p => p.a)); if (ts > top) return tmNo('order', r);
  if (segs.length) segs[0].a = ts; return tmPut({ ...r, ts, ...(segs.length ? { segs } : {}) }, r);
}
const tmShift = (id, min) => { const r = recs.get(id); return tmSetStart(id, r ? r.ts + min * 60e3 : 0); };
// Ends and saves. set: what else goes in the same change (milk, stash...), so that one "Anular" takes it all back.
function tmStop(id, o = {}) {
  const { r, kind, no } = tmGet(id); if (no) return no; if (kind === '?') return tmNo('kind', r); if (kind === 'bottle' && !(o.ml > 0)) return tmNo('ml', r);
  const T = tmAt(o.at, o.at == null ? tmLast(r) : r.ts, 'when'); if (T.why) return tmNo(T.why, r); const end = T.t, n = { ...r, ...o.set, end }; delete n.tm; delete n.segs; delete n.pz;
  // an hour before the last change of side or pause: what came after it did not happen
  const cut = a => a.filter((g, i) => g.a < end || !i).map(g => ({ ...g, b: Math.max(g.a, g.b == null ? end : Math.min(g.b, end)) })), segs = cut(tmSegs(r)), pz = tmPz(r).filter(p => p.a < end).map(p => ({ ...p, b: p.b == null ? end : Math.min(p.b, end) })), min = s => r1(segs.filter(g => !s || g.s === s).reduce((t, g) => t + g.b - g.a, 0) / 60e3);
  if (kind === 'breast') Object.assign(n, { lm: min('L'), rm: min('R'), s0: segs[0].s, s1: segs[segs.length - 1].s });
  if (kind === 'pump') { n.dur = segs.length ? min() : r1(pdDur({ now: end }, { ...r, end }) / 60e3); if (r.side !== 'B' && segs.length) { const L = min('L'), R = min('R'); if (L > 0) n.lm = L; if (R > 0) n.rm = R; n.side = new Set(segs.map(g => g.s)).size > 1 ? 'B' : segs[0].s; } }
  if (pz.length) n.pz = pz; if (o.ml > 0 && (kind === 'bottle' || kind === 'pump')) n.ml = +o.ml;
  return tmPut(n, r);
}
const tmCancel = id => { const { r, no } = tmGet(id); return no || tmPut({ ...r, x: 1 }, r); };
// What it was: a new record with the same start and pauses, and the note goes. The new id comes from the note's, so two
// phones that say the same thing without internet end with one record, and with two when they say different things.
const TM_IDK = { breast: 'p', sleep: 's', tummy: 'b', pump: 'e', bottle: 'g' };
function tmIdentify(id, kind, o = {}) {
  const { r, kind: was, no } = tmGet(id); if (no) return no; if (was !== '?' || !TM_IDK[kind]) return tmNo('kind', r);
  const run = tmRun(kind); if (run) return tmNo('running', run);
  const more = tmAsk(kind, o), n = tmPut({ id: r.id.slice(0, 37) + '-q' + TM_IDK[kind], ...tmNew(kind, r.ts, o, tmPz(r)), ...(r.by ? { by: r.by } : {}) }, null, more); // first the new one: a phone that dies in between shows both
  put({ ...r, x: 1 }, true); return { ...n, was: { ...r }, note: r.id };
}
// "Anular" on what was just identified: it goes back to being by identify, nothing is thrown away. false: it is not that case.
function tmUndo(id) {
  const m = /^(.+)-q[psbeg]$/.exec(String(id)), r = recs.get(id), note = m && [...recs.values()].find(x => x.k === 'note' && x.tm && x.x && x.id.slice(0, 37) === m[1]), p = prev.get(id); if (!note || !tmKindOf(r) || VIEWER() || p && p.was && !p.was.x) return false;
  const { x, ...n } = note; put(n, true); put({ ...r, x: 1 }, true); return true;
}
