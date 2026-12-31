'use strict';
// The sentences parents say, for the offline recogniser (Vosk, Portuguese). Its own model of the language knows newspapers, not babies: "bebeu leite da
// mama direita" came out as "minutos". With these sentences it listens a second time, on the phone, and hipoteses.js picks the reading that makes sense.
// Only what it may hear: no record comes from here, and what was understood is always shown before it is saved.
const VG_U = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze catorze quinze dezasseis dezassete dezoito dezanove'.split(' '), VG_D = 'x x vinte trinta quarenta cinquenta sessenta setenta oitenta noventa'.split(' ');
const vgNum = n => n < 20 ? VG_U[n] : n < 100 ? VG_D[n / 10 | 0] + (n % 10 ? ' e ' + VG_U[n % 10] : '') : n === 100 ? 'cem' : n < 200 ? 'cento e ' + vgNum(n - 100) : 'duzentos' + (n > 200 ? ' e ' + vgNum(n - 200) : '');
const vgFem = n => vgNum(n).replace(/\bum$/, 'uma').replace(/\bdois$/, 'duas');
const VG = { list: null, k: '' };
// {x|y} one of them; # an amount in ml, ~ minutes, @ an hour, $ a small number, ° a temperature: the values take turns, so that all of them are there
const VG_T = `{mamou|bebeu|esteve|ficou} {na|da|pela|à} {mama|maminha|teta} {esquerda|direita} ~ minutos
{mamou|bebeu leite|bebeu|esteve} {do|no|pelo} peito {esquerdo|direito} {durante |}~ minutos
{mamou|bebeu} {na|da|pela} {esquerda|direita} ~ minutos
{acabei de|acabou de} {dar leite|dar mama|mamar|dar de mamar} {pela|na|da} mama {esquerda|direita} {durante |}~ minutos
{pus|pus o bebé|pus a bebé|meti} à mama {esquerda|direita} e ficou ~ minutos
{dei|dei lhe} {mama|de mamar|peito} {às|desde as} @
mamou ~ minutos {na esquerda|na direita|de cada lado|nas duas|à esquerda e ~ à direita|na esquerda e ~ na direita}
{mamou|bebeu} da mama ~ minutos
{bebeu|tomou|mamou|dei|dei lhe} {um biberão de |}# mililitros {de leite|de leite materno|de leite do peito|de fórmula|de suplemento|no biberão|às @|agora}
{dei|bebeu} # mililitros de leite {do peito|materno|em pó} no biberão
{biberão|biberão de leite|suplemento} de # {às @|agora|mililitros}
{só |}bebeu # {e deixou|deixou} #
há $ {minutos|horas} {dei|bebeu|tomou} {um |}biberão de #
{tirei|tirei com a bomba} # mililitros {de leite|da mama esquerda|da mama direita|às @|e guardei no frigorífico|e pus no congelador}
{mudei a fralda|fralda|fez|fez só|a fralda tinha} {xixi|chichi|cocó|xixi e cocó|chichi e cocó} {às @|agora|agora mesmo|há ~ minutos}
{fralda|a fralda estava|cocó} {com cocó |}{amarelo|verde|castanho|mole|líquido|duro|cheia|seca}
{adormeceu|dormiu|acordou|foi dormir} às @ {da manhã|da tarde|da noite|}
dormiu {uma hora|duas horas|três horas|uma hora e meia|meia hora|um quarto de hora|~ minutos}
dormiu das @ às @
{fez|dormiu} uma {sesta|soneca} {de ~ minutos|de uma hora|às @|no carrinho}
{está a dormir|adormeceu agora|acordou agora|acabou de acordar|acabou de adormecer}
{tem|está com|mediu|a febre está em} ° {de febre|graus|de temperatura|}
{dei|dei lhe|tomou} {vitamina d|a vitamina d|o antibiótico|o ferro|o xarope|ibuprofeno|as gotas} {às @|agora|agora mesmo}
{dei|tomou} $ {gotas|mililitros} {de vitamina d|de ferro|de ibuprofeno|de antibiótico|do xarope|às @}
{lembra me|avisa me} {daqui a $ horas|às @|amanhã às @|daqui a ~ minutos} {de dar o antibiótico|da vitamina d|de dar o remédio|para mudar a fralda|}
{comeu|almoçou|jantou} {sopa|papa|sopa de cenoura|sopa de legumes|puré de batata|banana|maçã|pêra|iogurte|fruta|peixe|frango} {às @|agora|e gostou|quase toda}
{tomou banho|dei banho|dei lhe banho|banho} {às @|agora|esta manhã}
{vomitou|está com tosse|está com o nariz entupido|tem o rabinho assado|está com cólicas|tem manchas na pele} {às @|agora|}
{esteve de barriga para baixo|tempo de barriga para baixo} ~ minutos
{pesa|está com|pesou} $ quilos {e #|e meio}
{mede|está com} ~ centímetros
{quando foi|a que horas foi} {a última mamada|o último biberão|a última fralda|a última toma}
{quanto|quantas vezes} {bebeu|mamou|dormiu|fez cocó} hoje
{começa|para|pára|pausa|continua} o cronómetro {da mama|da mama esquerda|da mama direita|do sono|}
{apaga|corrige} o último {registo|biberão|}
{abre|mostra|mostra me} {o diário|os gráficos|o relatório|o peso|as consultas}
não {quis mamar|quis o biberão|dormiu nada|fez cocó hoje|comeu nada}
{deu|tem|marcou} ° {no rabo|debaixo do braço|no ouvido|no termómetro|de febre}
{a cabeça|o perímetro da cabeça|a cabecinha} {mede|deu|tem} {trinta e cinco|trinta e seis|trinta e sete|trinta e oito|trinta e nove|quarenta} {e meio |}centímetros
{não respira|não está a respirar|não consegue respirar|respira mal|custa lhe a respirar|deixou de respirar|está a sufocar|engasgou}
{o menino|a menina|o bebé|} {está|ficou} {roxo|roxa|azul|azulado|azulada|mole|muito mole|sem reagir|com convulsões|a tremer todo}
{está|ficou|tem} {com |}{a cara|os lábios|a boca|a pele|as mãos|os pés|os dedos} {roxa|roxos|roxas|azul|azuis|azulada|azulados}
{não acorda|não reage|não abre os olhos|desmaiou|revirou os olhos|está a ter uma convulsão}
{engoliu|acho que engoliu|bebeu} {uma pilha|uma moeda|detergente|lixívia|um comprimido|uma pastilha da máquina|um produto de limpeza|uma peça}
caiu {da cama|do sofá|do colo|das escadas|da mesa} {e não acorda|e ficou mole|e bateu com a cabeça|e vomitou|}
{tem|fez cocó com|vomitou} sangue`;
function vgAll() {
  const V = { '#': [30, 40, 45, 50, 60, 65, 70, 75, 80, 90, 95, 100, 105, 110, 115, 120, 125, 130, 135, 140, 150, 160, 165, 170, 180, 190, 200, 210, 220, 240, 20, 25, 35, 55, 85], '~': [5, 10, 15, 20, 12, 8, 7, 25, 30, 6, 9, 11, 13, 14, 16, 17, 18, 19, 22, 35, 40, 45, 50], $: [2, 3, 4, 5, 1, 6, 8, 7, 9, 10, 12] };
  const at = Object.fromEntries('#~$@°'.split('').map(c => [c, 0])), H = Array.from({ length: 12 }, (_, i) => i + 1), Q = ['', ' e meia', '', ' e um quarto', '', ' e dez', ' e vinte', '', ' e cinco', ' menos um quarto'], next = (c, A) => A[at[c]++ % A.length];
  const val = c => c === '@' ? vgFem(H[at[c] % 12]) + Q[at[c]++ * 7 % 10] : c === '°' ? next(c, ['trinta e seis', 'trinta e sete', 'trinta e oito', 'trinta e nove']) + ' ' + ['e meio', 'e dois', 'vírgula cinco', 'e oito', 'vírgula quatro', '', 'e nove', 'vírgula nove', 'e um'][at[c] * 5 % 9] : vgNum(next(c, V[c]));
  const out = new Set(), open = s => { const m = /\{([^{}]*)\}/.exec(s); return m ? m[1].split('|').flatMap(x => open(s.slice(0, m.index) + x + s.slice(m.index + m[0].length))) : [s]; };
  for (const l of VG_T.split('\n')) { const S = open(l), k = Math.max(1, Math.min(6, Math.ceil(24 / S.length))); for (const s of S) for (let i = 0; i < (/[#~$@°]/.test(s) ? k : 1); i++) out.add(s.replace(/[#~$@°]/g, val).replace(/\s+/g, ' ').trim()); }
  return [...out];
}
// the list for a language, with the family's own words said on their own; null: the recogniser listens as before
function vozPhrases(lang, own) {
  if (!/^pt/.test(lang || '')) return null; const k = lang + '|' + (own || []).join('|'); if (VG.k === k) return VG.list;
  const br = s => s.replace(/\bbiberão\b/g, 'mamadeira').replace(/\bum mamadeira/g, 'uma mamadeira').replace(/\bcocó(?![a-zà-ÿ])/g, 'cocô').replace(/\bbebé(?![a-zà-ÿ])/g, 'bebê').replace(/\bdezasse/g, 'dezesse').replace(/\bdezanove/g, 'dezenove').replace(/\bcatorze/g, 'quatorze');
  const L = vgAll(), F = (own || []).map(x => String(x).toLowerCase().trim()).filter(x => /^[\p{L} '-]{2,40}$/u.test(x)).flatMap(x => [x, 'dei ' + x, 'tomou ' + x]);
  VG.k = k; return VG.list = [...new Set((/BR/i.test(lang) ? L.map(br) : L).concat(F))].slice(0, 5000);
}
if (typeof module === 'object') module.exports = { vozPhrases };
