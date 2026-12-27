# Where trees and bushes hide a straightened wall. Lines of a house run level or upright, twigs and leaves run every way.
import numpy as np,cv2
R=10. # points to the metre at which it is looked at
def feats(q,k):
    s=R/k;a=cv2.resize(q,(max(4,round(q.shape[1]*s)),max(4,round(q.shape[0]*s))),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_LINEAR).astype(np.float32)
    B=lambda z,g:cv2.GaussianBlur(z,(0,0),g,borderType=cv2.BORDER_REFLECT)
    y=a@np.float32([.3,.59,.11]);ys=B(y,.7);gx=cv2.Scharr(ys,cv2.CV_32F,1,0)/32;gy=cv2.Scharr(ys,cv2.CV_32F,0,1)/32
    F=[]
    m=B(y,3)+12
    for g in(2.5,6):
        E=B(gx*gx+gy*gy,g);D=B(np.abs(gx*gy),g);iso=2*D/(E+.6);mag=np.sqrt(E)/m*100;F+=[iso,mag,iso*np.minimum(mag,12)]
        # how much of the change goes along straight long lines
        lx=np.abs(cv2.blur(gx,(1,9)));ly=np.abs(cv2.blur(gy,(9,1)));F.append(B(np.maximum(lx,ly),g)/(B(np.hypot(gx,gy),g)+.4))
        sd=np.sqrt(np.maximum(B(y*y,g)-B(y,g)**2,0));F.append(sd/m*100)
    for g in(1.5,6):
        r,gg,b=[B(a[:,:,i],g) for i in range(3)];t=r+gg+b+20;F+=[(2*gg-r-b)/t*100,(r-b)/t*100,(r-gg)/t*100,t/7.65]
    for g in(13,):
        E=B(gx*gx+gy*gy,g);D=B(np.abs(gx*gy),g);F+=[2*D/(E+.6),np.sqrt(E)/m*100]
        r,gg,b=[B(a[:,:,i],g) for i in range(3)];t=r+gg+b+20;F+=[(2*gg-r-b)/t*100,(r-b)/t*100]
    hf=y-B(y,1.2);F.append(np.sqrt(B(hf*hf,4))/m*100)
    H=a.shape[0];F.append(np.repeat(((H-np.arange(H))/R)[:,None],a.shape[1],1).astype(np.float32))
    return np.stack(F,-1)
def rule(F):
    iso,mag,im,line,sd=[F[...,i] for i in range(5)];green=F[...,14];warm=F[...,15]
    a=np.clip((iso-.42)/.16,0,1)*np.clip((mag-2)/2.5,0,1)*np.clip((.62-line)/.15,0,1)
    b=np.clip((green-3)/4,0,1)*np.clip((iso-.32)/.15,0,1)
    return np.clip(a+.6*b,0,1)
_m=None
def tree(q,k):
    """chance 0..1 that a point of the picture shows a tree, in the size of the picture"""
    global _m
    if _m is None:
        import pickle,os;_m=pickle.load(open(os.path.join(os.path.dirname(__file__),'puu.pkl'),'rb'))
    F=feats(q,k);h,w=F.shape[:2];G=F[::2,::2];v=_m.predict_proba(G.reshape(-1,F.shape[2]))[:,1].reshape(G.shape[:2]).astype(np.float32)
    v=cv2.GaussianBlur(v,(0,0),1.2);return cv2.resize(v,(q.shape[1],q.shape[0]),interpolation=cv2.INTER_LINEAR)
