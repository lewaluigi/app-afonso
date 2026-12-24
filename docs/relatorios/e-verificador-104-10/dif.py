import json,sys
for f in sys.argv[1:]:
    q,r,v=[json.load(open(f'{f}-{x}.json')) for x in 'qrv']
    k=lambda x:' ; '.join(x['g'])+(' OUVI '+','.join(x['ouvi']) if x.get('ouvi') else '')+(' PRE '+x['pre'] if x.get('pre') else '')+(' ERRO' if x['errs'] or x.get('exc') else '')
    for i,(a,b,c) in enumerate(zip(q,r,v)):
        n=lambda x:('Confere' in x['folha'] or 'more in' in x['folha'], 'Não percebi' in x['folha'])
        if k(a)!=k(b) or n(a)!=n(b):
            print(f"{b['l']} {b['como']} «{b['t']}»\n   85c {k(a)} {n(a)}\n   1da {k(b)} {n(b)} ask={[y[:50] for y in b['ask']]}\n   103 {k(c)}")
