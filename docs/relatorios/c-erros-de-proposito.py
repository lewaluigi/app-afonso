# Repete numa cópia limpa cada erro de propósito escrito pelo tester de mutações (c-mutacoes.txt) e diz se o teste o apanha.
# Uso: python3 docs/relatorios/c-erros-de-proposito.py docs/relatorios/c-mutacoes-atual.txt   (na raiz do repositório, sem mudanças por guardar)
import re, subprocess, sys, tempfile, os, concurrent.futures as cf
src = '\n'.join(open(f, encoding='utf-8').read() for f in sys.argv[1:]); root = os.getcwd()
def run(b):
    n = b.split('\n', 1)[0]; f = re.search(r'^Ficheiro: (.*)$', b, re.M).group(1); body = b.split('Ficheiro:', 1)[1].split('\n', 1)[1].split('\nComando:')[0].split('\n')
    hunks, cur = [], None
    for l in body:
        k = l[:1] if l[:1] in '+-' and l else ''
        if not k: cur = None; continue
        if cur is None or (k == '-' and cur[1]): cur = [[], []]; hunks.append(cur)
        cur[0 if k == '-' else 1].append(l[1:])
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(f'git archive HEAD tests/emulador tests/assistente/versoes.sh docs/live .github | tar -x -C {d}', shell=True, cwd=root, check=True)
        s = open(f'{d}/{f}', encoding='utf-8').read(); ok = bool(hunks)
        for a, c in hunks:
            a, c = '\n'.join(a), '\n'.join(c)
            if a and a in s: s = s.replace(a, c, 1)
            else: ok = False
        if not ok: return n, 'NÃO APLICADO', ''
        open(f'{d}/{f}', 'w', encoding='utf-8').write(s)
        r = subprocess.run(['node', (re.search(r'^Comando: node (\S+)$', b, re.M) or [0, 'tests/emulador/arranque.test.js'])[1]], cwd=d, capture_output=True, text=True, timeout=300)
        bad = [l for l in r.stdout.split('\n') if l.startswith('✗')]
        return n, 'apanhado' if r.returncode else 'PASSOU SEM SER APANHADO', (bad or r.stderr.strip().split('\n')[-1:] if r.returncode else [''])[0][:150]
blocks = re.split(r'^## ', src, flags=re.M)[1:]
with cf.ThreadPoolExecutor(int(os.environ.get("TRABALHOS", "3"))) as ex: R = list(ex.map(run, blocks))
for r in R: print(' · '.join(r))
print(f"\n{sum(r[1] == 'apanhado' for r in R)} de {len(R)} apanhados")
sys.exit(0 if all(r[1] == 'apanhado' for r in R) else 1)
