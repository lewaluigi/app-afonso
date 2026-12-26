# erros de propósito na parte nova; medidas.test.js, perigo-conversa ou misturas (só M15)
import subprocess,sys,os,shutil
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));R=os.path.abspath(H+'/../ver104q');T=os.path.abspath(H+'/../mut');os.makedirs(T,exist_ok=True)
M=[
('M1','medidas.js',"if (key === 'kg') return [0.2, m == null || m < 0 ? 60 :","if (key === 'kg') return [0.2, m == null || m < 0 ? 6000 :",'sem data de nascimento, 4120 kg passa a possível'),
('M2','medidas.js',"if (key === 'kg') return [0.2,","if (key === 'kg') return [0.7,",'um prematuro de 0,6 kg passa a impossível'),
('M3','medidas.js',"IMPERIAL ? r * MS_LB / 16 : null","null",'imperial: deixa de sugerir onças'),
('M4','ledger.js',"if (typeof msGate === 'function' && msGate()) return;","",'texto e conversa guardam sem perguntar'),
('M5','app.js',"if (msBirth(d.s, x, v)) {","if (false) {",'peso ao nascer guardado sem pergunta'),
('M6','corrigir.js',"if (typeof msCorr === 'function' && msCorr(o, cur, SC_MS.get(h.o), keep)) return; keep();","keep();",'correção de um registo guardado sem pergunta'),
('M7','extras.js',"if (pend.length) { para(","if (false) { para(",'o PDF não diz que há medições por confirmar'),
('M8','app.js',"if (msGood(key, g[key], g.ts))","if (g[key])",'o valor impossível volta à escala'),
('M9','medidas.js',"if (r && !r.x && +r[x.key] === x.v) put({ ...r, [x.key]: x.to }, true);","",'importar: a resposta «Sim» perde-se e entra 2715'),
('M10','medidas.js',"step(i + 1); }, no()","go(); }, no()",'importar: só o 1.º valor é perguntado'),
('M11','medidas.js',"back() { lgSheet(); }","back() { closeSheet(); }",'«Voltar» perde os outros registos'),
('M12','medidas.js',"if (old","if (old",''),
('M13','medidas.js',"for (const key of ['bw', 'bl']) { const v = +S()[key]; if (v > 0 && !(key","for (const key of []) { const v = +S()[key]; if (v > 0 && !(key",'o peso ao nascer impossível já guardado não avisa'),
('M14','medidas.js',"const [c, d] = msUsual(key, m); return v < c || v > d ? 1 : 0;","return 1;",'pergunta sempre, mesmo em pesos normais (rede-robo carrega em «É mesmo»)'),
('M15','medidas.js',"editSheet(r, false); msForm(r, () => A.save());","r.kg = r.kg / 1000; put(r); editSheet(r, false);",'«Corrigir» converte sozinho'),
('M16','backup.js',"&& msImport(b.recs,","&& false && msImport(b.recs,",'cópia cifrada entra sem pergunta'),
('M17','medidas.js',"if (r.k === 'growth' && !old) for (const key of MS_KEYS)","if (r.k === 'growth' && !old) for (const key of ['kg'])",'importar: comprimento e cabeça entram sem pergunta'),
]
M=[m for m in M if m[4]]
def one(m):
  i,f,a,b,d=m;w=f'{T}/{i}';shutil.rmtree(w,ignore_errors=True);shutil.copytree(R+'/web-beta',w);s=open(f'{w}/{f}').read()
  if s.count(a)!=1:print(i,'padrão',s.count(a),flush=True);return
  open(f'{w}/{f}','w').write(s.replace(a,b));p=subprocess.run(['node',R+'/tests/assistente/medidas.test.js'],env={**os.environ,'PARA':w},capture_output=True,text=True,timeout=280)
  print(i,'APANHADO' if p.returncode else 'PASSOU',d,'|',(p.stdout.strip().split('\n') or [''])[-1][:60],'|',next((l.strip()[:120] for l in p.stdout.split('\n') if '✗' in l),''),flush=True)
only=sys.argv[1:]
with ThreadPoolExecutor(2) as ex:list(ex.map(one,[m for m in M if not only or m[0] in only]))
