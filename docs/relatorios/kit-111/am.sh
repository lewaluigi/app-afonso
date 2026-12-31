# am.sh <zona> [n]: amostra do ensaio grande (n frases por língua; 1000 chega para trabalhar). Perdidos e a mais têm de ser zero no nível «nenhum»
export SP=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad K=/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/111/kit NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon; export G=$SP/prova/c-$1 O=$SP/111/o-$1; mkdir -p $O; cd $G; shift
export NODE_PATH=/opt/node-tools/node_modules TZ=Europe/Lisbon;  rm -f $O/am.json
node tests/voz/correr.js --essencial --sem-ponta --n ${1:-1000} --falhas $O/am.json --relatorio $O/am.md > $O/am.out 2>&1
grep "nenhum |" $O/am.md; grep "^✗" $O/am.out | cut -c1-200
node -e '
const L=JSON.parse(require("fs").readFileSync(process.env.O+"/am.json")).filter(x=>x.lost||x.extra||x.errs&&x.errs.some(e=>/invent/i.test(e))||x.timeBad);const h=t=>typeof t==="number"?new Date(t).toTimeString().slice(0,5):t;console.log("falhas",L.length);const C={};for(const x of L){const g=x.got.map(r=>r.k+(r.m||"")).sort().join("+"),e=x.exp.map(r=>r.t).sort().join("+");(C[e+" > "+g]=C[e+" > "+g]||[]).push(x)}
for(const [k,v] of Object.entries(C).sort((a,b)=>b[1].length-a[1].length).slice(0,+process.argv[1]||14))console.log(v.length,k,"\n    ",v[0].lang,v[0].text.slice(0,230))' ${2:-14}
