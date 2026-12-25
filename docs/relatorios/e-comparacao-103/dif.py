import json,re,unicodedata,sys,collections
S='./'
A=json.load(open(S+(sys.argv[1] if len(sys.argv)>1 else 'c103.json'))); B=json.load(open(S+(sys.argv[2] if len(sys.argv)>2 else 'c104.json')))
fl=lambda s:re.sub('[^a-z0-9]+','',unicodedata.normalize('NFD',str(s or '').lower()).encode('ascii','ignore').decode())
def num(s):
    m=re.search(r'\d+(?:[.,]\d+)?',str(s or '')); return float(m[0].replace(',','.')) if m else None
def nm(a,b): a,b=fl(a),fl(b); return bool(a and b and (a in b or b in a or a[:4]==b[:4]))
HA=re.compile('hora|time|heure',re.I)
def cls(f,r):
    if r.get('erro'): return [('ERRO',)]
    C=list(r['tomas']); av=r['avisos']; out=[]
    for g in f['tomas']:
        i=next((i for i,x in enumerate(C) if nm(x['name'],g['nome']) and num(x['dose'])==num(g['dose']) and (not g.get('h') or x['h']==g['h'])),-1)
        if i<0: i=next((i for i,x in enumerate(C) if nm(x['name'],g['nome'])),-1)
        if i<0: i=next((i for i,x in enumerate(C) if not any(nm(x['name'],y['nome']) for y in f['tomas'] if y is not g)),-1)
        if i<0: out.append(('aviso' if av else 'linha' if r.get('linha') else 'NADA',)); continue
        x=C.pop(i); d='dvazia' if not x['dose'] else 'dcerta' if not g['dose'] or num(x['dose'])==num(g['dose']) else 'DERRADA'
        h='hcerta' if not g.get('h') or x['h']==g['h'] else 'hperg' if any(HA.search(a) for a in x['avisos']) else 'HERRADA'
        n='' if nm(x['name'],g['nome']) else 'nvazio' if not x['name'] else 'NERRADO'
        out.append((d,h,n))
    for x in C: out.append(('extra',))
    return out
if __name__=='__main__':
    assert [(a['l'],a['m'],a['t']) for a in A]==[(b['l'],b['m'],b['t']) for b in B]
    T=collections.Counter(); L=collections.defaultdict(list); cont=[collections.Counter(),collections.Counter()]
    for a,b in zip(A,B):
        if a['c'].startswith('ver'): continue
        x,y=cls(a,a['r']),cls(b,b['r'])
        for c,z in zip(cont,(x,y)):
            for q in z:
                for w in q: c[w]+=1
        if x!=y:
            T[(str(x),str(y))]+=1; L[(str(x),str(y))].append((a['l'],a['m'],a['t'],a['tomas'],[(t['name'],t['dose'],t['h'],t['avisos']) for t in a['r']['tomas']],[(t['name'],t['dose'],t['h'],t['avisos']) for t in b['r']['tomas']]))
    print(cont[0]);print(cont[1]); print(sum(T.values()))
    bad=lambda s:[w for w in('DERRADA','HERRADA','NERRADO','NADA','ERRO',"'linha'","'extra'") if s.count(w)]
    for (x,y),n in T.most_common():
        w=[k for k in('DERRADA','HERRADA','NERRADO','NADA','ERRO',"'linha'","extra") if y.count(k)>x.count(k)]
        if w:
            for e in L[(x,y)]: print(w,x,'->',y,'\n   ',e[0],e[1],e[2][:260],'\n    V',[(q['nome'],q['dose'],q.get('h')) for q in e[3]],'\n    103',str(e[4])[:260],'\n    104',str(e[5])[:260])
