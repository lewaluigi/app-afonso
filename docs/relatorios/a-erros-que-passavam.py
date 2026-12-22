#!/usr/bin/env python3
"""Repõe, um de cada vez, os erros que o tester de mutações da 102 fez passar (a-mutacoes-novo.md) e corre os
ensaios novos. Trabalha numa cópia em pasta temporária: o repositório nunca é alterado.
Uso: python3 docs/relatorios/a-erros-que-passavam.py [ids separados por vírgulas]"""
import os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
B, C, E, A, L, V, I, G, P = ['web-beta/' + x for x in ['backup.js', 'cloud.js', 'extras.js', 'app.js', 'ledger.js', 'vozfix.js', 'i18n.js', 'lang.js', 'privacidade.html']]
M = [
 ('B5', B, "t.onerror = t.onabort = () => ok(false); }); } catch (e) { return !window", "t.onerror = () => ok(false); }); } catch (e) { return !window", 'chaveAvisa'),
 ('B6', B, "cache = {}; touched.forEach(b => persist(b)); hold(false); return { add: 0", "cache = {}; hold(false); return { add: 0", 'cheioAMeio'),
 ('B7', B, "if (m.full && sameBaby === true && id) LS.set('bkSame'", "if (0) LS.set('bkSame'", 'cheioMesmo'),
 ('B9', B, "n[k] = r[k]; recs.set(r.id, n);", "n[k] = r[k]; n.u = l.u; recs.set(r.id, n);", 'perfilCompletado'),
 ('B11', B, "was.has(r.id) || was.set(r.id, l); if (l) touched.add(bucketOf(l)); recs.set(r.id, r);", "was.has(r.id) || was.set(r.id, l); recs.set(r.id, r);", 'mudaDeMes'),
 ('C1', C, "if (id && id !== k.id && ", "if (id && ", 'guardarIgual'),
 ('C2', C, "stay(await cloudRpc('rec_push', {", "(await cloudRpc('rec_push', {", 'trocaNoEnvio'),
 ('C3', C, "const rows = stay(await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since }));", "const rows = await cloudRpc('rec_pull', { p_fam: cfg.fam, p_since: since });", 'trocaNaLeitura'),
 ('C4', C, "LS.set('csince', 0); LS.set('cfull', 0);", "LS.set('csince', 0);", 'porReceber'),
 ('C7', C, "gUnmark(gTok.email, syncCfg.sec); render", "gUnmark(gTok.email); render", 'mesmaFamilia'),
 ('C8', C, "viewer: true, ", "", 'soVer'),
 ('C11', C, "/^rec_/.test(fn) ? 60e3 : 15e3", "15e3", 'prazos'),
 ('C12', C, "if (e.status === 401 && e.code !== '42501') {", "if (e.status === 401) {", 'recusado401'),
 ('C13', C, "if (LS.get('pjoin', '') && !syncCfg) { document.body.classList.remove('open'); pjTry(); }", "if (LS.get('pjoin', '') && !syncCfg) { pjTry(); }", 'soVer'),
 ('C14', C, "let stays = !!had && !was;", "let stays = false;", 'acessoAntigo'),
 ('C16', C, "persist(b); LS.set('cs:' + b, {}); }", "persist(b); }", 'semEspacoMarcas'),
 ('C18', C, "try { return await f.apply(this, a); } finally { on = false; }", "const r = await f.apply(this, a); on = false; return r;", 'botaoMorto'),
 ('E2', E, " && !bkDropGet().includes(LS_BASE + x + ':key')", "", 'numeroPorApagar'),
 ('E6', C, "if (DEMO && fn !== 'schema_version') throw", "if (0) throw", 'demonstracao'),
 ('A2', A, "if (ok) onDisk.set(b, rawOf(b));", "", 'cheioAMeio,corrida'),
 ('A4', A, "dirty.set(b, (dirty.get(b) || 0) + 1); LS.set('dirty', [...dirty.keys()]);", "", 'enviarDaOutra'),
 ('A7', A, "if (!persist(b)) throw new Error(", "persist(b); if (0) throw new Error(", 'githubCheio'),
 ('A8', A, "LS.set('csince', 0); LS.set('famWas', syncCfg.fam); }", "LS.set('csince', 0); }", 'voltarDa101'),
 ('A9', A, "if (came) { scheduleNativeSoon(); render(); }", "if (came) { scheduleNativeSoon(); }", 'ecra'),
 ('A10', A, "e.key === LS.pre + 'buckets' && e.newValue === null", "e.key.endsWith('buckets') && e.newValue === null", 'outroBebe'),
 ('A11 (novo)', A, "lost = now != null && now !== e.newValue && diskIn(b, e.newValue);", "lost = false;", 'corrida'),
 ('A12 (novo)', A, "lost = now != null && now !== e.newValue", "lost = now !== e.newValue", 'corrida'),
 ('A13 (novo)', A, "if (held() || Date.now() - heldBy < 15e3) return;", "if (held()) return;", 'desfeito'),
 ('L1', L, "const medHit = meds.find(x => n.includes(lgNorm(x.name))) || meds.find(x => !vitL(n) || !vitL(lgNorm(x.name)) || vitL(n) === vitL(lgNorm(x.name)));", "const medHit = meds[0];", 'voz'),
 ('L2', L, "meds.find(x => n.includes(lgNorm(x.name))) || ", "", 'voz'),
 ('L3', L, "(vit ? vit[1] : nm || raw)", "(nm || raw)", 'voz'),
 ('V2', V, "if (ends(i) && one(i) && ", "if (false && ", 'voz'),
 ('V5', V, "if (/^[2-9]0$/.test(T[i].f) && ", "if (false && ", 'voz'),
 ('V6 (novo)', V, "if (L === 'es') for (let i = 0; i + 3", "if (false) for (let i = 0; i + 3", 'sesta'),
 ('I1', I, "apaga\\b(?!-se)", "apaga\\b", 'linguas'),
 ('I2', I, "(?<!(?:não|que|se|", "(?<!(?:não|se|", 'linguas'),
 ('G1', G, "This family's access is saved in {a}. If you go on, the account {b}", "This family's access is saved in {b}. If you go on, the account {a}", 'linguas'),
 ('G2', G, '"Restore anyway"', '"Do not restore"', 'linguas'),
 ('P2', P, "A app não envia as cópias para lado nenhum;", "As cópias ficam guardadas também no servidor;", 'play'),
 ('P3', P, " e pode voltar ao telemóvel se reinstalares a app", "", 'play'),
 ('P4', P, "um resumo (SHA-256) da chave que autoriza a escrita, que não permite descobrir a chave", "a chave que autoriza a escrita", 'play'),
 ('P5', P, "a fotografia do perfil e ", "e ", 'play'),
 ('P6', P, " Se usaste a recuperação com Google, o telemóvel guarda o endereço de email dessa conta, para o mostrar.", "", 'play'),
 ('P7', P, "Sem cifra, o servidor guarda apenas", "O servidor guarda apenas", 'play'),
]
ids = sys.argv[1].split(',') if len(sys.argv) > 1 else None
def one(m):
    id, f, a, b, t = m; d = tempfile.mkdtemp(prefix='erro-'); w = d + '/r'
    try:
        shutil.copytree(R, w, ignore=shutil.ignore_patterns('.git', 'node_modules', 'relatorios', 'web' if t != 'play' else 'nada'))
        s = open(w + '/' + f).read()
        if s.count(a) < 1: return id, 'NÃO APLICADO', a[:80]
        open(w + '/' + f, 'w').write(s.replace(a, b))
        r = subprocess.run(['python3', 'tests/play/verificar.py'] if t == 'play' else ['node', 'tests/assistente/mutacoes.test.js', t], cwd=w, capture_output=True, text=True, timeout=300)
        bad = [x.strip() for x in (r.stdout + r.stderr).splitlines() if '✗' in x]
        return id, 'apanhado' if bad and r.returncode else 'PASSOU', (bad or [''])[0][:170]
    finally: shutil.rmtree(d, ignore_errors=True)
with ThreadPoolExecutor(3) as x: out = list(x.map(one, [m for m in M if not ids or m[0].split()[0] in ids]))
for o in out: print('| %s | %s | %s |' % (o[0], o[1], o[2].replace('|', '/')))
n = sum(o[1] == 'apanhado' for o in out); print(f'\n{n}/{len(out)} apanhados'); sys.exit(0 if n == len(out) else 1)
