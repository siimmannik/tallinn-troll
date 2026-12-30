# One sheet: finds the trees on its walls and puts clean wall there. tee.py is used by koik.py and by t5.py (pictures to look at).
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lehed import *;import puu
from paranda import Wall,mend,tone,rows as plain,grainy
import korrus
ROUGH=.045
def hidden(q,own,k,sure=False):
    """sure: somebody has seen the tree on this wall (kindel.json), so fainter signs of it are enough"""
    v=puu.tree(q,k);v[~own]=0;hi=(v>(.65 if sure else .8)).astype(np.uint8);lo=(v>(.36 if sure else .42)).astype(np.uint8)
    n,l=cv2.connectedComponents(lo);keep=np.zeros(n,bool);c=np.bincount(l[hi>0],minlength=n);mean=np.bincount(l.ravel(),v.ravel(),n)/np.maximum(np.bincount(l.ravel(),minlength=n),1);keep[(c>.8*k*k)&(mean>(.52 if sure else .68))]=True;
    # yellow paint is smooth, leaves are not
    y=q.astype(np.float32)@np.float32([.21,.72,.07]);z=max(3,int(.5*k)|1);b=lambda a:cv2.blur(a,(z,z));rough=np.sqrt(np.maximum(b(y*y)-b(y)**2,0))/(b(y)+20);keep&=np.bincount(l.ravel(),rough.ravel(),n)/np.maximum(np.bincount(l.ravel(),minlength=n),1)>(.012 if sure else ROUGH)
    keep[0]=False;m=keep[l]
    # specks of wall between the leaves, then the edge of the crown
    r=max(1,int(.42*k));e=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1));m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,e(max(1,int(.45*k))));m=cv2.dilate(m,e(r))>0
    # what is left of the wall in crumbs is no wall to go by
    n,l,s,_=cv2.connectedComponentsWithStats((own&~m).astype(np.uint8),connectivity=4);small=np.where(s[:,4]<1.2*k*k)[0];m|=np.isin(l,small[small>0])&own
    return m&own
from scipy.spatial import cKDTree
def roads():
    import glob,json
    A=[]
    for f in glob.glob('public/kaart*.json'):
        for q in json.load(open(f,encoding='utf8')).get('paths',{}).values():A.append(np.stack([q['x'],q['y']],1)[::4])
    # and the side streets that can be driven
    for f in glob.glob('public/tanavad*.json'):
        for w in json.load(open(f,encoding='utf8'))['ways']:
            q=np.array(w[5],float).reshape(-1,2);d=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.arange(0,d[-1]+20,20);A.append(np.stack([np.interp(t,d,q[:,0]),np.interp(t,d,q[:,1])],1))
    return np.unique(np.round(np.concatenate(A)),axis=0)
ROADS=cKDTree(roads())
# walls with a painting or a poster over them, taken for leaves
KEEP={(285,201),(285,219)}
def place(o,x0,x1,y0,y1,fx,fy=None):
    """a piece of the wall put over another by hand"""
    hh,ww=o.own.shape;a,b,c,d=int(x0*ww),min(ww,int(np.ceil(x1*ww))),int(y0*hh),min(hh,int(np.ceil(y1*hh)));m=np.zeros_like(o.own);m[c:d,a:b]=True
    if fx<0:
        # the colour of the wall beside it, not of what stands under it
        g=o.own&~m&~(o.bad&~o.done);ink=tone(o.im,g,o.k,(35,85));V=Wall(o.im,~g,o.own,o.k,o.z);q=grainy(plain(V,ink if ink is not None else np.float32([180,175,165])),o.k,7)
    else:
        n=np.arange(ww)-a+int(fx*ww);l=np.arange(hh)-c+int((y0 if fy is None else fy)*hh);q=o.im[np.clip(l,0,hh-1)][:,np.clip(n,0,ww-1)]
    s=cv2.GaussianBlur(m.astype(np.float32),(0,0),max(.6,.06*o.k))[...,None];o.im=np.where(m[...,None],q*s+o.im*(1-s),o.im).astype(np.float32);o.done|=m&o.own
def sheet(i,least=4,only=None):
    # None: mends whatever is found. only: {first triangle of a wall: what to do}, walls that somebody has looked at (kindel.json); the others are left alone.
    # What to do: [] find the tree with a lighter hand; [[x0,x1,y0,y1],...] the tree is there (parts of the width and of the height from the top);
    # a fifth number says where along the wall to copy it from (-1: plain wall), a sixth from what height; 'uus' or ['uus',r,g,b] draw the wall anew;
    # ['korrus',...] blocks of flats, storey by storey (korrus.py)
    P,U,h=tris(i);im=photo(i);H,Wd=im.shape[:2];WW=walls(P,U,Wd,H,least);ho=houses(P);out=im.astype(np.float32).copy();by={};rows=[];homes=None if only is None else {ho[w['t'][0]] for w in WW if int(w['t'][0]) in only}
    for w in WW:
        k=w['dens']
        if homes is not None and ho[w['t'][0]] not in homes:continue
        if ROADS.query(w['mid'][:2])[0]>140:continue
        if k<1.5 or (w['u1']-w['u0'])*k>3000 or (w['v1']-w['v0'])*k>2500:continue
        q,M=straight(im,w);own=cover(P,w,k,q.shape)>0
        if own.sum()<8:continue
        if (i,int(w['t'][0])) in KEEP:continue
        mine=only is not None and int(w['t'][0]) in only;do=only[int(w['t'][0])] if mine else None;ink0=None
        if do and do[0]=='uus':ink0=np.float32(do[1:]);do='uus'
        bad=hidden(q,own,k,mine and not isinstance(do,list) or do==[]);o=Wall(q,bad,own,k,w['v1']);o.sure=mine;o.anew=do=='uus';o.ink=ink0;o.done=np.zeros_like(own)
        if mine and isinstance(do,list) and do and do[0]=='korrus':(o.ready,o.done,_),o.bad=korrus.by(q,own,k,do);o.good=own&~o.bad
        elif mine and isinstance(do,list) and do:
            hh,ww=own.shape;m=np.zeros_like(own)
            for a,b,c,d,*e in do:
                if e:place(o,a,b,c,d,*e);continue
                m[int(c*hh):int(np.ceil(d*hh)),int(a*ww):int(np.ceil(b*ww))]=True
            o.good=own&~(bad&~o.done)&~m;o.bad=m&own
        o.w=w;o.M=M;o.share=(o.bad|o.done).sum()/max(1,own.sum());by.setdefault(ho[w['t'][0]],[]).append(o)
    for hs in by.values():
        ink=None;good=[(tone(o.im,o.good,o.k),o.good.sum()/o.k**2) for o in hs];good=[(c,a) for c,a in good if c is not None and a>2]
        if good:ink=np.average([c for c,_ in good],0,[a for _,a in good])
        for o in hs:
            if o.share<.004 and not o.anew or only is not None and not o.sure:continue
            near=sorted((x for x in hs if x is not o and x.good.sum()/x.k**2>5),key=lambda x:(abs(x.w['n']@o.w['n'])<.9,-x.good.sum()/x.k**2))[:5]
            c=ink
            if o.ink is not None and len(o.ink):o.im[:]=c=o.ink;o.good=o.own.copy()
            if c is None:c=np.array([[196,186,164],[186,176,160],[205,198,182],[178,170,158],[200,184,150]][int(abs(o.w['mid'][0]*7+o.w['mid'][1]*3))%5],np.float32)
            seed=int(abs(o.w['mid'][0]*10)+abs(o.w['mid'][1]*10))
            # the two halves of a wall are drawn alike
            if o.anew:seed=int(round(o.w['u0']*2)*7919+round(o.w['u1']*2)*104729+round(o.w['v1']*2)*31)%1000003
            new,took=(o.ready,{'korrus':1}) if getattr(o,'ready',None) is not None else mend(o,near,c,seed)
            if 'kept' in took and not o.done.any():continue
            o.bad=o.done if 'korrus' in took else o.bad|o.done
            o.new=new;o.took=took;rows.append(o)
            # back onto the sheet, with the padding round the piece
            K2=o.M;hh,ww=o.bad.shape;cs=np.array([[0,0,1],[ww,0,1],[0,hh,1],[ww,hh,1]],float)@K2.T;x0,y0=np.floor(cs.min(0)).astype(int)-3;x1,y1=np.ceil(cs.max(0)).astype(int)+4;x0,y0=max(0,x0),max(0,y0);x1,y1=min(Wd,x1),min(H,y1)
            if x1<=x0 or y1<=y0:continue
            T=K2.copy();T[:,2]-=[x0,y0];soft=cv2.GaussianBlur(cv2.dilate(o.bad.astype(np.float32),np.ones((3,3))),(0,0),max(.7,.08*o.k));a=cv2.warpAffine(soft,T,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);z=cv2.warpAffine(new.astype(np.float32),T,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            m=np.zeros((y1-y0,x1-x0),np.uint8)
            for t in o.w['t']:cv2.fillConvexPoly(m,np.round((U[t]*[Wd/65535,H/65535]-.5-[x0,y0])*16).astype(np.int32),1,cv2.LINE_8,4)
            m=cv2.dilate(m,np.ones((5,5),np.uint8)).astype(np.float32)*a;R=out[y0:y1,x0:x1];R+=(z-R)*m[...,None]
    return im,np.clip(out,0,255).astype(np.uint8),rows
