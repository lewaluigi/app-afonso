'use strict';
/* O motor da sincronização ao calhas, feito pelo sexto verificador da 102 e aumentado: 2 a 4 telemóveis com o código verdadeiro
   da app (load, clean, put, cloudSync), servidor, disco, relógios errados, pedidos e respostas perdidos e a app morta a meio.
   Fica a última mudança de cada campo, em todos os telemóveis, e os telemóveis acabam iguais.
     node e14-motor.js                      os cenários da lista, com poucas sementes
     node e14-motor.js <cenario> <de-ate>   um só (EX=n exemplos, VER=semente para seguir passo a passo, MAX=ms)
   nasce: registos que cada telemóvel já traz (vacinas, marcos), com hora de mudança 0. Cenários ladovelho, anterior e dec: precisam de VELHO=<web-beta da primeira 102>; lado101 e vindo101: de LIVE=. */
// Telemóveis verdadeiros em miniatura: load, clean, put, cloudSync da app; disco com morte a meio.
const fs=require('fs'),vm=require('vm'),J=JSON.stringify;
const RAIZ=require('path').join(__dirname,'../../..'),APP=process.env.APP||RAIZ+'/web-beta',L101=(process.env.LIVE||'')+'/v101/web',VELHO=process.env.VELHO||'';
const corta=(s,a,b)=>{const i=s.indexOf(a),j=i<0?-1:s.indexOf(b,i);if(j<0)throw Error('falta '+a);return s.slice(i,j)};
const linha=(s,a)=>corta('\n'+s,'\n'+a,'\n').slice(0)+'' || '';
const L=(s,a)=>{s='\n'+s;const i=s.indexOf('\n'+a);if(i<0)throw Error('falta linha '+a);return s.slice(i+1,s.indexOf('\n',i+1))};
const fun=(s,a)=>corta('\n'+s,'\n'+a,'\n}\n')+'\n}\n';
const cod={};
function codigo(d){if(cod[d])return cod[d];const c=fs.readFileSync(d+'/cloud.js','utf8'),a=fs.readFileSync(d+'/app.js','utf8'),n=/const TIMEF/.test(a),m=/const ANC_MAX/.test(a);
 return cod[d]=[L(a,'const EVENT_KINDS'),fun(a,'function bucketOf'),L(a,'const bucketRecs'),L(a,'const KINDS'),L(a,'const TXTF'),L(a,'const NUMF'),fun(a,'function clean('),m?L(a,'const ANC_MAX'):'',n?corta(a,'const TIMEF =','const prev = new Map'):'','const sameV=(a,b)=>JSON.stringify(a)===JSON.stringify(b);',
 fun(a,'function put(r, quiet)'),corta(c,'const cSent =','function cloudAttach('),fun(c,'function cloudAttach(')].join(';\n')}
// a caixa negra verdadeira (caixa.js, da 105 em diante), com o disco dela à parte: sem ela, a primeira falha de rede imitada parava o ensaio com «cxE is not defined»
const caixa=d=>fs.existsSync(d+'/caixa.js')?fs.readFileSync(d+'/caixa.js','utf8').replace(/^'use strict';/,''):'';
// as confirmações verdadeiras (partilha.js, da 108 em diante): o motor da sincronização chama-as em cada volta
// e o que a limpeza de cada registo chama nos outros ficheiros da 108 (sintomas, folha, passagem). O ecrã (paNamed) fica de fora, como o render
const partilha=d=>{if(!fs.existsSync(d+'/partilha.js'))return '';const f=n=>fs.readFileSync(d+'/'+n,'utf8'),h=f('saude.js');
 return ['const DEMO=false,DAY=864e5,APP_VER=108,paNamed=()=>{}',corta(f('partilha.js'),'const PA_EVERY','// up to what hour of this phone'),L(h,'const SA_SY'),fun(h,'function saClean('),corta(h,'const SG_','function sgClean('),fun(h,'function sgClean('),L(f('turno.js'),'const tuName')].join(';\n')+lembretes(d)};
// os lembretes (lembretes.js, da 110 em diante), por inteiro, e onde se guardam
const lembretes=d=>fs.existsSync(d+'/lembretes.js')?';\n'+L(fs.readFileSync(d+'/app.js','utf8'),'const bKey')+'\n'+fs.readFileSync(d+'/lembretes.js','utf8').replace(/^'use strict';/,''):'';
const caixaMundo=()=>{const m={};return{location:{search:'',pathname:'/'},document:{querySelectorAll:()=>[],addEventListener(){}},addEventListener(){},localStorage:{getItem:k=>m[k]??null,setItem(k,v){m[k]=String(v)},removeItem(k){delete m[k]}}}};
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let agora=0;
function mundo(R,vs,o){
 const sv={r:new Map(),seq:0,rec:0},fila=[],T=[];
 const abre=(i)=>{const t=T[i];t.ger=(t.ger||0)+1;const g=t.ger,D=t.disco,ap=t.v;
  const LS={pre:'',get:(k,d)=>k in D?JSON.parse(D[k]):d,set:(k,v)=>{if(t.ger!==g)return true;D[k]=J(v);return true}};
  const rpc=(fn,a)=>new Promise((ok,mal)=>fila.push({t,g,f:()=>{const q=R();if(q<o.falha/2)return fila.push({t,g,f:()=>mal(Error('fetch'))});let res;
   if(fn==='rec_pull'&&global.TR)console.log(`   T${t.i} lê desde ${a.p_since}`);if(fn==='rec_pull')res=[...sv.r.values()].filter(x=>x.seq>a.p_since).sort((x,y)=>x.seq-y.seq).slice(0,500).map(x=>({...x}));
   else{for(const x of a.p_rows){sv.rec++;sv.seq++;const e=sv.r.get(x.id);if(global.TR)console.log(`   srv<-T${t.i} ${x.d} ${!e||x.u>e.u?'aceite':'RECUSADO'}`);if(x.d.length>120000)throw Error('grande');if(!e||x.u>e.u)sv.r.set(x.id,{...x,seq:sv.seq})}res=sv.seq}
   if(q<o.falha)return fila.push({t,g,f:()=>mal(Error('fetch'))});fila.push({t,g,f:()=>ok(res)})}}));
  const c=vm.createContext({...caixaMundo(),LS,recs:new Map(),unsaved:new Set(),syncCfg:LS.get('sync',null),syncSt:{busy:false},cache:{},prev:new Map(),navigator:{onLine:true},VIEWER:()=>false,DEF:{meds:[{id:'vitd',name:'D',at:'09:00'}]},me:'T'+i,fullAt:0,MIN:6e4,p2:n=>String(n).padStart(2,'0'),
   crypto:{getRandomValues:a=>{for(let i=0;i<a.length;i++)a[i]=Math.floor(R()*256);return a}},cx(){},cxE(){},render(){},toast(){},tr:x=>x,tx:x=>x,adopt(){},winOld:()=>false/* uma só janela por telemóvel */,scheduleNativeSoon(){},setTimeout:()=>0,clearTimeout(){},syncNow(){},ghLeave(){/* only for who still has the old GitHub sync: none here */},cloudRpc:rpc,__d:(L,b,ba,l,r,g,bl)=>{if(!global.TR)return;const q=x=>x?`{${'f0 f1 f2 f3'.split(' ').map(k=>x[k])} ${((x.anc||[x.u])[0]%1e6).toFixed(4)}}`:x;console.log(`   T${i} ${bl?'CEGO ':''}junta L=${L.map(q).join('')} base=${q(ba)} sure=${!!b} meu=${q(l)} veio=${q(r)} => ${q(g)}`)},cloudEnc:async r=>J(r),cloudDec:async d=>JSON.parse(d),console,Math,
   Date:class extends Date{constructor(...a){a.length?super(...a):super(agora+t.off)}static now(){return (agora+=R()<.5?0:1)+t.off}}});
  vm.runInContext(`const dirty=new Map(LS.get('dirty',[]).map(b=>[b,1]));function touch(b){dirty.set(b,(dirty.get(b)||0)+1);LS.set('dirty',[...dirty.keys()])}
  function persist(b){LS.set('b:'+b,bucketRecs(b));const bs=LS.get('buckets',[]);if(!bs.includes(b)){bs.push(b);LS.set('buckets',bs)}return true}
  ${caixa(ap)}
  ${partilha(ap)}
  ${codigo(ap)}
  for(const b of LS.get('buckets',[]))for(const r0 of LS.get('b:'+b,[])){const r=clean(r0);if(r)recs.set(r.id,r)}
  globalThis.api={nasce:r=>{recs.set(r.id,r);persist(bucketOf(r))},cloudSync,put,recs,dirty,clean,cloudAttach,st:()=>syncSt,edBase:typeof edBase==='undefined'?()=>({}):edBase,LS};`,c);
  t.api=c.api;t.p=null};
 vs.forEach((v,i)=>{T.push({i,v,disco:{},off:o.off?Math.round((R()-.5)*2*o.off):0});abre(i)});
 // passo: um pedido ou resposta ao acaso
 const passo=async()=>{await new Promise(k=>setImmediate(k));if(!fila.length)return false;const e=fila.splice(Math.floor(R()*fila.length),1)[0];if(e.t.ger===e.g)e.f();await new Promise(k=>setImmediate(k));return true};
 const sinc=i=>{T[i].api.cloudSync()};
 const calma=async()=>{for(let n=0;n<1e5;n++)if(!await passo())return;throw Error('preso')};
 const liga=async()=>{for(const t of T){t.api.cloudAttach({fam:'f',cloud:1,wk:'w',sec:'s'});sinc(t.i);await calma()}};
 return{sv,T,abre,passo,sinc,calma,liga,fila}}
module.exports={caixa,partilha,caixaMundo,mundo,rnd,J,APP,L101,VELHO,relogio:x=>agora=x,avanca:n=>agora+=n,agora:()=>agora};
if(require.main!==module)return;
const CEN={ // versões, desvio de relógio, falhas, mortes, apagar, mesmo campo
 base:{v:'nnn'},nasce:{v:'nnn',nasce:1,falha:.1,off:36e5},nasce2:{v:'nn',nasce:1,mesmo:.2,morte:.04},dois:{v:'nn'},quatro:{v:'nnnn'},rede:{v:'nnn',falha:.25},relogios:{v:'nnn',off:72e5},morte:{v:'nnn',falha:.1,morte:.06},tudo:{v:'nnnn',falha:.15,off:36e5,morte:.05},
 duro2:{v:'nnnn',salto:15e3,off:3e6,mesmo:.3,falha:.2,morte:.05},duro3:{v:'nnnn',salto:15e3,apaga:.06,falha:.2,morte:.05},
 ano:{v:'nnn',off:3e10,salto:15e3},seg:{v:'nnn',salto:15e3},cegoreal:{v:'nnnn',salto:15e3,falha:.15,morte:.03},duro:{v:'nnnn',salto:15e3,off:3e6,mesmo:.3,apaga:.05,falha:.2,morte:.05},dec:{v:'nnnn',salto:15e3,deVelho:1,falha:.1},
 mesmo:{v:'nnn',mesmo:.4},mesmo2:{v:'nn',mesmo:.4},mesmotudo:{v:'nnn',mesmo:.4,falha:.15,off:36e5,morte:.05},apaga:{v:'nnn',apaga:.08},vindo101:{v:'nnn',de101:1},anterior:{v:'nnn',deVelho:1},anterior4:{v:'nnnn',deVelho:1,falha:.1,morte:.03},
 lado101:{v:'nn1',l101:1},ladovelho:{v:'nnv'},lento:{v:'nnn',salto:15e3,falha:.1},rico:{v:'nnnn',conf:1,rico:1,falha:.1,off:36e5,morte:.03},tempos:{v:'nnn',tempos:1,falha:.1},ajustes:{v:'nnn',conf:1},ajustesrede:{v:'nnn',conf:1,falha:.15,morte:.04}};
if(process.argv.length<3){ // a lista curta, dois de cada vez
 const L=['dois','base','nasce','nasce2','quatro','rede','relogios','morte','tudo','ano','cegoreal','lento','duro2','duro3','duro','mesmo2','mesmotudo','apaga','rico','tempos','ajustesrede'],{spawn}=require('child_process');let mau=0;
 const um=async()=>{for(let c;c=L.shift();)await new Promise(ok=>{let t='';const p=spawn(process.execPath,[__filename,c,'1-80'],{env:{...process.env,MAX:'60000'}});p.stdout.on('data',d=>t+=d);p.on('close',e=>{if(e)mau++;process.stdout.write(t);ok()})})};
 Promise.all([um(),um()]).then(()=>{console.log(mau?`${mau} cenários com falhas`:'todos os cenários passaram');process.exit(mau?1:0)});return}
(async()=>{const [nome,sem='1-200']=process.argv.slice(2),C=CEN[nome],[a,b]=sem.split('-').map(Number),fim=Date.now()+ +(process.env.MAX||95e3);let mau=0,rod=0,mud=0,feitas=0;const ex=[],tipos={};
for(let s=a;s<=b&&Date.now()<fim;s++){feitas++;agora=1.7976e12+s*1e6;const R=rnd(s*104729+17),o={falha:0,off:0,...C},P={n:APP,1:L101,v:VELHO},alvo=[...C.v];
 const vivo={falha:0,off:o.off},W=mundo(R,alvo.map(x=>C.de101?L101:C.deVelho?VELHO:P[x]),vivo),n=W.T.length,op={falha:0};
 const id=agora.toString(36).padStart(9,'0')+'a',ids=C.conf?['settings']:[id,id+'b'];
 for(const d of ids){const r=C.conf?{id:d,k:'settings',name:'a'}:{id:d,k:'feed',m:'bottle',ts:agora};for(let i=0;i<n;i++)r['f'+i]='a';r.z='a';if(C.nasce)for(const t of W.T)t.api.nasce({...r,k:'appt',cat:'vax',title:'t',m:2,ts:undefined,u:0});else W.T[0].api.put(r)}
 await W.liga(); if(C.de101||C.deVelho){for(let k=0;k<4;k++){const i=Math.floor(R()*n);if(k<2){const x=W.T[i].api;x.put({...x.recs.get(ids[0]),['f'+i]:'p'+k})}for(const t of W.T){W.sinc(t.i);await W.calma()}}W.T.forEach((t,i)=>{t.v=P[alvo[i]];W.abre(i)})}
 // agora com falhas
 const quer={},mortos={};let v=0,vencido=new Map(),ult={},mal='';
 for(const d of ids){for(let i=0;i<n;i++)quer[d+'|f'+i]=W.T[0].api.recs.get(d)['f'+i]}
 Object.defineProperty(op,'x',{value:0});
 for(let k=0;k<12&&!mal;k++){rod++;vivo.falha=o.falha;
  let usou={};global.TR=process.env.VER==s&&k>=+(process.env.DE||0);if(TR)console.log('=== rodada',k,J(W.T.map(t=>[...t.api.recs.values()])));
  for(let t=4+Math.floor(R()*22);t>0;t--){const w=Math.floor(R()*n),x=W.T[w],q=R();agora+=Math.floor(R()*(C.salto||3));
   if(q<.35){const d=ids[Math.floor(R()*ids.length)],r=x.api.recs.get(d);if(!r)continue;v++;mud++;const no={...r};
     if(C.apaga&&R()<C.apaga){if(no.x)delete no.x;else no.x=1;x.api.put(no);usou[d]=1;continue}
     if(C.mesmo&&R()<C.mesmo){const nv='z'+v+'t'+w;(vencido.get(d)||vencido.set(d,new Set()).get(d)).add(r.z);no.z=nv;x.api.put(no)}
     else if(C.rico&&R()<.7){const q=Math.floor(R()*3);if(q===0){const L=(no.meds||[{id:'vitd',name:'D',at:'09:00'}]).filter(m=>m.id!=='m'+w);if(R()<.7)L.push({id:'m'+w,name:'M'+v,at:'09:00'});no.meds=L;x.api.put(no);const e=L.find(m=>m.id==='m'+w);quer[d+'|meds/m'+w]=e?e.name:undefined}
       else if(q===1){no.mods={...no.mods,['a'+w]:v};x.api.put(no);quer[d+'|mods/a'+w]=v}
       else{const n='Avó '+w,tem=(no.carers||[]).includes(n);no.carers=tem?no.carers.filter(z=>z!==n):[...(no.carers||[]),n];x.api.put(no);quer[d+'|carers/'+n]=tem?undefined:1}}
     else if(C.tempos&&R()<.6){const q=Math.floor(R()*4);no.m='breast';if(q===0)no.ts=agora-Math.floor(R()*36e5);if(q===1)no.lm=1+Math.floor(R()*20);if(q===2)no.rm=1+Math.floor(R()*20);if(q===3)no.end=no.ts+Math.floor(R()*36e5);x.api.put(no)}
     else{no['f'+w]='v'+v;x.api.put(no);quer[d+'|f'+w]='v'+v}
     if(global.TR)console.log(k,'muda',w,J(x.api.recs.get(d)))}
   else if(q<.6){if(!x.api.st().busy)W.sinc(w)}
   else if(o.morte&&q<.6+o.morte){W.abre(w);if(global.TR)console.log('morte',w)}
   else for(let j=Math.floor(R()*4);j>=0;j--)await W.passo()}
  await W.calma();
  if(R()<.35)continue; // às vezes não assenta: a seguinte começa a meio
  // assenta: sem falhas até ninguém mandar
  vivo.falha=0;if(global.TR)console.log('-- assenta');let g=0;for(;g<20;g++){const ant=W.sv.rec;for(const t of W.T){W.sinc(t.i);await W.calma()}if(W.sv.rec===ant&&g)break}
  if(g>=20)mal='não param de mandar';
  const X=W.T.map(t=>J([...t.api.recs.values()].map(r=>{const o={};for(const k of Object.keys(r).sort())if(k!=='anc'&&k!=='vt')o[k]=r[k];return o}).sort((a,b)=>a.id<b.id?-1:1)));
  if(!mal&&new Set(X).size>1)mal='telemóveis diferentes: '+X.join(' || ').slice(0,700);
  for(const q in quer){const [d,c]=q.split('|');if(mal)break;if(usou[d]||C.apaga){continue}for(const t of W.T){const r=t.api.recs.get(d),[g,n]=c.split('/'),tem=n==null?r[c]:g==='meds'?((r.meds||[]).find(m=>m.id===n)||{}).name:g==='carers'?((r.carers||[]).includes(n)?1:undefined):(r[g]||{})[n];if(tem!==quer[q]){mal=`${c} devia ser ${quer[q]} e é ${tem}`;break}}}
  if(!mal&&C.mesmo)for(const d of ids)if((vencido.get(d)||new Set()).has(W.T[0].api.recs.get(d).z)){mal=`valor antigo voltou: ${W.T[0].api.recs.get(d).z}`}
  for(const t of W.T){const e=t.api.st().err;if(e&&!mal)mal='erro '+e}
  for(const t of W.T)for(const r of t.api.recs.values())if(r.vt&&!mal&&r.vt.$!==r.u)mal='vt de outra versão';
  if(mal)ex.push(`semente ${s} rodada ${k}: ${mal}`)}
 if(mal){mau++;const t=mal.replace(/[vz]\d+(t\d)?|f\d|\d+/g,'#').slice(0,40);tipos[t]=(tipos[t]||0)+1}}
console.log(`${mau?'✗':'✓'} ${nome}: ${feitas} sementes, ${rod} rodadas, ${mud} mudanças, ${mau} sementes más`,mau?J(tipos):'');for(const e of ex.slice(0,+(process.env.EX||2)))console.log('   '+e);process.exit(mau?1:0)})().catch(e=>{console.log('rebentou',e);process.exit(2)});
