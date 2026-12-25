// passo 3 repetido com a versão nova a aparecer em momentos diferentes depois de abrir a página
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const ROOT=process.env.PARA||path.join(__dirname,'../../web-beta'),k0=+process.argv[2],N=+process.argv[3];let VER=1000,reqs=[],T0=Date.now();
const TY={js:'text/javascript',html:'text/html',css:'text/css',webmanifest:'application/manifest+json',png:'image/png',svg:'image/svg+xml'};
(async()=>{const srv=http.createServer((q,s)=>{let p=q.url.split('?')[0].replace('/beta/','/');if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p);try{let b=fs.readFileSync(f);
if(/sw\.js$/.test(f)){b=String(b).replace(/const V = PRE \+ '\d+'/,`const V = PRE + '${VER}'`);reqs.push([Date.now()-T0,VER])}
if(/extras\.js$/.test(f))b=String(b).replace(/const APP_VER = \d+;/,`const APP_VER = ${VER};`);
s.writeHead(200,{'content-type':TY[f.split('.').pop()]||'application/octet-stream','cache-control':'no-store'});s.end(b)}catch(e){s.writeHead(404);s.end()}});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${srv.address().port}/beta/`,b=await chromium.launch(),ctx=await b.newContext({viewport:{width:390,height:844},locale:'pt-PT'}),p=await ctx.newPage();
await p.addInitScript(()=>{if(sessionStorage.getItem('s'))return;const set=(k,v)=>localStorage.setItem('btb:'+k,JSON.stringify(v));set('me','Mãe');set('ver',9999);set('hideInstall',true);set('micExplained',true);localStorage.setItem('btbp:lang','"pt"');sessionStorage.setItem('s',1)});
const vis=v=>p.evaluate(v=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v});Object.defineProperty(document,'hidden',{configurable:true,get:()=>v==='hidden'});document.dispatchEvent(new Event('visibilitychange'))},v);
await p.goto(url);await p.waitForTimeout(500);await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{setS({name:'Bebé',dob:'2026-08-01',meds:[]},true);render(true);closeSheet()});
for(let i=0;i<N;i++){const d=(k0*37+i*173)%3300;{const a=Date.now();await p.reload({timeout:200000});const t=Date.now()-a;if(t>8000)console.log('RECARGA LENTA '+t+' ms i='+i)}await p.waitForLoadState('load');T0=Date.now();reqs=[];await p.waitForTimeout(d);
await p.evaluate(()=>{window.__m=1;const e=document.querySelector('#lgin');if(e)e.value='fralda com xixi'});const v0=Date.now()-T0;VER++;await vis('hidden');await vis('visible');await p.waitForTimeout(5000);
const cedo=await p.evaluate(()=>!window.__m);await p.evaluate(()=>{const e=document.querySelector('#lgin');if(e)e.value=''});
let r=true;try{await p.waitForFunction(()=>!window.__m,null,{timeout:15000});await p.waitForLoadState('load');await p.waitForTimeout(1200)}catch(e){r=false}
if(!r||cedo){console.log('FALHA d='+d,'cedo='+cedo,'v0='+v0,JSON.stringify(reqs),JSON.stringify(await p.evaluate(async()=>{const g=await navigator.serviceWorker.getRegistration();return{ver:APP_VER,pend:updPending,busy:updBusy(),win:updWin-Date.now(),ctl:(navigator.serviceWorker.controller||{}).state,inst:!!g.installing,wait:!!g.waiting,caches:await caches.keys(),box:(document.querySelector('#lgin')||{}).value,log:LS.get('micLog',[]).filter(x=>x.ev==='update').slice(-5)}})));if(!r){const a=Date.now();let k=await p.waitForFunction(()=>!window.__m,null,{timeout:120000}).then(()=>1,()=>0);console.log(k?'recuperou sozinha mais '+(Date.now()-a)+' ms depois':'NAO recuperou em mais 120 s')}await p.waitForTimeout(1500)}else console.log('ok d='+d)}
await b.close();srv.close()})()
