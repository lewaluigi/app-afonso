// Dois pais, dois telemóveis no GitHub: o segundo é avisado de que o outro já passou e não cria outra família sem querer.
const {GitHub,Supa,Phone,diff,ok,end,data,newest,seedRepo,disk}=require('./lib');
const base=()=>{const all=data(200,5),A=new Map(),B=new Map(),R=new Map();let i=0;for(const[k,r]of all){const j=i++%3;if(j!==1)A.set(k,{...r});if(j!==0)B.set(k,{...r});if(j===2)R.set(k,{...r});}for(const m of[A,B,R])m.set('settings',{...all.get('settings')});return{A,B,R,exp:newest(A,B,R)};};
const par=()=>{const x=base(),gh=new GitHub(),su=new Supa();seedRepo(gh,'x/dados',x.R);return{...x,gh,su,a:new Phone('A',gh,su,103,disk(x.A)),b:new Phone('B',gh,su,103,disk(x.B,{me:'Mãe'}))};};
const outro=s=>/Outro telemóvel já passou/.test(s);
(async()=>{
  { const {su,a,b,exp}=par();a.hook=b.hook=e=>!a.go&&e.g?'before':null;await a.start();await b.start();a.go=1;
    await Promise.all([a.tapMove(),b.tapMove()]);const s=await Promise.all([a.done(),b.done()]);ok(su.fam.size===1&&s.filter(outro).length===1,`os dois ao mesmo tempo: uma família (${su.fam.size}) e um aviso (${s.filter(outro).length})`);
    const [um,dois]=outro(s[0])?[b,a]:[a,b];ok(!(await dois.cfg()).cloud,'o avisado continua no GitHub, sem nada mudado');
    await dois.join(await um.invite());await dois.sync();await um.sync();await dois.sync();ok(!diff(exp,await um.recs()).length&&!diff(exp,await dois.recs()).length,'com o convite, os dois ficam com todos os registos');ok(su.fam.size===1,'uma só família no fim');await a.kill();await b.kill();}
  { const {su,a,b}=par();let n=0;a.hook=e=>e.g&&!a.go?'before':null;b.hook=e=>!b.go&&e.g?'before':e.lab==='GET /contents/passou-para-a-familia-cifrada.json'&&!n++?[404,{}]:null;await a.start();await b.start();a.go=1;await a.move();b.go=1;
    ok(outro(await b.move())&&su.fam.size===1,'viram os dois o repositório sem nota: o GitHub só aceita uma, e o segundo para');await a.kill();await b.kill();}
  { const {gh,su,a,b}=par();a.hook=e=>e.lab==='fam_create'?'before':null;b.hook=e=>e.g&&!b.go?'before':null;await a.start();await b.start();ok(/Não foi possível passar/.test(await a.move()),'a passagem de A falha');
    ok(!Object.keys(gh.repos['x/dados'].files).some(f=>/passou/.test(f)),'e a nota sai do repositório');b.go=1;ok(/Feito/.test(await b.move())&&su.fam.size===1,'B pode então passar');await a.kill();await b.kill();}
  { const {su,a,b}=par();b.hook=e=>e.g&&!b.go?'before':null;await a.start();await b.start();await a.move();b.go=1;ok(outro(await b.move()),'dias depois: B é avisado');await b.page.click('#sheet [data-v$="mine"]');await b.page.waitForSelector('#ghm-done',{timeout:60000});ok(su.fam.size===2,'B pode criar outra família, se insistir');await a.kill();await b.kill();}
  { const {gh,su,a}=par();const h=gh.handle.bind(gh);gh.handle=(m,...r)=>m==='PUT'?[403,{}]:h(m,...r);await a.start();ok(/Feito/.test(await a.move())&&su.fam.size===1,'token só de leitura: passa na mesma');await a.kill();}
  end();
})().catch(e=>{console.log('ERRO',e.stack);process.exit(1);});
