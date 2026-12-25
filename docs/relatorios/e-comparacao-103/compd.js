// compara a 103 e a 104, frase a frase, com o mesmo robô. node comp.js <url> <saida.json> <hora ISO> <conjuntos json...>
process.env.TZ='Europe/Lisbon'; const fs=require('fs'); const { chromium }=require('playwright');
const R=''+__dirname+'/../../../tests/assistente/';
let src=fs.readFileSync(R+'rede-robo.js','utf8').replace(/const NOW = '[^']+'/,"const NOW = '"+process.argv[4]+"'");
// as horas do que fica no rascunho, além dos medicamentos
src=src.replace("out.outros = [...recs.values()].filter(r => r.k !== 'settings' && r.k !== 'med' && !/^n\\d+$/.test(r.id)).map(r => r.k + (r.ml ? ' ' + r.ml : '') + (r.text ? ' ' + r.text : ''))","out.outros = [...recs.values()].filter(r => r.k !== 'settings' && r.k !== 'med' && !/^n\\d+$/.test(r.id)).map(r => { const { id, by, u, ts, end, ...o } = r; return hm(ts) + (end ? '-' + hm(end) : '') + ' ' + JSON.stringify(o); }).sort()");
if(!/JSON\.stringify\(o\)/.test(src)) throw 'robô mudou';
const m={exports:{}}; new Function('module','require','process',src)(m,require,process); const { abrir, dizer }=m.exports;
(async()=>{ const b=await chromium.launch(); const out=[];
 for(const file of process.argv.slice(5)){ const F=JSON.parse(fs.readFileSync(file)); 
  for(const l of [...new Set(F.map(f=>f.l))]){ let p=await abrir(b,process.argv[2],l);
   for(const f of F.filter(x=>x.l===l)) for(const mo of (f.tomas.length?[f.modo==='conversa'?'conversa':'texto']:[])){ let r; try{ r=await dizer(p,f.t,mo,f.tomas.slice(0,1).map(g=>({k:'med',name:g.nome,dose:g.dose||'',ts:'22T07:17'})));}catch(e){ r={erro:e.message}; } r.ecras=(r.ecras||[]).slice(0,1); out.push({c:file.replace(/.*rede-/,''),l,m:mo,t:f.t,tomas:f.tomas,falados:f.falados,r}); }
   await p.context().close(); }
  fs.writeFileSync(process.argv[3],JSON.stringify(out)); console.log(file.split('/').pop(),out.length,new Date().toTimeString().slice(0,8)); }
 await b.close(); })();
