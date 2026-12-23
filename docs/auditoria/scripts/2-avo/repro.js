// Reprodução em contexto limpo dos achados AVO de gravidade 1 e 2.
// Uso: python3 -m http.server 8902 --bind 127.0.0.1 (em web-beta/) e
//      NODE_PATH=/opt/node-tools/node_modules node repro.js
const {chromium}=require('playwright');
const URL=process.env.URL||'http://127.0.0.1:8902/';
(async()=>{const b=await chromium.launch();
async function novo(font){const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block'});
 await c.route(/^(?!http:\/\/127\.0\.0\.1)/,r=>r.abort());const p=await c.newPage();
 const s=await c.newCDPSession(p);await s.send('Page.enable');await s.send('Page.setFontSizes',{fontSizes:{standard:font,fixed:13}});
 await p.goto(URL);await p.waitForTimeout(1200);await p.locator('button:has-text("Mãe")').tap();await p.waitForTimeout(3500);return p}
const feeds=p=>p.evaluate(()=>[...recs.values()].filter(r=>r.k==='feed'&&!r.x).map(r=>({quando:new Date(r.ts).toString().slice(4,21),m:r.m,food:r.food,lm:r.lm,ml:r.ml})));
const folha=p=>p.evaluate(()=>(document.body.classList.contains('open')?document.querySelector('#sheet').innerText:'toast: '+document.querySelector('#toast').innerText).replace(/\n+/g,' | ').slice(0,200));
const escrever=async(p,t)=>{await p.fill('#lgin',t);await p.press('#lgin','Enter');await p.waitForTimeout(1800)};
for(const font of [16,24,32]){const p=await novo(font);
 await p.getByText('Alimentar').first().tap();await p.locator('button.amt:has-text("90")').tap();await p.waitForTimeout(600);
 console.log('AVO-01 letra',font/16*100+'%',JSON.stringify(await p.evaluate(()=>{const t=document.querySelector('#toast'),r=t.getBoundingClientRect();return {topo:Math.round(r.top),altura:Math.round(r.height),larguraTexto:Math.round(t.querySelector('span').getBoundingClientRect().width),botoesY:[...t.querySelectorAll('button')].map(x=>Math.round(x.getBoundingClientRect().y))}})));await p.context().close()}
for(const font of [16,32]){const p=await novo(font);
 await escrever(p,'o que o bebé comeu ontem?');console.log('AVO-03',font,await folha(p));
 await p.reload();await p.waitForTimeout(1500);await escrever(p,'mostra o que comeu ontem');console.log('AVO-02',font,await folha(p));
 await p.locator('#sheet button:has-text("Sim, às")').tap();await p.waitForTimeout(1200);
 await p.locator('#sheet button:has-text("Guardar")').tap();await p.waitForTimeout(1200);console.log('AVO-02 guardado',JSON.stringify(await feeds(p)));
 await p.reload();await p.waitForTimeout(1500);await escrever(p,'ajuda');console.log('AVO-05',await folha(p));
 await p.context().close()}
{const p=await novo(32);
 await p.getByText('Mais registos').tap();await p.waitForTimeout(600);await p.getByText('Registo de outra hora').tap();await p.waitForTimeout(600);
 await p.locator('#sheet button:has-text("Peito")').tap();await p.waitForTimeout(600);
 await p.locator('#sheet input[type=datetime-local]').fill('2026-12-21T14:00');await p.locator('#sheet button:has-text("Guardar")').tap();await p.waitForTimeout(800);
 console.log('AVO-04',JSON.stringify(await feeds(p)));
 await p.context().close()}
{const p=await novo(32);await p.locator('button.pill.av').tap();await p.waitForTimeout(600);await p.getByText('Ajuda',{exact:true}).tap();await p.waitForTimeout(600);
 console.log('AVO-06',(await p.innerText('main')).replace(/\n+/g,' | '));await p.context().close()}
await b.close()})();
