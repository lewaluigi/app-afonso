# Erros de propósito do fecho da 102: cada um numa cópia limpa do último commit; o teste indicado tem de falhar.
# python3 docs/relatorios/a-erros-102-fecho.py   (na raiz do repositório, com tudo em commit)
import subprocess, tempfile, sys, concurrent.futures as cf
C, G = 'web-beta/cloud.js', 'node tests/assistente/adversarial5.test.js atualizarGoogle,avisoDepoisDoToque,guardaGoogle,avisoLido'
L = 'node tests/assistente/adversarial5.test.js avisoLido'
V, P = 'tools/porta-verificar.js', 'node tests/publicacao/porta.test.js'
E = [
 ('C1 vale o aviso que chegou depois do toque', C, "holds !== said", "holds !== gSaid", G),
 ('C2 não reconhece o próprio acesso', C, "b.slice(-24) === LS.get('gMine', '') || ", "", G),
 ('C3 não reconhece o envio sem resposta', C, "if (!b || b.slice(-24) === LS.get('gMine', '') || LS.get('gTry', []).includes(b.slice(-24)))", "if (!b || b.slice(-24) === LS.get('gMine', ''))", G),
 ('C4 pergunta falhada conta como conta vazia', C, "holds = await gLook();", "holds = await gLook().catch(() => '');", G),
 ('C5 não guarda a marca do acesso enviado', C, "LS.set('gMine', cb64(o).slice(-24)); gUnmark(", "gUnmark(", G),
 ('C6 mudar de família não apaga a marca', C, "LS.set('gMine', ''); LS.set('gTry', []); } LS.set('famWas'", "} LS.set('famWas'", G),
 ('C7 o aviso não precisa de tempo no ecrã', C, "GREAD = 700", "GREAD = 0", G),
 ('C11 fora do ecrã também conta como lido', C, "&& gSeen()) seen", ") seen", G),
 ('C12 as frases ficam presas depois', C, "gBusy = false; lock(false);", "gBusy = false;", G),
 ('C13 o aviso tem de estar à vista no momento do toque (letra grande)', C, "said = gSaid", "said = gSeen() ? gSaid : ''", G),
 ('C14 perguntar outra vez recomeça a contagem', C, "if (gEyeTag === tag) return;", "", G),
 ('C15 meio instante chega para contar como lido', C, "GREAD = 700", "GREAD = 100", L),
 ('C16 o tempo continua a contar depois de o aviso sair do ecrã', C, "&& gSeen()) seen += dt", "&& (seen > 0 || gSeen())) seen += dt", L),
 ('C17 a contagem usa o relógio do telemóvel', C, "last = performance.now(); /*", "last = Date.now(); /*", L),
 ('C18 a conta trocada a meio não trava', C, "gTok !== tok || !syncCfg", "!syncCfg", L),
 ('C19 conta em segundo plano', C, "!document.hidden && document.body", "document.body", L),
 ('C20 a página parada conta como leitura', C, "Math.min(now - last, 200)", "now - last", L),
 ('C21 um 401 atrasado apaga a sessão nova', C, "if (gTok === tok) gTok = null;", "gTok = null;", L),
 ('C22 a folha nova não recomeça a contagem', C, "gSaid = ''; gEyeTag = '';", "gSaid = '';", G),
 ('C23 com letra enorme o título fica fora', C, "block: w.offsetHeight > $('#sheet').clientHeight * .9 ? 'start' : 'center'", "block: 'center'", L),
 ('C8 o aviso não vem para o ecrã', C, "gShow(d); }", "}", G),
 ('C9 a frase pode mudar a meio do envio', C, "gBusy = true; lock(true);", "gBusy = true;", G),
 ('C10 o resultado tardio tapa a folha nova', C, "if (document.body.classList.contains('open') && !here()) return toast(", "if (false) return toast(", G),
 ('P1 verde de outro commit serve', V, "filter(x => x.head_sha === SHA)", "filter(x => x)", P),
 ('P2 vale a execução mais antiga', V, "|| b.id - a.id", "|| a.id - b.id", P),
 ('P3 só «failure» trava', V, "x.conclusion === 'success'", "x.conclusion !== 'failure'", P),
 ('P4 pergunta por outro workflow', V, "workflows/verificar.yml", "workflows/keepalive.yml", P),
 ('P5 site sem porta', '.github/workflows/pages.yml', "needs: [voz-essencial, verificado]", "needs: [voz-essencial]", P),
 ('P6 live com always()', 'docs/live/apk.yml', "    if: github.ref == 'refs/heads/main'", "    if: always() && github.ref == 'refs/heads/main'", P),
 ('P7 outro trabalho publica, com aspas', '.github/workflows/apk-beta.yml', "        run: mkdir -p out && cp", "        run: gh release upload \"apk\" x; mkdir -p out && cp", P),
 ('P8 verificação sempre verde', '.github/workflows/verificar.yml', "    timeout-minutes: 60\n    env:", "    timeout-minutes: 60\n    continue-on-error: true\n    env:", P),
 ('P9 sai uma zona da verificação', '.github/workflows/verificar.yml', "base, copia, ", "base, ", P),
 ('P11 a porta com if: false', '.github/workflows/porta.yml', "      - env:\n", "      - if: false\n        env:\n", P),
 ('P12 uma ação de terceiros publica', '.github/workflows/apk-beta.yml', "      - name: Keep the APK", "      - uses: softprops/action-gh-release@v2\n      - name: Keep the APK", P),
 ('P13 uma ação de terceiros noutro workflow', '.github/workflows/keepalive.yml', "    steps:\n", "    steps:\n      - uses: softprops/action-gh-release@v2\n", P),
 ('P10 repetição antiga falhada não conta', V, "(Date.parse(b.run_started_at) || 0) - (Date.parse(a.run_started_at) || 0) || ", "", P),
]
def run(e):
    n, f, a, b, cmd = e
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(f'git archive HEAD | tar -x -C {d}', shell=True, check=True)
        s = open(f'{d}/{f}', encoding='utf-8').read()
        if s.count(a) != 1: return n, f'NÃO APLICADO ({s.count(a)})', ''
        open(f'{d}/{f}', 'w', encoding='utf-8').write(s.replace(a, b))
        try: r = subprocess.run(cmd.split(), cwd=d, capture_output=True, text=True, timeout=400); t, rc = r.stdout, r.returncode
        except subprocess.TimeoutExpired as x: t, rc = (x.stdout or b'').decode(), 'tempo'
        bad = [l for l in t.split('\n') if l.startswith('✗')]
        return n, 'apanhado' if rc and bad else 'PASSOU SEM SER APANHADO', (bad or [''])[0][:170]
only = sys.argv[1:]; TODOS = [e for e in E if not only or e[0].split()[0] in only]
with cf.ThreadPoolExecutor(4) as ex: R = list(ex.map(run, TODOS))
for r in R: print(' · '.join(r))
k = sum(r[1] == 'apanhado' for r in R); print(f'\n{k} de {len(R)} apanhados'); sys.exit(k != len(R))
