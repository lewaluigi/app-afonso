"""107: erros de propósito no widget e no ecrã bloqueado. Uso: python3 docs/relatorios/i-erros-android.py (não altera a pasta: trabalha numa cópia)."""
import os, shutil, subprocess, sys, tempfile
E = [("a pausa conta no cartão", "now - T[k].ms", "T[k].start"),
 ("terminar no cartão grava a hora de abrir a app", "case 'stoppump': { const x = tmRun('pump'); return !!x && tmStop(x.id, { at: ts }).ok; }", "case 'stoppump': { const x = tmRun('pump'); return !!x && tmStop(x.id, {}).ok; }"),
 ("biberão e por identificar não mostram notificação", "st.t || st.l || st.i || st.q)", "st.t || st.l)"),
 ("Só ver grava pelo widget", "if (!me || VIEWER()) return;\n  const map", "if (!me) return;\n  const map"),
 ("em pausa o cartão continua a contar", "off = !!top && ", "off = false && "),
 ("trocar de lado no cartão não muda o lado", "return [{ ...s, l: otherSide(s.l) }, []];", "return [{ ...s, l: 'X' }, []];"),
 ("o microfone do widget não faz nada", "return cvOpen(); } // the widget", "return; } // the widget"),
 ("os dois lados aparecem como esquerda", "T.pump.both ? 'B' : T.pump.side", "'L'")]
r = 0
for nome, a, b in E:
    d = tempfile.mkdtemp(); shutil.copytree('web-beta', d + '/w'); p = d + '/w/extras.js'; s = open(p, encoding='utf-8').read(); assert s.count(a) == 1, (nome, s.count(a)); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
    o = subprocess.run(['node', 'tests/assistente/t107-android.test.js'], capture_output=True, text=True, env={**os.environ, 'APP': d + '/w'}, timeout=180); f = [l for l in o.stdout.split('\n') if l.startswith('✗')]
    print(nome + ': ' + ('APANHADO ' + f[0][:140] if f else 'PASSOU (mau)' if o.returncode == 0 else 'PAROU ' + o.stderr[:140])); r |= not f; shutil.rmtree(d)
sys.exit(r)
