# Maapinna kõrgus kõigi liinide ümber ja uue liini majade kõrgused: python tools/korgus.py 24 (pärast majad.py 24, enne ruudud.py 24).
# Vanade liinide majad on juba ühises hoidlas (public/majad) koos kõrgusega ja jäävad, nagu nad on.
# Allikas: Maa- ja Ruumiameti 5 m kõrgusmudel (DTM), kaardilehed (SHEETS) kaustas andmed/korgus.
# https://geoportaal.maaruum.ee/est/ruumiandmed/korgusandmed/laadi-korgusandmed-alla-p614.html
import json,os,sys,gzip,struct,numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates,gaussian_filter,gaussian_filter1d,distance_transform_edt,minimum_filter
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(ROOT,'andmed','majad');PUB=os.path.join(ROOT,'public');sys.path.insert(0,os.path.join(ROOT,'tools'))
to=Transformer.from_crs(4326,3301,always_xy=True);back=Transformer.from_crs(3301,4326,always_xy=True)
SHEETS=('63841','63843','63832','63834','63941','63931','63932','63933','63942','63943','63944');sheets=[]
for r in SHEETS:
    i=Image.open(os.path.join(ROOT,'andmed','korgus',r+'.tif'));t=i.tag_v2[33922];a=np.asarray(i).astype(float);a[a<-50]=0;sheets.append((a,t[3],t[4]))
def dtm(x,y):
    X,Y=to.transform(24.72+x/56750,59.433+y/111400);o=np.zeros(X.shape)
    for a,x0,y1 in sheets:
        u=(X-x0)/5-.5;v=(y1-Y)/5-.5;k=(u>=-.5)&(u<999.5)&(v>=-.5)&(v<999.5);o[k]=map_coordinates(a,[v[k],u[k]],order=1,mode='nearest')
    return o
X0,Y0,X1,Y1,STEP,UNIT=-4800,-5200,3600,4400,16,50
towns=('','84','83','72','24');cards={f:json.load(open(os.path.join(PUB,'kaart%s.json'%f),encoding='utf8')) for f in towns}
fine=4;x=np.arange(X0,X1+1,fine);y=np.arange(Y0,Y1+1,fine);gx,gy=np.meshgrid(x,y);z=dtm(gx,gy)
# Trolliteel endal on ristisuunas üks kõrgus: kõrval olev raudteetamm või kraav seda ei kalluta.
# Mudelis pole sildu: kus tänav läheb raudteest üle või alt läbi, on tee sirge ühest otsast teise.
def profile(p):
    return gaussian_filter1d(dtm(np.array(p['x']),np.array(p['y'])),4)
# Sama sisuga faili ei kirjutata üle: gzip paneks sinna uue kellaaja.
def save(f,raw):
    b=open(f,'rb').read() if os.path.exists(f) else b''
    if not b or gzip.decompress(b)!=raw:b=gzip.compress(raw,9,mtime=0);open(f,'wb').write(b)
    return b
at=lambda p,a,b:np.stack([p['x'][a:b],p['y'][a:b]],1)
gaps=[]
for path,a,b in((cards['']['paths']['81v'],2635,2715),(cards['72']['paths']['72v'],475,560)):
    h=profile(path);gaps.append((at(path,a,b),np.interp(np.arange(a,b),[a,b],[h[a],h[b]])))
def surface(which,z):
    """Ruudustik, kus loetletud linnade liiniteed on ristisuunas ühel kõrgusel; ka kaugus nendest teedest."""
    road=[];level=[]
    for f in which:
        for p in cards[f]['paths'].values():
            P=at(p,0,None);h=profile(p)
            for G,g in gaps:
                d,i=cKDTree(G).query(P);k=(d<45)&(i>0)&(i<len(G)-1);h[k]=g[i[k]]
            road.append(P[::3]);level.append(gaussian_filter1d(h,6)[::3])
    road=np.concatenate(road);level=np.concatenate(level);T=cKDTree(road)
    for a in range(0,len(z),200):
        d,i=T.query(np.stack([gx[a:a+200].ravel(),gy[a:a+200].ravel()],1),k=4,workers=8,distance_upper_bound=48);d=d.reshape(-1,gx.shape[1],4);i=np.minimum(i,len(level)-1).reshape(d.shape)
        f=1/(np.minimum(d,1e6)**2+4);h=(level[i]*f).sum(2)/f.sum(2);w=np.clip((46-d[:,:,0])/22,0,1);w=w*w*(3-2*w);z[a:a+200]=z[a:a+200]*(1-w)+h*w
    # Trolliteede lähedal täpselt, kaugemal pehmemalt: nii on fail väike.
    d,_=T.query(np.stack([gx[::8,::8].ravel(),gy[::8,::8].ravel()],1),workers=8);d=d.reshape(gx[::8,::8].shape)
    w=map_coordinates(np.clip((d-160)/350,0,1),[(gy-Y0)/32,(gx-X0)/32],order=1,mode='nearest');z=np.maximum(z,0)
    z=gaussian_filter(z,2.5)*(1-w)+gaussian_filter(z,11)*w
    return np.round(z[::STEP//fine,::STEP//fine]*UNIT).astype('<i2'),d # 2 cm
# Hiljem lisatud liin 24 kujundab maad ainult seal, kus varasemad on kaugel: nende tänavad ja majad jäävad täpselt samaks.
q,old=surface(('','84','83','72'),z.copy());near,_=surface(towns,z.copy());h=STEP/32*np.indices(q.shape)
w=np.clip((map_coordinates(old,h,order=1,mode='nearest')-200)/120,0,1);q=np.round(q*(1-w)+near*w).astype('<i2')
d=q.copy();d[:,1:]-=q[:,:-1];dd=d.copy();dd[1:]-=d[:-1] # vahede vahed pakivad paremini
raw=struct.pack('<4sHHhhHH',b'KORG',q.shape[1],q.shape[0],X0,Y0,STEP,UNIT)+(dd.astype('<i2').view('u1').reshape(-1,2).T.tobytes())
# Toompea ümbruses lisandub 4 m sammuga vahe tegeliku maapinnaga: nõlv, vallikraav ja kalju. Kalju kohal on maapind all, sest
# kalju ise on eraldi kujund (tools/toompea.py).
import kalju as kl
AX0,AY0=kl.AX0,kl.AY0
smooth=lambda px,py:map_coordinates(q/float(UNIT),[(np.asarray(py,float)-Y0)/STEP,(np.asarray(px,float)-X0)/STEP],order=3,mode='nearest',prefilter=False)
near=np.concatenate([at(p,0,None)[::3] for f in('','84','83') for p in cards[f]['paths'].values()]);px,py=np.meshgrid(np.arange(AX0,kl.AX1+1,4.),np.arange(AY0,kl.AY1+1,4.))
fine1=kl.z1;S=kl.cliffs(near);far=distance_transform_edt(~S);soft=gaussian_filter(fine1,3.5);foot=minimum_filter(fine1,11)-.4
# Mäe tänavad on risti sirged ja piki sujuvad (tools/lossiplats.py). Samm 1 cm on kirjas faili lõpus.
import lossiplats;FINE=100;goal=lossiplats.even(np.where(far<3.2,foot,np.where(far<9,fine1,soft))[::4,::4],px,py);more=np.round((goal-smooth(px,py))*kl.weight(px,py,near)*FINE).astype(int)
d=np.diff(more,axis=1,prepend=0);d=np.diff(d,axis=0,prepend=0);raw+=struct.pack('<hhHH',AX0,AY0,more.shape[1],more.shape[0])+d.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+struct.pack('<H',FINE)
b=save(os.path.join(PUB,'korgus.bin'),raw);print('ruudustik',q.shape,'kõige kõrgem',q.max()/UNIT,'baite',len(b))
if 'maapind' in sys.argv:sys.exit() # ainult maapind, majad jäävad oma kõrgusele
# Sama sujuv pind, mille mäng ruudustikust teeb.
def height(px,py):
    return smooth(px,py)+map_coordinates(more/FINE,[(np.asarray(py,float)-AY0)/4,(np.asarray(px,float)-AX0)/4],order=1,cval=0)
# Linnad, mille majad.py pakkis terve maja kaupa: seal on ka kõrgus majal ühine, muidu nihkuksid sein ja katus lahku.
from kesk import ALAD
WHOLE=(set(towns)|set(ALAD)|{'11'})-{'','84','83','72'}
from majakorgus import houses
for no in ['' if a=='81' else a for a in sys.argv[1:]]:houses(no,height,(X0,Y0,X1,Y1),no in WHOLE)
for f,K in cards.items():
    for k,p in K['paths'].items():
        h=height(p['x'],p['y']);s=np.gradient(gaussian_filter(h,2));print(k,'kõrgus %.1f–%.1f'%(h.min(),h.max()),'järsim %.1f%%'%(100*np.abs(s).max()),'kohas',int(np.abs(s).argmax()))
