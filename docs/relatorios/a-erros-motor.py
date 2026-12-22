#!/usr/bin/env python3
# Erros de propósito no motor da sincronização da 102 (edNote, edMerge e cloudSync). Cada um numa cópia de web-beta/;
# correm os dois ensaios que o protegem (dados12/e14-motor.js e e15-campos.js). Um erro que passe é um ensaio que falta.
#   python3 docs/relatorios/a-erros-motor.py [M1,M2]
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); D = R + '/tests/assistente/dados12/'
L = [
 ('M1', 'quem junta fica sempre com o que veio', "p1 !== p2 ? (p1 > p2 ? 1 : -1)", "p1 !== p2 ? -1", 'dois'),
 ('M2', 'a hora de cada valor não passa ao juntar', "if (t > at._) at[p] = t; if (v === 1", "if (v === 1", 'base,quatro'),
 ('M3', 'uma mudança não diz a hora do valor', "if (!sameV(x, y)) t[p] = r.u;", ";", 'dois'),
 ('M4', 'gravar sem mudar nada conta como mudar tudo', "t.x = t.$ = r.u; r.vt = t;", "t.x = t.$ = r.u; if (Object.keys(t).length < 4) delete r.vt; else r.vt = t;", 'tempos,rico'),
 ('M5', 'o que se tira não deixa hora', "if (t > at._) at[p] = t; if (t > p2) nM++; if (t > p1) nC++; }", "}", 'rico'),
 ('M6', 'apagar não conta como a última ação', "t.x = t.$ = r.u;", "t.$ = r.u;", 'acoes'),
 ('M7', 'a lista de outra versão é aceite', "r.vt.$ === r.u && ", "", 'copia'),
 ('M8', 'valores empatados decididos por cada telemóvel', "js(x) > js(y) ? 1 : -1", "1", 'empate'),
 ('M9', 'a versão junta não sobe', "u = Math.max(mine.u || 0, came.u || 0) + 1,", "u = Math.max(mine.u || 0, came.u || 0),", 'dois'),
 ('M10', 'as mudanças por enviar perdem para uma versão antiga da app', "a[p] = u; // whoever", "; // whoever", 'porEnviar'),
 ('M11', 'os medicamentos contam como um só', "if (S && k === 'meds' && both(Array.isArray))", "if (0)", 'rico'),
 ('M12', 'os módulos contam como um só', "else if (both(isObj)) {", "else if (0) {", 'rico'),
 ('M13', 'os cuidadores contam como um só', "else if (S && k === 'carers' && both(Array.isArray))", "else if (0)", 'rico'),
 ('M14', 'as horas de uma mamada não se acertam', "sum2 > 0 && o.end !== o.ts + sum2 * MIN", "0", 'horas'),
 ('M15', 'o fim antes do começo fica', "|| o.end != null && !(o.end > o.ts)) from(", ") from(", 'horas'),
 ('M16', 'o que se junta não é enviado', "else mixed = true; r = g;", "r = g;", 'dois'),
 ('M17', 'um apagado grande tira o resto do registo no outro', "if (x && b['!']) return", "if (0) return", 'grande'),
 ('M18', 'entrar com o Google sem espaço sai da app', "toast('Sem rede'); if (stuck()) return; // (leaving", "toast('Sem rede'); // (leaving", 'google'),
 ('M19', 'a lista de um registo que nasce com a app (hora 0) é deitada fora', "r.vt._ >= 0", "r.vt._ > 0", 'nasce'),
]
MOTOR = {'nasce', 'dois', 'base', 'quatro', 'rico', 'tempos'}
def um(e):
    n, nome, a, b, onde = e; t = tempfile.mkdtemp(prefix='motor-'); w = t + '/web-beta'; shutil.copytree(R + '/web-beta', w); P = w + '/cloud.js'; s = open(P).read()
    if s.count(a) != 1: shutil.rmtree(t); return f'✗ {n} {nome}: o texto a trocar aparece {s.count(a)} vezes', False
    open(P, 'w').write(s.replace(a, b)); env = {**os.environ, 'APP': w, 'MAX': '25000'}; mal = ''
    for c in onde.split(','):
        x = subprocess.run(['node', D + 'e14-motor.js', c, '1-150'] if c in MOTOR else ['node', D + 'e15-campos.js', c], capture_output=True, text=True, env=env, timeout=150)
        if x.returncode: mal = c + ': ' + next((l.strip() for l in x.stdout.split('\n') if '✗' in l or 'rebentou' in l), (x.stderr.strip().split('\n') or [''])[-1])[:150]; break
    shutil.rmtree(t); return (f'✓ {n} {nome}: apanhado · {mal}' if mal else f'✗ {n} {nome}: PASSOU'), bool(mal)
so = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None; L = [e for e in L if not so or e[0] in so]
with ThreadPoolExecutor(int(os.environ.get('TRABALHOS', 2))) as ex: r = list(ex.map(um, L))
print('\n'.join(x for x, _ in r)); print(f'{sum(k for _, k in r)}/{len(r)} erros de propósito apanhados'); sys.exit(0 if all(k for _, k in r) else 1)
