const {boot,SHOT}=require('./lib');const fs=require('fs');
const T=(d,h,m)=>new Date(2026,10,22+d,h,m).getTime(); // TZ Europe/Lisbon set in env
const recs=[];
for(let d=0;d<=30;d++){
 const nf= d>=13&&d<=15?6:7;
 [1,4,7,10,13,16,19,22].slice(0,nf).forEach((h,i)=>{const t=T(d,h,(d*7+i*11)%50); if(i%3==2) recs.push(['feed',{ts:t,m:'bottle',ml:90+((d+i)%4)*10,milk:'formula'}]); else {const lm=8+(d+i)%5,rm=6+(d*2+i)%6;recs.push(['feed',{ts:t,m:'breast',lm,rm,end:t+(lm+rm)*6e4}])}});
 recs.push(['sleep',{ts:T(d,2,0),end:T(d,3,30+(d%3)*10)}]);recs.push(['sleep',{ts:T(d,8,0),end:T(d,9,45)}]);recs.push(['sleep',{ts:T(d,23,0),end:T(d+1,1,0)}]);
 for(let i=0;i<6+(d%2);i++)recs.push(['nappy',{ts:T(d,2+i*3,30),w:true,d:i%3==0,col:i%3==0?'yellow':undefined}]);
 if(d!==4&&d!==26) recs.push(['med',{ts:T(d,9,15),mid:'vitd',name:'Vitamina D'}]);
}
const day=(dd,mm)=>Math.round((new Date(2026,mm-1,dd)-new Date(2026,10,22))/864e5);
const temps=[[24,11,10,0,36.8],[5,12,3,10,38.4],[5,12,9,0,37.6],[5,12,15,0,38.9],[6,12,2,40,39.2],[6,12,8,0,37.8],[6,12,20,0,38.1],[7,12,9,0,37.4],[8,12,9,0,36.9],[17,12,21,0,37.2],[20,12,4,20,38.3],[20,12,12,0,37.5],[21,12,8,0,36.7]];
for(const [dd,mm,h,m,c] of temps)recs.push(['temp',{ts:T(day(dd,mm),h,m),c}]);
for(const [dd,mm,h,m] of [[5,12,3,20],[5,12,15,10],[5,12,22,0],[6,12,2,50],[6,12,20,10],[20,12,4,30]])recs.push(['med',{ts:T(day(dd,mm),h,m),name:'Paracetamol',dose:'0,6 ml'}]);
recs.push(['sym',{ts:T(day(5,12),3,0),text:'Quente e choroso'}]);
recs.push(['note',{ts:T(day(6,12),10,0),text:'Nariz entupido, mamou menos'}]);
recs.push(['q',{text:'A febre de dia 6 é preocupante?'}]);
const NOW=Date.now();for(let i=recs.length-1;i>=0;i--){const o=recs[i][1];if(o.ts>NOW||(o.end&&o.end>NOW))recs.splice(i,1)}
(async()=>{const {b,c,p,err}=await boot('st1.json');
const n=await p.evaluate(rs=>{let n=0;for(const [k,o] of rs){put(ev(k,o),true);n++}render();return n},recs);
await p.waitForTimeout(800);await c.storageState({path:'st2.json'});fs.writeFileSync('data.json',JSON.stringify(recs));
console.log(n,err,await p.evaluate(()=>[APP_VER,list('temp').length,list('med').length,list('feed').length,S().bw,S().bl,list('growth').length,list('sym').map(describe)]));await b.close()})();
