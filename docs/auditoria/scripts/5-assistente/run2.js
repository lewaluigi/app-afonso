const {open,setup,recs,fmt,say,sheet,toast,send,save,T0}=require('./lib');const fs=require('fs');
const SHOT='/home/testes/aud/a5/docs/auditoria/capturas/5-assistente/';
const P=require('./frases.json');
const H=(d,h,m=0)=>Date.UTC(2026,11,d,h,m);
const seed=[{k:'feed',ts:H(22,11),m:'bottle',ml:120,milk:'formula'},{k:'feed',ts:H(22,7,30),m:'breast',lm:20,rm:0,s0:'L',s1:'L',end:H(22,7,50)},
{k:'nappy',ts:H(22,12),w:1},{k:'nappy',ts:H(22,9),d:1},{k:'sleep',ts:H(22,12,30),end:H(22,13,45)},{k:'temp',ts:H(22,8),c:36.8},
{k:'feed',ts:H(21,9),m:'bottle',ml:100,milk:'formula'},{k:'feed',ts:H(21,21,30),m:'bottle',ml:110,milk:'formula'},{k:'sleep',ts:H(21,17),end:H(21,19)},
{k:'nappy',ts:H(21,8),w:1},{k:'nappy',ts:H(21,13),w:1,d:1},{k:'nappy',ts:H(21,19,30),d:1},{k:'med',ts:H(21,10),mid:'vitd',name:'Vitamina D'},{k:'growth',ts:H(1,10),kg:5.1}];
(async()=>{const ids=process.argv.slice(2).map(Number);
let snap;if(fs.existsSync('snap.json'))snap=require('./snap.json');else{const{b,p}=await open();await setup(p);await p.evaluate(s=>{for(const r of s)put({id:newId(),...r})},seed);await p.waitForTimeout(500);snap=await p.evaluate(()=>({...localStorage}));fs.writeFileSync('snap.json',JSON.stringify(snap));await b.close()}
const {chromium}=require('playwright');const b=await chromium.launch();
for(const i of ids){const F=P[i-1];const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block'});
await c.route(/^(?!http:\/\/127\.0\.0\.1)/,r=>r.abort());
let sn={...snap};if(F.run){const k=Object.keys(sn).find(k=>k==='bt:b:2026-12');const a=JSON.parse(sn[k]);a.push({id:'0mxzzzzzzrun1',k:'sleep',ts:H(22,14),u:H(22,14),by:'Pai'});sn[k]=JSON.stringify(a)}
await c.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){localStorage.clear();for(const k in s)localStorage.setItem(k,s[k]);sessionStorage.setItem('seeded','1')}},sn);
const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));await p.clock.install({time:T0});await p.goto('http://127.0.0.1:8905/');await p.waitForTimeout(1000);
if(F.pre){await p.clock.setSystemTime(T0-60000*2);await send(p,F.pre);await save(p)}
await p.clock.setSystemTime(T0);const before=await recs(p);const n=String(i).padStart(2,'0');
await say(p,F.t);const o={qa:[]};o.s1=await sheet(p);
for(let k=0;k<6;k++){if(!await p.locator('#sheet [data-a=lgwsave]').count()||!await p.evaluate(()=>document.body.classList.contains('open')))break;const q=(await sheet(p)).replace(/\n+/g,' | ');
 const want=[/^Sim, às/,/^As duas/,/^Fórmula/,/^10 min/,/^Os dois/];const bs=p.locator('#sheet button');const tx=await bs.allInnerTexts();let j=-1;for(const w of want){j=tx.findIndex(t=>w.test(t.trim()));if(j>=0)break}
 o.qa.push({q,a:j>=0?tx[j].trim():'Saltar'});if(j>=0)await bs.nth(j).click();else await p.click('#sheet [data-a=lgwskip]');await p.waitForTimeout(600)}
o.s2=await sheet(p);await p.screenshot({path:SHOT+'f'+n+'-resp.jpg',type:'jpeg',quality:80});o.saved=await save(p);o.after=await sheet(p);o.toast2=await toast(p);
const after=await recs(p);const bm=new Map(before.map(r=>[r.id,r]));
o.diff=[];for(const r of after){const w=bm.get(r.id);if(!w)o.diff.push('+ '+fmt(r));else if(JSON.stringify({...w,u:0,vt:0})!==JSON.stringify({...r,u:0,vt:0}))o.diff.push('~ '+fmt(w)+' => '+fmt(r))}
if(err.length)o.err=err;console.log('\n#'+i+' «'+F.t+'»'+(F.pre?' (antes: «'+F.pre+'»)':''));
const short=s=>s&&s.replace(/\n+/g,' | ').replace(/ \| Corrigir o texto| \| Toca num registo.*$| \| Cancelar/g,'');
for(const x of o.qa)console.log(' Q:',short(x.q).slice(0,250),'-> ['+x.a+']');if(o.s2)console.log(' S2:',short(o.s2));console.log(' saved:',o.saved,o.saved?'':'after: '+short(o.after),'toast:',o.toast||'',o.toast2?'/ '+o.toast2.replace(/\n/g,' '):'');console.log(' DADOS:',o.diff.join(' ; ')||'(nada)',o.err||'');
fs.writeFileSync('res2-'+n+'.json',JSON.stringify(o));await c.close()}
await b.close()})();
