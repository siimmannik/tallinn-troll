# Päris majad liinist kõrvale jäävale tänavale: python tools/korval.py hariduse 24 83 81
# Enne: majad_lae.py 0 hariduse, majad.py hariduse, korgus.py hariduse ja ruudud.py hariduse (majad, mida ühelgi liinil veel ei ole).
# Iga nimetatud liin saab ala kastmajade asemel need, mis hoidlas (public/majad) olemas on: oma ala pakist või teistelt liinidelt.
# Need laaditakse alles siis, kui troll ise on lähedal (src/lehed.js, OFF). Teist korda käivitades ei juhtu midagi.
import json,os,sys
import numpy as np
from shapely.geometry import Point,Polygon,box
from shapely.strtree import STRtree
from shapely.ops import unary_union
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kesk import ALAD
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(ROOT,'public');STORE=os.path.join(PUB,'majad');OFF=1000000;LINES=('81','84','83','72','24')
# Suured puud, mis kaardilt puuduvad: kohad ortofotolt.
TREES={'hariduse':[(1299.5,-357.5),(1304.3,-366.5),(1310,-375),(1316,-381),(1323,-395),(1288,-370),(1281,-364.5),(1232.5,-293.5),(1244.5,-318)]}
load=lambda f:json.load(open(f,encoding='utf8'))
def boxes(no,area):
    """Liini kastmajad alal: (nimekiri, number, põhiplaan)."""
    C=load(os.path.join(PUB,'linn%s.json'%('' if no=='81' else no)));M=load(os.path.join(STORE,'liin%s.json'%no));o=[]
    for key,L in(('fill',C['houses']),('far',C['distant'])):
        for i in M[key]:
            q=Polygon(np.array(L[i]['p'] if key=='fill' else L[i][:-1]).reshape(-1,2)).buffer(0)
            if not q.is_empty and area.contains(q.representative_point()):o.append((key,i,q))
    return o
def photographed(no,area):
    """Kõik pildiga kolmnurgad alal: leht, number lehel ja keskpunkt."""
    from ruudud import sheet_read,shown
    o=[]
    for i,runs,parts in load(os.path.join(STORE,'liin%s.json'%no))['sheets']:
        x0,y0,x1,y1=area.bounds
        if not any(a[2]<x1 and a[4]>x0 and a[3]<y1 and a[5]>y0 for a in parts):continue
        V,at,q,_=sheet_read(os.path.join(STORE,'a%d.bin'%i));P=V[:,:,:3]*q+at;k=np.nonzero(shown(runs,len(V))&(P[:,:,0].min(1)<x1)&(P[:,:,0].max(1)>x0)&(P[:,:,1].min(1)<y1)&(P[:,:,1].max(1)>y0))[0];o.append((i,k,P[k],len(V)))
    return o
def missing(name):
    """Kastmajad, mida ei ole pildiga ühelgi liinil."""
    area,line=ALAD[name];have=[]
    for no in LINES:
        for _,_,P,_ in photographed(no,area):
            A=np.abs(np.cross(P[:,1,:2]-P[:,0,:2],P[:,2,:2]-P[:,0,:2]))/2;have+=[Polygon(t).buffer(.02) for t in P[A>.05][:,:,:2]]
    S=STRtree(have);return [q for _,_,q in boxes(line,area) if unary_union([have[j] for j in S.query(q)]).intersection(q).area<.3*q.area]
if __name__=='__main__':
    from ruudud import runs_of,shown
    name=sys.argv[1];area,_=ALAD[name];own=os.path.join(STORE,'liin%s.json'%name);pool={}
    for no in ([name] if os.path.exists(own) else [])+list(LINES):
        for i,k,P,n in photographed(no,area):
            old=pool.get(i);on=np.zeros(n,bool);on[k]=True;Q=np.zeros((n,3,3));Q[k]=P
            if old is None:pool[i]=[on,Q]
            else:new=on&~old[0];old[1][new]=Q[new];old[0]|=on
    for no in sys.argv[2:]:
        f=os.path.join(STORE,'liin%s.json'%no);L=load(f);have={s[0]:s for s in L['sheets']};todo=boxes(no,area);tris=0;done=[]
        # Maja on olemas, kui katus katab põhiplaani; tema seinad on põhiplaani servas.
        flat=[];src=[]
        for i,(on,Q) in pool.items():
            for j in np.nonzero(on)[0]:
                t=Q[j];a=abs(np.cross(t[1,:2]-t[0,:2],t[2,:2]-t[0,:2]))/2
                if a>.05:flat.append(Polygon(t[:,:2]).buffer(.02))
        S=STRtree(flat);good=[]
        for key,i,q in todo:
            if unary_union([flat[j] for j in S.query(q)]).intersection(q).area>.5*q.area:good.append((key,i,q))
        zone=unary_union([q.buffer(1.6) for *_,q in good]);from_=unary_union([q for *_,q in todo if not any(q is g[2] for g in good)] or [Point(1e7,1e7)])
        from shapely.prepared import prep
        z=prep(zone);picked={}
        for i,(on,Q) in pool.items():
            k=[j for j in np.nonzero(on)[0] if z.contains(Point(Q[j][:,:2].mean(0)))]
            if i in have:seen=shown(have[i][1],len(on));k=[j for j in k if not seen[j]]
            if k:picked[i]=k
        for i,k in picked.items():
            on,Q=pool[i];p=Q[k][:,:,:2].reshape(-1,2);part=[OFF,OFF,*np.floor(p.min(0)).astype(int).tolist(),*np.ceil(p.max(0)).astype(int).tolist()];tris+=len(k)
            if i in have:s=shown(have[i][1],len(on)).copy();s[k]=True;have[i][1]=runs_of(s);have[i][2].append(part)
            else:s=np.zeros(len(on),bool);s[k]=True;L['sheets'].append([i,runs_of(s),[part]])
        for key,i,_ in good:L[key].remove(i)
        g=os.path.join(PUB,'linn%s.json'%('' if no=='81' else no));C=load(g);new=[list(t) for t in TREES.get(name,()) if min(np.hypot(a-t[0],b-t[1]) for a,b in C['trees'][:C['omad']])>.5]
        if new:
            # Kaardistatud puud on nimekirja alguses; lähedal, teel või kõnniteel olev oletatud puu jääb ära.
            hard=unary_union([Polygon(np.array(p[0]).reshape(-1,2),[np.array(h).reshape(-1,2) for h in p[1:]]).buffer(.3) for c in C['cells'] if area.buffer(5).intersects(box(c['i']*C['cell'],c['j']*C['cell'],(c['i']+1)*C['cell'],(c['j']+1)*C['cell'])) for p in c['asphalt']+c['walk']])
            keep=[i for i,(a,b) in enumerate(C['trees']) if i<C['omad'] or min(np.hypot(a-x,b-y) for x,y in new)>3.5 and not(area.contains(Point(a,b)) and hard.contains(Point(a,b)))];kind=C['liigid'];C['trees']=new+[C['trees'][i] for i in keep];C['liigid']='l'*len(new)+''.join(kind[i] for i in keep);C['omad']+=len(new)
            json.dump(C,open(g,'w',encoding='utf8',newline=''),ensure_ascii=False,separators=(',',':'));print('puid juurde',len(new))
        L['sheets'].sort(key=lambda s:s[0]);json.dump(L,open(f,'w',newline=''),separators=(',',':'));print('liin',no,'kaste',len(todo),'asendatud',len(good),'lehti',len(picked),'uusi',len([i for i in picked if i not in have]),'kolmnurki',tris,'KB',round(sum(os.path.getsize(os.path.join(STORE,'a%d.webp'%i)) for i in picked if i not in have)/1e3))
