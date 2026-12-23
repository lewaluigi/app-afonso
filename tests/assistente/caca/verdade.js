'use strict';
/* A lista de verdade da caça: o que cada pai fez, por bebé e campo a campo, sem usar nada do código da app.
   Cada registo tem «cab»: as versões que são aceitáveis. Uma só quando a última ação é certa; várias quando a app morreu ou
   avisou que não havia espaço a meio (ou a versão antiga, ou a nova), ou quando os dois telemóveis mudaram o mesmo registo
   sem saberem um do outro (cada campo tem de vir de uma delas). Um valor pode ser um intervalo {de, ate}: a hora do toque. */
const MIN = 6e4, H = 36e5, vazio = v => v == null || v === '' || v === false || v === 0;
const FORA = new Set(['id', 'k', 'u', 'vt', 'anc']);
// um registo como campos simples: os lados do peito a contar ficam s0.a, s0.b... e o que é o mesmo que nada não conta
function plano(r) {
  const o = {}; for (const n of Object.keys(r)) { if (FORA.has(n)) continue; const v = r[n];
    if (n === 'segs' && Array.isArray(v)) v.forEach((g, i) => { o['seg' + i + '.s'] = g.s; o['seg' + i + '.a'] = g.a; if (g.b) o['seg' + i + '.b'] = g.b; });
    else if (v && typeof v === 'object' && !('de' in v)) o[n] = JSON.stringify(v); else if (n === 'x') { if (v) o.x = 1; } else if (v === true) o[n] = 1; else if (!vazio(v)) o[n] = v; }
  return o;
}
// rep: a hora foi escrita por extenso (01:40); na noite de outubro em que essa hora existe duas vezes, o ecrã não diz qual é, e as duas são aceites
const parede = t => { const d = new Date(t); return d.getDate() * 1440 + d.getHours() * 60 + d.getMinutes(); }, repete = { n: 0 };
const bate = (esp, v) => esp && typeof esp === 'object' && 'de' in esp ? typeof v === 'number' && (v >= esp.de && v <= esp.ate || !!esp.rep && [H, -H].some(x => v >= esp.de + x && v <= esp.ate + x && parede(v) === parede(v - x)) && !!++repete.n) : vazio(esp) && vazio(v) || esp === v;
// diferenças entre o esperado e o que está lá; livres: campos que a app escolhe e a lista só fixa
function difs(esp, r, livres = []) { const e = plano(esp), a = plano(r), out = []; for (const n of new Set([...Object.keys(e), ...Object.keys(a)])) if (!livres.includes(n) && !bate(e[n], a[n])) out.push({ campo: n, esperado: e[n], esta: a[n] }); return out; }

class Verdade {
  constructor() { this.bebes = { A: { recs: new Map(), porconfirmar: [] }, B: { recs: new Map(), porconfirmar: [] } }; this.n = { criados: 0, mudados: 0, incertos: 0, simultaneos: 0, dizerNao: 0 }; }
  cria(b, id, r, op) { this.bebes[b].recs.set(id, { id, k: r.k, cab: [r], vers: [r], ops: [op] }); this.n.criados++; }
  // pode ter ficado ou não (a app morreu, ou avisou que não havia espaço e morreu depois)
  talvez(b, esp, livres, op) { this.bebes[b].porconfirmar.push({ esp, livres, op }); this.n.incertos++; }
  certo(b, id) { const t = this.bebes[b].recs.get(id); return !!t && t.cab.length === 1 && !t.cab[0].x; }
  // antes: o que o telemóvel mostrava quando a pessoa mexeu. Devolve o erro, se isso não se explica
  muda(b, id, antes, novo, op, incerto) {
    const t = this.bebes[b].recs.get(id), igual = c => !difs(c, antes).length; let erro = null; this.n.mudados++;
    // um telemóvel apagou e anulou sem rede, e no mesmo passo o outro apagou: o valor que este mostrava é igual ao de agora,
    // mas ele não sabia de nada. São duas mudanças ao mesmo tempo, e qualquer das duas é aceitável
    const [p0, t0] = (t.ops[t.ops.length - 1] || '').split(' '), [p1, t1] = String(op).split(' '), cego = p0 === p1 && t0 !== t1 && t.vers.slice(0, -1).some(igual); t.ops.push(op);
    const causal = !cego && t.cab.length === 1 && igual(t.cab[0]);
    if (!causal) { if (!t.vers.some(igual) && this.mistura(t, antes).length) erro = this.mistura(t, antes); this.n.simultaneos++; }
    if (incerto) this.n.incertos++;
    t.cab = causal && !incerto ? [novo] : [...t.cab, novo]; t.vers.push(novo); return erro;
  }
  // cada campo vem de uma das versões aceitáveis (e as horas do peito fazem sentido juntas)
  mistura(t, r) {
    if (t.cab.length === 1) return difs(t.cab[0], r);
    if (t.cab.some(c => !difs(c, r).length)) return []; const C = [...t.cab, ...t.vers].map(plano), a = plano(r), out = [];
    for (const n of new Set([...C.flatMap(c => Object.keys(c)), ...Object.keys(a)])) if (!C.some(c => bate(c[n], a[n]))) {
      if (n === 'end' && r.k === 'feed' && a.end === a.ts + Math.round(((a.lm || 0) + (a.rm || 0)) * MIN)) continue; out.push({ campo: n, esperado: C.map(c => c[n]), esta: a[n] }); }
    return out;
  }
}
module.exports = { repete, Verdade, difs, plano, bate, MIN };
