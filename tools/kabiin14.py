# Škoda 14Tr juhikoht: kaldus hall metallpaneel ümarate mõõdikutega, suur must rool.
import math
from vork import MB,Vector,Euler,Matrix,PI
Yd=-.60;CF=.96
def build(M):
    obj,mat,root,FL,skin,lam,lagi,porand,paneel,plast,tihend,hall,teras,nahk,kklaas,valget,oranz,ekr2,valgus=(M[k] for k in('obj','mat','root','FL','skin','lam','lagi','porand','paneel','plast','tihend','hall','teras','nahk','kklaas','valget','oranz','ekr2','valgus'))
    moot=mat('Mootur',(1,1,1),.35,0,.12,tex='mootur14',temit=True);sildid=mat('Sildid',(1,1,1),.5,tex='sildid14');punane=mat('Nupp_punane',(.72,.03,.025),.4,0,.3);valgen=mat('Nupp_valge',(.80,.78,.68),.45);klots=mat('Kabiin_must',(.016,.016,.017),.5);paber=mat('Paber',(1,1,1),.9,tex='soiduplaan');pruun=mat('Vaip',(.10,.035,.018),.98)
    lamp={n:mat('Lamp_'+n,c,.35,0,1.0) for n,c in(('uks',(.05,.75,.25)),('sarv',(1,.55,.05)),('koja',(.15,.5,1)),('kaik',(.95,.95,1)),('hoiatus',(1,.06,.04)),('mikrofon',(.05,.95,.35)))}
    c=MB()
    c.box((1.40,1.16,.10),(1.28,-.64,CF-.05),porand,uv=.8);c.box((.9,.8,.008),(1.2,-.60,CF+.005),pruun)
    # vahesein juhi taga ja poolkõrge uks salongi
    c.box((.035,1.18,.86),(1.985,-.63,CF+.40),lam,uv=1);c.box((.015,1.10,1.06),(1.985,-.63,2.12),kklaas);c.box((.045,1.18,.05),(1.985,-.63,CF+.85),teras)
    for y in(-1.20,-.055):c.box((.045,.04,1.9),(1.985,y,1.78),teras)
    c.box((.80,.03,.80),(1.57,-.055,CF+.36),lam,uv=1);c.box((.80,.04,.045),(1.57,-.055,CF+.78),teras);c.tube((1.17,-.055,CF),(1.17,-.055,CF+.80),.016,oranz,12)
    sk=[(.60,-1.195)]+[(skin(y,1.2)+.05,y) for y in(-1.08,-.9,-.5,0,.5,.9,1.08)]+[(.60,1.195)]
    for (x0,y0),(x1,y1) in zip(sk,sk[1:]):c.face([(x0+.03,y0,.40),(x1+.03,y1,.40),(x1,y1,1.46),(x0,y0,1.46)],klots,[(0,0)]*4)
    c.box((.02,.02,.02),(.4,0,.9),klots);c.box((.55,1.2,.03),(.36,.60,.88),porand,uv=.8)
    c.box((1.30,.02,.50),(1.32,-1.205,1.22),lam,uv=1);c.box((1.2,.07,.03),(1.35,-1.18,1.485),klots)
    obj(c,'Kabiin',bevel=.004,parent=root)
    # ---- paneel: kast kallakuga juhi poole, must polster ümber
    T=MB();al=.50;C=Vector((.545,-.50,1.405));RM=Euler((0,al,0)).to_matrix();P=lambda a,b,h=0:C+RM@Vector((-b,a,h))   # a paremale, b üles mööda paneeli
    W,H=.56,.205
    T.quad([P(-W,-H),P(W,-H),P(W,H),P(-W,H)],paneel)
    rr=.045;path=[]
    for (cx,cy),s0 in(((W-rr,H-rr),0),((-W+rr,H-rr),1),((-W+rr,-H+rr),2),((W-rr,-H+rr),3)):
        for k in range(6):t=(s0+k/5)*PI/2;path.append((cx+(rr+.018)*math.cos(t),cy+(rr+.018)*math.sin(t)))
    for a,b in zip(path,path[1:]+path[:1]):T.tube(P(*a,.006),P(*b,.006),.028,klots,12);T.ball(.028,P(*a,.006),klots,(1,1,1),10,6)
    ya=lambda a:P(a,0).y;E=W+.02
    for a in(-E,E):T.face([P(a,-H-.02),P(a,H+.02),(skin(0,1.45)+.02,ya(a),1.46),(skin(0,1.0)+.02,ya(a),.98),(.66,ya(a),.98)],klots,[(0,0)]*5)
    T.quad([P(-E,-H-.02),P(E,-H-.02),(.66,ya(E),.98),(.66,ya(-E),.98)],klots)
    T.quad([P(-E,H+.02),P(E,H+.02),(skin(0,1.47)+.02,ya(E),1.475),(skin(0,1.47)+.02,ya(-E),1.475)],klots)
    # riiul paneelist paremal kuni esiukseni, all lokk
    T.box((.46,.98,.035),(.32,.62,1.455),klots);T.box((.03,.98,.50),(.54,.62,1.20),lam,(0,0,0),1);T.box((.02,.36,.26),(.558,.60,1.20),paneel,uv=1);T.cyl(.012,.02,(.57,.74,1.20),teras,'X',12);T.box((.44,.14,.030),(.32,-1.15,1.455),klots)
    obj(T,'Pult',parent=root)
    n=RM@Vector((0,0,1));rot=n.to_track_quat('Z','Y').to_euler();k=MB()
    def dial(a,b,r,ix,iz,name,needle=.8,col=None):
        q=P(a,b);k.cyl(r+.010,.016,q+n*.004,teras,seg=40,rot=rot);k.cyl(r+.004,.018,q+n*.004,klots,seg=40,rot=rot)
        N=36;u0,v0=.25+.5*ix,.75-.5*iz;g=lambda t:P(a+r*math.cos(t),b+r*math.sin(t),.0136);w=lambda t:(u0+.244*math.cos(t),v0+.244*math.sin(t))
        for i in range(N):t0,t1=2*PI*i/N,2*PI*(i+1)/N;k.face([P(a,b,.0136),g(t0),g(t1)],moot,[(u0,v0),w(t0),w(t1)])
        for e in(-1,1):
            if r<.05:k.cyl(.0035,.004,P(a+e*(r+.016),b+e*(r+.010),.002),teras,seg=8,rot=rot)
        # Osuti näitab nullasendis mööda paneeli üles ja pöörleb ümber paneeli normaali.
        z=MB();z.box((r*needle,.0035,.0016),(-r*needle*.38,0,0),col or lamp['hoiatus']);z.cyl(r*.09,.004,(0,0,0),klots,seg=16);o=obj(z,name,P(a,b,.0150),parent=root);o.rotation_euler=(0,al,0)
    dial(-.095,.055,.088,0,0,'Osuti_kiirus')
    dial(-.245,.085,.040,1,0,'Osuti_vool');dial(.045,.075,.040,0,1,'Osuti_pinge',.8,klots);dial(-.245,-.035,.040,1,1,'Osuti_rohk',.8,klots)
    def knob(a,b,m=klots,r=.011,h=.016):k.cyl(r+.005,.006,P(a,b,.003),teras,seg=20,rot=rot);k.cyl(r,h,P(a,b,h/2+.004),m,seg=20,rot=rot)
    for i,m in enumerate((lamp['sarv'],klots,lamp['sarv'],klots,klots,punane)):knob(-.175+i*.045,-.085 if i%2 else -.075,m,.0085)
    for a,b,m in((-.40,.02,klots),(-.36,-.01,klots),(-.33,-.04,klots),(.12,-.02,klots),(.16,-.03,klots),(.12,-.085,teras)):knob(a,b,m)
    k.box((.075,.10,.030),P(.255,.085,.012),paneel,(0,al,0),1);k.cyl(.024,.030,P(.255,.095,.040),valgen,seg=26,rot=rot,r2=.020);k.ball(.021,P(.255,.095,.054),valgen,(1,1,.4),20,10,rot)
    knob(.325,.095,punane,.010,.030)
    for i in range(6):k.box((.018,.07,.002),P(-.40+i*.155,-.150,.002),hall,(0,al,0))
    k.box((.06,.09,.045),P(-.385,-.085,.02),klots,(0,al,0))
    for e in(-1,1):k.box((.022,.030,.022),P(-.385+e*.022,-.08,.045),plast,(0,al+.3*e,0))
    obj(k,'Klahvistik',parent=root)
    # ---- nupud, mida saab mängus vajutada
    def big(name,a,b,lm,ix,r=.019):
        q=MB();q.cyl(r+.009,.010,P(a,b,.004),teras,seg=30,rot=rot);q.cyl(r+.004,.016,P(a,b,.006),lm,seg=30,rot=rot);q.cyl(r,.026,P(a,b,.011),klots,seg=30,rot=rot);q.cyl(r*.62,.0275,P(a,b,.0112),lm,seg=24,rot=rot)
        q.quad([P(a-.042,b-.054,.003),P(a+.042,b-.054,.003),P(a+.042,b-.033,.003),P(a-.042,b-.033,.003)],sildid,((ix/8+.002,.22),((ix+1)/8-.002,.22),((ix+1)/8-.002,.78),(ix/8+.002,.78)));obj(q,name,parent=root)
    big('Vajuta_uks',.255,-.020,lamp['uks'],0,.023);big('Vajuta_sarv',.355,-.020,lamp['sarv'],1,.021);big('Vajuta_koja',.450,-.020,lamp['koja'],2);big('Vajuta_signaal',.450,.085,teras,3,.017)
    # tagasikäigu kang paneeli paremas ääres
    q=MB();q.cyl(.020,.012,P(.355,-.135,.005),teras,seg=24,rot=rot);q.tube(P(.355,-.135,.01),P(.355,-.115,.070),.006,teras,10);q.ball(.016,P(.355,-.112,.078),lamp['kaik'],(1,1,1),16,10);q.quad([P(.400,-.146,.003),P(.484,-.146,.003),P(.484,-.125,.003),P(.400,-.125,.003)],sildid,((4/8+.002,.22),(5/8-.002,.22),(5/8-.002,.78),(4/8+.002,.78)));obj(q,'Vajuta_kaik',parent=root)
    # mikrofon: kõver kael paneeli vasakul
    q=MB();b=P(-.49,.11,0);q.cyl(.020,.020,b+n*.01,klots,seg=20,rot=rot);q.cyl(.0215,.004,b+n*.016,lamp['mikrofon'],seg=20,rot=rot);pts=[b+n*.02,b+Vector((.02,.005,.09)),b+Vector((.06,.02,.15)),b+Vector((.12,.05,.17))]
    for a_,b_ in zip(pts,pts[1:]):q.tube(a_,b_,.006,teras,10);q.ball(.0062,b_,teras,(1,1,1),8,6)
    q.ball(.019,pts[-1]+Vector((.012,.004,.002)),klots,(1.3,1,1),18,12);obj(q,'Vajuta_mikrofon',parent=root)
    # pardaarvuti, mille Tallinn lisas hiljem: väike hall kast ekraaniga
    s=MB();IC=Vector((.40,.255,1.565));IR=Euler((0,-.22,-.42));I=lambda x,y,z:IC+IR.to_matrix()@Vector((x,y,z));s.box((.06,.25,.175),IC,hall,IR);s.box((.004,.226,.150),I(.029,0,.002),klots,IR);s.box((.05,.08,.05),I(-.01,0,-.105),klots,IR)
    for i in range(5):s.box((.006,.026,.012),I(.030,-.08+i*.04,-.078),plast,IR)
    s.box((.10,.14,.003),(.46,-1.14,1.480),paber,(0,0,.2));s.tube((.20,-.95,1.48),(.20,-.95,1.53),.005,teras,8)
    obj(s,'Juhikoht',bevel=.004,parent=root)
    z=MB();z.quad([I(.0325,-.106,-.062),I(.0325,.106,-.062),I(.0325,.106,.070),I(.0325,-.106,.070)],ekr2,((0,0),(1,0),(1,1),(0,1)));obj(z,'Ekr_info',parent=root)
    # ---- rool: õhuke must rant, kaks laia kodarat
    r=MB();R0=.245;n_=96;J=14
    def rim(a,b):g=.0135;return Vector(((R0+g*math.cos(b))*math.cos(a),(R0+g*math.cos(b))*math.sin(a),g*math.sin(b)))
    for i in range(n_):
        for j in range(J):a0,a1,b0,b1=2*PI*i/n_,2*PI*(i+1)/n_,2*PI*j/J,2*PI*(j+1)/J;r.face([rim(a0,b0),rim(a1,b0),rim(a1,b1),rim(a0,b1)],klots,[(0,0)]*4,True)
    prof=((.02,.052,-.030),(.10,.046,-.026),(.18,.034,-.014),(.238,.026,-.002),(.245,.026,0))
    for e in(-1,1):
        f=lambda d,w,h,t:Vector((w*t,e*d,h+.010*(1-t*t)))
        for (d0,w0,h0),(d1,w1,h1) in zip(prof,prof[1:]):
            for t0,t1 in((-1,-.6),(-.6,0),(0,.6),(.6,1)):
                q=[f(d0,w0,h0,t0),f(d1,w1,h1,t0),f(d1,w1,h1,t1),f(d0,w0,h0,t1)];r.face(q if e<0 else q[::-1],klots,[(0,0)]*4,True);q=[v-Vector((0,0,.016)) for v in q];r.face(q[::-1] if e<0 else q,klots,[(0,0)]*4,True)
    r.box((.062,.24,.012),(0,0,-.012),hall);r.box((.052,.228,.010),(0,0,-.006),plast);r.cyl(.013,.006,(0,0,.001),teras,seg=24);r.cyl(.050,.05,(0,0,-.045),klots,seg=24)
    o=obj(r,'Rool',(1.02,Yd,1.515),parent=root);o.rotation_euler=(0,.42,0)
    s=MB();ax=Vector((math.sin(.42),0,math.cos(.42)));C2=Vector((1.02,Yd,1.515));s.tube(C2-ax*.05,C2-ax*.17,.030,klots,18);s.tube(C2-ax*.16,(.80,Yd,CF),.044,hall,18)
    for e in(-1,1):a=C2-ax*.10+Vector((0,e*.03,0));b=a+Vector((-.02,e*.17,.02));s.tube(a,b,.006,teras,8);s.ball(.011,b,klots,(1,1.6,1),12,8)
    obj(s,'Roolisammas',parent=root)
    p=MB()
    for y,wd in((Yd+.17,.085),(Yd-.15,.10)):p.box((.20,wd,.018),(.70,y,CF+.10),klots,(0,-.55,0));p.box((.02,wd*.5,.10),(.72,y,CF+.04),hall)
    obj(p,'Pedaalid',bevel=.003,parent=root)
    j=MB();X=1.52;j.box((.46,.46,.10),(X,Yd,CF+.44),nahk,uv=.6);j.box((.10,.44,.60),(X+.26,Yd,CF+.82),nahk,(0,.14,0),.6);j.box((.07,.28,.15),(X+.335,Yd,CF+1.24),nahk,(0,.12,0),.6);j.cyl(.05,.34,(X,Yd,CF+.20),hall,seg=16);j.box((.42,.40,.05),(X,Yd,CF+.04),hall)
    for e in(-1,1):j.tube((X+.20,Yd+e*.25,CF+.62),(X-.12,Yd+e*.25,CF+.64),.018,klots,10)
    obj(j,'Juhiiste',bevel=.022,parent=root)
    # ---- lagi kabiini kohal, päikesesirm, sisepeegel, ventilaator, piilarid
    v=MB();v.box((1.45,2.30,.03),(1.16,0,2.79),lagi)
    v.box((.34,2.2,.03),(.36,0,2.66),lagi,(0,-.75,0));v.box((.05,2.24,.16),(.25,0,2.555),lam,uv=1)
    for e in(-1,1):v.tube((.175,e*1.180,1.46),(.325,e*1.165,2.56),.022,valget,12);v.box((.03,.05,1.1),(.68,e*1.19,2.0),tihend)
    v.box((.012,.82,.24),(.27,Yd,2.37),mat('Sirm',(.05,.09,.06),.3,alpha=.72),(0,-.16,0))
    for e in(-1,1):v.tube((.30,Yd+e*.36,2.50),(.27,Yd+e*.36,2.47),.006,teras,8)
    v.cyl(.065,.03,(.30,.95,1.60),teras,'X',24);v.tube((.28,.95,1.47),(.29,.95,1.56),.009,klots,10)
    for a in range(3):v.box((.004,.105,.024),(.317,.95,1.60),klots,(a*PI/3,0,0))
    SR=Euler((0,.22,-.62));SC=Vector((.42,.12,2.42));sp=lambda a,b,c_:SC+SR.to_matrix()@Vector((a,b,c_));v.box((.022,.372,.152),SC,klots,SR);v.tube(sp(-.01,0,.05),(.40,.11,2.60),.008,teras,10)
    v.box((.30,.26,.11),(1.0,-.62,2.73),hall);v.box((.10,.30,.012),(.98,.35,2.768),valgus);v.box((.22,.10,.06),(.75,-.28,2.74),klots)
    for i in range(3):v.cyl(.010,.012,(.845,-.56-i*.05,2.72),punane if i==1 else klots,'X',12)
    obj(v,'Kabiini_lagi',bevel=.004,parent=root)
    e=MB();e.quad([sp(.0125,-.176,-.066),sp(.0125,.176,-.066),sp(.0125,.176,.066),sp(.0125,-.176,.066)],mat('Ekraan_salong',(.02,.02,.03),.3),((0,0),(1,0),(1,1),(0,1)));obj(e,'Ekr_salongipeegel',parent=root)
    from kuusk import piir
    a=MB();G=mat('Kuusk',(1,1,1),.55,tex='kuusk');niit=mat('Kuuse_niit',(.80,.70,.42),.8);papp=mat('Kuuse_serv',(.42,.55,.36),.9)
    KW,KH,KT=.046,.128,-.070;ring_=piir();U=[(.5+x*.46,.03+z*.94) for x,z in ring_];Pk=lambda s_:[(s_*.0011,x*KW,KT-KH+z*KH) for x,z in ring_]
    f,b_=Pk(1),Pk(-1);a.face(list(reversed(f)),G,list(reversed(U)));a.face(b_,G,U)
    for q in range(len(f)):n2=(q+1)%len(f);a.face([f[q],f[n2],b_[n2],b_[q]],papp,[(0,0)]*4)
    a.tube((0,0,0),(0,0,KT),.0008,niit,6);obj(a,'Lohnakuusk',(.36,-.10,2.55),parent=root)
