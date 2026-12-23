const {boot,SHOT}=require('./lib');(async()=>{const {b,c,p,err}=await boot('st0.json');
await p.tap('#hdr [data-a=tab][data-v=more]');await p.tap('[data-a=msub][data-v=baby]');
await p.fill('#view input[data-s=bw], #view input[inputmode] >> nth=0','3,20').catch(e=>console.log(e.message.slice(0,200)));
const ins=await p.$$('#view input');for(const i of ins)console.log(await i.evaluate(e=>e.outerHTML.slice(0,200)));
await ins[2].fill('3,20');await ins[2].dispatchEvent('change');await ins[3].fill('49');await ins[3].dispatchEvent('change');await p.waitForTimeout(500);
await p.tap('#nav [data-v=health]');await p.tap('[data-a=sub][data-v=growth]');
for(const [d,kg,cm,hc] of [['2026-11-02T10:00','4,15','53,2','36,4'],['2026-12-01T11:00','5,05','57','38,2'],['2026-12-20T09:30','5,45','58,5','39']]){
await p.tap('[data-a=new][data-v=growth]');await p.waitForTimeout(300);
const f=await p.$$('#sheet input');await f[0].fill(d);await f[1].fill(kg);await f[2].fill(cm);await f[3].fill(hc);
await p.locator('#sheet button:has-text("Guardar")').tap();await p.waitForTimeout(500)}
await p.screenshot({path:SHOT+'crescimento-peso.jpg',type:'jpeg',quality:80,fullPage:true});
for(const k of ['cm','hc']){await p.tap(`[data-a=gtab][data-v=${k}]`);await p.waitForTimeout(300);await p.screenshot({path:'g_'+k+'.png',fullPage:true})}
await p.tap('#nav [data-v=home]');await p.tap('[data-a=q][data-v=temp]');await p.waitForTimeout(500);await p.screenshot({path:'temp.png'});
console.log(await p.evaluate(()=>document.querySelector('#sheet').innerHTML.slice(0,1500)));
await c.storageState({path:'st1.json'});console.log(err);await b.close()})();
