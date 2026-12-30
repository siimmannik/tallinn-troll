# Blocks of flats: what a tree hides on one storey is taken from a clean storey of the same wall, straight above or below it.
import numpy as np,cv2
def period(q,own,k,bad):
    """height of a storey in points: the shift at which the clean part of the wall is most like itself"""
    y=q.astype(np.float32)@np.float32([.3,.59,.11]);y=y-cv2.blur(y,(max(3,int(4*k)),)*2);g=(own&~bad).astype(np.float32);y*=g;best=[]
    S=np.arange(int(2.35*k),int(3.7*k)+1)
    def like(s):
        a,b,m=y[s:],y[:-s],g[s:]*g[:-s]
        if m.sum()<.04*g.sum():return -1.
        return float((a*b*m).sum()/np.sqrt((a*a*m).sum()*(b*b*m).sum()+1))
    if y.shape[0]<S[-1]*1.3:return None,0
    v=np.array([like(s) for s in S]);s=int(S[v.argmax()]);top=float(v.max());P=float(s)
    # further storeys give a finer measure
    for n in range(2,9):
        c=int(round(P*n))
        if c+2>=y.shape[0]-int(1.5*k):break
        r=range(c-max(2,int(.12*k)),c+max(2,int(.12*k))+1);w=[like(x) for x in r]
        if max(w)<.5*top:break
        P=r[int(np.argmax(w))]/n
    return P,top
def cuts(q,own,k,x0,x1):
    """columns where a wall can be joined: the plainest one in every metre and a half"""
    y=q.astype(np.float32)@np.float32([.3,.59,.11]);e=np.abs(cv2.Sobel(y,cv2.CV_32F,0,1))+np.abs(cv2.Sobel(y,cv2.CV_32F,1,0));c=cv2.blur((e*own).sum(0)[None]/np.maximum(own.sum(0),1)[None],(max(1,int(.25*k)),1))[0]
    o=[x0];st=1.6*k
    while o[-1]+1.7*st<x1:a=int(o[-1]+.6*st);b=int(o[-1]+1.4*st);o.append(a+int(c[a:b].argmin()))
    return o+[x1]
def sections(q,own,k,bad,most=6):
    """shifts along the wall at which its clean part repeats: [(points, likeness)]"""
    y=q.astype(np.float32)@np.float32([.3,.59,.11]);f=min(1,5/k);y=y-cv2.blur(y,(max(3,int(4*k)),)*2);g=(own&~bad).astype(np.float32);g0=cv2.resize(g,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);y=cv2.resize(y*g,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);w=y.shape[1];v={}
    def like(y,g,s):
        a,b,m=y[:,s:],y[:,:-s],g[:,s:]*g[:,:-s]
        return float((a*b*m).sum()/np.sqrt((a*a*m).sum()*(b*b*m).sum()+1)) if m.sum()>.03*g.sum() else -1.
    for s in range(int(2.5*k*f),w-int(3*k*f)):v[s]=like(y,g0,s)
    pk=sorted((s for s in v if v[s]>.4 and v[s]>=max(v.get(s-1,-1),v.get(s+1,-1))),key=lambda s:-v[s]);o=[];Y=q.astype(np.float32)@np.float32([.3,.59,.11]);Y=(Y-cv2.blur(Y,(max(3,int(4*k)),)*2))*g
    for s in pk:
        if len(o)>=most:break
        if any(abs(s/f-t)<k for t,_ in o):continue
        c=int(s/f);z=[(like(Y,g,x),x) for x in range(c-int(1/f)-1,c+int(1/f)+2) if 0<x<Y.shape[1]]
        l,x=max(z);o.append((x,l))
    return o
def under(bad,k):
    """trees stand on the ground: below a crown nothing is to be trusted either"""
    n,l,s,_=cv2.connectedComponentsWithStats(bad.astype(np.uint8));big=np.isin(l,[i for i in range(1,n) if s[i,4]>6*k*k]);return bad|(np.maximum.accumulate(cv2.erode(big.astype(np.uint8),np.ones((1,max(1,int(.8*k))),np.uint8)),0)>0)
def chain(cost,jump):
    """cheapest choice for each column when every change between neighbours costs jump"""
    A=cost[0].copy();B=[]
    for i in range(1,len(cost)):
        g=A.argmin();p=np.where(A<=A[g]+jump,np.arange(cost.shape[1]),g);A=np.minimum(A,A[g]+jump)+cost[i];B.append(p)
    m=[int(A.argmin())]
    for p in B[::-1]:m.append(int(p[m[-1]]))
    return m[::-1]
def storeys(q,own,bad,k,foot=None,P=None,least=.05,far=9,eaves=.5):
    """q picture, bad what is hidden. foot: metres at the bottom that are not a storey (plinth); eaves: metres at the top that are not copied.
    Returns the new picture, what was done, and what could not be"""
    h,w=own.shape;out=q.astype(np.float32).copy();done=np.zeros_like(own);left=bad.copy()
    if P is None:P,_=period(q,own,k,bad)
    if not P:return out,done,left
    foot=int((1.1 if foot is None else foot)*k);H=h-foot;ev=int(eaves*k);R=max(1,int(.1*k));good=own&~bad
    # a storey is cut in two where its rows are plainest, so that a parapet and the windows over it can come from different storeys
    y=q.astype(np.float32)@np.float32([.3,.59,.11]);e=np.abs(cv2.Sobel(y,cv2.CV_32F,1,0));r=(e*good).sum(1)/np.maximum(good.sum(1),1);r[good.sum(1)<.1*w]=np.nan;n=int(round(P));fold=np.zeros(n);cnt=np.zeros(n)
    for v in range(int(1.2*k),H):
        if r[v]==r[v]:f=int((v%P)/P*n)%n;fold[f]+=r[v];cnt[f]+=1
    fold=np.where(cnt>0,fold/np.maximum(cnt,1),1e9);fold=cv2.blur(np.tile(fold,3)[None].astype(np.float32),(max(1,int(.25*k)),1))[0][n:2*n]
    c1=int(fold.argmin());d=np.abs((np.arange(n)-c1+n/2)%n-n/2);c2=int(np.where(d>.3*n,fold,1e9).argmin())
    E=sorted({0,H}|{int(round(j*P+c)) for j in range(-1,int(H/P)+2) for c in(c1,c2) if .3*k<j*P+c<H-.3*k})
    C=cuts(q,good,k,0,w);S=lambda m:np.pad(np.cumsum(np.cumsum(m.astype(np.float64),0),1),((1,0),(1,0)));I,O=S(bad),S(own);part=lambda J,a,b,c,d:J[d,b]-J[c,b]-J[d,a]+J[c,a];gm=good.astype(np.float32);rnd=np.random.default_rng(w*7+h)
    X=[(0,0.)]
    for x,l in sections(q,own,k,bad):
        for t in(1,2,3):
            if x*t<w:X+=[(d*x*t,8+14*(1-l)+2*(t-1)) for d in(1,-1)]
    N=[0]+[n*u for n in range(1,far) for u in(1,-1)];nc=len(C)-1;cost=np.full((len(E)-1,nc,len(X),len(N)),1e4)
    for j in range(len(E)-1):
        y0,y1=E[j],E[j+1];luck=rnd.uniform(0,2.2,len(N)) # not the same curtains on every storey
        for i in range(nc):
            a,b=C[i],C[i+1];ar=max(1,part(O,a,b,y0,y1))
            for u,(x,xc) in enumerate(X):
                if a+x<0 or b+x>w:continue
                for v,n in enumerate(N):
                    d=int(round(n*P));s0,s1=y0-d,y1-d
                    if n and (s0<-.05*P or s1>H+2):continue
                    s0=max(0,s0);s1=min(h,s1);f=part(I,a+x,b+x,s0,s1)/ar;cov=part(O,a+x,b+x,s0,s1)/ar;same=n==0 and x==0
                    cost[j,i,u,v]=0 if same and f<least else 60*f+(2 if same else xc+(1.2+.12*abs(n)+luck[v] if n else 0))+(30*(1-cov) if cov<.97 and not same else 0)+(12 if s0<ev and n and y0>ev else 0)
    # a column of the wall takes all its storeys from one part of the house, else the windows would not stand over each other
    own0=cost[:,:,0,0];best=cost.min(3);way=chain(best.sum(0),2.5*len(E)/4)
    for j in range(len(E)-1):
        y0,y1=E[j],E[j+1]
        if y1<=y0:continue
        c=np.stack([np.r_[own0[j,i] if way[i]==0 else 1e4,cost[j,i,way[i]]] for i in range(nc)]);m=chain(c,1.5);acc=np.zeros((y1-y0,w,3),np.float32);wt=np.zeros((1,w,1),np.float32);Y=np.arange(y0,y1);T=q[y0:y1].astype(np.float32);tg=gm[y0:y1];i=0
        what=[(0,0) if m[i]==0 else (N[m[i]-1],X[way[i]][0]) for i in range(nc)]
        while i<nc:
            e=i
            while e+1<nc and what[e+1]==what[i]:e+=1
            n,x=what[i];a,b=C[i],C[e+1];a2,b2=max(0,a-R,-x),min(w,b+R,w-x);S_=T[:,a2:b2]
            if n or x:
                src=np.clip(Y-int(round(n*P)),ev if y0>ev else 0,h-1);S_=q[src,a2+x:b2+x].astype(np.float32);sg=gm[src,a2+x:b2+x]
                # light: where both are clean
                both=(sg*tg[:,a2:b2])[...,None];z=3*k;bl=lambda u:cv2.GaussianBlur(u,(0,0),z,borderType=cv2.BORDER_REFLECT)
                lum=np.float32([.3,.59,.11]);A=(T[:,a2:b2]@lum)[...,None];D=(S_@lum)[...,None];ref=.3*float(D.mean());gain=((bl(A*both)+ref)/(bl(D*both)+ref))[...,None];S_=S_*np.clip(gain,.95,1.06);done[y0:y1,a:b]=True;left[y0:y1,a:b]=bad[src,a+x:b+x]
            c=np.arange(a2,b2)+.5;f=np.ones(b2-a2,np.float32)
            if a>0:f=np.minimum(f,np.clip((c-a+R)/(2*R),0,1))
            if b<w:f=np.minimum(f,np.clip((b+R-c)/(2*R),0,1))
            f=np.maximum(f,1e-4)[None,:,None];acc[:,a2:b2]+=S_*f;wt[:,a2:b2]+=f;i=e+1
        out[y0:y1]=acc/np.maximum(wt,1e-6)
    # the foot of the wall: the plain colour of what can be seen of it
    b=bad[H:];g=own[H:]&~b
    if foot>2 and b.any():
        col=np.median(q[H:][g],0) if g.sum()>k*k else np.median(q[good],0)*.8;n=h-H
        z=np.stack([np.median(q[H+v][g[v]],0) if g[v].sum()>.05*w else col for v in range(n)]).astype(np.float32);l=(z@np.float32([.3,.59,.11]))[:,None];z=l+(z-l)*np.minimum(1,.16*l/np.maximum(np.abs(z-l).max(1,keepdims=True),1)) # no painted balcony at the foot
        z=np.repeat(z[:,None],w,1)+cv2.GaussianBlur(rnd.normal(0,1,(n,w)).astype(np.float32),(0,0),max(.8,.15*k))[...,None]*9
        a=cv2.GaussianBlur(cv2.dilate(b.astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32),(0,0),max(1,.15*k))[...,None];out[H:]=z*a+out[H:]*(1-a);done[H:]|=b;left[H:]=False
    return np.clip(out,0,255),done&own,left&own
def by(q,own,k,do):
    """do: ['korrus',look for trees 0/1,foot or 0,eaves or 0,[[x0,x1,y0,y1],...] parts of the wall that are hidden]"""
    from tee import hidden
    _,look,foot,eaves,B=do;hh,ww=own.shape;bad=under(hidden(q,own,k,True),k) if look else np.zeros_like(own)
    for a,b,c,d in B:bad[int(c*hh):int(np.ceil(d*hh)),int(a*ww):int(np.ceil(b*ww))]=True
    return storeys(q,own,bad&own,k,foot=foot or None,eaves=eaves or .5),bad&own
