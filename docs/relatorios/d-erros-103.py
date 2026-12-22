# Erros de propósito da 103 (dados seguros): cada um numa cópia limpa do último commit; o teste indicado tem de falhar.
# python3 docs/relatorios/d-erros-103.py [D1 D2 …]   (na raiz do repositório, com tudo em commit)
import subprocess, tempfile, sys, os, concurrent.futures as cf
S, A, B, C, X = [f'web-beta/{n}.js' for n in ['salvar', 'app', 'backup', 'cloud', 'extras']]
T = lambda c: 'node tests/assistente/salvar.test.js ' + c
Q = lambda c: 'node tests/assistente/soaqui.test.js ' + c
P, W, K = 'tests/play/verificar.py', '.github/workflows/apk-beta.yml', 'python3 tests/play/verificar.py'
E = [
 ('D1 o editor apaga ao primeiro toque', A, 'data-a="delask">Apagar', 'data-a="del">Apagar', T('apagar')),
 ('D2 deslizar apaga sem perguntar', A, "      openSheet(`<h3>Apagar este registo?</h3>", "      return A.delgo({ v: r.id }); openSheet(`<h3>Apagar este registo?</h3>", T('apagar')),
 ('D3 a lista dos apagados mostra mais de 30 dias', S, "SV_TRASH = 30 * SV_DAY", "SV_TRASH = 45 * SV_DAY", T('apagar')),
 ('D4 um estado vazio faz cópia', S, "if (!svWorth(l)) return Promise.resolve({ ok: false, err: 'empty' });", "", T('copias')),
 ('D5 uma cópia com menos registos substitui a completa', S, "if (!b || a && svCovers(a, b))", "if (true)", T('copias,espaco')),
 ('D6 uma cópia estragada passa por boa', S, "typeof s !== 'string' || svHash(s) !== meta.sum", "typeof s !== 'string'", T('copias,estragado,espaco')),
 ('D7 o original estragado não é guardado', S, "SV.bad.push(b); if (VIEWER()) { out.set(b, []); continue; } svAside(b, s);", "SV.bad.push(b); if (VIEWER()) { out.set(b, []); continue; }", T('estragado')),
 ('D8 sem espaço para o original, escreve por cima dele', A, "if (SV.lock.has(b)) { unsaved.add(b); return false; }", "", T('espaco,estragado')),
 ('D9 arranca vazia em silêncio', S, "renderBkWarn(); svAsk(); }", "}", T('apagado,estragado')),
 ('D10 sem cópia antes de atualizar', S, "SV.capt = JSON.parse(JSON.stringify(all)); else", "SV.capt = null; else", T('versoes')),
 ('D11 sem cópia antes de importar', B, "svCopy('importar')", "Promise.resolve()", T('importar')),
 ('D12 telemóvel cheio sem aviso', S, "if (svNoRoom(e)) SV.full = true; else", "if (!svNoRoom(e))", T('espaco')),
 ('D13 um mês em falta não é notado', S, "if (s == null) { SV.miss.push(b); out.set(b, []); continue; }", "if (s == null) { out.set(b, []); continue; }", T('estragado')),
 ('D14 o bebé removido não deixa cópia', X, "svGone(", "(() => {})(", T('remover')),
 ('D15 criar família sem dizer o que sai', C, 'data-a="famask">Criar', 'data-a="famnew">Criar', Q('avisos')),
 ('D16 abrir a app manda um pedido para fora', A, "function render(", "setTimeout(() => fetch('https://api.github.com/?n=' + recs.size).catch(() => {}), 50); function render(", Q('origem')),
 ('D17 boas-vindas sem recuperar dados', X, "Já usei a app: recuperar dados", "Já usei a app", Q('primeiro')),
 ('D18 o APK volta a deixar o Android copiar', W, 'android:allowBackup="false" android:fullBackupContent', 'android:allowBackup="true" android:fullBackupContent', K),
]
LIVE = tempfile.mkdtemp()
for v, c in {63: 'a0b32f2', 81: '8e3010d', 83: '6ddb9be', 101: '6c48a05', 102: '81bf9bf'}.items():
    os.makedirs(f'{LIVE}/v{v}'); subprocess.run(f'git archive {c} web | tar -x -C {LIVE}/v{v}', shell=True, check=True)
def run(e):
    n, f, a, b, cmd = e
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(f'git archive HEAD | tar -x -C {d}', shell=True, check=True)
        s = open(f'{d}/{f}', encoding='utf-8').read()
        k = s.count(a)
        if k != 1 and not (k > 1 and n.split()[0] in ('D11', 'D14')): return n, f'NÃO APLICADO ({k})', ''
        open(f'{d}/{f}', 'w', encoding='utf-8').write(s.replace(a, b))
        try: r = subprocess.run(cmd.split(), cwd=d, capture_output=True, text=True, timeout=500, env={**os.environ, 'LIVE': LIVE}); t, rc = r.stdout, r.returncode
        except subprocess.TimeoutExpired as x: t, rc = (x.stdout or b'').decode(), 'tempo'
        bad = [l for l in t.split('\n') if l.strip().startswith('✗')]
        return n, 'apanhado' if rc and bad else 'PASSOU SEM SER APANHADO', (bad or [''])[0].strip()[:200]
only = sys.argv[1:]; TODOS = [e for e in E if not only or e[0].split()[0] in only]
with cf.ThreadPoolExecutor(int(os.environ.get('N', 3))) as ex: R = list(ex.map(run, TODOS))
for r in R: print(' · '.join(r))
k = sum(r[1] == 'apanhado' for r in R); print(f'\n{k} de {len(R)} apanhados'); sys.exit(k != len(R))
