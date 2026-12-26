import re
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
