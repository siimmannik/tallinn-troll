# Kõrvaltänavad, kus trammirööpad on sõiduteel (Jaan Poska, Tondi): python tools/roopalt.py [T1 T3 …] (pärast liiklus.py-d, enne nurgad.mjs-i)
# OpenStreetMapi telg käib seal mööda rööpaid ja autod sõitsid pool keret trammi sees; siin nihutatakse nende rada rööpast vaba asfaldi peale.
import json,math,os,sys
import numpy as np
from shapely.geometry import Point,Polygon
from shapely.ops import unary_union
from shapely.prepared import prep
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));CLEAR=3.2
for NO in sys.argv[1:] or ('T1','T2','T3','T4','T5','T6'):
    f=os.path.join(ROOT,'public','liiklus%s.json'%NO);load=lambda n:json.load(open(os.path.join(ROOT,'public',n),encoding='utf8'));D=load('liiklus%s.json'%NO);K=load('kaart%s.json'%NO);C=load('linn%s.json'%NO)
    rails=[np.stack([K['paths'][k]['x'],K['paths'][k]['y']],1) for k in K['streets']]
    road=prep(unary_union([Polygon(list(zip(p[0][::2],p[0][1::2])),[list(zip(r[::2],r[1::2])) for r in p[1:]]).buffer(.15) for c in C['cells'] for p in c['asphalt']]));n=0
    for list_ in D['side'].values():
        for e in list_:
            p=np.reshape(e['xy'],(-1,2)).astype(float);h=np.arctan2(np.gradient(p[:,1]),np.gradient(p[:,0]));right=np.stack([np.sin(h),-np.cos(h)],1);want=np.zeros(len(p));on=np.zeros(len(p),bool)
            for i,q in enumerate(p):
                # Kus rööbas on: positiivne on rajast paremal.
                near=None
                for r in rails:
                    d=np.hypot(*(r-q).T);j=int(d.argmin());a,b=r[max(0,j-1)],r[min(len(r)-1,j+1)]
                    if d[j]<CLEAR-.2 and abs(math.sin(math.atan2(b[1]-a[1],b[0]-a[0])-h[i]))<.3 and (near is None or d[j]<abs(near)):near=float((r[j]-q)@right[i])
                if near is None:continue
                on[i]=True;fits=lambda o:all(road.contains(Point(q+right[i]*(o+u))) for u in(-1,1))
                # Samale poole rööbast, kus rada juba on; kui seal ruumi pole, siis nii kaugele kui saab.
                way=-1 if near>0 else 1
                for clear in(CLEAR,2.9,2.6,2.3):
                    o=near+way*clear
                    if fits(o):want[i]=o;break
            # Ainult pikk ühine lõik, mitte ristumine või pööre.
            if on.sum()*2<60:continue
            known=np.nonzero(want)[0]
            if not len(known):continue
            for i in np.nonzero(on&(want==0))[0]:want[i]=want[known[abs(known-i).argmin()]]
            g=np.exp(-.5*(np.arange(-8,9)/3.5)**2);g/=g.sum();o=np.convolve(np.pad(want,8,'edge'),g,'valid');n+=1
            print(NO,'out' if e['out'] else 'in',e['s'],'rööbastel',int(on.sum())*2,'m, nihe',round(float(np.abs(o).max()),1),'m');p+=right*o[:,None];e['xy']=[round(float(v),2) for v in p.ravel()]
    if n:json.dump(D,open(f,'w'),separators=(',',':'))
