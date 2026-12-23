#!/usr/bin/env python3
"""Erros de propósito na rede de segurança dos medicamentos (T-103t). Cada um é posto numa cópia de web-beta e o teste
tests/assistente/rede.test.js tem de o apanhar. Primeiro corre a cópia limpa: se não passar, nada do resto vale.
    python3 docs/relatorios/d-erros-103t.py"""
import os, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
E = [
 ('R1 grava sem passar pela confirmação', 'ledger.js', 'if (mdGate()) return;', ''),
 ('R2 a negação e a correção não esvaziam a dose', 'rede.js', '|| R.no || R.many ||', '|| R.many ||'),
 ('R3 duas quantidades não esvaziam a dose', 'rede.js', 'R.Q.length !== 1', 'R.Q.length < 1'),
 ('R4 dois medicamentos não esvaziam a dose', 'rede.js', '|| names.size > 1 || meds.size > 1 ||', '||'),
 ('R5 dose fora do habitual já escrita', 'rede.js', '|| mdOdd(p)) return', ') return'),
 ('R6 sem aviso depois dos conselhos de saúde', 'answer.js', 'mdCard(text) + `', '`'),
 ('R7 a mesma toma à mesma hora não pergunta', 'rede.js', 'Math.abs(x.ts - r.ts) <= 30 * 60e3', 'false'),
 ('R8 um «sim» só guarda tudo em mãos livres', 'rede.js', "const mdOk = r =>", "const mdOk = r => lgHands() || (r =>", ),
 ('R9 mostra uma quantidade que ninguém disse', 'rede.js', 'chips = [...new Map(R.Q.filter(', "chips = [...new Map(R.Q.concat({ v: 7.5, u: 'ml', w: 'ml', s: '7,5 ml' }).filter("),
 ('R10 confirma sem dose', 'rede.js', "mdok(d) { mdGo(d, false); }", "mdok(d) { mdGo(d, true); }"),
 ('R11 cancelar não diz o que se perdeu', 'app.js', 'mdLost(); document', 'document'),
 ('R12 a frase original não aparece', 'rede.js', '<p class="mdsaid" data-notr>«${esc(mdQuote(r))}»</p>', ''),
 ('R13 letra pequena', 'app.css', '#sheet .mdf .mdin{display:block;width:100%;margin-top:.2rem;min-height:3.4rem;font-size:1.7rem', '#sheet .mdf .mdin{display:block;width:100%;margin-top:.2rem;min-height:3.4rem;font-size:1rem'),
 ('R15 parte por explicar sem aviso', 'rede.js', 'if (!out.length) for (const c of mdLooseLeft', 'if (false) for (const c of mdLooseLeft'),
 ('R16 segunda toma sem aviso', 'rede.js', "out.push({ key: '+', name: '', plus: 1 })", "void 0"),
 ('R17 23:40 dito depois da meia-noite fica com a hora de agora', 'rede.js', 'x.setDate(x.getDate() - 1); ts', 'ts'),
 ('R14 nome desconhecido sem aviso', 'rede.js', 'for (const w of mdStrange(text))', 'for (const w of [])'),
]
SO = sys.argv[1].split(',') if len(sys.argv) > 1 else None
def corre(e):
    d = tempfile.mkdtemp(prefix='erros-103t-'); w = os.path.join(d, 'web'); shutil.copytree(os.path.join(R, 'web-beta'), w)
    if e:
        f = os.path.join(w, e[1]); s = open(f, encoding='utf-8').read()
        if e[0].startswith('R8 '):
            a = "mdOk = r => r._mdok != null && r._mdok === mdSign(r)"; b = "mdOk = r => lgHands() || r._mdok != null && r._mdok === mdSign(r)"
        else: a, b = e[2], e[3]
        if s.count(a) != 1: return e[0], 'NÃO APLICADO (%d)' % s.count(a), ''
        open(f, 'w', encoding='utf-8').write(s.replace(a, b))
    p = subprocess.run(['node', os.path.join(R, 'tests/assistente/rede.test.js')] + (['--sem500'] if e and not e[0].startswith('R3 ') else []), env={**os.environ, 'PARA': w}, capture_output=True, text=True, timeout=900)
    L = [l for l in p.stdout.split('\n') if '✗' in l]; shutil.rmtree(d)
    return (e[0] if e else 'sem erros'), 'apanhado' if p.returncode else 'passou', (L[0].strip()[:170] if L else p.stdout.strip().split('\n')[-1])
if __name__ == '__main__':
    b = corre(None); print('base:', b[1], '·', b[2])
    if b[1] != 'passou': sys.exit('A base limpa não passa: os erros não provam nada.')
    with ThreadPoolExecutor(3) as x: rs = list(x.map(corre, [e for e in E if not SO or e[0].split()[0] in SO]))
    for r in rs: print(' · '.join(r))
    n = sum(r[1] == 'apanhado' for r in rs); print('%d de %d apanhados' % (n, len(rs))); sys.exit(0 if n == len(rs) else 1)
