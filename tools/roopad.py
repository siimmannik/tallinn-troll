# Trammi kaks rööpapaari teineteisest päris kaugusele: python tools/roopad.py T3 (kohe pärast kaart.py T3)
# OpenStreetMapis on need kohati alla 2,5 m vahega, aga kaks 2,4 m laiust trammi peavad teineteisest mööda mahtuma.
# Kus vahe on alla 3,15 m, nihkuvad mõlemad sujuvalt väljapoole; pöörderingid, kus rööpad on ühised, jäävad paigale.
import json,os,sys,math
import numpy as np
from scipy.ndimage import gaussian_filter1d,maximum_filter1d
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));WIDE=3.15
for no in sys.argv[1:]:
    f=os.path.join(ROOT,'public','kaart%s.json'%no);K=json.load(open(f,encoding='utf8'));P=[K['paths'][no+k] for k in 'vt'];XY=[np.stack([p['x'],p['y']],1).astype(float) for p in P]
    for turn in range(4):
        out=[]
        for a,b in((0,1),(1,0)):
            A,B=XY[a],XY[b];g=np.gradient(A,axis=0);g/=np.hypot(*g.T)[:,None];d,i=cKDTree(B).query(A);h=np.gradient(B,axis=0)[i];h/=np.hypot(*h.T)[:,None];v=B[i]-A;off=v[:,0]*g[:,1]-v[:,1]*g[:,0]
            need=np.where((np.abs(off)>2.2)&(np.abs(off)<WIDE)&((g*h).sum(1)<-.8),(WIDE-np.abs(off))/2,0);w=gaussian_filter1d(maximum_filter1d(need,15),6);w=np.maximum(w,0);w[:15]=w[-15:]=0
            out.append((A-np.stack([g[:,1],-g[:,0]],1)*(np.sign(off)*w)[:,None],w.max()))
        XY=[o[0] for o in out]
        if max(o[1] for o in out)<.02:break
    d,_=cKDTree(XY[1]).query(XY[0]);print(no,'väikseim vahe väljaspool ringe %.2f'%d[d>2.2].min(),'ringe',turn+1,'nihe kuni %.2f'%max(np.hypot(*(np.array([p['x'],p['y']]).T-q).T).max() for p,q in zip(P,XY)))
    for p,q in zip(P,XY):p['x']=[round(v,2) for v in q[:,0].tolist()];p['y']=[round(v,2) for v in q[:,1].tolist()]
    json.dump(K,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
