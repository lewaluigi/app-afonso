const {boot,SHOT}=require('./lib');const {execSync}=require('child_process');(async()=>{const {b,p,err}=await boot('st2.json');
await p.tap('#hdr [data-a=tab][data-v=more]');await p.tap('[data-a=msub][data-v=lang]');await p.waitForTimeout(300);
await (await p.$$('#view select'))[1].selectOption('i');await p.waitForTimeout(900);
await p.tap('#nav [data-v=hist]');await p.tap('[data-a=hsub][data-v=week]');await p.waitForTimeout(500);
const [dl]=await Promise.all([p.waitForEvent('download'),p.tap('[data-a=pdf]')]);await dl.saveAs('imp.pdf');console.log(execSync('pdftotext -layout imp.pdf -').toString());
await p.tap('#nav [data-v=health]');await p.tap('[data-a=sub][data-v=growth]');await p.waitForTimeout(400);console.log((await p.innerText('#view')));
console.log(err);await b.close()})();
