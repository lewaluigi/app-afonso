import subprocess,shutil
S='/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v105c'
M=[('MD_DENY1 sem «hoje/ainda/ontem»','rede.js',"MD_WHEN = '(?:hoje|ainda|ontem|","MD_WHEN = '(?:zzz|"),
('segundo verbo de dar deixa de contar','rede.js',"return d && d[0].split(MD_GAVEN).length < 3;","return !!d;"),
('emenda volta a apanhar as horas','falado.js',"if(0)",""),
('verbo negado volta a calar o medicamento dito depois','falado.js',"/(?:dei|tomou)(?![\\p{L}])/iu.test(m) && falaMed(","false && falaMed("),
('nunca/ninguém/jamais fora','rede.js',"'(?:nao|nem|nunca|ninguem|never|nobody|nadie|jamais|personne|'","'(?:nao|nem|'")]
M[2]=(M[2][0],'falado.js',"!d && (/ e$/i.test(b) || falaRe(","!d && false && (/ e$/i.test(b) || falaRe(")
for i,(n,f,x,y) in enumerate(M,1):
    D=f'{S}/mut{i}';shutil.rmtree(D,ignore_errors=True);subprocess.run(['cp','-r',S+'/copia',D]);p=f'{D}/web-beta/{f}';s=open(p).read()
    if x not in s: print(i,n,'NÃO APLICADO');shutil.rmtree(D);continue
    open(p,'w').write(s.replace(x,y,1));r=subprocess.run(['node','tests/assistente/calado.test.js'],cwd=D,capture_output=True,text=True);shutil.rmtree(D);o=(r.stdout+r.stderr).strip().split('\n')
    print(f"{i}. {n}: {'APANHADO' if r.returncode else 'NÃO APANHADO'} · {o[-1][:150]}",flush=True)
