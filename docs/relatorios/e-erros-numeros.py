# Erros de propósito dos números da 104: cada um numa cópia limpa do último commit; tests/assistente/numeros.test.js tem de falhar.
# NODE_PATH=... python3 docs/relatorios/e-erros-numeros.py [N1 N2 …]   (na raiz do repositório, com tudo em commit; PORTA=9110)
import subprocess, tempfile, sys, os, time, re
P, A, X, D, R, N = [f'web-beta/{n}.js' for n in ['periodos', 'app', 'extras', 'askdata', 'answer', 'nlu']]
C = lambda t: {'NUM_SO': 'casos', 'NUM_T': t}; O = {'NUM_SO': 'oraculo', 'NUM_N': '40'}
E = [
 ('N1 os sonos sobrepostos somam duas vezes', P, "if (p && s[0] <= p[1]) p[1] = Math.max(p[1], s[1]); else m.push", "m.push", C('T-10')),
 ('N2 o dia de hoje entra na média', P, "filter(d => d.rec && !d.today)", "filter(d => d.rec)", C('T-05')),
 ('N3 os dias sem registos contam como zero', P, "filter(d => d.rec && !d.today)", "filter(d => !d.today)", C('T-05')),
 ('N4 um dia tem sempre 24 horas (mudança de hora)', P, "const pdDayAdd = (d0, n) => pdDay0(pdAdd(pdDay0(d0) + PD_DAY / 2, n));", "const pdDayAdd = (d0, n) => pdDay0(d0) + n * PD_DAY;", O),
 ('N5 «7 dias» soma 8', N, "case '7d': return [day(-6), now];", "case '7d': return [day(-7), now];", C('T-17')),
 ('N6 o sono é todo do dia em que começa', P, "Math.min(s[1], to) - Math.max(s[0], from), 0);", "(s[0] >= from ? s[1] - s[0] : 0), 0);", O),
 ('N7 uma toma sem dose fica calada', A, "String(r.dose || '').trim() || tx('dose não registada')", "String(r.dose || '').trim()", C('T-02')),
 ('N8 só entra a medicação configurada', A, "return pdIn(pctx(), list('med'), from, to).sort(", "return pdIn(pctx(), list('med'), from, to).filter(r => r.mid).sort(", C('T-02')),
 ('N9 o assistente esquece o nome do medicamento', R, "names = askMedNames().filter(x => nluMedIs(x, m));", "names = askMedNames();", C('T-03')),
 ('N10 a toma dada é de outro medicamento', R, "ok: r => nluMedIs(", "ok: r => true || nluMedIs(", C('T-03')),
 ('N11 «último mês» são 7 dias', N, "case '30d': return [day(-29), now];", "case '30d': return [day(-6), now];", C('T-04')),
 ('N12 período por perceber: responde com hoje', R, "if (over == null && (P.alts && P.alts.length || P.palts))", "if (over == null && (P.alts && P.alts.length))", C('T-04')),
 ('N13 a última medição é a última com percentil', A, "s = S(), g = list('growth').find(x => +x[key] > 0)", "s = S(), g = list('growth').find(x => +x[key] > 0 && (x.ts - dob) / DAY / 30.4375 <= 6)", C('T-09')),
 ('N14 «mostra…» volta a ser um registo', N, "|| NLU_REQ.test(n);\n", ";\n", C('T-12')),
 ('N15 de madrugada a fralda é só o último xixi', A, "'Última fralda', ago(la && la.ts)", "'Última fralda', ago(lw && lw.ts)", C('T-13')),
 ('N16 a lista de Saúde corta sem dizer', A, "more = ev.length - healthN;", "more = 0;", C('T-25')),
 ('N17 a hora da toma sai trocada uma hora', A, "return { ts: r.ts, name: String(r.name || m", "return { ts: r.ts + 36e5, name: String(r.name || m", C('T-02')),
 ('N18 as datas à escolha não mudam o PDF', A, "from = Math.min(last, day0(repP.a || pdDayAdd(last, -29)));", "from = pdDayAdd(last, -29);", C('T-24')),
 ('N19 o sono mais longo é o de um só registo', P, "function pdLongest(C, a, from, to) { let b = null; for (const s of pdStretches(C, a, from, to))", "function pdLongest(C, a, from, to) { let b = null; for (const s of a.map(r => [r.ts, pdEnd(C, r)]).filter(s => s[0] < to && s[1] > from))", C('T-10')),
]
PORT = int(os.environ.get('PORTA', 9110))
def run(e):
    n, f, a, b, env = e
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(f'git archive HEAD | tar -x -C {d}', shell=True, check=True)
        s = open(f'{d}/{f}', encoding='utf-8').read(); k = s.count(a)
        if k != 1: return n, f'NÃO APLICADO ({k})', ''
        open(f'{d}/{f}', 'w', encoding='utf-8').write(s.replace(a, b))
        if subprocess.run(['node', '--check', f'{d}/{f}'], capture_output=True).returncode: return n, 'NÃO APLICADO (o ficheiro deixou de se ler)', ''
        srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1', '-d', f'{d}/web-beta'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
        try: r = subprocess.run(['node', 'tests/assistente/numeros.test.js', f'http://127.0.0.1:{PORT}/'], cwd=d, capture_output=True, text=True, timeout=500, env={**os.environ, **env})
        finally: srv.terminate(); srv.wait()
        bad = [l.strip() for l in r.stdout.split('\n') if l.strip().startswith('✗') and ' de ' not in l[:14]] or [l.strip() for l in r.stdout.split('\n') if '✗' in l]
        return n, 'apanhado' if r.returncode and bad else 'PASSOU SEM SER APANHADO', (bad or [''])[0][:230]
only = sys.argv[1:]; R_ = []
for e in E:
    if only and e[0].split()[0] not in only: continue
    R_.append(run(e)); print(' · '.join(R_[-1]), flush=True)
k = sum(r[1] == 'apanhado' for r in R_); print(f'\n{k} de {len(R_)} apanhados'); sys.exit(k != len(R_))
