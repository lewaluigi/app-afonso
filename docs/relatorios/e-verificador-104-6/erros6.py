# python3 erros6.py <cópia da árvore> [ids|BASE] : 12 erros de propósito nas zonas mudadas entre 9abb063 e 87cec28, um de cada vez (2 de cada vez em paralelo, 1 browser cada).
# Primeiro a BASE (sem erros) tem de passar toda. "APANHADO" só se um dos testes que passa na base falhar.
import subprocess,sys,os,shutil,tempfile
from concurrent.futures import ThreadPoolExecutor
R=sys.argv[1];TT=['corrigir-guardado','doses','medicamentos','percebe']
M=[
('S1','ledger.js',"if (P.q || P.intent === 'alarm' || P.intent === 'help') return false; try { return lgPlanOnce","if (P.q) return false; try { return lgPlanOnce",'uma dose dita com febre salta qualquer sinal de alarme'),
('S2','ledger.js',"&& !lgGivenFirst(lgNorm(raw))) add(",") add(",'«dei brufen e não quis jantar» volta a ser só nota'),
('S3','ledger.js',"|| /^\\d+$/.test(mg[1]) && +mg[1] >= 1000 && /^m(?:g|il)/.test(mg[2])","",'1200 mg deixa de ser perguntado'),
('S4','corrigir.js',"if (!up(T.map(r => r.ts)) && up(X)","if (false && up(X)",'«às 8h e às 16h» à noite volta a 20:00'),
('S5','corrigir.js',"return [b.slice(0, m.index), C]; } return [b, []]; };","return [b, []]; } return [b, []]; };",'o que vem depois de «vomitou 20 ml» perde-se na nota'),
('S6','corrigir.js',"if (B.some(r => r.k === 'med' && r.dose && r._clk && r.ts <= now + 5 * MIN)) return null; return { later: true };","return { later: true };",'«brufen 5 ml às 16h, amanhã vai ao médico» abre «Ainda não foi dado»'),
('S7','corrigir.js',"if (!n || n < 2 || !H || H.length !== n) return null;","if (!n || n < 2 || !H) return null; H.length = Math.min(H.length, 2);",'lista de horas: só as duas primeiras'),
('S8','vozfix.js',"parseInt(h) < 24 ? `${p}${L === 'es'","parseInt(h) < 0 ? `${p}${L === 'es'",'«14h mamou 12 min» volta a 852 minutos'),
('S9','vozfix.js',"if (o && m1(o[1]) && !lgNorm(med).includes(lgNorm(o[1]))) return m;","",'«5 ml de brufen e só dei 3 ml de ben-u-ron» junta os dois'),
('S10','vozfix.js',"return and ? null : tot + cur;","return and ? null : cur || tot;",'«mil e duzentos mg» volta a 200'),
('S11','ledger.js',"const hp = new Date(r[key]).getHours(), nx = hp >= 18 && +m[1] < 7 ? 1 : hp < 7 && +m[1] >= 18 ? -1 : 0","const hp = 0, nx = 0",'«Outra hora» à volta da meia-noite fica no dia errado'),
('S12','corrigir.js',"toastOff(); // (\"1 registo guardado","// (\"1 registo guardado",'o aviso «Anular» fica por cima da lista'),
('S13','vozfix.js',"VF_ASK = true; return `${a} ${x} ${ux || uy}${h}","return `${a} ${y} ${uy}${h}",'dois medicamentos e duas doses: a do segundo nos dois, sem perguntar'),
]
def run(w):
  o=[]
  for t in TT:
    p=subprocess.run(['node',f'{R}/tests/assistente/{t}.test.js'],env={**os.environ,'PARA':w},capture_output=True,text=True,stdin=subprocess.DEVNULL);l=(p.stdout.strip().split('\n') or [''])[-1][:80];o.append((t,p.returncode,l))
    if p.returncode and 'web-beta' not in os.path.basename(w):break
  return o
only=sys.argv[2].split(',') if len(sys.argv)>2 else None
if not only or 'BASE' in only: print('BASE',run(R+'/web-beta'),flush=True)
TMP=tempfile.mkdtemp(dir=os.path.dirname(os.path.abspath(R)))
def one(m):
  id,f,a,b,d=m;w=f'{TMP}/{id}';shutil.copytree(R+'/web-beta',w);s=open(f'{w}/{f}').read()
  if s.count(a)!=1:print(id,'padrão',s.count(a),'vezes',flush=True);return
  open(f'{w}/{f}','w').write(s.replace(a,b));r=run(w);bad=[x for x in r if x[1]];print(id,'APANHADO' if bad else 'PASSOU',d,'|',bad or [x[2] for x in r],flush=True)
with ThreadPoolExecutor(2) as ex:list(ex.map(one,[m for m in M if not only or m[0] in only]))
if not os.environ.get('GUARDA'):shutil.rmtree(TMP)
