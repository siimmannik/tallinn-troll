# Paints over one blemish on sheet 522 (Müürivahe, opposite the cinema Sõprus): a broken drawing that came with the city's photograph.
# Run once on the sheet of 5.41.0: python tools/seinad/laik522.py <out.webp>
from PIL import Image,ImageFilter
import numpy as np,io,sys
src=Image.open('public/majad/a522.webp');a0=src.getchannel('A') if src.mode=='RGBA' else None
im=np.array(src.convert('RGB')).astype(float);X,Y=602,480;P=im[Y:Y+111,X:X+488].copy();N=P.copy()
x0,x1,y0,y1=200,392,44,111;cols=list(range(155,186));seq=cols+cols[::-1]
for k,x in enumerate(range(x0,x1)):N[:,x]=P[:,seq[k%len(seq)]]
N[107:]=N[104:107].mean(0)
low=np.array(Image.fromarray(N[y0:y1,x0:x1].astype('uint8')).filter(ImageFilter.GaussianBlur(4))).astype(float)
N[y0:y1,x0:x1]+=low.mean(1,keepdims=True)-low
N[44:78,226:231]=P[34:44,226:231].mean(0)
for a,b in((245,270),(307,325)):N[46:68,a:b]=np.array(Image.fromarray(P[46:68,190:207].astype('uint8')).resize((b-a,22)))
N[46:84,347:373]=P[46:84,390:416]
N[96:111,384:444]=N[92:96,384:444].mean(0)
m=np.zeros(P.shape[:2]);m[46:80,214:373]=1;m[80:111,200:373]=1;m[84:111,372:390]=1;m[98:111,384:444]=1
m=np.array(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)))[...,None]/255
im[Y:Y+111,X:X+488]=P*(1-m)+N*m;out=Image.fromarray(np.clip(im,0,255).astype('uint8'))
if len(sys.argv)>2:out.crop((X,Y,X+488,Y+112)).resize((1464,336)).save(sys.argv[2])
if a0:out.putalpha(a0)
out.save(sys.argv[1],'WEBP',quality=84,method=6)
