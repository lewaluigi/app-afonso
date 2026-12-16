#!/usr/bin/env python3
# Parte A (versão 102): erros introduzidos de propósito numa CÓPIA do repositório, um de cada vez, para ver se os
# testes os apanham. V1 a V5 e V8 são os erros da verificação independente da Parte 5 que os testes da 101 não
# apanhavam; N1 a N9 são novos.
# Uso: python3 a-erros-de-proposito.py <erro> <pasta da cópia>     (diz no fim que teste correr)
import re, shutil, subprocess, sys
k, root = sys.argv[1], sys.argv[2]
def sub(f, old, new, n=1):
    p = root + '/' + f; s = open(p).read()
    if s.count(old) != n: sys.exit(f'erro {k}: texto não encontrado em {f} ({s.count(old)})')
    open(p, 'w').write(s.replace(old, new))
def regen(): subprocess.run([sys.executable, 'tools/gerar-aab.py'], cwd=root, check=True, capture_output=True)
G = 'tools/gerar-aab.py'; B = 'web-beta/backup.js'; C = 'web-beta/cloud.js'; Q = 'supabase/schema.sql'; P = 'web-beta/privacidade.html'
test = 'verificar'
if k == 'V1':   # the bundle is no longer checked for the two self-update permissions
    sub(G, '''          for p in REQUEST_INSTALL_PACKAGES UPDATE_PACKAGES_WITHOUT_USER_ACTION; do ! grep -q "$p" "$M" || { echo "::error::$p must not be in the Play bundle"; exit 1; }; done\n''', ''); regen()
elif k == 'V2': # the AAB raises the minSdk to 26
    sub(G, '''sed -i -E "s/compileSdkVersion = [0-9]+/compileSdkVersion = $T/; s/targetSdkVersion = [0-9]+/targetSdkVersion = $T/" shell/android/variables.gradle''', '''sed -i -E "s/compileSdkVersion = [0-9]+/compileSdkVersion = $T/; s/targetSdkVersion = [0-9]+/targetSdkVersion = $T/; s/minSdkVersion = [0-9]+/minSdkVersion = 26/" shell/android/variables.gradle'''); regen()
elif k == 'V3': # the French texts are the pt-PT ones (copy and paste), PLAY_STORE.md regenerated
    p = root + '/tools/textos-play.py'; s = open(p).read(); old = subprocess.run([sys.executable, p, '--md'], capture_output=True, text=True).stdout.strip()
    a = s.index("'pt-PT': ("); b = s.index("'pt-BR': ("); c = s.index("'fr': ("); d = s.index("\nNOMES = ")
    s = s[:c] + "'fr': (" + s[a + len("'pt-PT': ("):b].rstrip().rstrip(',') + "\n}" + s[d:]; open(p, 'w').write(s)
    new = subprocess.run([sys.executable, p, '--md'], capture_output=True, text=True).stdout.strip()
    if not new: sys.exit('erro V3: textos-play.py deixou de correr')
    q = root + '/docs/PLAY_STORE.md'; t = open(q).read(); open(q, 'w').write(t.replace(old, new))
elif k == 'V4': # the French screenshot replaced by the English one
    shutil.copy(root + '/docs/play/capturas/en/1-hoje.png', root + '/docs/play/capturas/fr/1-hoje.png')
elif k == 'V5': # the privacy page no longer says that, with Google, the server keeps the email
    sub(P, ' Essa conta <b>identifica-te</b>: o servidor guarda o endereço de email e, normalmente, também o nome, a fotografia do perfil e o identificador da conta Google, que a Google entrega no início de sessão, além das datas de início de sessão.', '')
elif k == 'V8': # schema.sql without "on delete cascade" on rec.fam
    sub(Q, 'references public.fam(id) on delete cascade', 'references public.fam(id)'); test = 'esquema'
elif k == 'N1': # a copy of another baby is merged in silence
    sub(B, "  const o = force === true ? null : bkOther(b);", "  const o = null;"); test = 'copia'
elif k == 'N2': # confirming replaces this baby's name and birth date with the other's
    sub(B, "const m = bkMerge(b.recs, force === true);", "const m = bkMerge(b.recs, false);"); test = 'copia'
elif k == 'N3': # removing a baby leaves the key of its copies behind
    sub('web-beta/extras.js', "bkKeyDrop(pre + 'key');", ""); test = 'copia'
elif k == 'N4': # only the baby id counts: an old copy (no id inside) of another baby goes in without a warning
    sub(B, "  if (f.dob && c.dob) return", "  if (!f.id) return null;\n  if (f.dob && c.dob) return"); test = 'copia'
elif k == 'N5': # gaccount_del deletes the saved access but leaves the account (the email) on the server
    sub(Q, "  delete from auth.users where id = me;\n", ""); test = 'esquema'
elif k == 'N6': # anyone can call gaccount_del
    sub(Q, "revoke all on function public.gaccount_del() from public, anon;\ngrant execute on function public.gaccount_del() to authenticated;", "grant execute on function public.gaccount_del() to anon, authenticated;"); test = 'esquema'
elif k == 'N7': # the app says "Conta apagada" even when the server refused
    sub(C, "    catch (e) { return toast(e.code === 'PGRST202' || e.code === '42501' ? e.message : 'Não foi possível apagar: ' + (navigator.onLine ? 'tenta de novo' : 'sem rede')); }\n    const em = gTok.email;", "    catch (e) { }\n    const em = gTok.email;"); test = 'servidor'
elif k == 'N8': # the name-and-phrase access is "deleted" without checking that it exists (a wrong pair looks deleted)
    sub(C, "if (!await cloudRpc('vault_get', { p_id: k.id })) return toast('Nome ou frase incorretos');\n", "await cloudRpc('vault_get', { p_id: k.id });\n"); test = 'servidor'
elif k == 'N9': # the privacy page promises again that removing the app deletes everything
    sub(P, '<b>Não apaga</b> o que está no servidor, os ficheiros das cópias de segurança nem as ligações para o pediatra já criadas: cada um apaga-se como se explica em «Como apagar».', 'Apaga também tudo o resto.')
else: sys.exit('erro desconhecido')
print(f'erro {k}: aplicado · teste: {test}')
