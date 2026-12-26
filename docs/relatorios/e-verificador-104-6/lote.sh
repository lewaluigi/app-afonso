# lote.sh <nome> <ficheiro> <versões> <HH:MM> : duas metades em paralelo (2 browsers), junta em r-<nome>-<HH>.json
export NODE_PATH=/opt/node-tools/node_modules S=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad; export V104=${V104:-$S/ver104f/web-beta} V103=$S/v103p/web-beta V102=$S/v102p/web
cd "$(dirname "$0")"; o=r-$1-${4%%:*}; PARTE=0/2 node corre6.js $3 $2 $4 $o.a.json & PARTE=1/2 node corre6.js $3 $2 $4 $o.b.json & wait
python3 - $o <<'P'
import json,sys
o=sys.argv[1];a=json.load(open(o+'.a.json'));b=json.load(open(o+'.b.json'));r=[]
for i in range(len(a)):
  r.append(a[i]); r+=b[i:i+1]
json.dump(r,open(o+'.json','w'),ensure_ascii=False,indent=0);print(o,len(r),'frases; erros js',sum(len(x[v].get('errs',[])) for x in r for v in x if isinstance(x[v],dict)),'exc',sum('err' in x[v] for x in r for v in x if isinstance(x[v],dict)))
P
rm $o.a.json $o.b.json
