# Tänavalambid trammitee ääres: python tools/lambid.py estonia-latest.osm.pbf T3 (pärast kaart.py-d ja roopad.py-d)
# Sõiduteede lambid paneb mäng ise iga 32 m järel; siit tulevad need, mis valgustavad rööpaid seal, kus sõiduteed kõrval pole:
# OpenStreetMapi lambipostid ja valgustatuks märgitud (lit=yes) teed, mille poste keegi veel kaardile pole pannud.
import json,os,sys
import numpy as np,osmium
from scipy.spatial import cKDTree
from shapely.geometry import LineString
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));REACH=40;xy=lambda x:((x.lon-24.72)*56750,(x.lat-59.433)*111400)
P=[];L=[]
for o in osmium.FileProcessor(sys.argv[1],osmium.osm.NODE|osmium.osm.WAY).with_locations().with_filter(osmium.filter.KeyFilter('highway')):
    if o.is_node():
        if o.tags.get('highway')=='street_lamp':P.append(xy(o))
    elif o.tags.get('lit')=='yes' and o.tags['highway'] in('footway','cycleway','path','pedestrian','tertiary','residential') and o.tags.get('tunnel') is None:
        n=[xy(x) for x in o.nodes if x.location.valid()]
        if len(n)>1 and abs(n[0][0])<12000 and abs(n[0][1])<9000:L.append(LineString(n))
P=np.array(P)
for no in sys.argv[2:]:
    f=os.path.join(ROOT,'public','kaart%s.json'%no);K=json.load(open(f,encoding='utf8'));R=np.concatenate([np.stack([K['paths'][no+k][a] for a in 'xy'],1) for k in 'vt']);T=cKDTree(R)
    d,_=T.query(P);Q=P[(d<REACH)&(d>1.7)].tolist();known=len(Q)
    for l in L:
        if l.length<25 or T.query(l.interpolate(.5,normalized=True).coords[0])[0]>200:continue
        for s in np.arange(16,l.length-4,32):
            a,b=l.interpolate(s),l.interpolate(s+1);p=(a.x+(b.y-a.y)*1.9,a.y-(b.x-a.x)*1.9)
            if 1.9<T.query(p)[0]<16 and min(np.hypot(p[0]-x,p[1]-y) for x,y in [*Q,(1e9,0)])>26 and np.hypot(*(P-p).T).min()>26:Q.append(p)
    K['lamps']=np.round(np.array(Q)*10).astype(int).ravel().tolist();print(no,'lampe',known,'lisaks valgustatud teede ääres',len(Q)-known)
    json.dump(K,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
