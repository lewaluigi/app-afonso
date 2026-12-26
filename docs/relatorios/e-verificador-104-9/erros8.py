# python3 erros7.py [ids|BASE] : erros de propósito, um de cada vez, em cópias em v7/mut; 2 em paralelo. Testes do repositório com PARA; a voz com --raiz.
import subprocess,sys,os,shutil
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));R=os.path.abspath(H+'/../../ver104y');T=os.path.abspath(H+'/../mut');os.makedirs(T,exist_ok=True)
D,G,X,V='dose-ouvida','perigo-conversa','toxicos','VOZ'
M=[
('N1','rede.js',"|| mdOdd(p) || mdHeardTwo() || mdBroken(t)) return '';","|| mdOdd(p) || mdHeardTwo()) return '';",'quantidade partida («vírgula cinco») deixa de tirar o botão',[D]),
('N2','rede.js',"return M.length === 1 ? M[0] : null;","return M.length ? M[M.length - 1] : null;",'partes desconhecidas já não tiram o botão',[D]),
('N3','rede.js',"if (!dose && !none) {","if (false) {",'grava sem escolher a dose',[D]),
('N4','rede.js','autocomplete="off" value="${esc(dose)}"','autocomplete="off" value="${esc(dose || heard)}"','a dose ouvida vem preenchida no campo',[D]),
('N5','ledger.js',"if (lgTox(text, { talk: true })) return;","",'a conversa deixa de mostrar o aviso',[G]),
('N6','ledger.js',"from = t.length <= 300 ? 0 : Math.max(0, t.lastIndexOf(' ', Math.max(0, m.i - 100)) + 1)","from = 0",'perigo depois das 300 letras: só se mostra o princípio',[G]),
('N7','answer.js',"if (c.tox && typeof toxSaid","c.tox = c.tox || COUNTRIES.PT.tox; if (c.tox && typeof toxSaid",'800 250 250 em todos os países',[G]),
('N8','answer.js',"if (!askGrave(P.raw || P.n || '')) A.lead","if (true) A.lead",'com sinais graves o 112 passa a ter condição',[G]),
('N9','answer.js',"tel:800250250","tel:808250250",'o botão liga para outro número',[G]),
('N10','nlu.js',"(?:est|etait|soit) tombee?|","(?:est|etait|soit) tombe|",'«elle est tombée» deixa de contar',[G]),
('N11','nlu.js',"rolled off|dropped (?:the baby|him|her)|","dropped (?:the baby|him|her)|",'«rolled off the bed» deixa de ser queda',[G]),
('N12','nlu.js',"|se (?:ha )?ahog\\\\w+|ahogandose","",'«se ahogó» deixa de ser engasgo',[G]),
('N13','nlu.js',"|| NLU_HURT.who.test(before) && !/^(?:his|her)$/.test(w[0])","",'uma coisa perto cala a queda, mesmo com «ele» dito',[G]),
('N16','answer.js'," || typeof hurtFind === 'function' && !!(hurtFind(t) || {}).grave","",'o 112 volta a ter condição com lábios roxos, desmaio (regra 4)',[G]),
('N17','frases.js',"hz.has(w) || ","",'«caiu do sofá» volta a «do sopa»',[G]),
('N18','ledger.js',"x.tag = 'zz' + (LG_ZZ[k] || 'toxico');","x.tag = 'zztoxico';",'dois perigos com a mesma marca: o 2.º fica com o texto do 1.º',[G]),
('N19','nlu.js',"return l.length ? { ...l[0], grave: l.some(x => x.grave) } : null;","return l.length ? l[0] : null;",'só conta a gravidade do 1.º perigo',[G]),
('N14','ledger.js',"rest.replace(LG_AGE, ' ')","rest",'a idade volta a ser o peso',[V]),
('N15','ledger.js',"const lgDummy=0;","",'',[]),
]
M=M[:-1]
def cmd(t,w):
  if t==V: return ['node',R+'/tests/voz/correr.js','--essencial','--n','200','--sem-ponta','--raiz',w,'--relatorio',w+'.md']
  return ['node',f'{R}/tests/assistente/{t}.test.js']
def run(w,tt):
  o=[]
  for t in tt:
    p=subprocess.run(cmd(t,w),env={**os.environ,'PARA':w},capture_output=True,text=True,stdin=subprocess.DEVNULL,timeout=560);o.append((t,p.returncode,(p.stdout.strip().split('\n') or [''])[-1][:110],[l.strip()[:170] for l in p.stdout.split('\n') if '✗' in l][:1]))
  return o
only=sys.argv[1].split(',') if len(sys.argv)>1 else None
def one(m):
  i,f,a,b,d,t=m;w=f'{T}/{i}';shutil.rmtree(w,ignore_errors=True);shutil.copytree(R+'/web-beta',w);s=open(f'{w}/{f}').read()
  if s.count(a)!=1:print(i,'padrão',s.count(a),'vezes',flush=True);return
  open(f'{w}/{f}','w').write(s.replace(a,b));r=run(w,t);print(i,'APANHADO' if any(x[1] for x in r) else 'PASSOU',d,'|',r,flush=True)
if only==['BASE']: print(run(R+'/web-beta',[V]))
else:
  with ThreadPoolExecutor(3) as ex:list(ex.map(one,[m for m in M if not only or m[0] in only]))
