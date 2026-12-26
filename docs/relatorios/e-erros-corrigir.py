import shutil,subprocess,os
import tempfile
N=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));SP=tempfile.mkdtemp()
E=[('E1','corrigir.js','m[1] ? ago(2)','m[1] ? ago(1)','c'),('E5','corrigir.js','const h = SC.H[SC.i], del = SC.q.del;','const h = SC.H[0], del = SC.q.del;','c'),('E10','nlu.js','else if (medAsk) ent.medOther = medAsk;','','c'),
('F1','corrigir.js','const M = q.val ? scMeds(q.subj)','const M = q.val ? scMeds0(q.subj)','c'),('F2','corrigir.js','i: q.pick && H.length > 1 ? -1 : 0','i: 0','c'),('F3','ledger.js','/^[1-9]\\d?p\\d{3}$/.test(mg[1]) &&','/^\\d{1,2}p\\d{3}$/.test(mg[1]) || ','c'),
('F4','corrigir.js','return R.filter(r => r.k !== \'sleep\' || isN(r) === night);','return R;','c'),('F5','vozfix.js',"VF_ASK = true; if (f[i - 1] === ','","if (f[i - 1] === '§'",'d')]
P=[]
for id,f,a,b,t in E:
    d=f'{SP}/m5/{id}';shutil.rmtree(d,ignore_errors=True);shutil.copytree(N+'/web-beta',d+'/web-beta')
    s=open(f'{d}/web-beta/{f}').read();assert s.count(a)==1,(id,s.count(a));open(f'{d}/web-beta/{f}','w').write(s.replace(a,b));P.append((id,t,d))
for k in range(0,len(P),3):
    R=[(id,subprocess.Popen(['node',N+'/tests/assistente/'+('corrigir-guardado' if t=='c' else 'doses')+'.test.js'],env={**os.environ,'PARA':d+'/web-beta'},stdout=subprocess.PIPE,text=True) if t=='c' else subprocess.Popen(['bash','-c',f'cd {d}/web-beta; python3 -m http.server 89{40+k} --bind 127.0.0.1 >/dev/null 2>&1 & p=$!; sleep 1; node {N}/tests/assistente/doses.test.js http://127.0.0.1:89{40+k}/; r=$?; kill $p; exit $r'],stdout=subprocess.PIPE,text=True)) for id,t,d in P[k:k+3]]
    for id,p in R: o=p.communicate()[0].strip().split('\n');print(id,'APANHADO' if p.returncode else 'ESCAPOU',o[-1][:120],flush=True)
