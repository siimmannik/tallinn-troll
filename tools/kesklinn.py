# Ühine südalinn: iga liin saab enda tänavate kõrvale ka need, mida teised liinid teavad.
#   python tools/osm_keskus.py estonia-latest.osm.pbf   (üks kord: andmed/osm_keskus.json)
#   python tools/kesklinn.py kokku                      (üks kord: andmed/kesklinn.pkl kõigi liinide failidest)
#   python tools/kesklinn.py 24 36 …                    (kirjutab public/linn{N}.json, tanavad{N}.json ja majad/liin{N}.json)
# Seejärel toompea_linn.py ja tornid_linn.py samade liinidega ning node build.js.
# Liini enda riba (OWN meetrit teest) jääb täpselt nii, nagu ta on: juurde tuleb ainult see, mis on kaugemal või puudu.
# Enne esimest korda pane liinide failid kausta andmed/enne (git show ad72311:public/…): sealt loetakse alati, nii et uuesti käivitada võib.
import collections,glob,gzip,json,math,os,pickle,struct,sys
import numpy as np
from shapely import affinity
from shapely.geometry import LineString,MultiLineString,Point,Polygon,box
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=os.path.join(ROOT,'public');STORE=os.path.join(PUB,'majad');sys.path.insert(0,os.path.join(ROOT,'tools'))
from kesk import JUHKENTALI,KALAMAJA,KESKLINN,SADAM,SUDALINN,TOOMPEA,UUSMAAILM,VANALINN
OFF=1000000;OWN=130;S=400;T_=120;CACHE=os.path.join(ROOT,'andmed','kesklinn.pkl')
# Järjekord ütleb, kelle joonis kehtib seal, kus mitu liini sama tänavat sõidab.
LINES=('81','2','40','5','73','42','16','36','63','24','83','11','84','34','44','T1','T2','T3','T4','T5','T6')
SIZE=dict(primary=7,secondary=7,tertiary=7,residential=6.2,unclassified=6.5,living_street=5,service=4.6,primary_link=4.5,secondary_link=4.5,tertiary_link=4.5,busway=3.6)
GREEN=dict(landuse=('grass','flowerbed','forest','village_green'),leisure=('park','garden'),natural=('scrub','wood','shrubbery','grassland'))
HILL=json.load(open(os.path.join(PUB,'lossiplats','lossiplats.json'),encoding='utf8'))
# Jalakäijate tänavad, kuhu mängus tohib ometi sõita: Vabaduse väljaku serv, Harju ja Vana-Posti, mis viivad kino Sõprus juurde (src/soprus.js).
OPEN={278094559,1593774742,60100466,830713101,4853860};BASIN=Point(1461.15,239.4).buffer(4.2)
last=lambda no:'' if no=='81' else no
# Liinide failid enne seda tööriista (andmed/enne, sama kaustapuu nagu public): nii võib seda uuesti käivitada.
OLD=os.path.join(ROOT,'andmed','enne')
def load(*f):
    q=os.path.join(OLD,*f);return json.load(open(q if os.path.exists(q) else os.path.join(PUB,*f),encoding='utf8'))
def save(o,*f):json.dump(o,open(os.path.join(PUB,*f),'w',encoding='utf8',newline=''),ensure_ascii=False,separators=(',',':'))
ring=lambda r:list(zip(r[::2],r[1::2]))
def poly(p):
    r=[q for q in p if len(q)>=6];return Polygon(ring(r[0]),[ring(h) for h in r[1:]]).buffer(0) if r and r[0] is p[0] else Polygon()
parts=lambda g:[p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and not p.is_empty]
def rings(g,least=.4):
    return [[[round(v,2) for q in list(r.coords)[:-1] for v in q] for r in [p.exterior,*[h for h in p.interiors if Polygon(h).area>.3]]] for p in parts(g) if p.area>least]
area=lambda l:unary_union([poly(p) for p in l]) if l else Polygon()
class route:
    """Liini tee südalinna lähedal, tükkidena: nii on ümbrus kiire."""
    def __init__(s,no):
        K=load('kaart%s.json'%last(no))['paths'].values();s.bounds=(min(min(p['x']) for p in K),min(min(p['y']) for p in K),max(max(p['x']) for p in K),max(max(p['y']) for p in K));near=box(*KESKLINN.buffer(700).bounds)
        L=[LineString(list(zip(p['x'][a:a+101],p['y'][a:a+101]))).simplify(.1) for p in K for a in range(0,len(p['x'])-1,100)];s.lines=[l for l in L if l.intersects(near)];s.tree=STRtree(s.lines or [LineString([(1e7,1e7),(1e7,1e7+1)])])
    def buffer(s,d):return unary_union([l.buffer(d) for l in s.lines]) if s.lines else Polygon()
    def away(s,q):return s.tree.geometries[s.tree.nearest(q)].distance(q)
def ground(no):
    """Ala, mille kohta on liinil kõrgused olemas (vähem 25 m). Mäng võtab kaasa liini ümbruse ja ühise südalinna (hill failis src/city.js)."""
    f=os.path.join(PUB,'korgus%s.bin'%dict(T3='5',T1='T2',T5='T2',T6='T2').get(no,no));f=f if os.path.exists(f) else os.path.join(PUB,'korgus.bin');w,h,x,y,s,_=struct.unpack('<HHhhHH',gzip.decompress(open(f,'rb').read())[4:16])
    R=route(no);r=R.bounds;k=centre(no,R).bounds;return box(max(x,min(r[0]-1300,k[0]-60))+25,max(y,min(r[1]-1300,k[1]-60))+25,min(x+(w-1)*s,max(r[2]+1300,k[2]+60))-25,min(y+(h-1)*s,max(r[3]+1300,k[3]+60))-25)
xy=lambda p:(round((p['lon']-24.72)*56750,2),round((p['lat']-59.433)*111400,2))
num=lambda v:int(float((v or '0').split(';')[0] or 0)) if (v or '0').replace('.','').replace(';','').isdigit() else 0
# ---- kõik kokku
def together():
    WIDE=KESKLINN.buffer(300);W=prep(WIDE);claimed=Polygon();fine=[];rough=[];walk=[];water=[];tone={};homes={};trees=[];cars=[];cycle=[];rails=[];boards=[];way={};fences=[]
    moved=json.load(open(os.path.join(PUB,'lossiplats','puud.json')))
    for no in LINES:
        C=load('linn%s.json'%last(no));R=way[no]=route(no);near=R.buffer(14);a=area([p for p in C['kerbs'] if W.intersects(box(min(p[0][::2]),min(p[0][1::2]),max(p[0][::2]),max(p[0][1::2])))]).intersection(WIDE)
        fine.append(a.intersection(near).difference(claimed));rough.append(a.difference(near));claimed=claimed.union(near)
        for c in C['cells']:
            b=box(c['i']*S,c['j']*S,c['i']*S+S,c['j']*S+S)
            if not W.intersects(b):continue
            tone.setdefault((c['i'],c['j']),{k:c[k] for k in('tone','nofoto') if k in c});walk.append(area(c['walk']));water.append(area(c['water']))
        M=load('majad','liin%s.json'%no);drawn={k:set(M[k]) for k in('fill','far')};T=load('toompea','toompea.json')['drop'].get(no,{});O=load('tornid','tornid.json')['drop'].get(no,{})
        for key,L in(('fill',C['houses']),('far',C['distant'])):
            for i,h in enumerate(L):
                p=h['p'] if key=='fill' else h[:-1]
                if len(p)<6 or not WIDE.bounds[0]<p[0]<WIDE.bounds[2] or not WIDE.bounds[1]<p[1]<WIDE.bounds[3]:continue
                q=Polygon(ring(p)).buffer(0)
                if q.is_empty or not W.contains(q.representative_point()):continue
                k=(round(q.centroid.x),round(q.centroid.y));H=homes.setdefault(k,dict(q=q,p=p,h=0,l=0,k='yes',photo=[]))
                if key=='fill':H.update(p=h['p'],h=h['h'],l=h['l'],k=h['k'],q=q)
                elif not H['h']:H['h']=h[-1]
                if i not in drawn[key]:H['photo'].append((R.away(q),no))
        by={(x,y):to for x,y,*to in moved.get(no,())}
        for i,p in enumerate(C['trees']):
            to=by.get(tuple(p))
            if to is not None and not to:continue
            q=to or p
            if W.contains(Point(q)):trees.append((i>=C['omad'],q[0],q[1],C['liigid'][i]))
        P=C.get('parked') or [];cars+=[P[i:i+4] for i in range(0,len(P),4) if W.contains(Point(P[i]/10,P[i+1]/10))]
        for w,*p in C.get('cycle') or []:cycle.append((w,LineString(ring(p)).intersection(WIDE)))
        for h,*p in C.get('fences') or []:fences.append((h,LineString(ring(p)).intersection(WIDE)))
        rails+=[(k,LineString(ring(p)).intersection(WIDE)) for k,p in C['rails'] if len(p)>3];boards+=[b for b in C['boards'] if W.contains(Point(b[1],b[2]))]
        print(no,'asfalt',round(a.area),'maju',len(homes),'puid',len(trees),flush=True)
    tone.setdefault((1,-4),dict(tone=[144,145,108])) # Uue Maailma nurk, mille ruutu ühelgi liinil ei ole (foto public/street/maa_1_-4.webp)
    # Uue Maailma, Kalamaja, sadama ja Juhkentali majad, mis on kõigist liinidest kaugemal: OpenStreetMapi järgi, pildi saavad nad oma alast (FRESH).
    T=STRtree([h['q'] for h in homes.values()]);L=[h['q'] for h in homes.values()];n=len(homes)
    for e in json.load(open(os.path.join(ROOT,'andmed','osm_keskus.json'),encoding='utf8'))['elements']:
        t=e['tags']
        if e['type']!='way' or t.get('building','no') in('no','roof','bridge') or len(e['geometry'])<4 or num(t.get('layer')):continue
        g=[xy(p) for p in e['geometry']][:-1];q=Polygon(g).buffer(0)
        if q.geom_type!='Polygon' or q.area<25 or not any(a.buffer(20).contains(q.centroid) for a in(UUSMAAILM,KALAMAJA,SADAM,JUHKENTALI)) or sum(L[j].intersection(q).area for j in T.query(q))>.1*q.area:continue
        l=num(t.get('building:levels')) or (1 if q.area<60 else 2);homes[round(q.centroid.x),round(q.centroid.y)]=dict(q=q,p=[round(v,1) for p in g for v in p],h=round(l*3+1.5,1),l=l,k='yes',photo=[])
    print('maju kaardilt juurde',len(homes)-n,flush=True)
    base=unary_union(fine+rough);solid=unary_union([h['q'] for h in homes.values()]);wet=unary_union(water).difference(BASIN)
    # Tänavad, mida ükski liin ei tea: OpenStreetMapi järgi. Toompea omad on eraldi (lossiplats).
    E=[e for e in json.load(open(os.path.join(ROOT,'andmed','osm_keskus.json'),encoding='utf8'))['elements'] if e['type']=='way'];hill=unary_union([poly(p) for g in HILL['road'].values() for p in g]);known=base.buffer(.3);new=[];paths=[];green=[];names=collections.Counter()
    for e in E:
        if e['id'] in OPEN:e['tags']['highway']='living_street'
    lead=unary_union([LineString([xy(p) for p in e['geometry']]).buffer(2.5,quad_segs=5) for e in E if e['id'] in OPEN])
    for e in E:
        t=e['tags'];h=t.get('highway')
        # Parklad hoovides ja majade vahel on asfaldist, mitte murust.
        if t.get('amenity')=='parking' and t.get('parking','surface')=='surface' and t.get('access') not in('private','no') and len(e['geometry'])>3 and not num(t.get('layer')):
            q=Polygon([xy(p) for p in e['geometry']]).buffer(0)
            if q.area>120 and q.intersects(WIDE):new.append(q)
            continue
        if any(t.get(k) in v for k,v in GREEN.items()) and len(e['geometry'])>3 and not h:
            q=Polygon([xy(p) for p in e['geometry']]).buffer(0)
            if q.intersects(VANALINN):green.append(q)
            continue
        if not h or len(e['geometry'])<2 or t.get('tunnel') or t.get('bridge') or num(t.get('layer')) or t.get('indoor')=='yes':continue
        g=[xy(p) for p in e['geometry']];L=LineString(g)
        if not L.intersects(WIDE):continue
        if h in('footway','path','pedestrian','steps','cycleway') and t.get('footway')!='crossing':
            if (t.get('area')=='yes' or g[0]==g[-1] and h=='pedestrian') and len(g)>3:paths.append(Polygon(g).buffer(0))
            else:paths.append(L.buffer({'pedestrian':3.2,'path':.8}.get(h,1.4),cap_style=2))
        if h not in SIZE or e['id'] in HILL['known'] or t.get('area')=='yes' or t.get('access') in('private','no') or t.get('service') in('parking_aisle','drive-through') or t.get('access')=='permit' and not t.get('name'):continue
        if h=='service' and not t.get('name'):
            if L.length>12 and L.difference(known).length>6:new.append(L.buffer(1.9,quad_segs=3))
            continue
        n=num(t.get('lanes'));w=n*3.2 if n else SIZE[h] if t.get('oneway')!='yes' else min(SIZE[h],4.6);miss=L.difference(known)
        if miss.length<6:continue
        new.append(L.buffer(w/2,quad_segs=5));names[t.get('name','')]+=round(miss.length);paths.append(L.buffer(w/2+1.8,quad_segs=3))
    print('teed loetud',len(new),flush=True)
    fresh=unary_union(new).difference(base).difference(solid.buffer(.35)).difference(wet).difference(hill.buffer(4)).buffer(-.7).buffer(.7);both=base.union(fresh);zone=fresh.buffer(6)
    road=both.union(both.buffer(4,quad_segs=5).buffer(-4,quad_segs=5).intersection(zone).difference(solid.buffer(.3))).simplify(.12).buffer(0)
    print('uusi tänavaid m2',round(fresh.area),names.most_common(60))
    foot=unary_union(walk+paths+[VANALINN.difference(unary_union(green).buffer(0))]).difference(road.buffer(.02)).difference(solid).difference(wet).difference(hill)
    print('kõnniteed',flush=True)
    # Munakivi ja kiviparkett: vanalinna tänavad ja platsid. Joonistatakse asfaldi või kõnnitee peale (tase 0 või 1).
    stone={'sett':'sett','unhewn_cobblestone':'cobble','cobblestone':'cobble'};laid=dict(sett=[],cobble=[])
    for e in E:
        t=e['tags'];h=t.get('highway');k=stone.get(t.get('surface'))
        if not k or not h or len(e['geometry'])<2 or t.get('tunnel') or num(t.get('layer')):continue
        g=[xy(p) for p in e['geometry']];L=LineString(g)
        if not L.intersects(WIDE):continue
        if (t.get('area')=='yes' or g[0]==g[-1] and h=='pedestrian') and len(g)>3:laid[k].append(Polygon(g).buffer(0))
        else:laid[k].append(L.buffer(4.5 if h in SIZE else 3.3 if h=='pedestrian' else 1.5,quad_segs=4))
    # Vanalinnas ulatub tänava kivi majadeni.
    laid={k:unary_union(v) for k,v in laid.items()};laid['sett']=laid['sett'].union(laid['sett'].buffer(6).intersection(VANALINN));laid['sett']=laid['sett'].difference(laid['cobble']);kivi=[(k,z,g.intersection(b).buffer(-.05).buffer(.05)) for k,g in laid.items() for z,b in((0,road),(1,foot))]
    print('kivitänavaid m2',[(k,z,round(g.area)) for k,z,g in kivi],flush=True)
    def thin(l,d):
        o=[];G={}
        for t in l:
            x,y=t[1],t[2];k=(int(x//4),int(y//4))
            if any(math.hypot(a-x,b-y)<d for u in(-1,0,1) for v in(-1,0,1) for a,b in G.get((k[0]+u,k[1]+v),())):continue
            G.setdefault(k,[]).append((x,y));o.append(t)
        return o
    trees=thin(sorted(trees,key=lambda t:t[0]),1.6);cars=[c[1:] for c in thin([(0,c[0]/10,c[1]/10,c) for c in cars],2.3)];cars=[c[-1] for c in cars]
    hard=prep(road.buffer(.2));trees=[t for t in trees if not hard.contains(Point(t[1],t[2]))];boards=[b[0:1]+b[1:] for b in thin(boards,4)]
    # Juhkentali kalmistumets: kaardil on puid harva, aga ortofotol on võrad koos. Vahed täidetakse, teed ja majad jäävad vabaks.
    import random;pick=random.Random(47);G={};path=prep(unary_union([road.buffer(2.5),foot.buffer(1.2)]+[h['q'].buffer(4) for h in homes.values() if JUHKENTALI.buffer(50).contains(h['q'].centroid)]))
    for _,x,y,_ in trees:G.setdefault((int(x//8),int(y//8)),[]).append((x,y))
    for e in E:
        t=e['tags'];name=t.get('name') or '';gap=8 if 'Siselinna' in name else 14 if 'Kaitseväe' in name else 0
        if t.get('landuse')!='cemetery' or not gap:continue
        q=Polygon([xy(p) for p in e['geometry']]).buffer(0).buffer(-2)
        if q.is_empty or not JUHKENTALI.intersects(q):continue
        x0,y0,x1,y1=q.bounds;inq=prep(q);k0=len(trees)
        for _ in range(int(q.envelope.area/gap**2*6)):
            x,y=round(pick.uniform(x0,x1),1),round(pick.uniform(y0,y1),1);c=(int(x//8),int(y//8));r=math.ceil(gap/8)
            if any(math.hypot(a-x,b-y)<gap for u in range(-r,r+1) for v in range(-r,r+1) for a,b in G.get((c[0]+u,c[1]+v),())) or not inq.contains(Point(x,y)) or path.contains(Point(x,y)):continue
            G.setdefault(c,[]).append((x,y));trees.append((True,x,y,pick.choices('lmb',(6,2,1))[0]))
        print(name,'puid juurde',len(trees)-k0,flush=True)
    print('puud ja autod',flush=True)
    def once(l,d):
        o=[];have=None
        for k,g in l:
            if have is not None:g=g.difference(have)
            o+=[(k,p) for p in getattr(g,'geoms',[g]) if p.geom_type=='LineString' and p.length>4]
            if not g.is_empty:have=g.buffer(d) if have is None else have.union(g.buffer(d))
        return o
    packed(homes);D=dict(lead=lead.intersection(road),kivi=kivi,road=road,foot=foot,water=wet,tone=tone,homes=homes,trees=trees,cars=cars,cycle=once(cycle,.8),fences=once(fences,.8),rails=once([r for r in rails if r[0]=='tram'],.5),boards=boards,net=network(E,road));pickle.dump(D,open(CACHE,'wb'));print({k:len(v) for k,v in D.items() if hasattr(v,'__len__')})
# Toompea ja vanalinna ühine pakk (toompea.py) joonistab oma majad ise: neile teist pilti juurde ei panda.
def packed(homes):
    I=load('toompea','toompea.json');b=np.frombuffer(gzip.decompress(open(os.path.join(PUB,'toompea','toompea.bin'),'rb').read()),'u1');at=0;tri=[]
    for kind,n,l in I['parts']:
        v=np.cumsum(b[at:at+n*10].reshape(5,2,n).astype(int)*np.array([1,256])[None,:,None],axis=2).sum(1)%65536;at+=n*10;e=(b[at:at+l*4].reshape(4,l).astype(np.int64)*(256**np.arange(4))[:,None]).sum(0);at+=l*4;ix=np.cumsum((e>>1)^-(e&1))
        if kind!='kalju':tri.append(np.stack([I['origin'][0]+v[0]*I['step'],I['origin'][1]+v[1]*I['step']],1)[ix].reshape(-1,3,2))
    T=np.concatenate(tri);A=np.abs(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]))/2;flat=[Polygon(t).buffer(.05) for t in T[A>.05]];S=STRtree(flat);n=0;Q=[]
    for h in homes.values():
        q=h['q'];h['pack']=q.intersects(TOOMPEA.buffer(60)) and unary_union([flat[j] for j in S.query(q)]).intersection(q).area>.3*q.area
        # `pack`: maja number (0: ei ole pakis) selle järgi, kelle peal paki kolmnurk on.
        if h['pack']:n+=1;h['pack']=n;Q.append(q)
    H=STRtree(Q);c=T.mean(1);kin=np.zeros(len(T),int)
    for i,p in enumerate(c):
        j=H.nearest(Point(p))
        if Q[j].distance(Point(p))<1.6:kin[i]=j+1
    raw=np.stack([kin&255,kin>>8]).astype('u1').tobytes();open(os.path.join(PUB,'toompea','kodud.bin'),'wb').write(gzip.compress(raw,9,mtime=0))
    print('pakis maju',n,flush=True)
# ---- tänavavõrk (sama mis tanavad.py, aga kogu südalinna kohta)
def network(E,road):
    solid=prep(unary_union([road,*[poly(p) for g in HILL['road'].values() for p in g]]).buffer(.15));lines=[];use=collections.Counter()
    for e in E:
        t=e['tags']
        if t.get('highway') not in SIZE or e['id'] in HILL['known'] or t.get('tunnel') or t.get('bridge') or t.get('area')=='yes' or num(t.get('layer')) or t['highway']=='service' and (t.get('service') in('parking_aisle','drive-through') or t.get('access') in('private','no')):continue
        g=[xy(p) for p in e['geometry']];g=[p for i,p in enumerate(g) if not i or p!=g[i-1]]
        if len(g)<2:continue
        one=t.get('oneway') in('yes','-1') or t.get('junction')=='roundabout';g=g[::-1] if t.get('oneway')=='-1' else g
        n=num(t.get('lanes'));lines.append((g,t.get('name',''),int(one),n or (1 if one else 2),num(t.get('maxspeed')) or (20 if t['highway']=='service' and not t.get('name') else 30 if t['highway'] in('residential','living_street','service') else 50),round(n*3.2 if n else SIZE[t['highway']],1),t['highway']))
    for w in HILL['ways']:lines.append((ring(w['xy']),w['name'],w['one'],w['lanes'],w['limit'],w['wide'],'residential'))
    for g,*_ in lines:
        for p in g:use[p]+=1
        use[g[0]]+=1;use[g[-1]]+=1
    out=[]
    for g,*m in lines:
        if m[5]=='service' and not m[0] and LineString(g).length<25:continue
        cut=[0]+[i for i in range(1,len(g)-1) if use[g[i]]>1]+[len(g)-1]
        for a,b in zip(cut,cut[1:]):
            c=clip(g[a:b+1],solid)
            if c:out.append((*m[:5],c))
    return out
def clip(g,solid):
    L=LineString(g)
    if L.length<3:return None
    on=[solid.contains(L.interpolate(d)) for d in np.arange(0,L.length+.01,2)]
    if not any(on):return None
    a=next(i for i,v in enumerate(on) if v);b=len(on)-1-next(i for i,v in enumerate(on[::-1]) if v)
    if sum(on[a:b+1])<.8*(b-a+1):return None
    s0=0 if a==0 else a*2;s1=L.length if b>=len(on)-2 else b*2
    if s1-s0<3:return None
    return [(round(p.x,2),round(p.y,2)) for p in [L.interpolate(s0)]+[Point(p) for p in g if s0<L.project(Point(p))<s1]+[L.interpolate(s1)]]
# ---- majade pildid
SHEETS={}
def sheet(i):
    from ruudud import sheet_read
    if i not in SHEETS:V,o,q,_=sheet_read(os.path.join(STORE,'a%d.bin'%i));SHEETS[i]=V[:,:,:3]*q+o
    return SHEETS[i]
def pictures(no,box_):
    """Liini nähtavad kolmnurgad alal: (leht, numbrid, keskpunktid)."""
    from ruudud import shown
    for i,runs,at in load('majad','liin%s.json'%no)['sheets']:
        if any(a[2]<box_[2] and a[4]>box_[0] and a[3]<box_[3] and a[5]>box_[1] for a in at):
            P=sheet(i);k=np.nonzero(shown(runs,len(P)))[0];yield i,k,P[k]
# ---- üks liin
# Kohad, kus alusandmete asfalt jookseb üle kõnnitee ja autod pääseksid sisse sealt, kust päriselt ei saa: Kosmose kino esine plats
# (Pärnu mnt poolt eraldavad seda kõnnitee, postid ja kivid; sissesõit on maja 43 kõrvalt).
SHUT=Polygon([(1310.6,-488.6),(1307.1,-494.9),(1305.75,-500),(1304.4,-505),(1302.7,-511),(1304.4,-508.6),(1307.1,-507.6),(1315.5,-519.4),(1317.1,-516.9),(1319,-512.4),(1319.3,-509.3),(1321.9,-504.8),(1324.8,-501.7),(1326,-500.4),(1317.4,-486.9),(1315.4,-484.6)])
def shut(C):
    old=area(C['kerbs'])
    if old.intersection(SHUT).area<1:return False
    C['kerbs']=rings(old.difference(SHUT))
    for c in C['cells']:
        b=box(c['i']*S,c['j']*S,c['i']*S+S,c['j']*S+S)
        if not b.intersects(SHUT):continue
        a=area(c['asphalt']).difference(SHUT);c['asphalt']=rings(a);c['walk']=rings(area(c['walk']).union(SHUT.intersection(b)).difference(a.buffer(.02)));c['grass']=rings(area(c['grass']).difference(SHUT))
    P=C.get('parked') or [];C['parked']=[v for i in range(0,len(P),4) if not SHUT.buffer(.8).contains(Point(P[i]/10,P[i+1]/10)) for v in P[i:i+4]];return True
# Hiljem lisandunud alad ja nende osa, mida vana ühine südalinn (majad „keskus“) ei katnud: sealt saab maja pildi, kui ükski liin seda ei näita.
FRESH={'uusmaailm':UUSMAAILM.difference(Polygon([(1864,-918),(1282,-882),(1245,-627),(1100,-373),(845,-609),(409,-736),(409,-227),(1864,-227)]).buffer(60)),'kalamaja':KALAMAJA.buffer(20).difference(SUDALINN),'sadam':SADAM.buffer(20).difference(SUDALINN).difference(KALAMAJA),'juhkentali':JUHKENTALI.buffer(20).difference(SUDALINN)}
spare=lambda q:next((k for k,a in FRESH.items() if q.centroid.within(a)),'keskus')
# Need alad lähevad kaasa ainult neile liinidele, mis nende kõrvalt mööda sõidavad: teistel jääb fail väiksemaks. Tramm rööbastelt maha ei sõida.
def centre(no,R):
    far=[a for a in(UUSMAAILM,KALAMAJA,SADAM,JUHKENTALI) if no[0]=='T' or R.away(a)>150];return KESKLINN.difference(unary_union(far)) if far else KESKLINN
def town(no,D):
    f='linn%s.json'%last(no);C=load(f);R=route(no);G=ground(no);old=area(C['kerbs']);own=R.buffer(OWN);CENTRE=centre(no,R);Z=CENTRE.intersection(G)
    if Z.area<1e4:print(no,'ei puutu südalinna');return
    out=Z.difference(own);solid=unary_union([Polygon(ring(h['p'])).buffer(0) for h in C['houses'] if len(h['p'])>5])
    # Oma ribasse ainult terved tänavad, mis seal veel puuduvad, mitte lähemal kui 25 m liinist.
    gaps=D['road'].intersection(Z.intersection(own).difference(R.buffer(25))).difference(old.buffer(.6)).buffer(-1.5).buffer(1.6);gaps=unary_union([p for p in parts(gaps) if p.area>60]);gaps=gaps.difference(solid.buffer(.3)) if not gaps.is_empty else gaps
    gaps=gaps.union(D['lead'].intersection(Z.intersection(own)).difference(old).difference(solid.buffer(.3)))
    add=D['road'].intersection(out).union(gaps);road=old.union(add);touch=add.difference(old).buffer(3)
    # Õmbluskohas silutakse vaid uue osa ümbert.
    road=old.union(road.buffer(.6,join_style=2).buffer(-.6,join_style=2).intersection(touch)).buffer(0);sea=unary_union([a.buffer(500).intersection(w).difference(own) for a,w in((KALAMAJA,box(-400,1500,1900,2700)),(SADAM,box(1500,900,4000,2700))) if Z.intersects(a.buffer(-50))]);wet=D['water'].intersection(out.union(sea)).difference(road);foot=D['foot'].intersection(out.union(gaps.buffer(3))).difference(road.buffer(.02))
    cells={(c['i'],c['j']):c for c in C['cells']};fresh=0
    for (i,j),t in D['tone'].items():
        b=box(i*S,j*S,i*S+S,j*S+S)
        if not b.intersects(Z) and not b.intersects(sea):continue
        c=cells.get((i,j));o=c is not None
        if not o:c=dict(i=i,j=j,asphalt=[],walk=[],grass=rings(b),water=[]);C['cells'].append(c);fresh+=1
        if o and not b.intersects(touch) and not b.intersects(foot) and not b.intersects(wet):continue
        for k in('tone','nofoto'):
            if k in t and k not in c:c[k]=t[k]
        a=road.intersection(b);w=wet.intersection(b);c['asphalt']=rings(a);W=area(c['water']).union(w).difference(a) if not w.is_empty else area(c['water']);c['water']=rings(W) if not w.is_empty else c['water']
        c['walk']=rings(area(c['walk']).union(foot.intersection(b)).difference(a.buffer(.02)).difference(W));c['grass']=rings(area(c['grass']).difference(a).difference(w))
    C['kerbs']=rings(road)
    # Puud, autod, rattarajad, rööpad ja tulbad ainult uuel alal.
    # Mille ümber liin ise juba midagi teab, sinna teist ei tule.
    grid=lambda pts:STRtree([Point(p) for p in pts]) if pts else None
    clear=lambda T,x,y,d:T is None or len(T.query(Point(x,y).buffer(d),predicate='intersects'))==0
    zone=prep(out);T=grid(C['trees']);hard=prep(road.buffer(.2));mine=[];guess=[]
    for g,x,y,k in D['trees']:
        if zone.contains(Point(x,y)) and clear(T,x,y,1.8) and not hard.contains(Point(x,y)):(guess if g else mine).append(([x,y],k))
    n=C['omad'];C['liigid']=C['liigid'][:n]+''.join(k for _,k in mine)+C['liigid'][n:]+''.join(k for _,k in guess);C['trees']=C['trees'][:n]+[p for p,_ in mine]+C['trees'][n:]+[p for p,_ in guess];C['omad']=n+len(mine)
    P=C.get('parked') or [];T=grid([(P[i]/10,P[i+1]/10) for i in range(0,len(P),4)]);AX=[(LineString(g),1.9 if w<4.7 else 1.) for *_,w,g in D['net']];AS=STRtree([a for a,_ in AX])
    # Auto ei seisa keset kitsast tänavat, muidu buss läbi ei mahu.
    amid=lambda x,y:any(AX[j][0].distance(Point(x,y))<AX[j][1] for j in AS.query(Point(x,y).buffer(2)))
    more=[c for c in D['cars'] if zone.contains(Point(c[0]/10,c[1]/10)) and not amid(c[0]/10,c[1]/10) and clear(T,c[0]/10,c[1]/10,2.4)]
    # Kahel pool kitsast tänavat vastamisi: üks pool jääb tühjaks, et buss vahelt läbi mahuks.
    def side(x,y):
        l=[(AX[j][0].distance(Point(x,y)),j) for j in AS.query(Point(x,y).buffer(3))]
        if not l:return 0
        g=AX[min(l)[1]][0];d=g.project(Point(x,y));a,b=g.interpolate(max(d-.5,0)),g.interpolate(min(d+.5,g.length));v=((b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x))/max(math.hypot(b.x-a.x,b.y-a.y),.01);u=1 if (b.x-a.x,b.y-a.y)>(0,0) else -1;return v*u
    hold=[(P[i]/10,P[i+1]/10) for i in range(0,len(P),4)]+[(c[0]/10,c[1]/10) for c in more];turn=[side(*p) for p in hold];HT=STRtree([Point(p) for p in hold]) if hold else None
    def tight(x,y):
        s=side(x,y);return s>0 and any(turn[j]<0 and s-turn[j]<5.2 for j in HT.query(Point(x,y).buffer(8)))
    more=[c for c in more if not tight(c[0]/10,c[1]/10)];P=[v for i in range(0,len(P),4) if not(zone.contains(Point(P[i]/10,P[i+1]/10)) and (amid(P[i]/10,P[i+1]/10) or tight(P[i]/10,P[i+1]/10))) for v in P[i:i+4]];C['parked']=P+[v for c in more for v in c]
    def lines(key,wrap,least):
        have=unary_union([LineString(ring(wrap(r)[1])) for r in C.get(key) or [] if len(wrap(r)[1])>3]).buffer(.8);o=[]
        for k,g in D[key]:
            g=g.intersection(out).difference(have)
            o+=[(k,[round(v,2) for p in q.coords for v in p]) for q in getattr(g,'geoms',[g]) if q.geom_type=='LineString' and q.length>least]
        return o
    cyc=lines('cycle',lambda r:(r[0],r[1:]),4);C['cycle']=(C.get('cycle') or [])+[[k,*p] for k,p in cyc];rl=lines('rails',lambda r:r,6);C['rails']+=[[k,p] for k,p in rl]
    fc=lines('fences',lambda r:(r[0],r[1:]),4)
    if fc or C.get('fences'):C['fences']=(C.get('fences') or [])+[[k,*p] for k,p in fc]
    T=grid([b[1:3] for b in C['boards']]);C['boards']+=[b for b in D['boards'] if zone.contains(Point(b[1],b[2])) and clear(T,b[1],b[2],5)]
    # Majad. Kes on liinil juba pildiga, jääb; teised saavad pildi sellelt liinilt, kes neist kõige lähemalt möödub.
    L=load('majad','liin%s.json'%no);drawn={k:set(L[k]) for k in('fill','far')};index={};Q=[]
    for key,A in(('fill',C['houses']),('far',C['distant'])):
        for i,h in enumerate(A):
            p=h['p'] if key=='fill' else h[:-1]
            if len(p)>5:q=Polygon(ring(p)).buffer(0);Q.append((key,i,q))
    ST=STRtree([q for *_,q in Q]);T1=load('toompea','toompea.json')['drop'].get(no,{});T2=load('tornid','tornid.json')['drop'].get(no,{});lost=lambda key,i:i in T1.get(key,()) or i in T2.get(key,())
    want={};shot=[];packs={};wide=prep(CENTRE.buffer(250).intersection(G));fresh_=0
    for H in D['homes'].values():
        q=H['q']
        if not wide.contains(q.representative_point()):continue
        m=[Q[j] for j in ST.query(q) if Q[j][2].intersection(q).area>.6*min(q.area,Q[j][2].area)] if len(Q) else []
        if m:key,i,_=max(m,key=lambda e:e[2].intersection(q).area)
        else:key,i='far',len(C['distant']);C['distant'].append([round(v,1) for v in H['p']]+[H['h']]);drawn['far'].add(i);fresh_+=1
        near=CENTRE.buffer(60).contains(q.centroid)
        if H['pack'] and near and (i in drawn[key] or i in T1.get(key,())):packs[key,i]=H['pack'];want.setdefault(min(H['photo'])[1] if H['photo'] else spare(q),[]).append((key,i,q));continue
        if H['pack'] and near and not lost(key,i):packs[key,i]=H['pack'];want.setdefault(no,[]).append((key,i,q));continue
        if i not in drawn[key] or lost(key,i):shot.append(q);continue
        if near:want.setdefault(min(H['photo'])[1] if H['photo'] else spare(q),[]).append((key,i,q))
    # Toompea paki majad jäävad kaugelt paistma pakist (toompea_linn.py); lähedal astub asemele päris maja (`pack`).
    sheets={s[0]:s for s in L['sheets']};given=collections.defaultdict(set);standin=[];tris=0
    from ruudud import runs_of,shown
    for who,l in want.items():
        z=unary_union([q.buffer(1.6) for *_,q in l]);names=[(a,q) for a,(*_,q) in enumerate(l)]+[(None,q) for q in shot if q.intersects(z)];T=STRtree([q for _,q in names]);b=z.bounds;zp=prep(z);uses=collections.defaultdict(set);roof=collections.defaultdict(float);got=collections.defaultdict(lambda:collections.defaultdict(list))
        for i,k,V in pictures(who,b):
            c=V[:,:,:2].mean(1);near=(c[:,0]>b[0])&(c[:,0]<b[2])&(c[:,1]>b[1])&(c[:,1]<b[3])
            for a in np.nonzero(near)[0]:
                p=Point(c[a])
                if not zp.contains(p):continue
                j=T.nearest(p);h=names[j][0]
                if h is None or names[j][1].distance(p)>1.6:continue
                got[h][i].append(int(k[a]));roof[h]+=abs(np.cross(V[a,1,:2]-V[a,0,:2],V[a,2,:2]-V[a,0,:2]))/2
        for h,by in got.items():
            key,i,q=l[h]
            if roof[h]<.5*q.area:continue
            if (key,i) in packs:standin.append(['pack',packs[key,i],sorted(by)])
            else:drawn[key].discard(i);standin.append([key,i,sorted(by)])
            if who==no:continue
            for s,k in by.items():given[s].update(k);tris+=len(k)
    for s,k in given.items():
        V=sheet(s);k=np.array(sorted(k));on=np.zeros(len(V),bool);p=[]
        if s in sheets:on|=shown(sheets[s][1],len(V));k=k[~on[k]]
        if not len(k):continue
        on[k]=True;c=V[k][:,:,:2];t=np.floor(c.mean(1)/90).astype(int)
        for u in np.unique(t,axis=0):v=c[(t==u).all(1)].reshape(-1,2);p.append([OFF,OFF,*np.floor(v.min(0)).astype(int).tolist(),*np.ceil(v.max(0)).astype(int).tolist()])
        if s in sheets:sheets[s][1]=runs_of(on);sheets[s][2]+=p
        else:L['sheets'].append([s,runs_of(on),p])
    L['sheets'].sort(key=lambda s:s[0]);L['fill']=sorted(drawn['fill']);L['far']=sorted(drawn['far']);L['near']=standin
    # Tänavavõrk: ühise võrgu lõigud asendavad liini omad, mis nendega samal teljel käivad.
    N=load('tanavad%s.json'%last(no));solid=prep(unary_union([road,*[poly(p) for g in HILL['road'].values() for p in g]]).buffer(.15));net=[]
    for name,one,lanes,limit,w,g in D['net']:
        if LineString(g).intersection(Z).length<.5*LineString(g).length:continue
        c=clip(g,solid)
        if c:net.append((name,one,lanes,limit,w,c))
    axis=[LineString(g).buffer(.4) for *_,g in net];AT=STRtree(axis);stay=[]
    for w in N['ways']:
        g=LineString(ring(w[5]))
        if not any(axis[j].intersection(g).length>.85*g.length for j in AT.query(g)):stay.append(w)
    before=sum(LineString(ring(w[5])).length for w in N['ways']);N['ways']=stay
    for name,one,lanes,limit,w,g in net:
        if name not in N['names']:N['names'].append(name)
        N['ways'].append([N['names'].index(name),one,lanes,limit,w,[v for p in g for v in p]])
    lay=Z.difference(R.buffer(14)).difference(unary_union([poly(p) for g in HILL['road'].values() for p in g]).buffer(.1));C['kivi']=[]
    for k,z,g in D['kivi']:
        g=g.intersection(lay).intersection(road if z==0 else foot.union(own))
        # Ruutudena, et kaugemaid ei peaks joonistama.
        for a in range(int(g.bounds[0]//T_),int(g.bounds[2]//T_)+1) if not g.is_empty else ():
            for b_ in range(int(g.bounds[1]//T_),int(g.bounds[3]//T_)+1):
                for p in rings(g.intersection(box(a*T_,b_*T_,a*T_+T_,b_*T_+T_)),1):C['kivi'].append([k,z,p])
    C['kesk']=[round(v) for p in max(parts(Z),key=lambda p:p.area).simplify(2).exterior.coords[:-1] for v in p]
    shut(C);save(C,f);save(N,'tanavad%s.json'%last(no));json.dump(L,open(os.path.join(STORE,'liin%s.json'%no),'w',newline=''),separators=(',',':'))
    print(no,'asfalti juurde m2',round(add.difference(old).area),'ruute',fresh,'maju',fresh_,'pildiga',len(standin),'lehti',len(L['sheets']),'(+%d)'%(len(L['sheets'])-len(sheets)),'kolmnurki',tris,'puid',len(mine)+len(guess),'autosid',len(more),'rööpaid',len(rl),'km %.1f -> %.1f'%(before/1e3,sum(LineString(ring(w[5])).length for w in N['ways'])/1e3),'KB',os.path.getsize(os.path.join(PUB,f))//1024,flush=True)
if __name__=='__main__':
    if sys.argv[1:]==['kokku']:together()
    # Ainult suletud kohad, valmis failidesse: kesklinn.py sulge
    elif sys.argv[1:]==['sulge']:
        for f in sorted(glob.glob(os.path.join(PUB,'linn*.json'))):
            C=json.load(open(f,encoding='utf8'))
            if 'cells' in C and shut(C):save(C,os.path.basename(f));print(os.path.basename(f))
    else:
        D=pickle.load(open(CACHE,'rb'))
        for no in sys.argv[1:]:town(no,D)
