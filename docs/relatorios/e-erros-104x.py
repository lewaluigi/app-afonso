# python3 docs/relatorios/e-erros-104x.py : erros de propósito nas zonas mudadas depois do quinto verificador, um de cada vez, numa cópia temporária
import shutil,subprocess,os,tempfile
N=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));TMP=tempfile.mkdtemp()
C,D='corrigir-guardado','doses'
E=[('X1','ledger.js','&& !lgGivenFirst(lgNorm(raw))','',C,'«e não quis jantar» volta a levar a toma para a nota (D1)'),
('X2','corrigir.js','const [t, C] = rest(clean(s.slice(g.index)));','const [t, C] = [clean(s.slice(g.index)), []];',C,'o que vem depois de «vomitou 20 ml» perde-se (D2)'),
('X3','corrigir.js',"if (z.k === 'med') z._dq = 1;","",C,'«cuspiu» deixa de perguntar a dose (N2)'),
('X4','corrigir.js','if (!up(T.map(r => r.ts)) && up(X)','if (false && up(X)',C,'«às 8h e às 14h» fica às 20h (D4)'),
('X5','vozfix.js','return `${T.before}${T.v}${sep}${d}`; });','return `${T.before}${T.W.slice(0, -1).join(" ")} ${val(T.W.slice(-1))}${sep}${d}`; });',D,'«sessenta e dois vírgula cinco» fica 2,5 (D5)'),
('X6','vozfix.js','cur += x; last = x % 100 ? 1 : 3;','cur = x; tot = 0; last = x % 100 ? 1 : 3;',D,'«mil e duzentos» fica 200 (D6)'),
('X7','ledger.js','+mg[1] >= 1000','+mg[1] >= 100000',D,'mil mg ou mais deixam de ser perguntados'),
('X8','corrigir.js','const g = m && f.slice(m.index)','const g = m && f.slice(m.index)',C,''),
('X9','ledger.js',"&& given()) return 'log';","&& false) return 'log';",C,'dose dita com febre volta a perder-se'),
('X10','ledger.js',"if (P.q || P.intent === 'alarm' || P.intent === 'help') return false;","",C,'sinais de alarme deixam de vir primeiro'),
('X11','vozfix.js','parseInt(h) < 24 ?','false ?',C,'«14h mamou 12 min» volta a 852 minutos'),
('X12','corrigir.js','D.is(+t)','false',C,'«mas foi ontem» deixa de mudar o dia (N10)'),
('X13','vozfix.js','if (o && m1(o[1])','if (false && m1(o[1])',C,'dois medicamentos juntos num só')]
E=[e for e in E if e[0]!='X8' and (not os.environ.get('SOX') or e[0] in os.environ['SOX'].split(','))]
for t in (C,D):
    r=subprocess.run(['node',f'{N}/tests/assistente/{t}.test.js'],stdout=subprocess.PIPE,text=True);print('base',t,r.stdout.strip().split('\n')[-1],flush=True);assert r.returncode==0,'a base falha: os erros nao provam nada'
P=[]
for id,f,a,b,t,d in E:
    w=f'{TMP}/{id}';shutil.copytree(N+'/web-beta',w);s=open(f'{w}/{f}').read();assert s.count(a)==1,(id,s.count(a));open(f'{w}/{f}','w').write(s.replace(a,b));P.append((id,t,d,w))
J=int(os.environ.get('J','2'))
for k in range(0,len(P),J):
    R=[(id,d,subprocess.Popen(['node',f'{N}/tests/assistente/{t}.test.js'],env={**os.environ,'PARA':w},stdout=subprocess.PIPE,text=True)) for id,t,d,w in P[k:k+J]]
    for id,d,p in R: o=p.communicate()[0].strip().split('\n');print(id,'APANHADO' if p.returncode else 'ESCAPOU',d,'|',o[-1][:90],flush=True)
shutil.rmtree(TMP)
