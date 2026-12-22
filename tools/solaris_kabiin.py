# Solaris Urbino IV juhikabiin: kutsutakse failist solaris.py. Teljed: X tahapoole, +Y paremale, Z üles.
# Kolmeosaline armatuur: näidikukoda kahe osutimõõdiku ja ekraaniga, vasak tiib tulede ja õhuavaga,
# parem jäme plokk nelja punase uksenupu ning D-N-R klahvidega.
import math
from vork import MB,Vector,Euler,Matrix,PI
Yd=-.62;CF=.52
Z0=[(0,0)]*4;Q4=((-1,-1),(1,-1),(1,1),(-1,1))
# Klahvide pildid failis klahvid.png, 8 veergu x 4 rida (vt varvid.py)
IKOON={n:i for i,n in enumerate(('uks1','uks2','uks3','kogu','sarv','aku','koja','signaal','tuled','udu','ohutuli','soojus','jahutus','peegel','polvitus','ramp','mikrofon','salongituli','stopp','piletid','kaart','pidur','abi','vent','tagasi','edasi','kuum','raadio','neutraal','katus','voti','luuk'))}
def pilt(n):j=IKOON[n];u,v=(j%8)/8,1-(j//8)/4;return [(u+.012,v-.238),(u+.113,v-.238),(u+.113,v-.012),(u+.012,v-.012)]
# Splain läbi punktide
def splain(P,n):
    P=[Vector(p) for p in P];o=[]
    for k in range(len(P)-1):
        a,b,c,d=(P[max(0,min(len(P)-1,k+j))] for j in(-1,0,1,2))
        for q in range(n):h=q/n;o.append(.5*((2*b)+(c-a)*h+(2*a-5*b+4*c-d)*h*h+(3*b-a-3*c+d)*h**3))
    return o+[P[-1]]
# Pööratud plokk: n juhi poole, s paremale, z üles
class Tiib:
    def __init__(t,C,yaw,w):t.C=Vector(C);t.n=Vector((math.cos(yaw),math.sin(yaw),0));t.s=Vector((-math.sin(yaw),math.cos(yaw),0));t.w=w
    def P(t,s,n,z):return t.C+t.s*s+t.n*n+Vector((0,0,z))
    def keha(t,mb,prof,m):
        w=t.w/2
        for (n0,z0),(n1,z1) in zip(prof,prof[1:]+prof[:1]):mb.face([t.P(-w,n0,z0),t.P(w,n0,z0),t.P(w,n1,z1),t.P(-w,n1,z1)],m,[(0,0),(t.w*2,0),(t.w*2,.2),(0,.2)])
        mb.face([t.P(-w,*q) for q in prof][::-1],m,[(q[0]*2,q[1]*2) for q in prof][::-1]);mb.face([t.P(w,*q) for q in prof],m,[(q[0]*2,q[1]*2) for q in prof])
    # Kaldpind profiili punktide a (all) ja b (üleval) vahel: at(s,u,h), u piki pinda üles keskelt
    def tahk(t,a,b):
        A,B=t.P(0,*a),t.P(0,*b);up=(B-A).normalized();nn=t.s.cross(up)
        if nn.dot(t.n)<0:nn=-nn
        c=(A+B)/2;return (lambda s,u,h=0:c+t.s*s+up*u+nn*h),nn
def build(obj,mat,M,root,G):
    plast,hall,hele,paneel,kangas,kollane,teras,kklaas,ekr,ekr2,punane,vahe,roheline=(M[k] for k in('plast','hall','hele','paneel','kangas','kollane','teras','kklaas','ekr','ekr2','punane','vahe','roheline'))
    nahk=mat('Kabiin_tume',(1,1,1),.62,tex='plastik');kesk=mat('Kabiin_kesk',(.060,.064,.071),.55);riiul=mat('Pult_hele',(.20,.21,.215),.8);klots=mat('Klahv_kere',(.030,.032,.036),.45);roolinahk=mat('Rooli_nahk',(.020,.021,.023),.5);rummukate=mat('Rooli_kate',(.030,.032,.035),.55)
    klahv=mat('Klahvid',(1,1,1),.4,0,.75,tex='klahvid',temit=True);ring=mat('Liist',(.55,.57,.59),.28,.9);omblus=mat('Omblus',(.21,.23,.25),.85);raadio=mat('Ekraan_raadio',(1,1,1),.3,0,1.1,tex='raadio',temit=True);riie=mat('Rulookardin',(.030,.033,.038),.9);paber=mat('Paber',(1,1,1),.9,tex='soiduplaan');juhikangas=mat('Juhi_kangas',(1,1,1),.95,tex='sjuhikangas');tass=mat('Tass',(.86,.85,.80),.4);pael=mat('Vosa',(.62,.55,.33),.8)
    lamp={n:mat('Lamp_'+n,c,.35,0,1.2) for n,c in(('uks',(1,.09,.05)),('koja',(.15,.5,1)),('kaik',(.95,.95,1)))}
    # ---- põrand, sein juhi taga, kabiiniuks
    c=MB()
    c.box((1.75,1.16,.16),(1.32,-.66,CF-.08),plast);c.box((1.0,.9,.012),(1.25,-.64,CF+.008),nahk,uv=.4)
    c.box((.045,1.13,1.10),(2.16,-.68,1.02),hele);c.box((.05,1.15,.05),(2.16,-.68,1.59),kesk);c.box((.02,1.04,.80),(2.16,-.68,2.03),kklaas);c.box((.05,1.15,.06),(2.16,-.68,2.46),kesk)
    c.box((.82,.035,.58),(1.74,-.085,.74),hele);c.box((.82,.05,.05),(1.74,-.085,1.05),kesk);c.box((.80,.012,.62),(1.74,-.085,1.39),kklaas);c.tube((1.33,-.085,1.08),(1.33,-.085,2.46),.015,klots,12);c.tube((1.36,-.055,1.10),(2.10,-.055,1.10),.015,teras,10)
    # kaarjas käepide kabiiniukse välisküljel, nagu Urbino esiuksel
    pts=[(1.36+.30*(1-math.cos(t*PI/14)),-.045+.02*math.sin(t*PI/7),.62+.42*math.sin(t*PI/14)) for t in range(8)]
    for a,b in zip(pts,pts[1:]):c.tube(a,b,.017,teras,12)
    # külje sisepaneel ja lauake juhi akna all, süvend topsile, seisupiduri kang
    c.box((1.62,.05,.56),(1.30,-1.205,.87),riiul);c.box((1.10,.14,.05),(1.60,-1.150,1.075),nahk,uv=.4);c.box((.02,.03,1.20),(2.10,-1.20,1.75),plast)
    c.cyl(.052,.012,(1.33,-1.145,1.103),klots,seg=26);c.box((.17,.10,.03),(1.52,-1.150,1.108),klots);c.tube((1.55,-1.15,1.11),(1.525,-1.15,1.165),.010,klots,12);c.ball(.021,(1.52,-1.15,1.180),klots,(1,1,1.1),16,10);c.box((.030,.075,.022),(1.452,-1.15,1.120),punane)
    obj(c,'Kabiin',bevel=.008,parent=root)
    # ---- riiul klaasi all: veetud ristlõige üle kogu laiuse
    def ees(y):return .085+.30*(abs(y)/1.2)**3.6
    def sile(t):t=max(0,min(1,t));return t*t*(3-2*t)
    def ribs(y):
        k=1-sile((y-.06)/.26);a,f=ees(y),.54+.30*k;z=1.10+.045*k
        return [(a,1.02),(a+.05,1.07),(a+.12,z-.012),((a+f)/2,z),(f-.07,z),(f-.02,z-.010),(f,z-.045),(f-.005,z-.15),(f-.05,z-.24),(f-.09,.72),(f-.10,.37 if y>0 else .54)]
    st=[-1.20+2.40*i/44 for i in range(45)];t=MB()
    for p,q in zip(st,st[1:]):
        A,B=ribs(p),ribs(q)
        for k in range(len(A)-1):
            u=lambda y,i:(y*2.2,sum(math.dist(A[j],A[j+1]) for j in range(i))*2.2)
            t.face([(A[k][0],p,A[k][1]),(A[k+1][0],p,A[k+1][1]),(B[k+1][0],q,B[k+1][1]),(B[k][0],q,B[k][1])],riiul if k<7 else hall,[u(p,k),u(p,k+1),u(q,k+1),u(q,k)],True)
    # tume liist riiuli ja klaasi alumise ääre vahel, mis varjab nina siseseina
    for p,q in zip(st,st[1:]):
        L=lambda y:(ees(y)+.004,y,1.165-.115*y/1.2);t.face([(ees(p)+.012,p,1.0),L(p),L(q),(ees(q)+.012,q,1.0)],nahk,[(p*2,0),(p*2,.3),(q*2,.3),(q*2,0)],True)
    for y in(-.27,.62):
        for q in range(9):t.box((.006,.44,.004),(ees(y)+.055+q*.016,y,1.078+q*.004),klots,(0,-.2,0))
    obj(t,'Pult',parent=root)
    # ---- näidikukoda
    h=MB();n=28;W=.300
    def arch(i,x,o):a=-1+2*i/n;return Vector((x,Yd+a*(W+o),1.120+(.282+o)*(1-abs(a)**4.2)**.55))
    ring1=[(.52,-.10),(.62,-.035),(.74,.0),(.845,.010),(.862,.002),(.856,-.012),(.79,-.024),(.766,-.026)]
    for (x0,o0),(x1,o1) in zip(ring1,ring1[1:]):
        for i in range(n):h.face([arch(i,x0,o0),arch(i,x1,o1),arch(i+1,x1,o1),arch(i+1,x0,o0)],nahk,[(i/n*1.4,x0*2),(i/n*1.4,x1*2),((i+1)/n*1.4,x1*2),((i+1)/n*1.4,x0*2)],True)
    b=[arch(i,.770,-.024) for i in range(n+1)];h.face([tuple(p) for p in b]+[(.770,Yd+W-.024,1.10),(.770,Yd-W+.024,1.10)],klots,[(0,0)]*(n+3))
    h.box((.05,.60,.05),(.842,Yd,1.118),nahk,(0,.35,0))
    # kaks rõngast ekraani kohal: spidomeeter vasakul, pöörded paremal
    nn=Vector((.952,0,.305)).normalized();EK=lambda a,b,c=0:Vector((.8175-.32*b,Yd+a,1.247+b))+nn*c;R=nn.to_track_quat('Z','Y')
    for a in(-1,1):
        C=EK(a*.1202,-.0018,.003)
        for q in range(40):P=lambda i:C+R@Vector((.0865*math.cos(2*PI*i/40),.0865*math.sin(2*PI*i/40),0));h.tube(P(q),P(q+1),.0022,ring,5)
    obj(h,'Naidikukoda',parent=root)
    e=MB();e.quad([EK(-.2055,-.0918),EK(.2055,-.0918),EK(.2055,.0918),EK(-.2055,.0918)],ekr);obj(e,'Ekr_spido',parent=root)
    # ---- tiivad
    PR=[(-.20,.93),(-.20,1.205),(-.165,1.235),(-.130,1.232),(-.045,1.105),(.110,1.030),(.122,1.005),(.105,.915),(.03,.875),(-.10,.88)]
    PL=[(-.18,.99),(-.18,1.215),(-.150,1.240),(-.115,1.236),(-.040,1.125),(.075,1.080),(.085,1.055),(.065,.985),(0,.965)]
    TR=Tiib((.905,-.140,0),-.52,.43);TL=Tiib((.880,-1.055,0),.50,.29)
    k=MB();TR.keha(k,PR,nahk);TL.keha(k,PL,nahk);obj(k,'Pult_tiivad',bevel=.013,parent=root)
    k=MB();rot=lambda v:v.to_track_quat('Z','Y').to_euler()
    def tahvel(at,s,u,w,hh):k.face([at(s+i*w/2,u+j*hh/2,.0012) for i,j in Q4],klots,Z0)
    def klapp(mb,at,s,u,icon,w=.0235,hh=.042,m=None):
        # Kiiklüliti: nõgus klahv kitsas raamis
        e=w/2+.0022;f=hh/2+.0022;T=[at(s+i*e,u+j*f,.0035) for i,j in Q4];B=[at(s+i*e,u+j*f,-.002) for i,j in Q4];mb.face(T,plast,Z0)
        for a in range(4):mb.face([B[a],B[(a+1)%4],T[(a+1)%4],T[a]],plast,Z0)
        prof=((-hh/2,.0085),(0,.0055),(hh/2,.0125));m=m or klots
        for (u0,h0),(u1,h1) in zip(prof,prof[1:]):
            mb.face([at(s-w/2,u+u0,h0),at(s+w/2,u+u0,h0),at(s+w/2,u+u1,h1),at(s-w/2,u+u1,h1)],m,Z0)
            for i in(-1,1):mb.face([at(s+i*w/2,u+u0,.002),at(s+i*w/2,u+u1,.002),at(s+i*w/2,u+u1,h1),at(s+i*w/2,u+u0,h0)][::i],m,Z0)
        for q,z in((1,.0125),(-1,.0085)):mb.face([at(s-w/2,u+q*hh/2,z),at(s+w/2,u+q*hh/2,z),at(s+w/2,u+q*hh/2,.002),at(s-w/2,u+q*hh/2,.002)][::q],m,Z0)
        r=min(w*.42,hh*.24);y0=hh*.24;H=lambda d:.0060+.007*d/(hh/2)
        mb.face([at(s+i*r,u+y0+j*r,H(y0+j*r)) for i,j in Q4],klahv,pilt(icon))
    def ohuava(at,nn,s,u,r):
        R=nn.to_track_quat('Z','Y').to_matrix();C=at(s,u,.004);P=lambda rr,h,q:tuple(C+R@Vector((rr*math.cos(2*PI*q/30),rr*math.sin(2*PI*q/30),h)))
        for (r0,h0),(r1,h1),m in(((r+.008,-.004),(r+.006,.010),ring),((r+.006,.010),(r,.011),ring),((r,.011),(r-.004,-.012),plast),((r-.004,-.012),(.0004,-.014),vahe)):
            for q in range(30):k.face([P(r0,h0,q),P(r0,h0,q+1),P(r1,h1,q+1),P(r1,h1,q)],m,Z0,True)
        side=(at(1,0)-at(0,0)).normalized();up=(at(0,1)-at(0,0)).normalized();B=Matrix((side,up,nn)).transposed()
        for q in(-.6,-.2,.2,.6):k.box((2*math.sqrt(1-q*q)*r*.94,.012,.003),at(s,u+q*r,.002),kesk,(B@Euler((.5,0,0)).to_matrix()).to_euler())
        k.box((.007,2*r*.94,.004),at(s,u,.008),kesk,B.to_euler())
    # PAREM: ülal õhuava ja lülitid; all kaks lülitirida, neli punast nuppu ja D-N-R
    au,nu=TR.tahk(PR[4],PR[3]);al,nl=TR.tahk(PR[5],PR[4])
    ohuava(au,nu,-.118,.006,.044)
    for i,ic in enumerate(('luuk','polvitus')):klapp(k,au,-.028+i*.029,.006,ic,.0235,.050)
    for i in range(3):tahvel(au,.050+i*.030,.006,.026,.054)
    tahvel(al,-.112,.050,.052,.034);tahvel(al,-.112,.012,.052,.034)
    for i,ic in enumerate(('uks1','uks2')):klapp(k,al,-.066+i*.030,.046,ic)
    klapp(k,al,-.051,.002,'ramp',.042,.026)
    for s,u in((.018,.046),(.018,.006),(.080,.046),(.080,.006)):tahvel(al,s,u,.052,.034)
    klapp(k,al,.135,.046,'salongituli');klapp(k,al,.165,.046,'pidur')
    # must tõmmatav nupp
    C=al(-.182,.018);k.cyl(.014,.010,C+nl*.004,klots,seg=20,rot=rot(nl));k.cyl(.006,.030,C+nl*.018,klots,seg=16,rot=rot(nl),r2=.0085);k.cyl(.0125,.010,C+nl*.036,plast,seg=20,rot=rot(nl),r2=.0105)
    # VASAK: tulede pööratav lüliti, õhuava, kiiklülitid ja punane ohutuli
    bu,mu=TL.tahk(PL[4],PL[3]);bl,ml=TL.tahk(PL[5],PL[4]);C=bu(-.088,.004);R=rot(mu)
    k.cyl(.034,.006,C+mu*.002,klots,seg=32,rot=R);k.cyl(.027,.008,C+mu*.004,ring,seg=32,rot=R);k.cyl(.0255,.010,C+mu*.004,plast,seg=32,rot=R)
    B=Matrix(((bu(1,0)-bu(0,0)).normalized(),(bu(0,1)-bu(0,0)).normalized(),mu)).transposed().to_euler();k.box((.011,.044,.018),C+mu*.016,klots,B);k.box((.003,.016,.002),bu(-.088,.016,.0255),M['valgen'],B)
    for q in range(7):f=-1.5+q*.5;k.cyl(.0014,.002,bu(-.088+math.sin(f)*.0305,.004+math.cos(f)*.0305,.005),omblus,seg=6,rot=R)
    ohuava(bu,mu,.030,.004,.038)
    for i,ic in enumerate(('udu','tuled','peegel','soojus')):klapp(k,bl,-.108+i*.029,.028,ic,.0235,.040)
    for i,ic in enumerate(('jahutus','vent','abi')):klapp(k,bl,-.108+i*.029,-.022,ic,.0235,.040)
    klapp(k,bl,.095,.020,'ohutuli',.030,.036,m=punane)
    obj(k,'Klahvistik',parent=root)
    # ---- mängus vajutatavad: neli punast uksenuppu, D-N-R, kojamehed, signaal
    b=MB();R=rot(nl)
    for i in range(4):
        C=al(-.148+i*.0535,-.040);b.cyl(.0225,.008,C+nl*.002,ring,seg=30,rot=R);b.cyl(.0195,.014,C+nl*.004,lamp['uks'],seg=30,rot=R,r2=.0185);b.cyl(.0135,.0150,C+nl*.0045,klots,seg=26,rot=R)
        b.face([al(-.148+i*.0535+p*.0095,-.040+q*.0095,.0123) for p,q in Q4],klahv,pilt(('uks1','uks2','uks3','kogu')[i]))
    obj(b,'Vajuta_uks',parent=root)
    b=MB();b.face([al(.178+i*.0215,-.027+j*.050,.0008) for i,j in Q4],plast,Z0)
    for r,ic in enumerate(('edasi','neutraal','tagasi')):
        s,u,w,hh=.176,.004-r*.031,.034,.029;T=[al(s+i*w*.46,u+j*hh*.46,.0135) for i,j in Q4];B=[al(s+i*w/2,u+j*hh/2,-.001) for i,j in Q4];b.face(T,klots,Z0)
        for a in range(4):b.face([B[a],B[(a+1)%4],T[(a+1)%4],T[a]],klots,Z0)
        b.face([al(s+i*.0118,u+j*.0118,.0139) for i,j in Q4],klahv,pilt(ic))
    b.face([al(.1965+i*.0014,-.027+j*.012,.004) for i,j in Q4],lamp['kaik'],Z0);obj(b,'Vajuta_kaik',parent=root)
    b=MB();klapp(b,bl,.018,-.022,'koja',.0235,.040);b.face([bl(.018+i*.006,-.047+j*.0018,.002) for i,j in Q4],lamp['koja'],Z0);obj(b,'Vajuta_koja',parent=root)
    b=MB();klapp(b,bl,.047,-.022,'signaal',.0235,.040);obj(b,'Vajuta_signaal',parent=root)
    # süütevõti paelaga
    b=MB();C=al(-.192,.060);b.cyl(.015,.012,C+nl*.003,ring,seg=24,rot=R);b.cyl(.011,.016,C+nl*.003,plast,seg=20,rot=R);b.box((.004,.022,.030),C+nl*.026,klots,R)
    g=[C+nl*.040,C+nl*.044+Vector((.006,0,-.028)),C+nl*.042+Vector((.008,.003,-.070))]
    for p,q in zip(g,g[1:]):b.tube(p,q,.0015,pael,6)
    b.ball(.016,g[-1]+Vector((0,0,-.022)),pael,(.5,.85,1.4),14,8);obj(b,'Suutevoti',parent=root)
    # ---- mikrofon painduval kaelal vasaku piilari küljes
    mik=MB();vaht=mat('Vahtkate',(.012,.012,.013),.95);tuli=mat('Lamp_mikrofon',(.05,.95,.35),.35,0,.12)
    pts=splain(((.545,-1.175,1.30),(.585,-1.125,1.42),(.665,-1.085,1.515),(.760,-1.050,1.545),(.850,-1.015,1.505)),14);mik.box((.05,.03,.075),(.545,-1.185,1.28),klots)
    for s,(a,b) in enumerate(zip(pts,pts[1:])):mik.tube(a,b,.0066 if s%2 else .0054,klots,12)
    e=pts[-1];d=(pts[-1]-pts[-2]).normalized();r=rot(d);mik.cyl(.0135,.030,e+d*.012,klots,seg=22,rot=r);mik.cyl(.0142,.004,e+d*.026,tuli,seg=22,rot=r);mik.cyl(.0150,.026,e+d*.042,klots,seg=22,rot=r);mik.ball(.0150,e+d*.056,vaht,(1,1,.8),20,10,rot=r)
    obj(mik,'Vajuta_mikrofon',parent=root)
    # ---- piletiarvuti, uste kuvar, tops, printer, tulekustuti
    q=MB();IC=Vector((.655,.045,1.335));IE=Euler((0,-.16,-.22));IR=IE.to_matrix();ip=lambda a,b,c:IC+IR@Vector((a,b,c));kylg=lambda m:(m@Euler((0,PI/2,0)).to_matrix()).to_euler()
    q.tube((.665,.045,1.13),(.660,.045,1.25),.016,klots,14);q.box((.034,.286,.206),IC,klots,IE);q.cyl(.045,.014,(.665,.045,1.152),klots,seg=24)
    for i in range(5):q.box((.004,.022,.009),ip(.0180,-.095+i*.030,-.0915),hall,IE)
    q.cyl(.003,.004,ip(.018,.115,-.0915),roheline,seg=8,rot=kylg(IR))
    MR=Euler((0,-.10,-.72));MM=MR.to_matrix();MC=Vector((.50,.40,1.335));mp=lambda a,b,c:MC+MM@Vector((a,b,c))
    q.box((.034,.442,.246),MC,klots,MR);q.box((.012,.40,.20),mp(-.020,0,0),plast,MR);q.tube(mp(-.02,0,-.11),(.46,.40,1.10),.018,klots,14);q.cyl(.055,.016,(.46,.40,1.108),klots,seg=26);q.cyl(.0028,.006,mp(.0165,.20,-.1135),roheline,seg=10,rot=kylg(MM))
    q.cyl(.031,.105,(1.33,-1.145,1.155),tass,seg=26,r2=.040);q.cyl(.042,.010,(1.33,-1.145,1.211),klots,seg=26);q.cyl(.0365,.045,(1.33,-1.145,1.155),M['sinine'],seg=26,r2=.0385)
    q.box((.16,.13,.10),(.60,.225,1.155),klots,(0,0,.2));q.box((.10,.10,.004),(.605,.225,1.207),kesk,(0,0,.2))
    q.cyl(.055,.36,(1.96,-.01,.66),punane,seg=22);q.cyl(.03,.06,(1.96,-.01,.87),plast,seg=16)
    obj(q,'Juhikoht',bevel=.0035,parent=root)
    z=MB();z.quad([ip(.0178,-.132,-.080),ip(.0178,.132,-.080),ip(.0178,.132,.092),ip(.0178,-.132,.092)],ekr2);obj(z,'Ekr_info',parent=root)
    z=MB();z.quad([mp(.0178,-.200,-.095),mp(.0178,.200,-.095),mp(.0178,.200,.105),mp(.0178,-.200,.105)],mat('Ekraan_uksed',(.02,.02,.03),.3));obj(z,'Ekr_uksed',parent=root)
    SE=Euler((0,-.06,.18));C=Vector((.50,-.95,1.150));z=MB();z.box((.17,.21,.006),C,klots,SE);z.quad([C+SE.to_matrix()@Vector(v) for v in((.075,-.095,.0045),(.075,.095,.0045),(-.075,.095,.0045),(-.075,-.095,.0045))],paber);obj(z,'Soiduplaan',parent=root)
    # ---- piilarid, lagi, päikesekate, salongipeegel
    v=MB();sec=((-.022,-.010),(-.012,-.024),(.004,-.034),(.110,-.030),(.135,-.014),(.135,.018))
    for sg in(-1,1):
        pts=[(.335,1.205,1.02),(.350,1.203,1.45),(.375,1.196,1.90),(.405,1.185,2.45)]
        for a,b in zip(pts,pts[1:]):
            for (x0,y0),(x1,y1) in zip(sec,sec[1:]):v.face([(a[0]+x0,sg*(a[1]+y0),a[2]),(a[0]+x1,sg*(a[1]+y1),a[2]),(b[0]+x1,sg*(b[1]+y1),b[2]),(b[0]+x0,sg*(b[1]+y0),b[2])][::-sg],nahk,[(0,a[2]),(.2,a[2]),(.2,b[2]),(0,b[2])][::-sg],True)
    v.box((.62,2.30,.04),(.62,0,2.545),hele);v.box((.05,2.10,.30),(.245,0,2.565),plast,(0,-.10,0));v.box((1.30,1.18,.03),(1.52,-.66,2.475),hele);v.box((1.40,1.16,.03),(1.55,.55,2.475),hele)
    v.box((.24,2.16,.10),(.42,0,2.485),hele,(0,-.12,0));v.box((.022,1.9,.045),(.305,0,2.418),kesk,(0,-.2,0))
    v.box((.055,1.12,.055),(.300,-.58,2.405),klots,(0,-.2,0));v.box((.003,1.04,.115),(.272,-.58,2.330),riie,(0,-.06,0));v.cyl(.0065,1.05,(.268,-.58,2.270),klots,'Y',14);v.box((.055,.92,.055),(.300,.56,2.405),klots,(0,-.2,0))
    v.box((.14,.36,.025),(1.02,-.62,2.452),klots);v.box((.10,.30,.012),(1.02,-.62,2.438),M['valgus'])
    for i in range(7):v.box((.10,.008,.006),(1.02,-.30+i*.016,2.456),klots)
    v.ball(.026,(.80,.33,2.46),klots,(1,1,.6),16,10)
    SR=Euler((0,.20,-.62));SM=SR.to_matrix();SC=Vector((.60,.08,2.225));sp=lambda a,b,c:SC+SM@Vector((a,b,c))
    v.box((.022,.372,.152),SC,klots,SR);v.tube(sp(-.012,0,.05),(.56,.07,2.47),.010,klots,12);v.cyl(.030,.010,(.56,.07,2.470),klots,seg=20)
    # raadio ja kliimapult lae all paremal
    for y,w,hh in((.50,.20,.085),(.76,.17,.105)):
        DR=Euler((0,.42,-.62));D=DR.to_matrix();C=Vector((.60,y,2.40));v.box((.10,w,hh),C,klots,DR);v.box((.004,w-.02,hh-.018),C+D@Vector((.051,0,0)),kesk,DR)
        z_=lambda a,b:tuple(C+D@Vector((.0545,a,b)));v.quad([z_(-w*.34,-hh*.12),z_(w*.20,-hh*.12),z_(w*.20,hh*.28),z_(-w*.34,hh*.28)],klots if y>.7 else raadio)
        for i in range(4):v.box((.006,.018,.010),C+D@Vector((.054,-w*.34+.010+i*.026,-hh*.30)),plast,DR)
    for a,b in(((.52,-1.165,1.62),(.55,-1.125,1.65)),((.55,-1.125,1.65),(.56,-1.12,1.90)),((.56,-1.12,1.90),(.535,-1.155,1.93))):v.tube(a,b,.011,klots,12)
    obj(v,'Kabiini_lagi',bevel=.006,parent=root)
    e=MB();e.quad([sp(.0125,-.176,-.066),sp(.0125,.176,-.066),sp(.0125,.176,.066),sp(.0125,-.176,.066)],mat('Ekraan_salong',(.02,.02,.03),.3));obj(e,'Ekr_salongipeegel',parent=root)
    # ---- rool: laiad kodarad külgedele ja viltu alla, üleni must, rummul hõbedane ovaal
    r=MB();R0=.222;n=96;J=18;KALD=.60;RC=Vector((1.005,Yd,1.272))
    def rim(a,b):g=.0162+.0016*math.cos(4*a);return Vector(((R0+g*math.cos(b))*math.cos(a),(R0+g*math.cos(b))*math.sin(a),g*math.sin(b)*1.08))
    for i in range(n):
        for j in range(J):a0,a1,b0,b1=2*PI*i/n,2*PI*(i+1)/n,2*PI*j/J,2*PI*(j+1)/J;r.face([rim(a0,b0),rim(a1,b0),rim(a1,b1),rim(a0,b1)],roolinahk,Z0,True)
    def spoke(dirn,secs):
        # secs: (kaugus keskmest, poollaius, poolpaksus, kõrgus)
        d=Vector((math.cos(dirn),math.sin(dirn),0));s=Vector((-d.y,d.x,0));K=18
        def P(q,j):c,v=math.cos(2*PI*j/K),math.sin(2*PI*j/K);e=.62;return d*q[0]+s*(math.copysign(abs(c)**e,c)*q[1])+Vector((0,0,q[3]+math.copysign(abs(v)**e,v)*q[2]))
        for p,q in zip(secs,secs[1:]):
            for j in range(K):r.face([P(p,j),P(q,j),P(q,j+1),P(p,j+1)],rummukate,Z0,True)
    # +X on rooli tasapinnas juhi poole ehk all
    for a in(PI/2-.12,-PI/2+.12):spoke(a,((.020,.056,.013,-.012),(.070,.046,.012,-.010),(.110,.034,.010,-.007),(.155,.027,.009,-.004),(.195,.026,.0095,-.001),(.219,.034,.0125,0)))
    for a in(.52,-.52):spoke(a,((.020,.050,.013,-.012),(.070,.040,.012,-.010),(.115,.027,.010,-.007),(.165,.022,.009,-.003),(.200,.024,.0095,0),(.219,.032,.0125,0)))
    def padi(a,k,z):c,s=math.cos(a),math.sin(a);return Vector((math.copysign(abs(c)**.667,c)*.066*k+.012,math.copysign(abs(s)**.667,s)*.082*k,z))
    prof=((.02,.0215),(.55,.0205),(.82,.0165),(.96,.0085),(1.0,-.002),(.97,-.016),(.80,-.027));S=48
    for (k0,z0),(k1,z1) in zip(prof,prof[1:]):
        for i in range(S):a0,a1=2*PI*i/S,2*PI*(i+1)/S;r.face([padi(a0,k1,z1),padi(a1,k1,z1),padi(a1,k0,z0),padi(a0,k0,z0)],rummukate,Z0,True)
    E=lambda i,k,z=.0222:Vector((-.012+.0135*k*math.cos(2*PI*i/24),.028*k*math.sin(2*PI*i/24),z))
    for i in range(24):r.face([E(i,.84),E(i,1),E(i+1,1),E(i+1,.84)],ring,Z0);r.face([E(i,0),E(i,.84),E(i+1,.84)],klots,Z0[:3])
    for a,b in(((-.016,-.020),(-.019,-.004)),((-.019,-.004),(-.005,.004)),((-.005,.004),(-.008,.020))):r.tube((*a,.0228),(*b,.0228),.0014,ring,6)
    w=obj(r,'Rool',RC,parent=root);w.rotation_euler=(0,KALD,0)
    s=MB();ax=Vector((math.sin(KALD),0,math.cos(KALD)))
    s.tube(RC-ax*.02,RC-ax*.12,.048,plast,20);s.tube(RC-ax*.10,(.82,Yd,.96),.070,nahk,20);s.tube((.82,Yd,.96),(.72,Yd,CF),.050,plast,16)
    a=RC-ax*.060+Vector((0,-.04,0));b=RC-ax*.045+Vector((-.045,-.195,0));s.tube(a,b,.0105,klots,12);s.tube(b,b+(b-a).normalized()*.035,.0125,plast,12);obj(s,'Roolisammas',parent=root)
    p=MB()
    for y,wd in((Yd+.20,.080),(Yd+.055,.095)):
        p.box((.20,wd,.016),(.70,y,CF+.095),klots,(0,-.62,0))
        for q in range(-3,4):p.box((.006,wd-.014,.006),(.7058+q*.0228,y,CF+.103+q*.0163),hall,(0,-.62,0))
    p.cyl(.022,.05,(.90,Yd-.10,CF+.03),plast,seg=16);p.cyl(.014,.02,(.90,Yd-.10,CF+.06),ring,seg=14);obj(p,'Pedaalid',bevel=.004,parent=root)
    # ---- juhiiste kõrge seljatoe, eraldi peatoe ja käetoega
    j=MB();X=1.50;j.box((.50,.42,.10),(X,Yd,1.005),juhikangas,uv=.5)
    for sg in(-1,1):j.box((.46,.080,.120),(X,Yd+sg*.222,1.015),nahk,(sg*.20,0,0),.4);j.box((.10,.080,.58),(X+.29,Yd+sg*.215,1.38),nahk,(0,.16,sg*-.22),.4)
    j.box((.32,.055,.045),(X+.02,Yd+.30,1.25),nahk,(0,-.06,0),.4);j.tube((X+.20,Yd+.30,1.25),(X+.27,Yd+.25,1.22),.016,klots,10)
    j.box((.10,.38,.72),(X+.28,Yd,1.40),juhikangas,(0,.16,0),.5);j.box((.085,.28,.19),(X+.372,Yd,1.90),nahk,(0,.10,0),.4);j.box((.05,.32,.76),(X+.345,Yd,1.42),plast,(0,.16,0))
    for q in(-.07,.07):j.tube((X+.36,Yd+q,1.74),(X+.375,Yd+q,1.84),.008,teras,8)
    j.cyl(.15,.10,(X,Yd,CF+.05),plast,seg=24);j.cyl(.12,.30,(X,Yd,.78),klots,seg=24);j.box((.44,.36,.05),(X,Yd,.935),plast);j.box((.010,.05,.62),(X+.222,Yd-.15,1.42),klots,(.28,.16,0));j.box((.04,.06,.05),(X+.33,Yd-.23,1.74),klots)
    obj(j,'Juhiiste',bevel=.022,parent=root)
    # ---- rippuv lõhnakuusk, mida mäng kiigutab
    from kuusk import piir
    a=MB();ku=mat('Kuusk',(1,1,1),.55,tex='kuusk');niit=mat('Kuuse_niit',(.80,.70,.42),.8);papp=mat('Kuuse_serv',(.42,.55,.36),.9)
    KW,KH,KT=.046,.128,-.070;P_=piir();U=[(.5+x*.46,.03+z*.94) for x,z in P_];P=lambda s:[(s*.0011,x*KW,KT-KH+z*KH) for x,z in P_];f,b=P(1),P(-1);a.face(f[::-1],ku,U[::-1]);a.face(b,ku,U)
    for q in range(len(f)):n=(q+1)%len(f);a.face([f[q],f[n],b[n],b[q]],papp,Z0)
    for s in(-1,1):a.tube((0,s*.0005,0),(0,s*.0042,-.030),.0007,niit,6);a.tube((0,s*.0042,-.030),(0,s*.0006,KT+.003),.0007,niit,6)
    a.ball(.0021,(0,0,KT+.003),niit,(1,1,1),10,6);obj(a,'Lohnakuusk',(.33,-.05,2.36),parent=root)
