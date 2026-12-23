# python3 mut.py <cópia> : erros de propósito, um de cada vez
import subprocess,sys,os
R=sys.argv[1];W=R+'/web-beta/';A='corrigir-guardado,medicamentos,percebe'
M=[
('E1','corrigir.js','m[1] ? ago(2)','m[1] ? ago(1)',A,'anteontem lido como ontem'),
('E2','corrigir.js','[5, 12.5], [12, 20]','[0, 24], [12, 20]',A,'«de manhã» é o dia inteiro'),
('E3','corrigir.js','if (bot !== br && !sol) R =','if (false) R =',A,'biberão e peito trocados ao apagar'),
('E4','corrigir.js',"(/ml\\b/i.test(d) ? 15 : 25)","(/ml\\b/i.test(d) ? 150 : 250)",A+',doses','corrigir para 25 ml sem aviso'),
('E5','corrigir.js','const h = SC.H[SC.i], del = SC.q.del;','const h = SC.H[0], del = SC.q.del;',A+',corrigir','«É outro registo?» escolhido, mas grava no primeiro'),
('E6','corrigir.js','if (!amt && !(at && at.ts != null)) for','if (false) for',A,'«o biberão de 90» apaga o mais recente'),
('E7','corrigir.js','const at = scAt(L, q.x), f =','const at = null, f =',A,'apagar não olha para a hora dita'),
('E8','vozfix.js',"cat === 'time' && mlen === 1 && /^(nao|no)$/","cat === 'time' && mlen === 9 && /^(nao|no)$/",A+',doses','fica a hora negada'),
('E9','ledger.js','th ? mg[1].replace(\'p\', \'\')','th ? mg[1].replace(\'p\', \'\').slice(0, -1)',A+',doses','1.250 mg fica 125 mg'),
('E10','nlu.js','else if (medAsk) ent.medOther = medAsk;','',A+',respostas','«já dei X» volta a responder com outro'),
('E11','corrigir.js',"if (r.k === 'med' && ch.name != null && !O.length && !onlyName) continue;","",A,'um nome sem registo muda o de outro medicamento'),
('E12','extras.js',"const doses = medDoses(P.from, P.to)","const doses = medDoses(P.from, P.to).slice(0, 60)",'numeros,respostas','PDF corta a medicação às 60 tomas'),
('E13','corrigir.js',"const o = { ...cur }; for (const k of scDiff(h.r, h.o)) { if (h.o[k] === undefined) delete o[k]; else o[k] = h.o[k]; }","const o = { ...h.o };",A+',corrigir','corrigir apaga o que mudou entretanto noutro telemóvel'),
('E14','sw.js',"'periodos.js', ","",'dados-atualizar-partida,sw-apk','periodos.js fora da cópia sem rede'),
]
env=dict(os.environ)
def run(t,id): return subprocess.run(['node','tools/verificar.js','--parte',t,'--trabalhos','2','--saida',os.environ['SAIDA']+'/'+id],cwd=R,capture_output=True,text=True)
only=sys.argv[2].split(',') if len(sys.argv)>2 else None
if not only or 'BASE' in only:
    r=run(A+',corrigir,doses,respostas,numeros,dados-atualizar-partida,sw-apk','BASE');print('BASE',r.returncode,' / '.join([l.strip() for l in r.stdout.splitlines() if l.strip()][-6:])[:700],flush=True)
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
