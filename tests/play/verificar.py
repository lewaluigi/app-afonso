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
import hashlib, importlib.util, os, re, struct, subprocess, sys, tempfile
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
# versão 102: each check of the bundle as the exact command, inside the step "Check the bundle" (a message that also
# exists elsewhere does not count)
chk = next((st.get('run', '') for st in y['jobs']['aab']['steps'] if st.get('name') == 'Check the bundle'), '')
for cmd, what in [
    ('for p in REQUEST_INSTALL_PACKAGES UPDATE_PACKAGES_WITHOUT_USER_ACTION; do ! grep -q "$p" "$M" || { echo "::error::$p must not be in the Play bundle"; exit 1; }; done', 'as duas permissões de atualização ausentes'),
    ('grep -q "targetSdkVersion=\\"$TSDK\\"" "$M" || { echo "::error::targetSdk is not $TSDK"; exit 1; }', 'o targetSdk pedido'),
    ('[ -n "$minsdk" ] && [ "$minsdk" -lt 26 ] || { echo "::error::minSdk raised to $minsdk"; exit 1; }', 'o minSdk abaixo de 26'),
    ("! grep -q 'debuggable=\"true\"' \"$M\" || { echo \"::error::bundle is debuggable\"; exit 1; }", 'não é de depuração'),
    ('grep -a -q "Lpt/afonso/tracker/AppUpdatePlugin;" || { echo "::error::AppUpdatePlugin must not be in the Play bundle"; exit 1; }', 'sem o AppUpdatePlugin'),
    ('unzip -l "$AAB" | grep -q "base/lib/arm64-v8a/libvosk.so" || { echo "::error::libvosk.so (arm64) missing from the bundle"; exit 1; }', 'a libvosk.so'),
    ("for c in Lcom/google/mlkit/genai/prompt/ 'Lorg/vosk/android/SpeechService;'; do", 'as classes do ML Kit e do Vosk'),
    ('[ -n "$want" ] && [ "$want" = "$got" ] || { echo "::error::bundle is not signed with the key from the secrets"; exit 1; }', 'a assinatura com a chave dos secrets')]:
    ok(cmd in chk, 'o passo «Check the bundle» verifica ' + what)
# the minSdk is never raised on the way (the APK and the bundle keep Android 6)
ok(not re.search(r'minSdkVersion\s*=\s*\d|minSdk(Version)?\s+\d|s/minSdkVersion', src), 'o workflow não mexe no minSdk')
ok('${{ inputs.' not in ''.join(st.get('run', '') for st in y['jobs']['aab']['steps']), 'nenhum input vai direto para um script (passa por env)')
ok('sed -i -E "s/compileSdkVersion = [0-9]+/compileSdkVersion = $T/; s/targetSdkVersion = [0-9]+/targetSdkVersion = $T/"' in src, 'muda o compileSdk e o targetSdk para o pedido')
# 4. the key: the one in the secrets, nothing created
secrets = set(re.findall(r'secrets\.([A-Z0-9_]+)', src))
ok(secrets == {'DEBUG_KEYSTORE_B64'}, 'usa só a chave que já está nos secrets: ' + str(secrets))
ok(not re.search(r'keytool -genkey|genkeypair', src), 'não cria chaves')
# (depois da verificação independente) no step, least of all the checks of the bundle, can be switched off or allowed to fail
bad = [st.get('name') or st.get('uses') for st in y['jobs']['aab']['steps'] if 'if' in st or st.get('continue-on-error')]
ok(not bad and not y['jobs']['aab'].get('if') and not y['jobs']['aab'].get('continue-on-error'), 'nenhum passo é condicional nem pode falhar em silêncio: ' + str(bad))
chk = [st for st in y['jobs']['aab']['steps'] if st.get('name') == 'Check the bundle']
ok(len(chk) == 1 and all(x in chk[0].get('run', '') for x in ['must not be in the Play bundle', 'targetSdk is not $TSDK', 'bundle is debuggable']) and y['jobs']['aab']['steps'].index(chk[0]) < [i for i, st in enumerate(y['jobs']['aab']['steps']) if 'upload-artifact' in str(st.get('uses'))][0], 'as verificações do bundle estão no passo «Check the bundle», antes de guardar o artefacto')
ok('CN=Android Debug' in src, 'avisa se o certificado for de depuração')
# 5. the listing texts
t = subprocess.run([sys.executable, 'tools/textos-play.py'], capture_output=True, text=True)
ok(t.returncode == 0, 'textos dentro dos limites: ' + t.stdout.strip().replace('\n', ' | '))
md = subprocess.run([sys.executable, 'tools/textos-play.py', '--md'], capture_output=True, text=True).stdout.strip()
doc = open('docs/PLAY_STORE.md').read()
ok(md and md in doc, 'docs/PLAY_STORE.md tem os textos atuais de tools/textos-play.py')
# versão 102: exactly the 5 languages, each text in its own language (words only that language has), none repeated
spec = importlib.util.spec_from_file_location('textos', 'tools/textos-play.py'); tp = importlib.util.module_from_spec(spec); spec.loader.exec_module(tp)
ok(list(tp.T) == ['pt-PT', 'pt-BR', 'en', 'es', 'fr'], 'os textos estão nas 5 línguas, por esta ordem: ' + str(list(tp.T)))
MARK = {'pt-PT': ['biberões', 'fraldas', 'telemóvel'], 'pt-BR': ['mamadeira', 'fraldas', 'celular'], 'en': ['nappies', 'sleep', 'phone'], 'es': ['pañales', 'sueño', 'móvil'], 'fr': ['couches', 'sommeil', 'téléphone']}
for l, (ti, sh, fu) in tp.T.items():
    low = (sh + ' ' + fu).lower()
    has = lambda w: re.search(r'(?<!\w)' + re.escape(w) + r'(?!\w)', low)
    ok(all(has(w) for w in MARK.get(l, ['?'])), f'textos {l}: na língua certa (têm {MARK.get(l)})')
    ok(not [w for o, ws in MARK.items() if o != l for w in ws if w not in MARK[l] and has(w)], f'textos {l}: sem palavras só de outra língua')
ok(len({fu for _, _, fu in tp.T.values()}) == 5 and len({sh for _, sh, _ in tp.T.values()}) == 5, 'descrições diferentes nas 5 línguas')
ok('«A chave de assinatura: passos»' in doc and 'Não mudei a chave' in doc, 'docs/PLAY_STORE.md tem os passos da chave')
# 6. the screenshots
LANGS, SHOTS = ['pt', 'pt-BR', 'en', 'es', 'fr'], ['1-hoje', '2-historico', '3-crescimento', '4-refeicao', '5-copia-cifrada']
for l in LANGS:
    for s in SHOTS:
        f = f'docs/play/capturas/{l}/{s}.png'
        if not os.path.exists(f): ok(False, 'falta ' + f); continue
        b = open(f, 'rb').read(24)
        ok(b[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>II', b[16:24]) == (1080, 1920), f'{f}: PNG 1080 x 1920, veio {struct.unpack(">II", b[16:24])}')
# versão 102: no two screenshots are the same picture (one language's shot in the place of another's)
hs = {}
for l in LANGS:
    for s in SHOTS:
        f = f'docs/play/capturas/{l}/{s}.png'
        if os.path.exists(f): hs.setdefault(hashlib.sha256(open(f, 'rb').read()).hexdigest(), []).append(f)
dup = [v for v in hs.values() if len(v) > 1]
ok(not dup, 'nenhuma captura repetida: ' + str(dup))
# 7. the privacy page says what the app does today
for d in ['web-beta']:
    h = open(d + '/privacidade.html').read()
    for w in ['Supabase', 'Google', 'cópia de segurança cifrada', 'Vosk', 'Gemini Nano', 'cifrad', 'pediatra', 'dezembro de 2026']:
        ok(w in h, f'{d}/privacidade.html fala de «{w}»')
    # versão 102: what the page has to say (each in its own section) and what it must not say any more
    def sec(i):
        m = re.search(r'<h2 id="%s">.*?(?=<h2)' % i, h, re.S); return m.group(0) if m else ''
    ok(all(sec(i) for i in ['telemovel', 'servidor', 'copia', 'pediatra', 'github', 'apagar']), f'{d}/privacidade.html tem as secções telemóvel, servidor, cópia, pediatra, GitHub e como apagar')
    ok(re.search(r'Recuperação com Google.*?identifica-te.*?endereço de email.*?nome.*?identificador da conta Google', sec('servidor'), re.S), f'{d}/privacidade.html: a conta Google identifica a pessoa (email, nome, identificador)')
    ok(re.search(r'hora a que foi criado.*?hora da última alteração', sec('servidor'), re.S), f'{d}/privacidade.html: os metadados que o servidor vê')
    ok('<b>Não apaga</b> o que está no servidor' in sec('telemovel'), f'{d}/privacidade.html: remover a app não apaga o que está no servidor')
    ok('<b>sem cifra</b>' in sec('github'), f'{d}/privacidade.html: a sincronização antiga por GitHub vai sem cifra')
    ok(all(x in sec('apagar') for x in ['Apagar a família do servidor', 'Apagar a conta Google do servidor', 'Apagar o acesso com nome e frase']), f'{d}/privacidade.html: como apagar a família, a conta Google e o acesso com nome e frase')
    ok(not re.search(r'não identificam ninguém|tudo o resto ao remover a app|nem a app', h), f'{d}/privacidade.html: sem as frases que não eram verdade')
    ok(h.count('POR PREENCHER') >= 3 and re.search(r'<h2>Responsável</h2>\s*<p><mark>POR PREENCHER', h) and re.search(r'<h2>Contacto</h2>\s*<p><mark>POR PREENCHER', h), f'{d}/privacidade.html: responsável e contacto marcados para preencher')
    # (depois da verificação independente) what the page says matches the code
    days = re.search(r'const SHARE_DAYS = (\d+);', open(d + '/extras.js').read()).group(1)
    sqld = re.search(r"declare e timestamptz := now\(\) \+ interval '(\d+) days';", open('supabase/schema.sql').read()).group(1)
    ok(days == sqld == '7' and f'Ao fim de {days} dias o servidor deixa de entregar o resumo' in sec('pediatra') and f'deixa de funcionar ao fim de {days} dias' in sec('apagar') and not re.search(r'\d+ horas|\b(?!7 dias)\d+ dias', sec('pediatra')), f'{d}/privacidade.html: a ligação para o pediatra dura o que o código e o servidor dizem ({days} dias na app, {sqld} no servidor)')
    ok('Apagar um registo não apaga logo o conteúdo' in sec('telemovel') and 'Cópia automática do Android.' in sec('telemovel') and re.search(r'Exportar</b>[^<]*cria ficheiros <b>sem cifra</b>', sec('telemovel')), f'{d}/privacidade.html: registos apagados, cópia automática do Android e exportações sem cifra')
    ok(re.search(r'cria uma conta no servidor logo nesse momento, mesmo que depois desistas', sec('servidor')) and 'Durante quanto tempo.' in sec('servidor') and 'não desaparecem sozinhos' in sec('servidor'), f'{d}/privacidade.html: a conta Google é criada ao iniciar sessão; quanto tempo ficam os dados no servidor')
    ok('uma cópia por dia de todos os registos' in sec('github') and 'código de configuração' in sec('github') and 'backups/${day}.json' in open(d + '/extras.js').read() and '.slice(14)' in open(d + '/extras.js').read(), f'{d}/privacidade.html: a sincronização antiga também guarda uma cópia diária sem cifra (14, como no código) e a chave vai no código de configuração')
    ok(re.search(r'«Enviar sugestão»</b> abre a página pública', h) and 'github.com/lewaluigi/app-afonso/issues/' in open(d + '/extras.js').read(), f'{d}/privacidade.html: «Enviar sugestão» é público')
    ok(h.count('POR PREENCHER') >= 4 and 'Região onde o servidor está: <mark>POR PREENCHER</mark>' in sec('servidor'), f'{d}/privacidade.html: a região do servidor fica marcada para preencher')
    um = re.findall(r'[^.<>]*\bum a um\b[^.<>]*', h, re.I)
    ok(len(um) == 1 and 'esconde o registo e marca-o como apagado, mas o conteúdo só sai de vez dessa forma' in sec('apagar') and um[0].strip().startswith('Apagar um a um na app esconde'), f'{d}/privacidade.html: «um a um» só aparece para dizer que não tira o conteúdo de vez: ' + str(um))
    ok(re.search(r'fica também, <b>sem cifra</b>, uma cópia por dia', sec('github')) and not re.search(r'cifrad[ao][^.]*cópia por dia|cópia por dia[^.]*cifrad', sec('github')), f'{d}/privacidade.html: a cópia diária do GitHub é dita sem cifra')
    ok('<b>sem cifra</b>, o código secreto da família' in sec('telemovel') and 'A cópia automática do Android' in sec('apagar'), f'{d}/privacidade.html: o que pode ir na cópia automática do Android e como se apaga')
    ok(re.search(r'10 ligações mais recentes', sec('pediatra')) and re.search(r"\.slice\(0, 10\)\); return item;", open(d + '/extras.js').read()), f'{d}/privacidade.html: só as 10 ligações mais recentes se podem apagar antes do prazo (como no código)')
    # (terceira verificação independente) what the server sees, how strong the phrase protection is, and that removing the app is not everything
    ok('a ordem por que os registos chegaram' in sec('servidor') and re.search(r'bigserial|seq\b|order by', open('supabase/schema.sql').read(), re.I), f'{d}/privacidade.html: o servidor vê a ordem por que os registos chegaram')
    ok(re.search(r'Esta proteção vale o que vale a frase: uma frase curta ou fácil de adivinhar pode ser descoberta', h), f'{d}/privacidade.html: a cifra do acesso de recuperação depende da força da frase')
    rem = re.findall(r'[^.<>]*\bRemover a app\b[^.<>]*', h)
    ok(rem and all('mas não a cópia automática do Android' in x for x in rem), f'{d}/privacidade.html: cada frase sobre remover a app diz que a cópia automática do Android fica: {rem}')
    # (tester de mutações da 102) five false sentences that passed: each promise is tied to its section and, where there is one, to the code
    ok('Há duas exceções, explicadas abaixo: a recuperação com Google identifica a tua conta Google, e a sincronização antiga por repositório GitHub envia os registos sem cifra.' in h and 'Não há exceções' not in h, f'{d}/privacidade.html: o Resumo diz as duas exceções')
    ok('O telemóvel que fez as cópias guarda a chave e abre-as sem pedir a palavra-passe' in sec('copia'), f'{d}/privacidade.html: o telemóvel que fez as cópias abre-as sem palavra-passe')
    ok('o ficheiro mostra só a data da cópia e o número de registos' in sec('copia') and re.search(r'\bmade\b[^;]*\bn:', open(d + '/backup.js').read()), f'{d}/privacidade.html: o que o ficheiro da cópia mostra sem cifra')
    ok('regista o endereço IP e a hora dos pedidos que recebe' in sec('servidor') and 'não regista o endereço IP' not in h, f'{d}/privacidade.html: o servidor regista o IP e a hora')
    # what the mutations of 22/12 let through: each promise with its exact words
    ok('A app não envia as cópias para lado nenhum' in sec('copia') and not re.search(r'servidor', sec('copia')), f'{d}/privacidade.html: as cópias não vão para o servidor')
    ok('Fica na tua conta Google e pode voltar ao telemóvel se reinstalares a app.' in sec('telemovel'), f'{d}/privacidade.html: a cópia do Android pode voltar ao reinstalar')
    ok('um resumo (SHA-256) da chave que autoriza a escrita, que não permite descobrir a chave' in sec('servidor') and re.search(r"sha256", open('supabase/schema.sql').read(), re.I), f'{d}/privacidade.html: o servidor guarda só um resumo da chave de escrita (como no schema.sql)')
    ok('o nome, a fotografia do perfil e o identificador da conta Google' in sec('servidor'), f'{d}/privacidade.html: a conta Google traz também a fotografia do perfil')
    ok('Se usaste a recuperação com Google, o telemóvel guarda o endereço de email dessa conta, para o mostrar.' in sec('telemovel') and re.search(r"LS\.set\('gSaved', g?[tT]ok\.email", open(d + '/cloud.js').read()), f'{d}/privacidade.html: o email da conta Google fica no telemóvel')
    ok('Sem cifra, o servidor guarda apenas: ' in sec('servidor'), f'{d}/privacidade.html: diz que estes dados estão no servidor sem cifra')
    ok('A conta criada com o Google é a exceção: identifica-te' in h and 'não tem dados nenhuns' not in h, f'{d}/privacidade.html: os direitos sobre a conta Google')
    # (quarta verificação da 102) the texts of what was dictated: said, with the numbers of the code
    led, hip = open(d + '/ledger.js').read(), open(d + '/hipoteses.js').read()
    ok('as últimas 12 que foram ouvidas e até 50 em que corrigiste ou assinalaste alguma coisa' in sec('telemovel') and 'até 200 frases que confirmaste' in sec('telemovel') and "LS.set('nbLog', log.slice(-12)" in hip and "LS.set('lgMiss', L.slice(-50))" in led and 'LG_EX_MAX = 200' in led, f'{d}/privacidade.html: diz que o texto do que foi ditado fica no telemóvel, e quanto')
    # the buttons the page names exist in the app with those names
    app = open(d + '/cloud.js').read()
    ok(all(x in app for x in ['Apagar a família do servidor', 'Apagar a conta Google do servidor', 'Apagar o acesso com nome e frase', 'Apagar acessos de recuperação do servidor']), f'{d}: a app tem os botões de que a privacidade fala')
    # versão 103: the old GitHub sync cannot be connected any more, and the page says what moving does and does not do
    ok('já não pode ser ligada' in sec('github') and 'Passar para a família cifrada' in sec('github'), f'{d}/privacidade.html: a sincronização antiga já não pode ser ligada e há um botão para sair dela')
    ok(re.search(r'<b>não apaga</b> o repositório', sec('github')) and 'Delete this repository' in sec('apagar'), f'{d}/privacidade.html: passar para a família não apaga o repositório, e como o apagar')
    # versão 103: only on the phone unless the person turns something on; the internal copies, the deleted and Android's backup
    sv = open(d + '/salvar.js').read(); T = sec('telemovel')
    ok('De origem, nenhum registo sai do telemóvel' in h and 'A partir da versão 103 da app Android, a app diz ao Android para não incluir os dados dela na cópia automática' in T and 'Atualizar a app não apaga essa cópia' in T, f'{d}/privacidade.html: nada sai de origem; a cópia do Android está desligada, e a antiga não desaparece sozinha')
    ok(all('android:allowBackup="false"' in open(w).read() and 'ver-copia-android.sh' in open(w).read() for w in ['.github/workflows/apk-beta.yml', 'docs/live/apk.yml']), 'os dois workflows do APK desligam a cópia do Android e confirmam-no no APK final')
    k = re.search(r'SV_KEEP = \{ diaria: (\d+), atualizacao: (\d+), importar: (\d+)', sv)
    ok(k and f'uma por dia (as {k.group(1)} mais recentes)' in T and k.group(2) == k.group(3) and f'(as {k.group(2)} mais recentes de cada)' in T and 'até 180 dias' in T and re.search(r'\b180\b', sv) and 'Não têm cifra própria' in T, f'{d}/privacidade.html: as cópias internas, com os números do código, e que não têm cifra')
    ok('SV_TRASH = 30 * SV_DAY' in sv and 'O registo fica 30 dias em «Apagados recentemente»' in T and 'mas não do armazenamento' in T, f'{d}/privacidade.html: os apagados ficam 30 dias na lista e o conteúdo não sai')
    ok('fica 30 dias em «Recuperar dados»' in T and '«Apagar já»' in sec('apagar') and 'Apagar já' in sv, f'{d}/privacidade.html: a cópia do bebé removido e como a apagar já')
    ok('«Ficar só neste telemóvel»' in sec('github') and 'Ficar só neste telemóvel' in open(d + '/app.js').read() + sv, f'{d}/privacidade.html: a opção de ficar só no telemóvel existe com esse nome')
    js = open(d + '/app.js').read() + open(d + '/extras.js').read()
    ok(not re.search(r'sy-token|sy-repo|view-token|tryConnect|copycode|viewcode', js), f'{d}: a app já não tem o formulário nem as funções para ligar um repositório')
    ok('data-a="ghmove">Passar para a família cifrada' in js and 'ghmovego' in app, f'{d}: a app tem o botão de que a privacidade fala')
# the version the SQL answers is the one the app asks for
sv = re.search(r"schema_version\(\).*?'v',\s*(\d+)", open('supabase/schema.sql').read(), re.S); want = re.search(r'SCHEMA_WANT = (\d+)', open('web-beta/cloud.js').read())
ok(sv and want and sv.group(1) == want.group(1), f"supabase/schema.sql: a versão é a que a app pede ({sv and sv.group(1)} e {want and want.group(1)})")
print(f'Play Store: {n - fails}/{n}')
sys.exit(1 if fails else 0)
