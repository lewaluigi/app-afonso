'use strict';
// ---------- the sheet for whoever stays with the baby (108) ----------
// (contract: docs/108-CONTRATO.md)
const FO_V = 108; // app.js asks for it: with a page of this version and an older file, the app puts itself together again
/* Kept in settings.fo, one key for each field, so that two phones can write two fields without internet and both stay; t is when it
   was last written. The app only adds what is recorded, always with its day and hour, and says so; what is missing stays missing.
   It never works out a dose, nor when the next one is. Nothing of this goes to the paediatrician's link, the summary, the PDF of the
   appointment or the box of errors: it only leaves from the button below, with everything on the screen first. */
const FO_K = [['come', 'Como come', 'Quanto, de quê, em que posição'], ['dorme', 'Como adormece', 'Onde, com quê, que sinais dá de sono'], ['acalma', 'O que acalma', 'Colo, música, passeio'], ['med', 'Medicamentos: o que ficou combinado', 'O que dar, quando e quanto, como o médico disse'], ['cont', 'Contactos', 'Quem ligar primeiro, com o número'], ['morada', 'Morada (opcional)', 'Para dizer a quem vier ajudar'], ['nota', 'Outras coisas', 'O que mais precisa de saber']];
const FO_MAX = 600;
// clean() in app.js calls it. A field of a newer version stays, when it is small text.
function foClean(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return undefined; const out = {}; let n = 0;
  for (const k in o) { const v = o[k]; if (k === 't') { if (typeof v === 'number' && isFinite(v) && v > 0) out.t = v; } else if (k.length <= 20 && typeof v === 'string' && v.trim() && n++ < 20) out[k] = v.slice(0, FO_MAX); }
  return out;
}
const foT = k => { const f = S().fo; return f && typeof f[k] === 'string' ? f[k].trim() : ''; };
// The allergies and conditions of the profile, as they were written (saude.js); nothing is concluded from an empty list.
function foAlg() {
  if (typeof sgList === 'function' && typeof sgLine === 'function') return sgList().map(sgLine); const a = S().alg; if (!a || typeof a !== 'object' || Array.isArray(a)) return [];
  return Object.values(a).filter(x => x && typeof x.t === 'string' && x.t.trim()).map(x => `${x.t.trim()} (${[x.k === 'doença' ? 'doença' : 'alergia', x.c === 'médico' ? 'dita pelo médico' : 'suspeita dos pais'].map(tr).join(', ')})`);
}
// Medicines: the ones that are set, with the hour the family wrote, and the last one recorded with its dose as it was written.
function foMeds(now) {
  return S().meds.filter(m => m.on !== false && m.name).map(m => { const l = list('med').find(r => pdMedOf(r, m) && r.ts <= now + TU_SKEW), e = m.everyH || 24, dose = l && String(l.dose || '').trim(); return tr(m.name) + ': ' + [e >= 24 ? tx('hora marcada {a}', { a: m.at || '09:00' }) : tx('marcado de {n} em {n} horas', { n: e }), dose ? tx('dose na última toma registada: {a}', { a: dose }) : tr('a dose não está escrita'), l ? tx('última toma registada {a}', { a: tuWhen(l.ts, now) }) : tr('sem tomas registadas')].join(', '); });
}
// The whole sheet, as [kind, label, [lines]]. addr: with the address.
function foParts(now, addr) {
  const P = [], add = (k, l, ...x) => { x = x.flat().filter(Boolean); if (x.length) P.push([k, tr(l), x]); }, reg = s => tx('Último registo: {a}', { a: s }), L = tuLines(now), last = k => { const x = L.find(y => y[0] === k); return x && x[2] !== tr('sem registo') ? x[2] : ''; }, sl = list('sleep').find(r => r.end > 0 && r.ts <= now + TU_SKEW), M = foMeds(now), SM = S().meds.filter(m => m.on !== false && m.name), D = medDoses(now - DAY, now + MIN).filter(d => !SM.some(m => pdMedOf(d.r, m))).map(d => tx('{a} ({b}) {c}', { a: tr(d.name), b: d.dose, c: tuWhen(d.ts, now) })).join('; ');
  // what may be needed in a hurry comes first
  add('note', 'Contactos', foT('cont')); if (addr) add('note', 'Morada', foT('morada'));
  const E = EM(); add('temp', 'Emergência', [E.e + (E.alt ? ' / ' + E.alt : ''), E.health && E.health.join(': '), E.tox && tr('Antivenenos') + ': ' + E.tox].filter(Boolean).join(' · '), E.unsure && tr('Confirma o número de emergência do país onde estás.'));
  const A = foAlg(); add('sym', 'Alergias e doenças', A.length ? A : tr('Nada escrito na app. Não quer dizer que não haja: confirma com os pais.'));
  add('med', 'Medicamentos', foT('med'), M, D && tx('Dado nas últimas 24 horas: {a}', { a: D }), foT('med') || M.length || D ? tr('A app não diz que dose dar. Se falta alguma coisa, liga aos pais antes de dar.') : tr('Nenhum escrito na app. Não dês nenhum sem falar com os pais.'));
  add('feed', 'Como come', foT('come'), last('feed') && reg(last('feed'))); add('nappy', 'Fralda', last('nappy') && reg(last('nappy')));
  add('sleep', 'Como adormece', foT('dorme'), sl && reg(describe(sl).filter(Boolean).join(' · ') + ', ' + tuWhen(sl.ts, now))); add('note', 'O que acalma', foT('acalma')); add('note', 'Outras coisas', foT('nota'));
  return P;
}
const foWhen = now => tx('Folha vista a {a}', { a: dmy(now) + ' ' + hm(now) }) + (S().fo && S().fo.t ? '. ' + tx('Escrita a {a}', { a: dmy(S().fo.t) + ' ' + hm(S().fo.t) }) : '');
const foTitle = () => tx('Ficar com {a}', { a: S().name && S().name !== 'Bebé' ? S().name : tr('o bebé') });
const foText = addr => { const now = Date.now(), c = LANG === 'fr' ? ' :' : ':'; return [foTitle(), foWhen(now), ...foParts(now, addr).map(([, l, x]) => '\n' + l + c + '\n' + x.map(t => '- ' + t.replace(/\s*\n\s*/g, '\n  ')).join('\n'))].map(t => unitText(t)).join('\n'); };
// A phone number the family wrote, or an emergency number, is a link that calls
const foTel = t => esc(t).replace(/(?<![\d/:.,])\+?\d(?:[ -]?\d){2,14}(?![\d/:.,]*\d)/g, n => { const d = n.replace(/[^\d+]/g, ''); return d.length >= 9 || [EM().e, EM().alt, EM().tox, ...(EM().health || [])].some(x => x && String(x).replace(/\D/g, '') === d) ? `<a href="tel:${d}">${n}</a>` : n; });
function foSheet() {
  const now = Date.now(), v = VIEWER(), miss = FO_K.filter(([k]) => !foT(k) && k !== 'morada' && k !== 'nota' && !(k === 'med' && !S().meds.some(m => m.on !== false))).map(x => tr(x[1]));
  openSheet(`<h3><span data-t>${esc(foTitle())}</span><button class="btn sm" data-a="close">Fechar</button></h3><p class="mute" data-t>${esc(foWhen(now))}</p>
    <div class="card tuc"><ul class="handl tul fol">${foParts(now, true).map(([k, l, x]) => `<li><span class="d" style="--c:${colOf(k)}" aria-hidden="true">${ic(k)}</span><span data-t><b>${esc(l)}</b> ${x.map(t => `<span class="fop">${['Contactos', 'Emergência'].map(tr).includes(l) ? foTel(t) : esc(t)}</span>`).join(' ')}</span></li>`).join('')}</ul></div>
    ${v ? '' : `${miss.length ? `<p class="mute" data-t>${esc(tx('Falta escrever: {a}.', { a: miss.join(', ') }))}</p>` : ''}<div class="savebar"><div class="row" style="flex-wrap:wrap"><button class="btn${miss.length ? ' pri' : ''}" data-a="foedit">Escrever</button><button class="btn${miss.length ? '' : ' pri'}" data-a="foshare">Partilhar ou imprimir</button></div></div>`}`);
}
let foWas = {};
function foEdit() {
  foWas = {}; openSheet(`<h3>Escrever a folha<button class="btn sm" data-a="folha">Voltar</button></h3><p class="mute">Deixa em branco o que não quiseres. Quem está na família, também quem só vê, lê esta folha.</p>${FO_K.map(([k, l, h]) => { foWas[k] = foT(k); return `<label class="f"><span>${l}</span><textarea data-fo="${k}" rows="2" maxlength="${FO_MAX}" placeholder="${h}">${esc(foWas[k])}</textarea></label>`; }).join('')}<p class="mute">As alergias escrevem-se no Perfil do bebé.</p><div class="savebar"><button class="btn pri wide" data-a="fosave">Guardar</button></div>`);
}
let foAddr = false;
function foOut() {
  tuShow(foTitle(), foText(foAddr), 'folha', `${foT('morada') ? `<label class="tog"><span>Levar também a morada</span><input type="checkbox" role="switch" data-fomor ${foAddr ? 'checked' : ''}></label>` : ''}<button class="btn wide" data-a="fopdf" style="margin-top:.5rem">Guardar em PDF, para imprimir</button>`);
}
// The same text of the confirmation, on paper
function foPdf(text) {
  const d = pdfDoc(), L = 48, W = d.W - 2 * L, T = text.split('\n'); let y = 0; const page = () => { d.page(); y = 56; }, put_ = (s, size, bold) => { for (const ln of s.trim() ? d.wrap(s, size, W, bold) : ['']) { if (y > d.H - 50) page(); if (ln) d.text(L, y, ln, size, bold); y += size + 5; } };
  page(); T.forEach((s, i) => put_(s, i ? 11 : 18, !i || /^\S.*:$/.test(s) && !T[i - 1])); return d.bytes();
}
Object.assign(EXTRA_ACTIONS, {
  folha() { foAddr = false; foSheet(); },
  foedit() { if (!VIEWER()) foEdit(); },
  // only the fields changed here are written over what there is: another phone may have written the others meanwhile
  fosave() {
    if (VIEWER()) return; const o = { ...(S().fo || {}) }; let n = 0; for (const e of document.querySelectorAll('#sheet [data-fo]')) { const k = e.dataset.fo, v = e.value.trim().slice(0, FO_MAX); if (v === foWas[k]) continue; n++; if (v) o[k] = v; else delete o[k]; }
    if (n) { o.t = Date.now(); setS({ fo: o }, true); haptic(); } render(true); foSheet(); toast(n ? 'Folha guardada' : 'Nada mudou');
  },
  foshare() { if (!VIEWER()) foOut(); },
  async fopdf() { if (VIEWER() || !tuOut) return; await pdfOut(foPdf(tuOut.text), `folha-${dmy(Date.now()).replace(/\//g, '-')}.pdf`, tuOut.title); }
});
VIEW_OK.add('folha');
document.addEventListener('change', e => { if (e.target && e.target.dataset && 'fomor' in e.target.dataset) { foAddr = e.target.checked; foOut(); const t = document.querySelector('#sheet [data-fomor]'); if (t) t.focus({ preventScroll: true }); } });
const foRow = () => `<button class="mrow" data-a="folha" aria-haspopup="dialog"><span class="d" style="--c:var(--feed)">${ic('note')}</span><span class="b"><b>Folha para quem fica com o bebé</b><span>Como come, adormece, contactos</span></span><span class="chev" aria-hidden="true">›</span></button>`;
const foBtn = () => `<button class="btn wide" data-a="folha" aria-haspopup="dialog" style="margin-bottom:.9rem">Folha para quem fica com o bebé</button>`;
