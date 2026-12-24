import json,sys
A,Y,B=[json.load(open(f'{sys.argv[1]}-{v}.json')) for v in('p','y','103')]
for a,y,b in zip(A,Y,B):
    if a['v']!='ok' or '-v' in sys.argv: print(a['v'],a['l'],a['b'],a['como'],'«'+a['t']+'» esp',a['e'],'\n    p:',a['g'],'| perguntas',[x[:130] for x in a['ask']],a.get('exc','')[:200],'| fim',a.get('fim','')[:90],'\n    y:',y['g'],'\n  103:',b['g'])
