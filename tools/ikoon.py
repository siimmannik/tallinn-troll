# Draws the icon of the game: the front of a red and white tram under its wire.
from PIL import Image,ImageDraw
S=2048;im=Image.new('RGB',(S,S),'#1b7fce');d=ImageDraw.Draw(im);u=S/100
box=lambda a,b,c,e,r,f:d.rounded_rectangle([a*u,b*u,c*u,e*u],r*u,fill=f)
for y in range(S):d.line([(0,y),(S,y)],fill=tuple(int(a+(b-a)*y/S) for a,b in zip((52,150,224),(16,84,146))))
d.polygon([(0,86*u),(S,86*u),(S,S),(0,S)],fill='#2c3a43')
for a,b in ((36,24),(64,76)):d.line([(a*u,86*u),(b*u,S)],fill='#c9d4da',width=int(1.8*u))
d.line([(0,15*u),(S,15*u)],fill='#0d1a22',width=int(1.1*u))
d.line([(50*u,26*u),(41*u,20.5*u),(50*u,15*u)],fill='#0d1a22',width=int(1.5*u),joint='curve');d.line([(43*u,15*u),(57*u,15*u)],fill='#0d1a22',width=int(2.2*u))
box(25,25,75,86,9,'#f4f6f2');box(25,60,75,86,7,'#d2342c');box(25,58,75,68,0,'#d2342c')
box(29.5,37,70.5,59,4.5,'#10212c');d.polygon([(33*u,57*u),(43*u,39*u),(49*u,39*u),(39*u,57*u)],fill='#2a4a5c')
box(36,28,64,34.5,1.8,'#181816');[box(39+i*4.2,29.7,41.6+i*4.2,32.8,.5,'#ffb13d') for i in range(6)]
for x in (30.5,59.5):box(x,71,x+10,77,3,'#fff3c4')
box(40,80.5,60,84,1.4,'#7c1a15')
for n in (180,192,512):im.resize((n,n),Image.LANCZOS).save(f'public/ikoon-{n}.png',optimize=True)
