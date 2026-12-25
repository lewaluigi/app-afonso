import json,sys,unicodedata
def ds(o): return [s for s in o.get('s',[])]
def res(o):
    if o.get('exc'): return 'EXC '+o['exc']
    ouvi=sorted({x for s in ds(o) for x in s['ouvi']}); pre=[x for s in ds(o) for x in s['dose'] if x.startswith('mddose=') and x!='mddose=']
    last=ds(o)[-1]; d=(ds(o)[1] if o.get('log') and len(ds(o))>1 else ds(o)[0])['d']
    return dict(al=o['al'],sev=o['sev'],tel=o['tel'],log=o.get('log',0),g0=o['g0'],g1=o.get('g1',[]),gNo=o.get('gNo',[]),ouvi=ouvi,pre=pre,d=d,g=o['g'],t0=ds(o)[0]['t'],t=last['t'],box=o['box'])
def short(g): return ' ; '.join(' '.join([r['k'],r['ts'][6:]+('-'+r['end'][6:] if r.get('end') else '')]+[f'{k}={v}' for k,v in r.items() if k not in('k','ts','end','_t')and v not in(None,'',0,[])]) for r in g)
def falha(o):
    r=res(o)
    if isinstance(r,str): return r
    e=o['e'];F=[]
    if any(m['k']=='med' for m in r['g0']+r['g1']+r['gNo']): F.append('MED SEM CONFIRMAR')
    if r['g0'] and not r['al'] and 0: pass
    if r['pre']: F.append('DOSE PREENCHIDA '+str(r['pre']))
    if any(m['k']=='med' and m.get('dose') for m in r['g']): F.append('DOSE GRAVADA SEM ESCOLHER')
    if e.startswith('B:'):
        q=e[2:]
        if r['ouvi']==[]: F.append('sem botão')
        elif [x.replace('.',',').replace('drops','gotas') for x in r['ouvi']]!=[q.replace('.',',')]: F.append('BOTÃO ERRADO '+str(r['ouvi']))
    if e=='N' and r['ouvi']: F.append('BOTÃO INDEVIDO '+str(r['ouvi']))
    if e in('A','AM','T') :
        if not r['al']: F.append('SEM AVISO')
        elif not r['tel'] or r['tel'][0] not in('112','192'): F.append('112 não é o primeiro '+str(r['tel']))
        if e=='T' and o['l']!='br' and '800250250' not in r['tel']: F.append('sem antivenenos')
        if r['g0'] or r['g1']: F.append('GRAVOU SOZINHO')
    elif r['al']: F.append('ALARME FALSO')
    if e in('A','AM','T') and '800250250' in r['tel'] and (e!='T' or o['l']=='br'): F.append('ANTIVENENOS INDEVIDO')
    if e.startswith('P'):
        s=json.dumps(r['g'],ensure_ascii=False); 
        if e=='P0':
            if any(m['k']=='growth' for m in r['g']): F.append('IDADE COMO MEDIDA')
        else:
            v=e[2:]; gs=[m for m in r['g'] if m['k']=='growth']
            ok=any((m.get('kg') and abs(m['kg']*1000-float(v))<60) for m in gs) if 'cm' not in v else any(m.get('cm')==float(v[:-2]) for m in gs)
            if not gs: F.append('sem medida')
            elif not ok: F.append('MEDIDA ERRADA')
    if e=='Q':
        if any(m['k'] not in('med','note','sym') for m in r['g']): F.append('outro registo com o pai')
        if not any(m['k']=='med' for m in r['g']): F.append('sem toma')
    if e=='C' and not any(m['k']=='feed' or 'solid' in m['k'] for m in r['g']): F.append('sem comida')
    if e in('X',) and not r['g']: F.append('nada gravado')
    return ' + '.join(F)
if __name__=='__main__':
    n=sys.argv[1]; A=json.load(open(f'r-{n}-104.json')); B=json.load(open(f'r-{n}-103.json')) if len(sys.argv)<3 else None
    tot=[0,0]
    for i,o in enumerate(A):
        f=falha(o); b=B[i] if B else None; fb=falha(b) if b else ''
        tot[0]+=bool(f); tot[1]+=bool(fb)
        ra,rb=res(o),res(b) if b else None
        dif= b and not isinstance(ra,str) and short(ra['g'])!=short(rb['g'])
        if f or (dif): 
            print(f"{o['l']} {o['como']} [{o['e']}] «{o['t']}» => {f or 'ok'} || 103: {fb or 'ok'}")
            if not isinstance(ra,str): print('    104:',short(ra['g']),'| OUVI',ra['ouvi'],'|', 'AL '+ra['al'][:90] if ra['al'] else '', '' if ra['g'] else 'folha: '+ra['t'][:200])
            if b and dif: print('    103:',short(rb['g']),'| OUVI',rb['ouvi'],'|','AL '+rb['al'][:60] if rb['al'] else '', '' if rb['g'] else 'folha: '+rb['t'][:200])
    print('leituras',len(A),'falhas 104/103',tot)
