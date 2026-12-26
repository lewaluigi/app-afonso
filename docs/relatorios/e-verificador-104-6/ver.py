# ver.py <nome> [so-dif] [N] : junta as horas; por frase mostra o que ficou na 104 e na 103 (agrupa horas iguais). so-dif: só onde 104 e 103 diferem
import json,sys,glob,re
import os;HH=os.environ.get('HH','');nm=sys.argv[1];dif='so-dif' in sys.argv;N=next((int(a) for a in sys.argv[2:] if a.isdigit()),0);D={}
for f in sorted(glob.glob(f'r-{nm}-??.json')):
  for o in json.load(open(f)): D.setdefault((o['l'],o['t'],o['e']),{})[o['h']]=o
def flag(x):
  s=' '.join(x.get('seen',[]));s0=(x.get('seen') or [''])[0];F=[]
  if re.search(r'Qual destes regist|Não encontrei esse|Which of these|Cuál de estos|Lequel de ces|find that record|No encontr|pas trouv',s0):F.append('LISTA')
  elif re.search(r'Ainda não foi dado|Not given yet|Aún no se ha dado|Pas encore donn',s0):F.append('MAIS')
  elif re.search(r'^(Perguntar|Ask|Preguntar|Demander|Poser)',s0):F.append('ASSIST')
  elif re.search(r'[Qq]ual foi a dose|bem a dose|[Ww]hat (was the )?dose|dosis|[Qq]uelle.*dose|the dose',s0):F.append('?dose')
  if re.search(r'Percebi mal|Got it wrong',s) or F==[]:pass
  if F==[] and re.search(r' de \d+ \| | 1 of \d| 1 sur \d|\d de \d$|\d of \d$|\d sur \d$',s0):F.append('?')
  if x.get('errs'):F.append('ERRO '+str(x['errs']))
  if x.get('err'):F.append('EXC '+x['err'][:60])
  return ' '.join(F)
def one(x,h):
  r=[]
  for i in x['inn']:
    i=i.replace('name=','').replace('dose=','').replace('note text=','N:').replace(' 22 ',' ')
    i=re.sub(r'\b'+h+r'\b','AGORA',i);r.append(i)
  return (' ## '.join(sorted(r)) or '(nada)')+(' SAIU '+' ## '.join(x['out']) if x['out'] else '')+('  ['+flag(x)+']' if flag(x) else '')
n=0
for (l,t,e),H in D.items():
  rows=[]
  for v in ('104','103','102'):
    G={}
    for h,o in H.items():
      if v in o and (not HH or h[:2] in HH):G.setdefault(one(o[v],h),[]).append(h[:2])
    if G:rows.append((v,G))
  if dif and len(rows)>1 and all(one(o['104'],h)==one(o['103'],h) for h,o in H.items()):continue
  n+=1;print(f'({l}) {t}  => {e}')
  for v,G in rows:
    for r,h in G.items():print(f'   {v} {",".join(h) if len(H)>1 else ""} {r}')
  if N:
    o=next(iter(H.values()));print('      F:',(o['104']['seen'] or [''])[0].replace('\n',' ')[:N])
print(n,'mostradas de',len(D))
