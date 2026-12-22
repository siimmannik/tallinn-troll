# Rattateed liini ääres: python tools/rattateed.py [81|84|83|72|24] (pärast kaart.py-d)
# OpenStreetMapi highway=cycleway jooned, mis jooksevad liini kõrval. Tulemus lisatakse faili
# public/linn{N}.json võtmena "cycle": [[laius, x0, y0, x1, y1, ...], ...].
import json,os,sys
import numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import LineString
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
for NO in sys.argv[1:] or ('81','84','83','72','24'):
    LAST='' if NO=='81' else NO;BASE=('osm_kesk.json','osm85b.json','osm85a.json','osm2.json','osm.json') if NO=='81' else ('osm%sb.json'%NO,'osm%sa.json'%NO)
    E={}
    for f in BASE:
        for e in json.load(open(os.path.join(ROOT,'andmed',f),encoding='utf8'))['elements']:
            if e['type']=='way' and e.get('geometry') and e.get('tags'):E.setdefault(e['id'],e)
    F=os.path.join(ROOT,'public','linn%s.json'%LAST);C=json.load(open(F,encoding='utf8'));K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%LAST),encoding='utf8'))
    px=np.concatenate([np.array([p['x'],p['y']]).T for p in K['paths'].values()]);ph=np.concatenate([np.array(p['half']) for p in K['paths'].values()]);route=cKDTree(px)
    out=[];total=0
    for e in E.values():
        t=e['tags']
        if t.get('highway')!='cycleway' or t.get('tunnel') or t.get('bridge') or t.get('layer','0') not in('0',''):continue
        l=LineString([xy(p) for p in e['geometry']])
        if l.length<12:continue
        # Ainult see osa, mis on liini kõrval, aga mitte sõiduteel.
        keep=[];run=[]
        for d in np.arange(0,l.length+.01,2):
            p=l.interpolate(d);q,i=route.query((p.x,p.y))
            if ph[i]+1.2<q<45:run.append((p.x,p.y))
            else:
                if len(run)>5:keep.append(run)
                run=[]
        if len(run)>5:keep.append(run)
        w=t.get('width','').replace(',','.');w=min(3.0,max(1.6,float(w))) if w.replace('.','').isdigit() else 2.2
        if t.get('segregated')=='yes':w=min(w,2.0)
        for r in keep:
            s=LineString(r).simplify(.35);out.append([w]+[round(v,1) for c in s.coords for v in c]);total+=s.length
    C['cycle']=out;json.dump(C,open(F,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    print(NO,'rattateid',len(out),'kokku',int(total),'m')
