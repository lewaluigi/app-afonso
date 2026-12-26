# python3 erros.py <cópia da árvore> [ids] : erros de propósito novos nas zonas mudadas entre 00fcd4c e 9abb063, um de cada vez
import subprocess,sys,os
R=sys.argv[1];W=R+'/web-beta/';A='corrigir-guardado,medicamentos,percebe,doses,respostas'
M=[
('N2','corrigir.js','if (z.k === \'med\') z._dq = 1;','','«cuspiu 3 ml» deixa de perguntar a dose'),
('N5','vozfix.js','VF_ASK = true; return `${was ?','return `${was ?','«só tomou 3 ml» deixa de confirmar a dose'),
('N6','vozfix.js',"(m, d) => `0${sep}${d}`);","(m, d) => m);",'«.625 mg» volta a perder o zero'),
('N7','vozfix.js','(m, a, b) => a + TH + b);','(m, a, b) => m);','«1 500 mg» volta a ficar 500 mg'),
('N9','corrigir.js','.slice(0, 12);\n}','.slice(1, 12);\n}','a lista deixa de fora o registo mais recente'),
('N10','corrigir.js','t.setDate(t.getDate() - n); if (D.is(+t))','t.setDate(t.getDate() - n); if (n > 1 && D.is(+t))','«isto foi ontem» não muda o dia'),
('N11','corrigir.js','doubt(r); chg = true; } } }\n','chg = true; } } }\n','o dia dito no fim deixa de ser confirmado'),
('N13','corrigir.js',"put({ k: 'note', ts: Date.now(), text: s.text.slice(0, 600) });",'','«Guardar como nota» diz que guardou e não guarda'),
('N15','corrigir.js',"R = [...B, { k: 'note', ts: now, text: s.slice(g.index).trim().slice(0, 200), _t: false }]; chg = true;","R = [...B]; chg = true;",'«daqui a 8 horas dou outra vez»: a nota perde-se'),
('N16','corrigir.js','z.end = v.ts; z.ts = v.ts - len;','z.end = v.ts; z.ts = v.ts;','«dormiu meia hora e acordou às 10h15»: sono de 0 minutos'),
('N17','corrigir.js','return { list: (near.length ? near : R).slice(0, 5) };','return { list: R.slice(0, 1) };','«está repetido» com a hora dita: a lista mostra só o mais recente, não o dessa hora'),
('N18','vozfix.js','  oc = vfTwo(oc, L); //','  //','«cinco ml e três ml» por extenso, dois nomes: segunda passagem tirada'),
('N19','corrigir.js',"R = [nt, ...B]; chg = true;","R = B.length ? B : [nt]; chg = true;",'«não comeu o iogurte, mas mamou»: a recusa perde-se'),
('N20','corrigir.js','if (R.length <= 4 && i > 0 &&','if (false && i > 0 &&','um registo sem hora entre outros com hora fica agora, sem perguntar'),
]
import shutil,tempfile
TMP=tempfile.mkdtemp();TT=['corrigir-guardado','doses','medicamentos','percebe']
def run(w): 
    P=[(t,subprocess.run(['node',f'{R}/tests/assistente/{t}.test.js'],env={**os.environ,'PARA':w},capture_output=True,text=True,stdin=subprocess.DEVNULL)) for t in TT if os.path.exists(f'{R}/tests/assistente/{t}.test.js')]
    return [(t,p.returncode,p.stdout.strip().split('\n')[-1][:80]) for t,p in P]
only=sys.argv[2].split(',') if len(sys.argv)>2 else None
if not only or 'BASE' in only: print('BASE',run(R+'/web-beta'),flush=True)
for id,f,a,b,d in M:
    if only and id not in only: continue
    w=f'{TMP}/{id}';shutil.copytree(R+'/web-beta',w);s=open(f'{w}/{f}').read()
    if s.count(a)!=1: print(id,'padrão',s.count(a),'vezes',flush=True);continue
    open(f'{w}/{f}','w').write(s.replace(a,b));r=run(w);bad=[x for x in r if x[1]]
    print(id,'APANHADO' if bad else 'PASSOU',d,'|',bad or '',flush=True)
shutil.rmtree(TMP)
