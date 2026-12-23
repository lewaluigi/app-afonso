# Erros de propósito numa segunda cópia. python3 mut.py <cópia> [ids]
import subprocess,sys,re,os
R=sys.argv[1];W=R+'/web-beta/'
M=[
('M1','periodos.js',"d.rec && !d.today","d.rec",'numeros,respostas','hoje entra na média'),
('M2','periodos.js',"if (p && s[0] <= p[1]) p[1]","if (false) p[1]",'numeros,respostas','sonos sobrepostos somam duas vezes'),
('M3','periodos.js',"pdDayAdd(C.now, 1 - n)","pdDayAdd(C.now, -n)",'numeros,respostas','7 dias são 8'),
('M5','app.js',"list('growth').find(x => +x[key] > 0)","list('growth').slice().reverse().find(x => +x[key] > 0)",'numeros,respostas','última medição passa a ser a primeira'),
('M6','extras.js',"const doses = medDoses(P.from, P.to)","const doses = medDoses(P.from, P.to).slice(0, 60)",'numeros,respostas','PDF corta a medicação em silêncio às 60 tomas'),
('M7','corrigir.js',"if (r.k === 'med' && ch.name != null && !O.length && !onlyName) continue;","",'medicamentos,percebe','um nome sem registo muda o de outro medicamento'),
('M8','corrigir.js',"at.exact ? 10 : 29","at.exact ? 200 : 200",'medicamentos,percebe','«das 5» aceita registos a 3 horas de distância'),
('M9','nlu.js',"alt.every(w => T.includes(w)","alt.some(w => T.includes(w)",'medicamentos,respostas','basta uma palavra do nome do medicamento'),
('M10','app.js'," || typeof pdEnd !== 'function'","",'dados-atualizar-partida','não deteta a falta de periodos.js'),
('M11','sw.js',"'periodos.js', ","",'dados-atualizar-partida,sw-apk','periodos.js fora da cópia sem rede'),
('M12','corrigir.js',"const o = { ...cur }; for (const k of scDiff(h.r, h.o)) { if (h.o[k] === undefined) delete o[k]; else o[k] = h.o[k]; }","const o = { ...h.o };",'medicamentos,percebe,corrigir','corrigir apaga o que mudou entretanto noutro telemóvel'),
('M13','corrigir.js',"${q.unsure ? `<button","${false ? `<button",'medicamentos,percebe,corrigir','«Corrigir» passa a botão principal quando há dúvida'),
]
for id,f,a,b,t,d in M:
    if not t or (len(sys.argv)>2 and id not in sys.argv[2].split(',')): continue
    s=open(W+f).read(); n=s.count(a)
    if n!=1: print(id,'padrão',n,'vezes',flush=True); 
    if n<1: continue
    open(W+f,'w').write(s.replace(a,b,1))
    try: r=subprocess.run(['node','tools/verificar.js','--parte',t,'--trabalhos','2','--saida',os.environ.get('SAIDA','/tmp')+'/mut-'+id],cwd=R,capture_output=True,text=True); 
    finally: open(W+f,'w').write(s)
    o=[l.strip() for l in r.stdout.splitlines() if l.strip()]
    print(id,'APANHADO' if r.returncode else 'PASSOU',d,'|',t,'|',' / '.join(o[-4:])[:400],flush=True)
