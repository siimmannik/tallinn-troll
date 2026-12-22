# Ikaruse juhikoht: must plekkpaneel ümarate mõõdikutega, suur peenike rool, kaldus nupupult paremal, käigukang põrandast.
import math
from vork import MB,Vector,Euler,Matrix,PI
Yd=-.60;Z0=[(0,0)]*4
def build(obj,mat,M,root,G):
    must,kklaas,plast,hall,teras,alu,nahk,porand,lagi,beez,koll,tihend,silid,sein=(M[k] for k in('must','kklaas','plast','hall','teras','alu','nahk','porand','lagi','beez','koll','tihend','silid','sein'))
    FL,skin,KU,SX,tahvel=(G[k] for k in('FL','skin','KU','SX','tahvel'));CF=FL+.02
    moot=mat('Mootur',(1,1,1),.35,0,.10,tex='ikmoot',temit=True);klots=mat('Kabiin_must',(.016,.016,.017),.5);kard=mat('Kardin',(.02,.16,.10),.95);roosa=mat('Paike',(.62,.36,.28),.9);paber=mat('Paber',(1,1,1),.9,tex='soiduplaan');puit=mat('Kaigunupp',(.10,.022,.012),.35)
    V=lambda n,c,e=.35:mat('Nupp_'+n,c,.35,0,e);puna,rohe,sini,valge,oranz=V('punane',(.72,.03,.025)),V('roheline',(.02,.42,.16)),V('sinine',(.05,.22,.62)),V('valge',(.80,.80,.76)),V('oranz',(.85,.26,.02))
    lamp={n:mat('Lamp_'+n,c,.35,0,1.0) for n,c in(('uks',(.05,.75,.25)),('koja',(.15,.5,1)),('kaik',(.95,.95,1)),('hoiatus',(1,.06,.04)),('mikrofon',(.05,.95,.35)))}
    c=MB()
    c.box((1.52,1.16,.02),(1.22,-.63,CF-.01),porand,uv=.7);c.box((.30,1.16,.60),(.33,-.63,1.0),klots)
    # must vahesein rohelise kardinaga, uks vahekäigu pool
    X=2.00
    c.box((.035,1.20,.92),(X,-.63,CF+.46),must);c.box((.035,1.20,.20),(X,-.63,2.82),must);c.box((.035,.10,1.0),(X,-1.18,2.25),must);c.box((.035,.14,1.0),(X,-.10,2.25),must);c.box((.035,.08,1.0),(X,-.62,2.25),must)
    c.box((.012,1.04,.88),(X,-.63,2.28),kklaas)
    for k in range(16):c.box((.020,.032,.80),(X-.035+(.010 if k%2 else 0),-1.12+k*.030,2.26),kard,(0,0,.5 if k%2 else -.5))
    # juhiukse alumine osa ja post, lahtine ülevalt
    c.box((.78,.03,.80),(1.60,-.03,CF+.40),must);c.box((.80,.045,.035),(1.60,-.03,CF+.81),alu);c.tube((1.20,-.03,FL),(1.20,-.03,2.86),.0175,klots,12);c.tube((1.20,-.03,2.30),(1.98,-.03,2.30),.014,klots,10);c.box((.05,.05,2.0),(X,-.03,1.9),alu)
    # nina sisemus ja küljekast akna all
    ys=[-1.16,-1.08,-.9,-.5,0,.5,.9,1.08,1.16]
    for y0,y1 in zip(ys,ys[1:]):
        f=[(skin(y,z)+.030,y,z) for y,z in((y0,.42),(y1,.42),(y1,1.60),(y0,1.60))];c.face(f,klots,[(0,0)]*4)
        f=[(skin(y0,1.60)+.030,y0,1.60),(skin(y1,1.60)+.030,y1,1.60),(.40,y1,1.555),(.40,y0,1.555)];c.face(f,klots,[(0,0)]*4)
    c.box((1.55,.02,.84),(1.22,-1.198,1.375),beez);c.box((1.55,.04,.03),(1.22,-1.19,1.79),klots);c.box((.95,.13,.44),(1.0,-1.14,1.24),klots);c.box((.03,.02,.02),(1.3,-1.07,1.42),alu)
    c.box((.44,1.16,.03),(.62,.62,FL-.015),porand,uv=.7)
    obj(c,'Kabiin',parent=root)
    # ---- mõõdikupaneel ja kaldus nupupult
    T=MB();k=MB()
    def tasand(C,al,yaw):
        RM=Matrix.Rotation(-yaw,3,'Z')@Euler((0,al,0)).to_matrix();return (lambda a,b,h=0:C+RM@Vector((-b,a,h))),RM,(RM@Vector((0,0,1))).normalized()
    al=.98;P,RM,n=tasand(Vector((.500,-.62,1.490)),al,0);W,H=.44,.118
    T.quad([P(-W,-H),P(W,-H),P(W,H),P(-W,H)],klots)
    al2=.80;yaw=.62;P2,R2,n2=tasand(Vector((.605,.010,1.440)),al2,yaw);W2,H2=.205,.150
    T.quad([P2(-W2,-H2),P2(W2,-H2),P2(W2,H2),P2(-W2,H2)],klots)
    # kesta ülaserv ja alumine külg; paneelide vaheline kiil
    def kest(Q,w0,w1,h,x):
        T.quad([Q(-w0,h),Q(w1,h),(x,Q(w1,h).y,1.575),(x,Q(-w0,h).y,1.575)],klots);l=(Q(-w0,-h),Q(w1,-h));T.quad([(l[0].x-.06,l[0].y,1.02),(l[1].x-.06,l[1].y,1.02),l[1],l[0]],klots)
    kest(P,W,W,H,.18);kest(P2,W2,W2,H2,.18)
    for a,b in((P(W,-H),P2(-W2,-H2)),):T.face([P(W,-H),P2(-W2,-H2),P2(-W2,H2),P(W,H)],klots,[(0,0)]*4);T.face([(a.x-.06,a.y,1.02),(b.x-.06,b.y,1.02),b,a],klots,[(0,0)]*4)
    T.face([P(W,H),P2(-W2,H2),(.18,P2(-W2,H2).y,1.575),(.18,P(W,H).y,1.575)],klots,[(0,0)]*4)
    for (Q,w,h) in((P,W,H),(P2,W2,H2)):
        for a in(-1,1):
            for b in(-1,1):k.cyl(.006,.004,Q(a*(w-.018),b*(h-.016),.002),teras,seg=10,rot=(n if Q is P else n2).to_track_quat('Z','Y').to_euler())
        T.tube(Q(-w,h),Q(w,h),.012,klots,10)
    e=P2(W2,0);T.face([P2(W2,-H2),(e.x-.10,e.y+.02,1.02),(.16,e.y+.02,1.02),(.16,e.y+.02,1.575),P2(W2,H2)],klots,[(0,0)]*5)
    T.box((.34,.86,.028),(.30,.70,1.560),klots);T.box((.03,.80,.52),(.46,.72,1.28),klots)
    T.box((.34,.46,.42),(.36,.06,1.14),klots)
    obj(T,'Pult',parent=root)
    rot=n.to_track_quat('Z','Y').to_euler();rot2=n2.to_track_quat('Z','Y').to_euler()
    def dial(a,b,r,ix,iz,name,needle=.80,col=None):
        q=P(a,b);k.cyl(r+.007,.016,q+n*.004,teras,seg=40,rot=rot);k.cyl(r+.002,.018,q+n*.004,klots,seg=40,rot=rot);N=36;u0,v0=.25+.5*ix,.75-.5*iz;g=lambda t:P(a+r*math.cos(t),b+r*math.sin(t),.0136);w=lambda t:(u0+.244*math.cos(t),v0+.244*math.sin(t))
        for i in range(N):t0,t1=2*PI*i/N,2*PI*(i+1)/N;k.face([P(a,b,.0136),g(t0),g(t1)],moot,[(u0,v0),w(t0),w(t1)])
        # Osuti näitab nullasendis mööda paneeli üles ja pöörleb ümber paneeli normaali.
        z=MB();z.box((r*needle,.0032,.0016),(-r*needle*.38,0,0),col or valge);z.cyl(r*.09,.004,(0,0,0),klots,seg=16);o=obj(z,name,P(a,b,.0150),parent=root);o.rotation_euler=(0,al,0);return o
    dial(-.185,.020,.066,1,0,'Osuti_vool');dial(-.030,.012,.070,0,1,'Osuti_pinge');dial(.092,.055,.034,1,1,'Osuti_rohk');dial(.172,.055,.034,1,1,'Osuti_rohk2');dial(.310,.010,.080,0,0,'Osuti_kiirus')
    # klahvlülitid, süütelukk, hoiatustuli vasakul
    def klahv(a,b,m=plast,w=.020,h=.034):k.box((h,w,.014),P(a,b,.006),klots,(0,al,0));k.box((h*.42,w*.8,.012),P(a,b+h*.22,.012),m,(0,al+.18,0))
    for i in range(4):
        for j in range(3):
            if i*j<6:klahv(-.405+i*.030,.075-j*.050,oranz if (i,j)==(3,1) else plast)
    k.cyl(.013,.014,P(-.300,-.075,.006),teras,seg=20,rot=rot);k.box((.030,.005,.020),P(-.300,-.075,.018),teras,(0,al,0))
    for a,b,m in((-.262,-.075,puna),(.088,-.060,oranz),(.128,-.060,rohe),(.168,-.060,sini),(-.110,-.085,puna)):k.cyl(.0085,.010,P(a,b,.004),teras,seg=16,rot=rot);k.ball(.0072,P(a,b,.009),m,(1,1,.7),12,6,rot)
    # nupupult: valged, rohelised ja punased ruudud
    def ruut(q,a,b,m,s=.011):q.box((s*2.5,s*2.5,.008),P2(a,b,.003),plast,R2.to_euler());q.box((s*2,s*2,.012),P2(a,b,.006),m,R2.to_euler())
    for i in range(4):
        for j,m in enumerate((rohe,puna)):ruut(k,.105+j*.045,.105-i*.052,m)
    for i,m in enumerate((valge,sini)):ruut(k,-.165+i*.0,.105-i*.052,m)
    k.box((.012,.09,.05),P2(.0,-.115,.0),plast,R2.to_euler())
    obj(k,'Klahvistik',parent=root)
    # ---- nupud, mida saab mängus vajutada
    SI={'uks':0,'koja':1,'signaal':2,'kaik':3,'mikrofon':4}
    def suur(name,a,b,m,rim):
        q=MB();s=.019;q.box((s*2.7,s*2.7,.008),P2(a,b,.003),rim,R2.to_euler());q.box((s*2.2,s*2.2,.016),P2(a,b,.007),plast,R2.to_euler());q.box((s*1.8,s*1.8,.018),P2(a,b,.008),m,R2.to_euler())
        q.quad([P2(a-.034,b-.046,.003),P2(a+.034,b-.046,.003),P2(a+.034,b-.028,.003),P2(a-.034,b-.028,.003)],silid,KU(SX+SI[name]*125,1670,122,40));obj(q,'Vajuta_'+name,parent=root)
    suur('uks',-.095,.075,lamp['uks'],teras);suur('koja',-.010,.075,lamp['koja'],teras);suur('signaal',-.095,-.015,valge,teras)
    # mikrofon: kõver kael paneeli paremas nurgas
    q=MB();b=P2(-.010,-.030,0);q.cyl(.018,.018,b+n2*.009,klots,seg=20,rot=rot2);q.cyl(.0195,.004,b+n2*.015,lamp['mikrofon'],seg=20,rot=rot2);pts=[b+n2*.018,b+Vector((.03,-.005,.08)),b+Vector((.07,-.03,.13)),b+Vector((.115,-.06,.145))]
    for a_,b_ in zip(pts,pts[1:]):q.tube(a_,b_,.0055,plast,10);q.ball(.0057,b_,plast,(1,1,1),8,6)
    q.ball(.017,pts[-1]+Vector((.010,-.004,.002)),klots,(1.3,1,1),18,12);obj(q,'Vajuta_mikrofon',parent=root)
    # käigukang: pikk kang põrandast, kummilõõts, pruun nupp; objekt pöördub oma alumise otsa ümber
    q=MB();q.cyl(.075,.02,(0,0,.01),plast,seg=22)
    for j in range(4):q.cyl(.062-j*.011,.022,(0,0,.03+j*.022),plast,seg=20,r2=.054-j*.011)
    pts=[Vector((0,0,.10)),Vector((.02,0,.32)),Vector((.075,-.01,.52)),Vector((.085,-.012,.60))]
    for a_,b_ in zip(pts,pts[1:]):q.tube(a_,b_,.0095,klots,12);q.ball(.0095,b_,klots,(1,1,1),10,6)
    q.cyl(.0165,.012,pts[-1]+Vector((0,0,-.004)),lamp['kaik'],seg=18);q.ball(.026,pts[-1]+Vector((0,0,.030)),puit,(.95,.95,1.35),20,12);obj(q,'Vajuta_kaik',(1.02,-.205,CF),parent=root)
    # ajakava paberil, raha- ja piletikarp
    s=MB();s.box((.13,.19,.006),(.32,.40,1.585),paber,(0,-.55,-.35));s.box((.20,.24,.05),(.34,.86,1.60),plast);s.box((.17,.21,.004),(.34,.86,1.627),beez)
    obj(s,'Soiduplaan',parent=root)
    # ---- rool: suur, peenike võru, kaks laia kodarat
    A=.42;C=Vector((1.02,Yd,1.515));m=MB();r=.245;N=56
    J=10;rim=lambda a,b:Vector(((r+.0135*math.cos(b))*math.cos(a),(r+.0135*math.cos(b))*math.sin(a),.0135*math.sin(b)))
    for i in range(N):
        for j in range(J):a0,a1,b0,b1=2*PI*i/N,2*PI*(i+1)/N,2*PI*j/J,2*PI*(j+1)/J;m.face([rim(a0,b0),rim(a1,b0),rim(a1,b1),rim(a0,b1)],klots,[(0,0)]*4,True)
    prof=((.02,.060,-.034),(.10,.052,-.030),(.18,.040,-.018),(.238,.030,-.003),(.245,.030,0))
    for e in(-1,1):
        f=lambda d,w,h,t:Vector((w*t+.055*(1-(d/.245)**2),e*d,h+.010*(1-t*t)))
        for (d0,w0,h0),(d1,w1,h1) in zip(prof,prof[1:]):
            for t0,t1 in((-1,-.6),(-.6,0),(0,.6),(.6,1)):
                q=[f(d0,w0,h0,t0),f(d1,w1,h1,t0),f(d1,w1,h1,t1),f(d0,w0,h0,t1)];m.face(q if e<0 else q[::-1],klots,[(0,0)]*4,True);q=[v-Vector((0,0,.016)) for v in q];m.face(q[::-1] if e<0 else q,klots,[(0,0)]*4,True)
    m.box((.135,.145,.030),(.042,0,-.026),klots);m.box((.095,.10,.010),(.044,0,-.008),plast);m.cyl(.030,.05,(0,0,-.06),klots,seg=20)
    rool=obj(m,'Rool',C,bevel=.004,parent=root);rool.rotation_euler=(0,A,0)
    n3=Euler((0,A,0)).to_matrix()@Vector((0,0,1));p=MB();p.tube(C-n3*.07,(.80,Yd,CF),.027,klots,16);p.cyl(.05,.10,C-n3*.13,plast,seg=20,rot=(0,A,0));q0=C-n3*.10;p.tube(q0,q0+Vector((.02,-.19,.03)),.007,teras,10);p.tube(q0+Vector((.012,-.12,.02)),q0+Vector((.02,-.20,.032)),.011,plast,12)
    for y,w in((-.80,.085),(-.60+.12,.10),(-.60+.26,.075)):p.box((.10,w,.018),(.66,y,CF+.12),plast,(0,-.75,0));p.tube((.66,y,CF+.11),(.56,y,CF+.02),.012,klots,8)
    obj(p,'Roolisammas',bevel=.003,parent=root)
    # ---- juhiiste: must mustriline põhi, vedrujalg
    s=MB();kangas=mat('Juhikangas',(.035,.045,.075),.95);z=1.40
    s.box((.50,.48,.12),(1.60,Yd,z),kangas);s.box((.13,.47,.62),(1.86,Yd,z+.36),kangas,(0,.15,0));s.box((.09,.30,.17),(1.935,Yd,z+.74),nahk,(0,.15,0));s.box((.44,.42,.05),(1.60,Yd,z-.085),plast);s.cyl(.10,z-CF-.10,(1.60,Yd,(z+CF)/2-.05),plast,seg=20);s.box((.40,.36,.03),(1.60,Yd,CF+.015),plast)
    obj(s,'Juhiiste',bevel=.035,parent=root)
    # ---- esiklaasi kohal: must kast, päikesesirm, salongipeegel, kuusk; juhi ventilaator
    s=MB();S=G['S_n'];x=S(0,2.93).x
    s.box((.40,2.10,.05),(x+.26,0,2.915),lagi)
    for a in range(8):
        y0,y1=-1.02+a*.115,-1.02+(a+1)*.115;s.quad([(S(0,2.62).x+.07,y1,2.60),(S(0,2.62).x+.07,y0,2.60),(S(0,2.90).x+.06,y0,2.89),(S(0,2.90).x+.06,y1,2.89)],roosa);s.quad([(S(0,2.62).x+.07,y0,2.60),(S(0,2.62).x+.07,y1,2.60),(S(0,2.90).x+.06,y1,2.89),(S(0,2.90).x+.06,y0,2.89)],roosa)
    s.tube((S(0,2.61).x+.07,-1.03,2.60),(S(0,2.61).x+.07,-.09,2.60),.007,alu,8);s.box((.03,.05,.03),(S(0,2.61).x+.07,-.56,2.58),plast)
    E=Euler((0,.30,-.42));Cm=Vector((.52,-.16,2.66));Rm=E.to_matrix();I=lambda x,y,z:Cm+Rm@Vector((x,y,z));s.box((.022,.30,.125),Cm,plast,E);s.tube(Cm,Cm+Vector((-.06,0,.20)),.008,plast,8)
    s.box((.03,.10,.10),(.30,-1.02,1.62),plast);s.cyl(.055,.03,(.33,-1.02,1.70),plast,'X',20)
    e=MB();e.quad([I(.0118,-.138,-.052),I(.0118,.138,-.052),I(.0118,.138,.052),I(.0118,-.138,.052)],mat('Ekraan_salongipeegel',(.02,.02,.03),.3));obj(e,'Ekr_salongipeegel',parent=root)
    s2=MB();x0=skin(.55,1.75)+.10;SGN=((.10,.62),(1.715,1.875));s2.quad([(x0,.72,1.700),(x0,.18,1.700),(x0+.022,.18,1.870),(x0+.022,.72,1.870)],silid,G['TELL']);s2.quad([(x0+.004,.18,1.700),(x0+.004,.72,1.700),(x0+.026,.72,1.870),(x0+.026,.18,1.870)],hall);obj(s2,'Tellitud',parent=root)
    obj(s,'Laeosa',bevel=.003,parent=root)
    # ---- rippuv lõhnakuusk, mida mäng kiigutab
    from kuusk import piir
    a=MB();ku=mat('Kuusk',(1,1,1),.55,tex='kuusk');niit=mat('Kuuse_niit',(.80,.70,.42),.8);papp=mat('Kuuse_serv',(.42,.55,.36),.9)
    KW,KH,KT=.046,.128,-.070;P_=piir();U=[(.5+x*.46,.03+z*.94) for x,z in P_];P=lambda s:[(s*.0011,x*KW,KT-KH+z*KH) for x,z in P_];f,b=P(1),P(-1);a.face(f[::-1],ku,U[::-1]);a.face(b,ku,U)
    for q in range(len(f)):n=(q+1)%len(f);a.face([f[q],f[n],b[n],b[q]],papp,Z0)
    for s in(-1,1):a.tube((0,s*.0005,0),(0,s*.0042,-.030),.0007,niit,6);a.tube((0,s*.0042,-.030),(0,s*.0006,KT+.003),.0007,niit,6)
    a.ball(.0021,(0,0,KT+.003),niit,(1,1,1),10,6);obj(a,'Lohnakuusk',(.40,-.30,2.56),parent=root)
