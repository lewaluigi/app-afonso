# Erros de propósito das regras do código (tools/regras.js): cada um tem de ser apanhado, e pela regra certa.
# Uso: python3 docs/relatorios/g-erros-de-proposito.py   (faz tudo numa cópia, em /tmp)
import os, shutil, subprocess, sys, tempfile
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
E = [
  ('H1 nome do bebé em HTML sem esc()', 'html', 'web-beta/app.js', None, "\nconst mau1 = b => `<b>${b.name}</b>`;\n"),
  ('H2 nota de um registo sem esc(), dentro de uma condição', 'html', 'web-beta/extras.js', None, "\nconst mau2 = r => `<p>${r.note ? r.note : ''}</p>`;\n"),
  ('H3 texto ouvido, num modelo dentro de outro', 'html', 'web-beta/conversa.js', None, "\nconst mau3 = L => `<ul>${L.map(x => `<li>${x.text}</li>`).join('')}</ul>`;\n"),
  ('H4 cor escrita à mão', 'tokens', 'web-beta/app.css', None, "\n.mau{color:#123456}\n"),
  ('H5 tamanho de letra fora das variáveis', 'tokens', 'web-beta/app.css', None, "\n.mau{font-size:1.3rem}\n"),
  ('H6 espaço fora das variáveis', 'tokens', 'web-beta/app.css', None, "\n.mau{padding:.37rem}\n"),
  ('H7 frase nova sem tradução', 'textos', 'web-beta/app.js', None, "\nconst mau7 = () => toast('Frase que ninguém traduziu');\n"),
  ('H8 travessão duplo', 'textos', 'web-beta/app.js', None, "\nconst mau8 = 'Uma frase \u2014 com travessão';\n"),
  ('H9 sw.js com a versão antiga', 'versao', 'web-beta/sw.js', ("const V = PRE + '", "const V = PRE + '1"), None),
  ('H10 a app mudou e a versão não subiu', 'versao', 'web-beta/app.js', None, "\n// mudança\n"),
  ('H11 live com a mesma versão e um ficheiro diferente', 'versao', 'web/app.js', None, "\n// só no live\n"),
  ('H12 ficheiro novo fora da lista do sw.js', 'ficheiros', 'web-beta/index.html', ('<script src="caixa.js">', '<script src="novo.js"></script><script src="caixa.js">'), None),
  ('H13 exceção que já não é precisa', 'excecoes', 'tools/regras-excecoes.json', ('[\n', '[\n{"regra":"html","ficheiro":"app.js","texto":"nada disto existe","razao":"x"},\n'), None),
  ('H15 parte nova da verificação sem explicação', 'mapa', 'tools/verificar-lista.js', ("add('publicacao', 'regras'", "add('publicacao', 'novidade', ['node']); add('publicacao', 'regras'"), None),
  ('H16 guião com a versão errada', 'mapa', 'docs/GUIAO-5-MINUTOS.md', ('Versão 1', 'Versão 9'), None),
  ('H17 a mesma constante declarada duas vezes num ficheiro', 'sintaxe', 'web-beta/cloud.js', None, "\nconst CLOUD = 1;\n"),
  ('H18 a mesma constante em dois ficheiros da página', 'sintaxe', 'web-beta/qr.js', None, "\nconst LS = 1;\n"),
  ('H14 nameHtml() deixa de escapar o nome', 'html', 'web-beta/app.js', ("'<span data-notr>' + esc(n) +", "'<span data-notr>' + n +"), None),
]
T = tempfile.mkdtemp(prefix='regras-'); ok = 0
def run(d): p = subprocess.run(['node', 'tools/regras.js', '--raiz', d], cwd=d, capture_output=True, text=True); return p.returncode, p.stdout
def git(d, *a): subprocess.run(['git', '-C', d, '-c', 'user.name=x', '-c', 'user.email=x@x', *a], check=True, capture_output=True)
base = os.path.join(T, 'base'); os.makedirs(base)
for x in ('web-beta', 'tools', '.github'): shutil.copytree(os.path.join(R, x), os.path.join(base, x))
shutil.copytree(os.path.join(R, 'docs'), os.path.join(base, 'docs'), ignore=shutil.ignore_patterns('relatorios'))
shutil.copytree(os.path.join(R, 'web-beta'), os.path.join(base, 'web')) # published: the live is the same
git(base, 'init', '-q'); git(base, 'add', '-A'); git(base, 'commit', '-qm', 'publicado'); git(base, 'update-ref', 'refs/remotes/origin/main', 'HEAD')
c, o = run(base); print('sem erros: ' + ('passa' if c == 0 else 'FALHA\n' + o)); assert c == 0
for nome, regra, f, sub, junta in E:
    d = os.path.join(T, nome.split()[0]); shutil.copytree(base, d); p = os.path.join(d, f); s = open(p, encoding='utf8').read()
    if sub: assert sub[0] in s, nome; s = s.replace(sub[0], sub[1], 1)
    else: s += junta
    open(p, 'w', encoding='utf8').write(s); c, o = run(d); hit = c != 0 and ('✗ ' + regra in o or (regra == 'excecoes' and 'já não é precisa' in o)); ok += hit
    print(('apanhado  ' if hit else 'ESCAPOU   ') + nome); shutil.rmtree(d)
shutil.rmtree(T); print(f'\n{ok} de {len(E)} apanhados'); sys.exit(ok != len(E))
