# Reads the sheets of photographed houses (public/majad) and gives every wall as a straightened picture.
import gzip,struct,os,numpy as np,cv2
from PIL import Image
S='public/majad/'
def tris(i):
    b=gzip.open(S+'a%d.bin'%i).read();n,x0,y0,q=struct.unpack('<4i',b[:16]);x0/=1e3;y0/=1e3;q/=1e3
    def col(o,l):
        a=np.frombuffer(b,np.uint8,2*l,o).astype(np.uint32);return np.cumsum(a[:l]+(a[l:]<<8),dtype=np.uint32)&65535
    c=[col(16+k*n*2,n).astype(float) for k in range(5)];h=col(16+n*10,n//3)
    P=np.stack([x0+c[0]*q,y0+c[1]*q,c[2]*q-1],1).reshape(-1,3,3);U=np.stack([c[3],c[4]],1).reshape(-1,3,2);return P,U,h/20+1
def photo(i):return np.array(Image.open(S+'a%d.webp'%i).convert('RGB'))
def walls(P,U,w,h,least=6):
    """groups of triangles in one upright plane whose pictures hang together; each with the affine map wall metres -> picture points"""
    n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);A=np.linalg.norm(n,axis=1)/2;ok=A>1e-4;n[ok]/=(2*A[ok])[:,None];up=ok&(np.abs(n[:,2])<.25)
    par=list(range(len(P)))
    def top(a):
        while par[a]!=a:par[a]=par[par[a]];a=par[a]
        return a
    seen={}
    for t in np.where(up)[0]:
        for k in range(3):
            key=(int(U[t,k,0]),int(U[t,k,1]));o=seen.setdefault(key,[])
            for s in o:
                if n[s]@n[t]>.995:par[top(t)]=top(s)
            o.append(t)
    G={}
    for t in np.where(up)[0]:G.setdefault(top(t),[]).append(t)
    out=[]
    for g in G.values():
        g=np.array(g);m=(n[g]*A[g][:,None]).sum(0);d=np.array([-m[1],m[0]]);d/=np.linalg.norm(d)+1e-9
        while len(g):
            if A[g].sum()<least:break
            def fit(g):
                p=P[g].reshape(-1,3);u=p[:,:2]@d;v=p[:,2];M=np.stack([u,v,np.ones_like(u)],1);t=U[g].reshape(-1,2)*[w/65535,h/65535];K,_,r,_=np.linalg.lstsq(M,t,rcond=None);return K,r,np.abs(M@K-t).reshape(-1,3,2).max((1,2)),u,v,p
            K,r,e,u,v,p=fit(g);part=g
            if r==3 and e.max()>.7:
                big=g[A[g].argmax()];K,r,_,*_=fit(np.array([big]));p=P[g].reshape(-1,3);q=np.stack([p[:,:2]@d,p[:,2],np.ones(len(p))],1)@K-U[g].reshape(-1,2)*[w/65535,h/65535];part=g[np.abs(q).reshape(-1,3,2).max((1,2))<.7]
                if big not in part:part=np.array([big])
                K,r,e,u,v,p=fit(part)
            a=A[part].sum();g=g[~np.isin(g,part)]
            if r<3 or a<least or abs(np.linalg.det(K.T[:2,:2]))<1:continue
            out.append(dict(t=part,area=a,d=d,K=K.T,err=e.max(),u0=u.min(),u1=u.max(),v0=v.min(),v1=v.max(),dens=np.sqrt(abs(np.linalg.det(K.T[:2,:2]))),mid=p.mean(0),n=m/np.linalg.norm(m)))
    return out
def houses(P):
    """number of the house for each triangle: those that share corners"""
    k=np.round(P.reshape(-1,3)/.15).astype(np.int64);_,i=np.unique(k,axis=0,return_inverse=True);i=i.reshape(-1,3)
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    N=i.max()+1;a=np.concatenate([i[:,0],i[:,1]]);b=np.concatenate([i[:,1],i[:,2]]);_,l=connected_components(coo_matrix((np.ones(len(a)),(a,b)),(N,N)),directed=False);return l[i[:,0]]
def straight(im,W,k=None,edge=0):
    """picture of the wall, k points to the metre, top up; and the map from that picture to the sheet"""
    k=k or W['dens'];w=max(2,int(np.ceil((W['u1']-W['u0'])*k)));h=max(2,int(np.ceil((W['v1']-W['v0'])*k)))
    B=np.array([[1/k,0,W['u0']+.5/k],[0,-1/k,W['v1']-.5/k],[0,0,1]]);M=W['K']@B;M[:,2]-=.5
    return cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE),M
def cover(P,W,k,shape):
    """which points of that picture belong to the wall at all"""
    m=np.zeros(shape[:2],np.uint8)
    for t in W['t']:
        p=P[t];u=p[:,:2]@W['d'];q=np.stack([(u-W['u0'])*k-.5,(W['v1']-p[:,2])*k-.5],1);cv2.fillConvexPoly(m,np.round(q*16).astype(np.int32),255,cv2.LINE_8,4)
    return m
