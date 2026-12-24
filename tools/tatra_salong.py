# KT4 salong: hall ribiline kummipõrand, hele laminaat akende all, kreemid postid, helehallid plastseljaga
# istmed punakaspruuni katte ja toruraamiga, valged valgustid lae mõlemas servas. Istmed vasakul kahe-, paremal ühekaupa.
import math
from vork import MB,Vector,Euler,Matrix,PI
from tatra_kuju import *
def build(obj,mat,M,OSA,G):
    sinine,must,kklaas,plast,hall,teras,alu,nahk,porand,sein,kreem,lagi,valgus,tihend,valge=(M[k] for k in('sinine','must','kklaas','plast','hall','teras','alu','nahk','porand','sein','kreem','lagi','valgus','tihend','valge'))
    toru=mat('Toru_hall',(.52,.53,.52),.4);plastsein=mat('Istmeplast',(.60,.60,.56),.45);punane=mat('Nupp_punane',(.72,.03,.025),.4,0,.3);X,Osa,R=G['X'],G['Osa'],G['R'];SEATS=[]
    def kaar(m,l,r,mt,n=5):
        # Painutatud toru ilma otsakaanteta: sadu istmetorusid on palju, iga kolmnurk loeb.
        l=[Vector(p) for p in l];rr=[]
        for k,p in enumerate(l):
            d=(l[min(k+1,len(l)-1)]-l[max(k-1,0)]).normalized();a=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized();b=d.cross(a);rr.append([p+(a*math.cos(2*PI*i/n)+b*math.sin(2*PI*i/n))*r for i in range(n)])
        for a,b in zip(rr,rr[1:]):
            for i in range(n):j=(i+1)%n;m.face([a[i],a[j],b[j],b[i]],mt,[(0,0)]*4,True)
    def iste(s,p,x,y,z,f):
        # Seljatugi ja põhi: eest punakaspruun, tagant hele plast; torukaar üle seljatoe on ka käepide.
        P=lambda a,b,c:(x+f*a,y+b,z+c)
        def pad(prof,W,th,back):
            n=4
            for k,((x0,z0),(x1,z1)) in enumerate(zip(prof,prof[1:])):
                D=Vector((-(z1-z0),0,x1-x0)).normalized()
                for j in range(n):
                    a,b=-1+2*j/n,-1+2*(j+1)/n;h=lambda q:.014*(1-q**4);Q=lambda u,v,q,o:P(u+D.x*(h(q)*(o==0)-o),q*W[k if (u,v)==(x0,z0) else k+1],v+D.z*(h(q)*(o==0)-o));uv=[(a*.5,x0+z0),(b*.5,x0+z0),(b*.5,x1+z1),(a*.5,x1+z1)]
                    q=[Q(x0,z0,a,0),Q(x0,z0,b,0),Q(x1,z1,b,0),Q(x1,z1,a,0)];s.face(q[::-1] if f>0 else q,nahk,uv[::-1] if f>0 else uv,True)
                    q=[Q(x0,z0,a,th),Q(x0,z0,b,th),Q(x1,z1,b,th),Q(x1,z1,a,th)];s.face(q if f>0 else q[::-1],back,uv,True)
                for e in(-1,1):q=[Q(x0,z0,e,0),Q(x1,z1,e,0),Q(x1,z1,e,th),Q(x0,z0,e,th)];s.face(q if e*f>0 else q[::-1],back,[(0,0)]*4)
        pad([(-.20,.405),(-.175,.430),(.0,.420),(.16,.415)],[.18,.195,.195,.19],.035,plastsein);pad([(.155,.52),(.195,.70),(.225,.86),(.226,.90)],[.185,.195,.19,.16],.030,plastsein)
        l=[(.17,-.150,.40),(.205,-.150,.60),(.262,-.150,.88),(.275,-.110,.975),(.278,.110,.975),(.262,.150,.88),(.205,.150,.60),(.17,.150,.40)]
        kaar(p,[P(*a) for a in l],.0145,toru)
        for q in(-.15,.15):kaar(p,[P(.17,q,.40),P(-.15,q,.395)],.013,toru,4)
        kaar(p,[P(-.10,0,.39),P(-.02,0,0)],.017,toru);kaar(p,[P(.10,0,.39),P(.02,0,0)],.017,toru)
    for r in(0,1):
        i=Osa(r);a0=.55
        # põrand; uste kohal kaks astet alla
        i.box((LOIK-a0,1.34,.02),((a0+LOIK)/2,-.17,FL-.01),porand,uv=.8);i.box((1.4,.26,.02),(1.25,.62,FL-.01),porand,uv=.8);i.box((LOIK-1.9,.26,.02),((LOIK+1.9)/2,-.955,FL-.01),porand,uv=.8)
        c=[1.85]+[t for d in(D1,D2) for t in d]+[LOIK]
        for u,v in zip(c[::2],c[1::2]):i.box((v-u,.58,.02),((u+v)/2,.785,FL-.01),porand,uv=.8)
        for a,b in(D1,D2):
            w=b-a;m=(a+b)/2
            for z,y0,y1 in((UZ+.005,.78,1.075),(.635,.50,.80)):i.box((w,y1-y0,.02),(m,(y0+y1)/2,z-.01),porand,uv=.8);i.box((w,.025,.008),(m,y1-.015,z+.002),alu)
            i.box((w,.012,.27),(m,.785,.50),plast);i.box((w,.012,.27),(m,.50,.765),plast);i.box((w,.03,.008),(m,.51,FL+.002),alu)
            for t in(a-.008,b+.008):i.box((.014,.58,.54),(t,.785,.64),sein,uv=.6)
            i.box((w+.09,.02,.11),(m,HW-.043,UZ+HU+.02),kreem);i.box((w+.05,.20,.20),(m,HW-.16,2.72),kreem);i.box((w*.5,.012,.10),(m,HW-.265,2.72),hall)
        # sisemine nahk: hele laminaat akna all, kreem postid ja friis
        for q,win,doors in((1,AKP,[D1,D2]),(-1,AKV,[])):
            ts=sorted({OTS,LOIK}|{c for g in win+doors for c in g});ins=lambda t,l:any(a<t<b for a,b in l)
            def pl(a,b,z0,z1,m,o=.036):f=[(a,q*(wall(z0)-o),z0),(b,q*(wall(z0)-o),z0),(b,q*(wall(z1)-o),z1),(a,q*(wall(z1)-o),z1)];u=[(a/.6,z0/.6),(b/.6,z0/.6),(b/.6,z1/.6),(a/.6,z1/.6)] if m==sein else [(0,0)]*4;i.face(f if q>0 else f[::-1],m,u if q>0 else u[::-1])
            for a,b in zip(ts,ts[1:]):
                t=(a+b)/2
                if ins(t,doors):continue
                pl(a,b,FL,W0,sein)
                if not ins(t,win):pl(a,b,W0,W1,kreem)
            pl(OTS,LOIK,W1-.004,EAVE-.02,kreem)
            # aknaava kreemid põsed: ilma nendeta paistaks väliskülje sinine serv sisse
            for a,b in win:
                yi=lambda z,o:q*(wall(z)-o);v=[(a,W0),(b,W0),(b,W1),(a,W1)]
                for (t0_,z0_),(t1_,z1_) in zip(v,v[1:]+v[:1]):
                    f=[(t0_,yi(z0_,.004),z0_),(t1_,yi(z1_,.004),z1_),(t1_,yi(z1_,.037),z1_),(t0_,yi(z0_,.037),z0_)];i.face(f[::-1] if q>0 else f,kreem,[(0,0)]*4)
            for a,b in win:i.box((b-a+.06,.030,.026),((a+b)/2,q*(HW-.050),W0-.018),alu)
            for u,v in zip(([OTS]+[t for d in doors for t in d]+[LOIK])[::2],([OTS]+[t for d in doors for t in d]+[LOIK])[1::2]):i.box((v-u,.02,.08),((u+v)/2,q*(HW-.045),FL+.04),plast)
        S=G['nina'];N=G['Nn'];H=[(-SW,SW,NW)]+[(q*a if q>0 else -b,q*b if q>0 else -a,c) for q in(-1,1) for (a,b),c in((NURK,NW),(KITSAS,W1))];us=sorted({round(v,3) for v in [-SL+.002+(2*SL-.004)*k/40 for k in range(41)]+[c for h in H for c in h[:2]]})
        In=lambda u,z:Vector(S(u,z))-N(u,z)*.036
        for z0,z1 in((FL,W0),(W0,W1),(W1,NW),(NW,EAVE-.01)):
            for a,b in zip(us,us[1:]):
                if any(h[0]<(a+b)/2<h[1] and W0<(z0+z1)/2<h[2] for h in H):continue
                i.face([In(b,z0),In(b,z1),In(a,z1),In(a,z0)],(sein if z0==FL else kreem) if r else (plast if z0==FL else hall),[(b/.6,z0/.6),(b/.6,z1/.6),(a/.6,z1/.6),(a/.6,z0/.6)] if r else [(0,0)]*4,True)
        # lagi ja valgustid
        prof=[(0,2.985),(.45,2.975),(.75,2.945),(.97,2.88),(1.025,2.80)];t0=.75 if r else 2.0
        for q in(-1,1):
            for (p,z0),(s_,z1) in zip(prof,prof[1:]):f=[(t0,q*p,z0),(LOIK,q*p,z0),(LOIK,q*s_,z1),(t0,q*s_,z1)];i.face(f if q<0 else f[::-1],lagi,[(0,0)]*4,True)
            for k in range(4):
                t=2.75+k*1.55;i.box((1.10,.20,.045),(t,q*.80,2.905),valge,(q*-.42,0,0));i.box((1.04,.15,.02),(t,q*.79,2.882),valgus,(q*-.42,0,0))
        # lae plekkide vahed
        for t in(1.40,3.55,4.85,6.10,7.45,8.45):
            if t<t0:continue
            for q in(-1,1):
                for (p,z0),(s_,z1) in zip(prof,prof[1:]):
                    f=[(t-.016,q*p,z0-.007),(t+.016,q*p,z0-.007),(t+.016,q*s_,z1-.007),(t-.016,q*s_,z1-.007)];i.face(f if q<0 else f[::-1],alu,[(0,0)]*4)
        for t in(2.6,6.5):i.box((.72,.60,.02),(t,0,2.978),alu);i.box((.62,.50,.012),(t,0,2.964),mat('Luuk_punane',(.45,.10,.05),.6))
        obj(i,'Salong_%d'%r,parent=OSA[r])
        # istmed: kõik sõidusuunas, peale mõne tagurpidise uste juures
        s=Osa(0);p=Osa(0);kohad=[]
        rida=[2.62+.755*k for k in range(8)] if not r else [1.10+.0*0]+[1.95+.755*k for k in range(9)]
        for k,t in enumerate(rida):
            if t>LOIK-.55:continue
            for y in((-.835,-.425) if r==0 or t>1.5 else (-.62,-.205,.205)):kohad.append((t,y,1 if not r or t>1.5 or True else 1))
        for k,t in enumerate((3.62,4.35,5.10,5.85)):kohad.append((t,.835,1 if k else -1) if not r else (t,.835,1 if k<3 else -1))
        if r:kohad+=[(1.45,.80,1)]
        kohad=kohad[:-1] if r else kohad[1:]
        for t,y,f in kohad:
            x=X(r,t);iste(s,p,x,y,FL,f);SEATS.append((x,y,FL,f,r))
        obj(s,'Istmed_%d'%r,parent=OSA[r],sharp=45)
        # torud: lae all kaks pikka, postid, piirded uste juures
        for y in(-.18,.36):
            a,b=sorted((X(r,2.1 if not r else 1.2),X(r,LOIK-.1)));p.tube((a,y,2.50),(b,y,2.50),.016,toru,8)
            for k in range(5):x=a+.1+(b-a-.2)*k/4;p.tube((x,y,2.50),(x,y,2.97),.012,toru,6)
        for t,y in((3.42,.48),(4.85,.36),(6.27,.48),(7.90,.48),(8.45,-.18),(2.35,-.18)):x=X(r,t);p.tube((x,y,FL),(x,y,2.95),.0175,toru,10)
        for t in(3.33,6.36,7.80)+((1.89,) if r else ()):
            x=X(r,t);p.box((.018,.50,.66),(x,.80,1.25),sein,uv=.6);p.tube((x,.55,FL),(x,.55,2.50),.0165,toru,8);p.tube((x,.55,1.62),(x,1.05,1.62),.0155,toru,8)
        for D in(D1,D2):
            for t in D:x=X(r,t);p.tube((x,.60,.95),(x,.95,.75),.014,toru,6)
        if r:
            for y in(-.6,0,.6):p.tube((X(1,.36),y,1.62),(X(1,.36),y,1.95),.012,toru,6)
            p.tube((X(1,.36),-.72,1.95),(X(1,.36),.72,1.95),.016,toru,8)
        # käerihmad lakke jooksvate torude küljes: must rihm ja läbipaistev kolmnurk
        rihm=mat('Rihm',(.025,.025,.027),.8);sang=mat('Rihma_sang',(.70,.73,.74),.25)
        for y in(-.18,.36):
            for k in range(5):
                x=X(r,2.75+k*1.32+(.4 if y>0 else 0));p.box((.030,.006,.17),(x,y,2.415),rihm);p.box((.034,.040,.030),(x,y,2.50),rihm)
                kaar(p,[(x-.062,y,2.235),(x-.012,y,2.335),(x+.012,y,2.335),(x+.062,y,2.235),(x-.062,y,2.235)],.0075,sang,4)
        obj(p,'Postid_%d'%r,parent=OSA[r])
        # kirjad ja kleebised: kõik oma tehtud, firmadeta
        paber=mat('Paber',(1,1,1),.8,tex='tapaber');k_=MB();U=lambda x0,y0,x1,y1:[(x0/1024,1-y1/512),(x1/1024,1-y1/512),(x1/1024,1-y0/512),(x0/1024,1-y0/512)]
        def leht(t,q,z,w,h,u,o):
            # q: külg; vaataja seisab vaguni keskel
            x=X(r,t);y=q*(wall(z)-o);d=-q*w/2;k_.quad([(x-d,y,z-h/2),(x+d,y,z-h/2),(x+d,y,z+h/2),(x-d,y,z+h/2)],paber,u)
        SK_,TO,VA,PI_,EE,HK=U(0,0,640,128),U(640,0,1024,64),U(640,64,1024,128),U(0,128,192,320),U(192,128,512,320),U(512,128,768,320)
        def lael(t,q,w,h,u):
            x=X(r,t);y0,z0,y1,z1=q*.985,2.852,q*1.018,2.852-h;d=-q*w/2;k_.quad([(x-d,y1,z1),(x+d,y1,z1),(x+d,y0,z0),(x-d,y0,z0)],paber,u)
        lael(4.1,-1,.62,.115,SK_);lael(6.9,-1,.30,.05,VA);lael(5.55,1,.62,.115,SK_);lael(4.1,1,.30,.05,VA)
        for D in(D1,D2):x=X(r,(D[0]+D[1])/2);k_.quad([(x-.16,HW-.262,2.632),(x+.16,HW-.262,2.632),(x+.16,HW-.262,2.678),(x-.16,HW-.262,2.678)],paber,TO)
        leht(4.845,-1,2.10,.085,.085,PI_,.043);leht(4.845,1,2.05,.085,.085,PI_,.043);leht(7.825,-1,2.05,.11,.14,HK,.043)
        if not r:
            for (y,z,w,h,u) in((-.42,1.62,.36,.22,EE),(.62,1.60,.15,.15,PI_),(-.42,2.79,.28,.20,U(768,128,1024,320))):k_.quad([(1.95,y+w/2,z-h/2),(1.95,y-w/2,z-h/2),(1.95,y-w/2,z+h/2),(1.95,y+w/2,z+h/2)],paber,u)
        obj(k_,'Kirjad_%d'%r,parent=OSA[r])
    # juhiruumi vahesein klaasidega; ukseava ukse pool, kus on lükanduks
    v=MB();t=1.93
    v.box((.03,1.30,1.02),(t,-.42,FL+.51),valge);v.box((.03,1.30,.35),(t,-.42,2.79),valge);v.box((.03,.80,.34),(t,.62,2.79),valge)
    for y in(-1.045,-.42,.21,1.02):v.box((.035,.05,2.0),(t,y,FL+1.0),valge)
    for a,b in((-1.02,-.445),(-.395,.185)):v.quad([(t,a,1.93),(t,b,1.93),(t,b,2.60),(t,a,2.60)],kklaas)
    v.box((.025,.74,1.0),(t+.01,.615,FL+.50),valge);v.quad([(t+.01,.26,1.92),(t+.01,.99,1.92),(t+.01,.99,2.60),(t+.01,.26,2.60)],kklaas);v.box((.02,.04,.14),(t+.035,.32,1.85),teras)
    obj(v,'Vahesein',parent=OSA[0]);return SEATS
