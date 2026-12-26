# Eraldussaared, mida kaart ei tea: python tools/saared.py. Liivalaia tänaval seisid reklaamtulbad keset viirutatud asfalti;
# ortofoto järgi on seal kahe suuna vahel sillutatud ja äärekiviga saar. Samuti ooteplatvormid, mis kaardil on parkla asfaldi sees:
# seal seisid ootajad ja ootekoda sõiduteega ühel tasapinnal. Kõik läheb iga linna maapinda, kus see tänav on.
# Teist korda käivitades ei juhtu midagi. Pärast tools/kaart.py uuesti.
import json,os,numpy as np
from shapely.geometry import Point,Polygon,box
from shapely.ops import unary_union
from shapely.prepared import prep
PUB=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public')
# Kaart, meie suund, vastassuund, algus ja lõpp meetrites meie suunal; vahele jääb ülekäigukoht.
ISLANDS=[('2','2v','2t',2801,2883),('2','2v','2t',2888.5,3005)]
# Peatused, mille platvorm on ortofotol olemas (umbes 3 m äärekivist), kuid kaardil parkla osa.
HALTS,WIDE=('Szolnok','Liivaku','Joostimägi'),3.4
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
def left(p):
    """Sõidutee vasak serv."""
    P=np.stack([np.array(p['x'],float),np.array(p['y'],float)],1);t=np.gradient(P,axis=0);t/=np.hypot(*t.T)[:,None];n=np.stack([-t[:,1],t[:,0]],1);return P+n*np.array(p['half'],float)[:len(P),None],n
def island(no,a,b,s,e):
    K=load('kaart%s.json'%no)['paths'];(A,n),(B,_)=left(K[a]),left(K[b]);near_,far=[],[]
    for t in np.arange(s,e+.1,2):
        i=int(round(t));d=B-A[i];along=np.abs(d@np.array([n[i][1],-n[i][0]]));k=int(np.where(np.hypot(*d.T)<30,along,1e9).argmin());gap=float(d[k]@n[i])
        # Laiemas kohas on meie poolel veel viirutatud riba.
        o=min(.8,max(.12,gap-5.2));near_.append(A[i]+n[i]*o);far.append(A[i]+n[i]*(gap-.12))
    return Polygon(near_+far[::-1]).buffer(0).buffer(-.9).buffer(.9).simplify(.03)
def halts():
    out=[]
    for f in sorted(os.listdir(PUB)):
        if not(f.startswith('kaart') and f.endswith('.json')):continue
        K=load(f)
        for k,stops in K['stops'].items():
            for name,s,*_ in stops:
                if name not in HALTS or k not in K['paths']:continue
                p=K['paths'][k];q={c:np.array(p[c],float) for c in('x','y','half')};a,b=max(0,int(s)-20),min(len(q['x'])-1,int(s)+6);P=np.stack([q['x'],q['y']],1);t=np.gradient(P,axis=0);t/=np.hypot(*t.T)[:,None];r=np.stack([t[:,1],-t[:,0]],1)[a:b+1];h=q['half'][a:b+1,None]
                out.append(Polygon(np.concatenate([P[a:b+1]+r*h,(P[a:b+1]+r*(h+WIDE))[::-1]])).buffer(0).buffer(-.6).buffer(.6).simplify(.03))
    return unary_union(out)
gone=unary_union([island(*i) for i in ISLANDS]);plat=halts();print('saar',round(gone.area),'m2, platvormid',round(plat.area),'m2');gone=unary_union([gone,plat])
for f in sorted(os.listdir(PUB)):
    if not(f.startswith('linn') and f.endswith('.json')):continue
    L=load(f)
    if 'cells' not in L:continue
    C=L['cell'];hit=0
    for c in L['cells']:
        B=box(c['i']*C,c['j']*C,(c['i']+1)*C,(c['j']+1)*C);g=gone.intersection(B)
        if g.is_empty:continue
        a,b=near(c['asphalt'],g);old=geom(a);take=g.intersection(old)
        if take.area<1:continue
        hit+=take.area;c['asphalt']=b+rings(old.difference(g));a,b=near(c['walk'],g.buffer(.05));c['walk']=b+rings(geom(a).union(take))
    if hit<5:continue
    a,b=near(L['kerbs'],gone);L['kerbs']=b+rings(geom(a).difference(gone))
    # Platvormile ei pargita.
    c=L.get('parked') or [];stay=[i for i in range(0,len(c),4) if plat.distance(Point(c[i]/10,c[i+1]/10))>1]
    if len(stay)*4<len(c):print(f,'autosid platvormilt ära',len(c)//4-len(stay));L['parked']=[v for i in stay for v in c[i:i+4]]
    save(f,L);print(f,round(hit),'m2 kõnniteeks')
