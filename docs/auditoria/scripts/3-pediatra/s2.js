const {boot,SHOT}=require('./lib');(async()=>{const {b,c,p,err}=await boot();
const sel=await p.$$('#sheet select');
await p.fill('#sheet input[type=text]','Bebé A');await p.fill('#sheet input[type=date]','2026-10-01');await sel[1].selectOption('f');
await p.tap('#sheet [data-a=setme][data-v="Mãe"]');await p.waitForTimeout(800);
await p.screenshot({path:'s2.png'});
await p.tap('#hdr [data-a=tab][data-v=more]');await p.waitForTimeout(600);
const dump=async(n)=>{console.log('---'+n);console.log((await p.innerText('#view')).slice(0,900));console.log(await p.evaluate(()=>[...document.querySelectorAll('#view button,#view input,#view select,#view summary')].filter(e=>e.offsetParent).map(e=>(e.dataset.a||e.dataset.s||e.type||e.tagName)+':'+(e.dataset.v||e.name||'')+':'+(e.innerText||e.id||'').slice(0,25).replace(/\n/g,' ')).join(' | ')))};
await dump('more');
await c.storageState({path:'st0.json'});console.log(err);await b.close()})();
