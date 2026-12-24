// node med.js <web-beta> <frases> <saida.json> : cada frase pela caixa e por lgTalk; carrega em Guardar; regista se perguntou, o que ficou ANTES da resposta e depois de «Sim»/«É mesmo»
// frase: lingua|bebe(N 14 dias, M 2 meses, S 6 meses, X sem data)|esperado|texto   esperado: kg=2.715? (pergunta) kg=5.2 (sem pergunta) - (sem medida)
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');const[W,FI,OUT]=process.argv.slice(2),TP={'.js':'text/javascript','.html':'text/html','.css':'text/css'};
const F=fs.readFileSync(FI,'utf8').split('\n').filter(s=>s.trim()&&s[0]!=='#').map(s=>{const a=s.split('|');return{l:a[0],b:a[1],e:a[2],t:a.slice(3).join('|')}});
const DOB={N:'2026-12-08',M:'2026-10-20',S:'2026-06-10',X:''};
(async()=>{const srv=http.createServer((q,a)=>{const f=path.join(W,path.normalize(decodeURIComponent(q.url.split('?')[0].replace(/\/$/,'/index.html'))));fs.readFile(f,(e,b)=>{a.writeHead(e?404:200,{'content-type':TP[path.extname(f)]||'application/octet-stream'});a.end(e?'':b)})});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const br=await chromium.launch(),O=[];
for(const l of [...new Set(F.map(f=>f.l))]){const lang=l==='br'?'pt-BR':l==='us'?'en':l,c=await br.newContext({locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await c.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await p.clock.install({time:new Date('2026-12-22T15:00:00Z')});
await p.addInitScript(([l,imp])=>{const s=(k,v)=>localStorage.setItem(k,JSON.stringify(v));s('bt:me','Mãe');s('bt:ver',9999);s('bt:lang',l);s('btp:lang',l);s('bt:country',imp?'US':'PT');s('bt:hideInstall',true);if(imp){s('bt:units','imperial');s('btp:units','imperial')}},[lang,l==='us']);
await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.waitForFunction(()=>typeof lgSubmit==='function'&&typeof lgTalk==='function'&&typeof put==='function');if(l==='us')console.log('IMPERIAL',await p.evaluate(()=>typeof IMPERIAL!=='undefined'&&IMPERIAL));
for(const f of F.filter(f=>f.l===l))for(const como of['caixa','talk']){const e0=errs.length;let r;try{r=await p.evaluate(async([t,como,dob])=>{const Q=s=>document.querySelector(s),W=ms=>new Promise(r=>setTimeout(r,ms)),T=()=>document.body.classList.contains('open')?Q('#sheet').innerText.replace(/\s*\n\s*/g,' | ').slice(0,700):'';
 recs.clear();cache={};setS(dob?{name:'B',dob}:{name:'B',dob:''},true);document.body.classList.remove('open');Q('#sheet').innerHTML='';lgDraft=[];lgCtx=null;lgW=null;Q('#lgin').value='';
 const all=()=>[...recs.values()].filter(r=>r.k!=='settings'&&!r.x).map(r=>r.k+(r.k==='feed'?':'+r.m:'')+['kg','cm','hc','ml','name','dose','c'].map(f=>r[f]!=null?` ${f}=${r[f]}`:'').join('')+(r.text?` «${r.text}»`:'')+' @'+new Date(r.ts).toLocaleString('sv').slice(8,16)+(r.end?'-'+new Date(r.end).toLocaleString('sv').slice(11,16):'')+(r.dose!=null?' DOSE':''));
 if(como==='talk')lgTalk(t);else{Q('#lgin').value=t;Q('#lbar [data-a="lgsend"]').click()}await W(30);
 const o={ouvi:[],ask:[],folha:T(),al:Q('#lgrow, .alert, #asks')?1:0,box:Q('#lgin').value};o.g0=all();
 for(let i=0;i<14&&document.body.classList.contains('open');i++){
  if(Q('#sheet [data-a="msyes"],#sheet [data-a="mskeep"]')){const m=T();o.ask.push(m.slice(0,170));if(o.antes==null)o.antes=all();(Q('#sheet [data-a="mskeep"]')||Q('#sheet [data-a="msyes"]')).click();await W(20);continue}
  if(Q('#sheet #ms-ask')){o.ask.push('SEM SUGESTAO '+T().slice(0,150));if(o.antes==null)o.antes=all();break}
  o.ouvi.push(...[...document.querySelectorAll('#sheet [data-a="mdheard"]')].map(b=>b.dataset.v));{const d=Q('#mddose');if(d&&d.value)o.pre=d.value}const b=Q('#sheet [data-a="mdno"]')||(Q('#sheet [data-a="mdok"]')&&(Q('#sheet [data-a="mdnodose"]')?.click(),Q('#sheet [data-a="mdok"]')))||[...document.querySelectorAll('#sheet [data-a="lgsave"],#sheet [data-a="lgwsave"],#sheet [data-a="mdsave"],#sheet .btn.pri')].find(b=>!b.disabled&&b.offsetParent&&!/^(askact|micbtn)$/.test(b.dataset.a));if(!b)break;const n0=T();b.click();await W(20);if(T()===n0&&i>8)break}
 o.g=all();o.fim=T().slice(0,200);return o},[f.t,como,DOB[f.b]])}catch(e){r={exc:e.message.slice(0,300),g:[],ask:[]}}
 r.errs=errs.slice(e0);const gr=r.g.filter(x=>/^growth/.test(x)).map(x=>x.replace(/^growth /,'').replace(/ @.*/,'')).sort().join('+'),e=f.e.replace('?',''),ask=/\?/.test(f.e);
 r.v=(e==='-'?!gr:gr===e)&&(f.e==='-'||ask===!!r.ask.length)?'ok':'DIF';O.push({...f,como,...r,gr})}
await c.close()}
fs.writeFileSync(OUT,JSON.stringify(O));await br.close();srv.close();console.log(OUT,O.length,'erros',O.filter(o=>o.errs.length||o.exc).length,'DIF',O.filter(o=>o.v!=='ok').length);process.exit(0)})();
