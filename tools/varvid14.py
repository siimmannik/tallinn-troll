# Škoda 14Tr küljed, mõõdikud, nahk, põrand ja laminaat: python tools/varvid14.py
import os,random,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from pind import Pind
OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'troll3d','tekstuurid')
F=lambda n,b=True:ImageFont.truetype('C:/Windows/Fonts/'+('arialbd.ttf' if b else 'arial.ttf'),n)
WHITE=(226,228,226);BLUE=(58,160,214);LINE=(112,52,46);K=340;L=11.34
WR=[(1.98,3.12),(3.22,4.36),(5.98,7.12),(7.22,8.36),(10.12,10.98)];WL=[(.78,1.80)]+[(1.98+i*1.24,3.12+i*1.24) for i in range(7)]
DR=[(.80,1.80),(4.52,5.82),(8.72,9.98)];AX=(2.64,8.06)
def side(name,right):
    p=Pind(L,3.2,K,WHITE,right,11);X,Z=p.X,p.Z;d=p.dc
    d.rectangle(p.q(0,0,L,.95),fill=BLUE)
    doors=DR if right else [];win=WR if right else WL
    free=lambda a,b:not any(a<v and b>u for u,v in doors) and not any(a<x+.60 and b>x-.60 for x in AX)
    runs=[(.62,.78),(1.82,4.50),(5.84,8.70),(10.0,11.05)] if right else [(.62,11.05)]
    for a,b in runs:
        p.trim(a,.935,b,.975,3.4,LINE,.6);p.trim(a,1.425,b,1.452,3.0,LINE,.6)
        p.rivets(a+.04,.905,b-.04,.905,.085,.0055);p.rivets(a+.04,1.40,b-.04,1.40,.11,.005)
    p.trim(.55,2.615,11.1,2.645,3.2,(150,160,166));p.trim(.55,2.60,11.1,2.612,2,LINE,.6)
    p.rivets(.6,2.68,11.1,2.68,.085,.0055);p.rivets(.6,2.585,11.1,2.585,.085,.005)
    # üksikud plekid on keevitatud ja needitud akende vahel
    for x in sorted({round((a+b)/2,2) for (_,a),(b,_) in zip(win,win[1:])}|{.62,11.05}):
        if free(x-.02,x+.02) or x<1:p.seam([(x,.97),(x,2.60)],.004,1.5,.60);p.rivets(x-.028,1.0,x-.028,2.55,.10,.004);p.rivets(x+.028,1.0,x+.028,2.55,.10,.004)
    for a,b in((3.32,3.98),(4.0,4.48),(5.90,6.62),(6.66,7.40),(10.06,10.62)) if right else((.66,1.30),(1.34,1.98),(3.32,4.20),(4.24,5.10),(5.14,5.98),(6.02,6.72),(6.76,7.40),(8.74,9.60),(9.64,10.50)):
        if free(a,b):p.flap(a,.40,b,.885,2,True,.015)
    if not right:p.louvre(9.0,1.06,10.3,1.34,8);p.louvre(6.2,1.08,7.0,1.32,7);p.flap(3.4,1.02,4.2,1.37,2,False)
    else:p.louvre(6.2,1.08,6.95,1.32,7)
    for x in AX:
        for r,h in((.600,3.6),):b=[X(x)-r*K,Z(.44)-r*K,X(x)+r*K,Z(.44)+r*K];p.dh.arc(b,180,360,fill=h,width=p.w(.024));p.dc.arc(b,180,360,fill=(24,25,26),width=p.w(.024));p.dr.arc(b,180,360,fill=.8,width=p.w(.024))
    f=F(96);s='281';w=d.textlength(s,font=f);d.text((X(3.36)-(w if right else 0),Z(1.385)),s,font=f,fill=(44,120,190))
    f=F(80);w=d.textlength('tlt',font=f);d.text((X(3.98)-(w if right else 0),Z(1.37)),'tlt',font=f,fill=(44,120,190))
    d.rectangle(p.q(3.40,1.40,3.40,1.40),fill=BLUE)
    p.save(os.path.join(OUT,name),(4096,1156),.8,1.4)
side('k14_p',True);side('k14_v',False)
random.seed(7)
def gauges():
    # Neli ümmargust mõõdikut 1024 x 1024 lehel: kiirus, vool, pinge, õhurõhk.
    im=Image.new('RGB',(1024,1024),(10,10,10));p=ImageDraw.Draw(im)
    def dial(cx,cy,R,vals,step,unit,dark=True,red=None,a0=225,a1=-45,size=44):
        ink=(236,236,226) if dark else (28,26,22);p.ellipse([cx-R,cy-R,cx+R,cy+R],fill=(16,17,18) if dark else (226,216,184));lo,hi=vals
        at=lambda v:math.radians(a0+(a1-a0)*(v-lo)/(hi-lo))
        n=round((hi-lo)/step)
        for i in range(n*5+1):
            v=lo+(hi-lo)*i/(n*5);a=at(v);big=i%5==0;r0=R*(.80 if big else .87);c=(220,44,30) if red and v>=red else ink;p.line([cx+math.cos(a)*r0,cy-math.sin(a)*r0,cx+math.cos(a)*R*.94,cy-math.sin(a)*R*.94],fill=c,width=7 if big else 3)
            if big:p.text((cx+math.cos(a)*R*.62,cy-math.sin(a)*R*.62),str(round(v) if step>=1 else v),font=F(size),fill=ink,anchor='mm')
        p.text((cx,cy+R*.45),unit,font=F(int(size*.8)),fill=ink,anchor='mm')
    dial(256,256,250,(0,90),10,'km/h',size=46);dial(768,256,250,(-400,400),200,'A',size=42);dial(256,768,250,(0,800),200,'V',False,red=720,size=46);dial(768,768,250,(0,10),2,'bar',False,size=52)
    im.save(os.path.join(OUT,'mootur14.png'))
gauges()
def leather():
    im=Image.new('RGB',(512,512),(92,24,28));p=ImageDraw.Draw(im)
    for _ in range(5200):
        x,y=random.random()*512,random.random()*512;v=random.randint(-14,12);p.line([(x,y),(x+random.uniform(-9,9),y+random.uniform(-9,9))],fill=(92+v,24+v//3,28+v//3),width=1)
    for _ in range(14):
        x,y=random.random()*512,random.random()*512;p.line([(x,y),(x+random.uniform(-60,60),y+random.uniform(-40,40))],fill=(124,62,58),width=1)
    im.filter(ImageFilter.GaussianBlur(.6)).save(os.path.join(OUT,'nahk14.png'))
leather()
def rubber():
    im=Image.new('RGB',(512,512),(66,67,66));p=ImageDraw.Draw(im)
    for x in range(0,512,16):p.line([(x,0),(x,512)],fill=(48,49,49),width=5);p.line([(x+7,0),(x+7,512)],fill=(80,81,80),width=2)
    for _ in range(1600):
        x,y=random.random()*512,random.random()*512;v=random.randint(50,84);r=random.random()*5;p.ellipse([x,y,x+r*2,y+r],fill=(v,v,v-2))
    im.filter(ImageFilter.GaussianBlur(.8)).save(os.path.join(OUT,'porand14.png'))
rubber()
def laminate():
    im=Image.new('RGB',(512,512),(196,178,140));p=ImageDraw.Draw(im)
    for _ in range(900):
        y=random.random()*512;v=random.randint(-10,9);x=random.random()*512;p.line([(x,y),(x+random.random()*260,y+random.uniform(-3,3))],fill=(196+v,178+v,140+v),width=random.choice((1,2,3)))
    im.filter(ImageFilter.GaussianBlur(1)).save(os.path.join(OUT,'laminaat14.png'))
laminate()
def panel():
    # Armatuuri hall hammerlakk: kulunud, siltide ja kruvidega.
    im=Image.new('RGB',(1024,512),(104,107,104));p=ImageDraw.Draw(im)
    for _ in range(26000):
        x,y=random.random()*1024,random.random()*512;v=random.randint(-9,9);p.point((x,y),fill=(104+v,107+v,104+v))
    im=im.filter(ImageFilter.GaussianBlur(.9));p=ImageDraw.Draw(im)
    for _ in range(60):
        x,y=random.random()*1024,random.random()*512;p.line([(x,y),(x+random.uniform(-26,26),y+random.uniform(-12,12))],fill=(132,134,130),width=1)
    for x in(22,512,1002):
        for y in(22,490):p.ellipse([x-8,y-8,x+8,y+8],fill=(70,72,70));p.line([x-5,y-3,x+5,y+3],fill=(30,30,30),width=2)
    im.save(os.path.join(OUT,'paneel14.png'))
panel()
def labels():
    im=Image.new('RGB',(1024,128),(24,24,24));p=ImageDraw.Draw(im)
    for i,s in enumerate(('UKSED','SARVED','KOJAMEES','SIGNAAL','TAGASI','MIKROFON','TULED','KÜTE')):p.rectangle([i*128+3,30,i*128+125,98],outline=(190,190,186),width=3);p.text((i*128+64,64),s,font=F(22),fill=(228,228,222),anchor='mm')
    im.save(os.path.join(OUT,'sildid14.png'))
labels()
def nose_number():
    # Pardanumber ninal, läbipaistval põhjal: 40 x 16 cm
    im=Image.new('RGBA',(400,160),(44,120,190,0));ImageDraw.Draw(im).text((200,82),'281',font=F(168),fill=(44,120,190,255),anchor='mm');im.save(os.path.join(OUT,'number14.png'))
nose_number()
