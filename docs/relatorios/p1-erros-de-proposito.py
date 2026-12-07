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
