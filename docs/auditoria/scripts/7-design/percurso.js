const {chromium}=require('playwright'),fs=require('fs');
const S='/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad';
const AUDIT=()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
 const rgba=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]};
 const over=(f,b)=>{const a=f[3];return[0,1,2].map(i=>f[i]*a+b[i]*(1-a)).concat(1)};
 const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const open=document.body.classList.contains('open');
 const roots=open?['#sheet']:['#hdr','#view','#nav','#lbar','#toast'];
 const out={contrast:[],small:[],cut:[],off:[],fonts:{},radii:{},sh:0};
 const desc=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).join('.'):'')+(e.dataset&&e.dataset.a?'['+e.dataset.a+(e.dataset.v?'='+e.dataset.v:'')+']':'');
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||!r.height||s.visibility==='hidden'||s.display==='none')return false;return true};
 for(const sel of roots){const root=document.querySelector(sel);if(!root||!vis(root))continue;
  for(const e of [root,...root.querySelectorAll('*')]){
   if(!vis(e))continue;const s=getComputedStyle(e),r=e.getBoundingClientRect();
   const txt=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue.trim()).join(' ').trim();
   const isField=/INPUT|SELECT|TEXTAREA/.test(e.tagName)&&!/checkbox|radio/.test(e.type);
   if(txt||(isField&&(e.value||e.placeholder))){
    let chain=[],p=e,op=1,dis=false;while(p){const ps=getComputedStyle(p);chain.push(rgba(ps.backgroundColor));op*=+ps.opacity;if(p.disabled)dis=true;p=p.parentElement}
    let bg=rgba(getComputedStyle(document.body).backgroundColor);if(bg[3]<1)bg=rgba(getComputedStyle(document.documentElement).backgroundColor);
    for(let i=chain.length-1;i>=0;i--)bg=over(chain[i],bg);
    let col=isField&&!e.value?rgba(getComputedStyle(e,'::placeholder').color):rgba(e.tagName==='text'||e.tagName==='tspan'?s.fill:s.color);
    col=col.slice(0,3).concat(col[3]*op);const fg=over(col,bg),cr=ratio(fg,bg),fs_=parseFloat(s.fontSize),big=fs_>=24||(fs_>=18.66&&+s.fontWeight>=700);
    out.fonts[s.fontSize+'/'+s.fontWeight]=(out.fonts[s.fontSize+'/'+s.fontWeight]||0)+1;
    if(cr<(big?3:4.5)&&!dis&&/[\p{L}\p{N}]/u.test(txt||e.value||e.placeholder))out.contrast.push({el:desc(e),t:(txt||e.value||e.placeholder).slice(0,40),cr:+cr.toFixed(2),fg:fg.slice(0,3).map(Math.round).join(','),bg:bg.slice(0,3).map(Math.round).join(','),fs:fs_});
   }
   if(s.borderTopLeftRadius!=='0px')out.radii[s.borderTopLeftRadius]=(out.radii[s.borderTopLeftRadius]||0)+1;
   if(e.matches('button,a,input,select,textarea,summary,[data-a],label.tog')&&e.id!=='scrim'){
    const t=e.matches('input[type=checkbox]')&&e.closest('label')?e.closest('label').getBoundingClientRect():r;
    if(t.width<43.5||t.height<43.5)out.small.push({el:desc(e),t:(e.innerText||e.value||e.getAttribute('aria-label')||'').slice(0,30),w:Math.round(t.width),h:Math.round(t.height)});
   }
   if(e.scrollWidth>e.clientWidth+1&&/hidden|clip/.test(s.overflowX)&&e.clientWidth>4&&(e.innerText||'').trim())out.cut.push({el:desc(e),t:e.innerText.slice(0,60),sw:e.scrollWidth,cw:e.clientWidth});
   if(e.scrollWidth>e.clientWidth+1&&/auto|scroll/.test(s.overflowX))out.cut.push({el:desc(e),t:'[scroll horizontal] '+e.innerText.replace(/\n/g,' ').slice(0,60),sw:e.scrollWidth,cw:e.clientWidth});
   if(s.webkitLineClamp!=='none'&&e.scrollHeight>e.clientHeight+1)out.cut.push({el:desc(e),t:'[clamp] '+e.innerText.slice(0,60)});
   if(isField&&e.tagName!=='TEXTAREA'){cx.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;const v=e.value||e.placeholder||'';const w=cx.measureText(e.tagName==='SELECT'?e.options[e.selectedIndex]?.text||'':v).width;const iw=e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight);if(e.type!=='datetime-local'&&e.type!=='date'&&e.type!=='time'&&w>iw+2)out.cut.push({el:desc(e),t:'[campo] '+(e.tagName==='SELECT'?e.options[e.selectedIndex].text:v),sw:Math.round(w),cw:Math.round(iw)})}
   if((r.right>innerWidth+1||r.left<-1)&&!e.closest('.chips.mini')&&!e.closest('.swipe')&&e.tagName!=='path')out.off.push({el:desc(e),t:(e.innerText||'').slice(0,40),l:Math.round(r.left),r:Math.round(r.right)});
   // text spilling out of its own box
   if(txt&&e.scrollWidth>e.clientWidth+1&&s.overflowX==='visible'&&e.clientWidth>0)out.off.push({el:desc(e),t:'[sai da caixa] '+txt.slice(0,40),l:e.clientWidth,r:e.scrollWidth});
  }}
 out.sh=document.documentElement.scrollWidth;
 return out;
};
const [,, lang='pt', mode='day', extra=''] = process.argv;
(async()=>{
 const b=await chromium.launch();
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'pt-PT',timezoneId:'Europe/Lisbon',serviceWorkers:'block',reducedMotion:'reduce',colorScheme:'light'});
 await c.route(/^(?!http:\/\/127\.0\.0\.1)/,r=>r.abort());
 await c.addInitScript(([lang,mode,extra])=>{if(sessionStorage.getItem('i'))return;sessionStorage.setItem('i',1);localStorage.clear();localStorage.setItem('btp:lang',JSON.stringify(lang));localStorage.setItem('bt:theme',JSON.stringify(mode==='day'?'day':'night'));localStorage.setItem('bt:deep',JSON.stringify(mode==='deep'));if(extra==='xl')localStorage.setItem('bt:size',JSON.stringify('xl'));localStorage.setItem('bt:country',JSON.stringify('PT'))},[lang,mode,extra]);
 const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.clock.install({time:new Date(mode==='deep'||mode==='dawn'?'2026-12-22T03:10:00Z':'2026-12-22T14:10:00Z')});
 const out={lang,mode,extra,screens:{},toasts:{},err};const tag=lang+'-'+mode+(extra?'-'+extra:'');
 const dir=S+'/sh/'+tag;fs.mkdirSync(dir,{recursive:true});
 const wait=(ms=250)=>p.waitForTimeout(ms);
 const ff=async()=>{await p.clock.runFor(1500);await wait(60)};
 const shot=async(name)=>{
   await ff();const open=await p.evaluate(()=>document.body.classList.contains('open'));
   const h=await p.evaluate(o=>o?document.querySelector('#sheet').scrollHeight+90:document.documentElement.scrollHeight,open);
   await p.setViewportSize({width:390,height:Math.min(Math.max(844,open?Math.ceil(h/0.92)+10:h),3600)});await wait(80);
   await p.evaluate(()=>{const t=document.querySelector('#toast');if(!document.body.classList.contains('open'))return;t.classList.remove('on')});
   out.screens[name]=await p.evaluate(AUDIT);
   await p.screenshot({path:dir+'/'+name+'.jpg',type:'jpeg',quality:80});
   await p.setViewportSize({width:390,height:844});
 };
 const act=(a,d={})=>p.evaluate(([a,d])=>{const e=document.createElement('button');e.dataset.a=a;Object.assign(e.dataset,d);e.style.display='none';document.body.appendChild(e);e.click();e.remove()},[a,d]);
 const close=async()=>{await p.evaluate(()=>document.body.classList.remove('open'));await p.evaluate(()=>{document.querySelector('#toast').classList.remove('on')});await ff()};
 const toast=async name=>{await wait(80);out.toasts[name]=await p.evaluate(()=>{const t=document.querySelector('#toast');return t.classList.contains('on')?t.innerText:''})};
 const tryS=async(name,fn)=>{try{await fn();await shot(name)}catch(e){err.push(name+': '+e.message.split('\n')[0])}await close()};
 await p.goto('http://127.0.0.1:8907/');await wait(900);await ff();
 await shot('00-bemvindo');
 await p.evaluate(()=>{const e=[...document.querySelectorAll('#sheet [data-a=setme]')][0];e&&e.click()});await ff();await close();
 await shot('01-hoje-vazio');
 await p.click('#nav [data-v=hist]');await shot('02-diario-vazio');
 await p.click('#nav [data-v=health]');await shot('03-bebe-vazio');
 await p.click('#nav [data-v=home]');
 await tryS('04-ask-vazio',()=>act('askopen'));
 await p.evaluate(()=>{demoSeed();localStorage.setItem('bt:ver',JSON.stringify(APP_VER));render(true)});
 await shot('10-hoje');
 if(mode==='dawn'){await act('dawn');await shot('11-madrugada');
   await tryS('11b-madrugada-alimentar',()=>p.click('.tile[data-kind=feed]'));
   await tryS('11c-madrugada-fralda',()=>p.click('.tile[data-kind=nappy]'));
   await tryS('11d-madrugada-temp',()=>p.click('.tile[data-kind=temp]'));}
 await p.click('.tile[data-kind=feed]');await shot('20-f-alimentar');
 await p.evaluate(()=>document.querySelector('#sheet [data-v=custom]').click());await toast('biberao-vazio');await close();
 await tryS('21-f-fralda',()=>p.click('.tile[data-kind=nappy]'));
 await tryS('22-f-temp',()=>p.click('.tile[data-kind=temp]'));
 await tryS('23-f-febre',async()=>{await p.click('.tile[data-kind=temp]');await p.fill('#tv','38,6');await act('tsave')});
 await p.click('.tile[data-kind=temp]');await p.fill('#tv','abc');await act('tsave');await toast('temp-abc');await p.fill('#tv','60');await act('tsave');await toast('temp-60');await close();
 if(mode!=='dawn'){
 await tryS('24-f-mais-registos',()=>act('morelog'));
 await tryS('25-f-adicionar',()=>act('addpast'));
 let i=0;for(const k of ['breast','bottle','sleep','nappy','pump','med','temp','sym','note','tummy','growth','solid','appt','mile','stash'])await tryS('30-novo-'+k,()=>act('new',{v:k}));
 await p.evaluate(()=>act0=0);
 await act('new',{v:'growth'});await act('save');await toast('cresc-vazio');await close();
 await act('new',{v:'note'});await act('save');await toast('nota-vazia');await close();
 await act('new',{v:'appt'});await act('save');await toast('appt-sem-titulo');await close();
 await act('new',{v:'sleep'});await p.fill('#sheet [name=end]','2026-12-20T01:00');await act('save');await toast('fim-antes');await close();
 await tryS('31-editar',()=>p.click('.tl li[data-id]'));
 await p.click('.tl li[data-id]');await act('del');await ff();await toast('apagado');await close();
 await p.evaluate(()=>window.scrollTo(0,0));
 await p.click('.tile[data-kind=sleep]');await p.click('.tile[data-kind=feed]');await p.evaluate(()=>document.querySelector('#sheet [data-a=breast]').click());await toast('a-mamar');await shot('12-hoje-cronometros-toast');await close();
 await act('stopfeed');await close();await p.evaluate(()=>{const r=document.querySelector('.run [data-v=sleep]');r&&r.click()});await close();
 await tryS('32-quem',()=>act('who'));
 await tryS('33-bebes',()=>p.click('#hdr .who'));
 await tryS('34-urgente',()=>act('urgent'));
 await tryS('35-fezes',()=>act('stoolcard'));
 await tryS('36-ask',()=>act('askopen'));
 await tryS('37-ask-resposta',async()=>{await act('askopen');const q={pt:'quanto comeu hoje?','pt-BR':'quanto comeu hoje?',en:'how much did the baby eat today?',es:'¿cuánto ha comido hoy?',fr:'combien a-t-il mangé aujourd’hui ?'}[lang];await p.fill('#sheet .askin input',q);await p.press('#sheet .askin input','Enter')});
 await tryS('38-barra-texto',async()=>{const q={pt:'mamou 10 minutos à esquerda e fez cocó','pt-BR':'mamou 10 minutos no esquerdo e fez cocô',en:'fed 10 minutes on the left and had a poo',es:'mamó 10 minutos del izquierdo e hizo caca',fr:'il a tété 10 minutes à gauche et a fait caca'}[lang];await p.fill('#lgin',q);await p.press('#lgin','Enter')});
 await tryS('39-barra-nao-percebe',async()=>{await p.fill('#lgin','xpto blabla');await p.press('#lgin','Enter')});await toast('nao-percebe');
 for(const a of ['about','news','emcard','feedback','bkopen','micdiag','sharemake','emloc','famnew','connect','viewcode','lrnsheet','nanosheet','vosksheet'])await tryS('40-'+a,()=>act(a));
 await p.click('#nav [data-v=hist]');await shot('50-diario-dia');
 await act('hsub',{v:'clock'});await shot('51-diario-relogio');
 await act('hsub',{v:'week'});await shot('52-diario-semana');
 await act('hsub',{v:'day'});for(let i=0;i<20;i++)await act('day',{v:'-1'});for(let i=0;i<5;i++)await act('day',{v:'-1'});await shot('53-diario-dia-sem-registos');
 await p.click('#nav [data-v=health]');await shot('60-bebe');
 const subs=await p.evaluate(()=>[...document.querySelectorAll('#view [data-a=sub],#view [data-a=asub]')].map(e=>[e.dataset.a,e.dataset.v]));out.subs=subs;
 for(const [a,v] of subs){await act(a,{v});await shot('61-bebe-'+v)}
 for(const v of ['cm','hc']){await act('sub',{v:'growth'});const ok=await p.evaluate(v=>{const e=document.querySelector('[data-a=gtab][data-v='+v+']');e&&e.click();return !!e},v);if(ok)await shot('62-cresc-'+v)}
 await act('tab',{v:'more'});await shot('70-mais');
 const ms=await p.evaluate(()=>[...document.querySelectorAll('#view [data-a=msub]')].map(e=>e.dataset.v));out.ms=ms;
 for(const v of ms){if(!v)continue;await act('msub',{v});await shot('71-mais-'+v)}
 await tryS('80-resumo',async()=>{await act('tab',{v:'health'});await act('summary',{v:'week'})});
 }
 fs.writeFileSync(S+'/'+tag+'.json',JSON.stringify(out));
 console.log(tag,Object.keys(out.screens).length,JSON.stringify(err).slice(0,800),JSON.stringify(out.toasts),JSON.stringify(out.subs),JSON.stringify(out.ms));
 await b.close();
})();
