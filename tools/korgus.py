# Maapinna kõrgus kesklinnas Kaarli kiriku ümber: python tools/korgus.py (pärast majad.py kõigi liinide jaoks)
# Allikas: Maa- ja Ruumiameti 5 m kõrgusmudel (DTM), kaardilehed 63841, 63843, 63832, 63834, 63941 kaustas andmed/korgus.
# https://geoportaal.maaruum.ee/est/ruumiandmed/korgusandmed/laadi-korgusandmed-alla-p614.html
# Alla 14 m on mängus tasane: seal lõpevad kõik kolm tänavat (Kaarli pst, Toompuiestee, Endla) ise samale kõrgusele.
import json,os,gzip,struct,numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates,gaussian_filter,spline_filter
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(ROOT,'andmed','majad');PUB=os.path.join(ROOT,'public')
to=Transformer.from_crs(4326,3301,always_xy=True);back=Transformer.from_crs(3301,4326,always_xy=True)
sheets=[]
for r in('63841','63843','63832','63834','63941'):
    i=Image.open(os.path.join(ROOT,'andmed','korgus',r+'.tif'));t=i.tag_v2[33922];sheets.append((np.asarray(i).astype(float),t[3],t[4]))
def dtm(x,y):
    X,Y=to.transform(24.72+x/56750,59.433+y/111400);o=np.zeros(X.shape)
    for a,x0,y1 in sheets:
        u=(X-x0)/5-.5;v=(y1-Y)/5-.5;k=(u>=-.5)&(u<999.5)&(v>=-.5)&(v<999.5);o[k]=map_coordinates(a,[v[k],u[k]],order=1,mode='nearest')
    return o
X0,Y0,X1,Y1,STEP,LOW=-120,-960,2520,1160,8,14.
fine=4;x=np.arange(X0,X1+1,fine);y=np.arange(Y0,Y1+1,fine);gx,gy=np.meshgrid(x,y);z=dtm(gx,gy)
sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1));edge=sm((gx-X0-16)/250)*sm((X1-16-gx)/420)*sm((gy-Y0-16)/330)*sm((Y1-16-gy)/260)
z=gaussian_filter(np.maximum(0,z-LOW),4)*edge
z[z<.02]=0
g=z[::fine and STEP//fine,::STEP//fine];q=np.round(g*50).astype('<i2') # 2 cm
d=q.copy();d[:,1:]-=q[:,:-1];dd=d.copy();dd[1:]-=d[:-1] # vahede vahed pakivad paremini
raw=struct.pack('<4sHHhhHH',b'KORG',q.shape[1],q.shape[0],X0,Y0,STEP,50)+(dd.astype('<i2').view('u1').reshape(-1,2).T.tobytes())
b=gzip.compress(raw,9);open(os.path.join(PUB,'korgus.bin'),'wb').write(b);print('ruudustik',q.shape,'kõige kõrgem',q.max()/50,'baite',len(b))
def height(px,py):
    return np.maximum(0,map_coordinates(q/50.,[(np.asarray(py)-Y0)/STEP,(np.asarray(px)-X0)/STEP],order=1,mode='constant',cval=0))
# Maja seisab ühel kõrgusel: selle maapinna järgi, mis tema servas on kõige madalam.
def lowest(p):
    p=np.asarray(p);
    return float(height(p[:,0],p[:,1]).min())
for no in('','84','83'):
    L=json.load(open(os.path.join(PUB,'majad'+no,'majad.json')));leaves=json.load(open(os.path.join(SRC,'lehed2%s.json'%(no and '_'+no))))
    cen=[];own=[];rise=[]
    for n in leaves:
        m=n['mesh'];gb=open(os.path.join(SRC,'g2_%d.bin'%m['geometry']['resource']),'rb').read();V,F=struct.unpack('<II',gb[:8]);o=8
        pos=np.frombuffer(gb,'<f4',V*3,o).reshape(-1,3).astype(float)+np.array(n['obb']['center']);o+=V*12+V*12+V*8+V*4+(V*8 if m['geometry']['definition']==1 else 0)+F*8;fr=np.frombuffer(gb,'<u4',F*2,o).reshape(-1,2)
        lon,lat=back.transform(pos[:,0],pos[:,1]);P=np.stack([(lon-24.72)*56750,(lat-59.433)*111400],1)
        for a,e in fr:
            p=P[a*3:e*3+3]
            if len(p)<3 or p[:,0].max()<X0 or p[:,0].min()>X1 or p[:,1].max()<Y0 or p[:,1].min()>Y1:continue
            low=pos[a*3:e*3+3,2];foot=p[low<low.min()+3];cen.append(p.reshape(-1,3,2).reshape(-1,6)[:, :]);own+= [len(rise)]*(len(p)//3);rise.append(lowest(foot))
    T=cKDTree(np.concatenate(cen));own=np.array(own);rise=np.array(rise)
    b=gzip.decompress(open(os.path.join(PUB,'majad'+no,'majad.bin'),'rb').read());at=0;out=[];worst=0
    for n in L['counts']:
        v=np.frombuffer(b,'<u2',n*3,at).reshape(-1,3)*L['step']+np.array(L['origin']);at+=n*10;t=v[:,:2].reshape(-1,6);r=np.zeros(len(t));k=(v[:,0].reshape(-1,3).max(1)>X0)&(v[:,0].reshape(-1,3).min(1)<X1)&(v[:,1].reshape(-1,3).max(1)>Y0)&(v[:,1].reshape(-1,3).min(1)<Y1)
        if k.any():dist,j=T.query(t[k],workers=8);worst=max(worst,np.percentile(dist,99.9));r[k]=rise[own[j]]
        out.append(np.round(r*20).astype('<u2'))
    r=np.concatenate(out);cut=np.concatenate([[0],np.nonzero(np.diff(r.astype(int)))[0]+1]);run=np.diff(np.append(cut,len(r)));val=r[cut]
    # Jooksud: kolmnurkade arv (pikk jooks mitmes osas) ja kõrgus 5 cm sammuga.
    R=[];W=[]
    for a,v in zip(run,val):
        while a>65535:R.append(65535);W.append(v);a-=65535
        R.append(a);W.append(v)
    R=np.array(R,'<u2');W=np.array(W,'<u2');z=gzip.compress(struct.pack('<I',len(R))+R.view('u1').reshape(-1,2).T.tobytes()+W.view('u1').reshape(-1,2).T.tobytes(),9)
    open(os.path.join(PUB,'majad'+no,'korgus.bin'),'wb').write(z);print(no or '81','jookse',len(R),'baite',len(z),'viga m',round(float(worst),2),'kõrgeim maja',r.max()/20,'tõstetud kolmnurki',int((r>0).sum()),'/',len(r))
for f in('','84','83'):
    K=json.load(open(os.path.join(PUB,'kaart%s.json'%f),encoding='utf8'))
    for k,p in K['paths'].items():
        h=height(p['x'],p['y']);s=np.gradient(gaussian_filter(h,2));print(k,'kõrgeim %.1f'%h.max(),'järsim %.1f%%'%(100*np.abs(s).max()),'kohas',int(np.abs(s).argmax()),'üle 0:',np.nonzero(h>.05)[0][[0,-1]] if (h>.05).any() else '-')
