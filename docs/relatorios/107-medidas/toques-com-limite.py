import re,glob,os,statistics as S,datetime as D
T=lambda s:D.datetime.fromisoformat(s.replace('Z','+00:00')).timestamp()*1000
for v in ('antes','depois'):
    r=[];fs=glob.glob(os.environ['D']+f'/{v}-*.txt');f=0
    for p in fs:
        t=open(p,errors='replace').read(); f+='✗' in t; st=None
        for l in t.split('\n'):
            m=re.match(r'(\S+Z) pw:api (.*)',l)
            if not m: continue
            x=m[2].strip()
            if 'page.click started' in x: st=T(m[1]);alvo=''
            elif st and 'waiting for locator' in x: alvo=x
            elif st and x.startswith('<= page.click'):
                if '#view' in alvo and 'summary' not in alvo: r.append(T(m[1])-st)
                st=None
    r.sort(); print(v,'corridas',len(fs),'com falha',f,'| toques com limite',len(r),'mediana',round(S.median(r)),'p90',round(r[int(.9*len(r))]),'max',round(r[-1]),'ms')
