'use strict';
/* Lê o relatório do pediatra como ele fica escrito no PDF, para os ensaios. O desenho mudou na 108 (modelo aprovado pelo dono); os
   números não. pdfText() dá cada texto com a página, o lugar, o tamanho e a largura verdadeira. antiga() volta a pôr o que lê nas linhas
   que os ensaios de antes procuram (dia, refeições, peito, biberão, sono…; «22/12/2026 23:40   2,5 ml»): tudo sai do PDF, nada da app.
   As datas saem do período escrito no cabeçalho, e cada linha tem de estar no seu dia: se não estiver, dá erro. */
const fs = require('fs'), path = require('path'), CH = { 0x80: '€', 0x85: '…', 0x95: '•', 0x96: '–', 0x97: '—', 0x9c: 'œ', 0x92: '’' };
let W = null; const larguras = () => W || (W = [...fs.readFileSync(path.join(__dirname, '../../web-beta/nunito.js'), 'utf8').matchAll(/\bw: '([\d ]+)'/g)].map(m => m[1].split(' ').map(Number)));
function pdfText(bytes) {
  const s = Buffer.from(bytes).toString('latin1'), pages = [], nu = /\+Nunito-/.test(s);
  for (const st of s.matchAll(/<< \/Length \d+ >>\nstream\n([\s\S]*?)\nendstream/g)) { // (the files of the letters have more in their header, and are not pages)
    const it = []; for (const m of st[1].matchAll(/BT \/F(\d) ([\d.]+) Tf ([\d. ]+) rg (-?[\d.]+) (-?[\d.]+) Td \(((?:\\.|[^\\)])*)\) Tj ET/g)) {
      const raw = m[6].replace(/\\(.)/g, '$1'), i = { b: m[1] !== '1', f: +m[1], size: +m[2], col: m[3], x: +m[4], y: 842 - m[5], t: raw.replace(/[\x80-\x9f]/g, c => CH[c.charCodeAt(0)] || '?') };
      if (nu) i.w = [...raw].reduce((a, c) => a + (larguras()[i.f - 1][c.charCodeAt(0) - 32] || 0), 0) * i.size / 1000; it.push(i); }
    pages.push(it);
  }
  pages.nu = nu; return pages;
}
const p2 = n => String(n).padStart(2, '0'), dm = d => `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()}`, mais = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), perto = (a, b) => Math.abs(a - b) < .06;
// o período, tal como está no cabeçalho pequeno: «21 a 27/12/2026», «24/11 a 23/12/2026» ou um dia só
function periodo(pages) {
  for (const i of pages.flat()) { const m = i.size === 9 && i.y === 59 && /^(?:(\d\d)(?:\/(\d\d))?(?:\/(\d{4}))?\s(\S+)\s)?(\d\d)\/(\d\d)\/(\d{4})$/.exec(i.t); if (m) { const b = new Date(+m[7], m[6] - 1, +m[5]); return { b, a: m[1] ? new Date(+(m[3] || m[7]), (m[2] || m[6]) - 1, +m[1]) : b, sep: m[4] || 'a' }; } }
  throw new Error('o relatório não diz o período');
}
function antiga(pages) {
  if (!pages.nu) return pages;
  const P = periodo(pages), out = [], novas = [], n = Math.round((P.b - P.a) / 864e5) + 1, ano = (/(\d{4}) \S+ \d\d:\d\d$/.exec((pages[0].find(i => i.y > 810 && /\d{4} \S+ \d\d:\d\d$/.test(i.t)) || {}).t) || [])[1]; let y = 0, k = 0;
  const linha = c => { y += 15; c.forEach((t, j) => novas.push({ b: false, size: 9.5, x: 40 + j * 56, y, t: String(t) })); };
  linha([`${P.sep === 'to' ? 'Period' : P.sep === 'al' ? 'Periodo' : 'Período'}: ${dm(P.a)} ${P.sep === 'al' ? 'a' : P.sep} ${dm(P.b)}`]);
  for (const pg of pages) {
    const fica = []; let H = [], g = null, tab = false;
    const fecha = () => { if (!g) return; const info = g.info.join(' '), m = /^(\d+) [^\s,]+(?:,| de| of| d['’])?\s*(.*)$/.exec(info); if (m && !g.c.some(x => x.d.length)) for (const x of g.c) x.d = [m[2]]; if (m && +m[1] !== g.c.length && !g.cont) throw new Error(`${g.nome.join(' ')}: diz ${m[1]} e mostra ${g.c.length}`); if (info && n <= 7) linha([`${g.nome.join(' ')}: ${/^\d+ [^\s,]+/.exec(info)[0]}`]); for (const x of g.c) linha([`${dm(x.dia)} ${x.h}   ${x.d.join(' ')}`]); for (const t of g.notas) linha([t]); g = null; };
    for (let q = 0; q < pg.length; q++) {
      const i = pg[q], c = i.x + i.w / 2;
      // a tabela dos medicamentos: os dias em cima, uma linha por medicamento, e em cada dia as horas com a dose por baixo
      const h = !tab && i.size === 8.6 && !i.b && i.x > 190 && /^\S+ (\d+)(?:\/(\d\d))?$/.exec(i.t); if (h && !(g && i.y < g.y + 6 && i.y > g.y - 30)) { fecha(); if (H.length && H[0].y !== i.y) H = []; let d = P.a; while (d <= P.b && !(d.getDate() === +h[1] && (!h[2] || d.getMonth() + 1 === +h[2]))) d = mais(d, 1); if (d > P.b) throw new Error('dia fora do período: ' + i.t); H.push({ c, d, y: i.y }); continue; }
      if (H.length && i.size === 10.2 && i.b && perto(i.x, 51.6)) { if (!g || g.c.length || g.info.length) { fecha(); g = { nome: [], info: [], c: [], notas: [], y: i.y }; } g.nome.push(i.t); continue; }
      if (g && i.size === 8.6 && perto(i.x, 51.6)) { g.info.push(i.t); continue; } if (g && i.size === 8.4 && perto(i.x, 51.6)) { g.notas.push(i.t); continue; } if (g && i.size <= 7.8 && !i.b && !/\d/.test(i.t) && i.size !== 7.4) continue;
      if (g && i.size === 10.2 && i.b && /^\d\d:\d\d$/.test(i.t)) { const o = H.reduce((a, b) => Math.abs(b.c - c) < Math.abs(a.c - c) ? b : a); if (Math.abs(o.c - c) > 1) throw new Error('hora fora da coluna: ' + i.t); g.c.push({ dia: o.d, h: i.t, d: [] }); if (!g.info.length) g.cont = 1; continue; } if (g && i.size === 7.4) { g.c[g.c.length - 1].d.push(i.t); continue; }
      fecha();
      // os totais por dia: a ordem do PDF novo é refeições, biberão, peito; a de antes é refeições, peito, biberão
      if (perto(i.x, 51.6)) { const L = pg.filter(o => Math.abs(o.y - i.y) < .02).sort((a, b) => a.x - b.x), t = L.map(o => o.t), d = /^\S+ (\d+)(, .*)?$/.exec(t[0]), md = /^(Média) de (\d+ dias?)$/.exec(t[0]), troca = r => [r[0], r[2], r[1], ...r.slice(3)];
        if (L[0] === i && (d && (t.length >= 8 || t.length === 2) || md)) { let nome; if (md) nome = `Média (${md[2]})`; else { const dia = mais(P.a, k++); if (dia.getDate() !== +d[1]) throw new Error(`linha fora do dia: ${t[0]}, esperado ${dm(dia)}`); nome = dm(dia) + (d[2] ? ' (até agora)' : ''); } linha([nome, ...(t.length === 2 ? t.slice(1) : troca(t.slice(1)).filter(x => x !== ''))]); tab = true; q += L.length - 1; continue; } }
      // «14/12 às 10:00», dos sintomas e das notas, com o ano; «120 ml de biberão»
      const s = i.size === 10 && perto(i.x, 40) && /^(\d\d\/\d\d)(\/\d{4})? \S+ (\d\d:\d\d)$/.exec(i.t); if (s) { fica.push({ ...i, t: `${s[1]}${s[2] || '/' + ano} ${s[3]}` }); continue; } const o = /^([\d.,]+ (?:ml|oz)) de biberão$/.exec(i.t); if (o) { fica.push({ ...i, t: 'biberão ' + o[1] }); continue; }
      if (/^(?:sem medição|not taken|sin medir|non prise)$/.test(i.t)) continue; // (na tabela do crescimento, onde o de antes deixava o lugar vazio)
      fica.push(i);
    }
    fecha(); out.push(fica);
  }
  if (k !== n) throw new Error(`o período tem ${n} dias e a tabela ${k}`);
  for (const i of novas) { const r = i.y / 15 - 1, pg = pages.length + Math.floor(r / 50); (out[pg] = out[pg] || []).push({ ...i, y: 40 + r % 50 * 15 }); } out.real = pages; return out;
}
module.exports = { pdfText, antiga };
