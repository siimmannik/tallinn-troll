# Kaarli kiriku seinad, mille pildi ees olid tellingud, naaberkatus või üldse mitte midagi: python tools/kirik.py
# Lehti endid ei muudeta. src/parandus.js ütleb, milliselt puhtalt seinalt samal lehel võtavad need kolmnurgad pildi;
# src/city.js loeb selle enne lehe laadimist. Rida: kolmnurga number lehel ja kolme nurga koht pildil (0…65535).
import gzip,json,os,struct,numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(ROOT,'public','majad')
# Leht: (kolmnurgad, kust, kuhu) pildipunktides; vasak ja parem vahetatud = peegelpilt. Ilma "kust" kohata laotakse pilt seina kuju järgi.
WALLS={
 278:[((50,51),(1194,3,1337,518),(1189,3,1046,518)),((56,57),(1490,2,1633,500),(1485,2,1342,500)), # idasein: sinised tellingud
  ((92,93),(1177,820,1247,1110),(2005,595,1935,885)),((96,97),(1935,890,2005,1182),(2005,595,1935,885)), # kirdenurk: tellingud ja kile
  ((84,85),(1343,802,1413,1092),(1417,802,1487,1093)),((168,169),(1103,1116,1246,1258),(1782,1285,1639,1428)),((104,105),(2010,595,2043,886),(349,300,382,560)), # ülevalgustatud seinad
  ((12,13),(235,3,268,588),(349,3,382,588)),((14,15),(273,3,306,588),(382,3,349,588)), # torni sein, mille ees on teine torn
  ((475,476),None,(1108,1415,1140,1464))], # must katusetükk
 279:[((12,13),(234,3,267,588),(158,3,191,540)),((14,15),(272,3,305,588),(191,3,158,540))]}
# Tornide kitsad servad (tipp 40…42 m kõrgusel) on naabruse triibud: kõik saavad ühe puhta seina serva.
EDGE={278:(351,3,364,560),279:(160,3,173,540)}
out={}
for i,l in WALLS.items():
    b=gzip.open(os.path.join(PUB,'a%d.bin'%i)).read();n,x0,y0,q=struct.unpack('<iiii',b[:16]);B=np.frombuffer(b,np.uint8);W,H=Image.open(os.path.join(PUB,'a%d.webp'%i)).size
    c=[np.cumsum(B[16+k*n*2:16+k*n*2+n].astype(np.int64)|B[16+k*n*2+n:16+k*n*2+2*n].astype(np.int64)<<8)&65535 for k in range(5)]
    T=np.stack([x0/1e3+c[0]*q/1e3,y0/1e3+c[1]*q/1e3,c[2]*q/1e3-1],1).reshape(-1,3,3);U=(np.stack([c[3],c[4]],1)/65535*[W,H]).reshape(-1,3,2);rows=out[i]=[]
    def put(tris,src,dst):
        t=T[list(tris)];u=U[list(tris)]
        if src:k=(u-[src[0],src[1]])/[src[2]-src[0],src[3]-src[1]]
        else:
            m=np.cross(t[0,1]-t[0,0],t[0,2]-t[0,0])[:2];m/=np.hypot(*m);a=t[...,:2]@[-m[1],m[0]];k=np.stack([(a-a.min())/np.ptp(a),(t[...,2].max()-t[...,2])/np.ptp(t[...,2])],-1)
        p=np.round((k*[dst[2]-dst[0],dst[3]-dst[1]]+[dst[0],dst[1]])/[W,H]*65535).astype(int)
        for j,r in zip(tris,p):rows.append([int(j),*r.reshape(-1).tolist()])
    for w in l:put(*w)
    done={r[0] for r in rows};near=np.hypot(*(T.mean(1)[:,:2]-[1061,-125]).T)<16;edge={}
    for j in np.nonzero(near&(T[...,2].max(1)>40)&(T[...,2].max(1)<42))[0]:
        if j not in done:edge.setdefault(tuple(np.round(U[j].min(0)/8)),[]).append(j)
    for g in edge.values():u=U[g].reshape(-1,2);put(g,(*u.min(0),*u.max(0)),EDGE[i])
    rows.sort()
open(os.path.join(ROOT,'src','parandus.js'),'w',encoding='utf8',newline='\n').write('// Made by tools/kirik.py: walls of a photographed house whose own picture shows something else, and where on the same\n// sheet they take it from: sheet → rows of [triangle, three places in the picture].\nexport const mended='+json.dumps(out,separators=(',',':')).replace('"','')+'\n')
print({i:len(r) for i,r in out.items()})
