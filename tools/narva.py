# Narva maantee 14-20: äärekivi oli kaardi radade järgi 1,2-1,6 m liiga paremal ja kõnnitee kadus majade ette. python tools/narva.py
# Ortofotolt on äärekivi liini 34v teljest 1,7-2 m paremal, mitte 3,25 m. Telg nihkub seal vasakule ja vabanenud riba saab kõnniteeks.
# Liinid 5, 34, 40, 63 ning trammide 1 ja 3 kõrval sõitvad autod. Teist korda käivitades ei juhtu midagi. Pärast tools/kaart.py uuesti.
import json,os,numpy as np
from shapely.geometry import Polygon,MultiPolygon,LineString,Point,box
from shapely.ops import unary_union
from shapely.prepared import prep
PUB=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public')
# Vana telg iga 10 m tagant ja nihe vasakule.
AXIS=[*zip([2511.0,2520.6,2530.16,2539.67,2549.17,2558.69,2568.23,2577.78,2587.34,2596.91,2606.48,2616.05,2625.63,2635.2,2644.77,2654.34,2663.91,2673.48,2683.05,2692.62,2702.19,2711.76,2721.34,2730.91,2740.44,2749.98],[479.42,482.22,485.16,488.24,491.37,494.43,497.45,500.41,503.32,506.22,509.12,512.02,514.92,517.82,520.72,523.62,526.52,529.42,532.32,535.22,538.12,541.01,543.88,546.8,549.83,552.8])]
ln=LineString(AXIS);S0=np.arange(0,ln.length,1.);d=np.interp(S0,[0,30,55,85,105,195,225],[0,0,1.55,1.55,1.25,1.25,0])
g=np.exp(-.5*(np.arange(-18,19)/6)**2);d=np.convolve(np.pad(d,18,mode='edge'),g/g.sum(),'valid')
A=np.array([ln.interpolate(s).coords[0] for s in S0]);t=np.gradient(A,axis=0);t/=np.hypot(*t.T)[:,None];right=np.stack([t[:,1],-t[:,0]],1);HALF=3.25
load=lambda f:json.load(open(os.path.join(PUB,f),encoding='utf8'))
def save(f,D):open(os.path.join(PUB,f),'w',encoding='utf8',newline='').write(json.dumps(D,separators=(',',':'),ensure_ascii=False))
def geom(polys):return unary_union([Polygon(np.array(p[0]).reshape(-1,2),[np.array(r).reshape(-1,2) for r in p[1:]]).buffer(0) for p in polys]) if polys else Polygon()
def rings(q):
    out=[]
    for p in getattr(q,'geoms',[q]):
        if p.geom_type=='Polygon' and p.area>.05:out.append([[round(v,2) for c in list(r.coords)[:-1] for v in c] for r in (p.exterior,*p.interiors)])
    return out
def near(q,area):
    """(Puudutatud hulknurgad, ülejäänud) - ülejäänud jäävad täht-tähelt samaks."""
    P=prep(area);a=[p for p in q if P.intersects(Polygon(np.array(p[0]).reshape(-1,2)))];return a,[p for p in q if p not in a]
def path(r):
    P=np.stack([np.array(r['x'],float),np.array(r['y'],float)],1);D=np.hypot(P[:,None,0]-A[None,:,0],P[:,None,1]-A[None,:,1]);j=D.argmin(1);dist=D[np.arange(len(P)),j];mid=(j>60)&(j<190)&(dist<3)
    if not mid.any() or dist[mid].mean()>.7:return False
    on=(dist<1.2);new=P-right[j]*d[j][:,None]*on[:,None];r['x']=[round(float(v),2) for v in new[:,0]];r['y']=[round(float(v),2) for v in new[:,1]];return True
for no in('5','34','40','63','T1','T3'):
    K=load('kaart%s.json'%no);moved=[k for k,r in K['paths'].items() if k[-1] in 'vtab' and path(r)]
    if not moved:print(no,'juba tehtud');continue
    L=load('linn%s.json'%no);old=geom(near(L['kerbs'],ln.buffer(20))[0]);O=prep(old)
    # Riba uue ja vana äärekivi vahel; hoovi- ja tänavasuul, kus asfalt läheb edasi, seda ei ole.
    q=lambda i,o:A[i]+right[i]*o
    strip=unary_union([Polygon([q(i,HALF-d[i]),q(i+1,HALF-d[i+1]),q(i+1,HALF+.75),q(i,HALF+.75)]).buffer(.01) for i in range(len(A)-1) if d[i]>.03 and not O.contains(Point(q(i,HALF+.8)))]);zone=strip.buffer(3)
    new=old.difference(strip);solid=unary_union([Polygon(np.array(h['p']).reshape(-1,2)).buffer(0) for h in L['houses'] if LineString(A).distance(Point(h['p'][:2]))<150])
    # Kõnnitee nurgad ümaraks.
    new=unary_union([new,new.buffer(1).buffer(-1).intersection(zone)]).intersection(old);gone=old.difference(new)
    a,b=near(L['kerbs'],ln.buffer(20));L['kerbs']=b+rings(new)
    C=L['cell']
    for c in L['cells']:
        B=box(c['i']*C,c['j']*C,(c['i']+1)*C,(c['j']+1)*C)
        if not B.intersects(gone):continue
        for key,f in(('asphalt',lambda g:g.difference(gone)),('walk',lambda g:g.union(gone.intersection(B)).difference(solid)),('grass',lambda g:g.difference(gone))):
            a,b=near(c[key],gone.buffer(.05));c[key]=b+rings(f(geom(a)))
    save('kaart%s.json'%no,K);save('linn%s.json'%no,L);print(no,moved,'kõnniteeks',round(gone.area,1),'m2')
