const {sv,phone,sync,famA,join,h}=require('./s');(async()=>{const b=await h.chromium.launch();const A=await phone(b,'A'),B=await phone(b,'B');
await h.onboard(A,'Bebé A','2026-10-01','Pai');await h.tap(A,'[data-a=q][data-v=feed]');await h.tap(A,'[data-a=bottle][data-v="90"]');
const code=await famA(A);await sync(A);
await B.goto(h.URL);await B.waitForTimeout(1200);await h.tap(B,'[data-a=setme][data-v=Mãe]');await join(B,code);await h.tap(B,'[data-a=tab][data-v=home]');
await sync(A);
const off=async(p,v)=>{v?sv.down.add(p.nome):sv.down.delete(p.nome);await p.context().setOffline(v);};
await off(A,true);await off(B,true);
for(const p of [A,B]){await h.tap(p,'[data-a=tab][data-v=home]');await h.tap(p,'[data-a=q][data-v=sleep]');await h.tap(p,'[data-a=given]');await p.waitForTimeout(1200);}
await off(A,false);await sync(A);await off(B,false);await sync(B);await sync(A);await A.waitForTimeout(1000);
for(const p of [A,B]){await h.tap(p,'[data-a=tab][data-v=home]');console.log(p.nome,(await h.txt(p,'#view')));}
await h.shot(A,'dois-sonos-e-duas-vitaminas');
// Acordou uma vez
await h.tap(A,'[data-a=q][data-v=sleep]');await A.waitForTimeout(1500);console.log('A depois de Acordou',(await h.txt(A,'#view')));await h.shot(A,'depois-de-acordou-continua-a-dormir');
await h.tap(A,'[data-a=tab][data-v=health]');console.log((await h.txt(A,'#view')));
await b.close()})();
