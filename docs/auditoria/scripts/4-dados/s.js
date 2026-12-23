const h=require('./h');const J=JSON.stringify;
const sv={fams:{},recs:new Map(),seq:0,down:new Set()};
async function phone(b,nome){const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block'});
 await c.route(u=>!u.href.startsWith('http://127.0.0.1'),async r=>{const fn=(r.request().url().match(/rpc\/(\w+)/)||[])[1];if(!fn||sv.down.has(nome))return r.abort();const a=JSON.parse(r.request().postData()||'{}'),j=(st,x)=>r.fulfill({status:st,contentType:'application/json',body:J(x)}).catch(()=>{});
 if(fn==='fam_create'){sv.fams[a.p_fam]=a.p_wkey;return j(200,null);}
 if(fn==='rec_pull')return j(200,[...sv.recs.values()].filter(x=>x.fam===a.p_fam&&x.seq>a.p_since).sort((x,y)=>x.seq-y.seq).slice(0,500).map(({id,u,d,seq})=>({id,u,d,seq})));
 if(fn==='rec_push'){if(sv.fams[a.p_fam]!==a.p_wkey)return j(400,{message:'forbidden'});for(const x of a.p_rows){const k=a.p_fam+x.id,e=sv.recs.get(k);if(!e||x.u>e.u)sv.recs.set(k,{fam:a.p_fam,...x,seq:++sv.seq});}return j(200,sv.seq);}
 if(fn==='schema_version')return j(200,{v:2,fns:['fam_create','rec_pull','rec_push'],denied:[]});return j(200,null);});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.nome=nome;return p;}
const sync=async p=>{await p.evaluate(async()=>{const w=async()=>{while(syncSt.busy)await new Promise(k=>setTimeout(k,50))};await w();await syncNow();await w();});};
async function famA(p){await h.mais(p,'family');await h.tap(p,'[data-a=famnew]');await p.waitForTimeout(1200);return p.evaluate(()=>'AF2.'+syncCfg.sec);}
async function join(p,code){await h.mais(p,'family');await p.fill('#sy-code',code);await h.tap(p,'[data-a=usecode]');await p.waitForTimeout(1500);if(await p.locator('[data-a=joinok]').count()){const t=await h.txt(p,'#sheet');await h.shot(p,'juntar-familia-aviso');console.log('AVISO JOIN:',t);await h.tap(p,'[data-a=joinok]');await p.waitForTimeout(1500);}await sync(p);}
module.exports={sv,phone,sync,famA,join,h};
