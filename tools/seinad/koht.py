# Hand-picked walls by place, not number (mis.mjs counts a line's own triangles only): koht.py -> sund.json. Every sheet that holds the same wall is given.
import sys,json,glob,re;sys.path.insert(0,'tools/seinad')
from lehed import *
# three corners as mis.mjs gives them, kind, colour
WANT=[
 ([[-2222.65,-5096.77,-0.01],[-2222.65,-5096.77,11.21],[-2256.2,-5113.71,11.21]],'drawn',None),
 ([[1476.88,-50.8,-0.01],[1475.12,-59.71,-0.01],[1475.12,-59.71,23.09]],'drawn',None),
 ([[1476,-58.72,-0.01],[1476.99,-53.44,-0.01],[1476.99,-53.44,23.09]],'drawn',None),
 ([[1448.17,-255.84,21],[1447.95,-255.4,21],[1447.95,-255.4,0.76]],'plain',[176,172,164]),
 ([[1448.8,-256.3,21.0],[1448.8,-256.3,0.8],[1449.2,-256.6,0.8]],'plain',[176,172,164]),
 ([[-25.12,-4964.62,3.56],[-18.53,-4956.67,3.56],[-18.53,-4956.67,0.01]],'drawn',None),
 ([[-3482.96,-3617.93,-0.01],[-3499.02,-3590.1,-0.01],[-3499.02,-3590.1,3.4]],'plain',None),
 ([[-3499.02,-3590.1,3.4],[-3499.02,-3590.1,-0.01],[-3509.58,-3596.04,-0.01]],'plain',None),
 ([[-582.64,822.01,0.1],[-582.64,822.01,3.84],[-592.21,816.73,3.84]],'drawn',None),
 ([[2141.97,955.73,-0.01],[2139.99,961.12,-0.01],[2139.99,961.12,23.64]],'drawn',None),
 ([[1535.43,1484.39,16.38],[1531.47,1489.56,16.38],[1531.47,1489.56,-0.01]],'drawn',None),
 ([[1533.67,1490.99,-0.01],[1536.09,1487.8,20.12],[1533.67,1490.99,20.12]],'drawn',None),
 ([[1475.2,-62.7,0],[1476.0,-58.7,0],[1476.0,-58.7,23.1]],'drawn',None),([[1475.1,-59.7,0],[1474.1,-65.4,0],[1474.1,-65.4,23.1]],'drawn',None),([[1474.5,-66.2,0],[1475.2,-62.7,0],[1475.2,-62.7,23.1]],'drawn',None),
]
# all upright walls round a point: x, y, radius, widest, lowest and highest top, kind, colour
ROUND=[(1450,-254.6,2.6,.95,15,23,'plain',[176,172,164]),(1959,255.6,6.5,9,4,6.6,'plain',[168,166,160])]
D=[]
for a,k,c in WANT:a=np.array(a);p=a[:,:2];n=max(((p[i]-p[j],np.hypot(*(p[i]-p[j]))) for i in range(3) for j in range(i)),key=lambda v:v[1]);D.append((p.min(0),p.max(0),a[:,2].min(),a[:,2].max(),n[0]/n[1],p[0],k,c))
R=[]
for f in glob.glob(S+'a*.bin'):
    b=gzip.open(f).read(16);n,x0,y0,q=struct.unpack('<4i',b);i=int(re.findall(r'a(\d+)\.bin',f)[0]);x0/=1e3;y0/=1e3;q/=1e3;L=65536*q
    H=[d for d in D if x0-1<d[1][0] and x0+L>d[0][0] and y0-1<d[1][1] and y0+L>d[0][1]]
    O=[o for o in ROUND if x0<o[0]<x0+L and y0<o[1]<y0+L]
    if not H and not O:continue
    P,U,_=tris(i);m=P.mean(1);lo=P.min(1);hi=P.max(1)
    v=P[:,:,:2];wide=np.max([np.hypot(*(v[:,a]-v[:,b]).T) for a,b in((0,1),(1,2),(0,2))],0);nz=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);up=np.abs(nz[:,2])<.1*np.linalg.norm(nz,axis=1)
    for o in O:
        for t in np.where(up&(np.hypot(m[:,0]-o[0],m[:,1]-o[1])<o[2])&(wide<o[3])&(hi[:,2]>o[4])&(hi[:,2]<o[5])&(hi[:,2]-lo[:,2]>3))[0]:R.append([i,int(t),o[6],o[7]])
    for d in H:
        off=np.abs((P[:,:,:2]-d[5])@np.array([-d[4][1],d[4][0]])).max(1)
        t=np.where((off<.25)&(lo[:,:2]>=d[0]-.35).all(1)&(hi[:,:2]<=d[1]+.35).all(1)&(hi[:,2]-lo[:,2]>.6*(d[3]-d[2])))[0]
        if len(t):R.append([i,int(t[0]),d[6],d[7]])
R=[list(x) for x in {(r[0],r[1]):r for r in R}.values()];R.sort(key=lambda r:r[0]);json.dump(R,open('tools/seinad/sund.json','w'));print(len(R),R[:3])
