const {sv,phone,sync,famA,join,h}=require('./s');(async()=>{const b=await h.chromium.launch();const A=await phone(b,'A'),B=await phone(b,'B');
await h.onboard(A,'Bebé A','2026-10-01','Pai');const code=await famA(A);await sync(A);
await B.goto(h.URL);await B.waitForTimeout(1200);await h.tap(B,'[data-a=setme][data-v=Mãe]');await join(B,code);
await h.addBaby(A,'Bebé B','Pai');await h.go(A,'');
const off=async(p,v)=>{v?sv.down.add(p.nome):sv.down.delete(p.nome);};
await off(A,true);await h.tap(A,'[data-a=q][data-v=feed]');await h.tap(A,'[data-a=bottle][data-v="90"]');await h.tap(A,'[data-a=q][data-v=nappy]');await h.tap(A,'[data-a=nappy][data-v=w]');
await h.go(A,'2');await off(A,false);await A.waitForTimeout(8000);await sync(A);await sync(B);await h.tap(B,'[data-a=tab][data-v=home]');
console.log('no 2.º telemóvel (Bebé A):',(await h.txt(B,'#view')).slice(-200));console.log('A (a ver Bebé B):',(await h.txt(A)).slice(0,120));await h.shot(A,'registos-do-outro-bebe-por-enviar');
// apagar depois editar
await h.go(A,'');await sync(A);await sync(B);await h.tap(B,'[data-a=tab][data-v=home]');console.log('depois de abrir A:',(await h.txt(B,'#view')).slice(-200));
await off(B,true);await h.tap(A,'[data-a=tab][data-v=home]');await h.tap(A,'#view li[data-id] >> text=90 ml');await h.tap(A,'#sheet [data-a=del]');await A.waitForTimeout(900);await sync(A);
await B.waitForTimeout(1000);await h.tap(B,'#view li[data-id] >> text=90 ml');await B.fill('#sheet [name=ml]','110');await h.tap(B,'[data-a=save]');await off(B,false);await sync(B);await sync(A);await sync(B);
for(const p of [A,B])console.log(p.nome,h.slim(await h.recsOf(p,'bt:')).filter(s=>s.includes('feed')));
await b.close()})();
