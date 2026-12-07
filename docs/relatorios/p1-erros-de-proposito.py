import sys, re
k = int(sys.argv[1]); root = sys.argv[2]
L = root + '/web-beta/ledger.js'; N = root + '/web-beta/nlu.js'
def sub(p, old, new):
    s = open(p).read(); assert old in s, (k, old[:60]); open(p, 'w').write(s.replace(old, new, 1))
if k == 1: sub(L, "return m.L != null && m.R != null ? { lm: m.L, rm: m.R,", "return m.L != null && m.R != null ? { lm: m.R, rm: m.L,")
if k == 2: sub(L, "  function valSplit(list) {\n", "  function valSplit(list) {\n    return list;\n")
if k == 3: sub(L, "else if (unit && unit !== 'c' &&", "else if (false && unit && unit !== 'c' &&")
if k == 4: sub(L, "if (L.pump.test(' ' + T.slice(s0, k).map(y => y.f).join(' ') + ' ')) x.f =", "if (false) x.f =")
if k == 5: sub(N, "if (/^[a-z]{4,}$/.test(k)) words.add(k);", "")
# erros acrescentados depois da primeira verificação independente
if k == 6: sub(L, "let head = own ? pre.filter(", "let head = false ? pre.filter(")
if k == 7: sub(root + '/web-beta/vozfix.js', "VF_GUESS.push({ f: 'ml', v: t + u }, { f: 'ml', v: u }, { f: 'tm', v: [H, 0] }, { f: 'tm', v: [H, t] }, { f: 'tm', v: [H, t + u] }); return m; });", "return m; });"); sub(root + '/web-beta/vozfix.js', "VF_GUESS.push({ f: 'ml', v: u }, { f: 'tm', v: [h, t] }); }", "}")
if k == 8: sub(L, "!(/^(graus|degrees|degres|grados)$/.test(t.f) && /^\\d/.test(cur[cur.length - 1].f)) && ", "")
# erro acrescentado depois da segunda verificação independente: duas horas em ordem inversa sem destaque
if k == 9: sub(L, "|| r._unk || p._unk || !r._t || !p._t || r._lead || p._lead || !(r.ts < p.ts)) return; for (const x of [p, r]) if (!x._hq) x._hq = { why: 'which' };", "|| r._unk || p._unk || !r._t || !p._t || r._lead || p._lead || !(r.ts < p.ts)) return;")
