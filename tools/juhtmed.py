# Kontaktliini lõigud iga sõidu jaoks OpenStreetMapi märke trolley_wire=yes järgi: python tools/juhtmed.py (pärast kaart.py)
import json,math,os
from shapely.geometry import LineString,Point
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=lambda n:json.load(open(os.path.join(ROOT,'andmed',n),encoding='utf8'))['elements']
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
for no,files,rel in(('',('osm85a.json','osm.json'),{'81v':18964844,'81t':18964845,'85v':18964843,'85t':18964842}),('84',('osm84a.json',),{'84v':18964849,'84t':18964848}),('83',('osm83a.json',),{'83v':18964846,'83t':18964847}),('72',('osm72a.json',),{'72v':11771578,'72t':11771579})):
    f=os.path.join(ROOT,'public','kaart%s.json'%no);K=json.load(open(f,encoding='utf8'));els={(e['type'],e['id']):e for n in files for e in A(n)};K['wire']={}
    for k,r in rel.items():
        p=K['paths'][k];line=LineString(list(zip(p['x'],p['y'])));end=len(p['x'])-1;got=[]
        for m in els[('relation',r)]['members']:
            w=els.get(('way',m['ref']))
            if m['type']!='way' or not w or w.get('tags',{}).get('trolley_wire')!='yes':continue
            q=[Point(xy(g)) for g in w['geometry']]
            if max(line.distance(a) for a in q)>14:continue
            a,b=sorted(line.project(q[i]) for i in(0,-1))
            # Sama koha lähedalt võib mööduda ka tagasi tulles: pikkus peab klappima.
            if abs((b-a)-LineString([(t.x,t.y) for t in q]).length)<25:got.append([a,b])
        got.sort();runs=[]
        for a,b in got:
            if runs and a-runs[-1][1]<90:runs[-1][1]=max(b,runs[-1][1])
            else:runs.append([a,b])
        runs=[[0 if a<130 else int(a),end if b>end-95 else int(b)] for a,b in runs];K['wire'][k]=[r for r in runs if r[1]-r[0]>180];print(k,end,K['wire'][k])
    json.dump(K,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
