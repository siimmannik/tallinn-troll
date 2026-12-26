# Kontaktliini lõigud iga sõidu jaoks OpenStreetMapi märke trolley_wire=yes järgi: python tools/juhtmed.py (pärast kaart.py)
import json,math,os
import numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import LineString,Point
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=lambda n:json.load(open(os.path.join(ROOT,'andmed',n),encoding='utf8'))['elements']
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
# Kohad, kus trolliliin bussi teelt ära pöörab: juhe läheb seal koos trollitänavaga veel natuke edasi.
def strands(K):
    P=lambda p:np.stack([p['x'],p['y']],1);way=np.concatenate([P(p) for p in K['paths'].values()]);bus=cKDTree(way);out=[];kept=[]
    for n in('','84','83','72'):
        T=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%n),encoding='utf8'))
        for k,rs in T['wire'].items():
            p=T['paths'][k];q=P(p);d=bus.query(q)[0];g=np.gradient(q,axis=0)
            for a,b in rs:
                far=(d>6)&(d<260);far[:max(0,int(a))]=0;far[int(b):]=0
                for w,h in kept:e,i=w.query(q);far&=~((e<4)&((h[np.minimum(i,len(h)-1)]*g).sum(1)>0))
                c=np.nonzero(np.diff(np.concatenate([[0],far.astype(int),[0]])))[0]
                for u,v in zip(c[::2],c[1::2]):
                    if v-u<35:continue
                    u,v=max(int(a),u-14),min(int(b),v+14);kept.append((cKDTree(q[u:v]),g[u:v]));out.append({z:p[z][u:v] for z in('x','y','half','lanes','cross')});print('  haru',k,u,v)
    return out
for no,files,rel in(('',('osm85a.json','osm.json'),{'81v':18964844,'81t':18964845,'85v':18964843,'85t':18964842}),('84',('osm84a.json',),{'84v':18964849,'84t':18964848}),('83',('osm83a.json',),{'83v':18964846,'83t':18964847}),('72',('osm72a.json',),{'72v':11771578,'72t':11771579}),('24',('osm24a.json',),{'24v':9868714,'24t':9868716}),('5',('osm5a.json',),{'5v':8775402,'5t':1773627}),('2',('osm2a.json',),{'2v':1774479,'2t':1781098}),('16',('osm16a.json',),{'16v':8678522,'16t':2104364}),('36',('osm36a.json',),{'36v':8706967,'36t':3146201}),('63',('osm63a.json',),{'63v':11776227,'63t':11776228}),('11',('osm11a.json',),{'11v':8760690,'11t':2370455}),('73',('osm73a.json',),{'73v':11774336,'73t':11774337}),('40',('osm40a.json',),{'40v':3132010,'40t':11771633}),('34',('osm34a.json',),{'34v':3170404,'34t':11783378}),('10',('osm10a.json',),{'10v':2370154,'10t':8710855}),('42',('osm42a.json',),{'42v':5684451,'42t':3233027}),('44',('osm44a.json',),{'44v':3131902,'44t':8768508})):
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
        # Liinid 24, 5, 2 ja 36 on bussid: juhtmed on ainult taustaks (street.js joonistab need), sõiduks juhet ei ole.
        runs=[[0 if a<130 else int(a),end if b>end-95 else int(b)] for a,b in runs];K['wire'][k]=[r for r in runs if r[1]-r[0]>180];print(k,end,K['wire'][k])
    if no in('24','5','2','16','36','63','11','73','40','34','10','42','44'):K['scenery']=K['wire'];K['wire']={k:[] for k in rel};K['strands']=strands(K)
    json.dump(K,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
