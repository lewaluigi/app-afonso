# Erros de propósito no diário das últimas mudanças (T-103m). Uso: python3 docs/relatorios/d-erros-103m.py <pasta temporária>
import subprocess, shutil, sys, os
from concurrent.futures import ThreadPoolExecutor
R = os.getcwd(); T = sys.argv[1]
E = [
 ('M1', 'app.js', " if (typeof jrPut === 'function') jrPut(r, saved); touch(b);", " touch(b);", 'morta.js', 'varios'),
 ('M2', 'salvar.js', "l = l.filter(e => cur ? e.j === cur : bySv(e)); }", "}", 'morta.js', 'lugar'),
 ('M3', 'salvar.js', "if (SV.bad.length || SV.miss.length || SV.rej) return 0;", "", 'morta.js', 'estragado'),
 ('M4', 'salvar.js', "|| e.at > LS.get('svFam', 0)", "|| true", 'perdas.js', 'segundo_telemovel'),
 ('M5', 'salvar.js', "if ((await svMetas()).some(m => m.pre === LS.pre) || await bkKeyGet()) return 0;", "", 'juntar.js', 'vazio_dois_no_lugar,outro_bebe'),
 ('M6', 'salvar.js', "if (diskIn(b, JSON.stringify(a))) { persist(b); touch(b); }", "diskIn(b, JSON.stringify(a));", 'morta.js', 'varios'),
 ('M7', 'salvar.js', "filter(e => e.pre === LS.pre && typeof", "filter(e => typeof", 'morta.js', 'outroBebe'),
 ('M8', 'salvar.js', "  jrApply(true).catch(() => 0);\n", "", 'morta.js', 'estragado'),
 ('M9', 'salvar.js', "if (saved) LS.set('jrN', n, true);", "LS.set('jrN', n + 5, true);", 'morta.js', 'varios'),
 ('M10', 'salvar.js', "l = l.filter(e => !(e.n <= got));", "", 'morta.js', 'numero'),
]
def um(e):
    n, f, a, b, t, c = e; d = f'{T}/{n}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d + '/tests/assistente'); shutil.copytree(R + '/web-beta', d + '/web-beta'); shutil.copytree(R + '/tests/assistente', d + '/tests/assistente', dirs_exist_ok=True)
    s = open(f'{d}/web-beta/{f}').read(); assert s.count(a) == 1, (n, s.count(a)); open(f'{d}/web-beta/{f}', 'w').write(s.replace(a, b))
    r = subprocess.run(['node', f'tests/assistente/salvar2/{t}', c], cwd=d, capture_output=True, text=True, timeout=500); shutil.rmtree(d)
    m = [l for l in r.stdout.split('\n') if l.startswith('✗')]; return f"{n} {'APANHADO' if m else 'ESCAPOU'} ({t} {c}) {m[0][:160] if m else ''}"
with ThreadPoolExecutor(2) as x:
    for l in x.map(um, [e for e in E if e[0] in sys.argv[2:] or len(sys.argv) < 3]): print(l, flush=True)
