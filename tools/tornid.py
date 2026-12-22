# Kõrghooned ja Narva maantee põhjakülg eraldi pakis: python tools/tornid.py
# Enne: python tools/majad_lae.py 0 tornid ja tools/majad.py kõigi liinide jaoks.
# Liini oma lehed tulevad alles maja lähedal; need siin on väikese pildiga, paistavad kaugele ja lähevad peitu, kui päris leht kohal on.
# Tulemus: public/tornid/a*.webp, tornid.bin ja tornid.json (majad; iga linna kohta oma lehed ja OSM-i majad, mida mitte joonistada).
import json,os,math,gzip,struct,glob,sys,numpy as np
from collections import defaultdict
from PIL import Image
from pyproj import Transformer
from shapely.geometry import MultiPoint,Polygon,Point,LineString,MultiLineString
from shapely.strtree import STRtree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=os.path.join(ROOT,'andmed','majad');OUT=os.path.join(ROOT,'public','tornid');os.makedirs(OUT,exist_ok=True)
for f in glob.glob(OUT+'/*'):os.remove(f)
sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import TORNID
TALL=45;back=Transformer.from_crs(3301,4326,always_xy=True);towns=('','83')
K={n:json.load(open(os.path.join(ROOT,'public','kaart%s.json'%n),encoding='utf8')) for n in towns};C={n:json.load(open(os.path.join(ROOT,'public','linn%s.json'%n),encoding='utf8')) for n in towns};M={n:json.load(open(os.path.join(ROOT,'public','majad'+n,'majad.json'))) for n in towns}
lines=MultiLineString([LineString(list(zip(p['x'],p['y']))[::6]) for n in towns for p in K[n]['paths'].values()])
part=defaultdict(list)
for n in json.load(open(os.path.join(SRC,'lehed2_tornid.json'))):
    m=n['mesh'];r=m.get('material',{}).get('resource');tex=os.path.join(SRC,'t2_%s.jpg'%r)
    if r is None or not os.path.exists(tex) or open(tex,'rb').read(2)!=b'\xff\xd8':continue
    g=open(os.path.join(SRC,'g2_%d.bin'%m['geometry']['resource']),'rb').read();V,F=struct.unpack('<II',g[:8]);o=8
    pos=np.frombuffer(g,'<f4',V*3,o).reshape(-1,3).astype(float)+np.array(n['obb']['center']);o+=V*24;uv=np.frombuffer(g,'<f4',V*2,o).reshape(-1,2).astype(float);o+=V*12
    if m['geometry']['definition']==1:reg=np.frombuffer(g,'<u2',V*4,o).reshape(-1,4)/65535.;o+=V*8
    else:reg=np.tile([0,0,1,1.],(V,1))
    ids=np.frombuffer(g,'<u8',F,o);o+=F*8;fr=np.frombuffer(g,'<u4',F*2,o).reshape(-1,2);lon,lat=back.transform(pos[:,0],pos[:,1]);P=np.stack([(lon-24.72)*56750,(lat-59.433)*111400,pos[:,2]],1)
    for i,(a,b) in zip(ids,fr):
        if b>a:part[int(i)].append(dict(p=P[a*3:b*3+3],uv=uv[a*3:b*3+3],reg=reg[a*3:b*3+3],tex=tex))
# Liinide lehtede kolmnurgad: millisel lehel seesama maja juba on.
mids={};osm={}
for n in towns:
    raw=gzip.decompress(open(os.path.join(ROOT,'public','majad'+n,'majad.bin'),'rb').read());at=0;T=[];S=[];o=M[n]['origin'];q=M[n]['step']
    for i,c in enumerate(M[n]['counts']):T.append((np.frombuffer(raw,'<u2',c*3,at).reshape(-1,3,3)*q+o).mean(1));S+=[i]*(c//3);at+=c*10
    mids[n]=np.concatenate(T),np.array(S);L=[]
    for key,A in(('fill',C[n]['houses']),('far',C[n]['distant'])):
        for i in M[n][key]:L.append((key,i,Polygon(np.array(A[i]['p'] if key=='fill' else A[i][:-1]).reshape(-1,2)).buffer(0)))
    osm[n]=[l for l in L if l[2].intersects(TORNID.buffer(80))]
houses=[]
for i,l in part.items():
    P=np.concatenate([f['p'] for f in l]);h=MultiPoint(P[:,:2]).convex_hull;base=P[:,2].min();H=P[:,2].max()-base
    if h.area<60 or H<8 or not TORNID.contains(h.centroid):continue
    own={};box={};need=False;known=False
    for n in towns:
        T,S=mids[n];k=(T[:,0]>h.bounds[0])&(T[:,0]<h.bounds[2])&(T[:,1]>h.bounds[1])&(T[:,1]<h.bounds[3])&(T[:,2]>4);inside=np.array([h.contains(Point(p[:2])) for p in T[k]],bool) if k.any() else np.zeros(0,bool);s,c=np.unique(S[k][inside],return_counts=True)
        own[n]=[int(a) for a,b in zip(s,c) if b>=.04*c.sum()] if c.sum()>.3*len(P)/3/3 else [];box[n]=[(k,j,q) for k,j,q in osm[n] if q.intersection(h).area>.4*q.area];known|=bool(own[n] or box[n])
    d=h.distance(lines)
    # Madalaid võetakse ainult siis, kui neil liinil pilti ei ole ja nad on pildil nähtavad.
    use=[n for n in towns if (H>=TALL or not own[n] and (H>=24 or d<330)) and d<900]
    if not use or not known and H<20:continue
    use=towns # ka seal, kus oma leht tuleb: kuni selle tulekuni on muidu tühi koht
    houses.append(dict(id=i,l=l,h=h,base=base,H=H,own=own,box=box,use=use,d=d))
houses.sort(key=lambda b:-b['H']);print('maju',len(houses))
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
charts=[]
for hi_,b in enumerate(houses):
    for f in b['l']:
        T=f['p'].reshape(-1,3,3)-[0,0,b['base']];n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(n,axis=1);ok=A>1e-3;n[ok]/=A[ok][:,None];U=f['uv'].reshape(-1,3,2);R=f['reg'].reshape(-1,3,4)[:,0]
        key=np.concatenate([np.round(R*4096),np.round(n*3)],1).astype(int);groups={}
        for i in np.nonzero(ok)[0]:groups.setdefault(tuple(key[i]),[]).append(i)
        for ix in [p for g in groups.values() for p in islands(g,U)]:
            if n[ix[0]][2]<-.8 or T[ix][...,2].max()<.5:continue
            up=abs(n[ix[0]][2]);area=A[ix].sum()/2;c=T[ix].reshape(-1,3).mean(0);d=max(60,lines.distance(Point(c[:2])));dens=min(7,max(1.4,1000/d)) if up<.6 else 1.
            u=U[ix].copy();r=R[ix[0]];u-=np.floor(u.reshape(-1,2).min(0)+1e-4);lo,hi=u.reshape(-1,2).min(0),np.minimum(u.reshape(-1,2).max(0),1.)
            if (hi-lo).min()<1e-5:hi=np.maximum(hi,lo+1e-3)
            t=T[ix];E1=t[:,1]-t[:,0];a1=u[:,1]-u[:,0];E2=t[:,2]-t[:,0];a2=u[:,2]-u[:,0];j=int(np.argmax(A[ix]))
            try:G=np.stack([E1[j],E2[j]],1)@np.linalg.inv(np.stack([a1[j],a2[j]],1));mw,mh=np.linalg.norm(G[:,0]),np.linalg.norm(G[:,1])
            except np.linalg.LinAlgError:mw=mh=math.sqrt(area/((hi-lo).prod()+1e-9))
            charts.append(dict(b=hi_,t=t,u=u,r=r,lo=lo,hi=hi,w=(hi[0]-lo[0])*mw*dens,h=(hi[1]-lo[1])*mh*dens,tex=f['tex'],up=up))
last=None
for c in sorted(charts,key=lambda c:c['tex']):
    if last!=c['tex']:last=c['tex'];I=Image.open(last).convert('RGB')
    W,H=I.size;r=c['r'];x0,x1=[(r[0]+(r[2]-r[0])*v)*W for v in(c['lo'][0],c['hi'][0])];y0,y1=[(r[1]+(r[3]-r[1])*v)*H for v in(c['lo'][1],c['hi'][1])]
    w=int(min(max(2,round(c['w'])),max(2,(x1-x0)*1.1),1000));h=int(min(max(2,round(c['h'])),max(2,(y1-y0)*1.1),1000));m=I.resize((w,h),Image.LANCZOS if w<x1-x0 else Image.BICUBIC,(max(0,x0),max(0,y0),min(W,max(x1,x0+1)),min(H,max(y1,y0+1))))
    if c['up']<.6:a=np.asarray(m).astype(float);g=min(1.7,max(.9,104/max(a.mean(),1)));a=a*g;a=np.where(a>200,200+(a-200)*.45,a);m=Image.fromarray(np.clip(a,0,255).astype('u1'))
    c['im']=m
S=2048;sheets=[]
for c in sorted(charts,key=lambda c:-c['im'].size[1]):
    w,h=c['im'].size;w+=2;h+=2;spot=None
    for pg in sheets:
        for sh in pg['shelves']:
            if h<=sh['h']<=h*1.3+3 and sh['x']+w<=S:spot=(pg,sh);break
        if not spot and pg['y']+h<=S:sh=dict(x=0,y=pg['y'],h=h);pg['shelves'].append(sh);pg['y']+=h;spot=(pg,sh)
        if spot:break
    if not spot:pg=dict(im=Image.new('RGB',(S,S),(150,146,138)),shelves=[dict(x=0,y=0,h=h)],y=h,no=len(sheets));sheets.append(pg);spot=(pg,pg['shelves'][0])
    pg,sh=spot;x,y=sh['x']+1,sh['y']+1;sh['x']+=w;iw,ih=c['im'].size;pg['im'].paste(c['im'].resize((iw+2,ih+2)),(x-1,y-1));pg['im'].paste(c['im'],(x,y));c['at']=(pg['no'],x,y,iw,ih)
high=[min(S,2**math.ceil(math.log2(max(64,pg['y'])))) for pg in sheets]
for i,pg in enumerate(sheets):pg['im'].crop((0,0,S,high[i])).save(os.path.join(OUT,'a%d.webp'%i),quality=62,method=6)
# Ühe maja ühe lehe kolmnurgad järjest: [leht, tippe].
O=np.array([1800,-500,-1.]);Q=.03;buf=[];out=[]
for k,b in enumerate(houses):
    runs=[]
    for i in range(len(sheets)):
        mine=[c for c in charts if c['b']==k and c['at'][0]==i]
        if not mine:continue
        P=[];U=[]
        for c in mine:
            _,x,y,w,hh=c['at'];e=(np.clip(c['u'],c['lo'],c['hi'])-c['lo'])/(c['hi']-c['lo']);P.append(c['t'].reshape(-1,3));U.append(np.stack([(x+.5+e[...,0]*(w-1))/S,(y+.5+e[...,1]*(hh-1))/high[i]],-1).reshape(-1,2))
        P=np.concatenate(P);U=np.concatenate(U);P[:,2]=np.maximum(P[:,2],-.4);p=np.round((P-O)/Q);assert p.min()>=0 and p.max()<65536,(p.min(0),p.max(0));v=np.concatenate([p,np.round(np.clip(U,0,1)*65535)],1).astype(int);buf.append(v);runs+=[i,len(P)]
    h=b['h'].minimum_rotated_rectangle.exterior.coords
    out.append(dict(at=[round(v) for p in list(h)[:4] for v in p],top=round(b['H']),runs=runs,own={n or '81':b['own'][n] for n in b['use']}))
v=np.concatenate(buf);d=np.diff(v,axis=0,prepend=0)%65536;raw=d.astype('<u2').T.reshape(-1).copy().view('u1').reshape(5,-1,2).transpose(0,2,1).tobytes();open(os.path.join(OUT,'tornid.bin'),'wb').write(gzip.compress(raw,9))
drop={n or '81':{k:sorted({j for b in houses if n in b['use'] for kk,j,_ in b['box'][n] if kk==k}) for k in('fill','far')} for n in towns}
json.dump(dict(origin=O.tolist(),step=Q,count=len(v),houses=out,drop=drop),open(os.path.join(OUT,'tornid.json'),'w'),separators=(',',':'))
print('lehti',high,'kolmnurki',len(v)//3,'kokku MB',sum(os.path.getsize(f) for f in glob.glob(OUT+'/*'))/1e6)
