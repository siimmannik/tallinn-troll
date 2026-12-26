# Ikaruse salong: must kummipõrand luukidega, pruunid kõrge seljatoega istmed, mustad torud, beež lagi.
# Kutsutakse failist ikarus.py; esiosa, 260 saba ja 280 järelosa tehakse sama reegliga.
import math
from vork import MB,Vector,Euler,Matrix,PI
def build(obj,mat,M,root,A260,A280,S280,G):
    koll,uksv,must,kklaas,plast,hall,teras,alu,nahk,porand,sein,lagi,beez,valgus,tihend=(M[k] for k in('koll','uksv','must','kklaas','plast','hall','teras','alu','nahk','porand','sein','lagi','beez','valgus','tihend'))
    HW,FL,wall,W0,W1,AK,UZ=(G[k] for k in('HW','FL','wall','W0','W1','AK','UZ'));punane=mat('Nupp_punane',(.72,.03,.025),.4,0,.3);kol=mat('Kollane',(.80,.46,.03),.6);must2=mat('Toru_must',(.045,.045,.048),.42);must=mat('Kabiin_must',(.036,.036,.038),.5)
    SEATS=[]
    def iste(s,x,y,z,parent,f=1,leg=True):
        n=5
        def pad(prof,th,W):
            for k,((x0,z0),(x1,z1)) in enumerate(zip(prof,prof[1:])):
                D=Vector((-(z1-z0),0,x1-x0)).normalized();w0,w1=W[k],W[k+1]
                def P(X,Z,q,w,o):h=.020*(1-abs(q)**4)*(1 if o==0 else 0)+o;return (x+f*(X+D.x*h),y+q*w,z+Z+D.z*h)
                for j in range(n):
                    a,b=-1+2*j/n,-1+2*(j+1)/n;uv=[(a*.4,x0+z0),(b*.4,x0+z0),(b*.4,x1+z1),(a*.4,x1+z1)]
                    q=[P(x0,z0,a,w0,0),P(x0,z0,b,w0,0),P(x1,z1,b,w1,0),P(x1,z1,a,w1,0)];s.face(q[::-1] if f>0 else q,nahk,uv[::-1] if f>0 else uv,True)
                    q=[P(x0,z0,a,w0,-th),P(x0,z0,b,w0,-th),P(x1,z1,b,w1,-th),P(x1,z1,a,w1,-th)];s.face(q if f>0 else q[::-1],nahk,uv if f>0 else uv[::-1],True)
                for e in(-1,1):
                    q=[P(x0,z0,e,w0,-.0),P(x1,z1,e,w1,-.0),P(x1,z1,e,w1,-th),P(x0,z0,e,w0,-th)];s.face(q if e*f>0 else q[::-1],nahk,[(0,0)]*4,True)
        pad([(-.225,.385),(-.215,.425),(-.18,.445),(-.05,.435),(.10,.420),(.165,.43)],.055,[.195,.205,.208,.208,.206,.20])
        pad([(.150,.455),(.185,.56),(.215,.74),(.250,.90),(.268,.965),(.262,.985)],.045,[.200,.208,.205,.175,.150,.140])
        # must käepide seljatoe ülaservas
        p=[(.262,-.205,.800),(.290,-.200,.90),(.305,-.165,.975),(.312,-.09,1.005),(.312,.09,1.005),(.305,.165,.975),(.290,.200,.90),(.262,.205,.800)];p=[(x+f*a,y+b,z+c) for a,b,c in p]
        for a,b in zip(p,p[1:]):s.tube(a,b,.0145,plast,7)
        if leg:
            for q in(-.15,.15):s.tube((x-f*.13,y+q,z+.40),(x-f*.15,y+q,z),.013,must2,7);s.tube((x+f*.12,y+q,z+.40),(x+f*.16,y+q,z),.013,must2,7)
        SEATS.append((x,y,z,f,parent))
    def osa(xa,xb,parent,tag,doors,axles,winL,winR,istmed,postid,luugid,kabiin=False,taga=False):
        i=MB();a0=.44 if kabiin else xa
        # põrand: vahekäik ja uksevahed
        i.box((xb-a0,1.78 if not kabiin else .60,.02),((a0+xb)/2,-.28 if not kabiin else .31,FL-.01),porand,uv=.7)
        if kabiin:i.box((xb-2.0,1.20,.02),((2.0+xb)/2,-.59,FL-.01),porand,uv=.7)
        cut=[a0]+[c for d in doors for c in d]+[xb]
        for u,v in zip(cut[::2],cut[1::2]):
            # rattakoopa kohal põrandat ei ole: seda näeks koopast
            l=[u]+[e for a in axles if u<a<v for e in(a-.34,a+.34)]+[v]
            for p,q in zip(l[::2],l[1::2]):
                if q-p>.03:i.box((q-p,.62,.02),((p+q)/2,.915,FL-.01),porand,uv=.7)
        for x,w,l in luugid:
            i.box((l,w,.004),(x,-.02,FL+.002),porand,uv=.5)
            for e in(-1,1):i.box((.022,w+.02,.007),(x+e*l/2,-.02,FL+.003),alu);i.box((l,.022,.007),(x,-.02+e*w/2,FL+.003),alu)
        # istmealune hall astang seina ääres
        # lagi ja kaared
        y1=1.02;prof=[(0,2.945),(.55,2.93),(.85,2.895),(y1,2.845),(1.165,2.765),(1.185,2.71)];cx=max(a0,.62)
        for sg in(-1,1):
            for (p,z0),(q,z1) in zip(prof,prof[1:]):f=[(cx,sg*p,z0),(xb,sg*p,z0),(xb,sg*q,z1),(cx,sg*q,z1)];i.face(f if sg<0 else f[::-1],lagi,[(0,0)]*4,True)
        x=cx+.9
        while x<xb-.2:
            for sg in(-1,1):
                for (p,z0),(q,z1) in zip(prof,prof[1:]):i.tube((x,sg*p,z0-.002),(x,sg*q,z1-.002),.005,alu,5)
            x+=1.5
        # valgustid ja katuseluugid
        x=cx+1.0;k=0
        while x<xb-.3:i.box((.24,.13,.045),(x,(-.60,.60)[k%2],2.905),beez,((.08,-.08)[k%2],0,0));i.box((.20,.10,.03),(x,(-.60,.60)[k%2],2.885),valgus,((.08,-.08)[k%2],0,0));x+=1.15;k+=1
        for x in ((3.1,5.4,7.7) if kabiin else ((xa+xb)/2,)):
            i.box((.80,.68,.03),(x,0,2.935),alu);i.box((.70,.58,.012),(x,0,2.916),plast);i.box((.64,.52,.010),(x,0,2.910),lagi)
            for q in(-.2,.2):i.box((.04,.22,.035),(x,q,2.895),plast)
        # seinad: hele laminaat akna all, kollased postid akende vahel
        for sg,win in((-1,winL),(1,winR)):
            ds=doors if sg>0 else [];st=2.0 if kabiin and sg<0 else a0;c=[st]+[e for d in ds for e in d]+[xb]
            for u,v in zip(c[::2],c[1::2]):
                if v-u<.05:continue
                i.box((v-u,.018,W0-1.105),((u+v)/2,sg*(HW-.040),(W0+1.105)/2-.045),sein);i.box((v-u,.035,.028),((u+v)/2,sg*(HW-.052),W0-.032),alu)
                l=[u]+[e for a in axles if u<a<v for e in(a-.34,a+.34)]+[v]
                for p,q in zip(l[::2],l[1::2]):
                    if q-p>.02:i.box((q-p,.018,.16),((p+q)/2,sg*(HW-.040),1.02),sein);i.box((q-p,.03,.07),((p+q)/2,sg*(HW-.050),FL+.035),plast)
                ws=[(max(u,q[0]),q[1]) for q in win if q[1]>u+.05 and q[0]<v-.05];l=[u]+[e for q in ws for e in q]+[v]
                for p,q in zip(l[::2],l[1::2]):
                    if q-p>.02:i.box((q-p,.014,W1-W0),((p+q)/2,sg*(wall(2.3)-.034),(W0+W1)/2),koll)
                i.box((v-u,.02,.10),((u+v)/2,sg*(wall(2.85)-.034),W1+.03),koll)
        # rattakoopad: madalad hallid kastid istmete all
        for a in axles:
            for sg in(-1,1):i.box((1.22,.60,.06),(a,sg*.92,FL+.14),beez);[i.box((.02,.60,.13),(a+e*.60,sg*.92,FL+.065),beez) for e in(-1,1)];i.box((1.24,.018,.175),(a,sg*.612,FL+.0875),alu);i.box((1.16,.52,.004),(a,sg*.92,FL+.172),porand,uv=.7)
        # astmed, uksemehhanismi must kast, käsipuud ukse kõrval
        for n,(a,b) in enumerate(doors):
            w=b-a;c=(a+b)/2
            for z,y0,y1_ in((UZ+.01,.90,1.235),(.675,.62,.90)):i.box((w,y1_-y0,.03),(c,(y0+y1_)/2,z-.015),porand,uv=.7);i.box((w,.030,.010),(c,y1_-.02,z+.003),alu)
            i.box((w,.015,.25),(c,.895,.54),plast);i.box((w,.015,.25),(c,.615,.80),plast);i.box((w,.035,.010),(c,.612,FL+.003),alu)
            for x in(a-.010,b+.010):i.box((.018,.62,.55),(x,.915,.67),sein)
            for x in(a-.02,b+.02):i.box((.045,.05,2.30),(x,HW-.045,1.55),koll)
            i.box((w+.1,.05,.18),(c,HW-.055,2.80),koll);i.box((w*.86,.20,.17),(c,HW-.19,2.735),must);i.box((w*.5,.012,.10),(c,HW-.295,2.735),plast)
            for q in(-.2,.2):i.cyl(.018,.01,(c+q,HW-.302,2.735),punane if q>0 else alu,'Y',12)
        obj(i,'Salong'+tag,parent=parent)
        s=MB()
        for x,y,z in istmed:iste(s,x,y,z,parent)
        obj(s,'Istmed'+tag,parent=parent,sharp=50)
        p=MB()
        for q in postid:
            x,y=q[:2];p.tube((x,y,FL),(x,y,2.93),.0175,must2,12);p.cyl(.036,.025,(x,y,FL+.012),plast,seg=14);p.cyl(.040,.035,(x,y,2.915),plast,seg=14)
        # põiki piirded ukse juures ja pikitorud lae all, koonilised kandurid
        for a,b in doors:
            for x in(a-.10,b+.10):
                if a0+.1<x<xb-.02 and not(kabiin and x<.6):
                    p.tube((x,.60,1.72),(x,1.18,1.72),.0165,must2,10);p.box((.022,.54,.62),(x,.90,1.37),beez);p.tube((x,.60,FL),(x,.60,1.72),.0175,must2,10);p.box((.05,.05,.06),(x,.60,1.72),plast)
        st=max(xa+.12,2.2 if kabiin else xa+.12)
        for y in(-.42,.42):
            p.tube((st,y,2.50),(xb-.12,y,2.50),.0165,must2,10);n=max(2,round((xb-st)/1.5))
            for k in range(n):x=st+.15+(xb-st-.45)*k/(n-1);p.cyl(.014,.40,(x,y,2.70),must2,seg=10,r2=.026);p.box((.06,.05,.05),(x,y,2.50),plast)
        if taga:
            X=xb;p.tube((X-.10,-1.05,1.78),(X-.10,1.05,1.78),.017,must2,10)
            for y in(-.95,0,.95):p.tube((X-.10,y,1.78),(X-.02,y,1.74),.012,must2,8)
        obj(p,'Postid'+tag,parent=parent)
    B=FL+.175
    esi=[(2.60,-.96,B)]+[(x,-.96,FL) for x in(3.42,4.17,4.92,5.67,6.42)]+[(7.42,-.96,B),(8.05,-.96,B),(8.78,-.96,FL)]
    esi+=[(x,y,z) for x,z in((2.70,B),(3.46,FL),(4.18,FL),(6.70,FL),(7.46,B),(8.10,B)) for y in(.98,.54)]
    osa(G['TR']*0+.44,G['LOIK'],root,'',[G['D0'],G['D1']],(2.46,7.86),AK['V'],AK['P'],esi,((2.12,.40),(4.62,.30),(6.18,.30),(8.72,.42),(3.05,-.52),(7.0,-.52)),((3.6,.42,.50),(5.0,.80,.66),(5.75,.80,.66),(6.9,.42,.50)),kabiin=True)
    S=G
    osa(G['LOIK'],10.90,A260,'_260',[G['D2']],(),AK['V260'],[],[(9.55,-.96,FL),(10.28,-.96,FL)],((9.12,.42),(10.2,-.42)),((9.8,.42,.50),),taga=True)
    t=MB();t.box((.02,2.30,.88),(10.905,0,1.40),sein);t.box((.02,2.36,.22),(10.90,0,2.88),koll)
    for sg in(-1,1):t.box((.10,.14,1.16),(10.86,sg*1.14,2.35),koll)
    obj(t,'Tagapaneel_260',parent=A260)
    x0=G['TR'];rear=[(x,-.96,FL) for x in(4.72,5.44,6.16,6.88)]+[(7.44,-.96,B),(8.08,-.96,B),(8.82,-.96,FL),(9.54,-.96,FL)]+[(x,y,z) for x,z in((6.02,FL),(6.74,FL),(7.44,B),(8.06,B)) for y in(.98,.54)]
    osa(x0,10.20,S280,'_280',[G['E2'],G['E3']],(7.86,),AK['V280'],AK['P280'],rear,((5.70,.36),(8.30,.40),(9.45,-.42),(4.3,-.46)),((5.2,.42,.50),(7.1,.80,.60),(9.1,.42,.50)),taga=True)
    t=MB();t.box((.02,2.30,.88),(10.205,0,1.40),sein);t.box((.02,2.36,.22),(10.20,0,2.88),koll)
    for sg in(-1,1):t.box((.10,.14,1.16),(10.16,sg*1.14,2.35),koll)
    obj(t,'Tagapaneel_280',parent=S280)
    # liigendi piirded: pehmed mustad kaared mõlemal pool
    for par,x,f,tag in((A280,G['LOIK']-.10,1,'ees'),(S280,x0+.10,-1,'taga')):
        t=MB()
        for sg in(-1,1):
            t.tube((x,sg*1.02,FL),(x,sg*1.02,2.55),.022,must2,10);t.tube((x,sg*1.02,1.85),(x,sg*.62,1.85),.018,must2,10);t.tube((x,sg*.62,1.85),(x,sg*.62,FL),.018,must2,10);t.box((.02,.36,.70),(x,sg*.82,1.45),plast)
        obj(t,'Liigendipiire_'+tag,parent=par)
    return SEATS
