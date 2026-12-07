#!/usr/bin/env python3
# Parte 2: erros introduzidos de propósito numa cópia da app, para ver se tests/assistente/facil.test.js os apanha.
# Uso: python3 p2-erros-de-proposito.py <número do erro> <pasta da cópia, com web-beta/>
import sys
k, d = int(sys.argv[1]), sys.argv[2]
p = d + '/web-beta/app.js'
s = open(p).read()
def sub(old, new, f=None):
    global s
    t = open(f).read() if f else s
    if t.count(old) != 1: sys.exit(f'erro {k}: texto não encontrado')
    t = t.replace(old, new)
    if f: open(f, 'w').write(t)
    else: s = t
if k == 1:  # a vírgula deixa de ser aceite nos números
    sub("replace(/\\s+/g, '').replace(',', '.')", "replace(/\\s+/g, '')")
elif k == 2:  # o último leite volta a vir selecionado
    sub("""<div class="seg" data-n="milk" data-val="" style="margin-bottom:.6rem">${[['formula', 'Fórmula'], ['breast', 'Leite materno']].map(([k, l]) => `<button data-a="chip" data-v="${k}" data-keep="1" aria-pressed="false">""",
        """<div class="seg" data-n="milk" data-val="${milk || ''}" style="margin-bottom:.6rem">${[['formula', 'Fórmula'], ['breast', 'Leite materno']].map(([k, l]) => `<button data-a="chip" data-v="${k}" data-keep="1" aria-pressed="false" class="${milk === k ? 'on' : ''}">""")
elif k == 3:  # o Guardar deixa de ficar preso ao fundo da folha
    sub("#sheet .savebar{position:sticky;", "#sheet .savebar{position:static;", d + '/web-beta/app.css')
elif k == 4:  # qualquer puxão para baixo fecha a folha, mesmo curto
    sub("if (tdy > 110) closeSheet(); pulled = Date.now();", "if (tdy > 10) closeSheet(); pulled = Date.now();")
elif k == 5:  # o ecrã fica ligado mesmo sem a opção escolhida
    sub("const want = LS.get('awake', false) === true && !document.hidden", "const want = !document.hidden")
elif k == 6:  # "há 15 min" põe a hora 15 minutos no futuro
    sub("el.value = toLocal(Date.now() - +d.v * MIN);", "el.value = toLocal(Date.now() + +d.v * MIN);")
else:
    sys.exit('erro desconhecido')
open(p, 'w').write(s)
print(f'erro {k}: aplicado')
