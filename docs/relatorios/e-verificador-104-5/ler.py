# ler.py <nome> [N] : frases em que a 104 não ficou como o esperado, com a 103 ao lado
import json,sys
n=sys.argv[1];N=int(sys.argv[2]) if len(sys.argv)>2 else 0;T={}
R=json.load(open(n+'.json'))
for o in R:
  V=[k for k in ('104','103','102') if k in o]
  for v in V: T.setdefault(v,{}).setdefault(o[v]['j'],0);T[v][o[v]['j']]+=1
  if o[V[0]]['j']!='certo':
    print(f"[{o['l']}] {o['t']}\n   esp {o['e']}")
    for v in V: x=o[v];print(f"   {v} {x['j']}: {' ## '.join(x.get('inn') or []) or x.get('err','(nada)')}"+(' ERROS '+str(x['errs']) if x.get('errs') else ''))
    if N: print('      ',' >> '.join(o[V[0]].get('seen',[]))[:N].replace('\n',' '))
print(len(R),T)
