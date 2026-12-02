'use strict';
/* Data engine for the local assistant. Pure functions over the records: nothing here reads the screen,
   storage or the clock. Each question builds a context with adCtx({ list, now, settings, dob }), where
   list(k) is the app's own list (newest first, current baby only, deleted records already left out).
   Every function returns null (or a result with n = 0) when there is nothing to work with: the answer
   then says so, and never fills the gap with a guess. All amounts are metric; the screen converts units. */

const AD_MIN = 60e3, AD_H = 3600e3, AD_DAY = 864e5;
const adDay0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const adAddDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
const adMedian = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
const adMean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

// Night sleep: marked as night, or (unmarked) starting between 19:00 and 05:59.
const adIsNight = r => r.type ? r.type === 'night' : (h => h >= 19 || h < 6)(new Date(r.ts).getHours());
const AD_BATH = /\b(banho|banhos|bath|bathed|bano|banar|bain|baigne)\b/i;

// Which records a kind means, and whether they last (have a start and an end).
const AD_KINDS = {
  feed: { src: 'feed' }, breast: { src: 'feed', f: r => r.m === 'breast', span: true }, bottle: { src: 'feed', f: r => r.m === 'bottle' }, solid: { src: 'feed', f: r => r.m === 'solid' },
  nappy: { src: 'nappy' }, wet: { src: 'nappy', f: r => !!r.w }, dirty: { src: 'nappy', f: r => !!r.d },
  sleep: { src: 'sleep', span: true }, nap: { src: 'sleep', f: r => !adIsNight(r), span: true }, night: { src: 'sleep', f: adIsNight, span: true },
  temp: { src: 'temp' }, med: { src: 'med' }, pump: { src: 'pump' }, tummy: { src: 'tummy', span: true }, note: { src: 'note' }, sym: { src: 'sym' },
  weight: { src: 'growth', f: r => r.kg > 0 }, height: { src: 'growth', f: r => r.cm > 0 },
  vax: { src: 'appt', f: r => r.cat === 'vax' }, appt: { src: 'appt', f: r => r.cat !== 'vax' },
  bath: { src: 'note', f: r => AD_BATH.test((r.text || '') + ' ' + (r.note || '')), also: 'sym' }
};
const adSpan = kind => !!(AD_KINDS[kind] && AD_KINDS[kind].span);

function adCtx(o) {
  const cache = {}, now = o.now;
  const L = k => cache[k] || (cache[k] = (o.list(k) || []).filter(r => r && !r.x));
  const recs = kind => {
    const d = AD_KINDS[kind]; if (!d) return [];
    const key = '@' + kind; if (cache[key]) return cache[key];
    let a = L(d.src).filter(r => !d.f || d.f(r));
    if (d.also) a = a.concat(L(d.also).filter(r => !d.f || d.f(r))).sort((x, y) => (y.ts || 0) - (x.ts || 0));
    return cache[key] = a;
  };
  // where the records start: days before that are "not tracked", not "zero"
  let first = Infinity; for (const k of ['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'tummy', 'note']) { const a = L(k); if (a.length) first = Math.min(first, a[a.length - 1].ts); }
  return { now, recs, L, settings: o.settings || {}, dob: o.dob == null ? null : o.dob, first: isFinite(first) ? first : null };
}

// End of a record that lasts; a running timer ends now.
const adEnd = (D, r) => r.end != null ? r.end : r.k === 'sleep' || r.k === 'tummy' || r.k === 'feed' && r.m === 'breast' && r.segs ? D.now : r.ts;
const adRunning = (D, kind) => { const a = D.recs(kind); return adSpan(kind) ? a.find(r => r.end == null && (r.k !== 'feed' || r.segs)) || null : null; };
// Minutes of a breastfeed: what was recorded on each side, or start to end.
const adBreastMin = (D, r) => (r.lm || 0) + (r.rm || 0) || Math.max(0, adEnd(D, r) - r.ts) / AD_MIN;

// ---------- single records ----------
// The newest record of a kind (for sleep: the newest that started, running or not). With done: only finished ones.
function adLast(D, kind, done) {
  const a = D.recs(kind);
  const r = done ? a.find(x => !adSpan(kind) || x.end != null) : a[0];
  return r ? { r, ts: r.ts, end: adSpan(kind) ? adEnd(D, r) : null, running: adSpan(kind) && r.end == null, ago: D.now - r.ts } : null;
}

// ---------- in a period ----------
// Records that start in [from, to). For things that last, also those that started before and run into it.
function adIn(D, kind, from, to) {
  return D.recs(kind).filter(r => r.ts >= from && r.ts < to || adSpan(kind) && r.ts < from && adEnd(D, r) > from);
}
const adCount = (D, kind, from, to) => D.recs(kind).filter(r => r.ts >= from && r.ts < to).length;
// Time spent in [from, to): only the part inside the period counts, and a running timer counts up to now.
function adDuration(D, kind, from, to) {
  let ms = 0; for (const r of adIn(D, kind, from, to)) ms += Math.max(0, Math.min(adEnd(D, r), to, D.now) - Math.max(r.ts, from));
  return ms;
}
// What a kind adds up to in a period: count always; ml, minutes and time where they make sense.
function adTotals(D, kind, from, to) {
  const a = D.recs(kind).filter(r => r.ts >= from && r.ts < to), out = { n: a.length, from, to };
  if (kind === 'bottle' || kind === 'pump' || kind === 'feed') { const b = a.filter(r => r.ml > 0); out.ml = b.reduce((s, r) => s + r.ml, 0); out.nml = b.length; }
  if (kind === 'feed') { out.breast = a.filter(r => r.m === 'breast').length; out.bottle = a.filter(r => r.m === 'bottle').length; out.solid = a.filter(r => r.m === 'solid').length; }
  if (kind === 'breast' || kind === 'feed') out.min = Math.round(a.filter(r => r.m === 'breast').reduce((s, r) => s + adBreastMin(D, r), 0));
  if (kind === 'breast') { out.lm = Math.round(a.reduce((s, r) => s + (r.lm || 0), 0)); out.rm = Math.round(a.reduce((s, r) => s + (r.rm || 0), 0)); }
  if (kind === 'sleep' || kind === 'nap' || kind === 'night' || kind === 'tummy') { out.ms = adDuration(D, kind, from, to); out.n = adIn(D, kind, from, to).length; }
  if (kind === 'nappy') { out.wet = a.filter(r => r.w).length; out.dirty = a.filter(r => r.d).length; }
  if (kind === 'temp' && a.length) { out.max = Math.max(...a.map(r => r.c || 0)); out.fever = a.filter(r => r.c >= 38).length; }
  out.running = !!adRunning(D, kind) && adEnd(D, adRunning(D, kind)) > from;
  return out;
}
// The main number of a kind, for days and comparisons.
function adMetric(kind) { return kind === 'bottle' || kind === 'pump' ? 'ml' : ['sleep', 'nap', 'night', 'tummy'].includes(kind) ? 'ms' : 'n'; }
const adValue = (D, kind, from, to, metric) => { const t = adTotals(D, kind, from, to); return t[metric || adMetric(kind)] || 0; };

// ---------- gaps between records ----------
// Start-to-start gaps in [from, to). Gaps under 10 minutes (one feed in two records) or over 12 hours (nothing logged) are left out.
function adGaps(D, kind, from, to) {
  const st = D.recs(kind).filter(r => r.ts >= from && r.ts < to).map(r => r.ts).sort((a, b) => a - b), g = [];
  for (let i = 1; i < st.length; i++) { const d = st[i] - st[i - 1]; if (d >= 10 * AD_MIN && d <= 12 * AD_H) g.push({ ms: d, a: st[i - 1], b: st[i] }); }
  if (!g.length) return { n: 0 };
  const ms = g.map(x => x.ms), mx = g.reduce((a, b) => b.ms > a.ms ? b : a), mn = g.reduce((a, b) => b.ms < a.ms ? b : a);
  return { n: g.length, mean: adMean(ms), median: adMedian(ms), max: mx.ms, maxAt: [mx.a, mx.b], min: mn.ms, minAt: [mn.a, mn.b] };
}
// The longest single stretch of something that lasts (sleep, a feed), within [from, to). Two sleeps less than 5 minutes apart count as one.
function adLongest(D, kind, from, to) {
  const a = adIn(D, kind, from, to).map(r => [r.ts, adEnd(D, r)]).sort((x, y) => x[0] - y[0]), m = [];
  for (const s of a) { const p = m[m.length - 1]; if (p && s[0] - p[1] <= 5 * AD_MIN) p[1] = Math.max(p[1], s[1]); else m.push([...s]); }
  if (!m.length) return null;
  const b = m.reduce((x, y) => y[1] - y[0] > x[1] - x[0] ? y : x);
  return { ms: b[1] - b[0], from: b[0], to: b[1] };
}
// Sleep in [from, to) split into day (07:00 to 19:00) and night (19:00 to 07:00), by the clock, whatever the record type.
function adSleepSplit(D, from, to) {
  let day = 0, night = 0;
  for (const r of adIn(D, 'sleep', from, to)) {
    let a = Math.max(r.ts, from); const b = Math.min(adEnd(D, r), to, D.now);
    while (a < b) {
      const d0 = adDay0(a), h = (a - d0) / AD_H, edge = h < 7 ? d0 + 7 * AD_H : h < 19 ? d0 + 19 * AD_H : adAddDays(d0, 1) + 7 * AD_H, e = Math.min(b, edge);
      if (h >= 7 && h < 19) day += e - a; else night += e - a;
      a = e;
    }
  }
  return { day, night, total: day + night };
}

// ---------- days ----------
// Whole days, oldest first, ending with the day before "today" (or with today when today is set). Days before the records begin are marked untracked.
function adDays(D, kind, n, opt) {
  opt = opt || {}; const t0 = adDay0(D.now), out = [], metric = opt.metric || adMetric(kind);
  for (let i = n - (opt.today ? 1 : 0); i >= (opt.today ? 0 : 1); i--) {
    const a = adAddDays(t0, -i), b = adAddDays(a, 1), tracked = D.first != null && b > D.first;
    out.push({ d0: a, v: tracked ? adValue(D, kind, a, Math.min(b, D.now), metric) : null, tracked, today: a === t0 });
  }
  return out;
}
// Mean per tracked day over the last n whole days. Needs at least min days with records.
function adAvgPerDay(D, kind, n, opt) {
  opt = opt || {}; const days = adDays(D, kind, n, opt).filter(d => d.tracked), min = opt.min || 3;
  if (days.length < min) return { n: days.length, avg: null, days };
  const v = days.map(d => d.v);
  return { n: days.length, avg: adMean(v), median: adMedian(v), max: Math.max(...v), min: Math.min(...v), days };
}
// Recent days against the days before: last 3 whole days against the 4 before them, or this week against last week.
function adTrend(D, kind, opt) {
  opt = opt || {}; const metric = opt.metric || adMetric(kind), a = opt.recent || 3, b = opt.before || 4;
  const days = adDays(D, kind, a + b, { metric });
  const r = days.slice(b).filter(d => d.tracked).map(d => d.v), p = days.slice(0, b).filter(d => d.tracked).map(d => d.v);
  if (r.length < Math.min(2, a) || p.length < Math.min(2, b)) return { ok: false, recent: r.length ? adMean(r) : null, before: p.length ? adMean(p) : null, nr: r.length, np: p.length, metric };
  const x = adMean(r), y = adMean(p), diff = x - y, pct = y ? diff / y : null;
  // within 10% (or tiny absolute changes) is "about the same"
  const small = metric === 'ms' ? Math.abs(diff) < 30 * AD_MIN : metric === 'ml' ? Math.abs(diff) < 30 : Math.abs(diff) < 1;
  const dir = small || pct != null && Math.abs(pct) < 0.1 ? 'same' : diff > 0 ? 'up' : 'down';
  return { ok: true, recent: x, before: y, diff, pct, dir, nr: r.length, np: p.length, metric };
}
// Two periods side by side.
function adCompare(D, kind, A, B, metric) {
  metric = metric || adMetric(kind);
  const a = adTotals(D, kind, A[0], A[1]), b = adTotals(D, kind, B[0], B[1]);
  const va = a[metric] || 0, vb = b[metric] || 0;
  // a period before the records began is not a zero
  const ta = D.first != null && A[1] > D.first, tb = D.first != null && B[1] > D.first;
  return { a, b, va, vb, metric, diff: va - vb, ok: ta && tb, partialA: A[1] >= D.now - AD_MIN };
}

// Consecutive whole days (ending yesterday, or today when it already counts) where a test on the day holds.
function adStreak(D, test, maxDays) {
  const t0 = adDay0(D.now); let n = 0;
  if (test(t0, Math.min(adAddDays(t0, 1), D.now))) n = 1;
  for (let i = 1; i <= (maxDays || 60); i++) { const a = adAddDays(t0, -i); if (D.first == null || adAddDays(a, 1) <= D.first) break; if (!test(a, adAddDays(a, 1))) break; n++; }
  return n;
}

// ---------- what comes next ----------
// Next feed: the last start plus the typical gap of the last 48 hours (at least 4 gaps).
function adNextFeed(D, kind) {
  kind = kind || 'feed'; const last = adLast(D, kind); if (!last) return null;
  const g = adGaps(D, kind, D.now - 48 * AD_H, D.now + 1);
  if (g.n < 4) return { last, gap: null, at: null, n: g.n };
  return { last, gap: g.median, at: last.ts + g.median, n: g.n, late: last.ts + g.median < D.now };
}
// Next dose of each medicine in the settings, from its last record (daily ones at their set time).
function adNextMeds(D) {
  const out = [];
  for (const m of (D.settings.meds || []).filter(m => m.on !== false && m.name)) {
    const last = D.recs('med').find(r => r.mid === m.id || r.name === m.name) || null;
    let due;
    if ((m.everyH || 24) >= 24) {
      const [h, mi] = String(m.at || '09:00').split(':').map(Number), t = new Date(D.now); t.setHours(h, mi, 0, 0);
      due = last && last.ts >= adDay0(D.now) ? adAddDays(t.getTime(), 1) : t.getTime();
    } else due = last ? last.ts + m.everyH * AD_H : D.now;
    out.push({ m, last, due, given: !!(last && last.ts >= adDay0(D.now)), isDue: due <= D.now });
  }
  return out.sort((a, b) => a.due - b.due);
}
// Next vaccine or appointment: a set date, or the expected date from the age in months. Needs the date of birth for the expected ones.
function adNextAppt(D, kind) {
  const it = D.recs(kind || 'vax').filter(r => !r.done && (r.date || D.dob != null && r.m >= 0)).map(r => ({ r, due: r.date || adAddDays(D.dob, Math.round(r.m * 30.4375)), set: !!r.date }));
  const up = it.filter(x => x.due >= adDay0(D.now) - 7 * AD_DAY).sort((a, b) => a.due - b.due);
  return up[0] || null;
}

// ---------- the baby's own patterns ----------
// Usual gap between feeds, usual bedtime, sleep per day and wet nappies per day, over the last 7 whole days.
function adPatterns(D) {
  const t0 = adDay0(D.now), from = adAddDays(t0, -7), out = {};
  const g = adGaps(D, 'feed', from, t0); out.feedGap = g.n >= 8 ? g.median : null;
  const starts = []; for (let i = 1; i <= 7; i++) { const a = adAddDays(t0, -i), w0 = a + 17 * AD_H, w1 = adAddDays(a, 1) + 2 * AD_H; const n = D.recs('sleep').filter(r => r.ts >= w0 && r.ts < w1 && adEnd(D, r) - r.ts >= 2 * AD_H).sort((x, y) => x.ts - y.ts)[0]; if (n) starts.push(((n.ts - a) / AD_MIN)); }
  out.bedtime = starts.length >= 4 ? adMedian(starts) : null; // minutes after midnight of that day (can pass 1440)
  const sl = adAvgPerDay(D, 'sleep', 7, { min: 4 }); out.sleepDay = sl.avg;
  const wet = adAvgPerDay(D, 'wet', 7, { min: 4 }); out.wetDay = wet.avg;
  const fd = adAvgPerDay(D, 'feed', 7, { min: 4 }); out.feedsDay = fd.avg;
  out.days = sl.n;
  return out;
}
// Hours since the last wet nappy, against what is usual for this baby (median gap between wet nappies over 7 days).
function adWetGap(D) {
  const last = adLast(D, 'wet'); if (!last) return null;
  const g = adGaps(D, 'wet', D.now - 7 * AD_DAY, D.now);
  return { since: D.now - last.ts, usual: g.n >= 8 ? g.median : null, longest: g.n ? g.max : null };
}

if (typeof module === 'object' && module.exports) module.exports = { adCtx, adLast, adIn, adCount, adDuration, adTotals, adMetric, adValue, adGaps, adLongest, adSleepSplit, adDays, adAvgPerDay, adTrend, adCompare, adStreak, adNextFeed, adNextMeds, adNextAppt, adPatterns, adWetGap, adRunning, adMedian, adMean, adIsNight, adDay0, adAddDays, AD_KINDS };
