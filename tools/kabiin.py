# Juhikabiin: kutsutakse failist troll3d.py. Teljed samad: X tahapoole, +Y paremale, Z üles.
import math
from vork import MB,Vector,Euler,Matrix,PI
Yd=-.62;CF=.52
# Klahvide pildid failis klahvid.png, 8 veergu x 4 rida (vt varvid.py)
IKOON={n:i for i,n in enumerate(('uks1','uks2','uks3','kogu','sarv','aku','koja','signaal','tuled','udu','ohutuli','soojus','jahutus','peegel','polvitus','ramp','mikrofon','salongituli','stopp','piletid','kaart','pidur','abi','vent'))}
def build(obj,mat,M,root,DOORS):
    plast,pult,hall,hele,puit,kangas,kollane,teras,kklaas,ekr,ekr2=(M[k] for k in('plast','pult','hall','hele','puit','kangas','kollane','teras','kklaas','ekr','ekr2'))
    nahk=mat('Kabiin_tume',(1,1,1),.78,tex='plastik');kesk=mat('Kabiin_kesk',(.105,.112,.122),.62);hele2=mat('Kabiin_hele',(.30,.315,.325),.78);klots=mat('Klahv_kere',(.030,.032,.036),.45)
    klahv=mat('Klahvid',(1,1,1),.4,0,.75,tex='klahvid',temit=True);ring=mat('Liist',(.55,.57,.59),.28,.9);sinine=mat('Aktsent',(.01,.24,.62),.4);oranz=mat('Voo_oranz',(.85,.22,.03),.7);paber=mat('Paber',(1,1,1),.9,tex='soiduplaan');tass=mat('Tass',(.86,.85,.80),.4)
    lamp={n:mat('Lamp_'+n,c,.35,0,1.2) for n,c in(('uks',(.05,.75,.25)),('sarv',(1,.55,.05)),('koja',(.15,.5,1)),('hoiatus',(1,.06,.04)))}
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
            m=nahk if k<5 else kesk if k<9 else plast if k==9 else hele2
            u=lambda y,i:(y*2.2,sum(math.dist(A[j],A[j+1]) for j in range(i))*2.2)
            t.face([(A[k][0],p,A[k][1]),(A[k+1][0],p,A[k+1][1]),(B[k+1][0],q,B[k+1][1]),(B[k][0],q,B[k][1])],m,[u(p,k),u(p,k+1),u(q,k+1),u(q,k)],True)
    # hele liist kahe tooni vahel
    for p,q in zip(st,st[1:]):t.tube((ribs(p)[5][0]+.003,p,ribs(p)[5][1]),(ribs(q)[5][0]+.003,q,ribs(q)[5][1]),.0035,ring,6)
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
                slab(mb,-w/2+gap+s/2+c*(s+gap),hh/2-gap-s/2-r*(s+gap),s,s,.0,.0085,klahv,[(u0,v1-.25),(u0+.125,v1-.25),(u0+.125,v1),(u0,v1)])
        return at
    k=MB()
    plaat(k,Yd-.345,4,2,('tuled','udu','ohutuli','peegel','soojus','jahutus','vent','salongituli'))
    plaat(k,Yd+.335,3,2,('abi','polvitus','ramp','aku','piletid','mikrofon'))
    obj(k,'Klahvistik',parent=root)
    # Need nelja nuppu saab mängus vajutada.
    def big(name,y,down,icon,lm,r=.021):
        P,nrm,side,up=plane(y);b=MB();C=P+up*down;R=nrm.to_track_quat('Z','Y').to_euler();j=IKOON[icon];u0,v1=(j%8)/8,1-(j//8)/4
        b.cyl(r+.006,.012,C+nrm*.002,ring,seg=28,rot=R);b.cyl(r+.0028,.014,C+nrm*.004,lm,seg=28,rot=R);b.cyl(r,.018,C+nrm*.006,klots,seg=28,rot=R)
        w=r*.70;b.quad([C+side*(i*w)+up*(q*w)+nrm*.0156 for i,q in((-1,-1),(1,-1),(1,1),(-1,1))],klahv,((u0+.012,v1-.238),(u0+.113,v1-.238),(u0+.113,v1-.012),(u0+.012,v1-.012)));obj(b,name,parent=root)
    big('Vajuta_uks',Yd+.455,.016,'kogu',lamp['uks'],.026);big('Vajuta_sarv',Yd+.520,.016,'sarv',lamp['sarv'],.022)
    big('Vajuta_koja',Yd-.475,.016,'koja',lamp['koja'],.022);big('Vajuta_signaal',Yd-.535,.016,'signaal',ring,.020)
    # ---- õhuavad, seisupidur, hädastopp, mikrofon, kohv, sõiduplaan
    q=MB()
    def vent(y,r=.036):
        P,nrm,side,up=plane(y);A=ribs(y);C=Vector((A[3][0]-.02,y,A[3][1]+.004));R=(0,.35,0)
        q.cyl(r+.008,.016,C,klots,seg=28,rot=R);q.cyl(r+.003,.02,C+Vector((.001,0,.002)),ring,seg=28,rot=R);q.cyl(r,.021,C+Vector((.0012,0,.0024)),plast,seg=28,rot=R)
        for i in range(-2,3):q.box((.006,2*math.sqrt(max(.0001,r*r-(i*.0135)**2))*.94,.005),C+Vector((i*.0135*math.cos(.35),0,.0135-i*.0135*math.sin(.35))),kesk,(0,.9,0))
    for y in(Yd-.40,Yd+.40):vent(y)
    for y in(.25,.62,.98):vent(y,.032)
    # seisupiduri hoob vasakul, kollane nupp
    P,nrm,side,up=plane(Yd-.545);C=P-up*.034+nrm*.0
    q.box((.05,.045,.035),(1.12,-1.135,1.085),klots,(0,0,0));q.tube((1.12,-1.135,1.10),(1.105,-1.135,1.145),.009,ring,12);q.ball(.019,(1.103,-1.135,1.155),kollane,(1,1,.85),16,10)
    q.cyl(.028,.02,(.955,-1.10,1.190),kollane,seg=28,rot=(0,.1,0));q.cyl(.020,.034,(.957,-1.10,1.207),M['punane'],seg=24,rot=(0,.1,0))
    # painduva varrega mikrofon
    g=[(.70,-.98,1.185),(.70,-.985,1.27),(.725,-.975,1.345),(.785,-.955,1.395),(.85,-.935,1.405)]
    for a,b in zip(g,g[1:]):q.tube(a,b,.0055,klots,10)
    q.cyl(.02,.02,g[0],klots,seg=18);q.ball(.016,(.866,-.930,1.402),plast,(1.5,1,1),14,9)
    # topsihoidja ja kohvitops
    q.cyl(.048,.05,(.74,-.135,1.20),klots,seg=26);q.cyl(.034,.11,(.74,-.135,1.245),tass,seg=26,r2=.042);q.cyl(.044,.010,(.74,-.135,1.302),klots,seg=26);q.box((.004,.05,.035),(.7785,-.135,1.25),sinine)
    # piletiarvuti: ekraan jalal
    q.tube((.66,.085,1.15),(.655,.085,1.27),.016,klots,14);q.box((.034,.315,.215),(.648,.085,1.345),klots,(0,-.16,0));q.box((.05,.10,.03),(.665,.085,1.175),klots)
    # kaardilugeja reisija pool
    q.box((.09,.10,.018),(.66,.40,1.196),klots,(0,.12,0));q.box((.06,.07,.004),(.66,.40,1.206),sinine,(0,.12,0))
    obj(q,'Juhikoht',bevel=.0035,parent=root)
    z=MB();z.quad([(.6835,-.058,1.256),(.6835,.228,1.256),(.6540,.228,1.438),(.6540,-.058,1.438)],ekr2,((0,0),(1,0),(1,1),(0,1)));obj(z,'Ekr_info',parent=root)
    z=MB();z.box((.15,.115,.004),(.585,-.93,1.188),klots,(0,.02,.25));z.quad([Vector((.585,-.93,1.1915))+Euler((0,.02,.25)).to_matrix()@Vector(v) for v in((.066,-.05,0),(.066,.05,0),(-.066,.05,0),(-.066,-.05,0))],paber);obj(z,'Soiduplaan',parent=root)
    # ---- peeglikaamerate ekraanid, piilarid, lagi ja päikesekate
    v=MB()
    for sg in(-1,1):
        pts=[(.415,1.205,1.08),(.455,1.200,1.45),(.505,1.190,1.85),(.565,1.175,2.20),(.63,1.155,2.50)]
        for a,b in zip(pts,pts[1:]):
            for dx,r in((0,.026),(.030,.024)):v.tube((a[0]+dx,sg*a[1],a[2]),(b[0]+dx,sg*b[1],b[2]),r,hele2 if a[2]>1.4 else nahk,12)
        R=(0,0,sg*-.5);v.box((.030,.205,.325),(.598,sg*1.08,1.72),klots,R);v.box((.05,.05,.07),(.565,sg*1.13,1.72),klots,R)
    v.box((.46,2.20,.05),(.70,0,2.515),hele2,(0,-.06,0));v.box((.05,2.16,.16),(.50,0,2.455),hele2,(0,-.35,0));v.box((.020,1.9,.045),(.485,0,2.385),kesk,(0,-.35,0))
    v.box((.012,.98,.085),(.475,-.60,2.345),hall,(0,-.12,0));v.cyl(.012,1.0,(.474,-.60,2.302),ring,'Y',14);v.cyl(.016,1.04,(.488,-.60,2.392),klots,'Y',14)
    v.box((.14,.36,.025),(.78,-.62,2.482),klots);v.box((.10,.30,.012),(.78,-.62,2.468),M['valgus'])
    for i in range(7):v.box((.10,.008,.006),(.78,-.16+i*.016,2.484),klots)
    v.box((.09,.17,.04),(.80,.45,2.475),klots);v.cyl(.004,.10,(.52,-.60,2.28),klots)
    obj(v,'Kabiini_lagi',bevel=.006,parent=root)
    for sg,nm in((-1,'V'),(1,'P')):
        mp=mat('Ekraan_peegel_'+nm,(.02,.02,.03),.3);R=Euler((0,0,sg*-.5)).to_matrix();C=Vector((.598,sg*1.08,1.72))
        f=lambda y,z:tuple(C+R@Vector((.0165,y,z)));e=MB();e.quad([f(-.090,-.148),f(.090,-.148),f(.090,.148),f(-.090,.148)],mp,((0,0),(1,0),(1,1),(0,1)));obj(e,'Ekr_peegel_'+nm,parent=root)
    # ---- rool: paks rant, kolm kodarat, klahvid, horisontaalne keskosa
    r=MB();R0=.222;n=56
    tor=lambda a,b:Vector(((R0+.0165*math.cos(b))*math.cos(a),(R0+.0165*math.cos(b))*math.sin(a),.0165*math.sin(b)*1.12))
    for i in range(n):
        a0,a1=2*PI*i/n,2*PI*(i+1)/n;grip=abs(((a0+a1)/2+PI/2)%PI-PI/2)  # haardekohad kell 3 ja 9
        m=nahk
        for j in range(14):
            b0,b1=2*PI*j/14,2*PI*(j+1)/14;r.face([tor(a0,b0),tor(a1,b0),tor(a1,b1),tor(a0,b1)],m,[(i/4,j/7),((i+1)/4,j/7),((i+1)/4,(j+1)/7),(i/4,(j+1)/7)],True)
    for a in(PI/2,-PI/2):
        s=math.sin(a)
        for dz,w0,w1,m in((-.010,.070,.046,plast),(-.002,.052,.032,ring)):
            r.face([Vector((-w0/2,s*.055,dz)),Vector((w0/2,s*.055,dz)),Vector((w1/2,s*(R0-.008),dz+.004)),Vector((-w1/2,s*(R0-.008),dz+.004))][::int(s)],m,[(0,0)]*4)
            r.face([Vector((-w0/2,s*.055,dz-.012)),Vector((w0/2,s*.055,dz-.012)),Vector((w1/2,s*(R0-.008),dz-.008)),Vector((-w1/2,s*(R0-.008),dz-.008))][::-int(s)],plast,[(0,0)]*4)
        for i in range(2):
            for j in range(2):
                x,y=-.013+i*.026,s*(.098+j*.030);r.box((.020,.023,.010),(x,y,.004),klots)
                r.box((.006,.010,.0012),(x,y,.0097),M['valgen'] if j else lamp['koja'])
    r.box((R0-.06,.040,.012),(.145,0,-.008),plast);r.box((R0-.08,.018,.003),(.140,0,.0),ring)
    r.cyl(.079,.030,(0,0,-.010),plast,seg=40);r.cyl(.072,.016,(0,0,.008),nahk,seg=40,r2=.060);r.cyl(.0235,.004,(0,0,.018),ring,seg=28);r.cyl(.020,.005,(0,0,.0188),sinine,seg=28)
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
    j.box((.50,.40,.11),(X,Yd,1.005),kangas,uv=.5)
    for sg in(-1,1):
        j.box((.46,.085,.135),(X,Yd+sg*.215,1.02),nahk,(sg*.22,0,0),.4);j.box((.11,.085,.60),(X+.29,Yd+sg*.215,1.38),nahk,(0,.16,sg*-.25),.4);j.box((.32,.055,.045),(X+.02,Yd+sg*.30,1.24),nahk,(0,-.06,0),.4);j.tube((X+.20,Yd+sg*.30,1.24),(X+.27,Yd+sg*.25,1.22),.016,klots,10)
    j.box((.11,.38,.70),(X+.28,Yd,1.40),kangas,(0,.16,0),.5);j.box((.085,.26,.17),(X+.365,Yd,1.86),kangas,(0,.12,0),.5);j.box((.05,.30,.75),(X+.345,Yd,1.42),plast,(0,.16,0))
    j.cyl(.13,.10,(X,Yd,CF+.05),plast,seg=24);j.cyl(.10,.30,(X,Yd,.78),klots,seg=24)
    j.box((.012,.05,.62),(X+.225,Yd-.15,1.42),oranz,(.28,.16,0));j.box((.04,.06,.05),(X+.33,Yd-.23,1.74),klots)
    obj(j,'Juhiiste',bevel=.026,parent=root)
    # ---- rippuv lõhnakuusk, mida mäng kiigutab
    a=MB();a.tube((0,0,0),(0,0,-.085),.0012,klots,5);G=mat('Kuusk',(.03,.34,.12),.8)
    for i,(zt,wd) in enumerate(((-.085,.036),(-.107,.050),(-.130,.062))):a.face([(0,-wd/2,zt-.033),(0,wd/2,zt-.033),(0,0,zt)],G,[(0,0)]*3);a.face([(.002,wd/2,zt-.033),(.002,-wd/2,zt-.033),(.002,0,zt)],G,[(0,0)]*3)
    a.box((.003,.012,.014),(0,0,-.170),puit);obj(a,'Lohnakuusk',(.50,-.14,2.36),parent=root)
