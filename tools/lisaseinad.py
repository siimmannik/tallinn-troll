# Walls that a line's list of houses leaves out although another line has them (found by looking from the road) are added
# to public/majad/liin<line>.json. python tools/lisaseinad.py <json {line: [[sheet, triangle, ...], ...]}>
import sys,json,gzip,struct
import numpy as np
def corners(i):
    b=gzip.open('public/majad/a%d.bin'%i).read();n,x0,y0,q=struct.unpack('<4i',b[:16])
    def col(o):a=np.frombuffer(b,np.uint8,2*n,o).astype(np.uint32);return np.cumsum(a[:n]+(a[n:]<<8),dtype=np.uint32)&65535
    return np.stack([x0/1e3+col(16)*q/1e3,y0/1e3+col(16+2*n)*q/1e3,col(16+4*n)*q/1e3],1).reshape(-1,3,3)
for line,rows in json.load(open(sys.argv[1])).items():
    if not rows:continue
    f='public/majad/liin%s.json'%line;d=json.load(open(f));by={s[0]:s for s in d['sheets']};want={}
    for i,t,*_ in rows:
        P=corners(i);w=want.setdefault(i,set());w.add(t)
        for o in(t-1,t+1):
            if 0<=o<len(P) and sum(min(np.abs(P[o]-c).max(1))<.05 for c in P[t])>=2:w.add(o)
    for i,w in want.items():
        s=by.get(i)
        if s and not s[1]:continue
        own=set()
        if s:
            at=0
            for k in range(0,len(s[1]),2):at+=s[1][k];own|=set(range(at,at+s[1][k+1]));at+=s[1][k+1]
        own|=w;runs=[];last=0
        for t in sorted(own):
            if runs and t==last:runs[-1]+=1
            else:runs+=[t-last,1]
            last=t+1
        if s:s[1]=runs
        else:
            c=corners(i)[sorted(w)].reshape(-1,3);x0,y0=np.floor(c.min(0)[:2]);x1,y1=np.ceil(c.max(0)[:2])
            # along the road as the houses round about
            near=[p for o in d['sheets'] for p in o[2] if p[2]<=x1 and p[4]>=x0 and p[3]<=y1 and p[5]>=y0]
            a=max(p[0] for p in near);b=min(p[1] for p in near)
            if b<=a:p=min(near,key=lambda p:(p[4]-p[2])*(p[5]-p[3]));a,b=p[:2]
            d['sheets'].append([i,runs,[[a,b,int(x0),int(y0),int(x1),int(y1)]]])
        print(line,i,sorted(w),'new' if not s else 'more')
    open(f,'w',newline='').write(json.dumps(d,separators=(',',':')))
