# Lossi platsi ja mäe tänavate äärsete majade seinad lähivaate jaoks: python tools/fassaadid.py (pärast tools/lossiplats.py)
# Seinte asukoht, pikkus ja kõrgus on Toompea paki majadest, värv nende piltidelt; aknad ja uksed joonistab mäng ise
# (src/kaunistus.js), sest pakis on pildid kaugvaate teravusega. Tulemus: public/lossiplats/fassaadid.json,
# read [x,y,x,y (vaataja poolt vasakult paremale), jalg, räästas (dm merepinnast), värv 0xRRGGBB, 1 = Toomkirik, maja number].
import json,os,gzip,math,numpy as np
from PIL import Image
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(ROOT,'public');J=lambda f:json.load(open(os.path.join(PUB,f),encoding='utf8'))
info=J('toompea/toompea.json');D=J('lossiplats/lossiplats.json');b=np.frombuffer(gzip.open(os.path.join(PUB,'toompea','toompea.bin')).read(),np.uint8);x0,y0,z0=info['origin'];q=info['step']
pol=lambda p:Polygon(list(zip(p[0][::2],p[0][1::2])),[list(zip(r[::2],r[1::2])) for r in p[1:]]).buffer(0)
road=unary_union([pol(p) for g in D['road'].values() for p in g]);kerb=unary_union([pol(p) for p in D['walk']]+[road]);homes=[Polygon(list(zip(w[::2],w[1::2]))).buffer(0) for w in D['walls']]
at=sheet=0;W=[]
for kind,n,l in info['parts']:
    v=[np.cumsum(b[at+k*n*2:at+k*n*2+n].astype(np.int64)|b[at+k*n*2+n:at+k*n*2+2*n].astype(np.int64)<<8)&65535 for k in range(5)];at+=n*10
    e=b[at:at+l].astype(np.int64)|b[at+l:at+2*l].astype(np.int64)<<8|b[at+2*l:at+3*l].astype(np.int64)<<16;idx=np.cumsum((e>>1)^-(e&1)).reshape(-1,3);at+=l*4
    if kind=='kalju':continue
    pic=np.asarray(Image.open(os.path.join(PUB,'toompea','a%d.webp'%sheet)).convert('RGB'),float);sheet+=1
    P=np.stack([x0+v[0]*q,y0+v[1]*q,z0+v[2]*q],1);T=P[idx];U=np.stack([v[3],v[4]],1)[idx]/65535.;N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(N,axis=1)/2
    for i in np.where((A>.25)&(abs(N[:,2])<A*.2))[0]:
        c=T[i].mean(0)
        if not(1000<c[0]<1260 and 200<c[1]<600):continue
        m=N[i][:2]/np.hypot(*N[i][:2]);w=np.random.RandomState(i).dirichlet([1,1,1],60)@U[i];h,k=pic.shape[:2];s=pic[np.clip((w[:,1]*h).astype(int),0,h-1),np.clip((w[:,0]*k).astype(int),0,k-1)]
        if kind=='mark' and not(1056<c[0]<1118 and 428<c[1]<476):continue
        W.append((m,T[i],s))
# Ühe tasapinna kolmnurgad kokku: seina lõigud piki tasapinda, igal oma räästas.
# Kolm käiku eri rangusega; hilisem lisab ainult need seinad, mida varasem ei leidnud.
out=[];skip=[]
size=lambda t:np.linalg.norm(np.cross(t[1]-t[0],t[2]-t[0]))/2
def spans(pa,pz):
    l=np.linalg.norm(pz-pa);u=(pz-pa)/l;n=np.array([-u[1],u[0]]);c=0
    for o in out:
        if (o[1]-o[0])@u>.98*np.linalg.norm(o[1]-o[0]) and -1<((o[0]+o[1])/2-pa)@n<.12:
            a,z=sorted((o[e]-pa)@u for e in(0,1));c+=max(0,min(l,z)-max(0,a))
    return c/l
def find(least,turn,tol):
  used=[size(t)<least for _,t,_ in W]
  for i,(m,t,s) in enumerate(W):
    if used[i]:continue
    d=m@t[0][:2];u=np.array([-m[1],m[0]]);G=[j for j,(m2,t2,_) in enumerate(W) if not used[j] and m@m2>turn and abs(m@t2.mean(0)[:2]-d)<tol]
    for j in G:used[j]=True
    # Räästas: iga 25 cm järel kõrgeim koht, millest allpool on sein.
    I=[(min(W[j][1][:,:2]@u),max(W[j][1][:,:2]@u),j) for j in G];a,z=min(r[0] for r in I),max(r[1] for r in I);K=np.arange(a+.125,z,.25);top=np.zeros(len(K));foot=np.full(len(K),1e9);deep=np.full(len(K),-1e9)
    for lo,hi,j in I:
        p=W[j][1];pu=p[:,:2]@u
        for k in range(len(K)):
            if not lo<=K[k]<=hi:continue
            hs=[]
            for e in range(3):
                f=(e+1)%3
                if (pu[e]-K[k])*(pu[f]-K[k])<=0 and abs(pu[e]-pu[f])>1e-6:g=(K[k]-pu[e])/(pu[f]-pu[e]);hs.append(p[e,2]+(p[f,2]-p[e,2])*g);deep[k]=max(deep[k],m@(p[e,:2]+(p[f,:2]-p[e,:2])*g))
            if hs:top[k]=max(top[k],max(hs));foot[k]=min(foot[k],min(hs))
    k=0
    while k<len(K):
        if top[k]<30:k+=1;continue
        r=k
        while r+1<len(K) and top[r+1]>30 and abs(foot[r+1]-foot[k])<1.5 and abs(top[r+1]-top[r])<.6:r+=1
        L=(r-k+1)*.25
        if L>=2.5:
            base=np.quantile(top[k:r+1],.2);A2,Z2=K[k]-.125,K[r]+.125;fit=np.polyfit(K[k:r+1],deep[k:r+1],1);over=max(deep[k:r+1]-np.polyval(fit,K[k:r+1]));pa,pz=(m*(np.polyval(fit,q2)+over)+u*q2 for q2 in(A2,Z2));mid=(pa+pz)/2
            # Vaadata peab tänava poole ja ette ei tohi jääda teist maja.
            f=[LineString([pa+(pz-pa)*g+m*.4,pa+(pz-pa)*g+m*20]) for g in(.15,.5,.85)];hit=[l for l in f if l.intersects(road)]
            far=min((Point(l.coords[0]).distance(road) for l in hit),default=99);ahead=[l for l in hit if not any(LineString([l.interpolate(.8),l.interpolate(l.project(l.intersection(road).representative_point()))]).crosses(o) and o.distance(Point(l.coords[0]))>1.2 for o in homes)]
            why='tänavat ees pole' if not hit else 'maja ees' if not ahead else 'kaugel' if far>=19 else 'kõrgel' if foot[k]>=60 else ''
            if spans(pa,pz)>.6:k=r+1;continue
            if why:
                if hit and L>5:skip.append((why,round(L,1),mid.round(),round(far,1),round(foot[k],1)))
            else:
                S=np.concatenate([W[j][2] for j in G]);y=S.sum(1);c=np.median(S[y>=np.quantile(y,.55)],0);out.append([pa,pz,foot[k],base,c,far])
        k=r+1
find(.25,.99,.45);find(2.5,.996,.12);find(.25,.98,.2)
# Nevski katedraal ja lossi taga olev kirik jäävad fotoga; Toomkirik saab lubivalge seina ja teravkaarega aknad.
SKIP=((1067,283,1125,327),(1001,424,1050,447));DOME=(1056,428,1118,476)
inside=lambda p,b:b[0]<p[0]<b[2] and b[1]<p[1]<b[3]
rows=[]
for pa,pz,fo,to,c,far in out:
    front=1020<(pa[0]+pz[0])/2<1034 and 249<(pa[1]+pz[1])/2<313.5 and min(abs(1032.93-.1245*(p[1]-249.3)-p[0]) for p in(pa,pz))<4.6
    mid=(pa+pz)/2
    if front or any(inside(mid,b2) for b2 in SKIP):continue
    rows.append([round(float(v),2) for v in(*pa,*pz)]+[round(fo*10),round(to*10),int(c[0])<<16|int(c[1])<<8|int(c[2]),int(inside(mid,DOME)),min(range(len(homes)),key=lambda h:homes[h].distance(Point(mid)))])
json.dump(rows,open(os.path.join(PUB,'lossiplats','fassaadid.json'),'w'),separators=(',',':'))
print('seinu',len(rows),'m',round(sum(math.dist(r[:2],r[2:4]) for r in rows)));[print('jäi välja',*x) for x in skip]
