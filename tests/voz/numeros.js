'use strict';
/* Números por extenso nas 5 línguas, para o gerador de frases (o inverso está na app, em web-beta/vozfix.js).
   g: 'f' para o feminino (pt "duas horas", es "una hora", fr "une heure"). */
const PT_U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezasseis', 'dezassete', 'dezoito', 'dezanove'];
const PT_T = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const PT_C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
function pt(n, g, br) {
  if (n < 20) { let w = PT_U[n]; if (g === 'f') w = n === 1 ? 'uma' : n === 2 ? 'duas' : w; if (br) w = { catorze: 'quatorze', dezasseis: 'dezesseis', dezassete: 'dezessete', dezanove: 'dezenove' }[w] || w; return w; }
  if (n < 100) return PT_T[Math.floor(n / 10)] + (n % 10 ? ' e ' + pt(n % 10, g, br) : '');
  if (n === 100) return 'cem';
  if (n < 1000) { const c = PT_C[Math.floor(n / 100)]; return (g === 'f' ? c.replace(/os$/, 'as') : c) + (n % 100 ? ' e ' + pt(n % 100, g, br) : ''); }
  return String(n);
}
const EN_U = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_T = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function en(n) {
  if (n < 20) return EN_U[n];
  if (n < 100) return EN_T[Math.floor(n / 10)] + (n % 10 ? '-' + EN_U[n % 10] : '');
  if (n < 1000) return EN_U[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + en(n % 100) : '');
  return String(n);
}
const ES_U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const ES_T = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const ES_C = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
function es(n, g) {
  if (n < 30) { let w = ES_U[n]; if (n === 1) w = g === 'f' ? 'una' : 'un'; if (n === 21) w = g === 'f' ? 'veintiuna' : 'veintiún'; return w; }
  if (n < 100) return ES_T[Math.floor(n / 10)] + (n % 10 ? ' y ' + es(n % 10, g) : '');
  if (n === 100) return 'cien';
  if (n < 1000) { const c = ES_C[Math.floor(n / 100)]; return (g === 'f' ? c.replace(/os$/, 'as') : c) + (n % 100 ? ' ' + es(n % 100, g) : ''); }
  return String(n);
}
const FR_U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
const FR_T = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];
function fr(n, g) {
  if (n < 20) return n === 1 && g === 'f' ? 'une' : FR_U[n];
  if (n < 100) {
    const t = Math.floor(n / 10), u = n % 10;
    if (t === 7 || t === 9) return FR_T[t] + (t === 7 && u === 1 ? ' et ' : '-') + fr(10 + u);
    if (t === 8) return u ? 'quatre-vingt-' + fr(u, g) : 'quatre-vingts';
    return FR_T[t] + (u === 1 ? ' et ' + fr(1, g) : u ? '-' + fr(u) : '');
  }
  if (n < 1000) { const c = Math.floor(n / 100), r = n % 100; return (c > 1 ? fr(c) + ' cent' + (r ? '' : 's') : 'cent') + (r ? ' ' + fr(r, g) : ''); }
  return String(n);
}
function words(n, lang, g) {
  if (lang === 'en') return en(n);
  if (lang === 'es') return es(n, g);
  if (lang === 'fr') return fr(n, g);
  return pt(n, g, lang === 'pt-BR');
}
// 37.8 → "trinta e sete vírgula oito"
function decimal(x, lang) {
  const [a, b] = String(x).split('.');
  const sep = { en: ' point ', es: ' coma ', fr: ' virgule ' }[lang] || ' vírgula ';
  const w = n => lang === 'es' && n === 1 ? 'uno' : words(n, lang); return w(+a) + (b ? sep + w(+b) : '');
}
module.exports = { words, decimal };
