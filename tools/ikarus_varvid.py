# Ikarus 260 ja 280 pinnapildid: python tools/ikarus_varvid.py
# Kõik on siin joonistatud; fotod olid ainult eeskujuks. Väljund: troll3d/tekstuurid/ikarus
# Kere leht 4096 x 2048: neli riba, igaüks z .33–1.705 (372 px/m).
#  0 parem külg 0–11 m    1 vasak külg 0–11 m
#  2 280 tagaosa parem külg (6,3 m) | nina | sildid    3 tagaosa vasak külg | saba | sildid
import os,random,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pind import Pind
YLD=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'troll3d','tekstuurid');OUT=os.path.join(YLD,'ikarus');os.makedirs(OUT,exist_ok=True)
F=lambda n,b='arialbd':ImageFont.truetype('C:/Windows/Fonts/'+b+'.ttf',n)
KOLL=(240,166,22);INK=(26,22,16);ALU=(176,180,182);KP=4096/11;ZA,ZY=.33,1.705;TMP=os.path.join(OUT,'_t')
AX=(2.46,7.86);RR=.56
W,H=4096,2048;kiht={k:Image.new('RGB',(W,H),c) for k,c in(('',KOLL),('_n',(128,128,255)),('_r',(255,78,0)))}
def stencil(s,h,wide=1.0):
    # Lai šabloonkiri: tähtede kaared on keskelt püstjoonega katki.
    f=F(200,'ariblk');gl=[]
    for c in s:
        b=f.getbbox(c);im=Image.new('L',(b[2]-b[0]+4,150),0);d=ImageDraw.Draw(im);d.text((2-b[0],148),c,font=f,fill=255,anchor='ls');w=im.width
        if c in 'OSBDUC':d.rectangle([w/2-6,0,w/2+6,150],fill=0)
        if c in 'AK':d.rectangle([w*.5-5,78 if c=='A' else 0,w*.5+5,150 if c=='A' else 0],fill=0) if c=='A' else d.rectangle([w*.34,0,w*.34+11,150],fill=0)
        if c in 'NT':d.rectangle([w*.30 if c=='N' else 0,0 if c=='N' else 36,w*.30+11 if c=='N' else w,150 if c=='N' else 45],fill=0)
        gl.append(im)
    t=Image.new('L',(sum(g.width+9 for g in gl),150),0);x=0
    for g in gl:t.paste(g,(x,0));x+=g.width+9
    return t.resize((round(t.width*h/150*wide),h),Image.LANCZOS)
def mark(d,x,y,s,ink=INK):
    # Tiibadega A rattas: x,y = keskpunkt, s = laius
    r=s*.20;d.arc([x-r,y-r*1.05,x+r,y+r*.95],150,390,fill=ink,width=max(2,round(s*.035)))
    P=lambda pts:d.polygon([(x+a*s,y+b*s) for a,b in pts],fill=ink)
    P([(-.035,-.15),(.035,-.15),(.13,.12),(.075,.12),(.045,.03),(-.045,.03),(-.075,.12),(-.13,.12)]);d.polygon([(x-.022*s,y-.015*s),(x+.022*s,y-.015*s),(x,y-.085*s)],fill=KOLL)
    P([(-.17,.135),(.17,.135),(.17,.175),(-.17,.175)]);P([(-.12,.195),(.12,.195),(.12,.235),(-.12,.235)])
    for q in(-1,1):
        for k in range(4):P([(q*.185,-.085+k*.055),(q*(.50-k*.075),-.085+k*.055),(q*(.475-k*.075),-.050+k*.055),(q*.185,-.050+k*.055)])
def script(d,x,y,h,c):
    # Kroomitud kaldkiri „Ikarus"
    im=Image.new('L',(900,300),0);e=ImageDraw.Draw(im);w=20
    def L(*p):e.line(p,fill=255,width=w,joint='curve')
    L((40,70),(150,60),(110,200),(40,205));o=150
    L((o+90,40),(o+40,205));L((o+130,110),(o+62,150),(o+120,205),(o+160,200));o=300
    for a in(0,1):
        q=o+a*190;L((q+90,120),(q+30,125),(q+10,190),(q+60,200),(q+100,120),(q+84,200),(q+120,200))
        if a==0:L((q+120,200),(q+150,120),(q+190,118))
    q=610;L((q,120),(q-20,195),(q+30,200),(q+66,120),(q+50,200),(q+90,200),(q+130,120),(q+150,165),(q+100,204))
    im=im.crop((20,20,790,230)).resize((round(h*3.6),h),Image.LANCZOS);return im
def hooldus(p,a,b,z0=.42,z1=.96):p.flap(a,z0,b,z1,1,False,.012);p.dc.ellipse([p.X((a+b)/2)-9,p.Z(z1-.10)-9,p.X((a+b)/2)+9,p.Z(z1-.10)+9],fill=(168,70,16))
def tahm(p,axles,x0=0,seed=2):
    # Porine serv all, plekid rataste taga; mõõdukalt.
    w,h=p.c.size;a=np.asarray(p.c).astype('f4');n=p.noise(.35,.12);z=(p.H-(np.arange(h)+.5)/p.K)[:,None];m=np.clip((.80-z)/.5,0,1)**1.6*(.30+.12*n)
    xs=(np.arange(w)+.5)/p.K;xs=p.L-xs if p.mirror else xs
    for ax in axles:d=xs-ax;m+=np.clip((1.10-z)/.7,0,1)*np.where(d>0,np.exp(-((d-.75)/.45)**2)*.30,np.exp(-((d+.65)/.2)**2)*.12)[None]*(1+.4*n)
    m+=np.clip(p.noise(.05,.9)-1.7,0,1)*.10;m=np.clip(m,0,.45)[...,None];p.c=Image.fromarray((a*(1-m)+np.array((86,74,58))*m).clip(0,255).astype('u1'))
def kulg(name,right,L,axles,katki,luugid,vored,margid,row):
    p=Pind(L,ZY,480,KOLL,right,5+row);d=p.dc
    vaba=lambda a,b:[(max(a,u),min(b,v)) for u,v in zip([a]+[k[1] for k in katki],[k[0] for k in katki]+[b]) if min(b,v)-max(a,u)>.03]
    for a,b in vaba(.0,L):
        # must kummiliist kitsa äärega
        p.trim(a+.02,1.035,b-.02,1.095,6,(34,33,32),.72);d.rectangle(p.q(a+.02,1.090,b-.02,1.095),fill=(92,92,90));d.rectangle(p.q(a+.02,1.035,b-.02,1.040),fill=(12,12,12))
        p.seam([(a,.99),(b,.99)],.004,1.6,.60)
    for x in axles:
        b=[p.X(x)-RR*p.K,p.Z(.47)-RR*p.K,p.X(x)+RR*p.K,p.Z(.47)+RR*p.K];p.dh.arc(b,180,360,fill=3.0,width=p.w(.05));p.dr.arc(b,180,360,fill=.6,width=p.w(.022));p.dc.arc(b,180,360,fill=(196,130,20),width=p.w(.018))
    for a,b in luugid:hooldus(p,a,b)
    for a,b,z0,z1,n in vored:p.louvre(a,z0,b,z1,n)
    for a,b in vaba(0,L):
        for x in(a+.05,b-.05):p.rivets(x,1.15,x,1.66,.12,.004)
    tahm(p,axles)
    d=ImageDraw.Draw(p.c)
    for x in margid:mark(d,p.X(x),p.Z(1.50),.50*p.K)
    p.save(TMP,(round(L*KP),round(ZY*KP)),.35,.8);lisa(0,row*512,round(L*KP))
def lisa(x,y,w):
    for k in kiht:im=Image.open(TMP+k+'.png').convert('RGB');kiht[k].paste(im.crop((0,0,w,512)),(x,y))
D0,D1,D2=(.47,1.77),(4.76,6.06),(9.23,10.53)
kulg('p',True,11,AX,[D0,D1,D2],[(3.12,3.90),(3.94,4.70),(6.12,7.20)],[(6.40,7.10,.50,.84,9)],[2.78],0)
kulg('v',False,11,AX,[],[(.50,1.80),(3.12,4.10),(4.14,5.60),(5.64,7.20),(8.55,9.5)],[(8.62,9.42,.50,.82,8)],[2.62],1)
# tagaosa: riba algab x' = 4.0 (rongi enda mõõdus, 6,2 m eespool kui tegelik koht)
kulg('tp',True,6.3,(3.86,),[(.13,1.49),(4.51,5.83)],[(1.60,2.50),(2.54,3.22)],[],[],2)
kulg('tv',False,6.3,(3.86,),[],[(.30,1.50),(1.54,3.22),(4.52,5.70)],[],[],3)
TX=2400;TW=931
def nina():
    p=Pind(2.5,ZY,480,KOLL,False,21);X=lambda y:p.X(1.25-y);Z=p.Z
    q=lambda y:1.25-y
    p.seam([(q(1.02),1.17),(q(1.02),1.64)],.005,2.2,.5);p.seam([(q(-1.02),1.17),(q(-1.02),1.64)],.005,2.2,.5)
    p.flap(q(.98),1.37,q(.83),1.585,0,False,.02)
    for y,z in((.0,1.60),(.98,1.34),(-.98,1.34),(1.10,1.5)):p.lock(q(y),z,.014)
    d=p.dc;t=stencil('AUTOBUSSIKOONDIS',round(.118*480));t=t.resize((round(1.66*480),t.height),Image.LANCZOS);p.c.paste(INK,(round(X(.78)),round(Z(1.505))),t)
    s=script(d,0,0,40,ALU);x,y=round(X(-.15)),round(Z(1.375));p.c.paste((60,44,14),(x+3,y+3),s);p.c.paste((214,218,220),(x,y),s)
    m=Image.new('F',s.size,2.2);p.h.paste(m,(x,y),s);p.r.paste(Image.new('F',s.size,.2),(x,y),s)
    b=[X(-.835),Z(1.335),X(-.895),Z(1.265)];d.rounded_rectangle(b,8,outline=(120,84,20),width=4);d.line([b[0]+6,(b[1]+b[3])/2,b[2]-6,(b[1]+b[3])/2],fill=(120,84,20),width=3)
    tahm(p,());p.save(TMP,(TW,round(ZY*KP)),.25,.6);lisa(TX,2*512,TW)
nina()
def saba():
    p=Pind(2.5,ZY,480,KOLL,False,22);X=lambda y:p.X(1.25+y);Z=p.Z;q=lambda y:1.25+y
    t=stencil('AUTOBUSSIKOONDIS',round(.105*480));t=t.resize((round(1.60*480),t.height),Image.LANCZOS);p.c.paste(INK,(round(X(-.80)),round(Z(1.655))),t)
    p.seam([(q(-1.15),1.11),(q(1.15),1.11)],.004,1.5,.62);p.seam([(q(-1.15),1.11),(q(-1.15),1.70)],.004,1.5,.62);p.seam([(q(1.15),1.11),(q(1.15),1.70)],.004,1.5,.62)
    for y in(-.9,.9):p.lock(q(y),1.16)
    tahm(p,())
    a=np.asarray(p.c).astype('f4');h,w=a.shape[:2];z=(ZY-(np.arange(h)+.5)/480)[:,None];y=((np.arange(w)+.5)/480-1.25)[None];n=p.noise(.25,.25)
    m=(np.exp(-((y+.30)/.55)**2)*np.clip((1.25-z)/.9,0,1)**1.5*(.55+.15*n)).clip(0,.6)[...,None];p.c=Image.fromarray((a*(1-m)+np.array((30,27,24))*m).clip(0,255).astype('u1'))
    p.save(TMP,(TW,round(ZY*KP)),.25,.6);lisa(TX,3*512,TW)
saba()
# ---- sildid lehe vabas nurgas: igaüks lahter; kohad on tabelis SILT failis ikarus.py
SX=3340
d=ImageDraw.Draw(kiht['']);r=ImageDraw.Draw(kiht['_r'])
def lahter(k,w,h,bg):
    x,y=k;d.rectangle([x,y,x+w-1,y+h-1],fill=bg);return x,y
for i,(nr,pl) in enumerate((('1036','036 TAK'),('1133','133 TAK'))):
    y=1024+i*100;d.text((SX+130,y+46),nr,font=F(92,'BOD_B'),fill=INK,anchor='mm')
    x=SX+270;d.rounded_rectangle([x,y+4,x+390,y+88],10,fill=(232,232,226),outline=(24,24,24),width=6);d.text((x+195,y+47),pl.replace(' ','  '),font=F(74,'arial'),fill=(20,20,20),stroke_width=2,stroke_fill=(20,20,20),anchor='mm')
x,y=lahter((SX,1536),380,120,(224,222,208));d.text((x+190,y+38),'TELLITUD',font=F(60),fill=(60,60,56),anchor='mm');d.text((x+190,y+92),'EI PEATU',font=F(34),fill=(60,60,56),anchor='mm')
x,y=lahter((SX+390,1536),360,120,(224,222,208));d.text((x+180,y+60),'VABU KOHTI EI OLE',font=F(32),fill=(60,60,56),anchor='mm')
for i,s in enumerate(('UKSED','KOJAMEES','SIGNAAL','KÄIK','MIKROFON','TULED')):
    x,y=lahter((SX+i*125,1670),122,40,(20,20,20));d.text((x+61,y+20),s,font=F(20),fill=(232,232,226),anchor='mm')
for a,b in(((SX,1024),(4095,1224)),((SX,1536),(4095,1712))):r.rectangle([*a,*b],fill=(255,150,0))
for k,im in kiht.items():
    if k=='':im.save(os.path.join(OUT,'ikkere.png'))
    else:im.resize((2048,1024) if k=='_r' else (W,H),Image.LANCZOS).save(os.path.join(OUT,'ikkere'+k+'.png'))
for k in kiht:os.remove(TMP+k+'.png')
# Järjekorranumbrid läbipaistval lehel: nende ümber jääb näha kere oma värv ja tolm.
im=Image.new('RGBA',(256,192),(*INK,0));p=ImageDraw.Draw(im)
for i,nr in enumerate(('1036','1133')):p.text((128,48+96*i),nr,font=F(92,'BOD_B'),fill=(*INK,255),anchor='mm')
im.save(os.path.join(OUT,'numbrid.png'))
# ---- mõõdikud 1024 x 1024: kiirus | pöörded / temperatuur ja kütus | õhurõhk
def moodikud():
    im=Image.new('RGB',(1024,1024),(10,10,10));p=ImageDraw.Draw(im)
    def dial(cx,cy,R,vals,step,unit,size,red=None,ink=(232,232,224),lab=None,sub=5):
        p.ellipse([cx-R,cy-R,cx+R,cy+R],fill=(13,14,15));lo,hi=vals;at=lambda v:math.radians(225-270*(v-lo)/(hi-lo));n=round((hi-lo)/step)
        if red:p.arc([cx-R*.93,cy-R*.93,cx+R*.93,cy+R*.93],-math.degrees(at(red[0])),-math.degrees(at(red[1])),fill=(206,34,26),width=12)
        for i in range(n*sub+1):
            v=lo+(hi-lo)*i/(n*sub);a=at(v);big=i%sub==0;r0=R*(.80 if big else .87);p.line([cx+math.cos(a)*r0,cy-math.sin(a)*r0,cx+math.cos(a)*R*.94,cy-math.sin(a)*R*.94],fill=ink,width=7 if big else 3)
            if big:p.text((cx+math.cos(a)*R*.62,cy-math.sin(a)*R*.62),str(round(v)) if not lab else lab[i//sub],font=F(size),fill=ink,anchor='mm')
        p.text((cx,cy+R*.40),unit,font=F(int(size*.72)),fill=ink,anchor='mm')
    dial(256,256,250,(0,120),20,'km/h',46,sub=4);p.rectangle([206,396,306,428],fill=(26,27,28),outline=(150,150,146),width=2);p.text((256,412),'38 0417',font=F(22),fill=(226,226,218),anchor='mm')
    dial(768,256,250,(0,30),5,'x100',48,(22,30))
    dial(256,768,250,(40,120),20,'°C',48,(100,120));p.ellipse([216,728,296,808],fill=(120,16,14))
    for k in range(5):
        a=math.radians(320-k*25);p.line([256+math.cos(a)*88,768-math.sin(a)*88,256+math.cos(a)*108,768-math.sin(a)*108],fill=(232,232,224),width=4)
    dial(768,768,250,(0,10),2,'bar',60,(0,5),(150,214,186),sub=4);im.save(os.path.join(OUT,'ikmoot.png'))
moodikud()
random.seed(4)
def nahk():
    im=Image.new('RGB',(512,512),(112,66,46));p=ImageDraw.Draw(im)
    for _ in range(5200):
        x,y=random.random()*512,random.random()*512;v=random.randint(-10,10);p.line([(x,y),(x+random.uniform(-9,9),y+random.uniform(-9,9))],fill=(112+v,66+v//2,46+v//2),width=1)
    for _ in range(22):
        x,y=random.random()*512,random.random()*512;p.line([(x,y),(x+random.uniform(-70,70),y+random.uniform(-30,30))],fill=(140,92,68),width=random.choice((1,2)))
    im.filter(ImageFilter.GaussianBlur(.6)).save(os.path.join(OUT,'iknahk.png'))
nahk()
def kumm():
    # Must täpiline kummimatt, käidud rajaga
    im=Image.new('RGB',(512,512),(56,57,58));p=ImageDraw.Draw(im)
    for y in range(0,512,16):
        for x in range(0,512,16):o=8 if y//16%2 else 0;p.ellipse([x+o+3,y+3,x+o+11,y+10],fill=(80,81,82));p.arc([x+o+3,y+3,x+o+11,y+10],20,160,fill=(26,27,28),width=2)
    for _ in range(900):
        x,y=random.random()*512,random.random()*512;v=random.randint(40,74);r=random.random()*4;p.ellipse([x,y,x+r*2,y+r],fill=(v,v-1,v-3))
    im.filter(ImageFilter.GaussianBlur(.7)).save(os.path.join(OUT,'ikporand.png'))
kumm()
def silt():
    im=Image.new('RGB',(1024,128),(230,228,214));d=ImageDraw.Draw(im);d.text((34,68),'17A   KALURI',font=F(88),fill=(24,24,24),anchor='lm');im.save(os.path.join(OUT,'silt.png'))
silt()
def plan():
    im=Image.new('RGB',(420,360),(241,238,226));p=ImageDraw.Draw(im);p.rectangle([0,0,420,52],fill=(20,128,206));p.text((14,7),'5  SÕIDUPLAAN',font=F(32),fill=(255,255,255))
    for i,n in enumerate(('Estonia','Vabaduse väljak','Tõnismägi','Koidu','Tehnika')):
        y=70+i*55;p.text((16,y),n,font=F(27),fill=(24,38,48));p.text((260,y+2),'12:%02d'%(4+i*2),font=F(25,'arial'),fill=(24,38,48));p.line([(12,y+42),(408,y+42)],fill=(190,188,178),width=2)
    im.save(os.path.join(OUT,'soiduplaan.png'))
plan()
