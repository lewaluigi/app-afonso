#!/usr/bin/env python3
# Versão 99, voz: erros introduzidos de propósito numa cópia da app, para ver se o voz-essencial (com as frases reais
# de tests/voz/conjuntos/reais.txt, que bloqueiam) os apanha.
# Uso: python3 p3-voz-erros-de-proposito.py <número do erro> <pasta da cópia, com web-beta/>
import sys
k, root = int(sys.argv[1]), sys.argv[2]
L = root + '/web-beta/ledger.js'; V = root + '/web-beta/vozfix.js'
def sub(p, old, new):
    s = open(p).read()
    if s.count(old) != 1: sys.exit(f'erro {k}: texto não encontrado')
    open(p, 'w').write(s.replace(old, new))
if k == 1:  # a regra nova desligada: «biberão de 120» volta a não ter ml
    sub(L, "if (cue && !bad) T.splice(k + 1, 0, { w: 'ml', f: 'ml', mlAdd: 1 });", "")
elif k == 2:  # a palavra de ação mais próxima deixa de decidir: o número da febre ou do medicamento pode virar ml
    sub(L, "if (cue && !bad) T.splice(", "if (cue) T.splice(")
elif k == 3:  # o número depois de «às», «pelas», «at» deixa de ser hora
    sub(L, "if (q >= 0 && (q < k - 1 ? /^\\d/.test(T[q + 1].f) : 1) && LG_ML_TIMEP.test(T[q].f)) continue;", "")
elif k == 4:  # o número corrigido a seguir («cento e dez quer dizer oitenta») também ganha ml
    sub(L, "if (LG_CORR_W[lgLc(L)] && LG_CORR_W[lgLc(L)].test(' ' + T.slice(k + 1, k + 4).map(y => y.f).join(' ') + ' ')) continue;", "")
elif k == 5:  # um número ao pé de uma quantidade dita com ml também ganha ml
    sub(L, "if (has) continue; }", "}")
elif k == 6:  # «tipo» antes de «pelas 13h» volta a ficar na frase
    sub(V, "T[i + 1] && (VF_TPREP[L] || VF_TPREP.pt).includes(T[i + 1].f) &&", "false && T[i + 1] && (VF_TPREP[L] || VF_TPREP.pt).includes(T[i + 1].f) &&")
elif k == 7:  # a regra volta a ser larga: aplica-se a um biberão sozinho, sem um segundo leite na frase
    sub(L, "if (j !== k && /^\\d/.test(T[j].f) && milkAfter(j) && T.slice(Math.min(j, k) + 1, Math.max(j, k)).some(y => /^(e|and|y|et)$/.test(y.f))) pair = true; if (!pair) continue; }", "}")
else:
    sys.exit('erro desconhecido')
print(f'erro {k}: aplicado')
