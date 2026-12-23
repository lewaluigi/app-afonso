// Muitas frases pela barra na 103 e na 104, só até à folha (sem gravar): mostra o que cada versão propõe quando difere.
const L=require('./lib');const now=Date.parse('2026-12-22T20:00:00Z');const F=require('./'+(process.env.LOTE||'lote1')+'.json');
(async()=>{const br=await L.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']});const out={};for(const v of [103,104]){const s=await L.serve(()=>L.DIR[v]);out[v]={};for(const l of Object.keys(F)){
 const t=x=>Date.parse('2026-12-'+x+':00Z');const med={pt:'Brufen','pt-BR':'Novalgina',en:'Calpol',es:'Dalsy',fr:'Doliprane'}[l];
 const R=[{k:'feed',m:'bottle',ml:120,milk:'formula',ts:t('22T18:00')},{k:'med',name:med,dose:l==='en'?'2.5 ml':'2,5 ml',ts:t('22T17:00')},{k:'nappy',w:1,d:0,ts:t('22T16:30')},{k:'sleep',ts:t('22T14:00'),end:t('22T15:00')},{k:'temp',c:37.4,ts:t('22T13:00')}];
 const{c,p}=await L.open(br,`http://127.0.0.1:${s.address().port}/`,{st:L.store(R,l),now});
 for(const f of F[l]){const r=await p.evaluate(x=>{document.body.classList.remove('open');if(typeof SC!=='undefined')SC=null;lgDraft=[];if(typeof lgW!=='undefined')lgW=null;try{lgSubmit(x)}catch(e){return'ERRO '+e.message}
   if(typeof SC!=='undefined'&&SC){const h=SC.H[0];return h?(SC.q.del?'APAGAR ':'CORRIGIR ')+scLine(h.r)+(h.o?' => '+scLine(h.o):' (igual)')+(SC.q.unsure?' [novo é o principal]':''):'NÃO SEI'}
   if(lgDraft.length)return lgDraft.map(r=>r._unk?'?'+r.text:[r.k,hm(r.ts),r.end?hm(r.end):'',r.ml||'',r.name||'',r.dose||'',r.w?'xixi':'',r.d?'cocó':'',r.c||'',r.lm||'',r.rm||'',r.text||''].filter(Boolean).join(' ')).join(' + ');
   const el=document.body.classList.contains('open')?document.querySelector('#sheet').innerText:document.querySelector('#toast').innerText;return 'FOLHA '+el.replace(/\s*\n\s*/g,'|').slice(0,90)},f);out[v][l+f]=r;await p.clock.runFor(50)}
 if(p.errs.length)console.log('ERROS',v,l,p.errs);await c.close()}}
 let d=0,n=0;for(const l of Object.keys(F))for(const f of F[l]){n++;const a=out[103][l+f],b=out[104][l+f];if(a!==b||process.argv[2]){d++;console.log(`(${l}) ${f}\n    103 ${a}\n    104 ${b}`)}}console.log(n,'frases,',d,'diferentes');await br.close();process.exit(0)})()
