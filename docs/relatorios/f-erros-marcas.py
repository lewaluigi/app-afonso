# Erros de propósito para o T-105q, o T-105r, o T-105s e o T-105t: cada um tem de ser apanhado por marcas.js ou pela cena marca_do_removido de juntar.js.
# python3 docs/relatorios/f-erros-marcas.py <número> <pasta temporária>   (V104=<pasta web-beta da 104>)
import os,shutil,subprocess,sys
R=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
M=[('extras.js',"  profStart(LS_BASE + id + ':');\n","",'o bebé novo não começa limpo','marcas.js','tres_janelas,janela_reaberta'),
('salvar.js',"  profStart(pre, sv); try {","  try {",'o bebé recuperado não começa limpo','marcas.js','lugar_ocupado'),
('app.js',"return v != null && v !== winStart ||","return",'a janela atrasada escreve no lugar do bebé novo','marcas.js','tres_janelas'),
('salvar.js'," if (!o.pre && svWinOld()) o = { ...o, gone: true, old: true };","",'a cópia da janela atrasada fica como do bebé novo','marcas.js','tres_janelas,janela_reaberta'),
('salvar.js',"if (await svUnmix(metas)) metas = await svMetas();","",'a marca errada da 104 não se deteta','marcas.js','velha_separa'),
('salvar.js',"x.ids.some(i => mine.has(i)) ||","true ||",'todas as cópias com a marca contam como do bebé','marcas.js','velha_separa'),
('salvar.js',"const other = left.filter(x => x.ids.length && (gone && alien(x.m) || svOther(x.m.baby, who)));","const other = left.concat(ours);",'a marca certa também se troca','marcas.js','controlo_marca_certa,lugar_ocupado'),
('salvar.js',"for (const p of profIds()) {\n    const pre = LS_BASE + p + ':', own","for (const p of [PROFILE]) {\n    const pre = LS_BASE + p + ':', own",'só se separa o bebé aberto','marcas.js','velha_noutro_bebe'),
('salvar.js',"for (const x of [...left]) if (!x.ids.length || !in_.size ||","for (const x of [...left]) if (true ||",'recuperar junta os dois bebés com a mesma marca','marcas.js','velha_removidos'),
('salvar.js',"filter(e => !has(e.j, out) || has(e.j, in_))","filter(e => true)",'o diário do outro bebé entra ao recuperar','marcas.js','velha_diario'),
('salvar.js',"own.map(o => svPropRow(o.m, o.w,","own.map(o => svPropRow(o.m, null,",'a proposta não diz as datas','marcas.js','proposta_diz'),
('salvar.js',"esc(tr('Bebé sem nome'))","''",'a proposta cala o bebé sem nome','marcas.js','proposta_diz'),
('backup.js',"VIEWER() || typeof winOld === 'function' && winOld())","VIEWER())",'a janela atrasada faz a cópia cifrada','marcas.js','copia_cifrada'),
# T-105s e o lugar que perdeu tudo
('salvar.js',"const svBorn = pre => { const t = pre === LS_BASE + ':' ? 0 : parseInt(svStart(pre), 10) || 0;","const svBorn = pre => { const t = pre === LS_BASE + ':' ? 0 : parseInt(svStart(pre), 10) || parseInt(svLs(pre, 'jrId').slice(0, 9), 36) || 0;",'o lugar que perdeu tudo toma as suas cópias por de outro','marcas.js','lugar_perdido'),
('salvar.js',"const alien = m => m.at < born || svOther(m.baby, who)","const alien = m => m.at < born",'a cópia feita depois de a Eva existir não se separa','marcas.js','velha_tarde'),
('salvar.js',"localStorage.setItem(pre + 'svNot', JSON.stringify(other.map(x => x.m.key)));","",'as cópias separadas propõem-se como em falta','marcas.js','velha_separa,velha_tarde'),
('salvar.js',"try { await famLook(metas); } catch (e) { }","",'a família herdada não se procura','marcas.js','familia_pergunta'),
('app.js',"if (famHeld()) { if (manual === true) famAskSheet(); return; }","",'pergunta mas continua a sincronizar','marcas.js','familia_pergunta'),
('app.js',"if (famNew() && !SV.looked) { SV.famWait = true; return; }","",'sincroniza antes de olhar para as cópias','marcas.js','familia_pergunta'),
('salvar.js',"svOther(m.baby, me0) && svReal(","svReal(",'pergunta sem olhar ao nome','marcas.js','familia_controlo,familia_certa'),
('salvar.js',"&& svReal(await svRead(m)).some(i => ids.has(i))) { LS.set('famAsk'",") { LS.set('famAsk'",'pergunta sem prova nos registos','marcas.js','familia_controlo'),
('salvar.js',"if (SV.famWait) syncNow();","",'depois de olhar, a família certa não começa sozinha','marcas.js','familia_controlo'),
# T-105t
('salvar.js',"let gone = false; if (born","let gone = true; if (born",'separa sem haver nenhum bebé removido','marcas.js','perda_parcial'),
('salvar.js',"born = had != null || again ? 0 :","born = 0 && again ? 0 :",'a idade conta sempre como prova','marcas.js','perda_parcial,recuperado_perdeu'),
('salvar.js',"m.pre === LS.pre && m.gone && m.why !== 'estragado' && svOther","m.pre === LS.pre && m.why !== 'estragado' && svOther",'o bebé com o nome corrigido passa por outro','marcas.js','familia_corrigida'),
('cloud.js'," LS.set('famAsk', null);","",'o convite não responde à pergunta','marcas.js','familia_convite')]
i=int(sys.argv[1]); f,a,b,n,t,c=M[i]; d=os.path.join(sys.argv[2],f'marca{i}'); shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/web-beta',d)
p=d+'/'+f; s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(n,s.count(a)); open(p,'w',encoding='utf-8').write(s.replace(a,b))
r=subprocess.run(['node','tests/assistente/salvar2/'+t,c],cwd=R,env={**os.environ,'APP':d},capture_output=True,text=True)
print('APANHADO' if r.returncode and '✗' in r.stdout else 'ESCAPOU ',n,'·',r.stdout.strip().split('\n')[-1] or r.stderr[:200],flush=True)
