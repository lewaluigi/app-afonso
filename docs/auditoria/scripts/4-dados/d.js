const h=require('./h');(async()=>{const b=await h.chromium.launch(),p=await h.ctx(b);await h.onboard(p);
await h.tap(p,'[data-a=q][data-v=feed]');await h.tap(p,'[data-a=bottle][data-v="90"]');await h.tap(p,'[data-a=q][data-v=nappy]');await h.tap(p,'[data-a=nappy][data-v=wd]');
await h.addBaby(p,'Bebé B','Pai');await h.tap(p,'[data-a=q][data-v=feed]');await h.tap(p,'[data-a=bottle][data-v="150"]');await h.go(p,'');
await h.mais(p,'phone');await h.tap(p,'[data-a=settheme][data-v=night]');
for(const t of ['home','hist','health']){await h.tap(p,`[data-a=tab][data-v=${t}]`);await h.look(p,'n-'+t);}
await h.tap(p,'[data-a=babies]');await h.tap(p,'[data-a=babydel]');console.log(await h.txt(p,'#sheet'));await h.tap(p,'[data-a=babydelok]');await p.waitForTimeout(2500);
console.log(Object.keys(await h.dump(p)).join(' '));console.log(h.slim(await h.recsOf(p,'bt:')));await b.close()})();
