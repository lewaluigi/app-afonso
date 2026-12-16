#!/usr/bin/env python3
# Parte B (versão 103): erros introduzidos de propósito numa CÓPIA do repositório, um de cada vez, para ver se
# tests/assistente/migrar.test.js (e tests/play/verificar.py) os apanham.
# Uso: python3 b-erros-de-proposito.py <erro> <pasta da cópia>     (diz no fim que teste correr)
import sys
k, root = sys.argv[1], sys.argv[2]
def sub(f, old, new, n=1):
    p = root + '/' + f; s = open(p).read()
    if s.count(old) != n: sys.exit(f'erro {k}: texto não encontrado em {f} ({s.count(old)})')
    open(p, 'w').write(s.replace(old, new))
A = 'web-beta/app.js'; C = 'web-beta/cloud.js'; P = 'web-beta/privacidade.html'
test = 'migrar'
if k == 'B1':   # the repository is not read one last time: what only the other phone had sent is lost
    sub(C, "    if (!localOnly) { say('A ler o repositório do GitHub…');", "    if (false) { say('A ler o repositório do GitHub…');")
elif k == 'B2': # the check against the server is skipped: GitHub is disconnected even with records missing
    sub(C, "    if (got.size !== want.size || good !== want.size) throw", "    if (false) throw")
elif k == 'B3': # a failure half way disconnects GitHub all the same (the phone is left with no sync at all)
    sub(C, "    cKeyFor = ''; free(); return ghMoveSheet('fail',", "    cKeyFor = ''; free(); ghLeave(); syncCfg = null; LS.set('sync', null); return ghMoveSheet('fail',")
elif k == 'B4': # the warning that the records go without encryption is gone from Hoje
    sub(A, "  if (syncCfg && !syncCfg.cloud) a.push({ id: 'ghplain',", "  if (false) a.push({ id: 'ghplain',")
elif k == 'B5': # what was sent is not written down: the first sync sends every record again
    sub(C, "  for (const b in by) LS.set('cs:' + b, by[b]);\n", "")
elif k == 'B6': # the family left half way on the server is not deleted when the move fails
    sub(C, "    if (made) try { await cloudRpc('fam_delete', { p_fam: cfg.fam, p_wkey: cfg.wk }); } catch (e2) { }", "")
elif k == 'B7': # an old GitHub code connects a phone again
    sub(A, "if (await cloudJoin(cv)) return; toast(/^A[FV]1\\./.test(cv) ? GH_GONE : 'Esse código não é válido');", "if (await cloudJoin(cv)) return; if (/^AF1\\./.test(cv)) { try { const c = JSON.parse(atob(cv.slice(4))); syncCfg = c; LS.set('sync', c); render(true); return toast('Ligado'); } catch (e) { } } toast('Esse código não é válido');")
elif k == 'B8': # the GitHub token stays on the phone after the move
    sub(C, "  ghLeave(); cloudAttach(cfg);\n  const by", "  const tk = syncCfg.token; ghLeave(); cloudAttach(cfg); LS.set('ghToken', tk);\n  const by")
elif k == 'B9': # the privacy page says again that anyone can connect the old sync
    sub(P, "Esta sincronização já não pode ser ligada.", "Podes ligar esta sincronização em Mais."); test = 'verificar'
else: sys.exit('erro desconhecido')
print(f'erro {k}: aplicado · teste: {test}')
