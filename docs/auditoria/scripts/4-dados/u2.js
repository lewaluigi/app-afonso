const h=require('./h');(async()=>{const b=await h.chromium.launch(),p=await h.ctx(b);await h.onboard(p);
await h.mais(p,'lang');await p.selectOption('[data-lc2=units]','i');await p.waitForTimeout(2000);
await h.tap(p,'[data-a=tab][data-v=home]');
await h.tap(p,'[data-a=q][data-v=temp]');await p.fill('#tv','0');await h.tap(p,'[data-a=tsave]');console.log('toast',await h.txt(p,'#toast'));
await p.fill('#tv','101');await h.tap(p,'[data-a=tsave]');console.log('sheet',(await h.txt(p,'#sheet')).slice(0,200));await h.shot(p,'imperial-alerta-em-celsius');await h.close(p);
console.log('HOME',(await h.txt(p)).slice(0,400));
for(const [k,v] of [['ml','3,3'],]){await h.tap(p,'[data-a=q][data-v=feed]');await p.fill('#ml-custom',v);await h.tap(p,'[data-a=bottle][data-v=custom]');}
const before=h.slim(await h.recsOf(p,'bt:'));
const n=await p.locator('#view li[data-id]').count();
for(let i=0;i<n;i++){await h.tap(p,`#view li[data-id] >> nth=${i}`);await h.tap(p,'[data-a=save]');}
console.log(before,h.slim(await h.recsOf(p,'bt:')));
// voltar a métrico
await h.mais(p,'lang');await p.selectOption('[data-lc2=units]','m');await p.waitForTimeout(2000);await h.tap(p,'[data-a=tab][data-v=home]');console.log(await h.txt(p,'#view'));
await b.close()})();
