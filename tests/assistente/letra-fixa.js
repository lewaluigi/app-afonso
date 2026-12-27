'use strict';
/* Uma letra só com medidas, feita aqui, para os ensaios que medem distâncias a texto. A app usa a letra do telemóvel, e cada máquina tem a sua:
   com esta, o ensaio dá o mesmo em todas. Todos os sinais têm a mesma largura (larg, em partes do tamanho da letra) e nenhum tem desenho.
   letra(p, larg): põe-na na página e confirma que ficou mesmo a ser usada. */
function fonte(larg) {
  const U = 1000, N = 0x500, u16 = v => [v >> 8 & 255, v & 255], i16 = v => u16(v & 65535), u32 = v => [v >>> 24, v >>> 16 & 255, v >>> 8 & 255, v & 255], A = Math.round(larg * U), up = 930, dn = -240, zeros = n => new Array(n).fill(0);
  const uni = s => [...s].flatMap(c => u16(c.charCodeAt(0))), nomes = [[1, 'EnsaioFixa'], [2, 'Regular'], [3, 'EnsaioFixa'], [4, 'EnsaioFixa'], [5, 'Version 1.0'], [6, 'EnsaioFixa']]; let o = 0; const reg = nomes.flatMap(([id, s]) => { const r = [3, 1, 0x409, id, s.length * 2, o].flatMap(u16); o += s.length * 2; return r; });
  const T = {
    'OS/2': [u16(4), i16(A), u16(400), u16(5), u16(0), [650, 600, 0, 75, 650, 600, 0, 350, 50, 300].flatMap(i16), u16(0), zeros(10), u32(1), zeros(12), [69, 78, 83, 65], u16(0x40), u16(0x20), u16(0x4FF), i16(up), i16(dn), u16(0), u16(up), u16(-dn), u32(1), u32(0), i16(500), i16(700), u16(0), u16(32), u16(1)].flat(),
    cmap: [u16(0), u16(1), u16(3), u16(10), u32(12), u16(12), u16(0), u32(28), u32(0), u32(1), u32(0x20), u32(0x4FF), u32(1)].flat(), // cada sinal, o seu número; todos com a mesma largura
    glyf: [i16(1), i16(0), i16(0), i16(1), i16(1), u16(2), u16(0), [1, 1, 1], i16(0), i16(1), i16(0), i16(0), i16(0), i16(1), [0]].flat(),
    head: [u32(0x10000), u32(0x10000), u32(0), u32(0x5F0F3CF5), u16(0), u16(U), zeros(16), i16(0), i16(dn), i16(A), i16(up), u16(0), u16(8), i16(2), i16(1), i16(0)].flat(),
    hhea: [u32(0x10000), i16(up), i16(dn), i16(0), u16(A), i16(0), i16(0), i16(A), i16(1), i16(0), i16(0), zeros(8), i16(0), u16(1)].flat(),
    hmtx: [u16(A), i16(0), zeros(2 * (N - 1))].flat(), loca: null, maxp: [u32(0x10000), u16(N), u16(3), u16(1), zeros(4), u16(1), zeros(16)].flat(),
    name: [u16(0), u16(nomes.length), u16(6 + 12 * nomes.length), reg, nomes.flatMap(([, s]) => uni(s))].flat(), post: [u32(0x30000), zeros(28)].flat()
  };
  while (T.glyf.length % 4) T.glyf.push(0); T.loca = [u32(0), ...Array.from({ length: N }, () => u32(T.glyf.length))].flat();
  const soma = b => { let s = 0; for (let i = 0; i < b.length; i += 4) s = s + ((b[i] || 0) * 16777216 + ((b[i + 1] || 0) << 16 | (b[i + 2] || 0) << 8 | b[i + 3] || 0)) >>> 0; return s; };
  const K = Object.keys(T).sort((a, b) => a < b ? -1 : 1), q = 2 ** Math.floor(Math.log2(K.length)) * 16, H = [u32(0x10000), u16(K.length), u16(q), u16(Math.log2(q / 16)), u16(K.length * 16 - q)].flat(), corpo = []; let at = 12 + 16 * K.length;
  for (const k of K) { const b = T[k]; H.push(...[...k].map(c => c.charCodeAt(0)), ...u32(soma(b)), ...u32(at + corpo.length), ...u32(b.length)); for (const x of b) corpo.push(x); while (corpo.length % 4) corpo.push(0); }
  return Buffer.from([...H, ...corpo]).toString('base64');
}
async function letra(p, larg) {
  await p.evaluate(async d => { const f = new FontFace('EnsaioFixa', Uint8Array.from(atob(d), c => c.charCodeAt(0)), { weight: '100 900' }); await f.load(); document.fonts.add(f); const s = document.createElement('style'); s.textContent = '*{font-family:EnsaioFixa!important}'; document.head.append(s); }, fonte(larg));
  const w = await p.evaluate(() => { const e = document.createElement('span'); e.textContent = 'Acordado há 10h'; e.style.cssText = 'position:absolute;font-size:100px;letter-spacing:0;white-space:nowrap'; document.body.append(e); const v = e.getBoundingClientRect().width / 1500; e.remove(); return v; });
  if (Math.abs(w - larg) > .01) throw new Error(`a letra de medidas não está a ser usada: ${w} em vez de ${larg}`);
}
module.exports = { fonte, letra };
