# Solaris Urbino IV 12 CNG pinnapildid (küljed, nina, saba, salong): python tools/solaris_varvid.py
# Kõik on siin joonistatud; fotod olid ainult eeskujuks. Väljund: troll3d/tekstuurid/solaris
import os,random,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pind import Pind
YLD=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'troll3d','tekstuurid');# PIKK=<kaust>: sama pilt 18 m bussi numbri, numbrimärgi ja tüübiga (tools/margid.py); number ja märk on välja mõeldud
LONG=os.environ.get('PIKK');OUT=LONG or os.path.join(YLD,'solaris');os.makedirs(OUT,exist_ok=True)
F=lambda n,b='arialbd':ImageFont.truetype('C:/Windows/Fonts/'+b+'.ttf',n)
WHITE=(236,238,239);MINT=(46,190,172);DARK=(12,14,17);INK=(52,56,60);NR,PL,TYP=('3918','000 TJB','Urbino 18 CNG') if LONG else ('3324','324 TAK','Urbino 12 CNG')
def logo(d,x,y,h,m=1):
    # „tlt" jämedate joontega: kaks t-tähte, l nende vahel, täpp üleval paremal ja nurk all vasakul. x,y = kirja vasak alumine nurk
    w=h*.17;cw=h*.34
    def t(a):
        d.polygon([(a,y-h*.86),(a+w,y-h*.92),(a+w,y),(a,y)],fill=INK);d.rectangle([a-w*.62,y-h*.62,a+w*1.9,y-h*.47],fill=INK)
        d.polygon([(a,y-h*.2),(a+w,y-h*.2),(a+w*1.35,y-h*.13),(a+w*2.0,y-h*.13),(a+w*2.0,y+h*.015),(a+w*.9,y+h*.015),(a+w*.3,y-h*.03),(a,y-h*.12)],fill=INK)
    t(x);d.polygon([(x+cw*1.5,y-h*.98),(x+cw*1.5+w,y-h*1.03),(x+cw*1.5+w,y),(x+cw*1.5,y)],fill=INK);t(x+cw*2.45)
    r=h*.15;cx,cy=x+cw*3.75,y-h*1.13;d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=MINT)
    q=h*.40;ax,ay=x-h*.10,y+h*.12;d.polygon([(ax-q*.75,ay+q*.45),(ax+q*.05,ay),(ax+q*.62,ay),(ax+q*.30,ay+q*.98),(ax-q*.02,ay+q*.55)],fill=MINT)
def sticker(d,x,y,r,kind,base,s=1):
    # Ümar silt: keeld (punane rõngas) või lubatud (sinine)
    red=kind.startswith('-');d.ellipse([x-r,y-r,x+r,y+r],fill=(240,242,244) if red else (32,74,160));W=(20,22,24) if red else (245,247,250);u=r/10
    L=lambda p,w=2.2:d.line([(x+a*u,y+b*u) for a,b in p],fill=W,width=max(1,round(w*u)),joint='curve');E=lambda a,b,q,f=False:d.ellipse([x+(a-q)*u,y+(b-q)*u,x+(a+q)*u,y+(b+q)*u],fill=W if f else None,outline=W,width=max(1,round(1.6*u)))
    k=kind.strip('-')
    if k=='ratas':E(-3.6,2,2.8);E(3.6,2,2.8);L([(-3.6,2),(-1,-3),(2.6,-3),(3.6,2)],1.4)
    elif k=='suits':L([(-6,2),(5,2)],2.4);L([(4,-1),(5,-4)],1.2)
    elif k=='jook':L([(-3,-5),(-2,5),(2,5),(3,-5)],1.6);L([(-3,-1),(3,-1)],1.6)
    elif k=='vanker':d.pieslice([x-5*u,y-6*u,x+5*u,y+4*u],0,250,fill=W);E(-3,5.6,1.4);E(3,5.6,1.4);L([(5,-2),(7,-5)],1.4)
    elif k=='koer':L([(-5,5),(-4,0),(3,-1),(4,5)],2.4);E(5,-4,2.2,True);L([(-5,0),(-7,-4)],1.4)
    elif k=='inimene':E(0,-5.4,1.8,True);L([(0,-3),(0,2)],4);L([(-1.4,2),(-1.6,7)],1.8);L([(1.4,2),(1.6,7)],1.8)
    elif k=='tool':E(-1,2.4,4);L([(-1,-6),(-1,0),(4,0),(6,5)],1.8);E(-1,-6.4,1.2,True)
    if red:d.ellipse([x-r,y-r,x+r,y+r],outline=(206,30,38),width=max(2,round(r*.2)));d.line([(x-r*.66,y-r*.66),(x+r*.66,y+r*.66)],fill=(206,30,38),width=max(2,round(r*.17)))
AX=(2.70,8.60);DOORS=[(.60,1.84),(4.82,6.13),(9.68,10.94)]
def side(name,right):
    p=Pind(12,3.4,340,WHITE,right);d=p.dc;X,Z=p.X,p.Z;K=p.K
    poly=lambda pts,c:d.polygon([(X(x),Z(z)) for x,z in pts],fill=c)
    # mündirohelised kaldpinnad; ülemine valge riba jääb kõikjale alles
    if right:
        poly([(1.80,.2),(1.80,1.0),(1.98,1.0),(2.45,1.12),(2.45,.2)],MINT);poly([(3.1,1.02),(3.34,1.02),(3.95,.2),(3.1,.2)],MINT)
        poly([(6.1,.2),(6.1,1.0),(7.36,1.0),(7.97,.2)],MINT);poly([(9.10,1.0),(9.7,1.0),(9.7,.36)],MINT);poly([(10.9,.2),(10.9,1.0),(12,1.0),(12,.2)],MINT)
    else:
        poly([(0,.2),(0,1.10),(1.62,1.10),(1.90,1.04),(1.36,.2)],MINT);poly([(4.50,.2),(5.05,1.0),(7.12,1.0),(6.57,.2)],MINT);poly([(9.70,.2),(10.24,1.0),(12,1.0),(12,.2)],MINT)
    # must aknavöö, mis läheb nina juures madalamale
    poly([(0,1.10),(0,2.585),(12,2.585),(12,1.10)],DARK);poly([(0,2.58),(0,2.86),(.62,2.86),(.80,2.60),(.80,2.58)],DARK)
    if right:poly([(0,.2),(0,1.2),(1.0,1.2),(1.0,.2)],DARK)
    if not right:poly([(1.18,1.12),(1.62,1.06),(1.98,.99),(1.98,1.12)],DARK)
    # rattakoobas: valge kapuuts, selle sees must nurgeline raam
    for a in AX:
        poly([(a-.80,1.0),(a-.72,1.09),(a-.36,1.195),(a+.30,1.195),(a+.62,1.10),(a+.62,1.0)],WHITE)
        if right and a<3:poly([(1.8,.2),(1.8,.99),(1.98,.99),(a-.40,1.10),(a-.40,.2)],MINT)
        poly([(a-.70,.2),(a-.645,.72),(a-.40,1.075),(a+.28,1.105),(a+.52,.93),(a+.66,.60),(a+.70,.2)],(20,22,25))
        g=[(a-.72,.27),(a-.665,.73),(a-.41,1.095),(a+.29,1.125),(a+.54,.945),(a+.68,.61),(a+.72,.27)];p.seam(g,.006,3.2,.55)
        p.dh.polygon([(X(x),Z(z)) for x,z in [(a-.70,.2),(a-.645,.72),(a-.40,1.075),(a+.28,1.105),(a+.52,.93),(a+.66,.60),(a+.70,.2)]],fill=-9);p.dr.polygon([(X(x),Z(z)) for x,z in [(a-.70,.2),(a-.645,.72),(a-.40,1.075),(a+.28,1.105),(a+.52,.93),(a+.66,.60),(a+.70,.2)]],fill=.75)
    # vöö katuse serval: mündirohelised kaldus tükid ja kolm õhupilu
    i=0;x=.98
    while x<11.7:poly([(x,2.665),(x+.09,2.80),(x+.46,2.80),(x+.37,2.665)] if not right else [(x+.09,2.665),(x,2.80),(x+.37,2.80),(x+.46,2.665)],MINT);x+=.64
    for x in(2.16,8.86):
        for j in range(3):poly([(x+j*.02,2.655+j*.05),(x+.20+j*.02,2.655+j*.05),(x+.22+j*.02,2.683+j*.05),(x+.02+j*.02,2.683+j*.05)],(24,26,28))
    p.seam([(0.6,2.59),(12,2.59)],.007,2.6,.5);p.trim(.62,2.845,11.75,2.86,2)
    for x in(2.05,3.30,8.95):p.seam([(x,2.585),(x+(.22 if x<8 else -.22),2.86)],.005,1.6,.6)
    for x in(3.05,9.35):d.line([(X(x),Z(2.38)),(X(x-.35 if x<5 else x+.35),Z(2.58))],fill=(40,44,50),width=4)
    d.line([(X(.5),Z(2.375)),(X(12),Z(2.375))],fill=(34,37,41),width=3)
    def text(s,x,z,f,c,anchor='la'):
        # x on kirja algus vaataja vasakul
        d.text((X(x),Z(z)),s,font=f,fill=c,anchor=anchor)
    light=(228,232,236)
    if right:
        f,g=F(50,'arialn'),F(39);a='SEE BUSS ON ROHELINE ';text(a,11.35,2.475,F(50),light,'lm');text('nii väljast kui seest, sest sõidab keskkonnasõbraliku gaasiga',11.35-F(50).getlength(a)/K,2.47,F(43,'arial'),light,'lm')
        logo(d,X(4.50),Z(.52),.30*K);text(NR,3.86,.985,F(56),INK,'lm')
    else:
        text('SEE BUSS ON ROHELINE',4.75,2.475,F(50),light,'lm');logo(d,X(3.78),Z(.52),.30*K);text(NR,4.10,.985,F(56),INK,'lm')
    # Solarise ovaal ukse kohal ja „Urbino 12 CNG"
    x,z=(.98,2.50);d.ellipse(p.q(x-.10,z-.045,x+.10,z+.045),outline=(180,186,190),width=4);d.line([(X(x)-22,Z(z)+4),(X(x)-6,Z(z)-6),(X(x)+6,Z(z)+6),(X(x)+22,Z(z)-4)],fill=(200,204,208),width=5)
    if right:
        text(TYP,2.46,1.245,F(30,'arialbi'),(214,218,222),'lm')
        r=.052*K
        for k,n in enumerate(('-ratas','-suits','-jook')):sticker(d,X(4.735),Z(1.70-.125*k),r,n,DARK);sticker(d,X(9.625) if k<3 else 0,Z(1.70-.125*k),r*.8,n,DARK)
        sticker(d,X(4.735),Z(1.325),r,'vanker',DARK);sticker(d,X(6.185),Z(1.325),r*.95,'tool',DARK);sticker(d,X(1.90),Z(1.55),r*.85,'inimene',DARK);sticker(d,X(1.90),Z(1.42),r*.85,'-suits',DARK)
    # luukide vahed: 12 m bussi paneelid
    seams=(3.36,4.00,4.80,6.16,6.98,7.74,9.32,9.66,10.96,11.74) if right else (1.36,1.96,3.36,4.49,5.71,6.95,7.82,9.32,9.84,10.95,11.74)
    for x in seams:
        if any(abs(x-a)<.70 for a in AX):continue
        p.seam([(x,.25),(x,1.10)],.005,2.0,.5)
    p.seam([(.4,1.10),(12,1.10)],.006,2.4,.45);p.trim(.4,.262,12,.300,3.2,(188,192,194),.42)
    if not right:
        q=[(1.95,1.05)]+[(1.95-.55*math.sin(t*.157),1.05-.80*(1-math.cos(t*.157))) for t in range(1,11)];d.line([(X(x),Z(z)) for x,z in q],fill=(18,20,23),width=11,joint='curve')
        p.flap(4.62,.36,5.60,.98,2);p.flap(5.82,.36,6.84,.98,2);p.flap(9.95,.36,10.85,.98,2)
        # mootori õhuvõre: kuus kaldus pilu mustas nurgas
        for j in range(6):
            z=2.18-j*.155;b=[(10.42,z),(10.56,z+.055),(11.52,z+.055),(11.52,z-.045),(10.50,z-.045)];poly(b,(30,33,36));p.dh.polygon([(X(x),Z(y)) for x,y in b],fill=-7);p.dr.polygon([(X(x),Z(y)) for x,y in b],fill=.8)
            for k in range(46):
                x=10.55+k*.021;d.line([(X(x),Z(z-.04)),(X(x+.012),Z(z+.05))],fill=(8,9,10),width=2)
        p.seam([(10.08,1.12),(10.08,2.36),(11.70,2.36)],.005,2)
    else:
        p.flap(6.28,.36,7.22,.98,2);p.lock(4.70,.94,.020);p.flap(11.02,.36,11.66,.98,1)
        x,z=6.23,.92;b=p.q(x-.055,z-.06,x+.055,z+.06);d.rounded_rectangle(b,9,fill=(24,26,28));d.ellipse([b[0]+8,b[1]+6,b[2]-8,b[3]-10],fill=(60,52,52))
    p.save(os.path.join(OUT,name),(4096,1160),.22,.45)
side('skulg_p',True);side('skulg_v',False)

def joon(y):return 1.00-.115*y/1.2      # klaasialune kaldjoon: ukse pool madalamal
def front():
    # vaade eest: pildi vasak serv on bussi parem külg (uksed)
    p=Pind(2.55,3.0,400,DARK,False,9);d=p.dc;X=lambda y:p.X(1.275-y);Z=p.Z
    poly=lambda pts,c,D=None:(D or d).polygon([(X(y),Z(z)) for y,z in pts],fill=c)
    poly([(1.2,.2),(1.2,joon(1.2)),(-1.2,joon(-1.2)),(-1.2,.2)],MINT)
    for s in(1,-1):
        P=lambda pts:[(s*y,z) for y,z in pts]
        lamp=P([(1.22,.835),(.72,.815),(.70,.79),(.52,.34),(.52,.2),(.64,.2),(.79,.625),(1.22,.655)]);poly(lamp,(15,17,19));poly(lamp,-7,p.dh);poly(lamp,.25,p.dr)
        udu=P([(1.12,.585),(.82,.555),(.755,.415),(1.05,.415),(1.12,.46)]);poly(udu,(17,19,21));poly(udu,-9,p.dh);poly(udu,.4,p.dr)
        g=P([(1.22,.845),(.71,.825),(.50,.34),(.50,.27)]);p.seam([(1.275-y,z) for y,z in g],.006,2.4,.5)
        for j in range(4):poly(P([(.685-j*.036,.70-j*.09),(.755-j*.036,.70-j*.09),(.745-j*.036,.675-j*.09),(.675-j*.036,.675-j*.09)]),(44,48,52))
    p.seam([(1.275-.60,.565),(1.275+.60,.565)],.006,2.4,.5);p.seam([(1.275-1.18,joon(1.18)),(1.275+1.18,joon(-1.18))],.010,3,.4)
    # hooldusluuk ukse pool
    p.seam([(1.275-y,z) for y,z in((.67,.90),(.38,.925),(.32,.83),(.38,.735),(.60,.73),(.67,.79),(.67,.90))],.004,1.8,.62)
    b=[X(.27),Z(.535),X(-.27),Z(.405)];d.rounded_rectangle(b,8,fill=(34,38,40));p.dh.rounded_rectangle(b,8,fill=-5)
    # märk ja kiri
    x,z=X(0),Z(.775);d.ellipse([x-66,z-34,x+66,z+34],fill=(176,182,186));d.ellipse([x-56,z-26,x+56,z+26],fill=(30,150,136));d.line([(x+48,z-9),(x+16,z-20),(x-24,z-16),(x-26,z-3),(x+22,z+4),(x+24,z+16),(x-14,z+21),(x-48,z+9)],fill=(206,210,213),width=11,joint='curve')
    p.dh.ellipse([x-66,z-34,x+66,z+34],fill=2.5)
    x,z=X(.20),Z(.645);d.ellipse([x-19,z-19,x+19,z+19],fill=(24,30,34));d.line([(x-9,z-8),(x+9,z-8)],fill=MINT,width=4);d.line([(x-3,z-7),(x-3,z+12)],fill=MINT,width=4);d.line([(x+3,z-7),(x+3,z+12)],fill=MINT,width=4);d.text((x+28,z),'Tallinna Transport',font=F(31),fill=(24,34,38),anchor='lm')
    # sihtsildi must kast ja esiklaasi ääred
    p.seam([(1.275-1.16,2.445),(1.275+1.16,2.445)],.008,2,.5);d.rectangle([X(1.02),Z(2.765),X(-1.02),Z(2.49)],fill=(5,6,7))
    # kleebised: read üleval, kasutamata nurgas (z 2.86–3.0)
    for k,n in enumerate(('tool','inimene','vanker')):sticker(d,X(1.10-.13*k),Z(2.93),22,n,DARK)
    b=[X(.65),Z(2.985),X(.13),Z(2.875)];d.rectangle(b,fill=(240,242,244),outline=(20,20,22),width=2);d.rectangle([b[0],b[1],b[0]+24,b[3]],fill=(24,60,160));d.text(((b[0]+b[2])/2+12,(b[1]+b[3])/2),PL,font=F(43,'arialbd'),fill=(18,18,20),anchor='mm')
    p.save(os.path.join(OUT,'sesi'),(1020,1200),.12,.35)
front()
def rear():
    p=Pind(2.55,3.0,400,DARK,False,11);d=p.dc;X=lambda y:p.X(1.275+y);Z=p.Z;R=random.Random(5)
    poly=lambda pts,c,D=None:(D or d).polygon([(X(y),Z(z)) for y,z in pts],fill=c)
    kaas=[(-1.17,.80),(-1.17,1.32),(-1.02,1.42),(-.78,1.52),(-.70,1.525),(-.62,1.495),(.62,1.495),(.70,1.525),(.78,1.52),(1.02,1.42),(1.17,1.32),(1.17,.80)];poly(kaas,WHITE)
    p.seam([(1.275+y,z) for y,z in kaas+kaas[:1]],.009,3.2,.4)
    kast=[(-1.17,.2),(-1.17,.605),(-.64,.605),(-.46,.72),(.46,.72),(.64,.605),(1.17,.605),(1.17,.2)];poly(kast,MINT);p.seam([(1.275+y,z) for y,z in kast[1:-1]],.007,3,.45)
    for s in(-1,1):poly([(s*1.12,.50),(s*.80,.50),(s*.72,.44),(s*1.12,.40)],(36,160,146));poly([(s*1.12,.50),(s*.80,.50),(s*.72,.44),(s*1.12,.40)],-5,p.dh);d.rectangle([min(X(s*1.05),X(s*.86)),Z(.468),max(X(s*1.05),X(s*.86)),Z(.445)],fill=(150,20,26))
    b=[X(-.285),Z(.665),X(.285),Z(.525)];d.rounded_rectangle(b,8,fill=(34,150,136));p.dh.rounded_rectangle(b,8,fill=-6)
    d.text((X(-1.0),Z(1.24)),NR,font=F(56),fill=INK,anchor='lm');logo(d,X(.50),Z(1.02),.26*400)
    poly([(-1.2,2.58),(-1.2,3),(1.2,3),(1.2,2.58)],WHITE)
    d.text((X(-.12),Z(1.98)),'Tallinn – roheline pealinn',font=F(47,'arial'),fill=(238,240,242),anchor='mm')
    # lillerida akna all
    C=((226,62,58),(58,120,214),(238,196,44),(240,240,240),(236,120,130))
    for k in range(27):
        y=-1.06+k*.081;z=1.70+R.uniform(0,.15);x0,z0=X(y),Z(z);c=C[(k*3+k//5)%5];d.line([(x0+R.uniform(-4,4),Z(1.555)),(x0,z0)],fill=(40,140,66),width=5);r=R.uniform(10,14);n=R.choice((5,6,8))
        if k%4==3:d.ellipse([x0-r,z0-r,x0+r,z0+r],fill=c);d.ellipse([x0-r*.4,z0-r*.4,x0+r*.4,z0+r*.4],fill=C[(k+1)%5])
        else:
            for q in range(n):t=2*math.pi*q/n;a,b_=x0+math.cos(t)*r*.8,z0+math.sin(t)*r*.8;d.ellipse([a-r*.5,b_-r*.5,a+r*.5,b_+r*.5],fill=c)
            d.ellipse([x0-r*.4,z0-r*.4,x0+r*.4,z0+r*.4],fill=(248,214,84) if c!=(238,196,44) else (240,240,240))
    d.text((X(1.10),Z(1.575)),TYP,font=F(30,'arialbi'),fill=(220,224,228),anchor='rm')
    d.rectangle([X(-.24),Z(2.50),X(.24),Z(2.26)],fill=(30,32,35));p.seam([(1.275-1.17,2.17),(1.275+1.17,2.17)],.004,1.5,.6);p.seam([(1.275-1.17,2.58),(1.275+1.17,2.58)],.008,3,.45)
    # väljalasketoru süvend
    s=[(-.86,2.65),(-.72,2.82),(-.40,2.82),(-.26,2.65)];poly(s,(150,154,156));poly(s,-8,p.dh)
    for y in(-.62,.62):b=[X(y)-6,Z(1.50)-16,X(y)+6,Z(1.50)+8];d.rounded_rectangle(b,3,fill=(60,64,66))
    p.save(os.path.join(OUT,'staga'),(1020,1200),.16,.4)
rear()

# ---- sihtsilt: sama paigutus nagu src/fleet.js destination()
def silt():
    im=Image.new('RGB',(1024,128),(9,10,12));d=ImageDraw.Draw(im);d.text((34,66),'24   KADAKA',font=F(88),fill=(244,246,250),anchor='lm')
    for x in range(0,1024,6):d.line([(x,0),(x,128)],fill=(9,10,12),width=1)
    for y in range(0,128,6):d.line([(0,y),(1024,y)],fill=(9,10,12),width=1)
    im.save(os.path.join(OUT,'silt.png'))
silt()
random.seed(8)
def porand():
    im=Image.new('RGB',(512,512),(86,90,95));p=ImageDraw.Draw(im)
    for _ in range(9000):x,y=random.random()*512,random.random()*512;v=random.choice((66,74,98,112,126));p.point((x,y),fill=(v,v+2,v+5));p.point((x+1,y),fill=(v,v+2,v+5))
    im.filter(ImageFilter.GaussianBlur(.5)).save(os.path.join(OUT,'porand.png'))
porand()
def kangas():
    im=Image.new('RGB',(512,512),(30,36,42));p=ImageDraw.Draw(im)
    for y in range(0,512,16):
        for x in range(0,512,16):
            o=8 if y//16%2 else 0;c=(38,150,138) if (x*7+y*3)%80<16 else (58,68,78) if (x+y)%48<16 else (44,52,60);p.ellipse([x+o+4,y+5,x+o+9,y+10],fill=c)
    for _ in range(5000):x,y=random.random()*512,random.random()*512;v=random.choice((24,34,44));p.line([(x,y),(x+random.random()*8,y)],fill=(v,v+4,v+8))
    im.filter(ImageFilter.GaussianBlur(.6)).save(os.path.join(OUT,'skangas.png'))
kangas()
def juht():
    im=Image.new('RGB',(256,256),(34,36,40));p=ImageDraw.Draw(im)
    for y in range(0,256,8):
        for x in range(0,256,8):v=random.choice((22,26,46,52));p.rectangle([x+(y//8%2)*4,y,x+(y//8%2)*4+4,y+4],fill=(v,v+1,v+4))
    im.filter(ImageFilter.GaussianBlur(.6)).save(os.path.join(OUT,'sjuhikangas.png'))
juht()
def plan():
    im=Image.new('RGB',(420,360),(241,238,226));p=ImageDraw.Draw(im);p.rectangle([0,0,420,52],fill=(20,128,206));p.text((14,7),'24  SÕIDUPLAAN',font=F(32),fill=(255,255,255))
    for i,n in enumerate(('Estonia','Vabaduse väljak','Tõnismägi','Koidu','Tehnika')):
        y=70+i*55;p.text((16,y),n,font=F(27),fill=(24,38,48));p.text((260,y+2),'12:%02d'%(4+i*2),font=F(25,'arial'),fill=(24,38,48));p.line([(12,y+42),(408,y+42)],fill=(190,188,178),width=2)
    im.save(os.path.join(OUT,'soiduplaan.png'))
plan()
def radio():
    im=Image.new('RGB',(528,168),(6,14,20));p=ImageDraw.Draw(im);c=(120,215,255)
    p.text((18,12),'KANAL 3',font=F(40),fill=c);p.text((18,66),'Juhtimiskeskus',font=F(52),fill=(236,246,250));p.text((18,131),'LIIN 24   BUSS '+NR,font=F(28,'arial'),fill=(130,160,175))
    for i in range(6):p.rectangle([410+i*16,150-i*7,420+i*16,152],fill=c if i<5 else (40,60,70))
    im.save(os.path.join(OUT,'raadio.png'))
radio()
def kuusk():
    im=Image.open(os.path.join(YLD,'kuusk.png')).convert('RGB');W,H=im.size;d=ImageDraw.Draw(im);x,y=W*.5,H*(1-(.03+.075*.94));w=W*.075;d.rectangle([x-w,y-H*.024,x+w,y+H*.024],fill=(118,76,44));d.text((x,y),'24',font=F(29,'ariblk'),fill=(250,240,214),anchor='mm');im.save(os.path.join(OUT,'kuusk.png'))
kuusk()
