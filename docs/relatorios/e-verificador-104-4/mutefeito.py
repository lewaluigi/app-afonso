# V104 aponta para a cópia com o erro: mostra se o erro muda mesmo o que a app faz. python3 mutefeito.py <cópia>
import re,subprocess,sys,os
s=open('erros.py').read().split('env=dict')[0];exec(s)
T={'M2':('doses.js','d.txt','1.000 mg de paracetamol às'),'M7':('frases.js','a-pt.txt','corrige o primeiro biberão de ontem'),'M8':('frases.js','a-pt.txt','apaga o primeiro brufen de ontem'),'M9':('perguntas.js',None,'mais leite ontem'),'M10':('frases.js','m.txt','.'),'M11':('frases.js','m.txt','.'),'M12':('frases.js','m.txt','.')}
for id,f,a,b,t,d in M:
    if id not in T: continue
    s0=open(W+f).read(); g,x,r=T[id]
    cmd=['node',g,'104']+([x] if x else [])+[r]
    e=dict(os.environ,TUDO='1',N='160')
    def go(): return subprocess.run(cmd,capture_output=True,text=True,stdin=subprocess.DEVNULL,env=dict(e,V104=W)).stdout
    A=go(); open(W+f,'w').write(s0.replace(a,b,1))
    try: B=go()
    finally: open(W+f,'w').write(s0)
    print('==',id,d,'| muda o resultado:',A!=B);
    if A!=B: print(B[:700])
