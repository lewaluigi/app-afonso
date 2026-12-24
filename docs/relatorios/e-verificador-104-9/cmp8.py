import json,sys,re
from juiz7 import *
Y,Z,B=[json.load(open(f'r-{sys.argv[1]}-{v}.json')) for v in('y','z','103')]
for i,o in enumerate(Y):
    if re.search(sys.argv[2],o['t']):
        print(o['l'],o['como'],'«'+o['t']+'»')
        for n,V in(('y',Y),('z',Z),('103',B)):
            p=V[i]; print('   ',n,'AVISO' if p['al'] else '-----','| ao dizer:',short(p['g0']),'| fim:',short(p['g']),'| log',str(p.get('log'))[:200])
            for s in p['s']:
                t=s['t']
                if t.startswith('Perguntar') : t='[aviso] '+' '.join(re.findall(r'Não conheço.*?\?.*?(?=\|)',t))
                print('         >',t[:330],s.get('ouvi') or '',s.get('dose') or '',s.get('d') or '')
