# Pakib Maa- ja Ruumiameti tekstuuriga hooned mängu jaoks: python tools/majad.py
# Enne: python tools/majad_lae.py. Tulemus: public/majad/*.webp ja majad.bin, lisaks kattuvad OSM-i majad.
import json,os,math,gzip,struct,glob,sys
NO=sys.argv[1] if len(sys.argv)>1 else '81';LAST='' if NO=='81' else NO # python tools/majad.py 84
import numpy as np
from PIL import Image
from pyproj import Transformer
from shapely.geometry import LineString,MultiLineString,MultiPoint,Point,Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
Image.MAX_IMAGE_PIXELS=None
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(ROOT,'andmed','majad');OUT=os.path.join(ROOT,'public','majad'+LAST)
os.makedirs(OUT,exist_ok=True)
for f in glob.glob(OUT+'/*'):os.remove(f)
K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%LAST),encoding='utf8'))
K.update(json.load(open(os.path.join(ROOT,'public','linn%s.json'%LAST),encoding='utf8')))
# Pildid jagatakse lehtedeks liini 81 telje järgi; teised liinid leiavad lehed samuti selle kaudu.
axes={k:LineString(list(zip(p['x'],p['y']))) for k,p in K['paths'].items()};axis=axes[NO+'v'];both=MultiLineString([a.simplify(.3) for a in axes.values()])
road=unary_union([LineString(list(zip(p['x'],p['y']))[::4]).buffer(sum(p['half'])/len(p['half'])) for p in K['paths'].values()])
sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import kesk
KESK=kesk(NO).buffer(60);AWAY=1e6
back=Transformer.from_crs(3301,4326,always_xy=True)
leaves=json.load(open(os.path.join(SRC,'lehed2%s.json'%(LAST and '_'+LAST))))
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
    if tex and open(tex,'rb').read(2)!=b'\xff\xd8':tex=None
    for one,(a,b) in zip(ids,fr):
        p=P[a*3:b*3+3]
        if len(p)<3:continue
        feats.append(dict(id=int(one),p=p,uv=uv[a*3:b*3+3],reg=reg[a*3:b*3+3],tex=tex))
# Üks maja on mudelis sageli mitmes tükis: katus eraldi ja iga suurem sein eraldi lapiku tükina. Kõik otsused
# (kas maja jääb, kus on maapind) tehakse terve maja kohta, muidu jäävad seinad vahelt ära ja katus hõljub.
whole={}
for f in feats:whole.setdefault(f['id'],[]).append(f)
houses_=[]
for own in whole.values():
    # Fotota hooned jäävad OSM-i kujule, sest seal on vähemalt aknad.
    if not any(f['tex'] for f in own):continue
    p=np.concatenate([f['p'] for f in own]);c=(p[:,:2].min(0)+p[:,:2].max(0))/2;d=both.distance(Point(c))
    if d>400 and not KESK.contains(Point(c)):continue
    # Põhiplaan: kõigi mittepüstiste kolmnurkade ühend.
    T=p[:,:2].reshape(-1,3,2);A=np.abs(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]))/2;plan=unary_union([Polygon(t).buffer(.02) for t in T[A>.02]]) if (A>.02).any() else MultiPoint(p[:,:2]).convex_hull
    houses_.append(dict(own=own,c=c,d=d,lo=p[:,2].min(),hi=p[:,2].max(),hull=plan))
feats=houses_
print('hooneid',len(feats),'mitmes tükis',sum(len(f['own'])>1 for f in feats))
# Maapinna kõrgus naabrite järgi, et korstnad ja katuseosad jääksid õigele kõrgusele.
C=np.array([f['c'] for f in feats]);L=np.array([f['lo'] for f in feats])
osm=[Polygon(np.array(h['p']).reshape(-1,2)).buffer(0) for h in K['houses']]+[Polygon(np.array(h[:-1]).reshape(-1,2)).buffer(0) for h in K['distant']];ot=STRtree(osm);gone=0
keep=[];bare=ragged=0
def walls(own):
    o=[]
    for g in own:
        T=g['p'].reshape(-1,3,3);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);l=np.linalg.norm(n,axis=1)
        for i in np.nonzero((l>1e-3)&(np.abs(n[:,2])<.3*l))[0]:t=T[i];o.append((max((LineString([t[k,:2],t[(k+1)%3,:2]]) for k in range(3)),key=lambda q:q.length),t[:,2].min(),t[:,2].max(),g,i))
    return o
for f in feats:
    near=np.hypot(*(C-f['c']).T)<55;base=np.percentile(L[near],20);f['base']=f['lo'] if f['lo']-base<2.6 else base
    f['near']=f['hull'].distance(both)
    if f['hull'].intersection(road).area>max(4,.12*f['hull'].area) and f['hi']-f['base']<40:continue
    if f['hull'].area<6:continue
    # Pärast pildistamist lammutatud majad: värskel kaardil neid enam ei ole.
    if f['hull'].area>40 and sum(osm[j].intersection(f['hull']).area for j in ot.query(f['hull']))<.12*f['hull'].area:gone+=1;continue
    # Allalaaditud ala serval võib osa seintest puudu olla: siis on terve OSM-i maja parem.
    seg=walls(f['own']);
    if f['near']>105 and f['hull'].area>20 and seg:
        e=max(getattr(f['hull'],'geoms',[f['hull']]),key=lambda q:q.area).simplify(.15).exterior
        if e.intersection(unary_union([q[0] for q in seg]).buffer(.6)).length<.85*e.length:ragged+=1;continue
    # Pildita seinad tulevad kaasa ainult seal, kus sama koha peal ei ole pildiga seina.
    seg=[q for q in seg if q[3]['tex']];at=STRtree([q[0].buffer(.35,cap_style=2) for q in seg])
    for g in f['own']:
        if g['tex']:continue
        g['bare']=[t for q,lo,hi,_,t in walls([g]) if q.length>.1 and q.intersection(unary_union([at.geometries[j] for j in at.query(q) if seg[j][1]-.5<(lo+hi)/2<seg[j][2]+.5])).length<.5*q.length];bare+=len(g['bare'])
    keep.append(f)
feats=keep
# Tänava kohal olev galerii või ühendus on mudelis maani: jalakäijate ja sõidutee kohalt tõstetakse see üles.
if not KESK.is_empty:
    from shapely.prepared import prep
    net=json.load(open(os.path.join(ROOT,'public','tanavad%s.json'%LAST),encoding='utf8'));lane=prep(unary_union([LineString(np.array(w[5]).reshape(-1,2)).buffer(max(1.2,w[4]/2-.9)) for w in net['ways'] if net['names'][w[0]]]));up=0
    for f in feats:
        if not KESK.contains(Point(f['c'])):continue
        for g in f['own']:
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
for f in [dict(g,base=h['base'],near=h['near'],c=h['c']) for h in feats for g in h['own']]:
    T=f['p'].reshape(-1,3,3);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(n,axis=1);ok=A>1e-3;n[ok]/=A[ok][:,None]
    U=f['uv'].reshape(-1,3,2);R=f['reg'].reshape(-1,3,4)[:,0]
    key=np.concatenate([np.round(R*4096),np.round(n*3)],1).astype(int);groups={}
    if not f['tex']:only=np.zeros(len(ok),bool);only[f['bare']]=True;ok&=only
    for i in np.nonzero(ok)[0]:groups.setdefault(tuple(key[i]),[]).append(i)
    s=axis.project(Point(f['c']))
    # Liinist kõrvale jäävad kesklinna majad lähevad omaette lehtedele ruutude kaupa ja laaditakse siis, kui troll lähedal on.
    f['away']=f['near']>95 and KESK.contains(Point(f['c']))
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
        if f['away']:dens=6.5 if up<.6 else 1.3
        # piksleid meetri kohta mõlemas suunas
        E1=t[:,1]-t[:,0];a1=u[:,1]-u[:,0];E2=t[:,2]-t[:,0];a2=u[:,2]-u[:,0];j=int(np.argmax(A[ix]))
        J=np.stack([a1[j],a2[j]],1)
        try:
            G=np.stack([E1[j],E2[j]],1)@np.linalg.inv(J);mw,mh=np.linalg.norm(G[:,0]),np.linalg.norm(G[:,1])
        except np.linalg.LinAlgError:mw=mh=math.sqrt(area/((hi-lo).prod()+1e-9))
        charts.append(dict(t=t,u=u,r=r,lo=lo,hi=hi,w=(hi[0]-lo[0])*mw*dens,h=(hi[1]-lo[1])*mh*dens,tex=f['tex'],s=s,up=up,own=f['id']))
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
    I=image(c['tex']);W,H=I.size;r=c['r'];x0,x1=(r[0]+(r[2]-r[0])*c['lo'][0])*W,(r[0]+(r[2]-r[0])*c['hi'][0])*W;y0,y1=(r[1]+(r[3]-r[1])*c['lo'][1])*H,(r[1]+(r[3]-r[1])*c['hi'][1])*H
    w=int(min(max(3,c['w']),max(3,(x1-x0)*1.15),1500));h=int(min(max(3,c['h']),max(3,(y1-y0)*1.15),1500))
    im=I.resize((w,h),Image.LANCZOS if w<x1-x0 else Image.BICUBIC,(max(0,x0),max(0,y0),min(W,max(x1,x0+1)),min(H,max(y1,y0+1))))
    if c['up']<.6:
        # Varjus pildistatud seinad heledamaks, et tänav ei oleks laiguline.
        a=np.asarray(im).astype(float);m=a.mean();g=min(1.7,max(.9,104/max(m,1)))
        a=a*g;a=np.where(a>200,200+(a-200)*.45,a);im=Image.fromarray(np.clip(a,0,255).astype('u1'))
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
buf=bytearray();meta=[];X0,Y0=(-4200.,-4200.) if NO=='81' else tuple(min(c['t'][...,i].min() for c in charts)-5 for i in(0,1));Q=.11 if NO=='81' else max(.11,math.ceil(max(c['t'][...,i].max()-o for c in charts for i,o in((0,X0),(1,Y0)))/65500*1000)/1000)
for i,pg in enumerate(sheets):
    h=min(S,2**math.ceil(math.log2(max(64,pg['y']))));pg['im'].crop((0,0,S,h)).save(os.path.join(OUT,'a%d.webp'%i),quality=70 if pg['charts'][0]['s']<AWAY else 56,method=6)
    P=[];U=[]
    for c in pg['charts']:
        x,y,w,hh=c['at'];k=(np.clip(c['u'],c['lo'],c['hi'])-c['lo'])/(c['hi']-c['lo']);q=np.stack([(x+.5+k[...,0]*(w-1))/S,(y+.5+k[...,1]*(hh-1))/h],-1)
        P.append(c['t'].reshape(-1,3));U.append(q.reshape(-1,2))
    P=np.concatenate(P);U=np.concatenate(U);P[:,2]=np.maximum(P[:,2],-.4)
    p=np.round((P-[X0,Y0,-1])/Q);assert p.min()>=0 and p.max()<65536,(p.min(),p.max());meta.append(len(P));buf+=p.astype('<u2').tobytes()+np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes()
open(os.path.join(OUT,'majad.bin'),'wb').write(gzip.compress(bytes(buf),9))
# OSM-i majad, mida fotomudelites ei ole
tree=STRtree([f['hull'] for f in feats]);hull=[f['hull'] for f in feats]
def covered(p):
    return sum(hull[j].intersection(p).area for j in tree.query(p))>.3*p.area
fill=[i for i,h in enumerate(K['houses']) if not covered(Polygon(np.array(h['p']).reshape(-1,2)).buffer(0))]
far=[i for i,h in enumerate(K['distant']) if not covered(Polygon(np.array(h[:-1]).reshape(-1,2)).buffer(0))]
json.dump(dict(origin=[round(float(X0),3),round(float(Y0),3),-1],step=Q,counts=meta,at=where,span=span,fill=fill,far=far),open(os.path.join(OUT,'majad.json'),'w'),separators=(',',':'))
print('lehti',len(sheets),'tippe',sum(meta),'MB',sum(os.path.getsize(f) for f in glob.glob(OUT+'/*'))/1e6,'OSM-ist',len(fill),len(far))
