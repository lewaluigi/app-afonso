'use strict';
/* Portuguese as it is spoken at home (version 105): the ways of saying that the lists of words cannot hold. Works on
   the whole text, before the numbers are read (vozFix), and only for European and Brazilian Portuguese:
   - contractions and small forms ("tá", "prá", "minutinhos", "leitinho") become the plain ones;
   - a thermometer read aloud ("trinta e sete e quatro") says its degrees; "eram onze e quarenta" is a time;
   - "mamou às cinco, às sete e às oito e meia" is three feeds; "bebeu 150 mas ficaram 30" is 120;
   - what is only mentioned ("vomitou o biberão", "ainda não mamou", "logo dou-lhe banho") is no record: those words
     carry a mark (FALA_M) that no list knows, taken out wherever the text is shown.
   General rules of the language, never a phrase. No DOM and no app state here. */
const FALA_M = 'z_', FALA_MR = /(?<![\p{L}\p{N}])z_(?=[\p{L}\p{N}])/gu;
const falaRe = (() => { const C = { a: '[aáàâã]', e: '[eéê]', i: '[ií]', o: '[oóôõ]', u: '[uúü]', c: '[cç]' }, memo = new Map();
  // a pattern written without accents, that matches with them; \b as Portuguese letters see it. Letters after "\" and in [] stay
  return (src, fl) => { const k = src + (fl || ''); let r = memo.get(k); if (!r) { let o = '', cls = false;
    for (let i = 0; i < src.length; i++) { const c = src[i]; if (c === '\\') { const n = src[++i]; o += n === 'b' ? '(?:(?<![\\p{L}\\p{N}_])(?=[\\p{L}\\p{N}_])|(?<=[\\p{L}\\p{N}_])(?![\\p{L}\\p{N}_]))' : '\\' + n; } else if (c === '[') { cls = true; o += c; } else if (c === ']') { cls = false; o += c; } else o += !cls && C[c] ? C[c] : c; }
    memo.set(k, r = new RegExp(o, 'giu' + (fl || ''))); } r.lastIndex = 0; return r; }; })();
// numbers in words or digits, as the recogniser gives them
const FALA_U = '(?:uma?|dois|duas|tres|quatro|cinco|seis|sete|oito|nove)', FALA_D = '(?:vinte|trinta|quarenta|cinquenta)', FALA_T = '(?:dez|onze|doze|treze|catorze|quatorze|quinze|dezasseis|dezesseis|dezassete|dezessete|dezoito|dezanove|dezenove)';
const FALA_MIN = `(?:(?:vinte|trinta|quarenta|cinquenta)(?: e ${FALA_U})?|${FALA_T}|cinco|[0-5]?\\d)`;
const FALA_H = `(?:uma|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|treze|catorze|quinze|dezasseis|dezassete|dezoito|dezanove|vinte(?: e (?:uma|duas|tres))?|[01]?\\d|2[0-3])`;
const FALA_HM = `(?:${FALA_H}(?: horas)?(?: e (?:meia|(?:um )?quarto|tres quartos|${FALA_MIN})| menos (?:um quarto|${FALA_MIN}))?|[01]?\\d(?::|h)[0-5]\\d|2[0-3](?::|h)[0-5]\\d|meio[- ]dia(?: e (?:meia|um quarto|${FALA_MIN})| menos (?:um quarto|${FALA_MIN}))?|meia[- ]noite(?: e (?:meia|um quarto|${FALA_MIN})| menos (?:um quarto|${FALA_MIN}))?)`;
const FALA_PER = '(?:,? (?:da|de) (?:manha|tarde|noite|madrugada))?';
const FALA_UNIT = '(?:ml|mililitros?|min|minutos?|minutinhos?|horas?|horinhas?|gotas?|gotinhas?|gramas?|quilos?|kg|cm|centimetros?|semanas?|dias?|meses|mes|anos?|vezes|colher\\p{L}*|graus|por cento|euros?)';
const FALA_AMT = `(?:(?:cento|duzentos|trezentos)(?: e (?:${FALA_D}|sessenta|setenta|oitenta|noventa)(?: e cinco)?| e (?:${FALA_T}|cinco))?|cem|(?:cinquenta|sessenta|setenta|oitenta|noventa)(?: e cinco)?|[1-3]\\d[05]|[5-9][05])`;
const FALA_NUM = '(?<!\\b(?:cento|duzentos|trezentos|mil) e )'; // not the end of a bigger number
function ptFala(text) {
  let s = ' ' + String(text || '') + ' ';
  const R = (re, to, fl) => { s = s.replace(falaRe(re, fl), to); };
  // what is said around a place of a long text: its own sentence, and no further than a dozen words
  const near = (all, at, len) => (all.slice(Math.max(0, at - 70), at).split(/[.;!?](?!\d)/).pop()) + ' ' + all.slice(at, at + len + 45).split(/[.;!?](?!\d)/)[0] + ' ';
  // ---- contractions of speech, and the small forms of units and of the words of records
  R('\\b(?:ta|tas)\\b(?= )', m => /s$/i.test(m) ? 'estás' : 'está'); R('\\btava\\b', 'estava'); R('\\bma(?=mando\\b)', 'mar'); R('\\bmarmando\\b', 'a mamar'); s = s.replace(/açorda/gi, 'assorda'); R('\\b(de|uma|a|com) acorda\\b', '$1 assorda'); R('\\btavam\\b', 'estavam'); R('\\b(?:to|tou)\\b(?= a )', 'estou'); R('\\btive(?=ram\\b)', 'estive');
  s = s.replace(/(^|[\s,])h[ãa]n?(?=\s*[,.])/gi, '$1hum'); // "hã," is a hesitation, never "há"
  R(`\\b(ha|faz)[.,] (?=(?:\\d{1,3}|uma?|${FALA_U}|${FALA_D}|vinte|trinta|quarenta|cinquenta)(?: e (?:${FALA_U}|meia))? (?:min|minutos?|minutinhos?|horas?|horinhas?)\\b)`, '$1 '); // "há. 45 minutos": the pause of the recogniser
  R('\\b(ha|faz) (?:coisa de|para ai|prai|p[ra]*i|cerca de) ', '$1 ');
  R("\\bpr['’]?a (?=(?:cima|baixo|tras|frente|fora|dentro|casa|aqui|ali|ca|la|caraças|\\p{L}+[aei]r)\\b)", 'para ');
  R("\\bpr['’]?a\\b", 'para a'); R("\\bpr['’]?o\\b", 'para o'); R('\\bpras\\b', 'para as'); R('\\bpros\\b', 'para os'); R('\\bbou\\b', 'vou'); R('\\binda\\b', 'ainda');
  R('\\bminutinh?os?\\b', 'minutos'); R('\\bmeia horinha\\b', 'meia hora'); R('\\b(noite|tarde|manha) inteirinha\\b', '$1 inteira'); R('\\bcolherzinha', 'colher'); R('\\bhorinhas\\b', 'horas'); R('\\bhorinha\\b', 'hora'); R('\\bgotinhas?\\b', 'gotas'); R('\\bquilinhos?\\b', 'quilos');
  R('\\bfraldinhas\\b', 'fraldas'); R('\\bfraldinha\\b', 'fralda'); R('\\bleitinho\\b', 'leite'); R('\\bbiber(?:ao|on|o)(?:zinho|sinho)\\b', 'biberão'); R('\\bmamadinhas?\\b', 'mamada'); R('\\bson(?:inho|equinha)\\b', 'sono'); R('\\bsestinha\\b', 'sesta'); R('\\bpeitinhos?\\b', 'peito'); R('\\besquerdinha\\b', 'esquerda'); R('\\bdireitinha\\b(?= |,|\\.)', m => m);
  R('\\bfebrinha\\b', 'febre'); R('\\bxarop(?:inho|ezinho)\\b', 'xarope'); R('\\b(?:amarelinh)([oa]s?)\\b', 'amarel$1'); R('\\bverdinh([oa]s?)\\b', 'verde'); R('\\bcastanhinh([oa]s?)\\b', 'castanh$1'); R('\\bbanhoca\\b', 'banho'); R('\\blado do coracao\\b', 'lado esquerdo');
  // ---- what is only mentioned: the object of a vomit, what did not happen, what is still to be done
  const mark = m => m.replace(/(?<![\p{L}\p{N}_])[\p{L}\d]+(?:-[\p{L}\d]+)*(?![\p{L}\p{N}_])/gu, w => FALA_M + w.replace(/-/g, ''));
  const OBJ = '(?:biberao|leite|lanche|almoco|jantar|sopa|papa|fruta|iogurte|comida|ceia|pequeno-almoco|mamada)';
  R(`\\b((?:vomitou|bolsou|bolcou|golfou|deitou fora|deitou fora|botou fora|cuspiu|mandou fora)(?: \\p{L}+){0,2}? (?:o|a|os|as) )(${OBJ}(?: toda| todo)?(?: das (?:${FALA_HM}))?)\\b`, (m, a, b) => a + mark(b));
  R(`\\b(desde que (?:se )?|antes de |sem |nao (?:consegue|quer|quis|queria) |a pedir |custa-lhe |custa a |a hora de |para |fome para |vontade de )((?:mamou|bebeu|comeu|dormiu|acordou|levantou|adormeceu|mamar|beber|comer|dormir)(?: (?:o|a) ${OBJ})?)\\b`, (m, a, b) => /^antes de/i.test(a) ? m : a + mark(b));
  R('\\b((?:acordou|acordado|acordada|levantou-se) (?:de uma |da |de )(?:mais uma )?)(sesta|soneca|soninho|sono)\\b', (m, a, b) => a + mark(b));
  // changing "the little one", or only "mudei": the nappy
  if (!falaRe('\\b(?:fraldas?|roupa|body|lencois|lencol|babygrow|cama)\\b').test(s)) R('\\b(mudei|mudou|mudamos|troquei|trocou)(-lhe|-o|-a)?(?= (?:o|a) \\p{L}+(?: |,|\\.|$)| *(?:[,.;]|$)| (?:e|as|ha|agora|ja|outra)\\b)(?! (?:o|a) (?:mama|lado|medicamento|dose|horario|leite|peito))', '$1 a fralda');
  // ---- three quarters of an hour, a quarter of an hour
  R('\\btres quartos? de hora\\b', '45 minutos'); R('\\b(?:um (?:e )?)?quarto de hora\\b', '15 minutos'); R('\\buma? hora e tres quartos\\b', '105 minutos');
  // ---- "três menos dez", "dez para as três", "sete e três quartos", "às dez cinquenta": the time of the clock in figures
  const num = w => { const W = NLU_NUM.pt.w; let n = 0; for (const p of falaFlat(w).split(/\s+/)) { if (/^\d+$/.test(p)) n += +p; else if (p !== 'e') { if (W[p] == null) return null; n += W[p]; } } return n; };
  const minOf = m => /quarto/i.test(m) ? 15 : num(m), less = (h, m) => { h = /meio/i.test(h) ? 12 : /meia/i.test(h) ? 24 : num(h); m = minOf(m); return h && m && m < 60 ? `${h - 1 || 12}:${String(60 - m).padStart(2, '0')}` : null; };
  R(`\\b(${FALA_H}|meio[- ]dia|meia[- ]noite) menos (um quarto|${FALA_MIN})\\b(?! (?:ml|mililitros|graus|gotas))`, (m, h, x) => less(h, x) || m);
  R(`\\b(?:as |a |aos? )?(${FALA_MIN}|um quarto) (?:minutos )?para as? (${FALA_H}|meio[- ]dia|meia[- ]noite)\\b`, (m, x, h) => { const t = less(h, x); return t && falaRe('^(?:um quarto|cinco|dez|quinze|vinte|vinte e cinco|\\d+)$').test(x) ? 'às ' + t : m; });
  R(`\\b(as|pelas) (${FALA_H}) e tres quartos\\b`, (m, a, h) => num(h) ? `${a} ${num(h)}:45` : m);
  R(`\\b(as|pelas) (${FALA_U}|dez|onze|doze) ((?:vinte|trinta|quarenta|cinquenta)(?: e cinco)?|dez|quinze)(?= *(?:[,.;]|$| da ))`, (m, a, h, x) => `${a} ${num(h)}:${num(x)}`);
  // ---- a thermometer read aloud: 34 to 42 and a decimal, with no unit after it and not after a time word
  const noT = `(?<!\\b(?:as|das|pelas|pelas|ate as|menos|desde as|ha|faz|eram|sao) )`, noU = `(?!(?:,? e)? ?(?:${FALA_UNIT}|quilos)\\b)(?! e (?:${FALA_D}|${FALA_T}|\\d))`;
  R(`${FALA_NUM}${noT}(?<!\\be |\\d |:)\\b(trinta e (?:quatro|cinco|seis|sete|oito|nove)|quarenta e (?:uma?|dois)|quarenta(?= virgula| ponto| e meio))(?: graus)?,?(?: e| virgula| ponto) (${FALA_U}|meio|\\d)\\b(?! ?[:h])${noU}`, (m, a, b) => /\bvirgula|ponto\b/i.test(m) && /graus/.test(m) ? m : `${a} vírgula ${/^meio$/i.test(b) ? 'cinco' : b} graus`);
  // with no decimal it needs a word of temperature near it
  const HOT = '\\b(?:termometro|axila|sovaco|testa|ouvido|medi|mediu|tinha|quente|quentinh[oa]|queimar|escaldar|a arder|febre|febril|temperatura|certos|ben-?u-?ron|brufen|paracetamol|graus)\\b';
  // "subiu de 38 para 39", "baixou dos 39 para os 37 e meio": the value now is the last one
  R(`\\b(subiu|desceu|baixou?|passou|aumentou)( a febre| a temperatura)? (?:de|dos) (${FALA_NUM}|\\d\\d(?:[.,]\\d)?)(?: graus)? para (?:os )?(?=(?:trinta|quarenta|3[4-9]|4[0-2])\\b)`, '$1$2 para ');
  if (falaRe(HOT).test(s)) R(`${FALA_NUM}${noT}(?<!\\be |\\d |:)\\b(trinta e (?:seis|sete|oito|nove)|quarenta(?: e uma?)?)(?: certos| em ponto)?\\b(?! (?:(?:${FALA_U} )?(?:virgula|ponto)|e ${FALA_U}\\b))${noU}`, (m, a, at, all) => falaRe(HOT).test(near(all, at, m.length)) && !falaRe('\\b(?:tirei|extrai|bebeu|mamou|mamada|dormiu|tomou|biberao|leite|esquerda|direita|papou|emborcou)(?: (?:de|uns|umas|so|quase))?$').test(all.slice(0, at).trim()) ? a + ' graus' : m);
  // kilos and grams said together: "seis quilos setecentos e vinte", "cinco e novecentos na balança"
  R(`\\b(${FALA_U}|dez|onze|doze|\\d{1,2})(?: quilos)?(?: e)? ((?:cem|cento|duzentos|trezentos|quatrocentos|quinhentos|seiscentos|setecentos|oitocentos|novecentos)(?: e (?:${FALA_D}|sessenta|setenta|oitenta|noventa|${FALA_T}|${FALA_U})){0,2}|\\d{3})(?: gramas)?\\b`, (m, k, g, at, all) => { if (!/quilo/i.test(m) && !falaRe('\\b(?:pesa\\p{L}*|peso|balanca|quilos)\\b').test(all)) return m; const x = num(k), y = num(g); return x && y && y < 1000 ? `${String(x + y / 1000).replace('.', ',')} quilos` : m; });
  R(`\\b(${FALA_U}|dez|onze|doze|\\d{1,2}) quilos e meio\\b`, (m, k) => { const x = num(k); return x ? `${x},5 quilos` : m; });
  // ---- times said with a verb: "eram onze e quarenta", "são sete e meia", "eram seis e tal"
  R(`\\b(?:eram|sao|era)(?: (?:quase|umas|mais ou menos|ai|prai))? (${FALA_HM})(${FALA_PER})(?= *(?:[,.;](?!\\d)|$| e tal| e picos| e pouco| quando| da | de m| mamou| bebeu| fez| acordou| adormeceu))(?! (?:de|dos|das) (?!manha|madrugada))`, (m, a, b) => ' às ' + a + b);
  R('\\b(?: e (?:tal|picos|pouco|qualquer coisa|troca o passo))\\b(?=[ ,.;])', (m, at, all) => new RegExp('(?:às|as|pelas|há|ha)\\s[^,.;]{2,24}$', 'i').test(all.slice(Math.max(0, at - 30), at)) ? '' : m);
  // a part that is only a time ("leite cento e quarenta, oito e um quarto"): said between pauses, with its minutes
  R(`([,.;] )(${FALA_H} (?:e (?:meia|(?:um )?quarto|${FALA_MIN})|menos (?:um quarto|${FALA_MIN})))(${FALA_PER})(?= *(?:[,.;]|$))`, (m, p, t, per, at, all) => falaRe(`^(?:vinte|trinta) e ${FALA_U}$`).test(t) || !falaRe('\\b(?:fralda|xixi|coco|leite|biberao|mamou|bebeu|mamada|peito|mama|banho|sopa|papa|comeu|sesta)\\b').test(all.slice(0, at)) || falaRe('\\b(?:as|pelas) (?:\\d|uma|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze)').test(all) ? m : p + 'às ' + t + per);
  R(`\\b(fralda|xixi|coco|biberao|mamada) da (uma(?: e (?:meia|um quarto|${FALA_MIN}))?)\\b`, '$1 à $2'); R(`\\b(fralda|xixi|coco|biberao|mamada) das (${FALA_HM})\\b(?! (?:as|ate))`, '$1 às $2');
  R(`\\b(meio-dia|meio dia) menos (um quarto|${FALA_MIN})\\b`, (m, a, b) => ({ 'um quarto': '11:45' })[b.toLowerCase()] || m);
  // ---- the same action at several times: "mamou às cinco, às sete e às oito e meia"
  const AS = '(?:as|a|ao|pelas)', T1 = `${AS} ${FALA_HM}${FALA_PER}`;
  R(`\\b(mamou|mamada|bebeu|vomitou|bolsou|acordou|chorou|tossiu|arrotou|xixi|coco|fralda|mudei a fralda|mudei-lhe a fralda|mudamos a fralda|trocamos a fralda|troquei a fralda|fez xixi|fez coco)((?: ontem| hoje| ja)?(?: duas vezes| tres vezes| quatro vezes)?,?) (${T1}(?:(?:,| e| e depois| e depois so|, depois)? ${T1})+)(?= *(?:[,.;]|$))`, (m, a, x, ts) => {
    if (!falaRe(` e (?:depois )?(?:so )?${T1}$`).test(ts) || falaRe(`${T1} ${T1}`).test(ts)) return m; // no "e" before the last: a correction
    const L = ts.match(falaRe(T1)); return L && L.length > 1 ? a + x.replace(falaRe(' (?:duas|tres|quatro) vezes'), '') + ' ' + L[0] + L.slice(1).map(t => ', ' + a.replace(/^fez /i, 'fez ') + ' ' + t).join('') : m; });
  // ---- how much was really taken: what was left goes out; "só bebeu 70" is what counts
  const N = `(?:(?:cento|duzentos|cem|vinte|trinta|quarenta|cinquenta|sessenta|setenta|oitenta|noventa|${FALA_T}|cinco)(?: e (?:${FALA_D}|sessenta|setenta|oitenta|noventa|${FALA_T}|cinco)){0,2}|\\d{1,3})`;
  R(`\\b(${N})((?: ml| mililitros)?),? (?:mas |e )?(?:ficaram|ficou|sobraram|sobrou|deixou|deixou la|restaram)(?: la| so)? (${N})(?: ml| mililitros)?((?: no fundo| no biberao| la)?)(?= *(?:[,.;]|$))`, (m, a, u, b) => { const x = num(a), y = num(b); return x && y && x > y && x - y >= 10 ? `${x - y} ml` : m; });
  R(`\\b(${N})((?: ml| mililitros)?),? (?:mas )?so (?:bebeu|tomou|quis|mamou) (?:uns )?(${N})(?= *(?:ml|mililitros|[,.;]|$))(?: ml| mililitros)?`, (m, a, u, b) => { const x = num(a), y = num(b); return x && y && y < x ? `${y} ml` : m; });
  // both sides, that much on each, with the pump: the two together
  if (falaRe('\\b(?:tirei|bomba|saquei|sacou|tirou leite|extrai)\\b').test(s)) {
    if (!falaRe('\\bmam(?:ou|ada|adas)\\b').test(s)) R('\\b(?:das duas|dos dois|de ambas as|de ambos os|nas duas|nos dois) (?:mamas|maminhas|peitos|lados)\\b', 'dos dois lados');
    R(`\\b(${N})((?: ml| mililitros)?) (?:de|em|por|para) cada(?: lado| mama| peito| uma)?\\b`, (m, a) => { const x = num(a); return x ? `${2 * x} ml dos dois lados` : m; });
    R(`\\b(?:na |da )?(esquerda|direita)(?: deu)? (${N})(?: ml| mililitros)?,?(?: e)? (?:na |da )?(esquerda|direita)(?: deu)? (${N})\\b(?: ml| mililitros)?`, (m, l1, a, l2, b) => { const x = num(a), y = num(b); return x && y && falaFlat(l1) !== falaFlat(l2) ? `${x + y} ml dos dois lados` : m; });
  }
  // ---- milk with its amount and no "biberão": a bottle, unless it came from the pump
  if (!falaRe('\\b(?:tirei|tirar|tirou|saquei|sacou|sacar|bomba|extrai|biberao|bebeu|mamadeira)\\b').test(s)) R(`\\b(leite(?: (?:materno|do peito|da mae|adaptado|artificial|de lata|em po|de formula|do frigorifico|quente|morno)){0,2},? (?:foram |sao |uns )?${FALA_AMT})\\b(?! (?:${FALA_UNIT.replace('ml|mililitros?|', '')}))`, 'biberão de $1');
  R(`\\b(?:dei|demos|deu)(?:-lhe)?(?: uns)? (${FALA_AMT})\\b(?= *(?:[,.;]|$| (?:as|de leite|do adaptado|do meu)\\b| e (?!${FALA_D}|${FALA_T}|${FALA_U}|sessenta|setenta|oitenta|noventa)))`, (m, a) => falaRe('\\b(?:tirei|bomba|sacou|saquei|extrai|gotas|ben-?u-?ron|brufen|paracetamol)\\b').test(s) ? m : `bebeu ${a} ml`);
  R('\\b(?:tirar|tirou|sacou|saquei|sacar|tiramos|tirado) (?:o )?(?:meu )?leite\\b(?! (?:do frigorifico|do lume|da mesa))', 'tirei leite');
  // an amount alone, in a phrase that names no action ("cento e vinte às cinco"): a bottle, shown to confirm
  if (!falaRe('\\b(?:mam\\p{L}*|beb\\p{L}*|biber\\p{L}*|leite|tirei|tirar|bomba|sac\\p{L}+|gotas|xarope|graus|pes\\p{L}*|quilos?|med\\p{L}*|centimetros|dorm\\p{L}*|sesta|sono|acord\\p{L}*|minutos|horas?|semanas|meses|euros|fraldas|sopa|papa|comeu|gramas|passos|leitinho|fralda|xixi|coco)\\b').test(s))
    R(`(^ |[,.;] )(${FALA_AMT})( mililitros| ml)?(?=,? (?:as|ao|tudo|todo|agora|ha|de manha)\\b| *(?:[,.;]|$))`, (m, p, a) => { const v = num(a); if (!(v >= 50 && v <= 300)) return m; if (typeof VF_GUESS === 'object') VF_GUESS.push({ f: 'ml', v }); return `${p}biberão de ${a} ml`; });
  R(`\\bbiberao(?:zinho)? (${FALA_AMT}) (${T1}) e (?:outros?|mais) (${FALA_AMT}) (${T1})`, 'biberão $1 ml $2, biberão $3 ml $4');
  R(`\\b(?:uns|umas) (${FALA_AMT})(?:,| ou| a) (${FALA_AMT})\\b`, (m, a, b) => { const x = num(a), y = num(b); if (!(x && y && y > x && y - x <= 40)) return m; if (typeof VF_GUESS === 'object') VF_GUESS.push({ f: 'ml', v: y }); return `${y} ml`; });
  R(`\\b(esquerda|direita) (${FALA_U}|${FALA_T}|vinte|trinta|\\d{1,2}),?( e)? (a |na |da )?(esquerda|direita) (${FALA_U}|${FALA_T}|vinte|trinta|\\d{1,2})\\b(?! (?:ml|mililitros|minutos|horas))`, (m, a, x, e, p, b, y) => falaFlat(a) !== falaFlat(b) && falaRe('\\bmam(?:ou|ada|ar)\\b').test(s) ? `${a} ${x} minutos e ${p || ''}${b} ${y} minutos` : m);
  // "dois mililitros e meio"; "vinte minutos, ou foram vinte e cinco"; "não, minto, às dez e vinte"
  R(`\\b(${FALA_U}|${FALA_T}|vinte|\\d{1,3}) (ml|mililitros?|gotas) e meio\\b`, (m, a, u) => num(a) ? `${num(a)},5 ${u}` : m);
  // "vinte minutos, ou foram vinte e cinco, foram vinte e cinco": the second amount has the unit of the first
  R(`\\b(${N}) (minutos|ml|mililitros|gotas|graus|horas),? (?:ou|nao|alias|digo|quer dizer),? (?:foram|eram|foi|melhor|mais|foram mais)? ?(${N})\\b(?! ?(?:${FALA_UNIT}|e meia)\\b)(?:,? (?:foram|eram|foi) (${N})\\b(?= *(?:[,.;]|$)))?`, (m, x, u, y, z) => num(y) && (!z || num(z) === num(y)) ? `${num(y)} ${u}` : m);
  R('\\b(?:nao,? )?(?:minto|enganei-me)\\b', 'não'); R('\\bou (?:foram|eram|foi)(?: mais)?\\b', 'ou melhor'); R('\\bnao,? espera(?: la| ai)?\\b', 'não'); R('([,.;] )espera(?: la| ai)?(?= *,)', '$1hum');
  // ---- sleep: how it is said
  R(`\\b(?:deitou-se|deitou|deitei-o|deitei-a|adormeceu) (as ${FALA_HM}${FALA_PER}) e (?:levantou-se|acordou|despertou) (as ${FALA_HM}${FALA_PER})`, (m, a, b) => `dormiu d${a} ${b}`);
  R('\\b(?:pegou|caiu|ferrou|entrou|embalou) (?:logo |outra vez |de novo )?(?:no|num|a) sono\\b(?: profundo)?', 'adormeceu'); R('\\bfoi(?:-se)? (?:la )?(?:para o|ao|a) sono\\b', 'adormeceu'); R('\\bfech(?:ou|ar) os olhinhos\\b', 'adormeceu');
  R('\\b(?:banho|fralda|coco|xixi|sesta|febre) nao (?:houve|fez|tem|teve|ha|quis|deu)\\b', mark);
  // what the one speaking feels or thinks of it, in a part of its own ("estou assustado", "não gosto nada disto")
  R('(?<=[,.;] *)(?:(?:e |mas |ai |que )?(?:eu )?(?:ja )?(?:estou|estamos|fiquei|ficamos|nao gosto|nao gostei|nao sei|sei la|nao percebo|gracas a|louvado|coitad\\p{L}+(?= *(?:[,.;]|$))|que (?:alivio|susto|bom|chatice|rico|lindo)|valha-me|ai jesus|tenho (?:medo|sono)|estou-me)\\b[^,.;\\d]*)(?=[,.;]|$)', m => falaRe('\\b(?:mam|beb[ei]|biber|fralda|xixi|coco|dorm|leite|banho|febre|bomba|dar|dei|mudar)').test(m) ? m : mark(m));
  R('\\bagora (?:e )?(?:para a |vai para a |vamos para a )?cama\\b(?= *(?:[,.;]|$))', 'adormeceu'); R('\\b(?:o )?sono foi (as|a|ao)\\b', 'adormeceu $1');
  // "sujou-se até às orelhas", "passa pouco", "nem deu para nada", "o resto foi para o cano": said of it, not another record
  R('(?<=[,.;] *)(?:e )?(?:sujou-se|sujou tudo|lambuzou-se|(?:ja )?passa pouco|nem deu para (?:a )?nada|o resto foi|largou logo|que nem um|ficou (?:so )?um|ficou tod[oa]) ?[^,.;\\d]*(?=[,.;]|$)', m => falaRe('\\b(?:mam(?!a )|beb[ei]|xixi|coco|dorm|febre|chor|vomit|bols|calm|irrit|agitad|rabug)').test(m) ? m : mark(m));
  // "à esquerda e largou a chorar", "desde que bebeu": how it ended is not a second action
  R(`\\b(dormiu,? (?:nao,? |espera,? |alias,? )+)?(mamou) primeiro e so depois dormiu\\b`, 'mamou e dormiu');
  // "acordou às duas, às quatro e às seis" with a comment before; "ele deitou às dez, acordou às onze"
  R(`\\b(?:deitou-se|deitou|adormeceu) (as ${FALA_HM}${FALA_PER}),? (?:e )?(?:acordou|levantou-se|despertou) (as ${FALA_HM}${FALA_PER})`, (m, a, b) => `dormiu d${a} ${b}`);
  // said of what was just told, not another record: "comeu quase tudo", "adormeceu na mama", "mamou deitadinho", "acordou a berrar",
  // "enquanto dormia", "despachou num instante"
  R('(?<=\\b(?:sopa|papa|fruta|puré|pure|iogurte|biberao|leite|caldinho|caldo|ml|mililitros)\\b[^,.;]*[,.;] *)(?:e )?(?:ja )?(?:comeu|bebeu|papou|mamou|provou|despachou)(?: (?:quase )?tudo| (?:mais de )?metade| bem| pouco| num instante| tudinho)(?: [^,.;\\d]*)?(?=[,.;]|$)', mark);
  R('\\b(adormeceu|dormiu|ferrou) ((?:n[ao]|ao|a) (?:mama|peito|colo|caminho|carro|carrinho))\\b(?! (?:esquerd|direit))', (m, a, b) => /mama|peito/i.test(b) ? a + ' ' + mark(b) : m);
  R('\\b(mamou|bebeu|comeu) (deitad\\p{L}+|sentad\\p{L}+|em pe)\\b', (m, a, b) => a + ' ' + mark(b));
  R('\\b(acordou|acordado|acordada) (a (?:berrar|chorar|rir|gritar)|(?:todo|toda) \\p{L}+)\\b', (m, a, b) => a + ' ' + mark(b));
  R('\\benquanto (?:ele |ela |o bebe |a bebe )?(?:dormia|mamava|comia|bebia|dorme|mama|come)\\b', mark);
  R('\\b(acordou) ((?:muito |tao |bem[- ]|mal[- ])?[\\p{L}-]+) (as ' + FALA_HM + FALA_PER + ')(?= *(?:[,.;]|$))', (m, a, b, t) => falaRe('^(?:as|a|e|de|da|do|para|com|outra|hoje|ontem|duas|tres)\\b').test(b) ? m : `${a} ${t} ${b}`);
  R('\\bfaz agora (?=uma?|duas|dois|tres|meia|\\d)', 'há ');
  R('\\b(tirei (?:leite)?[^.;\\d]{0,14}?), (?:deu|deram|foram|sairam) (?=' + N + ')', '$1 ');
  // a dry nappy is not a hard poo
  if (!falaRe('\\b(?:coco|fezes|poia|caca)\\b').test(s)) R('\\b(fraldas?\\b[^.;]*? )(sec[oa]s?|sequinh[oa]s?)\\b', (m, a, b) => a + mark(b));
  const DOER = '(?:mamou|mamaram|bebeu|comeu|dormiu|acordou|adormeceu|fez|houve|tomou|bolsou|vomitou|arrotou|quis|mamada|mudei|dei|jantou|almocou|lanchou)';
  R(`\\b(?:ainda )?(nao|nem|nunca) (?:lhe |me |o |a )?${DOER}\\b(?: (?:nada|(?:a |o )?(?:fralda|banho|biberao|sopa|coco|xixi|papa|jantar|almoco|lanche)))?`, (m, a, at, all) => falaRe('^(?:ainda|nem|nunca)').test(m) || falaRe('^ *(?:nada|[,.;]|hoje|desde|ha)').test(all.slice(at + m.length)) || falaRe('(?:nada|houve)$').test(m) ? mark(m) : m);
  R('\\b(comeu|bebeu|quis|mamou) (\\p{L}+) nao, ', (m, a, b) => mark(`${a} ${b}`) + ' z_não, ');
  R(`\\b(?:logo(?: a noite| a tarde| mais logo)?|amanha|mais logo|daqui a (?:bocado|pouco|nada|uma? \\p{L}+)),? (?:\\p{L}+ )?(?:dou|damos|da|vou|vamos|vai|mudo|tomo|faco|fazemos|toma|tem)\\b[^,.;]*`, mark);
  R(`\\b(?:nao te esquecas|nao se esqueca|nao esquecer|e preciso|temos de|tenho de|tenho que|temos que|tens de|falta|faltam|lembra-me de|da para) (?:de )?(?:comprar|ir comprar|trazer|encomendar|buscar|lavar|marcar|ir)\\b[^,.;]*`, mark);
  R(`\\b(?:a que horas|quando|quantas vezes|quanto) (?:e que )?(?:ele|ela|o bebe|a bebe|foi que)?\\b ?(?:mamou|bebeu|acordou|dormiu|comeu|fez|adormeceu)\\b[^.;]*`, mark);
  return s.trim();
}
const falaFlat = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const falaClean = x => String(x || '').replace(FALA_MR, '').replace(/assorda/g, 'açorda');
// everyday words that look like a word of the records and are none ("sozinha", "carrinho", "prato", "favor"): never mended
const FALA_COMUNS = new Set('feito feita feitos feitas direto certo certa pronto pronta falta festa ferias carta parte porta forte perto arreou arrear espera levantar levanta tapete assustado assustada toalhita toalhitas gaiatinho borbulhinhas filhinho filhota bochecha bochechas sobrancelha dedo dedos nariz ferrar horario ampola seringa fervura sinal sinais costura vergonha paciencia sorte festinha festinhas cantiga cantigas historia historias aniversario visita visitas prenda conversa roupinha espelho sapato sapatos sozinho sozinha carrinho caminho prato pratinho pouquinho bocadinho quentinho quentinha friozinho limpinho limpinha preguica costas balanca farmacia conformes despenteado despenteada consolado consolada consolou atura altura vizinha vizinho mensagem festa favor fazes faz malandro malandra anjinho amor filho filha netinho netinha neto neta menina menino moce mocinho gaiato gaiata cachopo cachopa petiz rapaz rapariga miudo miuda tranquilo tranquila sossegado sossegada estas estamos estavam seco costume gosto nada tudo todos parece janela janelas armario cozinha quarto sala rua jardim parque praia carro telemovel chave oculos casaco manta mantinha chupeta chucha brinquedo boneco televisao musica trabalho escola creche medico medica doutora enfermeira hospital urgencia semana semanas sabado domingo segunda terca quinta sexta janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro primeiro primeira segundo ultima ultimo devagar depressa cedo antes durante quando porque onde como quem coisa coisas melhor pior igual mesmo mesma outro outra outros outras algum alguma cheio cheia cheirinho cheiro cheirava cara carinha cabeca cabecinha perna pernas perninhas braco bracos maos mao pes olho olhos olhinhos ouvido ouvidos boca lingua gengivas orelha orelhas cabelo pele barriguinha colo colinho cadeira cadeirinha berco caminha almofada lencol pijama roupa meias botas gorro banheiro toalha toalhitas agua aguinha sabao casa verdade certeza problema dinheiro conta contas compras supermercado jantarada panela lume fogao vinho cafe cha pai mae avo avozinha avozinho tia tio primo prima irmao irma contente cansado cansada doente fraquinho fraquinha gordinho gordinha lindo linda bonito bonita riso risada voz barulho silencio luz noite noitinha tardinha manhazinha madrugadinha'.split(' '));
const falaComum = f => FALA_COMUNS.has(f) || /^[a-z]{4,}inh[oa]s?$/.test(f);
if (typeof module === 'object' && module.exports) module.exports = { ptFala, falaClean };
