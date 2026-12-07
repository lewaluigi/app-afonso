#!/usr/bin/env python3
# Versão 101, voz: os erros de propósito 1, 3, 6 e 7 da Parte 3, refeitos para o código sem as proteções 2, 4 e 5
# (essas foram tiradas e já não há onde os aplicar). Corre-se numa cópia da app, contra o voz-essencial.
# Uso: python3 p5-voz-erros-de-proposito.py <número do erro> <pasta da cópia, com web-beta/>
import sys
k, root = int(sys.argv[1]), sys.argv[2]
L = root + '/web-beta/ledger.js'
def sub(p, old, new):
    s = open(p).read()
    if s.count(old) != 1: sys.exit(f'erro {k}: texto não encontrado')
    open(p, 'w').write(s.replace(old, new))
if k == 1:  # a regra desligada: «biberão de 120» volta a não ter ml
    sub(L, "if (cue) T.splice(k + 1, 0, { w: 'ml', f: 'ml', mlAdd: 1 });", "")
elif k == 3:  # o número depois de «às», «pelas», «at» deixa de ser hora
    sub(L, "if (q >= 0 && (q < k - 1 ? /^\\d/.test(T[q + 1].f) : 1) && LG_ML_TIMEP.test(T[q].f)) continue;", "")
elif k == 6:  # o leite tem de vir logo a seguir ao número
    sub(L, "const milkAfter = i => T.slice(i + 1, i + 5).some(", "const milkAfter = i => T.slice(i + 1, i + 2).some(")
elif k == 7:  # a regra volta a ser larga: aplica-se a um biberão sozinho, sem um segundo leite na frase
    sub(L, "pair = true; if (!pair) continue; }", "pair = true; }")
else:
    sys.exit('erro desconhecido')
print(f'erro {k}: aplicado')
