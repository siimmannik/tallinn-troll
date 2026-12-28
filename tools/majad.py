# Pakib Maa- ja Ruumiameti tekstuuriga hooned mängu jaoks: python tools/majad.py
# Enne: python tools/majad_lae.py. Tulemus on liini oma pakk andmed/linnad/majad<liin> (*.webp ja majad.bin, lisaks kattuvad OSM-i majad);
# seda ei panda hoidlasse, vaid tools/ruudud.py viib sealt ühisesse hoidlasse public/majad ainult selle, mida seal veel ei ole.
# python tools/majad.py 84 lisa: olemasolevad lehed jäävad puutumata ja juurde tehakse ainult seinad, mis varem kaduma läksid
# (lisa.bin ja lehed viimase järel). Uue linna jaoks ei ole seda vaja: seinad tulevad kohe kaasa.
# Lisalehtedele lähevad ka allpool nimetatud parandused; vana pinna numbrid jäävad siis faili majad.json (skip) ja mäng jätab need vahele.
import json,os,math,gzip,struct,glob,sys
# Ajutised asjad, mis pildistamise ajal maja ees olid: x, y, x, y ja kõrgus.
GONE=[(1992.4,254.3,2001.7,262.6,6.3)] # ehituse kate Kaubamaja tagumise maja ees
# Seinad, mille pildi ees on naabermaja katus: seina keskpaik ja siis pildi osad (vasak, ülemine, parem, alumine), kust ja kuhu kopeerida.
MEND=[(370.1,177.9,((.6,.44,1,1),((.2,.44,.6,1),(0,.44,.2,1))))]
# Kesklinna majad, mis on lähemalt näha, kui oma ruudu lehe tihedus lubab (hoone number lähteandmetes).
SHARP={26472,28282,26427,26523,26426,28303,28283,28269,26593,26351,26387,26359}
# Linnahall: kaardil on ta mahajäetud ehitis ilma kõrguseta ja osa välisjoonest on trepid, mitte seinad.
SURE={26245}
MORE='lisa' in sys.argv;NO=next((a for a in sys.argv[1:] if a!='lisa'),'81') # python tools/majad.py 84
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from kesk import kesk,ALAD
ALA,LINE=ALAD.get(NO,(None,NO));LAST='' if LINE=='81' else LINE # python tools/majad.py hariduse: ainult majad, mida ühelgi liinil veel ei ole (tools/korval.py)
# Hiljem lisatud linnad pakitakse terve maja kaupa: kõik maja tükid (ka pildita seinad) jäävad või kaovad koos.
WHOLE=NO not in('81','84','83','72')
import numpy as np,shapely
from PIL import Image
from pyproj import Transformer
from shapely.geometry import LineString,MultiLineString,MultiPoint,Point,Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
Image.MAX_IMAGE_PIXELS=None
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(ROOT,'andmed','majad');OUT=os.path.join(ROOT,'andmed','linnad','majad'+NO)
os.makedirs(OUT,exist_ok=True)
if MORE:
    OLD=json.load(open(os.path.join(OUT,'majad.json')));OLD.pop('more',None);OLD.pop('skip',None)
    for f in glob.glob(OUT+'/a*.webp'):
        if int(os.path.basename(f)[1:-5])>=len(OLD['counts']):os.remove(f)
else:
    for f in glob.glob(OUT+'/*'):os.remove(f)
K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%LAST),encoding='utf8'))
K.update(json.load(open(os.path.join(ROOT,'public','linn%s.json'%LAST),encoding='utf8')))
# Pildid jagatakse lehtedeks liini 81 telje järgi; teised liinid leiavad lehed samuti selle kaudu.
axes={k:LineString(list(zip(p['x'],p['y']))) for k,p in K['paths'].items()};axis=axes[LINE+'v'];both=MultiLineString([a.simplify(.3) for a in axes.values()])
road=unary_union([LineString(list(zip(p['x'],p['y']))[::4]).buffer(sum(p['half'])/len(p['half'])) for p in K['paths'].values()])
KESK=ALA or kesk(NO).buffer(60);AWAY=1e6
back=Transformer.from_crs(3301,4326,always_xy=True)
leaves=json.load(open(os.path.join(SRC,'lehed2%s.json'%(('_'+NO) if ALA else LAST and '_'+LAST))))
feats=[]
for n in leaves:
    m=n['mesh'];g=open(os.path.join(SRC,'g2_%d.bin'%m['geometry']['resource']),'rb').read()
    V,F=struct.unpack('<II',g[:8]);o=8
    def take(t,c,k):
        global o
        a=np.frombuffer(g,t,V*c if k else F*c,o);o+=a.nbytes;return a
    pos=take('<f4',3,1).reshape(-1,3).astype(float)+np.array(n['obb']['center']);take('<f4',3,1);uv=take('<f4',2,1).reshape(-1,2).astype(float);take('u1',4,1)
    reg=take('<u2',4,1).reshape(-1,4)/65535. if m['geometry']['definition']==1 else np.tile([0,0,1,1.],(V,1))
    ids=take('<u8',1,0);fr=take('<u4',2,0).reshape(-1,2)
    lon,lat=back.transform(pos[:,0],pos[:,1]);P=np.stack([(lon-24.72)*56750,(lat-59.433)*111400,pos[:,2]],1)
    tex=os.path.join(SRC,'t2_%d.jpg'%m['material']['resource']) if 'resource' in m.get('material',{}) else None
    # Fotota hooned jäävad OSM-i kujule, sest seal on vähemalt aknad.
    if not tex or open(tex,'rb').read(2)!=b'\xff\xd8':
        if not WHOLE:continue
        tex=None
    for i,(a,b) in zip(ids,fr):
        p=P[a*3:b*3+3]
        if len(p)<3:continue
        if WHOLE:feats.append(dict(id=int(i),p=p,uv=uv[a*3:b*3+3],reg=reg[a*3:b*3+3],tex=tex));continue
        c=p[:,:2].mean(0);d=both.distance(Point(c))
        if d>400 and not KESK.contains(Point(c)):continue
        feats.append(dict(id=int(i),p=p,uv=uv[a*3:b*3+3],reg=reg[a*3:b*3+3],tex=tex,d=d,c=c,lo=p[:,2].min(),hi=p[:,2].max()))
# Üks maja on mudelis sageli mitmes tükis: katus eraldi ja iga suurem sein eraldi lapiku tükina. Kõik otsused
# (kas maja jääb, kus on maapind) tehakse terve maja kohta, muidu jäävad seinad vahelt ära ja katus hõljub.
if WHOLE:
    whole={}
    for f in feats:whole.setdefault(f['id'],[]).append(f)
    houses_=[]
    if ALA:from korval import missing,SUNK;want=missing(NO);print('pildita maju',len(want),flush=True);wt=STRtree(want)
    for own in whole.values():
        # Fotota hooned jäävad OSM-i kujule, sest seal on vähemalt aknad.
        if not any(f['tex'] for f in own):continue
        p=np.concatenate([f['p'] for f in own]);c=(p[:,:2].min(0)+p[:,:2].max(0))/2
        if ALA and not len(wt.query(MultiPoint(p[:,:2]).envelope)):continue
        d=both.distance(Point(c))
        if d>400 and not KESK.contains(Point(c)):continue
        # Põhiplaan: kõigi mittepüstiste kolmnurkade ühend.
        T=p[:,:2].reshape(-1,3,2);A=np.abs(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]))/2;plan=unary_union([Polygon(t).buffer(.02) for t in T[A>.02]]) if (A>.02).any() else MultiPoint(p[:,:2]).convex_hull
        houses_.append(dict(id=own[0]['id'],own=own,c=c,d=d,lo=p[:,2].min(),hi=p[:,2].max(),hull=plan))
    feats=houses_
    print('hooneid',len(feats),'mitmes tükis',sum(len(f['own'])>1 for f in feats))
else:
    print('hooneid',len(feats))
    for f in feats:f['hull']=MultiPoint(f['p'][:,:2]).convex_hull
# Maapinna kõrgus naabrite järgi, et korstnad ja katuseosad jääksid õigele kõrgusele.
C=np.array([f['c'] for f in feats]);L=np.array([f['lo'] for f in feats])
if NO in('5','2','16','36','63','11','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44'):
    from scipy.ndimage import map_coordinates
    to=Transformer.from_crs(4326,3301,always_xy=True);sheets=[]
    for f in sorted(glob.glob(os.path.join(ROOT,'andmed','korgus','?????.tif'))):
        i=Image.open(f);t=i.tag_v2[33922];z=np.asarray(i).astype(float);z[z<-50]=0;sheets.append((z,t[3],t[4]))
    def dtm(p):
        X,Y=to.transform(24.72+p[:,0]/56750,59.433+p[:,1]/111400);low=np.inf
        for z,x0,y1 in sheets:
            u=(X-x0)/5-.5;v=(y1-Y)/5-.5;k=(u>=-.5)&(u<999.5)&(v>=-.5)&(v<999.5)
            if k.any():low=min(low,map_coordinates(z,[v[k],u[k]],order=1,mode='nearest').min())
        return low
osm=[Polygon(np.array(h['p']).reshape(-1,2)).buffer(0) for h in K['houses']]+[Polygon(np.array(h[:-1]).reshape(-1,2)).buffer(0) for h in K['distant']]+(want if ALA else []);ot=STRtree(osm);gone=0
keep=[];thin=[];bare=ragged=0
def walls(own):
    o=[]
    for g in own:
        T=g['p'].reshape(-1,3,3);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);l=np.linalg.norm(n,axis=1)
        for i in np.nonzero((l>1e-3)&(np.abs(n[:,2])<.3*l))[0]:t=T[i];o.append((max((LineString([t[k,:2],t[(k+1)%3,:2]]) for k in range(3)),key=lambda q:q.length),t[:,2].min(),t[:,2].max(),g,i))
    return o
for f in feats:
    near=np.hypot(*(C-f['c']).T)<55;base=np.percentile(L[near],20)
    # Liinidel 5, 2 ja 16 (kallakud Sossimäel, Nõmme, Lasnamäe ja Mustamäe serval) ütleb maapinna kõrgusmudel ise, muidu jääks 43 maja õhku rippuma.
    if NO in('5','2','16','36','63','11','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44'):base=min(f['lo'],dtm(np.concatenate([g['p'] for g in f['own']])[:,:2]))
    f['base']=f['lo'] if ALA or f['lo']-base<2.6 else base # kõrvaltänaval ja nõlval on iga maja oma kõrgusel
    if ALA:f['base']+=max([d for x,y,d in SUNK.get(NO,()) if f['hull'].contains(Point(x,y))],default=0)
    f['near']=f['hull'].distance(both)
    if ALA and not any(want[j].intersection(f['hull']).area>.3*min(want[j].area,f['hull'].area) for j in wt.query(f['hull'])):continue
    # Viru keskuse alt sõidab liin 34 läbi (src/viru.js); teletorn, laulukaar ja klooster on failis src/pirita.js.
    if NO=='34' and any(f['hull'].distance(Point(p))<r for p,r in(((9501.4,4256.9),9),((4902,1298),9),((4970.3,1334.4),4),((6588,3735),20))):continue
    if f['hull'].intersection(road).area>max(4,.12*f['hull'].area) and f['hi']-f['base']<40 and not(NO in('34','44') and f['hull'].distance(Point(2072,385))<15):continue
    if f['hull'].area<6:
        if not WHOLE:thin.append(f)
        continue
    # Pärast pildistamist lammutatud majad: värskel kaardil neid enam ei ole.
    if f['hull'].area>40 and sum(osm[j].intersection(f['hull']).area for j in ot.query(f['hull']))<.12*f['hull'].area and not(NO=='73' and f['id'] in SURE):gone+=1;continue
    if WHOLE:
        # Allalaaditud ala serval võib osa seintest puudu olla: siis on terve OSM-i maja parem.
        seg=walls(f['own']);
        if (f['near']>105 or NO in('T4','T2','T1','T5','T6')) and not(NO=='73' and f['id'] in SURE) and f['hull'].area>20 and seg:
            e=max(getattr(f['hull'],'geoms',[f['hull']]),key=lambda q:q.area).simplify(.15).exterior
            # Kui suur osa välisjoonest on seinale lähemal kui 0,6 m: punktid iga 20 cm järel.
            pts=shapely.points([e.interpolate(t).coords[0] for t in np.arange(0,e.length,.2)]);hit=STRtree([q[0] for q in seg]).query(pts,predicate='dwithin',distance=.6)[0]
            if len(np.unique(hit))<.85*len(pts):ragged+=1;continue
        # Pildita seinad tulevad kaasa ainult seal, kus sama koha peal ei ole pildiga seina.
        seg=[q for q in seg if q[3]['tex']];at=STRtree([q[0].buffer(.35,cap_style=2) for q in seg])
        for g in f['own']:
            if g['tex']:continue
            g['bare']=[t for q,lo,hi,_,t in walls([g]) if q.length>.1 and q.intersection(unary_union([at.geometries[j] for j in at.query(q) if seg[j][1]-.5<(lo+hi)/2<seg[j][2]+.5])).length<.5*q.length];bare+=len(g['bare'])
    keep.append(f)
slab=[]
for x0,y0,x1,y1,h in GONE:
    for h_ in keep:
      if h_['hull'].distance(Point((x0+x1)/2,(y0+y1)/2))>5:continue
      for f in h_['own'] if WHOLE else [h_]:
        if f.get('bare'):continue
        T=f['p'].reshape(-1,3,3)-[0,0,h_['base']];k=((T>[x0,y0,-9])&(T<[x1,y1,h])).all((1,2));slab+=T[k].mean(1).tolist();e=np.repeat(~k,3);f['p'],f['uv'],f['reg']=f['p'][e],f['uv'][e],f['reg'][e]
# Suur sein on vahel omaette tükk ja pealtvaates ainult joon: ta jääb alles, kui sama maja muud osad on alles.
kin={}
for f in keep:
    if f['id'] not in kin or f['hull'].area>kin[f['id']]['hull'].area:kin[f['id']]=f
alone=[]
for f in thin:
    T=f['p'].reshape(-1,3,3);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(n,axis=1)/2
    if f['id'] in kin and A.sum()>3:f['kin']=kin[f['id']];f['base']=f['kin']['base'];alone.append(f)
print('eraldi seinu',len(alone),'m²',round(sum(np.linalg.norm(np.cross(*(f['p'].reshape(-1,3,3)[:,k]-f['p'].reshape(-1,3,3)[:,0] for k in(1,2))),axis=1).sum()/2 for f in alone)))
mend=lambda f:any(f['hull'].distance(Point(m[0],m[1]))<2 for m in MEND)
feats=alone+[f for f in keep if mend(f) or f['id'] in SHARP] if MORE else keep+alone;# Tänava kohal olev galerii või ühendus on mudelis maani: jalakäijate ja sõidutee kohalt tõstetakse see üles.
if not KESK.is_empty:
    from shapely.prepared import prep
    net=json.load(open(os.path.join(ROOT,'public','tanavad%s.json'%LAST),encoding='utf8'));lane=prep(unary_union([LineString(np.array(w[5]).reshape(-1,2)).buffer(max(1.2,w[4]/2-.9)) for w in net['ways'] if net['names'][w[0]]]));up=0
    for f in feats:
        if not KESK.contains(Point(f['c'])):continue
        for g in f['own'] if WHOLE else [f]:
            P=g['p'];low=P[:,2]<f['base']+5.2
            for i in np.nonzero(low)[0]:
                if lane.contains(Point(P[i,:2])):P[i,2]=f['base']+5.2;up+=1
    print('tänava kohalt tõstetud tippe',up)
print('serval poolik',ragged,'pildita seina kolmnurki',bare);print('lammutatud',gone,'alles',len(feats),'kõrgused',np.percentile(L,[2,50,98]))
# Kaardid: sama hoone, sama pildiala ja sama suunaga pinnad.
def islands(ix,U):
    # Jaga grupp tükkideks, mille pildialad kokku ei puutu.
    B=np.concatenate([U[ix].min(1)-5e-4,U[ix].max(1)+5e-4],1);own=list(range(len(ix)))
    def root(i):
        while own[i]!=i:own[i]=own[own[i]];i=own[i]
        return i
    for i in range(len(ix)):
        hit=np.nonzero((B[:i,0]<=B[i,2])&(B[:i,2]>=B[i,0])&(B[:i,1]<=B[i,3])&(B[:i,3]>=B[i,1]))[0]
        for j in hit:own[root(int(j))]=root(i)
    out={}
    for i in range(len(ix)):out.setdefault(root(i),[]).append(ix[i])
    return out.values()
charts=[]
for f in [dict(g,base=h['base'],near=h['near'],c=h['c']) for h in feats for g in h['own']] if WHOLE else feats:
    T=f['p'].reshape(-1,3,3);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(n,axis=1);ok=A>1e-3;n[ok]/=A[ok][:,None]
    U=f['uv'].reshape(-1,3,2);R=f['reg'].reshape(-1,3,4)[:,0]
    key=np.concatenate([np.round(R*4096),np.round(n*3)],1).astype(int);groups={}
    if not f['tex']:only=np.zeros(len(ok),bool);only[f['bare']]=True;ok&=only
    for i in np.nonzero(ok)[0]:groups.setdefault(tuple(key[i]),[]).append(i)
    s=axis.project(Point(f['c']))
    # Liinist kõrvale jäävad kesklinna majad lähevad omaette lehtedele ruutude kaupa ja laaditakse siis, kui troll lähedal on.
    f['away']=(f['near']>95 or bool(ALA)) and KESK.contains(Point(f['c']))
    if f['away']:s=AWAY+(int(f['c'][0]//230)*40+int(f['c'][1]//230)+20)*1000
    for k,ix in [(k,part) for k,g in groups.items() for part in islands(g,U)]:
        t=T[ix].copy();t[...,2]-=f['base'];u=U[ix].copy();r=R[ix[0]];u-=np.floor(u.reshape(-1,2).min(0)+1e-4);up=abs(n[ix[0]][2])
        if t[...,2].max()<-.5:continue
        # Reisijale nähtamatud põrandad välja.
        if n[ix[0]][2]<-.8:continue
        lo,hi=u.reshape(-1,2).min(0),np.minimum(u.reshape(-1,2).max(0),1.)
        if hi[0]-lo[0]<1e-5 or hi[1]-lo[1]<1e-5:hi=np.maximum(hi,lo+1e-3)
        area=A[ix].sum()/2;d=f['near']
        dens=(18 if d<50 else 10 if d<110 else 4.5 if d<220 else 2.5) if up<.6 else (4 if d<60 else 2)
        if f['away']:dens=(14 if f['id'] in SHARP or ALA else 6.5) if up<.6 else 4 if ALA else 1.3
        c0=t.reshape(-1,3).mean(0);fix=next((m[2] for m in MEND if up<.3 and math.hypot(c0[0]-m[0],c0[1]-m[1])<1.5 and area>200),None)
        if MORE and 'kin' not in f and not fix and not(f['away'] and f['id'] in SHARP and up<.6):continue
        # piksleid meetri kohta mõlemas suunas
        E1=t[:,1]-t[:,0];a1=u[:,1]-u[:,0];E2=t[:,2]-t[:,0];a2=u[:,2]-u[:,0];j=int(np.argmax(A[ix]))
        J=np.stack([a1[j],a2[j]],1)
        try:
            G=np.stack([E1[j],E2[j]],1)@np.linalg.inv(J);mw,mh=np.linalg.norm(G[:,0]),np.linalg.norm(G[:,1])
        except np.linalg.LinAlgError:mw=mh=math.sqrt(area/((hi-lo).prod()+1e-9))
        charts.append(dict(t=t,u=u,r=r,lo=lo,hi=hi,w=(hi[0]-lo[0])*mw*dens,h=(hi[1]-lo[1])*mh*dens,tex=f['tex'],s=s,up=up,kin=f.get('kin'),fix=fix,own=f['id']))
print('kaarte',len(charts))
cache={}
def image(p):
    if p not in cache:
        if len(cache)>40:cache.clear()
        cache[p]=Image.open(p).convert('RGB')
    return cache[p]
tone={}
for c in sorted(charts,key=lambda c:(not c['tex'],c['tex'] or '')):
    # Pildita sein saab sama maja ülejäänud seinte keskmise värvi.
    if not c['tex']:v=tone.get(c['own']);c['im']=Image.new('RGB',(4,4),tuple(int(round(q/v[1])) for q in v[0]) if v else (190,186,178));continue
    if not c['tex']:c['im']=Image.new('RGB',(4,4),(190,186,178));continue
    I=image(c['tex']);W,H=I.size;r=c['r'];x0,x1=(r[0]+(r[2]-r[0])*c['lo'][0])*W,(r[0]+(r[2]-r[0])*c['hi'][0])*W;y0,y1=(r[1]+(r[3]-r[1])*c['lo'][1])*H,(r[1]+(r[3]-r[1])*c['hi'][1])*H
    w=int(min(max(3,c['w']),max(3,(x1-x0)*1.15),1500));h=int(min(max(3,c['h']),max(3,(y1-y0)*1.15),1500))
    im=I.resize((w,h),Image.LANCZOS if w<x1-x0 else Image.BICUBIC,(max(0,x0),max(0,y0),min(W,max(x1,x0+1)),min(H,max(y1,y0+1))))
    if c['up']<.6:
        # Varjus pildistatud seinad heledamaks, et tänav ei oleks laiguline.
        a=np.asarray(im).astype(float);m=a.mean();g=min(1.7,max(.9,104/max(m,1)))
        a=a*g;a=np.where(a>200,200+(a-200)*.45,a);im=Image.fromarray(np.clip(a,0,255).astype('u1'))
    if c['fix']:
        w,h=im.size;box=lambda q:tuple(round(v*(w,h)[i%2]) for i,v in enumerate(q));src=im.crop(box(c['fix'][0]))
        for q in c['fix'][1]:b=box(q);im.paste(src.crop((src.width-(b[2]-b[0]),0,src.width,src.height)).resize((b[2]-b[0],b[3]-b[1])),b[:2])
    c['im']=im
    if c['up']<.6:a=c['w']*c['h'];v=tone.setdefault(c['own'],[np.zeros(3),0]);v[0]+=a*np.asarray(c['im'].resize((1,1),Image.BOX)).reshape(3);v[1]+=a
# Riiulpakkimine lõikude kaupa, nii et üks pilt katab ühe tänavajupi.
S=2048;charts.sort(key=lambda c:c['s']);sheets=[]
def pack(group):
    group.sort(key=lambda c:-c['im'].size[1]);page=None;done=[]
    for c in group:
        w,h=c['im'].size;w+=4;h+=4;spot=None
        for pg in done:
            for sh in pg['shelves']:
                if sh['h']>=h and sh['h']<=h*1.5+4 and sh['x']+w<=S:spot=(pg,sh);break
            if not spot and pg['y']+h<=S:
                sh=dict(x=0,y=pg['y'],h=h);pg['shelves'].append(sh);pg['y']+=h;spot=(pg,sh)
            if spot:break
        if not spot:
            pg=dict(im=Image.new('RGB',(S,S),(150,148,142)),shelves=[dict(x=0,y=0,h=h)],y=h,charts=[]);done.append(pg);spot=(pg,pg['shelves'][0])
        pg,sh=spot;x,y=sh['x']+2,sh['y']+2;sh['x']+=w;iw,ih=c['im'].size
        pg['im'].paste(c['im'].resize((iw+4,ih+4)),(x-2,y-2));pg['im'].paste(c['im'],(x,y));c['at']=(x,y,iw,ih);pg['charts'].append(c);c['im']=None
    return done
span=400.;bins={}
for c in charts:bins.setdefault(int(c['s']//span),[]).append(c)
where=[]
for b in sorted(bins):
    done=pack(bins[b]);sheets+=done;where+=[round(b*span)]*len(done)
buf=bytearray();meta=[];first=len(OLD['counts']) if MORE else 0;X0,Y0=(-4200.,-4200.) if NO=='81' else tuple(min(c['t'][...,i].min() for c in charts)-5 for i in(0,1));Q=.11 if NO=='81' else max(.11,math.ceil(max(c['t'][...,i].max()-o for c in charts for i,o in((0,X0),(1,Y0)))/65500*1000)/1000)
if MORE:(X0,Y0),Q=OLD['origin'][:2],OLD['step'];refs=[]
for i,pg in enumerate(sheets,first):
    h=min(S,2**math.ceil(math.log2(max(64,pg['y']))));pg['im'].crop((0,0,S,h)).save(os.path.join(OUT,'a%d.webp'%i),quality=(62 if NO in('73','T3','40','34','T4','10','42','T2','T1','T5','T6','44') else 70) if pg['charts'][0]['s']<AWAY else 56,method=6)
    P=[];U=[]
    for c in pg['charts']:
        x,y,w,hh=c['at'];k=(np.clip(c['u'],c['lo'],c['hi'])-c['lo'])/(c['hi']-c['lo']);q=np.stack([(x+.5+k[...,0]*(w-1))/S,(y+.5+k[...,1]*(hh-1))/h],-1)
        P.append(c['t'].reshape(-1,3));U.append(q.reshape(-1,2))
    P=np.concatenate(P);U=np.concatenate(U);P[:,2]=np.maximum(P[:,2],-.4)
    p=np.round((P-[X0,Y0,-1])/Q);assert p.min()>=0 and p.max()<65536,(p.min(),p.max());meta.append(len(P));buf+=p.astype('<u2').tobytes()+np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes()
if MORE:
    # Iga lisasein seisab samal kõrgusel nagu tema maja: kaasa läheb ühe olemasoleva kolmnurga number.
    from scipy.spatial import cKDTree
    raw=gzip.decompress(open(os.path.join(OUT,'majad.bin'),'rb').read());at=0;mid=[];skip={};off=np.concatenate([[0],np.cumsum(OLD['counts'])//3]);worst=0
    for n in OLD['counts']:mid.append((np.frombuffer(raw,'<u2',n*3,at).reshape(-1,3,3)*Q+[X0,Y0,-1]).mean(1));at+=n*10
    tree=cKDTree(np.concatenate(mid));far=0
    for pg in sheets:
        for c in pg['charts']:
            if not c['kin']:
                d,j=tree.query(c['t'].mean(1),k=2);worst=max(worst,float(d[:,0].max()));refs+=j[:,0].tolist()
                for e in j[:,0]:s=int(np.searchsorted(off,e,'right'))-1;skip.setdefault(s,set()).add(int(e-off[s]))
                continue
            k=c['kin'];m=k['p'].reshape(-1,3,3).mean(1)-[0,0,k['base']];d,j=tree.query(m);b=int(np.argmin(d));far=max(far,d[b]);refs+=[int(j[b])]*len(c['t'])
    open(os.path.join(OUT,'lisa.bin'),'wb').write(gzip.compress(bytes(buf)+np.array(refs,'<u4').tobytes(),9));OLD['more']=dict(counts=meta,at=where)
    for c in slab:
        for e in tree.query_ball_point(c,.12):s=int(np.searchsorted(off,e,'right'))-1;skip.setdefault(s,set()).add(int(e-off[s]))
    OLD['skip']={s:sorted(v) for s,v in skip.items()};print('vahele',sum(map(len,skip.values())),'suurim viga m',round(worst,2))
    json.dump(OLD,open(os.path.join(OUT,'majad.json'),'w'),separators=(',',':'))
    print('lisalehti',len(sheets),'tippe',sum(meta),'viide m',round(float(far),2),'MB',sum(os.path.getsize(os.path.join(OUT,'a%d.webp'%i)) for i in range(first,first+len(sheets)))/1e6);raise SystemExit
open(os.path.join(OUT,'majad.bin'),'wb').write(gzip.compress(bytes(buf),9))
# OSM-i majad, mida fotomudelites ei ole
tree=STRtree([f['hull'] for f in feats]);hull=[f['hull'] for f in feats]
def covered(p):
    return sum(hull[j].intersection(p).area for j in tree.query(p))>.3*p.area
fill=[i for i,h in enumerate(K['houses']) if not(NO in('T4','T2','T1','T5','T6') and h.get('k')=='bridge') and not covered(Polygon(np.array(h['p']).reshape(-1,2)).buffer(0))]
far=[i for i,h in enumerate(K['distant']) if not covered(Polygon(np.array(h[:-1]).reshape(-1,2)).buffer(0))]
json.dump(dict(origin=[round(float(X0),3),round(float(Y0),3),-1],step=Q,counts=meta,at=where,span=span,fill=fill,far=far),open(os.path.join(OUT,'majad.json'),'w'),separators=(',',':'))
print('lehti',len(sheets),'tippe',sum(meta),'MB',sum(os.path.getsize(f) for f in glob.glob(OUT+'/*'))/1e6,'OSM-ist',len(fill),len(far))
