# Erros de propósito da 104 (registos por texto e voz): um de cada vez, numa cópia limpa do último commit; o teste percebe (ou medicamentos, 'med') tem de falhar.
# python3 docs/relatorios/e-erros-assistente.py [E1 E2 …]   (na raiz do repositório, com tudo em commit)
import subprocess, tempfile, sys, os
L, C, V, N = [f'web-beta/{n}.js' for n in ['ledger', 'corrigir', 'vozfix', 'nlu']]
E = [
 ('E1 o dia volta a entrar no nome do medicamento', L, "!LG_WHENW[lgLc(L)].test(x.f) && !/^\\d/.test(x.f)", "!/^\\d/.test(x.f)", 'T-20'),
 ('E2 «para a febre» volta a ser outro registo e fica com a hora do medicamento', L, "s = lgMedWhy(s, L);", "", 'T-20'),
 ('E3 «menos um quarto» ignorado', L, "s = lgClockBack(s, lc);", "", 'T-16'),
 ('E4 a cabeça volta a ser febre ou altura', L, "if (!(v >= 25 && v <= 60)) return null;", "return null;", 'T-06'),
 ('E5 a água conta como leite', L, "const LG_WATER = { pt: /\\b(agua|", "const LG_WATER = { pt: /\\b(xpto|", 'T-23'),
 ('E6 o que preparei conta como bebido', L, "s = lgOnlyDrank(s, lc);", "", 'T-14'),
 ('E7 acordar não fecha o sono da mesma frase', L, "e - x.ts <= 16 * 3600e3 ? x : null;", "false ? x : null;", 'T-08'),
 ('E8 corrigir muda logo, sem o botão', C, "SC = { q, voice, H, i: 0, text: String(text) }; scSheet(); return true;", "SC = { q, voice, H, i: 0, text: String(text) }; scSheet(); if (H[0] && H[0].o) put(H[0].o); return true;", 'T-07'),
 ('E9 a hora corrigida cai no futuro ou no dia errado', C, "if (z.getTime() <= now + 60e3) c.push(z.getTime());", "c.push(z.getTime() + 864e5);", 'T-07'),
 ('E10 apagar sem confirmar', C, "if (q.del) return openSheet(", "if (q.del) { put({ ...h.r, x: 1 }); return; } if (false) openSheet(", 'T-55'),
 ('E11 corrigir a dose muda o nome', C, "while (W.length && !real(W[W.length - 1])) W.pop(); while (W.length && !real(W[0])) W.shift();", "", 'med'),
 ('E12 duas fraldas com duas horas viram uma', L, "s = lgManyTimes(s, L, lc);", "", 'T-22'),
 ('E13 a parte do dia fica sem perguntar a hora', L, "t.part ? { why: 'part', opts: t.part }", "false ? { why: 'part', opts: t.part }", 'T-60'),
 ('E14 um sinal de alarme passa por correção', C, "if (P && P.intent === 'alarm') return false;", "", 'T-07'),
 ('E15 sono de zero minutos guardado', L, "if (lgNoStart(o)) o =", "if (false) o =", 'T-19'),
 ('E17 um medicamento sem registo cai noutro ao corrigir', C, "M.length ? r => is(r, M) : null", "null", 'med'),
 ('E18 um medicamento sem registo cai noutro ao apagar', C, "if (M.length) R = R.filter(r => r.k === 'med' &&", "if (false) R = R.filter(r => r.k === 'med' &&", 'med'),
 ('E19 «had», «teve» sozinhos voltam a ser correção', C, "const said = strong || weak || !!old;", "const said = true;", 'med'),
 ('E20 a dúvida volta a ter «Corrigir» como botão principal', C, "${q.unsure ? `<button", "${false ? `<button", 'med'),
 ('E21 a hora dita ao apagar é ignorada', C, "R = R.filter(r => scIsAt(r, at));", "", 'med'),
 ('E22 a pergunta por um xarope vira pergunta por qualquer medicamento', N, "(part.length ? part : c.filter(w => NLU_MED_FORM.has(w)))", "(part)", 'med'),
 ('E23 «dois ml e meio» volta a ser 2 ml', V, "|| long(all, off) ? m : `${i}${sep}5 ${u}`; });", "|| long(all, off) ? m : m; });", 'med'),
 ('E24 ml de um medicamento desconhecido é biberão', L, "|| !!medHit || !!doseOf", "|| !!medHit", 'med'),
 ('E25 a dose em mg perde-se', L, "if (mg && !dm && !sp)", "if (false)", 'med'),
 ('E26 «não dei» fica como toma', L, "else if (isMed && /(?:^| )(?:nao", "else if (false && /(?:^| )(?:nao", 'med'),
 ('E27 o nome fica «Paracetamol para»', C, "while (W.length && !real(W[W.length - 1])) W.pop();", "", 'med'),
 ('E28 dois medicamentos na mesma frase lidos como um', L, "s = lgTwoMeds(s, L, lc);", "", 'med'),
 ('E29 o mesmo medicamento a duas horas só dá uma toma', L, "s = lgMedTimes(s, L, lc);", "", 'med'),
 ('E30 na confirmação, o nome dito não escolhe o medicamento', C, "if (mine.length) ofNamed = mine; else if", "if (false) ofNamed = mine; else if", 'med'),
 ('E31 «é 5 e não 50» sem a unidade da dose', C, "return x && n(o) === n(r.dose) && n(x) !== n(o) ? [x, o] : null;", "return null;", 'med'),
 ('E16 «rabinho» volta a ser banho', V, "medico medica rabinho rabinhos", "medico medica", 'T-18'),
]
root = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip(); so = sys.argv[1:]; mau = 0
for nome, f, a, b, t in E:
    k = nome.split()[0]
    if so and k not in so: continue
    d = tempfile.mkdtemp(prefix='erro-'); subprocess.run(f'git -C "{root}" archive HEAD web-beta tests/assistente | tar -x -C "{d}"', shell=True, check=True)
    p = os.path.join(d, f); s = open(p, encoding='utf8').read()
    if s.count(a) != 1: print(f'?? {nome}: o texto a trocar aparece {s.count(a)} vezes'); mau += 1; continue
    open(p, 'w', encoding='utf8').write(s.replace(a, b)); r = subprocess.run((['node', 'tests/assistente/medicamentos.test.js'] if t == 'med' else ['node', 'tests/assistente/percebe.test.js', '--so', t]), cwd=d, capture_output=True, text=True, timeout=280)
    l = [x.strip() for x in r.stdout.split('\n') if '✗' in x]; apanhado = r.returncode != 0 and l and not any('Cannot find module' in x for x in [r.stderr])
    print(f"{'APANHADO' if apanhado else 'PASSOU'}  {nome} ({t}): {len(l)} falhas. {l[0][:150] if l else r.stderr[:150]}", flush=True); mau += not apanhado; subprocess.run(['rm', '-rf', d])
print('Todos apanhados' if not mau else f'{mau} por apanhar'); sys.exit(1 if mau else 0)
