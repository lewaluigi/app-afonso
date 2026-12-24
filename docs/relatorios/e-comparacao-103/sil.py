import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
exec(open('./dif.py').read().split("if __name__")[0])
def sil(z):
    o=[]
    for q in z:
        if q[0]=='DERRADA': o.append('dose')
        if len(q)==3 and q[0]=='dcerta' and q[2]=='NERRADO': o.append('nome')
        if len(q)==3 and q[1]=='HERRADA': o.append('hora'+('*' if q[0]=='dcerta' else ''))
        if q[0]=='NADA': o.append('nada')
    return o
ca,cb=collections.Counter(),collections.Counter()
for a,b in zip(A,B):
    if a['c'].startswith('ver'): continue
    x,y=sil(cls(a,a['r'])),sil(cls(b,b['r'])); ca.update(x); cb.update(y)
    if set(y)-set(x) and (a['m']==a.get('m')):
        print(y,x,a['l'],a['m'],a['t'][:230],'| V',[(q['nome'],q['dose'],q.get('h')) for q in a['tomas']],'| 104',[(t['name'],t['dose'],t['h'],len(t['avisos'])) for t in b['r']['tomas']],'| 103',[(t['name'],t['dose'],t['h']) for t in a['r']['tomas']])
print(ca,cb)
