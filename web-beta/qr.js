'use strict';
/* Small QR code generator: byte mode, error correction level L, versions 1 to 6 (up to 134 bytes). */
const QR_SPEC = [null, [19, 7, 1], [34, 10, 1], [55, 15, 1], [80, 20, 1], [108, 26, 1], [136, 18, 2]]; // data codewords, EC per block, blocks
const QR_ALIGN = [null, 0, 18, 22, 26, 30, 34];
function qrMatrix(text) {
  const data = [...new TextEncoder().encode(text)], ver = QR_SPEC.findIndex(s => s && data.length <= s[0] - 2);
  if (ver < 1) return null;
  const [nData, nEc, nBlocks] = QR_SPEC[ver], n = 17 + 4 * ver;
  // --- bit stream
  const bits = []; const push = (v, len) => { for (let i = len - 1; i >= 0; i--) bits.push(v >> i & 1); };
  push(4, 4); push(data.length, 8); data.forEach(b => push(b, 8)); push(0, Math.min(4, nData * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const cw = []; for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; cw.length < nData; p ^= 1) cw.push(p ? 17 : 236);
  // --- Reed-Solomon over GF(256)
  const exp = [], log = []; for (let i = 0, x = 1; i < 255; i++) { exp[i] = x; log[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  const mul = (a, b) => a && b ? exp[(log[a] + log[b]) % 255] : 0;
  let gen = [1]; for (let i = 0; i < nEc; i++) { const g = new Array(gen.length + 1).fill(0); gen.forEach((c, j) => { g[j] ^= c; g[j + 1] ^= mul(c, exp[i]); }); gen = g; }
  const ecc = blk => { const r = new Array(nEc).fill(0); for (const b of blk) { const f = b ^ r.shift(); r.push(0); for (let j = 0; j < nEc; j++) r[j] ^= mul(gen[j + 1], f); } return r; };
  const size = nData / nBlocks, blocks = [], eccs = [];
  for (let b = 0; b < nBlocks; b++) { blocks.push(cw.slice(b * size, (b + 1) * size)); eccs.push(ecc(blocks[b])); }
  const all = []; for (let i = 0; i < size; i++) blocks.forEach(b => all.push(b[i])); for (let i = 0; i < nEc; i++) eccs.forEach(e => all.push(e[i]));
  // --- function patterns
  const m = Array.from({ length: n }, () => new Array(n).fill(0)), fn = Array.from({ length: n }, () => new Array(n).fill(false));
  const set = (r, c, v) => { if (r >= 0 && r < n && c >= 0 && c < n) { m[r][c] = v ? 1 : 0; fn[r][c] = true; } };
  const finder = (r0, c0) => { for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) set(r0 + r, c0 + c, r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6 || r >= 2 && r <= 4 && c >= 2 && c <= 4)); };
  finder(0, 0); finder(0, n - 7); finder(n - 7, 0);
  for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  if (QR_ALIGN[ver]) { const a = QR_ALIGN[ver]; for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(a + r, a + c, Math.max(Math.abs(r), Math.abs(c)) !== 1); }
  for (let i = 0; i < 9; i++) { if (!fn[8][i]) set(8, i, 0); if (!fn[i][8]) set(i, 8, 0); }
  for (let i = 0; i < 8; i++) { set(8, n - 1 - i, 0); set(n - 1 - i, 8, 0); }
  set(n - 8, 8, 1);
  // --- data, zigzag from the bottom right
  const stream = []; all.forEach(b => { for (let i = 7; i >= 0; i--) stream.push(b >> i & 1); });
  let k = 0, up = true;
  for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const cc of [c, c - 1]) if (!fn[r][cc]) m[r][cc] = stream[k++] || 0; } up = !up; }
  // --- mask: try all eight, keep the one with the fewest long runs and the best balance
  const MASK = [(r, c) => (r + c) % 2 === 0, r => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2 === 0, (r, c) => r * c % 2 + r * c % 3 === 0, (r, c) => (r * c % 2 + r * c % 3) % 2 === 0, (r, c) => ((r + c) % 2 + r * c % 3) % 2 === 0];
  let best = null, bestP = Infinity;
  for (let mk = 0; mk < 8; mk++) {
    const g = m.map((row, r) => row.map((v, c) => fn[r][c] ? v : v ^ (MASK[mk](r, c) ? 1 : 0)));
    let f = (1 << 3 | mk) << 10, d = f; for (let i = 14; i >= 10; i--) if (d >> i & 1) d ^= 0x537 << (i - 10); f = (f | d) ^ 0x5412;
    for (let i = 0; i < 15; i++) { const b = f >> (14 - i) & 1;
      if (i < 6) g[8][i] = b; else if (i === 6) g[8][7] = b; else if (i === 7) g[8][8] = b; else if (i === 8) g[7][8] = b; else g[14 - i][8] = b;
      if (i < 7) g[n - 1 - i][8] = b; else g[8][n - 15 + i] = b; }
    let p = 0, dark = 0;
    for (let r = 0; r < n; r++) { let rr = 1, rc = 1; for (let c = 0; c < n; c++) { dark += g[r][c]; if (c) { rr = g[r][c] === g[r][c - 1] ? rr + 1 : 1; if (rr === 5) p += 3; else if (rr > 5) p++; rc = g[c][r] === g[c - 1][r] ? rc + 1 : 1; if (rc === 5) p += 3; else if (rc > 5) p++; } } }
    p += Math.floor(Math.abs(dark * 100 / (n * n) - 50) / 5) * 10;
    if (p < bestP) { bestP = p; best = g; }
  }
  return best;
}
function qrSvg(text, px) {
  const g = qrMatrix(text); if (!g) return ''; const n = g.length, q = 4; let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (g[r][c]) d += `M${c + q} ${r + q}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * q} ${n + 2 * q}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
