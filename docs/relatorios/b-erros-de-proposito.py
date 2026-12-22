#!/usr/bin/env python3
# Tarefa B (versão 103): cada linha é um erro posto de propósito numa cópia. O teste tem de falhar.
# Uso, na raiz do repositório: python3 docs/relatorios/b-erros-de-proposito.py [B1,B2,...]
import os, shutil, subprocess, sys, tempfile, time
from concurrent.futures import ThreadPoolExecutor
A = 'web-beta/app.js'; C = 'web-beta/cloud.js'; P = 'web-beta/privacidade.html'
def T(f, x): return ['node', 'tests/assistente/passagem/' + f + '.js'] + ([x] if x else [])
def T2(f, x): return ['node', 'tests/assistente/passagem2/' + f + '.js'] + ([x] if x else [])
MIG = ['migrar']
M = [
 ('B1 o repositório não é lido uma última vez', C, "    if (!localOnly) { say(", "    if (false) { say(", MIG),
 ('B2 a confirmação no servidor é saltada', C, "    if (got.size !== want.size || good !== want.size) throw", "    if (false) throw", MIG),
 ('B3 uma falha a meio desliga na mesma o GitHub', C, "    cKeyFor = ''; free(); if (syncCfg !== from)", "    cKeyFor = ''; free(); ghLeave(); syncCfg = null; LS.set('sync', null); if (false)", MIG),
 ('B4 o aviso «sem cifra» desaparece de Hoje', A, "  if (syncCfg && !syncCfg.cloud) a.push({ id: 'ghplain',", "  if (false) a.push({ id: 'ghplain',", MIG),
 ('B5 o que já foi enviado não fica anotado', C, "  for (const b in by) LS.set('cs:' + b, by[b]);\n", "", MIG),
 ('B6 a família a meio não é apagada', C, "    if (made) await ghTryDrop();", "    if (false) await ghTryDrop();", MIG),
 ('B7 um código antigo volta a ligar o GitHub', A, "toast(/^A[FV]1\\./.test(cv) ? GH_GONE : 'Esse código não é válido');", "if (/^AF1\\./.test(cv)) { try { const c = JSON.parse(atob(cv.slice(4))); syncCfg = c; LS.set('sync', c); render(true); return; } catch (e) { } } toast('Esse código não é válido');", MIG),
 ('B8 o token fica no telemóvel', C, "    if (!cloudAttach(cfg)) throw new Error('Armazenamento cheio: exporta os dados');", "    LS.set('ghToken', from.token); if (!cloudAttach(cfg)) throw new Error('Armazenamento cheio: exporta os dados');", MIG),
 ('B9 a página de privacidade diz que ainda se pode ligar', P, "Esta sincronização já não pode ser ligada.", "Podes ligar esta sincronização em Mais.", ['play']),
 ('B10 telemóvel cheio: a família não fica anotada e a app segue', C, "  if (!LS.set('sync', cfg)) return false;\n", "  LS.set('sync', cfg);\n", T('06-telemovel', 'cheio')),
 ('B11 o perfil do segundo telemóvel perde sempre', C, "try { same = await famHasMine(cfg); }", "try { same = false; }", T('04-dois-telemoveis', 'perfil')),
 ('B12 o perfil deste telemóvel ganha mesmo a uma família de outro bebé', C, "  if (rows.length < 500) return false;\n  }\n  return false;", "  if (rows.length < 500) return true;\n  }\n  return true;", T('04-dois-telemoveis', 'outrobebe')),
 ('B13 entrar por convite engole o erro do GitHub', C, "catch (e) { cloudJoin.code = code; cloudJoin.then = onJoin || null; ghMoveSheet('joingh', ghErr(e)); return true; }", "catch (e) { }", T('04-dois-telemoveis', 'githubembaixo')),
 ('B14 um ficheiro danificado deixa os outros por ler', C, "if (e instanceof SyntaxError) bad.push(fl.name); else", "if (e instanceof SyntaxError) { bad.push(fl.name); break; } else", T('08-visita-e-ficheiro-bom', '')),
 ('B15 uma resposta atrasada do GitHub apaga o que está por enviar', A, " if (syncSt.run !== run) return; // meanwhile this phone left GitHub", " // meanwhile", T('05-durante', 'lento')),
 ('B16 «Desligar» a meio não conta', C, "    if (syncCfg !== from) throw new Error('desligado a meio');\n", "", T('05-durante', 'desligar')),
 ('B17 a segunda família a meio tapa a primeira', C, "[...ghTries(), { fam: cfg.fam, wk: cfg.wk }]", "[{ fam: cfg.fam, wk: cfg.wk }]", T('06-telemovel', 'orfa')),
 ('B18 registo grande demais sai sem aviso', C, "if (big.length && !skipBig)", "if (false)", T('06-telemovel', 'grande')),
 ('B19 um repositório sem acesso conta como vazio', C, "else if (r.status === 404) await ghSeen(); else throw", "else if (r.status !== 404) throw", T2('04-casos', 'token404')),
 ('B20 a app manda apagar um repositório que não leu', C, "  if (LS.get('ghUnread', false)) return", "  if (false) return", T2('06-mais', 'semLerApagar')),
 ('B21 as vacinas de origem contam como o mesmo bebé', C, " && !/^[am]-/.test(row.id)", "", T2('06-mais', 'outroBebe')),
 ('B22 o segundo telemóvel não é avisado de que o outro já passou', C, "if (m) return m.id === id ? '' : { at: +m.at || 0 };", "if (m) return '';", T2('09-outro-ja-passou', '')),
 ('B23 os dois ao mesmo tempo fazem duas famílias', C, "return m && m.id !== id ? { at: +m.at || 0 } : '';", "return '';", T2('09-outro-ja-passou', '')),
 ('B24 a nota fica no repositório quando a passagem falha', C, "    if (syncCfg === from) await ghUnclaim();\n", "", T2('09-outro-ja-passou', '')),
]
ids = sys.argv[1].split(',') if len(sys.argv) > 1 else None
files = subprocess.run("git ls-files -co --exclude-standard | grep -v '^web/'", shell=True, capture_output=True, text=True).stdout.split('\n')
def one(j):
    i, (id, f, a, b, t) = j; d = tempfile.mkdtemp(); w = d + '/w'; srv = None
    try:
        for x in files:
            if x and os.path.isfile(x): os.makedirs(os.path.dirname(w + '/' + x) or w, exist_ok=True); shutil.copy(x, w + '/' + x)
        s = open(w + '/' + f).read()
        if s.count(a) < 1: return id, 'NÃO APLICADO', a[:80]
        open(w + '/' + f, 'w').write(s.replace(a, b)); cmd = t
        if t == ['play']: cmd = ['python3', 'tests/play/verificar.py']
        if t == MIG: port = str(8840 + i); srv = subprocess.Popen(['python3', '-m', 'http.server', port], cwd=w + '/web-beta', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); cmd = ['node', 'tests/assistente/migrar.test.js', f'http://127.0.0.1:{port}/']
        r = subprocess.run(cmd, cwd=w, capture_output=True, text=True, timeout=900)
        bad = [x.strip() for x in (r.stdout + r.stderr).splitlines() if '✗' in x or x.startswith('FALHA')]
        return id, 'apanhado' if bad and r.returncode else 'PASSOU', (bad or [''])[0][:170]
    finally:
        if srv: srv.terminate()
        shutil.rmtree(d, ignore_errors=True)
with ThreadPoolExecutor(3) as x: out = list(x.map(one, [(i, m) for i, m in enumerate(M) if not ids or m[0].split()[0] in ids]))
for o in out: print('| %s | %s | %s |' % (o[0], o[1], o[2].replace('|', '/')), flush=True)
n = sum(o[1] == 'apanhado' for o in out); print(f'\n{n}/{len(out)} apanhados'); sys.exit(0 if n == len(out) else 1)
