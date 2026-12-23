# python3 docs/relatorios/e-erros-104v.py : erros de propósito nas zonas mudadas depois de 00fcd4c, um de cada vez, numa cópia temporária
import shutil,subprocess,os,tempfile
N=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));TMP=tempfile.mkdtemp()
C,D='corrigir-guardado','doses'
E=[('H1','corrigir.js','let scDirect = false;','let scDirect = true;',C,'volta a propor mudar e apagar'),
('H2','corrigir.js','.slice(0, 12);','.slice(0, 1);',C,'a lista só mostra um registo'),
('H3','vozfix.js','vfDose(vfMg(s, L), L)','vfDose(s, L)',D,'miligramas por extenso só com a última parte'),
('H4','vozfix.js','`${a} ${x} ${ux || uy}','`${a} ${y} ${ux || uy}',D,'dois nomes: as doses trocam-se'),
('H5','vozfix.js','|| !(v(y) < v(x)) ||','||',C,'60 ml de leite passam a ser a dose'),
('H6','nlu.js','h >= 19 && !p.last ?','h >= 19 ?',C,'«ontem à noite» volta a ser a noite de hoje'),
('H7','corrigir.js','return T.past.test(f) ? null : { later: true };','return null;',C,'o que é para dar mais tarde fica como dado'),
('H8','corrigir.js',"r._hq = { why: 'part', opts: [r.ts, b] }; chg = true;","",C,'«às 2» de um medicamento já não pergunta'),
('H9','ledger.js','!r._upd && day0(r[key]) < day0(now) ?','false ?',C,'«Outra hora» perde o dia'),
('H10','corrigir.js','if (A.refuse.test(f)) {','if (false) {',C,'refeição recusada fica gravada'),
('H11','ledger.js','big3 = true; r.dose','; r.dose',D,'«1.250 mg» deixa de ser perguntado (M2)'),
('H12','corrigir.js','if (q.first) { pool.sort((a, b) => a.ts - b.ts);','if (q.first) { pool.sort((a, b) => b.ts - a.ts);',C,'corrigir o primeiro muda o último (M7)'),
('H13','corrigir.js','if (q0.first) R = R.sort((a, b) => a.ts - b.ts)','if (q0.first) R = R.sort((a, b) => b.ts - a.ts)',C,'apagar o primeiro apaga o último (M8)'),
('H14','nlu.js','|| /\\b(?:(?:mais|menos) leite|','|| /\\b(?:(?:xx|yy) leite|',C,'«mais leite» volta a contar mamadas (M9)')]
P=[]
for id,f,a,b,t,d in E:
    w=f'{TMP}/{id}';shutil.copytree(N+'/web-beta',w);s=open(f'{w}/{f}').read();assert s.count(a)==1,(id,s.count(a));open(f'{w}/{f}','w').write(s.replace(a,b));P.append((id,t,d,w))
J=int(os.environ.get('J','2'))
for k in range(0,len(P),J):
    R=[(id,d,subprocess.Popen(['node',f'{N}/tests/assistente/{t}.test.js'],env={**os.environ,'PARA':w},stdout=subprocess.PIPE,text=True)) for id,t,d,w in P[k:k+J]]
    for id,d,p in R: o=p.communicate()[0].strip().split('\n');print(id,'APANHADO' if p.returncode else 'ESCAPOU',d,'|',o[-1][:90],flush=True)
shutil.rmtree(TMP)
