# Maapinna toonid Maa- ja Ruumiameti ortofotost ning poodide sildid: python tools/maapind.py
import json,os,math,io,urllib.request,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from pyproj import Transformer
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import nearest_points
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));T=os.path.join(ROOT,'andmed','foto');os.makedirs(T,exist_ok=True)
K=json.load(open(os.path.join(ROOT,'public','kaart.json'),encoding='utf8'));m=list(zip(K['main']['x'],K['main']['y']));axis=LineString(m)
xs,ys=zip(*m);X0,X1,Y0,Y1=min(xs)-260,max(xs)+260,min(ys)-260,max(ys)+260;side=max(X1-X0,Y1-Y0);X0-=(side-(X1-X0))/2;Y0-=(side-(Y1-Y0))/2
N=4096;to=Transformer.from_crs(4326,3301,always_xy=True)
def lest(x,y):return to.transform(24.72+np.asarray(x)/56750,59.433+np.asarray(y)/111400)
Z=13;R=4000/2**Z;near=axis.buffer(330)
gx,gy=np.meshgrid((np.arange(N)+.5)/N*side+X0,Y0+side-(np.arange(N)+.5)/N*side)
E,S=lest(gx,gy);px=(E-40500)/R;py=(S-5993000)/R;tx=(px//256).astype(int);ty=(py//256).astype(int)
code=ty*100000+tx;out=np.zeros((N,N,3),'u1')+np.array([118,122,92],'u1')
def tile(c):
    y,x=divmod(int(c),100000);f=os.path.join(T,'%d_%d_%d.jpg'%(Z,x,y))
    cx,cy=x*256*R+40500+128*R,y*256*R+5993000+128*R
    if not os.path.exists(f):
        for k in range(4):
            try:open(f,'wb').write(urllib.request.urlopen(urllib.request.Request('https://tiles.maaamet.ee/tm/tms/1.0.0/foto@LEST/%d/%d/%d.jpg'%(Z,x,y),headers={'User-Agent':'map-research'}),timeout=60).read());break
            except Exception as e:
                if k==3:print('puudub',f,e);return c,None
    try:return c,np.asarray(Image.open(f).convert('RGB'))
    except Exception:return c,None
sample=gx[::64,::64],gy[::64,::64],code[::64,::64];want=set(int(c) for x,y,c in zip(*(a.ravel() for a in sample)) if near.contains(Point(x,y)))
print('tükke',len(want))
with ThreadPoolExecutor(10) as ex:got=dict(ex.map(tile,want))
for c,a in got.items():
    if a is None:continue
    k=code==c;out[k]=a[255-(py[k]%256).astype(int).clip(0,255),(px[k]%256).astype(int).clip(0,255)]
im=Image.fromarray(out);im.save(os.path.join(ROOT,'public','street','maapind.webp'),quality=72,method=6)
K['foto']=[round(X0,2),round(Y0,2),round(side,2)]
# Kaardistamata puud sinna, kus fotol on võra: rohekas või pruun ja ebaühtlane pind.
g=out.astype(float);L=g.mean(2);k=9
box=lambda a:np.asarray(Image.fromarray(a.astype('f4')).resize((N//k,N//k),Image.BOX))
mean=box(L);var=np.sqrt(np.maximum(0,box(L*L)-mean**2));green=box(g[...,1]-g[...,2])
asphalt=[Polygon(np.array(p[0]).reshape(-1,2),[np.array(h).reshape(-1,2) for h in p[1:]]).buffer(1.5) for p in K['asphalt']]
from shapely.prepared import prep
from shapely.ops import unary_union
hs=[Polygon(np.array(h['p']).reshape(-1,2)).buffer(2) for h in K['houses']]+[Polygon(np.array(h[:-1]).reshape(-1,2)).buffer(2) for h in K['distant']]
P=prep(unary_union(asphalt+[h.buffer(0) for h in hs]));rng=np.random.default_rng(3)
real=K['trees'][:K.get('omad',333)];K['omad']=len(real);add=[];cells={}
def free(x,y,r):
    i,j=int(x//6),int(y//6);return all(math.hypot(x-a,y-b)>r for di in(-1,0,1) for dj in(-1,0,1) for a,b in cells.get((i+di,j+dj),()))
for x,y in real:cells.setdefault((int(x//6),int(y//6)),[]).append((x,y))
cand=np.argwhere((var>19)&(green>12)&(mean<150));rng.shuffle(cand)
for j,i in cand:
    x=X0+(i+.5)*k/N*side+rng.uniform(-1,1);y=Y0+side-(j+.5)*k/N*side+rng.uniform(-1,1);d=axis.distance(Point(x,y))
    if d<11 or d>300 or P.contains(Point(x,y)) or not free(x,y,5.6):continue
    cells.setdefault((int(x//6),int(y//6)),[]).append((x,y));add.append([round(x,1),round(y,1)])
    if len(add)>=1900:break
K['trees']=real+add;print('puid',len(real),'+',len(add))
# Poed ja asutused, mis jäävad tänava äärde
el=json.load(open(os.path.join(ROOT,'andmed','osm3.json'),encoding='utf8'))['elements'];hp=[Polygon(np.array(h['p']).reshape(-1,2)).buffer(0) for h in K['houses']]
signs=[];boards=[];seen=set()
kinds=dict(fuel=0,supermarket=0,fast_food=1,mall=1,pharmacy=1,restaurant=2,cafe=2,car=2,company=3)
items=[]
for e in el:
    t=e['tags']
    if t.get('highway'):continue
    c=e.get('center',e);q=Point((c['lon']-24.72)*56750,(c['lat']-59.433)*111400);d=axis.distance(q)
    if t.get('advertising'):
        if d<60 and t['advertising'] in('column','totem','billboard','poster_box') and not any(a.contains(q) for a in asphalt[:0]):boards.append([t['advertising'],round(q.x,1),round(q.y,1)])
        continue
    if d>75 or not t.get('name'):continue
    kind=t.get('shop') or t.get('amenity') or t.get('office') or ''
    # Suurte poodide päris sildid on juba fassaadifotodel.
    if kinds.get(kind,4)<3 and kind!='pharmacy':continue
    items.append((kinds.get(kind,4 if d<45 else 6),d,t['name'],q,kind))
for _,d,name,q,kind in sorted(items,key=lambda i:i[:2]):
    if len(name)>26 or name in seen:continue
    h=min(range(len(hp)),key=lambda i:hp[i].distance(q))
    if hp[h].distance(q)>9:continue
    # Sein, mis vaatab tänava poole
    ring=np.array(hp[h].exterior.coords);best=None;foot=axis.interpolate(axis.project(q))
    for a,b in zip(ring,ring[1:]):
        l=math.dist(a,b)
        if l<5:continue
        w=LineString([a,b]);p=nearest_points(w,q)[0];u=min(max(w.project(p),2.4),l-2.4);p=w.interpolate(u);nx,ny=(b[1]-a[1])/l,-(b[0]-a[0])/l
        if hp[h].contains(Point(p.x+nx*.3,p.y+ny*.3)):nx,ny=-nx,-ny
        face=(nx*(foot.x-p.x)+ny*(foot.y-p.y))/max(1,foot.distance(p))
        if face<.45:continue
        v=p.distance(q)+12*(1-face)
        if best is None or v<best[0]:best=(v,p.x+nx*.18,p.y+ny*.18,math.atan2(ny,nx),l)
    if not best or any(math.hypot(best[1]-s[1],best[2]-s[2])<8 for s in signs):continue
    seen.add(name);signs.append([name,round(best[1],2),round(best[2],2),round(best[3],3),round(min(6.5,best[4]-1,.42*len(name)+1.2),1),K['houses'][h]['h']])
K['signs']=signs[:70];K['boards']=boards;print('silte',len(signs),[s[0] for s in signs][:60],'reklaame',len(boards))
json.dump(K,open(os.path.join(ROOT,'public','kaart.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(os.path.getsize(os.path.join(ROOT,'public','street','maapind.webp'))/1e6,'MB')
im.resize((1100,1100)).save(os.path.join(ROOT,'andmed','proov.png'))
