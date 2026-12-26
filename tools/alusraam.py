# Mis on vana bussi ja trolli põhja all: sillad, vedrud, amortisaatorid, pudelid, kardaan, mootor, summuti.
# Ikaruse (ikarus.py) ja Škoda 9Tr-i (troll9.py) ühised osad; teljed nagu seal: X taha, +Y paremale, Z üles.
# Teada (tehase andmed): Ikarusel lamav Rába-MAN esiosa põranda all, käigukast, vedav Rába sild rummureduktoritega ja õhkvedrud;
# 9Tr-il üks veomootor ja lehtvedrud. Ülejäänu (pudelite, paakide ja torude koht) on tavapärane, mitte mõõdetud.
import math
from vork import Vector,PI
def ained(mat):return dict(pohi=mat('Pohi',(.026,.026,.028),.9),raud=mat('Raud',(.062,.053,.046),.8,.1),tolm=mat('Tolmune',(.125,.112,.094),.85),rooste=mat('Rooste',(.150,.062,.038),.85),kumm=mat('Kumm',(.014,.014,.015),.9))
Z=[(0,0)]*4
def treitud(d,O,A,prof,m,seg=14):
    # Pöördkeha ümber telje A läbi punkti O: prof on (raadius, kaugus mööda telge)
    O=Vector(O);A=Vector(A).normalized();U=A.orthogonal().normalized();V=A.cross(U);R=[[O+A*h+U*(r*math.cos(2*PI*i/seg))+V*(r*math.sin(2*PI*i/seg)) for i in range(seg)] for r,h in prof]
    for a,b in zip(R,R[1:]):
        for i in range(seg):j=(i+1)%seg;d.face([a[i],a[j],b[j],b[i]],m,Z,True)
def tala(d,P,w,h,m):
    # Kandiline tala mööda murdjoont P; w laius, h kõrgus
    P=[Vector(p) for p in P];Q=[]
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();s=t.cross(Vector((0,0,1)));s=s.normalized() if s.length>1e-3 else Vector((0,1,0));u=s.cross(t);Q.append([p-s*w/2-u*h/2,p+s*w/2-u*h/2,p+s*w/2+u*h/2,p-s*w/2+u*h/2])
    for a,b in zip(Q,Q[1:]):
        for i in range(4):j=(i+1)%4;d.face([a[i],b[i],b[j],a[j]],m,Z)
    d.face(Q[0],m,Z);d.face(Q[-1][::-1],m,Z)
def voolik(d,P,r,m,seg=6):
    for a,b in zip(P,P[1:]):d.tube(a,b,r,m,seg)
def lopats(d,M,x,y,z0,z1,r=.125):
    # Õhkvedru: kaks kummivolti taldrikute vahel
    h=z1-z0;treitud(d,(x,y,z0),(0,0,1),[(.001,0),(r*.86,0),(r*.86,.02),(r*.78,.03),(r,h*.27),(r*.80,h*.5),(r,h*.73),(r*.78,h-.03),(r*.9,h-.02),(r*.9,h)],M['kumm'],14)
    treitud(d,(x,y,z0),(0,0,1),[(r*.84,h*.47),(r*.86,h*.5),(r*.84,h*.53)],M['tolm'],14)
def amort(d,M,a,b,r=.030):
    a,b=Vector(a),Vector(b);c=a+(b-a)*.55;d.tube(a,c,r*1.25,M['raud'],9);d.tube(c-(b-a)*.04,b,r,M['tolm'],9)
    for p in(a,b):d.cyl(r*1.1,.07,p,M['kumm'],'Y',8)
def trummel(d,M,x,y,z,r=.205,w=.15):
    # Piduritrummel, mille servad paistavad velje tagant, ja selle ees pidurikamber
    s=1 if y>0 else -1;treitud(d,(x,y,z),(0,s,0),[(.001,-w/2),(r*.90,-w/2),(r,-w/2+.02),(r,w/2),(.001,w/2)],M['raud'],20)
    treitud(d,(x+.20,y-s*.20,z+.10),(0,s,0),[(.001,-.07),(.075,-.06),(.082,0),(.075,.05),(.02,.07),(.02,.12)],M['tolm'],12);d.box((.04,.03,.20),(x+.18,y-s*.08,z+.04),M['raud'])
def pudel(d,M,c,r,L,ax='X',m=None):
    A={'X':(1,0,0),'Y':(0,1,0)}[ax];treitud(d,c,A,[(.001,-L/2),(r*.6,-L/2+.012),(r,-L/2+.05),(r,L/2-.05),(r*.6,L/2-.012),(.001,L/2)],m or M['pohi'],14)
    for t in(-.27,.27):treitud(d,Vector(c)+Vector(A)*t*L,A,[(r+.004,-.014),(r+.006,0),(r+.004,.014)],M['tolm'],14)
def kardaan(d,M,a,b,r=.052):
    # Kardaanvõll kahe ristliigendiga
    a,b=Vector(a),Vector(b);t=(b-a).normalized();d.tube(a+t*.10,b-t*.10,r,M['tolm'],12)
    for p,s in((a,1),(b,-1)):
        treitud(d,p,t*s,[(.001,-.03),(.085,-.03),(.085,0),(.05,.01),(.05,.08),(.062,.10),(.062,.13)],M['raud'],12);d.box((.05,.15,.05),p+t*s*.05,M['tolm']);d.box((.05,.05,.15),p+t*s*.05,M['tolm'])
def esisild(d,M,x,R,tr,vedru):
    # Sepistatud tala, mis on keskelt madalam, käänmikud ja roolivarras; pööratud ratas mahub ette ja taha
    z=R;tala(d,[(x,-tr+.12,z+.02),(x,-tr+.30,z+.02),(x,-.46,z-.10),(x,.46,z-.10),(x,tr-.30,z+.02),(x,tr-.12,z+.02)],.085,.115,M['raud']);tala(d,[(x+.19,-tr+.26,z-.03),(x+.19,tr-.26,z-.03)],.035,.035,M['tolm'])
    for q in(-1,1):
        trummel(d,M,x,q*(tr-.12),z);d.cyl(.040,.26,(x,q*(tr-.24),z),M['tolm'],seg=10);tala(d,[(x,q*(tr-.24),z-.05),(x+.19,q*(tr-.28),z-.03)],.04,.05,M['raud'])
        if vedru:
            lopats(d,M,x,q*.50,z-.02,z+.28);tala(d,[(x,q*.46,z-.08),(x+.55,q*.44,z+.02),(x+.80,q*.44,z+.16)],.06,.07,M['raud']);amort(d,M,(x-.16,q*.56,z-.04),(x-.24,q*.54,z+.32))
    if vedru:tala(d,[(x-.55,-.40,z+.10),(x-.55,.40,z+.10)],.04,.04,M['tolm'])
def veosild(d,M,x,R,tr,n,vedru,inner):
    # Vedav sild: keskel peaülekanne, torud rummudeni; vedru: kandetaladel neli lõõtsa. inner = sisemise ratta sisekülg
    z=R;treitud(d,(x,0,z),(1,0,0),[(.001,-.30),(.06,-.30),(.075,-.24),(.13,-.20),(.215,-.06),(.225,.03),(.19,.12),(.10,.17),(.001,.18)],M['raud'],18)
    for k in range(8):t=2*PI*k/8;d.cyl(.014,.02,(x-.075,.20*math.cos(t),z+.20*math.sin(t)),M['tolm'],'X',6)
    for q in(-1,1):
        treitud(d,(x,0,z),(0,q,0),[(.19,.06),(.135,.20),(.095,.30),(.090,inner+.10),(.13,inner+.12),(.13,inner+.2)],M['raud'],14);trummel(d,M,x,q*(inner+.10),z,.20,.13)
        if vedru:
            tala(d,[(x-.62,q*(inner-.13),z-.10),(x-.30,q*(inner-.13),z-.12),(x+.30,q*(inner-.13),z-.12),(x+.62,q*(inner-.13),z-.10)],.085,.095,M['raud'])
            for s in(-1,1):lopats(d,M,x+s*.47,q*(inner-.13),z-.05,z+.27);amort(d,M,(x+s*.66,q*(inner-.17),z-.08),(x+s*.72,q*(inner-.22),z+.30))
            tala(d,[(x-1.05,q*.30,z+.16),(x-.10,q*.26,z+.06)],.05,.06,M['tolm'])
def lehtvedru(d,M,x,y,z,L,n):
    # Lehtvedru: n lehte, mis lähevad alla järjest lühemaks, klambrid ja kõrvad
    for k in range(n):
        l=L*(1-.80*k/n)/2;f=lambda t,k=k:z-.014*k+.10*(t/(L/2))**2;P=[(x+t,y,f(t)) for t in(-l,-l*.6,-l*.2,l*.2,l*.6,l)];tala(d,P,.075,.0125,M['raud'] if k%2 else M['tolm'])
    for s in(-1,1):
        d.cyl(.035,.10,(x+s*L/2,y,z+.10),M['raud'],'Y',10);tala(d,[(x+s*L/2,y,z+.10),(x+s*(L/2+(.05 if s>0 else 0)),y,z+.22)],.07,.09,M['raud']);d.box((.05,.10,.11),(x+s*L*.27,y,z-.01),M['tolm'])
        tala(d,[(x+s*.07,y-.045,z-.12),(x+s*.07,y-.045,z+.06)],.02,.02,M['tolm']);tala(d,[(x+s*.07,y+.045,z-.12),(x+s*.07,y+.045,z+.06)],.02,.02,M['tolm'])
def raam(d,M,xa,xb,y,z,samm,skip=(),lai=1.12):
    # Kaks pikitala ja põiktalad; skip: vahemikud, kus põiktala ei ole (sillad)
    for q in(-1,1):d.box((xb-xa,.075,.12),((xa+xb)/2,q*y,z),M['pohi'])
    x=xa+.05
    while x<xb:
        if not any(a<x<b for a,b in skip):d.box((.06,2*lai,.075),(x,0,z+.01),M['pohi'])
        x+=samm
def konks(d,M,x,z,s):
    # Veokonks või -aas auto otsas; s = suund väljapoole
    d.box((.34,.16,.10),(x-s*.17,0,z),M['raud']);d.box((.10,.022,.13),(x+s*.05,-.055,z),M['raud']);d.box((.10,.022,.13),(x+s*.05,.055,z),M['raud']);d.cyl(.016,.17,(x+s*.06,0,z+.01),M['tolm'],seg=8);d.ball(.022,(x+s*.06,0,z+.10),M['tolm'],(1,1,1),8,6)
def diisel(d,M,x0,x1,y,z):
    # Lamav rida-kuus: karter, küljele keeratud kuus silindripead, klapikaaned, kollektor, karteripõhi ribidega, hooratas ja käigukast
    L=x1-x0;c=(x0+x1)/2;d.box((L,.46,.30),(c,y+.10,z),M['raud']);d.box((L*.94,.30,.10),(c,y+.12,z-.19),M['pohi'])
    for k in range(9):d.box((.018,.31,.03),(x0+.08+k*(L-.16)/8,y+.12,z-.245),M['raud'])
    for k in range(6):
        t=x0+.13+k*(L-.26)/5;d.box((L/6-.03,.20,.25),(t,y-.22,z+.01),M['tolm']);d.box((L/6-.06,.07,.20),(t,y-.345,z+.01),M['pohi']);d.cyl(.012,.03,(t,y-.39,z+.01),M['tolm'],'Y',6);d.tube((t,y-.24,z-.10),(t+.03,y-.27,z-.20),.026,M['rooste'],8);d.tube((t-.05,y+.05,z-.15),(t-.05,y-.18,z-.135),.010,M['tolm'],5)
    d.tube((x0+.05,y-.28,z-.205),(x1+.02,y-.28,z-.205),.044,M['rooste'],10);treitud(d,(x0,y+.10,z),(-1,0,0),[(.16,0),(.16,.03),(.11,.035),(.11,.08),(.13,.085),(.13,.11),(.001,.11)],M['tolm'],16)
    d.cyl(.075,.24,(x0+.25,y+.38,z-.04),M['tolm'],'X',12);d.cyl(.055,.20,(x0+.62,y+.38,z-.06),M['raud'],'Z',12)
    treitud(d,(x1,y+.10,z+.02),(1,0,0),[(.001,-.02),(.235,-.02),(.24,.05),(.225,.14),(.15,.24),(.15,.27),(.165,.28),(.165,.62),(.14,.64),(.08,.68),(.08,.74),(.001,.74)],M['raud'],18);d.box((.30,.32,.13),(x1+.45,y+.10,z-.11),M['tolm'])
    for k in range(4):d.box((.012,.345,.29),(x1+.32+k*.085,y+.10,z+.01),M['raud'])
def summuti(d,M,c,r,L):treitud(d,c,(1,0,0),[(.045,-L/2-.06),(.045,-L/2),(r*.9,-L/2+.01),(r,-L/2+.03),(r,L/2-.03),(r*.9,L/2-.01),(.045,L/2),(.045,L/2+.06)],M['rooste'],16)
def veomootor(d,M,x0,x1,y,z,r=.235):
    # Alalisvoolumootor: ribidega ümar kere, otsakilbid, kollektoriluugid, ventilaatori sõrestik, jämedad kaablid
    L=x1-x0;treitud(d,(x0,y,z),(1,0,0),[(.001,0),(.07,0),(.09,.02),(r*.86,.035),(r,.06),(r,L-.06),(r*.86,L-.035),(.09,L-.02),(.06,L),(.06,L+.06)],M['raud'],22)
    for t in(.10,.32,.5,.68,.90):treitud(d,(x0+L*t,y,z),(1,0,0),[(r,-.012),(r+.010,-.008),(r+.010,.008),(r,.012)],M['tolm'],22)
    for k in range(4):a=PI*(.25+k*.5);d.box((L*.16,.16,.02),(x0+L*.21,y+math.cos(a)*(r+.004),z+math.sin(a)*(r+.004)),M['pohi'],(a-PI/2,0,0))
    for q in(-1,1):d.box((L*.5,.05,.05),(x0+L*.5,y+q*(r+.01),z+.06),M['raud']);tala(d,[(x0+L*.5,y+q*(r+.02),z+.06),(x0+L*.5,y+q*(r+.06),z+.24)],.12,.05,M['pohi'])
    for q in(-.10,-.04,.04,.10):voolik(d,[(x0+.12,y+q,z+r-.02),(x0-.02,y+q*1.6,z+r+.04),(x0-.22,y+q*2,z+r+.07),(x0-.55,y+q*2.2,z+r+.10)],.018,M['kumm'],6)
def kast(d,M,c,s,uks=1,m=None):
    # Aparaadikast: kere, kaas servaga ja lukud; uks = pool, kus kaas on
    x,y,z=c;l,w,h=s;d.box(s,c,m or M['pohi']);d.box((l-.05,.012,h-.05),(x,y+uks*(w/2+.006),z),M['raud'])
    for q in(-1,1):d.box((.03,.02,.05),(x+q*l*.3,y+uks*(w/2+.014),z-h/2+.06),M['tolm']);d.box((.05,w,.02),(x+q*l*.42,y,z+h/2+.01),M['raud'])
def madal(d,M,XA,XB,AX,R,RR,HW,tr,inner):
    # Madala põrandaga trolli põhi: põhjaplaat 28 cm kõrgusel, pikitalad, ribid ja luugid; sillad käivad põranda alt läbi.
    # tr = esiratta kaugus keskjoonest, inner = tagumise sisemise ratta sisekülg. Osade täpne koht ei ole teada.
    po,ra,to=M['pohi'],M['raud'],M['tolm'];c=(XA+XB)/2;d.box((XB-XA,1.16,.03),(c,0,.292),po)
    for q in(-1,1):
        e=[XA]+[v for a in AX for v in(a-RR,a+RR)]+[XB]
        for u,v in zip(e[::2],e[1::2]):
            d.box((v-u,HW-.60,.03),((u+v)/2,q*(HW+.56)/2,.292),po);d.box((v-u,.05,.05),((u+v)/2,q*(HW-.07),.262),ra)
            for x in(u+.012,v-.012):d.box((.02,HW-.60,.12),(x,q*(HW+.56)/2,.345),po)
        d.box((XB-XA,.07,.035),(c,q*.47,.262),ra)
        for a in AX:d.box((.012,.36,.26),(a+RR+.03,q*(HW-.21),.27),M['kumm']);d.box((.03,.38,.03),(a+RR+.02,q*(HW-.21),.385),ra)
    x=XA+.30
    while x<XB-.1:
        if all(abs(x-a)>.30 for a in AX):d.box((.05,2*HW-.14,.03),(x,0,.264),ra)
        m=x+.35
        if m<XB-.4 and all(abs(m-a)>.50 for a in AX):
            d.box((.52,.74,.012),(m,0,.273),to)
            for i in(-.22,.22):
                for j in(-.33,.33):d.cyl(.011,.012,(m+i,j,.265),ra,seg=6)
        x+=.70
    for y in(.55,.59):voolik(d,[(XA+.2,y,.268),(XB-.3,y,.268)],.013,to,5)
    x=AX[0];tala(d,[(x,-tr+.12,R-.02),(x,-tr+.27,.26),(x,-.52,.205),(x,.52,.205),(x,tr-.27,.26),(x,tr-.12,R-.02)],.115,.085,ra);tala(d,[(x+.21,-tr+.24,.30),(x+.21,-.50,.235),(x+.21,.50,.235),(x+.21,tr-.24,.30)],.035,.035,to)
    for q in(-1,1):trummel(d,M,x,q*(tr-.17),R);lopats(d,M,x-.06,q*.72,.30,.60,.105);amort(d,M,(x-.25,q*.74,.28),(x-.31,q*.70,.62),.026);tala(d,[(x,q*.40,.215),(x-.95,q*.34,.255)],.06,.045,to)
    x=AX[1];tala(d,[(x,-inner+.02,.215),(x,-.40,.195),(x,.40,.195),(x,inner-.02,.215)],.22,.12,ra)
    treitud(d,(x,-.28,.232),(1,0,0),[(.001,-.22),(.05,-.21),(.095,-.15),(.108,-.02),(.10,.10),(.06,.18),(.06,.24),(.001,.24)],ra,16)
    for q in(-1,1):d.box((.25,.075,.40),(x,q*(inner-.075),.345),ra);trummel(d,M,x,q*(inner-.01),R,.19,.10);tala(d,[(x,q*.42,.205),(x-1.0,q*.38,.255)],.07,.05,to)
    kardaan(d,M,(x+.25,-.28,.232),(x+.98,-.28,.232),.036);kast(d,M,(x+1.42,-.28,.215),(.86,.62,.11),-1)
