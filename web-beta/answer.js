'use strict';
// Half an update: the page of 102 or 103 does not bring periodos.js, and without it nothing opens. It is asked for right here.
if (typeof pdIn !== 'function' && typeof document !== 'undefined' && document.readyState === 'loading' && !document.querySelector('script[src="periodos.js"]')) document.write('<script src="periodos.js"><\/script>');
/* Answers of the local assistant: from what nlu.js understood and what askdata.js computes, a short answer with the
   important number in large, one line of context, a small 7-day chart where it helps, 2 or 3 follow-up questions,
   an action button when there is one, and on top the reading of the question ("Biberões · hoje") with one-tap
   changes of period and kind. Written in European Portuguese; other languages are applied on screen by trDom,
   so every sentence here has its line in lang.js. User text only ever reaches the page through esc(). */

// ---------- words ----------
const ASK_KIND = { feed: 'Refeições', breast: 'Peito', bottle: 'Biberões', solid: 'Sólidos', nappy: 'Fraldas', wet: 'Fraldas com xixi', dirty: 'Fraldas com cocó', sleep: 'Sono', nap: 'Sestas', night: 'Sono da noite', temp: 'Temperatura', med: 'Medicação', pump: 'Extração', tummy: 'Bruços', weight: 'Peso', height: 'Altura', vax: 'Vacinas', appt: 'Consultas', bath: 'Banho', note: 'Notas' };
// the kind of record a log button opens
const ASK_LOGK = { feed: 'feed', breast: 'feed', bottle: 'feed', solid: 'feed', nappy: 'nappy', wet: 'nappy', dirty: 'nappy', sleep: 'sleep', nap: 'sleep', night: 'sleep', temp: 'temp', med: 'med', pump: 'pump', tummy: 'tummy', note: 'note', bath: 'note' };
const ASK_COL = { feed: 'feed', breast: 'feed', bottle: 'feed', solid: 'feed', nappy: 'nappy', wet: 'nappy', dirty: 'nappy', sleep: 'sleep', nap: 'sleep', night: 'sleep', temp: 'temp', med: 'med', pump: 'pump', tummy: 'tummy', weight: 'growth', height: 'growth', vax: 'med', appt: 'note', bath: 'note', note: 'note' };
// kinds offered next to each other when the reading is corrected
const ASK_FAMILY = [['feed', 'breast', 'bottle', 'solid'], ['nappy', 'wet', 'dirty'], ['sleep', 'nap', 'night'], ['temp', 'med'], ['weight', 'height'], ['vax', 'appt'], ['pump', 'tummy', 'bath']];
const ASK_PERIODS = ['today', 'night', 'yday', '7d', '30d'];
const ASK_MON = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const ASK_WD = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const askD = t => dmy(t).slice(0, new Date(t).getFullYear() === new Date().getFullYear() ? 5 : 10);
function askPeriodLabel(p) {
  const r = p && ['mon', 'date', 'span', 'wd', 'agoD'].includes(p.p) ? nluRange(p, Date.now()) : null;
  switch (p && p.p) {
    case 'mon': return p.since ? `desde ${askD(r[0])}` : `${ASK_MON[p.mo]} de ${new Date(r[0]).getFullYear()}`;
    case 'date': return p.since ? `desde ${askD(r[0])}` : askD(r[0]); case 'agoD': return askD(r[0]);
    case 'wd': return `${ASK_WD[p.wd]}, ${askD(r[0])}`; case 'span': return `${askD(r[0])} a ${askD(pdDayAdd(r[1] - 1, 0))}`;
    case '30d': return 'últimos 30 dias'; case 'year': return 'este ano'; case 'lastyear': return 'ano passado';
    case 'today': return 'hoje'; case 'yday': return 'ontem'; case 'd2': return 'anteontem'; case 'night': return p.last ? 'noite passada' : 'esta noite';
    case 'morning': return 'esta manhã'; case 'afternoon': return 'esta tarde'; case 'dawn': return 'de madrugada';
    case 'lastH': return p.n === 1 ? 'última hora' : `últimas ${Math.round(p.n)} horas`; case 'lastD': return `últimos ${p.n} dias`;
    case '7d': return 'últimos 7 dias'; case 'week': return 'esta semana'; case 'lastweek': return 'semana passada';
    case 'month': return 'este mês'; case 'lastmonth': return 'mês passado'; case 'since': return 'desde ' + ASK_WD[p.wd]; case 'birth': return 'desde o nascimento';
    default: return 'hoje';
  }
}
// The same question asked twice on the same day gets the same wording; a different one may get another.
const askPick = (arr, seed) => arr[Math.abs([...String(seed)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % arr.length];
if (typeof mlN !== 'function') globalThis.mlN = v => (UM ? dc(+(+v).toFixed(2)) : String(Math.round(v))) + UM; // half an update: the periodos.js of 105 does not have it
const askVal = (kind, v, metric) => metric === 'ms' ? dur(v) : metric === 'ml' ? `${mlN(v)} ml` : String(Math.round(v * 10) / 10).replace('.', LANG === 'en' ? '.' : ',');
const askNoun = (kind, n) => {
  const one = { feed: 'refeição', breast: 'vez ao peito', bottle: 'biberão', solid: 'refeição de sólidos', nappy: 'fralda', wet: 'fralda com xixi', dirty: 'fralda com cocó', nap: 'sesta', sleep: 'sono', night: 'sono', temp: 'medição', med: 'toma', pump: 'extração', tummy: 'período de bruços', bath: 'banho', note: 'nota' }, many = { feed: 'refeições', breast: 'vezes ao peito', bottle: 'biberões', solid: 'refeições de sólidos', nappy: 'fraldas', wet: 'fraldas com xixi', dirty: 'fraldas com cocó', nap: 'sestas', sleep: 'sonos', night: 'sonos', temp: 'medições', med: 'tomas', pump: 'extrações', tummy: 'períodos de bruços', bath: 'banhos', note: 'notas' };
  return (n === 1 ? one : many)[kind] || '';
};

// ---------- context of a question ----------
function askCtx(med) { return adCtx({ list, now: Date.now(), settings: S(), dob: dobMs(), med: med || null }); }
// The medicines in the records and in the settings, by name, most recent first.
const askMedNames = () => medGroups([...list('med').map(r => ({ name: String(r.name || '').trim() })), ...S().meds.map(m => ({ name: String(m.name || '').trim() }))].filter(x => x.name).reverse()).map(g => g.name).reverse();
// The medicine of the question against the records: which records are of it, how it is written there, or that there is none.
function askMedOf(P, k) {
  const m = k === 'med' && P.ent && P.ent.med; if (!m) return null;
  const names = askMedNames().filter(x => nluMedIs(x, m));
  return { q: m.q, m, names, none: !names.length, label: names.length ? names.join(', ') : m.q, ok: r => nluMedIs(String(r.name || (S().meds.find(x => x.id === r.mid) || {}).name || ''), m), miss: m.toks.filter(t => !askMedNames().some(x => nluMedIs(x, { toks: [t] }))).map(t => t.join(' ').replace(/_(\w+)/g, (a, b) => ' ' + b.toUpperCase())) };
}
// Turns the parse into the reading the answer uses: one kind and the periods with their time ranges.
function askReading(P, over) {
  over = over || {};
  const kind = over.kind || P.ent && P.ent.kind || null;
  let periods = over.period ? [typeof over.period === 'object' ? over.period : { p: over.period, n: over.period === 'lastD' ? 7 : over.period === 'lastH' ? 6 : undefined }] : (P.ent && P.ent.periods || []).filter(p => p.p !== 'birthX');
  const now = Date.now();
  return { kind, periods, ranges: periods.map(p => nluRange(p, now)), defaulted: !periods.length };
}

// ---------- the answers ----------
// Each answer: { intent, lead, big, ctx[], chart, sugg[], act, interp, why, alarm, guide, help, ask }
let askCalm = false; // calm mode (turno.js), and the question does not ask for an average, a comparison or a percentile: they are not added to the answer
const ASK_WANTS = /m[eé]dia|habitua|percenti|curva|compar|normal|average|usual|mean|promedio|moyenn|gr[aá]fic|chart|graph|courbe/i;
function askAnswer(P, over) {
  const R = askReading(P, over), k = R.kind, M = askMedOf(P, k), D = askCtx(M && !M.none ? M.ok : null), seed = (P.n || '') + day0(Date.now()), A = { intent: P.intent, ctx: [], sugg: [], seed };
  A.med = M;
  const tox = typeof toxSaid === 'function' && toxSaid(P.raw || ''), dg = P.danger; if (tox || dg) { P.intent = A.intent = 'alarm'; P.ent = P.ent || {}; if (tox || dg.grave) P.ent.severe = true; A.interp = null; if (dg) A.how = dg.how; } // (whatever else the sentence says)
  if (P.intent === 'alarm') return askAlarm(P, A);
  if (over == null && typeof mdDoseAsk === 'function' && mdDoseAsk(P.raw || '')) { A.lead = 'A app não indica doses de medicamentos.'; A.ctx.push('Confirma no folheto do medicamento, ou com o médico ou o farmacêutico.'); A.why = 'A app só guarda as tomas que registas. Não indica doses.'; A.act = { a: 'askadd', label: 'Juntar às perguntas para a consulta' }; return A; }
  // unsure: two readings and "something else"
  if (over == null && (P.alts && P.alts.length || P.palts)) return askClarify(P, A);
  if (P.intent === 'unknown') return askClarify(P, A);
  const data = k && k !== 'note';
  A.interp = data ? { kind: k, period: R.periods[0] || (P.intent === 'last' ? null : { p: 'today' }), defaulted: R.defaulted, range: R.ranges[0] || null } : null;
  // a medicine that is not in the records is said so, and never answered with another one
  if (M && M.none && ['last', 'total', 'trend', 'compare', 'next', 'medgiven', 'normal'].includes(P.intent)) return askMedNone(M, A);
  if (k === 'med' && P.intent === 'normal') return askGuide(P, A);
  switch (P.intent) {
    case 'last': return data ? askLast(D, k, A, R) : askGuide(P, A);
    case 'total': return data ? askTotal(D, k, R, A) : askGuide(P, A);
    case 'trend': return data ? askTrend(D, k, A, R) : askGuide(P, A);
    case 'compare': return data ? askCompare(D, k, R, A) : askGuide(P, A);
    case 'next': return askNext(D, k, A);
    case 'normal': return data ? askNormal(D, k, R, P, A) : askGuide(P, A);
    case 'growth': return askGrowth(D, k === 'height' ? 'height' : 'weight', A);
    case 'guide': return askGuide(P, A);
    case 'help': return askHelp(P, A);
    case 'log': return askLog(P, A);
    case 'chat': return askChat(P, A);
    case 'summary': return askSummary(R, A);
    case 'side': return askSide(A);
    case 'stash': return askStash(A);
    case 'age': return askAge(A);
    // "já dei o creme da fralda?", "ya le di suero oral?", "já dei a sopa?": of what was asked, never of another medicine
    case 'medgiven': {
      const food = ['feed', 'breast', 'bottle', 'solid', 'bath'].includes(k);
      if (food || data && k !== 'med' && !(P.ent.med || P.ent.medOther)) return askTotal(D, k, R, A);
      if (k !== 'med' && P.ent && (P.ent.med || P.ent.medOther)) { const X = askMedOf({ ent: { med: P.ent.med || P.ent.medOther } }, 'med'); A.med = X; A.interp = null; return X.none ? askMedNone(X, A) : askMedGiven(askCtx(X.ok), A, { ...R, kind: 'med' }); }
      return askMedGiven(askCtx(M && M.ok), A, R);
    }
    case 'why': return askWhy(P, A);
    default: return askClarify(P, A);
  }
}
// "Não há nenhum registo de «Aerius»": then what there is, and a name to tap when it looks like a misspelling.
function askMedNone(M, A) {
  const names = askMedNames(), near = (M.m.near || []).slice(0, 3); A.empty = true; A.interp = null; A.why = 'Procurei o nome do medicamento nos registos e nas Definições.';
  if (near.length) { A.intent = 'clarify'; A.lead = tx('Não há nenhum registo de «{a}». Querias dizer outro medicamento?', { a: M.q }); A.ask = near.map(n => ({ label: n, raw: true, over: { med: n } })); A.other = true; return A; }
  A.lead = tx('Não há nenhum registo de «{a}».', { a: M.q });
  A.ctx.push(names.length ? tx('Medicamentos nos registos: {a}.', { a: names.join(', ') }) : 'Ainda não há medicação registada.');
  return A;
}
// One dose in words: day (when it is not today), hour, name and dose. A dose that was not written down is said so.
const askDoseLine = (d, name) => `${day0(d.ts) === day0(Date.now()) ? '' : dmy(d.ts) + ' '}${hm(d.ts)} · ${name ? d.name + ': ' : ''}${d.dose}`;
const askEmpty = (A, k, text) => { const W = k === 'temp' && typeof msPendTemps === 'function' ? msPendTemps() : []; if (W.length) { A.lead = 'Ainda não há uma medição que se possa usar.'; A.ctx.push(msCount(W.length) + ' ' + msLine(W[0]) + '.'); A.empty = true; return A; } A.lead = text || 'Ainda não há registos disto.'; A.ctx.push('Quando registares, a resposta aparece aqui.'); if (ASK_LOGK[k] && !VIEWER()) A.act = { a: 'q', v: ASK_LOGK[k], label: 'Registar agora' }; A.empty = true; return A; };
const askDayChart = (D, k, metric) => adDays(D, k, 7, { today: true, metric }).map(d => ({ d0: d.d0, v: d.v, today: d.today }));

const ASK_LASTT = { feed: 'Última refeição', breast: 'Último peito', bottle: 'Último biberão', solid: 'Últimos sólidos', nappy: 'Última fralda', wet: 'Último xixi', dirty: 'Último cocó', sleep: 'Último sono', nap: 'Última sesta', night: 'Último sono da noite', temp: 'Última temperatura', med: 'Última toma', pump: 'Última extração', tummy: 'Último período de bruços', bath: 'Último banho', note: 'Última nota' };
function askLast(D, k, A, R) {
  if (k === 'vax' || k === 'appt') return askNext(D, k, A);
  if (k === 'weight' || k === 'height') return askGrowth(D, k, A);
  // with a period in the question, the last one of that period
  const rg = R && R.ranges[0], L = rg ? adLast(D, k, false, rg[0], rg[1]) : adLast(D, k);
  if (!L && rg) {
    const any = adLast(D, k); askEmpty(A, k, 'Sem registos neste período.'); A.ctx = [];
    if (any) A.ctx.push(tx(any.ts < rg[0] ? 'O último antes disso: {a} às {b}.' : 'O mais recente de todos: {a} às {b}.', { a: dmy(any.ts), b: hm(any.ts) }));
    return A;
  }
  if (!L) return askEmpty(A, k);
  if (k === 'med') return askLastMed(L, A, rg);
  const ago = Date.now() - L.ts, when = day0(L.ts) === day0(Date.now()) ? '' : day0(L.ts) === addDays(day0(Date.now()), -1) ? 'ontem' : dmy(L.ts).slice(0, 5);
  A.lead = ASK_LASTT[k] || 'Último registo';
  if (L.running) { A.big = `a decorrer há ${dur(ago)}`; A.ctx.push(`Começou às ${hm(L.ts)}.`); }
  else { A.big = `há ${dur(ago)}`; A.ctx.push(askPick(when ? ['Às {a}, {b}.', 'Foi às {a}, {b}.'] : ['Às {a}.', 'Foi às {a}.'], A.seed).replace('{a}', hm(L.ts)).replace('{b}', when)); }
  const [d1, d2] = describe(L.r); A.ctx.push(d1); if (d2) A.ctx.push(d2);
  if (k === 'temp' && rg) { const t = adTotals(D, k, rg[0], rg[1]); if (t.n > 1) A.ctx.push(`A mais alta: ${dc(t.max, 1)}${UM} °C, ${dmy(t.maxAt)} às ${hm(t.maxAt)}.`); }
  // the usual gap, when there is one
  const g = adGaps(D, k, Date.now() - 3 * DAY, Date.now());
  if (!askCalm && !L.running && g.n >= 4 && ['feed', 'breast', 'bottle', 'nappy', 'wet', 'dirty'].includes(k)) A.ctx.push(`O intervalo habitual nos últimos 3 dias é de ${dur(g.median)}.`);
  A.why = g.n >= 4 ? 'O intervalo habitual é a mediana dos intervalos entre registos dos últimos 3 dias.' : 'É o registo mais recente deste tipo.';
  A.sugg = askSugg(k, 'last');
  if (ASK_LOGK[k] && !VIEWER()) A.act = { a: 'q', v: ASK_LOGK[k], label: 'Registar agora' };
  return A;
}

// The last dose: name, how long ago, day and hour, and the dose as it was written.
function askLastMed(L, A, rg) {
  const d = medDoses(L.ts, L.ts + 1).find(x => x.r.id === L.r.id) || medDoses(L.ts, L.ts + 1)[0], ago = Date.now() - L.ts, when = day0(L.ts) === day0(Date.now()) ? tr('hoje') : L.ts > Date.now() || day0(L.ts) !== pdDayAdd(Date.now(), -1) ? dmy(L.ts) : tr('ontem');
  A.lead = tx('Última toma: {a}', { a: tr(d.name) }); A.leadT = true; A.big = ago >= 0 ? `há ${dur(ago)}` : hm(L.ts);
  A.ctx.push(tx('Às {a}, {b}.', { a: hm(L.ts), b: when })); A.ctx.push(tx('Dose: {a}', { a: d.dose })); if (d.note) A.ctx.push(d.note);
  if (L.r.by) A.ctx.push(tx('Registada por {a}.', { a: tr(who(L.r.by)) }));
  if (A.med && A.med.miss.length) A.ctx.push(tx('Não há nenhum registo de «{a}».', { a: A.med.miss.join(', ') }));
  A.why = 'É o registo mais recente deste tipo.'; A.sugg = askSugg('med', 'last'); if (!VIEWER()) A.act = { a: 'q', v: 'med', label: 'Registar agora' };
  return A;
}
// The doses of a period: how many, of which medicine, and every one of them with its dose and hour.
function askTotalMed(R, A, range, lab) {
  const M = A.med, ds = medDoses(range[0], range[1]).filter(d => !M || M.ok(d.r)), G = medGroups(ds);
  A.lead = `${ASK_KIND.med} · ${lab}`; A.big = String(ds.length); A.lines = [];
  if (M) A.ctx.push(M.label + '.');
  if (!ds.length) A.ctx.push('Sem registos neste período.');
  else if (!M || G.length > 1) A.ctx.push(G.map(g => `${g.name}${LANG === 'fr' ? ' : ' : ': '}${g.a.length}`).join(' · ') + '.');
  if (M && M.miss.length) A.ctx.push(tx('Não há nenhum registo de «{a}».', { a: M.miss.join(', ') }));
  for (const d of [...ds].reverse()) A.lines.push(['med', askDoseLine(d, G.length > 1)]);
  A.why = 'São as tomas registadas neste período, da mais recente para a mais antiga.'; A.sugg = askSugg('med', 'total', R.periods[0] && R.periods[0].p); if (!VIEWER()) A.act = { a: 'q', v: 'med', label: 'Registar agora' };
  return A;
}

function askTotal(D, k, R, A) {
  const range = R.ranges[0] || [day0(Date.now()), Date.now()], per = R.periods[0] || { p: 'today' };
  if (k === 'weight' || k === 'height') return askGrowth(D, k, A);
  if (k === 'vax' || k === 'appt') return askNext(D, k, A);
  if (k === 'med') return askTotalMed(R, A, range, askPeriodLabel(per));
  if (D.first == null || range[1] <= D.first) return askEmpty(A, k, 'Ainda não há registos neste período.');
  const metric = adMetric(k), lab = askPeriodLabel(per);
  // no record of any kind in the period: it is not a zero
  if (!(metric === 'ms' ? pdHas : pdBegan)(D, range[0], range[1])) return askEmpty(A, k, 'Ainda não há registos neste período.');
  const t = adTotals(D, k, range[0], range[1]);
  if (metric === 'ms') { A.big = dur(t.ms); A.lead = `${ASK_KIND[k]} · ${lab}`; A.ctx.push(t.n ? `Em ${t.n} ${askNoun(k, t.n)}${t.running ? ', um ainda a decorrer' : ''}.` : 'Sem registos neste período.'); const lg = adLongest(D, k, range[0], range[1]); if (lg && t.n > 1) A.ctx.push(`O mais longo seguido: ${dur(lg.ms)}, das ${hm(lg.from)} às ${hm(lg.to)}.`); if (k === 'sleep') { const sp = adSleepSplit(D, range[0], range[1]); if (sp.day && sp.night) A.ctx.push(`De noite: ${dur(sp.night)}. De dia: ${dur(sp.day)}.`); } }
  else if (metric === 'ml') { A.big = `${mlN(t.ml || 0)} ml`; A.lead = `${ASK_KIND[k]} · ${lab}`; A.ctx.push(t.n ? `Em ${t.n} ${askNoun(k, t.n)}.` : 'Sem registos neste período.'); }
  else {
    A.big = String(t.n); A.lead = `${ASK_KIND[k]} · ${lab}`;
    if (k === 'feed' && t.n) { if (t.breast) A.ctx.push(tx('Peito: {n} vezes ({m} min).', { n: t.breast, m: t.min })); if (t.bottle) A.ctx.push(`Biberões: ${t.bottle} (${mlN(t.ml || 0)} ml).`); if (t.solid) A.ctx.push(`Sólidos: ${t.solid}.`); }
    if (k === 'nappy' && t.n) A.ctx.push([t.wet && `Com xixi: ${t.wet}.`, t.dirty && `Com cocó: ${t.dirty}.`].filter(Boolean).join(' '));
    if (k === 'breast' && t.n) A.ctx.push([t.lm && `Esquerda: ${t.lm} min.`, t.rm && `Direita: ${t.rm} min.`].filter(Boolean).join(' '));
    if (k === 'temp' && t.n) { A.ctx.push(`A mais alta: ${dc(t.max, 1)}${UM} °C, ${dmy(t.maxAt)} às ${hm(t.maxAt)}.`); A.ctx.push(t.fever ? tx(t.feverDays === 1 ? '38 °C ou mais em {n} dia.' : '38 °C ou mais em {n} dias.', { n: t.feverDays }) : 'Nenhuma de 38 °C ou mais.'); }
  }
  // same time yesterday, for today; the 7-day average for longer periods
  if (per.p === 'today') {
    const y0 = pdDayAdd(Date.now(), -1), yt = new Date(y0).setHours(new Date().getHours(), new Date().getMinutes(), new Date().getSeconds()), yv = adValue(D, k, y0, yt, metric);
    if (!askCalm && D.first != null && D.first < yt && pdHas(D, y0, pdDayAdd(y0, 1))) A.ctx.push(`Ontem a esta hora: ${askVal(k, yv, metric)}.`);
  } else if (askCalm) { /* only what was asked */ } else if (['yday', 'd2'].includes(per.p)) { const av = adAvgPerDay(D, k, 7, { metric }); if (av.avg != null) { A.ctx.push(`A média dos últimos 7 dias é ${askVal(k, av.avg, metric)} por dia.`); A.ctx.push(askDays(av.n)); } }
  else if (k !== 'temp' && range[1] - range[0] > 1.5 * DAY && !['lastH', 'night', 'dawn', 'morning', 'afternoon', 'birth'].includes(per.p)) { const av = adAvgOf(adDaysOf(D, k, range[0], range[1] - 1, metric), 1); if (av.avg != null) A.ctx.push(tx('Média por dia: {a}. {b}', { a: askVal(k, av.avg, metric), b: askDays(av.n) })); }
  if (!['30d', 'lastmonth', 'mon', 'lastyear', 'year', 'span', 'date', 'wd', 'agoD'].includes(per.p)) { A.chart = askDayChart(D, k, metric); A.metric = metric; }
  A.why = 'Somei os registos deste período. Um sono que passa a meia-noite conta só a parte dentro do período.';
  A.sugg = askSugg(k, 'total', per.p);
  if (ASK_LOGK[k] && !VIEWER()) A.act = { a: 'q', v: ASK_LOGK[k], label: 'Registar agora' };
  return A;
}

// How many days an average comes from: always said.
const askDays = n => tx(n === 1 ? 'Conta de {n} dia completo com registos.' : 'Conta de {n} dias completos com registos.', { n });
function askTrend(D, k, A, R) {
  if (['weight', 'height'].includes(k)) return askGrowth(D, k, A); if (['vax', 'appt'].includes(k)) return askNext(D, k, A);
  const metric = adMetric(k), rg = R && R.ranges[0], pp = R && R.periods[0];
  // "em média, no último mês": the average of that period
  if (rg && pp.p !== '7d' && pp.p !== 'lastH' && pdCount(day0(rg[0]), day0(rg[1] - 1)) >= 1 && rg[0] > 0) {
    const a = adAvgOf(adDaysOf(D, k, rg[0], rg[1] - 1, metric), 1); if (a.avg == null) return askEmpty(A, k, 'Ainda não há registos neste período.');
    A.big = askVal(k, a.avg, metric); A.lead = `${ASK_KIND[k]} · média por dia, ${askPeriodLabel(pp)}`; A.ctx.push(askDays(a.n)); A.ctx.push('O dia de hoje e os dias sem registos não entram nas médias.');
    A.why = 'O dia de hoje e os dias sem registos não entram nas médias.'; A.sugg = askSugg(k, 'trend'); return A;
  }
  const tr0 = adTrend(D, k, { metric }), av = adAvgPerDay(D, k, 7, { metric, min: 1 });
  if (av.avg == null) return askEmpty(A, k, 'Ainda há poucos dias com registos para ver uma tendência.');
  A.big = askVal(k, av.avg, metric); A.lead = `${ASK_KIND[k]} · média por dia, últimos 7 dias`;
  A.interp = { kind: k, period: { p: '7d' } }; A.ctx.push(askDays(av.n));
  if (tr0.ok) {
    A.ctx.push(`Nos últimos 3 dias: ${askVal(k, tr0.recent, metric)} por dia.`);
    A.ctx.push(tr0.dir === 'up' ? `Um pouco mais do que nos 4 dias anteriores (${askVal(k, tr0.before, metric)}).` : tr0.dir === 'down' ? `Um pouco menos do que nos 4 dias anteriores (${askVal(k, tr0.before, metric)}).` : `Mais ou menos o mesmo que nos 4 dias anteriores (${askVal(k, tr0.before, metric)}).`);
    A.trend = tr0.dir;
  } else A.ctx.push('Ainda não há dias suficientes para comparar com a semana anterior.');
  A.chart = askDayChart(D, k, metric); A.metric = metric;
  A.why = 'Comparo a média dos últimos 3 dias completos com a dos 4 dias antes. Diferenças de menos de 10% contam como iguais.';
  A.sugg = askSugg(k, 'trend');
  return A;
}

function askCompare(D, k, R, A) {
  const metric = adMetric(k);
  let a = R.ranges[0], b = R.ranges[1], pa = R.periods[0], pb = R.periods[1];
  if (!a) { a = nluRange({ p: 'today' }, Date.now()); pa = { p: 'today' }; }
  if (!b) { b = nluRange({ p: pa.p === 'week' ? 'lastweek' : 'yday' }, Date.now()); pb = { p: pa.p === 'week' ? 'lastweek' : 'yday' }; }
  const c = adCompare(D, k, a, b, metric);
  if (!c.ok) return askEmpty(A, k, 'Num destes períodos ainda não havia registos.');
  A.lead = `${ASK_KIND[k]} · ${askPeriodLabel(pa)} · ${askPeriodLabel(pb)}`;
  A.big = `${askVal(k, c.va, metric)} · ${askVal(k, c.vb, metric)}`;
  const diff = c.va - c.vb;
  A.ctx.push(Math.abs(diff) < (metric === 'ms' ? 15 * MIN : metric === 'ml' ? 10 : 1) ? 'Praticamente igual.' : diff > 0 ? `O primeiro tem mais ${askVal(k, Math.abs(diff), metric)}.` : `O primeiro tem menos ${askVal(k, Math.abs(diff), metric)}.`);
  if (c.partialA) A.ctx.push('O período mais recente ainda não acabou.');
  A.chart = askDayChart(D, k, metric); A.metric = metric;
  A.why = 'Comparo os totais dos dois períodos. Se um deles ainda está a decorrer, conta até agora.';
  A.sugg = askSugg(k, 'compare');
  A.interp = { kind: k, period: pa, period2: pb, range: a };
  return A;
}

function askNext(D, k, A) {
  if (k === 'vax' || k === 'appt') {
    const it = adNextAppt(D, k);
    if (!it) { A.lead = D.dob == null ? 'Define a data de nascimento para ver as datas previstas.' : k === 'vax' ? 'Não há vacinas previstas.' : 'Não há consultas marcadas.'; A.empty = true; A.act = { a: 'setdob', label: 'Abrir o perfil do bebé' }; if (D.dob != null) A.act = null; return A; }
    A.lead = k === 'vax' ? 'Próxima vacina' : 'Próxima consulta'; A.big = dmy(it.due).slice(0, 5); A.ctx.push(tr(String(it.r.title || '')).split(':').slice(-1)[0].trim()); A.ctx.push(it.set ? `Marcada para ${dmy(it.due)}.` : 'Data prevista pela idade: confirma a marcação.');
    A.title = A.lead; A.why = it.set ? 'É a data que ficou marcada.' : 'A data prevista vem da idade do bebé e do calendário do país escolhido.'; A.sugg = ['Quando foi a última vacina?', 'Que idade tem?']; return A;
  }
  if (k === 'med') {
    const M = A.med, m = adNextMeds(D).filter(x => !M || nluMedIs(x.m.name, M.m));
    if (!m.length && M) { const L = adLast(D, 'med'); if (L) askLastMed(L, A); A.ctx.unshift(tx('{a} não tem horário definido em Lembretes e medicação.', { a: M.label })); A.act = { a: 'openmore', v: 'remind', label: 'Abrir lembretes' }; return A; }
    if (!m.length) { A.lead = 'Não há medicação configurada.'; A.empty = true; A.act = { a: 'openmore', v: 'remind', label: 'Abrir lembretes' }; return A; }
    const x = m[0]; A.lead = `${x.m.name}: próxima toma`; A.big = (day0(x.due) === day0(Date.now()) ? '' : day0(x.due) === pdDayAdd(Date.now(), 1) ? tr('amanhã') + ' ' : dmy(x.due) + ' ') + hm(x.due); A.ctx.push(x.given ? `Já foi dada hoje às ${hm(x.last.ts)}.` : x.isDue ? 'Está na hora.' : 'Ainda não foi dada hoje.');
    A.why = 'Vem do horário definido em Lembretes e medicação e da última toma registada.'; A.act = { a: 'openmore', v: 'remind', label: 'Abrir lembretes' }; A.sugg = ['Já dei a vitamina hoje?', 'Quando foi a última toma?']; return A;
  }
  const fk = ['breast', 'bottle'].includes(k) ? k : 'feed';
  if (['sleep', 'nap', 'night'].includes(k)) {
    // the baby's own bedtime and sleep, from the last 7 days
    const pt = adPatterns(D);
    if (!pt.bedtime) return askEmpty(A, 'sleep', 'Ainda não há noites suficientes para saber a hora habitual de deitar.');
    const m = Math.round(pt.bedtime) % 1440; A.lead = 'Hora habitual de deitar'; A.big = `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;
    if (pt.sleepDay) A.ctx.push(`Dorme em média ${dur(pt.sleepDay)} por dia.`);
    A.ctx.push('Vem das últimas noites deste bebé. Sinais de sono, como bocejar ou esfregar os olhos, contam mais do que o relógio.');
    A.interp = { kind: 'sleep', period: { p: '7d' } }; A.why = 'É a mediana da hora em que começou o primeiro sono longo da noite, nos últimos 7 dias.'; A.sugg = ['Quanto dormiu hoje?', 'Está a dormir mais?']; return A;
  }
  if (k && !['feed', 'breast', 'bottle', 'solid'].includes(k)) { const L = adLast(D, k); return L ? askLast(D, k, A) : askEmpty(A, k); }
  const nf = adNextFeed(D, fk);
  if (!nf) return askEmpty(A, 'feed', 'Ainda não há refeições registadas.');
  if (!nf.at) { A.lead = 'Ainda não consigo estimar a próxima refeição.'; A.ctx.push('Preciso de pelo menos 5 refeições nas últimas 48 horas.'); A.empty = true; A.sugg = ['Quando foi a última refeição?']; return A; }
  A.lead = nf.late ? 'Pode estar na hora de comer' : 'Próxima refeição por volta das'; A.big = hm(nf.at);
  A.ctx.push(askCalm ? tx('A última começou às {a}.', { a: hm(nf.last.ts) }) : `O intervalo habitual nas últimas 48 horas é de ${dur(nf.gap)}. A última começou às ${hm(nf.last.ts)}.`);
  A.ctx.push('É uma estimativa: o melhor sinal é o próprio bebé.');
  A.why = 'Somo à última refeição a mediana dos intervalos das últimas 48 horas, contados de início a início.';
  A.sugg = ['Qual é o próximo lado?', 'Quantas refeições hoje?']; A.interp = { kind: fk, period: { p: 'lastH', n: 48 } };
  return A;
}

// Ranges by age that the guide also uses (general references, never a diagnosis).
function askRef(k, age) {
  if (age == null) return null;
  if (k === 'sleep') return age < 122 ? [14 * H, 17 * H, 'A OMS indica 14 a 17 horas por dia nesta idade, sestas incluídas.'] : age < 365 ? [12 * H, 16 * H, 'A OMS indica 12 a 16 horas por dia nesta idade, sestas incluídas.'] : age < 1096 ? [11 * H, 14 * H, 'A OMS indica 11 a 14 horas por dia nesta idade, sestas incluídas.'] : null;
  if ((k === 'feed' || k === 'breast') && age < 42) return [8, 12, 'Nas primeiras semanas é habitual 8 a 12 refeições em 24 horas.'];
  if (k === 'wet' && age >= 5) return [6, 99, 'A partir do 5.º dia, pelo menos 6 fraldas molhadas em 24 horas.'];
  if (k === 'dirty' && age < 42) return [2, 99, 'Nas primeiras 6 semanas, os bebés amamentados costumam fazer cocó pelo menos 2 a 3 vezes por dia. Com leite de fórmula pode ser menos.'];
  return null;
}
function askNormal(D, k, R, P, A) {
  const age = ageDays(), metric = adMetric(k), ref = askRef(k === 'nappy' ? 'wet' : k, age);
  const av = adAvgPerDay(D, k === 'nappy' ? 'wet' : k, 3, { metric, min: 1 });
  // colour of stools: the guide answers
  if (P.ent && P.ent.color) return askGuide(P, A);
  if (!ref && av.avg == null) return askGuide(P, A);
  A.lead = `${ASK_KIND[k === 'nappy' ? 'wet' : k]} · média por dia, últimos 3 dias`;
  if (av.avg == null) { A.lead = 'Ainda não há registos suficientes para comparar.'; A.empty = true; }
  else A.big = askVal(k, av.avg, metric);
  if (ref && av.avg != null) A.ctx.push(av.avg >= ref[0] && av.avg <= ref[1] ? 'Está dentro do que é habitual nesta idade.' : av.avg < ref[0] ? 'Está abaixo do que é habitual nesta idade. A app só conta o que foi registado: se faltar algum registo, o número real é maior. Se o bebé estiver bem-disposto, falar nisto na próxima consulta chega; se estiver sonolento ou com poucas fraldas molhadas, fala hoje com o médico ou o SNS 24.' : 'Está acima do intervalo habitual, o que costuma não ser motivo de preocupação se o bebé estiver bem.');
  if (ref) A.ctx.push(ref[2]);
  const pt = adPatterns(D);
  if (!askCalm && k === 'sleep' && pt.sleepDay) A.ctx.push(`A média dos últimos 7 dias deste bebé: ${dur(pt.sleepDay)} por dia.`);
  if (!askCalm && ['feed', 'breast', 'bottle'].includes(k) && pt.feedGap) A.ctx.push(`O intervalo habitual deste bebé: ${dur(pt.feedGap)}.`);
  A.why = ref ? 'Comparo a média dos últimos 3 dias com a referência para a idade e com os últimos 7 dias do próprio bebé.' : 'Comparo com os últimos 7 dias do próprio bebé.';
  A.ctx.push('Orientação geral. Não substitui o médico.');
  A.sugg = askSugg(k, 'normal'); A.chart = askDayChart(D, k === 'nappy' ? 'wet' : k, metric); A.metric = metric;
  return A;
}

function askGrowth(D, k, A) {
  const L = adLast(D, k);
  A.interp = { kind: k, period: { p: 'birth' } }; const pend = (typeof msPending === 'function' ? msPending() : []).filter(x => (MS_OF[x.key] || x.key) === (k === 'weight' ? 'kg' : 'cm')); if (pend.length) A.ctx.push(msCount(pend.length) + ' ' + msLine(pend[0]) + '.');
  if (!L) { const bw = typeof msGood === 'function' ? msBw() : +S().bw || 0; if (k === 'weight' && bw) { A.lead = 'Peso ao nascer'; A.big = `${dc(bw)}${UM} kg`; A.ctx.push('Ainda não há pesagens registadas depois do nascimento.'); return A; } return askEmpty(A, 'note', pend.length ? 'Ainda não há uma medição que se possa usar.' : 'Ainda não há pesagens registadas.'); }
  const v = k === 'weight' ? L.r.kg : L.r.cm, dob = D.dob;
  A.lead = k === 'weight' ? `Último peso, ${dmy(L.ts)}` : `Última medida, ${dmy(L.ts)}`; A.big = k === 'weight' ? `${dc(v)}${UM} kg` : `${dc(v)}${UM} cm`;
  if (!askCalm && dob != null) { const b = band(k === 'weight' ? 'kg' : 'cm', (L.ts - dob) / DAY / 30.4375, v); A.ctx.push(b ? `Está ${b} das curvas da OMS para ${whoSex()}.` : tr(growthWhere(k === 'weight' ? 'kg' : 'cm', { m: (L.ts - dob) / DAY / 30.4375, v })).replace(/^./, c => c.toUpperCase()) + '.'); }
  if (k === 'weight') {
    const pts = D.recs('weight').filter(r => r.ts < L.ts - 6 * DAY);
    if (!askCalm && pts.length) { const p = pts[0], g = Math.round((L.r.kg - p.kg) * 1000 / ((L.ts - p.ts) / DAY) * 7); A.ctx.push(`Ganho desde ${dmy(p.ts).slice(0, 5)}: ${g}${UM} g por semana.`); }
    const bw = typeof msGood === 'function' ? msBw() : +S().bw || 0; if (bw > 0) A.ctx.push(`Peso ao nascer: ${dc(bw)}${UM} kg.`);
  }
  A.why = 'As curvas são as da OMS. Um ponto isolado diz pouco: o que conta é o andamento ao longo das semanas.';
  A.sugg = ['Quanto mede?', 'Quando é a próxima consulta?']; A.act = { a: 'tab', v: 'health', label: 'Ver o crescimento' };
  return A;
}

function askGuide(P, A) {
  const res = kbSearch(P.raw || P.n || '', ageDays());
  if (!res.length) { A.lead = 'Não encontrei isto no guia.'; A.ctx.push('Experimenta outras palavras, ou junta a pergunta à lista para a consulta.'); A.act = { a: 'askadd', label: 'Juntar às perguntas para a consulta' }; A.empty = true; A.sugg = ['O que fazer com as cólicas?', 'Quantas fraldas molhadas são normais?']; return A; }
  const e = res[0];
  A.guide = e; A.lead = e.t; A.src = e.src; A.urgent = !!e.urgent;
  // a warning sign in the question or an urgent topic: the first sentence is who to contact
  if (e.urgent || KB_ALARM.test(kbNorm(P.raw || P.n || ''))) A.first = 'Se o bebé parecer doente, liga 112 ou contacta o SNS 24.';
  A.related = res.slice(1, 3).map(x => ({ id: x.id, t: x.t }));
  A.why = 'Vem do guia guardado no telemóvel, com a fonte indicada no fim.';
  A.sugg = res.slice(1, 3).map(x => x.t);
  return A;
}

// what was told together with the danger sign ("cocó com sangue") is offered to be logged too: the advice never eats a record
function askAlarmLog(P, A) {
  if (P.q || !P.raw || VIEWER() || typeof lgPlanOnce !== 'function' || lgIsQuestion(P.raw)) return A;
  // the advice is never kept waiting for the rules of spoken Portuguese (falado.js); the confirmation reads the sentence with them
  const wait = typeof falaWarm === 'function' && !falaWarm.done && /^pt/.test(LANG), t = askWhole(P); let rs; if (wait) ptFala.off = true; try { rs = askPendOf(t); } finally { if (wait) ptFala.off = false; }
  if (wait) A.late = t; // (read again with those rules once the notice is on the screen: askLate)
  askPendSet(A, t, rs); return A;
}
// T-105n: what the sentence tells besides the alarm is seen in the advice itself, exactly as the confirmation will show it
const askWhole = P => { const f = askState.full || ''; return f.startsWith(P.raw) ? f : P.raw; }; // (the assistant reads 300 letters; the records are in all of them)
function askPendOf(t) {
  const C = lgCtx, D = lgDraft;
  try { lgBegin(t, false); lgCtx.text = t.slice(0, 6000); lgDraft = lgPlan(lgCtx.text).recs; if (typeof mdDeny === 'function') mdDeny();
    return lgDraft.filter(r => !r._unk).map(r => { const at = r._upd ? r.end : r.ts, d = lgDayLabel(at); return [r.k, lgLine(r) + (d === 'Hoje' ? '' : ' · ' + tr(d)), r.k === 'note' || r.k === 'sym' ? r.text || '' : '']; });
  } finally { lgCtx = C; lgDraft = D; }
}
function askPendSet(A, t, rs) { if (rs.length) { A.pend = rs; A.logText = t; A.act = { a: 'asklog', label: 'Ver e confirmar' }; } else { A.pend = null; if (A.act && A.act.a === 'asklog') A.act = null; } }
const askPendLine = ([, l, own]) => { const i = own ? l.indexOf(own) : -1; return i < 0 ? esc(l) : esc(l.slice(0, i)) + `<span data-notr>${esc(own)}</span>` + esc(l.slice(i + own.length)); }; // (the person's own words stay as they were said)
const askPendHtml = A => A.pend ? `<div class="card askpend" style="margin-top:.5rem;padding:.6rem .8rem"><b>Queres registar isto?</b><ul class="asklines">${A.pend.map(l => `<li style="--c:${colOf(l[0])}" data-t>${askPendLine(l)}</li>`).join('')}</ul><button class="btn pri wide" style="margin-top:.4rem" data-a="askact">${esc(A.act.label)}</button></div>` : '';
function askPendKeep(A) { const p = (askState.pend || []).filter(x => x.t !== A.logText && x.t !== A.late); if (A.pend && document.body.classList.contains('open')) p.push({ t: A.logText, n: A.pend.length }); askState.pend = p; }
function askLate(A) {
  if (askState.A !== A || !askTarget()) return; A.lida = true;
  askPendSet(A, A.late, askPendOf(A.late)); askPendKeep(A);
  const at = askTarget().querySelector('.askpend'), al = askTarget().querySelector('.askans.alarm > .alert'), h = askPendHtml(A); if (at) at.remove(); if (al && h) { al.insertAdjacentHTML('afterend', h); trDom(al.nextElementSibling); } askPin();
}
// What is to be logged stays in sight just above the box, whatever the size of the letters or of the screen (.pin). Never over the button that
// calls the emergency number: with no room for both, the card stays in its place, under the notice.
function askPin() {
  const c = document.querySelector('#sheet .askans.alarm > .askpend'), al = c && c.parentNode.querySelector('.alert'), tel = al && al.querySelector('a[href^="tel:"]'), bar = document.querySelector('#sheet .askin'); if (!tel || !bar) return;
  const R = e => e.getBoundingClientRect(), below = c.offsetHeight + bar.offsetHeight + parseFloat(getComputedStyle(document.getElementById('sheet')).paddingBottom) + 23, fits = () => R(tel).bottom - R(al).top + below <= innerHeight * .92;
  c.style.setProperty('--bar', bar.offsetHeight + 'px'); al.classList.remove('tight'); let ok = fits(); if (!ok) { al.classList.add('tight'); ok = fits(); } c.classList.toggle('pin', ok); // (tight: the buttons to call come right after the first sentence)
}
addEventListener('resize', () => askPin());
// The advice, or the confirmation opened from it, was closed with nothing saved: it is said, and the sentence goes back to the box
function askLost(said) {
  if (!document.body.classList.contains('open')) return; const p = askState.pend || [], k = lgCtx && lgCtx.help ? lgDraft.filter(r => !r._unk).length : 0;
  if (k) p.push({ t: lgCtx.help, n: k }); if (lgCtx) lgCtx.help = null; askState.pend = []; if (!p.length) return;
  const el = $('#lgin'), n = p.reduce((a, x) => a + x.n, 0), back = !!el && !el.value.trim(); if (back) el.value = p.map(x => x.t).join('. ');
  if (said) return; // (the dose that was not saved has already been named: rede.js)
  toast(tx(n === 1 ? 'Ficou 1 registo por guardar.' : 'Ficaram {n} registos por guardar.', { n }) + (back ? ' ' + tr('A frase está na caixa de escrever.') : '')); clearTimeout(toastT); toastT = setTimeout(toastOff, 7000);
}
// what was told, not asked, can be logged from the notice; in a long talk always, because the rest of it was told too
function askLogIt(P, A) { if ((!P.q || P.danger.how.talk) && !VIEWER() && typeof lgSubmit === 'function') A.act = { a: 'toxlog', label: 'Registar o que aconteceu' }; }
// the sentence itself says that the baby is unconscious, has a seizure or breathes badly
const askGrave = t => NLU_SEVERE.test(nluFlat(t)) || typeof hurtFind === 'function' && !!(hurtFind(t) || {}).grave || /\bpassed out\b/i.test(t);
function askAlarm(P, A) {
  // safety first: the first sentence is who to call
  const c = EM();
  if (P.ent && P.ent.severe) {
    // danger to life: one sentence, one big button. Anything else comes after, smaller, and only if it applies.
    A.alarm = true; A.severe = true; A.lead = `Liga já para o ${c.e}`; A.callNum = c.e;
    if (P.ent.kinds && P.ent.kinds.includes('temp')) A.ctx.push('Com menos de 3 meses, 38,0 °C ou mais precisa sempre de avaliação médica rápida.');
    A.why = 'Quando a pergunta fala de um sinal de risco de vida, a resposta é só o número de emergência.';
    // by the country and not by the language: the poison centre, after the emergency number. Only in the countries whose
    // number was read on an official page (docs/relatorios/f-antivenenos.md); the others keep the emergency number alone
    if (c.tox && typeof toxSaid === 'function' && toxSaid(P.raw || P.n || '')) { A.tox = c.tox; if (!askGrave(P.raw || P.n || '')) A.lead = `Se o bebé estiver inconsciente, com convulsões ou a respirar mal, liga já para o ${c.e}.`; }
    if (P.danger) askLogIt(P, A);
    A.sugg = []; return P.danger ? A : askAlarmLog(P, A); // (a danger said has its own button, askLogIt)
  }
  A.alarm = true; A.lead = `Se o bebé parecer doente ou for uma emergência, liga já para o ${c.e}.`;
  if (c.health) A.ctx.push(tx('Aconselhamento: {a}.', { a: c.health[0] + (c.health[0] === c.health[1] ? '' : ' (' + c.health[1] + ')') }));
  A.ctx.push('Com menos de 3 meses, 38,0 °C ou mais precisa sempre de avaliação médica rápida.');
  const res = kbSearch(P.raw || P.n || '', ageDays()).filter(e => e.urgent || /febre|urgente|respir|queda/.test(e.id));
  A.related = (res.length ? res : [kbGet('urgente')].filter(Boolean)).slice(0, 2).map(x => ({ id: x.id, t: x.t }));
  A.why = 'Quando a pergunta fala de um sinal de alarme, a resposta começa sempre pelo contacto de emergência.';
  A.sugg = ['Quando procurar ajuda urgente?', 'O que dizer ao telefone?'];
  if (P.danger) { askLogIt(P, A); A.sugg = []; }
  return P.danger ? A : askAlarmLog(P, A);
}

const ASK_HELP = {
  share: ['Para usar a app em dois telemóveis', 'Em Mais › Família e partilha, liga a sincronização e mostra o código ou o QR no outro telemóvel. Os registos passam a aparecer nos dois.', 'family'],
  carer: ['Para mudar quem regista', 'Em Mais › Este telemóvel, escolhe quem regista neste telemóvel.', 'phone'],
  export: ['Para levar um resumo ao médico', 'No Diário, separador Gráficos, toca em «PDF para o pediatra». Também podes exportar os dados em Mais › Dados e privacidade.', null],
  delete: ['Para corrigir ou apagar um registo', 'Toca no registo na lista para corrigir. Desliza-o para a esquerda para apagar. Logo a seguir a guardar, o aviso em baixo também tem «Anular».', null],
  install: ['Para instalar a app', 'No Android, abre o menu do Chrome e escolhe «Instalar app». No iPhone, no Safari, toca em Partilhar e depois em «Adicionar ao ecrã principal».', null],
  remind: ['Para os lembretes', 'Em Mais › Lembretes e medicação, escolhe a medicação, a hora e o intervalo entre refeições, e ativa as notificações.', 'remind'],
  theme: ['Para o modo noturno e o tamanho do texto', 'Em Mais › Este telemóvel, escolhe o modo noturno (automático, dia ou noite) e o tamanho do texto.', 'phone'],
  lang: ['Para a língua e as unidades', 'Em Mais › Língua, país e unidades, escolhe a língua, o país e se queres ml ou onças.', 'lang'],
  backup: ['Para não perder os dados', 'Em Mais › Família e partilha › Cópias de segurança. Com a sincronização ligada, a app guarda uma cópia por dia.', 'family'],
  baby: ['Para outro bebé ou para mudar os dados do bebé', 'Toca no nome do bebé no topo do ecrã para trocar de bebé ou juntar outro. A data de nascimento e o nome estão em Mais › Perfil do bebé.', 'baby'],
  viewer: ['Para os avós só verem', 'Em Mais › Família e partilha, escolhe «Convidar alguém só para ver». Quem entra assim vê os registos mas não consegue mudar nada.', 'family'],
  widget: ['Para o widget', 'Na app instalada a partir do APK, mantém o dedo no ecrã principal do telemóvel, escolhe Widgets e procura Bebé.', null],
  voice: ['Para falar com a app', 'Toca no microfone na barra de baixo e diz o que aconteceu ou o que queres saber.', null],
  privacy: ['Onde ficam os dados', 'Os registos ficam neste telemóvel. Se ligares a sincronização, são guardados também na conta da família para os outros telemóveis. Este assistente funciona só no telemóvel: as perguntas não saem daqui.', 'data']
};
function askHelp(P, A) {
  const t = ASK_HELP[P.ent && P.ent.topic] || null;
  if (!t) { A.lead = 'Posso ajudar com a app'; A.ctx.push('Pergunta, por exemplo, como partilhar com o outro telemóvel, como mudar quem regista ou como exportar o PDF para o pediatra.'); A.sugg = ['Como partilho com o outro telemóvel?', 'Como exporto o PDF?', 'Como apago um registo?']; return A; }
  A.lead = t[0]; A.ctx.push(t[1]); if (t[2]) A.act = { a: 'openmore', v: t[2], label: 'Abrir' }; if (P.ent.topic === 'export') A.act = { a: 'pdf', label: 'PDF para o pediatra' };
  A.why = 'É a ajuda da própria app.'; A.sugg = ['Como partilho com o outro telemóvel?', 'Como mudo quem regista?'].filter(x => !x.includes(t[0].split(' ').pop()));
  return A;
}
function askLog(P, A) {
  if (VIEWER()) { A.lead = 'No modo só de leitura não é possível registar.'; A.ctx.push('Podes fazer perguntas sobre os registos à vontade.'); return A; }
  A.lead = 'Queres registar isto?'; A.logText = P.raw || ''; A.act = { a: 'asklog', label: 'Ver e confirmar' }; A.ctx.push('Mostro o que percebi antes de guardar.');
  return A;
}
function askChat(P, A) {
  const c = P.ent && P.ent.chat;
  if (c === 'tired') { A.lead = askPick(['Estás a fazer um ótimo trabalho.', 'Isto é mesmo cansativo. Estás a fazer o que é preciso.'], A.seed); A.ctx.push('Se puderes, descansa quando o bebé dormir e pede ajuda a quem está perto. Se o cansaço vier com tristeza que não passa, fala com o médico de família ou o SNS 24.'); A.related = [kbGet('pais')].filter(Boolean).map(x => ({ id: x.id, t: x.t })); return A; }
  if (c === 'thanks') { A.lead = askPick(['De nada.', 'Sempre que precisares.'], A.seed); return A; }
  if (c === 'bye') { A.lead = askPick(['Até já.', 'Boa noite, e bom descanso.'], A.seed); return A; }
  if (c === 'ok') { A.lead = 'Combinado.'; return A; }
  A.lead = askPick(['Olá. Em que posso ajudar?', 'Olá. Pergunta-me o que quiseres sobre o bebé ou sobre a app.'], A.seed); A.sugg = askStarters(); return A;
}
function askSummary(R, A) {
  const per = R.periods[0] || { p: 'night' }, r = R.ranges[0] || nluRange({ p: 'night' }, Date.now()), L = periodLines(r[0], Math.min(r[1], Date.now()) + MIN);
  A.lead = `Resumo · ${askPeriodLabel(per)}`; A.interp = { kind: null, period: per, range: r };
  if (!L.length) { A.ctx.push('Sem registos neste período.'); A.empty = true; return A; }
  if (pdCount(day0(r[0]), day0(Math.min(r[1], Date.now()) - 1)) >= 1 && !['night', 'lastH', 'dawn'].includes(per.p) && r[0] > 0) L.unshift(...avgLines(pdDays(pctx(), r[0], Math.min(r[1] - 1, Date.now()))).map(t => ['note', t]));
  A.lines = L; A.why = 'É o resumo dos registos deste período.'; A.sugg = ['Quanto dormiu hoje?', 'Quantas fraldas hoje?'];
  return A;
}
function askSide(A) { const s = nextSide(), L = list('feed').find(r => r.m === 'breast' && r.end); A.lead = 'Próximo lado'; A.big = sideName(s); A.ctx.push(L ? `O último peito acabou às ${hm(L.end)}.` : 'Ainda não há registos de peito: começa pela mama que estiver mais cheia.'); A.why = 'Começa pela mama que ficou por último ou que não foi usada na vez anterior.'; if (!VIEWER()) A.act = { a: 'q', v: 'feed', label: 'Começar peito' }; return A; }
function askStash(A) { const bs = bags(); if (!bs.length) { A.lead = 'A reserva de leite está vazia.'; A.empty = true; return A; } A.lead = 'Leite na reserva'; A.big = `${sum(bs, 'ml')}${UM} ml`; A.ctx.push(bs.length === 1 ? 'Em 1 porção.' : `Em ${bs.length} porções.`); A.ctx.push(`A usar primeiro: ${dc(bs[0].ml)}${UM} ml, até ${dmy(bagEnd(bs[0])).slice(0, 5)} às ${hm(bagEnd(bs[0]))}.`); A.act = { a: 'tab', v: 'health', label: 'Ver a reserva' }; return A; }
function askAge(A) { A.lead = 'Idade'; A.big = ageText(); if (dobMs() == null) A.act = { a: 'setdob', label: 'Definir a data de nascimento' }; return A; }
function askMedGiven(D, A, R) {
  const M = A.med, cfg = adNextMeds(D).filter(x => !M || nluMedIs(x.m.name, M.m)), rg = R.ranges[0] || [day0(Date.now()), Date.now()], today = R.defaulted || R.periods[0].p === 'today';
  const ds = medDoses(rg[0], rg[1]).filter(d => !M || M.ok(d.r)), G = medGroups(ds);
  A.interp = { kind: 'med', period: R.periods[0] || { p: 'today' }, range: rg }; A.why = today ? 'Vejo se há uma toma registada hoje.' : 'São as tomas registadas neste período, da mais recente para a mais antiga.';
  if (!cfg.length && !ds.length && !M && !list('med').length) { A.interp = null; A.lead = 'Não há medicação configurada.'; A.act = { a: 'openmore', v: 'remind', label: 'Abrir lembretes' }; return A; }
  const due = today ? cfg.filter(x => !G.some(g => g.a.some(d => pdMedOf(d.r, x.m)))) : [];
  const said = g => { const z = g.a[g.a.length - 1]; return today ? tx('{a}: dada hoje às {b}.', { a: tr(g.name), b: hm(z.ts) }) : `${g.name}: ${tx('{a} às {b}', { a: dmy(z.ts), b: hm(z.ts) })}.`; };
  if (G.length) { G.sort((a, b) => b.a[b.a.length - 1].ts - a.a[a.a.length - 1].ts); A.lead = said(G[0]); A.big = 'Sim'; for (const g of G.slice(1)) A.ctx.push(said(g)); A.lines = [...ds].reverse().map(d => ['med', askDoseLine(d, G.length > 1)]); }
  else if (due.length) { A.lead = tx('{a}: ainda não foi dada hoje.', { a: tr(due[0].m.name) }); A.big = 'Ainda não'; }
  else { A.lead = M ? (today ? tx('{a}: ainda não foi dada hoje.', { a: tr(M.label) }) : tx('{a}: sem registos neste período.', { a: tr(M.label) })) : 'Sem registos neste período.'; A.big = today ? 'Ainda não' : ''; }
  for (const x of G.length ? due : due.slice(1)) A.ctx.push(tx('{a}: ainda não foi dada hoje.', { a: tr(x.m.name) }));
  if (M && M.miss.length) A.ctx.push(tx('Não há nenhum registo de «{a}».', { a: M.miss.join(', ') }));
  if (G.length) { const by = G[0].a[G[0].a.length - 1].r.by; if (by) A.ctx.push(tx('Registada por {a}.', { a: tr(who(by)) })); }
  else { const L = adLast(D, 'med'); if (L) { const d = medDoses(L.ts, L.ts + 1).find(x => x.r.id === L.r.id); if (d) A.ctx.push(tx('Última toma: {a}', { a: `${tr(d.name)}, ${dmy(d.ts)} ${hm(d.ts)} (${d.dose})` })); } }
  if (due.length && !VIEWER()) A.act = { a: 'given', v: due[0].m.id, label: G.length ? `Marcar como dada: ${due[0].m.name}` : 'Marcar como dada' };
  A.sugg = askSugg('med', 'medgiven');
  return A;
}
function askWhy(P, A) { A.lead = askLastWhy || 'Respondo a partir dos registos deste telemóvel e do guia guardado nele.'; A.ctx.push('Se a resposta não for o que procuravas, toca no tipo ou no período em cima para mudar.'); return A; }
let askLastWhy = '';

// "Queres saber X ou Y?", with a third way out: write it again
const ASK_INTENT_Q = { last: 'Quando foi o último', total: 'Quantos foram', trend: 'A média e a tendência', compare: 'Comparar dois períodos', next: 'Quando é o próximo', normal: 'Se é normal', growth: 'O crescimento', guide: 'O que diz o guia', help: 'Como fazer na app', summary: 'O resumo', log: 'Registar isto', medgiven: 'Se já foi dado' };
function askClarify(P, A) {
  A.intent = 'clarify'; A.ask = [];
  if (P.palts) { // never a guess: what may have been meant, and the usual periods
    A.lead = 'Queres saber de que período?'; // (each one with what was said about it, "em dezembro", "últimos 5 dias": without it the option read "undefined de NaN")
    const said = p => (P.ent.periods || []).find(x => x.p === p) || (['mon', 'span', 'date', 'wd', 'agoD', 'lastD'].includes(p) ? null : { p, n: p === 'lastH' ? 6 : undefined });
    A.ask = [...new Set([...P.palts.filter(p => p !== 'since'), '7d', '30d'])].map(said).filter(Boolean).slice(0, 4).map(period => ({ label: askPeriodLabel(period), over: { intent: P.intent, period } })); }
  else if (P.alts && P.alts.length) {
    A.lead = 'Queres saber…'; const k = P.ent && P.ent.kind;
    A.ask = P.alts.slice(0, 2).map(i => ({ label: k && i === 'last' && ASK_LASTT[k] ? ASK_LASTT[k] : k && i === 'total' && ASK_KIND[k] ? `${ASK_KIND[k]} · ${askPeriodLabel(P.ent.periods && P.ent.periods[0])}` : k && i === 'trend' && ASK_KIND[k] ? `${ASK_KIND[k]} · média por dia` : ASK_INTENT_Q[i] || i, over: { intent: i } }));
    // a medicine is named in the options too
    if (A.med && !A.med.none) A.ctx.push(A.med.label + '.');
  }
  else { A.lead = 'Não percebi bem.'; A.ctx.push('Experimenta perguntar de outra forma, por exemplo:'); A.sugg = askStarters(); }
  A.other = true;
  return A;
}

// ---------- suggestions ----------
function askSugg(k, intent, p) {
  const name = { feed: 'refeições', breast: 'vezes ao peito', bottle: 'biberões', nappy: 'fraldas', wet: 'fraldas com xixi', dirty: 'cocós', sleep: 'sono', nap: 'sestas', temp: 'temperatura', tummy: 'bruços', pump: 'extração', med: 'medicação' }[k];
  const out = [];
  if (intent !== 'total') out.push(k === 'sleep' || k === 'nap' || k === 'tummy' ? 'E hoje, quanto foi?' : 'Quantos hoje?');
  if (intent !== 'trend') out.push('E em média?');
  if (intent === 'total' && p !== 'yday') out.push('E ontem?');
  if (intent !== 'normal' && ['sleep', 'feed', 'breast', 'wet', 'dirty', 'nappy'].includes(k)) out.push('É normal?');
  if (intent !== 'last' && name) out.push('Quando foi o último?');
  return out.slice(0, 3);
}
// First suggestions: change with the time of day and the age.
function askStarters() {
  const h = new Date().getHours(), age = ageDays(), out = [];
  if (h >= 5 && h < 11) out.push('Como foi a noite?');
  if (h >= 19 || h < 5) out.push('Quanto dormiu hoje?');
  out.push('Quando foi a última refeição?');
  if (age != null && age < 42) out.push('Quantas fraldas molhadas hoje?'); else if (age != null && age >= 150 && age < 270) out.push('Quando começar os sólidos?'); else out.push('Quantas fraldas hoje?');
  if (h >= 11 && h < 19) out.push('Qual é o próximo lado?');
  out.push('Está a dormir mais?');
  return out.slice(0, 4);
}

// ---------- on screen ----------
function askChart(A) {
  if (askCalm || !A.chart || A.chart.every(d => !d.v) || typeof grBar !== 'function') return ''; // (without graficos.js, in half an update, the answer goes without its drawing)
  // the same look as the charts of the Diary: the value over each bar, weekday and day below, today lighter (not over yet)
  const M = A.metric, big = d => M === 'ms' ? dc(r1(d.v / H)) + 'h' : M === 'ml' ? IMPERIAL ? U.oz(+(+d.v).toFixed(2)) : String(Math.round(d.v)) : dc(r1(d.v)), max = Math.max(...A.chart.map(d => d.v || 0)) || 1, sl = 44, W = 7 * sl, Hh = 112, un = M === 'ml' ? IMPERIAL ? 'oz' : 'ml' : '';
  const g = A.chart.map((d, i) => { const x = i * sl + 9, y = 78 - (d.v || 0) / max * 58; return (d.v ? grBar(x, sl - 18, 78, Math.min(y, 76), d.today ? 'f1 now' : 'f1') + `<text class="v" x="${i * sl + sl / 2}" y="${(Math.min(y, 76) - 5).toFixed(1)}" text-anchor="middle">${big(d)}</text>` : `<text x="${i * sl + sl / 2}" y="73" text-anchor="middle">–</text>`) + `<text x="${i * sl + sl / 2}" y="93" text-anchor="middle">${grWk(d.d0)}</text><text x="${i * sl + sl / 2}" y="106" text-anchor="middle">${new Date(d.d0).getDate()}</text>`; }).join('');
  const say = tr('Últimos 7 dias') + ': ' + A.chart.map(d => `${grDay(d.d0)} ${d.v ? askVal(null, d.v, M) : tr('sem registos')}`).join(', ');
  return `<svg class="gr askchart" viewBox="0 ${un ? -14 : 0} ${W} ${un ? Hh + 14 : Hh}" role="img" aria-label="${esc(say)}">${un ? `<text x="0" y="-4">${un}</text>` : ''}<line class="ax" x1="0" x2="${W}" y1="78" y2="78"/>${g}</svg>`;
}
function askInterpHtml(A) {
  const I = A.interp; if (!I || !I.kind) return '';
  const fam = (ASK_FAMILY.find(f => f.includes(I.kind)) || [I.kind]).filter(x => ASK_KIND[x]);
  const pl = !I.period ? '' : askPeriodLabel(I.period) + (I.range && ['7d', '30d', 'lastD', 'month', 'lastmonth', 'week', 'lastweek', 'since', 'year', 'lastyear'].includes(I.period.p) ? ` (${askD(I.range[0])} a ${askD(I.range[1] - 1)})` : '') + (I.period && I.period.p === 'night' && I.range ? `, desde as ${hm(I.range[0])}` : '') + (I.period2 ? ' · ' + askPeriodLabel(I.period2) : '');
  const kinds = fam.map(x => `<button class="${x === I.kind ? 'on' : ''}" data-a="askk" data-v="${x}" aria-pressed="${x === I.kind}">${esc(ASK_KIND[x])}</button>`).join('');
  const pers = I.period2 || I.period && I.period.p === 'birth' ? '' : ASK_PERIODS.map(p => `<button class="${I.period && I.period.p === p ? 'on' : ''}" data-a="askp" data-v="${p}" aria-pressed="${!!(I.period && I.period.p === p)}">${esc(askPeriodLabel({ p }))}</button>`).join('');
  return `<div class="askint"><small>${esc(ASK_KIND[I.kind])}${pl ? ' · ' + esc(pl) : ''}</small><div class="chips mini">${kinds}</div>${pers ? `<div class="chips mini">${pers}</div>` : ''}</div>`;
}
// The whole answer card. Everything that comes from the user or the records goes through esc().
function askRender(A, q) {
  let h = `<div class="askans${A.alarm ? ' alarm' : ''}" style="--c:${colOf(ASK_COL[A.interp && A.interp.kind] || 'note')}">`;
  if (q) h += `<p class="askq" data-notr>${esc(q)}</p>`;
  h += askInterpHtml(A);
  if (A.severe) h += `<div class="alert red severe" role="alert"><b class="sev">${esc(A.lead)}</b><a class="btn red wide callbig" href="tel:112">${esc('Ligar ' + A.callNum)}</a>${A.tox ? `<span class="toxc">${esc(EM() === COUNTRIES.PT ? 'Se não, liga já para o Centro de Informação Antivenenos: 800 250 250.' : tx('Se não, liga já para o centro antivenenos: {a}.', { a: A.tox }))}</span><a class="btn wide callbig" href="tel:${A.tox.replace(/\D/g, '')}">${esc(tx('Ligar {a}', { a: A.tox }))}</a>` : ''}</div><button class="btn sm" data-a="emcard">O que dizer ao telefone</button>${A.ctx.map(x => `<p class="askctx small">${esc(x)}</p>`).join('')}`;
  else if (A.alarm) h += `<div class="alert red" style="scroll-margin-top:15px" role="alert"><b>${esc(A.lead)}</b>${A.ctx.map(x => `<span>${esc(x)}</span>`).join(' ')}${callRow()}</div>`;
  if (A.alarm) h += askPendHtml(A);
  else {
    if (A.first) h += `<div class="alert red" role="alert"><b>${esc(A.first)}</b>${callRow()}</div>`;
    // the reading on top already says "Fraldas · hoje": no need to say it twice
    const same = A.interp && A.interp.kind && String(A.lead || '').startsWith(ASK_KIND[A.interp.kind] + ' · ');
    if (!same) h += `<p class="asklead">${esc(A.lead || '')}</p>`;
    if (A.big) h += `<div class="askbig">${esc(A.big)}</div>`;
    if (A.guide) h += kbBody(A.guide) + kbFoot(A.guide);
    if (A.lines && A.lines.length) { const li = l => `<li style="--c:${colOf(l[0])}" data-t>${esc(l[1])}</li>`, N = A.lines.length > 14 ? 10 : A.lines.length; h += `<ul class="asklines">${A.lines.slice(0, N).map(li).join('')}</ul>${N < A.lines.length ? `<button class="btn sm wide" data-a="askmore">Ver mais ${A.lines.length - N}</button><ul class="asklines" hidden>${A.lines.slice(N).map(li).join('')}</ul>` : ''}`; }
    h += A.ctx.filter(Boolean).map(x => `<p class="askctx">${esc(x)}</p>`).join('');
    h += askChart(A);
  }
  if (A.ask && A.ask.length) h += `<div class="row askopts">${A.ask.map((o, i) => `<button class="btn" data-a="askopt" data-v="${i}"${o.raw ? ' data-notr' : ''}>${esc(o.label)}</button>`).join('')}<button class="btn" data-a="askother">Outra coisa</button></div>`;
  if (A.related && A.related.length) h += `<div class="card menu">${A.related.map(r => `<div class="chk kbr" data-a="kb" data-v="${esc(r.id)}" tabindex="0" role="button"><div class="b"><b>${esc(r.t)}</b></div><span class="chev" aria-hidden="true">›</span></div>`).join('')}</div>`;
  // logging is the main button only when there is nothing yet; next to an answer it stays secondary
  if (A.act && !A.pend) h += `<button class="btn ${A.empty || A.act.a !== 'q' ? 'pri ' : ''}wide" data-a="askact">${esc(A.act.label)}</button>`;
  const sg = (A.sugg || []).filter(Boolean).slice(0, 3);
  if (sg.length) h += `<div class="chips asksugg">${sg.map(s => `<button data-a="asknext">${esc(s)}</button>`).join('')}</div>`;
  if (!A.alarm && typeof speechSynthesis !== 'undefined') h += `<button class="btn sm askspeak" data-a="askspeak" aria-label="Ler em voz alta">Ler em voz alta</button>`;
  return h + '</div>';
}

// ---------- reading aloud ----------
const ASK_VOICE = { pt: 'pt-PT', 'pt-BR': 'pt-BR', en: 'en-GB', es: 'es-ES', fr: 'fr-FR' };
function askSpeak(el) {
  if (typeof speechSynthesis === 'undefined' || !el) return;
  speechSynthesis.cancel();
  const parts = [...el.querySelectorAll('.asklead, .askbig, .askctx, .asklines li, .alert b, .alert span, p:not(.askq)')].map(x => x.textContent.trim()).filter(Boolean);
  const u = new SpeechSynthesisUtterance([...new Set(parts)].join('. ').replace(/\s·\s/g, ', ')); u.lang = ASK_VOICE[LANG] || 'pt-PT'; u.rate = 0.95;
  speechSynthesis.speak(u);
}

// ---------- learning from corrections (kept on this phone, can be erased) ----------
// When the person changes the kind, the words of the question that were not understood as anything are remembered as that kind.
function askLearn(P, kind) {
  if (!P || !P.n || !ASK_KIND[kind]) return 0;
  const voc = LS.get('askVocab', {}), words = P.n.split(' ').filter(w => w.length >= 4 && !/\d/.test(w) && !nluKnown(w));
  for (const w of words) voc[w] = kind;
  const keys = Object.keys(voc); if (keys.length > 200) for (const k of keys.slice(0, keys.length - 200)) delete voc[k];
  LS.set('askVocab', voc); return words.length;
}

// ---------- the conversation and its buttons ----------
// One question at a time: the reading, the answer, and what to change it to. History lives only for this session.
const askState = { q: '', P: null, over: null, A: null, ctx: null, hist: [] };
const askTarget = () => document.getElementById('askout');
function askShow(P, over, q) {
  const A = askAnswer(P, over); askState.P = P; askState.over = over || null; askState.A = A;
  if (A.why) askLastWhy = A.why; if (A.alarm) { askPendKeep(A); if (A.late) setTimeout(askLate, 400, A); }
  const el = askTarget(); if (!el) return A;
  el.innerHTML = askRender(A, q != null ? q : askState.q); trDom(el);
  return A;
}
// Asks a question typed or said. ctx keeps the previous question for "e ontem?".
function askRun(text) {
  const dg = askState.danger, q = dg ? dg.q : String(text || '').trim().slice(0, 300); if (!q) return null;
  if (!dg && typeof vaText === 'function' && !vaText(q)) return null; // a request about a timer (vozacoes.js)
  if (!dg && typeof vaOrders === 'function' && vaOrders(q)) return null; // and any other order
  const P = nluParse(q, askState.ctx, { vocab: LS.get('askVocab', {}), meds: askMedNames() }); P.raw = q; if (dg) P.danger = dg;
  askState.q = q;
  if (!['clarify', 'unknown', 'chat', 'help', 'log', 'alarm'].includes(P.intent)) askState.ctx = { intent: P.intent, ent: P.ent, t: Date.now() };
  askState.hist.push(q); if (askState.hist.length > 30) askState.hist.shift();
  return askShow(P);
}
const ASK_ACTIONS = {
  // the reading on top: change period or kind and answer again at once
  askp(d) { if (!askState.P) return; askShow(askState.P, { ...(askState.over || {}), period: d.v }); },
  askk(d) { if (!askState.P) return; askLearn(askState.P, d.v); askShow(askState.P, { ...(askState.over || {}), kind: d.v }); },
  // "queres saber X ou Y?"
  askmore(d, el) { const u = el.nextElementSibling; if (u) u.hidden = false; el.remove(); },
  askopt(d) {
    const o = askState.A && askState.A.ask && askState.A.ask[+d.v]; if (!o) return;
    if (o.over.med) { const P = { ...askState.P, ent: { ...askState.P.ent, med: { q: o.over.med, toks: [nluMedToks(o.over.med)] } } }; askState.ctx = { intent: P.intent, ent: P.ent, t: Date.now() }; askShow(P, {}); return; }
    const P = { ...askState.P, intent: o.over.intent || askState.P.intent, alts: [], palts: null }; askState.ctx = { intent: P.intent, ent: P.ent, t: Date.now() }; askShow(P, o.over.period ? { period: o.over.period } : {}); },
  askother() { const el = document.getElementById('askq') || document.getElementById('lgin'); if (el) { el.value = askState.q; el.focus(); } },
  asknext(d, el) { askRun(el.textContent); },
  askspeak(d, el) { askSpeak(el.closest('.askans')); },
  askact() {
    const a = askState.A && askState.A.act; if (!a) return;
    if (a.a === 'asklog') { if (typeof lgPlan === 'function' && !VIEWER()) { const t = askState.A.logText; lgBegin(t, false); lgCtx.text = t.slice(0, 6000); if (askState.A.alarm) { lgCtx.help = t; askState.pend = (askState.pend || []).filter(x => x.t !== t); } const plan = lgPlan(lgCtx.text); lgCtx.nlu = lgSnap(plan.recs); lgFlow(plan); } return; }
    if (a.a === 'toxlog') { const h = askState.A.how || {}, t = askState.full || askState.q; const el = $('#lgin'); document.body.classList.remove('open'); lgToxPass = true; try { if (h.talk) lgTalk(t); else lgSubmit(t, h.voice); } finally { lgToxPass = false; } if (el && document.body.classList.contains('open')) el.value = ''; /* (the sheet has the words; without it they stay in the box) */ return; }
    if (a.a === 'openmore') { enter = true; tab = 'more'; msub = a.v || ''; closeSheet(); render(true); scrollTo({ top: 0 }); return; }
    if (a.a === 'askadd') { if (!list('q').some(x => x.text === askState.q)) put({ id: newId(), k: 'q', text: askState.q }); toast('Pergunta guardada para a consulta'); return; }
    if (typeof A === 'object' && A[a.a]) A[a.a]({ v: a.v });
  }
};

// ---------- in the app (test version): the "Perguntar" sheet ----------
// On by default in the test version; switched off in Mais › Este telemóvel, the old assistant comes back.
const ASK_ON = () => LS.get('askNew', true) !== false;
function askSheetHtml() {
  return `<h3>Perguntar<button class="btn sm" data-a="close">Fechar</button></h3>
    <div id="askhist" class="askhist"></div><div id="askout"></div>
    <div class="askin"><input type="text" id="askq2" enterkeyhint="send" autocomplete="off" maxlength="300" placeholder="Escreve ou fala a tua pergunta" aria-label="Escreve ou fala a tua pergunta" data-notr><button data-a="askmic" class="mic" aria-label="Falar">${ic('mic')}</button><button data-a="asksend" class="send" aria-label="Perguntar">${ic('check')}</button></div>
    <small class="mute askfoot">Respostas dos teus registos e do guia guardado no telemóvel. Nada sai daqui. Não substitui o médico.</small>`;
}
function askStartHtml() { return `<p class="asklead">O que queres saber?</p><div class="chips asksugg">${askStarters().map(s => `<button data-a="asknext">${esc(s)}</button>`).join('')}</div>`; }
function askOpen(text) {
  askState.pend = [];
  openSheet(askSheetHtml());
  const hist = $('#askhist'); if (hist) { hist.innerHTML = askState.hist2.map(x => `<div class="askold"><p class="askq" data-notr>${esc(x.q)}</p><p>${esc(x.a)}</p></div>`).join(''); trDom(hist); }
  if (text) askRun(text); else { const o = askTarget(); if (o) { o.innerHTML = askStartHtml(); trDom(o); } }
  setTimeout(() => nluVocab(), 30); // built while the sheet slides in, so the first answer is quick
}
askState.hist2 = []; // what was asked in this session and the first line of each answer
const askRun0 = askRun;
askRun = function (text) {
  askState.full = String(text || '').trim();
  const out = askTarget(), prevQ = askState.q, prevA = out && out.querySelector('.askans') ? [...out.querySelectorAll('.asklead, .askbig, .sev')].map(e => e.textContent.trim()).filter(Boolean).slice(0, 2).join(' · ') : '';
  if (out && prevQ && prevA) { askState.hist2.push({ q: prevQ, a: prevA }); if (askState.hist2.length > 20) askState.hist2.shift(); const h = $('#askhist'); if (h) { h.insertAdjacentHTML('beforeend', `<div class="askold"><p class="askq" data-notr>${esc(prevQ)}</p><p>${esc(prevA)}</p></div>`); } }
  const A = askRun0(text);
  if (out) { out.insertAdjacentHTML('beforeend', (A && A.act && A.act.a === 'toxlog' && !mdNamed(text).list.length && !mdNamed(text).gen ? '' : mdCard(text)) /* (danger and no medicine named: nothing under the number to call but its button) */ + `<button class="link askmiss" data-a="askmiss">Percebi mal</button>`); trDom(out.lastElementChild.parentNode); askPin(); const sh = $('#sheet'); if (sh) setTimeout(() => (A && A.pend && out.querySelector('.askans.alarm > .alert') || out).scrollIntoView({ /* (a small screen: from the emergency number down, so that what is to be logged fits) */  block: 'start', behavior: motionOK() ? 'smooth' : 'auto' }), 30); }
  return A;
};
// "Percebi mal": the question and how it was read stay on this phone until the person chooses to copy them.
function askMissText() {
  const L = LS.get('askMiss', []);
  return L.map(x => `${dmy(x.t)} ${hm(x.t)} · ${x.lang} · "${x.q}" → ${x.i}${x.k ? ' · ' + x.k : ''}${x.p ? ' · ' + x.p : ''}${x.alts && x.alts.length ? ' · opções ' + x.alts.join('/') : ''}`).join('\n');
}
Object.assign(ASK_ACTIONS, {
  askopen() { askOpen(); setTimeout(() => { const el = $('#askq2'); if (el && !matchMedia('(pointer:coarse)').matches) el.focus(); }, 350); },
  asksend() { const el = $('#askq2'); if (!el) return; const v = el.value.trim(); if (!v) return el.focus(); el.value = ''; el.blur(); askRun(v); },
  askmiss() {
    const P = askState.P; if (!P) return;
    const L = LS.get('askMiss', []); L.push({ t: Date.now(), q: String(askState.q).slice(0, 200), i: P.intent, k: (askState.over && askState.over.kind) || P.ent && P.ent.kind || '', p: (askState.over && askState.over.period) || (P.ent && P.ent.periods && P.ent.periods[0] ? P.ent.periods[0].p : ''), alts: P.alts || [], lang: LANG });
    LS.set('askMiss', L.slice(-50)); toast('Guardado neste telemóvel. Obrigado.');
    const b = $('#askout .askmiss'); if (b) b.remove();
  },
  askmisses() {
    const t = askMissText();
    openSheet(`<h3>Perguntas mal percebidas<button class="btn sm" data-a="close">Fechar</button></h3><p class="mute">${t ? 'Este texto só sai do telemóvel se o copiares e o colares noutro lado.' : 'Ainda não marcaste nenhuma pergunta.'}</p>${t ? `<textarea id="missx" readonly rows="10" data-notr>${esc(t)}</textarea><div class="row" style="margin-top:.6rem"><button class="btn pri" style="flex:1" data-a="misscopy">Copiar texto</button><button class="btn" data-a="missclear">Apagar a lista</button></div>` : ''}`);
  },
  misscopy() { const el = $('#missx'); if (!el) return; el.select(); (navigator.clipboard ? navigator.clipboard.writeText(el.value) : Promise.reject()).then(() => toast('Copiado'), () => { try { document.execCommand('copy'); toast('Copiado'); } catch (e) { } }); },
  missclear() { LS.set('askMiss', []); closeSheet(); toast('Lista apagada'); render(true); },
  askmic() {
    const el = $('#askq2');
    micStart({ btn: $('#sheet [data-a="askmic"]'), box: el && el.parentNode, input: el, onEnd(text) { if (text && text.trim()) { if (el) el.value = ''; askRun(text); } } });
  }

});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'askq2') { e.preventDefault(); ASK_ACTIONS.asksend(); } });

// ---------- learning on this phone (phase 5): kept with LS, erased in Mais › Dados ----------
// Questions the family asks often come first among the suggestions.
function askCount(P, q) {
  if (!P || !P.n || ['unknown', 'clarify', 'chat'].includes(P.intent) || P.n.length > 80) return;
  const F = LS.get('askFreq', {}), k = P.n; F[k] = { q: String(q).slice(0, 80), c: ((F[k] && F[k].c) || 0) + 1, t: Date.now() };
  const keys = Object.keys(F); if (keys.length > 60) keys.sort((a, b) => F[a].t - F[b].t).slice(0, keys.length - 60).forEach(x => delete F[x]);
  LS.set('askFreq', F);
}
function askFrequent(n) { const F = LS.get('askFreq', {}); return Object.values(F).filter(x => x.c >= 2).sort((a, b) => b.c - a.c || b.t - a.t).slice(0, n).map(x => x.q); }
const askStarters0 = askStarters;
askStarters = function () { const f = askFrequent(2), base = askStarters0(); return [...f, ...base.filter(x => !f.some(y => kbNorm(y) === kbNorm(x)))].slice(0, 4); };
const askRun1 = askRun;
askRun = function (text) { askCalm = typeof tuCalm === 'function' && tuCalm() && !ASK_WANTS.test(text); const A = askRun1(text); if (askState.P) askCount(askState.P, text); return A; };
// The baby's own patterns, against what is happening now: discreet notes on Hoje, in a calm tone.
function askPatternAlerts(existing) {
  if (!ASK_ON() || LS.get('askAlerts', true) === false || VIEWER()) return [];
  const D = askCtx(), out = [], age = ageDays(), have = new Set((existing || []).map(a => String(a.id)[0])), now = Date.now();
  const wg = adWetGap(D);
  // limits: more than 8 hours, more than twice the usual gap (median of 7 days, at least 8 gaps), and more than the longest gap of those 7 days
  if (wg && wg.usual && !have.has('W') && wg.since > Math.max(8 * H, 2 * wg.usual, wg.longest || 0)) out.push({ id: 'PW', k: 'nappy', t: `Há ${dur(wg.since)} sem fralda molhada`, x: `É mais do que o habitual deste bebé (${dur(wg.usual)} entre fraldas molhadas). Oferece leite. Se continuar, ou se o bebé estiver muito sonolento, contacta o médico ou o SNS 24.` });
  const pt = adPatterns(D), lf = adLast(D, 'feed');
  // limits (under 4 months only): more than twice the usual gap, at least 2 hours more than it, and more than the longest gap of the last 7 days
  if (age != null && age < 120 && pt.feedGap && lf && !adRunning(D, 'breast') && !have.has('G')) { const since = now - lf.ts, longest = adGaps(D, 'feed', now - 7 * DAY, now).max || 0; if (since > Math.max(2 * pt.feedGap, pt.feedGap + 2 * H, longest)) out.push({ id: 'PF', k: 'feed', t: `Há ${dur(since)} desde a última refeição`, x: `É mais do que o habitual deste bebé (${dur(pt.feedGap)} entre refeições). Se estiver muito sonolento ou recusar comer, contacta o médico ou o SNS 24.` }); }
  return out;
}
// At most one episode per kind every 12 hours: an episode starts when the condition first holds, is shown while
// it lasts (unless "Visto" was tapped), and a new one cannot start until 12 hours after the previous start.
function askAlertGate(list0) {
  const G = LS.get('askAlertGate', {}), now = Date.now(), on = new Set(list0.map(a => a.id)), out = [];
  for (const id of Object.keys(G)) if (!on.has(id) && G[id].live) G[id].live = false; // the episode ended
  for (const a of list0) {
    const g = G[a.id];
    if (g && g.live) { if (!g.seen) out.push(a); continue; }
    if (g && now - g.start < 12 * H) continue;
    G[a.id] = { start: now, live: true, seen: false }; out.push(a);
  }
  LS.set('askAlertGate', G); return out;
}
const askPatternHtml = existing => askAlertGate(askPatternAlerts(existing)).map(a => `<div class="alert info soft" role="status" style="--c:${colOf(a.k)}"><b>${esc(a.t)}</b>${esc(a.x)}<button class="btn sm" data-a="askalertseen" data-v="${a.id}">Visto</button></div>`).join('');
ASK_ACTIONS.askalertseen = d => { const G = LS.get('askAlertGate', {}); if (G[d.v]) { G[d.v].seen = true; LS.set('askAlertGate', G); } render(true); };
Object.assign(ASK_ACTIONS, {
  askforget() { openSheet(`<h3>Apagar o que o assistente aprendeu?<button class="btn sm" data-a="close">Cancelar</button></h3><p>Apaga as palavras que ensinaste ao assistente e as perguntas mais frequentes, só neste telemóvel. Os registos do bebé ficam como estão.</p><button class="btn red wide" data-a="askforgetok">Apagar</button>`); },
  askforgetok() { LS.set('askVocab', {}); LS.set('askFreq', {}); closeSheet(); toast('O assistente esqueceu o que tinha aprendido'); render(true); }
});
// The words the assistant knows are put together once, with the app idle and not inside the first question (T-104w)
if (typeof window !== 'undefined' && typeof document !== 'undefined') window.addEventListener('load', () => setTimeout(() => {
  const go = () => { try { for (const q of ['quando mamou', 'quand a-t-il tété']) nluParse(q); nluMedAsk('dei brufen', ['Paracetamol']); window.askWarm = true; } catch (e) { /* the first question does it */ }
    // and the readers of what is said, one at a time, so that the first sentence is as quick as the others (111)
    const L = ['bebeu 80 ml de leite às 9', 'mamou 10 minutos à esquerda', 'fez cocó mole às 10'], J = L.flatMap(q => [() => vozFix(q, LANG), () => mdNamed(q), () => snRead(q), () => lgTold(q), () => lgPlan(q)]), step = () => { if (document.body.classList.contains('open') && !document.querySelector('#cvtext, #lgtext, #askout')) return setTimeout(() => later(step), 400); /* (somebody is in the middle of a sheet: nothing gets in the way of it) */ const j = J.shift(); if (!j) { window.lgWarm = true; return; } try { j(); } catch (e) { /* the first sentence does it */ } later(step); }, later = f => typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 5000 }) : setTimeout(f, 50); later(step); };
  typeof requestIdleCallback === 'function' ? requestIdleCallback(go, { timeout: 3000 }) : go();
}, 1200));
