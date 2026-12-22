# Solaris Urbino IV salong: põrand, seinad, istmed, käsipuud, valideerijad. Kutsutakse failist solaris.py.
# Midagi olulist ei ulatu üle 18 m bussi lõikekohtade x=9.55 ja x=4.66.
import math
from vork import MB,Vector,Euler,Matrix,PI
def build(obj,mat,M,root,G):
    plast,hall,hele,paneel,porand,kangas,koorik,kollane,teras,kklaas,ekr2,valgus,sinine,must=(M[k] for k in('plast','hall','hele','paneel','porand','kangas','koorik','kollane','teras','kklaas','ekr2','valgus','sinine','must'))
    HW,FL,DOORS,AX,LO=(G[k] for k in('HW','FL','DOORS','AX','LOIGE'));lagi=mat('Lagi',(.66,.68,.69),.7);punane=M['punane']
    TORN=(10.12,11.70)   # mootori jahuti torn vasakul taga
    i=MB()
    i.box((9.85,2.48,.02),(6.72,0,FL),porand,uv=1.2);i.box((1.3,1.24,.02),(1.20,.62,FL),porand,uv=1.2);i.box((.55,1.1,.02),(.33,.55,FL),porand,uv=1.2)
    # lagi: keskel lame, külgedel kaldus õhukanalid valgusribadega
    i.box((9.5,1.52,.02),(6.93,0,2.475),lagi)
    for sg in(-1,1):
        prof=[(.76,2.468),(.84,2.452),(.90,2.415),(1.17,2.335),(1.225,2.30),(1.225,2.47)]
        for (y0,z0),(y1,z1) in zip(prof,prof[1:]):
            for a,b in((2.20,LO[1]),(LO[1],LO[0]),(LO[0],11.7)):i.face([(a,sg*y0,z0),(b,sg*y0,z0),(b,sg*y1,z1),(a,sg*y1,z1)][::sg],valgus if y0==.84 else hele,[(0,0)]*4)
        for x in(3.4,5.0,6.6,8.2,9.8):i.box((.006,.40,.004),(x,sg*1.03,2.378),hall,(-sg*.288,0,0))
        # küljepaneelid akna all, soklid ja aknavahepostid
        segs=[(3.34,7.96),(9.24,TORN[0])] if sg<0 else [(1.88,2.06),(3.34,4.80),(6.15,7.96),(9.24,9.66),(10.96,11.65)]
        for a,b in segs:i.box((b-a,.02,.80),((a+b)/2,sg*(HW-.035),.78),paneel);i.box((b-a,.03,.05),((a+b)/2,sg*(HW-.045),1.175),hall);i.box((b-a,.05,.09),((a+b)/2,sg*(HW-.055),.42),hall)
        for a,b in G['POST'][sg]:
            if a<1.9 or a>11.5 or sg<0 and a>9.9:continue
            i.box((min(b-a,.13),.045,1.16),((a+b)/2,sg*(HW-.072),1.77),hele)
        for a in AX:
            h=1.0;i.box((1.30,.02,h-FL),(a,sg*.555,(h+FL)/2),paneel);i.box((1.30,.70,.02),(a,sg*.905,h),hall)
            for q in(-1,1):i.box((.02,.70,h-FL),(a+q*.64,sg*.905,(h+FL)/2),paneel)
    # esiukse taga: kõrge hele sein ja klaasist tuulekaitse
    i.box((.03,.68,1.02),(2.03,.90,.86),hele);i.box((.018,.62,.86),(2.03,.90,1.83),kklaas)
    # mootoritorn vasakul taga ja kõrgem tagapõrand
    a,b=TORN;i.box((b-a,.60,2.0),((a+b)/2,-.915,1.42),paneel);i.box((b-a-.10,.012,.46),((a+b)/2,-.612,1.95),hall)
    for k in range(9):i.box((b-a-.16,.012,.012),((a+b)/2,-.604,1.77+k*.045),plast)
    i.box((.62,1.82,.32),(11.38,.31,.52),paneel);i.box((.62,1.82,.012),(11.38,.31,.686),porand,uv=1.2);i.box((.03,1.82,.03),(11.075,.31,.683),kollane)
    i.box((.05,2.42,1.75),(11.72,0,1.55),paneel);i.box((.03,1.9,.62),(11.69,.05,1.98),must);i.box((.02,.40,.20),(11.67,0,2.36),plast)
    # uste kollased servad, lävede liistud ja ukse kohal mehhanismi karp
    for a,b in DOORS:i.box((b-a,.05,.022),((a+b)/2,HW-.10,FL+.005),kollane);i.box((b-a,.03,.03),((a+b)/2,HW-.02,FL-.012),teras);i.box((b-a+.06,.26,.16),((a+b)/2,HW-.205,2.475),hele)
    # kaldtee luuk keskmise ukse juures
    x=sum(DOORS[1])/2;i.box((1.10,.78,.008),(x,.78,FL+.012),hall);i.box((1.02,.70,.009),(x,.78,FL+.0135),porand,uv=1.2);i.box((.12,.05,.012),(x,.50,FL+.014),plast)
    # käru- ja ratastoolikoht vasakul keskmise ukse vastas: seljatugi, padi, käetugi
    i.box((.10,.50,.95),(6.30,-.98,1.05),koorik);i.box((.03,.42,.80),(6.235,-.98,1.10),kangas,uv=.5);i.box((1.35,.05,.10),(5.45,-1.205,1.02),koorik)
    # aknahaamrid, kaamerad, kõlarid, kliimavõred
    for x,sg in((5.6,-1),(8.7,-1),(7.0,1),(3.8,1)):i.box((.14,.02,.05),(x,sg*1.185,2.30),punane,(-sg*.288,0,0))
    for x in(3.2,7.0,10.4):i.ball(.045,(x,.36,2.462),plast,(1,1,.65),16,8)
    for x in(6.0,8.9):
        i.box((.62,.44,.012),(x,0,2.462),hele)
        for k in range(7):i.box((.54,.022,.008),(x,-.16+k*.053,2.455),hall)
    for x in(3.55,7.75,10.75):i.cyl(.07,.008,(x,-.62,2.462),hall,seg=20)
    obj(i,'Salong',bevel=.004,parent=root)
    # ---- istmed: plastkoorik, riidest padjad, sang seljatoe peal
    s=MB();s2=MB();SEATS=[]
    def seat(x,y,z,f,pod):
        P=lambda dx,dz:(x+f*dx,y,z+dz)
        s.box((.43,.43,.035),P(0,.405),koorik);s.box((.40,.385,.055),P(-.005,.440),kangas,uv=.42)
        s.box((.040,.43,.60),P(.262,.735),koorik,(0,f*.15,0));s.box((.045,.375,.50),P(.226,.735),kangas,(0,f*.15,0),.42);s.box((.036,.33,.09),P(.310,1.055),koorik,(0,f*.15,0))
        for q in(-1,1):s2.tube((x+f*.325,y+q*.165,z+1.08),(x+f*.330,y+q*.120,z+1.165),.0135,plast,8)
        s2.tube((x+f*.330,y-.122,z+1.165),(x+f*.330,y+.122,z+1.165),.0135,plast,8)
        if not pod:s2.box((.32,.06,.035),(x,y,z+.37),hall)
        SEATS.append((x,y,z,f))
    def pair(x,sg,z=FL,f=1,pod=False):
        for y in(1.0,.545):seat(x,sg*y,z,f,pod)
        if not pod:s2.box((.05,.80,.05),(x,sg*.86,z+.345),hall);s2.tube((x,sg*.52,FL),(x,sg*.52,z+.35),.022,hall,10)
    PZ=1.0-.42   # istmed rattakoobaste peal
    for x in(3.62,4.24):pair(x,-1)
    pair(3.98,1);seat(2.72,.96,PZ,1,True);seat(2.80,-.96,PZ,1,True);seat(2.80,-.52,PZ,1,True)
    for sg in(-1,1):
        pair(6.98 if sg<0 else 6.62,sg);pair(7.62 if sg<0 else 7.36,sg)
        pair(8.29,sg,PZ,-1,True);pair(8.93,sg,PZ,1,True)
    pair(9.90,-1)
    for y in(-.36,.09,.54,.99):seat(11.36,y,.692,1,False)
    obj(s,'Istmed',bevel=.011,parent=root);obj(s2,'Istmeraamid',parent=root)
    # ---- käsipuud. Vertikaalne toru pöörab ülal kaares laekanali poole.
    p=MB();teras=mat('Kasipuu',(.60,.62,.64),.30,.25);vekr=mat('Valideerija_ekr',(.10,.55,.42),.3,0,1.2)
    def bent(x,y,z0):
        sg=1 if y>0 else -1;pts=[(y,z0),(y,1.98)]+[(y+sg*.20*(1-math.cos(t*PI/10)),1.98+.20*math.sin(t*PI/10)) for t in range(1,4)]+[(y+sg*.42,2.405)]
        for (ya,za),(yb,zb) in zip(pts,pts[1:]):p.tube((x,ya,za),(x,yb,zb),.0165,teras,12)
        p.cyl(.030,.02,(x,y+sg*.42,2.40),hall,seg=14)
    for x,sg in((3.95,-1),(4.32,1),(6.45,-1),(7.34,-1),(7.08,1),(9.27,-1),(9.27,1)):bent(x,sg*.33,1.45 if x<9 else FL)
    for x,y in((2.03,.56),(3.30,.52),(4.76,.60),(6.20,.60),(4.90,-.42),(9.62,.60),(11.02,.60),(10.10,-.56),(6.36,-.70)):p.tube((x,y,FL),(x,y,2.47),.0165,teras,12);p.cyl(.032,.02,(x,y,FL+.015),hall,seg=14)
    for a,b in((2.05,LO[1]-.02),(LO[1]+.02,LO[0]-.02),(LO[0]+.02,11.0)):
        for y in(-.40,.40):
            p.tube((a,y,2.06),(b,y,2.06),.0155,teras,10);n=max(2,round((b-a)/1.6))
            for k in range(n+1):x=a+.05+(b-a-.1)*k/n;p.tube((x,y,2.06),(x,y,2.47),.011,teras,8)
            for k in range(int((b-a)/.62)):
                x=a+.42+k*.62
                if x>b-.1 or 8.3<x<10.3:continue
                p.box((.022,.006,.12),(x,y,1.990),plast);p.box((.075,.014,.011),(x,y,1.872),hall)
                for q in(-1,1):p.box((.010,.013,.068),(x+q*.030,y,1.904),hall)
    # käepidemed uste kõrval, käru ala käsipuu
    for x,y0 in((2.0,.52),(4.74,.54),(9.60,.54)):p.tube((x,y0+.04,.95),(x,1.20,.95),.0165,teras,10)
    p.tube((4.95,-1.13,.98),(6.16,-1.13,.98),.0165,teras,10)
    for x in(5.0,5.55,6.1):p.tube((x,-1.13,.98),(x,-1.23,.98),.012,teras,8)
    # valideerijad ja stopp-nupud
    for x,y in((2.03,.56),(4.76,.60),(6.20,.60),(9.62,.60),(11.02,.60)):
        p.box((.115,.085,.235),(x,y-.052,1.32),kollane);p.box((.095,.012,.150),(x,y-.099,1.352),plast);p.box((.075,.004,.052),(x,y-.107,1.386),vekr);p.cyl(.022,.006,(x,y-.106,1.318),sinine,'Y',18)
    for x,y in((3.30,.52),(4.90,-.42),(6.20,.60),(9.62,.60),(6.36,-.70),(10.10,-.56),(7.34,-.33),(7.08,.33),(4.32,.33),(3.95,-.33)):
        z=1.62 if abs(y)<.5 else 1.10 if y>.55 else 1.35;p.box((.045,.050,.105),(x,y,z),hall);p.cyl(.016,.056,(x,y,z+.012),punane,'Y',14)
    # teabeekraan ripub juhi taga; pilt on tahapoole
    p.box((.07,.66,.24),(3.05,0,2.335),plast);sc=MB();sc.quad([(3.088,-.30,2.235),(3.088,.30,2.235),(3.088,.30,2.435),(3.088,-.30,2.435)],ekr2);obj(sc,'Ekr_salong',parent=root)
    obj(p,'Postid',parent=root)
    return SEATS
