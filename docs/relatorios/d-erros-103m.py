# Erros de propósito no diário das últimas mudanças (T-103m). Uso: python3 docs/relatorios/d-erros-103m.py <pasta temporária>
import subprocess, shutil, sys, os
from concurrent.futures import ThreadPoolExecutor
R = os.getcwd(); T = sys.argv[1]
E = [
 ('M1', 'app.js', "if (typeof jrPut === 'function') jrPut(r, saved && !unsaved.size); touch(b);", "touch(b);", 'morta.js', 'varios'),
 ('M2', 'salvar.js', "l = l.filter(e => e.j === cur || JR.fresh && JR.o && e.o === JR.o);", "l = l;", 'morta.js', 'lugar,lugar102'),
 ('M3', 'salvar.js', "else if (SV.bad.length || SV.miss.length || SV.rej) return 0;", "", 'morta.js', 'estragadoPerdido'),
 ('M4', 'salvar.js', " && e.key !== LS.pre + 'settings');", ");", 'morta.js', 'perfilFamilia'),
 ('M5', 'salvar.js', "if (l.length && ((await svMetas()).some(m => m.pre === LS.pre) || await bkKeyGet())) return 0;", "", 'juntar.js', 'vazio_dois_no_lugar,outro_bebe'),
 ('M6', 'salvar.js', "if (diskIn(b, JSON.stringify(a))) { persist(b); touch(b); }", "diskIn(b, JSON.stringify(a));", 'morta.js', 'varios'),
 ('M7', 'salvar.js', "all.filter(e => e.pre === LS.pre && typeof", "all.filter(e => typeof", 'morta.js', 'doisSemCopia'),
 ('M8', 'salvar.js', "  jrApply(true).catch(() => 0);\n", "", 'morta.js', 'estragado'),
 ('M9', 'app.js', "saved && !unsaved.size", "saved", 'morta.js', 'cheio'),
 ('M10', 'salvar.js', "(after || !jrHas(e, jrMap(LS.pre)))", "true", 'morta.js', 'numero'),
 ('M11', 'salvar.js', "for (const id of in_) if (recs.has(id)) jrPut(recs.get(id), !unsaved.size);", "", 'morta.js', 'duasMortes'),
 ('M12', 'salvar.js', "t > JR_KEEP && jrHas(e, map(e.pre))", "t > JR_KEEP", 'morta.js', 'outroDepois'),
 ('M13', 'salvar.js', "if (!after) jrLost(all);", "", 'morta.js', 'bebeNovo'),
 ('M14', 'salvar.js', "|| JR.fresh && JR.o && e.o === JR.o", "", 'morta.js', 'depois102'),
 ('M15', 'salvar.js', "{ ...jrMap(pre), [JR.boot]: n }", "{ ...Object.fromEntries(Object.keys(jrMap(pre)).map(k => [k, 1e9])), [JR.boot]: n }", 'morta.js', 'registaLogo'),
 ('M16', 'salvar.js', "|| k.includes(pre + 'jrV')", "", 'morta.js', 'primeiroSemBase'),
]
def um(e):
    n, f, a, b, t, c = e; d = f'{T}/{n}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d + '/tests/assistente'); shutil.copytree(R + '/web-beta', d + '/web-beta'); shutil.copytree(R + '/tests/assistente', d + '/tests/assistente', dirs_exist_ok=True)
    s = open(f'{d}/web-beta/{f}').read(); assert s.count(a) == 1, (n, s.count(a)); open(f'{d}/web-beta/{f}', 'w').write(s.replace(a, b))
    r = subprocess.run(['node', f'tests/assistente/salvar2/{t}', c], cwd=d, capture_output=True, text=True, timeout=500); shutil.rmtree(d)
    m = [l for l in r.stdout.split('\n') if l.startswith('✗')]; return f"{n} {'APANHADO' if m else 'ESCAPOU'} ({t} {c}) {m[0][:160] if m else ''}"
with ThreadPoolExecutor(2) as x:
    for l in x.map(um, [e for e in E if e[0] in sys.argv[2:] or len(sys.argv) < 3]): print(l, flush=True)
