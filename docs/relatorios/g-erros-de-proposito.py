# Erros de propósito dos gráficos (tarefa G): cada um numa cópia da pasta web-beta; graficos.test.js tem de falhar.
# Uso, na raiz do repositório: python3 docs/relatorios/g-erros-de-proposito.py
import subprocess, tempfile, shutil, os, sys, concurrent.futures as cf
G = 'graficos.js'
M = [
 ('a noite que passa da meia-noite conta toda no primeiro dia', G, "const a = Math.max(s.ts, d0), b = Math.min(s.end || now, d1, now);", "const a = s.ts, b = s.ts >= d0 && s.ts < d1 ? s.end || now : 0;"),
 ('o dia de hoje entra nas médias', G, "part: d === today || d === first", "part: false"),
 ('um dia sem registos conta como zero', G, "v: s => s.has ? s.N.length : null", "v: s => s.N.length"),
 ('os biberões contam o leite do peito em minutos', G, "ml: sum(F.filter(f => f.m === 'bottle'), 'ml')", "ml: sum(F.filter(f => f.m === 'bottle'), 'ml') + sum(F.filter(f => f.m === 'breast'), f => f.lm || 0)"),
 ('o intervalo entre refeições conta falhas de mais de 12 horas', G, "f.ts - q <= 12 * H", "f.ts - q <= 1200 * H"),
 ('as noites e as sestas trocadas', G, "const n = s.type === 'night';", "const n = s.type !== 'night';"),
 ('o percentil ao contrário', G, "(z > 0 ? 1 - q : q) * 100", "(z > 0 ? q : 1 - q) * 100"),
 ('percentil dos rapazes para as raparigas', G, "const whoS = () => S().sex === 'f' ? 'f' : 'm'", "const whoS = () => 'm'"),
 ('percentil inventado depois dos 24 meses', G, "if (m < 0 || m > WHO_MAX || !(v > 0)) return null; const T", "m = Math.min(m, WHO_MAX); const T"),
 ('as onças mostradas como ml', G, "ml => ml / 29.5735", "ml => ml"),
 ('os dias de 23 e de 25 horas deslocados', G, "const d = addDays(end, i - p + 1);", "const d = end + (i - p + 1) * 864e5;"),
 ('o período anterior mostra os mesmos dias', G, "end = addDays(today, -back * p)", "end = addDays(today, -back)"),
 ('sem descrição para leitores de ecrã', G, 'role="img" aria-label="${esc(say)}"', ''),
]
if len(sys.argv) > 1: M = [m for m in M if any(x in m[0] for x in sys.argv[1:])]
def run(a):
    i, (n, f, x, y) = a
    with tempfile.TemporaryDirectory() as d:
        w = d + '/web'; shutil.copytree('web-beta', w); s = open(f'{w}/{f}').read()
        if x not in s: return n, 'NÃO APLICADO', ''
        open(f'{w}/{f}', 'w').write(s.replace(x, y, 1))
        r = subprocess.run(['node', 'tests/assistente/graficos.test.js'], capture_output=True, text=True, timeout=600, env={**os.environ, 'APP': w})
        bad = [l.strip() for l in r.stdout.split('\n') if '✗' in l]
        return n, 'apanhado' if r.returncode and bad else 'PASSOU SEM SER APANHADO', (bad or [''])[0][:170]
with cf.ThreadPoolExecutor(int(os.environ.get('TRABALHOS', 3))) as ex:
    R = []
    for r in ex.map(run, enumerate(M)): R.append(r); print(' · '.join(r), flush=True)
print(f"\n{sum(r[1] == 'apanhado' for r in R)} de {len(R)} apanhados"); sys.exit(any(r[1] != 'apanhado' for r in R))
