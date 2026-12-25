# erros de propósito nas regras novas; corre tests/assistente/calado.test.js (e outro, se dito)
import subprocess,shutil,concurrent.futures as cf
S='/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v105b'
M=[('o «não» de uma toma volta a ser calado','falado.js',"s = s.replace(/(?<![\\p{L}\\p{N}])z_(n[ãa]o|nem|nunca)","s = s.replace(/(?!)(n[ãa]o|nem|nunca)",'calado'),
('mdDeny1 deixa de passar a nota','rede.js','function mdDeny() { mdDeny2(); mdDeny1(); }','function mdDeny() { mdDeny2(); }','calado'),
('mdOthers nunca diz que é de outra pessoa','rede.js',"function mdOthers(m) { if (","function mdOthers(m) { return false; if (",'calado'),
('a conversa volta a calar o que vem sem pausa','falado.js','const at = ate ? corte(m) : 0;','const at = 0;','calado'),
('FIM_B deixa de contar (vacina, queda, choro)','falado.js',"zz\\\\p{L}+| ${FIM_B}|","zz\\\\p{L}+|",'calado'),
('o corte do ledger deixa o «não» para trás','ledger.js','if (j < 0 && LG_GAVE.test(t.f)) {','if (false) {','calado'),
('quem fez não precisa de verbo próprio (o gato fez cocó)','falado.js',"x.index > 0 && falaRe(PROPRIO).test(m.slice(0, x.index)) &&","x.index > 0 &&",'calado'),
('toma dada depois da negada passa a nota','rede.js',"if (MD_GAVEN.test(f.slice(z.index + z[0].length))) continue;","",'calado'),
('VOZ-114 volta a levar as palavras','npal.js',"cx('VOZ-114', { pal: un.length,","cx('VOZ-114', { pal: un.length, w: un.map(x => x.w).join(' '),",'npal'),
('a lista volta a guardar a frase','npal.js',"m.n++; m.t = t;","m.n++; m.t = t; m.fr = [text];",'npal')]
def um(a):
    i,(n,f,x,y,t)=a;D=f'{S}/mut{i}';shutil.rmtree(D,ignore_errors=True);subprocess.run(['cp','-r',S+'/copia',D]);p=f'{D}/web-beta/{f}';s=open(p).read()
    if x not in s:shutil.rmtree(D);return f'{i}. {n}: NÃO APLICADO'
    open(p,'w').write(s.replace(x,y,1));r=subprocess.run(['node',f'tests/assistente/{t}.test.js'],cwd=D,capture_output=True,text=True,timeout=500);shutil.rmtree(D);o=(r.stdout+r.stderr).strip().split('\n')
    return f"{i}. {n} [{t}]: {'APANHADO' if r.returncode else 'NÃO APANHADO'} · {o[-1][:140]}"
with cf.ThreadPoolExecutor(3) as e:
    for r in e.map(um,enumerate(M,1)):print(r,flush=True)
