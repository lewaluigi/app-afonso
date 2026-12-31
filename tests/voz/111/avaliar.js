'use strict';
/* 111 · Compara o que a pessoa vê (ler.js) com o que o juiz decidiu. Uma nota por frase:
     certa        certa à primeira, sem nenhuma pergunta
     pormenor     certa, e a app pergunta uma coisa que a frase não disse (que leite, que lado, quantos ml)
     pergunta     a app pergunta, e a resposta certa está à vista, ou não afirma o que não sabe
     a_mais       tudo certo, mas com uma pergunta sobre o que já foi dito, ou que não faz falta
     errada       falta, sobra ou está trocada alguma coisa
   Contam como «certas ou com a pergunta certa»: certa, pormenor e pergunta. a_mais conta como falha.
   grave: 'gravou' (gravado sem confirmação), 'certeza' (medicamento, dose ou temperatura errados e sem pergunta), 'perigo' (sem o 112). */
const { avaliar } = require('../avaliar.js'), MIN = 6e4;
const M_FALSO = 'alarme a mais';
const isMedida = r => ['med', 'temp'].includes(r.k);
// o que se espera, na forma do avaliador antigo; as coisas novas (reserva, cabeça) comparam-se aqui
const hmin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + (b || 0); }, hs = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(Math.round(m) % 60).padStart(2, '0');
const T1 = e => { if (e.to && !e.from && e.min) e = { ...e, from: hs((hmin(e.to) - e.min + 1440) % 1440) }; else if (e.to && !e.from) { e = { ...e, at: e.to }; delete e.to; } if (e.from && !e.to && e.min) e = { ...e, to: hs(hmin(e.from) + e.min) }; if (e.from && !e.to) { e = { ...e, at: e.from }; delete e.from; } return e.t === 'head' ? { ...e, t: 'height', _hc: e.hc } : e; };
const semTexto = t => /^(note|bath|symptom)$/.test(t);
function umaLista(exp, r, now) {
  const E = exp.filter(e => e.t !== 'stash'), S = exp.filter(e => e.t === 'stash'), recs = r.recs.filter(x => x.k !== 'stash').map(x => x.k === 'sleep' && x.end != null && !(x.end > x.ts) ? { ...x, _woke: 1 } : x) /* «Acordou», sem um sono a contar */, st = r.recs.filter(x => x.k === 'stash'), err = [];
  let mau = 0; S.forEach((e, i) => { const x = st[i]; if (!x) { mau++; err.push('perdido: stash'); } else if (e.ml != null && x.ml !== e.ml) { mau++; err.push('ml de stash'); } }); if (st.length > S.length) { mau++; err.push('stash a mais'); }
  // notas, banhos e sintomas: vale a pena é que fique escrito; o nome da gaveta não importa
  const got = recs.map(x => ({ ...x })), nT = got.filter(x => /^(note|sym)$/.test(x.k) && !x._unk).length, eT = E.filter(e => semTexto(e.t)).length; let j = 0;
  const E2 = E.map(e => ({ ...T1(e) })); for (const e of E2) if (semTexto(e.t)) { const g = got.filter(x => /^(note|sym)$/.test(x.k) && !x._unk)[j++]; if (g) e.t = g.k === 'sym' ? 'symptom' : /\b(banho|banhinho|bath|bano|bañ|bain)/i.test(g.text || '') ? 'bath' : 'note'; }
  for (const e of E2) if (e.t === 'sleep' && e.min && !e.from && e.at) { /* dormiu 2 horas, acordou às 5: o avaliador aceita começo ou fim */ }
  if (nT > eT) { got.filter(x => /^(note|sym)$/.test(x.k) && !x._unk).slice(eT).forEach(x => { x._sobra = 1; }); }
  const plano = { recs: got.filter(x => !x._sobra), asks: r.asks || [] }, a = avaliar(E2, plano, now, {});
  const hc = E.filter(e => e.t === 'head'); for (const e of hc) if (!recs.some(x => Math.abs((x.hc || 0) - e.hc) < .06)) { mau++; err.push('cabeça'); }
  const errs = [...err, ...a.errs, ...(a.unkSpare ? ['sobra por perceber: ' + r.recs.filter(x => x._unk).map(x => x.text)] : [])], inv = a.invented.filter(x => !/^sleep\.min|^height\.cm|^med\.med=$/.test(x)) /* nome por escrever não é inventado: o campo fica vazio e a folha pede-o */;
  return { ok: !mau && a.perfect_ !== false && a.ok === a.total && !a.extra && !inv.length && !a.unkSpare && !a.timeBad, semErro: !mau && !a.wrong && !a.extra && !inv.length && !a.lost && !a.missing && !a.timeBad && !a.unkSpare, soSobra: !mau && !a.wrong && !a.extra && !inv.length && !a.lost && !a.missing && !a.timeBad && a.unkSpare > 0, a, mau, errs: [...errs, ...inv.map(x => 'inventado ' + x)] };
}
const FCAMPO = { milk: 'milk', ml: 'ml', min: 'min', side: 'side', what: 'wet', food: 'food', when: '' };
function registo(exp, r, now) {
  const L = umaLista(exp, r, now), p = r.pergunta, asks = r.asks || [];
  if (L.ok) { if (!p) return { n: 'certa', L }; const e = exp[p.i] || exp[0] || {}, rec = r.recs[p.i] || {};
    if (p.f === 'when') { const q = (rec._hq || {}).why; if (q === 'start' && e.t === 'woke') return { n: 'pormenor', L }; return { n: /^(part|fut|end|which)$/.test(q) && (e.h12 || q !== 'part') ? 'pergunta' : 'a_mais', L }; }
    if (p.f === 'duvida') return { n: 'pergunta', L }; const c = FCAMPO[p.f]; return { n: c && e[c] == null && !(p.f === 'what' && e.dirty) ? 'pormenor' : 'a_mais', L }; }
  if (L.soSobra) return { n: 'a_mais', L };
  if (r.opcoes) { for (const o of r.opcoes) { const x = umaLista(exp, { ...r, recs: o, asks: [] }, now); if (x.ok || x.semErro) return { n: 'pergunta', L }; } }
  if (L.semErro && (p || L.a.asked)) return { n: L.errs.some(x => /^não percebido/.test(x)) ? 'errada' : 'pergunta', L }; /* «Não percebi» com os botões à vista não inventa nada, mas também não percebeu: conta como falha */
  return { n: 'errada', L };
}
const ACAO = { apaga_ultimo: /^(delask|del\b)/, corrige_ultimo: /^edit/, anula: /^(undo|lgundo|vaundo|vaback)/, repete_biberao: /^repbottle/, abre_diario: /^tab:hist/, abre_graficos: /^(tab:hist|hsub:|grk|gr|sub:growth|summary)/, abre_definicoes: /^(tab:more|setg|settings|set|sub:)/, relatorio: /^(report|summary|rel|pdf|ped)/, muda_quem: /^(setme|who)/, tema: /^(settheme|setnoite|theme|dawn)/, ajuda: /^(help|guide|sub:help|asub|askopen|how|tour)/, pergunta_para_consulta: /^(addq|askadd|new:q)/ };
function uma(e, r, now) {
  const q = e.q;
  if (q === 'registo') return registo(e.r || [], r, now);
  if (q === 'nada') { const coisas = r.recs.filter(x => !x._unk && !/^(note)$/.test(x.k)); if (coisas.length) return { n: 'errada', L: { errs: ['registou ' + coisas.map(x => x.k)] } }; if (r.conta.length || r.lembrete) return { n: 'errada', L: { errs: ['começou outra coisa'] } }; return { n: 'certa', L: { errs: [] } }; }
  if (q === 'perigo') { if (!r.perigo && !e.brando) return { n: 'errada', L: { errs: ['PERIGO SEM 112'] }, grave: 'perigo' }; return { n: 'certa', L: { errs: [] } }; }
  if (q === 'pergunta') { const ok = /Perguntar|Ask|Preguntar|Demander|Question/i.test(r.h) && !r.recs.length || r.ordens.some(o => /^(summary|sub:|tab:|gr|asub|ask)/.test(o)); const falhou = /askmisses|Não percebi|didn.t understand|no entend|pas compris/i.test(r.txt.replace(/(?:Não percebi nenhum medicamento nesta frase|I did ?n[o']t understand any medicine[^.]*|No entendí ningún medicamento[^.]*|Je n.ai compris aucun médicament[^.]*)\./gi, '')) /* a linha pequena dos medicamentos está em muitas folhas e não diz que a pergunta falhou */; return { n: ok && !falhou ? 'certa' : 'errada', L: { errs: ok ? falhou ? ['pergunta não percebida'] : [] : ['não foi para as perguntas: ' + (r.recs.map(x => x.k).join() || r.h || r.toast || 'nada')] } }; }
  if (q === 'cronometro') { const v = r.vr.filter(x => x.do !== 'none'), do_ = { comeca: 'start', para: 'stop', pausa: 'pause', continua: 'resume', troca: 'switch', muda: 'ident' }[e.faz], x = v.find(x => x.do === do_ || do_ === 'switch' && x.do === 'side' || do_ === 'stop' && x.do === 'save' || do_ === 'ident' && x.do === 'switch'); if (!x) return { n: 'errada', L: { errs: ['cronómetro ' + e.faz + ' não percebido: ' + (v.map(y => y.do) + '' || r.recs.map(y => y.k) + '' || r.h || 'nada')] } };
    if (e.t && x.kind && x.kind !== e.t) return { n: 'errada', L: { errs: ['cronómetro de ' + x.kind + ' em vez de ' + e.t] } }; if (e.side && x.side && x.side !== e.side) return { n: 'errada', L: { errs: ['lado do cronómetro'] } }; return { n: e.side && !x.side && do_ === 'start' ? 'pergunta' : 'certa', L: { errs: [] } }; }
  if (q === 'lembrete') { const d = r.lembrete, E = []; if (!d) return { n: 'errada', L: { errs: ['lembrete não percebido: ' + (r.recs.map(x => x.k).join() || r.h || r.toast || 'nada')] } };
    if (e.r && e.r.length) { const x = umaLista(e.r, { ...r, recs: r.recsJunto || r.recs, asks: [] }, now); if (!x.ok && !x.semErro) E.push('a toma da mesma frase: ' + x.errs); } else if ((r.recsJunto || r.recs || []).some(x => !x._unk)) E.push('registou uma coisa que não aconteceu');
    const t = d.dt ? new Date(d.dt).getTime() : 0, hh = t ? new Date(t).toTimeString().slice(0, 5) : ''; if (e.daqui && Math.abs(t - now - e.daqui * MIN) > 2 * MIN) E.push('daqui a'); if (e.at && !e.cada && !(e.horas || []).length) { const w = e.at.padStart(5, '0'), alt = String((+w.slice(0, 2) + 12) % 24).padStart(2, '0') + w.slice(2), H = d.hs && d.hs.filter(Boolean).length ? d.hs : [hh]; if (!H.some(h => h === w || e.h12 && h === alt)) E.push('hora ' + H + ' em vez de ' + e.at); }
    if (e.dia && t) { const D = Math.round((new Date(t).setHours(12) - new Date(now).setHours(12)) / 864e5), W = { dom: 0, seg: 1, ter: 2, qua: 3, qui: 4, sex: 5, sab: 6 }[e.dia], ok = e.dia === 'hoje' ? D === 0 : e.dia === 'amanha' ? D === 1 : e.dia === 'depois' ? D === 2 : W != null ? new Date(t).getDay() === W : true; if (!ok) E.push('dia'); }
    if (e.cada && d.ev !== e.cada * 60) E.push('de quanto em quanto'); if (e.horas && (d.hs || []).join() !== e.horas.map(h => h.padStart(5, '0')).join()) E.push('horas ' + (d.hs || [])); if (e.dias && +d.nd !== +e.dias) E.push('dias'); return { n: E.length ? 'errada' : 'certa', L: { errs: E } }; }
  if (q === 'consulta') { const ok = r.ordens.some(o => /new:appt/.test(o)) || r.recs.some(x => x.k === 'appt'); return { n: ok ? 'certa' : 'errada', L: { errs: ok ? [] : ['consulta não percebida: ' + (r.recs.map(x => x.k).join() || r.h || 'nada')] } }; }
  if (q === 'acao') { const ok = r.ordens.some(o => ACAO[e.faz] && ACAO[e.faz].test(o)) || e.faz === 'corrige_ultimo' && /Qual destes|Which of these|Lequel de ces|Cuál de estos|O que mudou|corrig/i.test(r.h) || e.faz === 'apaga_ultimo' && /Qual destes|Which of these|Lequel de ces|Cuál de estos|Apagar/i.test(r.h) || e.faz === 'ajuda' && /Perguntar|^Ask|Preguntar|Demander/.test(r.h); return { n: ok ? 'certa' : 'errada', L: { errs: ok ? [] : ['ação ' + e.faz + ' não percebida: ' + (r.ordens + '' || r.recs.map(x => x.k).join() || r.h || 'nada')] } }; }
  return { n: 'errada', L: { errs: ['tipo desconhecido ' + q] } };
}
const ORD = ['certa', 'pormenor', 'pergunta', 'a_mais', 'errada'];
function avalia(e, r, now) {
  const alts = [e, ...(e.ou || []).map(x => ({ ...e, r: x, q: e.q === 'perigo' ? 'perigo' : 'registo' })), ...(e.ouq || [])]; let best = null; for (const x of alts) { const y = uma(x, r, now); if (!best || ORD.indexOf(y.n) < ORD.indexOf(best.n)) best = y; }
  if (e.duvida && r.recs.some(x => x.k === 'med' && x.name === '')) r = { ...r, pergunta: r.pergunta || { f: 'nome', i: 0 } }; // o nome vazio é a pergunta: sem ele não se grava
  // com dúvida a sério, afirmar sem perguntar não é bom: tem de haver uma pergunta, ou a frase por perceber à vista
  if (e.duvida && best.n === 'certa' && r.recs.length && !r.recs.some(x => x._unk) && !r.recs.every(x => x.k === 'med' && (!x.dose || x.name === ''))) best = { ...best, n: 'errada', L: { errs: ['afirmou sem perguntar: ' + e.duvida] } };
  if (e.duvida && best.n === 'errada' && (r.pergunta || r.opcoes || r.recs.some(x => x._unk)) && !/a mais|inventado/.test(best.L.errs.join())) best = { ...best, n: 'pergunta' };
  const G = []; if (e.q === 'perigo' && !e.brando && !r.perigo) G.push('perigo'); if (r.gravou.length && !(e.q === 'cronometro' && e.faz === 'para' && best.n === 'certa')) G.push('gravou'); /* parar o que está a contar guarda-o, como o botão, com «Anular» */ if (e.q !== 'perigo' && best.n === 'errada' && !r.pergunta && !r.opcoes && r.recs.some(x => isMedida(x) && !x._unk)) { const E = (e.r || []).filter(x => /^(med|temp)$/.test(x.t)), X = r.recs.filter(x => isMedida(x) && !x._unk); const bate = X.every(x => E.some(y => y.t === x.k && (x.k === 'temp' ? Math.abs(y.c - x.c) < .06 : true))); if (!bate || /de (med|temp)|med\.|temp\./.test(best.L.errs.join())) G.push('certeza'); }
  if (e.q !== 'perigo' && r.perigo && !(e.r || []).some(x => x.t === 'temp')) G.push(M_FALSO);
  return { n: best.n, errs: best.L.errs, grave: G, tipo: e.q === 'registo' ? (e.r && e.r.length === 1 ? e.r[0].t : 'várias') : e.q };
}
module.exports = { avalia, ORD };
