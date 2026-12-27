# An office house on Narva maantee stands on posts in the city's model, and nothing stood below: a ground floor of dark
# glass is set in under it, on sheet 473. python tools/alumine.py [out-dir]; run once, on the sheet as the city gave it.
import sys,json,gzip,struct,glob,os
import numpy as np
S='public/majad/';out=(sys.argv[1] if len(sys.argv)>1 else S).rstrip('/')+'/';I=473;OWN=76;N0=None
b=gzip.open(S+'a%d.bin'%I).read();n,X0,Y0,Q=struct.unpack('<4i',b[:16])
def col(o,l):a=np.frombuffer(b,np.uint8,2*l,o).astype(np.uint32);return np.cumsum(a[:l]+(a[l:]<<8),dtype=np.uint32)&65535
c=[col(16+k*n*2,n) for k in range(5)];g=col(16+n*10,n//3)
chain=[(2976.2,662.0),(2977.0,643.7),(3051.6,666.1),(3047.6,680.6)];top=3.9;v0,v1=45150,46100;rows=[]
u=[29000,34500,57500,53000]
for (a,b2,ua,ub) in zip(chain,chain[1:],u,u[1:]):
    TL,BL,BR,TR=(*a,top,ua,v0),(*a,-.01,ua,v1),(*b2,-.01,ub,v1),(*b2,top,ub,v0);rows+=[TL,BL,BR,BR,TR,TL]
r=np.array(rows);q=Q/1e3;new=[(r[:,0]-X0/1e3)/q,(r[:,1]-Y0/1e3)/q,(r[:,2]+1)/q,r[:,3],r[:,4]]
def pack(a):d=np.diff(np.concatenate([[0],a.astype(np.int64)]))&65535;return (d&255).astype(np.uint8).tobytes()+(d>>8).astype(np.uint8).tobytes()
C=[np.concatenate([x,np.round(y).astype(np.int64)]) for x,y in zip(c,new)];assert all(x.max()<65536 and x.min()>=0 for x in C);G=np.concatenate([g,np.full(len(rows)//3,g[OWN])]);m=n+len(rows)
with open(out+'a%d.bin'%I,'wb') as f:f.write(gzip.compress(struct.pack('<4i',m,X0,Y0,Q)+b''.join(pack(x) for x in C)+pack(G),9,mtime=0))
for f in glob.glob(S+'liin*.json'):
    d=json.load(open(f))
    for s in d['sheets']:
        if s[0]!=I or not s[1]:continue
        at=0;own=False
        for k in range(0,len(s[1]),2):at+=s[1][k];own|=at<=OWN<at+s[1][k+1];at+=s[1][k+1]
        if own:
            if at==n//3:s[1][-1]+=len(rows)//3
            else:s[1]+=[n//3-at,len(rows)//3]
            open(out+os.path.basename(f),'w',newline='').write(json.dumps(d,separators=(',',':')));print(f)
