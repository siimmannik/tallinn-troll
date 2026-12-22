# Kõrvaltänavad ulatuvad järgmise ristmikuni: python tools/jatkud.py [81|84|83|72|24 …] (pärast kaart.py-d, enne tanavad.py-d)
# kaart.py teeb asfaldi kuni 165 m kaugusele liinist ja lõikab tänava seal läbi, tihti keset kvartalit. Siin saab pooleli
# jäänud lõik samasse faili public/linn{N}.json juurde sõidutee, äärekivi ja kõnnitee. Käivita värske kaart.py tulemuse peal üks kord.
import collections,json,math,os,sys
import numpy as np
from shapely.geometry import LineString,Point,Polygon,box
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE=dict(primary=7,secondary=7,tertiary=7,residential=6.2,unclassified=6.5,living_street=5)
HILL=json.load(open(os.path.join(ROOT,'public','lossiplats','lossiplats.json'),encoding='utf8'))
ring=lambda r:list(zip(r[::2],r[1::2]))
poly=lambda p:Polygon(ring(p[0]),[ring(h) for h in p[1:]]).buffer(0)
def rings(g,tol=.0):
    out=[]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<.4:continue
        p=p.simplify(tol)
        if p.is_empty or p.geom_type!='Polygon':continue
        out.append([[round(v,2) for q in list(r.coords)[:-1] for v in q] for r in [p.exterior,*[h for h in p.interiors if Polygon(h).area>.3]]])
    return out
for NO in sys.argv[1:] or ('81','84','83','72','24'):
    LAST='' if NO=='81' else NO;BASE=('osm_kesk.json','osm85b.json','osm85a.json','osm2.json','osm.json') if NO=='81' else ('osm%sb.json'%NO,'osm%sa.json'%NO)
    F=os.path.join(ROOT,'public','linn%s.json'%LAST);C=json.load(open(F,encoding='utf8'));S=C['cell'];xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
    W={};bays={}
    for f in BASE:
        for e in json.load(open(os.path.join(ROOT,'andmed',f),encoding='utf8'))['elements']:
            if e['type']=='way' and e.get('geometry') and e.get('tags',{}).get('highway') in {*SIZE,'service'}:W[e['id']]=e
            elif e['type']=='way' and len(e.get('geometry') or ())>3 and e.get('tags',{}).get('amenity')=='parking' and e['tags'].get('parking') in('street_side','lane') and (e['tags'].get('layer') or '0')=='0':bays[e['id']]=e
    old=unary_union([poly(p) for p in C['kerbs']]);inside=prep(old.buffer(.2));cells={(c['i'],c['j']):c for c in C['cells']}
    homes=[Polygon(ring(h['p'])).buffer(0) for h in C['houses']]+[Polygon(ring(h[:-1])).buffer(0) for h in C['distant']];T=STRtree(homes)
    use=collections.Counter()
    for e in W.values():
        g=[xy(p) for p in e['geometry']]
        if e['tags']['highway']=='service':continue
        for p in g:use[p]+=1
        use[g[0]]+=1;use[g[-1]]+=1
    road=[];side=[];names=collections.Counter()
    for e in W.values():
        t=e['tags']
        if t['highway']=='service' or t.get('tunnel') or t.get('bridge') or t.get('area')=='yes' or (t.get('layer') or '0')!='0' or e['id'] in HILL['known'] and NO!='72':continue
        g=[xy(p) for p in e['geometry']];n=(t.get('lanes') or '').split(';')[0];wide=float(n)*3.2 if n.replace('.','').isdigit() and float(n) else SIZE[t['highway']]
        cut=[0]+[i for i in range(1,len(g)-1) if use[g[i]]>1]+[len(g)-1]
        for a,b in zip(cut,cut[1:]):
            L=LineString(g[a:b+1])
            if L.length<12 or L.length>420:continue
            on=[inside.contains(L.interpolate(d)) for d in np.arange(0,L.length+.01,2)]
            # Üks ots on mängus olemas, teine puudu. Mõlemast otsast algav lõik saab keskelt kokku.
            if not (on[0] or on[-1]) or sum(on)*2<8 or on.count(False)*2<5:continue
            if any((math.floor(x/S),math.floor(y/S)) not in cells for x,y in g[a:b+1]):continue
            body=L.buffer(wide/2,quad_segs=5)
            if sum(homes[i].intersection(body).area for i in T.query(body))>6:continue
            road.append(body);names[t.get('name','')]+=round(on.count(False)*2)
            if (t.get('sidewalk') or t.get('sidewalk:both') or 'no') not in('no','none') or 'centre' in C:side.append(L.buffer(wide/2+2.4,quad_segs=3))
    # Tänavaäärne parkimistasku on sõidutee osa ja kõnnitee käib selle tagant. Liini enda tee äär jääb nagu on.
    K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%LAST),encoding='utf8'));route=unary_union([LineString(list(zip(p['x'][a:a+41],p['y'][a:a+41]))).buffer(max(p['half'][a:a+41])+3.6) for p in K['paths'].values() for a in range(0,len(p['x'])-1,40)])
    hill=unary_union([poly(p) for g in HILL['road'].values() for p in g]).buffer(6) if NO!='72' else Polygon();base=unary_union([old,*road]);hard=prep(base.buffer(1.5));pockets=0
    for e in bays.values():
        P=Polygon([xy(p) for p in e['geometry']]).buffer(0)
        if P.geom_type!='Polygon' or not 9<P.area<1500 or not hard.intersects(P) or P.intersects(hill):continue
        if any((math.floor(x/S),math.floor(y/S)) not in cells for x,y in P.exterior.coords):continue
        P=P.difference(route).buffer(-.4).buffer(.4)
        if P.area<9 or P.difference(base).area<3 or P.distance(base)>1.5:continue
        pockets+=1;road.append(P);side.append(P.buffer(2.2,quad_segs=2).difference(route))
    if not road:print(NO,'midagi pole pikendada');continue
    add=unary_union(road);near=add.buffer(6);both=old.union(add);new=old.union(add).union(both.buffer(4,quad_segs=5).buffer(-4,quad_segs=5).intersection(near)).simplify(.12).buffer(0)
    # Vana ala jääb täpselt endiseks: silutakse ainult uue lõigu ümbert.
    new=old.union(new.intersection(near));near=near.buffer(4)
    solid=unary_union([homes[i] for i in T.query(near)]);new=old.union(new.difference(solid.buffer(.3)))
    footway=unary_union(side).simplify(.2).difference(solid) if side else Polygon();touched=0
    for (i,j),c in cells.items():
        b=box(i*S,j*S,i*S+S,j*S+S)
        if not b.intersects(near):continue
        touched+=1;w=unary_union([poly(p) for p in c['water']]) if c['water'] else Polygon();a=new.intersection(b)
        c['asphalt']=rings(a);c['walk']=rings(unary_union([poly(p) for p in c['walk']]+[footway.intersection(b)]).difference(new.buffer(.02)).difference(w));c['grass']=rings(b.difference(a).difference(w))
    C['kerbs']=rings(new);before=os.path.getsize(F);json.dump(C,open(F,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    print(NO,'lõike',len(road)-pockets,'taskuid',pockets,'meetreid',sum(names.values()),'ruute',touched,'KB',before//1024,'->',os.path.getsize(F)//1024,names.most_common(12))
