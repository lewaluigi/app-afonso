/* Ensaio do tester de dados independente da versão 103 (22/12/2026): GitHub e servidor imitados. As falhas que ele encontrou ficam aqui presas. */
'use strict';
const fs=require('fs'),path=require('path'),C=require('crypto');
const {chromium}=require('playwright');
const LV=v=>path.join(process.env.LIVE||'/home/testes/live','v'+v,'web'),DIR={103:path.join(__dirname,'../../../web-beta'),101:LV(101),63:LV(63),81:LV(81),83:LV(83)};
const MT={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml'};
const sha=s=>C.createHash('sha256').update(s).digest('hex');
const O='http://localhost:7711/';
const CORS={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
// ---- GitHub imitado: contents API, sha por ficheiro, 409 sem sha certo
class GitHub{ constructor(){this.repos={};this.tokens={};this.log=[];this.commits=0;this.hook=null;}
  repo(n,tok='tok'){this.repos[n]=this.repos[n]||{files:{}};(this.tokens[tok]=this.tokens[tok]||new Set()).add(n);return this.repos[n];}
  put(n,f,txt){this.repos[n].files[f]={txt,sha:C.createHash('sha1').update(txt+Math.random()).digest('hex')};this.commits++;}
  recs(n){const m=new Map();for(const[f,v]of Object.entries(this.repos[n].files))if(/^data\//.test(f)){let a;try{a=JSON.parse(v.txt);}catch(e){continue;}if(Array.isArray(a))for(const r of a)if(!m.has(r.id)||m.get(r.id).u<r.u)m.set(r.id,r);}return m;}
  handle(method,url,hd,body){const m=/^\/repos\/([^/]+\/[^/]+)(\/.*)?$/.exec(new URL(url).pathname);if(!m)return[404,{}];
    const tok=(hd.authorization||'').replace('Bearer ',''),R=this.repos[m[1]];if(!this.tokens[tok])return[401,{message:'Bad credentials'}];if(!R||!this.tokens[tok].has(m[1]))return[404,{message:'Not Found'}];
    const p=decodeURIComponent((m[2]||'').replace('/contents/',''));if(!m[2])return[200,{private:true,permissions:{push:true}}];
    if(method==='GET'){const f=R.files[p];if(f){if(/raw/.test(hd.accept||''))return[200,f.txt];const big=f.txt.length>1e6;return[200,{sha:f.sha,content:big?'':Buffer.from(f.txt).toString('base64').replace(/(.{60})/g,'$1\n'),encoding:big?'none':'base64'}];}
      const l=Object.keys(R.files).filter(k=>k.startsWith(p+'/')).map(k=>({name:k.slice(p.length+1),sha:R.files[k].sha,type:'file'}));return l.length?[200,l]:[404,{message:'Not Found'}];}
    const b=JSON.parse(body||'{}'),f=R.files[p];
    if(method==='PUT'){if(f&&!b.sha)return[422,{message:'sha missing'}];if(f&&b.sha!==f.sha||!f&&b.sha)return[409,{}];this.put(m[1],p,Buffer.from(b.content,'base64').toString('utf8'));return[f?200:201,{content:{sha:R.files[p].sha}}];}
    if(method==='DELETE'){if(!f||f.sha!==b.sha)return[409,{}];delete R.files[p];return[200,{}];}return[404,{}];}
}
// ---- servidor da família conforme schema.sql
class Supa{ constructor(){this.fam=new Map();this.rec=new Map();this.seq=0;this.log=[];}
  handle(fn,b){const ex=(m,s=400)=>[s,{code:'P0001',message:m}];
    if(fn==='fam_create'){if(!/^[0-9a-f]{40}$/.test(b.p_fam)||(b.p_wkey||'').length<32)return ex('bad_request');if(this.fam.has(b.p_fam))return[409,{code:'23505',message:'duplicate key'}];this.fam.set(b.p_fam,sha(b.p_wkey));this.rec.set(b.p_fam,new Map());return[204,''];}
    if(fn==='rec_pull'){const m=this.rec.get(b.p_fam)||new Map();return[200,[...m.values()].filter(r=>r.seq>(b.p_since||0)).sort((a,c)=>a.seq-c.seq).slice(0,500).map(r=>({...r}))];}
    if(fn==='rec_push'){if(this.fam.get(b.p_fam)!==sha(b.p_wkey||''))return ex('forbidden');if(!Array.isArray(b.p_rows))return ex('bad_request');if(b.p_rows.length>200)return ex('too_many');const m=this.rec.get(b.p_fam);if(m.size+b.p_rows.length>60000)return ex('family_full');
      const ids=new Set();for(const x of b.p_rows){if(typeof x.id!=='string'||x.id.length<1||x.id.length>64)return[400,{code:'23514',message:'check'}];if(!/^-?\d+$/.test(String(x.u)))return[400,{code:'22P02',message:'invalid bigint'}];if(x.d.length>120000)continue;if(ids.has(x.id))return[500,{code:'21000',message:'ON CONFLICT twice'}];ids.add(x.id);}
      for(const x of b.p_rows){if(x.d.length>120000)continue;const o=m.get(x.id);if(!o||x.u>o.u)m.set(x.id,{id:x.id,u:x.u,d:x.d,seq:++this.seq});}
      return[200,Math.max(0,...[...m.values()].map(r=>r.seq))];}
    if(fn==='fam_delete'){if(this.fam.get(b.p_fam)!==sha(b.p_wkey||''))return ex('forbidden');this.fam.delete(b.p_fam);this.rec.delete(b.p_fam);return[204,''];}
    return[404,{code:'PGRST202',message:'no function '+fn}];}
  // decifra por fora da app
  open(fam,enc){const k=Buffer.from(enc,'base64url'),m=new Map();for(const r of this.rec.get(fam).values()){const b=Buffer.from(r.d,'base64url'),d=C.createDecipheriv('aes-256-gcm',k,b.subarray(0,12));d.setAuthTag(b.subarray(-16));const j=JSON.parse(Buffer.concat([d.update(b.subarray(12,-16)),d.final()]).toString('utf8'));if(j.id!==r.id||j.u!==r.u)throw Error('linha trocada');m.set(j.id,j);}return m;}
}
let browser;const launch=async()=>browser||(browser=await chromium.launch());
const w=ms=>new Promise(r=>setTimeout(r,ms));
// um telemóvel: disco = o localStorage guardado; hook(req) pode devolver 'before' (falha antes), 'after' (servidor faz, resposta perdida), 'hang'
class Phone{ constructor(n,gh,su,ver=103,disk={}){Object.assign(this,{n,gh,su,ver,disk,hook:null,reqs:[],errs:[]});}
  async start(hash='',q=''){await launch();this.dead=false;this.ctx=await browser.newContext({serviceWorkers:'block',locale:'pt-PT',viewport:{width:400,height:850}});this.ctx.setDefaultTimeout(9000);
    await this.ctx.route('**/*',r=>this.route(r).catch(()=>{}));this.page=await this.ctx.newPage();this.page.on('pageerror',e=>this.errs.push(e.message));this.page.on('dialog',d=>d.accept().catch(()=>{}));
    await this.page.goto(O+'__vazio');await this.page.evaluate(d=>{localStorage.clear();for(const k in d)localStorage.setItem(k,d[k]);},this.disk);
    await this.page.goto(O+q+hash);await this.page.waitForFunction(()=>typeof recs!=='undefined'&&typeof syncNow==='function');return this;}
  async route(r){const q=r.request(),u=q.url();
    if(u.startsWith(O)){const p=new URL(u).pathname;if(p==='/__vazio')return r.fulfill({contentType:'text/html',body:'<p>'});const f=path.join(DIR[this.ver],p==='/'?'index.html':p);if(!fs.existsSync(f))return r.fulfill({status:404,body:''});return r.fulfill({contentType:MT[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)});}
    if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:CORS});
    const isG=/api\.github\.com/.test(u),isS=/supabase\.co/.test(u);if(!isG&&!isS){this.errs.push('pedido inesperado '+u);return r.abort();}
    const lab=isG?q.method()+' '+new URL(u).pathname.replace(/^\/repos\/[^/]+\/[^/]+/,''):u.split('/').pop();const e={i:this.reqs.length,lab,g:isG,s:isS,auth:isG?q.headers().authorization:''};this.reqs.push(e);
    const h=this.hook?await this.hook(e,q):null;if(this.dead)return;
    if(h==='before')return r.abort('connectionfailed');if(h==='hang')return;
    if(Array.isArray(h))return r.fulfill({status:h[0],headers:CORS,contentType:'application/json',body:JSON.stringify(h[1]||{})});
    const [st,b]=isG?this.gh.handle(q.method(),u,q.headers(),q.postData()):this.su.handle(lab,JSON.parse(q.postData()||'{}'));
    if(h==='after')return r.abort('connectionfailed');if(typeof h==='function')await h();
    if(this.dead)return;return r.fulfill({status:st,headers:CORS,contentType:'application/json',body:b===''?'':typeof b==='string'?b:JSON.stringify(b)});}
  ev(f,a){return this.page.evaluate(f,a);}
  dump(){return this.ev(()=>Object.fromEntries(Object.entries(localStorage)));}
  async kill(){this.disk=await this.dump();this.dead=true;await this.ctx.close();return this;} // morte: fica o disco deste instante
  async reopen(ver,hash,q){if(!this.dead)await this.kill();if(ver)this.ver=ver;return this.start(hash,q);}
  recs(){return this.ev(()=>[...recs.values()].map(r=>({...r}))).then(a=>new Map(a.map(r=>[r.id,r])));}
  cfg(){return this.ev(()=>syncCfg);}
  sheet(){return this.ev(()=>document.body.classList.contains('open')?document.querySelector('#sheet').innerText:'');}
  toast(){return this.ev(()=>document.querySelector('#toast').innerText);}
  async sync(){await this.ev(async()=>{for(let i=0;i<100&&syncSt.busy;i++)await new Promise(r=>setTimeout(r,50));await syncNow();for(let i=0;i<200&&syncSt.busy;i++)await new Promise(r=>setTimeout(r,50));});return this.ev(()=>syncSt.err);}
  put(r){return this.ev(r=>{put(r);},r);}
  async family(){await this.ev(()=>{document.body.classList.remove('open');tab='more';msub='family';render(true);});}
  async tapMove(){await this.family();await this.page.click('#view [data-a="ghmove"]');await this.page.click('#sheet [data-a="ghmovego"]');}
  async done(ms=60000){await this.page.waitForFunction(()=>!ghMove.busy&&document.body.classList.contains('open')&&!document.querySelector('#sheet ol'),null,{timeout:ms});return this.sheet();}
  async move(){await this.tapMove();return this.done();}
  async join(code,confirm=true){await this.family();await this.page.fill('#view #sy-code',code);await this.page.click('#view [data-a="usecode"]');await w(400);if(confirm&&await this.page.$('#sheet [data-a="joinok"]'))await this.page.click('#sheet [data-a="joinok"]');await w(300);}
  async invite(v='full'){const c=await this.cfg();return v==='full'?'AF2.'+c.sec:`AV2.${c.fam}.${c.enc}`;}
}
const sortK=o=>Array.isArray(o)?o.map(sortK):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sortK(o[k])])):o;
const canon=o=>JSON.stringify(sortK(o));
const live=m=>new Map([...m].filter(([,r])=>r.u>0));
const newest=(...ms)=>{const o=new Map();for(const m of ms)for(const[id,r]of live(m)){const l=o.get(id);if(!l||r.u>l.u)o.set(id,r);}return o;};
// compara campo a campo: devolve lista de diferenças
function diff(exp,got){exp=live(exp);got=live(got);const d=[];for(const[id,r]of exp){const g=got.get(id);if(!g){d.push('FALTA '+id+' '+r.k);continue;}for(const k of new Set([...Object.keys(r),...Object.keys(g)]))if(k!=='anc'&&k!=='vt'&&canon(r[k])!==canon(g[k]))d.push(`CAMPO ${id}.${k}: ${canon(r[k])} -> ${canon(g[k])}`);}for(const id of got.keys())if(!exp.has(id))d.push('A MAIS '+id);return d;}
const T=[];const ok=(c,t,x='')=>{T.push([!!c,t]);console.log((c?'ok     ':'FALHA  ')+t+(c?'':'  '+(typeof x==='string'?x:JSON.stringify(x)).slice(0,900)));};
const same=(e,g,t)=>{const d=diff(e,g);ok(!d.length,`${t} [antes ${live(e).size}, depois ${live(g).size}, diferenças ${d.length}]`,d.slice(0,6));return !d.length;};
const end=async()=>{const f=T.filter(x=>!x[0]).length;console.log(`== ${T.length-f} ok, ${f} falhas`);if(browser)await browser.close();process.exit(f?1:0);};
// ---- dados realistas
const id=(t,i)=>t.toString(36).padStart(9,'0')+i.toString(36).padStart(4,'0');
function data(n=600,seed=1,days=75){let s=seed;const R=()=>(s=(s*48271)%2147483647)/2147483647;const m=new Map(),now=Date.now(),add=r=>m.set(r.id,r);
  for(let i=0;i<n;i++){const t=Math.floor(now-days*864e5+i*(days*864e5-36e5)/n),by=R()<.5?'Pai':'Mãe',k=['feed','feed','feed','sleep','nappy','nappy','pump','med','temp','note','sym','tummy','stash','growth','q'][Math.floor(R()*15)];const r={id:id(t,(i*37+seed)%46000),k,ts:t,by,u:t+Math.floor(R()*9e5)};
    if(k==='feed'){const x=R();if(x<.6)Object.assign(r,{m:'breast',lm:1+Math.floor(R()*15),rm:Math.floor(R()*15),s0:'L',s1:'R',end:t+18e5,segs:[{s:'L',a:t,b:t+9e5},{s:'R',a:t+9e5,b:t+18e5}]});else if(x<.9)Object.assign(r,{m:'bottle',ml:30+Math.floor(R()*150),milk:'formula'});else Object.assign(r,{m:'solid',food:'Puré de abóbora “com” ção 🍼'});}
    if(k==='sleep')Object.assign(r,{end:t+4e6,loc:'cot'});if(k==='nappy')Object.assign(r,{w:R()<.7,d:R()<.5,col:'yellow'});if(k==='temp')r.c=36.6;if(k==='note'){r.text='Nota <b>&"\' \n linha '+i;if(R()<.3)r.photo='data:image/jpeg;base64,'+Buffer.alloc(3000,i%255).toString('base64');}
    if(k==='growth')Object.assign(r,{kg:4.25,cm:55.5,hc:38,date:t});if(k==='med')Object.assign(r,{mid:'vitd',name:'Vitamina D',dose:'1 gota'});if(k==='q')Object.assign(r,{text:'Pergunta '+i,done:R()<.4});if(['pump','stash'].includes(k))r.ml=80;if(k==='sym')r.text='Tosse';if(k==='tummy')r.end=t+3e5;
    if(R()<.1){r.x=1;r.u+=6e5;}add(r);}
  add({id:'settings',k:'settings',name:'Bebé Teste',dob:new Date(now-days*864e5).toISOString().slice(0,10),gapH:3,wetMin:5,sex:'f',cal:'PT',carers:['Avó'],meds:[{id:'vitd',name:'Vitamina D',everyH:24,at:'10:00',on:true},{id:'ferro',name:'Ferro',everyH:12,at:'08:30',on:true}],mods:{pump:false},u:now-5e6,by:'Pai'});
  add({id:'a-c1w',k:'appt',cat:'visit',title:'Consulta de Saúde Infantil: 1.ª semana de vida',when:'1.ª semana',m:0,done:true,u:now-6e6,by:'Mãe'});add({id:'m-00',k:'mile',title:'Primeiro sorriso social',o:0,done:true,ts:now-3e9,u:now-3e9,by:'Mãe'});
  return m;}
const EV=['feed','sleep','nappy','pump','med','temp','note','sym','tummy','stash'];
const bucket=r=>r.k==='mile'?'miles':!EV.includes(r.k)?'core':new Date(parseInt(r.id.slice(0,9),36)||0).toISOString().slice(0,7);
const group=m=>{const o={};for(const r of m.values())(o[bucket(r)]=o[bucket(r)]||[]).push(r);return o;};
function seedRepo(gh,n,m){gh.repo(n);for(const[b,a]of Object.entries(group(m)))gh.put(n,`data/${b}.json`,'[\n'+a.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');}
function disk(m,{repo='x/dados',tok='tok',me='Pai',dirty=[],pre='bt:',extra={},shas}={}){const g=group(m),d={};d[pre+'buckets']=JSON.stringify(Object.keys(g));for(const b in g)d[pre+'b:'+b]=JSON.stringify(g[b]);if(repo)d[pre+'sync']=JSON.stringify({repo,token:tok});d[pre+'me']=JSON.stringify(me);d[pre+'dirty']=JSON.stringify(dirty);d[pre+'seen']='103';d[pre+'newsVer']='103';for(const k in extra)d[pre+k]=JSON.stringify(extra[k]);return d;}
module.exports={GitHub,Supa,Phone,diff,same,ok,end,data,live,newest,seedRepo,disk,group,bucket,w,id,canon,DIR,O,launch};
