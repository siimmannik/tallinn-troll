# Viru keskuse bussiterminal liinide 34 ja 44 alguses: python tools/viru.py <kaust andmed/korgus> <34 või 44>
# Käib pärast faile tools/korgus5.py ja tools/ruudud.py; teine kord ei muuda enam midagi.
# 1. Maja. Tee läheb maja alt läbi, sellepärast jäi ta nende liinide nimekirjast välja. Seinad ja pildid on ühises hoidlas olemas
#    (liin 5 näitab neid), siin lisatakse ainult viited.
# 2. Väljasõit. Kaardi telg riivas maja nurka (sein x 2057,4); ortofotol on sõidutee lääne pool. Telg nihkub kuni 1,3 m vasakule ja
#    parem äärekivi 2,6 m, vabanenud riba on kõnnitee.
# 3. Kõrgused. Terminal on tänavast madalamal. Maa- ja Ruumiameti laserpunktid (madallend 2023, ruudud 589542 ja 588542) ütlevad, et
#    väljasõit langeb Narva maanteelt 4,6 meetrilt 4,2 meetrini maja serval ja sissesõit Gonsiori tänavalt 5,4 meetrilt 4,0 meetrini.
#    Katuse alla laser ei näe: põrand 3,2 m on sama kalde järgi hinnatud.
import json,os,sys,gzip,struct,numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates,gaussian_filter
from scipy.spatial import cKDTree
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union
from shapely.prepared import prep
PUB=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public');STORE=os.path.join(PUB,'majad');NO=sys.argv[2]
def sheet(i):
    b=gzip.decompress(open(os.path.join(STORE,'a%d.bin'%i),'rb').read());n,x0,y0,q=struct.unpack('<iiii',b[:16])
    col=lambda o:np.cumsum(np.frombuffer(b,'u1',n,o).astype(np.int64)|np.frombuffer(b,'u1',n,o+n).astype(np.int64)<<8)&65535
    return np.stack([x0/1e3+col(16)*q/1e3,y0/1e3+col(16+2*n)*q/1e3,col(16+4*n)*q/1e3],1).reshape(-1,3,3)
def shown(runs,n):
    on=np.zeros(n,bool)
    if not runs:on[:]=True;return on
    a=0
    for k in range(0,len(runs),2):a+=runs[k];on[a:a+runs[k+1]]=True;a+=runs[k+1]
    return on
def runs_of(on):
    e=np.nonzero(np.diff(np.r_[False,on,False]))[0];o=[];a=0
    for f,t in zip(e[::2],e[1::2]):o+=[int(f-a),int(t-f)];a=t
    return o
way=json.load(open(os.path.join(PUB,'kaart'+NO+'.json'),encoding='utf8'))['paths'][NO+'v'];X,Y=np.array(way['x']),np.array(way['y'])
f=os.path.join(STORE,'liin'+NO+'.json');mine=json.load(open(f));other=json.load(open(os.path.join(STORE,'liin5.json')));own={s[0]:s for s in mine['sheets']}
near=lambda t:(lambda c:(c[:,0]>1955)&(c[:,0]<2113)&(c[:,1]>262)&(c[:,1]<456))(t.mean(1));have=[]
for i,r,_ in mine['sheets']:t=sheet(i);have.append(t[shown(r,len(t))&near(t)].mean(1))
have=cKDTree(np.concatenate(have));added=0
for i,r,_ in other['sheets']:
    t=sheet(i);new=shown(r,len(t))&near(t)
    if not new.any():continue
    j=np.nonzero(new)[0];j=j[have.query(t[j].mean(1))[0]>.6]
    if not len(j):continue
    if i not in own:own[i]=[i,runs_of(np.zeros(len(t),bool)),[]];mine['sheets'].append(own[i]);on=np.zeros(len(t),bool)
    else:on=shown(own[i][1],len(t))
    on[j]=True;added+=len(j);own[i][1]=runs_of(on);p=t[j][:,:,:2];s=cKDTree(np.stack([X,Y],1)).query(p.mean(1))[1];q=p.reshape(-1,2);ala=[int(s.min()),int(s.max()),*np.floor(q.min(0)).astype(int).tolist(),*np.ceil(q.max(0)).astype(int).tolist()]
    # Sama teelõigu juures olev tükk kasvab; muidu tuleb uus.
    for e in own[i][2]:
        if e[0]<=ala[1]+150 and e[1]>=ala[0]-150:e[:]=[min(e[0],ala[0]),max(e[1],ala[1]),min(e[2],ala[2]),min(e[3],ala[3]),max(e[4],ala[4]),max(e[5],ala[5])];break
    else:own[i][2].append(ala);own[i][2].sort()
mine['sheets'].sort(key=lambda s:s[0]);print('majale lisatud kolmnurki',added)
if added:json.dump(mine,open(f,'w',newline=''),separators=(',',':'))
# Väljasõidu telg ja äärekivi.
def rings(q):
    return [[[round(v,2) for c in list(r.coords)[:-1] for v in c] for r in (p.exterior,*p.interiors)] for p in getattr(q,'geoms',[q]) if p.geom_type=='Polygon' and p.area>.05]
def geom(polys):return unary_union([Polygon(np.array(p[0]).reshape(-1,2),[np.array(r).reshape(-1,2) for r in p[1:]]).buffer(0) for p in polys]) if polys else Polygon()
def touched(q,area):P=prep(area);a=[p for p in q if P.intersects(Polygon(np.array(p[0]).reshape(-1,2)))];return a,[p for p in q if p not in a]
def save(n,D):open(os.path.join(PUB,n),'w',encoding='utf8',newline='').write(json.dumps(D,separators=(',',':'),ensure_ascii=False))
if X[142]>2054.3:
    K=json.load(open(os.path.join(PUB,'kaart'+NO+'.json'),encoding='utf8'));L=json.load(open(os.path.join(PUB,'linn'+NO+'.json'),encoding='utf8'));way=K['paths'][NO+'v'];n=len(X);H=np.array(way['half'])
    d=np.interp(np.arange(n),[116,136,152,172],[0,1.3,1.3,0]);d[100:190]=np.convolve(d,np.full(9,1/9),'same')[100:190];tx,ty=np.gradient(X),np.gradient(Y);l=np.hypot(tx,ty);rx,ry=ty/l,-tx/l
    q=lambda i,o:(X[i]+rx[i]*o,Y[i]+ry[i]*o);strip=unary_union([Polygon([q(i,H[i]-2*d[i]),q(i+1,H[i+1]-2*d[i+1]),q(i+1,H[i+1]+.6),q(i,H[i]+.6)]).buffer(.01) for i in range(112,176) if d[i]>.02])
    area=LineString(list(zip(X[108:180],Y[108:180]))).buffer(14);old=geom(touched(L['kerbs'],area)[0]);new=old.difference(strip);new=unary_union([new,new.buffer(.8).buffer(-.8).intersection(strip.buffer(3))]).intersection(old);gone=old.difference(new)
    L['kerbs']=touched(L['kerbs'],area)[1]+rings(new);C=L['cell']
    for c in L['cells']:
        B=box(c['i']*C,c['j']*C,(c['i']+1)*C,(c['j']+1)*C)
        if B.intersects(gone):
            for key,g in(('asphalt',lambda g:g.difference(gone)),('walk',lambda g:g.union(gone.intersection(B))),('grass',lambda g:g.difference(gone))):a,b=touched(c[key],gone.buffer(.05));c[key]=b+rings(g(geom(a)))
    way['x']=[round(float(v),2) for v in X-rx*d];way['y']=[round(float(v),2) for v in Y-ry*d];way['half']=[round(float(v),2) if e>0 else h for v,e,h in zip(H-d,d,way['half'])];X,Y=np.array(way['x']),np.array(way['y'])
    save('kaart'+NO+'.json',K);save('linn'+NO+'.json',L);print('väljasõit nihutatud, kõnniteeks',round(gone.area,1),'m2')
# Maapind.
FLOOR=3.2;RAMP=[(118,3.2),(124,3.2),(127,3.24),(130,3.35),(133,3.51),(136,3.7),(139,3.89),(142,4.07),(145,4.2),(148,4.31),(151,4.4),(154,4.47),(158,4.54),(164,4.6),(172,4.6)]
to=Transformer.from_crs(4326,3301,always_xy=True);sheets=[]
for n in sorted(os.listdir(sys.argv[1])):
    if n.endswith('.tif'):i=Image.open(os.path.join(sys.argv[1],n));t=i.tag_v2[33922];sheets.append((np.asarray(i).astype(float),t[3],t[4],i.tag_v2[33550][0]))
def dtm(x,y):
    E,N=to.transform(24.72+x/56750,59.433+y/111400);z=np.full(x.shape,np.nan)
    for a,e,n,p in sorted(sheets,key=lambda q:-q[3]): # 1 m ruudustik, kui see on olemas, muidu 5 m
        u=(E-e)/p-.5;v=(n-N)/p-.5;k=(u>=-.5)&(u<a.shape[1]-.5)&(v>=-.5)&(v<a.shape[0]-.5);z[k]=map_coordinates(a,[v[k],u[k]],order=1,mode='nearest')
    return z
f=os.path.join(PUB,'korgus'+NO+'.bin');was=open(f,'rb').read();b=gzip.decompress(was);_,w,h,x0,y0,step,unit=struct.unpack('<4sHHhhHH',b[:16])
def grid(b,o,w,h):n=w*h;q=(np.frombuffer(b,'u1',n,o).astype(int)|np.frombuffer(b,'u1',n,o+n).astype(int)<<8).astype('<i2').reshape(h,w);return np.cumsum(np.cumsum(q,0,dtype='<i2'),1,dtype='<i2').astype(float)
low=grid(b,16,w,h)/unit;o=16+2*w*h;ax,ay,mw,mh=struct.unpack('<hhHH',b[o:o+8]);per=struct.unpack('<H',b[o+8+2*mw*mh:o+10+2*mw*mh])[0] if len(b)>o+8+2*mw*mh else 20;fine=grid(b,o+8,mw,mh)/per
fx=np.arange(ax,max(2169,ax+4*mw),4);more=np.zeros((mh,len(fx)));more[:,:mw]=fine;more[:,(fx>1440)&(fx<2169)]=0;x,y=np.meshgrid(fx,ay+4*np.arange(mh))
hall=Polygon([(2071,285),(2088,299),(2084,412),(2071,429),(2052,428),(2045,416),(2051,299)]);d=np.full(x.shape,1e3);k=(abs(x-2067)<90)&(abs(y-370)<120);d[k]=[hall.distance(Point(*p)) for p in zip(x[k],y[k])]
soft=lambda v:(lambda v:v*v*(3-2*v))(np.clip(v,0,1))
rough=map_coordinates(low,[(y-y0)/step,(x-x0)/step],order=3,mode='nearest',prefilter=False);real=np.where(k,dtm(x,y),0);real=np.where(np.isfinite(real),real,rough)
# Maja all on mudelis kaubamaja põrand (7,4 m); sealt võetakse tänava kõrgus.
under=(x>2044)&(x<2104)&(y>300)&(y<431);real=np.where(under,np.minimum(real,4.7),real);real=gaussian_filter(real,.7)
z=FLOOR+(real-FLOOR)*soft((d-5)/9);z=np.where(y>430,real,z)
s=np.arange(RAMP[0][0],RAMP[-1][0]+1);e,i=cKDTree(np.stack([X[s],Y[s]],1)).query(np.stack([x,y],2));half=np.array(way['half'])[s];r=soft((half[i]+6-e)/3.5)*soft((s[i]-117)/4)*soft((172-s[i])/8)
z=z*(1-r)+np.interp(s[i],*zip(*RAMP))*r;more+=np.where(k,(z-rough)*soft((62-d)/20),0)
v=np.round(more*per).astype('<i2');c=v.copy();c[:,1:]-=v[:,:-1];g=c.copy();g[1:]-=c[:-1];raw=b[:o]+struct.pack('<hhHH',ax,ay,len(fx),mh)+g.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+struct.pack('<H',per)
if raw!=b:open(f,'wb').write(gzip.compress(raw,9,mtime=0))
print('korgus'+NO+'.bin',len(was),'->',os.path.getsize(f),'baiti, muutus',raw!=b)
full=lambda px,py:map_coordinates(low,[(py-y0)/step,(px-x0)/step],order=3,mode='nearest',prefilter=False)+map_coordinates(v/per,[(py-ay)/4,(px-ax)/4],order=1,cval=0)
print(NO+'v',*['%d: %.2f'%(q,full(X[q:q+1],Y[q:q+1])[0]) for q in range(60,240,6)])
