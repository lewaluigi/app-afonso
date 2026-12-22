const h=require('./h');(async()=>{const b=await h.chromium.launch(),p=await h.ctx(b);await h.onboard(p);await h.addBaby(p,'Bebé B','Pai');await h.go(p,'');
await h.mais(p,'lang');await p.selectOption('[data-lc2=units]','i');await p.waitForTimeout(2000);await h.tap(p,'[data-a=tab][data-v=home]');await h.tap(p,'[data-a=q][data-v=feed]');console.log('A',(await h.txt(p,'#sheet')).slice(80,250));await h.close(p);
await h.go(p,'2');await h.tap(p,'[data-a=q][data-v=feed]');console.log('B',(await h.txt(p,'#sheet')).slice(80,250));await b.close()})();
