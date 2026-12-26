# Verificador 105-8: erros de propósito, um de cada vez, numa cópia da web-beta; que ensaio do repositório os apanha?
# Uso: python3 docs/relatorios/f-verificador-105-8/mutacoes.py [nomes]
import os, sys, shutil, subprocess, http.server, threading, functools
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.abspath(D + '/../../..'); W = D + '/tmp/mut'; A = 'tests/assistente/'
HALF = ['app.js', 'i18n.js']
M = {
 'M01 sem limite em halfT': (HALF, "n >= 3 || L.length >= 3", "n >= 3", 'recarga'),
 'M02 o botão não limpa halfT': (HALF, "sessionStorage.removeItem('half'); sessionStorage.removeItem('halfT');", "sessionStorage.removeItem('half');", 'recarga'),
 'M03 sem rede não deixa entrar a versão nova': (HALF, "if (e.message !== 'again' && await enter()) return location.reload();", "", 'corte'),
 'M04 recarrega sem esperar pelo novo': (HALF, "    await enter();\n    for", "    for", 'corte'),
 'M05 pede os ficheiros só depois da página': (HALF, "if (u.startsWith(base) && !/[?#]/.test(u)) ask(u);", "", 'corte'),
 'M06 um ficheiro antigo que falta impede tudo': (HALF, "await Promise.all(js.map(ask))", "(await Promise.all([...js.map(ask), ...got.values()])).slice(0, js.length)", 'corte'),
 'M07 getRegistration sem limite de tempo': (HALF, "await Promise.race([navigator.serviceWorker.getRegistration(), pause(3000)])", "await navigator.serviceWorker.getRegistration()", 'corte'),
 'M08 o texto por enviar não conta': (['extras.js'], "if (el && el.value.trim()) return 'texto';", "", 'recarga'),
 'M09 a folha aberta não conta': (['extras.js'], "return 'folha';", "return '';", 'recarga'),
 'M10 guia sem os números do país': (['kb.js'], "b.map(x => emText(unitStatic(x)))", "b.map(x => unitStatic(x))", 'guia'),
 'M11 guia preparado outra vez a cada leitura': (['kb.js'], "{ raw = false; b = b.map", "{ b = b.map", 'guia'),
 'M12 instalação sem prioridade baixa': (['sw.js'], ", priority: 'low'", "", 'arranque'),
 'M13 a demonstração grava nos dados do telemóvel': (['i18n.js'], "const LS_PRE = DEMO ? 'btd:' : LS_BASE", "const LS_PRE = LS_BASE", 'demo'),
 'M14 a demonstração faz cópias internas': (['salvar.js'], "if (DEMO || VIEWER() && !o.pre) return", "if (VIEWER() && !o.pre) return", 'demo'),
 'M15 halfUp diferente nos dois ficheiros': (['i18n.js'], "L.length >= 3", "L.length >= 4", 'partida'),
 'M16 a conta não se guarda': (HALF, "sessionStorage.setItem('halfT', JSON.stringify([...L, Date.now()]));", "", 'recarga'),
}
def corre(q, pasta):
    env = dict(os.environ, PARA=pasta)
    if q == 'guia': # este ensaio lê sempre a web-beta ao lado: corre-se numa árvore com a cópia
        t = D + '/tmp/arv'; shutil.rmtree(t, ignore_errors=True); os.makedirs(t + '/tests'); shutil.copytree(R + '/tests/assistente', t + '/tests/assistente'); os.symlink(pasta, t + '/web-beta'); return subprocess.run(['node', t + '/tests/assistente/guia-textos.test.js'], cwd=t, env=env, capture_output=True, text=True, timeout=500)
    if q == 'demo':
        h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=pasta); h.log_message = lambda *a: None
        class H(http.server.SimpleHTTPRequestHandler):
            def __init__(s, *a, **k): super().__init__(*a, directory=pasta, **k)
            def log_message(s, *a): pass
        s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start()
        try: return subprocess.run(['node', A + 'demonstracao.test.js', f'http://127.0.0.1:{s.server_port}/'], cwd=R, env=env, capture_output=True, text=True, timeout=500)
        finally: s.shutdown()
    f = {'recarga': ['salvar2/recarga.js'], 'corte': ['salvar2/corte.js'], 'arranque': ['salvar2/arranque.js', '1'], 'partida': ['salvar2/atualizar-partida.js']}[q]
    return subprocess.run(['node', A + f[0], *f[1:]], cwd=R, env=env, capture_output=True, text=True, timeout=1200)
for nome, (fs, a, b, q) in M.items():
    if len(sys.argv) > 1 and nome.split()[0] not in sys.argv[1:]: continue
    shutil.rmtree(W, ignore_errors=True); shutil.copytree(R + '/web-beta', W)
    for f in fs:
        s = open(W + '/' + f, encoding='utf8').read(); assert s.count(a) == 1, (nome, f, s.count(a)); open(W + '/' + f, 'w', encoding='utf8').write(s.replace(a, b))
    try:
        r = corre(q, W); L = [x[:230] for x in (r.stdout + r.stderr).split('\n') if x.strip().startswith('✗')]; print(('APANHADO' if r.returncode == 1 and L else 'escapou' if r.returncode == 0 else f'saída {r.returncode} ' + r.stderr[-300:]) + f' · {nome} · {q}: ' + str(len(L)) + ' falhas', *L[:4], sep='\n     ', flush=True)
    except Exception as e: print('ERRO', nome, str(e)[:200], flush=True)
