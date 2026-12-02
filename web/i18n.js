'use strict';
/* Languages and countries.
   The app is written in European Portuguese. Other languages are applied when text reaches the screen:
   each language file maps a Portuguese sentence (with {a} {b} placeholders for the parts that vary)
   to its translation. Anything without a translation stays in Portuguese.
   The country (from the phone's time zone, or chosen in Settings) sets the emergency numbers. */
const DEMO = /[?&]demo=1/.test(location.search);
if (!DEMO) try { for (const k of Object.keys(localStorage)) if (k.startsWith('btd:')) localStorage.removeItem(k); } catch (e) { }
// Each baby is a separate profile with its own storage prefix (bt:, bt2:, bt3:...), records and family.
const LS_BASE = /\/beta\//.test(location.pathname) ? 'btb' : 'bt';
let PROFILE = ''; try { PROFILE = localStorage.getItem(LS_BASE + 'p:cur') || ''; } catch (e) { } if (!/^[2-9]$/.test(PROFILE)) PROFILE = '';
const LS_PRE = DEMO ? 'btd:' : LS_BASE + PROFILE + ':';
const lsRaw = (k, d) => { try { const v = localStorage.getItem(LS_PRE + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const LANGS = { pt: 'Português (Portugal)', 'pt-BR': 'Português (Brasil)', en: 'English', es: 'Español', fr: 'Français' };
function autoLang() { const n = (navigator.language || 'pt').toLowerCase(); return n === 'pt-br' ? 'pt-BR' : n.startsWith('pt') ? 'pt' : n.startsWith('es') ? 'es' : n.startsWith('fr') ? 'fr' : 'en'; }
let LANG = (() => { const s = lsRaw('lang', 'auto'); return LANGS[s] ? s : autoLang(); })();
const I18N = {}, KB_L = {}, Q_L = {};
document.documentElement.lang = LANG === 'pt' ? 'pt-PT' : LANG;

// ---------- sentence translation ----------
let trExact = null, trPat = null; const trCache = new Map();
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function trBuild() {
  trExact = new Map(); trPat = [];
  const d = I18N[LANG] || {};
  for (const k in d) {
    if (!k.includes('{')) { trExact.set(k, d[k]); continue; }
    const names = []; const re = '^' + k.split(/(\{[a-z]\})/).map(p => /^\{[a-z]\}$/.test(p) ? (names.push(p[1]), p[1] === 'n' || p[1] === 'm' ? '(\\d+(?:[.,]\\d+)?\u2060?)' : '(.+?)') : reEsc(p)).join('') + '$';
    trPat.push([new RegExp(re, 's'), names, d[k], k.length, !/[A-Za-zÀ-ÿ]{2}/.test(k.replace(/\{[a-z]\}/g, ''))]);
  }
  trPat.sort((a, b) => b[3] - a[3]);
}
// Brazilian Portuguese: vocabulary and spelling adapted from the European text.
const BR = [[/\bbeb[ée](?![a-zà-ÿ])/g, 'bebê'], [/\bBeb[ée](?![a-zà-ÿ])/g, 'Bebê'], [/\bcocó(?![a-zà-ÿ])/g, 'cocô'], [/\bCocó(?![a-zà-ÿ])/g, 'Cocô'], [/biber(ão|ões)/g, (m, e) => e === 'ão' ? 'mamadeira' : 'mamadeiras'], [/Biber(ão|ões)/g, (m, e) => e === 'ão' ? 'Mamadeira' : 'Mamadeiras'], [/\bum mamadeira\b/g, 'uma mamadeira'], [/\bde mamadeira\b/g, 'de mamadeira'], [/\bo mamadeira\b/g, 'a mamadeira'], [/\bO mamadeira\b/g, 'A mamadeira'], [/\bnenhum mamadeira\b/g, 'nenhuma mamadeira'], [/\bmesmo mamadeira\b/g, 'mesma mamadeira'], [/\búltimo mamadeira\b/g, 'última mamadeira'],
  [/telemóve(l|is)/g, (m, e) => e === 'l' ? 'celular' : 'celulares'], [/\becrãs?(?![a-zà-ÿ])/g, m => m === 'ecrã' ? 'tela' : 'telas'], [/\bEcrãs\b/g, 'Telas'], [/\bno tela\b/g, 'na tela'], [/\bo tela\b/g, 'a tela'], [/regist(o|os)\b/g, 'registr$1'], [/Regist(o|os)\b/g, 'Registr$1'], [/regista(r|do|da|dos|das|m)?\b/g, 'registra$1'], [/Regista(r|do|da|dos|das|m)?\b/g, 'Registra$1'], [/frigorífico/g, 'geladeira'], [/Frigorífico/g, 'Geladeira'], [/\bno geladeira\b/g, 'na geladeira'], [/\bcongelador\b/g, 'freezer'], [/\bCongelador\b/g, 'Freezer'],
  [/Definições/g, 'Configurações'], [/definições/g, 'configurações'], [/\bpartilha(r|da|do)?\b/g, 'compartilha$1'], [/\bPartilha(r|da|do)?\b/g, 'Compartilha$1'], [/\bsestas?\b/g, m => m === 'sesta' ? 'soneca' : 'sonecas'], [/\bSesta\b/g, 'Soneca'], [/\bcarrinho\b/g, 'carrinho'], [/\bmamadas?\b/g, m => m], [/\bfacto\b/g, 'fato'], [/\braparigas\b/g, 'meninas'], [/\bRapariga\b/g, 'Menina'], [/\brapazes\b/g, 'meninos'], [/\bRapaz\b/g, 'Menino'], [/\bcontact(a|ar|o)\b/g, 'contat$1'], [/\bContact(a|ar|o)\b/g, 'Contat$1'], [/\bmorada\b/g, 'endereço'], [/\bcentro de saúde\b/g, 'posto de saúde'], [/\bpapa\b/g, 'papinha'], [/\bchupeta\b/g, 'chupeta'], [/\bfraldas? com xixi\b/g, m => m.replace('com xixi', 'de xixi')],
  [/\bà mão\b/g, 'à mão'], [/\bautocarro\b/g, 'ônibus'], [/\bficheiro\b/g, 'arquivo'], [/\bFicheiro\b/g, 'Arquivo'], [/\bduche\b/g, 'ducha'], [/\bsumo\b/g, 'suco'], [/\bpequeno-almoço\b/g, 'café da manhã'], [/\bcasa de banho\b/g, 'banheiro'], [/\bgolo\b/g, 'gole'], [/\btoca em\b/g, 'toque em'], [/\bToca em\b/g, 'Toque em'], [/\bToca\b/g, 'Toque'], [/\bcola\b/g, 'cole'], [/\bCola\b/g, 'Cole'], [/\bVê\b/g, 'Veja'], [/\bDiz\b/g, 'Diga'], [/\bLiga\b/g, 'Ligue'], [/\bliga\b(?! do| da)/g, 'ligue'], [/\bEscreve\b/g, 'Escreva'], [/\bConfirma\b/g, 'Confirme'], [/\bconfirma\b/g, 'confirme'], [/\bFala\b/g, 'Fale'], [/\bfala com\b/g, 'fale com'], [/\bOferece\b/g, 'Ofereça'], [/\boferece\b/g, 'ofereça'], [/\bUsa\b/g, 'Use'], [/\busa\b/g, 'use'], [/\bIndica\b/g, 'Indique'], [/\bDefine\b/g, 'Defina'], [/\bAbre\b/g, 'Abra'], [/\babre\b/g, 'abra'], [/\bEnvia-o\b/g, 'Envie-o'], [/\bapaga\b/g, 'apague'], [/\bCria\b/g, 'Crie'], [/\bRegista\b/g, 'Registre'], [/\bPrepara\b/g, 'Prepare'], [/\bteu\b/g, 'seu'], [/\btua\b/g, 'sua'], [/\bteus\b/g, 'seus'], [/\btuas\b/g, 'suas'], [/\bTens\b/g, 'Você tem'], [/\btens\b/g, 'você tem'], [/\bestiveste\b/g, 'você esteve'], [/\bestiveres\b/g, 'você estiver'], [/\bpodes\b/g, 'você pode'], [/\bPodes\b/g, 'Você pode'], [/\bquiseres\b/g, 'quiser'], [/\babrires\b/g, 'abrir']];
function trBR(s) { for (const [a, b] of BR) s = s.replace(a, b); return s; }
function trSub(m, names, out) { return out.replace(/\{([a-z])\}/g, (_, n) => { const v = m[names.indexOf(n) + 1]; return v == null ? '' : /[A-Za-zÀ-ÿ]{3}/.test(v) ? tr(v) : v; }); }
// g: 0 = exact and worded templates, 1 = bare templates such as "{a}, {b}" (tried last, they match almost anything).
function trCore(s, g) {
  if (!g && trExact.has(s)) return trExact.get(s);
  // a placeholder never runs across the end of a sentence or a " · " (except in the bare "{a} · {b}" kind):
  // "Dormiu {a}" must not swallow "… sonos. Acordou às 06:19.", "Mamada · {a} min" must not swallow "11 min · Direita 11"
  for (const [re, names, out, , bare] of trPat) { if (!!g !== bare) continue; const m = re.exec(s); if (m && !m.slice(1).some(x => x && (/[.!?…]\s+[A-ZÀ-Ý]/.test(x) || !bare && x.includes(' · ')))) return trSub(m, names, out); }
  return null;
}
function trPiece(p, noBare) {
  if (trExact.has(p)) return trExact.get(p);
  const m = /^(.*?)([.!?:…]+)$/s.exec(p), end = m ? (LANG === 'fr' && /^[!?:]/.test(m[2]) ? ' ' : '') + m[2] : '';
  for (const g of noBare ? [0] : [0, 1]) { let t; if (m && (t = trCore(m[1], g)) != null) return t + end; if ((t = trCore(p, g)) != null) return t; }
  return null;
}
let SENT; try { SENT = new RegExp('(?<=[.!?:…])\\s+(?=[A-ZÀ-Ý0-9«"\'])'); } catch (e) { SENT = null; }
// Translates one piece of text. Leading and trailing spaces are kept.
function tr(s) {
  if (LANG === 'pt' || s == null) return s;
  s = String(s); const core = s.trim(); if (core.length < 2 || !/[A-Za-zÀ-ÿ]{2}/.test(core)) return s;
  if (LANG === 'pt-BR') return trBR(s);
  if (!trExact) trBuild();
  let out = trCache.get(core);
  if (out === undefined) {
    out = trPiece(core, 1);
    if (out == null && SENT) { const parts = core.split(SENT); if (parts.length > 1) out = parts.map(p => { const t = trPiece(p); return t == null ? p : t; }).join(' '); }
    if (out == null) out = trPiece(core);
    if (out == null) out = core;
    if (trCache.size > 4000) trCache.clear(); trCache.set(core, out);
  }
  return s.replace(core, () => out);
}
const trLines = s => LANG === 'pt' ? s : String(s).split('\n').map(tr).join('\n');

// ---------- country: emergency numbers ----------
// e: emergency number to call first; health: non-emergency medical advice line, when the country has a national one.
const COUNTRIES = {
  PT: { n: 'Portugal', e: '112', health: ['SNS 24', '808 24 24 24'] }, ES: { n: 'España', e: '112' }, FR: { n: 'France', e: '112', alt: '15 (SAMU)' }, GB: { n: 'United Kingdom', e: '999', health: ['NHS 111', '111'] },
  IE: { n: 'Ireland', e: '112' }, DE: { n: 'Deutschland', e: '112', health: ['116 117', '116 117'] }, IT: { n: 'Italia', e: '112' }, CH: { n: 'Schweiz / Suisse', e: '144' }, AT: { n: 'Österreich', e: '112' },
  BE: { n: 'België / Belgique', e: '112' }, NL: { n: 'Nederland', e: '112' }, LU: { n: 'Luxembourg', e: '112' }, US: { n: 'United States', e: '911' }, CA: { n: 'Canada', e: '911' }, BR: { n: 'Brasil', e: '192' }, AU: { n: 'Australia', e: '000' },
  EU: { n: 'Europa (outro país)', e: '112' }, XX: { n: 'Outro país', e: '112', unsure: 1 }
};
const TZ_C = { 'Europe/Lisbon': 'PT', 'Atlantic/Madeira': 'PT', 'Atlantic/Azores': 'PT', 'Europe/Madrid': 'ES', 'Atlantic/Canary': 'ES', 'Africa/Ceuta': 'ES', 'Europe/Paris': 'FR', 'Europe/London': 'GB', 'Europe/Belfast': 'GB', 'Europe/Dublin': 'IE', 'Europe/Berlin': 'DE', 'Europe/Busingen': 'DE', 'Europe/Rome': 'IT', 'Europe/Zurich': 'CH', 'Europe/Vienna': 'AT', 'Europe/Brussels': 'BE', 'Europe/Amsterdam': 'NL', 'Europe/Luxembourg': 'LU', 'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA', 'America/Halifax': 'CA', 'America/St_Johns': 'CA', 'America/Regina': 'CA', 'America/Sao_Paulo': 'BR', 'America/Bahia': 'BR', 'America/Fortaleza': 'BR', 'America/Recife': 'BR', 'America/Manaus': 'BR', 'America/Belem': 'BR', 'America/Cuiaba': 'BR', 'America/Porto_Velho': 'BR', 'America/Campo_Grande': 'BR', 'America/Maceio': 'BR', 'America/Araguaina': 'BR', 'America/Boa_Vista': 'BR', 'America/Rio_Branco': 'BR', 'America/Noronha': 'BR', 'America/Santarem': 'BR', 'America/Eirunepe': 'BR',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'America/Detroit': 'US', 'America/Boise': 'US', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU', 'Australia/Adelaide': 'AU', 'Australia/Hobart': 'AU', 'Australia/Darwin': 'AU' };
const EU_TZ = ['Europe/Stockholm', 'Europe/Copenhagen', 'Europe/Helsinki', 'Europe/Athens', 'Europe/Warsaw', 'Europe/Prague', 'Europe/Budapest', 'Europe/Bucharest', 'Europe/Sofia', 'Europe/Zagreb', 'Europe/Ljubljana', 'Europe/Bratislava', 'Europe/Tallinn', 'Europe/Riga', 'Europe/Vilnius', 'Europe/Malta', 'Asia/Nicosia', 'Europe/Oslo', 'Atlantic/Reykjavik', 'Europe/Andorra', 'Europe/Monaco', 'Europe/Vaduz'];
function autoCountry() { let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { } return TZ_C[tz] || (EU_TZ.includes(tz) ? 'EU' : 'XX'); }
function countryCode() { const s = lsRaw('country', 'auto'); return COUNTRIES[s] ? s : autoCountry(); }
const EM = () => COUNTRIES[countryCode()];
// Rewrites Portuguese emergency references for the current country (no-op in Portugal).
// ---------- units ----------
// Records are always stored in metric. With imperial units, generated amounts carry an invisible mark (UM)
// after the number; unitText converts only those, so text typed by the user (a dose, a note) is never touched.
const IMPERIAL = (() => { const u = lsRaw('units', 'auto'); return u === 'i' || u !== 'm' && countryCode() === 'US'; })();
const UM = IMPERIAL ? '⁠' : '';
const uNum = (x, d = 1) => { const s = (+x).toFixed(d).replace(/\.0+$/, ''); return LANG === 'en' ? s : s.replace('.', ','); };
const U = {
  oz: ml => { let v = ml / 29.5735; const h = Math.round(v * 2) / 2; if (Math.abs(v - h) < 0.08) v = h; return uNum(v); },
  lb: kg => { if (kg >= 25) return uNum(kg * 2.20462) + ' lb'; let t = Math.round(kg * 35.274), l = Math.floor(t / 16); return `${l} lb ${t - l * 16} oz`; },
  inch: cm => uNum(cm / 2.54), f: c => uNum(c * 1.8 + 32), goz: g => uNum(g / 28.3495),
  // what the user types, to metric and back
  to: { ml: v => +(v / 29.5735).toFixed(1), c: v => +(v * 1.8 + 32).toFixed(1), kg: v => +(v * 2.20462).toFixed(2), bw: v => +(v * 2.20462).toFixed(2), cm: v => +(v / 2.54).toFixed(1), hc: v => +(v / 2.54).toFixed(1), bl: v => +(v / 2.54).toFixed(1) },
  from: { ml: v => +(v * 29.5735).toFixed(1), c: v => +((v - 32) / 1.8).toFixed(2), kg: v => +(v / 2.20462).toFixed(3), bw: v => +(v / 2.20462).toFixed(3), cm: v => +(v * 2.54).toFixed(1), hc: v => +(v * 2.54).toFixed(1), bl: v => +(v * 2.54).toFixed(1) }
};
const uIn = (name, v) => IMPERIAL && U.to[name] && v !== '' && v != null && isFinite(v) ? U.to[name](+v) : v;
const uOut = (name, v) => IMPERIAL && U.from[name] && isFinite(v) ? U.from[name](+v) : v;
const uLabel = s => IMPERIAL ? s.replace(/\(ml\)/g, '(oz)').replace(/\bml\b/g, 'oz').replace(/\(kg\)/g, '(lb)').replace(/\(cm\)/g, '(in)').replace(/\(°C\)/g, '(°F)') : s;
function unitText(s) {
  if (!IMPERIAL || !s || s.indexOf('⁠') < 0) return s;
  return s.replace(/(\d+(?:[.,]\d+)?)⁠ (ml|kg|cm|°C|g)( (?:por|per|par|pro) kg)?/g, (_, n, u, per) => {
    const v = parseFloat(n.replace(',', '.'));
    if (per) return uNum(v * 0.015338) + ' oz' + per.replace('kg', 'lb');
    return u === 'ml' ? U.oz(v) + ' oz' : u === 'kg' ? U.lb(v) : u === 'cm' ? U.inch(v) + ' in' : u === 'g' ? U.goz(v) + ' oz' : U.f(v) + ' °F';
  }).replace(/⁠/g, '');
}
// Fixed reference text (guide, alerts): temperatures, volumes and weights, ranges included.
function unitStatic(s) {
  if (!IMPERIAL || !s) return s;
  const cv = (v, u) => u === '°C' ? U.f(v) : u === 'ml' ? U.oz(v) : u === 'g' ? U.goz(v) : u === 'cm' ? U.inch(v) : uNum(v * 2.20462), nu = u => u === '°C' ? '°F' : u === 'ml' || u === 'g' ? 'oz' : u === 'cm' ? 'in' : 'lb', p = n => parseFloat(n.replace(',', '.'));
  return s.replace(/(\d+(?:[.,]\d+)?)( a | to | à | y | e | and | et | o | or | ou )(\d+(?:[.,]\d+)?) ml (por|per|par) kg/g, (_, a, sep, b, per) => `${uNum(p(a) * 0.015338)}${sep}${uNum(p(b) * 0.015338)} oz ${per} lb`)
    .replace(/(-?\d+(?:[.,]\d+)?)( a | to | à )(\d+(?:[.,]\d+)?) (°C|ml|cm|g)(?![\w°])/g, (_, a, sep, b, u) => `${cv(p(a), u)}${sep}${cv(p(b), u)} ${nu(u)}`)
    .replace(/(-?\d+(?:[.,]\d+)?) (°C|ml|cm|g)(?![\w°])/g, (_, a, u) => `${cv(p(a), u)} ${nu(u)}`)
    .replace(/\b(\d+(?:[.,]\d+)?) kg\b/g, (_, a) => `${uNum(p(a) * 2.20462)} lb`);
}
function emText(s) {
  s = unitText(s); const c = EM(); if (c === COUNTRIES.PT || !s) return s;
  const local = c.health ? c.health[0] + (c.health[0] === c.health[1] ? '' : ' (' + c.health[1] + ')') : tr('o serviço de saúde local');
  // Portuguese sentences carry an article before SNS 24 ("ou o SNS 24"): keep it once, not twice.
  if (!c.health && /^pt/.test(LANG)) s = s.replace(/\b(o|ao|do|no) SNS 24(?: \(808 24 24 24\))?/g, (m, a) => a + ' serviço de saúde local');
  s = s.replace(/SNS 24 · 808 24 24 24/g, c.health ? c.health[0] + (c.health[0] === c.health[1] ? '' : ' · ' + c.health[1]) : '').replace(/SNS 24 \(808 24 24 24\)/g, local).replace(/SNS 24/g, c.health ? c.health[0] : tr('o serviço de saúde local'));
  if (c.e !== '112') s = s.replace(/\b112\b/g, c.e);
  return s;
}

// ---------- applying both to what is on screen ----------
function trDom(root) {
  const pt = COUNTRIES[countryCode()] === COUNTRIES.PT;
  if (LANG === 'pt' && pt && !IMPERIAL) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = []; let n;
  while ((n = w.nextNode())) nodes.push(n);
  for (const t of nodes) {
    const p = t.parentNode; if (!p || p.nodeName === 'TEXTAREA' || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.closest('[data-notr]')) continue;
    const v = t.nodeValue, nv = LANG !== 'pt' && LANG !== 'pt-BR' && p.closest('#nav') && I18N[LANG]['@nav ' + v.trim()]; let o = nv || emText(tr(v)); if (IMPERIAL && p.dataset.u !== undefined) o = uLabel(o); if (o !== v) t.nodeValue = o;
  }
  for (const el of root.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) { const v = el.getAttribute(a); if (v) { let o = emText(tr(v)); if (IMPERIAL && el.dataset.u !== undefined) o = uLabel(o); if (o !== v) el.setAttribute(a, o); } }
  if (!pt) {
    const c = EM();
    for (const a of root.querySelectorAll('a[href="tel:112"]')) a.setAttribute('href', 'tel:' + c.e.replace(/\s/g, ''));
    for (const a of root.querySelectorAll('a[href="tel:808242424"]')) { if (c.health) a.setAttribute('href', 'tel:' + c.health[1].replace(/\s/g, '')); else a.remove(); }
  }
}

const AGO = { pt: ['há ', ''], 'pt-BR': ['há ', ''], en: ['', ' ago'], es: ['hace ', ''], fr: ['il y a ', ''] };
const agoH = ts => `<span data-ago="${ts}" data-h="1"></span>`; // the text, with "há", is written by tick()
