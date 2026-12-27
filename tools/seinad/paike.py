import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lehed import *
import glob,re,math
from multiprocessing import Pool
def one(i):
    try:
        P,U,h=tris(i);im=np.array(Image.open(S+'a%d.webp'%i).convert('RGB'));H,W=im.shape[:2];R=[]
        for w in walls(P,U,W,H,60):
            q,_=straight(im,w,min(w['dens'],4));o=cover(P,w,min(w['dens'],4),q.shape)>0;y=q[o]@np.array([.21,.72,.07])
            if len(y)>200:R.append((math.degrees(math.atan2(w['n'][1],w['n'][0])),float(np.median(y)),float(np.percentile(y,90)),w['area'],w['mid'][0],w['mid'][1]))
        return R
    except Exception:return []
T=None
def sun(x,y):
    """which way (degrees from east, against the clock) the light came in the photographs round here, and how much it shows"""
    global T
    import os
    if T is None:
        from scipy.spatial import cKDTree
        A=np.load(os.path.dirname(os.path.abspath(__file__))+'/paike.npy');T=(A,cKDTree(A[:,4:6]))
    A,K=T;_,k=K.query([x,y],400,distance_upper_bound=500);k=k[k<len(A)]
    if len(k)<40:return None
    v=A[k];w=np.sqrt(np.minimum(v[:,3],600));best=(0,0)
    for z in range(-180,180,10):
        c=np.maximum(0,np.cos(np.radians(v[:,0]-z)));m=np.average(c,weights=w);u=np.average(v[:,2],weights=w);r=np.average((c-m)*(v[:,2]-u),weights=w)/np.sqrt(np.average((c-m)**2,weights=w)*np.average((v[:,2]-u)**2,weights=w)+1e-9)
        if r>best[1]:best=(z,r)
    return best
if __name__=='__main__':
    ids=sorted(int(re.findall(r'a(\d+)\.bin',f)[0]) for f in glob.glob(S+'a*.bin'))
    with Pool(11) as p:A=np.array([r for x in p.imap_unordered(one,ids) for r in x])
    np.save(os.path.dirname(os.path.abspath(__file__))+'/paike.npy',A);print(len(A))
    for x,y in((740,-2920),(2386,500),(-1800,1450),(1484,48),(1955,255),(3000,660),(-3490,-3600),(-600,820),(100,-400),(5000,-500),(-2500,-1500)):print(x,y,sun(x,y))
