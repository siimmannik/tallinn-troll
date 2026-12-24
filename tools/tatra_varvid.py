# Tatra KT4SU pinnapildid: python tools/tatra_varvid.py
# Kõik on siin joonistatud; fotod olid ainult eeskujuks. Väljund: troll3d/tekstuurid/tatra
# Värvid nagu Tallinna trammidel 1990.–2010. aastatel: tumesinine, all helesinine lai vööt kahe valge triibu vahel.
import os,random,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pind import Pind
from tatra_kuju import *
YLD=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'troll3d','tekstuurid');OUT=os.path.join(YLD,'tatra');os.makedirs(OUT,exist_ok=True)
F=lambda n,b='arialbd':ImageFont.truetype('C:/Windows/Fonts/'+b+'.ttf',n)
SIN=(4,96,164);HELESIN=(44,150,222);VAL=(236,238,238);NR='52';TMP=os.path.join(OUT,'_t');W,H=4096,2048
kiht={k:Image.new('RGB',(W,H),c) for k,c in(('',SIN),('_n',(128,128,255)),('_r',(255,82,0)))}
Q=480                                   # joonistamise täpsus, px/m
def triibud(p):
    w=p.c.size[0];d=p.dc
    for (a,b),c in((VALGE1,VAL),(HELE,HELESIN),(VALGE2,VAL),((.0,.80),SIN)):d.rectangle([0,p.Z(b),w,p.Z(a)],fill=c)
def tahm(p,xs,seed=2):
    # Porine põll, plekid pöördvankri kohal, triibud akendest alla.
    w,h=p.c.size;a=np.asarray(p.c).astype('f4');n=p.noise(.35,.12);z=(p.H-(np.arange(h)+.5)/p.K)[:,None];m=np.clip((.85-z)/.5,0,1)**1.5*(.30+.12*n)
    x=(np.arange(w)+.5)/p.K;x=p.L-x if p.mirror else x
    for c in xs:m+=np.clip((1.10-z)/.6,0,1)*np.exp(-((x-c)/.9)**2)[None]*.20*(1+.4*n)
    m+=np.clip(p.noise(.04,.9)-1.6,0,1)*.12;m=np.clip(m*.6,0,.3)[...,None];p.c=Image.fromarray((a*(1-m)+np.array((80,70,60))*m).clip(0,255).astype('u1'))
def lisa(x,y,w):
    for k in kiht:kiht[k].paste(Image.open(TMP+k+'.png').convert('RGB').crop((0,0,w,SH)),(x,y))
def mark(d,x,y,r):
    # Valge ring kahe vastassuunas noolega: oma lihtne märk liigendi kõrval, kus päris vagunil oli ettevõtte oma
    d.ellipse([x-r,y-r,x+r,y+r],fill=VAL);q=r*.84;d.ellipse([x-q,y-q,x+q,y+q],fill=(22,30,52));w=round(r*.26)
    for s in(1,-1):
        d.arc([x-r*.5,y-r*.5,x+r*.5,y+r*.5],200 if s>0 else 20,330 if s>0 else 150,fill=VAL,width=w);a=math.radians(335 if s>0 else 155);u,v=x+math.cos(a)*r*.39,y+math.sin(a)*r*.39;d.polygon([(u-r*.24,v-s*r*.06),(u+r*.24,v-s*r*.06),(u,v+s*r*.26)],fill=VAL)
def kulg(right,rear,row):
    # Kohad ribal: a = t-1,85. Paremal ees ja vasakul taga on ots pildi paremas servas.
    p=Pind(LOIK-OTS,ZY,Q,SIN,right!=rear,5+row);d=p.dc;A=lambda t:t-OTS;katki=[D1,D2] if right else []
    triibud(p);vaba=[];l=OTS
    for a,b in katki+[(LOIK,9)]:vaba.append((A(l),A(a)));l=b
    for a,b in vaba:
        if b-a<.02:continue
        p.seam([(a,AL),(b,AL)],.007,2.6,.45);p.seam([(a,1.655),(b,1.655)],.004,1.4,.62)
        for x in(a+.03,b-.03):p.rivets(x,.74,x,1.60,.11,.004)
    # plekkide vahed ja põlle luugid
    for t in([] if right else [3.355,4.85,6.345]):p.seam([(A(t),AL),(A(t),1.655)],.005,1.8,.55)
    if right:p.seam([(A(4.85),AL),(A(4.85),1.655)],.005,1.8,.55)
    pold=[(1.88,2.62),(2.66,3.40)] if not right else [(3.30,3.41)]
    pold+=[(5.82,6.60),(6.64,7.62),(7.66,8.66)] if not right else [(5.82,6.38),(7.80,8.66)]
    for a,b in pold:p.flap(A(a),.365,A(b),AL-.02,1 if b-a<.8 else 2,b-a>.3,.012)
    # õhuvõred: esiosas vasakul kolm, tagaosas sabapoolses otsas väiksemad
    if not right:
        for k in range(3):a=2.16+k*.38 if not rear else 1.99+k*.27;b=a+(.31 if not rear else .22);p.louvre(A(a),1.05,A(b),1.345,8 if not rear else 7,tuple(int(v*.86) for v in HELESIN))
    mark(d,p.X(A(8.18)),p.Z(1.215),.115*Q)
    if rear:
        # vaguni number ka tagaosas, uste vahel
        d.text((p.X(A(4.1)),p.Z(1.215)),NR,font=F(round(.27*Q)),fill=VAL,anchor='mm')
    tahm(p,[A(PV)]);p.save(TMP,(round((LOIK-OTS)*K),SH_),.35,.8);lisa(0,row*SH,round((LOIK-OTS)*K))
SH_=round(ZY*K)
kulg(True,False,0);kulg(False,False,1);kulg(True,True,2);kulg(False,True,3)
def ots(rear,row):
    p=Pind(2*NS,ZY,Q,SIN,False,21+row);d=p.dc;X=lambda s:NS+s;triibud(p)          # s kasvab pildil vasakult paremale
    p.seam([(0,AL),(2*NS,AL)],.007,2.4,.45);p.seam([(X(-.86),1.655),(X(.86),1.655)],.004,1.3,.62)
    for q in(-1,1):
        p.seam([(X(q*.84),AL),(X(q*.84),1.655)],.004,1.8,.6);p.seam([(X(q*KITSAS[0]-q*.05),AL),(X(q*KITSAS[0]-q*.05),1.655)],.005,1.8,.55);d.text((p.X(X(q*1.36)),p.Z(1.215)),NR,font=F(round(.27*Q)),fill=VAL,anchor='mm')
        p.rivets(X(q*2.42),.74,X(q*2.42),1.60,.11,.004)
        for z in(.80,1.40):p.lock(X(q*.72),z,.010)
    d.text((p.X(X(0)),p.Z(1.175)),NR,font=F(round(.31*Q)),fill=VAL,anchor='mm')
    tahm(p,[]);p.save(TMP,(round(2*NS*K),SH_),.25,.7);lisa(NX,row*SH,round(2*NS*K))
ots(False,0);ots(True,1)
for k,im in kiht.items():im=im if k=='' else im.resize((2048,1024) if k=='_n' else (1024,512),Image.LANCZOS);im.save(os.path.join(OUT,'takere'+k+'.png'))
for k in kiht:os.remove(TMP+k+'.png')
# ---- sildid, mida mäng oma liiniga üle joonistab
def tekst(n,w,h,bg,s,sz,c):im=Image.new('RGB',(w,h),bg);ImageDraw.Draw(im).text((w/2,h/2),s,font=F(sz),fill=c,anchor='mm');im.save(os.path.join(OUT,n+'.png'))
tekst('silt',1024,128,(236,236,226),'2    KOPLI – ÜLEMISTE',84,(20,20,22));tekst('silt_tahvel',512,96,(238,238,230),'Kopli  2  Ülemiste',50,(20,22,30));tekst('silt_nr',96,96,(240,240,234),'2',84,(20,20,22))
random.seed(4)
def nahk():
    im=Image.new('RGB',(256,256),(112,46,36));p=ImageDraw.Draw(im)
    for _ in range(2600):
        x,y=random.random()*256,random.random()*256;v=random.randint(-9,9);p.line([(x,y),(x+random.uniform(-8,8),y+random.uniform(-8,8))],fill=(112+v,46+v//2,36+v//2),width=1)
    im.filter(ImageFilter.GaussianBlur(.6)).save(os.path.join(OUT,'tanahk.png'))
nahk()
def laminaat():
    # Hele täpiline laminaat akende all ja uste kõrval
    im=Image.new('RGB',(256,256),(196,192,176));p=ImageDraw.Draw(im)
    for _ in range(1500):x,y=random.random()*256,random.random()*256;v=random.choice((92,120,150,214,226));r=random.uniform(.5,1.7);p.ellipse([x,y,x+r*2,y+r*1.4],fill=(v,int(v*.97),int(v*.88)))
    im.filter(ImageFilter.GaussianBlur(.5)).save(os.path.join(OUT,'talaminaat.png'))
laminaat()
def porand():
    # Rohekashall põrandakate täppidega, triibuline matt vahekäigus: üks leht on 0,8 m lai
    S=512;im=Image.new('RGB',(S,S),(104,110,106));p=ImageDraw.Draw(im)
    for _ in range(5200):x,y=random.random()*S,random.random()*S;v=random.choice((70,82,128,146,158));r=random.uniform(.4,1.5);p.ellipse([x,y,x+r*2,y+r*2],fill=(v,v+4,v))
    for y in range(0,S,16):p.rectangle([0,y,S,y+7],fill=(84,89,87));p.line([(0,y+8),(S,y+8)],fill=(52,56,55),width=2)
    for _ in range(260):x,y=random.random()*S,random.random()*S;v=random.randint(58,100);r=random.random()*7;p.ellipse([x,y,x+r*2.4,y+r],fill=(v,v,v-4))
    im.filter(ImageFilter.GaussianBlur(.7)).save(os.path.join(OUT,'taporand.png'))
porand()
def moodikud():
    # 1024 x 512: kiirus ümara skaalaga, kaks püstist ribaskaalat (pinge V, vool A x 10)
    k=2;im=Image.new('RGB',(1024*k,512*k),(12,12,13));p=ImageDraw.Draw(im);c=256*k
    p.ellipse([10*k,10*k,502*k,502*k],fill=(16,17,18),outline=(70,72,74),width=6*k)
    for v in range(0,81,2):
        a=math.radians(135+270*v/80);big=v%10==0;r0=(196 if big else 212)*k;p.line([(c+math.cos(a)*r0,c+math.sin(a)*r0),(c+math.cos(a)*232*k,c+math.sin(a)*232*k)],fill=(232,234,226),width=(8 if big else 4)*k)
        if big:p.text((c+math.cos(a)*158*k,c+math.sin(a)*158*k),str(v),font=F(44*k),fill=(236,238,230),anchor='mm')
    p.text((c,c+96*k),'km/h',font=F(36*k),fill=(206,208,200),anchor='mm')
    for x0,mx,st,sub,unit in((512,800,200,50,'V'),(768,40,10,2,'A x 10')):
        p.rectangle([(x0+14)*k,8*k,(x0+242)*k,504*k],fill=(222,214,186));p.text(((x0+128)*k,474*k),unit,font=F(40*k),fill=(30,28,24),anchor='mm')
        for v in range(0,mx+1,sub):
            y=(430-380*v/mx)*k;big=v%st==0;p.line([((x0+120)*k,y),((x0+(196 if big else 164))*k,y)],fill=(26,24,20),width=(8 if big else 4)*k)
            if big:p.text(((x0+66)*k,y),str(v),font=F((38 if mx>99 else 50)*k),fill=(26,24,20),anchor='mm')
    im.resize((1024,512),Image.LANCZOS).save(os.path.join(OUT,'tamoot.png'))
moodikud()
def paberid():
    # 1024 x 512: kirjad ja kleebised salongis ning nupusildid pultidel; kõik ise välja mõeldud, ilma firmadeta
    im=Image.new('RGB',(1024,512),(236,236,230));p=ImageDraw.Draw(im);T=lambda x,y,s,n,c=(24,26,30),b='arialbd',a='mm':p.text((x,y),s,font=F(n,b),fill=c,anchor=a)
    # liiniskeem 0..640 x 0..128
    p.rectangle([0,0,640,128],fill=(246,246,242));T(20,24,'TRAMMILIINID',26,(24,66,150),a='lm')
    for j,c in enumerate(((214,60,48),(40,110,190),(44,150,84),(226,150,30))):
        y=52+j*19;p.line([(24+j*22,y),(616-j*30,y)],fill=c,width=6)
        for i in range(11-j):x=34+j*22+i*56;p.ellipse([x-6,y-6,x+6,y+6],fill=(255,255,255),outline=c,width=3)
    # 640..1024 x 0..128
    p.rectangle([640,0,1024,64],fill=(200,34,28));T(832,32,'ÄRA TOETU USTELE',34,(255,255,255));p.rectangle([640,64,1024,128],fill=(24,120,64));T(832,96,'VARUVÄLJAPÄÄS',36,(255,255,255))
    # ümar kollane kleebis 0..192 x 128..320
    p.rectangle([0,128,192,320],fill=(214,206,170));p.ellipse([6,134,186,314],fill=(246,206,30));p.ellipse([30,158,162,290],outline=(20,20,20),width=7);T(96,206,'PILET',34);T(96,244,'olemas?',24)
    # 192..512 x 128..320: sõidueeskiri; 512..768: hoia kinni; 768..1024: number
    p.rectangle([192,128,512,320],fill=(250,250,246),outline=(120,122,120),width=2);T(352,150,'SÕIDUEESKIRI',26,(24,66,150))
    for j in range(9):p.line([(212,176+j*15),(212+random.randint(190,280),176+j*15)],fill=(96,98,100),width=4)
    p.rectangle([512,128,768,320],fill=(28,86,170));p.ellipse([608,146,672,210],outline=(255,255,255),width=9);p.line([(640,210),(640,232)],fill=(255,255,255),width=9);T(640,262,'HOIA KINNI',34,(255,255,255));T(640,298,'HOLD ON',24,(255,255,255))
    p.rectangle([768,128,1024,320],fill=(236,232,214));T(896,224,'52',150,(180,30,26))
    # nupusildid: must riba, 8 tk, 128 x 48
    p.rectangle([0,320,1024,512],fill=(14,14,15))
    for i,s in enumerate(('UKSED','KOJAMEHED','KELL','LIIV','MIKROFON','PIDUR','VALGUS','LÜLITI')):T(64+128*i,344,s,24 if len(s)<8 else 19,(226,226,218))
    for i,s in enumerate(('RÖÖPAPIDUR','HÄDAPIDUR','600 V','KÜTE')):p.rectangle([256*i+4,376,256*i+252,424],fill=(224,222,210));T(256*i+128,400,s,32,(24,24,26))
    im.save(os.path.join(OUT,'tapaber.png'))
paberid()
