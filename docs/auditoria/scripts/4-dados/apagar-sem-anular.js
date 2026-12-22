// apagar pelo botão «Apagar» da folha: sem «Anular», sem confirmação, e a cópia não recupera
const h=require('./h'),fs=require('fs');(async()=>{const b=await h.chromium.launch(),p=await h.ctx(b);await h.onboard(p);
await h.tap(p,'[data-a=q][data-v=feed]');await h.tap(p,'[data-a=bottle][data-v="90"]');
await h.mais(p,'data');await h.tap(p,'[data-a=bkopen]');await p.fill('#bk-p1',process.env.FRASE_TESTE);await p.fill('#bk-p2',process.env.FRASE_TESTE);
const [d]=await Promise.all([p.waitForEvent('download'),h.tap(p,'[data-a=bkon]')]);await p.waitForTimeout(1500);await d.saveAs('copiaDel.json');await h.close(p);
await h.tap(p,'[data-a=tab][data-v=home]');await p.waitForTimeout(6000);
await h.tap(p,'#view li[data-id]');await h.tap(p,'#sheet [data-a=del]');await p.waitForTimeout(900);
console.log('toast',await p.innerHTML('#toast'));await h.shot(p,'apagar-sem-anular');
await h.restore(p,'copiaDel.json',process.env.FRASE_TESTE);console.log(await h.txt(p,'#bk-out'));
console.log(h.slim(await h.recsOf(p,'bt:')));await b.close()})();
