# Pakib istuvad reisijad ühte faili ja ühele pildile: python pakkimine.py <rocketboxi kaust> <vahekaust>
# Vorming on sama mis public/street/people.bin (vt src/actors.js readModels).
import sys,os,glob,gzip,struct,json
import numpy as np
from PIL import Image
root,src=sys.argv[1:3];OUT=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'public','cast')
files=sorted(glob.glob(os.path.join(src,'*.npz')));names=sorted({os.path.basename(f)[:-6] for f in files});COL=2;W=COL*1024;H=(len(names)+COL-1)//COL*512
tel=[];atlas=Image.new('RGBA',(W,H),(60,52,46,255));buf=b''
# Iga inimene: keha 512, pea 384 ja läbipaistvad juuksed-ripsmed 128 pikslit lai
slot={'body':(0,512),'head':(512,384),'opacity':(896,128)}
for i,name in enumerate(names):
    X,Y=i%COL*1024,i//COL*512;d=np.load(os.path.join(src,name+'_0.npz'),allow_pickle=True);kind=[]
    for m in d['mats']:
        k=next((k for k in slot if k in str(m).lower()),None) or 'body';kind.append(k);c=sorted(glob.glob(os.path.join(root,name,str(m)+'*color.tga')),key=len) or sorted(glob.glob(os.path.join(root,name,'*'+k+'*color.tga')))
        if not c:print('pilti ei ole',name,m);continue
        im=Image.open(c[0]).convert('RGBA');w=slot[k][1]
        if k!='opacity':im.putalpha(255)
        else:
            a=np.asarray(im).astype(float);solid=a[...,3]>100;a[~solid,:3]=a[solid][:,:3].mean(0) if solid.any() else 60;im=Image.fromarray(a.astype('u1'))
        atlas.paste(im.resize((w,512),Image.LANCZOS),(X+slot[k][0],Y))
    for f in sorted(glob.glob(os.path.join(src,name+'_?.npz'))):
        d=np.load(f,allow_pickle=True);p=d['p'];uv=d['uv']-np.floor(d['uv']);m=d['m'];off=np.array([slot[kind[j]][0] for j in m]);wd=np.array([slot[kind[j]][1] for j in m])
        U=np.stack([(X+off+1.5+uv[:,0]*(wd-3))/W,(Y+1.5+(1-uv[:,1])*509)/H],1);low=p[:,2].min();lift=max(0,.53-(float(d['hip'])-low));c=(p[:,0].min()*0,0)
        q=np.stack([p[:,0],p[:,2]-low+lift,-p[:,1]],1);n=np.stack([d['n'][:,0],d['n'][:,2],-d['n'][:,1]],1)
        t=d['tel'];tel.append([i,int(f[-5]),[[round(float(v),3) for v in (t[0][0],t[0][2]-low+lift,-t[0][1])]]+[[round(float(v),3) for v in (a[0],a[2],-a[1])] for a in t[1:]] if np.abs(t).sum() else None]);rec=np.concatenate([np.round(q*10000),np.round(n*60),np.round(U*8192)],1).astype(int);_,first,inv=np.unique(rec,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
        buf+=struct.pack('<II',len(first),len(inv))+np.round(q[first]*10000).astype('<i2').tobytes()+np.clip(np.round(n[first]*127),-127,127).astype('i1').tobytes()+np.round(np.clip(U[first],0,1)*65535).astype('<u2').tobytes()+inv.astype('<u2').tobytes();print(os.path.basename(f),len(first),len(inv)//3,'kõrgus',round(q[:,1].max(),2),'tõste',round(lift,2))
json.dump(tel,open(os.path.join(OUT,'..','..','src','telefonid.json'),'w'),separators=(',',':'));open(os.path.join(OUT,'istujad.bin'),'wb').write(gzip.compress(buf,9));atlas.save(os.path.join(OUT,'istujad.webp'),quality=82,method=6);print(len(files),'võrku',W,H,[os.path.getsize(os.path.join(OUT,f))//1000 for f in('istujad.bin','istujad.webp')],'kB')
