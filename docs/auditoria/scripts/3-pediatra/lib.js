const {chromium}=require('playwright');
const SHOT='/home/testes/aud/a3/docs/auditoria/capturas/3-pediatra/';
async function boot(state,opts={}){const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true,locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block',acceptDownloads:true,storageState:state,userAgent:'Mozilla/5.0 (X11; Linux x86_64) Chrome/130 Mobile',...opts}),p=await c.newPage(),ext=[],err=[];
await c.route(/^(?!http:\/\/127\.0\.0\.1)/,r=>{ext.push(r.request().url().slice(0,80));r.abort()});p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()));
await p.goto('http://127.0.0.1:8903/');await p.waitForTimeout(1500);return {b,c,p,ext,err}}
module.exports={boot,SHOT};
