# Toompea tänavad ja Lossi plats: python tools/lossiplats.py → public/lossiplats/lossiplats.json
# Enne: tools/toompea.py (majade jälg tuleb tema failist). Pärast: tools/korgus.py, tools/tanavad.py, tools/puud.py.
# Teljed ja katted on OSM-ist, laiused, äärekivid ja platsi jooned mõõdetud Maa-ameti ortofotolt; majade vahel piirab neid maja jälg.
import json,os,math,gzip,numpy as np
from shapely.geometry import LineString,Point,Polygon,MultiPolygon,box
from shapely.ops import unary_union,linemerge
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));OUT=os.path.join(ROOT,'public','lossiplats')
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
# ---- Majad: toompea.bin-i kolmnurgad pealtvaates
def triangles():
    d=os.path.join(ROOT,'public','toompea');info=json.load(open(d+'/toompea.json'));b=np.frombuffer(gzip.decompress(open(d+'/toompea.bin','rb').read()),np.uint8).astype(np.int64);O=np.array(info['origin']);q=info['step'];at=0;out=[]
    for kind,n,l in info['parts']:
        v=[np.cumsum(b[at+k*n*2:at+k*n*2+n]|b[at+k*n*2+n:at+k*n*2+2*n]<<8)&65535 for k in range(3)];at+=n*10;e=b[at:at+l]|b[at+l:at+2*l]<<8|b[at+2*l:at+3*l]<<16;ix=np.cumsum(np.where(e&1,-((e+1)>>1),e>>1));at+=l*4
        if kind!='kalju':out.append((O+np.stack(v,1)*q)[ix].reshape(-1,3,3))
    return np.concatenate(out)
AREA=box(850,30,1300,600)
def houses():
    T=triangles();c=T.mean(1);T=T[(c[:,0]>840)&(c[:,0]<1310)&(c[:,1]>20)&(c[:,1]<620)];P=[]
    for t in T:
        p=Polygon(t[:,:2])
        if p.area>1e-3:P.append(p.buffer(.03,join_style=2))
    U=unary_union(P).buffer(.25,join_style=2).buffer(-.3,join_style=2);return [Polygon(g.exterior).simplify(.12) for g in getattr(U,'geoms',[U]) if g.area>3]
# ---- Tänavad OSM-ist: [kood, kate, poollaius, haare] – haare on kaugus teljest, milleni ulatub kõnnitee; pole sõidetav, kui rada on False
STREETS=[
 (43905251,'sett',2.25,5,True),(8100433,'cobble',2.6,6,True),(46136665,'cobble',2.2,5,True),(8101108,'sett',2.7,6.5,True),(43874750,'cobble',2.6,5,True),(45087210,'cobble',1.85,4.2,True),
 (46136662,'sett',2.6,5.5,True),(643432907,'sett',2.9,5,True),(8100435,'sett',2.7,6,True),(8100432,'sett',3.2,3.2,True),(53752147,'sett',3.2,3.2,True),
 (1426824899,'cobble',2.2,5,True),(1426824905,'sett',2.6,5,True),(50034043,'cobble',2.6,5.5,True),
 (45087213,'cobble',1.3,3,False),(28265063,'sett',1.2,3,False),(28265080,'sett',1.5,4,False),(8101424,'cobble',1.7,3,False),(28265074,'cobble',2.4,5,False),(633370807,'cobble',2.4,4,False),(28130581,'cobble',2.5,3.2,False)]
WAYS={}
for f in('osm85b.json','osm_kesk.json'):
    for e in json.load(open(os.path.join(ROOT,'andmed',f),encoding='utf8'))['elements']:
        if e['type']=='way' and e.get('geometry'):WAYS[e['id']]=e
axis=lambda i:[xy(p) for p in WAYS[i]['geometry']]
B=houses();H=unary_union(B);near=H.intersection(AREA)
# Telg kitsas vahes keskele: mõlemalt poolt mõõdetud vahe majadeni, ristmikusõlmed jäävad paika.
def centred(P,most=3.):
    L=LineString(P);n=max(2,round(L.length/3));S=np.linspace(0,L.length,n+1);off=[]
    for s in S:
        a,b=L.interpolate(max(0,s-1)),L.interpolate(min(L.length,s+1));h=math.atan2(b.y-a.y,b.x-a.x);c=L.interpolate(s);g=[]
        for k in(1,-1):
            r=LineString([(c.x,c.y),(c.x-math.sin(h)*9*k,c.y+math.cos(h)*9*k)]).intersection(near);g.append(9 if r.is_empty else Point(c.x,c.y).distance(r))
        off.append(max(-most,min(most,(g[0]-g[1])/2)) if max(g)<6 or min(g)<2.6 else 0)
    off=np.array(off);k=np.array([1,2,3,2,1.]);o=np.convolve(np.pad(off,2,mode='edge'),k/k.sum(),'valid');o*=np.clip(np.minimum(S,L.length-S)/5,0,1);out=[]
    for s,d in zip(S,o):
        a,b=L.interpolate(max(0,s-1)),L.interpolate(min(L.length,s+1));h=math.atan2(b.y-a.y,b.x-a.x);c=L.interpolate(s);out.append((c.x-math.sin(h)*d,c.y+math.cos(h)*d))
    return out
BIG=(8101293,1091671789,8100430,456091093,78715687,633370812,28265060,8100429);use={}
for i in [i for i,*_ in STREETS]+list(BIG):
    for p in WAYS[i]['geometry']:use.setdefault((p['lon'],p['lat']),set()).add(i)
def whole(i):
    g=WAYS[i]['geometry'];cut=[0]+[k for k in range(1,len(g)-1) if len(use[(g[k]['lon'],g[k]['lat'])])>1]+[len(g)-1];out=[]
    for a,b in zip(cut,cut[1:]):out+=centred([xy(p) for p in g[a:b+1]])[1 if out else 0:]
    return out
ax={i:whole(i) for i,*_ in STREETS}
poly=lambda *p:Polygon(p).buffer(0)
# Suuremad tänavad ja plats käsitsi ortofotolt.
TOOMPEA=poly((1099.05,98),(1096.6,112),(1092.9,132),(1090.6,146),(1087.9,162),(1085.4,178),(1083.4,189),(1079,193.9),(1071,194.4),(1066,204),(1073,204.6),(1076.6,208),(1077.4,215),(1077,228),(1074.6,244),(1070.4,257.5),(1079.6,257.5),(1082.4,247),(1085,232),(1086.4,216),(1087.6,207),(1090.5,201.6),(1097,199.9),(1097,193.9),(1093.4,190.6),(1094.4,180),(1097.2,163),(1099.4,146),(1101.2,133),(1103.6,117),(1105.8,98))
FALGI=poly((914,198.35),(925,197.4),(950,196.6),(975,195.4),(1000,194.6),(1030,194.4),(1071,194.4),(1072,204.6),(1062,203.7),(1030,203.4),(1000,202.9),(980,204.6),(960,207.2),(940,208.2),(925,206.6),(914,204.7))
KOMANDANDI=LineString([(1090,196.9),(1110,195.2),(1135,193.2),(1160,187.4),(1180,180),(1200,171.6),(1222,161.4),(1227.03,159.06)]).buffer(3.05,cap_style=2,join_style=1)
RING=poly((1070.4,257),(1067.8,263),(1066.5,270),(1064.3,283),(1062.6,293),(1060.6,305),(1058.6,316),(1056.9,323),(1055.4,331),(1059.6,331),(1062.2,325.2),(1075,329.7),(1090,335.4),(1104,339.6),(1110.8,336.2),(1117.4,342),(1115.2,349),(1125.6,349),(1129.4,337.5),(1131.6,328),(1133.4,318),(1136.4,308.6),(1139.6,307.6),(1139.6,302.4),(1136,301.6),(1132,295.4),(1126,287.6),(1119.4,281.6),(1111,277.6),(1102,275.2),(1091,273.9),(1078.6,273.2),(1077.2,268),(1079.6,257))
SQUARE=poly((1036.2,257.4),(1070.4,257.4),(1067.8,263),(1066.5,270),(1064.3,283),(1062.6,293),(1060.6,305),(1058.6,316),(1056.9,323),(1055.4,331),(1050,331),(1050,316),(1033.8,314),(1033,331),(1026,331),(1027,300),(1031,262))
KIRIKU=poly((1050.6,410.5),(1112.4,408.5),(1121.5,414),(1141,425),(1147,436),(1138,447),(1131.6,458),(1130,471),(1134,481),(1136,492),(1124,490),(1121,472),(1120.8,456),(1116,441),(1107.6,427.4),(1095,424.8),(1058,425.8),(1056.4,428),(1050.6,428))
NEVSKI=next(b for b in B if b.contains(Point(1098,305)))
foot=unary_union([NEVSKI.buffer(5.5).buffer(-3.4),poly((1096,287.4),(1108,287.6),(1116.5,290.6),(1119.5,298),(1119,306),(1100,300))]).difference(NEVSKI.buffer(-.4))
free=lambda g,d:g.difference(H.buffer(d,join_style=2))
narrow={}
for i,kind,half,reach,_ in STREETS:narrow[i]=(kind,free(LineString(ax[i]).buffer(half,cap_style=2 if not i in(8100432,) else 1,join_style=1),.55),free(LineString(ax[i]).buffer(reach,cap_style=2,join_style=1),-.35))
# Otsad jäävad vastu liinilinna asfalti (2 cm ülekattega): lõige sealtpoolt sirge risttänavat.
CUTS=[((1098.78,99.75),(1104.79,102.39),(0,-1)),((918.27,204.64),(921.23,198.21),(-1,0)),((1219.31,159.06),(1226.85,162.72),(1,0))]
def beyond(a,b,side):
    a,b=np.array(a),np.array(b);d=(b-a)/np.hypot(*(b-a));n=np.array([-d[1],d[0]]);n=n if n@side>0 else -n;p,q=a-d*2.5+n*.02,b+d*2.5+n*.02;return Polygon([p,q,q+n*14,p+n*14])
main=free(unary_union([TOOMPEA,FALGI,KOMANDANDI]).buffer(3).buffer(-3),.8).difference(unary_union([beyond(*c) for c in CUTS]))
ring=free(RING,.5).difference(foot.buffer(0)).difference(main)
square=free(SQUARE,-.35).difference(ring)
kiriku=free(KIRIKU,.9)
road={'asphalt':main,'plaza':square,'sett':unary_union([ring,kiriku]+[r for k,r,_ in narrow.values() if k=='sett']),'cobble':unary_union([r for k,r,_ in narrow.values() if k=='cobble'])}
road['sett']=road['sett'].buffer(1.4,join_style=1).buffer(-1.4,join_style=1).difference(H.buffer(.5,join_style=2)).difference(main).difference(square).difference(foot)
road['cobble']=road['cobble'].buffer(1.2).buffer(-1.2).difference(H.buffer(.5,join_style=2)).difference(road['sett']).difference(main)
level=unary_union([g.buffer(.02) for g in road.values()]).buffer(-.02)
# Kõnniteed. Falgi tee põhjapoolne on kuni terrassimüürini, Toompea tänava läänepoolne lai.
WALKS=[foot,poly((914,204),(925,206),(940,207.8),(960,206.8),(980,204.4),(1000,202.8),(1030,203),(1062,203.4),(1074,204.4),(1077.5,209),(1077,228),(1074.6,244),(1070.4,257.6),(1036,257.6),(1036,255),(1063,255.2),(1069.4,247),(1072.4,232),(1072,221),(1068.4,213.6),(1061,209.6),(1052,208.3),(978,208.3),(968,209.4),(958,210.2),(940,210.4),(925,208.9),(914,207)),
 poly((914,196),(950,194),(975,192.7),(1000,192),(1071,191.8),(1078.6,190.6),(1081.4,178),(1083.8,162),(1086.6,146),(1088.8,132),(1092.6,112),(1095.2,98),(1099.2,98),(1093,132),(1088,162),(1083.4,189.4),(1079,194.4),(1000,195),(950,197),(914,199)),
 poly((1105.6,98),(1107.6,98),(1105.4,117),(1101.2,146),(1096.2,180),(1095.4,189.6),(1099,191),(1110,190.2),(1135,188.4),(1159,182.6),(1178,175.6),(1198,167),(1224,155),(1227,160),(1200,172),(1160,188),(1097,197),(1092,190)),
 poly((1086,214),(1088,200.6),(1110,197.6),(1135,195.6),(1160,189.8),(1181,182.4),(1202,173.8),(1229,161.4),(1231,164.4),(1203,177.6),(1182,186),(1161,193.2),(1136,198.6),(1111,200.6),(1091,203),(1089.6,216),(1087.4,232),(1084.6,247),(1081.8,258),(1080.4,264),(1080.8,271),(1092,271.4),(1103,272.6),(1112,274.8),(1113,266),(1127,265.4),(1129,270),(1129,281),(1133.4,291),(1138.6,299.6),(1150,302.2),(1172,304.4),(1172,309),(1150,307.6),(1139,308.4),(1137.6,316),(1135.6,328),(1137,331),(1133,338),(1130,350),(1124,350),(1128,337),(1131,318),(1135,308),(1130,295),(1118,282),(1092,275),(1077,274),(1076,268),(1079,257),(1084,232)),
 poly((1059,327.4),(1059,324),(1104,337),(1111,334),(1119,342),(1116,350),(1104,349),(1060,331))]
walk=unary_union([free(g,-.35) for g in WALKS]+[c for *_,c in narrow.values()]+[free(poly((1050.6,408),(1112.6,406),(1124,413),(1144,423),(1152,436),(1140,448),(1133.6,459),(1133,471),(1138,482),(1138,492),(1122,492),(1119,472),(1118.6,457),(1113.6,442),(1106,429.6),(1095,427),(1058,428),(1050,430)),-.35)])
walk=walk.buffer(.5).buffer(-.5).difference(level).difference(H.buffer(-.4));walk=unary_union([g for g in getattr(walk,'geoms',[walk]) if g.area>1.5])
# Parkimisalad platsil (tumedam sillutis) ja kuberneri aed: purukivirajad ja OSM-i murud, mille servas on hekk.
BAYS=[((1036.7,304.4),(1057.2,307.2),(1057.8,302.6),(1036.7,300.2)),((1038.6,283.3),(1061.1,286.1),(1061.1,280.8),(1039.1,278.3)),((1040.6,270),(1062.2,272.8),(1062.8,267.8),(1040.6,265.6))]
GARDEN=poly((1036.4,208.95),(1052,208.95),(1061,210.4),(1067.7,214.2),(1071.2,220.8),(1071.7,232),(1069.2,245.6),(1063.6,255),(1036.4,254.9)).difference(H.buffer(.1))
PLOTS=[1097372970,1097372971,1097372975,1097372976]
fan=lambda g:[p for p in getattr(g,'geoms',[g]) if isinstance(p,Polygon) and p.area>.4]
# Äärekivi on seal, kus sõidutee kõrval on kõnnitee või muru; tänavaotstes (liinilinna asfalt) ja väljakul seda pole.
ENDS=[LineString(c[:2]).buffer(.5,cap_style=2) for c in CUTS]
edge=level.simplify(.04).boundary.difference(unary_union(ENDS))
r2=lambda v:round(float(v),2)
rings_=lambda p:[flat(p.exterior)]+[flat(h) for h in p.interiors if Polygon(h).area>.3]
flat=lambda ring:[r2(v) for p in list(ring.coords)[:-1] for v in p[:2]]
kerbs=[]
for g in getattr(edge,'geoms',[edge]):
    if g.length>.3:kerbs.append(g)
kerbs=linemerge(kerbs) if len(kerbs)>1 else kerbs[0]
KERBS=[]
for g in getattr(kerbs,'geoms',[kerbs]):
    p=np.array(g.coords);m=(p[0]+p[1])/2;d=p[1]-p[0];d/=np.hypot(*d);
    # Sõidutee jääb joonest vasakule.
    if not level.buffer(.03).contains(Point(m[0]-d[1]*.12,m[1]+d[0]*.12)):p=p[::-1]
    KERBS.append([r2(v) for q in p for v in q])
# ---- Sõidurajad (tools/tanavad.py paneb need tänavavõrku)
name=lambda i:WAYS[i]['tags'].get('name','')
LANES=[]
def lane(i,P,limit,wide,lanes=2,one=None):
    t=WAYS[i]['tags'];LANES.append(dict(id=i,name=name(i),one=int(t.get('oneway')=='yes') if one is None else one,lanes=lanes,limit=limit,wide=wide,xy=[r2(v) for p in P for v in p]))
for i,kind,half,reach,go in STREETS:
    if go:lane(i,ax[i],20,round(half*2,1),1 if WAYS[i]['tags'].get('oneway')=='yes' else 2)
for i,w,l in((8101293,7.4,30),(1091671789,7,30),(8100430,6,30),(456091093,7.4,30),(78715687,7,20),(633370812,6.4,20),(28265060,6.4,20),(8100429,5.6,20)):lane(i,axis(i),l,w,1 if i==8101293 else 2)
GATE=(1074.6,262.6)
for l in LANES:
    if l['id']==78715687:l['xy'][2:2]=GATE
KNOWN=[l['id'] for l in LANES]+[i for i,*_ in STREETS]+[28382471,8101239,28265057]
# Platsile saab lõunapoolsest avast ja ringiga tagasi tänavale: oma rajad, sõidetav piki lossi.
LANES.append(dict(id=0,name='Lossi plats',one=1,lanes=1,limit=20,wide=6,xy=[*GATE,1066,261.6,1056,261.4,1049.5,262.4,1044,265,1040,269.6,1038.4,275,1038.2,281,1039.4,287,1042.4,291.4,1047,294,1053,295,*map(r2,next(p for p in axis(28265060) if abs(p[1]-295)<.2))]))
walls=[]
z=level.buffer(28)
for b in B:
    if b.intersects(z):walls.append(flat(b.simplify(.35).exterior))
# ---- Asjad tänaval: müürid, aed, laternad, pollarid, pingid, märgid, autod, inimesed. Kohad ortofotolt; laternad ja märgid on pandud mõistlikesse kohtadesse.
def set_out():
    lv=level;out=dict(garden=[rings_(g) for g in fan(GARDEN)],plots=[[r2(v) for p in WAYS[i]['geometry'][:-1] for v in xy(p)] for i in PLOTS])
    # Müür: [liik, paksus, x,y,ülemine serv, …]; üle 15 on kõrgus merepinnast, muidu maapinnast. Liigid 0 paekivi, 1 krohvitud rinnatis, 2 punane tellis, 3 raudpiire.
    T=43.55;out['fences']=[[0,.55,974.5,213.4,T,978,209.2,T,1000,209.15,T,1020,209.15,T,1040,209.15,T,1052,209.2,43.5,1057,209.75,43.45,1061,210.7,43.4,1064.8,212.5,43.4,1067.6,214.9,43.4,1069.8,218,43.4,1071,221.4,43.4,1071.5,226,43.4,1071.4,232,43.4,1070.6,239,43.5,1069.3,245,43.7,1067.4,249.6,43.75],
     [1,.4,1131.4,292,.55,1129.2,287,.55,1128.2,281,.55,1127.9,275,.55,1128.4,269.6,.55],
     [0,.5,1085.2,246.8,42.9,1083.6,252,43.1,1082.2,258,43.4,1081.2,264,43.6,1081.5,269.9,44.1],[0,.5,1081.5,269.9,44.1,1092,270.6,44.1,1099,271.3,44.1],[2,.45,1088.4,241,43.2,1090,236,42.9,1091.6,232.6,42.7],
     [0,.4,1092.4,113,.5,1088.7,132,.5,1086.4,146,.5,1083.7,162,.5,1081.4,177,.5],[3,.05,1106.6,112,1,1105.2,121,1,1103.2,134,1,1101.5,146,1,1099.3,160,1],
     [0,.4,914.6,210.2,.6,925,212,.6,940,213,.6,956,213,.6],[3,.05,924,194.6,1,950,193.6,1,975,192.3,1,1000,191.7,1,1040,191.5,1]]
    # Terrassi serv müüri taga: välimine ja sisemine joon, sisemine maapinnal.
    out['deck']=[977,209.4,981,221,1000,209.4,1000,219,1020,209.4,1020,219,1040,209.4,1040,219,1052,209.45,1051,219,1057,210,1055.5,219,1061,210.95,1058,220,1064.6,212.7,1060,221.5,1067.4,215,1061.5,223,1069.5,218.1,1062.6,225,1070.7,221.5,1063.2,227,1071.2,226,1063.4,230,1071.1,232,1063.4,234,1070.3,239,1063,240,1069,245,1062.6,245.5,1067.1,249.6,1062,250.5]
    away=lambda x,y,d:lv.distance(Point(x,y))>=d and near.distance(Point(x,y))>=.3
    # Mis satuks sõiduteele või majja, nihkub lähimasse vabasse kohta.
    def clear(x,y,d):
        for q in np.arange(0,6,.15):
            for a in np.arange(0,6.28,.2):
                u,v=x+q*math.cos(a),y+q*math.sin(a)
                if away(u,v,d):return [r2(u),r2(v)]
    lamps=[]
    def along(i,side,first,gap,reach=.75):
        L=LineString(axis(i));s=first
        while s<L.length-4:
            a,b=L.interpolate(s-.5),L.interpolate(s+.5);h=math.atan2(b.y-a.y,b.x-a.x);c=L.interpolate(s);o=0
            while o<9 and lv.contains(Point(c.x+math.sin(h)*o*side,c.y-math.cos(h)*o*side)):o+=.1
            x,y=c.x+math.sin(h)*(o+reach)*side,c.y-math.cos(h)*(o+reach)*side
            if 918<x<1220 and y>101 and away(x,y,.45) and not any(math.hypot(x-l[0],y-l[1])<11 for l in lamps):lamps.append([r2(x),r2(y),round(math.atan2(c.y-y,c.x-x)*100)])
            s+=gap
    along(8101293,1,16,26);along(1091671789,1,8,24);along(8100430,-1,14,27);along(8100430,1,28,54);along(456091093,-1,14,27)
    for x,y in((1035.4,259.2),(1048,256.6),(1061,256.6),(1034.6,311.4),(1059,326),(1128.8,296),(1127,268),(1114.8,284.6),(1078.6,331.4),(1096,338.4)):
        lamps.append([*(clear(x,y,.45) or (x,y)),0])
    out['lamps']=lamps
    # Seinalaternad kitsastes tänavates: [x,y,suund seinast välja].
    wall=[]
    for i in(43905251,8100433,46136665,8101108,43874750,45087210,46136662,643432907,8100435,8100432,1426824899,1426824905,50034043):
        L=LineString(ax[i]);s=9;k=1
        while s<L.length-3:
            a,b=L.interpolate(s-.5),L.interpolate(s+.5);h=math.atan2(b.y-a.y,b.x-a.x)
            for side in(k,-k):
                c=L.interpolate(s);u=(-math.sin(h)*side,math.cos(h)*side);r=LineString([(c.x,c.y),(c.x+u[0]*9,c.y+u[1]*9)]).intersection(near)
                if r.is_empty:continue
                d=Point(c.x,c.y).distance(r)
                if d>1.5:wall.append([r2(c.x+u[0]*d),r2(c.y+u[1]*d),round(math.atan2(-u[1],-u[0])*100)]);break
            s+=24;k=-k
    out['lanterns']=wall
    calm=lambda l,d:[[*(clear(*q[:2],d) or q[:2]),*q[2:]] for q in l]
    row=lambda a,b,gap:[[r2(a[0]+(b[0]-a[0])*k/n),r2(a[1]+(b[1]-a[1])*k/n)] for n in[max(1,round(math.dist(a,b)/gap))] for k in range(n+1)]
    out['bollards']=row((1063.9,267),(1061.4,286.4),1.55)+row((1057.7,303.2),(1056.4,316.5),1.5)+row((1047.5,301.2),(1056.4,302.8),1.5)+row((1117.2,358.6),(1118.9,351.4),1.8)
    # Pingid: [x,y,suund kuhu istuja vaatab, 0 kivist või 1 valge aiapink].
    out['benches']=calm([[1117.5,281.2,120,0],[1122.4,277.4,150,0],[1118.7,272.6,157,0]],.9)+[[r2(1055.2+4.4*math.cos(a)),r2(227.4+4.4*math.sin(a)),round((a+math.pi)*100),1] for a in(.55,1.15,2.1,3.75,5.35)]
    # Märgid: [x,y,suund kuhu esikülg vaatab, pilt]. 0 ülekäik, 1 sissesõidukeeld, 2 parkla, 3 ühesuunaline, 4 vaateplatvormi viit, 5 ala 20.
    out['signs']=calm([[1070.2,206.1,157,0],[1097.6,192.4,-157,0],[1089.6,209.8,-140,0],[1077.4,190.8,150,0],[1064.6,206,0,3],[1080.6,254.6,-140,5],[1034.2,258.3,0,2],[1113.4,335.6,-40,4],[1127.6,301.8,170,4]],.4)
    out['bins']=[[1062.2,256.4],[1121.8,281.2],[1062.8,227.4]]
    # Pargitud autod: [x,y,suund,mudel+4*värv] – kõik sõiduraja servas või platsi parklas, kohtades kus neid ortofotolgi seisab.
    out['cars']=[[1046.6,281.9,164,0+4*3],[1049.6,282.4,164,1+4*1],[1055.8,283,164,0+4*6],[1053.7,269.5,-150,0+4*0],[1050.6,303.9,164,1+4*4],
     [1092,282.1,2,1+4*0],[1100.6,283.2,9,0+4*9],[1121.3,296.4,118,0+4*1],[1123.5,303,95,1+4*3],[1124.2,309.4,80,0+4*9],
     [1073.4,318.4,113,1+4*7],
     [1062.4,413.2,-2,0+4*6],[1068.6,413,-2,0+4*2],[1078.4,412.7,-2,1+4*8],[1084.2,412.5,-2,0+4*3]]
    # Jalutajad ja ekskursioonirühm: [x,y,vaatesuund].
    grp=lambda x,y,n,r,f=0:[[r2(x+r*math.cos(f+k*6.283/n)*(1+.18*(k%3))),r2(y+r*math.sin(f+k*6.283/n)*(1+.14*(k%2))),round((f+k*6.283/n+math.pi+.3*(k%3-1))*100)] for k in range(n)]
    out['people']=grp(1051.2,309.6,8,1.5)+[[1052.1,309.9,-157]]+[[1034.6,291,0],[1035,293.4,20]]+calm(grp(1074.6,287.6,5,1.1,.7)+[[1123.6,277,140],[1124.6,276.2,170],[1066.4,328.2,-60],[1067.2,327.5,120],[1100.4,283.6-13.1,60],[1057.6,229,200],[1086,204.8+6.2,250],[1115.6,350.5,250]],.35)
    out['trees']=[]
    return out
road['asphalt']=unary_union([road['asphalt']]);halves=[p for i in(2,3) for p in fan(road['asphalt'].simplify(.04).intersection(box(i*400,0,i*400+400,400)))]
# Kaardi telg ei ole alati sõidutee keskel: sõiduradade jaoks nihutatakse see äärekivide vahele. Otsad jäävad ristmikule.
from collections import Counter
USED=Counter(p for l in LANES for p in set(zip(l['xy'][::2],l['xy'][1::2])))
def centred(xy,most=2.4):
    P=list(zip(xy[::2],xy[1::2]));k=next((i for i in range(1,len(P)-1) if USED[P[i]]>1),0)
    if k:return centred(xy[:2*k+2])+centred(xy[2*k:])[2:]
    L=LineString(list(zip(xy[::2],xy[1::2])));n=max(2,round(L.length/5));T=np.linspace(0,L.length,n+1);full=unary_union([g.buffer(.02) for g in road.values()]);off=[];P=[]
    for t in T:
        p=L.interpolate(t);a,b=L.interpolate(max(0,t-2)),L.interpolate(min(L.length,t+2));u,v=b.x-a.x,b.y-a.y;l=math.hypot(u,v);u,v=u/l,v/l;P.append((p.x,p.y,v,-u))
        c=LineString([(p.x-v*9,p.y+u*9),(p.x+v*9,p.y-u*9)]).intersection(full);c=[q for q in getattr(c,'geoms',[c]) if q.length and q.distance(p)<.5]
        if not full.covers(p):off.append(0);continue # linna asfalt mäe jalamil
        if not c or c[0].length>12.6:off.append(np.nan);continue
        d=[(q[0]-p.x)*v-(q[1]-p.y)*u for q in c[0].coords];off.append(max(-most,min(most,(min(d)+max(d))/2)))
    off=np.array(off);ok=~np.isnan(off)
    if not ok.any():return xy
    off=np.interp(T,T[ok],off[ok]);off=np.convolve(np.pad(off,1,mode='edge'),[.25,.5,.25],'valid')*np.clip(np.minimum(T,L.length-T)/9,0,1)
    q=LineString([(x+a*d,y+b*d) for (x,y,a,b),d in zip(P,off)]).simplify(.06);return [r2(v) for p in q.coords for v in p]
data=dict(area=[850,30,1300,600],road={k:[[flat(p.exterior)]+[flat(h) for h in p.interiors if Polygon(h).area>.3] for p in (halves if k=='asphalt' else fan(g.simplify(.04)))] for k,g in road.items()},
 walk=[[flat(p.exterior)]+[flat(h) for h in p.interiors if Polygon(h).area>.3] for p in fan(walk.simplify(.05))],kerbs=KERBS,ways=[l if l['id'] in(0,8100429,28265060) else dict(l,xy=centred(l['xy'])) for l in LANES],known=KNOWN,walls=walls,bays=[[r2(v) for p in b for v in p] for b in BAYS],ends=[[r2(v) for p in c[:2] for v in p] for c in CUTS],**set_out())
# ---- Maapind 4 m ruudustikus (tools/korgus.py): sõidutee on risti sirge ja piki sujuv, ilma astmeteta.
AXES=[(axis(i),w) for i,w in((8101293,5),(1091671789,4.4),(8100430,3.2),(456091093,4.4),(78715687,4.6),(633370812,4),(28265060,4),(8100429,3.4))]+[(ax[i],h) for i,k,h,r,g in STREETS]
def even(goal,px,py):
    from kalju import ground
    from scipy.spatial import cKDTree
    # Teljed meetrise sammuga; ühine sõlm on ühine punkt.
    num={};P=[];W=[];E=[]
    for line,w in AXES:
        L=LineString(line);n=max(1,round(L.length));last=None
        for k in range(n+1):
            q=L.interpolate(k/n*L.length);key=(round(q.x*2),round(q.y*2)) if k in(0,n) else (len(P),'i')
            hit=next((num[c] for c in((round(q.x*2)+a,round(q.y*2)+b) for a in(-1,0,1) for b in(-1,0,1)) if c in num),None) if k in(0,n) or any(math.hypot(q.x-P[j][0],q.y-P[j][1])<.55 for j in num.values()) else None
            if hit is None and k not in(0,n):hit=next((j for j in num.values() if math.hypot(q.x-P[j][0],q.y-P[j][1])<.55),None)
            if hit is None:hit=len(P);P.append((q.x,q.y));W.append(w);num.setdefault(key,hit) if k in(0,n) else None
            else:W[hit]=max(W[hit],w)
            if last is not None and last!=hit:E.append((last,hit))
            last=hit
    P=np.array(P);W=np.array(W);E=np.array(E);o=np.array([(a,b) for a in(-1.5,0,1.5) for b in(-1.5,0,1.5)]);h=np.median([ground(P[:,0]+a,P[:,1]+b) for a,b in o],0)
    deg=np.bincount(E.ravel(),minlength=len(P))
    for _ in range(90):
        d=np.zeros(len(P));np.add.at(d,E[:,0],h[E[:,1]]-h[E[:,0]]);np.add.at(d,E[:,1],h[E[:,0]]-h[E[:,1]]);h=h+.45*d/np.maximum(deg,2)
    T=cKDTree(P);q=np.stack([px.ravel(),py.ravel()],1);D,I=T.query(q,k=24);k=np.exp(-np.maximum(0,D-D[:,:1])**2/3.);flat_=(k*h[I]).sum(1)/k.sum(1);over=np.clip((D[:,0]-W[I[:,0]]-4.2)/4.5,0,1).reshape(px.shape);over=over*over*(3-2*over)
    # Lossi plats on peaaegu tasane ja jätkab tänava kõrgust; Falgi tee kõnnitee ulatub terrassimüürini.
    from scipy.ndimage import gaussian_filter,map_coordinates
    from kalju import z1,AX0,AY0
    calm=map_coordinates(gaussian_filter(z1,3),[py-AY0,px-AX0],order=1,mode='nearest');yard=(px>1031)&(px<1066)&(py>256)&(py<322)&(over>0);side=(px>968)&(px<1064)&(py>199)&(py<209);over=np.where(side,0,over)
    return np.where(yard,flat_.reshape(px.shape)*(1-over)+calm*over,flat_.reshape(px.shape)*(1-over)+goal*over)
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);f=os.path.join(OUT,'lossiplats.json');old=json.load(open(f,encoding='utf8')) if os.path.exists(f) else {}
    json.dump({**{k:v for k,v in old.items() if k not in data},**data},open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    print('KB',os.path.getsize(f)//1024,'teed m2',{k:round(g.area) for k,g in road.items()},'kõnnitee',round(walk.area),'äärekivi m',round(sum(LineString(np.array(k).reshape(-1,2)).length for k in KERBS)),'maju',len(walls),'radu',len(LANES))
