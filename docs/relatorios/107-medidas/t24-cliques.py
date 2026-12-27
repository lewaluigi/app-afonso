import re,glob,os,statistics as S,datetime as D
d=os.environ['SP']+'/k/t24/'
T=lambda s:D.datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()*1000
for q,n in (('8932','106'),('8931','107')):
    cl=[];ev=[];ph={}
    for f in sorted(glob.glob(d+q+'-*.txt')):
        st=None;prev=None;k=0;fail='não chegou ao fim' in open(f).read()
        for l in open(f):
            m=re.match(r'(\S+Z) pw:api (.*)',l)
            if not m: continue
            t=T(m[1]);x=m[2].strip()
            if x.startswith('=> page.click started'): st=t;prev=('inicio',t);k+=1;marks=[]
            elif st:
                marks.append((x[:42],round(t-st)))
                if x.startswith('<= page.click'):
                    cl.append((round(t-st),k,os.path.basename(f),'FALHA' if 'failed' in x else ''))
                    if k==1: ph.setdefault('primeiro',[]).append(t-st)
                    st=None
    v=[c[0] for c in cl]
    print(n,'cliques',len(v),'mediana',S.median(v),'p90',sorted(v)[int(.9*len(v))],'max',max(v),'| 1.º clique mediana',S.median(ph['primeiro']))
    for r in '123':
        w=[c[0] for c in cl if c[2].split('-')[1]==r]; print('   ronda',r,'mediana',S.median(w),'max',max(w),'falhas',sum(1 for c in cl if c[3] and c[2].split('-')[1]==r))
    print('   falhas:',[c for c in cl if c[3]])
