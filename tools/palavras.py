#!/usr/bin/env python3
"""Faz web-beta/palavras.js: as palavras correntes de cada língua (wordfreq 3.1.1, dados CC BY-SA 4.0), sem acentos e com quatro letras ou
mais. Servem só para a app saber que uma palavra NÃO é corrente e perguntar se é um medicamento (rede.js); nada sai do telemóvel.
    PYTHONPATH=<pasta do wordfreq> python3 tools/palavras.py"""
import re, sys, unicodedata, os
from wordfreq import top_n_list, zipf_frequency
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); MIN = 3.0
flat = lambda w: ''.join(c for c in unicodedata.normalize('NFD', w.lower()) if not unicodedata.combining(c))
rede = open(os.path.join(R, 'web-beta/rede.js'), encoding='utf-8').read()
bloco = rede[rede.index('const MD_NAMES'):rede.index(".split('|').map(x => mdFlat(x))")]
nomes = {flat(x) for t in re.findall(r"'([^']*)'", bloco) for x in t.split('|')}
fins = re.compile(re.search(r'const MD_ENDS = /(.*)/;', rede).group(1))
fora = set(open(os.path.join(R, 'tools/palavras-fora.txt'), encoding='utf-8').read().split()) if os.path.exists(os.path.join(R, 'tools/palavras-fora.txt')) else set()
out = []; suspeitas = {}
for l in ('pt', 'en', 'es', 'fr'):
    W = set()
    for w in top_n_list(l, 60000):
        if zipf_frequency(w, l) < MIN: break
        for p in re.split(r"[^a-z]+", flat(w)):
            if len(p) >= 4 and p not in nomes and p not in fora: W.add(p)
    suspeitas[l] = sorted(w for w in W if len(w) > 6 and fins.search(w))
    prev = ''; s = []
    for w in sorted(W):  # cada palavra diz só o que muda em relação à anterior: um algarismo (letras iguais, em base 36) e o resto
        k = 0
        while k < min(len(w), len(prev), 35) and w[k] == prev[k]: k += 1
        s.append('0123456789abcdefghijklmnopqrstuvwxyz'[k].upper() + w[k:]); prev = w
    out.append(f"  {l}: '{''.join(s)}'"); print(l, len(W), len(out[-1]), file=sys.stderr)
open(os.path.join(R, 'web-beta/palavras.js'), 'w').write("'use strict';\n// Common words of each language (from wordfreq 3.1.1, data CC BY-SA 4.0), made by tools/palavras.py. Only to know that a word is NOT common (rede.js).\n// Each word: how many letters it shares with the one before (one digit or capital, base 36), then the rest.\nconst PALAVRAS = {\n" + ',\n'.join(out) + '\n};\n')
if '-v' in sys.argv: print({k: ' '.join(v) for k, v in suspeitas.items()})
