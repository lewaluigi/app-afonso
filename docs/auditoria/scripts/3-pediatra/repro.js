// Repetição em contexto limpo: boas-vindas feitas pela interface, registos criados com put(ev()) (semeados por JavaScript)
const {boot}=require('./lib');const {execSync}=require('child_process');(async()=>{const {b,p,err}=await boot();
const sel=await p.$$('#sheet select');await p.fill('#sheet input[type=text]','Bebé A');await p.fill('#sheet input[type=date]','2026-10-01');await sel[1].selectOption('f');await p.tap('#sheet [data-a=setme][data-v="Mãe"]');await p.waitForTimeout(800);
await p.evaluate(()=>{const at=(mo,d,h,m=0)=>new Date(2026,mo-1,d,h,m).getTime();
for(let i=0;i<8;i++)put(ev('feed',{ts:at(12,21,1+i*3),m:'bottle',ml:100}),true); put(ev('feed',{ts:at(12,22,3),m:'bottle',ml:100}),true);
for(const [d,h,c] of [[5,3,38.4],[6,2,39.2],[20,4,38.3],[21,8,36.7]])put(ev('temp',{ts:at(12,d,h),c}),true);
for(const [d,h] of [[5,4],[5,15],[5,22],[6,3],[6,20],[20,5]])put(ev('med',{ts:at(12,d,h),name:'Paracetamol',dose:'0,6 ml'}),true);
for(let d=1;d<=22;d++)put(ev('med',{ts:at(12,d,9),mid:'vitd',name:'Vitamina D'}),true);
for(let i=0;i<20;i++)put(ev('med',{ts:at(12,10+i%10,12+i%8),mid:'vitd',name:'Vitamina D'}),true);render()});
await p.tap('#nav [data-v=hist]');await p.tap('[data-a=hsub][data-v=week]');await p.waitForTimeout(500);
const [dl]=await Promise.all([p.waitForEvent('download'),p.tap('[data-a=pdf]')]);await dl.saveAs('r.pdf');console.log(execSync('pdftotext -layout r.pdf -').toString().slice(0,1500));
for(const q of ['Que febre teve no último mês?','Quantas vezes dei paracetamol este mês?','Que medicamentos tomou no último mês?']){await p.fill('#lbar input, #lbar textarea',q);await p.press('#lbar input, #lbar textarea','Enter');await p.waitForTimeout(1500);console.log('###',(await p.innerText('#sheet')).replace(/\n+/g,' | ').slice(0,260));await p.evaluate(()=>document.body.classList.remove('open'));await p.waitForTimeout(400)}
await p.tap('#nav [data-v=health]');await p.tap('[data-a=sub][data-v=log]');await p.waitForTimeout(400);console.log('Saúde mostra 06/12:',(await p.innerText('#view')).includes('06/12'),'39,2:',(await p.innerText('#view')).includes('39,2'));
console.log(err);await b.close()})();
