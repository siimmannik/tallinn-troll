# Juhikabiin: kutsutakse failist troll3d.py. Teljed samad: X tahapoole, +Y paremale, Z üles.
import math
from vork import MB,Vector,Euler,Matrix,PI
Yd=-.62;CF=.52
IY=-.045;MY=.345;MW=-.70   # info- ja uste kuvari koht ning pööre
# Klahvide pildid failis klahvid.png, 8 veergu x 4 rida (vt varvid.py)
IKOON={n:i for i,n in enumerate(('uks1','uks2','uks3','kogu','sarv','aku','koja','signaal','tuled','udu','ohutuli','soojus','jahutus','peegel','polvitus','ramp','mikrofon','salongituli','stopp','piletid','kaart','pidur','abi','vent','tagasi','edasi','kuum','raadio','neutraal','katus','voti','luuk'))}
def build(obj,mat,M,root,DOORS):
    plast,pult,hall,hele,puit,kangas,kollane,teras,kklaas,ekr,ekr2=(M[k] for k in('plast','pult','hall','hele','puit','kangas','kollane','teras','kklaas','ekr','ekr2'))
    nahk=mat('Kabiin_tume',(1,1,1),.78,tex='plastik');kesk=mat('Kabiin_kesk',(.060,.064,.071),.55);hele2=mat('Kabiin_hele',(.135,.140,.146),.8);riba=mat('Valgusriba',(.25,.62,1),.4,0,1.5);rooliputk=mat('Roolipuit',(.23,.052,.016),.22);astmik=mat('Pult_hele',(.17,.175,.18),.8,tex=None);juhikangas=mat('Juhi_kangas',(1,1,1),.95,tex='juhikangas');nahkvest=mat('Vosa',(.62,.55,.33),.8);omblus=mat('Omblus',(.21,.23,.25),.85);raadio=mat('Ekraan_raadio',(1,1,1),.3,0,1.1,tex='raadio',temit=True);tela=mat('Ekraan_telefon',(1,1,1),.2,0,.9,tex='telefon',temit=True);riie=mat('Rulookardin',(.030,.033,.038),.9);klots=mat('Klahv_kere',(.030,.032,.036),.45)
    klahv=mat('Klahvid',(1,1,1),.4,0,.75,tex='klahvid',temit=True);ring=mat('Liist',(.55,.57,.59),.28,.9);sinine=mat('Aktsent',(.01,.24,.62),.4);oranz=mat('Voo_oranz',(.85,.22,.03),.7);paber=mat('Paber',(1,1,1),.9,tex='soiduplaan');tass=mat('Tass',(.86,.85,.80),.4)
    lamp={n:mat('Lamp_'+n,c,.35,0,1.2) for n,c in(('uks',(.05,.75,.25)),('sarv',(1,.55,.05)),('koja',(.15,.5,1)),('kaik',(.95,.95,1)),('hoiatus',(1,.06,.04)))}
    # ---- põrand, vaheseinad ja uks salongi
    c=MB()
    c.box((1.75,1.16,.16),(1.32,-.66,CF-.08),plast);c.box((1.0,.9,.012),(1.25,-.64,CF+.008),nahk,uv=.4)
    c.box((.045,1.13,1.10),(2.16,-.68,1.02),puit,uv=1.2);c.box((.05,1.15,.05),(2.16,-.68,1.59),kesk);c.box((.02,1.04,.80),(2.16,-.68,2.03),kklaas);c.box((.05,1.15,.06),(2.16,-.68,2.46),kesk)
    c.box((.82,.035,.50),(1.74,-.085,.78),puit,uv=1.2);c.box((.82,.05,.055),(1.74,-.085,1.055),kesk);c.box((.80,.012,.62),(1.74,-.085,1.40),kklaas);c.tube((1.33,-.085,1.08),(1.33,-.085,2.46),.013,klots,12);c.tube((1.36,-.06,1.12),(2.10,-.06,1.12),.014,teras,10)
    # külje sisepaneel ja küünarnukitugi juhi akna all
    c.box((1.55,.05,.44),(1.45,-1.20,.83),hele2);c.box((1.30,.12,.05),(1.50,-1.155,1.045),nahk,uv=.4);c.box((.02,.03,1.30),(1.62,-1.20,1.72),plast);c.box((.05,.035,.11),(1.585,-1.185,1.36),hall)
    obj(c,'Kabiin',bevel=.008,parent=root)
    # ---- armatuur: ristlõige veetakse mööda kaart ümber juhi
    def front(y):
        r=abs(y)/1.2;return .30+.34*r**3
    def face(y):
        d=abs(y-Yd);k=max(0,(d-.27)/.33)
        return .865+.27*min(k,1.0)**1.7 if y<-.07 else .865+.27*(min(.55-.27,.28)/.33)**1.7*max(0,1-(y+.07)/.10)-.10*min(1,max(0,(y+.07)/.10))
    st=[-1.215+2.43*i/58 for i in range(59)]
    def ribs(y):
        f=face(y);a=front(y)+.015;w=1 if y<-.02 else max(0,1-(y+.02)/.12)
        return [(a,1.150),(a+.06,1.172),((a+f)/2-.02,1.186),(f-.13,1.190),(f-.075,1.183),(f-.040,1.165),(f-.012,1.128),(f+.004,1.085),(f+.010,1.045),(f-.010,1.015),(f-.055,.985),(f-.10,.90),(f-.15,.56)]
    t=MB()
    for p,q in zip(st,st[1:]):
        A,B=ribs(p),ribs(q)
        for k in range(len(A)-1):
            m=astmik if k<2 else nahk if k<5 else kesk if k<9 else plast if k==9 else hele2
            u=lambda y,i:(y*2.2,sum(math.dist(A[j],A[j+1]) for j in range(i))*2.2)
            t.face([(A[k][0],p,A[k][1]),(A[k+1][0],p,A[k+1][1]),(B[k+1][0],q,B[k+1][1]),(B[k][0],q,B[k][1])],m,[u(p,k),u(p,k+1),u(q,k+1),u(q,k)],True)
    # hele liist kahe tooni vahel
    for p,q in zip(st,st[1:]):t.tube((ribs(p)[5][0]+.003,p,ribs(p)[5][1]),(ribs(q)[5][0]+.003,q,ribs(q)[5][1]),.0035,ring,6)
    for p,q in zip(st[1:-1],st[2:-1]):
        a,b=ribs(p),ribs(q);t.tube((a[8][0]+.002,p,a[8][1]-.006),(b[8][0]+.002,q,b[8][1]-.006),.0028,riba,6)
    for i in range(2,len(st)*4-8):
        y=-1.215+2.43*i/(58*4);a=ribs(y);b=ribs(y+.0062);t.tube((a[4][0]-.016,y,a[4][1]+.0042),(b[4][0]-.016,y+.0062,b[4][1]+.0042),.0011,omblus,5)
    o=obj(t,'Pult',parent=root)
    # ---- näidikukoda: kaarjas kate ekraani kohal
    h=MB();n=26;W=.275
    def arch(i,x,o):
        a=-1+2*i/n;s=(1-abs(a)**3.4);return Vector((x,Yd+a*(W+o),1.172+(.205+o)*s**.62*(1-.0*a)))
    ring1=[(.60,-.055),(.70,-.012),(.80,.004),(.872,.006),(.885,-.002),(.878,-.014),(.80,-.022),(.775,-.024)]
    for (x0,o0),(x1,o1) in zip(ring1,ring1[1:]):
        for i in range(n):h.face([arch(i,x0,o0),arch(i,x1,o1),arch(i+1,x1,o1),arch(i+1,x0,o0)],nahk,[(i/n*1.4,x0*2),(i/n*1.4,x1*2),((i+1)/n*1.4,x1*2),((i+1)/n*1.4,x0*2)],True)
    back=[arch(i,.782,-.022) for i in range(n+1)]
    h.face([tuple(p) for p in back]+[(.782,Yd+W-.022,1.165),(.782,Yd-W+.022,1.165)],klots,[(0,0)]*(n+3))
    obj(h,'Naidikukoda',parent=root)
    e=MB();e.quad([(.822,Yd-.205,1.168),(.822,Yd+.205,1.168),(.789,Yd+.205,1.352),(.789,Yd-.205,1.352)],ekr,((0,0),(1,0),(1,1),(0,1)));obj(e,'Ekr_spido',parent=root)
    # ---- klahvid. Iga plokk lebab armatuuri kaldpinnal.
    def plane(y,rise=0):
        # Punkt ja kaldenurk klahviriba keskel kohal y
        A=ribs(y);p,q=A[5],A[8];k=.5;x=p[0]+(q[0]-p[0])*k;z=p[1]+(q[1]-p[1])*k;dy=.004;g=(face(y+dy)-face(y-dy))/(2*dy)
        n=Vector((-(q[1]-p[1]),0,q[0]-p[0])).normalized();n=Vector((n.x,-g*n.x,n.z)).normalized()
        side=Vector((g,1,0));side=(side-n*side.dot(n)).normalized();up=n.cross(side).normalized()
        if up.z<0:up=-up
        return Vector((x,y,z)),n,side,up
    def plaat(mb,y,cols,rows,names,s=.030,gap=.005,down=0):
        P,nrm,side,up=plane(y);P=P+nrm*.013;w=cols*(s+gap)+gap;hh=rows*(s+gap)+gap
        def at(a,b,c):return P+side*a+up*(b+down)+nrm*c
        def slab(mb,a,b,wa,wb,c0,c1,m,uv=None):
            q=[(-1,-1),(1,-1),(1,1),(-1,1)];T=[at(a+i*wa/2,b+j*wb/2,c1) for i,j in q];B=[at(a+i*wa/2,b+j*wb/2,c0) for i,j in q]
            mb.face(T,m,uv or [(0,0)]*4)
            for k in range(4):mb.face([B[k],B[(k+1)%4],T[(k+1)%4],T[k]],klots if uv else m,[(0,0)]*4)
        slab(mb,0,0,w+.008,hh+.008,-.03,.003,klots)
        for r in range(rows):
            for c in range(cols):
                i=r*cols+c
                if i>=len(names) or not names[i]:continue
                j=IKOON[names[i]];u0,v1=(j%8)/8,1-(j//8)/4
                a0,b0=-w/2+gap+s/2+c*(s+gap),hh/2-gap-s/2-r*(s+gap);e=s/2;prof=((-e,.0065),(-e*.12,.0075),(e,.0150))
                for (p0,h0),(p1,h1),t0,t1 in((prof[0],prof[1],0,.44),(prof[1],prof[2],.44,1)):
                    mb.face([at(a0-e,b0+p0,h0),at(a0+e,b0+p0,h0),at(a0+e,b0+p1,h1),at(a0-e,b0+p1,h1)],klahv,[(u0+.004,v1-.246+.242*t0),(u0+.121,v1-.246+.242*t0),(u0+.121,v1-.246+.242*t1),(u0+.004,v1-.246+.242*t1)])
                    for q in(-1,1):mb.face([at(a0+q*e,b0+p0,.002),at(a0+q*e,b0+p1,.002),at(a0+q*e,b0+p1,h1),at(a0+q*e,b0+p0,h0)][::q],klahv,[(u0+.006,v1-.02)]*4)
                mb.face([at(a0-e,b0+e,.0150),at(a0+e,b0+e,.0150),at(a0+e,b0+e,.002),at(a0-e,b0+e,.002)],klahv,[(u0+.006,v1-.02)]*4);mb.face([at(a0-e,b0-e,.002),at(a0+e,b0-e,.002),at(a0+e,b0-e,.0065),at(a0-e,b0-e,.0065)],klahv,[(u0+.006,v1-.02)]*4)
        return at
    k=MB()
    plaat(k,Yd-.352,4,3,('tuled','udu','peegel','mikrofon','soojus','jahutus','vent','salongituli','abi','aku','katus','piletid'),.0285,.0045)
    plaat(k,Yd+.318,4,3,('ramp','uks1','uks2','uks3','ohutuli','stopp','polvitus','salongituli','luuk','pidur','kuum','raadio'),.0285,.0045)
    # Märgutuled klahviplokkide kohal
    for y,n in((Yd-.352,4),(Yd+.318,4)):
        P,nrm,side,up=plane(y)
        for i in range(n):C=P+side*((i-(n-1)/2)*.033)+up*.0575+nrm*.0165;k.cyl(.0028,.003,C,lamp['uks'] if i in(0,2) else kesk,seg=10,rot=nrm.to_track_quat('Z','Y').to_euler())
    # Raadio koos ekraani ja kahe nupuga, selle kõrval kliimanupud
    def alus(y,w,hh,m=klots,h=.016):
        P,nrm,side,up=plane(y);at=lambda a,b,c:P+side*a+up*b+nrm*c
        T=[at(i*w/2,j*hh/2,h) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))];B=[at(i*(w/2+.004),j*(hh/2+.004),-.03) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))]
        k.face(T,m,[(0,0)]*4)
        for q in range(4):k.face([B[q],B[(q+1)%4],T[(q+1)%4],T[q]],m,[(0,0)]*4)
        return at,nrm.to_track_quat('Z','Y').to_euler()
    at,R=alus(.135,.215,.078);k.quad([at(a,b,.0175) for a,b in((-.066,-.010),(.066,-.010),(.066,.032),(-.066,.032))],raadio)
    for a in(-.087,.087):k.cyl(.0135,.016,at(a,.011,.023),ring,seg=26,rot=R);k.cyl(.0112,.018,at(a,.011,.0245),plast,seg=26,rot=R);k.box((.002,.002,.0015),at(a,.019,.0340),omblus)
    for i in range(6):
        a=-.0575+i*.023;k.face([at(a+x*.0095,-.0235+y*.006,.0215) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))],kesk,[(0,0)]*4)
        for (x0,y0),(x1,y1) in zip(((-1,-1),(1,-1),(1,1),(-1,1)),((1,-1),(1,1),(-1,1),(-1,-1))):k.face([at(a+x0*.0095,-.0235+y0*.006,.016),at(a+x1*.0095,-.0235+y1*.006,.016),at(a+x1*.0095,-.0235+y1*.006,.0215),at(a+x0*.0095,-.0235+y0*.006,.0215)],plast,[(0,0)]*4)
    at,R=alus(.375,.20,.070)
    for i in range(3):
        a=-.064+i*.064;k.cyl(.0225,.006,at(a,0,.018),kesk,seg=30,rot=R);k.cyl(.0185,.020,at(a,0,.027),klots,seg=30,rot=R,r2=.0165);k.cyl(.0170,.0215,at(a,0,.0270),ring,seg=30,rot=R,r2=.0150);k.cyl(.0155,.0225,at(a,0,.0272),plast,seg=30,rot=R,r2=.0142)
        w=(-.7,.5,1.3)[i];k.tube(at(a+math.sin(w)*.005,math.cos(w)*.005,.0388),at(a+math.sin(w)*.0125,math.cos(w)*.0125,.0388),.0012,omblus,6)
        for j in range(9):
            g=-2.1+j*4.2/8;k.cyl(.0011,.002,at(a+math.sin(g)*.0272,math.cos(g)*.0272,.0165),riba if (i==1 and j>5) or (i!=1 and j<4) else omblus,seg=6,rot=R)
    obj(k,'Klahvistik',parent=root)
    # Need nelja nuppu saab mängus vajutada.
    def big(name,y,down,icon,lm,r=.021):
        P,nrm,side,up=plane(y);b=MB();C=P+up*down;R=nrm.to_track_quat('Z','Y').to_euler();j=IKOON[icon];u0,v1=(j%8)/8,1-(j//8)/4
        b.cyl(r+.006,.012,C+nrm*.002,ring,seg=28,rot=R);b.cyl(r+.0028,.014,C+nrm*.004,lm,seg=28,rot=R);b.cyl(r,.018,C+nrm*.006,klots,seg=28,rot=R)
        w=r*.70;b.quad([C+side*(i*w)+up*(q*w)+nrm*.0156 for i,q in((-1,-1),(1,-1),(1,1),(-1,1))],klahv,((u0+.012,v1-.238),(u0+.113,v1-.238),(u0+.113,v1-.012),(u0+.012,v1-.012)));obj(b,name,parent=root)
    big('Vajuta_uks',Yd+.460,.018,'kogu',lamp['uks'],.024);big('Vajuta_sarv',Yd+.522,.016,'sarv',lamp['sarv'],.022)
    # käiguvalik D–N–R ja süütevõti paelaga
    b=MB();plaat(b,Yd+.404,1,3,('edasi','neutraal','tagasi'),.027,.004);P,nrm,side,up=plane(Yd+.404);b.cyl(.0032,.004,P+up*.058+nrm*.016,lamp['kaik'],seg=12,rot=nrm.to_track_quat('Z','Y').to_euler());obj(b,'Vajuta_kaik',parent=root)
    b=MB();P,nrm,side,up=plane(Yd+.330);C=P-up*.088+nrm*.012;R=nrm.to_track_quat('Z','Y').to_euler()
    b.cyl(.0175,.014,C,ring,seg=26,rot=R);b.cyl(.0125,.020,C,plast,seg=22,rot=R);b.tube(C,C+nrm*.030,.0032,ring,8);b.box((.004,.026,.026),C+nrm*.040,klots,R)
    g=[C+nrm*.048,C+nrm*.052+Vector((.004,0,-.030)),C+nrm*.050+Vector((.004,.003,-.075))]
    for p,q_ in zip(g,g[1:]):b.tube(p,q_,.0016,nahkvest,6)
    b.ball(.019,g[-1]+Vector((0,0,-.028)),nahkvest,(.55,.85,1.45),14,9);obj(b,'Suutevoti',parent=root)
    big('Vajuta_koja',Yd-.478,.016,'koja',lamp['koja'],.022);big('Vajuta_signaal',Yd-.535,.016,'signaal',ring,.020)
    # ---- õhuavad, seisupidur, hädastopp, mikrofon, kohv, sõiduplaan
    q=MB()
    def vent(y,r=.036):
        P,nrm,side,up=plane(y);A=ribs(y);C=Vector((A[3][0]-.02,y,A[3][1]+.004));R=(0,.35,0)
        q.cyl(r+.008,.016,C,klots,seg=28,rot=R);q.cyl(r+.003,.02,C+Vector((.001,0,.002)),ring,seg=28,rot=R);q.cyl(r,.021,C+Vector((.0012,0,.0024)),plast,seg=28,rot=R)
        for i in range(-2,3):q.box((.006,2*math.sqrt(max(.0001,r*r-(i*.0135)**2))*.94,.005),C+Vector((i*.0135*math.cos(.35),0,.0135-i*.0135*math.sin(.35))),kesk,(0,.9,0))
    for y in(Yd-.40,Yd+.40):vent(y)
    for y in(.80,1.02):vent(y,.032)
    # seisupiduri hoob vasakul, kollane nupp
    P,nrm,side,up=plane(Yd-.545);C=P-up*.034+nrm*.0
    q.box((.05,.045,.035),(1.12,-1.135,1.085),klots,(0,0,0));q.tube((1.12,-1.135,1.10),(1.105,-1.135,1.145),.009,ring,12);q.ball(.019,(1.103,-1.135,1.155),kollane,(1,1,.85),16,10)
    q.cyl(.028,.02,(.955,-1.10,1.190),kollane,seg=28,rot=(0,.1,0));q.cyl(.020,.034,(.957,-1.10,1.207),M['punane'],seg=24,rot=(0,.1,0))
    # painduva varrega mikrofon
    g=[(.70,-.98,1.185),(.70,-.985,1.27),(.725,-.975,1.345),(.785,-.955,1.395),(.85,-.935,1.405)]
    for a,b in zip(g,g[1:]):q.tube(a,b,.0055,klots,10)
    q.cyl(.02,.02,g[0],klots,seg=18);q.ball(.016,(.866,-.930,1.402),plast,(1.5,1,1),14,9)
    # topsihoidja ja kohvitops
    cx,cy=.70,.655;q.cyl(.048,.05,(cx,cy,1.20),klots,seg=26);q.cyl(.034,.11,(cx,cy,1.245),tass,seg=26,r2=.042);q.cyl(.044,.010,(cx,cy,1.302),klots,seg=26);q.cyl(.0395,.045,(cx,cy,1.245),sinine,seg=26,r2=.0415)
    # piletiarvuti: ekraan jalal
    q.tube((.66,IY,1.15),(.655,IY,1.27),.016,klots,14);q.box((.030,.306,.206),(.648,IY,1.345),klots,(0,-.16,0));q.box((.06,.12,.03),(.665,IY,1.178),klots);q.cyl(.003,.004,(.6665,IY+.138,1.262),lamp['uks'],'X',8)
    # kaardilugeja reisija pool
    # uste ja tagurdamise kuvar, pööratud juhi poole
    MR=Euler((0,-.10,MW));MM=MR.to_matrix();MC=Vector((.615,MY,1.375));mp=lambda a,b,c:MC+MM@Vector((a,b,c))
    q.box((.034,.442,.246),MC,klots,MR);q.box((.012,.40,.20),mp(-.020,0,0),plast,MR);q.tube(mp(-.02,0,-.11),(.600,MY,1.17),.018,klots,14);q.cyl(.055,.016,(.600,MY,1.186),klots,seg=26)
    for i in range(5):q.cyl(.0042,.006,mp(.0165,-.10+i*.05,-.1135),kesk,seg=12,rot=(MR.to_matrix()@Euler((0,PI/2,0)).to_matrix()).to_euler())
    q.cyl(.0028,.006,mp(.0165,.20,-.1135),lamp['uks'],seg=10,rot=(MR.to_matrix()@Euler((0,PI/2,0)).to_matrix()).to_euler())
    # telefon hoidikus, päikeseprillid, pastakas, võtmed paelaga
    q.tube((.80,-1.045,1.15),(.80,-1.045,1.235),.007,klots,10);q.box((.012,.076,.150),(.800,-1.045,1.300),klots,(0,-.22,.38))
    g=Euler((0,-.22,.38)).to_matrix();G=lambda y,z:Vector((.800,-1.045,1.300))+g@Vector((.0068,y,z));q.quad([G(-.033,-.069),G(.033,-.069),G(.033,.069),G(-.033,.069)],tela)
    for s in(-1,1):q.ball(.024,(.585,-.315+s*.032,1.206),klots,(.35,1.05,.72),16,10);q.tube((.580,-.315+s*.058,1.212),(.500,-.315+s*.050,1.196),.0022,klots,6)
    q.tube((.585,-.323,1.212),(.585,-.307,1.212),.0022,klots,6);q.tube((.655,-.905,1.196),(.545,-.865,1.194),.0034,sinine,8)
    # küljekonsool: uksenupud, aknalüliti ja väike juhtkang
    q.box((.30,.092,.020),(1.36,-1.150,1.078),klots);q.box((.28,.076,.004),(1.36,-1.150,1.089),kesk)
    for i,m in enumerate((lamp['uks'],lamp['uks'],lamp['uks'],M['punane'])):q.cyl(.0155,.010,(1.262+i*.046,-1.150,1.093),ring,seg=24);q.cyl(.0125,.015,(1.262+i*.046,-1.150,1.094),m if i==3 else klots,seg=24);q.cyl(.0045,.0165,(1.262+i*.046,-1.150,1.0945),m,seg=14)
    q.box((.030,.016,.010),(1.452,-1.162,1.094),plast,(0,.15,0));q.box((.030,.016,.010),(1.452,-1.138,1.094),plast,(0,.15,0));q.tube((1.49,-1.15,1.09),(1.485,-1.15,1.128),.005,ring,10);q.ball(.011,(1.485,-1.15,1.135),klots,(1,1,1),14,9)
    # kindalaegaste kaaned reisija pool
    for a,b in((.17,.60),(.64,1.07)):
        n=6
        for i in range(n):
            y0,y1=a+(b-a)*i/n,a+(b-a)*(i+1)/n;A,B=ribs(y0),ribs(y1);o=.010
            q.face([(A[10][0]-.004+o,y0,.965),(B[10][0]-.004+o,y1,.965),(B[11][0]+.030+o,y1,.780),(A[11][0]+.030+o,y0,.780)][::-1],kesk,[(0,0)]*4,True)
        C=ribs((a+b)/2);q.box((.012,.11,.020),(C[10][0]+.008,(a+b)/2,.940),klots,(0,.2,0));q.cyl(.007,.008,(C[10][0]+.010,(a+b)/2+.09,.940),ring,'X',14)
    obj(q,'Juhikoht',bevel=.0035,parent=root)
    z=MB();z.quad([(.6815,IY-.143,1.256),(.6815,IY+.143,1.256),(.6520,IY+.143,1.438),(.6520,IY-.143,1.438)],ekr2,((0,0),(1,0),(1,1),(0,1)));obj(z,'Ekr_info',parent=root)
    z=MB();z.quad([mp(.0178,-.200,-.095),mp(.0178,.200,-.095),mp(.0178,.200,.105),mp(.0178,-.200,.105)],mat('Ekraan_uksed',(.02,.02,.03),.3),((0,0),(1,0),(1,1),(0,1)));obj(z,'Ekr_uksed',parent=root)
    z=MB();z.box((.15,.115,.004),(.585,-.93,1.188),klots,(0,.02,.25));z.quad([Vector((.585,-.93,1.1915))+Euler((0,.02,.25)).to_matrix()@Vector(v) for v in((.066,-.05,0),(.066,.05,0),(-.066,.05,0),(-.066,-.05,0))],paber);obj(z,'Soiduplaan',parent=root)
    # ---- peeglikaamerate ekraanid, piilarid, lagi ja päikesekate
    v=MB()
    PG={-1:(.985,1.125,.57),1:(.700,1.120,1.03)};PZ=1.80   # tahavaatekuvarid külgmistel piilaritel
    for sg in(-1,1):
        pts=[(.415,1.205,1.08),(.455,1.200,1.45),(.505,1.190,1.85),(.565,1.175,2.20),(.63,1.155,2.50)]
        for a,b in zip(pts,pts[1:]):
            sec=[(-.030,.028),(.018,.030),(.052,.020),(.062,-.004),(.044,-.026),(-.004,-.034),(-.034,-.018)]
            P=lambda c,i:Vector((c[0]+sec[i%7][0],sg*(c[1]+sec[i%7][1]),c[2]))
            for i in range(7):
                f=[P(a,i),P(a,i+1),P(b,i+1),P(b,i)];v.face(f if sg<0 else f[::-1],nahk,[(i/7,a[2]*2),((i+1)/7,a[2]*2),((i+1)/7,b[2]*2),(i/7,b[2]*2)],True)
        R=(0,0,-sg*PG[sg][2]);C=PG[sg];v.box((.030,.176,.292),(C[0],sg*C[1],PZ),klots,R);v.box((.030,.10,.16),(C[0]-.022,sg*(C[1]+.012),PZ),klots,R);v.tube((C[0]-.02,sg*(C[1]+.01),PZ+.05),(C[0]-.04,sg*1.215,PZ+.07),.016,klots,12);v.tube((C[0]-.02,sg*(C[1]+.01),PZ-.05),(C[0]-.04,sg*1.215,PZ-.03),.016,klots,12)
    # käepide piilaril
    for a,b in(((.520,-1.135,1.40),(.545,-1.095,1.43)),((.545,-1.095,1.43),(.615,-1.080,1.72)),((.615,-1.080,1.72),(.605,-1.120,1.76))):v.tube(a,b,.011,klots,12)
    v.box((.46,2.20,.05),(.70,0,2.515),hele2,(0,-.06,0));v.box((.05,2.16,.16),(.50,0,2.455),hele2,(0,-.35,0));v.box((.020,1.9,.045),(.485,0,2.385),kesk,(0,-.35,0))
    v.box((.060,1.10,.060),(.500,-.60,2.405),klots,(0,-.25,0));v.box((.004,1.02,.110),(.478,-.60,2.335),riie,(0,-.10,0));v.cyl(.0065,1.03,(.4725,-.60,2.279),klots,'Y',14);v.cyl(.0035,1.035,(.4725,-.60,2.279),ring,'Y',10)
    for y in(-1.125,-.075):v.tube((.498,y,2.40),(.455,y,2.00),.0022,klots,6)
    # laepaneeli liitekohad, kõlar, kaamera ja lülitid
    for y in(-.15,.30,.75):v.box((.40,.004,.004),(.70,y,2.4885),klots,(0,-.06,0))
    for i in range(5):
        for j in range(5):v.cyl(.004,.003,(.74+i*.014,-1.00+j*.014,2.487),klots,seg=8)
    v.ball(.026,(.60,.33,2.478),klots,(1,1,.6),16,10);v.cyl(.010,.006,(.606,.33,2.463),ring,seg=14)
    for i in range(3):v.box((.026,.020,.007),(.70,-.33+i*.026,2.483),kesk)
    v.box((.14,.36,.025),(.78,-.62,2.482),klots);v.box((.10,.30,.012),(.78,-.62,2.468),M['valgus'])
    for i in range(7):v.box((.10,.008,.006),(.78,-.16+i*.016,2.484),klots)
    v.box((.09,.17,.04),(.80,.45,2.475),klots);v.cyl(.0025,.07,(.478,-.60,2.245),klots);v.ball(.006,(.478,-.60,2.21),klots,(1,1,1.3),10,8)
    SR=Euler((0,.20,-.62));SM=SR.to_matrix();SC=Vector((.64,.10,2.225));sp=lambda a,b,c:SC+SM@Vector((a,b,c))
    v.box((.022,.372,.152),SC,klots,SR);v.tube(sp(-.012,0,.05),(.60,.09,2.47),.010,klots,12);v.cyl(.030,.010,(.60,.09,2.470),klots,seg=20)
    for y,w,h in((.56,.20,.085),(.80,.17,.105)):
        DR=Euler((0,.42,-.62));D=DR.to_matrix();C=Vector((.66,y,2.385));v.box((.10,w,h),C,klots,DR);v.box((.004,w-.02,h-.018),C+D@Vector((.051,0,0)),kesk,DR)
        z_=lambda a,b:tuple(C+D@Vector((.0545,a,b)));v.quad([z_(-w*.34,-h*.12),z_(w*.20,-h*.12),z_(w*.20,h*.28),z_(-w*.34,h*.28)],klots if y>.7 else raadio);v.cyl(.007,.006,C+D@Vector((.0545,w*.36,h*.10)),M['punane'] if y>.7 else lamp['uks'],seg=14,rot=(D@Euler((0,PI/2,0)).to_matrix()).to_euler())
        for i in range(4):v.box((.006,.018,.010),C+D@Vector((.054,-w*.34+.010+i*.026,-h*.30)),plast,DR)
    v.box((.07,.30,.04),(.62,.68,2.455),klots)
    obj(v,'Kabiini_lagi',bevel=.006,parent=root)
    for sg,nm in((-1,'V'),(1,'P')):
        mp=mat('Ekraan_peegel_'+nm,(.02,.02,.03),.3);R=Euler((0,0,-sg*PG[sg][2])).to_matrix();C=Vector((PG[sg][0],sg*PG[sg][1],PZ))
        f=lambda y,z:tuple(C+R@Vector((.0165,y,z)));e=MB();e.quad([f(-.079,-.130),f(.079,-.130),f(.079,.130),f(-.079,.130)],mp,((0,0),(1,0),(1,1),(0,1)));obj(e,'Ekr_peegel_'+nm,parent=root)
    mp2=mat('Ekraan_salong',(.02,.02,.03),.3);e=MB();e.quad([sp(.0125,-.176,-.066),sp(.0125,.176,-.066),sp(.0125,.176,.066),sp(.0125,-.176,.066)],mp2,((0,0),(1,0),(1,1),(0,1)));obj(e,'Ekr_salongipeegel',parent=root)
    # ---- rool: paks rant, kolm kodarat, klahvid, horisontaalne keskosa
    r=MB();R0=.222;n=56
    tor=lambda a,b:Vector(((R0+.0165*math.cos(b))*math.cos(a),(R0+.0165*math.cos(b))*math.sin(a),.0165*math.sin(b)*1.12))
    for i in range(n):
        a0,a1=2*PI*i/n,2*PI*(i+1)/n;grip=abs(((a0+a1)/2+PI/2)%PI-PI/2)  # haardekohad kell 3 ja 9
        puit_=abs(math.sin((a0+a1)/2))<math.sin(.95);m=rooliputk if puit_ else nahk
        for j in range(14):
            b0,b1=2*PI*j/14,2*PI*(j+1)/14;r.face([tor(a0,b0),tor(a1,b0),tor(a1,b1),tor(a0,b1)],m,[(i/4,j/7),((i+1)/4,j/7),((i+1)/4,(j+1)/7),(i/4,(j+1)/7)],True)
    for a in(PI/2,-PI/2):
        s=math.sin(a)
        for dz,w0,w1,m in((-.010,.074,.050,plast),(-.002,.058,.038,kesk)):
            r.face([Vector((-w0/2,s*.055,dz)),Vector((w0/2,s*.055,dz)),Vector((w1/2,s*(R0-.008),dz+.004)),Vector((-w1/2,s*(R0-.008),dz+.004))][::int(s)],m,[(0,0)]*4)
            r.face([Vector((-w0/2,s*.055,dz-.012)),Vector((w0/2,s*.055,dz-.012)),Vector((w1/2,s*(R0-.008),dz-.008)),Vector((-w1/2,s*(R0-.008),dz-.008))][::-int(s)],plast,[(0,0)]*4)
        for i in range(2):
            for j in range(2):
                x,y=-.013+i*.026,s*(.098+j*.030);r.box((.020,.023,.010),(x,y,.004),klots)
                r.box((.006,.010,.0012),(x,y,.0097),M['valgen'] if j else lamp['koja'])
    r.box((R0-.06,.044,.012),(.145,0,-.008),plast);r.box((R0-.10,.020,.003),(.135,0,.0),kesk)
    # õmblus rooliranti mööda ja haardekohtade servad
    for i in range(140):
        if i%2 or abs(math.sin(2*PI*i/140))<math.sin(.97):continue
        a0,a1=2*PI*i/140,2*PI*(i+1)/140;r.tube((math.cos(a0)*(R0-.0165),math.sin(a0)*(R0-.0165),.003),(math.cos(a1)*(R0-.0165),math.sin(a1)*(R0-.0165),.003),.0011,omblus,5)
    for a in(.95,PI-.95,-.95,-PI+.95):r.cyl(.0180,.005,(math.cos(a)*R0,math.sin(a)*R0,0),ring,seg=20,rot=(PI/2,0,a))
    a=1.95;C=Vector((math.cos(a)*R0,math.sin(a)*R0,0));r.box((.040,.034,.030),C,klots,(0,0,a));r.cyl(.0085,.030,C+Vector((0,0,.026)),ring,seg=16);r.ball(.0215,C+Vector((0,0,.050)),klots,(1,1,.92),18,12)
    r.cyl(.079,.030,(0,0,-.010),plast,seg=40);r.cyl(.072,.016,(0,0,.008),nahk,seg=40,r2=.060);r.cyl(.0215,.004,(0,0,.018),ring,seg=32);r.cyl(.0198,.005,(0,0,.0186),sinine,seg=32)
    for a in(-.6,.6):r.tube((-.009,a*.011,.0216),(.009,a*.011,.0216),.0016,M['valgen'],6)
    w=obj(r,'Rool',(1.005,Yd,1.272),bevel=0,parent=root);w.rotation_euler=(0,.62,0)
    s=MB();ax=Vector((math.sin(.62),0,math.cos(.62)));C=Vector((1.005,Yd,1.272))
    s.tube(C-ax*.02,C-ax*.12,.046,plast,20);s.tube(C-ax*.11,(.80,Yd,.93),.062,kesk,20);s.tube((.80,Yd,.93),(.70,Yd,CF),.045,plast,16)
    for sg in(-1,1):
        a=C-ax*.065+Vector((0,sg*.04,0));b=C-ax*.050+Vector((-.03,sg*.205,0));s.tube(a,b,.0068,klots,12);s.ball(.0105,b,klots,(1,1.9,1),14,9)
    obj(s,'Roolisammas',parent=root)
    p=MB()
    for y,wd in((Yd+.13,.085),(Yd-.02,.10)):p.box((.15,wd,.016),(.66,y,CF+.075),klots,(0,-.6,0));p.box((.13,wd-.02,.006),(.668,y,CF+.088),hall,(0,-.6,0))
    obj(p,'Pedaalid',bevel=.004,parent=root)
    # ---- juhiiste küljetugede, peatoe, käetugede ja oranži vööga
    j=MB();X=1.66
    j.box((.50,.40,.11),(X,Yd,1.005),juhikangas,uv=.5)
    for sg in(-1,1):
        j.box((.46,.085,.135),(X,Yd+sg*.215,1.02),nahk,(sg*.22,0,0),.4);j.box((.11,.085,.60),(X+.29,Yd+sg*.215,1.38),nahk,(0,.16,sg*-.25),.4);j.box((.32,.055,.045),(X+.02,Yd+sg*.30,1.24),nahk,(0,-.06,0),.4);j.tube((X+.20,Yd+sg*.30,1.24),(X+.27,Yd+sg*.25,1.22),.016,klots,10)
    j.box((.11,.38,.70),(X+.28,Yd,1.40),juhikangas,(0,.16,0),.5);j.box((.085,.26,.17),(X+.365,Yd,1.86),juhikangas,(0,.12,0),.5);j.box((.05,.30,.75),(X+.345,Yd,1.42),plast,(0,.16,0))
    j.cyl(.13,.10,(X,Yd,CF+.05),plast,seg=24);j.cyl(.10,.30,(X,Yd,.78),klots,seg=24)
    j.box((.012,.05,.62),(X+.225,Yd-.15,1.42),oranz,(.28,.16,0));j.box((.04,.06,.05),(X+.33,Yd-.23,1.74),klots)
    obj(j,'Juhiiste',bevel=.026,parent=root)
    # ---- rippuv lõhnakuusk, mida mäng kiigutab
    a=MB();a.tube((0,0,0),(0,0,-.085),.0012,klots,5);G=mat('Kuusk',(.03,.34,.12),.8)
    for i,(zt,wd) in enumerate(((-.085,.036),(-.107,.050),(-.130,.062))):a.face([(0,-wd/2,zt-.033),(0,wd/2,zt-.033),(0,0,zt)],G,[(0,0)]*3);a.face([(.002,wd/2,zt-.033),(.002,-wd/2,zt-.033),(.002,0,zt)],G,[(0,0)]*3)
    a.box((.003,.012,.014),(0,0,-.170),puit);obj(a,'Lohnakuusk',(.50,-.14,2.36),parent=root)
