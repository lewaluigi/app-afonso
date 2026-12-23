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
 // A: timer, side button, med name, per language and size
 for(const [lang,size] of [['pt','xl'],['fr','xl'],['fr',''],['en','']]){
  const p=await mk(lang,{size});
  await p.click('.tile[data-kind=feed]');await p.locator('#sheet [data-a=breast]').first().click();await p.clock.runFor(65000);
  await p.evaluate(()=>document.querySelector('#toast').classList.remove('on'));
  await shot(p,'cronometro-'+lang+(size?'-grande':''));
  console.log(lang,size,await p.evaluate(()=>{const r=document.querySelector('.run');const t=r.querySelector('.t');return{btns:[...r.querySelectorAll('button')].map(x=>x.innerText),tw:t.getBoundingClientRect().width,h:r.getBoundingClientRect().height}}));
  await p.click('[data-a=stopfeed]');await p.clock.runFor(1500);
  await p.click('[data-a=given]');await p.clock.runFor(1500);await p.evaluate(()=>document.querySelector('#toast').classList.remove('on'));
  await tab(p,'health');await shot(p,'bebe-saude-'+lang+(size?'-grande':''));
  console.log(await p.evaluate(()=>[...document.querySelectorAll('#view .card')].map(e=>e.innerText.replace(/\n/g,' | ').slice(0,120))));
  await tab(p,'hist');await p.click('[data-a=hsub][data-v=week]');await shot(p,'semana-'+lang+(size?'-grande':''));
  console.log('week',await p.evaluate(()=>document.querySelector('.blab').innerText.replace(/\n/g,' ')));
  await p.click('#hdr .av');await p.click('[data-a=msub][data-v=remind]');await shot(p,'lembretes-'+lang+(size?'-grande':''));
  console.log('medrow',await p.evaluate(()=>[...document.querySelectorAll('.medrow input')].map(i=>[i.type,Math.round(i.getBoundingClientRect().width),i.value])));
  await p.context().close();
 }
 // B: Saude before the hour of the dose (03:10)
 for(let k=0;k<2;k++){const p=await mk('pt',{time:'2026-12-22T03:10:00Z'});await tab(p,'health');await shot(p,'vitamina-dar-outra-vez');console.log('B',await p.evaluate(()=>document.querySelector('#view').innerText.match(/Medicação e vitaminas[\s\S]{0,80}/)[0]));await p.context().close();}
 // C: unrecognised text
 {const p=await mk('pt');for(const q of ['xpto blabla','o menino está esquisito']){await p.fill('#lgin',q);await p.press('#lgin','Enter');await p.clock.runFor(1500);await p.waitForTimeout(200);console.log('C',q,await p.evaluate(()=>({open:document.body.classList.contains('open'),sheet:document.body.classList.contains('open')?document.querySelector('#sheet').innerText.slice(0,200):'',toast:document.querySelector('#toast').classList.contains('on')?document.querySelector('#toast').innerText:'',v:document.querySelector('#lgin').value})));await shot(p,'barra-nao-percebe-'+(q.startsWith('x')?1:2));await p.evaluate(()=>{document.body.classList.remove('open');document.querySelector('#toast').classList.remove('on')})}
  // D: confirm sheet with 24h clock
  await p.fill('#lgin','mamou 10 minutos à esquerda e fez cocó');await p.press('#lgin','Enter');await shot(p,'confirmar-texto-pt');console.log('D',await p.evaluate(()=>[...document.querySelectorAll('#sheet input[type=time]')].map(i=>[i.clientWidth,i.scrollWidth,i.getBoundingClientRect().height])));
  await p.evaluate(()=>document.body.classList.remove('open'));
  // E: ask sheet, mic diag, clock, growth
  await p.click('[data-a=askopen]');await shot(p,'perguntar-campo-cortado');await p.evaluate(()=>document.body.classList.remove('open'));
  await p.click('#hdr .av');await p.click('[data-a=msub][data-v=help]');await shot(p,'ajuda-botoes');await p.click('[data-a=micdiag]');await shot(p,'diagnostico-letras-na-vertical');await p.evaluate(()=>document.body.classList.remove('open'));
  await p.click('#hdr .av').catch(()=>{});await tab(p,'home');await p.click('#hdr .av');await p.click('[data-a=msub][data-v=data]');await shot(p,'dados-botoes');
  await p.evaluate(()=>{demoSeed();render(true)});await tab(p,'hist');await p.click('[data-a=hsub][data-v=clock]');await shot(p,'relogio-texto-sobre-pontos','.clock24');
  await p.click('[data-a=hsub][data-v=week]');await shot(p,'semana-fraldas-sem-legenda');
  await tab(p,'health');await p.click('[data-a=sub][data-v=growth]');await shot(p,'grafico-crescimento','#view');
  console.log('chartfont',await p.evaluate(()=>{const s=document.querySelector('svg.chart');return[s.getBoundingClientRect().width,s.getAttribute('viewBox'),10*s.getBoundingClientRect().width/s.viewBox.baseVal.width]}));
  await p.context().close();}
 await b.close();
})();
