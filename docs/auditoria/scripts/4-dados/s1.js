const {sv,phone,sync,famA,join,h}=require('./s');(async()=>{const b=await h.chromium.launch();const A=await phone(b,'A'),B=await phone(b,'B');
await h.onboard(A,'Bebé A','2026-10-01','Pai');await h.tap(A,'[data-a=q][data-v=feed]');await h.tap(A,'[data-a=bottle][data-v="90"]');
const code=await famA(A);await sync(A);
await h.onboard(B,'Bebé','2026-10-01','Mãe');await join(B,code);await h.tap(B,'[data-a=tab][data-v=home]');console.log('B vê',(await h.txt(B,'#view')).slice(0,500));
// B offline; ambos registam
sv.down.add('B');await B.context().setOffline(true);
await h.tap(B,'[data-a=q][data-v=nappy]');await h.tap(B,'[data-a=nappy][data-v=w]');
await h.tap(B,'[data-a=q][data-v=feed]');await h.tap(B,'[data-a=bottle][data-v="60"]');
await h.tap(A,'[data-a=tab][data-v=home]');await h.tap(A,'[data-a=q][data-v=sleep]');await sync(A);
// B corrige a refeição de A (offline) e A apaga-a
await h.tap(B,'#view li[data-id] >> text=90 ml');await B.fill('#sheet [name=ml]','100');await h.tap(B,'[data-a=save]');
await A.waitForTimeout(1000);await h.tap(A,'#view li[data-id] >> text=90 ml');await h.tap(A,'#sheet [data-a=del]');await A.waitForTimeout(900);await sync(A);
console.log('B aviso offline',(await h.txt(B)).slice(0,300));
await B.context().setOffline(false);sv.down.clear();await sync(B);await sync(A);await sync(B);await B.waitForTimeout(1000);
for(const p of [A,B]){await h.tap(p,'[data-a=tab][data-v=home]');console.log(p.nome,h.slim(await h.recsOf(p,'bt:')));console.log(p.nome,(await h.txt(p,'#view')).slice(0,600));console.log(p.errs);}
await b.close()})();
