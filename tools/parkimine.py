# Tee ääres seisvad autod: python tools/parkimine.py [81|84|83|72|24] (pärast kaart.py-d ja tanavad.py-d)
# Kohad tulevad OpenStreetMapi parkimisaladest (amenity=parking: tänavaäärsed taskud ja maapealsed platsid)
# ja tänavate parking:left/right/both siltidest. Platsil seisavad autod ridades piki platsi pikemat külge. Tulemus lisatakse faili public/linn{N}.json võtmena "parked":
# [x*10, y*10, suund*100, mudel+4*värv, ...]. Sõiduteele ja majade sisse jäävad kohad jäetakse välja.
import json,math,os,random,sys
import numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import LineString,Point,Polygon,box
from shapely import affinity
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROAD={'primary','secondary','tertiary','residential','unclassified','living_street','service','primary_link','secondary_link','tertiary_link','busway'}
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
def slots(P,kind,rng,count=0):
    """Kohad ühe parkimisala sees: (x, y, suund piki ala, risti?)."""
    R=P.minimum_rotated_rectangle
    if R.geom_type!='Polygon':return []
    c=list(R.exterior.coords);e=[(math.hypot(c[i+1][0]-c[i][0],c[i+1][1]-c[i][1]),i) for i in range(2)];L,i=max(e);W=min(e)[0]
    if L<4.2:return []
    ux,uy=(c[i+1][0]-c[i][0])/L,(c[i+1][1]-c[i][1])/L;nx,ny=-uy,ux;ox,oy=(c[i][0]+c[(i+3)%4][0])/2,(c[i][1]+c[(i+3)%4][1])/2
    # Tegelik laius kohati: kõveral tänaval on ümbritsev ristkülik alast palju laiem.
    def cut(t):
        l=LineString([(ox+ux*t-nx*60,oy+uy*t-ny*60),(ox+ux*t+nx*60,oy+uy*t+ny*60)]).intersection(P)
        if l.is_empty:return None
        g=max(getattr(l,'geoms',[l]),key=lambda q:q.length)
        return (g.centroid.x,g.centroid.y,g.length) if g.length>.5 else None
    ws=[q[2] for q in (cut(t) for t in np.arange(1,L,1.5)) if q]
    if not ws:return []
    w=float(np.median(ws))
    # Laius üksi petab: kui kohti on vähem kui üks viie ja poole meetri kohta, seisavad autod piki teed (Hariduse tänav).
    if kind is None:kind='parallel' if w<3.7 or count and L/count>5.5 and w<4.6 else 'perpendicular' if w<7.2 else None
    if kind is None or w<1.7:return []
    step={'parallel':5.9,'diagonal':3.1,'perpendicular':2.62}[kind];n=int((L-.4)//step)
    if n<1:return []
    out=[];t0=(L-n*step)/2+step/2
    for k in range(n):
        t=t0+k*step;a,b,m=cut(t-1),cut(t+1),cut(t)
        if not m or m[2]<(1.7 if kind=='parallel' else 3.6):continue
        h=math.atan2(b[1]-a[1],b[0]-a[0]) if a and b else math.atan2(uy,ux)
        out.append((m[0],m[1],h,kind))
    return out
def rows(P):
    """Maapealne plats: read mõlemas pikas servas, laiemal platsil ka keskel seljad vastamisi."""
    R=P.minimum_rotated_rectangle
    if R.geom_type!='Polygon':return []
    c=list(R.exterior.coords);e=[(math.hypot(c[i+1][0]-c[i][0],c[i+1][1]-c[i][1]),i) for i in range(2)];L,i=max(e);W=min(e)[0]
    if L<5.5 or W<4.6:return []
    j=(i+1)%4 if e[0][1]!=i else 1;ux,uy=(c[i+1][0]-c[i][0])/L,(c[i+1][1]-c[i][1])/L;o=c[i];k=c[(i+2)%4];nx,ny=-uy,ux
    if (k[0]-o[0])*nx+(k[1]-o[1])*ny<0:nx,ny=-nx,-ny
    at=[(2.5,1)]
    if W>=15.5:at.append((W-2.5,-1))
    q=13.5
    while q+5<W-13.4:at+=[(q,-1),(q+5,1)];q+=16
    out=[];inner=P.buffer(.25)
    for off,face in at:
        n=int(L//2.62)
        for m in range(n):
            t=(L-n*2.62)/2+1.31+m*2.62;x,y=o[0]+ux*t+nx*off,o[1]+uy*t+ny*off;h=math.atan2(ny,nx)+(0 if face<0 else math.pi)
            if inner.contains(affinity.translate(affinity.rotate(box(-2.3,-.95,2.3,.95),h,use_radians=True,origin=(0,0)),x,y)):out.append((x,y,h,'row'))
    return out
for NO in sys.argv[1:] or ('81','84','83','72','24'):
    LAST='' if NO=='81' else NO;BASE=('osm_kesk.json','osm85b.json','osm85a.json','osm2.json','osm.json') if NO=='81' else ('osm%sb.json'%NO,'osm%sa.json'%NO)
    E={}
    for f in BASE:
        for e in json.load(open(os.path.join(ROOT,'andmed',f),encoding='utf8'))['elements']:
            if e['type']=='way' and e.get('geometry') and e.get('tags'):E.setdefault(e['id'],e)
    F=os.path.join(ROOT,'public','linn%s.json'%LAST);C=json.load(open(F,encoding='utf8'));K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%LAST),encoding='utf8'));S=json.load(open(os.path.join(ROOT,'public','tanavad%s.json'%LAST),encoding='utf8'))
    # Liini sõidutee mõlemas suunas ja kõrvaltänavad, millel mängus sõita saab.
    px=np.concatenate([np.array([p['x'],p['y']]).T for p in K['paths'].values()]);ph=np.concatenate([np.array(p['half']) for p in K['paths'].values()]);route=cKDTree(px)
    side=[(LineString(list(zip(w[5][::2],w[5][1::2]))),w[4]) for w in S['ways']];sides=STRtree([l for l,_ in side])
    roads=[(LineString([xy(p) for p in e['geometry']]),e) for e in E.values() if e['tags'].get('highway') in ROAD and len(e['geometry'])>1];rt=STRtree([l for l,_ in roads])
    houses=[Polygon(list(zip(h['p'][::2],h['p'][1::2]))).buffer(0) for h in C['houses']];ht=STRtree(houses)
    cells={(c['i'],c['j']) for c in C['cells']};S0=C['cell']
    def car(x,y,h,l):return affinity.translate(affinity.rotate(box(-l/2,-.9,l/2,.9),h,use_radians=True,origin=(0,0)),x,y)
    def free(x,y,h,l,reach=170):
        if (math.floor(x/S0),math.floor(y/S0)) not in cells:return False
        B=car(x,y,h,l)
        # Ainult see, mis liinilt või sõidetavalt kõrvaltänavalt näha on.
        if route.query((x,y))[0]>reach and not any(side[i][0].distance(B)<45 for i in sides.query(B.buffer(45))):return False
        # Liini enda sõidutee jääb vabaks, ja selle ääres ka kõnnitee: seal on mängus peatused,
        # ootekojad ja jalakäijad.
        for q in B.exterior.coords[:4]+[(x,y)]:
            d,i=route.query(q)
            if d<ph[i]+3.8:return False
        for i in sides.query(B.buffer(8)):
            l,w=side[i]
            if l.distance(B)<max(1.75,w/2-2.2):return False
        return not any(houses[i].intersects(B) for i in ht.query(B))
    # Laagna tee paekiviseinte kohal algab plats kaugemal kui seina serv.
    edge=cKDTree(np.concatenate([np.stack([K['paths'][k]['x'],K['paths'][k]['y']],1)[a-12:b+13] for k,a,b in(('42t',14300,14396),('42v',3400,3516))])) if NO=='42' else None
    def ahead(x,y,h):
        """Piki tänavat seisev auto vaatab sõidusuunas: paremal pool teed tee suunas."""
        i=rt.nearest(Point(x,y));l,e=roads[i];s=l.project(Point(x,y));a,b=l.interpolate(max(0,s-1)),l.interpolate(min(l.length,s+1));d=math.atan2(b.y-a.y,b.x-a.x)
        right=(b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x)<0
        if e['tags'].get('oneway')=='-1':d+=math.pi
        elif e['tags'].get('oneway')!='yes' and not right:d+=math.pi
        return d if math.cos(d-h)>0 else d,math.atan2(y-a.y,x-a.x)
    found=[]
    for e in E.values():
        t=e['tags'];rng=random.Random(e['id'])
        if t.get('amenity')=='parking' and t.get('parking') in('street_side','lane','surface',None) and t.get('access')!='no' and not t.get('building') and t.get('layer','0') in('0','') :
            g=[xy(p) for p in e['geometry']]
            if len(g)<4 or g[0]!=g[-1]:continue
            P=Polygon(g).buffer(0)
            if P.geom_type!='Polygon' or P.area<9:continue
            if t.get('parking') in('street_side','lane'):
                for x,y,h,kind in slots(P,t.get('orientation') if t.get('orientation') in('parallel','diagonal','perpendicular') else None,rng,int(t['capacity']) if t.get('capacity','').isdigit() else 0):
                    # Piki seisev auto on laial ribal äärekivi, mitte tee pool.
                    if kind=='parallel' and P.area/P.minimum_rotated_rectangle.length*2>3.7:
                        l=roads[rt.nearest(Point(x,y))][0];q=l.interpolate(l.project(Point(x,y)));nx,ny=-math.sin(h),math.cos(h);k=1 if (x-q.x)*nx+(y-q.y)*ny>0 else -1
                        side_=LineString([(x,y),(x+nx*k*6,y+ny*k*6)]).intersection(P).length;x+=nx*k*max(0,side_-1.15);y+=ny*k*max(0,side_-1.15)
                    found.append((x,y,h,kind,rng,.82))
            elif P.area<9000:
                for x,y,h,kind in rows(P):found.append((x,y,h,kind,rng,.62))
        elif t.get('highway') in ROAD and len(e['geometry'])>1:
            l=LineString([xy(p) for p in e['geometry']])
            if l.length<14:continue
            n=float(t['lanes']) if t.get('lanes','').replace('.','').isdigit() else 0;half=(n*3.2 if n else {'residential':6.2,'living_street':5,'service':4.6}.get(t['highway'],7))/2
            for sgn,key in((1,'right'),(-1,'left')):
                v=t.get('parking:'+key) or t.get('parking:both');o=t.get('parking:%s:orientation'%key) or t.get('parking:both:orientation') or 'parallel'
                if v not in('lane','street_side','on_kerb','half_on_kerb','yes') or o not in('parallel','diagonal','perpendicular'):continue
                deep=1.0 if o=='parallel' else 2.4;off=half+{'lane':-deep,'yes':-deep,'half_on_kerb':-.2,'street_side':deep,'on_kerb':deep}[v]
                step={'parallel':5.9,'diagonal':3.1,'perpendicular':2.62}[o]
                for s in np.arange(9,l.length-9,step):
                    a,b=l.interpolate(s-1),l.interpolate(s+1);d=math.atan2(b.y-a.y,b.x-a.x);m=l.interpolate(s)
                    found.append((m.x+math.sin(d)*off*sgn,m.y-math.cos(d)*off*sgn,d,o,rng,.6))
    out=[];taken=[];walk=[Polygon(np.array(p[0]).reshape(-1,2),[np.array(q).reshape(-1,2) for q in p[1:]]).buffer(0) for c in C['cells'] for p in c['walk']];wt=STRtree(walk);moved=0
    onwalk=lambda x,y,h,l:sum(walk[j].intersection(B).area for B in [car(x,y,h,l)] for j in wt.query(B))
    for x,y,h,kind,rng,fill in found:
        model=2 if kind=='parallel' and rng.random()<.1 else rng.randrange(2);l=(4.7,4.05,5.9)[model];colour=rng.randrange(11);keep=rng.random()<fill;nose=rng.random()<.75;skew=rng.uniform(-.035,.035);slip=rng.uniform(-.25,.25)
        d,out_=ahead(x,y,h) if kind!='row' else (0,0)
        if kind=='row':h=h if nose else h+math.pi
        elif kind=='parallel':
            h=h if math.cos(h-d)>0 else h+math.pi;x+=math.cos(h)*slip;y+=math.sin(h)*slip
        else:
            # Risti või kaldu: nina enamasti äärekivi poole, teest eemale.
            away=h+math.pi/2 if math.cos(h+math.pi/2-out_)>0 else h-math.pi/2
            if kind=='diagonal':away=away+(math.pi/4 if math.cos(h-d)>0 else -math.pi/4)*(1 if math.sin(away-h)>0 else -1)
            h=away if nose else away+math.pi
        h+=skew
        # Parkla auto ei ulatu ninaga kõnniteele: ta seisab kuni 1,8 m tagapool, kui seal on ruumi.
        if kind=='row' and onwalk(x,y,h,l)>.15:
            for k in range(1,13):
                m=.15*k;spot=next(((x+math.cos(h)*m*g,y+math.sin(h)*m*g) for g in(1,-1) if onwalk(x+math.cos(h)*m*g,y+math.sin(h)*m*g,h,l)<=.05 and free(x+math.cos(h)*m*g,y+math.sin(h)*m*g,h,l,90)),None)
                if spot:x,y=spot;moved+=1;break
        if not keep or not free(x,y,h,l,90 if kind=='row' else 170) or edge and edge.query((x,y))[0]<26:continue
        B=car(x,y,h,l+.3)
        if any(B.intersects(q) for q in taken[-400:] if abs(q.centroid.x-x)<8 and abs(q.centroid.y-y)<8):continue
        taken.append(B);out+=[round(x*10),round(y*10),round((h%(2*math.pi))*100),model+4*colour]
    # Väike-Õismäe bussiparklas puhkavad bussid seal, kus nad ortofotol seisavad: keskkoht ja nina suund.
    if NO in('16','36','10','42'):C['resting']=[[-4800.1,-2331.3,-.32],[-4802.1,-2334.7,-.32],[-4803.8,-2338,-.32],[-4805.6,-2341.4,-.32],[-4806.4,-2345,-.32],[-4808.1,-2348.4,-.32],[-4808.9,-2309.4,-1.25],[-4804,-2310.6,-1.12],[-4823,-2322,-.3]]
    C['parked']=out;json.dump(C,open(F,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    print(NO,'kõnniteelt eest',moved,'kohti',len(found),'autosid',len(out)//4)
