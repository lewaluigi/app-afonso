const h=require('./h');(async()=>{const b=await h.chromium.launch(),p=await h.ctx(b);await h.onboard(p);
const q=k=>h.tap(p,`[data-a=q][data-v=${k}]`);
await q('feed');await h.tap(p,'[data-a=bottle][data-v="90"]');
await h.tap(p,'[data-a=morelog]');await h.tap(p,'#sheet [data-a=q][data-v=note]');await p.fill('#sheet [name=text]','Fralda');await h.tap(p,'[data-a=save]');
await h.tap(p,'[data-a=tab][data-v=hist]');await h.tap(p,'[data-a=addpast]');await h.tap(p,'#sheet [data-v=sym]');await p.fill('#sheet [name=text]','Sono agitado, dado 2,5 ml às 03:00');await h.tap(p,'[data-a=save]');
await h.tap(p,'[data-a=addpast]');await h.tap(p,'#sheet [data-v=med]');await p.fill('#sheet [name=name]','Vitamina D');await p.fill('#sheet [name=dose]','5 gotas');await h.tap(p,'[data-a=save]');
const before=JSON.stringify(h.norm(await h.recsOf(p,'bt:')));
for(const L of ['en','es','fr','pt-BR','pt']){
 await h.mais(p,'lang');const v=await p.evaluate(L=>[...document.querySelector('[data-lc2=lang]').options].map(o=>o.value).find(x=>x===L||x.startsWith(L)),L);await p.selectOption('[data-lc2=lang]',v);await p.waitForTimeout(2200);
 await h.tap(p,'[data-a=tab][data-v=home]');console.log(L,'HOME',await h.txt(p,'#view'));await h.shot(p,'lingua-'+L+'-hoje');
 await h.tap(p,'[data-a=tab][data-v=hist]');console.log(L,'DIA',await h.txt(p,'#view'));await h.tap(p,'[data-a=summary][data-v=day]');console.log(L,'SUM',await p.inputValue('#sumtx'));await h.close(p);
}
console.log('dados iguais',before===JSON.stringify(h.norm(await h.recsOf(p,'bt:'))),p.errs);await b.close()})();
