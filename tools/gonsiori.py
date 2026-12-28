# Viru keskus ja selle galerii Gonsiori tänava kohal kõigil liinidel, kust sinna sõita saab: python tools/gonsiori.py
# Käib pärast faile tools/ruudud.py, tools/korval.py ja tools/viru.py; teine kord ei muuda enam midagi.
# 1. Majad. Seinad ja pildid on ühises hoidlas olemas (liin 5 näitab neid). Liinidele, mille nimekirjast need puuduvad, lisatakse viited.
# 2. Kõrgused. Liinidel 34 ja 44 tõmbas terminali põrand ka galerii aluse tänava kuni 3 m alla. Tänav saab tagasi ühise kõrguse;
#    terminal ise algab alles y 301 juurest.
import json,os,sys,gzip,struct,numpy as np
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
PUB=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public');STORE=os.path.join(PUB,'majad')
def sheet(i):
    b=gzip.decompress(open(os.path.join(STORE,'a%d.bin'%i),'rb').read());n,x0,y0,q=struct.unpack('<iiii',b[:16])
    col=lambda o:np.cumsum(np.frombuffer(b,'u1',n,o).astype(np.int64)|np.frombuffer(b,'u1',n,o+n).astype(np.int64)<<8)&65535
    return np.stack([x0/1e3+col(16)*q/1e3,y0/1e3+col(16+2*n)*q/1e3,col(16+4*n)*q/1e3],1).reshape(-1,3,3)
def shown(runs,n):
    on=np.zeros(n,bool)
    if not runs:on[:]=True;return on
    a=0
    for k in range(0,len(runs),2):a+=runs[k];on[a:a+runs[k+1]]=True;a+=runs[k+1]
    return on
def runs_of(on):
    e=np.nonzero(np.diff(np.r_[False,on,False]))[0];o=[];a=0
    for f,t in zip(e[::2],e[1::2]):o+=[int(f-a),int(t-f)];a=t
    return o
near=lambda t:(lambda c:(c[:,0]>1955)&(c[:,0]<2113)&(c[:,1]>262)&(c[:,1]<456))(t.mean(1))
cache={};get=lambda i:cache.setdefault(i,sheet(i))
other=json.load(open(os.path.join(STORE,'liin5.json')))
for NO in('16','24','36','40'):
    f=os.path.join(STORE,'liin%s.json'%NO);mine=json.load(open(f));own={s[0]:s for s in mine['sheets']};have=[np.zeros((1,3))];added=0
    for i,r,_ in mine['sheets']:t=get(i);have.append(t[shown(r,len(t))&near(t)].mean(1))
    have=cKDTree(np.concatenate(have))
    for i,r,_ in other['sheets']:
        t=get(i);j=np.nonzero(shown(r,len(t))&near(t))[0]
        if len(j):j=j[have.query(t[j].mean(1))[0]>.6]
        if not len(j):continue
        if i not in own:own[i]=[i,[],[]];mine['sheets'].append(own[i]);on=np.zeros(len(t),bool)
        else:on=shown(own[i][1],len(t))
        on[j]=True;added+=len(j);own[i][1]=runs_of(on);q=t[j][:,:,:2].reshape(-1,2)
        own[i][2].append([1000000,1000000,*np.floor(q.min(0)).astype(int).tolist(),*np.ceil(q.max(0)).astype(int).tolist()])
    mine['sheets'].sort(key=lambda s:s[0]);print('liin',NO,'majale lisatud kolmnurki',added)
    if added:json.dump(mine,open(f,'w',newline=''),separators=(',',':'))
def load(n):
    b=gzip.decompress(open(os.path.join(PUB,n),'rb').read());_,w,h,x0,y0,step,unit=struct.unpack('<4sHHhhHH',b[:16])
    grid=lambda o,w,h:np.cumsum(np.cumsum((np.frombuffer(b,'u1',w*h,o).astype(int)|np.frombuffer(b,'u1',w*h,o+w*h).astype(int)<<8).astype('<i2').reshape(h,w),0,dtype='<i2'),1,dtype='<i2').astype(float)
    L=[];low=grid(16,w,h)/unit;o=16+2*w*h
    while len(b)>o+8:
        ax,ay,mw,mh=struct.unpack('<hhHH',b[o:o+8]);per=struct.unpack('<H',b[o+8+2*mw*mh:o+10+2*mw*mh])[0] if len(b)>o+8+2*mw*mh else 20;L.append([o,ax,ay,mw,mh,per,grid(o+8,mw,mh)]);o+=10+2*mw*mh
    def at(x,y):
        z=map_coordinates(low,[(y-y0)/step,(x-x0)/step],order=3,mode='nearest',prefilter=False)
        for _,ax,ay,mw,mh,per,g in L:z=z+map_coordinates(g/per,[(y-ay)/4,(x-ax)/4],order=1,cval=0)
        return z
    return b,L,at
right=load('korgus.bin')[2]
for NO in('34','44'):
    n='korgus%s.bin'%NO;b,L,at=load(n);o,ax,ay,mw,mh,per,g=[q for q in L if q[1]<=2028 and q[2]<=250 and q[1]+4*q[3]>2120 and q[2]+4*q[4]>300][-1];x,y=np.meshgrid(ax+4.*np.arange(mw),ay+4.*np.arange(mh))
    # Täies ulatuses galerii all kuni selle põhjaseinani, servades 12 meetriga üle.
    side=lambda v,a,z,e:np.clip(np.minimum(v-a+e,z-v+e)/e,0,1);k=side(x,2040,2108,12)*np.where(y>297,0,np.clip((y-250)/12,0,1));on=k>0
    d=np.zeros(x.shape);d[on]=(right(x[on],y[on])-at(x[on],y[on]))*k[on]
    if np.abs(d[k==1]).max()*per<1.5:print(n,'on korras');continue
    v=np.round(g+d*per).astype('<i2');c=v.copy();c[:,1:]-=v[:,:-1];q=c.copy();q[1:]-=c[:-1]
    raw=b[:o+8]+q.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+b[o+8+2*mw*mh:];open(os.path.join(PUB,n),'wb').write(gzip.compress(raw,9,mtime=0));print(n,'tänav tõusis kuni %.2f m'%d.max())
