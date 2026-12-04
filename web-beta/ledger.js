'use strict';
/* Free-text log: "fez xixi às 3, mamou 15 minutos às 3 e 20 e vomitou às 4" becomes several records.
   Rules only, on the phone. Nothing is saved until the person confirms; what is not understood becomes a note. */
const LG = {
  pt: {
    verbs: 'fez|fiz|mamou|mama|bebeu|tomou|comeu|vomitou|bolcou|dormiu|adormeceu|acordou|dei|demos|tirei|extrai|mudei|troquei|tem|teve|pesa|pesou|mede|chorou|tossiu|biberao|febre|temperatura|sesta|esta',
    then: 'e depois|depois|a seguir|e a seguir',
    at: /\b(?:as|a|pelas|la para as) (\d{1,2})(?: ?[:h] ?(\d{2})?| horas?)?(?: e (\d{1,2}|meia|um quarto))?(?! ?(?:min|ml|kg|g\b|cm|graus|horas? de))/,
    range: /\bdas? (\d{1,2})(?: ?[:h] ?(\d{2})?)?(?: e (\d{1,2}|meia))? (?:as|ate as|a) (\d{1,2})(?: ?[:h] ?(\d{2})?)?(?: e (\d{1,2}|meia))?/,
    ago: /\bha (?:cerca de |uns |umas )?(\d+(?:p\d)?|uma?|meia|duas|dois|tres) ?(h|hora|min|m\b)/, agoHalf: /\bha (?:uma )?hora e meia/,
    yest: /\bontem\b/, pm: /da tarde|da noite|a tarde|a noite/, am: /da manha|da madrugada|de manha|de madrugada/, noon: /meio[ -]dia/, midn: /meia[ -]noite/, now: /\bagora\b/,
    half: /^(meia|media)$/, quarter: /quarto/, hourW: /^h/, andHalf: / e meia/,
    num: { um: 1, uma: 1, meia: 0.5, duas: 2, dois: 2, tres: 3 },
    durMin: /(\d+(?:p\d)?|uma?|duas|dois|tres) ?(?:min\w*|m\b)/, durH: /(\d+(?:p\d)?|uma?|meia|duas|dois|tres) ?(?:horas?|h\b)/,
    wet: /xixi|molhad|urin/, dirty: /coco|suj|fezes|caca/, nappy: /fralda/,
    breast: /mamou|mamada|\bmama\b|mamar|peito|amament/, left: /esquerd/, right: /direit/,
    bottle: /biberao|mamadeira|bebeu|\bml\b|mililitros|onca|\boz\b/, bm: /matern|do peito/, fo: /formula|artificial|em po/,
    solid: /comeu|papa|sopa|fruta|pure|iogurte|bolacha/, slept: /dormiu|sesta|dormida/, asleep: /adormeceu|foi dormir|a dormir|deitei|deitamos/, woke: /acord/,
    temp: /temperatura|febre|graus/, med: /vitamina|medic|gotas|remedio|xarope|paracetamol|ben-?u-?ron|brufen|supositorio/,
    sym: /vomit|bolc|toss|diarreia|ranho|nariz|mancha|borbulha|chorou|choro|colica|soluc|engasg|sangue|irritad|rabugent|prisao de ventre|obstip/,
    tummy: /bruco|barriga para baixo/, pump: /tirei|extrai|extracao|bomba/, weight: /pesa|pesou|peso/, len: /mede|mediu|comprimento/
  },
  en: {
    verbs: 'had|did|fed|nursed|drank|took|ate|threw|vomited|spit|slept|fell|woke|gave|pumped|changed|has|weighs|cried|coughed|bottle|fever|temperature|nap|is',
    then: 'and then|then|after that',
    at: /\b(?:at|around|about) (\d{1,2})(?: ?[:.] ?(\d{2}))?()(?! ?(?:min|ml|oz|kg|lb|degrees|hours?))/,
    range: /\bfrom (\d{1,2})(?: ?[:.] ?(\d{2}))?() (?:to|until|till) (\d{1,2})(?: ?[:.] ?(\d{2}))?()/,
    ago: /\b(\d+(?:p\d)?|an?|one|half an|two|three) ?(h|hour|min|m\b)\w* ago/, agoHalf: /an hour and a half ago/,
    yest: /\byesterday\b/, pm: /\bpm\b|p\.m|in the afternoon|in the evening|at night|tonight/, am: /\bam\b|a\.m|in the morning/, noon: /\bnoon\b|midday/, midn: /midnight/, now: /\bnow\b/,
    half: /^half/, quarter: /quarter/, hourW: /^h/, andHalf: / and a half/,
    num: { a: 1, an: 1, one: 1, 'half an': 0.5, half: 0.5, two: 2, three: 3 },
    durMin: /(\d+(?:p\d)?|an?|one|two|three) ?(?:min\w*|m\b)/, durH: /(\d+(?:p\d)?|an?|one|half an|two|three) ?(?:hours?|hrs?|h\b)/,
    wet: /\bwee|\bpee|wet|urin/, dirty: /poo|dirty|stool|soiled/, nappy: /nappy|diaper/,
    breast: /breast|nursed|nursing|\bfed\b|feed\b/, left: /left/, right: /right/,
    bottle: /bottle|drank|\bml\b|\boz\b|ounce/, bm: /breast ?milk|expressed/, fo: /formula/,
    solid: /\bate\b|puree|porridge|fruit|yogh?urt|solids/, slept: /slept|\bnap\b|napped/, asleep: /fell asleep|asleep|went to sleep|put (him|her|baby) down/, woke: /woke|awake/,
    temp: /temperature|fever|degrees/, med: /vitamin|medic|drops|syrup|paracetamol|calpol|ibuprofen|tylenol/,
    sym: /vomit|threw up|spit ?up|posset|cough|diarrh|runny|snot|rash|spots|cried|crying|colic|hiccup|chok|blood|fussy|constipat/,
    tummy: /tummy/, pump: /pumped|expressed|pump\b/, weight: /weigh/, len: /measures|length|long\b/
  },
  es: {
    verbs: 'hizo|hice|mamo|bebio|tomo|comio|vomito|durmio|se durmio|desperto|se desperto|di|dimos|saque|cambie|tiene|tuvo|pesa|peso|mide|lloro|tosio|biberon|fiebre|temperatura|siesta|esta',
    then: 'y despues|despues|y luego|luego',
    at: /\b(?:a las?|sobre las?|hacia las?) (\d{1,2})(?: ?[:h] ?(\d{2})?)?(?: y (\d{1,2}|media|cuarto))?(?! ?(?:min|ml|kg|g\b|cm|grados|horas? de))/,
    range: /\bde (\d{1,2})(?: ?[:h] ?(\d{2})?)?(?: y (\d{1,2}|media))? a (\d{1,2})(?: ?[:h] ?(\d{2})?)?(?: y (\d{1,2}|media))?/,
    ago: /\bhace (?:unos |unas )?(\d+(?:p\d)?|una?|media|dos|tres) ?(h|hora|min|m\b)/, agoHalf: /hace (?:una )?hora y media/,
    yest: /\bayer\b/, pm: /de la tarde|de la noche|por la tarde|por la noche/, am: /de la manana|de la madrugada|por la manana/, noon: /mediodia/, midn: /medianoche/, now: /\bahora\b/,
    half: /^media$/, quarter: /cuarto/, hourW: /^h/, andHalf: / y media/,
    num: { un: 1, una: 1, media: 0.5, dos: 2, tres: 3 },
    durMin: /(\d+(?:p\d)?|una?|dos|tres) ?(?:min\w*|m\b)/, durH: /(\d+(?:p\d)?|una?|media|dos|tres) ?(?:horas?|h\b)/,
    wet: /\bpis\b|pipi|mojad|orin/, dirty: /caca|suci|heces/, nappy: /panal/,
    breast: /mamo|mamar|pecho|\bteta|amamant/, left: /izquierd/, right: /derech/,
    bottle: /biberon|bebio|\bml\b|mililitros/, bm: /matern/, fo: /formula|artificial/,
    solid: /comio|papilla|pure|fruta|yogur/, slept: /durmio|siesta/, asleep: /se durmio|a dormir|lo acoste|la acoste/, woke: /despert/,
    temp: /temperatura|fiebre|grados/, med: /vitamina|medic|gotas|jarabe|paracetamol|apiretal|ibuprofeno|dalsy/,
    sym: /vomit|regurgit|tos\b|tosio|diarrea|mocos|nariz|mancha|granitos|lloro|llanto|colico|hipo|atragant|sangre|irritable|estrenim/,
    tummy: /boca abajo/, pump: /saque|extraje|extraccion|sacaleches/, weight: /pesa|peso/, len: /mide|midio|longitud/
  },
  fr: {
    verbs: 'a fait|a tete|a bu|a pris|a mange|a vomi|a regurgite|a dormi|s.est endormi|s.est reveille|j.ai donne|j.ai tire|j.ai change|a eu|pese|mesure|a pleure|a tousse|il a|elle a|biberon|fievre|temperature|sieste|est',
    then: 'et puis|puis|ensuite|et ensuite|apres',
    at: /\b(?:a|vers) (\d{1,2}) ?(?:h|heures?|:) ?(\d{2})?(?: et (demie?|quart))?/,
    range: /\bde (\d{1,2}) ?(?:h|heures?|:) ?(\d{2})?(?: et (demie?))? a (\d{1,2}) ?(?:h|heures?|:) ?(\d{2})?(?: et (demie?))?/,
    ago: /\bil y a (?:environ )?(\d+(?:p\d)?|une?|une demi|deux|trois) ?-?(h|heure|min|m\b)/, agoHalf: /il y a une heure et demie/,
    yest: /\bhier\b/, pm: /de l apres[ -]midi|du soir|cet apres[ -]midi|ce soir/, am: /du matin|ce matin/, noon: /\bmidi\b/, midn: /minuit/, now: /maintenant/,
    half: /^demie?$/, quarter: /quart/, hourW: /^h/, andHalf: / et demie?/,
    num: { un: 1, une: 1, 'une demi': 0.5, deux: 2, trois: 3 },
    durMin: /(\d+(?:p\d)?|une?|deux|trois) ?(?:min\w*|m\b)/, durH: /(\d+(?:p\d)?|une?|une demi|deux|trois) ?-?(?:heures?|h\b)/,
    wet: /pipi|mouill|urin/, dirty: /caca|selles|sale/, nappy: /couche/,
    breast: /tete|\bsein|allait/, left: /gauche/, right: /droit/,
    bottle: /biberon|a bu|\bml\b|millilitres/, bm: /maternel/, fo: /infantile|artificiel|en poudre/,
    solid: /a mange|puree|compote|fruit|yaourt/, slept: /a dormi|sieste/, asleep: /endormi|couche a|au lit/, woke: /reveil/,
    temp: /temperature|fievre|degres/, med: /vitamine|medic|gouttes|sirop|paracetamol|doliprane|advil/,
    sym: /vomi|regurgit|touss|toux|diarrhee|morve|nez|bouton|tache|pleure|pleurs|colique|hoquet|etouff|sang|grognon|constip/,
    tummy: /sur le ventre/, pump: /tire|tirage|tire-lait/, weight: /pese|poids/, len: /mesure|taille/
  }
};
LG['pt-BR'] = LG.pt;
const lgNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(\d)[.,](\d)/g, '$1p$2').replace(/['’]/g, ' ').replace(/\s+/g, ' ').trim();
const lgNum = (L, t) => t == null ? null : L.num[t] != null ? L.num[t] : parseFloat(String(t).replace('p', '.'));
function lgSplit(text, L) {
  // split on an accent-free copy of the same length, then cut the original at the same places
  text = String(text || '').slice(0, 600); const flat = text.replace(/[\u00C0-\u024F]/g, c => c.normalize('NFD')[0] || c).toLowerCase();
  const sep = new RegExp(`\\s*[;\\n]+\\s*|\\.(?!\\d)\\s*|,(?!\\d)\\s*|\\s+(?:${L.then})\\s+|\\s+(?:e|and|y|et)\\s+(?=(?:${L.verbs})\\b)`, 'g');
  const out = []; let i = 0, m;
  while ((m = sep.exec(flat))) { if (m[0] === '') { sep.lastIndex++; continue; } out.push(text.slice(i, m.index)); i = m.index + m[0].length; }
  out.push(text.slice(i));
  return out.map(x => x.trim()).filter(x => x.length > 1).slice(0, 12);
}
// Clock reading "3", "3 e 20", "15h30" to a timestamp: the most recent such moment that is not in the future.
function lgClock(L, n, h, m, w, now, day) {
  h = +h; let mi = m != null && m !== '' ? +m : 0;
  if (w) mi = L.half.test(w) ? 30 : L.quarter.test(w) ? 15 : +w || 0;
  if (!(h >= 0 && h <= 24) || !(mi >= 0 && mi < 60)) return null;
  if (h === 24) h = 0;
  const base = new Date(day != null ? day : now); base.setHours(0, 0, 0, 0);
  const mk = hh => base.getTime() + hh * 3600e3 + mi * 60e3;
  if (L.pm.test(n) && h < 12) h += 12; else if (L.am.test(n) && h === 12) h = 0;
  const fixed = h > 12 || L.pm.test(n) || L.am.test(n) || day != null;
  let t = mk(h); lgClock.amb = !fixed && h <= 12;
  if (!fixed && h <= 12) { const c = [mk(h % 12 + 12), mk(h % 12), mk(h % 12 + 12) - 864e5, mk(h % 12) - 864e5].filter(x => x <= now + 5 * 60e3); t = c.length ? Math.max(...c) : t; }
  else if (t > now + 5 * 60e3 && day == null) t -= 864e5;
  return t;
}
function lgTime(L, n, now) {
  const day = L.yest.test(n) ? now - 864e5 : null; let m, out = { n };
  const cut = x => { out.n = out.n.replace(x, ' ').replace(/\s+/g, ' ').trim(); };
  if ((m = L.range.exec(n))) { const a = lgClock(L, n, m[1], m[2], m[3], now, day), b = lgClock(L, n, m[4], m[5], m[6], now, day); if (a != null && b != null) { cut(m[0]); out.ts = a > b ? a - 864e5 : a; out.end = b; if (out.end - out.ts > 16 * 3600e3) out.ts += 12 * 3600e3; return out; } }
  if (L.agoHalf.test(n)) { cut(L.agoHalf); out.ts = now - 90 * 60e3; return out; }
  if ((m = L.ago.exec(n))) { const v = lgNum(L, m[1]); if (v > 0) { cut(m[0]); out.ts = now - v * (L.hourW.test(m[2]) ? 3600e3 : 60e3); return out; } }
  if (L.noon.test(n)) { cut(L.noon); out.ts = lgClock(L, n, 12, 0, null, now, day != null ? day : now); if (out.ts > now && day == null) out.ts -= 864e5; return out; }
  if (L.midn.test(n)) { cut(L.midn); out.ts = lgClock(L, n, 0, 0, null, now, day != null ? day : now); return out; }
  if ((m = /\b(\d{1,2}) ?[:h] ?(\d{2})\b/.exec(n)) || (m = L.at.exec(n))) { const t = lgClock(L, n, m[1], m[2], m[3], now, day); if (t != null) { cut(m[0]); out.ts = t; return out; } }
  if (day != null) out.ts = day;
  return out;
}
function lgDur(L, n) {
  let ms = 0, m; let rest = n;
  if ((m = L.durH.exec(rest))) { ms += lgNum(L, m[1]) * 3600e3; if (L.andHalf.test(rest.slice(m.index + m[0].length, m.index + m[0].length + 14))) ms += 1800e3; rest = rest.replace(m[0], ' '); }
  if ((m = L.durMin.exec(rest))) { ms += lgNum(L, m[1]) * 60e3; rest = rest.replace(m[0], ' '); }
  return { ms, rest };
}
function ledgerParse(text, now) {
  now = now || Date.now(); const L = LG[typeof LANG === 'string' && LG[LANG] ? LANG : 'pt'], out = []; let last = null;
  for (const raw of lgSplit(text, L)) {
    lgClock.amb = false; const t = lgTime(L, lgNorm(raw), now), amb = lgClock.amb && t.end == null, n = t.n, has = t.ts != null, ts = Math.min(has ? t.ts : last != null ? last : now, now);
    if (has) last = ts;
    const d = lgDur(L, n), nums = [...d.rest.matchAll(/\d+(?:p\d+)?/g)].map(x => parseFloat(x[0].replace('p', '.'))), pick = (lo, hi) => nums.find(v => v >= lo && v <= hi);
    const mark = out.length; const add = (k, o) => out.push({ k, ts, ...o });
    const txt = raw.replace(/\s+/g, ' ').trim().slice(0, 300);
    const vol = () => { const v = pick(IMPERIAL ? 0.5 : 10, IMPERIAL ? 14 : 400); return v == null ? null : IMPERIAL ? uOut('ml', v) : v; };
    if (L.temp.test(n) && pick(34, 43) != null || /^\D*\d\dp\d\D*$/.test(d.rest) && pick(35, 42) != null && !L.bottle.test(n)) add('temp', { c: pick(34, 43) });
    else if (IMPERIAL && L.temp.test(n) && pick(93, 109) != null) add('temp', { c: uOut('c', pick(93, 109)) });
    else if (L.weight.test(n) && (pick(1.5, 25) != null || pick(1500, 25000) != null)) { const g = pick(1500, 25000); add('growth', { kg: g != null ? g / 1000 : IMPERIAL ? uOut('kg', pick(3, 55)) : pick(1.5, 25) }); }
    else if (L.len.test(n) && pick(30, 110) != null) add('growth', { cm: pick(30, 110) });
    else if (L.pump.test(n) && vol() != null) add('pump', { ml: vol(), side: L.left.test(n) ? 'L' : L.right.test(n) ? 'R' : 'B', ...(d.ms ? { dur: Math.round(d.ms / 60e3) } : {}) });
    else if (L.woke.test(n)) { const r = running('sleep'); if (r && ts > r.ts) out.push({ ...r, end: ts, _upd: 1 }); else add('note', { text: txt }); }
    else if (L.slept.test(n) && (d.ms || t.end)) { if (t.end) add('sleep', { ts: t.ts, end: Math.min(t.end, now) }); else if (has) add('sleep', { end: Math.min(ts + d.ms, now) }); else out.push({ k: 'sleep', ts: (last != null ? last : now) - d.ms, end: last != null ? last : now }); }
    else if (L.asleep.test(n) || L.slept.test(n)) { if (running('sleep') || out.some(x => x.k === 'sleep' && !x.end)) add('note', { text: txt }); else add('sleep', {}); }
    else if (L.breast.test(n) && !L.bottle.test(n.replace(L.bm, ''))) { const side = L.left.test(n) ? 'L' : L.right.test(n) ? 'R' : nextSide(), min = Math.max(1, Math.round((d.ms || 10 * 60e3) / 60e3)); const st = has || !d.ms ? ts : ts - d.ms; out.push({ k: 'feed', m: 'breast', ts: st, end: Math.min(st + min * 60e3, now), lm: side === 'L' ? min : 0, rm: side === 'R' ? min : 0, s0: side, s1: side }); }
    else if (L.bottle.test(n) && vol() != null) add('feed', { m: 'bottle', ml: vol(), milk: L.bm.test(n) ? 'breast' : L.fo.test(n) ? 'formula' : LS.get('milk', 'formula') });
    else if (L.wet.test(n) || L.dirty.test(n) || L.nappy.test(n)) { const w = L.wet.test(n), dd = L.dirty.test(n); add('nappy', { w: w || !dd ? 1 : 0, d: dd ? 1 : 0 }); }
    else if (L.tummy.test(n)) add('tummy', { end: Math.min(ts + (d.ms || 5 * 60e3), now + 1) });
    else if (L.med.test(n)) { const ms = S().meds.filter(x => x.name), hit = ms.find(x => n.includes(lgNorm(x.name).split(' ')[0])) || (/vitamin/.test(n) && ms.find(x => /vitamin/i.test(x.name))); add('med', hit ? { mid: hit.id, name: hit.name } : { name: txt.slice(0, 60) }); }
    else if (L.sym.test(n) || L.temp.test(n)) add('sym', { text: txt });
    else if (L.solid.test(n)) add('feed', { m: 'solid', food: txt.slice(0, 80) });
    else add('note', { text: txt });
    for (let j = mark; j < out.length; j++) { out[j]._t = has; out[j]._amb = has && amb; }
  }
  // "às 3 ... às 3 e 20 ... às 4": a 12-hour reading that lands after the next stated time belongs to the earlier half of the day
  for (let i = out.length - 2; i >= 0; i--) { const a = out[i], nx = out.slice(i + 1).find(x => x._t && !x._upd); if (a._amb && !a._upd && nx && a.ts > nx.ts && a.ts - 12 * 3600e3 <= nx.ts) { a.ts -= 12 * 3600e3; if (a.end != null) a.end -= 12 * 3600e3; } }
  for (const r of out) { delete r._t; delete r._amb; }
  return out.map(r => { if (r.end != null && r.end <= r.ts) r.end = r.ts + 60e3; return r; });
}

// ---------- the bar and the confirmation sheet ----------
let lgDraft = [];
const lgIsQuestion = s => /\?\s*$/.test(s) || /^(quando|quanto|quantas|quantos|qual|como|porque|o que|que |posso|devo|when|how|what|which|why|can |should|cuando|cuanto|cual|que |puedo|comment|combien|quel|quand|pourquoi|est-ce)/i.test(s.trim());
function lgDayLabel(ts) { const d = day0(ts), t = day0(Date.now()); return (d === t ? 'Hoje' : d === addDays(t, -1) ? 'Ontem' : dmy(ts)); }
function lgSheet() {
  if (!lgDraft.length) { document.body.classList.remove('open'); return; }
  openSheet(`<h3>${lgDraft.length === 1 ? 'Percebi 1 registo' : `Percebi ${lgDraft.length} registos`}<button class="btn sm" data-a="close">Cancelar</button></h3>
    <div class="card menu lgl">${lgDraft.map((r, i) => { const [a, b] = describe(r); return `<div class="lgrow" style="--c:var(--${r.k === 'growth' ? 'nappy' : r.k})"><span class="d">${ic(r.k === 'growth' ? 'growth' : r.k)}</span><span class="b"><b data-t>${esc(r._upd ? tr('Acordou') : a)}</b>${b ? `<span data-t>${esc(b)}</span>` : ''}<span>${lgDayLabel(r._upd ? r.end : r.ts)}</span></span><input type="time" data-lgt="${i}" value="${hm(r._upd ? r.end : r.ts)}" aria-label="Hora"><button class="x" data-a="lgdel" data-v="${i}" aria-label="Remover">×</button></div>`; }).join('')}</div>
    <button class="btn pri wide" data-a="lgsave">${lgDraft.length === 1 ? 'Guardar' : `Guardar ${lgDraft.length} registos`}</button>
    <small class="mute" style="display:block;margin-top:.7rem">Confirma as horas. Depois de guardar, podes corrigir qualquer registo tocando nele no Diário.</small>`);
}
function lgSubmit(text, voice) {
  text = String(text || '').trim(); if (!text) return;
  if (ASK_ON()) {
    // the new assistant takes questions; what happened goes on to be logged as before
    const P = nluParse(text, null, { vocab: LS.get('askVocab', {}) });
    if (lgIsQuestion(text) || P.q || ['chat', 'alarm', 'help'].includes(P.intent)) return askOpen(text.slice(0, 300));
  }
  if (lgIsQuestion(text)) { askQ = text.slice(0, 200); enter = true; tab = 'chart'; asub = 'ask'; render(true); scrollTo({ top: 0 }); return; }
  if (!me || VIEWER()) return;
  const need = lgwNeeds(text), draft = ledgerParse(text);
  // unsure or a detail missing: Gemini Nano on the phone, when there is one (at most 2.5 s, then as before)
  if (typeof NANO_ON === 'function' && NANO_ON() && nanoWanted(draft, need, text)) return lgNano(text, voice, need, draft);
  if (need) return lgwStart(need, text, voice); // details missing: ask, at most 3 questions
  lgDraft = draft; lgSheet();
}
// What the model understood never goes straight in: one record with a detail missing gets the follow-up questions,
// and everything ends in the confirmation sheet. No answer in time, or a wrong one: nlu.js, as if nothing happened.
async function lgNano(text, voice, need, draft) {
  const bar = $('#lbar'); if (bar) bar.classList.add('busy');
  let c = null; try { c = await nanoUnderstand(text, Date.now()); } catch (e) { c = null; }
  if (bar) bar.classList.remove('busy');
  if (!c) { if (need) return lgwStart(need, text, voice); lgDraft = draft; return lgSheet(); }
  if (c.recs.length === 1 && c.miss.length && ASK_ON()) return lgwStart(c.miss[0], text, voice, c.miss[0]);
  lgDraft = c.recs; lgSheet();
}
function lgBar() {
  const el = $('#lbar'); if (!el) return;
  const show = !!me && !VIEWER();
  el.hidden = !show; document.body.classList.toggle('haslbar', show);
  if (show && !el.firstChild) { el.innerHTML = `<input type="text" id="lgin" enterkeyhint="send" autocomplete="off" maxlength="600" placeholder="${ASK_ON() ? 'Escreve, fala ou pergunta' : 'Escreve ou fala o que aconteceu'}" aria-label="${ASK_ON() ? 'Escreve, fala ou pergunta' : 'Escreve ou fala o que aconteceu'}"><button data-a="lgmic" class="mic" aria-label="Falar">${ic('mic')}</button><button data-a="lgsend" class="send" aria-label="Enviar">${ic('check')}</button>`; trDom(el); const keep = sessionStorage.getItem('lginKeep'); if (keep) { sessionStorage.removeItem('lginKeep'); el.querySelector('#lgin').value = keep; } }
}
Object.assign(EXTRA_ACTIONS, {
  lgsend() { const el = $('#lgin'); if (!el) return; const v = el.value; if (!v.trim()) return el.focus(); el.value = ''; el.blur(); lgSubmit(v); },
  lgdel(d) { lgDraft.splice(+d.v, 1); lgSheet(); },
  lgsave() {
    const ids = []; for (const r of lgDraft) { const o = { ...r }; delete o._upd; if (!o.id) o.id = newId(); put(o); ids.push(o.id); }
    const n = ids.length, k = lgDraft[0] && lgDraft[0].k; lgDraft = []; document.body.classList.remove('open'); haptic(); if (k) celebrate(k); render();
    LS.set('lgLast', ids); const el = $('#toast'); el.innerHTML = `<span>${esc(n === 1 ? '1 registo guardado' : n + ' registos guardados')}</span><button data-a="lgundo">Anular</button>`; trDom(el); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 7000);
  },
  lgundo() { for (const id of LS.get('lgLast', [])) { const r = recs.get(id), o = prev.get(id); if (!r) continue; if (o && !o.x) put({ ...o }); else put({ ...r, x: 1 }); } LS.set('lgLast', []); toast('Anulado'); render(); },
  lgmic() {
    const el = $('#lgin'), bar = $('#lbar');
    micStart({ btn: bar && bar.querySelector('.mic'), box: bar, input: el, onEnd(text) { if (text && text.trim()) { el.value = ''; lgSubmit(text, true); } } });
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'lgin') { e.preventDefault(); EXTRA_ACTIONS.lgsend(); } });
document.addEventListener('change', e => { const i = e.target.dataset && e.target.dataset.lgt; if (i == null) return; const r = lgDraft[+i], m = /^(\d\d):(\d\d)$/.exec(e.target.value); if (!r || !m) return; const key = r._upd ? 'end' : 'ts', d = new Date(r[key]); d.setHours(+m[1], +m[2], 0, 0); let t = d.getTime(); if (t > Date.now() + 5 * 60e3) t -= 864e5; const len = r.end != null && !r._upd ? r.end - r.ts : null; r[key] = t; if (len != null) r.end = Math.min(t + len, Date.now()); lgSheet(); });

// ---------- logging with follow-up questions ----------
// "O bebé acabou de comer": at most 3 short questions (breast or bottle, side, how long; how many ml; what was eaten
// and refused), each with the likeliest answers as buttons, "Saltar" and "Guardar já". An answer can also be said.
let lgW = null;
const LGW_MAX = 3;
function lgwNeeds(text) {
  if (typeof nluParse !== 'function' || !ASK_ON()) return null;
  if (lgSplit(text, LG[LG[LANG] ? LANG : 'pt']).length !== 1) return null; // several events: the usual confirmation
  const P = nluParse(text, null, { vocab: LS.get('askVocab', {}) }), e = P.ent || {}, k = e.kind, qty = e.qty || [];
  const min = qty.find(q => q.u === 'min'), ml = qty.find(q => q.u === 'ml' || q.u === 'oz');
  if (k === 'feed' && !ml && !min) return { kind: 'feed', P };
  if (k === 'breast' && (!e.side || !min)) return { kind: 'breast', P, side: e.side, min: min && min.v };
  if (k === 'bottle' && !ml) return { kind: 'bottle', P };
  if (k === 'solid') return { kind: 'solid', P };
  if (k === 'nappy') return { kind: 'nappy', P };
  return null;
}
// Likely answers from this baby's own records.
function lgwLikely(step) {
  const fd = list('feed');
  if (step === 'ml') { const b = fd.filter(f => f.m === 'bottle' && f.ml > 0).slice(0, 10).map(f => f.ml), last = b[0]; const base = last || 90; return [...new Set([base, base + 30, Math.max(30, base - 30), b.length ? Math.round(adMedian(b) / 10) * 10 : 120])].filter(v => v > 0).slice(0, 4).map(v => [v, `${v}${UM} ml`]); }
  if (step === 'min') { const m = fd.filter(f => f.m === 'breast' && f.end).slice(0, 10).map(f => (f.lm || 0) + (f.rm || 0)).filter(v => v > 0), med = m.length ? Math.round(adMedian(m) / 5) * 5 || 10 : 15; return [...new Set([med, 5, 10, 15, 20].filter(v => v > 0))].slice(0, 4).map(v => [v, `${v} min`]); }
  if (step === 'food') { const f = [...new Set(fd.filter(x => x.m === 'solid' && x.food).map(x => x.food.trim()).filter(x => x && x.length < 30))].slice(0, 4); return (f.length ? f : ['sopa', 'fruta', 'papa']).map(x => [x, x]); }
  if (step === 'refused') return [['', 'Nada'], ...lgwLikely('food').slice(0, 3)];
  if (step === 'side') { const n = nextSide(); return [[n, sideName(n)], [n === 'L' ? 'R' : 'L', sideName(n === 'L' ? 'R' : 'L')], ['B', 'As duas']]; }
  if (step === 'type') return [['breast', 'Mama'], ['bottle', 'Biberão'], ['solid', 'Sólidos']];
  if (step === 'milk') return [['formula', 'Fórmula'], ['breast', 'Leite materno']];
  if (step === 'what') return [['w', 'Xixi'], ['d', 'Cocó'], ['wd', 'Os dois']];
  return [];
}
const LGW_Q = { type: 'Mama, biberão ou sólidos?', side: 'Que lado?', min: 'Quanto tempo mamou?', ml: 'Quantos ml bebeu?', milk: 'Que leite?', food: 'O que comeu?', refused: 'Recusou alguma coisa?', what: 'Xixi, cocó ou os dois?' };
function lgwSteps() {
  const r = lgW.r, k = r.m === 'breast' ? 'breast' : r.m === 'bottle' ? 'bottle' : r.m === 'solid' ? 'solid' : r.k === 'nappy' ? 'nappy' : 'feed';
  const all = { feed: ['type'], breast: [lgW.side ? null : 'side', lgW.min ? null : 'min'], bottle: ['ml', lgW.nano && lgW.r.milk ? null : 'milk'], solid: ['food', 'refused'], nappy: ['what'] }[k].filter(Boolean);
  return lgW.asked.concat(all.filter(s => !lgW.asked.includes(s)));
}
function lgwStart(need, text, voice, nano) {
  const now = Date.now();
  lgW = { text, voice: !!voice, asked: [], skipped: [], side: need.side || null, min: need.min || null, r: { k: need.kind === 'nappy' ? 'nappy' : 'feed', ts: nano && nano.told ? nano.ts : now } };
  if (nano) { lgW.nano = true; lgW.told = !!nano.told; if (nano.milk) lgW.r.milk = nano.milk; }
  if (need.kind === 'breast') lgW.r.m = 'breast'; if (need.kind === 'bottle') lgW.r.m = 'bottle'; if (need.kind === 'solid') lgW.r.m = 'solid';
  lgwNext();
}
function lgwNext() {
  if (micCur) { micLast = null; micCur.stop(); } // an answer was tapped: stop listening for the previous question
  const steps = lgwSteps(), step = steps.find(s => !lgW.asked.includes(s));
  if (!step || lgW.asked.length >= LGW_MAX) return lgwSave();
  lgW.step = step; lgW.asked.push(step);
  const opts = lgwLikely(step), free = step === 'food' || step === 'refused';
  openSheet(`<h3>${esc(LGW_Q[step])}<button class="btn sm" data-a="close">Cancelar</button></h3>
    <div class="row lgwopts">${opts.map(([v, l], i) => `<button class="btn${i === 0 ? ' pri' : ''}" data-a="lgwans" data-v="${esc(String(v))}">${esc(l)}</button>`).join('')}</div>
    ${free ? `<input type="text" id="lgwtext" maxlength="80" autocomplete="off" placeholder="${step === 'food' ? 'Escreve o que comeu' : 'Escreve o que recusou'}" style="width:100%;margin-top:.6rem">` : ''}
    <div class="row" style="margin-top:.8rem"><button class="btn" data-a="lgwmic" aria-label="Responder a falar">${ic('mic')}</button><button class="btn" style="flex:1" data-a="lgwskip">Saltar</button><button class="btn pri" style="flex:1" data-a="lgwsave">Guardar já</button></div>
    <p class="lgwheard" aria-live="polite" data-notr></p>
    <small class="mute" style="display:block;margin-top:.6rem">${lgW.asked.length} de ${Math.min(LGW_MAX, steps.length)}</small>`);
  if (lgW.voice) setTimeout(() => EXTRA_ACTIONS.lgwmic(), 400);
}
// One answer for the current step. Spoken or typed answers are read with the same understanding as questions.
function lgwApply(step, v) {
  const r = lgW.r;
  if (step === 'type') { r.m = v; }
  else if (step === 'side') lgW.side = v;
  else if (step === 'min') lgW.min = +v;
  else if (step === 'ml') r.ml = +v;
  else if (step === 'milk') r.milk = v;
  else if (step === 'food') r.food = String(v).slice(0, 80);
  else if (step === 'refused') { if (v) r.reaction = 'Recusou: ' + String(v).slice(0, 60); }
  else if (step === 'what') { r.w = v.includes('w') ? 1 : 0; r.d = v.includes('d') ? 1 : 0; }
}
function lgwHear(text) {
  const P = nluParse(text, null, {}), e = P.ent || {}, n = (P.n || '').trim(), step = lgW.step, raw = nluFlat(text);
  const both = /\b(os dois|as duas|ambos|ambas|both|los dos|las dos|les deux|tous les deux)\b/.test(raw); // read before numbers turn "dois" into 2
  const min = (e.qty || []).find(q => q.u === 'min'), ml = (e.qty || []).find(q => q.u === 'ml' || q.u === 'oz'), num = (e.nums || [])[0];
  if (/^(saltar|salta|skip|siguiente|passer|nao sei|nada)$/.test(n)) return EXTRA_ACTIONS.lgwskip();
  if (/^(guardar|guarda|save|guardar ya|enregistrer|ja esta|pronto|listo)/.test(n)) return EXTRA_ACTIONS.lgwsave();
  // one answer may fill more than the current step: "esquerda, quinze minutos"
  if (e.side) lgW.side = e.side; if (min) lgW.min = min.v; if (ml) lgW.r.ml = IMPERIAL && ml.u === 'oz' ? uOut('ml', ml.v) : ml.v;
  if (e.milk) lgW.r.milk = e.milk;
  if (step === 'type') { if (e.kinds.includes('bottle') || ml) lgW.r.m = 'bottle'; else if (e.kinds.includes('solid')) lgW.r.m = 'solid'; else if (e.kinds.includes('breast') || e.side || /\b(mama|peito|breast|pecho|sein)\b/.test(n)) lgW.r.m = 'breast'; else return toast('Não percebi. Toca numa opção.'); }
  else if (step === 'side' && !e.side) { if (both) lgW.side = 'B'; else return toast('Não percebi. Toca numa opção.'); }
  else if (step === 'min' && !min) { if (num > 0 && num < 90) lgW.min = num; else return toast('Não percebi. Toca numa opção.'); }
  else if (step === 'ml' && !ml) { if (num > 0) lgW.r.ml = IMPERIAL ? uOut('ml', num) : num; else return toast('Não percebi. Toca numa opção.'); }
  else if (step === 'what') { const w = e.kinds.includes('wet'), d = e.kinds.includes('dirty') || /\b(coco|caca|poo)\b/.test(n); if (!w && !d && !both) return toast('Não percebi. Toca numa opção.'); lgwApply('what', both ? 'wd' : (w ? 'w' : '') + (d ? 'd' : '')); }
  else if (step === 'food' || step === 'refused') lgwApply(step, /^(nada|nothing|no|rien)$/.test(n) ? '' : text.trim());
  else if (step === 'milk' && !e.milk) return toast('Não percebi. Toca numa opção.');
  lgwNext();
}
// Saves what is known: a breastfeed ends now and started the minutes before; unknown details take the usual defaults.
function lgwSave() {
  const r = { ...lgW.r, id: newId() }, now = Date.now();
  if (r.k === 'feed' && !r.m) r.m = 'breast';
  if (r.m === 'breast') { const m = lgW.min || 10, s = lgW.side || nextSide(); if (lgW.told) r.end = Math.min(r.ts + m * MIN, now); else { r.ts = now - m * MIN; r.end = now; } r.lm = s === 'L' ? m : s === 'B' ? m / 2 : 0; r.rm = s === 'R' ? m : s === 'B' ? m / 2 : 0; r.s0 = s === 'R' ? 'R' : 'L'; r.s1 = s === 'L' ? 'L' : 'R'; }
  if (r.m === 'bottle' && !r.milk) r.milk = LS.get('milk', 'formula');
  if (r.m === 'bottle' && !(r.ml > 0)) { delete r.ml; }
  if (r.k === 'nappy' && r.w == null) { r.w = 1; r.d = 0; }
  if (lgW.nano) { lgW = null; lgDraft = [r]; return lgSheet(); } // understood by the model: confirmed before saving
  put(r); haptic(); lgW = null; document.body.classList.remove('open'); celebrate(r.k); render();
  LS.set('lgLast', [r.id]); const [a, b] = describe(r), el = $('#toast'); el.innerHTML = `<span data-t>${esc(a)}${b ? ' · ' + esc(b) : ''}</span><button data-a="lgundo">Anular</button><button data-a="edit" data-id="${esc(r.id)}">Editar</button>`; trDom(el); el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 7000);
}
Object.assign(EXTRA_ACTIONS, {
  lgwans(d) { if (!lgW) return; lgwApply(lgW.step, d.v); lgwNext(); },
  lgwskip() { if (!lgW) return; lgW.skipped.push(lgW.step); const t = $('#lgwtext'); if (t && t.value.trim()) lgwApply(lgW.step, t.value.trim()); lgwNext(); },
  lgwsave() { if (!lgW) return; const t = $('#lgwtext'); if (t && t.value.trim()) lgwApply(lgW.step, t.value.trim()); lgwSave(); },
  lgwmic() {
    if (!lgW) return;
    const step = lgW.step;
    const heard = $('#sheet .lgwheard');
    micStart({ btn: $('#sheet [data-a="lgwmic"]'), input: $('#lgwtext'), onText(t) { if (heard) heard.textContent = t; }, onEnd(text) { if (text && text.trim() && lgW && lgW.step === step) lgwHear(text); } });
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'lgwtext' && lgW) { e.preventDefault(); const v = e.target.value.trim(); if (v) { lgwApply(lgW.step, v); lgwNext(); } } });
