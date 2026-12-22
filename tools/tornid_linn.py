# Uue linna lisamine valmis kõrghoonete pakile: python tools/tornid_linn.py 24 (pärast majad.py 24, enne build.js)
# Pildid ja tornid.bin ei muutu; tornid.json saab iga maja juurde linna oma lehed ja nimekirja OSM-i majadest, mida mitte joonistada.
import json,os,sys,gzip,numpy as np
from shapely.geometry import MultiPoint,Polygon,Point
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(ROOT,'public');sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import TORNID
f=os.path.join(PUB,'tornid','tornid.json');I=json.load(open(f));n=I['count'];b=np.frombuffer(gzip.decompress(open(os.path.join(PUB,'tornid','tornid.bin'),'rb').read()),'u1').reshape(5,2,n).astype(int)
V=np.cumsum(b[:,0]+b[:,1]*256,1)%65536;V=V[:2].T*I['step']+I['origin'][:2];at=0;hull=[]
for h in I['houses']:l=sum(h['runs'][1::2]);hull.append((MultiPoint(V[at:at+l]).convex_hull,l));at+=l
for no in sys.argv[1:]:
    M=json.load(open(os.path.join(PUB,'majad'+no,'majad.json')));C=json.load(open(os.path.join(PUB,'linn%s.json'%no),encoding='utf8'));raw=gzip.decompress(open(os.path.join(PUB,'majad'+no,'majad.bin'),'rb').read());at=0;T=[];S=[]
    for i,c in enumerate(M['counts']):T.append((np.frombuffer(raw,'<u2',c*3,at).reshape(-1,3,3)*M['step']+M['origin']).mean(1));S+=[i]*(c//3);at+=c*10
    T=np.concatenate(T);S=np.array(S);box=[]
    for key,A in(('fill',C['houses']),('far',C['distant'])):
        for i in M[key]:box.append((key,i,Polygon(np.array(A[i]['p'] if key=='fill' else A[i][:-1]).reshape(-1,2)).buffer(0)))
    box=[q for q in box if q[2].intersects(TORNID.buffer(80))];drop=dict(fill=set(),far=set());both=0
    for h,(H,l) in zip(I['houses'],hull):
        x0,y0,x1,y1=H.bounds;k=np.nonzero((T[:,0]>x0)&(T[:,0]<x1)&(T[:,1]>y0)&(T[:,1]<y1)&(T[:,2]>4))[0];k=np.array([j for j in k if H.contains(Point(T[j,:2]))],int);s,c=np.unique(S[k],return_counts=True)
        h['own'][no]=[int(a) for a,v in zip(s,c) if v>=.04*c.sum()] if c.sum()>.3*l/3/3 else [];both+=bool(h['own'][no])
        for key,i,q in box:
            if q.intersection(H).area>.4*q.area:drop[key].add(i)
    I['drop'][no]={k:sorted(v) for k,v in drop.items()};print(no,'maju',len(hull),'oma lehega',both,'OSM-ist ära',{k:len(v) for k,v in drop.items()})
json.dump(I,open(f,'w',newline=''),separators=(',',':'))
