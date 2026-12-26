# Maapinna kõrgus liini ümber, mis läheb vana ruudustiku servast üle: python tools/korgus5.py [5|2|16|36|63|73|T3|40|34|T4|10|42|T2|T1|T5|T6] (pärast kaart.py-d ja korgus.py-d)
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
SAME={'T3':'5','T1':'T2','T5':'T2','T6':'T2'}.get(NO) # Trammiliin sõidab seal, kus liini 5 (T1, T5 ja T6: trammiliini 2) ruudustik juba on: tehakse ainult majade kõrgused.
X0,Y0,X1,Y1={'5':(-1504,-8912,10496,4560),'2':(-1504,-4912,7488,3088),'16':(-6400,-4000,4000,2000),'36':(-6400,-6400,3200,1600),'63':(1008,-1504,11504,4000),'73':(-3808,-3008,3008,4512),'40':(-3808,-1504,11504,4000),'34':(1008,-304,13808,6000),'T4':(-1504,-4912,7488,3088),'T2':(-3808,-4000,7488,4512),'10':(-6400,-9840,-400,-608),'42':(-6400,-4000,11504,4000),'44':(1008,-1504,8512,4000)}[SAME or NO]
OLD=('','84','83','72','24')
EARLIER={'44':(('korgus42.bin',('42',)),('korgus34.bin',('34',)),('korgus63.bin',('63',)),('korgus40.bin',('40',)),('korgus73.bin',('73',)),('korgus2.bin',('2',)),('korgus5.bin',('5','T3')),('korgus.bin',(*OLD,'11'))),'T2':(('korgus73.bin',('73',)),('korgus40.bin',('40',)),('korgus2.bin',('2',)),('korgus5.bin',('5','T3')),('korgus.bin',(*OLD,'11')),('korgusT4.bin',('T4',))),'T4':(('korgus2.bin',('2',)),('korgus5.bin',(*OLD,'5','T3'))),'5':(('korgus.bin',OLD),),'2':(('korgus5.bin',(*OLD,'5')),),'36':(('korgus16.bin',('16',)),('korgus5.bin',('5',)),('korgus.bin',OLD)),'63':(('korgus2.bin',('2',)),('korgus5.bin',(*OLD,'5'))),'73':(('korgus36.bin',('36',)),('korgus2.bin',('2',)),('korgus16.bin',('16',)),('korgus5.bin',('5',)),('korgus.bin',(*OLD,'11'))),'40':(('korgus73.bin',('73',)),('korgus63.bin',('63',)),('korgus2.bin',('2',)),('korgus16.bin',('16',)),('korgus5.bin',('5',)),('korgus.bin',(*OLD,'11'))),'34':(('korgus73.bin',('73',)),('korgus63.bin',('63',)),('korgus2.bin',('2',)),('korgus5.bin',(*OLD,'5'))),'10':(('korgus36.bin',('36',)),('korgus16.bin',('16',)),('korgus5.bin',('5',)),('korgus.bin',(*OLD,'11'))),'42':(('korgus63.bin',('63',)),('korgus40.bin',('40',)),('korgus73.bin',('73',)),('korgus36.bin',('36',)),('korgus2.bin',('2',)),('korgus16.bin',('16',)),('korgus5.bin',('5',)),('korgus.bin',(*OLD,'11')))}.get(NO,(('korgus5.bin',('5',)),('korgus.bin',OLD)))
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
decks=[np.array([xy(g) for g in e['geometry']]) for (t,_),e in els.items() if t=='way' and e.get('tags',{}).get('bridge')=='yes' and e['tags'].get('highway') in('trunk','primary','secondary','tertiary',*(('tertiary_link',) if NO in('40','42') else ()))]
road=[];level=[]
# Liin 4 läheb Ülemistel raudtee ja Suur-Sõjamäe tänava alt läbi: lahtine kaldtee põhja poolt, tunnel (y NORTH–SOUTH) ja kaldtee üles kuni END.
# Rööpa kõrgus on mudeli järgi ainult lahtistes kohtades teada, tunnelis on see nende vahel sirge.
NORTH,SOUTH,END=-1043,-1199,-1274;TUNNEL=NO in('T4','T2') # liin 2 sõidab samast tunnelist läbi
if TUNNEL:
    V=np.stack([K[NO+'v']['x'],K[NO+'v']['y']],1);at=lambda y:int(np.abs(np.where(V[:,0]>4380,V[:,1],0)-y).argmin());sN,sS,sE=at(NORTH),at(SOUTH),at(END);VT=cKDTree(V);hv=gaussian_filter1d(dtm(V[:,0],V[:,1]),4)
    KNOT=[sN-240,sN-45,sN+140,sE];down=lambda s:np.interp(s,KNOT,[hv[KNOT[0]],37.4,37.3,hv[sE]]);print('tunnel',sN,sS,'kaldtee',KNOT,'kõrgus',[round(float(down(s)),1) for s in(*KNOT,sS)],'kalle %% %.1f %.1f'%(100*(hv[KNOT[0]]-37.4)/195,100*(hv[sE]-37.3)/(sE-sN-140)))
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
    if TUNNEL and k in(NO+'v',NO+'t'):
        d,i=VT.query(P);low=(d<9)&(i>KNOT[0])&(i<KNOT[-1]);h[low]=down(i[low]);on=low&(i>sN);h=gaussian_filter1d(h,3);road.append(P[~on][::3]);level.append(h[~on][::3]);continue
    road.append(P[::3]);level.append(gaussian_filter1d(h,6)[::3])
road=np.concatenate(road);level=np.concatenate(level);T=cKDTree(road)
gx,gy=np.meshgrid(np.arange(X0,X1+1,fine),np.arange(Y0,Y1+1,fine));z=dtm(gx,gy);bare=np.isnan(z);print('ruudustikust väljaspool kaardilehti %.0f%%, lähim liinile %d m'%(100*bare.mean(),T.query(np.stack([gx[bare][::50],gy[bare][::50]],1))[0].min() if bare.any() else -1))
if bare.any():
    from scipy.ndimage import distance_transform_edt
    i=distance_transform_edt(bare,return_distances=False,return_indices=True);z=z[i[0],i[1]]
for a in range(0,len(z),200):
    d,i=T.query(np.stack([gx[a:a+200].ravel(),gy[a:a+200].ravel()],1),k=4,workers=8,distance_upper_bound=48);d=d.reshape(-1,gx.shape[1],4);i=np.minimum(i,len(level)-1).reshape(d.shape)
    f=1/(np.minimum(d,1e6)**2+4);h=(level[i]*f).sum(2)/f.sum(2);w=np.clip((46-d[:,:,0])/22,0,1);w=w*w*(3-2*w)
    if TUNNEL:w[(gy[a:a+200]<NORTH)&(gy[a:a+200]>END)&(abs(gx[a:a+200]-4510)<120)]=0
    z[a:a+200]=z[a:a+200]*(1-w)+h*w
d,_=T.query(np.stack([gx[::8,::8].ravel(),gy[::8,::8].ravel()],1),workers=8);d=d.reshape(gx[::8,::8].shape);up=lambda v:map_coordinates(v,[(gy-Y0)/32,(gx-X0)/32],order=1,mode='nearest')
raw_=z.copy()
# Liini lähedal täpselt, kaugemal kahes astmes pehmemalt: nii on fail väike.
w=up(np.clip((d-160)/350,0,1));v=up(np.clip((d-600)/500,0,1));z=np.maximum(z,0);z=gaussian_filter(z,2.5)*(1-w)+(gaussian_filter(z,11)*(1-v)+gaussian_filter(z,34)*v)*w
new=z[::STEP//fine,::STEP//fine]*UNIT;px,py=np.meshgrid(np.arange(X0,X1+1,STEP),np.arange(Y0,Y1+1,STEP));sure=[]
for file,towns in EARLIER:
    # Vana ruudustik samades punktides.
    b=gzip.decompress(open(os.path.join(PUB,file),'rb').read());_,ow,oh,ox,oy,_,_=struct.unpack('<4sHHhhHH',b[:16]);n=ow*oh;q=(np.frombuffer(b,'u1',n,16).astype(int)|np.frombuffer(b,'u1',n,16+n).astype(int)<<8).astype('<i2').reshape(oh,ow);q=np.cumsum(np.cumsum(q,0,dtype='<i2'),1,dtype='<i2')
    ci,cj=(px-ox)//STEP,(py-oy)//STEP;inside=(ci>=0)&(ci<ow)&(cj>=0)&(cj<oh);old=np.where(inside,q[cj.clip(0,oh-1),ci.clip(0,ow-1)],0)
    lines=np.concatenate([np.stack([p['x'],p['y']],1)[::5] for f in towns for p in load('public','kaart%s.json'%f)['paths'].values()]);o=cKDTree(lines).query(np.stack([px.ravel(),py.ravel()],1),workers=8)[0].reshape(px.shape)
    # Vana ruudustiku servas läheb üle uuele sujuvalt.
    rim=np.minimum(np.minimum(px-ox,ox+(ow-1)*STEP-px),np.minimum(py-oy,oy+(oh-1)*STEP-py));keep=np.clip((320-o)/120,0,1)*np.clip((rim-32)/160,0,1);hill=(px>kl.AX0-64)&(px<kl.AX1+64)&(py>kl.AY0-64)&(py<kl.AY1+64);keep=np.maximum(keep,hill*1.);keep[~inside]=0
    # Varraku sild: liinil 42 on seal ainult süvend, liin 44 sõidab üle selle.
    if NO=='44':keep*=np.clip((np.hypot(px-7428,py-828)-85)/45,0,1)
    new=new*(1-keep)+old*keep;sure.append((file,old,inside&(o<200)&(rim>192)))
if NO in('34','44'):
    # Viru keskuse all on terminali põrand (src/viru.js) tasane; mudelis langeb maapind seal maja kõrval. Ainult selle liini ruudustikus.
    from shapely.geometry import Polygon,Point
    hall=Polygon([(2071,285),(2086,318),(2084,412),(2071,429),(2052,428),(2045,416),(2053,318)])
    for j,i in zip(*np.nonzero((np.abs(px-2067)<80)&(np.abs(py-365)<120))):w=np.clip((hall.distance(Point(px[j,i],py[j,i]))-14)/22,0,1);w=w*w*(3-2*w);new[j,i]=new[j,i]*w+5.05*UNIT*(1-w)
out=np.round(new).astype('<i2');tail=b[16+2*n:]
if TUNNEL:
    # Tunneli ümber on kõrgused 4 m sammuga nagu Toompeal: samasse lisaruudustikku (ristkülik mõlema ümber) lähevad ka järsud seinad.
    ax,ay,mw,mh=struct.unpack('<hhHH',tail[:8]);m=mw*mh;pull=lambda t,n,w:np.cumsum(np.cumsum((np.frombuffer(t,'u1',n).astype(int)|np.frombuffer(t,'u1',n,n).astype(int)<<8).astype('<i2').reshape(-1,w),0,dtype='<i2'),1,dtype='<i2')
    hill=pull(tail[8:],m,mw);unit=struct.unpack('<H',tail[8+2*m:10+2*m])[0] if len(tail)>8+2*m else 20;bx0,by0,bx1,by1=4392,-1296,4640,-980
    ox,oy=min(ax,bx0),min(ay,by0);W2,H2=(max(ax+4*(mw-1),bx1)-ox)//4+1,(max(ay+4*(mh-1),by1)-oy)//4+1;big=np.zeros((H2,W2));big[(ay-oy)//4:(ay-oy)//4+mh,(ax-ox)//4:(ax-ox)//4+mw]=hill
    qx,qy=np.meshgrid(np.arange(bx0,bx1+1,4),np.arange(by0,by1+1,4));near=gaussian_filter(raw_,.6)[((qy-Y0)//4),((qx-X0)//4)];base=map_coordinates(out/float(UNIT),[(qy-Y0)/STEP,(qx-X0)/STEP],order=3,mode='nearest',prefilter=False)
    rim=np.clip(np.minimum(np.minimum(qx-bx0,bx1-qx),np.minimum(qy-by0,by1-qy))/40,0,1);nat=base+(near-base)*rim;cut=nat.copy()
    for k in(NO+'v',NO+'t'):
        P=np.stack([K[k]['x'],K[k]['y']],1);d,i=VT.query(P);on=np.nonzero((d<9)&(i>=sN)&(i<sE+4))[0]
        for j in on:k_=(abs(qx-P[j,0])<5.4)&(abs(qy-P[j,1])<5.4)&(qy<NORTH+2);cut[k_]=down(i[j])
    put=lambda v:(lambda g:(g.__setitem__((slice((by0-oy)//4,(by1-oy)//4+1),slice((bx0-ox)//4,(bx1-ox)//4+1)),np.round((v-base)*unit)),g)[1])(big.copy()).astype('<i2')
    hold=put(nat);g=put(cut);e=g.copy();e[:,1:]-=g[:,:-1];ee=e.copy();ee[1:]-=e[:-1];tail=struct.pack('<hhHH',ox,oy,W2,H2)+ee.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+struct.pack('<H',unit);print('lisaruudustik',W2,H2,'ühik',unit)
    # Mida mäng tunneli kohta teab: read [y, põrand, maapind läänes, maapind idas].
    side_=lambda k:[(x,y) for x,y in zip(K[k]['x'],K[k]['y']) if abs(x-4510)<60 and END<y<NORTH+4][::1 if k==NO+'v' else -1]
    top=lambda x,y:float(map_coordinates(nat,[[(y-by0)/4],[(x-bx0)/4]],order=1)[0]);C=load('public','linn%s.json'%NO)
    C['tunnel']=dict(north=NORTH,south=SOUTH,end=END,rows=[[y,round(float(down(at(y))),2),round(top(4496,y),2),round(top(4525,y),2)] for y in range(NORTH-1,END-1,-4)]);out_=lambda x,y:4494<x<4528 and END-2<y<NORTH+3;keep_=[i for i,q in enumerate(C['trees']) if not out_(*q[:2])];C['omad']=sum(i<C['omad'] for i in keep_)
    if 'liigid' in C:C['liigid']=''.join(C['liigid'][i] for i in keep_)
    C['trees']=[C['trees'][i] for i in keep_];q=C.get('parked',[]);C['parked']=[v for i in range(0,len(q),4) if not out_(q[i]/10,q[i+1]/10) for v in q[i:i+4]]
    # Majad, mis kaardil ulatuvad tunneli kohale, lõpevad selle seina taga: muidu paistaks nende keldrikorrus tunnelis.
    from shapely.geometry import Polygon,box
    way_=Polygon([(x-3.9,y) for x,y in side_(NO+'v')]+[(x+3.9,y) for x,y in side_(NO+'t')[::-1]]).buffer(0)
    for h in C['houses']:
        p=Polygon(np.array(h['p']).reshape(-1,2)).buffer(0)
        off=way_.buffer(2.2) if h.get('k')=='construction' else way_ # ehitusplatsi piire seisab majast väljaspool
        if p.intersects(off):
            q=p.difference(off);q=max(getattr(q,'geoms',[q]),key=lambda g:g.area).simplify(.05);print('maja tunneli kõrval',h.get('k'),round(p.area),round(q.area));h['p']=[round(v,2) for c in list(q.exterior.coords)[:-1] for v in c]
    json.dump(C,open(os.path.join(PUB,'linn%s.json'%NO),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print(C['tunnel'])
for file,old,k in sure:print('erinevus vanade liinide ääres (kuni 200 m)',file,'suurim m',np.abs(out-old)[k].max()/UNIT if k.any() else '-')
def finer(t):
    ax,ay,mw,mh=struct.unpack('<hhHH',t[:8]);m=mw*mh;q=np.frombuffer(t,'u1',m,8).astype(int)|np.frombuffer(t,'u1',m,8+m).astype(int)<<8;return ax,ay,np.cumsum(np.cumsum(q.astype('<i2').reshape(mh,mw),0,dtype='<i2'),1,dtype='<i2')/float(struct.unpack('<H',t[8+2*m:10+2*m])[0])
if NO=='42':
    # Laagna tee sõidab 5–7 m sügavuses paekivisse raiutud süvendis, mille nõlvad on ainult 10–15 m laiad: 16 m ruudustik teeks neist lauge oru.
    # Täpsem 4 m ruudustik (seni ainult Toompeal) ulatub sellepärast siin ka süvendi kohale; Toompeal on samad arvud mis teistel liinidel.
    ax,ay,hill=finer(tail);fx=np.arange(ax,8901,4);fy=np.arange(min(ay,-240),1301,4);more=np.zeros((len(fy),len(fx)));more[(ay-fy[0])//4:(ay-fy[0])//4+hill.shape[0],:hill.shape[1]]=hill
    keep=fx>=3560;GX,GY=np.meshgrid(fx[keep],fy);axes=[np.stack([p['x'],p['y'],p['half']],1) for p in K.values()];cut=np.concatenate([a[(a[:,0]>3600)&(a[:,0]<8800)&(a[:,1]<1140)] for a in axes]);every=np.concatenate(axes);lv=np.concatenate([map_coordinates(z,[(a[:,1]-Y0)/fine,(a[:,0]-X0)/fine],order=1,mode='nearest') for a in axes])
    way=np.concatenate([gaussian_filter1d(dtm(a[:,0],a[:,1]),5) for a in axes]);pts=np.stack([GX.ravel(),GY.ravel()],1);far=cKDTree(cut[:,:2]).query(pts,workers=8)[0].reshape(GX.shape);d,i=cKDTree(every[:,:2]).query(pts,k=3,workers=8);f=1/(d**2+4);road_=(way[i]*f).sum(1)/f.sum(1);w=np.clip((every[i[:,0],2]+8.5-d[:,0])/3,0,1).reshape(GX.shape)
    # Kolmes kohas on paekivi sein otse tee ääres (src/street.js, limestone): sinna maani on maa tee kõrgusel, tõus algab seina tagant.
    for k,a,b in(('42t',11412,11852),('42t',14300,14396),('42v',3400,3516)):
        p=np.stack([K[k]['x'],K[k]['y'],K[k]['half']],1)[a:b+1];t=np.gradient(p[:,:2],axis=0);t/=np.hypot(*t.T)[:,None];e,j=cKDTree(p[:,:2]).query(pts,workers=8);u=pts-p[j,:2];right=u[:,0]*t[j,1]-u[:,1]*t[j,0]
        w=np.where(((right>0)&(e<p[j,2]+11.8)&(j>0)&(j<b-a)).reshape(GX.shape),1,w)
    real=gaussian_filter(dtm(GX,GY),.6);real=real*(1-w)+road_.reshape(GX.shape)*w;rough=map_coordinates(out/float(UNIT),[(GY-Y0)/STEP,(GX-X0)/STEP],order=3,mode='nearest',prefilter=False)
    e=np.clip(np.minimum(np.minimum(GX-3560,8900-GX),np.minimum(GY-fy[0],fy[-1]-GY))/60,0,1)*np.clip((150-far)/50,0,1);e=e*e*(3-2*e);more[:,keep]+=np.where(np.isfinite(real),real-rough,0)*e
    q=np.round(more*100).astype('<i2');print('täpne ruudustik',q.shape,'suurim parandus m',more[:,keep].min().round(2),more[:,keep].max().round(2));e=q.copy();e[:,1:]-=q[:,:-1];g=e.copy();g[1:]-=e[:-1];tail=struct.pack('<hhHH',fx[0],fy[0],len(fx),len(fy))+g.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+struct.pack('<H',100)
if NO=='44':
    # Varraku sild läheb üle Laagna tee süvendi: 16 m ruudustik teeks sellest laia küüru. Siin on ka 4 m sammuga maapind: tee on sirge ühest kaldast teise
    # ja maa langeb alles ühe ruudu võrra silla servast eemal, et serv püsiks sirge. Silla küljed ja maariba nende all joonistab src/street.js (overpass).
    ax,ay,hill=finer(tail);BX=(7284,7580);BY=(732,936);fx=np.arange(ax,BX[1]+1,4);fy=np.arange(ay,max(ay+4*(hill.shape[0]-1),BY[1])+1,4);more=np.zeros((len(fy),len(fx)));more[:hill.shape[0],:hill.shape[1]]=hill
    GX,GY=np.meshgrid(fx[fx>=BX[0]],fy[fy>=BY[0]]);pts=np.stack([GX.ravel(),GY.ravel()],1);d,i=T.query(pts,k=3,workers=8);f=1/(d**2+1);road_=((level[i]*f).sum(1)/f.sum(1)).reshape(GX.shape);d=d[:,0].reshape(GX.shape)
    on=np.array([(7411,866),(7444.5,789)],float);u=(on[1]-on[0])/np.hypot(*(on[1]-on[0]));t=((pts-on[0])@u).reshape(GX.shape);long=np.hypot(*(on[1]-on[0]));deck=np.clip(np.minimum(t,long-t)/4+1,0,1)
    w=np.clip((10.4+3.1*deck-d)/(3-2*deck),0,1);real=gaussian_filter(dtm(GX,GY),.6);real=real*(1-w)+road_*w;rough=map_coordinates(out/float(UNIT),[(GY-Y0)/STEP,(GX-X0)/STEP],order=3,mode='nearest',prefilter=False)
    e=np.clip(np.minimum(np.minimum(GX-BX[0],BX[1]-GX),np.minimum(GY-BY[0],BY[1]-GY))/40,0,1);e=e*e*(3-2*e);more[np.ix_(fy>=BY[0],fx>=BX[0])]+=np.where(np.isfinite(real),real-rough,0)*e
    q=np.round(more*100).astype('<i2');print('täpne ruudustik',q.shape);g=q.copy();g[:,1:]-=q[:,:-1];gg=g.copy();gg[1:]-=g[:-1];tail=struct.pack('<hhHH',fx[0],fy[0],len(fx),len(fy))+gg.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+struct.pack('<H',100)
    # Sillal on ainult selle oma sõidutee ja kõnniteed (15,4 m laiuselt, ortofotolt), Laagna tee asfalt lõpeb silla kõrval. Kohad on 44v teljel nagu failis src/street.js.
    from shapely.geometry import Polygon;from shapely.ops import unary_union
    C=load('public','linn44.json');p=K['44v'];A=np.stack([p['x'],p['y']],1);g=np.gradient(A,axis=0);g/=np.hypot(*g.T)[:,None];off=lambda s,o:np.stack([A[s,0]+g[s,1]*o,A[s,1]-g[s,0]*o],1);band=lambda a,b:Polygon(np.concatenate([off(slice(7218,7290),a),off(slice(7218,7290),b)[::-1]])).buffer(0)
    hole=unary_union([band(5.8,17),band(-21,-9.6)]);side=unary_union([band(1.9,5.8),band(-9.6,-5.7)]);both=hole.union(side)
    shape=lambda q:Polygon(np.array(q[0]).reshape(-1,2),[np.array(h).reshape(-1,2) for h in q[1:]]).buffer(0);pack=lambda v:[[[round(float(c),2) for xy_ in list(r.coords)[:-1] for c in xy_] for r in (q.exterior,*q.interiors)] for q in getattr(v,'geoms',[v]) if q.geom_type=='Polygon' and q.area>.4]
    def trim(l,cutter,add=None):
        out_=[]
        for q in l:v=shape(q);out_+=pack(v.difference(cutter)) if v.intersects(cutter) else [q]
        return out_+(pack(add) if add is not None and not add.is_empty else [])
    from shapely.geometry import box
    for c in C['cells']:
        b_=box(c['i']*400,c['j']*400,c['i']*400+400,c['j']*400+400)
        if b_.intersects(both):c['asphalt']=trim(c['asphalt'],both);c['grass']=trim(c['grass'],both);c['walk']=trim(c['walk'],both,side.intersection(b_))
    C['kerbs']=trim(C['kerbs'],both);json.dump(C,open(os.path.join(PUB,'linn44.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
d=out.copy();d[:,1:]-=out[:,:-1];dd=d.copy();dd[1:]-=d[:-1];raw=struct.pack('<4sHHhhHH',b'KORG',out.shape[1],out.shape[0],X0,Y0,STEP,UNIT)+dd.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+tail
f=os.path.join(PUB,'korgus%s.bin'%NO);was=open(f,'rb').read() if os.path.exists(f) else b''
if not was or gzip.decompress(was)!=raw:was=gzip.compress(raw,9,mtime=0);open(f,'wb').write(was)
print('ruudustik',out.shape,'kõige kõrgem',out.max()/UNIT,'baite',len(was),'(korgus.bin',os.path.getsize(os.path.join(PUB,'korgus.bin')),')')
for k,p in K.items():
    h=map_coordinates(out/float(UNIT),[(np.array(p['y'])-Y0)/STEP,(np.array(p['x'])-X0)/STEP],order=3,mode='nearest',prefilter=False)
    if NO in('42','44'):ax,ay,more=finer(tail);h=h+map_coordinates(more,[(np.array(p['y'])-ay)/4,(np.array(p['x'])-ax)/4],order=1,cval=0)
    s=np.gradient(gaussian_filter(h,2));print(k,'kõrgus %.1f–%.1f'%(h.min(),h.max()),'järsim %.1f%%'%(100*np.abs(s).max()),'kohas',int(np.abs(s).argmax()))
# Majade kõrgused liini pakis samal pinnal, mille mäng ruudustikust teeb (Toompea nõlval koos sealse täpsema vahega).
if os.path.exists(os.path.join(ROOT,'andmed','linnad','majad'+NO,'majad.json')):
    from majakorgus import houses
    t=tail;ax,ay,mw,mh=struct.unpack('<hhHH',t[:8]);m=mw*mh;more=np.frombuffer(t,'u1',m,8).astype(int)|np.frombuffer(t,'u1',m,8+m).astype(int)<<8;more=np.cumsum(np.cumsum(more.astype('<i2').reshape(mh,mw),0,dtype='<i2'),1,dtype='<i2')/float(struct.unpack('<H',t[8+2*m:10+2*m])[0])
    if TUNNEL:ax,ay,more=ox,oy,hold/float(unit) # majad seisavad päris maapinnal, mitte tunneli põrandal
    def height(px,py):
        px=np.asarray(px,float);py=np.asarray(py,float);return map_coordinates(out/float(UNIT),[(py-Y0)/STEP,(px-X0)/STEP],order=3,mode='nearest',prefilter=False)+map_coordinates(more,[(py-ay)/4,(px-ax)/4],order=1,cval=0)
    houses(NO,height,(X0,Y0,X1,Y1),True)
