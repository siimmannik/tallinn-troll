# Võrdleb mängu telge ja peatusi linna avaandmetega (GTFS): python tools/kuju.py gtfs.zip [24 …]
# Näitab, kas linn on liini teekonda muutnud: telg peab olema GTFS-i kujust 95% ulatuses alla 15 m ja peatused samas järjekorras.
import collections,csv,io,json,os,re,sys,zipfile
import numpy as np
from shapely.geometry import LineString,Point
sys.stdout.reconfigure(encoding='utf8');ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
z=zipfile.ZipFile(sys.argv[1]);rd=lambda n:csv.DictReader(io.TextIOWrapper(z.open(n),'utf-8-sig'));xy=lambda a,b:((float(a)-24.72)*56750,(float(b)-59.433)*111400)
norm=lambda n:re.sub(r'[\s.]','',re.sub('^(Viru keskus) [25]$',r'\1',n)).lower();want=sys.argv[2:] or ['24'];bad=0
route={r['route_id']:r['route_short_name'] for r in rd('routes.txt') if r['route_id'].startswith('tallinna-lin_') and r['route_short_name'] in want}
trips=[t for t in rd('trips.txt') if t['route_id'] in route];most=collections.defaultdict(collections.Counter)
# Liinil 5 on 5v Metsakooli tee, liinil 2 on 2v Mõigu liinil 73 on 73v Kopli liinide ja liinil 40 on 40v Pelguranna ja liinil 34 on 34v Muuga ja liinil 10 on 10v Vana-Pääsküla suund ehk avaandmetes 0.
OUT={'5':'0','2':'0','73':'0','40':'0','34':'0','10':'0','44':'0'}
for t in trips:most[route[t['route_id']]+('v' if t['direction_id']==OUT.get(route[t['route_id']],'1') else 't')][t['shape_id']]+=1
shape={k:c.most_common(1)[0][0] for k,c in most.items()};one={k:next(t['trip_id'] for t in trips if t['shape_id']==s) for k,s in shape.items()}
pts=collections.defaultdict(list)
for s in rd('shapes.txt'):
    if s['shape_id'] in shape.values():pts[s['shape_id']].append((int(s['shape_pt_sequence']),*xy(s['shape_pt_lon'],s['shape_pt_lat'])))
names={s['stop_id']:(s['stop_name'],xy(s['stop_lon'],s['stop_lat'])) for s in rd('stops.txt')};halts=collections.defaultdict(list)
for s in rd('stop_times.txt'):
    if s['trip_id'] in one.values():halts[s['trip_id']].append((int(s['stop_sequence']),s['stop_id']))
for run in sorted(shape):
    no=run[:-1];K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%('' if no in('81','85') else no)),encoding='utf8'));p=K['paths'][run];own=K['stops'][run];q=np.stack([p['x'],p['y']],1);axis=LineString(q);line=LineString([a[1:] for a in sorted(pts[shape[run]])])
    d=np.array([axis.distance(line.interpolate(s)) for s in range(0,int(line.length),5)]);u=slice(int(own[0][1]),int(own[-1][1]));e=np.array([line.distance(Point(a)) for a in q[u][::5]])
    real=[names[i] for _,i in sorted(halts[one[run]])];same=[norm(a) for a,_ in real]==[norm(a) for a,_ in own];far=[round(float(np.hypot(*(q[int(o[1])]-np.array(r[1]))))) for o,r in zip(own,real)]
    ok=np.percentile(d,95)<15 and np.percentile(e,95)<15 and same;bad+=not ok;print(run,'korras' if ok else 'VIGA','| GTFS',round(line.length),'m, telg',len(q),'m | GTFS-ist teljeni 95%% %.1f m, suurim %.1f'%(np.percentile(d,95),d.max()),'| teljest GTFS-ini 95%% %.1f m, suurim %.1f'%(np.percentile(e,95),e.max()),'| peatused',len(own),'samad' if same else [a for a,_ in real],'kaugus m',far)
sys.exit(bad)
