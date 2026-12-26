# Erros de propósito do verificador: cada um numa cópia da minha cópia; o teste indicado tem de falhar. python3 erros.py
import subprocess,shutil,os,concurrent.futures as cf
S='/tmp/claude-0/-home-user/6c5a7ae0-65a5-5514-8396-8f5edf4a4c4e/scratchpad/v105';P=lambda *x:','.join(x)
M=[('a dose ouvida vem preenchida','rede.js','const mdChosen = r => r.dose && r._mdman === r.dose ? r.dose','const mdChosen = r => r.dose ? r.dose','dose-ouvida'),
('800 250 250 em todos os países','i18n.js',"ES: { n: 'España', e: '112' }, FR: { n: 'France', e: '112',","ES: { n: 'España', e: '112', tox: '800 250 250' }, FR: { n: 'France', e: '112', tox: '800 250 250',",'perigo-conversa'),
('a caixa não tira palavras dos registos e campos','caixa.js','const W = cxPrivate(); if (W.size)','const W = new Set(); if (W.size)','caixa'),
('com armazenamento cheio a caixa não dá lugar aos registos','app.js','    cxFree(); try { localStorage.setItem(LS.pre','    try { localStorage.setItem(LS.pre','caixa'),
('a app recarrega com folha aberta ou texto','extras.js','function updBusy() {','function updBusy() { return false;','atualizar'),
('o que só é mencionado dá registo','falado.js',"const FALA_M = 'z_'","const FALA_M = ''",'falado-pt'),
('peso impossível é aceite','medidas.js','&& msLevel(key, v, msAge(ts)) < 2','','medidas'),
('nomes desconhecidos ficam em VOZ-114','npal.js','&& !npName(L0, F, x.i)','','adversarial-voz'),
('o service worker deixa de guardar falado.js','sw.js',"'falado.js', ","",'sw-apk,misturas,porta'),
('a maioria das hipóteses troca com um só voto','hipoteses.js','v[1].c > n / 2;','v[1].c > 0;','hipoteses'),
('medicamento negado passa a contar como dado','rede.js','const MD_DENY = new RegExp("','const MD_DENY = new RegExp("(?!)','dose-ouvida,varios,conversa-casos,pixel-94,numeros'),
('peso impossível guarda sem perguntar','medidas.js','if (!isFinite(v) || v < a || v > b) return 2;','if (!isFinite(v)) return 2;','medidas')]
def um(a):
    i,(n,f,x,y,t)=a
    if not t:return None
    D=f'{S}/mut{i}';shutil.rmtree(D,ignore_errors=True);subprocess.run(['cp','-r',S+'/copia',D]);p=f'{D}/web-beta/{f}';s=open(p).read()
    if x not in s:return f'{i}. {n}: NÃO APLICADO'
    open(p,'w').write(s.replace(x,y));r=subprocess.run(['node','tools/verificar.js','--raiz',D,'--trabalhos','1','--parte',t],cwd=D,capture_output=True,text=True,timeout=1500);shutil.rmtree(D,ignore_errors=True)
    L=[l for l in (r.stdout+r.stderr).split('\n') if '✗' in l];return f"{i}. {n} [{t}]: {'APANHADO' if r.returncode else 'NÃO APANHADO'} · {(L or [''])[0].strip()[:230]}"
if __name__=='__main__':
    import sys;W=[a for a in enumerate(M,1) if len(sys.argv)<2 or str(a[0]) in sys.argv[1:]]
    with cf.ThreadPoolExecutor(3) as e:
        for r in e.map(um,W):
            if r:print(r,flush=True)
