# Erros de propósito da 103 (dados seguros): cada um numa cópia limpa do último commit; o teste indicado tem de falhar.
# python3 docs/relatorios/d-erros-103.py [D1 D2 …]   (na raiz do repositório, com tudo em commit)
import subprocess, tempfile, sys, os, concurrent.futures as cf
S, A, B, C, X = [f'web-beta/{n}.js' for n in ['salvar', 'app', 'backup', 'cloud', 'extras']]
T = lambda c: 'node tests/assistente/salvar.test.js ' + c
Q = lambda c: 'node tests/assistente/soaqui.test.js ' + c
R = lambda c: 'node tests/assistente/salvar2/perdas.js ' + c
J = lambda c: 'node tests/assistente/salvar2/juntar.js ' + c
V = lambda c: f'node tests/assistente/salvar2/{c}.js'
P, W, K = 'tests/play/verificar.py', '.github/workflows/apk-beta.yml', 'python3 tests/play/verificar.py'
E = [
 ('D1 o editor apaga ao primeiro toque', A, 'data-a="delask">Apagar', 'data-a="del">Apagar', T('apagar')),
 ('D2 deslizar apaga sem perguntar', A, "      openSheet(`<h3>Apagar este registo?</h3>", "      return A.delgo({ v: r.id }); openSheet(`<h3>Apagar este registo?</h3>", T('apagar')),
 ('D3 a lista dos apagados mostra mais de 30 dias', S, "SV_TRASH = 30 * SV_DAY", "SV_TRASH = 45 * SV_DAY", T('apagar')),
 ('D4 um estado vazio faz cópia', S, "if (!svWorth(l)) return Promise.resolve({ ok: false, err: 'empty' });", "", T('copias')),
 ('D5 uma cópia com menos registos substitui a completa', S, "if (!b || a && svCovers(a, b))", "if (true)", T('copias,espaco')),
 ('D6 uma cópia estragada passa por boa', S, "typeof s !== 'string' || svHash(s) !== meta.sum", "typeof s !== 'string'", T('copias,estragado,espaco')),
 ('D7 o original estragado não é guardado', S, "SV.bad.push(b); if (VIEWER()) { out.set(b, []); continue; } svAside(b, s);", "SV.bad.push(b); if (VIEWER()) { out.set(b, []); continue; }", T('estragado')),
 ('D8 sem espaço para o original, escreve por cima dele', A, "if (SV.lock.has(b)) { unsaved.add(b); return false; }", "", T('espaco,estragado')),
 ('D9 arranca vazia em silêncio', S, "renderBkWarn(); svAsk(); svDaily(); }", "}", T('apagado,estragado')),
 ('D10 sem cópia antes de atualizar', S, "SV.capt = JSON.parse(JSON.stringify(all)); else", "SV.capt = null; else", T('versoes')),
 ('D11 sem cópia antes de importar', B, "svCopy('importar')", "Promise.resolve()", T('importar')),
 ('D12 telemóvel cheio sem aviso', S, "if (svNoRoom(e)) SV.full = true; else", "if (!svNoRoom(e))", T('espaco')),
 ('D13 um mês em falta não é notado', S, "if (s == null) { SV.miss.push(b); out.set(b, []); continue; }", "if (s == null) { out.set(b, []); continue; }", T('estragado')),
 ('D14 o bebé removido não deixa cópia', X, "svGone(", "(() => {})(", T('remover')),
 ('D15 criar família sem dizer o que sai', C, 'data-a="famask">Criar', 'data-a="famnew">Criar', Q('avisos')),
 ('D16 abrir a app manda um pedido para fora', A, "function render(", "setTimeout(() => fetch('https://api.github.com/?n=' + recs.size).catch(() => {}), 50); function render(", Q('origem')),
 ('D17 boas-vindas sem recuperar dados', X, "Já usei a app: recuperar dados", "Já usei a app", Q('primeiro')),
 ('D18 o APK volta a deixar o Android copiar', W, 'android:allowBackup="false" android:fullBackupContent', 'android:allowBackup="true" android:fullBackupContent', K),
 ('D19 o perfil de antes de entrar na família volta por cima', C, "LS.set('svFam', Date.now());", "", R('segundo_telemovel')),
 ('D20 se as cópias não abrem à primeira, não volta a tentar', S, "if (SV.noidb && !SV.again)", "if (false)", R('idb_volta')),
 ('D21 originais estragados apagados por número', S, "const cand = (force", "for (const m of L.filter(m => m.why === 'estragado').slice(5)) drop.add(m.key); const cand = (force", R('oito_meses')),
 ('D22 remove o bebé mesmo sem cópia', X, "if (!g.ok && d.force !== '1')", "if (false)", R('remover_sem_copia')),
 ('D23 registos que não se leem desaparecem calados', S, "SV.rej += no.length; SV.rejB.push(b);", "", R('registos_invalidos')),
 ('D24 lista de bebés estragada esconde os outros', X, "localStorage.getItem(LS_BASE + x + ':buckets') != null", "false", R('lista_bebes')),
 ('D25 repor do GitHub sem cópia antes', X, "  svCopy('importar'); // what is here now", "  // what is here now", R('github_repor')),
 ('D26 um ficheiro qualquer apaga o aviso', S, "hit = !B.size ||", "hit = true ||", R('aviso_apagado')),
 ('D27 relógio adiantado apaga a cópia do bebé removido', S, "old(m) && now - m.due > SV_DAY", "old(m)", R('relogio_bebe_removido')),
 ('D28 «Ficar só» ainda envia', S, "try { await ghPullAll(); } catch (e) { bad = true; }", "syncSt.busy = false; await syncNow();", R('ficar_so')),
 ('D29 ecrã em branco a meio de uma atualização', A, "location.reload();\n    } catch (e) { say(); }", "} catch (e) { }", V('atualizar-partida')),
 ('D30 voltar atrás em «Apagar?» fecha o editor', A, "if ($('#sheet #del-ask') &&", "if (false &&", V('voltar')),
# os do verificador independente que nenhum teste apanhava, e os das falhas que ele encontrou
 ('D31 uma cópia com a versão velha de um registo conta como completa', S, "return !!n && ((n.u || 0) > r.u || n.u === r.u && svSame(n, r));", "return !!n;", J('alterado')),
 ('D32 um registo cá em versão mais velha não conta como em falta', S, "return !l || (l.u || 0) < r.u;", "return !l;", J('versao_antiga')),
 ('D33 cópia de outro bebé entra sem perguntar', S, "await svIn(svBody(l, f.m.baby, mine));", "await svIn(svBody(l, f.m.baby, true));", J('outro_bebe')),
 ('D34 o mesmo bebé fica duas vezes no telemóvel', S, "if (sv && profIds().some(", "if (false && profIds().some(", J('duas_vezes')),
 ('D35 a cópia não é relida depois de escrita', S, "if (await svText(meta.key) !== text)", "if (false)", J('mal_escrita')),
 ('D36 repor um apagado não conta como mudança nova', S, "put(o, true); n++;", "recs.set(id, o); cache = {}; persist(bucketOf(o)); n++;", J('repor_na_familia')),
 ('D37 texto cortado lido sem olhar às aspas', S, """else if (c === '"') q = true;""", """else if (c === '"') q = false;""", J('chavetas')),
 ('D38 só procura na cópia mais nova', S, "for (const m of [...list].sort((a, b) => b.at - a.at)) {", "for (const m of [...list].sort((a, b) => b.at - a.at).slice(0, 1)) {", J('repartido')),
 ('D39 mês estragado numa família: não pede tudo outra vez', S, "LS.set('cfull', 0); if (!syncCfg.cloud)", "if (!syncCfg.cloud)", J('familia_sem_copias')),
 ('D40 o bebé novo fica com o lugar de outro', X, "localStorage.getItem(LS_BASE + x + ':buckets') == null &&", "", J('lugar_ocupado')),
 ('D41 fica a versão mais velha de cada registo', S, "(o.r.u || 0) < (r.u || 0)) by.set", "(o.r.u || 0) > (r.u || 0)) by.set", J('cinco_minutos_depois')),
 ('D42 remover um bebé apaga as outras cópias dele', S, "if (l && last && m.baby.id === k.baby.id && svCovers(last, l))", "if (true)", J('remover_estragado')),
 ('D43 com uma proposta por responder não há cópias', S, "SV.pend && !bkHasData()) return", "SV.pend) return", J('pendente')),
 ('D44 a cópia de ontem passa a ser a de hoje', S, "m.put({ ...last, at });", "m.put({ ...last, at, day: meta.day });", J('sete_dias')),
 ('D45 apagados entram num telemóvel vazio', S, "  if (!bkHasData()) return; // an empty", "  // an empty", J('vazio_com_apagados')),
 ('D46 o que se guardava deita-se fora sem ter o novo', A, "for (const [k, u, r] of kept) await (await caches.open(k)).put(u, r).catch(() => { }); throw e;", "throw e;", V('corte')),
 # da segunda verificação independente
 ('D47 da lista entra a versão velha de cada registo', S, "return o && !o.r.x ? o.r : r; });", "return r; });", J('da_lista_o_mais_recente')),
 ('D48 sem estragos à vista só olha para a cópia mais nova', S, "mine.filter(m => m === mine[0] || m === best || !known.includes(m.key))", "mine.slice(0, 1)", J('so_na_antiga')),
 ('D49 só duas cópias soltas', S, "SV_LOOSE = 20", "SV_LOOSE = 2", J('doze_soltas')),
 ('D50 o que se saltou entra na proposta seguinte', S, "&& !(offer && m.at <= svSkipAt())", "", J('saltado_fica')),
 # (D51 e D52, a recomposição aceitar um 404 ou a página velha, não estão na conta: sem essas guardas o que a pessoa vê é igual)
 ('D53 remover um bebé marca as cópias de outro', S, "if (m === k || !same(m) || m.gone", "if (m === k || m.gone", J('rui_fica')),
 ('D54 o bebé reaberto só traz uma das cópias dele', S, "svPut(f.m.baby.id ? [", "svPut(false ? [", J('removido_repartido')),
 ('D55 saltar com o relógio adiantado cala o futuro', S, "return v > Date.now() + 36e5 ? 0 : v;", "return v;", J('saltar_relogio')),
 ('D56 num telemóvel vazio voltam apagados', S, "else if (!bkHasData()) { const has", "else if (false) { const has", J('vazio_da_lista')),
 # da terceira
 ('D57 num telemóvel vazio, a proposta junta os bebés todos do lugar', S, "return m => !!l && here(m) && (m.key === l.key || svSameBaby(m.baby, l.baby));", "return here;", J('vazio_dois_no_lugar,vazio_so_o_segundo')),
 ('D58 reabrir só vê as cópias do mesmo lugar', S, "(m.pre === f.m.pre || m.gone) && m.baby.id", "m.pre === f.m.pre && m.baby.id", J('dois_lugares')),
]
LIVE = tempfile.mkdtemp()
for v, c in {63: 'a0b32f2', 81: '8e3010d', 83: '6ddb9be', 101: '6c48a05', 102: '81bf9bf'}.items():
    os.makedirs(f'{LIVE}/v{v}'); subprocess.run(f'git archive {c} web | tar -x -C {LIVE}/v{v}', shell=True, check=True)
def run(e):
    n, f, a, b, cmd = e
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(f'git archive HEAD | tar -x -C {d}', shell=True, check=True)
        s = open(f'{d}/{f}', encoding='utf-8').read()
        k = s.count(a)
        if k != 1 and not (k > 1 and n.split()[0] in ('D11', 'D14')): return n, f'NÃO APLICADO ({k})', ''
        open(f'{d}/{f}', 'w', encoding='utf-8').write(s.replace(a, b))
        try: r = subprocess.run(cmd.split(), cwd=d, capture_output=True, text=True, timeout=500, env={**os.environ, 'LIVE': LIVE}); t, rc = r.stdout, r.returncode
        except subprocess.TimeoutExpired as x: t, rc = (x.stdout or b'').decode(), 'tempo'
        bad = [l for l in t.split('\n') if l.strip().startswith('✗')]
        return n, 'apanhado' if rc and bad else 'PASSOU SEM SER APANHADO', (bad or [''])[0].strip()[:200]
only = sys.argv[1:]; TODOS = [e for e in E if not only or e[0].split()[0] in only]
with cf.ThreadPoolExecutor(int(os.environ.get('N', 3))) as ex: R = list(ex.map(run, TODOS))
for r in R: print(' · '.join(r))
k = sum(r[1] == 'apanhado' for r in R); print(f'\n{k} de {len(R)} apanhados'); sys.exit(k != len(R))
