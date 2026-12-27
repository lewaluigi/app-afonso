'use strict';
// Half an update: the page of 102 or 103 does not bring periodos.js, and without it nothing opens. It is asked for right here.
if (typeof pdIn !== 'function' && typeof document !== 'undefined' && document.readyState === 'loading' && !document.querySelector('script[src="periodos.js"]')) document.write('<script src="periodos.js"><\/script>');
if (typeof addEventListener === 'function' && typeof document !== 'undefined') addEventListener('load', () => { // not even so (no internet): said, instead of an empty screen
  if (typeof pdIn === 'function' || document.querySelector('#half')) return;
  const T = { pt: ['A atualização da app ficou a meio.', 'Os registos estão guardados neste telemóvel. Liga à internet e tenta outra vez.', 'Tentar outra vez'], 'pt-BR': ['A atualização do app ficou pela metade.', 'Os registros estão salvos neste celular. Conecte-se à internet e tente de novo.', 'Tentar de novo'], en: ['The app update stopped halfway.', 'Your entries are safe on this phone. Connect to the internet and try again.', 'Try again'], es: ['La actualización de la app se quedó a medias.', 'Los registros están guardados en este móvil. Conéctate a internet e inténtalo otra vez.', 'Intentar otra vez'], fr: ["La mise à jour de l'app s'est arrêtée à mi-chemin.", 'Les notes sont conservées sur ce téléphone. Connectez-vous à internet et réessayez.', 'Réessayer'] }, t = T[typeof LANG === 'string' ? LANG : 'pt'] || T.pt;
  document.body.innerHTML = '<main role="alert" id="half" style="padding:4rem 1.4rem;max-width:30rem;margin:auto;font:1.1rem/1.5 system-ui,sans-serif"><h1 style="font-size:1.4rem"></h1><p></p><button style="min-height:3rem;padding:0 1.4rem;border-radius:.8rem;font:inherit;font-weight:700"></button></main>';
  document.querySelector('#half h1').textContent = t[0]; document.querySelector('#half p').textContent = t[1]; const b = document.querySelector('#half button'); b.textContent = t[2]; b.addEventListener('click', () => location.reload());
});
/* Data engine for the local assistant. Pure functions over the records: nothing here reads the screen,
   storage or the clock. Each question builds a context with adCtx({ list, now, settings, dob }), where
   list(k) is the app's own list (newest first, current baby only, deleted records already left out).
   Every function returns null (or a result with n = 0) when there is nothing to work with: the answer
   then says so, and never fills the gap with a guess. All amounts are metric; the screen converts units.
   Counting, adding up and averaging is done by periodos.js, the same as on the screens and in the PDF. */

if (typeof require === 'function' && typeof module === 'object') Object.assign(globalThis, require('./periodos.js')); // (in the tests with node; in the app it is its own script)
const AD_MIN = 60e3, AD_H = 3600e3, AD_DAY = 864e5;
// Half an update: a periodos.js of 104 or 105 does not have these three yet (T-106p). The same rules, for as long as it is the old one.
if (typeof pdIn === 'function' && typeof pdGaps !== 'function') Object.assign(globalThis, {
  pdIsNight: r => r.type ? r.type === 'night' : (h => h >= 19 || h < 6)(new Date(r.ts).getHours()),
  pdMedian: a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; },
  pdGaps(C, a, from, to) {
    const st = pdIn(C, a, from - 12.5 * AD_H, to).map(r => r.ts).sort((x, y) => x - y), g = [];
    for (let i = 1; i < st.length; i++) { const ms = st[i] - st[i - 1]; if (st[i] >= from && ms >= 10 * AD_MIN && ms <= 12 * AD_H) g.push({ a: st[i - 1], b: st[i], ms }); }
    return g;
  }
});
const adDay0 = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const adAddDays = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
const adMedian = a => pdMedian(a);
const adMean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

// Night sleep: marked as night, or (unmarked) starting between 19:00 and 05:59.
const adIsNight = r => pdIsNight(r);
const AD_BATH = /\b(banho|banhos|bath|bathed|bano|banar|bain|baigne)\b/i;

// Which records a kind means, and whether they last (have a start and an end).
const AD_KINDS = {
  feed: { src: 'feed' }, breast: { src: 'feed', f: r => r.m === 'breast', span: true }, bottle: { src: 'feed', f: r => r.m === 'bottle' }, solid: { src: 'feed', f: r => r.m === 'solid' },
  nappy: { src: 'nappy' }, wet: { src: 'nappy', f: r => !!r.w }, dirty: { src: 'nappy', f: r => !!r.d },
  sleep: { src: 'sleep', span: true }, nap: { src: 'sleep', f: r => !adIsNight(r), span: true }, night: { src: 'sleep', f: adIsNight, span: true },
  temp: { src: 'temp', f: r => typeof msTempOk !== 'function' || msTempOk(r.c) }, med: { src: 'med' }, pump: { src: 'pump' }, tummy: { src: 'tummy', span: true }, note: { src: 'note' }, sym: { src: 'sym' },
  weight: { src: 'growth', f: r => typeof msGood === 'function' ? msGood('kg', r.kg, r.ts) : r.kg > 0 }, height: { src: 'growth', f: r => typeof msGood === 'function' ? msGood('cm', r.cm, r.ts) : r.cm > 0 },
  vax: { src: 'appt', f: r => r.cat === 'vax' }, appt: { src: 'appt', f: r => r.cat !== 'vax' },
  bath: { src: 'note', f: r => AD_BATH.test((r.text || '') + ' ' + (r.note || '')), also: 'sym' }
};
const adSpan = kind => !!(AD_KINDS[kind] && AD_KINDS[kind].span);

function adCtx(o) {
  const cache = {}, now = o.now;
  const wait = r => typeof pdWait === 'function' && pdWait(r); // what is still being timed (tm:1) is not an answer yet
  const L = k => cache[k] || (cache[k] = (o.list(k) || []).filter(r => r && !r.x && !wait(r)));
  const recs = kind => {
    const d = AD_KINDS[kind]; if (!d) return [];
    const key = '@' + kind; if (cache[key]) return cache[key];
    let a = L(d.src).filter(r => (!d.f || d.f(r)) && !(kind === 'med' && o.med && !o.med(r)));
    if (d.also) a = a.concat(L(d.also).filter(r => !d.f || d.f(r))).sort((x, y) => (y.ts || 0) - (x.ts || 0));
    return cache[key] = a;
  };
  // where the records start: days before that are "not tracked", not "zero"
  let first = Infinity; for (const k of ['feed', 'sleep', 'nappy', 'pump', 'med', 'temp', 'tummy', 'note']) { const a = L(k); if (a.length) first = Math.min(first, a[a.length - 1].ts); }
  return { now, recs, L, med: o.med || null, settings: o.settings || {}, dob: o.dob == null ? null : o.dob, first: isFinite(first) ? first : null };
}

// End of a record that lasts; a running timer ends now.
// (half an update: with an older page there is no periodos.js yet, and the app still has to open)
const adEnd = (C, r) => pdEnd(C, r);
const adRunning = (D, kind) => { const a = D.recs(kind); return adSpan(kind) ? a.find(r => r.end == null && (r.k !== 'feed' || r.segs)) || null : null; };
// Minutes of a breastfeed: what was recorded on each side, or start to end.
const adBreastMin = (C, r) => pdBreastMin(C, r);

// ---------- single records ----------
// The newest record of a kind (for sleep: the newest that started, running or not). With done: only finished ones.
// With from and to: the newest one that started in that period.
function adLast(D, kind, done, from, to) {
  const a = from == null ? D.recs(kind) : pdIn(D, D.recs(kind), from, to);
  const r = done ? a.find(x => !adSpan(kind) || x.end != null) : a[0];
  return r ? { r, ts: r.ts, end: adSpan(kind) ? adEnd(D, r) : null, running: adSpan(kind) && r.end == null, ago: D.now - r.ts } : null;
}

// ---------- in a period ----------
// Records that start in [from, to). For things that last, also those that started before and run into it.
function adIn(D, kind, from, to) { const a = D.recs(kind), e = pdTo(D, to); return a.filter(r => r.ts >= from && r.ts < e || adSpan(kind) && r.ts < from && adEnd(D, r) > from); }
const adCount = (D, kind, from, to) => pdIn(D, D.recs(kind), from, to).length;
// Time spent in [from, to): only the part inside the period counts, what overlaps counts once, and a running timer counts up to now.
const adDuration = (D, kind, from, to) => pdTime(D, D.recs(kind), from, to);
// What a kind adds up to in a period: count always; ml, minutes and time where they make sense.
function adTotals(D, kind, from, to) {
  const a = pdIn(D, D.recs(kind), from, to), out = { n: a.length, from, to };
  if (kind === 'bottle' || kind === 'pump' || kind === 'feed') { const b = a.filter(r => r.ml > 0 && (kind !== 'feed' || r.m === 'bottle')); out.ml = b.reduce((s, r) => s + r.ml, 0); out.nml = b.length; }
  if (kind === 'feed') { out.breast = a.filter(r => r.m === 'breast').length; out.bottle = a.filter(r => r.m === 'bottle').length; out.solid = a.filter(r => r.m === 'solid').length; }
  if (kind === 'breast' || kind === 'feed') out.min = Math.round(a.filter(r => r.m === 'breast').reduce((s, r) => s + adBreastMin(D, r), 0));
  if (kind === 'breast') { out.lm = Math.round(a.reduce((s, r) => s + (r.lm || 0), 0)); out.rm = Math.round(a.reduce((s, r) => s + (r.rm || 0), 0)); }
  if (kind === 'sleep' || kind === 'nap' || kind === 'night' || kind === 'tummy') { out.ms = adDuration(D, kind, from, to); out.n = pdStretches(D, D.recs(kind), from, to).length; }
  if (kind === 'nappy') { out.wet = a.filter(r => r.w).length; out.dirty = a.filter(r => r.d).length; }
  if (kind === 'temp' && a.length) { out.max = Math.max(...a.map(r => r.c || 0)); out.maxAt = a.find(r => r.c === out.max).ts; out.fever = a.filter(r => r.c >= 38).length; out.feverDays = new Set(a.filter(r => r.c >= 38).map(r => adDay0(r.ts))).size; }
  out.running = !!adRunning(D, kind) && adEnd(D, adRunning(D, kind)) > from;
  return out;
}
// The main number of a kind, for days and comparisons.
function adMetric(kind) { return kind === 'bottle' || kind === 'pump' ? 'ml' : ['sleep', 'nap', 'night', 'tummy'].includes(kind) ? 'ms' : 'n'; }
const adValue = (D, kind, from, to, metric) => { const t = adTotals(D, kind, from, to); return t[metric || adMetric(kind)] || 0; };

// ---------- gaps between records ----------
// Start-to-start gaps in [from, to). Gaps under 10 minutes (one feed in two records) or over 12 hours (nothing logged) are left out.
function adGaps(D, kind, from, to) {
  const g = pdGaps(D, D.recs(kind), from, to).filter(x => x.a >= from);
  if (!g.length) return { n: 0 };
  const ms = g.map(x => x.ms), mx = g.reduce((a, b) => b.ms > a.ms ? b : a), mn = g.reduce((a, b) => b.ms < a.ms ? b : a);
  return { n: g.length, mean: adMean(ms), median: adMedian(ms), max: mx.ms, maxAt: [mx.a, mx.b], min: mn.ms, minAt: [mn.a, mn.b] };
}
// The longest single stretch of something that lasts (sleep, a feed) that touches [from, to), whole. Overlapping records are one stretch.
const adLongest = (D, kind, from, to) => pdLongest(D, D.recs(kind), from, to);
// Sleep in [from, to) split into day (07:00 to 19:00) and night (19:00 to 07:00), by the clock, whatever the record type.
function adSleepSplit(D, from, to) {
  let day = 0, night = 0; const at = (d0, h) => { const x = new Date(d0); x.setHours(h); return x.getTime(); };
  for (const [s0, s1] of pdStretches(D, D.recs('sleep'), from, to)) {
    let a = Math.max(s0, from); const b = Math.min(s1, to);
    while (a < b) {
      const d0 = adDay0(a), m = at(d0, 7), n = at(d0, 19), isDay = a >= m && a < n, e = Math.min(b, a < m ? m : isDay ? n : at(pdDayAdd(d0, 1), 7));
      if (isDay) day += e - a; else night += e - a;
      a = e;
    }
  }
  return { day, night, total: day + night };
}

// ---------- days ----------
// The last n calendar days, oldest first: up to yesterday, or with today as the last one (opt.today). A day without any
// record of any kind is marked untracked and has no value: it is "no data", not zero.
function adDays(D, kind, n, opt) {
  opt = opt || {}; const t0 = adDay0(D.now); return adDaysOf(D, kind, pdDayAdd(t0, opt.today ? 1 - n : -n), opt.today ? t0 : pdDayAdd(t0, -1), opt.metric);
}
function adDaysOf(D, kind, first, last, metric) {
  metric = metric || adMetric(kind); const out = [];
  for (let a = adDay0(first); a <= last; a = pdDayAdd(a, 1)) { const b = pdDayAdd(a, 1), tracked = pdBegan(D, a, b), v = tracked || adSpan(kind) ? adValue(D, kind, a, b, metric) : null; out.push({ d0: a, v: tracked || v > 0 ? v : null, tracked, rec: tracked, today: D.now >= a && D.now < b }); }
  return out;
}
// Mean per day over the last n days, as on the screens: the days are the same 7 (today is one of them), and the mean is of
// those already over and with records. With opt.whole: the last n whole days, ending yesterday. Needs at least min days.
function adAvgPerDay(D, kind, n, opt) {
  opt = opt || {}; return adAvgOf(opt.whole ? adDays(D, kind, n, opt) : adDays(D, kind, n, { ...opt, today: true }), opt.min == null ? 3 : opt.min);
}
function adAvgOf(all, min) {
  const days = pdFull(all); if (!days.length || days.length < min) return { n: days.length, avg: null, days };
  const v = days.map(d => d.v);
  return { n: days.length, avg: pdMean(all, 'v').v, median: adMedian(v), max: Math.max(...v), min: Math.min(...v), days };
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
  // a period without any record is not a zero
  const ta = pdHas(D, A[0], A[1]), tb = pdHas(D, B[0], B[1]);
  return { a, b, va, vb, metric, diff: va - vb, ok: ta && tb, partialA: A[1] >= D.now - AD_MIN };
}

// Consecutive whole days (ending yesterday, or today when it already counts) where a test on the day holds.
function adStreak(D, test, maxDays) {
  const t0 = adDay0(D.now); let n = 0;
  if (test(t0, Math.min(adAddDays(t0, 1), D.now))) n = 1;
  for (let i = 1; i <= (maxDays || 60); i++) { const a = pdDayAdd(t0, -i), b = pdDayAdd(t0, 1 - i); if (D.first == null || b <= D.first) break; if (!test(a, b)) break; n++; }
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
    const last = D.recs('med').find(r => pdMedOf(r, m)) || null;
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
  const starts = []; for (let i = 1; i <= 7; i++) { const a = pdDayAdd(t0, -i), w0 = new Date(a).setHours(17), w1 = new Date(pdDayAdd(a, 1)).setHours(2); const n = D.recs('sleep').filter(r => r.ts >= w0 && r.ts < w1 && adEnd(D, r) - r.ts >= 2 * AD_H).sort((x, y) => x.ts - y.ts)[0]; if (n) { const h = new Date(n.ts); starts.push(h.getHours() * 60 + h.getMinutes() + (n.ts >= pdDayAdd(a, 1) ? 1440 : 0)); } }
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
