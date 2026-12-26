# Trammitee ristipidi tasaseks: python tools/roopatasa.py. Majaka tänava juures on maapind nõlv ja rööpad lebasid sellel 20% viltu
# (tramm sõitis 300 m külili); päriselt on tee nõlva sisse tasandatud. Samuti kaob 15 cm aste tunneli lõunapoolse kaldtee otsas.
# Muutub ainult 4 m ruudustik failides korgusT2.bin (trammid 1, 2, 5, 6) ja korgusT4.bin. Teist korda käivitades ei muutu midagi.
import gzip,json,os,struct,numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter1d
from scipy.spatial import cKDTree
PUB=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public')
FLAT,EDGE,STEEP=8.5,20,.05
def pull(t,n,w):return np.cumsum(np.cumsum((np.frombuffer(t,'u1',n).astype(int)|np.frombuffer(t,'u1',n,n).astype(int)<<8).astype('<i2').reshape(-1,w),0,dtype='<i2'),1,dtype='<i2')
def push(g):
    e=g.astype('<i2').copy();e[:,1:]-=g[:,:-1].astype('<i2');f=e.copy();f[1:]-=e[:-1];return f.astype('<i2').view('u1').reshape(-1,2).T.tobytes()
soft=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
for no in('T2','T4'):
    f=os.path.join(PUB,'korgus%s.bin'%no);b=gzip.decompress(open(f,'rb').read());_,w,h,x0,y0,step,unit=struct.unpack('<4sHHhhHH',b[:16]);n=w*h;q=pull(b[16:],n,w)/float(unit)
    e=16+2*n;ax,ay,mw,mh=struct.unpack('<hhHH',b[e:e+8]);m=mw*mh;by=struct.unpack('<H',b[e+8+2*m:e+10+2*m])[0];fine=pull(b[e+8:],m,mw)
    gx,gy=np.meshgrid(ax+4*np.arange(mw),ay+4*np.arange(mh));base=map_coordinates(q,[(gy-y0)/step,(gx-x0)/step],order=3,mode='nearest',prefilter=False);z=base+fine/float(by)
    at=lambda x,y:map_coordinates(z,[(y-ay)/4,(x-ax)/4],order=1,mode='nearest')
    K=json.load(open(os.path.join(PUB,'kaart%s.json'%no),encoding='utf8'))['paths'];A,B=[np.stack([K[no+k]['x'],K[no+k]['y']],1) for k in 'vt'];t=np.gradient(A,axis=0);t/=np.hypot(*t.T)[:,None]
    # Kahe rööpapaari vahe keskkoht iga meetri kohta; kus paarid lähevad lahku, jääb maa nii, nagu on.
    d,i=cKDTree(B).query(A);C=(A+B[i])/2;r=np.stack([t[:,1],-t[:,0]],1);inside=(C[:,0]>ax+30)&(C[:,0]<ax+4*mw-34)&(C[:,1]>ay+30)&(C[:,1]<ay+4*mh-34)&(d<6)
    fall=np.abs(at(*(C+r*5).T)-at(*(C-r*5).T))/10;tunnel=(np.abs(C[:,0]-4510)<60)&(C[:,1]<-1030)&(C[:,1]>-1262)
    on=inside&(fall>STEEP)&~tunnel;on=gaussian_filter1d(on.astype(float),12)>.5;H=(at(*A.T)+at(*B[i].T))/2;H=gaussian_filter1d(H,6);want=[]
    c=np.nonzero(np.diff(np.concatenate([[0],on.astype(int),[0]])))[0];new=z.copy()
    pts=np.stack([gx.ravel(),gy.ravel()],1)
    # Autotänav rööbaste kõrval jääb sinna, kus ta on: nõlv on nende vahel.
    S=np.concatenate([np.stack([K[no+k]['x'],K[no+k]['y'],K[no+k]['half']],1) for k in 'ab']);G,l=cKDTree(S[:,:2]).query(pts);keep=soft((G-S[l,2]-2.5)/5)
    for a,o in zip(c[::2],c[1::2]):
        if o-a<30:continue
        a,o=max(0,a-30),min(len(C)-1,o+30);D,j=cKDTree(C[a:o]).query(pts,distance_upper_bound=EDGE);k=np.nonzero(np.isfinite(D))[0];s=j[k];v=(1-soft((D[k]-FLAT)/(EDGE-FLAT)))*soft(s/30)*soft((o-a-1-s)/30)*np.maximum(keep[k],1-soft((D[k]-5.5)/4))
        new.ravel()[k]=new.ravel()[k]*(1-v)+H[a:o][s]*v;print(no,'%s %d–%d m, viltu kuni %.0f%%'%(no+'v',a,o,100*fall[a:o].max()))
    # Kaldtee ots: kõrgus piki rööpaid siledaks.
    z1=at(*C.T);j0=int(np.hypot(*(C-[4510,-1276]).T).argmin())
    if np.hypot(*(C[j0]-[4510,-1276]))<40:
        a,o=j0-24,j0+24;p=np.arange(a,o);L=np.polyval(np.polyfit(np.r_[a-6:a+4,o-4:o+6],np.r_[z1[a-6:a+4],z1[o-4:o+6]],3),p);rough=np.abs(np.diff(z1[a:o:2],2)).max()
        if rough>.06:
            D,j=cKDTree(C[a:o]).query(pts,distance_upper_bound=9);k=np.nonzero(np.isfinite(D))[0];v=1-soft((D[k]-5.7)/3.3);v*=soft(j[k]/6)*soft((o-a-1-j[k])/6);new.ravel()[k]=new.ravel()[k]*(1-v)+L[j[k]]*v;print(no,'kaldtee ots, aste %.0f cm, muutus kuni %.0f cm'%(100*rough,100*np.abs(L-z1[a:o]).max()))
    g=fine+np.round((new-z)*by).astype(int)
    if np.array_equal(g,fine):print(no,'juba tehtud');continue
    raw=b[:e+8]+push(g)+b[e+8+2*m:];open(f,'wb').write(gzip.compress(raw,9,mtime=0));print(no,'muudetud ruute',int((g!=fine).sum()),'suurim',np.abs(g-fine).max()/by,'m, baite',os.path.getsize(f))
# Tondi peatus: Maa- ja Ruumiameti 5 m kõrgusmudelis on mõlema rööpapaari koht tasane (viltu alla 2%), kuid mängu 16 m ruudustik
# tõmbab kõrval oleva kalda rööbaste alla ja need olid 7–9% viltu. Siin lisandub faili lõppu teine 4 m ruudustik.
AX,AY,MW,MH,FROM,TO=740,-2552,33,48,85,228
for no,t in(('5','T3'),('T4','T4')):
    f=os.path.join(PUB,'korgus%s.bin'%no);b=gzip.decompress(open(f,'rb').read());_,w,h,x0,y0,step,unit=struct.unpack('<4sHHhhHH',b[:16]);n=w*h;q=pull(b[16:],n,w)/float(unit);e=16+2*n;m=int(np.prod(struct.unpack('<HH',b[e+4:e+8])))
    if len(b)>e+10+2*m:print(no,'Tondi juba tehtud');continue
    gx,gy=np.meshgrid(AX+4*np.arange(MW),AY+4*np.arange(MH));z=map_coordinates(q,[(gy-y0)/step,(gx-x0)/step],order=3,mode='nearest',prefilter=False)
    p=json.load(open(os.path.join(PUB,'kaart%s.json'%t),encoding='utf8'))['paths'][t+'v'];A=np.stack([p['x'],p['y']],1);u=np.gradient(A,axis=0);u/=np.hypot(*u.T)[:,None];C=(A+np.stack([u[:,1],-u[:,0]],1)*2.6)[FROM:TO]
    H=gaussian_filter1d(map_coordinates(z,[(A[:,1]-AY)/4,(A[:,0]-AX)/4],order=1,mode='nearest'),4)[FROM:TO];D,j=cKDTree(C).query(np.stack([gx.ravel(),gy.ravel()],1))
    v=(1-soft((D-9)/9))*soft(j/25)*soft((TO-FROM-1-j)/25);g=np.round((H[j]-z.ravel())*v*100).astype(int).reshape(MH,MW)
    raw=b+struct.pack('<hhHH',AX,AY,MW,MH)+push(g)+struct.pack('<H',100);open(f,'wb').write(gzip.compress(raw,9,mtime=0));print(no,'Tondi: ruute',int((g!=0).sum()),'muutus',g.min()/100,'…',g.max()/100,'m')
