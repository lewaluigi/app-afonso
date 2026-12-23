# Erros de propósito da versão 106 (tarefa H): cada um numa cópia da pasta web-beta; o ensaio indicado de desenho.test.js tem de falhar.
# Uso, na raiz do repositório: python3 docs/relatorios/h-erros-de-proposito.py [parte do nome]
import subprocess, tempfile, shutil, os, sys, concurrent.futures as cf
G, A, X, C, L = 'graficos.js', 'app.js', 'extras.js', 'app.css', 'lang.js'
M = [
 ('a febre só conta acima de 38,0', 'febre', G, "t.c >= 38 ? 'f1' : 'f0'", "t.c > 38 ? 'f1' : 'f0'"),
 ('as tomas desenhadas seis horas ao lado', 'febre', G, "const i = P.length, r = one ? 5 : st.length <= 31 ? 4 : 3, cx = x(d.ts);", "const i = P.length, r = one ? 5 : st.length <= 31 ? 4 : 3, cx = x(d.ts + 6 * 36e5);"),
 ('os medicamentos que não cabem no desenho somem da tabela', 'febre', G, "...G.slice(GR_MEDS).flatMap", "...[].flatMap"),
 ('o traço do intervalo é a média e não o do meio', 'febre', G, "v: s => pdMedian(s.gaps.map(g => g.ms))", "v: s => s.gaps.length ? s.gaps.reduce((a, g) => a + g.ms, 0) / s.gaps.length : null"),
 ('a última medição pára nos 24 meses', 'crescimento', G, "x => +x[key] > 0 && x.ts < to)", "x => +x[key] > 0 && x.ts < to && x.ts < dob + 730 * DAY)"),
 ('a diferença de peso é para o nascimento e não para a medição anterior', 'crescimento', G, "const p = g[1] ? { ts: g[1].ts, v: +g[1][key] } : b > 0", "const p = b > 0"),
 ('escala do crescimento sem valores redondos', 'crescimento', G, "for (let v = Math.ceil(a / st) * st;", "for (let v = a;"),
 ('o PDF de um dia passado leva a medição mais nova', 'resumo', X, "const GR_ROWS = growthRows(P.to);", "const GR_ROWS = growthRows();"),
 ('a idade do resumo é sempre a de hoje', 'resumo', A, "tr(ageText(repAt(P)))", "tr(ageText())"),
 ('o PDF imperial com a tabela em ml', 'resumo', X, "IMPERIAL ? 'Biberão (oz)' : 'Biberão (ml)'", "'Biberão (ml)'"),
 ('fezes vermelhas fora dos alertas', 'resumo', A, "Object.keys(by).filter(red)", "Object.keys(by).filter(c => c === 'white')"),
 ('sem medições, o alerta diz que não houve febre', 'resumo', A, "T.length ? 'nenhuma registada' : 'sem temperaturas registadas'", "'nenhuma registada'"),
 ('a idade conta horas e não dias do calendário', 'resumo', A, "pdCount(d, day0(at))", "Math.floor((at - d) / DAY)"),
 ('desde a consulta conta também as vacinas', 'periodo', A, "r.cat !== 'vax' && r.date > 0", "r.date > 0"),
 ('uma vacina feita passa por consulta feita sem data', 'periodo', A, "r.cat !== 'vax' && r.done", "r.done"),
 ('14 dias são 13', 'periodo', A, "pdDayAdd(today, -13)", "pdDayAdd(today, -12)"),
 ('hoje entra nas médias', 'contas', 'periodos.js', "d.rec && !d.today", "d.rec"),
 ('o peito de outra hora volta a vir com 10 minutos', 'outros', A, "breast: ev('feed', { m: 'breast' })", "breast: ev('feed', { m: 'breast', lm: 10, rm: 0 })"),
 ('Ligar 112 no fim da folha', 'outros', A, "return `${callRow()}<p class=\"mute\">Orientação geral, não substitui aconselhamento médico. Em caso de dúvida, liga.</p><ul class=\"flags\">${RED_FLAGS.map(f => `<li>${f}</li>`).join('')}</ul>`;", "return `<p class=\"mute\">Orientação geral, não substitui aconselhamento médico. Em caso de dúvida, liga.</p><ul class=\"flags\">${RED_FLAGS.map(f => `<li>${f}</li>`).join('')}</ul>${callRow()}`;"),
 ('uma mamada esquecida é guardada sem perguntar', 'outros', A, "if (n >= FEED_LONG)", "if (n >= 9999)"),
 ('CSV com caracteres invisíveis', 'outros', A, "describe(r).map(t => unitText(t || ''))", "describe(r)"),
 ('a próxima refeição soma o intervalo ao agora e não à última', 'hoje1', A, "{ a: hm(nf.at) }", "{ a: hm(now + nf.gap) }"),
 ('a próxima refeição por cima dos quatro botões', 'hoje1', A, "  h += `<div class=\"quick tiles\">", "  h += nextFeedHtml(now, rf) + `<div class=\"quick tiles\">"),
 ('Hoje mostra a temperatura mais baixa como a mais alta', 'hoje2', A, "const c = t.temps.length ? Math.max(", "const c = t.temps.length ? Math.min("),
 ('Hoje conta uma fralda com xixi e cocó como duas', 'hoje2', A, "cell('nappy', t.nappies,", "cell('nappy', t.wet + t.dirty,"),
 ('a margem volta a crescer com a letra em 320 px', 'linha', C, "#view,#sheet,#hdr{padding-left:min(var(--s4),5vw);padding-right:min(var(--s4),5vw)}", ""),
 ('os botões largos voltam a partir palavras em 320 px', 'linha', C, "  .btn.wide{font-size:min(var(--t-body),8.4cqw)}", "  "),
 ('a barra de Guardar volta a sair para fora da folha com a letra a 200%', 'linha', C, "margin:var(--s4) calc(-1 * min(var(--s4),5vw)) calc(", "margin:var(--s4) calc(-1 * var(--s4)) calc("),
]
if len(sys.argv) > 1: M = [m for m in M if any(x in m[0] for x in sys.argv[1:])]
def run(a):
    n, e, f, x, y = a
    with tempfile.TemporaryDirectory() as d:
        w = d + '/web-beta'; shutil.copytree('web-beta', w); s = open(f'{w}/{f}').read()
        if s.count(x) != 1: return n, e, f'NÃO APLICADO ({s.count(x)} sítios)', ''
        open(f'{w}/{f}', 'w').write(s.replace(x, y, 1))
        r = subprocess.run(['node', 'tests/assistente/desenho.test.js', e], capture_output=True, text=True, timeout=900, stdin=subprocess.DEVNULL, env={**os.environ, 'APP': w})
        bad = [l.strip() for l in r.stdout.split('\n') if '✗' in l]
        return n, e, 'apanhado' if r.returncode and bad else 'PASSOU SEM SER APANHADO', (bad or [''])[0][:170]
with cf.ThreadPoolExecutor(int(os.environ.get('TRABALHOS', 2))) as ex:
    R = []
    for r in ex.map(run, M): R.append(r); print(' · '.join(r), flush=True)
print(f"\n{sum(r[2] == 'apanhado' for r in R)} de {len(R)} apanhados"); sys.exit(any(r[2] != 'apanhado' for r in R))
