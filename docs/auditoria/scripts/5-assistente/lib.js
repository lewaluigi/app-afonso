const {chromium}=require('playwright');
const T0=new Date('2026-12-22T15:00:00Z');
async function open(opts={}){const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block'}),p=await c.newPage();const err=[];
await c.route(/^(?!http:\/\/127\.0\.0\.1)/,r=>r.abort());p.on('pageerror',e=>err.push(e.message));
await p.clock.install({time:opts.t||T0});await p.goto('http://127.0.0.1:8905/');await p.waitForTimeout(1200);return{b,c,p,err}}
module.exports={open,T0};
async function setup(p){await p.fill('[data-s=name]','Bebé A');await p.fill('[data-s=dob]','2026-10-22');await p.dispatchEvent('[data-s=dob]','change');await p.click('[data-a=setme][data-v=Pai]');await p.waitForTimeout(600);}
const dump=p=>p.evaluate(()=>[...document.querySelectorAll('button,input,textarea,select')].filter(e=>e.offsetParent).map(e=>e.outerHTML.slice(0,140)).join('\n'));
Object.assign(module.exports,{setup,dump});
const recs=p=>p.evaluate(()=>{const o=[];for(const b of JSON.parse(localStorage['bt:buckets']||'[]'))for(const r of JSON.parse(localStorage['bt:b:'+b]||'[]'))if(!['mile','appt','vax'].includes(r.k)||r.u)o.push(r);return o});
const fmt=r=>{const d=t=>new Date(t).toISOString().slice(5,16).replace('T',' ');const o={...r};delete o.id;delete o.u;delete o.by;delete o.f;delete o.fu;delete o.h;const k=o.k,ts=o.ts;delete o.k;delete o.ts;if(o.end)o.end=d(o.end);return k+(ts?' @'+d(ts):'')+' '+JSON.stringify(o)};
async function say(p,t){await p.fill('#lgin',t);await p.press('#lgin','Enter');await p.waitForTimeout(900);}
const sheet=p=>p.evaluate(()=>document.body.classList.contains('open')?document.querySelector('#sheet').innerText:'(sem folha)');
const toast=p=>p.evaluate(()=>{const t=document.querySelector('#toast');return t&&t.innerText.trim()?t.innerText:''});
Object.assign(module.exports,{recs,fmt,say,sheet,toast});
async function send(p,t,shot){await say(p,t);const o={s1:await sheet(p),toast:await toast(p)};if(shot)await p.screenshot({path:shot+'.jpg',type:'jpeg',quality:80});
 if(await p.locator('#sheet [data-a=lgwsave]').count()){o.q=true;await p.click('#sheet [data-a=lgwsave]');await p.waitForTimeout(600);o.s2=await sheet(p);if(shot)await p.screenshot({path:shot+'-b.jpg',type:'jpeg',quality:80});}
 return o;}
async function save(p){if(await p.locator('#sheet [data-a=lgsave]').count()&&await p.evaluate(()=>document.body.classList.contains('open'))){await p.click('#sheet [data-a=lgsave]');await p.waitForTimeout(600);return true}return false}
Object.assign(module.exports,{send,save});
