# KT4 juhikoht: must kaldpult kahe püstise ribamõõdiku ja ümara kiirusemõõdikuga, metallvõruga nupud ridades, puna-kollased
# käsipuud, vändaga lüliti, jalgpedaalid, sinine ventilaator, ovaalne salongipeegel. Rool puudub: seda trammil pole.
import math
from vork import MB,Vector,Euler,Matrix,PI
from tatra_kuju import *
Y0=-.12
def build(obj,mat,M,root,G):
    plast,hall,teras,alu,kklaas,porand,lagi,kreem,valge,sein,tihend=(M[k] for k in('plast','hall','teras','alu','kklaas','porand','lagi','kreem','valge','sein','tihend'));Z=[(0,0)]*4;nina,Nn=G['nina'],G['Nn']
    must=mat('Kabiin_must',(.052,.054,.057),.55);moot=mat('Mootur',(1,1,1),.35,0,.10,tex='tamoot',temit=True);paber=mat('Paber',(1,1,1),.8,tex='tapaber');hell=mat('Kabiin_hall',(.36,.38,.37),.55)
    V=lambda n,c,e=.3:mat('Nupp_'+n,c,.35,0,e);puna,rohe,sini,oranz,tume=V('punane',(.72,.03,.025)),V('roheline',(.02,.42,.16)),V('sinine',(.05,.22,.62)),V('kollane',(.86,.50,.03),.05),V('tume',(.16,.03,.025),.05)
    lamp={n:mat('Lamp_'+n,c,.35,0,1.0) for n,c in(('uks',(.05,.75,.25)),('koja',(.15,.5,1)),('sarv',(1,.62,.08)),('mikrofon',(.05,.95,.35)),('libe',(1,.06,.04)),('avatud',(1,.10,.04)),('pidur',(1,.45,.04)))}
    kiri=lambda x0,y0,x1,y1:[(x0/1024,1-y1/512),(x1/1024,1-y1/512),(x1/1024,1-y0/512),(x0/1024,1-y0/512)]
    c=MB()
    # põrand, lagi, nina sisemine karp ja riiul klaasi all
    c.box((1.55,1.60,.02),(1.17,0,FL-.01),porand,uv=.8);c.box((1.60,1.86,.02),(1.20,0,2.965),lagi)
    us=[-1.5+3.0*i/16 for i in range(17)]
    for a,b in zip(us,us[1:]):
        p,q=Vector(nina(a,1.62))-Nn(a,1.62)*.04,Vector(nina(b,1.62))-Nn(b,1.62)*.04;f=lambda v:(max(v.x,.44),v.y,1.60);c.face([p,q,f(q),f(p)],must,Z);c.face([p,q,f(q),f(p)][::-1],must,Z)
    c.box((.05,1.50,.68),(.42,0,1.26),must)
    # vasakul seinakapp, paremal kast paberite ja ventilaatoriga
    c.box((.48,.12,.62),(1.50,-.88,1.22),hell);c.box((.48,.14,.02),(1.50,-.875,1.54),must);[c.box((.20,.012,.44),(1.385+k*.23,-.817,1.20),hall) for k in range(2)];[c.cyl(.012,.012,(1.45+k*.23,-.807,1.22),teras,'Y',12) for k in range(2)]
    c.box((.40,.28,.66),(.94,.69,1.24),hell);c.box((.42,.30,.02),(.94,.69,1.58),must);c.box((.012,.24,.40),(1.145,.69,1.24),hall);c.cyl(.012,.012,(1.155,.61,1.26),teras,'X',12)
    # ---- pult
    al=.80;C=Vector((.555,Y0,1.602));RM=Euler((0,al,0)).to_matrix();P=lambda a,b,h=0:C+RM@Vector((-b,a,h));n=(RM@Vector((0,0,1))).normalized();W,H=.575,.172;rot=n.to_track_quat('Z','Y').to_euler()
    T=MB();k=MB()
    T.quad([P(-W,-H),P(W,-H),P(W-.03,H),P(-W+.03,H)],must)
    # ülemine veer ettepoole kumer, küljed ja alumine karp
    up=[P(0,H),P(0,H+.012,.012),P(0,H+.030,.006),P(0,H+.040,-.02)]
    for p,q in zip(up,up[1:]):T.face([(p.x,Y0-W+.03,p.z),(p.x,Y0+W-.03,p.z),(q.x,Y0+W-.03,q.z),(q.x,Y0-W+.03,q.z)],must,Z,True)
    e=up[-1];T.quad([(e.x,Y0-W+.03,e.z),(e.x,Y0+W-.03,e.z),(.40,Y0+W-.03,1.60),(.40,Y0-W+.03,1.60)],must)
    l=P(0,-H);T.quad([(l.x-.02,Y0-W,1.36),(l.x-.02,Y0+W,1.36),(l.x,Y0+W,l.z),(l.x,Y0-W,l.z)],must);T.quad([(.44,Y0-W,1.34),(.44,Y0+W,1.34),(l.x-.02,Y0+W,1.36),(l.x-.02,Y0-W,1.36)][::-1],must)
    for s in(-1,1):
        f=[P(s*W,-H),P(s*(W-.03),H),(e.x,Y0+s*(W-.03),e.z),(.40,Y0+s*(W-.03),1.60),(.40,Y0+s*W,1.34),(l.x-.02,Y0+s*W,1.36)];T.face(f if s>0 else f[::-1],must,[(0,0)]*6);T.tube(P(s*W,-H,.002),P(s*(W-.03),H,.002),.006,teras,6)
    # jalaruum kahe jalaga
    for y in(Y0-.50,Y0+.50):T.box((.30,.05,.46),(.52,y,1.12),must)
    obj(T,'Pult',parent=root,sharp=30)
    def nupp(q,a,b,m,r=.0155,h=.010):q.cyl(r+.0050,.007,P(a,b,.0035),teras,seg=18,rot=rot);q.cyl(r,h,P(a,b,.008),m,seg=16,rot=rot)
    def silt(q,a,b,uv,w=.040,h=.011):q.quad([P(a-w/2,b-h/2,.0025),P(a+w/2,b-h/2,.0025),P(a+w/2,b+h/2,.0025),P(a-w/2,b+h/2,.0025)],paber,uv)
    def lipik(i):return kiri(128*i+6,330,128*i+122,358)
    # vasak pool: tuled ülal, lülitid all
    for i in range(5):nupp(k,-.515+i*.050,.128,(rohe,tume,tume,tume,tume)[i],.0125)
    for i in range(6):nupp(k,-.520+i*.046,.072,must if i%2 else plast,.0135);i in(0,3) and silt(k,-.520+i*.046,.044,lipik(6 if i else 7),.036);i or silt(k,-.300,-.130,lipik(4),.056,.014)
    k.cyl(.020,.016,P(-.455,-.010,.008),plast,seg=20,rot=rot);k.box((.012,.040,.014),P(-.455,-.010,.020),plast,(0,al,.5));k.cyl(.013,.012,P(-.350,-.015,.006),teras,seg=16,rot=rot);k.box((.034,.006,.020),P(-.350,-.015,.018),teras,(0,al,0))
    for i in range(3):k.box((.030,.030,.010),P(-.530+i*.05,-.060,.004),plast,(0,al,0))
    # parem pool
    for a,b,m in((.200,.130,rohe),(.500,.130,rohe),(.505,-.100,puna)):nupp(k,a,b,m,.0150)
    nupp(k,.180,.060,puna,.0170,.013);k.cyl(.019,.018,P(.355,.060,.009),plast,seg=18,rot=rot);k.box((.036,.010,.014),P(.355,.060,.022),plast,(0,al,.4))
    silt(k,.505,-.134,kiri(256,378,508,422),.092,.018);silt(k,.355,.095,kiri(4,378,252,422),.084,.015);silt(k,.500,.100,lipik(6),.040)
    for i in range(4):k.cyl(.005,.005,P(.205+i*.030,-.012,.002),teras,seg=8,rot=rot)
    k.tube(P(.275,-.060,.004),P(.325,-.045,.030),.0045,plast,8)
    # vänt: vasest käepide ümaral alusel, võtmekimp
    messing=mat('Messing',(.50,.33,.13),.35,.7);k.cyl(.024,.010,P(.180,-.050,.005),messing,seg=22,rot=rot);k.box((.020,.075,.012),P(.160,-.046,.020),messing,(0,al,.2));k.box((.045,.028,.004),P(.405,-.100,.014),messing,(0,al,.3));k.cyl(.016,.012,P(.355,-.115,.006),teras,seg=16,rot=rot)
    # ---- mõõdikud
    r=.070;a0,b0=-.020,.045;N=32;k.cyl(r+.008,.014,P(a0,b0,.003),plast,seg=N,rot=rot);g=lambda t:P(a0+r*math.cos(t),b0+r*math.sin(t),.0112);w=lambda t:(.25+.243*math.cos(t),.5+.486*math.sin(t))
    for i in range(N):t0,t1=2*PI*i/N,2*PI*(i+1)/N;k.face([P(a0,b0,.0112),g(t0),g(t1)],moot,[(.25,.5),w(t0),w(t1)])
    def osuti(name,at,build_):
        q=MB();build_(q);o=obj(q,name,at,parent=root);o.rotation_euler=(0,al,0);return o
    valge_=V('valge',(.85,.85,.80),.5)
    osuti('Osuti_kiirus',P(a0,b0,.0128),lambda q:(q.box((r*.84,.0036,.0016),(-r*.36,0,0),valge_),q.cyl(r*.10,.004,(0,0,0),must,seg=14)))
    for name,a,u in(('Osuti_pinge',-.165,.5),('Osuti_vool',.095,.75)):
        w2,h2=.042,.092;b=.030
        for q0,q1 in(((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1)),((-1,1),(-1,-1))):k.box((.008+(2*h2+.016 if q0[0]==q1[0] else 0),.008+(2*w2+.016 if q0[1]==q1[1] else 0),.024),P(a+(q0[0]+q1[0])/2*(w2+.006),b+(q0[1]+q1[1])/2*(h2+.006),.010),plast,(0,al,0))
        k.quad([P(a-w2,b-h2,.004),P(a+w2,b-h2,.004),P(a+w2,b+h2,.004),P(a-w2,b+h2,.004)],moot,[(u+.012,.01),(u+.238,.01),(u+.238,.99),(u+.012,.99)])
        # null skaala alumises otsas; mäng lükkab osutit mööda skaalat üles (0,74 mõõdiku kõrgusest)
        osuti(name,P(a,b-h2+2*h2*(82/512),.0075),lambda q:q.box((.0026,.056,.0016),(0,.006,0),must))
    nupp(k,-.020,-.075,puna,.0085)
    # märgutuled, mida mäng süütab
    for a,nm in((.300,'avatud'),(.375,'libe'),(.440,'pidur')):nupp(k,a,.130,lamp[nm],.0150)
    # käsipuud pulti alumisel serval: punane vasakul, puna-kollane paremal
    for a,b,m in((-.56,-.25,puna),(.12,.33,puna),(.33,.54,oranz)):k.tube(P(a,-.158,.040),P(b,-.158,.040),.0165,m,12)
    for a in(-.545,-.265,.135,.525):k.tube(P(a,-.158,.0),P(a,-.158,.040),.010,plast,8)
    obj(k,'Klahvistik',parent=root)
    # ---- nupud, mida saab mängus vajutada
    for nm,a,m,i in(('uks',.500,lamp['uks'],0),('koja',.448,lamp['koja'],1),('signaal',.292,plast,2),('sarv',.238,lamp['sarv'],3)):
        q=MB();nupp(q,a,.060,m,.0175,.014);silt(q,a,.031,lipik(i),.050,.014);obj(q,'Vajuta_'+nm,parent=root)
    q=MB();b=P(-.300,-.100,0);q.cyl(.016,.014,b+n*.007,plast,seg=16,rot=rot);q.cyl(.018,.004,b+n*.013,lamp['mikrofon'],seg=16,rot=rot);pts=[b+n*.014,b+Vector((.02,-.01,.07)),b+Vector((.06,-.05,.115)),b+Vector((.11,-.09,.125))]
    for u,v in zip(pts,pts[1:]):q.tube(u,v,.005,plast,8)
    q.ball(.016,pts[-1]+Vector((.008,-.004,.0)),must,(1.3,1,1),14,8);obj(q,'Vajuta_mikrofon',parent=root)
    # ---- pedaalid, iste, kang
    s=MB()
    for y,w,m in((Y0-.20,.13,plast),(Y0+.02,.085,teras),(Y0+.20,.085,teras)):s.box((.15,w,.016),(.62,y,FL+.13),m,(0,-.72,0));s.tube((.60,y,FL+.11),(.52,y,FL+.02),.012,plast,6)
    z=1.36;kangas=mat('Juhikangas',(.13,.135,.15),.95);sx=1.42
    s.box((.46,.46,.10),(sx,Y0,z),kangas);s.box((.10,.45,.56),(sx+.25,Y0,z+.32),kangas,(0,.14,0));s.box((.42,.40,.04),(sx,Y0,z-.07),plast);s.cyl(.075,z-FL-.09,(sx,Y0,(z+FL)/2-.05),plast,seg=14);s.box((.38,.36,.03),(sx,Y0,FL+.015),plast)
    # rööpmeseadja kang: punane kõver aasaga raud paremal
    s.tube((1.28,.60,FL+.06),(1.24,.62,1.52),.011,puna,8);R_=[Vector((1.24+.045*math.sin(t)*.4,.62+.045*math.sin(t),1.585+.065*-math.cos(t))) for t in(2*PI*i/14 for i in range(15))];[s.tube(u,v,.011,puna,8) for u,v in zip(R_,R_[1:])]
    obj(s,'Juhiiste',bevel=.018,parent=root)
    # ---- paremal: sõiduplaan klambriga (mäng kirjutab), ventilaator
    s=MB();pl=mat('Soiduplaan',(.92,.91,.86),.8);E=Euler((0,.55,-.30)).to_matrix();B=Vector((.92,.70,1.655));I=lambda x,y,z=0:B+E@Vector((-y,x,z))
    s.face([I(-.125,-.095,-.006),I(.125,-.095,-.006),I(.125,.105,-.006),I(-.125,.105,-.006)],must,Z);s.face([I(-.125,-.095,-.006),I(-.125,.105,-.006),I(.125,.105,-.006),I(.125,-.095,-.006)],must,Z);s.quad([I(-.115,-.088),I(.115,-.088),I(.115,.088),I(-.115,.088)],pl);s.box((.02,.09,.012),I(0,.095,.004),teras,(0,.55,-.30))
    F0=Vector((.42,.62,1.93));s.cyl(.055,.02,(.46,.62,1.61),plast,seg=18);s.tube((.46,.62,1.61),F0+Vector((-.03,0,0)),.009,plast,8);s.cyl(.026,.07,F0+Vector((-.045,0,0)),plast,'X',14)
    for i in range(10):t=2*PI*i/10;s.tube(F0+Vector((.012,0,0)),F0+Vector((.012,.105*math.cos(t),.105*math.sin(t))),.0016,teras,4)
    for x,rr in((.012,.105),(-.02,.112)):[s.tube(F0+Vector((x,rr*math.cos(2*PI*i/20),rr*math.sin(2*PI*i/20))),F0+Vector((x,rr*math.cos(2*PI*(i+1)/20),rr*math.sin(2*PI*(i+1)/20))),.0028,teras,5) for i in range(20)]
    # päikesesirm, peegel, kardin akna kohal, sildikast
    x=nina(0,2.75)[0];s.box((.10,1.36,.25),(x+.24,0,2.87),must);S0=nina(0,2.60)[0]+.17
    s.quad([(S0,-.62,2.56),(S0,.06,2.56),(S0+.02,.06,2.74),(S0+.02,-.62,2.74)][::-1],mat('Paike',(.05,.10,.075),.6,alpha=.72));s.tube((S0,-.63,2.56),(S0,.07,2.56),.006,teras,6)
    K0=Vector((.56,.24,2.37));s.tube(K0+Vector((-.01,0,.05)),K0+Vector((-.05,0,.56)),.008,plast,8);nn=20;E2=Euler((0,.20,.42)).to_matrix();J=lambda x,a,b:K0+E2@Vector((x,a,b));ring=lambda x,f:[J(x,.165*f*math.copysign(abs(math.cos(t))**.75,math.cos(t)),.068*f*math.copysign(abs(math.sin(t))**.75,math.sin(t))) for t in(2*PI*i/nn+.01 for i in range(nn))]
    A,B2,C2=ring(.012,1),ring(-.006,1),ring(-.028,.6)
    for u,v in((A,B2),(B2,C2)):[s.face([u[(i+1)%nn],v[(i+1)%nn],v[i],u[i]],plast,Z,True) for i in range(nn)]
    s.face(A,plast,[(0,0)]*nn);s.face(C2[::-1],plast,[(0,0)]*nn)
    e=MB();e.quad([J(.0130,-.140,-.050),J(.0130,.140,-.050),J(.0130,.140,.050),J(.0130,-.140,.050)],mat('Ekraan_salongipeegel',(.02,.02,.03),.3));obj(e,'Ekr_salongipeegel',parent=root)
    kard=mat('Kardin',(.07,.05,.16),.95)
    for i in range(12):s.box((.020,.050,.90),(1.90,-1.0+i*.043,2.30),kard,(0,0,.5 if i%2 else -.5))
    obj(s,'Kabiinivarustus',parent=root);obj(c,'Kabiin',parent=root)
    q=MB()
    for i in range(4):
        t=2*PI*i/4;f=[(-.006,.014*math.cos(t),.014*math.sin(t)),(-.018,.085*math.cos(t-.38),.085*math.sin(t-.38)),(-.010,.094*math.cos(t),.094*math.sin(t)),(.004,.085*math.cos(t+.38),.085*math.sin(t+.38))];q.face(f,sini,Z,True);q.face(f[::-1],sini,Z,True)
    q.cyl(.018,.02,(0,0,0),sini,'X',12);obj(q,'Tiivik',F0,parent=root)
