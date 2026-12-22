const h=require('./h'),fs=require('fs');const A=JSON.parse(fs.readFileSync('stateA.json'));(async()=>{const b=await h.chromium.launch();
for(const [nome,dob,label] of [['Bebé A','2026-10-01','mesmo'],['Bebé B','2026-10-01','outro'],['','','vazio']]){
const p=await h.ctx(b);if(label==='vazio'){await p.goto(h.URL);await p.waitForTimeout(1200);await h.tap(p,'[data-a=setme][data-v=Pai]');}else await h.onboard(p,nome,dob);
await h.restore(p,'copiaA.json',process.env.FRASE_TESTE);console.log(label,'::',await h.txt(p,'#bk-out'));
if(label==='outro'){await h.shot(p,'restaurar-outro-bebe');await h.tap(p,'[data-a=bkforce]').catch(async()=>console.log(await h.btns(p)));console.log('forçado',await h.txt(p,'#bk-out'));}
const R=await h.recsOf(p,'bt:');const d=h.norm(A),n=h.norm(R);console.log('iguais',JSON.stringify(d)===JSON.stringify(n),d.length,n.length,h.slim(R.filter(r=>r.k==='settings')));
if(label==='mesmo'){await h.close(p);await h.restore(p,'copiaA.json',process.env.FRASE_TESTE);console.log('2x',await h.txt(p,'#bk-out'),h.norm(await h.recsOf(p,'bt:')).length);}
await p.context().close();}
// importar JSON
for(const nome of ['Bebé A','Bebé B']){const p=await h.ctx(b);await h.onboard(p,nome);await h.mais(p,'data');await p.setInputFiles('input[data-c=import]','expA.json');await p.waitForTimeout(1500);console.log('imp',nome,await h.txt(p,'#sheet'));
const n=h.norm(await h.recsOf(p,'bt:'));console.log('iguais',JSON.stringify(n)===JSON.stringify(h.norm(A)),n.length);await p.context().close();}
await b.close()})();
