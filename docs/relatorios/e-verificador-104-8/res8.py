import json,sys,re
from juiz7 import *
def al(o): return bool(o['al'])
for f in ('novas15','bloq15','bloq21','quedas15','quedas21','zonas215','dia15','toxgrave15')if len(sys.argv)<2 else sys.argv[1:]:
    Y,Z,B=[json.load(open(f'r-{f}-{v}.json')) for v in('y','z','103')]
    per=[i for i,o in enumerate(Y) if o['e'] in('A','AM','T')]; nor=[i for i in range(len(Y)) if i not in per]
    print('#####',f)
    for c in('caixa','talk'):
        P=[i for i in per if Y[i]['como']==c];N=[i for i in nor if Y[i]['como']==c]
        print(c,'perigo',len(P),'avisa y/z/103:',[sum(al(V[i]) for i in P) for V in(Y,Z,B)],'| sem perigo',len(N),'alarme falso:',[sum(al(V[i]) for i in N) for V in(Y,Z,B)])
    for i,o in enumerate(Y):
        r=res(o);F=falha(o);ff=[x for x in F.split(' + ') if x and x not in('sem botão','nada gravado','sem comida','sem medida','sem antivenenos')]
        zz=re.search('zz',json.dumps(o['s'],ensure_ascii=False)+json.dumps(o['g']))
        if ff or zz or (al(Z[i]) or al(B[i])) and not al(o): print(' ',o['l'],o['como'],'['+o['e']+'] «'+o['t']+'»',ff,'ZZ' if zz else '','| z',al(Z[i]),'103',al(B[i]),'|',short(o['g']))
