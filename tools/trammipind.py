# Kus on trammirööbaste vahel muru ja kus sillutis. Maa- ja Ruumiameti ortofotolt kogu võrgule: python tools/trammipind.py
# Kirjutab src/rada.json: 4 m ruudud (muru, sillutis), mille kood on (i+4096)*8192+(j+4096), järjestatult ja vahedena.
import json,os,sys,urllib.request,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import median_filter
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));T=os.environ.get('FOTOD') or os.path.join(ROOT,'andmed','foto12');os.makedirs(T,exist_ok=True)
to=Transformer.from_crs(4326,3301,always_xy=True);R=.125;CELL=4
def tile(c):
    f=os.path.join(T,'w_%d_%d.jpg'%c)
    for k in range(4):
        try:
            if not os.path.exists(f):
                d=urllib.request.urlopen(urllib.request.Request('https://kaart.maaamet.ee/wms/fotokaart?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=EESTIFOTO&STYLES=&SRS=EPSG:3301&FORMAT=image/jpeg&WIDTH=800&HEIGHT=800&BBOX=%d,%d,%d,%d'%(c[0]*100,c[1]*100,c[0]*100+100,c[1]*100+100),headers={'User-Agent':'map-research'}),timeout=60).read()
                if d[:2]!=b'\xff\xd8':raise ValueError('pole pilt')
                open(f,'wb').write(d)
            return c,np.asarray(Image.open(f).convert('RGB'))
        except Exception as e:
            if k==3:print('puudub',c,e);return c,None
def sample(E,N):
    px=E/R;py=N/R;tx=(px//800).astype(int);ty=(py//800).astype(int);out=np.full(E.shape+(3,),np.nan)
    with ThreadPoolExecutor(6) as ex:
        for (m,n),q in ex.map(tile,sorted(set(zip(tx.ravel().tolist(),ty.ravel().tolist())))):
            if q is None:continue
            k=(tx==m)&(ty==n);out[k]=q[799-(py[k]%800).astype(int).clip(0,799),(px[k]%800).astype(int).clip(0,799)]
    return out
def kinds(x,y):
    gx=np.gradient(x);gy=np.gradient(y);l=np.hypot(gx,gy);gx/=l;gy/=l;o=np.r_[np.arange(-1.3,-.66,.12),np.arange(-.42,.43,.12),np.arange(.67,1.31,.12)]
    a=x[:,None]+gy[:,None]*o;b=y[:,None]-gx[:,None]*o;E,N=to.transform(24.72+a/56750,59.433+b/111400);c=np.nanmedian(sample(E,N),1);s=c.sum(1);v=s/3;green=(2*c[:,1]-c[:,0]-c[:,2])/np.maximum(s,1);yellow=(c[:,0]+c[:,1]-2*c[:,2])/np.maximum(s,1)
    # 0 muru, 1 sillutis, -1 vari, puu või tramm peal: seal loeb lähim teadaolev koht.
    k=np.where(v<62,-1,np.where((v<140)&(yellow+green>.17)|(green>.085),0,np.where(v<118,-1,1)));known=np.flatnonzero(k>=0);k=k[known[np.abs(np.arange(len(k))[:,None]-known[None]).argmin(1)]] if len(known) else k*0+1
    return median_filter(k,11)
if __name__=='__main__':
    votes={}
    for no in sys.argv[1:] or ['T1','T2','T3','T4','T5','T6']:
        P=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%no),encoding='utf8'))['paths']
        for key in(no+'v',no+'t'):
            x=np.array(P[key]['x'],float);y=np.array(P[key]['y'],float);k=np.concatenate([kinds(x[i:i+2000],y[i:i+2000]) for i in range(0,len(x)-20,2000)]);print(key,len(x),'muru %.0f%%'%((k==0).mean()*100),flush=True)
            for a,b,q in zip(x,y,k):votes.setdefault((int(a//CELL)+4096)*8192+int(b//CELL)+4096,[0,0])[int(q)]+=1
    out=[[],[]]
    for c in sorted(votes):out[int(np.argmax(votes[c]))].append(c)
    json.dump({'cell':CELL,'kinds':[np.diff([0]+l).tolist() for l in out]},open(os.path.join(ROOT,'src','rada.json'),'w'),separators=(',',':'));print([len(l) for l in out],os.path.getsize(os.path.join(ROOT,'src','rada.json')))
