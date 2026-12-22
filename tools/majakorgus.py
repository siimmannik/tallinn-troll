# Uue liini majade kõrgused liini oma pakis (andmed/linnad/majad<liin>/korgus.bin): kutsuvad tools/korgus.py ja tools/korgus5.py.
import gzip,json,os,struct,numpy as np
from pyproj import Transformer
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(ROOT,'andmed','majad');back=Transformer.from_crs(3301,4326,always_xy=True)
# Sama sisuga faili ei kirjutata üle: gzip paneks sinna uue kellaaja.
def save(f,raw):
    b=open(f,'rb').read() if os.path.exists(f) else b''
    if not b or gzip.decompress(b)!=raw:b=gzip.compress(raw,9,mtime=0);open(f,'wb').write(b)
    return b
# `height`: maapind mängus, `box`: ala, kus see teada on, `whole`: majad.py pakkis terve maja kaupa, siis on ka kõrgus majal ühine,
# muidu nihkuksid sein ja katus lahku.
def houses(no,height,box,whole):
    X0,Y0,X1,Y1=box
    # Maja seisab ühel kõrgusel: selle maapinna järgi, mis tema servas on kõige madalam.
    def lowest(p):
        p=np.asarray(p);return float(height(p[:,0],p[:,1]).min())
    PACK=os.path.join(ROOT,'andmed','linnad','majad'+(no or '81'));L=json.load(open(os.path.join(PACK,'majad.json')));leaves=json.load(open(os.path.join(SRC,'lehed2%s.json'%(no and '_'+no))))
    cen=[];own=[];rise=[];feet={};first=[];who=[]
    for n in leaves:
        m=n['mesh'];gb=open(os.path.join(SRC,'g2_%d.bin'%m['geometry']['resource']),'rb').read();V,F=struct.unpack('<II',gb[:8]);o=8
        pos=np.frombuffer(gb,'<f4',V*3,o).reshape(-1,3).astype(float)+np.array(n['obb']['center']);o+=V*12+V*12+V*8+V*4+(V*8 if m['geometry']['definition']==1 else 0)+F*8;ids=np.frombuffer(gb,'<u8',F,o-F*8);fr=np.frombuffer(gb,'<u4',F*2,o).reshape(-1,2)
        lon,lat=back.transform(pos[:,0],pos[:,1]);P=np.stack([(lon-24.72)*56750,(lat-59.433)*111400],1)
        for one,(a,e) in zip(ids,fr):
            p=P[a*3:e*3+3]
            if len(p)<3 or p[:,0].max()<X0 or p[:,0].min()>X1 or p[:,1].max()<Y0 or p[:,1].min()>Y1:continue
            low=pos[a*3:e*3+3,2];foot=p[low<low.min()+3];cen.append(p.reshape(-1,3,2).reshape(-1,6)[:, :]);own+= [len(rise)]*(len(p)//3);rise.append(lowest(foot));first.append(int(one));s=np.linalg.svd(p-p.mean(0),compute_uv=False);who.append((int(one),s[1]/len(p)**.5<.3,len(p)))
            if one not in feet or low.min()<feet[int(one)][0]-.5:feet[int(one)]=(low.min(),rise[-1])
            elif low.min()<feet[int(one)][0]+.5:feet[int(one)]=(min(low.min(),feet[int(one)][0]),min(rise[-1],feet[int(one)][1]))
    # Omaette tükiks jäänud sein seisab samal kõrgusel nagu maja, mille küljes ta on.
    whole={}
    for j,(i,thin,l) in enumerate(who):
        if not thin and l>whole.get(i,(0,0))[0]:whole[i]=(l,rise[j])
    rise=[feet[i][1] for i in first] if whole else [whole[i][1] if thin and i in whole else r for (i,thin,_),r in zip(who,rise)]
    N=cKDTree(np.concatenate(cen));own=np.array(own);rise=np.array(rise)
    b=gzip.decompress(open(os.path.join(PACK,'majad.bin'),'rb').read());at=0;out=[];worst=0
    for n in L['counts']:
        v=np.frombuffer(b,'<u2',n*3,at).reshape(-1,3)*L['step']+np.array(L['origin']);at+=n*10;t=v[:,:2].reshape(-1,6);r=np.zeros(len(t));k=(v[:,0].reshape(-1,3).max(1)>X0)&(v[:,0].reshape(-1,3).min(1)<X1)&(v[:,1].reshape(-1,3).max(1)>Y0)&(v[:,1].reshape(-1,3).min(1)<Y1)
        if k.any():dist,j=N.query(t[k],workers=8);worst=max(worst,np.percentile(dist,99.9));r[k]=rise[own[j]]
        out.append(np.round(r*20).astype('<u2'))
    r=np.concatenate(out);cut=np.concatenate([[0],np.nonzero(np.diff(r.astype(int)))[0]+1]);run=np.diff(np.append(cut,len(r)));val=r[cut]
    # Jooksud: kolmnurkade arv (pikk jooks mitmes osas) ja kõrgus 5 cm sammuga.
    R=[];W=[]
    for a,v in zip(run,val):
        while a>65535:R.append(65535);W.append(v);a-=65535
        R.append(a);W.append(v)
    R=np.array(R,'<u2');W=np.array(W,'<u2');z=save(os.path.join(PACK,'korgus.bin'),struct.pack('<I',len(R))+R.view('u1').reshape(-1,2).T.tobytes()+W.view('u1').reshape(-1,2).T.tobytes());print(no or '81','jookse',len(R),'baite',len(z),'viga m',round(float(worst),2),'kõrgeim maja',r.max()/20,'tõstetud kolmnurki',int((r>0).sum()),'/',len(r))
