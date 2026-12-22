const {boot,SHOT}=require('./lib');(async()=>{const {b,p,err}=await boot('st2.json');
let i=0;for(const q of ['Que febre teve no último mês?','Quantas vezes dei paracetamol este mês?','Quando foi a última febre?','Qual é o percentil do peso?','Quanto pesa?','Que medicamentos tomou no último mês?','Qual foi a temperatura mais alta em dezembro?','Mostra o resumo do último mês']){
await p.fill('#lbar input, #lbar textarea',q);await p.press('#lbar input, #lbar textarea','Enter');await p.waitForTimeout(1500);
const s=await p.evaluate(()=>{const s=document.querySelector('#sheet');return document.body.classList.contains('open')?s.innerText:'(sem folha) '+document.querySelector('#toast').innerText});console.log('\n### '+q+'\n'+s.slice(0,700));await p.screenshot({path:'q'+(++i)+'.png'});
await p.evaluate(()=>document.body.classList.remove('open'));await p.waitForTimeout(400)}
console.log(err);await b.close()})();
