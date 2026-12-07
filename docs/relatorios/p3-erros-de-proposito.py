#!/usr/bin/env python3
# Parte 3: erros introduzidos de propósito numa cópia da app, para ver se tests/assistente/copia.test.js os apanha.
# Uso: python3 p3-erros-de-proposito.py <número do erro> <pasta da cópia, com web-beta/>
import sys
k, d = int(sys.argv[1]), sys.argv[2]
p = d + '/web-beta/backup.js'
s = open(p).read()
def sub(old, new):
    global s
    if s.count(old) != 1: sys.exit(f'erro {k}: texto não encontrado')
    s = s.replace(old, new)
if k == 1:  # ao guardar só 7, apaga as mais recentes em vez das mais antigas
    sub("for (const n of mine.slice(0, Math.max(0, mine.length - BK_KEEP)))", "for (const n of mine.slice(BK_KEEP))")
elif k == 2:  # repor uma cópia passa por cima de registos mudados depois dela (fica a versão mais antiga)
    sub("if (l && (l.u || 0) >= (r.u || 0)) { same++; continue; }", "")
elif k == 3:  # repor duplica: um registo que já existe entra outra vez com outro id
    sub("recs.set(r.id, r); touched.add(bucketOf(r)); l ? upd++ : add++;", "if (l) r.id = newId(); recs.set(r.id, r); touched.add(bucketOf(r)); l ? upd++ : add++;")
elif k == 4:  # a palavra-passe errada aparece como ficheiro danificado
    sub("try { if (await bkOpen(key, f.chk) !== BK_CHECK) return 'wrong'; } catch (e) { return 'wrong'; }", "try { if (await bkOpen(key, f.chk) !== BK_CHECK) return 'wrong'; } catch (e) { return 'damaged'; }")
elif k == 5:  # a cópia diária só ao fim de 2 dias
    sub("Date.now() - st.at >= BK_DAY ||", "Date.now() - st.at >= 2 * BK_DAY ||")
elif k == 6:  # a palavra-passe fica guardada no telemóvel
    sub("bkSet({ mode, folder, at: 0, err: '', errAt: 0 });", "bkSet({ mode, folder, at: 0, err: '', errAt: 0, p: p1 });")
elif k == 7:  # a falha por falta de acesso à pasta é engolida, sem aviso
    sub("catch (e) { bkSet({ err: bkErr(e).slice(0, 60), errAt: Date.now() }); return { ok: false, err: bkErr(e) }; }", "catch (e) { return { ok: false, err: bkErr(e) }; }")
elif k == 8:  # no browser, o lembrete aparece sempre, mesmo depois de carregar no ×
    sub("if (st.mode === 'download' && st.nag && Date.now() - st.nag < 7 * BK_DAY) return '';", "")
elif k == 9:  # sem a chave, a cópia falha em silêncio
    sub("if (!k) { if (bkState().mode) bkSet({ err: 'no-key', errAt: Date.now() }); return { ok: false, err: 'no-key' }; }", "if (!k) return { ok: false, err: 'no-key' };")
else:
    sys.exit('erro desconhecido')
open(p, 'w').write(s)
print(f'erro {k}: aplicado')
