# Trolli külgede, tagaosa ja salongi tekstuurid: python tools/varvid.py
import os,random,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
# PIKK=<kaust>: sama leht pika trolli numbri ja numbrimärgiga (tools/margid.py võrdleb neid). Numbrimärgid on välja mõeldud:
# päris Tallinna sõidukitel on sari TAK, number 000 siin ei kuulu ühelegi neist.
LONG=os.environ.get('PIKK');NR,PL=('6498','000 TJP') if LONG else ('6351','000 TJT')
OUT=LONG or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'troll3d','tekstuurid')
F=lambda n,b=True:ImageFont.truetype('C:/Windows/Fonts/'+('arialbd.ttf' if b else 'arial.ttf'),n)
WHITE=(238,240,242);BLUE=(20,128,206);DARK=(14,17,20)
# Külg: 12 m x 3,4 m, 340 px meetri kohta; vasak serv on nina.
K=340
def side(name,mirror):
    from pind import Pind
    p=Pind(12,3.4,K,WHITE,mirror);d=p.dc;X,Z=p.X,p.Z
    poly=lambda pts,c:d.polygon([(X(x),Z(z)) for x,z in pts],fill=c)
    # sinised kaldribad alaservas nagu Tallinna trollidel
    poly([(0,0),(0,1.02),(1.75,1.02),(2.35,.0)],BLUE)
    poly([(3.55,.0),(3.0,1.02),(3.75,1.02),(4.3,.0)],BLUE)
    poly([(7.2,.0),(6.65,1.02),(7.6,1.02),(8.15,.0)],BLUE)
    poly([(9.45,.0),(9.05,.72),(12,.72),(12,0)],BLUE)
    poly([(0,1.0),(0,2.42),(11.25,2.42),(11.25,1.0)],DARK)
    for x in (.9,1.7,2.3,3.3,3.9,4.9,7.0,7.6,8.5,9.3,9.9,10.7):poly([(x,2.98),(x+.14,3.16),(x+.50,3.16),(x+.36,2.98)],BLUE)
    def text(s,x,z,f,c,w=None):
        b=d.textbbox((0,0),s,font=f);l=(b[2]-b[0])
        px=X(x)-(l if mirror else 0);d.text((px,Z(z)),s,font=f,fill=c)
    text('Tallinna Transport',5.35,2.86,F(62,False),DARK)
    text('tlt',6.35 if not mirror else 6.3,.92,F(190),DARK)
    text(NR,3.62,.97,F(62,False),DARK)
    doors=[(1.0,2.02),(4.78,6.08),(9.72,10.98)] if mirror else []
    free=lambda a,b:not any(a<d1 and b>d0 for d0,d1 in doors) and not any(a<x+.62 and b>x-.62 for x in(2.75,8.70))
    # alumised luugid lukkude ja hingedega, nende vahel püstised vahed
    for a,b,n in((3.42,4.02,1),(4.04,4.72,1),(4.86,5.60,2),(5.64,6.44,2),(6.48,7.24,2),(7.28,8.02,2),(9.36,9.68,1),(9.72,10.50,2),(11.06,11.66,1)):
        if free(a,b):p.flap(a,.335,b,.80,n)
    for x in(.93,3.38,4.74,6.12,7.26,8.04,9.33,11.02,11.70):
        if free(x-.02,x+.02):p.seam([(x,.28),(x,1.0)],.005,1.8,.5)
    # veeliist akende all ja peal, katuseserva renn ja needid
    for a,b in([(.92,1.0),(2.04,4.76),(6.10,9.70),(11.0,11.72)] if mirror else [(.92,11.72)]):p.trim(a,.955,b,.985,2.6)
    p.trim(.9,2.425,11.72,2.452,2.2,(60,64,68));p.trim(.9,3.052,11.72,3.074,2.6)
    for x in(2.12,3.42,4.72,6.14,7.42,8.66,9.68,11.04):p.seam([(x,2.452),(x,3.05)],.004,1.2,.62)
    p.rivets(.95,2.475,11.7,2.475,.16,.004)
    # tagumine jahutusvõre, kütuse- ja laadimisluuk, rattakoopa servad
    p.louvre(11.12,.86,11.62,.945,4,(40,43,46))
    if not mirror:p.louvre(10.62,2.56,11.50,2.96,11,(56,60,64));p.flap(9.0,2.52,10.5,3.0,3,False)
    else:p.flap(7.6,2.52,8.6,3.0,2,False)
    for x in(2.75,8.70):
        for r,h in((.645,3.2),(.625,3.2)):b=[X(x)-r*K,Z(.45)-r*K,X(x)+r*K,Z(.45)+r*K];p.dh.arc(b,180,360,fill=h,width=p.w(.020));p.dc.arc(b,180,360,fill=(22,24,26),width=p.w(.022));p.dr.arc(b,180,360,fill=.8,width=p.w(.022))
    p.save(os.path.join(OUT,name[:-4]),(4096,1160),.30,.5)
side('kulg_p.png',True);side('kulg_v.png',False)
def front():
    im=Image.new('RGB',(1024,256),(9,10,12));d=ImageDraw.Draw(im);f=F(150)
    d.text((40,40),'81',font=f,fill=(255,178,60));d.text((270,62),'MUSTAMÄE',font=F(112),fill=(255,178,60))
    for x in range(0,1024,6):d.line([(x,0),(x,256)],fill=(9,10,12),width=1)
    for y in range(0,256,6):d.line([(0,y),(1024,y)],fill=(9,10,12),width=1)
    im.save(os.path.join(OUT,'silt.png'))
front()
random.seed(4)
def wood():
    im=Image.new('RGB',(1024,1024));p=ImageDraw.Draw(im)
    for j in range(8):
        base=random.randint(98,122)
        p.rectangle([0,j*128,1024,j*128+127],fill=(base,base-5,base-11))
        for k in range(190):
            y=j*128+random.random()*127;x=random.random()*1024;l=80+random.random()*420;v=random.randint(-17,15)
            p.line([(x,y),(x+l,y+random.uniform(-2,2))],fill=(base+v,base-5+v,base-11+v),width=random.choice((1,1,2)))
        p.line([(0,j*128),(1024,j*128)],fill=(64,61,58),width=2)
    im.filter(ImageFilter.GaussianBlur(.7)).save(os.path.join(OUT,'puit.png'))
wood()
def cloth():
    im=Image.new('RGB',(512,512),(74,76,81));p=ImageDraw.Draw(im)
    for i in range(5200):
        x,y=random.random()*512,random.random()*512;v=random.choice((58,66,88,98));p.line([(x,y),(x+random.random()*46,y+random.uniform(-1,1))],fill=(v,v+1,v+5),width=1)
    im.save(os.path.join(OUT,'kangas.png'))
cloth()

# ---- juhikabiin
def grain():
    # Pehme plast: ühtlane toon, väga peen ja vaevu nähtav muster
    import numpy as np
    g=np.random.default_rng(4);n=g.normal(0,1,(512,512));F=np.fft.rfft2(n);fy=np.fft.fftfreq(512)[:,None];fx=np.fft.rfftfreq(512)[None];f=np.hypot(fx,fy);n=np.fft.irfft2(F*np.exp(-((f-.16)/.05)**2),s=(512,512));n/=n.std()
    a=np.stack([c+n*1.3 for c in(47,49,52)],-1);Image.fromarray(np.clip(a,0,255).astype('u1')).save(os.path.join(OUT,'plastik.png'))
grain()
def keys():
    S=128;im=Image.new('RGB',(8*S,4*S),(17,18,20));p=ImageDraw.Draw(im);W=(232,240,244);B=(70,170,255);A=(255,176,50);R=(255,84,66);G=(80,230,130)
    names=('uks1','uks2','uks3','kogu','sarv','aku','koja','signaal','tuled','udu','ohutuli','soojus','jahutus','peegel','polvitus','ramp','mikrofon','salongituli','stopp','piletid','kaart','pidur','abi','vent','tagasi','edasi','kuum','raadio','neutraal','katus','voti','luuk')
    def door(x,y,c,w=40,h=62):
        p.rounded_rectangle([x-w/2,y-h/2,x+w/2,y+h/2],5,outline=c,width=5);p.line([(x,y-h/2),(x,y+h/2)],fill=c,width=5)
    for i,n in enumerate(names):
        x,y=(i%8)*S+S/2,(i//8)*S+S/2;L=lambda pts,c=W,w=6:p.line([(x+a,y+b) for a,b in pts],fill=c,width=w,joint='curve');E=lambda a,b,r,c=W,w=6:p.ellipse([x+a-r,y+b-r,x+a+r,y+b+r],outline=c,width=w)
        p.rectangle([x-64,y-64,x+64,y+64],fill={'ramp':(236,190,20),'ohutuli':(196,28,30),'stopp':(196,28,30),'kuum':(222,74,30),'salongituli':(222,74,30),'pidur':(222,74,30)}.get(n,(27,29,32)))
        if n.startswith('uks'):door(x-10,y,G);p.text((x+18,y-22),n[-1],font=F(42),fill=W)
        elif n=='kogu':door(x,y,G,54,66);L([(-44,0),(-32,-9)],W);L([(-44,0),(-32,9)],W);L([(44,0),(32,-9)],W);L([(44,0),(32,9)],W)
        elif n=='sarv':p.rounded_rectangle([x-36,y+8,x+36,y+34],6,outline=W,width=6);L([(-8,8),(30,-34)],A);L([(10,8),(44,-30)],A);L([(-48,-40),(48,-40)],A,4)
        elif n in('tagasi','edasi','neutraal'):p.text((x,y),dict(tagasi='R',edasi='D',neutraal='N')[n],font=F(84),fill=W,anchor='mm')
        elif n=='kuum':
            for a in(-22,0,22):L([(a,30),(a-9,12),(a+9,-8),(a,-28)],W,7)
        elif n=='katus':p.rounded_rectangle([x-40,y-6,x+40,y+28],8,outline=W,width=6);L([(-24,-6),(18,-34)],A,7)
        elif n=='luuk':p.rectangle([x-34,y-30,x+34,y+30],outline=W,width=6);L([(0,-16),(0,16)],W,6);L([(-10,6),(0,17),(10,6)],W,6)
        elif n=='raadio':p.arc([x-34,y-34,x+34,y+34],200,340,fill=W,width=6);p.arc([x-20,y-18,x+20,y+22],200,340,fill=W,width=6);E(0,12,6)
        elif n=='aku':p.rectangle([x-36,y-20,x+36,y+26],outline=G,width=6);p.rectangle([x-24,y-30,x-10,y-20],fill=G);p.rectangle([x+10,y-30,x+24,y-20],fill=G);L([(-22,4),(-8,4)]);L([(8,4),(22,4)]);L([(15,-3),(15,11)])
        elif n=='koja':p.arc([x-46,y-34,x+46,y+58],200,340,fill=W,width=6);L([(0,34),(26,-22)],B,7);L([(-30,34),(30,34)],W)
        elif n=='signaal':L([(-34,-8),(-12,-8),(18,-28),(18,28),(-12,8),(-34,8),(-34,-8)]);p.arc([x+10,y-26,x+48,y+26],300,60,fill=A,width=6)
        elif n=='tuled':p.chord([x-40,y-28,x+16,y+28],90,270,outline=G,width=6);[L([(0,v),(42,v)],G) for v in(-22,-7,8,23)]
        elif n=='udu':p.chord([x-40,y-28,x+16,y+28],90,270,outline=A,width=6);[L([(0,v),(42,v+8)],A) for v in(-22,-4,14)];L([(22,-30),(28,-8),(20,10),(26,32)],A,4)
        elif n=='ohutuli':L([(0,-38),(40,32),(-40,32),(0,-38)],W,8);L([(0,-16),(20,20),(-20,20),(0,-16)],W,5)
        elif n=='soojus':[L([(v,-32),(v+8,-12),(v-4,8),(v+4,30)],R) for v in(-24,0,24)]
        elif n=='jahutus':[L([(-34*c,-34*s),(34*c,34*s)],B) for c,s in((1,0),(.5,.87),(-.5,.87))]
        elif n=='peegel':p.rounded_rectangle([x-20,y-36,x+26,y+28],10,outline=W,width=6);L([(-20,10),(-42,24)])
        elif n=='polvitus':p.rounded_rectangle([x-40,y-28,x+30,y+8],6,outline=W,width=6);L([(44,-26),(44,20)],A);L([(34,10),(44,22),(54,10)],A);L([(-40,30),(40,30)])
        elif n=='ramp':L([(-44,20),(-6,20),(44,34)],A);E(4,-30,7);L([(4,-18),(4,2),(22,4),(28,18)]);E(2,6,17,W,5)
        elif n=='mikrofon':p.rounded_rectangle([x-12,y-38,x+12,y+4],12,outline=W,width=6);p.arc([x-26,y-24,x+26,y+20],20,160,fill=W,width=6);L([(0,20),(0,36)]);L([(-16,36),(16,36)])
        elif n=='salongituli':E(0,-6,20,A);L([(-8,20),(8,20)]);L([(-6,30),(6,30)]);[L([(30*c,-6+30*s),(42*c,-6+42*s)],A,5) for c,s in((1,0),(-1,0),(0,-1),(.7,-.7),(-.7,-.7))]
        elif n=='stopp':p.text((x-50,y-18),'STOP',font=F(36),fill=R)
        elif n=='piletid':p.rounded_rectangle([x-40,y-22,x+40,y+24],5,outline=W,width=6);L([(14,-22),(14,24)],W,4);L([(-28,-6),(2,-6)],B,5);L([(-28,8),(-6,8)],B,5)
        elif n=='kaart':p.rounded_rectangle([x-42,y-28,x+42,y+28],7,outline=W,width=6);p.rectangle([x-42,y-14,x+42,y-2],fill=W)
        elif n=='pidur':E(0,0,28,R);p.text((x-11,y-24),'P',font=F(38),fill=R)
        elif n=='abi':E(0,0,32);L([(-32,0),(-9,0)]);L([(32,0),(9,0)]);L([(0,9),(0,32)]);E(0,0,8)
        elif n=='vent':[p.pieslice([x-34,y-34,x+34,y+34],a,a+55,fill=B) for a in(0,120,240)]
    im.save(os.path.join(OUT,'klahvid.png'))
keys()
def plan():
    im=Image.new('RGB',(420,360),(241,238,226));p=ImageDraw.Draw(im);p.rectangle([0,0,420,52],fill=BLUE);p.text((14,7),'81  SÕIDUPLAAN',font=F(32),fill=(255,255,255))
    for i,n in enumerate(('Lille','Hipodroom','Välja','Marja','Löwenruh')):
        y=70+i*55;p.text((16,y),n,font=F(27),fill=(24,38,48));p.text((260,y+2),'%02d:%02d'%(12,4+i*2),font=F(25,False),fill=(24,38,48));p.line([(12,y+42),(408,y+42)],fill=(190,188,178),width=2)
    im.save(os.path.join(OUT,'soiduplaan.png'))
plan()

def plate():
    # Eesti numbrimärk: 520 x 115 mm, sinine riba tärnide ja riigi tähisega
    im=Image.new('RGB',(520,115),(242,243,244));p=ImageDraw.Draw(im);p.rectangle([0,0,50,114],fill=(20,62,158))
    for i in range(12):a=math.pi*i/6;x,y=25+15*math.sin(a),34-15*math.cos(a);p.ellipse([x-2,y-2,x+2,y+2],fill=(250,212,40))
    p.text((25,88),'EST',font=F(22),fill=(250,250,250),anchor='mm');p.text((286,59),PL,font=F(94),fill=(16,16,18),anchor='mm');p.rounded_rectangle([1,1,518,113],7,outline=(22,22,24),width=4)
    im.save(os.path.join(OUT,'numbrimark.png'))
plate()
def radio():
    im=Image.new('RGB',(528,168),(6,14,20));p=ImageDraw.Draw(im);c=(120,215,255)
    p.text((18,12),'KANAL 3',font=F(40),fill=c);p.text((510,12),'●',font=F(34),fill=(80,230,130),anchor='ra')
    p.text((18,66),'Juhtimiskeskus',font=F(52),fill=(236,246,250));p.text((18,128),'LIIN 81   TROLL '+NR,font=F(28,False),fill=(130,160,175))
    for i in range(6):p.rectangle([410+i*16,150-i*7,420+i*16,152],fill=c if i<5 else (40,60,70))
    im.save(os.path.join(OUT,'raadio.png'))
radio()
def phone():
    im=Image.new('RGB',(264,552),(16,36,64));p=ImageDraw.Draw(im)
    for y in range(552):p.line([(0,y),(264,y)],fill=(16+y//14,44+y//9,84+y//6))
    p.text((132,120),'12:04',font=F(78,False),fill='white',anchor='mm');p.text((132,178),'kolmapäev, 16. dets',font=F(22,False),fill=(220,230,240),anchor='mm')
    for i,(a,b) in enumerate((('Ema','Osta piima'),('Garaaž','Troll '+NR+' pessu kl 18'))):p.rounded_rectangle([14,240+i*92,250,318+i*92],14,fill=(236,241,246));p.text((28,252+i*92),a,font=F(22),fill=(20,30,40));p.text((28,282+i*92),b,font=F(19,False),fill=(60,70,80))
    im.save(os.path.join(OUT,'telefon.png'))
phone()

# Lõhnakuusk: trükitud papp okkaridade, heledate oksaservade ja tüvel oleva kirjaga
def freshener():
    import random,math
    from kuusk import piir,KORRUSED,LADV
    W,H=768,1280;S=2;q=lambda x,z:((.5+x*.46)*W*S,(1-(.03+z*.94))*H*S);R=random.Random(4)
    im=Image.new('RGB',(W*S,H*S),(9,58,34));d=ImageDraw.Draw(im)
    for y in range(H*S):
        k=y/(H*S);d.line([(0,y),(W*S,y)],fill=(int(16-8*k),int(112-52*k),int(58-24*k)))
    top=LADV
    tiers=[]
    for w,z,iw,iz in KORRUSED:tiers.append((top,w,z,iw,iz));top=(iw,iz)
    # okkad: iga korrus alt üles, et ülemine kataks alumise
    for (tx,tz),w,z,iw,iz in reversed(tiers):
        for row in range(9,-1,-1):
            f=row/9;zz=tz+(z-tz)*f;half=tx+(w-tx)*f**1.35
            n=int(10+half*46)
            for c in range(n+1):
                x=-half+2*half*c/n;g=1-f*.45;l=.030+.016*R.random();a=x/max(half,.01)*.55
                col=(int((26+34*g)*(.8+.4*R.random())),int((118+62*g)*(.85+.25*R.random())),int((62+28*g)*(.8+.3*R.random())))
                z0=zz-.018*abs(x/max(half,.01));d.line([q(x,z0+.012),q(x+math.sin(a)*l*1.3,z0-l*math.cos(a))],fill=col,width=5*S)
        # valgus korruse alumisel serval
        pts=[q(-w+2*w*c/40,z-.004+(iz-z)*(1-abs(-1+2*c/40))**.8*.9) for c in range(41)];d.line(pts,fill=(170,222,150),width=4*S,joint='curve')
    d.rectangle([*q(-.17,.135),*q(.17,0)],fill=(122,78,44))
    for c in range(9):x=-.16+c*.04;d.line([q(x,.135),q(x+.006,0)],fill=(92,56,30),width=3*S)
    # silt
    f=lambda s:ImageFont.truetype('C:/Windows/Fonts/ariblk.ttf',s*S)
    x,y=q(0,.265);d.rounded_rectangle([x-170*S,y-46*S,x+170*S,y+46*S],30*S,fill=(250,247,232),outline=(196,160,74),width=6*S);d.text((x,y),'METSA LÕHN',font=f(42),fill=(14,92,50),anchor='mm')
    x,y=q(0,.075);d.text((x,y),'81',font=f(58),fill=(250,240,214),anchor='mm')
    for _ in range(26):
        z=R.uniform(.2,.9);x=R.uniform(-.55,.55)*(1-z);a,b=q(x,z);r=R.choice((3,4,5))*S;d.ellipse([a-r,b-r,a+r,b+r],fill=(232,244,226))
    o=[q(*p) for p in piir()];d.line(o+[o[0]],fill=(206,232,178),width=11*S,joint='curve')
    im.resize((W//2,H//2),Image.LANCZOS).save(os.path.join(OUT,'kuusk.png'))
def seat():
    im=Image.new('RGB',(512,512),(18,30,74));p=ImageDraw.Draw(im)
    for i in range(2600):
        x,y=random.random()*512,random.random()*512;c=random.choice(((46,84,170),(70,120,200),(28,48,110),(28,48,110),(190,70,60),(200,170,80)));l=2+random.random()*3;p.line([(x,y),(x+random.uniform(-l,l),y+random.uniform(-l,l))],fill=c,width=2)
    im.filter(ImageFilter.GaussianBlur(.5)).save(os.path.join(OUT,'juhikangas.png'))
seat()
freshener()
