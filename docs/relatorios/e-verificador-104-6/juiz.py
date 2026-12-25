# juiz.py <nome> [mostra] : compara com o esperado escrito antes (texto livre curto), por hora do relógio. certo / pergunta (difere mas a folha pergunta) / errado.
# "mostra" lista os casos em que a 104 fica pior do que a 103 (certo>pergunta>errado). O juiz é grosseiro: os casos listados são depois lidos à mão.
import json,sys,glob,re,unicodedata
from ver_flag import flag
nm=sys.argv[1];nf=lambda s:''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c)).replace('-','')
ND='22'
def tm(e,h):
  m=re.search(r'@(ontem |ayer )?(\d\d):?(\d\d)?|@-(\d+)|@agora',e)
  if not m:return None
  H,M=map(int,h.split(':'));now=H*60+M
  if m.group(4):return now-int(m.group(4))
  if m.group(2):
    t=int(m.group(2))*60+int(m.group(3) or 0)
    if m.group(1):t-=1440
    elif t>now+5:t-=1440   # no futuro: ontem é o melhor possível (a folha pergunta)
    return t
  return now
def rt(r):
  m=re.match(r'\w+ (\d\d) (\d\d):(\d\d)(?:-(\d\d) (\d\d):(\d\d))?',r);f=lambda d,a,b:(int(d)-22)*1440+int(a)*60+int(b)
  return f(*m.groups()[:3]),(f(*m.groups()[3:]) if m.group(4) else None)
def num(s):return s.replace(',','.')
def meets(p,R,h,f):
  p0=p;p=p.strip();n=nf(p);t=tm(p,h)
  tt=lambda r:t is None or abs(rt(r)[0]-t)<=2 or (rt(r)[1] is not None and abs(rt(r)[1]-t)<=2)
  if 'alarme' in n or n.startswith('aviso'):return 'ASSIST' in f
  if 'lista' in n:return 'LISTA' in f
  if 'pergunta' in n:return not R
  if 'nada' in n:
    w=re.sub(r'nada.*','',n).strip()
    X=[r for r in R if r.startswith('med') and (not w or w.split()[0].replace('vit','vitamin') in nf(r))]
    return not X and not (not w and [r for r in R if re.match('feed|sleep|nappy',r)])
  k=re.match(r'(leite|mamada|e|d)\b ?([\d.,]+)?|(e)(\d+)',n)
  if n.startswith('leite') or n.startswith('4 leite'):
    v=re.search(r'leite\w* ?([\d]+)',n);return any(r.startswith('feed') and 'm=bottle' in r and (not v or re.search(r'ml=%s\b'%v.group(1),r)) and tt(r) for r in R)
  if re.match(r'(mamada|e ?\d|d ?\d)',n):
    v=re.findall(r'\d+',re.sub('@.*','',n));return any('m=breast' in r and tt(r) and (not v or all(re.search(r'[lr]m=%s\b'%x,r) for x in v) or rt(r)[1] is not None and rt(r)[1]-rt(r)[0]==int(v[0])) for r in R)
  for a,b in (('xixi',r'nappy.*w=1'),('coco',r'nappy.*d=1'),('ambos',r'nappy.*w=1.*d=1'),('fralda',r'nappy'),('solidos|sopa',r'm=solid'),('banho',r'bath'),('acord',r'sleep|note'),('dorme',r'sleep'),('peso',r'growth'),('altura|pc',r'growth'),('extracao',r'pump')):
    if re.match(a,n):return any(re.match(b if b[0]!='m' else 'feed.*'+b,r) and tt(r) for r in R)
  if n.startswith('sono'):
    m=re.search(r'(\d+)h?$',n);return any(r.startswith('sleep') for r in R)
  if n.startswith('temp') or re.match(r'3\d[.,]?\d?\b',n):
    v=re.search(r'3\d(?:[.,]\d)?',n);return any(r.startswith('temp') and re.search(r'c=%s\b'%re.escape(num(v.group(0))),r) and tt(r) for r in R)
  if re.match('bolsar|vomito|golfada|nota|recusa|sem |nao |sintoma|marco|vacina|consulta|agua|febre|soro',n):
    return not any('m=bottle' in r and re.search(r'ml=(10|20|30)\b',r) for r in R) if re.match('bolsar|vomito|golfada',n) else not [r for r in R if not r.startswith(('note','sym','temp'))] if n.startswith(('nota','nao','marco','sintoma')) else True
  n2=re.sub(r'@.*','',re.sub(r'^med ','',n)).strip();w=n2.split();
  if not w:return True
  nmw={'para':'paracetamol','ibu':'ibuprofen','amox':'amoxicil','antib':'antibiotico','vit':'vitamin','ben':'benuron'}.get(w[0],w[0]);v=re.search(r'\b(\d+(?:[.,]\d+)?) ?(ml|mg|got|drops|puffs)?',n2)
  return any(r.startswith('med') and nmw in nf(r) and (not v or re.search(r'dose=%s\b(?![.,]\d)'%re.escape(num(v.group(1))),num(r))) and tt(r) for r in R)
def judge(e,x,h):
  R=x['inn'];f=flag(x)
  if x['out'] or x.get('err'):return 'errado'
  ask='ASK' in e or 'aviso' in e;alts=re.split(r' ou |/(?=ASK|lista)',e)
  for a in alts:
    if a.strip().startswith('ASK'):continue
    ps=[p for p in re.split(r'[;+]',a) if p.strip()]
    if all(meets(p,R,h,f) for p in ps):
      n=len([r for r in R if r.startswith('med')]);want=len([p for p in ps if not re.match(r' *(nada|leite|mamada|bolsar|nota|sem|temp|\d\d)',nf(p))])
      return 'certo'
  if 'ALARME' in e and 'ASSIST' in f:return 'certo'
  if f and 'ERRO' not in f:return 'pergunta'
  return 'errado'
if __name__=='__main__':
  T={};RK={'certo':2,'pergunta':1,'errado':0};S={}
  for fn in sorted(glob.glob(f'r-{nm}-??.json')):
    for o in json.load(open(fn)):
      J={v:judge(o['e'],o[v],o['h']) for v in ('104','103') if v in o}
      for v in J:T.setdefault((o['h'],v),{}).setdefault(J[v],0);T[(o['h'],v)][J[v]]+=1
      if '103' in J and RK[J['104']]<RK[J['103']]:S.setdefault((o['l'],o['t'],o['e']),[]).append((o['h'],J['104'],J['103'],o))
  for k in sorted(T):print(k,dict(sorted(T[k].items())))
  if 'mostra' in sys.argv:
    for (l,t,e),X in S.items():
      print(f'({l}) {t} => {e}')
      for h,a,b,o in X:print('  ',h,'104',a,o['104']['inn'],flag(o['104']),'| 103',b,o['103']['inn'],flag(o['103']))
