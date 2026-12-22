# Erros de propósito da voz em português (tarefa F): cada um numa cópia do repositório; pelo menos um dos testes indicados tem de falhar.
# Uso, na raiz do repositório: python3 docs/relatorios/f-erros-de-proposito.py [números]
import subprocess, tempfile, shutil, os, sys, concurrent.futures as cf
FAL = ['node', 'tests/voz/falado.js', '--certas', 'tests/voz/conjuntos/falado-pt-certas.json']
REG = ['node', 'tests/voz/correr.js', '--essencial', '--linguas', 'pt', '--n', '3']
NP, NB, CX = ['node', 'tests/assistente/npal.test.js'], ['node', 'tests/assistente/hipoteses.test.js', '{url}'], ['node', 'tests/assistente/caixa.test.js']
TF1, ADV = ['node', 'tests/voz/falado.js', '--conjunto', 'tests/voz/conjuntos/tester-f1.txt', '--certas', 'tests/voz/conjuntos/tester-f1-certas.json'], ['node', 'tests/assistente/adversarial-voz.test.js']
T2 = ['node', 'tests/voz/falado.js', '--conjunto', 'tests/voz/conjuntos/tester-f2.txt', '--certas', 'tests/voz/conjuntos/tester-f2-certas.json']
T2B = ['node', 'tests/voz/falado.js', '--conjunto', 'tests/voz/conjuntos/tester-f2b.txt', '--certas', 'tests/voz/conjuntos/tester-f2b-certas.json']
T3, T3B = [['node', 'tests/voz/falado.js', '--conjunto', f'tests/voz/conjuntos/{x}.txt', '--certas', f'tests/voz/conjuntos/{x}-certas.json'] for x in ('tester-f3', 'tester-f3b')]
M = [
 ('a fala de casa deixa de ser passada a português corrente', 'falado.js', "function ptFala(text) {", "function ptFala(text) { return text;", FAL),
 ('os diminutivos deixam de contar (leitinho, fraldinha)', 'falado.js', "FALA_DIM.get(falaFlat(m)) || m", "m", TF1),
 ('o que só é mencionado volta a dar um registo', 'falado.js', "const FALA_M = 'z_'", "const FALA_M = ''", FAL),
 ('«ficaram 30» deixa de ser descontado', 'falado.js', "y && x > y && x - y >= 10 ?", "false ?", REG),
 ('«três menos dez» deixa de ser uma hora', 'falado.js', "return h && m && m < 60 ?", "return false ?", FAL),
 ('«às cinco, às sete e às oito e meia» fica uma só mamada', 'falado.js', "return L && L.length > 1 ?", "return false ?", REG),
 ('«subiu de 38 para 39» fica com o primeiro valor', 'falado.js', "'$1$2 para ')", "m => m)", REG),
 ('«quarenta» longe da febre conta como febre', 'falado.js', "falaRe(HOT).test(near(all, at, m.length))", "true", REG),
 ('«mamada 10 minutos à 1» perde a mamada', 'ledger.js', "i != null && out.n.startsWith(x, i) ?", "false ?", REG),
 ('a maioria das hipóteses deixa de contar', 'hipoteses.js', "if (n < 3) return { text, mixed: [], doubt };", "return { text, mixed: [], doubt };", NB),
 ('uma hipótese sozinha muda o texto', 'hipoteses.js', "v[1].c > n / 2;", "v[1].c > 0;", NB),
 ('a palavra não percebida deixa de ser guardada', 'npal.js', "m.n++; m.t = t;", "m.t = t;", NP),
 ('a frase guardada fica com os números', 'npal.js', "num(f) || f === 'um'", "false && f === 'um'", NP),
 ('um nome com maiúscula fica na lista', 'npal.js', "/^\\p{Lu}/u.test(x.w) && x.i > 0", "false", NP, ('npal.js', "&& !npName(L0, F, x.i)", "")),
 ('um nome em minúsculas que a app não conhece fica na lista', 'npal.js', "&& !npName(L0, F, x.i)", "", ADV),
 ('«temos de comprar fraldas e ele fez cocó» perde o cocó', 'falado.js', "const FIM = `(?=[,.;?!]|", "const FIM = `(?=[,.;?!]|$)(?=[,.;?!]|", ADV),
 ('as palavras correntes voltam a ser trocadas por palavras de registo', 'falado.js', "const falaComum = f => FALA_COMUNS.has(f) ||", "FALA_COMUNS.clear(); const falaComum = f =>", ADV),
 ('o que os outros motores não ouviram apaga um registo', 'hipoteses.js', ".some(counts)) for", ".some(() => false)) for", ADV),
 ('a dose da hipótese com 95% de confiança é trocada', 'hipoteses.js', "sure = conf >= 0.8", "sure = false", ADV),
 ('«o gato mijou no sofá» volta a dar registos', 'falado.js', "const INI0 = '", "const INI0 = '(?!)", ADV),
 ('os nomes da família ficam na lista', 'npal.js', "!P.has(x.w.toLowerCase()) && !name(x)", "!name(x)", NP),
 ('a lista vai sozinha para a rede', 'npal.js', "return un;\n  } catch", "fetch(CLOUD.url + '/exemplo', { method: 'POST', body: JSON.stringify(un) }).catch(() => { }); return un;\n  } catch", NP),
 ('«Palavras não percebidas» deixa de juntar por frequência', 'npal.js', "Object.values(npGet()).sort((a, b) => b.n - a.n || b.t - a.t)", "Object.values(npGet()).sort((a, b) => a.n - b.n)", NP),
 ('«quando acordou às oito mamou» volta a ir para o assistente', 'ledger.js', "if (told) text = told;", "", T2B),
 ('o que o aparelho mostra («o termómetro marca 37 vírgula 9») desaparece', 'falado.js', "|escola|creche|farmacia|", "|escola|creche|farmacia|termometro|", T2B),
 ('«há duas horas e meia» perde a meia hora', 'falado.js', "(/meia/i.test(x) ? 30 :", "(/meia/i.test(x) ? 0 :", T2),
 ('«dois e meio ml» volta a dar meio ml', 'falado.js', "`${v},5 ${u}`", "`0,5 ${u}`", T2),
 ('xixi e cocó a horas diferentes voltam a ser uma só fralda', 'falado.js', "`fralda com ${a} ${t}. fralda com ${b} ${u}`", "m", T2B),
 ('uma febre dita com alguém da família volta a ser calada', 'falado.js', "&& falaRe(QUENTE).test(m) ? m : mark(m);", "&& falaRe(QUENTE).test(m) ? mark(m) : mark(m);", T3B),
 ('a marca interna volta a aparecer quando a frase começa por ela', 'falado.js', "z_(?=[\\p{L}\\p{N}])/giu;", "z_(?=[\\p{L}\\p{N}])/gu;", ADV),
 ('«fui dar», «teve de lhe dar» deixam de contar como feito', 'falado.js', "const PRE = '", "const PRE = 'zzzz', PRE0 = '", T3B),
 ('«vou dar o biberão cento e vinte» volta a ser calado', 'falado.js', "const plano = m => ", "const plano = m => true ? mark(m) : ", T3B),
 ('«adormeci a menina» volta a ser do adulto', 'falado.js', "R(`\\\\b(acordei|adormeci|deitei|embalei) (?=", "R(`\\\\b(acordeix) (?=", T3B),
 ('beber chá volta a ser um biberão', 'ledger.js', "if (L === LG.pt && /\\b(bebeu|bebido|beber)", "if (false && /\\b(bebeu|bebido|beber)", T3B),
 ('«o termómetro está a marcar» deixa de ser a temperatura', 'falado.js', "\\\\bo termometro (?:esta ", "\\\\bo termometrox (?:esta ", T3B),
 ('uma queda deixa de ficar anotada', 'ledger.js', "noteCue: /\\b(caiu|", "noteCue: /\\b(caiux|", T3),
]
def run(a):
    i, (n, f, x, y, cmd, *mais) = a
    with tempfile.TemporaryDirectory() as d:
        w = d + '/r'; shutil.copytree('.', w, ignore=shutil.ignore_patterns('.git', 'relatorios', 'web', 'capturas', 'node_modules')); s = open(f'{w}/web-beta/{f}').read()
        if x not in s: return i, n, 'NÃO APLICADO', ''
        open(f'{w}/web-beta/{f}', 'w').write(s.replace(x, y))
        for g, p, q in mais:
            t = open(f'{w}/web-beta/{g}').read(); assert p in t, p; open(f'{w}/web-beta/{g}', 'w').write(t.replace(p, q))
        srv = None; port = str(8950 + i)
        if '{url}' in cmd: srv = subprocess.Popen(['python3', '-m', 'http.server', port, '-d', w + '/web-beta', '-b', '127.0.0.1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); import time; time.sleep(1)
        try: r = subprocess.run([c.replace('{url}', f'http://127.0.0.1:{port}/') for c in cmd], cwd=w, capture_output=True, text=True, timeout=600)
        finally:
            if srv: srv.kill()
        bad = [l.strip() for l in (r.stdout + r.stderr).split('\n') if '✗' in l or 'regressao pt' in l or 'Error' in l]
        return i, n, 'apanhado' if r.returncode else 'PASSOU SEM SER APANHADO', (bad or [''])[0][:170]
ids = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else None
with cf.ThreadPoolExecutor(int(os.environ.get('TRABALHOS', 2))) as ex:
    R = []
    for r in ex.map(run, [a for a in enumerate(M, 1) if not ids or a[0] in ids]): R.append(r); print(' · '.join(map(str, r)), flush=True)
print(f"\n{sum(r[2] == 'apanhado' for r in R)} de {len(R)} apanhados"); sys.exit(any(r[2] != 'apanhado' for r in R))
