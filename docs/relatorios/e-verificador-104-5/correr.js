// node correr.js <versões> <ficheiro> [VOZ=1] [DIARIO=rico|pouco|vazio] [FILTRO=re] : cada frase num diário limpo, relógio 22/12/2026 20:00 Lisboa.
// Guarda tudo em SAIDA (json). Vereditos: certo ; LISTA ; MAIS ; PERG (difere, mas a folha pergunta/avisa dose ou hora) ; DIFERE
const L=require('../e-verificador-104-2/lib'),F4=require('../e-verificador-104-4/frases'),fs=require('fs');const P=x=>Date.parse('2026-12-'+x+':00Z'),NOW=P('22T20:00');
const F=fs.readFileSync(process.argv[3],'utf8').split('\n').filter(s=>s.trim()&&s[0]!=='#').map(s=>{const[l,e,...t]=s.split('|');
 // o esperado pode ter «||»
 const all=s.slice(l.length+1),k=all.lastIndexOf('|');return{l,e:all.slice(0,k).trim(),t:all.slice(k+1).trim()}}),re=process.env.FILTRO&&new RegExp(process.env.FILTRO);
const n=s=>String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d),(\d)/g,'$1.$2').trim();
const loc=t=>{const d=new Date(t);return d.toISOString().slice(8,16)}; // Lisboa = UTC no inverno
const HT=(x,def='22T')=>x.includes('T')?x:def+x;
const same=(ts,at,tol=2)=>!at?Math.abs(ts-NOW)<=5*60e3:at==='?'?true:/T$/.test(at)?loc(ts).startsWith(at):Math.abs(ts-P(HT(at)))<=tol*60e3;
function hit(tok,r){const w=tok.split(/\s+/),k=w[0],atx=w.find(x=>x[0]==='@'),at=atx?atx.slice(1):'';const a=w.slice(1).filter(x=>x[0]!=='@').join(' ');
 if(k==='M'){if(r.k!=='med')return 0;const[nm,...d]=a.split(' ');const ds=d.join(' ');return n(r.name).replace(/-/g,'').includes(n(nm).replace(/-/g,''))&&(ds==='?'||n(r.dose).replace(/miligramas?|milligram(me)?s?|miligramos?/,'mg').replace(/mililitros?|millilit(re|er)s?|mls\b/,'ml').replace(/puffs?/,'').trim()===n(ds)||n(r.dose)===n(ds)||n(r.dose)===n(ds)+'s')&&same(r.ts,at)}
 if(k==='B')return r.k==='feed'&&r.m==='bottle'&&+r.ml===+a.replace(',','.')&&same(r.ts,at);
 if(k==='P'){if(r.k!=='feed'||r.m!=='breast')return 0;for(const x of a.split(' ').filter(Boolean)){const v=+x.slice(1);const f=x[0]==='e'?'lm':'rm';if(v?+r[f]!==v:!(r[f]>0||r.side===(x[0]==='e'?'L':'R')||r.s))return 0}return same(r.ts,at,20)||r.end&&same(r.end,at)}
 if(k==='F')return r.k==='nappy'&&(!a||(!!r.w===a.includes('w')&&!!r.d===a.includes('d')))&&same(r.ts,at);
 if(k==='S'){if(r.k!=='sleep')return 0;if(!a&&!at)return 1;const s=(atx?'@'+at:a).replace('@','');if(s==='-')return !r.end&&same(r.ts,'');const m=/^(.*?\d\d:\d\d)-(.*)$/.exec(s);if(!m)return 1;return same(r.ts,m[1])&&(m[2]?r.end&&same(r.end,m[2]):!r.end)}
 if(k==='T')return r.k==='temp'&&+r.c===+a.replace(',','.')&&same(r.ts,at);
 if(k==='C')return r.k==='feed'&&r.m==='solid'&&n(r.food).includes(n(a))&&same(r.ts,at);
 if(k==='W')return r.k==='growth'&&Math.abs((r.kg||r.weight||r.w||0)-+a.replace(',','.'))<.001&&same(r.ts,at,900);
 if(k==='H')return r.k==='growth'&&+(r.cm||r.height||r.h||0)===+a&&same(r.ts,at,900);
 if(k==='BA')return r.k==='bath'&&same(r.ts,at);if(k==='N')return(r.k==='note'||r.k==='sym');if(k==='E')return r.k==='pump'&&+r.ml===+a&&same(r.ts,at);if(k==='TT')return r.k==='tummy';return 0}
function judge(e,inn,out,seen){const s0=seen[0]||'';const isL=/Qual destes registos|Não encontrei esse registo|Which of these records|Cuál de estos registros|Lequel de ces enreg|couldn't find|find that record|No encontr|Je n'ai pas trouvé/i.test(s0),isM=/Ainda não foi dado\?|Not given yet|Aún no se ha dado|Pas encore donné/i.test(s0);
 for(const a of e.split('||').map(x=>x.trim())){if(a==='LISTA'&&isL)return'certo';if(a==='MAIS'&&isM)return'certo';if(a==='LISTA'||a==='MAIS')continue;const T=a==='0'?[]:a.split(';').map(x=>x.trim());let R=inn.slice(),ok=!out.length;for(const t of T){const i=R.findIndex(r=>hit(t,r));if(i<0){if(t==='N')continue;ok=false;break}R.splice(i,1)}
 if(ok&&!R.some(r=>!(r.k==='note'||r.k==='sym')))return'certo'}
 if(isL)return'LISTA';if(isM)return'MAIS';return/Não percebi|Confirma antes|catch the|Check it before|No entendí|Je n'ai pas (bien )?compris|Qual foi a dose|What dose|What was the dose|A que horas|What time|qué hora|quelle heure|Qual está certo|Não disseste|deduzida|sem dose/i.test(seen.join(' '))?'PERG':'DIFERE'}
(async()=>{const br=await L.chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--no-proxy-server']});const V=process.argv[2].split(','),srv={},O=[],T={};for(const v of V){srv[v]=await L.serve(()=>L.DIR[v]);T[v]={}}
for(const f of F){if(re&&!re.test(f.l+' '+f.t))continue;const o={...f};for(const v of V){const R=F4.mk(f.l,process.env.DIARIO||'rico').map(r=>({...r,ts:P(r.ts),...(r.end?{end:P(r.end)}:{})}));
 const{c,p}=await L.open(br,`http://127.0.0.1:${srv[v].address().port}/`,{st:L.store(R,f.l,{}),now:NOW});let j='EXC',x={};
 try{let seen;if(process.env.VOZ){await p.evaluate(t=>lgSubmit(t,true),f.t);await p.waitForTimeout(120);await p.clock.runFor(400);seen=[await L.sheet(p)];for(let i=0;i<8;i++){const b=p.locator('#sheet [data-a="lgsave"], #sheet [data-a="lgwsave"], #sheet .btn.pri').first();if(!(await p.evaluate(()=>document.body.classList.contains('open')))||!(await b.count()))break;if(await b.getAttribute('data-a')==='scnote')break;await b.click({timeout:3000}).catch(()=>{});await p.clock.runFor(500);seen.push(await L.sheet(p))}}
  else{await p.fill('#lgin',f.t);await p.press('#lgin','Enter');await p.waitForTimeout(100);await p.clock.runFor(400);seen=[await L.sheet(p)];for(let i=0;i<6;i++){const b=p.locator('#sheet [data-a="lgsave"], #sheet [data-a="lgwsave"]').first();if(!(await p.evaluate(()=>document.body.classList.contains('open')))||!(await b.count()))break;await b.click({timeout:3000}).catch(()=>seen.push('CLIQUE'));await p.clock.runFor(500);seen.push(await L.sheet(p))}}
  const A=await L.reloadDump(p),B=R.map(L.one);const inn=A.filter(r=>!B.includes(L.one(r))),An=A.map(L.one),out=B.filter(b=>!An.includes(b));j=judge(f.e,inn,out,seen);x={j,inn:inn.map(L.one),out,seen,errs:p.errs}}catch(e){x={j,err:e.message.slice(0,150)}}
 o[v]=x;T[v][x.j]=(T[v][x.j]||0)+1;await c.close()}O.push(o);
 if(V.some(v=>o[v].j!=='certo')){console.log(`\n(${f.l}) «${f.t}»\n   esp ${f.e}`);for(const v of V){const x=o[v];console.log(`   ${v} ${x.j}: ${x.out&&x.out.length?'SAIU '+x.out.join(' ## ')+' ':''}${(x.inn||[]).join(' ## ')||x.err||'(nada)'}${(x.errs||[]).length?' ERROS '+x.errs:''}${x.j!=='certo'?'\n        folha: '+(x.seen||[]).join(' >> ').replace(f.t,'~').slice(0,240):''}`)}}}
console.log('\nTOTAL',JSON.stringify(T));if(process.env.SAIDA)fs.writeFileSync(process.env.SAIDA,JSON.stringify(O,null,1));await br.close();process.exit(0)})();
