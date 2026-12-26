import os,shutil,subprocess,sys
# python3 docs/relatorios/f-erros-51794754134.py <0 a 8>, com TMP=<pasta temporária>, na raiz do repositório
SP=os.environ['TMP'];R=os.getcwd()
M=[('falado.js',"if (!h.endsWith('!') && q !== 0) L.push(...S)","if (q !== 0) L.push(...S)",'proibição lida como obrigação','v'),
('falado.js',"if (!h.endsWith('!') && q !== 0) L.push(...S)","if (!h.endsWith('!')) L.push(...S)",'parte facultativa lida como obrigatória','v'),
('falado.js',"B.map(best); return one.every(x => x && x.every(w => w)) ?","B.slice(0, 1).map(best); return one.every(x => x && x.every(w => w)) ?",'só a primeira alternativa conta','v'),
('falado.js',"if (q > 0) run += w; else { cut(); continue; }","run += w;",'letra facultativa lida como obrigatória','v'),
('falado.js',"if (!falaMay(re, low)) return; ","",'todas as regras preparadas outra vez','v'),
('answer.js',"c.classList.toggle('pin', ok);","c.classList.toggle('pin', true);",'cartão preso mesmo a tapar o 112','a'),
('answer.js',"c.classList.toggle('pin', ok);","",'cartão nunca preso','a'),
('answer.js',"al.classList.add('tight'); ok = fits();","",'botões de ligar não sobem','a'),
('answer.js',"A.lida = true;","A.lida = true; return;",'segunda leitura não se faz','a')]
i=int(sys.argv[1]); f,a,b,n,t=M[i]
d=f'{SP}/erro{i}'; shutil.rmtree(d,ignore_errors=True); shutil.copytree(R+'/web-beta',d); p=d+'/'+f; s=open(p,encoding='utf-8').read(); assert s.count(a)==1,(n,s.count(a)); open(p,'w',encoding='utf-8').write(s.replace(a,b))
T='tests/voz/regras-prontas.test.js' if t=='v' else 'tests/assistente/aviso-registo.test.js'
r=subprocess.run(['node',T],cwd=R,env={**os.environ,'PARA':d},capture_output=True,text=True); print(('APANHADO' if r.returncode else 'ESCAPOU '),n,'·',r.stdout.strip().split('\n')[-1] or r.stderr[:200],flush=True)
