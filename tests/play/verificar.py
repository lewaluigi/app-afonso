#!/usr/bin/env python3
# Parte 5 (versão 101): o que está preparado para a Play Store, verificado sem enviar nada.
# - .github/workflows/aab-play.yml é igual ao que tools/gerar-aab.py gera a partir do apk.yml (ninguém o mudou à mão);
# - só corre à mão (workflow_dispatch), com o targetSdk 36 por omissão, permissões só de leitura, sem Releases;
# - o AAB não leva as permissões nem o plugin de atualização própria, e o workflow verifica isso no bundle;
# - assina com a chave que já está nos secrets (DEBUG_KEYSTORE_B64), sem criar nem mudar chaves;
# - os textos da ficha cabem nos limites e são os que estão em docs/PLAY_STORE.md;
# - 25 capturas (5 línguas x 5), PNG 1080 x 1920;
# - a página de privacidade fala do que a app faz hoje.
# Uso: python3 tests/play/verificar.py   (na raiz do repositório). Sai com 1 se alguma verificação falhar.
import os, re, struct, subprocess, sys, tempfile
import yaml
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
n = fails = 0
def ok(c, m):
    global n, fails
    n += 1
    if not c: fails += 1; print('  ✗ ' + m)
W = '.github/workflows/aab-play.yml'
# 1. generated, not edited
with tempfile.TemporaryDirectory() as d:
    g = subprocess.run([sys.executable, 'tools/gerar-aab.py', '--saida', d + '/aab.yml'], capture_output=True, text=True)
    ok(g.returncode == 0, 'gerar-aab.py corre: ' + g.stderr.strip()[-200:])
    ok(g.returncode == 0 and open(d + '/aab.yml').read() == open(W).read(), 'aab-play.yml igual ao que gerar-aab.py gera a partir do apk.yml')
src = open(W).read(); y = yaml.safe_load(src); on = y.get(True, y.get('on'))
# 2. only by hand, API 36, read-only, no Releases
ok(list(on) == ['workflow_dispatch'], 'só corre à mão: ' + str(list(on)))
ok(str(on['workflow_dispatch']['inputs']['target_sdk']['default']) == '36', 'targetSdk 36 por omissão')
ok(y.get('permissions') == {'contents': 'read'}, 'permissões só de leitura: ' + str(y.get('permissions')))
ok(not re.search(r'gh release (create|upload|edit|delete)|api[^\n]*/releases|uploads\.github\.com|softprops|contents: write|GITHUB_TOKEN|github\.token', src), 'não publica nos Releases (descarregar ferramentas pode)')
ok('bundleRelease' in src and 'assembleRelease' not in src, 'faz um bundle (bundleRelease)')
ok('upload-artifact' in src and 'retention-days: 14' in src, 'guarda o AAB como artefacto durante 14 dias')
# 3. no self-update
ok(not re.search(r'uses-permission android:name="android.permission.(REQUEST_INSTALL_PACKAGES|UPDATE_PACKAGES_WITHOUT_USER_ACTION)"', src), 'não acrescenta as permissões de atualização própria')
ok('registerPlugin(AppUpdatePlugin' not in src and 'rm -f "$APP/java/pt/afonso/tracker/AppUpdatePlugin.java"' in src, 'tira o AppUpdatePlugin')
ok(all(x in src for x in ['must not be in the Play bundle', 'targetSdk is not $TSDK', 'bundle is debuggable', 'AppUpdatePlugin must not be in the Play bundle']), 'o workflow verifica no bundle: targetSdk, permissões, debuggable, plugin')
ok('sed -i -E "s/compileSdkVersion = [0-9]+/compileSdkVersion = $T/; s/targetSdkVersion = [0-9]+/targetSdkVersion = $T/"' in src, 'muda o compileSdk e o targetSdk para o pedido')
# 4. the key: the one in the secrets, nothing created
secrets = set(re.findall(r'secrets\.([A-Z0-9_]+)', src))
ok(secrets == {'DEBUG_KEYSTORE_B64'}, 'usa só a chave que já está nos secrets: ' + str(secrets))
ok(not re.search(r'keytool -genkey|genkeypair', src), 'não cria chaves')
ok('CN=Android Debug' in src, 'avisa se o certificado for de depuração')
# 5. the listing texts
t = subprocess.run([sys.executable, 'tools/textos-play.py'], capture_output=True, text=True)
ok(t.returncode == 0, 'textos dentro dos limites: ' + t.stdout.strip().replace('\n', ' | '))
md = subprocess.run([sys.executable, 'tools/textos-play.py', '--md'], capture_output=True, text=True).stdout.strip()
doc = open('docs/PLAY_STORE.md').read()
ok(md and md in doc, 'docs/PLAY_STORE.md tem os textos atuais de tools/textos-play.py')
ok('«A chave de assinatura: passos»' in doc and 'Não mudei a chave' in doc, 'docs/PLAY_STORE.md tem os passos da chave')
# 6. the screenshots
LANGS, SHOTS = ['pt', 'pt-BR', 'en', 'es', 'fr'], ['1-hoje', '2-historico', '3-crescimento', '4-refeicao', '5-copia-cifrada']
for l in LANGS:
    for s in SHOTS:
        f = f'docs/play/capturas/{l}/{s}.png'
        if not os.path.exists(f): ok(False, 'falta ' + f); continue
        b = open(f, 'rb').read(24)
        ok(b[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>II', b[16:24]) == (1080, 1920), f'{f}: PNG 1080 x 1920, veio {struct.unpack(">II", b[16:24])}')
# 7. the privacy page says what the app does today
for d in ['web-beta']:
    h = open(d + '/privacidade.html').read()
    for w in ['Supabase', 'Google', 'Cópia de segurança cifrada', 'Vosk', 'Gemini Nano', 'cifrad', 'pediatra', 'dezembro de 2026']:
        ok(w in h, f'{d}/privacidade.html fala de «{w}»')
print(f'Play Store: {n - fails}/{n}')
sys.exit(1 if fails else 0)
