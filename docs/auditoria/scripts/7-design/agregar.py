import json,re,collections
tags=['pt-day','pt-night','pt-deep','pt-dawn','pt-BR-day','pt-BR-night','en-day','en-night','en-deep','es-day','es-night','fr-day','fr-night','fr-day-xl']
D={t:json.load(open(t+'.json')) for t in tags}
def norm(e): return re.sub(r'\[(edit|babydel|bag)[^\]]*\]','',e).replace('.appear','').replace('.tick','')
for mode in ['day','night','deep','dawn']:
    agg=collections.OrderedDict()
    for t,d in D.items():
        if t.split('-')[-1]!=mode and not (mode=='day' and t=='fr-day-xl'): continue
        for s,v in d['screens'].items():
            for c in v['contrast']:
                k=(norm(c['el']),c['fg'],c['bg'])
                a=agg.setdefault(k,[c['cr'],c['t'],s,t,c['fs'],0]); a[5]+=1
    print('=== CONTRAST',mode,len(agg))
    for k,a in sorted(agg.items(),key=lambda x:x[1][0]): print(a[0],k[0][:60],'fg',k[1],'bg',k[2],'fs',a[4],repr(a[1][:28]),a[3],a[2],'n=%d'%a[5])
for key in ['small','cut','off']:
    agg=collections.OrderedDict()
    for t,d in D.items():
        for s,v in d['screens'].items():
            for c in v[key]:
                k=(norm(c['el']),) if key=='small' else (norm(c['el']),c['t'][:45])
                a=agg.setdefault(k,[c,s,t,set()]); a[3].add(t)
    print('===',key.upper(),len(agg))
    for k,a in agg.items(): print(k[0][:70],{x:y for x,y in a[0].items() if x!='el'},a[1],a[2],'tags=%d'%len(a[3]), ','.join(sorted(a[3]))[:80] if len(a[3])<6 else '')
