# Maapinna toonid Maa- ja Ruumiameti ortofotost ning poodide sildid: python tools/maapind.py
import json,os,math,io,sys,urllib.request,numpy as np
NO=sys.argv[1] if len(sys.argv)>1 else '81';LAST='' if NO=='81' else NO # python tools/maapind.py 84
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from pyproj import Transformer
from shapely.geometry import LineString,MultiLineString,Polygon,Point
from shapely.ops import nearest_points
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));T=os.path.join(ROOT,'andmed','foto');os.makedirs(T,exist_ok=True)
K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%LAST),encoding='utf8'));C=json.load(open(os.path.join(ROOT,'public','linn%s.json'%LAST),encoding='utf8'));axes=[LineString(list(zip(p['x'],p['y']))).simplify(.3) for p in K['paths'].values()];both=MultiLineString(axes)
to=Transformer.from_crs(4326,3301,always_xy=True)
sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import kesk
KESK=kesk(NO)
def lest(x,y):return to.transform(24.72+np.asarray(x)/56750,59.433+np.asarray(y)/111400)
# python tools/maapind.py T6 uued: ainult ruudud, millel fotot veel ei olnud (nofoto). Senised puud, sildid ja muud ruudud jäävad, nagu nad on; uute ruutude puud lähevad nimekirja lõppu.
NEW='uued' in sys.argv
# KOHALIK=kaust1;kaust2: võrku ei minda, fotod võetakse nendest andmed/foto kaustadest; ruut, millele fotot ei ole, jääb ühetooniliseks (nofoto).
LOCAL=[d for d in os.environ.get('KOHALIK','').split(';') if d]
Z=13;R=4000/2**Z;S=C['cell'];N=800
def tile(c):
    x,y=c;f=os.path.join(T,'%d_%d_%d.jpg'%(Z,x,y))
    if not os.path.exists(f) and LOCAL:
        for d in LOCAL:
            g=os.path.join(d,os.path.basename(f))
            if os.path.exists(g):open(f,'wb').write(open(g,'rb').read());break
        else:return c,None
    if not os.path.exists(f):
        for k in range(4):
            try:open(f,'wb').write(urllib.request.urlopen(urllib.request.Request('https://tiles.maaamet.ee/tm/tms/1.0.0/foto@LEST/%d/%d/%d.jpg'%(Z,x,y),headers={'User-Agent':'map-research'}),timeout=60).read());break
            except Exception as e:
                if k==3:print('puudub',f,e);return c,None
    try:return c,np.asarray(Image.open(f).convert('RGB'))
    except Exception:return c,None
from shapely.prepared import prep
from shapely.ops import unary_union
from shapely.strtree import STRtree
poly=lambda q:Polygon(np.array(q).reshape(-1,2)).buffer(0)
hard=[Polygon(np.array(p[0]).reshape(-1,2),[np.array(h).reshape(-1,2) for h in p[1:]]).buffer(1.5) for c in C['cells'] for p in c['asphalt']]+[poly(h['p']).buffer(2) for h in C['houses']]+[poly(h[:-1]).buffer(2) for h in C['distant']]+[Polygon(np.array(p[0]).reshape(-1,2)).buffer(1) for c in C['cells'] for p in c['water']]
# Rööbastel ega nende kõrval puid ei ole.
if NO=='10' or NEW:from shapely.geometry import LineString;hard+=[LineString(np.array(l).reshape(-1,2)).buffer(5) for k,l in C['rails'] if NEW or k=='rail']
H=STRtree(hard);blocked=lambda q:any(hard[j].contains(q) for j in H.query(q));rng=np.random.default_rng(3)
real=C['trees'] if NEW else C['trees'][:C['omad']];add=[];dark=[];grid={}
def free(x,y,r):
    i,j=int(x//6),int(y//6);return all(math.hypot(x-a,y-b)>r for di in(-1,0,1) for dj in(-1,0,1) for a,b in grid.get((i+di,j+dj),()))
for x,y in real:grid.setdefault((int(x//6),int(y//6)),[]).append((x,y))
size=0;MOST=140
from scipy.spatial import cKDTree;thick=cKDTree(np.array([t[:2] for t in real]))
for c in C['cells']:
    if NEW and not c.get('nofoto'):continue
    X0,Y1=c['i']*S,(c['j']+1)*S;gx,gy=np.meshgrid((np.arange(N)+.5)/N*S+X0,Y1-(np.arange(N)+.5)/N*S);E,M=lest(gx,gy);px=(E-40500)/R;py=(M-5993000)/R;tx=(px//256).astype(int);ty=(py//256).astype(int)
    out=np.full((N,N,3),120,'u1');miss=0;f=os.path.join(ROOT,'public','street','maa_%d_%d.webp'%(c['i'],c['j']))
    with ThreadPoolExecutor(4) as ex:got=list(ex.map(tile,sorted(set(zip(tx.ravel()[::7].tolist(),ty.ravel()[::7].tolist())))))
    for (u,v),a in got:
        if a is None:miss+=1;continue
        k=(tx==u)&(ty==v);out[k]=a[255-(py[k]%256).astype(int).clip(0,255),(px[k]%256).astype(int).clip(0,255)]
    if LOCAL and miss:
        if os.path.exists(f):out=np.asarray(Image.open(f).convert('RGB').resize((N,N)))
        else:c['nofoto']=1;c['tone']=[98,104,82];print('foto puudub',c['i'],c['j'],miss,'/',len(got));continue
    if NO=='34':MOST=420 if 6700<X0+S/2<11200 else 110
    # Ruudud on liinidel ühised: olemasolevat pilti ei tehta üle (uue foto jaoks kustuta fail).
    if not os.path.exists(f):Image.fromarray(out).save(f,quality=70,method=6)
    if NEW:c.pop('nofoto');print('uus foto',c['i'],c['j'])
    size+=os.path.getsize(f);c['tone']=[int(v) for v in np.median(out.reshape(-1,3),0)]
    # Kaardistamata puud sinna, kus fotol on võra: rohekas või pruun ja ebaühtlane pind.
    if NO=='10':MOST=260 if c['j']*S<-4900 else 150
    q=10;g=out.astype('f4');L=g.mean(2);bx=lambda a:a.reshape(N//q,q,N//q,q).mean((1,3));mean=bx(L);var=np.sqrt(np.maximum(0,bx(L*L)-mean**2));green=bx(g[...,1]-g[...,2]);tint=bx(g[...,1]-g[...,0]);cand=np.argwhere((var>19)&(green>12)&(mean<150));rng.shuffle(cand);n=0;near=0
    for j,i in cand:
        x=X0+(i+.5)*q/N*S+rng.uniform(-1,1);y=Y1-(j+.5)*q/N*S+rng.uniform(-1,1);p=Point(x,y);d=both.distance(p)
        if d<11 or d>270 or KESK.contains(p) and d>60 or not free(x,y,5.8) or blocked(p):continue
        # Liin 63 sõidab Kadrioru pargi ja klindimetsa servas ning liin 34 läbi Kloostrimetsa: tee ääres on puid tihedamalt.
        if NO in('63','34','10'):
            if thick.query_ball_point((x,y),60,return_length=True)>14:continue
            if d<110:near+=1;n-=near<=MOST
            elif n>=110:continue
        grid.setdefault((int(x//6),int(y//6)),[]).append((x,y));add.append([round(x,1),round(y,1)]);n+=1
        # Kevadisel fotol on okaspuu võra tume, lehtpuu oma hele: Nõmme männid.
        if mean[j,i]<84 or mean[j,i]<108 and tint[j,i]>2:dark.append(add[-1])
        if n>=110 and(NO not in('63','34','10') or near>=MOST):break
if NO=='10':json.dump(dark,open(os.path.join(ROOT,'andmed','osm_okas10.json'),'w'));print('tumedaid',len(dark))
C['trees']=real+add;print('puid',len(real),'+',len(add),'maapind MB',size/1e6)
if NEW:
    # Uue puu liik on samast metsast või puiesteelt, mis lähim vana puu (sama reegel mis failis puuliigid.py).
    import random;pick=random.Random(81)
    for x,y in add:
        d,j=thick.query((x,y));k=C['liigid'][j] if d<60 and pick.random()<.7 else 'l'
        if k=='l' and pick.random()<.34:k='m' if pick.random()<.55 else 'b'
        C['liigid']+=k
    json.dump(C,open(os.path.join(ROOT,'public','linn%s.json'%LAST),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));raise SystemExit
asphalt=[]
el=[e for f in(('osm3.json','osm85c.json') if NO=='81' else ('osm%sc.json'%NO,)) for e in json.load(open(os.path.join(ROOT,'andmed',f),encoding='utf8'))['elements']];hp=[Polygon(np.array(h['p']).reshape(-1,2)).buffer(0) for h in C['houses']]
signs=[];boards=[];seen=set()
kinds=dict(fuel=0,supermarket=0,fast_food=1,mall=1,pharmacy=1,restaurant=2,cafe=2,car=2,company=3)
items=[]
for e in el:
    t=e['tags']
    if t.get('highway'):continue
    c=e.get('center',e);q=Point((c['lon']-24.72)*56750,(c['lat']-59.433)*111400);d=both.distance(q)
    if t.get('advertising'):
        if d<60 and t['advertising'] in('column','totem','billboard','poster_box') and not any(a.contains(q) for a in asphalt[:0]):boards.append([t['advertising'],round(q.x,1),round(q.y,1)])
        continue
    if d>70 or not t.get('name'):continue
    kind=t.get('shop') or t.get('amenity') or t.get('office') or ''
    # Suurte poodide päris sildid on juba fassaadifotodel.
    if kinds.get(kind,4)<3 and kind!='pharmacy':continue
    items.append((kinds.get(kind,4 if d<45 else 6),d,t['name'],q,kind))
for _,d,name,q,kind in sorted(items,key=lambda i:i[:2]):
    if len(name)>26 or name in seen:continue
    h=min(range(len(hp)),key=lambda i:hp[i].distance(q))
    if hp[h].distance(q)>9:continue
    # Sein, mis vaatab tänava poole
    ring=np.array(hp[h].exterior.coords);best=None;axis=min(axes,key=lambda a:a.distance(q));foot=axis.interpolate(axis.project(q))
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
    seen.add(name);signs.append([name,round(best[1],2),round(best[2],2),round(best[3],3),round(min(6.5,best[4]-1,.42*len(name)+1.2),1),C['houses'][h]['h']])
C['signs']=signs[:220];C['boards']=boards;print('silte',len(signs),[s[0] for s in signs][:60],'reklaame',len(boards))
json.dump(C,open(os.path.join(ROOT,'public','linn%s.json'%LAST),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
