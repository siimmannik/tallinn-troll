# Tänavavõrk, mida mööda saab liinilt kõrvale sõita: python tools/tanavad.py (pärast kaart.py-d) → public/tanavad{N}.json
# Iga lõik käib ristmikust ristmikuni: [nimi, ühesuunaline, rajad, piirang, laius, [x,y,...]]. Ainult seal, kus mängus on asfalt.
import collections,json,math,os,sys
import numpy as np
from shapely.geometry import LineString,Point,Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE=dict(primary=7,secondary=7,tertiary=7,residential=6.2,unclassified=6.5,living_street=5,service=4.6,primary_link=4.5,secondary_link=4.5,tertiary_link=4.5,busway=3.6)
# Toompea tänavad (tools/lossiplats.py) on kõigil linnadel ühised, kes mäe lähedalt mööda sõidavad.
HILL=json.load(open(os.path.join(ROOT,'public','lossiplats','lossiplats.json'),encoding='utf8'))
for NO in sys.argv[1:] or ('81','84','83','72','24'):
    LAST='' if NO=='81' else NO;BASE=('osm_kesk.json','osm85b.json','osm85a.json','osm2.json','osm.json') if NO=='81' else ('osm%sb.json'%NO,'osm%sa.json'%NO)
    W={}
    for f in BASE:
        for e in json.load(open(os.path.join(ROOT,'andmed',f),encoding='utf8'))['elements']:
            if e['type']=='way' and e.get('geometry') and e.get('tags',{}).get('highway') in SIZE:W[e['id']]=e
    C=json.load(open(os.path.join(ROOT,'public','linn%s.json'%LAST),encoding='utf8'));xy=lambda p:(round((p['lon']-24.72)*56750,2),round((p['lat']-59.433)*111400,2))
    hill=[] if NO=='72' else HILL['ways'];solid=prep(unary_union([Polygon(list(zip(p[0][::2],p[0][1::2])),[list(zip(r[::2],r[1::2])) for r in p[1:]]).buffer(.15) for g in (HILL['road'].values() if hill else ()) for p in g]+[Polygon(list(zip(p[0][::2],p[0][1::2])),[list(zip(r[::2],r[1::2])) for r in p[1:]]).buffer(.15) for c in C['cells'] for p in c['asphalt']]))
    num=lambda v:int(float((v or '0').split(';')[0] or 0)) if (v or '0').replace('.','').replace(';','').isdigit() else 0
    lines=[];use=collections.Counter()
    for e in W.values():
        t=e['tags']
        if hill and e['id'] in HILL['known']:continue
        if t.get('tunnel') or t.get('bridge') or t.get('area')=='yes' or num(t.get('layer')) or t['highway']=='service' and (t.get('service') in('parking_aisle','drive-through') or t.get('access') in('private','no')):continue
        g=[xy(p) for p in e['geometry']];g=[p for i,p in enumerate(g) if not i or p!=g[i-1]]
        if len(g)<2:continue
        one=t.get('oneway') in('yes','-1') or t.get('junction')=='roundabout'
        if t.get('oneway')=='-1':g=g[::-1]
        n=num(t.get('lanes'));lines.append((g,t.get('name',''),int(one),n or (1 if one else 2),num(t.get('maxspeed')) or (30 if t['highway'] in('residential','living_street','service') else 50),round(n*3.2 if n else SIZE[t['highway']],1),t['highway']))
        for p in g:use[p]+=1
        use[g[0]]+=1;use[g[-1]]+=1
    for w in hill:
        g=list(zip(w['xy'][::2],w['xy'][1::2]));lines.append((g,w['name'],w['one'],w['lanes'],w['limit'],w['wide'],'residential'))
        for p in g:use[p]+=1
        use[g[0]]+=1;use[g[-1]]+=1
    out=[];names=[]
    def keep(g,m):
        # Ainult see osa, mis on asfaldil.
        L=LineString(g)
        if L.length<3:return
        on=[solid.contains(L.interpolate(d)) for d in np.arange(0,L.length+.01,2)]
        if not any(on):return
        a=next(i for i,v in enumerate(on) if v);b=len(on)-1-next(i for i,v in enumerate(on[::-1]) if v)
        if sum(on[a:b+1])<.8*(b-a+1):return
        s0=0 if a==0 else a*2;s1=L.length if b>=len(on)-2 else b*2
        if s1-s0<3:return
        pts=[L.interpolate(s0)]+[Point(p) for p in g if s0<L.project(Point(p))<s1]+[L.interpolate(s1)]
        if m[0] not in names:names.append(m[0])
        out.append([names.index(m[0]),m[1],m[2],m[3],m[4],[round(v,2) for p in pts for v in (p.x,p.y)]])
    for g,*m in lines:
        if m[5]=='service' and not m[0] and LineString(g).length<25:continue
        cut=[0]+[i for i in range(1,len(g)-1) if use[g[i]]>1]+[len(g)-1]
        for a,b in zip(cut,cut[1:]):keep(g[a:b+1],m)
    json.dump(dict(names=names,ways=out),open(os.path.join(ROOT,'public','tanavad%s.json'%LAST),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    print(NO,'lõike',len(out),'nimesid',len(names),'km',round(sum(LineString(np.array(o[5]).reshape(-1,2)).length for o in out)/1000,1),os.path.getsize(os.path.join(ROOT,'public','tanavad%s.json'%LAST))//1024,'KB')
