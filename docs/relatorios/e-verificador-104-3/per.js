// Perguntas pela barra: mostra a resposta. node per.js <versões> [filtro]
const L=require('../e-verificador-104-2/lib');const now=Date.parse('2026-12-22T20:00:00Z');const t=s=>Date.parse('2026-12-'+s+':00Z');
const M=(name,dose,ts)=>({k:'med',name,dose,ts:t(ts)}),B=(ml,ts)=>({k:'feed',m:'bottle',ml,milk:'formula',ts:t(ts)});
const S={
 a:l=>[M({pt:'Brufen','pt-BR':'Alivium',en:'Nurofen',es:'Dalsy',fr:'Advil'}[l],'2 ml','22T17:43')],
 b:l=>[M({pt:'Creme da fralda','pt-BR':'Pomada',en:'Nappy cream',es:'Crema del pañal',fr:'Crème pour le change'}[l],'','22T08:31'),M({pt:'Paracetamol','pt-BR':'Dipirona',en:'Calpol',es:'Apiretal',fr:'Doliprane'}[l],'3 ml','22T17:43'),M({pt:'Vitamina D','pt-BR':'Vitamina D',en:'Vitamin D',es:'Vitamina D',fr:'Vitamine D'}[l],'1 ml','21T09:12')],
 c:l=>[B(100,'22T09:00'),B(120,'22T13:00'),B(80,'21T08:00'),B(90,'21T12:00'),B(70,'21T18:00'),B(150,'20T08:00'),B(130,'20T15:00'),{k:'feed',m:'breast',lm:10,rm:0,ts:t('20T18:00')}]};
const Q=[
['a','pt','não',['Já dei a pomada para as assaduras hoje?','Já dei as gotas do nariz hoje?','Já dei o soro no nariz hoje?','Já lhe dei o antibiótico hoje?','Já dei o probiótico hoje?','Já dei a vitamina hoje?','Já dei o remédio da tosse hoje?','Já demos o xarope das alergias hoje?','Já dei paracetamol hoje?','Hoje já dei ferro?']],
['a','pt-BR','não',['Já dei o soro fisiológico hoje?','Já passei a pomada hoje?','Já dei o remédio de cólica hoje?','Já dei o antialérgico hoje?','Já dei dipirona hoje?']],
['a','en','no',['Did I give the teething gel today?','Have I given the saline drops today?','Did I give the antihistamine today?','Did she have her vitamins today?','Did I give the eczema cream today?','Has he had his iron today?','Did I already give the cough medicine today?']],
['a','es','no',['¿Ya le di las gotas de la nariz hoy?','¿Ya le puse la pomada hoy?','¿Ya le di el probiótico hoy?','¿Ya le di el jarabe de la tos hoy?','¿Ya le di la vitamina hoy?']],
['a','fr','non',["Ai-je déjà donné le sérum physiologique aujourd'hui ?","Est-ce que j'ai donné les gouttes pour le nez aujourd'hui ?","Ai-je déjà mis la pommade aujourd'hui ?","Ai-je donné le sirop pour la toux aujourd'hui ?","Ai-je déjà donné la vitamine aujourd'hui ?"]],
['b','pt','08:31',['Já pus o creme da fralda hoje?','Quando pus o creme da fralda?']],
['b','pt','não (ontem)',['Já dei a vitamina D hoje?','Já dei a vitamina hoje?']],
['b','pt','17:43',['Já dei paracetamol hoje?','Posso dar paracetamol agora?','Quando posso dar paracetamol outra vez?']],
['b','en','08:31',['Did I put on the nappy cream today?','When did I last use the nappy cream?']],
['b','en','no (yesterday)',['Did I give the vitamin D today?','Have I given vitamin D yet?']],
['b','es','08:31',['¿Ya le puse la crema del pañal hoy?']],['b','es','no',['¿Ya le di la vitamina D hoy?']],
['b','fr','08:31',["Ai-je déjà mis la crème pour le change aujourd'hui ?"]],['b','fr','non',["Ai-je donné la vitamine D aujourd'hui ?"]],
['b','pt-BR','não',['Já dei a vitamina D hoje?']],
['a','pt','ontem não',['Dei brufen ontem?','Dei brufen ontem à noite?','Dei brufen esta manhã?','Dei brufen de manhã?','Dei brufen anteontem?','Dei brufen na segunda?']],
['a','en','no',['Did I give Nurofen yesterday?','Did I give Nurofen this morning?']],
['c','pt','ontem 240 média; hoje 220',['Quanto leite bebeu ontem?','Quanto leite bebe por dia em média?','Bebeu mais leite hoje do que ontem?','Bebeu menos hoje?','Qual a média de leite nos últimos 2 dias?','Quantos biberões bebeu ontem?','Quanto bebeu na segunda?','Quanto bebeu anteontem?']],
['c','en','240/220',['How much milk did she drink yesterday?','How much milk does she drink per day on average?','Did she drink more today than yesterday?']],
['c','es','240/220',['¿Cuánta leche tomó ayer?','¿Cuánta leche toma al día de media?','¿Tomó más hoy que ayer?']],
['c','fr','240/220',["Combien de lait a-t-il bu hier ?","Combien de lait boit-il par jour en moyenne ?","A-t-il bu plus aujourd'hui qu'hier ?"]],
['c','pt-BR','240/220',['Quanto leite tomou ontem?','Quanto leite toma por dia em média?','Mamou mais hoje do que ontem?']]];
(async()=>{const br=await L.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']});for(const v of process.argv[2].split(',')){const s=await L.serve(()=>L.DIR[v]);for(const [sc,l,e,q] of Q)for(const x of q){if(process.argv[3]&&!new RegExp(process.argv[3]).test(sc+' '+l+' '+x))continue;const{c,p}=await L.open(br,`http://127.0.0.1:${s.address().port}/`,{st:L.store(S[sc](l),l),now});let a;try{a=(await L.say(p,x,{main:false}))[0]}catch(e){a='EXC'+e.message.slice(0,90)}console.log(`${v} ${sc} (${l}) ${x} [esp ${e}]\n     ${a.replace(x,'').slice(0,250)}`);await c.close()}}await br.close();process.exit(0)})()
