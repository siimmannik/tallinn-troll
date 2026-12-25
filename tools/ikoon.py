# Draws the icon of the game: the front of a red and white tram under its wire. `k` makes the tram
# smaller where the phone cuts the picture to a shape of its own (maskable, and android/).
import os
from PIL import Image,ImageDraw
S=2048;u=S/100
def draw(k=1):
 im=Image.new('RGB',(S,S));d=ImageDraw.Draw(im);p=lambda x,y:((50+(x-50)*k)*u,(50+(y-50)*k)*u);w=lambda n:int(n*k*u)
 box=lambda a,b,c,e,r,f:d.rounded_rectangle([*p(a,b),*p(c,e)],r*k*u,fill=f)
 for y in range(S):d.line([(0,y),(S,y)],fill=tuple(int(a+(b-a)*y/S) for a,b in zip((52,150,224),(16,84,146))))
 d.rectangle([0,p(0,86)[1],S,S],fill='#2c3a43')
 for a,b in ((36,-24),(64,124)):d.line([p(a,86),p(b,156)],fill='#c9d4da',width=w(1.8))
 y=p(0,15)[1];d.line([(0,y),(S,y)],fill='#0d1a22',width=w(1.1))
 d.line([p(50,26),p(41,20.5),p(50,15)],fill='#0d1a22',width=w(1.5),joint='curve');d.line([p(43,15),p(57,15)],fill='#0d1a22',width=w(2.2))
 box(25,25,75,86,9,'#f4f6f2');box(25,60,75,86,7,'#d2342c');box(25,58,75,68,0,'#d2342c')
 box(29.5,37,70.5,59,4.5,'#10212c');d.polygon([p(33,57),p(43,39),p(49,39),p(39,57)],fill='#2a4a5c')
 box(36,28,64,34.5,1.8,'#181816');[box(39+i*4.2,29.7,41.6+i*4.2,32.8,.5,'#ffb13d') for i in range(6)]
 for x in (30.5,59.5):box(x,71,x+10,77,3,'#fff3c4')
 box(40,80.5,60,84,1.4,'#7c1a15');return im
def save(im,n,f):os.makedirs(os.path.dirname(f),exist_ok=True);im.resize((n,n),Image.LANCZOS).save(f,optimize=True)
full=draw();mask=draw(.86);small=draw(.66)
for n in (180,192,512):save(full,n,f'public/ikoon-{n}.png')
save(mask,512,'public/ikoon-mask.png')
res='android/app/src/main/res/'
for name,q in (('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)):save(small,int(108*q),res+f'mipmap-{name}/ikoon_ees.png')
save(full,512,res+'drawable-nodpi/algus.png')
