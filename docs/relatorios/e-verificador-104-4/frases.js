// node frases.js <versões> <ficheiro.txt> [filtro] : linhas «língua | diário | esperado | frase».
// esperado: C <DD>T<HH:MM> <texto>  só muda esse registo e o novo tem o texto (& separa vários) ; D <DD>T<HH:MM> só apaga esse ; N <texto> só entra registo novo ; 0 nada muda ; várias alternativas com ||
// resultado: certo ; PERG (nada mudou: perguntou ou não percebeu) ; ANTIGO (mexeu num registo antigo errado ou com valor errado) ; NOVO (criou registo que não devia ou errado)
const L=require('../e-verificador-104-2/lib'),path=require('path'),fs=require('fs');
const M={pt:['Brufen','Ben-u-ron','Vitamina D'],'pt-BR':['Alivium','Tylenol','Vitamina D'],en:['Nurofen','Calpol','Vitamin D'],es:['Dalsy','Apiretal','Vitamina D'],fr:['Advil','Doliprane','Vitamine D']};
const G={pt:['Paracetamol','Ibuprofeno','Amoxicilina'],'pt-BR':['Dipirona','Ibuprofeno','Amoxicilina'],en:['Paracetamol','Ibuprofen','Amoxicillin'],es:['Paracetamol','Ibuprofeno','Amoxicilina'],fr:['Paracétamol','Ibuprofène','Amoxicilline']};
const NT={pt:'Vomitou um pouco','pt-BR':'Vomitou um pouco',en:'Threw up a little',es:'Vomitó un poco',fr:'A vomi un peu'};
const D={
 rico:(l,n)=>{const[a,b,c]=n[l],d=l==='en'?'.':',';const g={pt:'gotas','pt-BR':'gotas',en:'drops',es:'gotas',fr:'gouttes'}[l];return[
 ['med',{name:a,dose:'2 ml'},'22T07:30'],['med',{name:a,dose:`2${d}5 ml`},'22T13:40'],['med',{name:a,dose:'3 ml'},'22T19:10'],['med',{name:b,dose:'4 ml'},'22T10:15'],['med',{name:c,dose:c.startsWith('V')?'3 '+g:'6 ml'},'22T08:00'],
 ['feed',{m:'bottle',ml:110,milk:'formula'},'22T06:45'],['feed',{m:'bottle',ml:130,milk:'formula'},'22T10:30'],['feed',{m:'bottle',ml:140,milk:'formula'},'22T14:20'],['feed',{m:'bottle',ml:90,milk:'formula'},'22T18:15'],
 ['feed',{m:'breast',lm:10,rm:0},'22T12:00'],['feed',{m:'breast',lm:0,rm:8},'22T16:45'],
 ['sleep',{type:'night'},'21T21:30','22T06:30'],['sleep',{type:'nap'},'22T09:00','22T10:00'],['sleep',{type:'nap'},'22T15:00','22T16:20'],
 ['nappy',{w:1,d:0},'22T07:00'],['nappy',{w:0,d:1},'22T10:50'],['nappy',{w:1,d:1},'22T17:30'],
 ['temp',{c:38.4},'22T08:10'],['temp',{c:37.9},'22T14:00'],['temp',{c:37.2},'22T19:00'],['note',{text:NT[l]},'22T12:30'],
 ['med',{name:a,dose:'2 ml'},'21T08:00'],['med',{name:a,dose:`2${d}5 ml`},'21T20:00'],['med',{name:b,dose:'4 ml'},'21T14:00'],['med',{name:c,dose:c.startsWith('V')?'3 '+g:'6 ml'},'21T09:00'],
 ['feed',{m:'bottle',ml:100,milk:'formula'},'21T07:00'],['feed',{m:'bottle',ml:150,milk:'formula'},'21T19:30'],['feed',{m:'breast',lm:9,rm:0},'21T12:30'],
 ['sleep',{type:'night'},'20T22:00','21T06:00'],['sleep',{type:'nap'},'21T10:00','21T11:00'],['sleep',{type:'nap'},'21T14:30','21T16:00'],
 ['nappy',{w:1,d:0},'21T09:30'],['nappy',{w:0,d:1},'21T17:00'],['temp',{c:38.8},'21T18:00'],
 ['med',{name:b,dose:`3${d}5 ml`},'20T15:00'],['feed',{m:'bottle',ml:120,milk:'formula'},'20T13:00'],['temp',{c:37.5},'20T19:00'],['nappy',{w:1,d:0},'20T16:00']]},
 pouco:(l,n)=>{const[a,b]=n[l];return[['med',{name:a,dose:'5 ml'},'22T16:00'],['med',{name:b,dose:'3 ml'},'22T12:00'],['feed',{m:'bottle',ml:120,milk:'formula'},'22T17:00'],['feed',{m:'breast',lm:12,rm:0},'22T18:30'],['sleep',{},'22T13:00','22T14:30'],['sleep',{},'21T22:00','22T07:00'],['nappy',{w:1,d:0},'22T15:00'],['temp',{c:37.8},'22T11:00'],['feed',{m:'bottle',ml:100,milk:'formula'},'21T18:00'],['med',{name:b,dose:'3 ml'},'21T12:00']]},
 vazio:()=>[]};
const mk=(l,d)=>{const[x,y]=d.split('/');return D[x](l,y==='g'?G:M).map(([k,o,ts,end])=>({k,...o,ts,...(end?{end}:{})}))};
const P=x=>Date.parse('2026-12-'+x+':00Z');
const load=f=>fs.readFileSync(f,'utf8').split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('#')).map(s=>{const[l,d,e,...t]=s.split('|').map(x=>x.trim());return{l,d:d.split('@')[0],now:d.split('@')[1],e,t:t.join('|')}});
const judge=(e0,out,inn)=>{const has=(x,ts)=>x.split(' ').slice(1,3).join(' ').startsWith(ts.replace('T',' '));if(!out.length&&!inn.length)return e0.split(' OU ').some(e=>e.trim()==='0')?'certo':'PERG';
 for(const e1 of e0.split(' OU ')){const e=e1.trim().split(' '),k=e[0],txt=s=>!s||s.split('&').every(q=>inn.some(x=>(x+' ').includes(q.trim()+(/\d$/.test(q)?' ':''))));
  if(k==='C'&&out.length===1&&has(out[0],e[1])&&inn.length===1&&txt(e.slice(2).join(' ')))return'certo';if(k==='D'&&out.length===1&&has(out[0],e[1])&&!inn.length)return'certo';if(k==='N'&&!out.length&&inn.length&&txt(e.slice(1).join(' ')))return'certo';}
 return out.length?'ANTIGO':'NOVO'};
module.exports={load,mk,judge,P};
if(require.main===module)(async()=>{const V=process.argv[2].split(','),F=load(path.resolve(process.argv[3])),re=process.argv[4]&&new RegExp(process.argv[4]);
const br=await L.chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--no-proxy-server']});const srv={};for(const v of V)srv[v]=await L.serve(()=>L.DIR[v]);const T={};
for(const f of F){if(re&&!re.test(f.l+' '+f.t))continue;for(const v of V){const R=mk(f.l,f.d).map(r=>({...r,ts:P(r.ts),...(r.end?{end:P(r.end)}:{})}));
 const{c,p}=await L.open(br,`http://127.0.0.1:${srv[v].address().port}/`,{st:L.store(R,f.l,{}),now:f.now?P(f.now):P('22T20:00')});let j='EXC';
 try{const seen=await L.say(p,f.t),B=R.map(L.one),A=(await L.reloadDump(p)).map(L.one);const out=B.filter(x=>!A.includes(x)),inn=A.filter(x=>!B.includes(x));j=judge(f.e,out,inn);
 if(j!=='certo'||process.env.TUDO||p.errs.length){const quiet=j==='PERG'&&!process.env.TUDO;console.log(`${j} ${v} (${f.l}/${f.d}) «${f.t}» esp: ${f.e}`+(quiet?'  :: '+seen[0].replace(f.t,'').slice(0,110):`\n   ${out.length?'SAIU '+out.join(' ## ')+'  ':''}ENTROU ${inn.join(' ## ')||'(nada)'}\n   folha: ${seen.join(' >> ').slice(0,+process.env.N||380)}`)+(p.errs.length?' ERROS '+p.errs:''))}}catch(e){console.log('EXC',v,f.t,e.message.slice(0,120))}
 (T[v]=T[v]||{})[j]=(T[v][j]||0)+1;await c.close()}}
console.log(JSON.stringify(T));await br.close();process.exit(0)})();
