# Laagna tee paeseinad: python tools/laagna.py (pärast korgus5.py 42). Tee on raiutud paekivisse ja kanali servad on püstised, 2–7 m kõrged.
# Allikas: Maa- ja Ruumiameti 1 m kõrgusmudel (DTM), kaardilehed 63842 ja 63844 kaustas KORGUS1M.
# → linn42.json, väli paas: iga sein on punktide rida [x, y, jalami kõrgus, ülaserva kõrgus, kõrgused 4 ja 8 m serva taga], pikkused detsimeetrites, mägi jääb vasakule;
#   korgus42.bin: 4 m ruudustik jääb seina ees jalami kõrgusele, et maa ei ulatuks seinast läbi. Teist korda käivitades ei muutu midagi.
import gzip,json,os,struct,sys,numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates,maximum_filter,minimum_filter,gaussian_filter,gaussian_filter1d,median_filter
from scipy.spatial import cKDTree
import contourpy
Image.MAX_IMAGE_PIXELS=None
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(ROOT,'public');KORGUS1M=os.environ.get('KORGUS1M','F:/tallinna-juht/korgus1m')
to=Transformer.from_crs(4326,3301,always_xy=True);S=[]
for f in('63842','63844'):
    i=Image.open(os.path.join(KORGUS1M,f+'.tif'));t=i.tag_v2[33922];a=np.asarray(i).astype(float);a[a<-50]=np.nan;S.append((a,t[3],t[4]))
def dtm(x,y):
    x=np.asarray(x,float);X,Y=to.transform(24.72+x/56750,59.433+np.asarray(y,float)/111400);o=np.full(X.shape,np.nan)
    for a,x0,y1 in S:
        u=X-x0-.5;v=y1-Y-.5;k=(u>=0)&(u<a.shape[1]-1)&(v>-.5)&(v<a.shape[0]-.5);o[k]=map_coordinates(a,[v[k],u[k]],order=1,mode='nearest')
    return o
K=json.load(open(os.path.join(PUB,'kaart42.json'),encoding='utf8'))['paths'];ROAD=np.concatenate([np.stack([p['x'],p['y'],p['half']],1) for p in K.values()])
X0,X1=4185,7780;Y0,Y1=60,1000;x=np.arange(X0,X1);y=np.arange(Y0,Y1);gx,gy=np.meshgrid(x,y);z=dtm(gx,gy);bad=np.isnan(z);z[bad]=0
near=cKDTree(ROAD[:,:2]).query(np.stack([gx.ravel(),gy.ravel()],1),workers=8)[0].reshape(z.shape)<58
hi=maximum_filter(z,7);lo=minimum_filter(z,7);g=np.hypot(*np.gradient(z));ok=(hi-lo>1.9)&(maximum_filter(g,3)>.95)&near&~maximum_filter(bad,9)
f=np.where(ok,z-(hi+lo)/2,np.nan);C=contourpy.contour_generator(gx,gy,np.ma.masked_invalid(f)).lines(0);W=[]
def even(P,step=2.5):
    d=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(P,axis=0).T))]);n=max(2,int(round(d[-1]/step))+1);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,P[:,0]),np.interp(t,d,P[:,1])],1),d[-1]
# Serv, mis käib mööda maja seina, on maja, mitte kalju.
from shapely.geometry import Polygon,Point
from shapely.strtree import STRtree
B=[];C42=json.load(open(os.path.join(PUB,'linn42.json'),encoding='utf8'))
for h in [h['p'] for h in C42['houses']]+[h[:-1] for h in C42['distant']]:
    if len(h)>5 and X0<h[0]<X1 and Y0<h[1]<Y1:B.append(Polygon(np.reshape(h[:len(h)//2*2],(-1,2))).buffer(0))
TREE=STRtree(B);house=lambda x,y:len(TREE.query(Point(x,y).buffer(2.2),predicate='intersects'))>0;print(len(B),'maja')
L=[]
for P in C:
    P,l=even(P,1.)
    if l<12:continue
    P=np.stack([gaussian_filter1d(P[:,k],2.5,mode='nearest') for k in(0,1)],1);t=np.gradient(P,axis=0);t/=np.hypot(*t.T)[:,None];m=np.stack([-t[:,1],t[:,0]],1)
    if np.nanmedian(dtm(*(P+m*2.5).T)-dtm(*(P-m*2.5).T))<0:P=P[::-1]
    L.append(P)
# Otsad, mis jätkavad teineteist kuni 9 m vahega, on üks sein.
again=True
while again:
    again=False
    for i in range(len(L)):
        for j in range(len(L)):
            if i==j:continue
            a,b=L[i],L[j];gap=b[0]-a[-1];d=np.hypot(*gap);u=a[-1]-a[max(0,len(a)-6)];v=b[min(5,len(b)-1)]-b[0]
            if d<9 and u@v>.5*np.hypot(*u)*np.hypot(*v) and(d<2 or gap@u>.5*d*np.hypot(*u)):L[i]=np.concatenate([a,b]);L.pop(j);again=True;break
        if again:break
for P in L:
    P,l=even(P)
    if l<18:continue
    P=np.stack([gaussian_filter1d(P[:,k],1.,mode='nearest') for k in(0,1)],1);t=np.gradient(P,axis=0);t/=np.hypot(*t.T)[:,None];m=np.stack([-t[:,1],t[:,0]],1)
    off=np.arange(-6,15.01,.5);H=dtm(P[:,0,None]+m[:,0,None]*off,P[:,1,None]+m[:,1,None]*off);at=lambda d:H[:,int(round((d+6)*2))]
    foot=np.minimum(at(-2),at(-1.5));top=np.maximum(at(1.5),at(2));calm=lambda v:gaussian_filter1d(median_filter(v,5,mode='nearest'),.9,mode='nearest');foot,top=calm(foot),calm(top)
    # Seina jupid, kus vahe on alla 1,3 m, jäävad murunõlvaks.
    good=(top-foot>1.3)&~np.array([house(*p) for p in P])&(cKDTree(ROAD[:,:2]).query(P)[0]>ROAD[cKDTree(ROAD[:,:2]).query(P)[1],2]+1);c=np.nonzero(np.diff(np.concatenate([[0],good.astype(int),[0]])))[0]
    for a,b in zip(c[::2],c[1::2]):
        if b-a<12 or np.max((top-foot)[a:b])<1.9:continue
        W.append(np.stack([P[a:b,0],P[a:b,1],foot[a:b],top[a:b],*[np.maximum(calm(at(d)),top-1.5)[a:b] for d in(4,8)]],1))
W.sort(key=len,reverse=True);print(len(W),'seina, kokku %d m, kõrgus keskmiselt %.1f, kõige rohkem %.1f'%(sum(len(w) for w in W)*2.5,np.mean(np.concatenate([w[:,3]-w[:,2] for w in W])),max((w[:,3]-w[:,2]).max() for w in W)))
def roads(no):
    k=json.load(open(os.path.join(PUB,'kaart%s.json'%no),encoding='utf8'))['paths'];return np.concatenate([np.stack([p['x'],p['y'],p['half']],1) for p in k.values()])
# Teistel liinidel jäävad seinad ja uus maapind nende oma tänavast ja sillast eemale.
def city(no):
    global W
    f=os.path.join(PUB,'linn%s.json'%no);d=json.load(open(f,encoding='utf8'))
    if no!='42':have={(c['i'],c['j']) for c in d['cells']};R=cKDTree(roads(no)[:,:2]);W=[w[R.query(w[:,:2])[0]>16] for w in W];W=[w for w in W if len(w)>=12 and np.hypot(*np.diff(w[:,:2],axis=0).T).max()<4 and all((int(p[0]//d['cell']),int(p[1]//d['cell'])) in have for p in w)];print(no,len(W),'seina')
    d['paas']=[[int(round(float(v)*10)) for p in w for v in p] for w in W]
    json.dump(d,open(f,'w',encoding='utf8',newline=''),ensure_ascii=False,separators=(',',':'))
# ---- Maapind: 4 m ruudustik lisatükina korgus42.bin lõpus. Seina ees ja kuni LOW m serva taga on maa jalami kõrgusel, kaugemal õigel kõrgusel;
# vahe katab mängus seina pealmine riba (src/laagna.js).
LOW,BACK=4.2,12.
def pull(t,n,w):return np.cumsum(np.cumsum((np.frombuffer(t,'u1',n).astype(int)|np.frombuffer(t,'u1',n,n).astype(int)<<8).astype('<i2').reshape(-1,w),0,dtype='<i2'),1,dtype='<i2')
def push(g):
    e=g.astype('<i2').copy();e[:,1:]-=g[:,:-1].astype('<i2');f=e.copy();f[1:]-=e[:-1];return f.astype('<i2').view('u1').reshape(-1,2).T.tobytes()
soft=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1));AX,AY,BY=4184,56,100
def ready():
    global Q,F,Tn,N,T,END,KQ
    Q=np.concatenate([w[:,:2] for w in W]);F=np.concatenate([w[:,2] for w in W]);Tn=np.concatenate([w[:,3] for w in W]);N=[];END=[]
    for w in W:
        t=np.gradient(w[:,:2],axis=0);t/=np.hypot(*t.T)[:,None];N.append(np.stack([-t[:,1],t[:,0]],1));i=np.arange(len(w));END.append(np.minimum(i,len(w)-1-i)*2.5)
    N=np.concatenate(N);END=np.concatenate(END);T=np.stack([N[:,1],-N[:,0]],1);KQ=cKDTree(Q)
def patch(no):
    ROAD=roads(no);KR=cKDTree(ROAD[:,:2])
    f=os.path.join(PUB,'korgus%s.bin'%no);b=gzip.decompress(open(f,'rb').read());_,w,h,x0,y0,step,unit=struct.unpack('<4sHHhhHH',b[:16]);n=w*h;q=pull(b[16:],n,w)/float(unit)
    e=16+2*n;keep=b[:e];more=[]
    while len(b)>e+8:
        ax,ay,mw,mh=struct.unpack('<hhHH',b[e:e+8]);m=mw*mh;by=struct.unpack('<H',b[e+8+2*m:e+10+2*m])[0]
        if(ax,ay)!=(AX,AY):keep+=b[e:e+10+2*m];more.append((ax,ay,pull(b[e+8:],m,mw)/float(by)))
        e+=10+2*m
    nx,ny=np.meshgrid(np.arange(AX,X1+1,4),np.arange(AY,Y1+1,4));now=map_coordinates(q,[(ny-y0)/step,(nx-x0)/step],order=3,mode='nearest',prefilter=False)
    for ax,ay,g in more:now=now+map_coordinates(g,[(ny-ay)/4,(nx-ax)/4],order=0,cval=0,mode='constant')
    p=np.stack([nx.ravel(),ny.ravel()],1).astype(float);D,i=KQ.query(p,workers=8);v=p-Q[i];d=(v*N[i]).sum(1);along=np.abs((v*T[i]).sum(1))
    real=dtm(nx,ny).ravel();g=now.ravel().copy();real=np.where(np.isnan(real),g,real);r,j=KR.query(p,workers=8);free=soft((r-ROAD[j,2]-.5)/3) if no=='42' else soft((r-14)/4)
    front=d<LOW;w1=np.where(front,1-soft((-d-7)/7),1-soft((d-14)/10))*(1-soft((along-1.5)/5));goal=np.where(front,F[i],np.maximum(real,Tn[i]-2))
    w1=np.where(front&(d<0)|(no!='42'),w1*free,w1);k=D<30;g[k]=g[k]*(1-w1[k])+goal[k]*w1[k]
    add=np.round((g.reshape(now.shape)-now)*BY).astype(int)
    raw=keep+struct.pack('<hhHH',AX,AY,add.shape[1],add.shape[0])+push(add)+struct.pack('<H',BY);c=gzip.compress(raw,9,mtime=0);open(f,'wb').write(c)
    pr=cKDTree(p).query(ROAD[:,:2])[1];print(no,'baite',len(c),'muutus kuni %.1f m, sõiduteel kuni %.2f m'%(np.abs(add).max()/BY,np.abs(add.ravel()[pr][(ROAD[:,0]>AX)&(ROAD[:,0]<X1)&(ROAD[:,1]>AY)&(ROAD[:,1]<Y1)]).max()/BY))
for no in sys.argv[1:] or['42','44']:city(no);ready();patch(no)
