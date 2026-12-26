import json
T=['lb','oz','kg','cm','pound','ounce','gram','kilo','libr','onça','onza','livre','onc']
for f in ('a1','a2','a3','a4'):
    q,s,v=[json.load(open(f'{f}-{x}.json')) for x in 'qsv']
    r=json.load(open(f+'-r.json')) if f!='a4' else [None]*len(s)
    k=lambda x:' ; '.join(sorted(y.replace(' @22 ',' @') for y in x['g']))+(' PRE '+x['pre'] if x.get('pre') else '')+(' ERRO' if x['errs'] or x.get('exc') else '')+(' OUVI '+','.join(x['ouvi']) if x['ouvi'] else '')
    for i in range(0,len(s),2):
        a,b,c,d=q[i],s[i],s[i+1],v[i]
        if f=='a4' or k(a)!=k(b) or k(b)!=k(c) or (r[i] and k(r[i])!=k(b)):
            print(f,b['l'],b['b'],b['t'],'| 7c8:',k(b),('PERG '+b['ask'][0][:60]) if b['ask'] else '','| 85c:','=' if k(a)==k(b) else k(a),'| 103:','=' if k(d)==k(b) else k(d),'' if k(b)==k(c) else '| TALK: '+k(c))
