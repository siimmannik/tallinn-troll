# Laeb Maa- ja Ruumiameti tekstuuriga hooned (LOD2/LOD3) liinide ümbrusest: python tools/majad_lae.py
import json,os,sys,gzip,urllib.request,numpy as np
from concurrent.futures import ThreadPoolExecutor
from pyproj import Transformer
from shapely.geometry import LineString,Polygon
NO=sys.argv[2] if len(sys.argv)>2 else '81';LAST='' if NO=='81' else NO # python tools/majad_lae.py 135 84
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=os.path.join(ROOT,'andmed','majad');os.makedirs(OUT,exist_ok=True)
B='https://tiles.arcgis.com/tiles/ZYGCYltwz5ExeoGm/arcgis/rest/services/hooned_lod%d_tallinn_slpk/SceneServer/layers/0/'
# KOHALIK=kaust1;kaust2 python tools/majad_lae.py 135 T4: võrku ei minda, lehed võetakse nendest andmed/majad kaustadest ja puuduvad jäetakse vahele
# (nende majad jäävad kaardi järgi).
LOCAL=[d for d in os.environ.get('KOHALIK','').split(';') if d];lost=set()
def get(u,f=None):
    if f and os.path.exists(f):return open(f,'rb').read()
    if LOCAL:
        for d in LOCAL:
            g=os.path.join(d,os.path.basename(f))
            if os.path.exists(g):b=open(g,'rb').read();open(f,'wb').write(b);return b
        lost.add(os.path.basename(f));raise FileNotFoundError(f)
    for k in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-research','Accept-Encoding':'gzip'}),timeout=90);b=r.read();break
        except Exception as e:
            if k==3:raise
    if b[:2]==b'\x1f\x8b':b=gzip.decompress(b)
    if f:open(f,'wb').write(b)
    return b
K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%LAST),encoding='utf8')) if NO.lstrip('T').isdigit() else {'paths':{}} # python tools/majad_lae.py 0 toompea
to=Transformer.from_crs(4326,3301,always_xy=True)
loc=lambda k:LineString([to.transform(24.72+x/56750,59.433+y/111400) for x,y in zip(K['paths'][k]['x'][::10],K['paths'][k]['y'][::10])])
reach=float(sys.argv[1]) if len(sys.argv)>1 else 135
from shapely.ops import unary_union
sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import kesk,ALAD,TOOMPEA,TORNID
area=unary_union([loc(k).buffer(reach) for k in K['paths']]+[Polygon([to.transform(24.72+x/56750,59.433+y/111400) for x,y in (dict({k:a.buffer(25) for k,(a,_) in ALAD.items()},toompea=TOOMPEA,tornid=TORNID).get(NO) or kesk(NO)).exterior.coords])])
# Linnahall ulatub liini 73 ribast välja; ilma nende lehtedeta jäävad talle ainult mõned seinad.
if NO=='73':area=area.union(Polygon([to.transform(24.72+x/56750,59.433+y/111400) for x,y in((1815,1340),(1990,1340),(1990,1710),(1815,1710))]))
def rot(q):
    x,y,z,w=q;return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
from shapely.geometry import MultiPoint
def foot(o):
    R=rot(o['quaternion']);h=np.array(o['halfSize']);c=np.array(o['center'])
    return MultiPoint([tuple((c+R@(h*np.array([i,j,k])))[:2]) for i in(-1,1) for j in(-1,1) for k in(-1,1)]).convex_hull
for lod in(2,3):
    pages={}
    def node(i):
        p=i//64
        if p not in pages:pages[p]=json.loads(get(B%lod+'nodepages/%d?f=json'%p,os.path.join(OUT,'p%d_%d.json'%(lod,p))))['nodes']
        return pages[p][i%64]
    def known(i):
        try:return node(i)
        except FileNotFoundError:return None
    todo=[0];leaf=[]
    while todo:
        with ThreadPoolExecutor(12) as ex:list(ex.map(lambda p:known(p*64),sorted({i//64 for i in todo}-set(pages))))
        nxt=[]
        for i in todo:
            n=known(i)
            if not n:continue
            if i and not foot(n['obb']).intersects(area):continue
            ch=n.get('children') or []
            if ch:nxt+=ch
            elif 'mesh' in n:leaf.append(n)
        todo=nxt
    def fetch(n):
        r=n['mesh']['geometry']['resource'];g=get(B%lod+'nodes/%d/geometries/0'%r,os.path.join(OUT,'g%d_%d.bin'%(lod,r)));t=b''
        m=n['mesh'].get('material',{})
        if 'resource' in m:
            try:t=get(B%lod+'nodes/%d/textures/0'%m['resource'],os.path.join(OUT,'t%d_%d.jpg'%(lod,m['resource'])))
            except Exception as e:
                if LOCAL:raise
                print('t',r,e)
        return len(g),len(t)
    if LOCAL:
        have=[]
        for n in leaf:
            try:fetch(n);have.append(n)
            except FileNotFoundError:pass
        print('LOD',lod,'kohapeal',len(have),'/',len(leaf),'puudu',sorted(lost)[:8]);leaf=have
    with ThreadPoolExecutor(12) as ex:s=list(ex.map(fetch,leaf))
    json.dump(leaf,open(os.path.join(OUT,'lehed%d%s.json'%(lod,LAST and '_'+LAST)),'w'))
    print('LOD',lod,'lehti',len(leaf),'geom MB',sum(a for a,_ in s)/1e6,'pilt MB',sum(b for _,b in s)/1e6,'tippe',sum(n['mesh']['geometry']['vertexCount'] for n in leaf),'hooneid',sum(n['mesh']['geometry']['featureCount'] for n in leaf),flush=True)
