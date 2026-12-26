# V104 fica numa cópia com o erro: mostra se os erros que passaram mudam mesmo a app. python3 mutefeito.py <cópia>
import subprocess,sys,os,shutil,tempfile,json
s=open('erros.py').read().split('import shutil')[0];exec(s);TMP=tempfile.mkdtemp()
T={'N2':'dei 5 ml de brufen e cuspiu 2 ml','N10':'brufen 5 ml às 16h, mas foi ontem','N15':'dei 4 ml de brufen às 14h, daqui a 8 horas dou outra vez','N18':'brufen e ben-u-ron, cinco e três ml','N19':'não comeu a sopa às 12h30, mas mamou às 15h','N20':'brufen 2 ml às 8h, ben-u-ron 3 ml às 12h, brufen 2 ml às 16h'}
open(TMP+'/f.txt','w').write('\n'.join('pt|0|'+x for x in T.values()))
def go(w,id):
    subprocess.run(['node','correr.js','104',TMP+'/f.txt'],env={**os.environ,'V104':w,'FILTRO':T[id][:30],'SAIDA':TMP+'/o.json'},capture_output=True);o=json.load(open(TMP+'/o.json'))[0]['104'];return [x[:260] for x in o['seen']],o['inn']
for id,f,a,b,d in M:
    if id not in T: continue
    w=TMP+'/'+id;shutil.copytree(R+'/web-beta',w);s=open(w+'/'+f).read();open(w+'/'+f,'w').write(s.replace(a,b));A,B=go(R+'/web-beta',id),go(w,id)
    print(id,d,'| muda a app:',A!=B,'\n   antes ',A[1],'\n   depois',B[1],flush=True)
shutil.rmtree(TMP)
