import json,sys,re
from juiz7 import *
f,rx=sys.argv[1],sys.argv[2]
for o in json.load(open(f)):
    if re.search(rx,o['l']+' '+o['como']+' '+o['t']):
        print('##',o['l'],o['como'],o['t']);r=res(o);print('   AL',o['al'][:200],o['tel']);
        for s in o['s'][:9]: print('   ',s.get('a',''),'|',s['t'][:330],'|D',s['d'],'|',s['ouvi'])
        print('   GRAVADO',short(o['g']), 'toast',o['toast'])
