#!/usr/bin/env python3
# Parte 5: erros introduzidos de propósito numa cópia do repositório, para ver se tests/play/verificar.py os apanha.
# Uso: python3 p5-erros-de-proposito.py <número do erro> <pasta da cópia>   (depois: python3 <cópia>/tests/play/verificar.py)
# Os erros 1, 3, 5 e 6 mudam o gerador e geram outra vez o aab-play.yml na cópia, como faria quem os cometesse.
import subprocess, sys
k, d = int(sys.argv[1]), sys.argv[2]
def sub(p, old, new):
    p = d + '/' + p; s = open(p).read()
    if s.count(old) != 1: sys.exit(f'erro {k}: texto não encontrado: {old[:60]}')
    open(p, 'w').write(s.replace(old, new))
gen = lambda: subprocess.run([sys.executable, 'tools/gerar-aab.py'], cwd=d, check=True, capture_output=True)
if k == 1:  # o AAB volta a pedir a permissão de instalar as suas próprias atualizações
    sub('tools/gerar-aab.py', """sub('''          s = s.replace('</manifest>', '    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\\\\n</manifest>', 1)\\n''', '')\n""", ''); gen()
elif k == 2:  # o aab-play.yml mudado à mão: targetSdk 35 por omissão
    sub('.github/workflows/aab-play.yml', "default: '36'", "default: '35'")
elif k == 3:  # o workflow do AAB passa a correr em cada push
    sub('tools/gerar-aab.py', "on:\n  workflow_dispatch:", "on:\n  push:\n    branches: [main]\n  workflow_dispatch:"); gen()
elif k == 4:  # a descrição curta em francês passa dos 80 caracteres
    sub('tools/textos-play.py', "'Notez tétées, sommeil et couches à la voix. Sans compte ni publicité.'", "'Notez tétées, biberons, sommeil et couches à la voix, sans compte et sans aucune publicité.'")
elif k == 5:  # o AAB passa a ser assinado com outra chave (um secret novo)
    sub('tools/gerar-aab.py', "# the GitHub token is not used any more", "src = src.replace('secrets.DEBUG_KEYSTORE_B64', 'secrets.UPLOAD_KEYSTORE_B64')\n# the GitHub token is not used any more"); gen()
elif k == 6:  # o AAB volta a levar o plugin de atualização própria
    sub('tools/gerar-aab.py', 'sub("        registerPlugin(AppUpdatePlugin.class);\\\\n", "")\n', ''); sub('tools/gerar-aab.py', "sub('''          grep -n \"registerPlugin\"", "0 and sub('''          grep -n \"registerPlugin\""); gen()
elif k == 7:  # as capturas saem com outro tamanho (ecrã de 360 x 600)
    sub('tools/capturas-play.js', 'viewport: { width: 360, height: 640 }', 'viewport: { width: 360, height: 600 }')
    subprocess.run(['node', 'tools/capturas-play.js', sys.argv[3] if len(sys.argv) > 3 else 'http://127.0.0.1:8767/', 'docs/play/capturas'], cwd=d, check=True, capture_output=True)
else:
    sys.exit('erro desconhecido')
print(f'erro {k}: aplicado')
