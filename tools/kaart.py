# Koondab OpenStreetMapi andmetest proovilõigu Lille – Löwenruh kaardi: python tools/kaart.py
# Kõik koordinaadid on meetrites ida ja põhja suunas punktist 59.433 N, 24.72 E.
import json,math,os
import numpy as np
from shapely.geometry import LineString,Polygon,Point,box
from shapely.ops import unary_union
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load=lambda n:json.load(open(os.path.join(ROOT,'andmed',n),encoding='utf8'))['elements']
els={(e['type'],e['id']):e for e in load('osm2.json')+load('osm.json')}
W={i:e for (t,i),e in els.items() if t=='way'};N={i:e for (t,i),e in els.items() if t=='node'};R={i:e for (t,i),e in els.items() if t=='relation'}
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
LANE=3.25
def route(rel,s0,s1,name):
    """Ühe sõidusuuna telg 1 m sammuga koos ridade arvu ja parema serva kaugusega."""
    pts=[];info=[]
    for m in R[rel]['members']:
        if m['type']!='way':continue
        w=W[m['ref']];g=[xy(p) for p in w['geometry']];t=w['tags']
        fwd=True
        if pts and math.dist(pts[-1],g[0])>math.dist(pts[-1],g[-1]):g=g[::-1];fwd=False
        n=int(t.get('lanes',2))
        if t.get('oneway') not in('yes',):n=max(1,n//2)
        turn=t.get('turn:lanes','') if t.get('oneway')=='yes' else t.get('turn:lanes:'+('forward' if fwd else 'backward'),'')
        skip=0
        for l in reversed(turn.split('|') if turn else []):
            if l=='right':skip+=1
            else:break
        new=g[1:] if pts else g
        pts+=new;info+=[(n,skip,t.get('name',''),t.get('trolley_wire')=='yes')]*len(new)
    d=[0]
    for a,b in zip(pts,pts[1:]):d.append(d[-1]+math.dist(a,b))
    s=np.arange(s0,min(s1,d[-1]),1.0)
    x=np.interp(s,d,[p[0] for p in pts]);y=np.interp(s,d,[p[1] for p in pts])
    k=np.clip(np.searchsorted(d,s+1e-6),0,len(info)-1)
    lanes=np.array([info[i][0] for i in k],float);skip=np.array([info[i][1] for i in k],float)
    def smooth(v,sig):
        r=int(sig*3);g=np.exp(-.5*(np.arange(-r,r+1)/sig)**2);g/=g.sum()
        p=np.concatenate([2*v[0]-v[r:0:-1],v,2*v[-1]-v[-2:-r-2:-1]])
        return np.convolve(p,g,'valid')
    # Sõidutee laius ei muutu peatuse kohal.
    line=LineString(pts)
    for m in R[rel]['members']:
        if m['type']=='node' and m['role'].startswith('stop'):
            at=line.project(Point(xy(N[m['ref']])));z=(s>at-38)&(s<at+34)
            if z.any():lanes[z]=lanes[np.argmin(abs(s-at))]
    raw=np.stack([x,y],1);x=smooth(x,7);y=smooth(y,7)
    return dict(s=s,x=x,y=y,lanes=lanes,half=smooth(lanes,15)*LANE/2,skip=smooth(skip,15),wire=[info[i][3] for i in k],name=[info[i][2] for i in k],raw=raw)
def frame(r):
    tx=np.gradient(r['x']);ty=np.gradient(r['y']);l=np.hypot(tx,ty);return ty/l,-tx/l   # parem pool
def offset(r,o):
    rx,ry=frame(r);return np.stack([r['x']+rx*o,r['y']+ry*o],1)
S0,S1=3020,5560
main=route(18964844,S0,S1,'main')
# Vastassuund: võta lõik, mis jookseb sama koridori kõrval.
opp=route(18964845,2650,5150,'opp')
carriage=[]
for r in(main,opp):
    a=offset(r,r['half']);b=offset(r,-r['half']);carriage.append(Polygon(np.concatenate([a,b[::-1]])).buffer(0))
corridor=LineString(np.stack([main['x'],main['y']],1)).buffer(135)
width=dict(motorway=7,primary=7,secondary=7,tertiary=7,residential=6.2,unclassified=6.5,living_street=5,service=4.6,secondary_link=4.5,tertiary_link=4.5,primary_link=4.5,busway=3.6)
used={m['ref'] for rel in(18964844,18964845) for m in R[rel]['members'] if m['type']=='way'}
roads=[];paths=[];side=[]
near=LineString(np.stack([main['x'],main['y']],1))
for i,w in W.items():
    t=w['tags'];h=t.get('highway')
    if not h or t.get('area')=='yes' or t.get('tunnel'):continue
    g=LineString([xy(p) for p in w['geometry']])
    if not g.intersects(corridor):continue
    if h in width:
        if i in used:
            q=g.interpolate(.5,normalized=True)
            if any(c.buffer(1).contains(q) for c in carriage):continue
        n=t.get('lanes');wd=float(n)*3.2 if n and n.isdigit() else width[h]
        roads.append(g.buffer(wd/2,cap_style=1,join_style=1));
        if h!='service' or t.get('name'):side.append(g.buffer(wd/2))
    elif h in('footway','path','cycleway','pedestrian','steps') and t.get('footway')!='crossing':paths.append(g.buffer(1.5 if h!='path' else .8,cap_style=2))
parking=[Polygon([xy(p) for p in w['geometry']]).buffer(0) for w in W.values() if w['tags'].get('amenity')=='parking' and w['tags'].get('parking','surface')=='surface' and len(w['geometry'])>3]
asphalt=unary_union(carriage+roads+[p for p in parking if p.intersects(corridor)]).buffer(.6).buffer(-.6).intersection(corridor.buffer(40))
# Pööretel ümarad nurgad
asphalt=asphalt.buffer(4,join_style=1).buffer(-4,join_style=1)
# Peatuses on alati äärekiviga ooteala, ka siis, kui kõrval on parkla.
axis0=LineString(np.stack([main['x'],main['y']],1));halts=[]
for m in R[18964844]['members']:
    if m['type']=='node' and m['role'].startswith('stop'):
        p=Point(xy(N[m['ref']]));s=int(axis0.project(p))
        if axis0.distance(p)<6 and 30<s<axis0.length-10:
            a=offset(main,main['half']);b=offset(main,main['half']+4.2);halts.append(Polygon(np.concatenate([a[s-24:s+6],b[s-24:s+6][::-1]])))
halts=unary_union(halts);asphalt=asphalt.difference(halts)
houses=[];seen=[]
for i,w in W.items():
    t=w['tags']
    if 'building' not in t or len(w['geometry'])<4 or t.get('building') in('roof','no'):continue
    p=Polygon([xy(q) for q in w['geometry']]).buffer(0)
    if p.is_empty or p.geom_type!='Polygon' or not p.intersects(corridor) or p.area<12:continue
    if p.intersection(carriage[0]).area>2 or p.intersection(carriage[1]).area>2:continue
    p=p.simplify(.25)
    num=lambda v:float(''.join(c for c in (v or '') if c in '0123456789.') or 0)
    lv=num(t.get('building:levels'));h=num(t.get('height')) or (lv*3+1.2 if lv else (3.2 if p.area<60 else 7))
    houses.append(dict(p=[round(v,2) for q in list(p.exterior.coords)[:-1] for v in q],h=round(h,1),l=int(lv) or max(1,round((h-1)/3)),k=t['building'],roof=t.get('roof:shape',''),c=t.get('building:colour','')))
solid=unary_union([Polygon(np.array(h['p']).reshape(-1,2)) for h in houses])
ribbon=unary_union([offsetpoly for offsetpoly in [Polygon(np.concatenate([offset(r,r['half']+.0),offset(r,r['half']+3.4)[::-1]])).buffer(0) for r in(main,opp)]])
walk=unary_union(paths+[ribbon,halts]).intersection(corridor.buffer(40)).difference(asphalt.buffer(.02)).difference(solid)
junction=unary_union(side).buffer(.5) if side else Polygon()
def stations(r,kind):
    line=LineString(np.stack([r['x'],r['y']],1));out=[]
    for e in N.values():
        t=e.get('tags',{})
        if kind(t):
            p=Point(xy(e))
            if line.distance(p)<float(r['half'].max())and line.distance(p)<2.2:out.append(round(line.project(p),1))
    return sorted(out)
def rings(g,tol=.12):
    g=g.simplify(tol);out=[]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<1:continue
        out.append([[round(v,2) for q in list(ring.coords)[:-1] for v in q] for ring in [p.exterior,*[h for h in p.interiors if Polygon(h).area>1.2]]])
    return out
def pack(r):
    pts=np.stack([r['x'],r['y']],1)
    cross=[int(junction.contains(Point(p))) for p in pts]
    return dict(x=[round(float(v),2) for v in r['x']],y=[round(float(v),2) for v in r['y']],lanes=[int(v) for v in r['lanes']],half=[round(float(v),2) for v in r['half']],skip=[round(float(v),2) for v in r['skip']],cross=cross,
        signals=stations(r,lambda t:t.get('highway')=='traffic_signals' or t.get('crossing')=='traffic_signals'),crossings=stations(r,lambda t:t.get('highway')=='crossing'))
out=dict(source='© OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright',lane=LANE,main=pack(main),opp=pack(opp))
line=LineString(np.stack([main['x'],main['y']],1))
stops=[]
for m in R[18964844]['members']:
    if m['type']=='node' and m['role'].startswith('stop'):
        p=Point(xy(N[m['ref']]));s=line.project(p)
        if line.distance(p)<6 and 5<s<line.length-5:stops.append([N[m['ref']]['tags']['name'],round(s,1)])
out['stops']=stops
w=[i for i,v in enumerate(main['wire']) if v];out['wire']=[w[0],w[-1]]
line2=LineString(np.stack([opp['x'],opp['y']],1));out['wireOpp']=[0,round(line2.project(Point(xy(dict(lat=59.4285841,lon=24.7039864)))))]
out['houses']=houses;out['asphalt']=rings(asphalt);out['walk']=rings(walk,.2)
# Kaugemad majad ainult silueti jaoks
wide=LineString(np.stack([main['x'],main['y']],1)).buffer(650);distant=[]
for i,w in W.items():
    t=w['tags']
    if 'building' not in t or len(w['geometry'])<4:continue
    p=Polygon([xy(q) for q in w['geometry']]).buffer(0)
    if p.geom_type!='Polygon' or p.area<70 or not p.intersects(wide) or p.intersects(corridor):continue
    num=lambda v:float(''.join(c for c in (v or '') if c in '0123456789.') or 0)
    h=num(t.get('height')) or (num(t.get('building:levels'))*3+1 or 7);p=p.simplify(1.2)
    distant.append([round(v,1) for q in list(p.exterior.coords)[:-1] for v in q]+[round(h,1)])
out['distant']=distant
trees=[]
taken=unary_union([asphalt.buffer(.7),solid.buffer(1.2)])
for e in N.values():
    if e.get('tags',{}).get('natural')=='tree':
        p=Point(xy(e))
        if corridor.contains(p) and not taken.contains(p):trees.append([round(p.x,1),round(p.y,1)])
# Kaardistamata puud taustal: haljasaladele hajutatud, mitte päris asukohad
import random
random.seed(8)
solid2=unary_union([taken,walk.buffer(1)]+[Polygon(np.array(h[:-1]).reshape(-1,2)).buffer(2) for h in distant])
from shapely.prepared import prep
P0=prep(solid2);axis=near;x0,y0,x1,y1=corridor.buffer(260).bounds;n=0
while n<1150:
    p=Point(random.uniform(x0,x1),random.uniform(y0,y1));d=axis.distance(p)
    if 38<d<390 and random.random()<(.35 if d<110 else 1) and not P0.contains(p):trees.append([round(p.x,1),round(p.y,1)]);n+=1
out['trees']=trees
json.dump(out,open(os.path.join(ROOT,'public','kaart.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('peatused',stops,'liin',out['wire'],out['wireOpp'],'pikkus',line.length,line2.length)
print('foorid',out['main']['signals'],'ülekäigud',out['main']['crossings']);print('opp foorid',out['opp']['signals'])
print('kauged',len(distant));print('majad',len(houses),'puud',len(trees),'asfalt',len(out['asphalt']),'kõnnitee',len(out['walk']))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f,ax=plt.subplots(figsize=(22,18))
for g,c in((out['walk'],'#ccc'),(out['asphalt'],'#555')):
    for p in g:
        ax.fill(p[0][::2],p[0][1::2],c)
        for h in p[1:]:ax.fill(h[::2],h[1::2],'#cfe3c0')
for h in houses:ax.fill(h['p'][::2],h['p'][1::2],'#b86')
L=offset(main,main['half']-1.65-LANE*main['skip']);ax.plot(L[:,0],L[:,1],'y',lw=1)
ax.plot(opp['x'],opp['y'],'c',lw=.6)
for n,s in stops:i=int(s);ax.text(main['x'][i],main['y'][i],n,color='red',size=14)
for s in out['main']['signals']:i=int(s);ax.plot(main['x'][i],main['y'][i],'ro')
ax.plot(*zip(*trees),'g.',ms=2);ax.set_aspect('equal');f.tight_layout();f.savefig(os.path.join(ROOT,'andmed','kaart.png'),dpi=70)
