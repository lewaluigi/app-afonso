// As cenas em que o sexto verificador da 102 perdeu mudanças, na app verdadeira (Chromium)
const {Banco,ok,info,SEMEIA,ENCHE,ESVAZIA,fim,fila,tel,toque,vivos,T,dif,limpo}=require('./ecra.js');
const so=process.argv.slice(2),q=x=>!so.length||so.includes(x);
(async()=>{const B=await new Banco().abre();const fam=async(n)=>{const sv=B.servidor(),t=[];for(let i=0;i<n;i++)t.push(await B.tel(sv,102,i?'Pai':'Mãe'));await t[0].evaluate(()=>setS({name:'Bia',dob:'2026-09-01'},true));const c=await B.cria(t[0]);for(let i=1;i<n;i++)await B.entra(t[i],c);for(const p of t)await B.sync(p);return{sv,t,c}};
 const inicia=p=>p.evaluate(async()=>{window.__net=true;window.__s=syncNow()}),acaba=p=>p.evaluate(async()=>{await window.__s;while(syncSt.busy)await new Promise(k=>setTimeout(k,5));window.__net=false;return syncSt.err});
 const poe=(p,id,o)=>p.evaluate(([id,o])=>{put({...recs.get(id),...o},true)},[id,o]),le=(p,id,...k)=>p.evaluate(([id,k])=>k.map(x=>recs.get(id)[x]),[id,k]);
 if(q('oito'))for(const n of [7,8]){const {t:[a,b]}=await fam(2);await b.evaluate(()=>setS({gapH:4},true));await B.sync(b);await B.sync(a);
  for(let i=0;i<n;i++){await b.evaluate(i=>setS({gapH:[2,2.5,3,3.5][i%4]},true),i);await T(b,20)}const quer=(await b.evaluate(()=>S().gapH));await T(a,300);await a.evaluate(()=>setS({name:'Bia Maria'},true));await B.sync(a);for(let k=0;k<3;k++){await B.sync(b);await B.sync(a)}
  const r=[await a.evaluate(()=>[S().gapH,S().name]),await b.evaluate(()=>[S().gapH,S().name])];ok(`${n} mudanças do intervalo sem rede num telemóvel, o nome mudado no outro: ficam as duas`,r.every(x=>x[0]===quer&&x[1]==='Bia Maria'),{quer,r});for(const p of[a,b])await p.context().close()}
 if(q('cego')){ // três telemóveis, cada um o seu campo; o envio do B demora
  const {sv,t:[a,b,c]}=await fam(3);await a.evaluate(()=>put({id:newId(),k:'feed',m:'bottle',ml:100,milk:'formula',ts:Date.now()-6e5},true));const id=await a.evaluate(()=>[...recs.values()].find(r=>r.k==='feed').id);for(const p of[a,b,c])await B.sync(p);
  const rede=B.rede.bind(B),i2=id;
   await poe(b,i2,{ml:120});await B.sync(b);await poe(c,i2,{note:'bolsou'});await poe(a,i2,{milk:'breast'});
   let abre;const trinco=new Promise(k=>abre=k);let leu;const jaLeu=new Promise(k=>leu=k);
   B.rede=async(s,p,r)=>{if(p===b&&/rec_pull/.test(r.request().url()))return rede(s,p,{request:()=>r.request(),abort:()=>r.abort(),fulfill:async x=>{leu();await trinco;return r.fulfill(x)}});return rede(s,p,r)};
   await inicia(b);await jaLeu;            // B: a resposta da leitura demora (rede lenta)
   await B.sync(c);                        // C lê ml 120, junta a nota, envia
   await B.sync(a);                        // A lê a de C, junta o leite, envia
   await T(c,50);await poe(c,i2,{note:'bolsou muito'}); // C emenda a sua nota
   await T(b,50);await poe(b,i2,{ml:150});  // B emenda o seu valor
   abre();await acaba(b);B.rede=rede;
   for(const p of[a,c,b,a,c,b,a])await B.sync(p);const r=[];for(const p of[a,b,c])r.push(await le(p,i2,'ml','note','milk'));
   ok('três telemóveis, cada um o seu campo, uma leitura demorada: fica a última de cada um',r.every(x=>x.join()==='150,bolsou muito,breast'),r);
  for(const p of[a,b,c])await p.context().close()}
 if(q('google')){const p=await B.tel(B.servidor());await p.evaluate(SEMEIA,{n:40});await p.evaluate(ENCHE,0);const n=await p.evaluate(()=>{put({id:newId()+'ec',k:'nappy',w:true,ts:Date.now()});return unsaved.size});let foi='';p.on('request',r=>{if(/authorize/.test(r.url()))foi=r.url().slice(0,60)});
  await p.context().route(/authorize/,r=>r.fulfill({status:200,contentType:'text/html',body:'<h1>conta</h1>'}));const fica=await p.evaluate(async()=>{window.__net=true;await gStart('save').catch(()=>{});await new Promise(k=>setTimeout(k,300));return[...recs.keys()].some(i=>/ec$/.test(i))}).catch(()=>false);ok('sem espaço, entrar com o Google: a app não sai e o registo que só está no ecrã fica',n===1&&!foi&&fica,{porGuardar:n,saiu:foi,fica});
  await p.evaluate(ESVAZIA);await p.evaluate(()=>saveAgain());await p.evaluate(()=>{window.__net=true;gStart('save').catch(()=>{})}).catch(()=>{});await T(p,800);ok('já com espaço, sai para a página da Google',!!foi,foi);await p.context().close()}
 if(q('parar')){const p=await B.tel(B.servidor()),r=await p.evaluate(()=>{const t=Date.now();put({id:newId(),k:'feed',m:'breast',ts:t-3e5,segs:[{s:'L',a:t-3e5}]},true);const x=lockApply('stopfeed',t-18e5,'0aaaaaaaalc1'),a=!!running('feed'),y=lockApply('stopfeed',t-6e4,'0aaaaaaaalc2');return[x,a,y,!!running('feed')]});ok('um «Parar» mais antigo do que a mamada não a pára; um mais novo pára',r.join()==='false,true,true,false',r);await p.context().close()}
 // As regras da junção, uma a uma, nas duas ordens: o que cada telemóvel fica tem de ser o mesmo
 const casos=['acoes','copia','empate','porEnviar','horas','grande'];if(casos.some(q)){const p=await B.tel(B.servidor()),H=36e5,T0=1797600000000,b={id:'0aaaaaaaaa1',k:'feed',m:'bottle',ts:T0,ml:100,by:'Mãe'};
  const J=(m,c,s)=>p.evaluate(([m,c,s])=>{const r=edMerge(clean(m),clean(c),s);delete r._here;return r},[m,c,s]),v=(u,o,t)=>({...b,u:T0+u,...o,...(t?{vt:{_:T0+100,$:T0+u,...Object.fromEntries(Object.entries(t).map(([k,x])=>[k,k==='!'?x:T0+x]))}}:{})});
  const duas=async(x,y)=>{const r=await J(x,y),t=await J(y,x);return{r,igual:['ml','note','x','ts','end','lm','rm'].every(k=>r[k]===t[k])&&r.u===t.u}};
  if(q('acoes')){let z=await duas(v(200,{x:1},{x:200}),v(210,{note:'depois'},{x:210,note:210}));ok('apagado e depois mudado no outro: fica, com a mudança',z.igual&&!z.r.x&&z.r.note==='depois',z);z=await duas(v(210,{x:1},{x:210}),v(200,{note:'antes'},{x:200,note:200}));ok('mudado e depois apagado no outro: fica apagado',z.igual&&z.r.x===1,z);
   const n=await p.evaluate(b=>{syncCfg={cloud:1,fam:'f'};const r={...b,u:b.ts+9,ml:120};edNote(b,r);syncCfg=null;return r.vt},{...b,u:T0});ok('uma mudança diz a sua hora e conta como a última ação',n.ml===T0+9&&n.x===T0+9&&n._===T0&&n.$===T0+9,n)}
  if(q('copia')){const z=await duas(v(450,{ml:70,note:'a'},{ml:450,note:450}),{...v(500,{ml:90}),vt:{_:T0+100,$:T0+400,ml:T0+400}});ok('uma lista que é de outra versão não vale: conta a do registo inteiro',z.igual&&z.r.ml===90&&z.r.note===undefined,z)}
  if(q('empate')){const z=await duas(v(200,{note:'a'},{note:200}),v(200,{note:'b'},{note:200}));ok('o mesmo valor mudado no mesmo instante: os dois telemóveis escolhem o mesmo',(await J(v(200,{note:'a'},{note:200}),v(200,{note:'b'},{note:200}))).note===(await J(v(200,{note:'b'},{note:200}),v(200,{note:'a'},{note:200}))).note,z)}
  if(q('porEnviar')){const m=v(300,{note:'minha'},{note:300}),c=v(400,{ml:120}),r=await J(m,c,T0+100),t=await J(m,c,T0+300);ok('uma versão antiga da app escreve por cima: o que falta enviar daqui fica',r.note==='minha'&&r.ml===120&&r.u>c.u,r);ok('... e o que já estava enviado dá lugar ao dela',t.note===undefined&&t.ml===120,t)}
  if(q('horas')){const M=6e4,f=o=>({m:'breast',ml:undefined,ts:T0,end:T0+10*M,lm:10,rm:0,...o});let z=await duas(v(200,f({lm:20,end:T0+20*M}),{lm:200,end:200}),v(210,f({ts:T0-30*M,end:T0-20*M}),{ts:210,end:210}));ok('um muda os minutos, o outro o começo: o fim acerta com os dois',z.igual&&z.r.ts===T0-30*M&&z.r.lm===20&&z.r.end===T0-10*M,z);
   const g=o=>({k:'sleep',m:undefined,ml:undefined,ts:T0,end:T0+H,...o});z=await duas(v(200,g({end:T0+10*M}),{end:200}),v(210,g({ts:T0+30*M}),{ts:210}));ok('o fim antes do começo nunca fica',z.igual&&z.r.end>z.r.ts,z)}
  if(q('grande')){const r=await J(v(150,{note:'grande',ml:130},{note:150,ml:140}),{id:b.id,k:'feed',m:'bottle',ts:T0,x:1,u:T0+200,by:'Pai',vt:{_:T0+100,$:T0+200,x:T0+200,'!':1}});ok('um apagado que veio sem o resto não tira nada do que este telemóvel sabe',r.x===1&&r.note==='grande'&&r.ml===130&&r.u===T0+200,r)}
  await p.context().close()}
 await fim(B)})().catch(e=>{console.error(e);process.exit(2)});
