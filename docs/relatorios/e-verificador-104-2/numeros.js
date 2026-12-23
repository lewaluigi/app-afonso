// Cálculo próprio (escrito sem ler periodos.js) contra o ecrã, o resumo, o PDF e o assistente. node numeros.js <n.º de conjuntos> <semente> [versão]
const L=require('./lib'),fs=require('fs'),{execFileSync}=require('child_process');const N=+process.argv[2]||10,V=process.argv[4]||'104';let sd=+process.argv[3]||1;const rnd=()=>{sd=(sd*1103515245+12345)%2147483648;return sd/2147483648},ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const CEN=[['Europe/Lisbon','2026-12-22T20:07:00Z'],['Europe/Lisbon','2026-10-28T15:07:00Z'],['Europe/Lisbon','2026-04-01T09:07:00Z'],['Europe/Lisbon','2027-01-03T22:07:00Z'],['America/New_York','2026-11-04T18:07:00Z'],['America/Santiago','2026-09-09T18:07:00Z'],['America/Santiago','2026-04-08T18:07:00Z'],['Europe/Paris','2027-01-01T00:20:00Z']];
const p2=n=>String(n).padStart(2,'0'),H=36e5,M=6e4,F1=x=>String(Math.round(x*10)/10).replace('.',','),D=ms=>{const m=Math.floor(ms/M),h=Math.floor(m/60);return h?h+'h '+p2(m%60)+'m':m+'m'};
// fuso: meia-noite local do dia civil (primeiro instante desse dia)
const parts=(t,tz)=>{const o={};for(const p of new Intl.DateTimeFormat('en-CA',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(t))o[p.type]=p.value;return o},ymd=(t,tz)=>{const o=parts(t,tz);return o.year+'-'+o.month+'-'+o.day};
const first=(d,tz)=>{let t=Date.parse(d+'T00:00:00Z')-16*H;while(ymd(t,tz)!==d)t+=15*M;return t};const plus=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
let bad=0,cmp=0;const eq=(w,a,b)=>{cmp++;if(String(a)!==String(b)){bad++;if(bad<40)console.log(`  DIF ${w}: esperado ${b} | app ${a}`)}};
(async()=>{const br=await L.chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--no-proxy-server']}),s=await L.serve(()=>L.DIR[V]),url=`http://127.0.0.1:${s.address().port}/`;
for(let n=0;n<N;n++){const [tz,ns]=CEN[n%CEN.length],now=Date.parse(ns),today=ymd(now,tz),R=[];
 for(let i=0;i<32;i++){const d=plus(today,-i);if(rnd()<(i<8?.25:.4)&&i)continue;const a=first(d,tz),b=Math.min(first(plus(d,1),tz),now),at=()=>a+Math.floor(rnd()*(b-a)/M)*M;
  for(let k=ri(0,6);k--;)rnd()<.5?R.push({k:'feed',m:'bottle',ml:ri(3,20)*10,milk:'formula',ts:at()}):(()=>{const l=ri(0,15),r=ri(0,15)||1,t=at();R.push({k:'feed',m:'breast',lm:l,rm:r,ts:t,end:t+(l+r)*M})})();
  for(let k=ri(0,5);k--;){const t=at();R.push({k:'sleep',ts:t,end:Math.min(now,t+ri(5,600)*M)})}
  for(let k=ri(0,5);k--;){const w=ri(0,1);R.push({k:'nappy',w,d:w?ri(0,1):1,ts:at()})}
  if(rnd()<.4)R.push({k:'temp',c:ri(360,399)/10,ts:at()});for(let k=ri(0,3);k--;)R.push({k:'med',name:['Brufen','Ben-u-ron','Xarope da tosse'][ri(0,2)],dose:[ri(1,9)+',25 ml','4 gotas','1 saqueta','125 mg',''][ri(0,4)],ts:at()});}
 if(rnd()<.4)R.push({k:'sleep',ts:now-ri(5,900)*M});
 const U=[];for(const x of R.filter(r=>r.k==='sleep').map(r=>[r.ts,r.end??now]).sort((a,b)=>a[0]-b[0])){const l=U[U.length-1];if(l&&x[0]<=l[1])l[1]=Math.max(l[1],x[1]);else U.push([...x])}
 const day=d=>{const a=first(d,tz),b=first(plus(d,1),tz),I=R.filter(r=>r.ts>=a&&r.ts<b),f=I.filter(r=>r.k==='feed'),na=I.filter(r=>r.k==='nappy'),su=(X,g)=>X.reduce((q,x)=>q+(g(x)||0),0),ov=U.filter(u=>u[0]<b&&u[1]>a);
  const sl=R.filter(r=>r.k==='sleep'&&r.ts<b&&(r.end??now)>a);
  return{d,rec:I.length>0,feeds:f.length,br:f.filter(r=>r.m==='breast').length,min:su(f,r=>(r.lm||0)+(r.rm||0)),bo:f.filter(r=>r.m==='bottle').length,ml:su(f,r=>r.ml),sleep:su(ov,u=>Math.min(u[1],b)-Math.max(u[0],a)),long:Math.max(0,...ov.map(u=>u[1]-u[0])),long1:Math.max(0,...sl.map(r=>(r.end??now)-r.ts)),wet:su(na,r=>r.w),dirty:su(na,r=>r.d),tmax:Math.max(0,...I.filter(r=>r.k==='temp').map(r=>r.c)),med:I.filter(r=>r.k==='med')}};
 const range=n=>[...Array(n)].map((_,i)=>day(plus(today,i-n+1))),mean=(X,g)=>{const c=X.filter(x=>x.rec&&x.d!==today);return c.length?c.reduce((q,x)=>q+g(x),0)/c.length:null},cn=X=>X.filter(x=>x.rec&&x.d!==today).length;
 const {c,p}=await L.open(br,url,{st:{...L.store(R,'pt'),'bt:units':'"m"'},now,tz});const tag=`#${n} ${tz} ${ns}`;const dm=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
 try{
 // Início
 const T=day(today);if(R.some(r=>r.ts>=first(today,tz))){const h=await p.evaluate(()=>(document.querySelector('.daysum')||{}).innerText||'');if(T.rec){eq(tag+' início refeições',(/(\d+) refei/.exec(h)||[])[1],T.feeds);if(T.sleep>=M)eq(tag+' início sono',(/([\dhm ]+) de sono/.exec(h)||[])[1]?.trim(),D(T.sleep));if(T.ml)eq(tag+' início ml',(/(\d+)\s*ml/.exec(h)||[])[1],T.ml)}}
 // Dia
 await p.click('#nav [data-v="hist"]');for(let i=0;i<9;i++){const e=day(plus(today,-i)),g=await p.$$eval('.count>div',x=>x.map(y=>y.innerText.replace(/\s+/g,' ')));eq(`${tag} dia ${e.d} refeições`,g[0],`${e.feeds} refeições · ${e.ml} ml`);eq(`${tag} dia ${e.d} sono`,g[1],D(e.sleep)+' sono');eq(`${tag} dia ${e.d} longo`,g[2],D(e.long)+' mais longo');eq(`${tag} dia ${e.d} fraldas`,g[3],`${e.wet} / ${e.dirty} xixi / cocó`);await p.click('[data-a="day"][data-v="-1"]')}
 // Semana
 await p.click('[data-a="hsub"][data-v="week"]');const W=range(7),wk=await p.$$eval('.trend',x=>x.map(y=>({a:y.querySelector('.hd .mute').innerText,v:[...y.querySelectorAll('.bars>div>span')].map(z=>z.innerText)})));const nd=cn(W),pre=nd?`média de ${nd} ${nd===1?'dia':'dias'}: `:'';
 const G=[[x=>x.sleep,v=>F1(v/H)+'h'],[x=>x.feeds,F1],[x=>x.ml,v=>String(Math.round(v))]];
 G.forEach(([g,f],i)=>{if(nd)eq(tag+' semana média '+i,wk[i].a,pre+f(mean(W,g)));W.forEach((x,j)=>eq(`${tag} semana ${i} ${x.d}`,wk[i].v[j],x.rec||!i&&x.sleep>0?f(g(x)):'–'))});
 if(nd)eq(tag+' semana fraldas',wk[3].a,pre+F1(mean(W,x=>x.wet))+' / '+F1(mean(W,x=>x.dirty)));
 // Resumo 30 dias
 await p.click('[data-a="repper"][data-v="30"]');await p.click('#view [data-a="summary"]');const tx=await p.inputValue('#sumtx'),Mo=range(30),n3=cn(Mo);
 for(const x of Mo){const l=tx.split('\n').find(y=>y.startsWith(dm(x.d))&&!y.startsWith('- '))||'';if(!x.rec){eq(`${tag} resumo ${x.d}`,/sem registos/.test(l),true);continue}const q=l.replace(/\(até agora\)/,'').slice(10).match(/\d+(?:h \d\dm|m\b)|\d+(?:,\d+)?/g)||[],e=[x.feeds,x.br,...(x.min?[x.min]:[]),x.bo,x.ml,D(x.sleep),D(x.long),x.wet,x.dirty,...(x.tmax?[String(x.tmax.toFixed(1)).replace('.',',')]:[])];eq(`${tag} resumo ${x.d}`,q.slice(0,e.length).join(' '),e.join(' '))}
 const av=`${F1(mean(Mo,x=>x.feeds))} refeições · ${Math.round(mean(Mo,x=>x.ml))} ml de biberão · sono ${D(mean(Mo,x=>x.sleep))} · ${F1(mean(Mo,x=>x.wet))} xixi / ${F1(mean(Mo,x=>x.dirty))} cocó`;if(n3)eq(tag+' resumo média',(tx.match(/Médias por dia, de (\d+ dias?) completos? com registos: (.*)/)||[]).slice(1).join('|'),`${n3} ${n3===1?'dia':'dias'}|${av}`);
 const md=Mo.flatMap(x=>x.med).sort((a,b)=>a.ts-b.ts),tt=t=>{const o=parts(t,tz);return `${o.day}/${o.month}/${o.year} ${o.hour}:${o.minute}`};
 eq(tag+' resumo tomas',tx.split('\n').filter(y=>/^- .*(Brufen|Ben-u-ron|Xarope)/.test(y)).sort().join('\n'),md.map(r=>`- ${tt(r.ts)} ${r.name}: ${r.dose||'dose não registada'}`).sort().join('\n'));
 await p.click('#sheet [data-a="close"]');await p.clock.runFor(400);
 // PDF 30 dias
 const dl=p.waitForEvent('download');await p.click('#view [data-a="pdf"]');const f=__dirname+`/t${process.pid}.pdf`;fs.copyFileSync(await(await dl).path(),f);const pd=execFileSync('pdftotext',['-layout',f,'-']).toString();
 for(const x of Mo){const l=pd.split('\n').find(y=>y.trim().startsWith(dm(x.d))&&!new RegExp(dm(x.d)+' \\d\\d:\\d\\d ').test(y.trim())&&!/:.* a /.test(y));if(!l){eq(`${tag} PDF falta ${x.d}`,'','linha');continue}if(!x.rec){eq(`${tag} PDF ${x.d}`,/sem registos/.test(l),true);continue}eq(`${tag} PDF ${x.d}`,l.trim().slice(10).replace('(até agora)','').trim().split(/\s{2,}/).join('|'),[x.feeds,Math.round(x.min),x.ml,D(x.sleep),D(x.long),x.wet,x.dirty,...(x.tmax?[String(x.tmax.toFixed(1)).replace('.',',')+' °C']:[])].join('|'))}
 if(n3)eq(tag+' PDF média',(pd.match(/Média \(.*/)||[''])[0].trim().split(/\s{2,}/).join('|'),[`Média (${n3} ${n3===1?'dia':'dias'})`,F1(mean(Mo,x=>x.feeds)),Math.round(mean(Mo,x=>x.min)),Math.round(mean(Mo,x=>x.ml)),D(mean(Mo,x=>x.sleep)),D(mean(Mo,x=>x.long)),F1(mean(Mo,x=>x.wet)),F1(mean(Mo,x=>x.dirty))].join('|'));
 const sec=pd.replace(/\s+/g,' ');for(const r of md)eq(`${tag} PDF toma ${tt(r.ts)}`,sec.includes(`${tt(r.ts)} ${r.dose||'dose não registada'}`),true);eq(tag+' PDF n.º tomas',[...pd.matchAll(/: (\d+) tomas?\b/g)].reduce((a,b)=>a+ +b[1],0),md.length);
 // Assistente
 const Y=day(plus(today,-1)),ask=async q=>{const x=p.locator('#sheet [data-a="close"]').first();if(await p.evaluate(()=>document.body.classList.contains('open'))){await x.click();await p.clock.runFor(400)}return(await L.say(p,q,{main:false}))[0].split(' | ')};await p.click('#nav button >> nth=0');await p.clock.runFor(400);const big=(a,re)=>a.find(z=>re.test(z));
 let a=await ask('Quanto dormiu ontem?');if(Y.sleep)eq(tag+' assistente sono ontem',big(a,/^(\d+h )?\d+m$/),D(Y.sleep));a=await ask('Quantos biberões ontem?');if(Y.bo)eq(tag+' assistente biberões ontem',(a.join(' ').match(/(\d+) ml.*?Em (\d+) biber/)||[]).slice(1).join(),Y.ml+','+Y.bo);
 a=await ask('Quanto dormiu em média nos últimos 7 dias?');if(nd&&mean(W,x=>x.sleep))eq(tag+' assistente média sono',big(a,/^(\d+h )?\d+m$/),D(mean(W,x=>x.sleep)));a=await ask('Média de refeições nos últimos 30 dias');if(n3)eq(tag+' assistente média refeições',big(a,/^\d+(,\d)?$/),F1(mean(Mo,x=>x.feeds)));
 a=await ask('Quantas fraldas de xixi esta semana?');{const dw=(new Date(today+'T12:00Z').getUTCDay()+6)%7;eq(tag+' assistente xixi semana',big(a,/^\d+$/),range(dw+1).reduce((q,x)=>q+x.wet,0))}
 }catch(e){bad++;console.log('  EXC '+tag+' '+e.message.slice(0,300))}if(p.errs.length){bad++;console.log('  ERRO PÁGINA '+p.errs)}
 await c.close()}
console.log(`versão ${V}: ${N} conjuntos, ${cmp} comparações, ${bad} diferenças`);await br.close();process.exit(0)})();
