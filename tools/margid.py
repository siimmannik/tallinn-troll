# Pika bussi ja pika trolli oma number, numbrimärk ja tüüp: python tools/margid.py [kaust ajutiste piltide jaoks]
# Joonistab lehed kaks korda (varvid.py ja solaris_varvid.py, teine kord PIKK=1 kombel), leiab kohad, mis erinevad,
# ja paneb need ühele väikesele lehele margid.png, mis läheb mudelifaili kaasa. Kuhu mis tükk käib, on failis src/margid.js.
import os,subprocess,sys,tempfile
import numpy as np
from PIL import Image,ImageFilter
SIIN=os.path.dirname(os.path.abspath(__file__));TEX=os.path.join(os.path.dirname(SIIN),'troll3d','tekstuurid')
AJ=sys.argv[1] if len(sys.argv)>1 else tempfile.mkdtemp()
def tykid(a,b):
    # Erinevad kohad kastidena; lähestikku olevad tähed kuuluvad kokku
    d=np.abs(a.astype(int)-b.astype(int)).max(2)>6;out=[]
    if not d.any():return out
    m=np.asarray(Image.fromarray((d*255).astype('uint8')).filter(ImageFilter.MaxFilter(41)))>0;left=m.copy()
    while left.any():
        y,x=np.argwhere(left)[0];x0,x1,y0,y1=x,x+1,y,y+1
        while True:
            q=(max(0,x0-1),x1+1,max(0,y0-1),y1+1);s=np.argwhere(m[q[2]:q[3],q[0]:q[1]]);n=(q[0]+s[:,1].min(),q[0]+s[:,1].max()+1,q[2]+s[:,0].min(),q[2]+s[:,0].max()+1)
            n=(min(n[0],x0),max(n[1],x1),min(n[2],y0),max(n[3],y1))
            if n==(x0,x1,y0,y1):break
            x0,x1,y0,y1=n
        left[y0:y1,x0:x1]=False;s=np.argwhere(d[y0:y1,x0:x1])
        if len(s):out.append([int(v) for v in(max(0,x0+s[:,1].min()-6),max(0,y0+s[:,0].min()-6),min(a.shape[1],x0+s[:,1].max()+7),min(a.shape[0],y0+s[:,0].max()+7))])
    return out
def leht(script,kaust,key):
    ut=os.path.join(AJ,key);os.makedirs(ut,exist_ok=True)
    subprocess.run([sys.executable,os.path.join(SIIN,script)],check=True);subprocess.run([sys.executable,os.path.join(SIIN,script)],check=True,env={**os.environ,'PIKK':ut})
    P=[]
    for f in sorted(os.listdir(ut)):
        if not f.endswith('.png') or f[:-4].endswith(('_n','_r')):continue
        a,b=(Image.open(os.path.join(k,f)).convert('RGB') for k in(kaust,ut));P+=[(f[:-4],a.size,r,b.crop(r)) for r in tykid(np.asarray(a),np.asarray(b))]
    P.sort(key=lambda p:-p[3].size[1]);W=512;x=y=h=0;at=[]
    for n,s,r,i in P:
        assert i.size[0]<=W,(n,r)
        if x+i.size[0]>W:x=0;y+=h;h=0
        at.append((n,s,r,x,y,i));x+=i.size[0];h=max(h,i.size[1])
    H=2**int(np.ceil(np.log2(y+h)));s=Image.new('RGB',(W,H),(128,128,128))
    for n,_,r,X,Y,i in at:s.paste(i,(X,Y))
    s.save(os.path.join(kaust,'margid.png'));o={}
    for n,(w,hh),r,X,Y,i in at:o.setdefault(n,[]).append([round(v,5) for v in(X/W,Y/H,i.size[0]/W,i.size[1]/H,r[0]/w,r[1]/hh,i.size[0]/w,i.size[1]/hh)])
    print(key,(W,H),{k:len(v) for k,v in o.items()});return o
import json
out={'s18':leht('solaris_varvid.py',os.path.join(TEX,'solaris'),'s18'),'18':leht('varvid.py',TEX,'18')}
with open(os.path.join(os.path.dirname(SIIN),'src','margid.js'),'w',encoding='utf8',newline='\n') as f:
    f.write('// Written by tools/margid.py. What the long vehicles have of their own (number, plate, type): pieces of the picture\n// "margid" in the model file and where they go, as parts of the width and height: from x, y, w, h, to x, y, w, h.\nexport const marks={\n')
    f.write(',\n'.join(" '%s':{%s}"%(k,','.join('%s:%s'%(n,json.dumps(v,separators=(',',':'))) for n,v in o.items())) for k,o in out.items())+'\n}\n')
