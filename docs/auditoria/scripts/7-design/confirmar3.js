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

 const p=await mk('pt');const errs=[];let cur='';p.on('pageerror',e=>errs.push(cur+': '+e.message));
 const act=(a)=>p.evaluate(a=>{const e=document.createElement('button');e.dataset.a=a;e.style.display='none';document.body.appendChild(e);e.click();e.remove()},a);
 for(cur of ['about','news','emcard','feedback','bkopen','micdiag','sharemake','emloc','famnew','connect','viewcode','lrnsheet','nanosheet','vosksheet']){await act(cur);await p.clock.runFor(800);await p.waitForTimeout(100);await p.evaluate(()=>document.body.classList.remove('open'))}
 console.log(errs);
 await p.evaluate(()=>document.querySelector('#toast').classList.remove('on'));
 await p.click('[data-a=morelog]');await p.click('#sheet [data-a=addpast]');await p.click('#sheet [data-v=growth]');await p.click('#sheet [data-a=save]');
 await p.clock.runFor(700);await p.waitForTimeout(150);await p.screenshot({path:OUT+'/erro-em-toast.jpg',type:'jpeg',quality:80});
 console.log(await p.evaluate(()=>document.querySelector('#toast').innerText));
 await p.clock.runFor(3500);console.log('on after 4.2s',await p.evaluate(()=>document.querySelector('#toast').classList.contains('on')));
 await p.evaluate(()=>{document.body.classList.remove('open')});
 await p.click('.tile[data-kind=nappy]');await p.click('#sheet [data-a=nappy][data-v=w]');await p.clock.runFor(1500);await p.evaluate(()=>document.querySelector('#toast').classList.remove('on'));
 await p.click('.tl li[data-id]');await p.click('#sheet [data-a=del]');await p.clock.runFor(1500);await p.waitForTimeout(100);
 await p.screenshot({path:OUT+'/apagado-sem-anular.jpg',type:'jpeg',quality:80});
 console.log(JSON.stringify(await p.evaluate(()=>document.querySelector('#toast').innerHTML)));
 await b.close();
})();
