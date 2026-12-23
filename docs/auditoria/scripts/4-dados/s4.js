// um só telemóvel: duas sestas sobrepostas 08:00-11:00 e 09:00-11:00 dão 5h
const h=require('./h');(async()=>{const b=await h.chromium.launch(),p=await h.ctx(b);await h.onboard(p);
const day=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Lisbon'});await h.tap(p,'[data-a=tab][data-v=hist]');
for(const s of ['08:00','09:00']){await h.tap(p,'[data-a=addpast]');await h.tap(p,'#sheet [data-v=sleep]');await p.fill('#sheet [name=ts]',day+'T'+s);await p.fill('#sheet [name=end]',day+'T11:00');await h.tap(p,'[data-a=save]');console.log(await h.txt(p,'#toast'));}
console.log(await h.txt(p,'#view'));await b.close()})();
