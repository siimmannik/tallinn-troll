# Maapinna kõrgus liini ümber, mis läheb vana ruudustiku servast üle: python tools/korgus5.py [5|2|16|36|63|73|T3|40|34] (pärast kaart.py-d ja korgus.py-d)
# → public/korgus5.bin, korgus2.bin, korgus16.bin, korgus63.bin …
# Sama kuju ja sama ruudustiku samm nagu korgus.bin (tools/korgus.py), aga oma ala: vanade liinide avafail ei kasva ega muutu.
# Seal, kus lähedal on mõni varasem liin, on kõrgused samad mis korgus.bin-is (EARLIER), et ühised majad jääksid paika.
import gzip,json,os,struct,sys,numpy as np
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import map_coordinates,gaussian_filter,gaussian_filter1d
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(ROOT,'public');sys.path.insert(0,os.path.join(ROOT,'tools'));import kalju as kl
to=Transformer.from_crs(4326,3301,always_xy=True);load=lambda *p:json.load(open(os.path.join(ROOT,*p),encoding='utf8'))
NO=sys.argv[1] if len(sys.argv)>1 else '5';STEP,UNIT,fine=16,50,4
# Ala peab klappima vana ruudustikuga (-4800, -5200, samm 16). EARLIER: varasemad ruudustikud ja nende liinid, viimane on kõige tähtsam.
SAME={'T3':'5'}.get(NO) # Trammiliin sõidab seal, kus liini 5 ruudustik juba on: tehakse ainult majade kõrgused.
X0,Y0,X1,Y1={'5':(-1504,-8912,10496,4560),'2':(-1504,-4912,7488,3088),'16':(-6400,-4000,4000,2000),'36':(-6400,-6400,3200,1600),'63':(1008,-1504,11504,4000),'73':(-3808,-3008,3008,4512),'40':(-3808,-1504,11504,4000),'34':(1008,-304,13808,6000)}[SAME or NO]
OLD=('','84','83','72','24')
EARLIER={'5':(('korgus.bin',OLD),),'2':(('korgus5.bin',(*OLD,'5')),),'36':(('korgus16.bin',('16',)),('korgus5.bin',('5',)),('korgus.bin',OLD)),'63':(('korgus2.bin',('2',)),('korgus5.bin',(*OLD,'5'))),'73':(('korgus36.bin',('36',)),('korgus2.bin',('2',)),('korgus16.bin',('16',)),('korgus5.bin',('5',)),('korgus.bin',(*OLD,'11'))),'40':(('korgus73.bin',('73',)),('korgus63.bin',('63',)),('korgus2.bin',('2',)),('korgus16.bin',('16',)),('korgus5.bin',('5',)),('korgus.bin',(*OLD,'11'))),'34':(('korgus73.bin',('73',)),('korgus63.bin',('63',)),('korgus2.bin',('2',)),('korgus5.bin',(*OLD,'5')))}.get(NO,(('korgus5.bin',('5',)),('korgus.bin',OLD)))
sheets=[]
for f in sorted(os.listdir(os.path.join(ROOT,'andmed','korgus'))):
    if len(f)!=9:continue
    i=Image.open(os.path.join(ROOT,'andmed','korgus',f));t=i.tag_v2[33922];a=np.asarray(i).astype(float);a[a<-50]=0;sheets.append((a,t[3],t[4]))
def dtm(x,y):
    X,Y=to.transform(24.72+x/56750,59.433+y/111400);o=np.full(X.shape,np.nan)
    for a,x0,y1 in sheets:
        u=(X-x0)/5-.5;v=(y1-Y)/5-.5;k=(u>=-.5)&(u<999.5)&(v>=-.5)&(v<999.5);o[k]=map_coordinates(a,[v[k],u[k]],order=1,mode='nearest')
    return o
if SAME:
    from majakorgus import houses
    b=gzip.decompress(open(os.path.join(PUB,'korgus%s.bin'%SAME),'rb').read());two=lambda t,n,w:np.cumsum(np.cumsum((np.frombuffer(t,'u1',n).astype(int)|np.frombuffer(t,'u1',n,n).astype(int)<<8).astype('<i2').reshape(-1,w),0,dtype='<i2'),1,dtype='<i2')
    _,ow,oh,ox,oy,_,unit=struct.unpack('<4sHHhhHH',b[:16]);land=two(b[16:],ow*oh,ow)/float(unit);t=b[16+2*ow*oh:];ax,ay,mw,mh=struct.unpack('<hhHH',t[:8]);more=two(t[8:],mw*mh,mw)/float(struct.unpack('<H',t[8+2*mw*mh:10+2*mw*mh])[0])
    houses(NO,lambda x,y:map_coordinates(land,[(np.asarray(y,float)-oy)/STEP,(np.asarray(x,float)-ox)/STEP],order=3,mode='nearest',prefilter=False)+map_coordinates(more,[(np.asarray(y,float)-ay)/4,(np.asarray(x,float)-ax)/4],order=1,cval=0),(X0,Y0,X1,Y1),True);sys.exit()
K=load('public','kaart%s.json'%NO)['paths'];xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
# Kahe viadukti (Järve ja Tallinn-Väike) kohal on tee sirge ühest otsast teise: maastikus on sild tamm, alt läbi midagi ei käi.
els={(e['type'],e['id']):e for e in load('andmed','osm%sa.json'%NO)['elements']}
decks=[np.array([xy(g) for g in e['geometry']]) for (t,_),e in els.items() if t=='way' and e.get('tags',{}).get('bridge')=='yes' and e['tags'].get('highway') in('trunk','primary','secondary','tertiary',*(('tertiary_link',) if NO=='40' else ()))]
road=[];level=[]
for k,p in K.items():
    P=np.stack([p['x'],p['y']],1);h=gaussian_filter1d(dtm(P[:,0],P[:,1]),4);on=np.zeros(len(P),bool);g=np.gradient(P,axis=0)
    for d in decks:
        l=np.concatenate([np.linspace(a,b,max(2,int(np.hypot(*(b-a))))) for a,b in zip(d,d[1:])]);D,i=cKDTree(l).query(P);u=np.gradient(l,axis=0);u/=np.hypot(*u.T)[:,None]+1e-9;on|=(D<7)&(np.abs((u[i]*g).sum(1))>.9)
    c=np.nonzero(np.diff(np.concatenate([[0],on.astype(int),[0]])))[0]
    for a,b in zip(c[::2],c[1::2]):
        a,b=max(0,a-12),min(len(P)-1,b+12);print(k,'viadukt',a,b,'kõrgus %.1f–%.1f, maa all madalaim %.1f'%(h[a],h[b],h[a:b].min()));h[a:b]=np.interp(np.arange(a,b),[a,b],[h[a],h[b]])
    if NO=='2':
        # Ülemistel sõidetakse raudtee ja Peterburi tee alt läbi: maapinna mudelisse on sildadest jäänud kuni 2 m mügarikke.
        a=int(np.hypot(*(P-[3716,-985]).T).argmin());b=int(np.hypot(*(P-[3812,-1118]).T).argmin());a,b=min(a,b),max(a,b);h[a:b]=np.minimum(np.interp(np.arange(a,b),[a,b],[h[a],h[b]]),37.6+np.abs(np.linspace(-1,1,b-a))**2*.7)
    road.append(P[::3]);level.append(gaussian_filter1d(h,6)[::3])
road=np.concatenate(road);level=np.concatenate(level);T=cKDTree(road)
gx,gy=np.meshgrid(np.arange(X0,X1+1,fine),np.arange(Y0,Y1+1,fine));z=dtm(gx,gy);bare=np.isnan(z);print('ruudustikust väljaspool kaardilehti %.0f%%, lähim liinile %d m'%(100*bare.mean(),T.query(np.stack([gx[bare][::50],gy[bare][::50]],1))[0].min() if bare.any() else -1))
if bare.any():
    from scipy.ndimage import distance_transform_edt
    i=distance_transform_edt(bare,return_distances=False,return_indices=True);z=z[i[0],i[1]]
for a in range(0,len(z),200):
    d,i=T.query(np.stack([gx[a:a+200].ravel(),gy[a:a+200].ravel()],1),k=4,workers=8,distance_upper_bound=48);d=d.reshape(-1,gx.shape[1],4);i=np.minimum(i,len(level)-1).reshape(d.shape)
    f=1/(np.minimum(d,1e6)**2+4);h=(level[i]*f).sum(2)/f.sum(2);w=np.clip((46-d[:,:,0])/22,0,1);w=w*w*(3-2*w);z[a:a+200]=z[a:a+200]*(1-w)+h*w
d,_=T.query(np.stack([gx[::8,::8].ravel(),gy[::8,::8].ravel()],1),workers=8);d=d.reshape(gx[::8,::8].shape);up=lambda v:map_coordinates(v,[(gy-Y0)/32,(gx-X0)/32],order=1,mode='nearest')
# Liini lähedal täpselt, kaugemal kahes astmes pehmemalt: nii on fail väike.
w=up(np.clip((d-160)/350,0,1));v=up(np.clip((d-600)/500,0,1));z=np.maximum(z,0);z=gaussian_filter(z,2.5)*(1-w)+(gaussian_filter(z,11)*(1-v)+gaussian_filter(z,34)*v)*w
new=z[::STEP//fine,::STEP//fine]*UNIT;px,py=np.meshgrid(np.arange(X0,X1+1,STEP),np.arange(Y0,Y1+1,STEP));sure=[]
for file,towns in EARLIER:
    # Vana ruudustik samades punktides.
    b=gzip.decompress(open(os.path.join(PUB,file),'rb').read());_,ow,oh,ox,oy,_,_=struct.unpack('<4sHHhhHH',b[:16]);n=ow*oh;q=(np.frombuffer(b,'u1',n,16).astype(int)|np.frombuffer(b,'u1',n,16+n).astype(int)<<8).astype('<i2').reshape(oh,ow);q=np.cumsum(np.cumsum(q,0,dtype='<i2'),1,dtype='<i2')
    ci,cj=(px-ox)//STEP,(py-oy)//STEP;inside=(ci>=0)&(ci<ow)&(cj>=0)&(cj<oh);old=np.where(inside,q[cj.clip(0,oh-1),ci.clip(0,ow-1)],0)
    lines=np.concatenate([np.stack([p['x'],p['y']],1)[::5] for f in towns for p in load('public','kaart%s.json'%f)['paths'].values()]);o=cKDTree(lines).query(np.stack([px.ravel(),py.ravel()],1),workers=8)[0].reshape(px.shape)
    # Vana ruudustiku servas läheb üle uuele sujuvalt.
    rim=np.minimum(np.minimum(px-ox,ox+(ow-1)*STEP-px),np.minimum(py-oy,oy+(oh-1)*STEP-py));keep=np.clip((320-o)/120,0,1)*np.clip((rim-32)/160,0,1);hill=(px>kl.AX0-64)&(px<kl.AX1+64)&(py>kl.AY0-64)&(py<kl.AY1+64);keep=np.maximum(keep,hill*1.);keep[~inside]=0;new=new*(1-keep)+old*keep;sure.append((file,old,inside&(o<200)&(rim>192)))
if NO=='34':
    # Viru keskuse all on terminali põrand (src/viru.js) tasane; mudelis langeb maapind seal maja kõrval. Ainult selle liini ruudustikus.
    from shapely.geometry import Polygon,Point
    hall=Polygon([(2071,285),(2086,318),(2084,412),(2071,429),(2052,428),(2045,416),(2053,318)])
    for j,i in zip(*np.nonzero((np.abs(px-2067)<80)&(np.abs(py-365)<120))):w=np.clip((hall.distance(Point(px[j,i],py[j,i]))-14)/22,0,1);w=w*w*(3-2*w);new[j,i]=new[j,i]*w+5.05*UNIT*(1-w)
out=np.round(new).astype('<i2')
for file,old,k in sure:print('erinevus vanade liinide ääres (kuni 200 m)',file,'suurim m',np.abs(out-old)[k].max()/UNIT if k.any() else '-')
d=out.copy();d[:,1:]-=out[:,:-1];dd=d.copy();dd[1:]-=d[:-1];raw=struct.pack('<4sHHhhHH',b'KORG',out.shape[1],out.shape[0],X0,Y0,STEP,UNIT)+dd.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+b[16+2*n:]
f=os.path.join(PUB,'korgus%s.bin'%NO);was=open(f,'rb').read() if os.path.exists(f) else b''
if not was or gzip.decompress(was)!=raw:was=gzip.compress(raw,9,mtime=0);open(f,'wb').write(was)
print('ruudustik',out.shape,'kõige kõrgem',out.max()/UNIT,'baite',len(was),'(korgus.bin',os.path.getsize(os.path.join(PUB,'korgus.bin')),')')
for k,p in K.items():
    h=map_coordinates(out/float(UNIT),[(np.array(p['y'])-Y0)/STEP,(np.array(p['x'])-X0)/STEP],order=3,mode='nearest',prefilter=False);s=np.gradient(gaussian_filter(h,2));print(k,'kõrgus %.1f–%.1f'%(h.min(),h.max()),'järsim %.1f%%'%(100*np.abs(s).max()),'kohas',int(np.abs(s).argmax()))
# Majade kõrgused liini pakis samal pinnal, mille mäng ruudustikust teeb (Toompea nõlval koos sealse täpsema vahega).
if os.path.exists(os.path.join(ROOT,'andmed','linnad','majad'+NO,'majad.json')):
    from majakorgus import houses
    t=b[16+2*n:];ax,ay,mw,mh=struct.unpack('<hhHH',t[:8]);m=mw*mh;more=np.frombuffer(t,'u1',m,8).astype(int)|np.frombuffer(t,'u1',m,8+m).astype(int)<<8;more=np.cumsum(np.cumsum(more.astype('<i2').reshape(mh,mw),0,dtype='<i2'),1,dtype='<i2')/float(struct.unpack('<H',t[8+2*m:10+2*m])[0])
    def height(px,py):
        px=np.asarray(px,float);py=np.asarray(py,float);return map_coordinates(out/float(UNIT),[(py-Y0)/STEP,(px-X0)/STEP],order=3,mode='nearest',prefilter=False)+map_coordinates(more,[(py-ay)/4,(px-ax)/4],order=1,cval=0)
    houses(NO,height,(X0,Y0,X1,Y1),True)
