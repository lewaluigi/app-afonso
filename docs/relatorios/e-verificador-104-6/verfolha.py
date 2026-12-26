# verfolha.py <json> <texto> [n]: folhas completas de uma frase
import json,sys
for o in json.load(open(sys.argv[1])):
  if sys.argv[2] in o['t']:
    for v in ('104','103','102'):
      if v in o:print(v,o['h'],o['t'],'\n   ',o[v]['inn'],'\n    '+'\n    >> '.join(s.replace('\n',' ')[:int(sys.argv[3]) if len(sys.argv)>3 else 420] for s in o[v]['seen']))
