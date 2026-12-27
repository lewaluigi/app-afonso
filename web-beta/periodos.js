'use strict';
/* Days and periods: the only place where records are counted, summed and averaged. The screens, the PDF, the text
   summary, the paediatrician's link and the assistant all ask here, so they can never give different numbers.
   Pure functions: nothing here reads the screen, the storage or the clock. A context C is { now, L }, where L(kind)
   is the list of records of that kind (current baby only, deleted ones already left out).
   Rules:
   - a day goes from midnight to midnight in local time (23 or 25 hours when the clock changes);
   - "7 days" are 7 calendar days, today included;
   - sleeps that overlap count once (the union of the intervals), and the longest one is the longest stretch of that union,
     counted whole, also when it goes past midnight;
   - what lasts counts only the part inside the period; a running timer counts up to now, and pauses are never counted;
   - a bottle, a pumping or a note still being timed (tm:1) is not a record yet: it is in no sum, mean or "last one";
   - a day in which no record begins is "no data", never zero, and today is not over yet: neither enters an average. */
const PD_MIN = 60e3, PD_DAY = 864e5;
const PD_KINDS = ['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'note', 'sym', 'tummy', 'stash', 'growth'];
const pdDay0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const pdAdd = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
// The midnight n days away. Counted from midday: where the clock changes at midnight there is a day that starts at 01:00.
const pdDayAdd = (d0, n) => pdDay0(pdAdd(pdDay0(d0) + PD_DAY / 2, n));
// Whole days from one midnight to another (a day of 23 or 25 hours is one day).
const pdCount = (a, b) => Math.round((b - a) / PD_DAY);
// Is this record a timer that is counting? The new ones (107) carry tm:1. An amount or a duration written in it by an older
// version, which shows it as an ordinary record, means that it is done; and a pumping with stretches and no end is one too, also
// when two versions joined it and tm got lost. Breastfeeds, sleeps and tummy times are, as always, those without an end.
const pdLive = r => { if (!r || r.end) return false; const fed = r.k === 'feed', segs = Array.isArray(r.segs) && r.segs.length > 0;
  return fed && r.m === 'breast' ? segs : r.k === 'sleep' || r.k === 'tummy' ? true : fed && r.m === 'bottle' ? !!r.tm && !(r.ml > 0) : r.k === 'pump' ? (!!r.tm || segs) && !(r.ml > 0) && !(r.dur > 0) : r.k === 'note' && !!r.tm; };
const pdWait = r => pdLive(r) && (r.k === 'pump' || r.k === 'note' || r.m === 'bottle'); // counting, and not to be counted yet
const pdReady = a => a.some(pdWait) ? a.filter(r => !pdWait(r)) : a;
const pdCtx = (list, now) => { const m = {}; return { now, L: k => { const a = list(k) || [], c = m[k]; return c && c[0] === a ? c[1] : (m[k] = [a, pdReady(a)])[1]; } }; }; // (the same list back each time: pdUnion works it out once per list)

// End of a record that lasts; a running timer ends now, and nothing goes past now.
const pdEnd = (C, r) => Math.min(C.now, r.end != null ? r.end : r.k === 'sleep' || r.k === 'tummy' || r.k === 'feed' && r.m === 'breast' && r.segs ? C.now : r.ts);
// A period that reaches now goes to the end of today: a record made this very moment, or by a phone whose clock is a
// little ahead, is on today's list and counts today too.
// The pauses of a record, and the stretches of a feed or pumping still counting (the first one begins when the record does).
const pdPauses = r => Array.isArray(r.pz) && r.k !== 'sleep' ? r.pz.filter(p => p && p.a > 0 && isFinite(p.a) && (p.b == null || isFinite(p.b))).sort((p, q) => p.a - q.a) : [];
const pdSegs = r => Array.isArray(r.segs) && !r.end ? r.segs.filter(g => g && isFinite(g.a)).map((g, i) => { const o = i ? g : { ...g, a: r.ts }; return g.p >= o.a && g.b > g.p ? { ...o, b: g.p } : o; }) : []; // p: paused at. 104 to 106 write over the end of the stretch when they change the side of a paused timer (T-107v)
// What a record that lasts really lasted, in pieces: from its start to its end, without the pauses.
function pdParts(C, r) {
  const e = pdEnd(C, r); let a = r.ts; const out = [], add = b => { if (b > a) out.push([a, b]); };
  for (const p of pdPauses(r)) { if (p.a >= e) break; add(p.a); a = Math.max(a, p.a, p.b == null ? e : Math.min(p.b, e)); }
  add(e); return out;
}
// How long any record lasted, in ms: never negative.
const pdLen = a => a.reduce((n, s) => n + Math.max(0, s[1] - s[0]), 0);
function pdDur(C, r) {
  const s = pdSegs(r); if (s.length) return pdLen(s.map(g => [g.a, g.b == null ? C.now : g.b]));
  if (r.k === 'feed' && r.m === 'breast' && (r.lm || 0) + (r.rm || 0) > 0) return ((r.lm || 0) + (r.rm || 0)) * PD_MIN;
  if (r.k === 'pump' && r.dur > 0) return r.dur * PD_MIN;
  return pdLen(pdParts(C, pdLive(r) ? { ...r, end: Math.max(r.ts, C.now) } : r));
}
const pdTo = (C, to) => to >= C.now ? Math.max(to, pdDayAdd(C.now, 1)) : to;
const pdIn = (C, a, from, to) => { const e = pdTo(C, to); return a.filter(r => r.ts >= from && r.ts < e); };
// Records that last and touch the period, also when they started before it.
const pdOver = (C, a, from, to) => a.filter(r => r.ts < to && pdEnd(C, r) > Math.max(r.ts, from));
// Union of the intervals: overlapping (or touching) records become one stretch.
function pdUnion(C, a) {
  C.u = C.u || new Map(); if (C.u.has(a)) return C.u.get(a); // worked out once per list
  const m = []; C.u.set(a, m);
  for (const s of a.map(r => [r.ts, pdEnd(C, r)]).filter(s => s[1] > s[0]).sort((x, y) => x[0] - y[0])) { const p = m[m.length - 1]; if (p && s[0] <= p[1]) p[1] = Math.max(p[1], s[1]); else m.push([s[0], s[1]]); }
  return m;
}
// Stretches of the union that touch [from, to), whole; the time inside; the longest one.
const pdStretches = (C, a, from, to) => pdUnion(C, a).filter(s => s[0] < to && s[1] > from);
const pdPart = (m, from, to) => m.filter(s => s[0] < to && s[1] > from).reduce((n, s) => n + Math.min(s[1], to) - Math.max(s[0], from), 0);
// With pauses, the time is the union of what was not a pause; a stretch is still one, from its start to its end.
function pdNet(C, a) {
  C.v = C.v || new Map(); if (!C.v.has(a)) C.v.set(a, a.some(r => r.pz) ? pdUnion(C, a.flatMap(r => pdParts(C, r).map(s => ({ ts: s[0], end: s[1] })))) : pdUnion(C, a)); return C.v.get(a);
}
const pdTime = (C, a, from, to) => pdPart(pdNet(C, a), from, to);
function pdLongest(C, a, from, to) { let b = null; for (const s of pdStretches(C, a, from, to)) { const ms = pdPart(pdNet(C, a), s[0], s[1]); if (!b || ms > b.ms) b = { ms, from: s[0], to: s[1] }; } return b; }
// Minutes of a breastfeed: what was recorded on each side, or start to end when no side was said.
const pdBreastMin = (C, r) => (r.lm || 0) + (r.rm || 0) || pdDur(C, r) / PD_MIN;
// Is there any record at all? Without one, the period has no data.
const pdHas = (C, from, to) => PD_KINDS.some(k => pdIn(C, C.L(k), from, to).length) || pdOver(C, C.L('sleep'), from, to).length > 0;

// Is this dose of that medicine from the settings? Capitals, accents and spaces do not matter: "vitamina d" written by
// one parent is the "Vitamina D" of the settings, or the app would say it was not given yet.
const pdName = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const pdMedOf = (r, m) => !!m.id && r.mid === m.id || !!pdName(m.name) && pdName(r.name) === pdName(m.name);

// Night sleep: marked as night, or (unmarked) starting between 19:00 and 05:59.
const pdIsNight = r => r.type ? r.type === 'night' : (h => h >= 19 || h < 6)(new Date(r.ts).getHours());
const pdMedian = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
// From the start of a record to the start of the next one, for those that end in [from, to): { a, b, ms }, oldest first.
// Under 10 minutes it is one feed in two records; over 12 hours something was not logged.
// An amount of milk as it is written: whole ml; with ounces the ml keep their decimals, so that the same amount gives the same
// ounces on every screen, in the PDF and in the assistant (T-106s). (dc and UM are the app's)
const mlN = v => (UM ? dc(+(+v).toFixed(2)) : String(Math.round(v))) + UM;
function pdGaps(C, a, from, to) {
  const st = pdIn(C, a, from - 12.5 * 36e5, to).map(r => r.ts).sort((x, y) => x - y), g = [];
  for (let i = 1; i < st.length; i++) { const ms = st[i] - st[i - 1]; if (st[i] >= from && ms >= 10 * PD_MIN && ms <= 12 * 36e5) g.push({ a: st[i - 1], b: st[i], ms }); }
  return g;
}
// Sleeps of the night and naps, each kind on its own; the time of a nap logged on top of the night is of the night, so that both add up to the total.
function pdSleeps(C) { if (!C.nn) { const L = C.L('sleep'); C.nn = [L.filter(pdIsNight), L.filter(r => !pdIsNight(r))]; } return C.nn; }

// Did anything begin in it? A day that only has the end of the night before has nothing recorded: its zeros are not zeros.
const pdBegan = (C, from, to) => PD_KINDS.some(k => pdIn(C, C.L(k), from, to).length);

// Everything a day (or any period) adds up to.
function pdStats(C, from, to) {
  const add = (a, f) => a.reduce((n, r) => n + (+f(r) || 0), 0), inP = k => pdIn(C, C.L(k), from, to);
  const feeds = inP('feed'), br = feeds.filter(r => r.m === 'breast'), bo = feeds.filter(r => r.m === 'bottle'), nap = inP('nappy'), temps = inP('temp').filter(r => typeof msTempOk === 'function' ? msTempOk(r.c) : r.c > 0) /* 375 is never the highest one (T-107t) */, lg = pdLongest(C, C.L('sleep'), from, to), sleep = pdTime(C, C.L('sleep'), from, to), night = pdTime(C, pdSleeps(C)[0], from, to);
  return {
    feeds: feeds.length, breast: br.length, bottle: bo.length, solid: feeds.filter(r => r.m === 'solid').length,
    breastMin: add(br, r => pdBreastMin(C, r)), ml: add(bo, r => r.ml),
    sleep, night, nap: sleep - night, longest: lg ? lg.ms : 0, longestAt: lg,
    nappies: nap.length, wet: nap.filter(r => r.w).length, dirty: nap.filter(r => r.d).length,
    pumpMl: add(inP('pump'), r => r.ml), tummy: pdTime(C, C.L('tummy'), from, to),
    maxTemp: temps.length ? Math.max(...temps.map(r => r.c)) : null, temps, meds: inP('med')
  };
}
// One day: its numbers, whether anything was recorded in it (rec) and whether it is still running (today).
function pdDayOf(C, d0) { const d1 = pdDayAdd(d0, 1); return { d0, d1, today: C.now >= d0 && C.now < d1, rec: pdBegan(C, d0, d1), ...pdStats(C, d0, d1) }; }
// The calendar days from d0 to the day of "last", oldest first, and the last n days, today included.
function pdDays(C, d0, last) { const out = [], z = pdDay0(last); for (let d = pdDay0(d0); d <= z; d = pdDayAdd(d, 1)) out.push(pdDayOf(C, d)); return out; }
const pdLastDays = (C, n) => pdDays(C, pdDayAdd(C.now, 1 - n), C.now);
// The days an average is made of: over, and with something recorded.
const pdFull = days => days.filter(d => d.rec && !d.today);
// Mean per day over those days: { n: how many days, v: mean or null }.
function pdMean(days, f) { const a = pdFull(days).map(typeof f === 'function' ? f : d => d[f]); return { n: a.length, v: a.length ? a.reduce((x, y) => x + (+y || 0), 0) / a.length : null }; }

if (typeof module === 'object' && module.exports) module.exports = { pdLive, pdWait, pdReady, pdPauses, pdSegs, pdParts, pdDur, pdNet, pdDay0, pdAdd, pdDayAdd, pdCount, pdCtx, pdEnd, pdTo, pdIn, pdOver, pdUnion, pdStretches, pdTime, pdLongest, pdBreastMin, pdHas, pdBegan, pdName, pdMedOf, pdIsNight, pdMedian, pdGaps, pdSleeps, pdStats, pdDayOf, pdDays, pdLastDays, pdFull, pdMean };
