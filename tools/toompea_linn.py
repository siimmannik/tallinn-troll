# Uue linna lisamine valmis Toompea pildile: python tools/toompea_linn.py 24 (pärast majad.py 24, enne build.js)
# Pakk ise (public/toompea/*.webp ja toompea.bin) ei muutu, toompea.json saab ainult nimekirja, mida selle linna OSM-i majadest mitte joonistada.
import json,os,sys,gzip,numpy as np
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(ROOT,'public');sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import TOOMPEA
HILL=Polygon([(925,215),(985,190),(1190,205),(1215,360),(1290,540),(1290,640),(1130,640),(1020,560),(925,430)]) # sama mis tools/toompea.py
f=os.path.join(PUB,'toompea','toompea.json');I=json.load(open(f));b=np.frombuffer(gzip.decompress(open(os.path.join(PUB,'toompea','toompea.bin'),'rb').read()),'u1');at=0;tri=[]
for kind,n,l in I['parts']:
    v=np.cumsum(b[at:at+n*10].reshape(5,2,n).astype(int)*np.array([1,256])[None,:,None],axis=2).sum(1)%65536;at+=n*10
    e=(b[at:at+l*4].reshape(4,l).astype(np.int64)*(256**np.arange(4))[:,None]).sum(0);at+=l*4;ix=np.cumsum((e>>1)^-(e&1))
    if kind!='kalju':tri.append(np.stack([I['origin'][0]+v[0]*I['step'],I['origin'][1]+v[1]*I['step']],1)[ix].reshape(-1,3,2))
T=np.concatenate(tri);A=np.abs(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]))/2;flat=[Polygon(t).buffer(.05) for t in T[A>.05]];S=STRtree(flat)
for no in sys.argv[1:]:
    C=json.load(open(os.path.join(PUB,'linn%s.json'%(no if no!='81' else '')),encoding='utf8'));M=json.load(open(os.path.join(PUB,'majad','liin%s.json'%no)));out=dict(fill=[],far=[]);twice=[];left=0
    for key,L in(('fill',C['houses']),('far',C['distant'])):
        drawn=set(M[key])
        for i,h in enumerate(L):
            q=Polygon(np.array(h['p'] if key=='fill' else h[:-1]).reshape(-1,2)).buffer(0)
            if q.is_empty or not q.intersects(TOOMPEA.buffer(60)):continue
            part=unary_union([flat[j] for j in S.query(q)]).intersection(q).area/q.area
            if i not in drawn:twice+=[(key,i,round(q.centroid.x),round(q.centroid.y),round(part,2))] if part>.3 else []
            elif HILL.contains(q.representative_point()) or part>.3:out[key].append(i)
            else:left+=1
    I['drop'][no]=out;print(no,'OSM-ist ära',len(out['fill']),len(out['far']),'jääb',left,'kaks korda pildil',twice)
json.dump(I,open(f,'w',newline=''),separators=(',',':'))
