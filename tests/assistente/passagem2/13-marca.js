// A nota que a passagem deixa no repositório: nunca trava o próprio telemóvel (cheio), nem fica depois de uma passagem que não aconteceu.
const {GitHub,Supa,Phone,diff,ok,end,data,seedRepo,disk}=require('./lib');
const NOTA='passou-para-a-familia-cifrada.json',par=()=>{const all=data(120,7),gh=new GitHub(),su=new Supa();seedRepo(gh,'x/dados',all);return{all,gh,su,a:new Phone('A',gh,su,103,disk(all)),b:new Phone('B',gh,su,103,disk(all,{me:'Mãe'})),tem:()=>!!gh.repos['x/dados'].files[NOTA]};};
const ate=async(f,ms=12000)=>{for(const t=Date.now();Date.now()-t<ms;){if(await f())return true;await new Promise(k=>setTimeout(k,250));}return false;};
(async()=>{
  { const {all,su,a,tem}=par();await a.start();
    await a.page.evaluate(()=>{let s='x'.repeat(1<<20),i=0;while(s.length){try{localStorage.setItem('cheio'+i++,s);}catch(e){s=s.slice(0,s.length>>1);}}});
    ok(/Armazenamento cheio/.test(await a.move())&&!tem()&&su.fam.size===0,'telemóvel cheio: não passa, diz porquê e não deixa nota no repositório');
    await a.page.evaluate(()=>{for(const k of Object.keys(localStorage))if(/^cheio/.test(k))localStorage.removeItem(k);});
    ok(/Feito/.test(await a.move()),'já com espaço, passa: não se dá a si próprio por outro telemóvel');ok(!diff(all,await a.recs()).length&&su.fam.size===1,'com todos os registos, numa só família');await a.kill();}
  { const {all,su,a,b,tem}=par();b.hook=e=>e.g&&!b.go?'before':null;await a.start();await b.start();let off=false;a.hook=e=>{if(e.lab==='rec_push')off=true;return off?'before':null;};
    ok(/Não foi possível passar/.test(await a.move())&&tem(),'a rede cai a meio: a nota não pode sair nesse momento');a.hook=null;await a.reopen();
    ok(await ate(()=>!tem()&&!su.fam.size),'ao reabrir com rede, a nota sai do repositório e a família por acabar também');
    b.go=1;ok(/Feito/.test(await b.move())&&su.fam.size===1,'o outro telemóvel passa sem aviso falso');ok(!diff(all,await b.recs()).length,'com todos os registos');await a.kill();await b.kill();}
  end();
})().catch(e=>{console.log('ERRO',e.stack);process.exit(1);});
