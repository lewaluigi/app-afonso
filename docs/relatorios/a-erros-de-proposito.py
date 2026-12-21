#!/usr/bin/env python3
# Parte A (versão 102): erros introduzidos de propósito numa CÓPIA do repositório, um de cada vez, para ver se os
# testes os apanham. V1 a V5 e V8 são os erros da verificação independente da Parte 5 que os testes da 101 não
# apanhavam; N1 a N9 são novos; W1 a W13 vieram depois da primeira verificação independente da Parte A; X1 a X14 depois da segunda.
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
    sub(B, "  const c = bkBabyOf(recs.get('settings')), nm = x => x.toLowerCase().normalize('NFKC');", "  if (!f.id) return null;\n  const c = bkBabyOf(recs.get('settings')), nm = x => x.toLowerCase().normalize('NFKC');"); test = 'copia'
elif k == 'N5': # gaccount_del deletes the saved access but leaves the account (the email) on the server
    sub(Q, "  delete from auth.users where id = me;\n", ""); test = 'esquema'
elif k == 'N6': # anyone can call gaccount_del
    sub(Q, "revoke all on function public.gaccount_del() from public, anon;\ngrant execute on function public.gaccount_del() to authenticated;", "grant execute on function public.gaccount_del() to anon, authenticated;"); test = 'esquema'
elif k == 'N7': # the app says "Conta apagada" even when the server refused
    sub(C, "      return toast(e.code === 'PGRST202' || e.code === '42501' ? e.message : 'Não foi possível apagar: ' + (navigator.onLine ? 'tenta de novo' : 'sem rede'));\n    }", "    }"); test = 'servidor'
elif k == 'N8': # the name-and-phrase access is "deleted" without checking that it exists (a wrong pair looks deleted)
    sub(C, "if (!await cloudRpc('vault_get', { p_id: k.id })) return toast('Nome ou frase incorretos');\n", "await cloudRpc('vault_get', { p_id: k.id });\n"); test = 'servidor'
elif k == 'N9': # the privacy page promises again that removing the app deletes everything
    sub(P, '<b>Não apaga</b> o que está no servidor, os ficheiros das cópias de segurança nem as ligações para o pediatra já criadas: cada um apaga-se como se explica em «Como apagar».', 'Apaga também tudo o resto.')
# ---- W1 a W9: os erros da verificação independente da Parte A que os testes ainda não apanhavam; W10 a W13: as correções feitas depois dela
elif k == 'W1': # twins: the same birth date is enough to be "the same baby"
    sub(B, "  return f.name && c.name && f.dob && c.dob && f.dob === c.dob && nm(f.name) === nm(c.name) ? null : f;", "  return f.dob && c.dob && f.dob === c.dob ? null : f;"); test = 'copia'
elif k == 'W2': # a copy or file that does not say whose it is goes in without a warning
    sub(B, "  return f.name && c.name && f.dob && c.dob && f.dob === c.dob && nm(f.name) === nm(c.name) ? null : f;", "  return f.name && c.name && f.dob && c.dob && f.dob === c.dob && nm(f.name) === nm(c.name) ? null : f.name || f.dob ? f : null;"); test = 'copia'
elif k == 'W3': # a server failure (500) on gaccount_del is shown as "Conta apagada"
    sub(C, "      return toast(e.code === 'PGRST202' || e.code === '42501' ? e.message : 'Não foi possível apagar: ' + (navigator.onLine ? 'tenta de novo' : 'sem rede'));\n    }", "      if (e.code === 'PGRST202' || e.code === '42501') return toast(e.message);\n    }"); test = 'servidor'
elif k == 'W4': # gaccount_del without a fixed search_path
    sub(Q, "create or replace function public.gaccount_del() returns void\nlanguage plpgsql security definer set search_path = public, pg_temp as $$", "create or replace function public.gaccount_del() returns void\nlanguage plpgsql security definer as $$"); test = 'esquema'
elif k == 'W5': # the privacy page says the paediatrician link lasts 24 hours
    sub(P, "Ao fim de 7 dias o servidor deixa de entregar o resumo, e apaga-o da próxima vez que alguém criar ou abrir uma ligação.", "Ao fim de 24 horas o servidor apaga o resumo.")
elif k == 'W6': # the "Conta apagada" row is gone from lang.js
    sub('web-beta/lang.js', '["Conta apagada", "Account deleted", "Cuenta borrada", "Compte supprimé"],\n', ''); test = 'servidor'
elif k == 'W7': # the step that checks the bundle is switched off
    sub(G, "src = src[:i] + r'''      - name: Check the bundle\n", "src = src[:i] + r'''      - name: Check the bundle\n        if: false\n"); regen()
elif k == 'W8': # the success sheet names the saved account, not the one that was deleted
    sub(C, "const em = gTok.email, other = gOtherAcc(em);", "const em = LS.get('gSaved', '') || gTok.email, other = gOtherAcc(gTok.email);"); test = 'servidor'
elif k == 'W9': # a failed vault_del is ignored: "Acesso apagado" all the same
    sub(C, "await cloudRpc('vault_del', { p_id: k.id }); LS.set('recSaved', 0);", "cloudRpc('vault_del', { p_id: k.id }).catch(() => { }); LS.set('recSaved', 0);"); test = 'servidor'
elif k == 'W10': # "Importar JSON" mixes another baby's file without asking
    sub(B, "  const o = force === true ? null : bkOther({ recs: arr.filter(r => r && typeof r === 'object') });", "  const o = null;"); test = 'copia'
elif k == 'W11': # a forced restore replaces records this baby already has
    sub(B, "if (keepProfile && (r.id === 'settings' || recs.has(r.id))) { same++; continue; }", "if (keepProfile && r.id === 'settings') { same++; continue; }"); test = 'copia'
elif k == 'W12': # keep-7 removes any file with this baby's file name, whoever made it
    sub(B, "own = !!f && f.kdf.salt === k.salt;", "own = true;"); test = 'copia'
elif k == 'W13': # deleting another Google account makes the phone forget the one that holds this family's access
    sub(C, "if (!other) LS.set('gSaved', '');", "LS.set('gSaved', '');"); test = 'servidor'
# ---- X1 a X14: os 9 erros da segunda verificação independente que os testes não apanhavam (X1 a X9, os mesmos
# que o verificador fez, adaptados ao código de agora) e um por cada correção feita depois dela (X10 a X14)
elif k == 'X1': # a baby with a name and a birth date but no records counts as an empty profile
    sub(B, "if (b.name || b.dob || st.bw || st.bl || st.sex) return true;", "if (st.bw || st.bl || st.sex) return true;"); test = 'copia'
elif k == 'X2': # a baby with records but no saved settings counts as an empty profile
    sub(B, "  if (!bkHasData()) { if", "  if (!bkHasData() || !recs.get('settings')) { if"); test = 'copia'
elif k == 'X3': # the empty profile no longer takes the copy's baby id
    sub(B, "if (/^[0-9a-f]{16}$/.test(f.id)) LS.set('bkBaby', f.id); return null; }", "return null; }"); test = 'copia'
elif k == 'X4': # "the same baby" decided by the first two letters of the name
    sub(B, "nm(f.name) === nm(c.name) ? null : f;", "nm(f.name).slice(0, 2) === nm(c.name).slice(0, 2) ? null : f;"); test = 'copia'
elif k == 'X5': # Google accounts compared with their capitals
    sub(C, "return !!s && s.toLowerCase() !== String(em || '').toLowerCase(); };", "return !!s && s !== String(em || ''); };"); test = 'servidor'
elif k == 'X6': # the "not the saved account" warning left untranslated
    sub('web-beta/lang.js', '["Não é a conta onde este telemóvel guardou o acesso"', '["Não é a conta onde este telemovel guardou o acesso"'); test = 'servidor'
elif k == 'X7': # the delete sheet no longer says that signing in creates the account
    sub(C, '<p class="mute">Iniciar sessão cria a conta no servidor, se ainda não existir. Se desistires a meio, ela fica lá até a apagares aqui.</p>', ''); test = 'servidor'
elif k == 'X8': # the privacy page says again that records are deleted one by one in the app
    sub(P, "Apagar um a um na app esconde o registo e marca-o como apagado, mas o conteúdo só sai de vez dessa forma.", "Ou um a um, na app, em cada registo.")
elif k == 'X9': # the daily copy on GitHub said to be encrypted
    sub(P, "Nesse repositório fica também, <b>sem cifra</b>, uma cópia por dia", "Nesse repositório fica também, cifrada, uma cópia por dia")
elif k == 'X10': # deleting a name-and-phrase access forgets this family's access even when it was another family's
    sub(C, "if (mine) LS.set('recSaved', 0);", "LS.set('recSaved', 0);"); test = 'servidor'
elif k == 'X11': # joining a family asks only when there are timed records (a baby with a name and a date goes in silently)
    sub(C, "  if (!asViewer && !cloudJoin.ok && bkHasData()) {", "  if (!asViewer && !cloudJoin.ok && [...recs.values()].some(r => r.ts && !r.x)) {"); test = 'servidor'
elif k == 'X12': # keep-7 counts the files of another key: fewer than 7 own copies stay
    sub(B, "          if (seen[n] !== k.salt) continue; // never a file this key did not make", "          if (seen[n] !== k.salt) { kept++; continue; } // never a file this key did not make"); test = 'copia'
elif k == 'X13': # a record a person changed (u > 0, e.g. an appointment marked done) does not count as data
    sub(B, "if (r.id !== 'settings' && ((r.ts && !r.x) || r.u > 0)) return true;", "if (r.id !== 'settings' && r.ts && !r.x) return true;"); test = 'copia'
elif k == 'X14': # the read-only mode without the delete buttons
    sub('web-beta/extras.js', "${typeof cloudEraseHtml === 'function' ? cloudEraseHtml() : ''}</div>`;", "</div>`;"); test = 'servidor'
# ---- T1 a T17: os erros da terceira verificação independente (o mesmo script dela, adaptado ao código de agora);
# U1 a U6: um por cada correção feita depois dela
elif k == 'T1': # after one «Entrar mesmo assim», the warning never comes back
    sub(C, "const ok = cloudJoin.ok; cloudJoin.ok = false;", "const ok = cloudJoin.ok;"); test = 'servidor'
elif k == 'T2': # the warning no longer says this baby's birth date
    sub(C, "who = esc(cur.name || tr('Bebé')) + (cur.dob ? ' (' + esc(cur.dob) + ')' : '');", "who = esc(cur.name || tr('Bebé'));"); test = 'servidor'
elif k == 'T3': # the sex no longer counts as data
    sub(B, "if (b.name || b.dob || st.bw || st.bl || st.sex) return true;", "if (b.name || b.dob || st.bw || st.bl) return true;"); test = 'copia'
elif k == 'T4': # the birth length no longer counts
    sub(B, "if (b.name || b.dob || st.bw || st.bl || st.sex) return true;", "if (b.name || b.dob || st.bw || st.sex) return true;"); test = 'copia'
elif k == 'T5': # only changed appointments count (a milestone marked as reached does not)
    sub(B, "((r.ts && !r.x) || r.u > 0)", "((r.ts && !r.x) || (r.k === 'appt' && r.u > 0))"); test = 'copia'
elif k == 'T6': # an access that does not open counts as this family's
    sub(C, "const mine = !!(syncCfg && syncCfg.sec && sec === syncCfg.sec);", "const mine = !!(syncCfg && syncCfg.sec && (sec === null || sec === syncCfg.sec));"); test = 'servidor'
elif k == 'T7': # «Nada guardado» without the button to delete the account
    sub(C, '<button class="btn red wide" data-a="gdel">Apagar a conta Google do servidor</button>`);', '`);'); test = 'servidor'
elif k == 'T8': # the copy just made can be removed (own copies dated in the future)
    sub(B, "if (n === c.name || kept < BK_KEEP) { kept++; continue; }", "if (kept < BK_KEEP) { kept++; continue; }"); test = 'copia'
elif k == 'T9': # files that are not copies are read again at every copy
    sub(B, "if (!(n in seen)) {", "if (!seen[n]) {"); test = 'copia'
elif k == 'T10': # the list of whose files are whose is never kept
    sub(B, "LS.set('bkOwn', { pk: st.pk, n: keep });", "LS.set('bkOwn', {});"); test = 'copia'
elif k == 'T11': # the read-only mode without the delete buttons
    sub('web-beta/extras.js', "${typeof cloudEraseHtml === 'function' ? cloudEraseHtml() : ''}</div>`;", "</div>`;"); test = 'servidor'
elif k == 'T12': # the privacy page no longer says the server sees the order the records arrived in
    sub(P, ", a ordem por que os registos chegaram e quantos registos há", " e quantos registos há"); test = 'verificar'
elif k == 'T13': # nor that the phrase protection is only as strong as the phrase
    sub(P, " Esta proteção vale o que vale a frase: uma frase curta ou fácil de adivinhar pode ser descoberta por tentativas por quem tiver acesso ao servidor.", ""); test = 'verificar'
elif k == 'T14': # removing the app said to delete everything
    sub(P, "apaga o que está no telemóvel, mas não a cópia automática do Android, se existir.", "apaga tudo o que está no telemóvel."); test = 'verificar'
elif k == 'T15': # French back to «tu»
    sub('web-beta/lang.js', "Si vous ne comptez pas l'utiliser, vous pouvez le supprimer", "Si tu ne comptes pas l'utiliser, tu peux le supprimer"); test = 'servidor'
elif k == 'T16': # the new sentence of «Guardar acesso com Google» left untranslated
    sub('web-beta/lang.js', "[\"O início de sessão já criou a conta no servidor. Se desistires, podes apagá-la em Mais › Família e partilha.\",", "[\"O início de sessão já criou a conta no servidor. Se desistires, podes apagá-la em Mais › Família e partilha (x).\","); test = 'servidor'
elif k == 'T17': # Spanish back to «teléfono»
    sub('web-beta/lang.js', "\"Este móvil ya tiene datos de un bebé.\"", "\"Este teléfono ya tiene datos de un bebé.\""); test = 'servidor'
elif k == 'U1': # the QR or the link without the new warning
    sub(C, "warn = !view && bkHasData();", "warn = false;"); test = 'servidor'
elif k == 'U2': # recovering marks the access as saved before the person decides
    sub(C, "if (!await cloudJoin('AF2.' + sec, false, () => LS.set('recSaved', Date.now()))) toast('Nome ou frase incorretos'); }", "LS.set('recSaved', Date.now()); if (!await cloudJoin('AF2.' + sec)) toast('Nome ou frase incorretos'); }"); test = 'servidor'
elif k == 'U3': # the read-only mode shows the delete buttons but ignores the taps
    sub('web-beta/extras.js', "['gdel', 'gdelgo', 'gdelok', 'recdel', 'recdelok'].forEach(a => VIEW_OK.add(a));", ""); test = 'servidor'
elif k == 'U4': # a read that fails once marks the file as another key's for good
    sub(B, "s = f ? f.kdf.salt : ''; } catch (e) { continue; }", "s = f ? f.kdf.salt : ''; } catch (e) { }"); test = 'copia'
elif k == 'U5': # another folder picked: the memory of the old folder still counts
    sub(B, "seen = own && own.n && own.pk === st.pk ? own.n : {}", "seen = own && own.n ? own.n : {}"); test = 'copia'
elif k == 'U6': # medication set up by the person does not count as data
    sub(B, " if (Array.isArray(st.meds) && JSON.stringify(st.meds) !== JSON.stringify(DEF.meds)) return true;", ""); test = 'copia'
else: sys.exit('erro desconhecido')
print(f'erro {k}: aplicado · teste: {test}')
