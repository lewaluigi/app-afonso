# SAIDA=<pasta> python3 erros.py <cópia da árvore> [ids] : erros de propósito, um de cada vez, nas zonas mudadas entre 3443025 e 00fcd4c
import subprocess,sys,os
R=sys.argv[1];W=R+'/web-beta/';A='corrigir-guardado,medicamentos,percebe'
M=[
('M1','corrigir.js','return { is: range(ago(n), -1), rest: cut(g, g[0].length) }; } }','return { is: range(ago(n - 1), -1), rest: cut(g, g[0].length) }; } }',A,'«há dois dias» lido como ontem'),
('M2','ledger.js','if (th) big3 = true;','',A+',doses','«1.250 mg» deixa de ser perguntado'),
('M3','corrigir.js','.slice(q.back ? 1 : 0);','.slice(0);',A,'«o penúltimo» corrige o último'),
('M4','corrigir.js','if (nap === night) return R;','return R;',A,'a sesta volta a poder ser o sono da noite'),
('M5','corrigir.js','if (R.length > back + 1 && !back && !Q.last','if (false && !Q.last',A,'apagar na dúvida deixa de perguntar qual'),
('M6','vozfix.js','VF_ASK = true; return \'\';','return \'\';',A+',doses','en/fr: dose negada tirada sem perguntar'),
('M7','corrigir.js','if (q.first) { pool.sort((a, b) => a.ts - b.ts);','if (q.first) { pool.sort((a, b) => b.ts - a.ts);',A,'corrigir «o primeiro de ontem» muda o último'),
('M8','corrigir.js','if (q0.first) R = R.sort((a, b) => a.ts - b.ts)','if (q0.first) R = R.sort((a, b) => b.ts - a.ts)',A,'apagar «o primeiro de ontem» apaga o último'),
('M9','nlu.js',"|| /\\b(?:(?:mais|menos) leite|","|| /\\b(?:(?:xx|yy) leite|",A+',respostas','«mais leite do que ontem» volta a contar mamadas'),
('M10','corrigir.js','const f = range(t0, h); if (!only) f.or','const f = range(t0, h); f.or',A,'«o brufen desta manhã» sem registo hoje vai buscar o de ontem'),
('M11','corrigir.js','&& (!has || has(r.ts) || has(r.end))','',A,'«acordou às 7, não às 6» deixa de procurar o das 6'),
('M12','corrigir.js','new Date(ago(n)).getDate() === +g[1]','new Date(ago(n)).getDate() === +g[1] - 1',A,'«do dia 20» lido como dia 19'),
]
env=dict(os.environ)
def run(t,id): return subprocess.run(['node','tools/verificar.js','--parte',t,'--trabalhos','1','--saida',os.environ['SAIDA']+'/'+id],cwd=R,capture_output=True,text=True,stdin=subprocess.DEVNULL)
only=sys.argv[2].split(',') if len(sys.argv)>2 else None
if not only or 'BASE' in only:
    r=run(A+',corrigir,doses,respostas','BASE');print('BASE',r.returncode,' / '.join([l.strip() for l in r.stdout.splitlines() if l.strip()][-7:])[:900],flush=True)
for id,f,a,b,t,d in M:
    if only and id not in only: continue
    s=open(W+f).read();n=s.count(a)
    if n!=1: print(id,'padrão',n,'vezes',flush=True)
    if n<1: continue
    open(W+f,'w').write(s.replace(a,b,1))
    try: r=run(t,id)
    finally: open(W+f,'w').write(s)
    o=[l.strip() for l in r.stdout.splitlines() if l.strip()]
    print(id,'APANHADO' if r.returncode else 'PASSOU',d,'|',t,'|',' / '.join(l for l in o if '✗' in l or 'FALH' in l.upper())[:330],flush=True)
