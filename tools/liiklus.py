# Muu liiklus: trammiteed ühes tükis ja kõrvaltänavad, kuhu autod ristmikel pööravad või kust nad tulevad.
# python tools/liiklus.py [81|84|83|72|24|5|2|16|36] → public/liiklus{N}.json (pärast kaart.py-d)
import json,math,os,sys,collections
import numpy as np
from shapely.geometry import LineString,Polygon,Point,MultiLineString
from shapely.ops import unary_union
from shapely.prepared import prep
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NO=sys.argv[1] if len(sys.argv)>1 else '81';LAST='' if NO=='81' else NO
# Trammid, mis sõidavad liini tänaval autode seas (src/tanavatramm.js): kummagi suuna tee iga 4 m järel, peatused
# [koht teel, 1 = ooteplatvormi pole ja rahvas läheb üle sõiduraja] ning koht ja peatuse järjenumber, mille järgi sõiduplaan käib.
MORE={}
if NO=='36':
    k4,k3=(json.load(open(os.path.join(ROOT,'public','kaart%s.json'%n),encoding='utf8')) for n in('T4','T3'));out={}
    for name,d,(a,b),same in(('tondi','t',(4100,7760),0),('kesk','v',(66,4100),1)):
        p4=k4['paths']['T4'+d];st=k4['stops']['T4'+d];mid=next(q for q in st if q[0]=='Vabaduse väljak')
        out[name]=dict(same=same,way=[round(v,1) for i in range(a,b+1,4) for v in(p4['x'][i],p4['y'][i])],stops=[[round(q[1]-a),int(q[2]>5 and len(q)<4)] for q in st if a+40<q[1]<b-30],
            clock=round(mid[1]-a),runs={n:[r+d,[q[0] for q in k['stops'][r+d]].index('Vabaduse väljak')] for n,r,k in(('3','T3',k3),('4','T4',k4))})
        print('  tramm',name,b-a,'m',out[name]['stops'],out[name]['runs'])
    MORE=dict(along=out)
    # `liiklus.py 36 trammid` uuendab ainult selle osa ja jätab harud nii, nagu need on.
    if 'trammid' in sys.argv[2:]:
        f=os.path.join(ROOT,'public','liiklus36.json');d=json.load(open(f,encoding='utf8'));d.update(MORE);json.dump(d,open(f,'w'),separators=(',',':'));print(os.path.getsize(f)//1024,'KB');sys.exit()
BASE=('osm_kesk.json','osm85b.json','osm85a.json','osm2.json','osm.json') if NO=='81' else ('osm%sb.json'%NO,'osm%sa.json'%NO)
EXACT=NO in('5','2','36','63','11','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44');W={}
for f in BASE:
    for e in json.load(open(os.path.join(ROOT,'andmed',f),encoding='utf8'))['elements']:
        if e['type']=='way' and e.get('geometry') and e.get('tags'):W[e['id']]=e
xy=lambda p:(round((p['lon']-24.72)*56750,2),round((p['lat']-59.433)*111400,2))
K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%LAST),encoding='utf8'));C=json.load(open(os.path.join(ROOT,'public','linn%s.json'%LAST),encoding='utf8'))
A={k:np.stack([p['x'],p['y']],1) for k,p in K['paths'].items()};OWN=K.get('streets',{});H={k:np.arctan2(np.gradient(a[:,1]),np.gradient(a[:,0])) for k,a in A.items()}
turn=lambda a,b:math.atan2(math.sin(b-a),math.cos(b-a));ang=lambda a,b:math.atan2(b[1]-a[1],b[0]-a[0])
def project(k,p):
    d=np.hypot(A[k][:,0]-p[0],A[k][:,1]-p[1]);i=int(d.argmin());h=H[k][i];return i,float((p[0]-A[k][i,0])*math.sin(h)-(p[1]-A[k][i,1])*math.cos(h)),float(d[i])
# Trammiliinil on teljed rööpad (OWN); harud ja autod käivad kõrval olevate sõiduteede järgi.
RAILS={k:A.pop(k) for k in OWN}
def even(pts,step):
    d=[0]
    for a,b in zip(pts,pts[1:]):d.append(d[-1]+math.dist(a,b))
    s=np.arange(0,d[-1],step);return np.stack([np.interp(s,d,[p[0] for p in pts]),np.interp(s,d,[p[1] for p in pts])],1)
# --- Trammid: lõigud otsapidi kokku, kuni jätk on peaaegu sirge.
rail=[[xy(p) for p in e['geometry']] for e in W.values() if e['tags'].get('railway')=='tram' and e['tags'].get('service')!='yard' and not e['tags'].get('tunnel')]
start=collections.defaultdict(list)
for i,l in enumerate(rail):start[l[0]].append(i);
ends=collections.defaultdict(list)
for i,l in enumerate(rail):ends[l[-1]].append(i)
used=set();chains=[]
for i in sorted(range(len(rail)),key=lambda i:-LineString(rail[i]).length):
    if i in used:continue
    used.add(i);line=list(rail[i])
    while True:
        h=ang(line[-2],line[-1]);opt=[(abs(turn(h,ang(rail[j][0],rail[j][1]))),j) for j in start[line[-1]] if j not in used]
        if not opt or min(opt)[0]>.6:break
        j=min(opt)[1];used.add(j);line+=rail[j][1:]
    while True:
        h=ang(line[0],line[1]);opt=[(abs(turn(h,ang(rail[j][-2],rail[j][-1]))),j) for j in ends[line[0]] if j not in used]
        if not opt or min(opt)[0]>.6:break
        j=min(opt)[1];used.add(j);line=rail[j][:-1]+line
    if LineString(line).length>160:chains.append(line)
if EXACT:
    # Pärnu maanteel sõidab tramm liini 5 rajal. Mängu trammid ei oska bussi taga peatuses oodata, seega sõidavad nad siin
    # ainult seal, kus rööpad liini ristavad või selle kõrval on; rööpad ise joonistab mäng ikka.
    if RAILS:A.update(RAILS)
    def apart(l):
        p=even(l,2);h=np.arctan2(np.gradient(p[:,1]),np.gradient(p[:,0]));own=np.zeros(len(p),bool)
        for k in A:
            for i,q in enumerate(p):
                j,o,d=project(k,q);own[i]|=abs(o)<K['paths'][k]['half'][j]+1.4 and d<9 and abs(math.sin(turn(H[k][j],h[i])))<.5
        # Ristumine (kuni 40 m) jääb, pikem ühine lõik lõikab trammitee pooleks.
        cut=np.nonzero(np.diff(np.concatenate([[0],own.astype(int),[0]])))[0];keep=np.ones(len(p),bool)
        for a,b in zip(cut[::2],cut[1::2]):
            if b-a>20:keep[max(0,a-8):b+8]=False
        cut=np.nonzero(np.diff(np.concatenate([[0],keep.astype(int),[0]])))[0];print('  trammitee',len(p)*2,'m, bussirajal',int(own.sum())*2,'m');return [[tuple(q) for q in p[a:b]] for a,b in zip(cut[::2],cut[1::2]) if b-a>80]
    chains=[c for l in chains if LineString(l).distance(LineString(A[NO+'v'][::5]))<200 for c in apart(l)]
    for k in RAILS:del A[k]
near=unary_union([LineString(a).simplify(2).buffer(150) for a in A.values()]);trams=[]
for l in chains:
    g=LineString(l).intersection(near)
    for q in getattr(g,'geoms',[g]):
        if q.geom_type=='LineString' and q.length>160:trams.append([round(float(v),2) for p in even(list(q.coords),4) for v in p])
if EXACT:
    # Pooleks lõigatud tee otsas kaoks tramm juhi silme all ja kaks ristuvat rööpapaari jäid Hobujaamas teineteise taha kinni:
    # alles jäävad teed, mille mõlemad otsad on liinist eemal ja mis varem valitud teed ei lõika.
    kept=[];roads=MultiLineString([LineString(a[::5]) for a in A.values()])
    for t in sorted(trams,key=lambda t:-sum(LineString(np.reshape(t,(-1,2))).intersects(l) for l in roads.geoms)):
        l=LineString(np.reshape(t,(-1,2)));far=[round(roads.distance(Point(p))) for p in(l.coords[0],l.coords[-1])]
        ok=min(far)>=60 and (l.intersects(roads) or NO=='2' and l.length>600) and not any(l.intersects(LineString(np.reshape(u,(-1,2)))) for u in kept);print('  tramm',[round(v) for v in l.coords[0]+l.coords[-1]],'otsad liinist',far,'jääb' if ok else 'välja')
        if ok:kept.append(t)
    # Tartu maanteel (liin 2) sõidab tramm tee kõrval omal rööbasteel ega puutu bussi: see jääb ka.
    trams=kept
print(NO,'trammiteid',len(trams),[len(t)*2 for t in trams])
# --- Kõrvaltänavad: suunatud graaf kõigist autoteedest.
SIZE=('primary','secondary','tertiary','residential','unclassified','living_street','primary_link','secondary_link','tertiary_link',*(('trunk','trunk_link') if NO in('T4','T2','T6') else ()))
go=collections.defaultdict(list);come=collections.defaultdict(list)
for e in W.values():
    t=e['tags']
    if t.get('highway') not in SIZE or t.get('tunnel') or t.get('bridge') or t.get('access') in('no','private'):continue
    l=[xy(p) for p in e['geometry']];one=t.get('oneway') in('yes','-1') or t.get('junction')=='roundabout'
    if t.get('oneway')=='-1':l=l[::-1]
    lanes=int(float((t.get('lanes') or '0').split(';')[0]) or (1 if one else 2))
    # Kui kaugel teljest sõidab parempoolse raja auto.
    off=(lanes-1)*1.6 if one else max(1.5,(lanes*3.2)/2-1.6)
    for a,b in zip(l,l[1:]):
        if a==b:continue
        go[a].append((b,off));come[b].append((a,off))
        if not one:go[b].append((a,off));come[a].append((b,off))
asphalt=prep(unary_union([Polygon(p[0] and list(zip(p[0][::2],p[0][1::2])),[list(zip(r[::2],r[1::2])) for r in p[1:]]).buffer(.15) for c in C['cells'] for p in c['asphalt']]))
def on(p,lim=5.5):return any(project(k,p)[2]<K['paths'][k]['half'][project(k,p)[0]]+lim-3 for k in A)
inside={p:on(p) for p in set(go)|set(come)}
def walk(a,b,off,graph):
    # Edasi kõige otsemat teed pidi, kuni 190 m või tagasi trolliteeni.
    pts=[a,b];offs=[off];L=math.dist(a,b)
    while L<190:
        h=ang(pts[-2],pts[-1]);o=[(abs(turn(h,ang(pts[-1],q))),q,w) for q,w in graph[pts[-1]] if q!=pts[-2]]
        if not o or min(o)[0]>.9 or inside[min(o)[1]]:break
        _,q,w=min(o);pts.append(q);offs.append(w);L+=math.dist(pts[-2],q)
    return pts,offs
def lane(pts,offs,out):
    # Parempoolne rada sõidusuunas; tuleb silutult ja lõpeb seal, kus asfalt otsa saab.
    if not out:pts=pts[::-1];offs=offs[::-1]
    p=even(pts,2)
    if len(p)<14:return None
    d=[0]
    for a,b in zip(pts,pts[1:]):d.append(d[-1]+math.dist(a,b))
    o=np.interp(np.arange(len(p))*2,[(a+b)/2 for a,b in zip(d,d[1:])],offs);k=np.array([1,2,3,2,1])/9
    p=np.stack([np.convolve(np.pad(p[:,i],2,'edge'),k,'valid') for i in(0,1)],1);h=np.arctan2(np.gradient(p[:,1]),np.gradient(p[:,0]))
    p=p+np.stack([np.sin(h)*o,-np.cos(h)*o],1);good=[asphalt.contains(Point(q)) for q in p];good=good if out else good[::-1]
    n=next((i for i in range(4,len(good)) if not good[i]),len(good))
    if n<24:return None
    return p[:n] if out else p[-n:]
side=[];seen=set()
for a in list(inside):
    if not inside[a]:continue
    for graph,out in((go,True),(come,False)):
        for b,off in graph[a]:
            if inside[b] and not(len([1 for q in graph[b]])<=2 and math.dist(a,b)<25 and False):continue
            pts,offs=walk(a,b,off,graph);p=lane(pts,offs,out)
            if p is None:continue
            # Pool ristmikust, kust haru algab, ja kõrvaleminek peab olema selge.
            e=p[0] if out else p[-1];key=(out,round(e[0]/7),round(e[1]/7))
            if key in seen:continue
            seen.add(key);f=p[min(12,len(p)-1)] if out else p[max(0,len(p)-13)]
            if min(project(k,f)[2] for k in A)<13:continue
            side.append((out,p))
if EXACT and trams:
    # Hobujaamas sõidab tramm piki sama põiktänavat, millelt autod otse üle läheksid: trammid ja autod jäid seal üksteist ootama.
    rails=unary_union([l for t in trams if (l:=LineString(np.reshape(t,(-1,2)))).intersects(roads)]);n=len(side);side=[(o,p) for o,p in side if rails.is_empty or rails.distance(Point(p[0] if o else p[-1]))>14];print('  trammi kõrvalt haru ära',n-len(side))
R={}
for k in A:
    P=K['paths'][k];R[k]=[]
    for out,p in side:
        tip,nxt=(p[0],p[3]) if out else (p[-1],p[-4]);i,o,d=project(k,tip)
        if d>40 or not 60<i<len(P['x'])-60:continue
        # Paevälja ringristmikul läheks vasakpööre otse üle saare: seal sõidavad autod ainult paremale ja paremalt.
        if NO=='63' and o<0 and math.dist((P['x'][i],P['y'][i]),(5905,1614))<60:continue
        h=ang(nxt,tip) if not out else ang(tip,nxt);t=turn(H[k][i],h)
        # Paavli ristmikul jäi vasakpööraja rööbastele seisma: vastutulevad autod, tema ja kaks trammi ootasid üksteist.
        if NO in('T2','T1','T5','T6') and out and o<0 and t>.7 and math.dist((P['x'][i],P['y'][i]),(-455,1711))<35:continue
        # Vineeri tänava lõpus jäi Pärnu maanteele sõitja rööbastele ootama: sinna jõuab ka haru, mis rööbastest põhja poolt läbi läheb.
        if NO=='T5' and not out and math.dist(tip,(1299.8,-1108.8))<4:continue
        # Kes Pae tänava juures just üle rööbaste tuli, ei pööra kohe üle samade rööbaste tagasi.
        if NO=='T6' and out and math.dist(tip,(4562,-759))<6:continue
        R[k].append(dict(s=i,out=int(out),off=round(o,1),turn=round(t,2),xy=[round(float(v),2) for q in p for v in q]))
    R[k].sort(key=lambda r:r['s']);print(k,'harusid',len(R[k]),'välja paremale',sum(r['out'] and -2.2<r['turn']<-.7 and r['off']>0 for r in R[k]),'välja vasakule',sum(r['out'] and .7<r['turn']<2.2 and r['off']<0 for r in R[k]),'sisse paremalt',sum(not r['out'] and .7<r['turn']<2.2 and r['off']>0 for r in R[k]),'sisse vasakult',sum(not r['out'] and -2.2<r['turn']<-.7 and r['off']<0 for r in R[k]))
json.dump(dict(trams=trams,side=R,**MORE),open(os.path.join(ROOT,'public','liiklus%s.json'%LAST),'w'),separators=(',',':'));print(os.path.getsize(os.path.join(ROOT,'public','liiklus%s.json'%LAST))//1024,'KB')
