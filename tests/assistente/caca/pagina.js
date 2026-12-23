/* Corre na página, antes da app: relógio, armazenamento cheio e morte da app a meio de uma escrita.
   O servidor da caça junta à frente «window.__cfg = {...}» com o estado do telemóvel nesse momento. */
(() => {
  const C = window.__cfg, D = Date, now0 = D.now.bind(D); let skew = C.skew, limite = C.limite, faltam = -1, aplica = false;
  const now = () => now0() + skew;
  window.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(now()); } static now() { return now(); } };
  // temporizadores no relógio da simulação: um salto dispara cada um dos vencidos uma vez, como um telemóvel que acorda
  const nST = window.setTimeout.bind(window), nCT = window.clearTimeout.bind(window), T = new Map(); let seq = 1e6;
  const arma = (id, t) => { t.h = nST(() => dispara(id, t), Math.min(2 ** 31 - 1, Math.max(0, t.due - now()))); };
  const dispara = (id, t) => { if (T.get(id) !== t || window.__morto) return; if (t.every != null) { t.due = now() + t.every; arma(id, t); } else T.delete(id); t.fn(...t.a); };
  const mk = every => (fn, ms, ...a) => { const id = ++seq, t = { fn, a, due: now() + (+ms || 0), every: every ? Math.max(4, +ms || 0) : null }; T.set(id, t); arma(id, t); return id; };
  window.setTimeout = mk(false); window.setInterval = mk(true); window.clearTimeout = window.clearInterval = id => { const t = T.get(id); if (t) { nCT(t.h); T.delete(id); } };
  window.__acerta = s => { skew = s; const L = [...T].sort((x, y) => x[1].due - y[1].due); for (const [id, t] of L) { if (T.get(id) !== t) continue; nCT(t.h); if (t.due <= now()) { try { dispara(id, t); } catch (e) { nST(() => { throw e; }); } } else arma(id, t); } };
  // no ecrã ou no bolso
  let oculto = false; Object.defineProperty(document, 'hidden', { get: () => oculto }); Object.defineProperty(document, 'visibilityState', { get: () => oculto ? 'hidden' : 'visible' });
  window.__vista = v => { if (oculto === !v) return; oculto = !v; document.dispatchEvent(new Event('visibilitychange')); };
  let fora = !!C.fora; Object.defineProperty(navigator, 'onLine', { get: () => !fora }); window.__rede = v => { if (fora === !v) return; fora = !v; dispatchEvent(new Event(v ? 'online' : 'offline')); };
  // armazenamento: com «limite», uma escrita que passe dele falha como no browser; __morre(n, x): a app morre na n-ésima
  // escrita seguinte (x: essa ainda chega ao disco) e nada do que corra depois tem efeito
  const P = Storage.prototype, set = P.setItem, rem = P.removeItem, tot = () => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + localStorage.getItem(k).length; } return n; };
  window.__morto = false; window.__escritas = [];
  window.__morre = (n, x) => { faltam = n; aplica = x; };
  window.__cheio = folga => { limite = folga == null ? null : tot() + folga; return limite; };
  P.setItem = function (k, v) {
    if (this !== localStorage) return set.call(this, k, v); if (window.__morto) return; v = String(v);
    if (limite != null) { const o = localStorage.getItem(k); if (tot() - (o == null ? 0 : k.length + o.length) + k.length + v.length > limite) throw new DOMException('quota', 'QuotaExceededError'); }
    if (faltam > 0 && --faltam === 0) { if (aplica) { set.call(this, k, v); window.__escritas.push(k); } window.__morto = true; return; }
    set.call(this, k, v); if (faltam > 0) window.__escritas.push(k);
  };
  P.removeItem = function (k) { if (this === localStorage && window.__morto) return; rem.call(this, k); };
  const F = window.fetch.bind(window); window.fetch = (...a) => window.__morto ? new Promise(() => { }) : F(...a);
  const O = indexedDB.open.bind(indexedDB); indexedDB.open = (...a) => { if (window.__morto) throw new Error('morta'); return O(...a); };
})();
