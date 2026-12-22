// dois telemóveis sem rede começam o mesmo sono; depois de sincronizar o total conta a dobrar
const {sv,phone,sync,famA,join,h}=require('./s');(async()=>{const b=await h.chromium.launch();const A=await phone(b,'A'),B=await phone(b,'B');
await h.onboard(A,'Bebé A','2026-10-01','Pai');const code=await famA(A);await sync(A);
await B.goto(h.URL);await B.waitForTimeout(1200);await h.tap(B,'[data-a=setme][data-v=Mãe]');await join(B,code);
const off=async(p,v)=>{v?sv.down.add(p.nome):sv.down.delete(p.nome);await p.context().setOffline(v);};
await off(A,true);await off(B,true);
const d=new Date();const day=d.toLocaleDateString('sv-SE',{timeZone:'Europe/Lisbon'});
for(const p of [A,B]){await h.tap(p,'[data-a=tab][data-v=hist]');await h.tap(p,'[data-a=addpast]');await h.tap(p,'#sheet [data-v=sleep]');await p.fill('#sheet [name=ts]',day+'T08:00');await p.fill('#sheet [name=end]',day+'T11:00');await h.tap(p,'[data-a=save]');}
await off(A,false);await sync(A);await off(B,false);await sync(B);await sync(A);await A.waitForTimeout(800);
for(const p of [A,B]){await h.tap(p,'[data-a=tab][data-v=home]');await h.tap(p,'[data-a=tab][data-v=hist]');console.log(p.nome,await h.txt(p,'#view'));}
await h.shot(A,'sono-em-dobro');await h.tap(A,'[data-a=summary][data-v=day]');console.log(await A.inputValue('#sumtx'));await b.close()})();
