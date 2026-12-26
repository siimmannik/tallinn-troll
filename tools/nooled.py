# Rajanooled sõiduteel (OpenStreetMapi turn:lanes): python tools/nooled.py [kaust osm*.json failidega …] (pärast rattarajad.py-d)
# Kirjutab faili public/rattad.json iga sõidu juurde võtme nool: [noole ots piki teed, rada äärekivist, suunad], suunad 1 otse + 2 paremale + 4 vasakule + 8 tagasi.
# Ainult seal, kus kaardil on sama palju radu kui mängus ja nende ees on foor või ristmik.
import glob,json,os,re,sys
import numpy as np
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROADS=('motorway','trunk','primary','secondary','tertiary','unclassified','residential','busway','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link')
CODE=dict(through=1,right=2,slight_right=2,sharp_right=2,left=4,slight_left=4,sharp_left=4,reverse=8)
W={}
for d in sys.argv[1:] or [os.path.join(ROOT,'andmed')]:
    for f in glob.glob(os.path.join(d,'osm*.json')):
        q=json.load(open(f,encoding='utf8'))
        for e in q['elements'] if isinstance(q,dict) else ():
            if e['type']=='way' and e.get('geometry') and e.get('tags',{}).get('highway') in ROADS:W[e['id']]=e
road=list(W.values());P=[];H=[];I=[]
for i,w in enumerate(road):
    a=np.array([((p['lon']-24.72)*56750,(p['lat']-59.433)*111400) for p in w['geometry']])
    for u,v in zip(a,a[1:]):
        d=np.hypot(*(v-u))
        if d<.01:continue
        n=max(1,int(d/3));P.append(u+(v-u)*((np.arange(n)+.5)/n)[:,None]);H.append(np.tile((v-u)/d,(n,1)));I+=[i]*n
P=np.concatenate(P);H=np.concatenate(H);T=cKDTree(P);print('teid',len(road))
def lanes(p):
    # Iga meetri kohta rajad paremalt vasakule koodidena, kui neid on sama palju kui mängus.
    x,y=np.array(p['x'],float),np.array(p['y'],float);ux,uy=np.gradient(x),np.gradient(y);l=np.hypot(ux,uy);ux/=l;uy/=l;out=[]
    for s,near in enumerate(T.query_ball_point(np.stack([x,y],1),9)):
        best=None
        for j in near:
            t=road[I[j]]['tags'];c=H[j][0]*ux[s]+H[j][1]*uy[s];one=t.get('oneway') in('yes','1') or t.get('junction')=='roundabout'
            if abs(c)<.9 or one and c<0:continue
            d=np.hypot(P[j][0]-x[s],P[j][1]-y[s])
            if best is None or d<best[0]:best=(d,t,c>0,one)
        v=None
        if best:
            _,t,fwd,one=best;q=(t.get('turn:lanes') if one else None) or t.get('turn:lanes:'+('forward' if fwd else 'backward'))
            if q:
                v=tuple(sum(CODE.get(m,0) for m in set(r.split(';'))) for r in q.split('|')[::-1])
                if len(v)!=p['lanes'][s] or not any(v):v=None
        out.append(v)
    return out
F=os.path.join(ROOT,'public','rattad.json');R=json.load(open(F,encoding='utf8'));total=0
for no in R:
    K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%no),encoding='utf8'))
    for k in R[no]:
        p=K['paths'][k];v=lanes(p);n=len(v);got=[];a=0
        while a<n:
            b=a
            while b<n and v[b]==v[a]:b+=1
            if v[a] and b-a>=14:
                line=[s for s in p['signals'] if b-12<=s<=b+30];junction=[s for s in range(max(a,b-8),min(n,b+26)) if p['cross'][s]]
                end=min(line,key=lambda s:abs(s-b))-1.5 if line else junction[0]-2 if junction else None
                if end:
                    now=[]
                    for d in(5,30,55):
                        s=end-d
                        if s-6<a or s>b+3 or any(-2<s-c<8 or -2<c-s<4 for c in p['crossings']):continue
                        # Foorijoone taga, ristmiku sees, nooli pole; kaks rida ei satu ka ligistikku.
                        if any(-2<s-z<38 for z in p['signals']) or any(p['cross'][int(q)] for q in(s-6,s-3,s)) or any(abs(g[0]-s)<16 for g in got):continue
                        # Rada, mis enne ristmikku alles laieneb või kitseneb, on seal veel mujal.
                        if len({p['lanes'][int(q)] for q in(s-6,s)})>1:continue
                        now+=[[round(s,1),i,c] for i,c in enumerate(v[a]) if c]
                    got+=now
            a=b
        R[no][k]['nool']=got;total+=len(got);print(k,len(got),end='  ')
print('\nnooli',total);json.dump(R,open(F,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
