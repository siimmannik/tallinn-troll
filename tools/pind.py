# Keretahvlite pind: värv, reljeef (normaalkaart) ja karedus ühest joonisest.
# Mõõdud meetrites; x = kaugus ninast, z = kõrgus teest. Reljeef millimeetrites.
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
class Pind:
    def __init__(s,L,H,K,color,mirror,seed=3):
        s.L,s.H,s.K,s.mirror=L,H,K,mirror;W=int(L*K),int(H*K)
        s.c=Image.new('RGB',W,color);s.h=Image.new('F',W,0.0);s.r=Image.new('F',W,.30);s.a=Image.new('F',W,1.0)
        s.dc,s.dh,s.dr,s.da=(ImageDraw.Draw(i) for i in(s.c,s.h,s.r,s.a));s.rnd=np.random.default_rng(seed)
    def X(s,x):return (s.L-x if s.mirror else x)*s.K
    def Z(s,z):return (s.H-z)*s.K
    def q(s,x0,z0,x1,z1):
        a,b=sorted((s.X(x0),s.X(x1)));c,d=sorted((s.Z(z0),s.Z(z1)));return [a,c,b,d]
    def w(s,m):return max(1,round(m*s.K))
    # Vahe kahe pleki vahel: sügav joon, tume põhi.
    def seam(s,pts,wide=.006,deep=2.4,dark=.42):
        p=[(s.X(x),s.Z(z)) for x,z in pts]
        s.da.line(p,fill=.80,width=s.w(wide*3.2));s.dh.line(p,fill=-deep,width=s.w(wide));s.da.line(p,fill=dark,width=s.w(wide));s.dr.line(p,fill=.8,width=s.w(wide))
    # Luuk: kumerate nurkadega vahe ümber, veidi sisse vajunud servad, lukud ja hinged.
    def flap(s,x0,z0,x1,z1,locks=2,hinge=True,r=.03):
        b=s.q(x0,z0,x1,z1);R=s.w(r);s.da.rounded_rectangle([b[0]-3,b[1]-3,b[2]+3,b[3]+3],R,outline=.80,width=s.w(.020));s.dh.rounded_rectangle(b,R,outline=-2.6,width=s.w(.006));s.da.rounded_rectangle(b,R,outline=.40,width=s.w(.006));s.dr.rounded_rectangle(b,R,outline=.8,width=s.w(.006))
        for i in range(locks):s.lock(x0+(x1-x0)*((i+.5)/locks),z0+.055)
        if hinge:
            for i in(.18,.82):
                x=x0+(x1-x0)*i;b=s.q(x-.035,z1-.012,x+.035,z1+.012);s.dh.rectangle(b,fill=2.2);s.dr.rectangle(b,fill=.45);s.da.rectangle(b,fill=.86)
    def lock(s,x,z,r=.013):
        c=[s.X(x)-r*s.K,s.Z(z)-r*s.K,s.X(x)+r*s.K,s.Z(z)+r*s.K];s.dh.ellipse(c,fill=1.4);s.dc.ellipse(c,fill=(122,126,130));s.dr.ellipse(c,fill=.35);s.dc.line([c[0]+3,s.Z(z),c[2]-3,s.Z(z)],fill=(30,32,34),width=2)
    # Ribidega õhuvõre.
    def louvre(s,x0,z0,x1,z1,n,tone=None):
        b=s.q(x0,z0,x1,z1);s.dh.rectangle(b,fill=-3)
        if tone:s.dc.rectangle(b,fill=tone)
        step=(b[3]-b[1])/n
        for i in range(n):
            y=b[1]+i*step
            for k in range(max(2,int(step))):
                f=k/step;s.dh.line([b[0]+2,y+k,b[2]-2,y+k],fill=-4+6.5*f);s.da.line([b[0]+2,y+k,b[2]-2,y+k],fill=.30+.70*f**.7)
        s.da.rectangle(b,outline=.4,width=2)
    # Väljaulatuv liist.
    def trim(s,x0,z0,x1,z1,h=3,col=None,rough=.5):
        b=s.q(x0,z0,x1,z1);e=[b[0],b[3],b[2],b[3]+s.w(.012)];s.da.rectangle(e,fill=.72)
        s.dh.rectangle(b,fill=h);s.dr.rectangle(b,fill=rough)
        if col:s.dc.rectangle(b,fill=col)
    def rivets(s,x0,z0,x1,z1,step=.09,r=.0055):
        n=max(1,int(np.hypot(x1-x0,z1-z0)/step))
        for i in range(n+1):
            x,z=x0+(x1-x0)*i/n,z0+(z1-z0)*i/n;a=r*s.K;b=[s.X(x)-a,s.Z(z)-a,s.X(x)+a,s.Z(z)+a];s.da.ellipse([b[0],b[1]+1,b[2]+1,b[3]+2],fill=.74);s.dh.ellipse(b,fill=1.3)
    def noise(s,fx,fz):
        # Sujuv müra, mille laik on umbes fx × fz meetrit.
        w,h=s.c.size;n=s.rnd.normal(0,1,(max(2,int(s.H/fz)+2),max(2,int(s.L/fx)+2))).astype('f4');im=Image.fromarray(n).resize((w,h),Image.BICUBIC);a=np.asarray(im);return a/(a.std()+1e-6)
    # `oil` = plekkide lainetus millimeetrites, `wear` = kriimud ja tuhmumine.
    def save(s,path,size,oil=.35,wear=.4):
        h=np.asarray(s.h.filter(ImageFilter.GaussianBlur(.9)) if False else s.h).copy();w0,h0=s.c.size
        h+=s.noise(.55,.40)*oil+s.noise(.16,.13)*oil*.10
        c=np.asarray(s.c).astype('f4')/255;a=np.asarray(s.a);r=np.asarray(s.r).copy()
        c*=a[...,None];c*=(1+.012*s.noise(.9,.5)+.008*s.noise(.03,.2))[...,None]
        # Peened kriimud piki külge, nagu harjadega pesust.
        scr=Image.new('F',s.c.size,0.0);d=ImageDraw.Draw(scr)
        for _ in range(int(900*wear)):
            x,y=s.rnd.random()*w0,s.rnd.random()*h0;l=s.rnd.random()*.5*s.K;d.line([x,y,x+l,y+s.rnd.normal(0,3)],fill=float(s.rnd.random()),width=1)
        scr=np.asarray(scr);c=c*(1-.05*scr[...,None]);r=np.clip(r+.10*s.noise(.5,.35)*.5+.22*scr+.04*s.noise(.05,.05),.12,1)
        # Reljeefist normaal; mm meetri kohta on tegelikust veidi tugevam, et see paistaks.
        k=s.K/1000*1.5;gy,gx=np.gradient(h);nx,ny=-gx*k,gy*k;l=np.sqrt(nx*nx+ny*ny+1);n=np.stack([nx/l*.5+.5,ny/l*.5+.5,1/l*.5+.5],-1)
        im=lambda v:Image.fromarray((np.clip(v,0,1)*255+.5).astype('u1')).resize(size,Image.LANCZOS)
        im(c).save(path+'.png');im(n).save(path+'_n.png');im(np.stack([np.ones_like(r),r,np.zeros_like(r)],-1)).save(path+'_r.png')
