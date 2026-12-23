import json,datetime as dt,zoneinfo
tz=zoneinfo.ZoneInfo('Europe/Lisbon');R=json.load(open('data.json'))
def D(t):return dt.datetime.fromtimestamp(t/1000,tz).date()
def day(d):
    a=dt.datetime.combine(d,dt.time(),tz).timestamp()*1000;b=a+864e5
    f=[r for k,r in R if k=='feed' and a<=r['ts']<b];n=[r for k,r in R if k=='nappy' and a<=r['ts']<b]
    s=[r for k,r in R if k=='sleep'];sl=sum(max(0,min(r['end'],b)-max(r['ts'],a)) for r in s)
    lg=max([r['end']-r['ts'] for r in s if min(r['end'],b)-max(r['ts'],a)>0]or[0])
    t=[r['c'] for k,r in R if k=='temp' and a<=r['ts']<b]
    return [len(f),sum(r.get('lm',0)+r.get('rm',0) for r in f),sum(r.get('ml',0) for r in f),sl/60000,lg/60000,sum(1 for r in n if r['w']),sum(1 for r in n if r['d']),max(t or [None]) if t else None]
days=[dt.date(2026,12,16)+dt.timedelta(i) for i in range(7)]
T=[day(d) for d in days]
for d,x in zip(days,T):print(d,x)
def avg(n):return [sum((x[i] or 0) for x in T[:n])/n for i in range(7)]
print('avg7',avg(7));print('avg6 full',avg(6))
