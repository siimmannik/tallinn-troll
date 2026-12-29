# Liini 73 kõrgused ida poole laiemaks, et sadam ja Reidi tee mahuksid peale: python tools/laiem.py
# Uued veerud tulevad liini 40 failist (sama samm), lõuna pool sellest jääb serva kõrgus. Teine kord ei muuda enam midagi.
import gzip,os,struct,numpy as np
PUB=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public');EAST=4208
def read(n):
    b=gzip.decompress(open(os.path.join(PUB,'korgus%s.bin'%n),'rb').read());w,h,x,y,s,u=struct.unpack('<HHhhHH',b[4:16]);c=np.frombuffer(b,'u1',2*w*h,16).reshape(2,-1);q=(c[0].astype('u2')|c[1].astype('u2')<<8).astype('<i2').reshape(h,w).astype(np.int64)
    return np.cumsum(np.cumsum(q,0),1).astype('<i2').astype(np.int64),x,y,s,u,b[16+2*w*h:]
a,x,y,s,u,tail=read('73');b,X,Y,S,U,_=read('40');assert (s,u)==(S,U) and (x-X)%s==0 and (y-Y)%s==0
h,w=a.shape;n=(EAST-x)//s+1
if n<=w:print('korgus73.bin on korras')
else:
    c=np.arange(w,n);row=np.clip((y+np.arange(h)*s-Y)//s,0,b.shape[0]-1);col=(x+c*s-X)//s;new=b[row][:,col]
    seam=a[:,-1]-b[row,(x+(w-1)*s-X)//s];new=np.rint(new+seam[:,None]*np.clip(1-(c-w+1)/12,0,1)).astype(np.int64);print('õmblus kuni m',abs(seam).max()/u,'keskmine',abs(seam).mean()/u)
    out=np.concatenate([a,new],1);d=out.copy();d[:,1:]-=out[:,:-1];dd=d.copy();dd[1:]-=d[:-1]
    raw=struct.pack('<4sHHhhHH',b'KORG',n,h,x,y,s,u)+dd.astype('<i2').view('u1').reshape(-1,2).T.tobytes()+tail;f=os.path.join(PUB,'korgus73.bin');open(f,'wb').write(gzip.compress(raw,9,mtime=0));t=read('73');assert (t[0]==out).all() and t[5]==tail;print('korgus73.bin',n,'x',h,os.path.getsize(f))
