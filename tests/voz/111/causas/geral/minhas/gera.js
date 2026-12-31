// gera.js <nome> : lê <nome>.txt com secções "# pt" e escreve <nome>[-br|-en|-es|-fr].jsonl
const fs=require('fs'),n=process.argv[2];let l='';const O={};
for(const L of fs.readFileSync(n+'.txt','utf8').split('\n')){if(/^# /.test(L)){l=L.slice(2).trim();O[l]=[];continue}const i=L.indexOf('|');if(i<0)continue;const t=L.slice(0,i).trim(),f=L.slice(i+1).trim();let e;const p=t.split(':');
if(t[0]==='L')e={q:'lembrete',...eval('({'+t.slice(1)+'})')};else if(t[0]==='V')e={q:'consulta',...eval('({'+t.slice(1)+'})')};else if(t[0]==='R')e={q:'registo',r:eval('['+t.slice(1)+']')};
else if(p[0]==='P')e={q:'pergunta'};else if(p[0]==='N')e={q:'nada',ou:[[{t:'note'}]]};else if(p[0]==='T')e={q:'registo',r:[{t:'note'}]};
else if(p[0]==='A')e={q:'acao',faz:p[1]};else if(p[0]==='C'){e={q:'cronometro',faz:p[1]};if(p[1]!=='comeca'){e.aContar=p[2]||'breast';if(p[3])e.side=p[3]}else{if(p[2])e.t=p[2];if(p[3])e.side=p[3]}}else if(p[0]==='D')e={q:'perigo'};else throw t;
O[l].push({f,...e})}
for(const l in O)fs.writeFileSync(n+(l==='pt'?'':'-'+l)+'.jsonl',O[l].map(x=>JSON.stringify(x)).join('\n')+'\n');
