'use strict';
/* Local assistant: suggestions computed from the records, answers to typed questions
   (from the records and from the internal guide in kb.js). Rule-based, runs on the phone only. */
let asub = 'tips', askQ = '', guideTopic = '';

const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0; };
function wakeWindow(age) { if (age == null) return null; return age < 28 ? [35, 60] : age < 91 ? [60, 90] : age < 122 ? [75, 120] : [120, 180]; }
function firstEventTs() { let t = Infinity; for (const k of EVENT_KINDS) { const l = list(k); if (l.length) t = Math.min(t, l[l.length - 1].ts); } return t; }
function feedGap() {
  const now = Date.now(), st = list('feed').filter(f => f.ts > now - 48 * H).map(f => f.ts).sort((a, b) => a - b), gaps = [];
  for (let i = 1; i < st.length; i++) { const g = st[i] - st[i - 1]; if (g >= 30 * MIN && g <= 6 * H) gaps.push(g); }
  return gaps.length >= 4 ? median(gaps) : 0;
}
function ownAwake() {
  const sl = [...list('sleep')].sort((a, b) => a.ts - b.ts), gaps = [];
  for (let i = Math.max(1, sl.length - 10); i < sl.length; i++) { const p = sl[i - 1]; if (!p.end) continue; const g = sl[i].ts - p.end; if (g >= 15 * MIN && g <= 5 * H) gaps.push(g); }
  return gaps.length >= 5 ? median(gaps) : 0;
}
function weightPoints() {
  const dob = dobMs(), pts = []; if (dob == null) return pts;
  const b0 = typeof msGood === 'function' ? msBw() : +S().bw || 0; if (b0) pts.push({ d: 0, kg: b0 }); // (half an update: an older page has no medidas.js, and the app still has to open)
  for (const g of [...list('growth')].reverse()) if (typeof msGood === 'function' ? msGood('kg', g.kg, g.ts) : g.kg > 0) pts.push({ d: (g.ts - dob) / DAY, kg: +g.kg });
  return pts.filter(p => p.d >= 0).sort((a, b) => a.d - b.d);
}

// Every suggestion: id, pr (priority), lvl (watch | good | tip), k (colour/icon), t (title), x (text), kb (guide entry).
function insights() {
  const out = [], now = Date.now(), age = ageDays(), s = S(), today = day0(now);
  const tracked = now - firstEventTs(), feeds = list('feed'), sleeps = list('sleep');
  const add = o => out.push(o);

  // next feed
  const gap = feedGap(), lf = feeds[0];
  if (gap && lf && !running('feed')) {
    const next = lf.ts + gap;
    add({ id: 'nextfeed', pr: next < now ? 70 : 60, lvl: 'tip', k: 'feed', kb: 'fome',
      t: next < now - 10 * MIN ? 'Pode estar na hora de comer' : 'Próxima refeição por volta das ' + hm(next),
      x: `Nas últimas 48 horas, o intervalo típico entre refeições foi de ${dur(gap)}, contado de início a início. A última começou às ${hm(lf.ts)}.` });
  }
  // awake window
  const rs = running('sleep'), ls = sleeps.find(x => x.end), ww = wakeWindow(age), own = ownAwake();
  if (!rs && ls && now - ls.end < 6 * H) {
    const awake = now - ls.end, ownTxt = own ? ` O teu bebé tem adormecido, em média, depois de ${dur(own)} acordado.` : '';
    if (ww && awake > ww[1] * MIN) add({ id: 'awake', pr: 80, lvl: 'tip', k: 'sleep', kb: 'janelas', t: 'Acordado há ' + dur(awake), x: `Nesta idade, muitos bebés ficam cansados ao fim de ${ww[0]} a ${ww[1]} minutos acordados. Sinais de sono: bocejar, esfregar os olhos, olhar parado.` + ownTxt });
    else if (ww && awake > ww[0] * MIN) add({ id: 'awake', pr: 55, lvl: 'tip', k: 'sleep', kb: 'janelas', t: 'Hora de sono a aproximar-se', x: `Está acordado há ${dur(awake)}. Nesta idade, o habitual é ${ww[0]} a ${ww[1]} minutos entre sonos.` + ownTxt });
    else if (!ww && own) add({ id: 'awake', pr: 50, lvl: 'tip', k: 'sleep', kb: 'janelas', t: 'Próximo sono por volta das ' + hm(ls.end + own), x: `Está acordado há ${dur(awake)}.` + ownTxt });
  }
  // sleep total vs WHO range
  const past = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(dayStats(pdDayAdd(today, -i))); return o; }; // days a to b before today
  const p3 = tracked > 3.5 * DAY && past(1, 3);
  if (p3 && pdFull(p3).length === 3 && sleeps.filter(x => x.ts > now - 3 * DAY).length >= 6) {
    const avg = pdMean(p3, 'sleep').v / H, ref = age == null ? null : age < 122 ? [14, 17] : age < 365 ? [12, 16] : age < 1096 ? [11, 14] : age < 1826 ? [10, 13] : null;
    if (ref) add({ id: 'sleeptot', pr: 30, lvl: avg >= ref[0] - 1 ? 'good' : 'tip', k: 'sleep', kb: 'quantosono', t: `Sono: média de ${dc(r1(avg))} h por dia`,
      x: `Nos últimos 3 dias. A OMS indica ${ref[0]} a ${ref[1]} horas por dia nesta idade, com as sestas incluídas. ` + (avg >= ref[0] - 1 ? 'Está em linha com o esperado.' : 'A app só conta o sono registado: se faltarem sestas, a média real é maior. Se o bebé está bem-disposto e come bem, não é motivo de alarme; podes falar nisto na consulta.') });
  }
  // feeds in the last 24h (first six weeks)
  if (age != null && age >= 3 && age < 42 && tracked > DAY) {
    const n = feeds.filter(f => f.ts > now - DAY).length;
    if (n < 8) add({ id: 'feedcount', pr: 75, lvl: 'watch', k: 'feed', kb: 'frequencia', t: `${n} ${n === 1 ? 'refeição' : 'refeições'} nas últimas 24 horas`, x: 'Nas primeiras semanas é habitual o bebé mamar 8 a 12 vezes em 24 horas. Oferece mais vezes, e fala com o enfermeiro ou o pediatra se o bebé estiver muito sonolento ou com poucas fraldas molhadas.' });
    else add({ id: 'feedcount', pr: 20, lvl: 'good', k: 'feed', kb: 'frequencia', t: `${n} refeições nas últimas 24 horas`, x: 'Dentro do habitual para as primeiras semanas (8 a 12 em 24 horas).' });
  }
  // breast side balance
  const bf = feeds.filter(f => f.m === 'breast' && f.end && f.ts > now - 7 * DAY), L = sum(bf, 'lm'), R = sum(bf, 'rm');
  if (L + R >= 60 && Math.max(L, R) / (L + R) > 0.65) add({ id: 'sides', pr: 40, lvl: 'tip', k: 'feed', kb: 'alternar', t: `Mais tempo na mama ${L > R ? 'esquerda' : 'direita'} (${Math.round(Math.max(L, R) / (L + R) * 100)}%)`, x: 'Nos últimos 7 dias. Começar pela mama que ficou por último ajuda a equilibrar a produção e o conforto.' });
  // this week against the week before
  if (tracked > 13.5 * DAY) {
    const w1 = past(1, 7), w0 = past(8, 14), ok = pdFull(w1).length >= 4 && pdFull(w0).length >= 4, s1 = pdMean(w1, 'sleep').v, s0 = pdMean(w0, 'sleep').v, f1 = pdMean(w1, 'feeds').v, f0 = pdMean(w0, 'feeds').v;
    if (ok && s0 > 0 && f0 > 0) add({ id: 'week', pr: 20, lvl: 'tip', k: 'sleep', t: 'Esta semana face à anterior',
      x: `Sono por dia: ${dur(s1)} (antes ${dur(s0)}). Refeições por dia: ${dc(f1.toFixed(1))} (antes ${dc(f0.toFixed(1))}).` });
  }
  // when the longest sleep usually starts
  if (tracked > 4.5 * DAY) {
    const st = [];
    for (let i = 1; i <= 7; i++) { const d0 = addDays(today, -i), d1 = addDays(d0, 1); let best = null; for (const x of sleeps) if (x.end && x.ts >= d0 - 6 * H && x.ts < d1 - 6 * H && (!best || x.end - x.ts > best.end - best.ts)) best = x; if (best && best.end - best.ts >= 2 * H) st.push(((new Date(best.ts).getHours() * 60 + new Date(best.ts).getMinutes()) + 720) % 1440); }
    if (st.length >= 4) { st.sort((x, y) => x - y); const m = (st[Math.floor(st.length / 2)] + 720) % 1440, sp = st[st.length - 1] - st[0];
      if (sp <= 180) add({ id: 'longstart', pr: 18, lvl: 'tip', k: 'sleep', kb: 'dianoite', t: `O sono mais longo costuma começar por volta das ${p2(Math.floor(m / 60))}:${p2(m % 60)}`, x: `Nos últimos 7 dias, em ${st.length} deles. Uma rotina calma antes dessa hora ajuda a aproveitá-lo.` }); }
  }
  if (age != null && age >= 175 && age < 300 && !s.solids) add({ id: 'solidsOn', pr: 40, lvl: 'tip', k: 'feed', kb: 'solidos', t: 'Está na altura de falar sobre os primeiros alimentos', x: 'Muitos bebés começam perto dos 6 meses, com o plano combinado com o pediatra. Liga o módulo "Sólidos" nas Definições para registar alimentos e reações.' });
  // longest sleep stretch trend
  if (tracked > 6.5 * DAY) {
    const d1 = past(1, 3), d0 = past(4, 6), a = pdMean(d1, 'longest').v, b = pdMean(d0, 'longest').v;
    if (pdFull(d1).length === 3 && pdFull(d0).length === 3 && b > 0 && a > b * 1.2 && a - b > 30 * MIN) add({ id: 'longer', pr: 35, lvl: 'good', k: 'sleep', kb: 'quantosono', t: 'O sono mais longo está a aumentar', x: `Média dos últimos 3 dias: ${dur(a)}. Nos 3 dias anteriores: ${dur(b)}.` });
  }
  // evening cluster feeding
  const eve = feeds.filter(f => f.ts > now - 30 * H && [17, 18, 19, 20, 21, 22].includes(new Date(f.ts).getHours())).map(f => f.ts).sort((a, b) => a - b);
  if (eve.some((t, i) => eve[i + 3] && eve[i + 3] - t <= 3 * H)) add({ id: 'cluster', pr: 45, lvl: 'tip', k: 'feed', kb: 'cluster', t: 'Refeições muito seguidas ao fim do dia', x: 'É comum, sobretudo nas primeiras semanas e em fases de crescimento rápido. Não significa, por si só, que haja pouco leite.' });
  // daily medication adherence
  for (const m of s.meds.filter(x => x.on !== false && x.name && (x.everyH || 24) >= 24)) {
    const n = Math.min(7, Math.floor(tracked / DAY), age == null ? 7 : age); if (n < 3) continue;
    const days = new Set(list('med').filter(r => pdMedOf(r, m) && r.ts >= addDays(today, -n) && r.ts < today).map(r => day0(r.ts))).size;
    if (days < n - 1) add({ id: 'med' + m.id, pr: 50, lvl: 'tip', k: 'med', kb: /vitamina d/i.test(m.name) ? 'vitd' : '', t: `${m.name}: registada em ${days} dos últimos ${n} dias`, x: 'A toma diária é mais fácil de manter associada a um momento fixo, como a primeira muda de fralda da manhã. Se foi dada e não registada, ignora esta sugestão.' });
  }
  // tummy time
  if (s.mods.tummy && age != null && age >= 7 && age < 270 && new Date().getHours() >= 10) {
    const min = Math.round(dayStats(today).tummy / MIN);
    if (min < 30) add({ id: 'tummy', pr: 25, lvl: 'tip', k: 'tummy', kb: 'brucos', t: `Tempo de bruços hoje: ${min} min`, x: 'A OMS indica pelo menos 30 minutos por dia, repartidos em períodos curtos, com o bebé acordado e vigiado.' });
    else add({ id: 'tummy', pr: 12, lvl: 'good', k: 'tummy', kb: 'brucos', t: `Tempo de bruços hoje: ${min} min`, x: 'Objetivo diário de 30 minutos atingido.' });
  }
  // weight
  const wp = weightPoints(), bw = typeof msGood === 'function' ? msBw() : +S().bw || 0;
  if (wp.length) {
    const last = wp[wp.length - 1], prevPt = [...wp].reverse().find(p => last.d - p.d >= 7 && (p.d >= 4 || last.d >= 28));
    if (bw > 0 && last.d >= 14 && last.d <= 35 && last.kg < bw) add({ id: 'bw', pr: 85, lvl: 'watch', k: 'med', kb: 'peso', t: 'Peso ainda abaixo do peso ao nascer', x: `Última pesagem: ${dc(last.kg)}${UM} kg aos ${Math.round(last.d)} dias (nasceu com ${dc(bw)}${UM} kg). A maioria dos bebés recupera o peso de nascimento por volta das 2 semanas. Fala com o enfermeiro ou o pediatra.` });
    else if (prevPt && last.d < 100) {
      const perWeek = Math.round((last.kg - prevPt.kg) * 1000 / (last.d - prevPt.d) * 7);
      if (perWeek < 150) add({ id: 'gain', pr: 78, lvl: 'watch', k: 'med', kb: 'peso', t: `Ganho de peso: ${perWeek}${UM} g por semana`, x: `Entre as duas últimas pesagens (${Math.round(last.d - prevPt.d)} dias). Nos primeiros 3 meses é habitual um ganho de pelo menos 150 a 200 g por semana. Vale a pena falar com o enfermeiro ou o pediatra.` });
      else add({ id: 'gain', pr: 22, lvl: 'good', k: 'med', kb: 'peso', t: `Ganho de peso: ${perWeek}${UM} g por semana`, x: 'Em linha com o habitual nos primeiros 3 meses (pelo menos 150 a 200 g por semana).' });
    }
  }
  // upcoming visits and vaccines
  const dob = dobMs();
  if (dob != null) {
    const openQ = list('q').filter(q => !q.done).length;
    list('appt').filter(r => !r.done && (r.date || r.m > 0)).map(r => ({ r, due: r.date || addDays(dob, Math.round(r.m * 30.4375)) })).filter(x => x.due > now - 7 * DAY && x.due < now + 14 * DAY).sort((a, b) => a.due - b.due).slice(0, 2)
      .forEach(({ r, due }) => add({ id: 'appt' + r.id, pr: 58, lvl: 'tip', k: 'note', kb: r.cat === 'vax' ? 'vacinas' : '', t: tr(r.title).split(':')[0] + (tr(r.title).includes(':') && r.cat !== 'vax' ? ':' + tr(r.title).split(':')[1] : ''), x: (r.date ? `Marcada para ${dmy(due)} às ${hm(due)}.` : `Prevista por volta de ${dmy(due)}. Confirma a marcação.`) + (openQ && r.cat !== 'vax' ? ` Tens ${openQ} ${openQ === 1 ? 'pergunta' : 'perguntas'} na lista para levar.` : '') }));
  }
  // stools in the first six weeks
  const ld = list('nappy').find(n => n.d);
  if (age != null && age >= 5 && age < 42 && tracked > 2 * DAY && ld && now - ld.ts > 2 * DAY) add({ id: 'stool', pr: 65, lvl: 'watch', k: 'nappy', kb: 'coco', t: 'Sem cocó registado há mais de 2 dias', x: 'Nas primeiras 6 semanas, os bebés amamentados costumam fazer cocó pelo menos 2 a 3 vezes por dia. Se o bebé come bem e está confortável pode ser normal, mas confirma com o enfermeiro ou o pediatra.' });
  // formula volume per kg
  const kg = wp.length ? wp[wp.length - 1].kg : 0;
  if (kg && age != null && age >= 7) {
    const d3 = [1, 2, 3].map(i => { const d0 = addDays(today, -i), d1 = addDays(d0, 1); return feeds.filter(f => f.ts >= d0 && f.ts < d1); });
    if (d3.every(d => d.length >= 4 && d.every(f => f.m === 'bottle' && f.milk !== 'breast'))) {
      const ml = Math.round(sum(d3.flat(), 'ml') / 3);
      add({ id: 'perkg', pr: 28, lvl: 'tip', k: 'feed', kb: 'formula', t: `Fórmula: ${ml}${UM} ml por dia (${Math.round(ml / kg)}${UM} ml por kg)`, x: 'Média dos últimos 3 dias com o último peso registado. A referência habitual é de 150 a 200 ml por kg por dia até aos 6 meses; o pediatra ajusta ao teu bebé.' });
    }
  }
  // milk stash: what to use first
  if (s.mods.stash) {
    const bs = bags(), exp = bs.filter(b => bagState(b) === 'exp'), soon = bs.filter(b => bagState(b) === 'soon');
    if (exp.length) add({ id: 'stashexp', pr: 68, lvl: 'watch', k: 'pump', kb: 'conservar', t: `Leite fora do prazo na reserva (${dc(r1(sum(exp, 'ml')))}${UM} ml)`, x: 'Há leite na reserva que já passou o prazo de referência. Vê a lista em Saúde → Reserva de leite e marca o que foi usado ou deitado fora.' });
    else if (soon.length) add({ id: 'stashsoon', pr: 62, lvl: 'tip', k: 'pump', kb: 'conservar', t: `Leite a usar primeiro: ${dc(soon[0].ml)}${UM} ml (${STASH_LOC[bagLoc(soon[0])]})`, x: `Usar até ${dmy(bagEnd(soon[0])).slice(0, 5)} às ${hm(bagEnd(soon[0]))}, daqui a ${left(bagEnd(soon[0]) - now)}.` + (soon.length > 1 ? ` Há mais ${soon.length - 1} perto do prazo.` : '') });
  }
  // age-based tip of the day
  if (age != null) {
    const st = KB.filter(e => e.stage && age >= e.min && age <= e.max);
    if (st.length) { const e = st[Math.floor(now / DAY) % st.length]; add({ id: 'stage', pr: 10, lvl: 'tip', k: 'note', kb: e.id, t: tx('Nesta fase: {a}', { a: e.t.toLowerCase() }), x: e.b[0] }); }
  } else add({ id: 'nodob', pr: 5, lvl: 'tip', k: 'note', t: 'Define a data de nascimento', x: 'Com a data de nascimento nas Definições, as sugestões passam a ter em conta a idade do bebé.' });
  out.sort((a, b) => b.pr - a.pr); return typeof tuTips === 'function' ? tuTips(out) : out; // (calm mode: turno.js)
}

// ---------- questions answered from the records ----------
function dataAnswer(q) {
  // medicines, and periods other than today and yesterday: the same answers as the new assistant (one calculation, one reading of the question)
  const P = nluParse(q, null, { meds: askMedNames() }), pp = P.ent.periods.filter(p => !['today', 'yday', 'night', 'lastH'].includes(p.p));
  if (['last', 'total', 'trend', 'compare', 'medgiven', 'next', 'summary'].includes(P.intent) && (P.ent.kind === 'med' || pp.length || P.palts)) {
    P.raw = q; const A = askAnswer(P), end = x => /[.?!:]$/.test(x) ? x : x + '.';
    return { t: [A.lead, A.big].filter(Boolean).join(': ').replace(/\.: /, ': '), x: [...A.ctx, ...(A.lines || []).map(l => l[1]), ...(A.ask || []).map(o => o.label)].filter(Boolean).map(end).join(' ') };
  }
  const n = kbNorm(qCanon(q)), now = Date.now(), yest = /ontem/.test(n), d0 = yest ? addDays(day0(now), -1) : day0(now), when = yest ? 'Ontem' : 'Hoje', t = dayStats(d0);
  const ago = ts => `há ${dur(now - ts)} (${day0(ts) === day0(now) ? '' : dmy(ts) + ' '}${hm(ts)})`;
  const pm = n.match(/(o que (aconteceu|se passou|houve)|resumo|como (correu|foi)).*?(?:ultimas? (\d+) ?h|(noite)|(hoje)|(ontem))?$/);
  if (pm && /aconteceu|passou|houve|resumo|correu|como foi/.test(n)) {
    const hrs = n.match(/(\d+) ?h/), from = hrs ? now - Math.min(72, +hrs[1]) * H : /ontem/.test(n) ? addDays(day0(now), -1) : /hoje/.test(n) ? day0(now) : now - 8 * H, to = /ontem/.test(n) && !hrs ? day0(now) : now + MIN, L = periodLines(from, to);
    return { t: (hrs ? `Últimas ${hrs[1]} horas` : /ontem/.test(n) ? 'Ontem' : /hoje/.test(n) ? 'Hoje' : 'Últimas 8 horas') + (L.length ? '' : ': sem registos'), x: L.map(l => l[1]).join(' ') };
  }
  if (/quant\w* leite.*(reserva|congelad|frigorif)|reserva de leite|leite (na|em) reserva/.test(n)) { const bs = bags(); return bs.length ? { t: `Reserva: ${dc(r1(sum(bs, 'ml')))}${UM} ml em ${bs.length} ${bs.length === 1 ? 'porção' : 'porções'}`, x: `A usar primeiro: ${dc(bs[0].ml)}${UM} ml (${STASH_LOC[bagLoc(bs[0])]}), até ${dmy(bagEnd(bs[0])).slice(0, 5)} às ${hm(bagEnd(bs[0]))}.` } : { t: 'A reserva está vazia', x: '' }; }
  if (/(proxim\w*|que|qual) (o )?(lado|mama)|que lado|qual lado/.test(n)) { const g = feedGap(), lf = list('feed')[0]; return { t: 'Próximo lado: ' + sideName(nextSide()).toLowerCase(), x: 'Sugestão a partir da última mamada registada.' + (g && lf ? ` Próxima refeição provável por volta das ${hm(lf.ts + g)}.` : '') }; }
  if (/proxim\w* (refeic|mamad|biber)|quando (volta a comer|come outra vez|deve comer)/.test(n)) { const g = feedGap(), lf = list('feed')[0]; return g && lf ? { t: 'Próxima refeição por volta das ' + hm(lf.ts + g), x: `O intervalo típico nas últimas 48 horas foi de ${dur(g)}. A última começou às ${hm(lf.ts)}.` } : { t: 'Ainda não há registos suficientes', x: 'São precisas pelo menos 5 refeições nas últimas 48 horas para estimar a próxima.' }; }
  if (/ultim\w* (refeic|mamad|biber|vez que (comeu|mamou))|quando (foi que )?(comeu|mamou)|ha quanto tempo (comeu|mamou|nao come|nao mama)/.test(n)) { const f = list('feed')[0]; return f ? { t: 'Última refeição ' + ago(f.ts), x: describe(f).filter(Boolean).join(' · ') } : { t: 'Ainda não há refeições registadas', x: '' }; }
  if (/ultim\w* (fralda|xixi|coco)|quando (fez|foi).*(xixi|coco|fralda)|ha quanto tempo.*(xixi|coco)/.test(n)) { const w = list('nappy').find(x => x.w), d = list('nappy').find(x => x.d); return { t: /coco/.test(n) ? (d ? 'Último cocó ' + ago(d.ts) : 'Ainda não há cocó registado') : (w ? 'Último xixi ' + ago(w.ts) : 'Ainda não há xixi registado'), x: (w ? 'Xixi: ' + ago(w.ts) + '. ' : '') + (d ? 'Cocó: ' + ago(d.ts) + (d.col ? ', ' + lab(d.col) : '') + '.' : '') }; }
  if (/quant\w* (ml|mililitros|leite)|quanto (bebeu|tomou)/.test(n)) return { t: `${when}: ${mlN(t.ml)} ml de biberão`, x: `${t.bottle} ${t.bottle === 1 ? 'biberão' : 'biberões'}` + (t.breast ? ` e ${t.breast} ${t.breast === 1 ? 'vez ao peito' : 'vezes ao peito'} (${Math.round(t.breastMin)} min)` : '') + '.' };
  if (/quant\w* (refeic|mamad|biber|vezes (comeu|mamou))|quantas vezes (comeu|mamou)/.test(n)) return { t: `${when}: ${t.feeds} ${t.feeds === 1 ? 'refeição' : 'refeições'}`, x: `${t.breast} ao peito${t.breastMin ? ' (' + Math.round(t.breastMin) + ' min)' : ''} e ${t.bottle} de biberão (${t.ml}${UM} ml).` };
  if (/quanto (tempo )?(dormiu|dorme)|quantas horas.*(dorm|sono)|sono (de )?(hoje|ontem)/.test(n)) return { t: `${when}: ${dur(t.sleep)} de sono`, x: `Sono mais longo: ${dur(t.longest)}.` };
  if (/quant\w* (fralda|xixi|coco)/.test(n)) return { t: `${when}: ${t.wet} com xixi e ${t.dirty} com cocó`, x: `Nas últimas 24 horas: ${list('nappy').filter(x => x.w && now - x.ts < DAY).length} com xixi.` };
  if (/(vitamina|medic|gotas).*(dei|dada|dado|tomou|ja|hoje)|(dei|ja|tomou).*(vitamina|medic|gotas)/.test(n)) { const m = medList(); return m.length ? { t: m.map(x => x.m.name + ': ' + (x.last && x.last.ts >= day0(now) ? 'dada hoje às ' + hm(x.last.ts) : 'ainda não foi dada hoje')).join(' · '), x: m.filter(x => x.last).map(x => `Última toma de ${x.m.name}: ${dmy(x.last.ts)} ${hm(x.last.ts)}, por ${who(x.last.by)}.`).join(' ') } : { t: 'Não há medicação configurada', x: 'Adiciona-a nas Definições.' }; }
  if (/quanto pesa|ultimo peso|\bpeso\b.*(atual|agora|ultimo)|percentil/.test(n)) { const g = list('growth').find(x => x.kg), dob = dobMs(); if (!g) return { t: 'Ainda não há pesos registados', x: 'Regista-os em Saúde → Crescimento.' }; const b = dob != null ? band('kg', (g.ts - dob) / DAY / 30.4375, g.kg) : ''; return { t: `Último peso: ${dc(g.kg)}${UM} kg (${dmy(g.ts)})`, x: b ? `Está ${b} das curvas da OMS para ${whoSex()}.` : '' }; }
  if (/proxim\w* (consulta|vacina)|quando e a (consulta|vacina)/.test(n)) { const dob = dobMs(), vax = /vacina/.test(n), it = list('appt').filter(r => !r.done && (!vax || r.cat === 'vax') && (vax || r.cat !== 'vax') && (r.date || dob != null && r.m > 0)).map(r => ({ r, due: r.date || addDays(dob, Math.round(r.m * 30.4375)) })).sort((a, b) => a.due - b.due)[0]; return it ? { t: (vax ? 'Próxima vacina' : 'Próxima consulta') + ': ' + dmy(it.due), x: it.r.title + (it.r.date ? '' : ' (data prevista, por confirmar).') } : { t: 'Sem datas previstas', x: 'Define a data de nascimento nas Definições para ver as datas previstas.' }; }
  if (/que idade|quantos dias tem|quantas semanas tem|quantos meses tem/.test(n)) return { t: ageText(), x: '' };
  return null;
}

// ---------- screens ----------
const LVL = { watch: 'A acompanhar', good: 'Tudo bem', tip: 'Sugestão' };
function tipCard(i, compact) {
  return `<div class="card tipc ${i.lvl}" style="--c:${colOf(i.k)}"><div class="tiph"><span class="d">${ic(i.k)}</span><div><small>${LVL[i.lvl]}</small><b>${esc(i.t)}</b></div></div>${compact ? '' : `<p>${esc(i.x)}</p>${i.kb && kbGet(i.kb) ? `<button class="btn sm" data-a="kb" data-v="${i.kb}">Saber mais</button>` : ''}`}</div>`;
}
function kbBody(e) {
  let h = '', ul = false;
  for (const l of e.b) { const li = l.startsWith('• '); if (li && !ul) { h += '<ul class="flags">'; ul = true; } if (!li && ul) { h += '</ul>'; ul = false; } h += li ? `<li>${esc(l.slice(2))}</li>` : `<p>${esc(l)}</p>`; }
  return h + (ul ? '</ul>' : '');
}
const callRow = () => `<div class="row"><a class="btn red" style="flex:1" href="tel:112">Ligar 112</a><a class="btn red" style="flex:1" href="tel:808242424">SNS 24 · 808 24 24 24</a></div><button class="btn wide" style="margin-top:.5rem" data-a="emcard">O que dizer ao telefone</button>`;
const kbFoot = e => `<small class="src"><span>Referência:</span> <span data-notr>${esc(e.src)}</span>. <span>Orientação geral, não substitui o pediatra.</span></small>`;
function vAssist() {
  const subs = [['ask', 'Perguntar'], ['tips', 'Sugestões'], ['guide', 'Guia']], age = ageDays();
  let h = `<button class="back" data-a="tab" data-v="home">‹ Hoje</button><div class="sub">${subs.map(([k, l]) => `<button data-a="asub" data-v="${k}" class="${asub === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if (asub === 'trends') { hsub = 'week'; return h + vGraphs(); }
  if (asub === 'tips') {
    const ins = insights(), real = ins.filter(i => i.pr > 10);
    h += `<p class="mute intro">Sugestões calculadas neste telemóvel a partir dos registos. Não é um médico e não faz diagnósticos.</p>`;
    if (!real.length) h += `<div class="card empty">Ainda há poucos registos. As sugestões aparecem ao fim de um ou dois dias de utilização.</div>`;
    h += ins.map(i => tipCard(i)).join('');
  } else if (asub === 'ask') {
    const ex = ['Quando foi a última refeição?', 'Quanto dormiu hoje?', 'Como conservar leite materno?', 'Quantas fraldas molhadas são normais?', 'Qual é o próximo lado?', 'O que fazer com as cólicas?'];
    h += `<div class="card"><label class="f" style="margin:0"><span>Pergunta sobre os registos ou sobre cuidados ao bebé</span><div class="row"><input type="text" id="askq" value="${esc(askQ)}" placeholder="Escreve a tua pergunta" enterkeyhint="search" autocomplete="off" style="flex:1"><button class="btn pri" data-a="ask">Perguntar</button></div></label></div>`;
    if (!askQ) h += `<h2>Experimenta</h2><div class="chips">${ex.map(q => `<button data-a="askex">${esc(q)}</button>`).join('')}</div>`;
    else {
      const n = kbNorm(askQ), da = dataAnswer(askQ), res = kbSearch(askQ, age), alarm = KB_ALARM.test((typeof nluHues === 'function' ? nluHues : x => x)(n, askQ));
      if (alarm) h += `<div class="alert red" role="alert"><b>Se o bebé parecer doente ou for uma emergência, não esperes</b>Liga 112 ou contacta o SNS 24. Com menos de 3 meses, 38,0 °C ou mais precisa sempre de avaliação médica rápida.${callRow()}</div>`;
      if (da) h += `<div class="card tipc good" style="--c:var(--sleep)"><div class="tiph"><span class="d">${ic('hist')}</span><div><small>Dos teus registos</small><b>${esc(da.t)}</b></div></div>${da.x ? `<p>${esc(da.x)}</p>` : ''}</div>`;
      if (res.length) h += res.map((e, i) => i === 0 && !da ? `<div class="card kbc"><small>${esc(e.topic)}</small><h3>${esc(e.t)}</h3>${kbBody(e)}${e.urgent && !alarm ? callRow() : ''}${kbFoot(e)}</div>` : `<button class="card kbl" data-a="kb" data-v="${e.id}"><small>${esc(e.topic)}</small><b>${esc(e.t)}</b><span>${esc(e.b[0])}</span></button>`).join('');
      if (!da && !res.length) h += `<div class="card empty">Não encontrei nada sobre isso no guia. Tenta outras palavras, ou junta a pergunta à lista para a consulta.<div class="row" style="justify-content:center;margin-top:.7rem"><button class="btn sm pri" data-a="askadd">Juntar às perguntas para a consulta</button></div></div>`;
      else h += `<div class="row" style="margin:.2rem 0 .8rem"><button class="btn sm" data-a="askadd">Juntar às perguntas para a consulta</button><button class="btn sm" data-a="askclear">Nova pergunta</button></div>`;
    }
    h += `<p class="mute intro">Respostas vindas dos teus registos e de um guia interno guardado no telemóvel. Nada é enviado para fora. Não substitui o pediatra nem o SNS 24.</p>`;
  } else {
    const now = KB.filter(e => age != null && e.stage && age >= e.min && age <= e.max);
    h += `<div class="chips" style="margin-bottom:.8rem"><button data-a="gtopic" data-v="" class="${guideTopic ? '' : 'on'}">Tudo</button>${KB_TOPICS.map(t => `<button data-a="gtopic" data-v="${t}" class="${guideTopic === t ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    if (!guideTopic && now.length) h += `<h2>Para esta idade</h2><div class="card">${now.map(kbRow).join('')}</div>`;
    for (const t of KB_TOPICS.filter(t => !guideTopic || t === guideTopic)) h += `<h2>${t}</h2><div class="card">${KB.filter(e => e.topic === t).map(kbRow).join('')}</div>`;
    h += `<p class="mute intro" data-t>${tx('{n} temas, com valores de referência de entidades de saúde (OMS, SPP, DGS, NHS, CDC, AAP, ESPGHAN)', { n: KB.length })}. ${tx('Orientação geral, não substitui o pediatra')}.</p>`;
  }
  return h;
}
const kbRow = e => `<div class="chk kbr" data-a="kb" data-v="${e.id}" tabindex="0" role="button"><div class="b"><b>${esc(e.t)}</b></div><span class="chev" aria-hidden="true">›</span></div>`;
function assistHome() {
  const top = insights().filter(i => i.pr >= 40).slice(0, 2);
  return top.length ? `<h2 class="h2row">Sugestões<button class="btn sm" data-a="totips">Ver todas</button></h2>` + top.map(i => `<button class="card tipc ${i.lvl} tap" style="--c:${colOf(i.k)}" data-a="totips"><div class="tiph"><span class="d">${ic(i.k)}</span><div><small>${LVL[i.lvl]}</small><b>${esc(i.t)}</b></div><span class="chev" aria-hidden="true">›</span></div></button>`).join('') : `<button class="btn wide" style="margin-bottom:.75rem" data-a="totips">Sugestões e guia</button>`;
}
const ASSIST_ACTIONS = {
  asub(d) { if (asub !== d.v) enter = true; asub = d.v; render(true); },
  totips() { enter = true; tabTap = true; tab = 'chart'; asub = 'tips'; render(true); scrollTo({ top: 0 }); },
  gtopic(d) { guideTopic = d.v; enter = true; render(true); },
  ask() { const el = $('#askq'); askQ = (el ? el.value : '').trim().slice(0, 200); if (el) el.blur(); enter = true; render(true); },
  askex(d, el) { askQ = el.textContent; enter = true; render(true); },
  askclear() { askQ = ''; render(true); const el = $('#askq'); if (el) el.focus(); },
  askadd() { if (!askQ) return; if (!list('q').some(q => q.text === askQ)) put({ id: newId(), k: 'q', text: askQ }); toast('Pergunta guardada para a consulta'); },
  kb(d) { const e = kbGet(d.v); if (e) openSheet(`<h3>${esc(e.t)}<button class="btn sm" data-a="close">Fechar</button></h3>${kbBody(e)}${e.urgent ? callRow() : ''}${kbFoot(e)}`); }
};
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'askq') { e.preventDefault(); ASSIST_ACTIONS.ask(); } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.kbr')) { e.preventDefault(); e.target.click(); } });
