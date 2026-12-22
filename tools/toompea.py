# Toompea ja vanalinn taustaks: python tools/toompea.py
# Enne: python tools/majad_lae.py 0 toompea ja tools/majad.py kõigi liinide jaoks. Pärast: python tools/korgus.py.
# Tulemus: public/toompea/a*.webp, toompea.bin (majad ja paekallas) ja toompea.json (mida OSM-ist mitte joonistada, puud).
# Iga seinapinna pildi suurus tuleb sellest, kui lähedalt teda mõnelt trolliliinilt üldse näha on.
import json,os,math,gzip,struct,glob,sys,numpy as np
from collections import defaultdict
from numba import njit
from PIL import Image
from pyproj import Transformer
from scipy.ndimage import gaussian_filter,distance_transform_edt
from scipy.spatial import cKDTree
from shapely.geometry import MultiPoint,Point,Polygon
from shapely.strtree import STRtree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(ROOT,'andmed','majad');OUT=os.path.join(ROOT,'public','toompea');os.makedirs(OUT,exist_ok=True)
for f in glob.glob(OUT+'/*'):
    if not f.endswith('korgus.bin'):os.remove(f)
sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import TOOMPEA
back=Transformer.from_crs(3301,4326,always_xy=True);to=Transformer.from_crs(4326,3301,always_xy=True)
towns=('','84','83');K={n:json.load(open(os.path.join(ROOT,'public','kaart%s.json'%n),encoding='utf8')) for n in towns};C={n:json.load(open(os.path.join(ROOT,'public','linn%s.json'%n),encoding='utf8')) for n in towns};M={n:json.load(open(os.path.join(ROOT,'public','majad','liin%s.json'%(n or '81')))) for n in towns}
HILL=Polygon([(925,215),(985,190),(1190,205),(1215,360),(1290,540),(1290,640),(1130,640),(1020,560),(925,430)])
# ---- Maapind 1 m mudelist (kaardileht 63843, sama allikas nagu tools/korgus.py)
from kalju import ground,cliffs,weight,X1,Y1,z1,AX0,AY0
# ---- Majad. Kõrgused jäävad meetriteks merepinnast.
feats=[]
for n in json.load(open(os.path.join(SRC,'lehed2_toompea.json'))):
    m=n['mesh'];r=m.get('material',{}).get('resource');tex=os.path.join(SRC,'t2_%s.jpg'%r)
    if r is None or not os.path.exists(tex) or open(tex,'rb').read(2)!=b'\xff\xd8':continue
    g=open(os.path.join(SRC,'g2_%d.bin'%m['geometry']['resource']),'rb').read();V,F=struct.unpack('<II',g[:8]);o=8
    pos=np.frombuffer(g,'<f4',V*3,o).reshape(-1,3).astype(float)+np.array(n['obb']['center']);o+=V*24;uv=np.frombuffer(g,'<f4',V*2,o).reshape(-1,2).astype(float);o+=V*12
    if m['geometry']['definition']==1:reg=np.frombuffer(g,'<u2',V*4,o).reshape(-1,4)/65535.;o+=V*8
    else:reg=np.tile([0,0,1,1.],(V,1))
    ids=np.frombuffer(g,'<u8',F,o);o+=F*8;fr=np.frombuffer(g,'<u4',F*2,o).reshape(-1,2);lon,lat=back.transform(pos[:,0],pos[:,1]);P=np.stack([(lon-24.72)*56750,(lat-59.433)*111400,pos[:,2]],1)
    for i,(a,b) in zip(ids,fr):
        p=P[a*3:b*3+3]
        if len(p)>2:feats.append(dict(id=int(i),p=p.copy(),uv=uv[a*3:b*3+3],reg=reg[a*3:b*3+3],tex=tex))
# Üks maja on mitmes tükis ja sirge sein omaette tükk, mille alla maapinda ei jää: kõik otsused tehakse maja, mitte tüki kohta.
part=defaultdict(list)
for f in feats:part[f['id']].append(f)
for l in part.values():
    P=np.concatenate([f['p'] for f in l]);h=MultiPoint(P[:,:2]).convex_hull
    for f in l:f['hull']=h;f['tall']=np.ptp(P[:,2])
feats=[f for f in feats if f['hull'].area>5 and TOOMPEA.contains(f['hull'].centroid)]
# Mis mõne liini piltidel juba on, seda siia teist korda ei võeta.
osm={};shot=[];bare=[]
for n in towns:
    F,G=set(M[n]['fill']),set(M[n]['far']);osm[n]=[]
    for key,skip,L in(('fill',F,C[n]['houses']),('far',G,C[n]['distant'])):
        for i,h in enumerate(L):
            q=Polygon(np.array(h['p'] if key=='fill' else h[:-1]).reshape(-1,2)).buffer(0)
            if not q.intersects(TOOMPEA.buffer(60)):continue
            if i in skip:osm[n].append((key,i,q))
            else:shot.append(q)
T0=STRtree(shot);on=lambda T,L,h:sum(L[j].intersection(h).area for j in T.query(h))
feats=[f for f in feats if on(T0,shot,f['hull'])<.3*f['hull'].area]
# Pärast pildistamist lammutatud majad ja ajutised asjad: värskel kaardil neid ei ole. Idapoolset vanalinna (ka Olevistet) mängu kaardil polegi, seal ei saa nii kontrollida.
allo=[q for n in towns for _,_,q in osm[n]];T1=STRtree(allo);feats=[f for f in feats if f['hull'].area<40 or f['hull'].centroid.x>1460 or on(T1,allo,f['hull'])>.1*f['hull'].area]
print('hooneid',len({f['id'] for f in feats}),'tükke',len(feats),'kolmnurki',sum(len(f['p']) for f in feats)//3)
# ---- Kust on mida näha
eyes=set()
for n in towns:
    for p in K[n]['paths'].values():
        x,y=np.array(p['x'][::25]),np.array(p['y'][::25]);k=np.hypot(x-1050,y-400)<1000
        for a,b in zip(x[k],y[k]):eyes.add((round(a/15)*15,round(b/15)*15))
eyes=np.array(sorted(eyes),float);print('vaatekohti',len(eyes))
ez=ground(eyes[:,0],eyes[:,1])
tri=np.concatenate([f['p'] for f in feats]).reshape(-1,3,3);own=np.repeat(np.arange(len(feats)),[len(f['p'])//3 for f in feats])
gx,gy=np.meshgrid(np.arange(800,1720,6.),np.arange(60,980,6.));gz=ground(gx,gy);g=np.stack([gx,gy,gz-.3],-1);land=np.concatenate([np.stack([g[:-1,:-1],g[:-1,1:],g[1:,1:]],2).reshape(-1,3,3),np.stack([g[:-1,:-1],g[1:,1:],g[1:,:-1]],2).reshape(-1,3,3)])
@njit(cache=True)
def draw(T,W,H,f,Z,I):
    for k in range(len(T)):
        if T[k,0,2]<1 or T[k,1,2]<1 or T[k,2,2]<1:continue
        a,b,c=T[k];ax,ay,bx,by,cx,cy=W/2+f*a[0]/a[2],H-f*a[1]/a[2],W/2+f*b[0]/b[2],H-f*b[1]/b[2],W/2+f*c[0]/c[2],H-f*c[1]/c[2]
        D=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
        if abs(D)<1e-9:continue
        for y in range(max(0,int(min(ay,by,cy))),min(H-1,int(max(ay,by,cy)))+1):
            for x in range(max(0,int(min(ax,bx,cx))),min(W-1,int(max(ax,bx,cx)))+1):
                u=((x+.5-ax)*(cy-ay)-(y+.5-ay)*(cx-ax))/D;v=((bx-ax)*(y+.5-ay)-(by-ay)*(x+.5-ax))/D
                if u<0 or v<0 or u+v>1:continue
                z=(1-u-v)/a[2]+u/b[2]+v/c[2]
                if z>Z[y,x]:Z[y,x]=z;I[y,x]=k
near=np.full(len(tri),1e9);count=np.zeros(len(tri),int);mid=tri.mean(1);every=np.concatenate([tri,land])
for (x,y),z in zip(eyes,ez):
    # Kaks silmakõrgust, kaks suunda: mäe ja vanalinna (Oleviste) poole.
    for up,to_x,to_y in((3.,1120,440),(8.,1120,440),(3.,1560,860),(8.,1560,860)):
        d=np.array([to_x-x,to_y-y]);d/=np.hypot(*d);R=every-np.array([x,y,z+up]);cam=np.stack([R[...,0]*d[1]-R[...,1]*d[0],R[...,2]+.12*(R[...,0]*d[0]+R[...,1]*d[1]),R[...,0]*d[0]+R[...,1]*d[1]],-1)
        W,H=3200,700;Z=np.zeros((H,W));I=np.full((H,W),-1);draw(cam,W,H,W/2/math.tan(1.05),Z,I);i,c=np.unique(I[(I>=0)&(I<len(tri))],return_counts=True)
        count[i]+=c;near[i]=np.minimum(near[i],np.hypot(mid[i,0]-x,mid[i,1]-y))
seen=np.bincount(own,count,len(feats));whole=defaultdict(float)
for f,n in zip(feats,seen):whole[f['id']]+=n
hull=[f['hull'] for f in feats]
keep=np.array([whole[f['id']]>6 or HILL.contains(f['hull'].centroid) for i,f in enumerate(feats)]);print('näha hooneid',keep.sum(),'pindu',(count>0).mean())
# ---- Pildid. Maamärgid (kirikud, linnus, tornid, linnamüür) eraldi lehtedele: öösel valgustatud, akendeta.
special=[Point(980,315),Point(1098,305),Point(1080,455),Point(1277,332),Point(1190,335),Point(1175,290),Point(1187,245),Point(1207,190),Point(1342,751),Point(1290,775)]
def landmark(f):
    h=f['hull'];H=f['tall'];x,y=h.centroid.x,h.centroid.y;return any(h.buffer(1).contains(q) for q in special) or h.area<140 and H>15 or H>55 or f['id'] in(6,20,108) or 1255<x<1320 and 700<y<880 and h.area<900 and H>9
def islands(ix,U):
    B=np.concatenate([U[ix].min(1)-5e-4,U[ix].max(1)+5e-4],1);root=list(range(len(ix)))
    def r(i):
        while root[i]!=i:root[i]=root[root[i]];i=root[i]
        return i
    for i in range(len(ix)):
        for j in np.nonzero((B[:i,0]<=B[i,2])&(B[:i,2]>=B[i,0])&(B[:i,1]<=B[i,3])&(B[:i,3]>=B[i,1]))[0]:root[r(int(j))]=r(i)
    out={}
    for i in range(len(ix)):out.setdefault(r(i),[]).append(ix[i])
    return out.values()
# Toomkiriku kiiver ja Nevski kuplid on tegelikult tumedad, aga fotol kuldsed või taeva värvi.
def dusky(t,up):
    x,y,z=t.reshape(-1,3).mean(0);return math.hypot(x-1064.5,y-453.4)<9 and z>66 and 2 or math.hypot(x-1098,y-305)<30 and z>71 and up>.15
charts=[];at=0
for fi,f in enumerate(feats):
    q=len(f['p'])//3;N,D=count[at:at+q],near[at:at+q];at+=q
    if not keep[fi]:continue
    T=f['p'].reshape(-1,3,3);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(n,axis=1);ok=A>1e-3;n[ok]/=A[ok][:,None];U=f['uv'].reshape(-1,3,2);R=f['reg'].reshape(-1,3,4)[:,0]
    key=np.concatenate([np.round(R*4096),np.round(n*3)],1).astype(int);groups={};mark=landmark(f)
    for i in np.nonzero(ok)[0]:groups.setdefault(tuple(key[i]),[]).append(i)
    for ix in [p for g in groups.values() for p in islands(g,U)]:
        if n[ix[0]][2]<-.8 or T[ix][...,2].max()<ground(*T[ix].reshape(-1,3)[:,:2].mean(0)[:,None])[0]-1:continue
        up=abs(n[ix[0]][2]);c=N[ix].sum();area=A[ix].sum()/2
        # Kust teda ei näe, seal piisab värvist.
        dens=.6 if c<4 else min(7.5,max(1.5,1600/D[ix].min())) if up<.6 else min(3,max(1.2,700/D[ix].min()))
        if c<4 and (area<8 or up<.6 and not HILL.contains(Point(T[ix[0]][0][:2]))):continue
        if mark and c>=4:dens*=1.15
        u=U[ix].copy();r=R[ix[0]];u-=np.floor(u.reshape(-1,2).min(0)+1e-4);lo,hi=u.reshape(-1,2).min(0),np.minimum(u.reshape(-1,2).max(0),1.)
        if (hi-lo).min()<1e-5:hi=np.maximum(hi,lo+1e-3)
        t3=T[ix];E1=t3[:,1]-t3[:,0];a1=u[:,1]-u[:,0];E2=t3[:,2]-t3[:,0];a2=u[:,2]-u[:,0];j=int(np.argmax(A[ix]))
        try:G=np.stack([E1[j],E2[j]],1)@np.linalg.inv(np.stack([a1[j],a2[j]],1));mw,mh=np.linalg.norm(G[:,0]),np.linalg.norm(G[:,1])
        except np.linalg.LinAlgError:mw=mh=math.sqrt(area/((hi-lo).prod()+1e-9))
        charts.append(dict(t=t3,n=N[ix],u=u,r=r,lo=lo,hi=hi,w=(hi[0]-lo[0])*mw*dens,h=(hi[1]-lo[1])*mh*dens,tex=f['tex'],up=up,mark=mark,dark=dusky(T[ix],up)))
P0=np.concatenate([f['p'] for f in feats]).reshape(-1,3,3);wall=lambda T:(np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2).sum()
print('nähtavat pinda m2',int(wall(P0[count>0])),'sellest lehtedel',int(sum(wall(c['t'][c['n']>0]) for c in charts)));print('kaarte',len(charts),'kolmnurki',sum(len(c['t']) for c in charts),'Mpix',sum(c['w']*c['h'] for c in charts)/1e6)
last=None
for c in sorted(charts,key=lambda c:c['tex']):
    if last!=c['tex']:last=c['tex'];I=Image.open(last).convert('RGB')
    W,H=I.size;r=c['r'];x0,x1=[(r[0]+(r[2]-r[0])*v)*W for v in(c['lo'][0],c['hi'][0])];y0,y1=[(r[1]+(r[3]-r[1])*v)*H for v in(c['lo'][1],c['hi'][1])]
    w=int(min(max(2,round(c['w'])),max(2,(x1-x0)*1.1),1000));h=int(min(max(2,round(c['h'])),max(2,(y1-y0)*1.1),1000))
    m=I.resize((w,h),Image.LANCZOS if w<x1-x0 else Image.BICUBIC,(max(0,x0),max(0,y0),min(W,max(x1,x0+1)),min(H,max(y1,y0+1))))
    a=np.asarray(m).astype(float)
    if c['up']<.6:
        # Põhja- ja läänesein on pildistatud sinakas varjus.
        m=a.mean((0,1))+1;shade=min(1,max(0,(118-m.mean())/45))*min(1,max(0,(m[2]/m[0]-.86)/.14));a=a*(1+shade*np.array([.13,.02,-.13]));g=min(1.9,max(.92,(112+16*shade)/max(a.mean(),1)));a=a*g;a=np.where(a>200,200+(a-200)*.45,a)
    if c['dark']==2 and a[...,0].mean()<1.14*a[...,2].mean():c['dark']=0
    if c['dark']:a=a.mean(2,keepdims=True)*np.array([.40,.41,.42])+10
    c['im']=Image.fromarray(np.clip(a,0,255).astype('u1'))
S=2048;sheets=[];b=1
for mark in(False,True):
    page=None
    for c in sorted((c for c in charts if c['mark']==mark),key=lambda c:-c['im'].size[1]):
        w,h=c['im'].size;w+=2*b;h+=2*b;spot=None
        for pg in(q for q in sheets if q['mark']==mark):
            for sh in pg['shelves']:
                if h<=sh['h']<=h*1.3+3 and sh['x']+w<=S:spot=(pg,sh);break
            if not spot and pg['y']+h<=S:sh=dict(x=0,y=pg['y'],h=h);pg['shelves'].append(sh);pg['y']+=h;spot=(pg,sh)
            if spot:break
        if not spot:pg=dict(im=Image.new('RGB',(S,S),(150,146,138)),shelves=[dict(x=0,y=0,h=h)],y=h,charts=[],mark=mark);sheets.append(pg);spot=(pg,pg['shelves'][0])
        pg,sh=spot;x,y=sh['x']+b,sh['y']+b;sh['x']+=w;iw,ih=c['im'].size;pg['im'].paste(c['im'].resize((iw+2*b,ih+2*b)),(x-b,y-b));pg['im'].paste(c['im'],(x,y));c['at']=(x,y,iw,ih);pg['charts'].append(c)
O=np.array([900,100,0]);Q=.03;parts=[];meta=[]
def put(P,U):
    # Ühesugused nurgad üks kord; kõrgem ja madalam bait eraldi pakivad paremini.
    p=np.round((P-O)/Q).astype(int);assert p.min()>=0 and p.max()<65536,(p.min(0),p.max(0));v=np.concatenate([p,np.round(np.clip(U,0,1)*65535).astype(int)],1);uniq,inv=np.unique(v,axis=0,return_inverse=True);inv=inv.ravel();first={};order=[]
    for i in inv:
        if i not in first:first[i]=len(order);order.append(i)
    v=uniq[order];ix=np.array([first[i] for i in inv]);assert len(v)<65536 or True
    return v,ix
def store(kind,v,ix):
    d=np.diff(v,axis=0,prepend=0)%65536;e=(ix-np.maximum.accumulate(ix)-0);e=np.diff(ix,prepend=0);e=((e<<1)^(e>>63))
    b4=e.astype('<u4').view('u1').reshape(-1,4).T.tobytes();parts.append(d.astype('<u2').T.reshape(-1).copy().view('u1').reshape(5,-1,2).transpose(0,2,1).tobytes()+b4);meta.append([kind,len(v),len(ix)])
# ---- Paekallas: 2 m võrk järsu koha ümber. Tasasel serval on ortofoto värv ja see lõpeb maapinna sees.
near=np.concatenate([np.stack([p['x'],p['y']],1)[::3] for n in towns for p in K[n]['paths'].values()]);far=distance_transform_edt(~cliffs(near));L=far[::2,::2]<np.where(z1>gaussian_filter(z1,9)+1.2,4.5,9.6)[::2,::2];inner=far[::2,::2]
zz=np.where(inner<2.5,z1[::2,::2],gaussian_filter(z1,.8)[::2,::2])+.12;gx,gy=X1[::2,::2],Y1[::2,::2];zz=np.where(inner>=7.6,zz-.6*(inner-7.6),zz);cell=L[:-1,:-1]&L[1:,:-1]&L[:-1,1:]&L[1:,1:]
photo={(i,j):np.asarray(Image.open(os.path.join(ROOT,'public','street','maa_%d_%d.webp'%(i,j))).convert('RGB').resize((200,200),Image.BOX)) for i in(2,3) for j in(0,1)}
num=np.full(L.shape,-1);use=np.zeros(L.shape,bool)
for a,b in((0,0),(1,0),(0,1),(1,1)):use[a:a+cell.shape[0],b:b+cell.shape[1]]|=cell
num[use]=np.arange(use.sum());ix=[]
for j,i in np.argwhere(cell):
    a,b,c,d=num[j,i],num[j,i+1],num[j+1,i+1],num[j+1,i];ix+=[a,b,c,a,c,d] if abs(zz[j,i]-zz[j+1,i+1])<abs(zz[j,i+1]-zz[j+1,i]) else [a,b,d,b,c,d]
def tone(x,y):
    c=photo.get((int(x//400),int(y//400)));v=c[min(199,int((400-y%400)/2)),min(199,int(x%400/2))] if c is not None else (110,115,85);return v
rgb=np.array([tone(x,y) for x,y in zip(gx[use],gy[use])]);P=np.stack([gx[use],gy[use],zz[use]],1);v=np.concatenate([np.round((P-O)/Q).astype(int)+[2000,3334,0],(rgb[:,:2]*[1,256]).sum(1)[:,None],rgb[:,2:3]],1);assert v.min()>=0,v.min(0);store('kalju',v,np.array(ix));print('kalju kolmnurki',len(ix)//3)
for i,pg in enumerate(sheets):
    h=min(S,2**math.ceil(math.log2(max(64,pg['y']))));pg['im'].crop((0,0,S,h)).save(os.path.join(OUT,'a%d.webp'%i),quality=66 if pg['mark'] else 60,method=6);P=[];U=[]
    for c in pg['charts']:
        x,y,w,hh=c['at'];k=(np.clip(c['u'],c['lo'],c['hi'])-c['lo'])/(c['hi']-c['lo']);P.append(c['t'].reshape(-1,3));U.append(np.stack([(x+.5+k[...,0]*(w-1))/S,(y+.5+k[...,1]*(hh-1))/h],-1).reshape(-1,2))
    store('mark' if pg['mark'] else 'maja',*put(np.concatenate(P),np.concatenate(U)))
raw=b''.join(parts);z=gzip.compress(raw,9);open(os.path.join(OUT,'toompea.bin'),'wb').write(z)
# ---- Mida OSM-i kastidest asendatakse. Mäe pealt kaovad kõik.
mine=[h for h,k in zip(hull,keep) if k];T2=STRtree(mine);drop={}
for n in towns:
    o=drop[n or '81']=dict(fill=[],far=[])
    for key,i,q in osm[n]:
        if HILL.contains(q.representative_point()) or on(T2,mine,q)>.3*q.area:o[key].append(i)
    print(n or '81','OSM-ist ära',len(o['fill']),len(o['far']),'jääb',len(osm[n])-len(o['fill'])-len(o['far']))
# ---- Puud nõlvadel: roheline ja ebaühtlane laik ortofotol (sama mis tools/maapind.py), mitte majade ja kalju kohal.
S0=400;N=800;q=10;known=[p for n in towns for p in C[n]['trees']];kt=cKDTree(known);new=[];houses=STRtree(shot+allo);HH=shot+allo;rng=np.random.default_rng(5);road=cKDTree(np.concatenate([np.stack([p['x'],p['y']],1) for n in towns for p in K[n]['paths'].values()]));grid=[]
water=[Polygon(np.array(p[0]).reshape(-1,2)).buffer(1) for n in towns for c in C[n]['cells'] for p in c['water']];soft=[Polygon(np.array(p[0]).reshape(-1,2),[np.array(h).reshape(-1,2) for h in p[1:]]).buffer(0) for n in towns for c in C[n]['cells'] for p in c['asphalt']];HT=STRtree(water+soft);HL=water+soft
WOOD=Polygon([(850,180),(925,60),(1330,60),(1330,200),(1230,215),(1215,330),(1300,540),(1310,660),(1240,700),(1000,700),(850,480)])
for i in(2,3):
    for j in(0,1):
        L3=np.asarray(Image.open(os.path.join(ROOT,'public','street','maa_%d_%d.webp'%(i,j))).convert('RGB')).astype('f4');L=L3.mean(2);bx=lambda a:a.reshape(N//q,q,N//q,q).mean((1,3));mean=bx(L);var=np.sqrt(np.maximum(0,bx(L*L)-mean**2));green=bx(L3[...,1]-L3[...,2]);cand=np.argwhere((var>14)&(green>12)&(mean<150));rng.shuffle(cand)
        for b_,a_ in cand:
            x=i*S0+(a_+.5)*q/N*S0+rng.uniform(-1,1);y=(j+1)*S0-(b_+.5)*q/N*S0+rng.uniform(-1,1);p=Point(x,y)
            if not WOOD.contains(p) or road.query((x,y))[0]<60 or kt.query((x,y))[0]<6.5 or any(math.hypot(x-u,y-v)<7 for u,v in new):continue
            if any(HH[k].distance(p)<2.5 for k in houses.query(p.buffer(3))) or any(HL[k].contains(p) for k in HT.query(p)):continue
            e=ground([x-2,x+2,x,x],[y,y,y-2,y+2])
            if np.ptp(e)>6:continue
            new.append([round(x,1),round(y,1)])
print('puid juurde',len(new))
json.dump(dict(parts=meta,origin=O.tolist(),step=Q,drop=drop,trees=[v for p in new for v in p]),open(os.path.join(OUT,'toompea.json'),'w'),separators=(',',':'))
print('lehti',[(p['mark'],p['y']) for p in sheets],'kolmnurki',sum(m[2] for m in meta)//3,'tippe',sum(m[1] for m in meta),'bin',len(z),'kokku MB',sum(os.path.getsize(f) for f in glob.glob(OUT+'/*'))/1e6)
