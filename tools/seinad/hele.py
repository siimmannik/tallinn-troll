# Last pass over the sheets: hele.py <mended dir> <out dir> <processes> [sheets]. Walls photographed in deep shade are made lighter, the hand-picked ones
# (sund.json) drawn anew. Writes every sheet that differs from the one in public/majad (a mended one is copied when nothing more is done), and hele.txt.
import sys,os,io,re,glob,json,shutil,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));os.environ.setdefault('OMP_NUM_THREADS','1')
HAND={}
for r in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/sund.json')):HAND.setdefault(r[0],[]).append(r)
def lift(q,m,sure,most=999.):
    """m: colour of that side of the house, sure: how surely it lies in the shade, most: how light the sunny side of the same house is"""
    import numpy as np
    g=float(m.mean());cold=min(1.,max(0.,(min(m[1],m[2])-m[0])/max(g,1)/.10));t=min(g*(1.6+.6*cold),g+(.5+.28*cold)*max(0,146-g));t=min(g+(t-g)*sure,max(g,most));c=.7*sure*cold;a=q*(1+c*(g/np.maximum(m,1)-1));e=np.log(t/255)/np.log(max(g,4)/255);return np.clip(np.clip(a/255,0,1)**e*255,0,255)
def one(a):
    i,src,out=a;t0=time.time()
    try:
        import cv2,numpy as np;cv2.setNumThreads(1)
        from lehed import tris,walls,houses,straight,cover,Image,S
        from paranda import drawn,grainy,tone,Wall
        from paike import sun
        f=src+'/a%d.webp'%i;done=os.path.exists(f);f=f if done else S+'a%d.webp'%i;pic=Image.open(f);im=np.asarray(pic.convert('RGB')).astype(np.float32).copy();H,Wd=im.shape[:2];P,U,h=tris(i);W=walls(P,U,Wd,H,1);n=0;K=np.array([Wd/65535,H/65535])
        def region(w):
            q=(U[w['t']]*K).reshape(-1,2);x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-3,0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+4,[Wd,H]);m=np.zeros((y1-y0,x1-x0),np.uint8)
            for a in w['t']:cv2.fillConvexPoly(m,np.round((U[a]*K-.5-[x0,y0])*16).astype(np.int32),1,cv2.LINE_8,4)
            return x0,y0,x1,y1,m
        lit=np.zeros((H,Wd),bool);ho=houses(P);sides={}
        for w in W:
            x0,y0,x1,y1,m=region(w);p=im[y0:y1,x0:x1][m>0]
            if len(p)<30:continue
            c=np.median(p,0);L=sides.setdefault(ho[w['t'][0]],[]);s=next((s for s in L if s['n']@w['n']>.92),None)
            if s is None:s=dict(n=w['n'],w=[]);L.append(s)
            s['w'].append((w,c,float(np.percentile(p@np.float32([.21,.72,.07]),97)),w['area']))
        for L in sides.values():
            for s in L:
                A=np.array([a for *_,a in s['w']]);s['c']=np.average([c for _,c,_,_ in s['w']],0,A);s['top']=float(np.average([t for _,_,t,_ in s['w']],0,A));s['a']=A.sum();x,y=s['w'][0][0]['mid'][:2]
                z=sun(x,y);s['face']=float(np.cos(np.arctan2(s['n'][1],s['n'][0])-np.radians(z[0]))) if z and z[1]>.2 else None
            fair=[s for s in L if s['face'] is not None and s['face']>.3 and s['a']>25];most=max((float(s['c'].mean()) for s in fair),default=999.)*.93
            for s in L:
                c=s['c'];g=c.mean();blue=c[2]>c[1]*1.2
                # where the sun falls there are bright points: such a wall is dark by its paint
                sure=min(1.,max(0.,(195-s['top'])/45))
                if s['face'] is None:sure*=0 if blue else .7
                elif s['face']>.3:sure*=.2*(not blue)
                # hardly any wall is that dark by shade alone
                sure*=min(1.,max(.25,(g-32)/34))*(.4 if blue else 1.)
                if g>=118 or sure<.05:continue
                for w,*_ in s['w']:
                    x0,y0,x1,y1,m=region(w);z=im[y0:y1,x0:x1];m=(cv2.dilate(m,np.ones((3,3),np.uint8))>0)&~lit[y0:y1,x0:x1];z[m]=lift(z[m],c,sure,most if s['face'] is not None and s['face']<=.3 else 999.);lit[y0:y1,x0:x1]|=m;n+=w['area']
        for _,t,kind,ink in HAND.get(i,()):
            w=next((w for w in W if t in list(w['t'])),None)
            if w is None or kind=='light':continue
            k=w['dens'];q,M=straight(np.clip(im,0,255).astype(np.uint8),w);own=cover(P,w,k,q.shape)>0
            if ink is None:
                G=[]
                for x in W:
                    if ho[x['t'][0]]==ho[t] and x is not w and x['area']>15:
                        b,_=straight(np.clip(im,0,255).astype(np.uint8),x);c=tone(b.astype(np.float32),cover(P,x,x['dens'],b.shape)>0,x['dens'])
                        if c is not None:G.append((c,x['area']))
                ink=np.average([c for c,_ in G],0,[a for _,a in G]) if G else np.array([188,180,164.])
            ink=np.asarray(ink,np.float32);new=drawn(Wall(q,np.zeros_like(own),own,k,w['v1']),ink,int(abs(w['mid'][0]*10))) if kind=='drawn' else np.clip(grainy(np.broadcast_to(ink,q.shape).astype(np.float32).copy(),k,3),0,255)
            x0,y0,x1,y1,m=region(w);T=M.copy();T[:,2]-=[x0,y0];z=cv2.warpAffine(new.astype(np.float32),T,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);m=cv2.dilate(m,np.ones((5,5),np.uint8))>0;im[y0:y1,x0:x1][m]=z[m];n+=w['area']
        if n<4:
            if done:shutil.copyfile(f,out+'/a%d.webp'%i)
            return i,int(done),0,os.path.getsize(f),os.path.getsize(f),time.time()-t0,''
        g=Image.fromarray(np.clip(im,0,255).astype(np.uint8));n0=os.path.getsize(S+'a%d.webp'%i)
        if pic.mode=='RGBA':g.putalpha(pic.getchannel('A'))
        for q in(78,72,66,60,54):
            b=io.BytesIO();g.save(b,'WEBP',quality=q,method=5)
            if b.tell()<n0*1.06:break
        open(out+'/a%d.webp'%i,'wb').write(b.getvalue());return i,2,round(n),n0,b.tell(),time.time()-t0,''
    except Exception as e:
        import traceback;return i,-1,0,0,0,time.time()-t0,traceback.format_exc()[-400:].replace('\n',' | ')
if __name__=='__main__':
    src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True);log=out+'/hele.txt'
    ids=[int(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else sorted(int(re.findall(r'a(\d+)\.bin',f)[0]) for f in glob.glob('public/majad/a*.bin'))
    if len(sys.argv)<5 and os.path.exists(log):have={int(l.split()[0]) for l in open(log) if l.split()[1]!='-1'};ids=[i for i in ids if i not in have]
    from multiprocessing import Pool
    with Pool(int(sys.argv[3]),maxtasksperchild=20) as p,open(log,'a') as L:
        for r in p.imap_unordered(one,[(i,src,out) for i in ids]):L.write('%d %d %d %d %d %.1f %s\n'%r);L.flush()
