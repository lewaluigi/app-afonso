const h=require('./h'),fs=require('fs');(async()=>{const b=await h.chromium.launch(),p=await h.ctx(b);await h.onboard(p);
const q=async(k)=>h.tap(p,`[data-a=q][data-v=${k}]`);
await q('feed');await h.tap(p,'[data-a=bottle][data-v="90"]');
await q('feed');await h.tap(p,'[data-a=breast][data-v=L]');await p.waitForTimeout(1500);await h.tap(p,'[data-a=stopfeed]');
await q('nappy');await h.tap(p,'[data-a=nappy][data-v=wd]');
await q('temp');await h.tap(p,'[data-a=tset][data-v="37.5"]');await h.tap(p,'[data-a=tsave]');
// vitamina, nota com acentos e =
await h.tap(p,'[data-a=morelog]');await h.tap(p,"#sheet [data-a=q][data-v=note]");
await p.fill('#sheet [name=text]','=1+1; "aspas", vírgula\nsegunda linha');await h.tap(p,'[data-a=save]');
await q('feed');await h.tap(p,'[data-a=bottle][data-v="60"]');await h.tap(p,'#view li[data-id] >> nth=0');await h.tap(p,'[data-a=del]');await p.waitForTimeout(900);
await h.mais(p,'data');
const [d1]=await Promise.all([p.waitForEvent('download'),h.tap(p,'[data-a=export][data-v=json]')]);await d1.saveAs('expA.json');console.log(d1.suggestedFilename());
const [d2]=await Promise.all([p.waitForEvent('download'),h.tap(p,'[data-a=export][data-v=csv]')]);await d2.saveAs('expA.csv');
console.log(fs.readFileSync('expA.csv','utf8'));
// cópia cifrada
await h.tap(p,'[data-a=bkopen]');await p.fill('#bk-p1',process.env.FRASE_TESTE);await p.fill('#bk-p2',process.env.FRASE_TESTE);
const [d3]=await Promise.all([p.waitForEvent('download'),h.tap(p,'[data-a=bkon]')]);await p.waitForTimeout(1500);await d3.saveAs('copiaA.json');console.log(d3.suggestedFilename(),await h.txt(p,'#sheet'));
fs.writeFileSync('stateA.json',JSON.stringify(await h.recsOf(p,'bt:')));
console.log(p.errs);await b.close()})();
