# cmp.sh <zona> <lingua> '["frase",...]': o que lê o leitor antigo, o das pistas, e o que fica
export SP=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad K=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/111/kit NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon; export G=$SP/prova/c-$1 O=$SP/111/o-$1; mkdir -p $O; cd $G; shift
cat > $O/cmp.js <<J
(()=>{const F=$2,c=r=>JSON.stringify(r,(k,v)=>/^(_cs|words|_m|id|_w|_i)$/.test(k)||v==null||v===false||v===''?undefined:k==='ts'||k==='end'?hm(v):k==='_hq'?v.why:v);return F.map(f=>{const now=Date.now(),w=typeof frFix==='function'?frFix(f,now).text:f;const o=window.piTake;let a,P;const L=x=>(x.recs||x).map(c).join(' | ');
piTake=()=>false;try{a=lgPlan(f,now,{});}catch(e){a=[{e:e.message}]}piTake=o;let b;try{b=lgPlan(f,now,{});}catch(e){b=[{e:e.message}]}try{P=piRead(f,now,{});}catch(e){P={e:e.message}}
let un='';try{un=npUnused(w,{now,max:99}).map(x=>x.f).join(',')}catch(e){un=e.message}
return '«'+f+'»\n  ANTIGO '+L(a)+'\n  PISTAS '+(P&&P.recs?L(P.recs):'-')+' left='+JSON.stringify(P&&P.left)+(P&&P.e||'')+'\n  FICA   '+L(b)+'  un='+un}).join('\n')})()
J
node $K/ex.js $1 $O/cmp.js
