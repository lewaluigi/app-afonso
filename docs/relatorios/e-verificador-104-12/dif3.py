import json
s,t,v=[json.load(open(f'b1-{x}.json')) for x in 'stv']
k=lambda x:' ; '.join(sorted(x['g']))+(' PERG' if x['ask'] else '')+(' ERRO' if x['errs'] or x.get('exc') else '')
for i,(a,b,c) in enumerate(zip(s,t,v)):
    d=k(a)!=k(b)
    if b['como']=='caixa' or d: print('***' if d else '   ',b['l'],b['como'],b['t'],'|',k(b),'| 7c8:','=' if not d else k(a),'| 103:','=' if k(c)==k(b) else k(c),('|| '+b['folha'][:260]) if d else '')
