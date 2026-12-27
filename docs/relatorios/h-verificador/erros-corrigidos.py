"""Erros de propósito do verificador, numa cópia separada. python3 erros.py <cópia> [n,n]"""
import sys, subprocess, os, pathlib
R = pathlib.Path(sys.argv[1]); W = R / 'web-beta'; so = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
D = 'desenho:'
E = [
 ('1', 'o dia escolhido entra na sua própria média anterior', 'graficos.js', "p === 1 ? grDays(7, grOff + 1)", "p === 1 ? grDays(7, grOff)", [D + 'verificador']),
 ('2', 'escala em Fahrenheit desenhada fora do sítio', 'graficos.js', "T.push([f, (f - 32) / 1.8])", "T.push([f, (f - 32) / 1.9])", [D + 'verificador']),
 ('3', 'noite e sestas trocadas na tabela e nas barras', 'graficos.js', "parts: s => [s.night, s.nap]", "parts: s => [s.nap, s.night]", [D + 'contas,graficos', 'graficos']),
 ('4', 'intervalos de mais de 8 horas desaparecem sem aviso', 'periodos.js', "ms <= 12 * 36e5", "ms <= 8 * 36e5", [D + 'contas,febre,hoje1', 'graficos', 'numeros']),
 ('5', 'o medicamento que só uma hipótese distante ouviu deixa de contar', 'hipoteses.js', "k === 'med' ? A.concat(F) : A", "A", ['horas']),
 ('6', 'a dúvida muda a hora do registo uma hora para trás', 'hipoteses.js', "r._hq = { why: 'noise', nb: 1 };", "r._hq = { why: 'noise', nb: 1 }; r.ts -= 36e5;", ['horas']),
 ('7', 'o PDF e o resumo só contam febre a partir de 38,5', 'app.js', "F = T.filter(t => t.c >= 38), C", "F = T.filter(t => t.c >= 38.5), C", [D + 'resumo,febre', 'numeros']),
 ('8', 'perder peso aparece como «Mais»', 'graficos.js', "v > 0 ? 'Mais {a} desde {b}' : v < 0 ? 'Menos {a} desde {b}'", "v !== 0 ? 'Mais {a} desde {b}' : v < 0 ? 'Menos {a} desde {b}'", [D + 'crescimento,graficos', 'graficos']),
 ('9', 'uma vacina conta como última consulta', 'app.js', "r.cat !== 'vax' && r.date > 0 && r.date < t", "r.date > 0 && r.date < t", [D + 'periodo,resumo', 'numeros']),
 ('10', 'sem graficos.js a app não dá pela atualização a meio', 'app.js', "typeof vGraphs !== 'function' || ", "", [D + 'meia']),
 ('11', 'os dias antes do primeiro registo aparecem como «sem registos»', 'graficos.js', "before: first == null || d.d0 < first", "before: first == null", [D + 'graficos,periodo', 'graficos', 'numeros']),
 ('12', 'o toque mostra o valor do dia ao lado', 'graficos.js', "if (i >= 0) grPick(el, i);", "if (i >= 0) grPick(el, Math.max(0, i - 1));", [D + 'graficos', 'graficos']),
 ('13', 'a mediana dos intervalos passa a ser o maior dos dois do meio', 'periodos.js', "(s[n / 2 - 1] + s[n / 2]) / 2", "s[n / 2]", [D + 'contas,febre', 'graficos', 'numeros']),
 ('14', 'as barras do assistente têm o valor do dia seguinte', 'answer.js', 'text-anchor="middle">${big(d)}</text>', 'text-anchor="middle">${big(A.chart[Math.min(6, i + 1)])}</text>', [D + 'oncas']),
 ('15', 'as barras do assistente voltam a ter mililitros em onças', 'answer.js', "M === 'ml' ? IMPERIAL ? U.oz(+(+d.v).toFixed(2)) : String", "M === 'ml' ? String", [D + 'oncas']),
 ('16', 'os gráficos voltam a arredondar as onças sozinhos', 'graficos.js', "U.oz(+(+v).toFixed(2))", "dc(r1(v / 29.5735))", [D + 'oncas']),
 ('17', 'a app deixa de dar pelo periodos.js antigo', 'app.js', "typeof pdSleeps !== 'function' || ", "", [D + 'meia']),
 ('18', 'a hora volta a contar-se pelo tempo passado, no dia da mudança', 'graficos.js', "return (d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60) / 1440;", "return (t - d0) / (pdDayAdd(d0, 1) - d0);", [D + 'verificador']),
]
def corre(t):
    env = dict(os.environ, NUM_N='15'); t0 = str(R / 'tests/assistente')
    c = ['node', t0 + '/desenho.test.js', t[8:]] if t.startswith(D) else ['node', t0 + '/graficos.test.js'] if t == 'graficos' else ['node', str(R / 'tests/voz/horas-duvidosas.test.js')] if t == 'horas' else ['node', t0 + '/atualizar.test.js', '--pasta', 'web-beta'] if t == 'atualizar' else ['bash', '-c', f'cd {W} && python3 -m http.server 8461 >/dev/null 2>&1 & P=$!; sleep 1; node {t0}/{t}.test.js http://127.0.0.1:8461/; r=$?; kill $P; exit $r']
    try: p = subprocess.run(c, env=env, cwd=str(R), capture_output=True, text=True, timeout=420)
    except subprocess.TimeoutExpired: return None, 'passou o tempo'
    o = [l for l in (p.stdout + p.stderr).splitlines() if '✗' in l or 'Error' in l]; return p.returncode, (o or [''])[0][:230]
if so and '0' in so:
    for t in [D + 'contas,graficos,periodo,febre,crescimento,resumo,hoje1,outros', 'graficos', 'numeros', 'horas', 'respostas', 'atualizar']: print('sem erro', t, corre(t), flush=True)
for n, m, f, a, b, T in E:
    if so and n not in so: continue
    q = W / f; s = q.read_text(); assert s.count(a) >= 1, (n, a); q.write_text(s.replace(a, b))
    try:
        r = [(t, corre(t)) for t in T]
    finally: q.write_text(s)
    ap = [f'{t}: {x[1]}' for t, x in r if x[0]]; print(f"{n}. {m}: {'APANHADO' if ap else 'NÃO APANHADO'} " + (' | '.join(ap) if ap else ' '.join(f'{t}={x}' for t, x in r)), flush=True)
