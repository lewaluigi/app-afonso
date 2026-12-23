const {chromium}=require('playwright');
const URL='http://127.0.0.1:8904/';
async function ctx(b,o={}){const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block',acceptDownloads:true,...o});
 await c.route(u=>!u.href.startsWith('http://127.0.0.1'),r=>r.abort());
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));return p;}
const W=p=>p.waitForTimeout(450);
async function tap(p,sel){await p.locator(sel).first().tap();await p.waitForTimeout(500);}
const shot=(p,n)=>p.screenshot({path:'/home/testes/aud/a4/docs/auditoria/capturas/4-dados/'+n+'.jpg',type:'jpeg',quality:80});
const look=(p,n)=>p.screenshot({path:'/home/testes/aud/a4-work/'+n+'.jpg',type:'jpeg',quality:70});
const txt=async(p,s='body')=>(await p.locator(s).first().innerText()).replace(/\n+/g,' | ');
const btns=p=>p.evaluate(()=>[...document.querySelectorAll('button,[data-a],input,select,textarea,label.btn')].filter(e=>e.offsetParent).map(e=>(e.dataset.a||e.dataset.s||e.name||e.id||e.tagName)+(e.dataset.v!=null?'='+e.dataset.v:'')+' "'+(e.innerText||e.value||'').replace(/\n/g,' ').slice(0,30)+'"').join('; '));
const dump=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
module.exports={chromium,URL,ctx,tap,W,shot,look,txt,btns,dump};
async function onboard(p,name='Bebé A',dob='2026-10-01',who='Pai'){await p.goto(URL);await p.waitForTimeout(1200);await p.fill('[data-s=name]',name);await p.fill('[data-s=dob]',dob);await p.locator('[data-s=dob]').blur();await p.waitForTimeout(300);await tap(p,`[data-a=setme][data-v=${who}]`);}
const close=p=>tap(p,'#sheet [data-a=close]');
module.exports.onboard=onboard;module.exports.close=close;
const recsOf=(p,pre)=>p.evaluate(pre=>JSON.parse(localStorage.getItem(pre+'buckets')||'[]').flatMap(b=>JSON.parse(localStorage.getItem(pre+'b:'+b)||'[]')).filter(r=>!['appt','mile'].includes(r.k)),pre);
const slim=L=>L.map(r=>{const o={...r};delete o.id;delete o.vt;delete o.u;if(o.ts)o.ts=new Date(o.ts).toISOString().slice(5,16);if(o.end)o.end=new Date(o.end).toISOString().slice(5,16);delete o.meds;delete o.mods;return JSON.stringify(o)});
async function addBaby(p,name,who){await tap(p,'[data-a=babies]');await tap(p,'[data-a=babyadd]');await p.waitForTimeout(1500);await p.fill('[data-s=name]',name);await p.fill('[data-s=dob]','2026-10-01');await p.locator('[data-s=dob]').blur();await p.waitForTimeout(300);await tap(p,`[data-a=setme][data-v=${who}]`);}
async function go(p,id){await tap(p,'[data-a=babies]');await tap(p,`[data-a=babygo][data-v="${id}"]`);await p.waitForTimeout(1500);}
async function mais(p,sub){await tap(p,'[data-a=tab][data-v=more]');if(sub){const b=p.locator(`[data-a=msub][data-v=${sub}]`);if(!await b.count()){await tap(p,'[data-a=msub][data-v=""]');}await tap(p,`[data-a=msub][data-v=${sub}]`);}}
Object.assign(module.exports,{recsOf,slim,addBaby,go,mais});
const norm=L=>L.filter(r=>r.k!=='settings').map(r=>{const o={...r};delete o.vt;delete o.u;return o}).sort((a,b)=>a.id<b.id?-1:1);
module.exports.norm=norm;
module.exports.restore=async(p,file,pass)=>{await mais(p,'data');await tap(p,'[data-a=bkopen]');await p.setInputFiles('#bk-file',file);await p.waitForTimeout(1200);if(await p.locator('#bk-rp').count()){await p.fill('#bk-rp',pass);await tap(p,'[data-a=bkrestore]');await p.waitForTimeout(2500);}};
