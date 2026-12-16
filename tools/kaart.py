# Koondab OpenStreetMapi andmetest terve liini 81 (Kaubamaja – Mustamäe): python tools/kaart.py
# Koordinaadid on meetrites ida ja põhja suunas punktist 59.433 N, 24.72 E.
# public/kaart.json: teljed, peatused ja liiniinfo (mängu ja testide jaoks).
# public/linn.json: tänavapinnad, majad ja puud 400 m ruutude kaupa (ainult pildi jaoks).
import json,math,os,re
import numpy as np
from shapely.geometry import LineString,Polygon,Point,box,MultiPolygon
from shapely.ops import unary_union,polygonize
from shapely.strtree import STRtree
from shapely.prepared import prep
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load=lambda n:json.load(open(os.path.join(ROOT,'andmed',n),encoding='utf8'))['elements']
els={(e['type'],e['id']):e for e in load('osm2.json')+load('osm.json')}
W={i:e for (t,i),e in els.items() if t=='way' and e.get('geometry')};N={i:e for (t,i),e in els.items() if t=='node'};R={i:e for (t,i),e in els.items() if t=='relation'}
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
num=lambda v:float((re.findall(r'[\d.]+',v or '') or [0])[0])
LANE=3.25;OUT,IN=18964844,18964845
def members(rel):
    # Liini teelõigud õiges järjekorras ja sõidusuunas
    out=[];last=None
    for m in R[rel]['members']:
        if m['type']!='way':continue
        w=W[m['ref']];g=[xy(p) for p in w['geometry']];fwd=True
        if last is None:
            nxt=[q for q in R[rel]['members'] if q['type']=='way'][1];h=[xy(p) for p in W[nxt['ref']]['geometry']]
            if min(math.dist(g[0],h[0]),math.dist(g[0],h[-1]))<min(math.dist(g[-1],h[0]),math.dist(g[-1],h[-1])):g=g[::-1];fwd=False
        elif math.dist(last,g[0])>math.dist(last,g[-1]):g=g[::-1];fwd=False
        last=g[-1];out.append((w,g,fwd))
    return out
def route(parts,head=0,tail=0):
    pts=[];info=[]
    for w,g,fwd in parts:
        t=w['tags'];two=t.get('oneway') not in('yes','-1');total=int(num(t.get('lanes')) or 2)
        turn=t.get('turn:lanes','') if not two else t.get('turn:lanes:'+('forward' if fwd else 'backward'),'')
        if two:
            n=int(num(t.get('lanes:'+('forward' if fwd else 'backward')))) or max(1,len(turn.split('|')) if turn else total//2 or 1);total=max(total,n+1)
            shift=(total-n)*LANE/2
        else:n=total;shift=0
        skip=0
        for l in reversed(turn.split('|') if turn else []):
            if l=='right':skip+=1
            else:break
        if skip>=n:skip=n-1
        new=g[1:] if pts else g;pts+=new;info+=[(n,skip,t.get('name',''),shift,num(t.get('maxspeed')) or 50)]*len(new)
    if head:
        a,b=np.array(pts[0]),np.array(pts[1]);u=(a-b)/np.linalg.norm(a-b);pts.insert(0,tuple(a+u*head));info.insert(0,info[0])
    if tail:
        a,b=np.array(pts[-1]),np.array(pts[-2]);u=(a-b)/np.linalg.norm(a-b);pts.append(tuple(a+u*tail));info.append(info[-1])
    d=[0]
    for a,b in zip(pts,pts[1:]):d.append(d[-1]+math.dist(a,b))
    s=np.arange(0,d[-1],1.0);x=np.interp(s,d,[p[0] for p in pts]);y=np.interp(s,d,[p[1] for p in pts]);k=np.clip(np.searchsorted(d,s+1e-6),0,len(info)-1)
    col=lambda i,f=float:np.array([info[j][i] for j in k],f)
    def smooth(v,sig):
        r=int(sig*3);g=np.exp(-.5*(np.arange(-r,r+1)/sig)**2);g/=g.sum();return np.convolve(np.concatenate([2*v[0]-v[r:0:-1],v,2*v[-1]-v[-2:-r-2:-1]]),g,'valid')
    return dict(s=s,x=x,y=y,lanes=col(0),skip=col(1),shift=col(3),limit=col(4,int),name=[info[j][2] for j in k],smooth=smooth,pts=pts)
def finish(r,stops):
    """Kahesuunalisel teel sõidame omal poolel; kurvid ja laiuse muutused silutakse, kitsas kurvis on tee laiem."""
    sm=r['smooth'];line=LineString(r['pts'])
    for p in stops:
        at=line.project(p);z=(r['s']>at-38)&(r['s']<at+34)
        if line.distance(p)<15 and z.any():
            i=np.argmin(abs(r['s']-at));r['lanes'][z]=r['lanes'][i];r['shift'][z]=r['shift'][i]
    x,y=sm(r['x'],5),sm(r['y'],5);tx,ty=np.gradient(x),np.gradient(y);l=np.hypot(tx,ty);sh=sm(r['shift'],15)
    x=x+ty/l*sh;y=y-tx/l*sh
    # Uus 1 m samm pärast nihutamist
    for _ in range(2):
        d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(x),np.diff(y)))]);s=np.arange(0,d[-1],1.0);idx=np.interp(s,d,np.arange(len(d)));near=np.clip(np.round(idx).astype(int),0,len(d)-1)
        x,y=np.interp(s,d,x),np.interp(s,d,y)
        for k in('lanes','skip','limit'):r[k]=r[k][near]
        r['name']=[r['name'][i] for i in near]
        x,y=sm(x,3),sm(y,3)
    # Tänavanurk, kust 12 m troll läbi ei mahu, saab laugema kaare.
    for _ in range(6):
        a=np.unwrap(np.arctan2(np.gradient(y),np.gradient(x)));k=sm(np.abs(np.gradient(a)),2)
        if k.max()<.074:break
        w=np.clip(sm((k>.066).astype(float),9)*2.2,0,1);x=x*(1-w)+sm(x,7)*w;y=y*(1-w)+sm(y,7)*w
    r.update(s=np.arange(len(x)),x=x,y=y,half=sm(r['lanes'],15)*LANE/2+np.minimum(1.7,sm(np.maximum(0,sm(np.abs(np.gradient(np.unwrap(np.arctan2(np.gradient(y),np.gradient(x))))),2)-.012)*34*np.clip(3.2-r['lanes']*.55,.8,2),6)),skip=sm(r['skip'],15));return r
def frame(r):
    tx=np.gradient(r['x']);ty=np.gradient(r['y']);l=np.hypot(tx,ty);return ty/l,-tx/l
def offset(r,o):
    rx,ry=frame(r);return np.stack([r['x']+rx*o,r['y']+ry*o],1)
halt=lambda rel:[(m,Point(xy(N[m['ref']]))) for m in R[rel]['members'] if m['type']=='node' and m['role'].startswith('stop')]
inn,out_=members(IN),members(OUT)
# Alguses tuleb troll Kaubamaja tänavale samast kohast, kuhu tagasisuund lõpeb.
lead=[];left=95
for w,g,f in inn[::-1]:
    L=LineString(g).length
    if L>=left:
        ln=LineString(g);p=ln.interpolate(L-left);i=next(i for i in range(len(g)) if ln.project(Point(g[i]))>L-left);lead.insert(0,(w,[(p.x,p.y)]+g[i:],f));break
    lead.insert(0,(w,g,f));left-=L
main=finish(route(lead+out_,tail=45),[p for _,p in halt(OUT)]);opp=finish(route(inn,head=30),[p for _,p in halt(IN)])
axis=LineString(np.stack([main['x'],main['y']],1));axis2=LineString(np.stack([opp['x'],opp['y']],1));both=unary_union([axis,axis2])
print('pikkus',len(main['x']),len(opp['x']),'järsim kurv',max(abs(np.gradient(np.unwrap(np.arctan2(np.gradient(main['y']),np.gradient(main['x'])))))))
def strip(r):
    # Lühikeste tükkidena, et kitsas kurvis ei lõikuks hulknurk iseendaga
    a=offset(r,r['half']);b=offset(r,-r['half']);return unary_union([Polygon([*a[i:i+9],*b[i:i+9][::-1]]).buffer(.02) for i in range(0,len(a)-1,8)])
carriage=[strip(main),strip(opp)];corridor=both.buffer(125)
width=dict(motorway=7,primary=7,secondary=7,tertiary=7,residential=6.2,unclassified=6.5,living_street=5,service=4.6,secondary_link=4.5,tertiary_link=4.5,primary_link=4.5,busway=3.6)
used={w['id'] for w,_,_ in inn+out_};roads=[];paths=[];side=[];PC=prep(corridor);rails=[]
for i,w in W.items():
    t=w['tags'];h=t.get('highway')
    if t.get('railway') in('tram','rail') and t.get('service')!='yard':
        g=LineString([xy(p) for p in w['geometry']])
        if PC.intersects(g) and not t.get('tunnel'):rails.append((t['railway'],g,t.get('bridge')))
    if not h or t.get('area')=='yes' or t.get('tunnel') or i in used or (num(t.get('layer'))<0) or t.get('bridge'):continue
    g=LineString([xy(p) for p in w['geometry']])
    if not PC.intersects(g):continue
    if h in width:
        n=num(t.get('lanes'));wd=n*3.2 if n else width[h]
        # Sama tee teine pool, mis juba kuulub sõiduteesse
        if carriage[0].buffer(1).contains(g) or carriage[1].buffer(1).contains(g):continue
        roads.append(g.buffer(wd/2))
        if h!='service' or t.get('name'):side.append(g.buffer(wd/2))
    elif h in('footway','path','cycleway','pedestrian','steps') and t.get('footway')!='crossing':paths.append(g.buffer(1.5 if h!='path' else .8,cap_style=2))
parking=[p for p in (Polygon([xy(p) for p in w['geometry']]).buffer(0) for w in W.values() if w['tags'].get('amenity')=='parking' and w['tags'].get('parking','surface')=='surface' and len(w['geometry'])>3) if PC.intersects(p)]
asphalt=unary_union(carriage+roads+parking).buffer(.6).buffer(-.6).intersection(corridor.buffer(40)).buffer(4).buffer(-4)
stopsAt=[]
for rel,r,ax in((OUT,main,axis),(IN,opp,axis2)):
    zone=[]
    for m,p in halt(rel):
        s=int(ax.project(p))
        if ax.distance(p)<14 and 25<s<ax.length-8:
            a=offset(r,r['half']);b=offset(r,r['half']+4.2);zone.append(Polygon(np.concatenate([a[s-24:s+6],b[s-24:s+6][::-1]])).buffer(0))
            if rel==OUT:stopsAt.append([N[m['ref']]['tags']['name'],round(float(ax.project(p)),1)])
    asphalt=asphalt.difference(unary_union(zone).difference(unary_union(carriage)));paths+=zone
# Siseõuega ja mitmest joonest koosnevad majad (nt Estonia teater) on kaardil relatsioonid.
for e in load('osm4.json'):
    if 'building' not in e.get('tags',{}):continue
    lines=[LineString([(p['lon'],p['lat']) for p in m['geometry']]) for m in e['members'] if m['type']=='way' and m.get('role')!='inner' and len(m.get('geometry',[]))>1]
    for k,p in enumerate(polygonize(unary_union(lines))):W[('r',e['id'],k)]=dict(tags=e['tags'],geometry=[dict(lon=a,lat=b) for a,b in p.exterior.coords])
houses=[];distant=[];PW=prep(both.buffer(420))
for i,w in W.items():
    t=w['tags']
    if 'building' not in t or len(w['geometry'])<4 or t['building'] in('roof','no') or t.get('location')=='underground' or num(t.get('layer'))<0:continue
    p=Polygon([xy(q) for q in w['geometry']]).buffer(0)
    if p.geom_type!='Polygon' or p.area<12:continue
    lv=num(t.get('building:levels'));h=num(t.get('height')) or (lv*3+1.2 if lv else (3.2 if p.area<60 else 7))
    if PC.intersects(p):
        if sum(p.intersection(c).area for c in carriage)>3:continue
        p=p.simplify(.25);houses.append(dict(p=[round(v,2) for q in list(p.exterior.coords)[:-1] for v in q],h=round(h,1),l=int(lv) or max(1,round((h-1)/3)),k=t['building']))
    elif p.area>70 and PW.intersects(p):p=p.simplify(1.2);distant.append([round(v,1) for q in list(p.exterior.coords)[:-1] for v in q]+[round(h,1)])
solid=unary_union([Polygon(np.array(h['p']).reshape(-1,2)) for h in houses])
ribbon=unary_union([strip(dict(r,half=r['half']+3.4)) for r in(main,opp)])
walk=unary_union(paths+[ribbon]).intersection(corridor.buffer(40)).difference(asphalt.buffer(.02)).difference(solid)
junction=prep(unary_union(side).buffer(.5))
water=unary_union([Polygon([xy(p) for p in w['geometry']]).buffer(0) for w in W.values() if w['tags'].get('natural')=='water' and len(w['geometry'])>3])
def stations(r,ax,kind):
    out=[]
    for e in N.values():
        t=e.get('tags',{})
        if kind(t):
            p=Point(xy(e));d=ax.distance(p);s=ax.project(p)
            if d<float(r['half'][min(int(s),len(r['half'])-1)])+.4:out.append(round(s,1))
    return sorted(out)
def runs(v):
    out=[]
    for i,x in enumerate(v):
        if not out or out[-1][1]!=x:out.append([i,x])
    return out
def pack(r,ax):
    f=lambda v,n=2:[round(float(q),n) for q in v]
    return dict(x=f(r['x']),y=f(r['y']),lanes=[int(v) for v in r['lanes']],half=f(r['half']),skip=f(r['skip']),cross=[int(junction.contains(Point(a,b))) for a,b in zip(r['x'],r['y'])],limit=runs([int(v) for v in r['limit']]),names=runs(r['name']),
        signals=stations(r,ax,lambda t:t.get('highway')=='traffic_signals' or t.get('crossing')=='traffic_signals'),crossings=stations(r,ax,lambda t:t.get('highway')=='crossing'))
K=dict(source='© OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright',lane=LANE,main=pack(main,axis),opp=pack(opp,axis2),stops=stopsAt)
K['wire']=[int(axis.project(Point(xy(dict(lat=59.4288441,lon=24.7040792))))),len(main['x'])-1];K['wireOpp']=[0,int(axis2.project(Point(xy(dict(lat=59.4285841,lon=24.7039864)))))]
trees=[];taken=prep(unary_union([asphalt.buffer(.7),solid.buffer(1.2)]))
for e in N.values():
    if e.get('tags',{}).get('natural')=='tree':
        p=Point(xy(e))
        if PC.contains(p) and not taken.contains(p):trees.append([round(p.x,1),round(p.y,1)])
# ---- pinnad ruutude kaupa
CELL=400.
def rings(g,tol=.1):
    out=[]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<.4:continue
        p=p.simplify(tol)
        if p.is_empty or p.geom_type!='Polygon':continue
        out.append([[round(v,2) for q in list(ring.coords)[:-1] for v in q] for ring in [p.exterior,*[h for h in p.interiors if Polygon(h).area>.3]]])
    return out
asphalt=asphalt.simplify(.1).buffer(0);walk=walk.simplify(.15).buffer(0).difference(asphalt);land=both.buffer(330);cells=[]
x0,y0,x1,y1=land.bounds
for i in range(math.floor(x0/CELL),math.ceil(x1/CELL)):
    for j in range(math.floor(y0/CELL),math.ceil(y1/CELL)):
        b=box(i*CELL,j*CELL,(i+1)*CELL,(j+1)*CELL)
        if not land.intersects(b):continue
        a=asphalt.intersection(b);w=water.intersection(b).difference(asphalt)
        cells.append(dict(i=i,j=j,asphalt=rings(a,.0),walk=rings(walk.intersection(b),.0),grass=rings(b.difference(asphalt).difference(w),.0),water=rings(w,.3)))
C=dict(cell=CELL,cells=cells,kerbs=rings(asphalt,.0),houses=houses,distant=distant,trees=trees,omad=len(trees))
C['rails']=[[k,[round(v,2) for p in g.intersection(corridor.buffer(60)).simplify(.05).coords for v in p]] for k,g,br in rails if not br and g.intersection(corridor.buffer(60)).geom_type=='LineString' and not g.intersection(corridor.buffer(60)).is_empty]
C['bridges']=[[round(v,2) for p in g.coords for v in p] for k,g,br in rails if br]
json.dump(K,open(os.path.join(ROOT,'public','kaart.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));json.dump(C,open(os.path.join(ROOT,'public','linn.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('peatused',stopsAt);print('liin',K['wire'],K['wireOpp'],'tänavad',K['main']['names'],'piirangud',K['main']['limit'])
print('foorid',len(K['main']['signals']),'majad',len(houses),'kauged',len(distant),'puud',len(trees),'ruute',len(cells),'rööpaid',[(k,round(g.length),b) for k,g,b in rails])
for k,g,b in rails:
    q=g.intersection(axis)
    if not q.is_empty:print('ristub rööpaga',k,b,[round(axis.project(p)) for p in (q.geoms if hasattr(q,'geoms') else [q])])
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f,ax=plt.subplots(figsize=(30,24))
for c in cells:
    for k,col in(('walk','#ccc'),('asphalt','#555'),('water','#8bd')):
        for p in c[k]:
            ax.fill(p[0][::2],p[0][1::2],col)
            for h in p[1:]:ax.fill(h[::2],h[1::2],'#cfe3c0')
for h in houses:ax.fill(h['p'][::2],h['p'][1::2],'#b86')
for r,col in((main,'y'),(opp,'c')):ax.plot(r['x'],r['y'],col,lw=1)
for n,s in stopsAt:i=int(s);ax.text(main['x'][i],main['y'][i],n,color='red',size=13)
ax.set_aspect('equal');f.tight_layout();f.savefig(os.path.join(ROOT,'andmed','kaart.png'),dpi=60)
ax.set_xlim(250,2150);ax.set_ylim(-350,500);f.savefig(os.path.join(ROOT,'andmed','kesklinn.png'),dpi=60)
