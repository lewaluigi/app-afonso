const h=require('./h');(async()=>{const b=await h.chromium.launch(),p=await h.ctx(b);await h.onboard(p);
await h.tap(p,'[data-a=q][data-v=feed]');await h.tap(p,'[data-a=bottle][data-v="90"]');
await h.tap(p,'[data-a=given]');
await h.tap(p,'[data-a=q][data-v=sleep]');
// definições em A: noite, texto muito grande
await p.waitForTimeout(4000);
await h.mais(p,'phone');await h.tap(p,'[data-a=settheme][data-v=night]');await h.tap(p,'[data-a=setsize][data-v=xl]');
await h.tap(p,'[data-a=tab][data-v=home]');
await h.shot(p,'a-noite-texto-muito-grande');
await h.addBaby(p,'Bebé B','Mãe');
const st=await p.evaluate(()=>[document.documentElement.dataset.theme,document.documentElement.dataset.size]);console.log('B theme/size',st);
await h.shot(p,'b-depois-de-criar');
console.log('B',await h.txt(p));
await h.tap(p,'[data-a=q][data-v=feed]');await h.tap(p,'[data-a=bottle][data-v="150"]');
await h.tap(p,'[data-a=q][data-v=temp]');await h.tap(p,'[data-a=tset][data-v="38.5"]');await h.tap(p,'[data-a=tsave]');
await h.close(p).catch(()=>{});
// mudar B para dia/normal
await h.mais(p,'phone');await h.tap(p,'[data-a=settheme][data-v=day]');await h.tap(p,'[data-a=setsize][data-v=""]');await h.tap(p,'[data-a=tab][data-v=home]');
await h.go(p,'');console.log('A theme',await p.evaluate(()=>[document.documentElement.dataset.theme,document.documentElement.dataset.size]));
console.log('A',await h.txt(p));
console.log('A recs',h.slim(await h.recsOf(p,'bt:')));console.log('B recs',h.slim(await h.recsOf(p,'bt2:')));
console.log(p.errs);await b.close()})();
