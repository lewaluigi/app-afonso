# Gera os esboços em SVG (390 px de largura, dados inventados).
W=390
C=dict(bg='#f2f2f7',card='#ffffff',ink='#000000',mute='#636366',line='#e5e5ea',act='#1d4f91',feed='#c4510e',sleep='#5856d6',nappy='#0a7d8c',poo='#7a5200',temp='#d70015',med='#1e7b35',empty='#c7c7cc')
def esc(s): return s.replace('&','&amp;').replace('<','&lt;')
def t(x,y,s,size=14,fill='ink',w=400,a='start'): return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" text-anchor="{a}" fill="{C.get(fill,fill)}">{esc(s)}</text>'
def r(x,y,w,h,fill,rx=4,extra=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{C.get(fill,fill)}" {extra}/>'
def ln(x1,y1,x2,y2,stroke='line',sw=1,dash=''): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{C.get(stroke,stroke)}" stroke-width="{sw}" stroke-dasharray="{dash}"/>'
def card(y,h): return r(12,y,366,h,'card',13)
def seg(y,opts,sel):
    o=r(12,y,366,44,'line',9); w=362/len(opts)
    for i,n in enumerate(opts):
        if i==sel: o+=r(14+i*w,y+2,w,40,'card',8)
        o+=t(14+i*w+w/2,y+27,n,14,'ink',600 if i==sel else 400,'middle')
    return o
DIAS=['qua 16','qui 17','sex 18','sáb 19','dom 20','seg 21','hoje']
def barras(y,h,vals,cor,fmt,media=None,vals2=None,cor2=None,x0=28,w=334):
    o=''; m=max((v or 0)+((vals2[i] or 0) if vals2 else 0) for i,v in enumerate(vals)) or 1; step=w/len(vals); bw=step*.62; base=y+h
    for i,v in enumerate(vals):
        x=x0+i*step+(step-bw)/2
        if v is None:
            o+=r(x,base-24,bw,24,'none',4,f'stroke="{C["empty"]}" stroke-dasharray="3 3"')+t(x+bw/2,base-8,'sem',12,'mute',400,'middle')
        else:
            hv=h*v/m*.86; today=i==len(vals)-1; op='opacity=".55"' if today else ''
            o+=r(x,base-hv,bw,hv,cor,4,op); top=base-hv
            if vals2:
                h2=h*vals2[i]/m*.86; o+=r(x,top-h2-2,bw,h2,cor2,4,op); top-=h2+2
            o+=t(x+bw/2,top-5,fmt(i),12,'ink',600,'middle')
        o+=t(x+bw/2,base+16,DIAS[i].split()[-1],12,'mute',400,'middle')+t(x+bw/2,base+30,DIAS[i].split()[0] if ' ' in DIAS[i] else '',12,'mute',400,'middle')
    if media: yy=base-h*media/m*.86; o+=ln(x0,yy,x0+w,yy,'ink',1,'4 4')
    return o
def doc(name,h,body,title):
    s=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{h}" viewBox="0 0 {W} {h}" font-family="system-ui,Roboto,sans-serif">'+r(0,0,W,h,'bg',0)+t(16,32,title,22,'ink',700)+body+'</svg>'
    open(f'{__import__('os').path.dirname(__file__) or '.'}/{name}.svg','w').write(s)
P=['7 dias','14 dias','30 dias','Consulta']
# 1 comer
ml=[310,330,None,360,300,350,190]; mn=[80,75,None,85,70,80,40]
b=seg(46,P,0)+card(100,246)+t(28,126,'Biberão (ml por dia)',16,'ink',600)+t(28,146,'Média: 330 ml (5 dias completos)',14,'mute')+barras(168,134,ml,'feed',lambda i:str(ml[i]))
b+=card(356,246)+t(28,382,'Peito (minutos por dia)',16,'ink',600)+t(28,402,'Média: 78 min (5 dias completos)',14,'mute')+barras(424,134,mn,'feed',lambda i:str(mn[i]))
b+=t(16,624,'Hoje (mais claro) ainda a decorrer: fora da média.',13,'mute')
doc('1-comeu',644,b,'Quanto comeu?')
# 2 dormir
b=seg(46,P,0)+card(100,330)+t(28,126,'Cada linha é um dia, das 0 h às 24 h',16,'ink',600)+t(28,146,'Média: 13 h 40 · maior sono seguido: 6 h 50',14,'mute')
for h in (0,6,12,18,24):
    x=84+h*11.5; b+=ln(x,158,x,388,'line')+t(x,404,f'{h}h',12,'mute',400,'middle')
noite=[(0,5.0),(9,10.5),(13,15),(17,17.75),(22,24)]
for i,d in enumerate(DIAS):
    y=166+i*31; b+=t(28,y+14,d,12,'mute')
    if i==2: b+=t(222,y+14,'sem registos',12,'mute',400,'middle'); continue
    for a,z in noite:
        if i==6 and a>18: continue
        b+=r(84+a*11.5,y,(z-a)*11.5,20,'sleep',3)
    for hh in (2,5.5,9,12.5,16,19.5):
        if i==6 and hh>18: continue
        b+=f'<circle cx="{84+hh*11.5}" cy="{y+10}" r="4" fill="{C["feed"]}" stroke="#fff" stroke-width="1.5"/>'
b+=r(28,412,12,12,'sleep',3)+t(46,422,'sono',12,'mute')+f'<circle cx="104" cy="418" r="5" fill="{C["feed"]}"/>'+t(114,422,'refeição',12,'mute')
doc('2-dormiu',444,b,'Quanto dormiu?')
# 3 fraldas
b=seg(46,P,0)+card(100,310)+t(28,126,'Fraldas por dia',16,'ink',600)+t(28,146,'Média: 6,2 xixi e 2,0 cocó (5 dias completos)',14,'mute')
xx=[6,7,None,6,5,7,4]; cc=[2,3,0,1,2,2,1]
b+=r(28,156,12,12,'nappy',3)+t(46,166,'xixi (em baixo)',12,'mute')+r(160,156,12,12,'poo',3)+t(178,166,'cocó (em cima)',12,'mute')
b+=barras(184,180,xx,'nappy',lambda i:f'{xx[i]}+{cc[i]}',None,cc,'poo')
b+=t(16,432,'Fezes: amarelo 9, verde 2. Nenhuma cor de alerta.',13,'mute')
doc('3-fraldas',446,b,'Fraldas por dia')
# 4 intervalo
b=seg(46,P,0)+card(100,320)+t(28,126,'Tempo entre refeições',16,'ink',600)+t(28,146,'Habitual: 3 h 05 · maior hoje: 4 h 10',14,'mute')
for v in range(0,6):
    y=360-v*36; b+=ln(56,y,366,y)+t(48,y+4,f'{v} h',12,'mute',400,'end')
import random
random.seed(1)
for i,d in enumerate(DIAS):
    x=78+i*44; b+=t(x,382,d.split()[-1],12,'mute',400,'middle')
    if i==2: b+=t(x,300,'sem',12,'mute',400,'middle'); continue
    vs=[random.uniform(2.2,4.3) for _ in range(6 if i<6 else 4)]
    for v in vs: b+=f'<circle cx="{x+random.uniform(-6,6):.0f}" cy="{360-v*36:.0f}" r="4" fill="{C["feed"]}" opacity=".6"/>'
    med=sorted(vs)[len(vs)//2]; b+=ln(x-14,360-med*36,x+14,360-med*36,'ink',3)
b+=t(28,406,'Ponto: um intervalo. Traço: o do meio nesse dia.',12,'mute')
doc('4-intervalo',434,b,'De quanto em quanto tempo?')
# 5 crescimento
b=seg(46,['Peso','Altura','Cabeça'],0)+card(100,336)+t(28,126,'6,35 kg a 20/12',20,'ink',700)+t(28,146,'+1,25 kg desde 20/11',14,'mute')+t(28,164,'Perto do percentil 50',14,'mute')
for i,v in enumerate([3,4,5,6,7,8]):
    y=380-i*34; b+=ln(56,y,340,y)+t(48,y+4,f'{v} kg',12,'mute',400,'end')
def path(ys,cor,sw,dash=''):
    return f'<polyline fill="none" stroke="{cor}" stroke-width="{sw}" stroke-dasharray="{dash}" points="'+' '.join(f'{56+i*47.3:.0f},{380-(v-3)*34:.0f}' for i,v in enumerate(ys))+'"/>'
for ys,lab in (([2.9,4.0,5.0,5.7,6.2,6.6,7.0],'P15'),([3.3,4.5,5.6,6.4,7.0,7.5,7.9],'P50'),([3.8,5.1,6.3,7.2,7.8,8.4,8.8],'P85')):
    b+=path(ys,C['empty'],2,'' if lab=='P50' else '5 4')+t(344,384-(ys[-1]-3)*34,lab,12,'mute')
my=[3.4,4.1,5.1,6.35]
b+=path(my,C['act'],3)+''.join(f'<circle cx="{56+i*47.3:.0f}" cy="{380-(v-3)*34:.0f}" r="5" fill="{C["act"]}"/>' for i,v in enumerate(my))
for i in range(7): b+=t(56+i*47.3,402,f'{i} m',12,'mute',400,'middle')
b+=t(28,424,'Curvas OMS. Fora da idade das curvas: só tabela, com aviso.',12,'mute')
doc('5-crescimento',450,b,'Como está a crescer?')
# 6 temperatura e medicação
b=seg(46,P,0)+card(100,316)+t(28,126,'Febre: 2 dias, máximo 38,6 a 20/12',16,'ink',600)
for v in (36,37,38,39,40):
    y=300-(v-36)*36; b+=ln(56,y,366,y,'temp' if v==38 else 'line',1.5 if v==38 else 1)+t(48,y+4,f'{v}°',12,'temp' if v==38 else 'mute',400,'end')
pts=[(0,36.7),(1,36.9),(3,37.2),(4,38.6),(4.4,38.2),(5,37.4),(6,36.8)]
b+=f'<polyline fill="none" stroke="{C["mute"]}" stroke-width="1.5" points="'+' '.join(f'{78+x*44:.0f},{300-(v-36)*36:.0f}' for x,v in pts)+'"/>'
for x,v in pts: b+=f'<circle cx="{78+x*44:.0f}" cy="{300-(v-36)*36:.0f}" r="5" fill="{C["temp"] if v>=38 else C["ink"]}"/>'
b+=t(254,198,'38,6',12,'temp',700,'middle')
b+=t(28,330,'Medicação',13,'mute',600)
for j,(n,d) in enumerate((('Paracetamol',[4,4.4]),('Vitamina D',[0,1,3,4,5,6]))):
    y=354+j*22; b+=t(28,y,n,12)
    for x in d: b+=r(130+x*37,y-10,12,12,'med',6)
for i,d in enumerate(DIAS): b+=t(136+i*37,400,d.split()[-1],12,'mute',400,'middle')
b+=card(428,92)+t(28,452,'Tomas de paracetamol no período',14,'ink',600)+t(28,476,'20/12 14:30 · 2,5 ml',14)+t(28,498,'20/12 21:10 · 2,5 ml',14)
doc('6-febre',532,b,'Teve febre?')
# 7 Hoje
b=t(16,50,'Bebé A · 3 meses',14,'mute')+card(62,92)+t(28,86,'Última refeição há 2 h 10',18,'ink',700)+t(28,108,'Biberão 90 ml às 12:20',14,'mute')+t(28,136,'Próxima, pelo habitual: por volta das 15:20',14,'ink')
b+=card(164,88)+t(28,188,'Hoje até agora',14,'mute',600)
for i,(v,l,c) in enumerate((('4','refeições','feed'),('7 h 20','sono','sleep'),('4+1','fraldas','nappy'),('36,8°','temperatura','temp'))):
    x=28+i*88; b+=r(x,200,28,4,c,2)+t(x,226,v,18,'ink',700)+t(x,244,l,12,'mute')
for i,(n,c) in enumerate((('Alimentar','feed'),('Dormir','sleep'),('Fralda','nappy'),('Temperatura','temp'))):
    x=12+(i%2)*187; y=264+(i//2)*84; b+=r(x,y,179,76,'card',18)+r(x+14,y+18,40,40,c,20)+t(x+64,y+44,n,16,'ink',600)
b+=r(12,436,366,48,'card',13)+t(195,466,'Perguntar ou escrever o que aconteceu',15,'act',600,'middle')
b+=t(16,512,'Há pouco',16,'ink',700)+card(522,140)
for i,(h,s,c) in enumerate((('12:20','Biberão 90 ml','feed'),('11:40','Fralda: xixi e cocó','nappy'),('10:05','Sono 1 h 15','sleep'))):
    y=546+i*44; b+=r(28,y-8,6,24,c,3)+t(46,y+9,h,14,'mute')+t(100,y+9,s,15)
    if i<2: b+=ln(46,y+26,366,y+26)
doc('7-hoje',676,b,'Hoje')
# 8 resumo
b=seg(46,['Dia','Semana'],1)+t(16,116,'16 a 22 de dezembro',16,'ink',600)+card(128,268)
rows=(('Alimentação','330 ml e 78 min por dia','feed'),('Sono','13 h 40 por dia · seguido 6 h 50','sleep'),('Fraldas','6,2 xixi e 2,0 cocó por dia','nappy'),('Temperatura','febre em 2 dias, máx. 38,6','temp'),('Medicação','paracetamol 2 tomas · vit. D 6','med'),('Crescimento','6,35 kg a 20/12','act'))
for i,(n,v,c) in enumerate(rows):
    y=152+i*42; b+=r(28,y-10,6,30,c,3)+t(46,y,n,13,'mute')+t(46,y+18,v,15,'ink',600)+t(360,y+12,'›',20,'mute',400,'end')
b+=t(16,420,'Médias de 5 dias completos. Sem registos a 18/12.',13,'mute')
b+=r(12,432,180,48,'act',13)+t(102,462,'PDF para o pediatra',14,'#fff',600,'middle')+r(198,432,180,48,'card',13)+t(288,462,'Copiar resumo',14,'act',600,'middle')
doc('8-resumo',496,b,'Resumo')
# 9 PDF
b=r(20,46,350,500,'card',2,'stroke="#c7c7cc"')+t(34,72,'Bebé A · 3 meses · 23/11 a 22/12/2026',12,'ink',700)+t(34,90,'Registos dos pais. Não substitui a observação.',9,'mute')
y=114
for tit,linhas in (('1. Alertas do período',['Febre: 20/12 14:05 38,6 °C; 20/12 20:50 38,2 °C','Fezes com cor de alerta: nenhuma']),('2. Medicação (todas as tomas)',['20/12 14:30 Paracetamol 2,5 ml','20/12 21:10 Paracetamol 2,5 ml','Vitamina D: 26 de 30 dias']),('3. Crescimento',['Data   Peso     Altura   Cabeça   Percentil do peso','23/11  5,94 kg  60 cm    39 cm    15 a 50','20/12  6,35 kg  62 cm    40 cm    15 a 50']),('4. Médias por dia (27 dias completos)',['Refeições 7,8 · biberão 330 ml · peito 78 min','Sono 13 h 40 · xixi 6,2 · cocó 2,0'])):
    b+=t(34,y,tit,11,'ink',700); y+=16
    for l in linhas: b+=t(34,y,l,9.5); y+=14
    y+=12
b+=t(34,y,'5. Curvas OMS e 6. tabela dia a dia (página 2)',11,'ink',700)
doc('9-pdf',560,b,'PDF para o pediatra')
def lum(h):
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]; v=[x/12.92 if x<=.03928 else ((x+.055)/1.055)**2.4 for x in v]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
def cr(a,b): x,y=sorted([lum(a),lum(b)],reverse=True); return round((x+.05)/(y+.05),2)
for n,pares in {'claro':('#1d4f91','#ffffff','#f2f2f7'),'noturno':('#8fb8ee','#1c1611','#0f0b08'),'mais escuro':('#6f93c4','#140f0b','#090604')}.items():
    print(n,'--action',pares[0],'sobre card',cr(pares[0],pares[1]),'sobre bg',cr(pares[0],pares[2]))
print('--poo claro #7a5200 sobre branco',cr('#7a5200','#ffffff'),'· noturno #d9b36a',cr('#d9b36a','#1c1611'),'· escuro #a88a55',cr('#a88a55','#140f0b'))
print('--mute claro sobre bg',cr('#636366','#f2f2f7'),'· texto branco sobre --action',cr('#ffffff','#1d4f91'),'· #14100b sobre noturno',cr('#14100b','#8fb8ee'))
