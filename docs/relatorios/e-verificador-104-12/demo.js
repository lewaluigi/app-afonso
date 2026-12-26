// que registos do demo caem nos últimos 3 minutos, ao minuto, num dia inteiro (é o que o filtro do facil tira)
process.env.TZ=process.argv[2]||'Europe/Lisbon';const m=require('../ver104t/tests/assistente/demo.js'),demo=m.demo||m,C={};let max=0;
const d0=new Date();d0.setHours(0,0,20,0);for(let i=0;i<1440;i++){const now=+d0+i*6e4,R=demo(122,now).recs,x=R.filter(r=>r.ts>now-180e3);max=Math.max(max,x.length);for(const r of x){const k=r.k+' '+(r.m||'')+(r.ts>now?' FUTURO':'')+(r.end?'':' ');(C[k]=C[k]||[]).push(new Date(now).toTimeString().slice(0,5))}}
console.log('máximo tirado de cada vez',max,'de',demo(122,Date.now()).recs.length);for(const k in C)console.log(k,C[k].length,C[k].slice(0,12).join(' '));
