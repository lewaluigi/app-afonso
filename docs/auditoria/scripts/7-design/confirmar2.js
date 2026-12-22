const {chromium}=require('playwright'),fs=require('fs');
const OUT='/home/testes/aud/a7/docs/auditoria/capturas/7-design';fs.mkdirSync(OUT,{recursive:true});
(async()=>{
 const b=await chromium.launch({args:['--lang=pt-PT']});
 const mk=async(lang,{size,time='2026-12-22T14:10:00Z',theme='day'}={})=>{
  const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block',reducedMotion:'reduce'});
  await c.route(/^(?!http:\/\/127\.0\.0\.1)/,r=>r.abort());
  const p=await c.newPage();await p.clock.install({time:new Date(time)});
  await p.goto('http://127.0.0.1:8907/');await p.waitForTimeout(600);await p.clock.runFor(1500);
  if(lang!=='pt'){await p.selectOption('#sheet select[data-lc2=lang]',lang);await p.waitForTimeout(900);await p.clock.runFor(1500)}
  await p.locator('#sheet [data-a=setme]').first().click();await p.clock.runFor(1500);
  await p.evaluate(([s,t])=>{if(s){localStorage.setItem('bt:size',JSON.stringify(s))}localStorage.setItem('bt:theme',JSON.stringify(t));applyTheme();render(true)},[size,theme]);
  await p.evaluate(()=>{document.querySelector('#toast').classList.remove('on')});
  return p};
 const shot=async(p,n,sel)=>{await p.clock.runFor(1500);await p.waitForTimeout(150);if(sel)await p.locator(sel).first().screenshot({path:OUT+'/'+n+'.jpg',type:'jpeg',quality:80});else await p.screenshot({path:OUT+'/'+n+'.jpg',type:'jpeg',quality:80})};
 const tab=(p,v)=>p.click('#nav [data-v='+v+']');

 for(const [lang,size] of [['pt','l'],['fr','xl'],['pt','xl']]){
  const p=await mk(lang,{size});
  await p.click('.tile[data-kind=feed]');await p.locator('#sheet [data-a=breast]').first().click();await p.clock.runFor(65000);
  await p.evaluate(()=>document.querySelector('#toast').classList.remove('on'));
  console.log(lang,size,await p.evaluate(()=>{const t=document.querySelector('.run .t');return[t.getBoundingClientRect().width,t.parentElement.getBoundingClientRect().height]}));
  if(size==='l')await shot(p,'cronometro-pt-tamanho-grande');
  await p.click('[data-a=stopfeed]');await p.click('[data-a=given]');await p.clock.runFor(1500);await p.evaluate(()=>document.querySelector('#toast').classList.remove('on'));
  await tab(p,'health');const li=p.locator('#view .tl li').first();await li.evaluate(e=>e.scrollIntoView({block:'center'}));await p.clock.runFor(1500);await p.screenshot({path:OUT+'/data-hora-sob-icone-'+lang+'-'+size+'.jpg',type:'jpeg',quality:80});
  console.log(await li.evaluate(e=>{const a=e.querySelector('.tm_'),d=e.querySelector('.d');return{sw:a.scrollWidth,cw:a.clientWidth,textRight:a.getBoundingClientRect().left+a.scrollWidth,iconLeft:d.getBoundingClientRect().left}}));
  await p.click('#hdr .av');await p.click('[data-a=msub][data-v=remind]');const m=p.locator('.medrow').first();await m.evaluate(e=>e.scrollIntoView({block:'center'}));await p.clock.runFor(1500);await p.screenshot({path:OUT+'/nome-medicamento-cortado-'+lang+'-'+size+'.jpg',type:'jpeg',quality:80});
  console.log(await m.evaluate(e=>{const i=e.querySelector('input'),s=getComputedStyle(i),c=document.createElement('canvas').getContext('2d');c.font=s.fontSize+' '+s.fontFamily;return{campo:i.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),texto:c.measureText(i.value).width}}));
  await p.context().close();}
 await b.close();
})();
