# Rattarajad ja rattateed liinide ääres: python tools/rattarajad.py eesti.osm.pbf [81|84|...] (viimasena, pärast kaart.py-d ja rattateed.py-d)
# Geofabriku OpenStreetMapi väljavõttest. Kirjutab
#  public/rattad.json: iga linna iga sõidu kohta (meetrites piki telge)
#   rada  [algus, lõpp, laius, punane] sõiduteel joonega eraldatud rajad liikumissuunas paremal
#   tee   [algus, samm, kaugus…] eraldi rattatee kaugus sõidutee servast iga sammu järel
#   keeld [algus, lõpp] rattaga ei tohi
#  public/linn{N}.json: rajale vajalik asfalt sõidutee välisservas (sõidurajad jäävad, kus nad on) ja puuduvad rattateed võtmes "cycle":
#   jalgratta- ja jalgtee ühisel pinnal on negatiivse laiusega.
import json,os,re,sys,collections
import numpy as np
from scipy.spatial import cKDTree
from shapely.geometry import LineString,Polygon,Point,box
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOWNS=[n for n in sys.argv[2:]] or ['81','84','83','72','24','5','2','16','36','63','11','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44']
read=lambda n:json.load(open(os.path.join(ROOT,'public',n),encoding='utf8'))
def write(n,d):json.dump(d,open(os.path.join(ROOT,'public',n),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
last=lambda no:'' if no=='81' else no
maps={no:read('kaart%s.json'%last(no)) for no in TOWNS}
def ways(src):
    if src.endswith('.json'):return json.load(open(src,encoding='utf8'))
    import osmium
    near=cKDTree(np.concatenate([np.array([p['x'],p['y']]).T[::5] for k in maps.values() for p in k['paths'].values()]));out=[]
    class H(osmium.SimpleHandler):
        def way(s,w):
            if 'highway' not in w.tags:return
            try:a=np.array([((n.lon-24.72)*56750,(n.lat-59.433)*111400) for n in w.nodes])
            except Exception:return
            if not(-14000<a[0][0]<13000 and -13000<a[0][1]<10000):return
            q=np.concatenate([a[:1]]+[u+(v-u)*(np.arange(1,(n:=max(1,int(np.hypot(*(v-u))/8)))+1)/n)[:,None] for u,v in zip(a,a[1:])])
            if near.query(q)[0].min()<35:out.append(dict(t={x.k:x.v for x in w.tags},g=a.tolist()))
    H().apply_file(src,locations=True);return out
W=ways(sys.argv[1]);num=lambda v:float((re.findall(r'[\d.]+',(v or '').replace(',','.')) or [0])[0])
ROADS=('motorway','trunk','primary','secondary','tertiary','unclassified','residential','living_street','busway','motorway_link','trunk_link','primary_link','secondary_link','tertiary_link','service')
def samples(l,step):
    P=[];H=[];I=[]
    for i,w in enumerate(l):
        a=np.array(w['g'])
        for u,v in zip(a,a[1:]):
            d=np.hypot(*(v-u));
            if d<.01:continue
            n=max(1,int(d/step));P.append(u+(v-u)*((np.arange(n)+.5)/n)[:,None]);H.append(np.tile((v-u)/d,(n,1)));I+=[i]*n
    return np.concatenate(P),np.concatenate(H),np.array(I)
road=[w for w in W if w['t']['highway'] in ROADS and w['t'].get('area')!='yes'];RP,RH,RI=samples(road,3);RT=cKDTree(RP)
def ridden(t):return t['highway']=='cycleway' or t['highway'] in('footway','path') and t.get('bicycle')=='designated'
track=[w for w in W if ridden(w['t']) and not w['t'].get('tunnel') and w['t'].get('layer','0') in('0','') and w['t'].get('bicycle')!='no'];TP,TH,TI=samples(track,2);TT=cKDTree(TP)
print('teid',len(road),'rattateid',len(track))
def fill(v,gap,least):
    # Lühikesed katkestused kaovad, lühikesed tükid ka.
    v=v.copy();z=np.flatnonzero(v)
    for a,b in zip(z,z[1:]):
        if 1<b-a<=gap:v[a:b]=True
    for a,b in spans(v):
        if b-a<least:v[a:b]=False
    return v
def spans(v):
    d=np.diff(np.concatenate([[0],v.astype(int),[0]]));return list(zip(np.flatnonzero(d>0),np.flatnonzero(d<0)))
def frame(p):
    x,y=np.array(p['x']),np.array(p['y']);tx,ty=np.gradient(x),np.gradient(y);l=np.hypot(tx,ty);return x,y,tx/l,ty/l
def poly(r):return Polygon(np.array(r[0]).reshape(-1,2),[np.array(h).reshape(-1,2) for h in r[1:]]).buffer(0)
def rings(g):
    out=[]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type=='Polygon' and p.area>=.4:out.append([[round(v,2) for q in list(r.coords)[:-1] for v in q] for r in [p.exterior,*[h for h in p.interiors if Polygon(h).area>.3]]])
    return out
ALL=read('rattad.json') if os.path.exists(os.path.join(ROOT,'public','rattad.json')) else {};report=[]
for no in TOWNS:
    K=maps[no]
    # Trammiliinil sõidavad ratturid autode sõiduteedel (streets), mitte rööbasteel; rööbastest jääb rada eemale.
    rails=[LineString(np.stack([K['paths'][k]['x'],K['paths'][k]['y']],1)) for k in K.get('streets',{})]
    if rails:
        S={}
        for k,o in K['streets'].items():
            t=cKDTree(np.stack([K['paths'][o]['x'],K['paths'][o]['y']],1));S[o]=[(m[0],int(t.query((K['paths'][k]['x'][int(m[1])],K['paths'][k]['y'][int(m[1])]))[1])) for m in K['stops'][k]]
        K={**K,'paths':{o:K['paths'][o] for o in S},'stops':S}
    C=read('linn%s.json'%last(no));D={};strips=[];outer=[]
    houses=[Polygon(np.array(h['p']).reshape(-1,2)).buffer(0) for h in C['houses']];HT=STRtree(houses);solid=lambda g,d:any(houses[i].distance(g)<d for i in HT.query(g.buffer(d)))
    # Käsipidureid täis sõiduautod äärel: neid rada ei lükka.
    cars=[Point(C['parked'][i]/10,C['parked'][i+1]/10) for i in range(0,len(C.get('parked',[])),4)];CT=STRtree(cars) if cars else None
    # Pildile juba joonistatud rattateed (rattateed.py) loevad ka siis, kui nende silt on teistsugune.
    CP,CH,_=samples([dict(g=np.array(c[1:]).reshape(-1,2).tolist()) for c in C.get('cycle',[]) if c[0]>0]+[dict(g=[[1e6,1e6],[1e6+3,1e6]])],2);QP,QH=np.concatenate([TP,CP]),np.concatenate([TH,CH]);QT=cKDTree(QP)
    own={k:frame(p) for k,p in K['paths'].items()}
    for k,p in K['paths'].items():
        x,y,ux,uy=own[k];n=len(x);half=np.array(p['half']);rx,ry=uy,-ux
        # Tee, mida mööda sõit siin läheb: samasihiline ja lähim.
        lane=np.zeros(n);red=np.zeros(n,bool);ban=np.zeros(n,bool);tag=[None]*n;said=np.zeros(n,bool)
        near=RT.query_ball_point(np.stack([x,y],1),11)
        for s in range(n):
            best=None
            for j in near[s]:
                w=road[RI[j]];t=w['t'];c=RH[j][0]*ux[s]+RH[j][1]*uy[s];one=t.get('oneway') in('yes','1') or t.get('junction')=='roundabout'
                if abs(c)<.9 or one and c<0:continue
                d=np.hypot(RP[j][0]-x[s],RP[j][1]-y[s])+(3 if t['highway']=='service' else 0)
                if best is None or d<best[0]:best=(d,w,c>0,one)
            if not best:continue
            _,w,fwd,one=best;t=w['t'];side='right' if fwd else 'left';get=lambda q:t.get('cycleway:%s%s'%(side,q)) or t.get('cycleway:both'+q) or (t.get('cycleway'+q) if fwd or not one else None)
            v=get('');tag[s]=v
            if v=='lane':lane[s]=min(2.,max(1.2,num(get(':width')) or 1.3));red[s]=(get(':surface:colour') or get(':colour'))=='red';said[s]=True
            if t.get('bicycle') in('no','use_sidepath') or t.get('motorroad')=='yes' or t['highway'] in('motorway','motorway_link'):ban[s]=t.get('bicycle')!='use_sidepath'
        has=fill(lane>0,30,30);w=np.where(lane>0,lane,np.nan)
        if has.any():
            i=np.arange(n);ok=~np.isnan(w);w=np.interp(i,i[ok],w[ok]);g=np.exp(-.5*(np.arange(-12,13)/5)**2);w=np.convolve(np.pad(w,12,'edge'),g/g.sum(),'valid');red=np.interp(i,i[ok],red[ok].astype(float))>.5
        else:w=np.zeros(n)
        # Peatuses on ooteala kuni sõidurea servani: rada katkeb enne seda ja algab pärast uuesti.
        why=np.zeros(n,int)
        for _,at,*_ in K['stops'][k]:why[max(0,int(at)-34):int(at)+13]=1
        why[:20]=why[-20:]=2;others=[(own[q],np.array(K['paths'][q]['half'])) for q in K['paths'] if q!=k]
        trees={q:cKDTree(np.stack(o[:2],1)) for q,(o,_) in enumerate(others)}
        for s in np.flatnonzero(has):
            if why[s]:continue
            a,b=(x[s]+rx[s]*(half[s]+o) for o in(0,w[s])),(y[s]+ry[s]*(half[s]+o) for o in(0,w[s]));ax,bx=a;ay,by=b;seg=LineString([(ax,ay),(bx,by)])
            if solid(seg,.9):why[s]=3
            elif any(l.distance(seg)<1.7 for l in rails):why[s]=6
            elif CT is not None and any(cars[i].distance(seg)<1.6 for i in CT.query(seg.buffer(1.6))):why[s]=4
            else:
                for q,(o,h) in enumerate(others):
                    d,j=trees[q].query((bx,by))
                    # Vastassuund või teine haru, mis siin parasjagu ei ristu.
                    if o[2][j]*ux[s]+o[3][j]*uy[s]<-.8 and abs((bx-o[0][j])*o[3][j]-(by-o[1][j])*o[2][j])<h[j]:why[s]=5
        good=fill(has&(why==0),0,25);D[k]={'rada':[],'tee':[],'keeld':[[int(a),int(b)] for a,b in spans(fill(ban,40,5))]}
        for a,b in spans(good):
            z=range(a,b);cut=[a]+[s for s in range(a+1,b) if red[s]!=red[s-1]]+[b]
            for c,d in zip(cut,cut[1:]):D[k]['rada'].append([int(c),int(d),round(float(np.median(w[c:d])),2),int(red[c])])
            # Otstes läheb serv sujuvalt tagasi: 9 m.
            e=np.array([min(1,(s-a)/9,(b-1-s)/9)*w[s] for s in z]);I=np.array(z)
            edge=lambda o:np.stack([x[I]+rx[I]*(half[I]+o),y[I]+ry[I]*(half[I]+o)],1)
            q,r,f=edge(-.05),edge(e),edge(e+2.6)
            for i in range(0,len(I)-1,6):strips.append(Polygon(np.concatenate([q[i:i+7],r[i:i+7][::-1]])).buffer(.01));outer.append(Polygon(np.concatenate([r[i:i+7],f[i:i+7][::-1]])).buffer(.01))
        # Eraldi rattatee paremal pool, kõige lähem samasihiline.
        S=np.arange(0,n,5);off=np.full(len(S),np.nan);reach=QT.query_ball_point(np.stack([x[S]+rx[S]*(half[S]+7),y[S]+ry[S]*(half[S]+7)],1),11)
        for i,s in enumerate(S):
            o=[(QP[j][0]-x[s])*rx[s]+(QP[j][1]-y[s])*ry[s]-half[s] for j in reach[i] if abs(QH[j][0]*ux[s]+QH[j][1]*uy[s])>.9 and abs((QP[j][0]-x[s])*ux[s]+(QP[j][1]-y[s])*uy[s])<3]
            o=[v for v in o if .6<v<15]
            if o:off[i]=min(o)
        ok=np.flatnonzero(~np.isnan(off))
        for a,b in zip(ok,ok[1:]):
            if 1<b-a<=9 and abs(off[a]-off[b])<4:off[a:b+1]=np.interp(range(a,b+1),[a,b],[off[a],off[b]])
        run=[]
        def shut(run):
            if len(run)<12:return
            v=off[run];v=np.convolve(np.pad(v,1,'edge'),[.25,.5,.25],'valid')
            l=LineString([(x[S[i]]+rx[S[i]]*(half[S[i]]+o),y[S[i]]+ry[S[i]]*(half[S[i]]+o)) for i,o in zip(run,v)])
            D[k]['tee'].append([int(S[run[0]]),5]+[round(float(o),1) for o in v])
        for i in range(len(S)):
            spot=Point(x[S[i]]+rx[S[i]]*(half[S[i]]+off[i]),y[S[i]]+ry[S[i]]*(half[S[i]]+off[i]));bad=np.isnan(off[i]) or solid(spot,.4) or any(l.distance(spot)<1.9 for l in rails)
            if bad or run and abs(off[i]-off[run[-1]])>2.2:shut(run);run=[]
            if not bad:run.append(i)
        shut(run)
        names=p['names'];name=lambda s:[m for at,m in names if at<=s][-1];tally=collections.defaultdict(lambda:[0]*7)
        for s in np.flatnonzero(has):tally[name(s)][why[s]]+=1
        report.append((no,k,dict(tally),sum(5*(len(t)-2) for t in D[k]['tee']),D[k]['keeld']))
    # ---- asfalt, kõnnitee ja äärekivid
    if strips:
        S=unary_union(strips);O=unary_union(outer).difference(unary_union([h.buffer(.05) for h in houses if h.distance(S)<6]))
        for c in C['cells']:
            b=box(c['i']*400,c['j']*400,c['i']*400+400,c['j']*400+400);s=S.intersection(b)
            if s.area<.5:continue
            def change(l,f):
                P=[poly(r) for r in l];hit=[i for i,p in enumerate(P) if p.intersects(s) or f=='walk' and p.intersects(O)];keep=[r for i,r in enumerate(l) if i not in hit];u=unary_union([P[i] for i in hit])
                return keep,u
            keep,u=change(c['asphalt'],'a');A=u.union(s).buffer(.02,join_style=2).buffer(-.02,join_style=2);c['asphalt']=keep+rings(A)
            keep,u=change(c['walk'],'walk');wet=unary_union([poly(r) for r in c['water']]) if c['water'] else Polygon();rest=unary_union([poly(r) for r in c['asphalt']]);c['walk']=keep+rings(u.union(O.intersection(b)).difference(rest).difference(wet))
            keep,u=change(c['grass'],'g');c['grass']=keep+rings(u.difference(s))
        P=[poly(r) for r in C['kerbs']];hit=[i for i,p in enumerate(P) if p.intersects(S)];C['kerbs']=[r for i,r in enumerate(C['kerbs']) if i not in hit]+rings(unary_union([P[i] for i in hit]+[S]).buffer(.02,join_style=2).buffer(-.02,join_style=2))
        moved=0;B=S.buffer(.8)
        from shapely.prepared import prep
        BP=prep(B)
        for t in C['trees']:
            q=Point(t[0],t[1])
            if BP.contains(q):
                e=B.exterior if B.geom_type=='Polygon' else min((g.exterior for g in B.geoms if g.contains(q)),key=lambda e:e.distance(q));
                # Eemale sõiduteest: serva poole, mis ei ole asfaldil.
                best=min((e.interpolate(d) for d in np.arange(e.project(q)-6,e.project(q)+6,.5)),key=lambda v:v.distance(q)+(50 if any(poly(r).contains(v) for c in C['cells'] if c['i']==int(v.x//400) and c['j']==int(v.y//400) for r in c['asphalt']) else 0))
                t[0],t[1]=round(best.x,1),round(best.y,1);moved+=1
        print(no,'rajale asfalti',round(S.area),'m², puid nihutatud',moved)
    # ---- puuduvad rattateed pildi jaoks
    ph=np.concatenate([np.array(p['half']) for p in K['paths'].values()]);route=cKDTree(np.concatenate([np.array([p['x'],p['y']]).T for p in K['paths'].values()]))
    have=[LineString(np.array(l[1:]).reshape(-1,2)).buffer(2.2) for l in C.get('cycle',[])];HV=unary_union(have);added=collections.Counter()
    for w in track:
        t=w['t'];l=LineString(w['g'])
        if l.length<12 or t.get('footway')=='crossing' or t.get('cycleway')=='crossing' and l.length<6:continue
        shared=t.get('segregated')=='no' and t['highway']!='cycleway' or t['highway']!='cycleway' and not t.get('segregated');run=[];keep=[]
        for d in np.arange(0,l.length+.01,2):
            q=l.interpolate(d);r,i=route.query((q.x,q.y))
            if ph[i]+1.2<r<45 and not HV.contains(q):run.append((q.x,q.y))
            else:
                if len(run)>5:keep.append(run)
                run=[]
        if len(run)>5:keep.append(run)
        wide=num(t.get('cycleway:width') if t.get('segregated')=='yes' else t.get('width') or t.get('cycleway:width'));wide=min(3.,max(1.6,wide or 2.2))
        for r in keep:g=LineString(r).simplify(.35);C.setdefault('cycle',[]).append([-wide if shared else wide]+[round(v,1) for c in g.coords for v in c]);added['ühine' if shared else 'eraldi']+=g.length
    print(no,'rattateid juurde, m',{k:round(v) for k,v in added.items()})
    ALL['' if no=='81' else no]=D;write('linn%s.json'%last(no),C)
write('rattad.json',ALL)
print('rada: tänav [mahub, peatus, liini ots, maja, pargitud autod, vastassuund, rööpad] m')
for no,k,t,m,b in report:print(k,'tee',m,'keeld',b,{a:v for a,v in t.items()})
