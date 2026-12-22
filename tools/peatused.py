# Hoiab peatused ja sõidutee vabad: python tools/peatused.py [81|84|83|72|24] (viimasena, pärast majad.py ja puuliigid.py).
# - kaardil märgitud ootepaviljoni ei ehitata majana, mäng paneb oma ootekoja ise;
# - väike maja, mis on kitsama kõnnitee tõttu ootealal, nihkub tagasi;
# - puu ootealalt ja laiade alumiste okstega kuusk sõidutee äärest ära.
import gzip,json,math,os,sys
import numpy as np
from shapely.geometry import Polygon,LineString
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));NO=sys.argv[1] if len(sys.argv)>1 else '81';LAST='' if NO=='81' else NO
f=lambda *p:os.path.join(ROOT,'public',*p);load=lambda p:json.load(open(p,encoding='utf8'))
def save(p,d):json.dump(d,open(p,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
C=load(f('linn%s.json'%LAST));K=load(f('kaart%s.json'%LAST));
if not os.path.exists(f('majad'+LAST,'majad.json')):
    # Fotomudeleid veel ei ole: tühi pakk, kus kõik majad on kaardi järgi lihtsad kastid.
    import struct
    os.makedirs(f('majad'+LAST),exist_ok=True);save(f('majad'+LAST,'majad.json'),dict(origin=[0,0,0],step=.1,counts=[],at=[],span=400.,fill=list(range(len(C['houses']))),far=list(range(len(C['distant'])))))
    open(f('majad'+LAST,'majad.bin'),'wb').write(gzip.compress(b'',9,mtime=0));open(f('majad'+LAST,'korgus.bin'),'wb').write(gzip.compress(struct.pack('<I',0),9,mtime=0))
L=load(f('majad'+LAST,'majad.json'));raw=bytearray(gzip.decompress(open(f('majad'+LAST,'majad.bin'),'rb').read()))
ring=lambda h:Polygon(np.array(h['p']).reshape(-1,2)).buffer(0)
P={k:(np.array(p['x']),np.array(p['y']),np.array(p['half'])) for k,p in K['paths'].items()}
# Kaugus äärekivist, koht ja suund, mis viib teelt eemale.
def beside(k,q):
    x,y,h=P[k];d=np.hypot(x-q[0],y-q[1]);j=int(d.argmin());a=math.atan2(y[min(j+1,len(y)-1)]-y[max(0,j-1)],x[min(j+1,len(x)-1)]-x[max(0,j-1)]);off=(q[0]-x[j])*math.sin(a)-(q[1]-y[j])*math.cos(a)
    return off-h[j],j,(math.sin(a),-math.cos(a))
halt=lambda k,j:next((s[0] for s in K['stops'][k] if s[1]-16<j<s[1]+4),None)
# --- Kaardil märgitud ootepaviljonid.
shelters=[]
for n in os.listdir(os.path.join(ROOT,'andmed')):
    if n.startswith('osm') and n.endswith('.json'):
        for e in load(os.path.join(ROOT,'andmed',n))['elements']:
            if e.get('tags',{}).get('shelter_type')=='public_transport' and e['tags'].get('building') and len(e.get('geometry') or [])>3:shelters.append(Polygon([((p['lon']-24.72)*56750,(p['lat']-59.433)*111400) for p in e['geometry']]).buffer(0))
gone=[i for i in L['fill'] if any(s.intersection(ring(C['houses'][i])).area>.6*s.area for s in shelters)]
L['fill']=[i for i in L['fill'] if i not in gone];print(NO,'paviljone maha',gone)
# --- Väikesed majad ootealal. Kaks tippu otsustavad, kui palju; fotomudeli kolmnurgad tulevad kaasa.
dirty=False;X0,Y0,Z0=L['origin'];Q=L['step'];at=[];o=0
for n in L['counts']:at.append((o,n));o+=n*10
for i,h in enumerate(C['houses']):
    g=ring(h)
    if g.area>70 or i in gone:continue
    for k in P:
        near=[beside(k,q) for q in np.array(LineString(g.exterior.coords).segmentize(1).coords)];m=min(near,key=lambda r:abs(r[0]) if r[0]>-1 else 99)
        if not(-1<m[0]<3.9 and halt(k,m[1])):continue
        # Fotomudel võib kaardist meetri jagu erineda: mõlemad peavad ootealalt välja jääma.
        hull=g.buffer(1.7);take=[];edge=m[0]
        for a,n in at:
            w=(np.frombuffer(raw,'<u2',n*3,a).reshape(-1,3)*Q+np.array([X0,Y0,Z0])).reshape(-1,3,3)
            for t in np.nonzero((np.abs(w[:,:,0].mean(1)-g.centroid.x)<12)&(np.abs(w[:,:,1].mean(1)-g.centroid.y)<12)&(w[:,:,2].max(1)<h['h']+3))[0]:
                if hull.contains(LineString(w[t,:,:2])):take.append((a,t));edge=min([edge]+[beside(k,q)[0] for q in w[t,:,:2]])
        dx,dy=[v*(3.9-edge) for v in m[2]];new=[round(v+(dx,dy)[j%2],2) for j,v in enumerate(h['p'])];away=Polygon(np.array(new).reshape(-1,2));hit=[j for j,b in enumerate(C['houses']) if j!=i and j not in gone and ring(b).intersects(away)]
        for a,t in take:
            v=np.frombuffer(raw,'<u2',9,a+t*18).reshape(3,3).astype('i4');v[:,0]+=round(dx/Q);v[:,1]+=round(dy/Q);raw[a+t*18:a+t*18+18]=v.astype('<u2').tobytes();dirty=True
        h['p']=new;print('  maja',i,halt(k,m[1]),'nihkub %.1f m'%(3.9-edge),'kolmnurki',len(take),'ees',hit);break
# --- Puud.
kinds=list(C['liigid']);moved=swapped=0;solid=[ring(h) for h in C['houses']]
for i,t in enumerate(C['trees']):
    for k in P:
        gap,j,(ux,uy)=beside(k,t)
        if kinds[i]=='k' and abs(gap)<3.8:kinds[i]='l';swapped+=1
        if -1<gap<4.2 and halt(k,j):
            x,y=t[0]+ux*(4.4-gap),t[1]+uy*(4.4-gap);c=LineString([(x,y),(x+.01,y)]).buffer(1)
            if not any(s.intersects(c) for s in solid) and all(beside(q,(x,y))[0]>1 or beside(q,(x,y))[0]<-2*P[q][2][beside(q,(x,y))[1]]-1 for q in P):t[0],t[1]=round(x,2),round(y,2);moved+=1
C['liigid']=''.join(kinds);print('  puid nihkus',moved,'kuuski vahetatud',swapped)
save(f('linn%s.json'%LAST),C);save(f('majad'+LAST,'majad.json'),L)
if dirty:open(f('majad'+LAST,'majad.bin'),'wb').write(gzip.compress(bytes(raw),9,mtime=0))
