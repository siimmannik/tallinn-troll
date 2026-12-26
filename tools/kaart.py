# Koondab OpenStreetMapi andmetest ühe linna liinid mõlemas suunas: python tools/kaart.py [81|84|83|72|24|5|2|16|36|63|11|73|T3|40|34|T4|10|42|44|T2|T1|T5|T6]
# 81 ja 85 jagavad linna, teistel on igaühel oma (public/kaart84.json, linn84.json, majad84).
# Iga sõit on üks telgjoon: 81v ja 85v Mustamäele, 81t ja 85t tagasi. Linn on kõigil ühine.
# Koordinaadid on meetrites ida ja põhja suunas punktist 59.433 N, 24.72 E.
# public/kaart.json: teljed, peatused ja liiniinfo (mängu ja testide jaoks).
# public/linn.json: tänavapinnad, majad ja puud 400 m ruutude kaupa (ainult pildi jaoks).
import json,math,os,re,sys
import numpy as np
from shapely.geometry import LineString,Polygon,Point,box,MultiPolygon,MultiLineString
from shapely.ops import unary_union,polygonize
from shapely.strtree import STRtree
from shapely.prepared import prep
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,os.path.join(ROOT,'tools'));from kesk import kesk
NO=sys.argv[1] if len(sys.argv)>1 else '81';LAST='' if NO=='81' else NO
BASE=('osm_kesk.json','osm85b.json','osm85a.json','osm2.json','osm.json') if NO=='81' else ('osm%sb.json'%NO,'osm%sa.json'%NO)
load=lambda n:json.load(open(os.path.join(ROOT,'andmed',n),encoding='utf8'))['elements']
els={(e['type'],e['id']):e for f in BASE for e in load(f)}
W={i:e for (t,i),e in els.items() if t=='way' and e.get('geometry')};N={i:e for (t,i),e in els.items() if t=='node'};R={i:e for (t,i),e in els.items() if t=='relation'}
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
# Liinid 4 ja 2 lähevad Ülemistel samast tunnelist läbi.
TUNNEL=NO in('T4','T2')
if TUNNEL:
    # Keevise tänav on trammi kaldtee kõrval mõne meetri võrra kaugemal: kõrguste ruudustik on 4 m sammuga ja tänav vajuks muidu nõlvale.
    for i in(1552003108,1344424336):
        g=[xy(p) for p in W[i]['geometry']];l=LineString(g);g=[l.interpolate(d).coords[0] for d in np.linspace(0,l.length,max(2,int(l.length/4)))]
        W[i]['geometry']=[dict(lon=(x-7*min(1,max(0,-1187-y)/12,max(0,y+1264)/28))/56750+24.72,lat=y/111400+59.433) for x,y in g]
num=lambda v:float((re.findall(r'[\d.]+',v or '') or [0])[0])
SEPA=(-2411.9,3213.1);PAEKALDA=(5711.5,1919.5);LANE=3.25;REL={'81':{'81v':18964844,'81t':18964845,'85v':18964843,'85t':18964842},'84':{'84v':18964849,'84t':18964848},'83':{'83v':18964846,'83t':18964847},'72':{'72v':11771578,'72t':11771579},'24':{'24v':9868714,'24t':9868716},'5':{'5v':8775402,'5t':1773627},'2':{'2v':1774479,'2t':1781098},'16':{'16v':8678522,'16t':2104364},'36':{'36v':8706967,'36t':3146201},'63':{'63v':11776227,'63t':11776228},'11':{'11v':8760690,'11t':2370455},'73':{'73v':11774336,'73t':11774337},'T3':{'T3a':'a','T3b':'b'},'40':{'40v':3132010,'40t':11771633},'34':{'34v':3170404,'34t':11783378},'T4':{'T4a':'a','T4b':'b'},'T2':{'T2a':'a','T2b':'b'},'T1':{'T1a':'a','T1b':'b'},'T5':{'T5a':'a','T5b':'b'},'T6':{'T6a':'a','T6b':'b'},'10':{'10v':2370154,'10t':8710855},'42':{'42v':5684451,'42t':3233027},'44':{'44v':3131902,'44t':8768508}}[NO]
# Bussiliinid, mille kaart on tehtud täpsemate reeglitega; varasemate liinide kaardid jäävad, nagu nad on.
EXACT=NO in('5','2','16','36','63','11','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44')
BALTI=(863797382,1208121522,1545419021) # Balti jaama väljasõit
# Tramm sõidab oma rööbastel (tools/rööpad on relatsioonides RAIL), autod selle kõrval kahel sõiduteel: T3a Tondilt Kadriorgu (Pärnu mnt, Narva mnt)
# ja T3b tagasi; T4a ja T4b Peterburi teeni, kust edasi on trammil oma tee. Sõiduteed on kaardil teelõikude jadana, sest ükski liin ei sõida täpselt nii.
KOPLI=NO in('T2','T1','T5','T6') # Koplist Suure Rannaväravani sõidavad liinid 2, 1, 5 ja 6 samu rööpaid ja autod sama teed
RAIL={'T3':{'T3v':1773625,'T3t':1773765},'T4':{'T4v':1773626,'T4t':1774074},'T2':{'T2v':1774094,'T2t':1774095},'T1':{'T1v':1774093,'T1t':1774092},'T5':{'T5v':18386252,'T5t':18386410},'T6':{'T6v':17475114,'T6t':17475113}}.get(NO,{})
if RAIL:
  STREET=dict(
    a=(1495816676, 1495816677, 127375513, 1495816675, 1495816674, 127375484, 1495816673, 759597076, 236632260, 127375376, 759597082, 1156987095, 1495816671, 4811551, 4811508, 1495816664, 236116729, 626224577, 960192952, 1495816663, 310921471, 501150630, 274340126, 857627125, 168407119, 1316676526, 4852933, 424913897, 987191892, 132105052, 233678236, 4852932, 905553042, 1340827542, 832191069, 832191072, 857627123, 114708564, 783041078, 80417616, 1257959199, 227531526, 49923027, 129820049, 1218525860, 4846663, 244517946, 173475947, 134790468, 134790464, 1351938851, 175485563, 76990097),
    b=(48615194, 48204385, 134790466, 502101687, 313265352, 845145409, 141185312, 502506188, 949143153, 44153316, 114708556, 1442782173, 1081231747, 905552782, 1257977137, 108458076, 1364876097, 80417617, 236464282, 156068676, 156068685, 501150631, 4852929, 382134605, 1536203393, 4852934, 1376066512, 1536203395, 1272828646, 988200983, 1377977173, 156068679, 605908843, 90164607, 1492416729, 127375475, 1492416730, 957193318, 860969609, 127375434, 957193320, 127375391, 1351611772, 236124476, 1351611771, 1492416728, 1351611773, 236606143, 1492416726, 1492416727, 127375491, 1492416725, 4811550, 1492416724, 236606144, 890962032, 759597081, 127375451, 271193057, 1156987290, 1156987297, 127375479, 127375427, 229590242, 863105671, 1492416723, 33519245))
  if TUNNEL or NO=='T6':
    # Narva maanteelt Maneeži tänavale; Pronksi tänavani käivad autod Gonsiori kaudu, sest vana Tartu maantee on seal jalakäijate ja trammi päralt.
    a,b=STREET['a'],STREET['b'];STREET=dict(a=a[:a.index(227531526)+1]+(49776519,1081231748,939678640,30970524,1449468270,760066255,25822349,727368528,727304937,1497616733,891372445,1497616732,627143337,4579264,591622106,30827014,4486881,114708573,1188078907,233161449,241598446,132863460,244473985,1347573435,1347573436,229716292,1347573437,858496122,858496124,4806534,48365210,630065267,630059320,1152975316,630059318,4806532),
      b=(1577511537,631001283,630059327,1152975312,77007747,8016923,49342449,911542105,233165461,229715308,49342447,132902110,202708400,227626684,891458720,36103344,1320032447,76913935,627460022,76913961,85274943,227626683,25822349,30970525,949143155,1449468269,30860026,1215997752,627959903,49776519,4898906)+b[b.index(1081231747):])
  if KOPLI:
    # Koplist Telliskivini käib Kopli tänav trammi kõrval. Edasi on see ühesuunaline: linna poole pööravad autod Malmi, Valgevase, Tööstuse ja Niine
    # kaudu Rannamäe teele, linnast välja sõidavad nad Mere ja Põhja puiesteelt otse ning Telliskivist samuti ringiga. Sadamas on trammil oma tee.
    def piece(new,i,p,q): # teest ainult see osa, mida mööda autod siin sõidavad
        g=W[i]['geometry'];at=lambda p:min(range(len(g)),key=lambda j:math.dist(xy(g[j]),p));s,t=sorted((at(p),at(q)));W[new]=dict(W[i],id=new,geometry=g[s:t+1])
    # Teed, mis on trammist nii kaugel, et neid väljavõttes ei ole (tools/osm_lae.py): [nimi, rajad, punktid].
    for new,name,lanes,g in((-1,'Tööstuse',1,((870,1331),(955,1306),(1006,1290),(1022,1283),(1030,1270))),(-4,'Ahtri',2,((1913,883),(1940,858),(1955,846))),(-5,'Mere pst',2,((1926,779),(1921,829),(1916,861),(1913,883),(1901,927),(1886,953)))):
        W[new]=dict(type='way',id=new,tags=dict(highway='tertiary',name=name,lanes=str(lanes),oneway='yes',maxspeed='50'),geometry=[dict(lon=x/56750+24.72,lat=y/111400+59.433) for x,y in g])
    # Kopli tänava keskmine (pöörde-)rada Paavli tänava juures: kolme täislaia rajaga ulatuks sõidutee rööbasteni.
    for i in(860969610,49455860):W[i]['tags']['lanes']='2'
    if NO=='T2':
     # Hobujaama tänaval sõidavad autod ainult lõuna poole, trammid mõlemas suunas: autode rida on lõunasse viival rööpal.
     line=[]
     for m in R[RAIL['T2v']]['members']:
        if m['type']=='way' and not m['role'].startswith('platform'):g=[xy(p) for p in W[m['ref']]['geometry']];line+=g if not line or math.dist(line[-1],g[0])<=math.dist(line[-1],g[-1]) else g[::-1]
     line=LineString(line);rail=[line.interpolate(d).coords[0] for d in np.arange(line.project(Point(2213,711)),line.project(Point(2124,545)),6)]
     W[-6]=dict(type='way',id=-6,tags=dict(highway='residential',name='Hobujaama',lanes='1',oneway='yes',maxspeed='30'),geometry=[dict(lon=x/56750+24.72,lat=y/111400+59.433) for x,y in rail])
    piece(-2,8016861,(702,1074),(275,1305));piece(-3,14820041,(275,1305),(178,1207))
    a,b=STREET['a'],STREET['b'];IN=(4756478, 1312554173, 1312554175, 860679812, 49456033, 49456035, 458592155, 1078140889, 1327156970, 980976144, 980976143, 236121659, 236054325, 236054331, 902827890, 82663582, 949170649, 500566418, 1188440381, 860969610, 49455860, 1308883912, 1137952171, 49455866, 392363162, 14821088, 14821239, -1, 344170442, 502506191, 4811711, 1205936217, 863797383, 1205936218, 1068230253, 863797382, 1332412481, 858883771, 114708557, 1226925734, 230771001, 230770997, 502506189, 382134604, 50659785, 230770999, 956393159, 239718586, 85235829);HARBOUR=(8050696, -4, 214797781, 858682907, 733918275, -6, 902850149, 1473618950, 231269619, 28397221, 114708576, 940816419, 231265177, 1315717604, 857627124, 4898898, 630065268);PORT=(30860026, 1215997752, 627959903, 1315711780, 227186622, 227530880, 1374078151, 156070019, 1068062181, 227531270, 783041077, 1364876097, 80417617, 236464282, 156068676, 156068685);OUT=(343250197, -5, 1347532234, 128422492, 1568296201, 128422494, 629325631, 955074527, 1068230254, 25543103, 501150632, 1388809299, 25543078, 230770998, 502506191, 4811709, 591894349, 4756479, 49776528, 14821088, -2, -3, 1137952171, 1308883912, 49455860, 860969610, 1188440381, 500566418, 949170649, 82663582, 902827890, 458592156, 949170647, 859205554, 980976143, 980976144, 1327156970, 1078140889, 458592155, 49456035, 49456033, 441644282, 880081752)
    # Liin 1: Mere puiesteel on kummalgi pool rööpaid üks rida autodele, Viru väljakult Kadriorgu sama tee mis liinil 3.
    # Liin 5: Viru väljakult Pärnu maanteed Vineerini nagu liin 3 tagasi Tondile; tramm keerab seal oma teele, autod sõidavad otse edasi.
    MERE=(128422497,1292788111,343250207,250692260,382134605)
    if NO=='T5':STREET=dict(a=IN+MERE+b[b.index(1536203393):b.index(4811550)+1],b=a[a.index(4811551):a.index(233678236)+1]+(236464281,156068685)+OUT)
    elif NO=='T6':
        # Liin 6: Viru väljakust Majaka tänavani nagu liin 4, sealt Peterburi teed Suur-Paalani. Majaka tänava ja Peterburi tee vahel sõidavad
        # autod nagu bussid, aga oma rajal: bussid sõidavad seal rööbastel. Pae tänava juures läheb linna poole viiv rada viltu üle rööbaste.
        for new,g in((-7,((4359.3,-740.7),(4370,-747.3),(4380,-753.8),(4390,-760.3),(4399,-766.5),(4405,-771.7),(4409.5,-777.7),(4412.3,-784.7),(4413.6,-792),(4413.5,-801),(4412.8,-810),(4413.4,-818),(4417.5,-824.3))),(-8,((4611.3,-772.8),(4603.7,-769.6),(4595,-766.2),(4586,-762.2),(4577,-758.4),(4568,-756.4),(4556,-756.3),(4542,-758.6),(4525.4,-762.2)))):
            W[new]=dict(type='way',id=new,tags=dict(highway='tertiary',name='Majaka' if new==-7 else 'Pae',lanes='1',oneway='yes',maxspeed='40'),geometry=[dict(lon=x/56750+24.72,lat=y/111400+59.433) for x,y in g])
        piece(-9,1152975316,(3972,-480),(4359.3,-740.7))
        STREET=dict(a=IN+MERE+(156068674,)+a[a.index(233678236):a.index(1152975316)]+(-9,-7,1577448003,146620219,479806336,1565009946,134548748,1565010616,1565009947,1443192651,402328864,126709996,1225201850),
          b=(1225201848,48395633,402328863,402328865,1565010614,1565010613,134655088,630065272,-8)+b[:b.index(156068685)+1]+OUT)
    else:STREET=dict(a=IN+HARBOUR+a[a.index(939678640):],b=b[:b.index(1449468269)+1]+PORT+OUT) if NO=='T2' else dict(a=IN+MERE+(156068674,)+a[a.index(233678236):],b=b[:b.index(156068685)+1]+OUT)
  R.update({k:dict(members=[dict(type='way',ref=i,role='') for i in l]) for k,l in STREET.items()})
def members(rel,first=()):
    # Liini teelõigud õiges järjekorras ja sõidusuunas. Ette võib anda teed, mis kaardil on lõpus või puudu.
    out=[];last=None;ways=[m for m in R[rel]['members'] if m['type']=='way' and not m['role'].startswith('platform') and m['ref'] not in first];ways=[dict(type='way',ref=i) for i in first]+ways
    for m in ways:
        w=W[m['ref']];g=[xy(p) for p in w['geometry']];fwd=True
        if last is None:
            nxt=ways[1];h=[xy(p) for p in W[nxt['ref']]['geometry']]
            if min(math.dist(g[0],h[0]),math.dist(g[0],h[-1]))<min(math.dist(g[-1],h[0]),math.dist(g[-1],h[-1])):g=g[::-1];fwd=False
        elif math.dist(last,g[0])>math.dist(last,g[-1]):g=g[::-1];fwd=False
        last=g[-1];out.append((w,g,fwd))
    return out
def route(parts,head=0,tail=0):
    pts=[];info=[]
    for w,g,fwd in parts:
        t=w['tags'];two=t.get('oneway') not in('yes','-1') and not(EXACT and t.get('junction')=='roundabout');total=int(num(t.get('lanes')) or 2)
        turn=t.get('turn:lanes','') if not two else t.get('turn:lanes:'+('forward' if fwd else 'backward'),'')
        if two:
            n=int(num(t.get('lanes:'+('forward' if fwd else 'backward')))) or max(1,len(turn.split('|')) if turn else total//2 or 1);total=max(total,n+1)
            shift=(total-n)*LANE/2
        else:n=total;shift=0
        skip=0
        for l in reversed(turn.split('|') if turn else []):
            if l=='right':skip+=1
            else:break
        if skip>=n:skip=n-1
        # Eraldatud sõidusuunal lisandub vasakpöörde rada vasakule: äärekivi jääb sirgeks.
        if EXACT and not two:
            turn=turn or t.get('turn:lanes:forward','');shift=-LANE/2*min(n-1,sum(l in('left','reverse','left;reverse') for l in turn.split('|')))
        new=g[1:] if pts else g;pts+=new;info+=[(n,skip,t.get('name',''),shift,num(t.get('maxspeed')) or 50)]*len(new)
    if head:
        a,b=np.array(pts[0]),np.array(pts[1]);u=(a-b)/np.linalg.norm(a-b);pts.insert(0,tuple(a+u*head));info.insert(0,info[0])
    if tail:
        a,b=np.array(pts[-1]),np.array(pts[-2]);u=(a-b)/np.linalg.norm(a-b);pts.append(tuple(a+u*tail));info.append(info[-1])
    d=[0]
    for a,b in zip(pts,pts[1:]):d.append(d[-1]+math.dist(a,b))
    s=np.arange(0,d[-1],1.0);x=np.interp(s,d,[p[0] for p in pts]);y=np.interp(s,d,[p[1] for p in pts]);k=np.clip(np.searchsorted(d,s+1e-6),0,len(info)-1)
    col=lambda i,f=float:np.array([info[j][i] for j in k],f)
    def smooth(v,sig):
        r=int(sig*3);g=np.exp(-.5*(np.arange(-r,r+1)/sig)**2);g/=g.sum();return np.convolve(np.concatenate([2*v[0]-v[r:0:-1],v,2*v[-1]-v[-2:-r-2:-1]]),g,'valid')
    return dict(s=s,x=x,y=y,lanes=col(0),skip=col(1),shift=col(3),limit=col(4,int),name=[info[j][2] for j in k],smooth=smooth,pts=pts)
def finish(r,stops):
    """Kahesuunalisel teel sõidame omal poolel; kurvid ja laiuse muutused silutakse, kitsas kurvis on tee laiem."""
    sm=r['smooth'];line=LineString(r['pts'])
    # Mõnel lühikesel teejupil puudub kaardil radade arv: see saab naabrite järgi.
    if len(r['lanes']):
        v=r['lanes'];cut=[0,*[i for i in range(1,len(v)) if v[i]!=v[i-1]],len(v)]
        for a,b in zip(cut[1:],cut[2:-1]):
            if b-a<60 and v[a]<v[a-1] and v[a]<v[b]:n=min(v[a-1],v[b]);r['shift'][a:b]=r['shift'][a-1] if v[a-1]<=v[b] else r['shift'][b];v[a:b]=n
    for p in stops:
        at=line.project(p);z=(r['s']>at-38)&(r['s']<at+34)
        if line.distance(p)<15 and z.any():
            i=np.argmin(abs(r['s']-at));r['lanes'][z]=r['lanes'][i];r['shift'][z]=r['shift'][i]
    x,y=sm(r['x'],5),sm(r['y'],5);tx,ty=np.gradient(x),np.gradient(y);l=np.hypot(tx,ty);sh=sm(r['shift'],15)
    x=x+ty/l*sh;y=y-tx/l*sh
    # Uus 1 m samm pärast nihutamist
    for _ in range(2):
        d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(x),np.diff(y)))]);s=np.arange(0,d[-1],1.0);idx=np.interp(s,d,np.arange(len(d)));near=np.clip(np.round(idx).astype(int),0,len(d)-1)
        x,y=np.interp(s,d,x),np.interp(s,d,y)
        for k in('lanes','skip','limit'):r[k]=r[k][near]
        r['name']=[r['name'][i] for i in near]
        x,y=sm(x,3),sm(y,3)
    # Tänavanurk, kust 12 m troll läbi ei mahu, saab laugema kaare.
    for _ in range(6):
        a=np.unwrap(np.arctan2(np.gradient(y),np.gradient(x)));k=sm(np.abs(np.gradient(a)),2)
        if NO=='73':k=np.where(np.hypot(x-SEPA[0],y-SEPA[1])<26,0,k) # ringi ümber saare ei tohi kokku siluda
        if NO=='44':k=np.where(np.hypot(x-PAEKALDA[0],y-PAEKALDA[1])<30,0,k)
        if k.max()<.074:break
        w=np.clip(sm((k>.066).astype(float),9)*2.2,0,1);x=x*(1-w)+sm(x,7)*w;y=y*(1-w)+sm(y,7)*w
    r.update(s=np.arange(len(x)),x=x,y=y,half=sm(r['lanes'],15)*LANE/2+np.minimum(1.7,sm(np.maximum(0,sm(np.abs(np.gradient(np.unwrap(np.arctan2(np.gradient(y),np.gradient(x))))),2)-.012)*34*np.clip(3.2-r['lanes']*.55,.8,2),6)),skip=sm(r['skip'],15));return r
def frame(r):
    tx=np.gradient(r['x']);ty=np.gradient(r['y']);l=np.hypot(tx,ty);return ty/l,-tx/l
def offset(r,o):
    rx,ry=frame(r);return np.stack([r['x']+rx*o,r['y']+ry*o],1)
halt=lambda rel:[(m,MOIGU if NO=='2' and N[m['ref']]['tags'].get('name')=='Mõigu' else Point(xy(N[m['ref']]))) for m in R[rel]['members'] if m['type']=='node' and m['role'].startswith('stop')]
def ending(parts,left):
    # Viimased `left` meetrit teekonnast
    lead=[]
    for w,g,f in parts[::-1]:
        L=LineString(g).length
        if L>=left:
            ln=LineString(g);p=ln.interpolate(L-left);i=next(i for i in range(len(g)) if ln.project(Point(g[i]))>L-left);return [(w,[(p.x,p.y)]+g[i:],f)]+lead
        lead.insert(0,(w,g,f));left-=L
    return lead
def beginning(parts,left):
    out=[]
    for w,g,f in parts:
        ln=LineString(g);L=ln.length
        if L>=left:
            p=ln.interpolate(left);return out+[(w,[q for q in g if ln.project(Point(q))<left-.01]+[(p.x,p.y)],f)]
        out.append((w,g,f));left-=L
    return out
# Balti jaamas lõpeb sõit Toompuiestee peatuses, mitte bussijaama ringil.
def until(parts,p,more):
    done=0
    for w,g,f in parts:
        ln=LineString(g)
        if ln.distance(p)<4:return beginning(parts,done+ln.project(p)+more) if done+ln.project(p)+more<sum(LineString(g).length for _,g,_ in parts) else parts
        done+=ln.length
def named(k,name):return [Point(xy(N[m['ref']])) for m in R[REL[k]]['members'] if m['type']=='node' and m['role'].startswith('stop') and N[m['ref']]['tags'].get('name')==name]
def whole(k):
    """Teekond nii, et enne esimest peatust ja pärast viimast jääks trolli jaoks ruumi."""
    name=lambda i:N[halt(REL[k])[i][0]['ref']]['tags']['name'];parts=until(M[k],named(k,name(-1))[0],52);M[k]=parts;line=LineString([q for _,g,_ in parts for q in g])
    s0=line.project(named(k,name(0))[0]);s1=line.project(named(k,name(-1))[0]);print(k,name(0),round(s0),'...',name(-1),round(s1),'/',round(line.length))
    if s0>300:raise SystemExit('esimene peatus on kaugel')
    return route(parts,head=max(0,95-s0),tail=max(0,52-(line.length-s1)))
M={k:members(r,BALTI if k in('85v','84v','2v') else ()) for k,r in REL.items()}
if NO=='81':
    # Alguses tuleb troll Kaubamaja tänavale samast kohast, kuhu tagasisuund lõpeb.
    tour={'81v':route(ending(M['81t'],95)+M['81v'],tail=45),'81t':route(M['81t']+beginning(M['81v'],60),head=90),'85v':route(M['85v'],tail=45)}
    M['85t']=until(M['85t'],named('85t','Balti jaam')[0],52);tour['85t']=route(M['85t'],head=90)
elif NO=='5':
    # Metsakooli tee otsas ei pea buss tagasi keerama: 5t sõidab samast kohast ringiga mööda Rahvakooli teed edasi. Männikul on tänav
    # peatusest edasi sirge.
    M['5t']=until(M['5t'],named('5t','Männiku')[0],52);tail=52-(sum(LineString(g).length for _,g,_ in M['5t'])-LineString([q for _,g,_ in M['5t'] for q in g]).project(named('5t','Männiku')[0]))
    tour={'5v':route(M['5v']+beginning(M['5t'],60),head=92),'5t':route(ending(M['5v'],92)+M['5t'],tail=max(0,tail))}
elif NO=='2':
    # Mõigul läheb buss ümber ringi ja jääb sama katusealuse ette, kust ta tagasi sõitu alustab.
    MOIGU=Point(5455,-2954);M['2t']=until(M['2t'],named('2t','Balti jaam')[0],52);g=[q for _,g,_ in M['2t'] for q in g];tail=52-(LineString(g).length-LineString(g).project(named('2t','Balti jaam')[0]));s0=LineString([q for _,g,_ in M['2v'] for q in g]).project(named('2v','Balti jaam')[0])
    tour={'2v':route(M['2v']+beginning(M['2t'],60),head=max(0,95-s0)),'2t':route(ending(M['2v'],92)+M['2t'],tail=max(0,tail))}
elif NO=='16':
    # Tallinn-Väikesel ei pea buss tagasi keerama: 16v algab samast peatusest, kus 16t lõpeb. Õismäel on otsad bussiparklas.
    M['16v']=until(M['16v'],named('16v','Väike-Õismäe parkla')[0],56);first=LineString([q for _,g,_ in M['16t'] for q in g]).project(named('16t','Väike-Õismäe parkla')[0])
    k=[LineString(g).length for _,g,_ in M['16t']];w,g,f=M['16t'][0];l=LineString(g);p=l.interpolate(first-95);M['16t'][0]=(w,[(p.x,p.y)]+[q for q in g if l.project(Point(q))>first-94],f)
    tour={'16v':route(ending(M['16t'],92)+M['16v']),'16t':route(M['16t']+beginning(M['16v'],60))}
elif NO=='63':
    # Maneeži peatusest algab ja seal lõpeb sõit. Priislel läheb 63v peatusest otse edasi ja 63t tuleb kvartali tagant ringiga.
    M['63v']=until(M['63v'],named('63v','Priisle')[0],56);first=LineString([q for _,g,_ in M['63t'] for q in g]).project(named('63t','Ussimäe tee')[0]);M['63t']=ending(M['63t'],sum(LineString(g).length for _,g,_ in M['63t'])-first+95)
    tour={'63v':route(ending(M['63t'],92)+M['63v']),'63t':route(M['63t']+beginning(M['63v'],76))}
elif NO=='11':
    # Kaubamajas algab sõit samast peatusest, kus tagasisuund lõpeb. Kadakal tuleb buss esimesse peatusse kõrvaltänavalt.
    M['11v']=until(M['11v'],named('11v','Kadaka')[0],56);first=LineString([q for _,g,_ in M['11t'] for q in g]).project(named('11t','Kadaka')[0]);M['11t']=ending(M['11t'],sum(LineString(g).length for _,g,_ in M['11t'])-first+95)
    tour={'11v':route(ending(M['11t'],92)+M['11v']),'11t':route(M['11t']+beginning(M['11v'],60))}
elif NO=='73':
    # Kopli liinidel algab 73t samast peatusest, kuhu 73v jõuab, ja teeb ringi ümber Sepa tänava saare.
    at=lambda k,n:LineString([q for _,g,_ in M[k] for q in g]).project(named(k,n)[0]);far=lambda k:sum(LineString(g).length for _,g,_ in M[k])
    s=at('73v','Kitseküla');M['73v']=until(M['73v'],named('73v','Kopli liinid')[0],56);M['73v']=ending(M['73v'],far('73v')-s+95)
    s=at('73t','Kopli liinid');M['73t']=until(M['73t'],named('73t','Kitseküla')[0],56);M['73t']=ending(M['73t'],far('73t')-s+108)
    # Ring antakse veidi suuremana, sest silumine tõmbab selle kokku; tegelikult sõidab buss saarest umbes 10 m kauguselt ümber.
    M['73t']=[(w,[(SEPA[0]+12.8*math.cos(math.radians(a)),SEPA[1]+12.8*math.sin(math.radians(a))) for a in range(-85,194,8)] if w['id']==902827888 else g,f) for w,g,f in M['73t']]
    tour={k:route(M[k]) for k in REL}
elif NO=='42':
    # Priislel tuleb ja läheb buss mööda Kärberi tänavat, Väike-Õismäel algab ja lõpeb sõit bussiparklas.
    at=lambda k,n:LineString([q for _,g,_ in M[k] for q in g]).project(named(k,n)[0]);far=lambda k:sum(LineString(g).length for _,g,_ in M[k])
    s=at('42v','Priisle');M['42v']=until(M['42v'],named('42v','Väike-Õismäe parkla')[0],72);M['42v']=ending(M['42v'],far('42v')-s+95)
    s=at('42t','Väike-Õismäe parkla');M['42t']=until(M['42t'],named('42t','Priisle')[0],56);M['42t']=ending(M['42t'],far('42t')-s+95)
    tour={k:route(M[k]) for k in REL}
elif RAIL:tour={k:route(M[k]) for k in REL}
elif NO=='40':
    # Priislel tuleb ja läheb buss mööda Kärberi tänavat, Pelgurannas algab 40t samast peatusest, kuhu 40v jõuab.
    at=lambda k,n:LineString([q for _,g,_ in M[k] for q in g]).project(named(k,n)[0]);far=lambda k:sum(LineString(g).length for _,g,_ in M[k])
    s=at('40v','Priisle');M['40v']=until(M['40v'],named('40v','Supelranna')[0],80);M['40v']=ending(M['40v'],far('40v')-s+95)
    s=at('40t','Supelranna');M['40t']=until(M['40t'],named('40t','Priisle')[0],56);M['40t']=ending(M['40t'],far('40t')-s+95)
    tour={k:route(M[k]) for k in REL}
elif NO=='34':
    # Viru keskuse all algab sõit platvormilt 5. Muugal teeb buss ringi: 34t algab samast Õunapuu puiestee peatusest, kuhu 34v jõuab, ja sõidab edasi.
    # Pirital peatub 34t ringi sees hoone ääres sirgel platvormil (ortofoto); kaardi joon lookleb seal ja buss jääks viltu äärest eemale.
    l=LineString([(6414,3803.2),(6406,3802.2),(6400,3801.2),*((6392.5+13.5*math.cos(math.radians(a)),3786.3+13.5*math.sin(math.radians(a))) for a in range(90,226,9)),(6405,3754.7),(6408,3751),(6410.2,3746),(6411.1,3741)])
    def along(g):
        g=LineString(g);g=[g.interpolate(d) for d in np.arange(0,g.length,1.)]+[Point(g.coords[-1])];on=[0<l.project(p)<l.length and l.distance(p)<9 for p in g];return [(q.x,q.y) for q in (l.interpolate(l.project(p)) if o else p for p,o in zip(g,on))]
    M['34t']=[(w,along(g),f) if LineString(g).distance(Point(6388,3775))<30 and LineString(g).length>1 else (w,g,f) for w,g,f in M['34t']]
    tour={'34v':route(M['34v']+beginning(M['34t'],60),head=95),'34t':route(ending(M['34v'],92)+M['34t'],tail=52)}
elif NO=='44':
    # 44v algab Viru keskuse all samal teljel mis 34v, 44t P. Pinna saare teiselt küljelt. Enne esimest peatust on mõlemal ainult 45 m:
    # terminalis on selja taga sein, P. Pinnal kitsas hoov.
    at=lambda k,n:LineString([q for _,g,_ in M[k] for q in g]).project(named(k,n)[0]);far=lambda k:sum(LineString(g).length for _,g,_ in M[k])
    M['44v']=until(M['44v'],named('44v','P. Pinna')[0],60);M['44t']=ending(M['44t'],far('44t')-at('44t','P. Pinna')+46)
    tour={'44v':route(M['44v'],head=95),'44t':route(M['44t'],tail=52)}
elif NO=='10':
    # Mõlemas otsas jätkub tee peatuse taga (tools/osm_lae.py); enne esimest peatust jääb 95 m.
    at=lambda k,n:LineString([q for _,g,_ in M[k] for q in g]).project(named(k,n)[0]);far=lambda k:sum(LineString(g).length for _,g,_ in M[k])
    for k,a,b in(('10v','Väike-Õismäe parkla','Vana-Pääsküla'),('10t','Vana-Pääsküla','Väike-Õismäe parkla')):s=at(k,a);M[k]=until(M[k],named(k,b)[0],56);M[k]=ending(M[k],far(k)-s+95)
    tour={k:route(M[k]) for k in REL}
else:tour={k:whole(k) for k in REL}
P={k:finish(tour[k],[p for _,p in halt(REL[k])]) for k in REL}
if EXACT:
    # Kose (ja liinil 16 Kitseküla) kõrvaltänavad on kaardil 6,4 m laiad; 18 m bussi tagarattad vajavad kurvist väljudes veidi rohkem.
    for r in P.values():r['half']=np.maximum(r['half'],1.9)
    # Priisle teelt Ussimäe teele pöörates käis lõõtsaga Ikaruse tagaratas üle äärekivi.
    if NO=='73':
        # Maleva pöördel Pelguranna tänavale käisid pikema bussi tagarattad üle äärekivi; kolmes peatuses on äärekivi kaare tõttu veidi lähemal.
        for k,x0,y0,far,by in(('73t',-1704,2454,22,.8),('73v',1934,609,30,-.12),('73t',1562,1423,30,-.15),('73t',-2404,3068,28,-.08),('73t',-1996,2817,30,-.03)):r=P[k];r['half']+=by*r['smooth'](np.where(np.hypot(r['x']-x0,r['y']-y0)<far,1.,0),6)
        # Maleva peatuse ees on äärekivi sirge kuni järgmise kurvini.
        r=P['73t'];w=r['smooth'](np.where((abs(r['x']+1727)<17)&(abs(r['y']-2417.5)<2.5),1.,0),3);r['half']=r['half']*(1-w)+1.88*w
    # Muuga aedlinna peatuse eel riivas 18 m bussi tagaratas pöördest tulles äärekivi.
    if NO=='34':r=P['34t'];w=r['smooth'](np.where(np.hypot(r['x']-6396,r['y']-3764)<18,1.,0),3);r['half']=r['half']*(1-w)+3.1*w;r=P['34v'];r['half']+=.3*r['smooth'](np.where(np.hypot(r['x']-11368,r['y']-4916)<14,1.,0),6)
    if NO=='40':
        # Randla tänavalt Kari tänavale ja Pelguranna tänavalt Puhangule pöörates käisid pikema bussi tagarattad üle äärekivi.
        for k,x0,y0,w in(('40v',-1655,1503,.7),('40v',-1829,1241,.7),('40t',-1829,1241,1.1)):r=P[k];r['half']+=w*r['smooth'](np.where(np.hypot(r['x']-x0,r['y']-y0)<7,1.,0),4)
    if NO=='63':r=P['63v'];r['half']+=.7*r['smooth'](np.where(np.hypot(r['x']-9738,r['y']-2121)<16,1.,0),6)
A={k:LineString(np.stack([r['x'],r['y']],1)) for k,r in P.items()}
# Kitsal tänaval ei tohi vastassuunad kattuda: kumbki nihkub poole puuduvast jagu paremale.
from scipy.spatial import cKDTree
for no in sorted({k[:-1] for k in P}):
    v,u=(P[no+k] for k in('ab' if RAIL else 'vt'))
    for _ in range(6):
        push=[];most=0
        for a,b in((v,u),(u,v)):
            ax,ay=np.gradient(a['x']),np.gradient(a['y']);bx,by=np.gradient(b['x']),np.gradient(b['y']);rx,ry=frame(a);d,j=cKDTree(np.stack([b['x'],b['y']],1)).query(np.stack([a['x'],a['y']],1),k=1)
            against=(ax*bx[j]+ay*by[j])/(np.hypot(ax,ay)*np.hypot(bx[j],by[j]))<-.8;side=-((b['x'][j]-a['x'])*rx+(b['y'][j]-a['y'])*ry)
            need=np.where(against&(d<11)&(side>-2),np.maximum(0,a['half']+b['half'][j]+.1-side),0);most=max(most,need.max());push.append((a,rx,ry,np.minimum(1.2,a['smooth'](need,9)*.5)))
        for a,rx,ry,n in push:a['x']=a['x']+rx*n;a['y']=a['y']+ry*n
        print(no,'kattuvus',round(float(most),2))
# Silumine lühendab kurve: mõõdame telje uuesti täpselt ühe meetri kaupa, muidu jäävad peatused ja foorid liini lõpus kuni 20 m valesse kohta.
# Varasemate liinide teljed jäävad, nagu nad on.
if NO=='24':
    # Estonia peatus Teatri väljaku ringil: äärekivi on seal sirge (ortofotolt), silumine tegi sellest kaare ja buss ei saanud kogu
    # pikkuses selle äärde. Ring pannakse kokku uuesti: kaar, sirge peatuse ees, kaar tagasi; äärekivi on sirge ka kaarte alguses.
    A0,A1=np.array([1799.3,105.3]),np.array([1816.,116.33]);u=(A1-A0)/np.hypot(*(A1-A0));right=np.array([u[1],-u[0]]);KERB=4.1
    def arc(p,c,q):
        t=np.linspace(0,1,40)[:,None];b,d=p+(c-p)*.56,q+(c-q)*.56;return p*(1-t)**3+3*b*t*(1-t)**2+3*d*t*t*(1-t)+q*t**3
    def bend(p,c,q): # võrdsete puutujatega kaar, pikem ots jääb sirgeks
        a,b=np.hypot(*(p-c)),np.hypot(*(q-c));m=min(a,b);p1,q1=c+(p-c)*m/a,c+(q-c)*m/b;n=int(a-m);k=int(b-m)
        return np.concatenate([np.linspace(p,p1,n+1)[:-1] if n else p1[None][:0],arc(p1,c,q1),np.linspace(q1,q,k+1)[1:] if k else q1[None][:0]])
    for k,r in P.items():
        xy2=np.stack([r['x'],r['y']],1);lo,hi=(0,1000) if k=='24v' else (len(xy2)-1000,len(xy2));at=lambda q:lo+int(np.hypot(*(xy2[lo:hi]-q).T).argmin())
        a,b=at((1777,117)),at((1817.5,133));p,q=xy2[a],xy2[b];h=lambda i,j:(xy2[j]-xy2[i])/np.hypot(*(xy2[j]-xy2[i]))
        def meet(p,d,q,e):m=np.linalg.solve(np.stack([d,-e],1),q-p);return p+d*m[0]
        new=np.concatenate([bend(p,meet(p,h(a-4,a),A0,u),A0),np.linspace(A0,A1,20)[1:-1],bend(A1,meet(A1,u,q,-h(b,b+4)),q)]);z=np.interp(np.linspace(0,1,len(new)),[0,1],[a,b])
        for c in('lanes','limit','name','half','skip'):r[c]=np.concatenate([r[c][:a],np.asarray(r[c])[np.round(z).astype(int)],r[c][b+1:]]) if c!='name' else r[c][:a]+[r[c][int(round(v))] for v in z]+r[c][b+1:]
        r['x'],r['y']=np.concatenate([xy2[:a],new,xy2[b+1:]]).T
    for r in P.values():
        for _ in range(3):
            d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(r['x']),np.diff(r['y'])))]);t=np.arange(0,d[-1],1.);near=np.clip(np.round(np.interp(t,d,np.arange(len(d)))).astype(int),0,len(d)-1)
            r['name']=[r['name'][i] for i in near]
            for k in('lanes','limit'):r[k]=r[k][near]
            for k in('half','skip','x','y'):r[k]=np.interp(t,d,r[k])
        r['s']=np.arange(len(r['x']))
        P2=np.stack([r['x'],r['y']],1);rx,ry=frame(r);n=np.stack([rx,ry],1);along=(P2-A0)@u;gap=(KERB+.3*np.maximum(0,along-19.5)-(P2-A0)@right)/np.maximum(.3,n@right);close=np.hypot(*(P2-A0).T)<40
        w=np.where(close&(n@right>.6),np.clip(np.minimum(along-0,25-along)/3,0,1),0);r['half']=np.where(w>0,r['half']*(1-w)+np.clip(gap,3.5,7)*w,r['half'])
        for x0,y0,wide in((1819,124,6.3),(1791.5,104.2,8)):w=np.where(np.hypot(P2[:,0]-x0,P2[:,1]-y0)<8,1.,0);r['half']=np.maximum(r['half'],r['smooth'](w*wide,3))
if NO=='16':
    # Veskiposti ringristmik raudteesildade all (raadius 14 m): silutud telg lõikas saart ja 12 m buss ei mahu seal auto kõrvale.
    # 16t telg läheb ringi keskele ja autod sõidavad mõlemas suunas ühes reas, nii nagu ring päriselt lubab.
    for k,r in P.items():
        near=np.hypot(r['x']-2498,r['y']+1522)
        if k=='16t':rx,ry=frame(r);w=r['smooth'](np.where(np.hypot(r['x']-2495,r['y']+1510)<17,1.,0),6);r['x']=r['x']+rx*1.5*w;r['y']=r['y']+ry*1.5*w;r['half']=r['half']-1.2*w
        i=np.nonzero(near<27)[0];r['lanes'][max(0,i[0]-32):i[-1]+1]=1
if NO=='2':
    # Mõigu ring: silumine tõmbas 10 m ringi kokku. Saar, ringi välisserv ja katusealuse äärekivi on mõõdetud ortofotolt.
    ring=np.array([5440.,-2999.])+10*np.stack([np.cos(t:=np.radians(np.arange(138,366,5.))),np.sin(t)],1)
    turn=np.concatenate([[[5442.4,-2950],[5442.2,-2958],[5441.6,-2966]],ring,[[5450.3,-2990],[5449.9,-2975],[5449.6,-2962],[5449.4,-2950]]])
    d=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(turn,axis=0).T))]);t=np.arange(0,d[-1],1.);turn=np.stack([np.interp(t,d,turn[:,i]) for i in(0,1)],1);wide=np.interp(turn[:,1],[-2985,-2950],[4.,3.9]);wide[:16]=3.
    for k,r in P.items():
        q=np.stack([r['x'],r['y']],1);n=len(q);near=(np.abs(q[:,0]-5444)<18)&(q[:,1]<-2936)
        if k=='2v':lo=np.nonzero(near)[0][0];part,w=turn,wide
        else:lo=0;part,w=turn[-(98+4):],wide[-(98+4):]
        hi=np.nonzero(near)[0][-1];near=np.clip(np.linspace(max(0,lo),hi,len(part)).round().astype(int),0,n-1)
        for c in('lanes','limit','skip'):r[c]=np.concatenate([r[c][:lo],r[c][near],r[c][hi+1:]])
        r['name']=r['name'][:lo]+[r['name'][i] for i in near]+r['name'][hi+1:];r['half']=np.concatenate([r['half'][:lo],w,r['half'][hi+1:]]);q=np.concatenate([q[:lo],part,q[hi+1:]])
        z=np.zeros(len(q));z[max(0,lo-20):lo+18]=1;z[max(0,lo+len(part)-14):lo+len(part)+20]=1;z=r['smooth'](z,3);o=np.stack([r['smooth'](q[:,i],4) for i in(0,1)],1);f=np.stack([r['smooth'](q[:,i],1.5) for i in(0,1)],1);q=f*(1-z[:,None])+o*z[:,None]
        r['x'],r['y']=q.T;r['half']=r['smooth'](r['half'],4)
if EXACT:
    for r in P.values():
        for _ in range(3):
            d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(r['x']),np.diff(r['y'])))]);t=np.arange(0,d[-1],1.);near=np.clip(np.round(np.interp(t,d,np.arange(len(d)))).astype(int),0,len(d)-1);r['name']=[r['name'][i] for i in near]
            for k in('lanes','limit'):r[k]=r[k][near]
            for k in('half','skip','x','y'):r[k]=np.interp(t,d,r[k])
        r['s']=np.arange(len(r['x']))
A={k:LineString(np.stack([r['x'],r['y']],1)) for k,r in P.items()}
# Rööpad ise: telg on kaardil, silutakse ainult nurgad. Otstes läheb tee ühelt suunalt teisele üle, sest tramm sõidab pöörderingil edasi.
T={};TA={};HALF=1.25
if RAIL:
    from shapely.ops import substring
    L={k:LineString([q for i,(_,g,_) in enumerate(members(rel)) for q in g[i>0:]]) for k,rel in RAIL.items()}
    if KOPLI:
        # Koplis läheb tee viimase peatuse taga pöörderingiga esimesse peatusse; liini lõpp jääb 80 m peatuse taha nagu mujal.
        ring=[xy(p) for i in(143991193,143991192) for p in W[i]['geometry'][1:]];L[NO+'t']=LineString([*L[NO+'t'].coords,*ring])
    # Vana-Lõunal ja Suur-Paalal läheb tee ringiga väljumise peatusse (Vana-Lõunal depoo juurest).
    if NO=='T5':L['T5v']=LineString([*L['T5v'].coords,*[xy(p) for i,d in((8661502,1),(1242609922,-1),(76998618,1),(1341037741,1)) for p in W[i]['geometry'][::d][1:]]])
    if NO=='T6':L['T6v']=LineString([*L['T6v'].coords,*[xy(p) for i in(1137954170,132068848,1086529337) for p in W[i]['geometry'][1:]]])
    for k,l in L.items():
        o=L[k[:-1]+('t' if k[-1]=='v' else 'v')];pts=[*substring(o,o.length-110,o.length).coords[:-1],*l.coords,*substring(o,0,80).coords[1:]];ln=LineString(pts)
        if KOPLI and k[-1]=='t':ln=substring(ln,0,ln.project(Point(-2885,3143))+80)
        if k=='T5v':ln=substring(ln,0,ln.project(Point(1350,-1265))+80)
        if k=='T6v':ln=substring(ln,0,ln.project(Point(5374,-689))+80)
        x,y=np.array([ln.interpolate(d).coords[0] for d in np.arange(0,ln.length,1.)]).T
        def sm(v,sig):
            r=int(sig*3);g=np.exp(-.5*(np.arange(-r,r+1)/sig)**2);g/=g.sum();return np.convolve(np.concatenate([2*v[0]-v[r:0:-1],v,2*v[-1]-v[-2:-r-2:-1]]),g,'valid')
        x,y=sm(x,3),sm(y,3)
        for _ in range(2):d=np.concatenate([[0],np.cumsum(np.hypot(np.diff(x),np.diff(y)))]);t=np.arange(0,d[-1],1.);x,y=np.interp(t,d,x),np.interp(t,d,y)
        T[k]=dict(s=np.arange(len(x)),x=x,y=y,half=np.full(len(x),HALF),lanes=np.ones(len(x),int),skip=np.zeros(len(x)));TA[k]=LineString(np.stack([x,y],1));print(k,'rööbas',len(x),'kaardil',round(l.length))
        # Piirang ja tänava nimi tulevad kõrval olevalt sõiduteelt; ringidel ja kõrvaltänavas on aeglasem.
ALUS=next(iter(REL));main,axis=P[ALUS],A[ALUS];both=MultiLineString([a.simplify(.3) for a in [*A.values(),*TA.values()]])
# Peaaegu kattuvad jooned puhverdatakse ükshaaval, muidu võtab see igaviku.
# Kesklinn, kus saab liinilt kõrvale keerata: Kaubamaja tagant Liivalaiani ja Tõnismäelt Tornimäeni.
KESK=kesk(NO)
# Liinide 2, 1, 5 ja 6 autode ümbersõidud jäävad trammist kuni poole kilomeetri kaugusele: seal linna ei tehta.
SEEN=[*A.values()] if not KOPLI else [a.simplify(.5).intersection(unary_union([t.simplify(2).buffer(160) for t in TA.values()])) for a in A.values()]
around=lambda d:unary_union([a.simplify(1).buffer(d) for a in [*SEEN,*TA.values()]])
for k,r in P.items():print(k,'pikkus',len(r['x']),'järsim kurv',round(float(max(abs(np.gradient(np.unwrap(np.arctan2(np.gradient(r['y']),np.gradient(r['x'])))))) ),3))
def strip(r):
    # Lühikeste tükkidena, et kitsas kurvis ei lõikuks hulknurk iseendaga
    a=offset(r,r['half']);b=offset(r,-r['half']);return unary_union([Polygon([*a[i:i+9],*b[i:i+9][::-1]]).buffer(.02) for i in range(0,len(a)-1,8)])
carriage=[strip(r) for r in P.values()];corridor=around(125).union(KESK)
width=dict(motorway=7,primary=7,secondary=7,tertiary=7,residential=6.2,unclassified=6.5,living_street=5,service=4.6,secondary_link=4.5,tertiary_link=4.5,primary_link=4.5,busway=3.6,**(dict(trunk=10,trunk_link=4.5) if TUNNEL or NO=='T6' else {}))
beds=[c.buffer(1) for c in carriage];used={w['id'] for m in M.values() for w,_,_ in m};roads=[];paths=[];side=[];PC=prep(corridor);rails=[]
for i,w in W.items():
    t=w['tags'];h=t.get('highway')
    if t.get('railway') in('tram','rail') and t.get('service')!='yard':
        g=LineString([xy(p) for p in w['geometry']])
        if RAIL and any(m['ref']==i for v in RAIL.values() for m in R[v]['members']):continue
        if PC.intersects(g) and not t.get('tunnel'):rails.append((t['railway'],g,t.get('bridge')))
    if not h or t.get('area')=='yes' or t.get('tunnel') or i in used or (num(t.get('layer'))<0) or t.get('bridge'):continue
    g=LineString([xy(p) for p in w['geometry']])
    if not PC.intersects(g):continue
    if h in width:
        n=num(t.get('lanes'));wd=n*3.2 if n else width[h]
        # Sama tee teine pool, mis juba kuulub sõiduteesse
        if any(c.contains(g) for c in beds):continue
        roads.append(g.buffer(wd/2))
        if h!='service' or t.get('name'):side.append(g.buffer(wd/2))
    elif h in('footway','path','cycleway','pedestrian','steps') and t.get('footway')!='crossing':paths.append(g.buffer(1.5 if h!='path' else .8,cap_style=2))
rails+=[('tram',a,None) for a in TA.values()]
parking=[p for p in (Polygon([xy(p) for p in w['geometry']]).buffer(0) for w in W.values() if w['tags'].get('amenity')=='parking' and w['tags'].get('parking','surface')=='surface' and len(w['geometry'])>3) if PC.intersects(p)]
# Väike-Õismäe bussiparkla (ortofotolt; kaardil on ainult teed üle platsi). Seal lõpevad liinid 16, 36 ja 42.
if NO in('16','36','10','42'):parking.append(Polygon([(-4846,-2211),(-4752,-2246),(-4752,-2280),(-4759,-2295),(-4771,-2327),(-4780,-2352),(-4782,-2372),(-4789,-2389),(-4801,-2389),(-4879,-2360),(-4876,-2320),(-4866,-2270),(-4860,-2230),(-4854,-2211)]))
# Kahesuunaline tänav, mida mööda käib ainult üks sõidusuund (Auru, Luite, Viadukti …): ka teine pool on sõidutee.
if NO in('16','63','73','40','34','42','44'):
    for i in used:
        t=W[i]['tags']
        if sum(any(w['id']==i for w,_,_ in m) for m in M.values())==1 and t.get('oneway') not in('yes','-1') and t.get('junction')!='roundabout' and t.get('highway')!='service':
            roads.append(LineString([xy(p) for p in W[i]['geometry']]).buffer((num(t.get('lanes')) or 2)*1.6))
asphalt=unary_union(carriage+roads+parking).buffer(.6).buffer(-.6).intersection(corridor.buffer(40)).buffer(4).buffer(-4)
# Ülemistel läheb liin 4 raudtee ja Suur-Sõjamäe tänava alt läbi. Mis on tunneli peal, joonistab mäng eraldi (src/tunnel.js): maapind on seal tunneli põrand.
LID=box(4496,-1199,4526,-1043) if TUNNEL else Polygon();asphalt=asphalt.difference(LID)
stopsAt={}
for key,rel in REL.items():
    r,ax=P[key],A[key];zone=[];stopsAt[key]=[]
    for m,p in halt(rel):
        # Kohe pärast kurvi ei saa pikk buss sirgelt äärde: need peatused on mõne meetri võrra edasi.
        # Liinil 10 on GTFS-is mõni peatus uuemas kohas kui OSM-is.
        # Hipodroomis peatub 16v sõiduplaani järgi trollipeatuses (07906-1), OSM-is veel endises kohas 242 m eespool.
        more={('10t','Sireli'):-142,('10t','Rohula'):-24,('10t','Väike-Õismäe parkla'):29,('10v','Autobussikoondis'):8,('10v','Nõmme'):16,('10v','Vääna'):23,('16v','Hipodroom'):242,('16v','Viadukti'):12,('16v','Liivalaia'):5,('16v','Hotell Olümpia'):5,('16v','Väike-Õismäe parkla'):24,('63t','Reidumägi'):44,('63v','Maneeži'):17,('63t','Maneeži'):17,('63t','Kose tee'):11,('63v','Ussimäe tee'):9,('11t','Keemia'):12,('73v','Mere puiestee'):14,('73v','Kopli liinid'):-10,('73t','Kopli liinid'):-14,('73t','Maleva'):15,('73t','Kalarand'):10,('40v','Maisi'):17,('40v','Kolde puiestee'):13,('40v','Kelmiküla'):6,('40v','Supelranna'):24,('40t','Supelranna'):24,('40v','Tõnismägi'):10,('40t','Tõnismägi'):29,('40t','Vana-Kuuli'):18,('40t','Kolde puiestee'):24,('40t','Härjapea'):18,('40t','Loitsu'):-5,('34t','Pirita'):13,('36v','Väike-Õismäe parkla'):12,('36v','Kosmos'):8,('36t','Risti'):2,('42v','Väike-Õismäe parkla'):34,('42v','Kivisilla'):10,('42v','Koidu'):-5,('42t','Vesivärava'):18}.get((key,N[m['ref']]['tags']['name']))
        if more:p=ax.interpolate(ax.project(p)+more)
        s=int(ax.project(p))
        if ax.distance(p)<14 and 25<s<ax.length-8 and not(NO!='44' and stopsAt[key] and stopsAt[key][-1][0]==N[m['ref']]['tags']['name']): # 44t esimesed kaks peatust on ühenimelised
            a=offset(r,r['half']);b=offset(r,r['half']+4.2);back=15 if NO=='24' and N[m['ref']]['tags']['name']=='Estonia' else 24;zone.append(Polygon(np.concatenate([a[s-back:s+6],b[s-back:s+6][::-1]])).buffer(0))
            stopsAt[key].append([N[m['ref']]['tags']['name'],round(float(ax.project(p)),1)])
            # Platvorm algab kohe pärast pööret: buss peatub selle ülemises otsas, kus ta on juba sirge.
            if key=='2t' and stopsAt[key][-1][0]=='Kanali tee':stopsAt[key][-1][1]+=17
            # Bussiparklas peatub buss alles siis, kui ta on kurvist väljas ja sirge.
            if key=='36v' and stopsAt[key][-1][0]=='Väike-Õismäe parkla':stopsAt[key][-1][1]+=12
            if NO=='24' and stopsAt[key][-1][0]=='Estonia':stopsAt[key][-1][1]=round(float(ax.project(Point(A1+u*.5))),1)
    asphalt=asphalt.difference(unary_union(zone).difference(unary_union(carriage)));paths+=zone
if RAIL:
    # Trammipeatused. Platvormi ääres seisab tramm platvormi eesotsas; kus platvormi ei ole, astutakse sõiduteele ja oodatakse kõnniteel:
    # peatuse kolmas arv on ootajate kaugus rööpast paremale, neljas ja viies platvormi algus ja lõpp.
    lines=[(LineString([xy(p) for p in w['geometry']]),w['tags']) for w in W.values() if w['tags'].get('public_transport')=='platform' or w['tags'].get('railway')=='platform'];slabs=[]
    nodes=[(Point(xy(e)),e['tags']) for e in N.values() if e.get('tags')]
    # Ortofotolt: kus trammi nina tegelikult seisab ja kui kaugel on kõnnitee serv seal, kus joon läheb üle parkla või saare.
    NINA={('T3v','Kalev'):388,('T3v','Viru'):3613};SERV={('T3t','Vabaduse väljak'):6.4,('T3t','Viru'):9.6,('T3t','Tallinn-Väike'):3.4}
    # Liinil 4 on osa peatusi kaardilt puudu: kohad on avaandmetest (GTFS, meetrites). Kus sõidab ka liin 3, on peatus täpselt samas kohas.
    PLACES={'T4v':[('Tondi',),('Kalev',),('Tallinn-Väike',),('Vineeri',),('Kosmos',),('Vabaduse väljak',),('Viru',),('Hobujaama',),('Paberi',2396,63),('Keskturg',2712,-131),('Bussijaam',3206,-516),('Majaka',3764,-345),('Sikupilli',4079,-550),('Majaka põik',4336,-723),('Ülemiste jaam',4447,-932),('Ülemiste linnak',4505,-1354),('Lennujaam',4500,-1653)],
      'T4t':[('Lennujaam',4500,-1653),('Ülemiste linnak',4515,-1366),('Ülemiste jaam',4458,-962),('Majaka põik',4348,-717),('Sikupilli',4093,-545),('Majaka',3777,-339),('Bussijaam',3190,-493),('Keskturg',2700,-120),('Paberi',2410,60),('Hobujaama',),('Viru',),('Vabaduse väljak',),('Kosmos',),('Vineeri',),('Tallinn-Väike',),('Tondi',)]} if NO=='T4' else {}
    if KOPLI:
        # Paberist Lennujaamani on peatused täpselt seal, kus liinil 4, ja Hobujaamast Kadriorgu seal, kus liinil 3; ülejäänud on kaardilt (peatumiskoht rööpal).
        EAST=['Paberi','Keskturg','Bussijaam','Majaka','Sikupilli','Majaka põik','Ülemiste jaam','Ülemiste linnak','Lennujaam']
        WEST=[('Kopli',-2963,3147),('Sepa',-2717,2959),('Marati',-2507,2770),('Sirbi',-2206,2466),('Maleva',-1754,2464),('Sitsi',-881,2248),('Angerja',-588,1911),('Krulli',-159,1463),('Volta',130,1237),('Salme',504,1003),('Telliskivi',708,959),('Balti jaam',1031,898),('Põhja puiestee',1358,1179),('Suur Rannavärav',1709,1156)]
        BACK=[('Suur Rannavärav',1693,1167),('Põhja puiestee',1354,1180),('Balti jaam',1031,901),('Telliskivi',707,963),('Salme',505,1006),('Volta',132,1240),('Krulli',-157,1466),('Angerja',-591,1921),('Sitsi',-878,2251),('Maleva',-1755,2468),('Sirbi',-2204,2469),('Marati',-2524,2792),('Sepa',-2730,2980),('Kopli',-2888,3146)]
        # Liinil 6 on peatused Hobujaamast Majaka põiguni samad mis liinil 4.
        CITY=['Hobujaama',*EAST[:6]] if NO=='T6' else ['Hobujaama','Tallinna Ülikool','L. Koidula','Kadriorg'] if NO=='T1' else ['Viru','Vabaduse väljak','Kosmos','Vineeri'];CITYB=[*EAST[5::-1],'Hobujaama'] if NO=='T6' else ['Kadriorg','J. Poska','Tallinna Ülikool','Hobujaama'] if NO=='T1' else ['Vineeri','Kosmos','Vabaduse väljak','Viru'];SOUTH,NORTH=([('Vana-Lõuna',1359,-1266)],[('Vana-Lõuna',1390,-1266)]) if NO=='T5' else ([('Väike-Paala',4983.8,-725.7),('Suur-Paala',5358.2,-690.6)],[('Suur-Paala',5348.8,-683.8),('Väike-Paala',4992.5,-721.8),('Pae',4610.7,-759.1)]) if NO=='T6' else ([],[])
        PLACES={'T2v':WEST+[('Linnahall',2008,1331),('Vanasadam',2229,1227),('Laeva',2158,846),('A. Laikmaa',2122,345)]+[(n,) for n in EAST],'T2t':[(n,) for n in EAST[::-1]]+[('A. Laikmaa',2122,408),('Laeva',2213,704),('Vanasadam',2245,1266),('Linnahall',1965,1332)]+BACK} if NO=='T2' else {NO+'v':WEST+[('Kanuti',1886,882),('Mere puiestee',1901,526)]+[(n,) for n in CITY]+SOUTH,NO+'t':NORTH+[(n,) for n in CITYB]+[('Mere puiestee',1904,525),('Kanuti',1889,884)]+BACK}
    KIN='T4' if NO in('T2','T6') else 'T3';SAME=lambda k:KIN+(k[-1] if NO!='T5' else 'vt'[k[-1]=='v']);OLD=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%KIN),encoding='utf8')) if PLACES else None
    halts_=lambda k:[(n,Point(p)) for n,*p in PLACES[k] if p] if PLACES else [(N[m['ref']]['tags']['name'],p) for m,p in halt(RAIL[k])]
    for k,r in T.items():
        ax=TA[k];stopsAt[k]=[];lateral=lambda p:float((p.x-r['x'][int(ax.project(p))])*frame(r)[0][int(ax.project(p))]+(p.y-r['y'][int(ax.project(p))])*frame(r)[1][int(ax.project(p))])
        for i,(n,p) in enumerate(halts_(k)):
            first,last=(k[-1]=='v' and n=='Kopli',False) if KOPLI else (n=='Lennujaam' and k==w for w in('T4t','T4v')) if PLACES else (i==0,i==len(halts_(k))-1);s=110. if first else ax.length-80 if last else float(ax.project(p));own=None
            for g,t in lines:
                a,b=sorted(float(ax.project(Point(q))) for q in(g.coords[0],g.coords[-1]))
                if b-a>18 and a-12<s<b+12 and ax.distance(g)<4.4 and lateral(g.interpolate(.5,normalized=True))>0:own=(a,b)
            cross=[float(ax.project(q)) for q,t in nodes if ax.distance(q)<.7 and (t.get('railway')=='tram_crossing' or t.get('highway')=='crossing')]
            nose=min([s+15.5]+[c-2.5 for c in cross if s-2<c<s+18]+([own[1]-2] if own else []))
            nose=NINA.get((k,n),nose);print(k,n,'kaardil',round(s),'nina',round(nose),'platvorm',own and [round(v) for v in own],'ylekaigud',[round(c-s) for c in cross if abs(c-s)<40]);stopsAt[k].append([n,round(nose,1),own])
        for n,*p in PLACES.get(k,()):
            if p:continue
            q,st=OLD['paths'][SAME(k)],next(s for s in OLD['stops'][SAME(k)] if s[0]==n);to=lambda s:float(ax.project(Point(q['x'][round(s)],q['y'][round(s)])));stopsAt[k].append([n,round(to(st[1]),1),(to(st[3]),to(st[4])) if len(st)>3 else None,st[2]])
        stopsAt[k].sort(key=lambda s:s[1])
        for st in stopsAt[k]:
            kerb0=st.pop(3) if len(st)>3 else None;s=int(st[1]);own=st[2];rx,ry=frame(r)
            if own:a,b=max(1,int(min(own[0],s-32))),int(max(own[1],s+2));kerb=HALF+.05;q=offset(r,np.full(len(r['x']),kerb))[a:b+1];w=offset(r,np.full(len(r['x']),kerb+2.6))[a:b+1];z=Polygon(np.concatenate([q,w[::-1]])).buffer(0);slabs.append(z);asphalt=asphalt.difference(z);paths.append(z);st[2:]=[round(kerb,2),a,b]
            else:
                far=[]
                for d in(-4,-14,-24):
                    i=max(0,s+d);far.append(next((o for o in np.arange(1.4,16,.1) if not asphalt.contains(Point(r['x'][i]+rx[i]*o,r['y'][i]+ry[i]*o))),16))
                print(k,st[0],'kõnnitee',[round(float(v),1) for v in far]);st[2:]=[kerb0 or SERV.get((k,st[0]),round(float(np.median(far)),2))]
# Siseõuega ja mitmest joonest koosnevad majad (nt Estonia teater) on kaardil relatsioonid.
for e in (load('osm4.json')+load('osm85d.json')+load('osm_keskd.json') if NO=='81' else load('osm%sd.json'%NO)):
    if 'building' not in e.get('tags',{}):continue
    lines=[LineString([(p['lon'],p['lat']) for p in m['geometry']]) for m in e['members'] if m['type']=='way' and m.get('role')!='inner' and len(m.get('geometry',[]))>1]
    for k,p in enumerate(polygonize(unary_union(lines))):W.setdefault(('r',e['id'],k),None);W[('r',e['id'],k)]=dict(tags=e['tags'],geometry=[dict(lon=a,lat=b) for a,b in p.exterior.coords])
houses=[];distant=[];PW=prep(around(420).union(KESK.buffer(260)))
for i,w in W.items():
    t=w['tags']
    if 'building' not in t or len(w['geometry'])<4 or t['building'] in('roof','no') or t.get('location')=='underground' or num(t.get('layer'))<0:continue
    p=Polygon([xy(q) for q in w['geometry']]).buffer(0)
    if p.geom_type!='Polygon' or p.area<12:continue
    lv=num(t.get('building:levels'));h=num(t.get('height')) or (lv*3+1.2 if lv else (3.2 if p.area<60 else 7))
    if PC.intersects(p):
        if sum(p.intersection(c).area for c in carriage)>3:continue
        p=p.simplify(.25);houses.append(dict(p=[round(v,2) for q in list(p.exterior.coords)[:-1] for v in q],h=round(h,1),l=int(lv) or max(1,round((h-1)/3)),k=t['building']))
    elif p.area>70 and PW.intersects(p):p=p.simplify(1.2);distant.append([round(v,1) for q in list(p.exterior.coords)[:-1] for v in q]+[round(h,1)])
solid=unary_union([Polygon(np.array(h['p']).reshape(-1,2)) for h in houses])
ribbon=unary_union([strip(dict(r,half=r['half']+3.4)) for r in P.values()])
# Kesklinnas on ka kõrvaltänavate ääres kõnnitee, kuigi kaardil seda eraldi joonena alati ei ole.
if not KESK.is_empty:paths.append(unary_union(side).buffer(2.4).intersection(KESK))
walk=unary_union(paths+[ribbon]).intersection(corridor.buffer(40)).difference(asphalt.buffer(.02)).difference(solid).difference(LID)
# Ristmik on ka seal, kust teine liin ära pöörab.
def crossing(no):
    mine={w['id'] for k in M if k[:-1]==no for w,_,_ in M[k]};other=[LineString(g).buffer((num(w['tags'].get('lanes')) or 2)*1.6) for k in M if k[:-1]!=no for w,g,_ in M[k] if w['id'] not in mine]
    return prep(unary_union(side+other).buffer(.5))
junction={no:crossing(no) for no in {k[:-1] for k in P}}
water=unary_union([Polygon([xy(p) for p in w['geometry']]).buffer(0) for w in W.values() if w['tags'].get('natural')=='water' and len(w['geometry'])>3])
if NO in('2','36','10'):
    # Tiigid, mis on kaardil relatsioonid.
    water=unary_union([water]+[Polygon(p.exterior) for e in load('osm%sd.json'%NO) if e['tags'].get('natural')=='water' for p in polygonize(unary_union([LineString([xy(q) for q in m['geometry']]) for m in e['members'] if m['type']=='way' and m.get('role')!='inner' and len(m['geometry'])>1]))])
if NO in('5','63','73','40','34','42','T2','T1','T5','T6','44'):
    # Tiigid, mis on kaardil relatsioonid, ja meri: rannajoonest paremal on vesi.
    from shapely.ops import linemerge
    ponds=[Polygon(p.exterior) for e in load('osm%sd.json'%NO) if e['tags'].get('natural')=='water' for p in polygonize(unary_union([LineString([xy(q) for q in m['geometry']]) for m in e['members'] if m['type']=='way' and m.get('role')!='inner' and len(m['geometry'])>1]))]
    shore=[LineString([xy(p) for p in w['geometry']]) for w in W.values() if w['tags'].get('natural')=='coastline'];X=box(*[a+b for a,b in zip(corridor.bounds,(-700,-700,700,2600))]);sea=[]
    lines=linemerge(shore);lines=[l for l in getattr(lines,'geoms',[lines])]
    # Lahtised otsad (väljavõtte servas) pikendatakse põhja poole merele.
    lines=[l if l.is_ring else LineString([(l.coords[0][0],l.coords[0][1]+9e3),*l.coords,(l.coords[-1][0],l.coords[-1][1]+9e3)]) for l in lines]
    for p in polygonize(unary_union([l.intersection(X) for l in lines]+[X.exterior])):
        votes=0
        # rannajoone iga lõigu mõlemal pool üks punkt
        for l in shore:
            for a,b in zip(l.coords,l.coords[1:]):
                d=math.dist(a,b)
                if d>2:votes+=(1 if p.contains(Point((a[0]+b[0])/2+(b[1]-a[1])/d*.5,(a[1]+b[1])/2-(b[0]-a[0])/d*.5)) else 0)-(1 if p.contains(Point((a[0]+b[0])/2-(b[1]-a[1])/d*.5,(a[1]+b[1])/2+(b[0]-a[0])/d*.5)) else 0)
        if votes>0:sea.append(p)
    print('meri',[round(p.area/1e4) for p in sea],'ha, tiike',len(ponds));water=unary_union([water,*ponds,*sea]);OPEN=unary_union(sea).intersection(around(2400))
if NO=='16':
    # Harku järv ja Löwenruh' tiik (saarega) on kaardil relatsioonid.
    from shapely.ops import linemerge
    for e in load('osm16d.json'):
        if e['tags'].get('natural')!='water':continue
        part=lambda inner:unary_union(list(polygonize(linemerge([LineString([xy(q) for q in m['geometry']]) for m in e['members'] if m['type']=='way' and (m.get('role')=='inner')==inner and len(m['geometry'])>1])) or []))
        try:g=part(False).difference(part(True))
        except Exception as v:print('vesi vahele',e['id'],v);continue
        print('vesi',e['tags'].get('name'),round(g.area));water=unary_union([water,g])
def stations(r,ax,kind,skip=()):
    out=[]
    for e in N.values():
        t=e.get('tags',{})
        if kind(t) and e['id'] not in skip:
            p=Point(xy(e));d=ax.distance(p);s=ax.project(p)
            if d<float(r['half'][min(int(s),len(r['half'])-1)])+.4:out.append(round(s,1))
    return sorted(out)
# Paavli tänava ristmikul läheb tramm viltu üle Kopli tänava. Kummalgi suunal on üks foor enne rööpaid: ülekäiguraja ja vastassuuna tuled jäävad
# välja, muidu peatuksid autod rööbastel.
NOT={'T2a':(5893766947,5009264856,6002359573),'T2b':(5893766947,5009264856,5009264857)} if NO=='T2' else {NO+'a':(5893766947,5009264856,6002359573),NO+'b':(5893766947,5009264856,5009264857,14363059714)} if KOPLI else {}
def upright(l,r):
    # Foori joon kurvi sees: buss seisaks seal juba viltu ja lõikaks kõrval oleva auto. Joon läheb kurvi ette, kõige rohkem 30 m.
    a=np.unwrap(np.arctan2(np.gradient(r['y']),np.gradient(r['x'])));out=[]
    for s in l:
        q=int(s)
        while s-q<30 and abs(a[min(len(a)-1,q+3)]-a[max(0,q-9)])>.12:q-=1
        out.append(round(float(q),1) if 1<s-q<30 else s)
    return sorted(out)
def runs(v):
    out=[]
    for i,x in enumerate(v):
        if not out or out[-1][1]!=x:out.append([i,x])
    return out
def pack(r,ax,junction,skip=()):
    f=lambda v,n=2:[round(float(q),n) for q in v]
    return dict(x=f(r['x']),y=f(r['y']),lanes=[int(v) for v in r['lanes']],half=f(r['half']),skip=f(r['skip']),cross=[int(junction.contains(Point(a,b))) for a,b in zip(r['x'],r['y'])],limit=runs([int(v) for v in r['limit']]),names=runs(r['name']),
        signals=(lambda l:upright(l,r) if NO in('16','63','73','40','34','10','42','44') else l)(stations(r,ax,lambda t:t.get('highway')=='traffic_signals' or t.get('crossing')=='traffic_signals',skip)),crossings=stations(r,ax,lambda t:t.get('highway')=='crossing'))
K=dict(source='© OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright',lane=LANE,paths={k:pack(P[k],A[k],junction[k[:-1]],NOT.get(k,())) for k in P},stops=stopsAt)
# Vineeri tänava ees on kaardil ainult rööbaste taga oleva ülekäiguraja foor: autode foor läheb rööbaste ette, muidu peatuksid nad rööbastel.
if NO=='T5':q=K['paths']['T5b'];cut=float(A['T5b'].project(Point(1293,-1102)));q['signals']=sorted([s for s in q['signals'] if abs(s-cut)>5]+[round(float(A['T5b'].project(Point(1293,-1118))),1)])
# Narva maantee ja Maneeži tänava nurgal on foorid rööbaste taga: autod ootaksid rohelist rööbastel ja tramm ei pääseks läbi. Nende foorid lähevad rööbaste ette.
if NO=='T6':
    for k,old,new in(('T6a',(2311.7,454.2),(2277.7,463.4)),('T6b',(2319.5,454.7),(2314.5,428.5))):
        q=K['paths'][k];cut=float(A[k].project(Point(old)));q['signals']=sorted([s for s in q['signals'] if abs(s-cut)>3]+[round(float(A[k].project(Point(new))),1)])
K['wire']={k:[] for k in K['stops'] if k[0]=='T'} # täidab tools/juhtmed.py; trammil pole trollijuhet
if RAIL:
    for k,r in T.items():
        i=[];o=[]
        for x,y in zip(r['x'],r['y']):
            p=Point(x,y);c=min(A,key=lambda k:A[k].distance(p));d=A[c].distance(p);j=min(int(A[c].project(p)),len(P[c]['name'])-1);o.append((d<15,P[c]['name'][j],P[c]['limit'][j]))
        r['limit']=[v[2] if v[0] else 30 for v in o]
        # Keset kurvi vahetub lähim tänav: mõnemeetrine suurem piirkiirus kahe väiksema vahel viiks täpselt piirkiirusega sõitva trammi rööbastelt.
        q=runs([int(v) for v in r['limit']])
        for a,b,c in zip(q,q[1:],q[2:]):
            if c[0]-b[0]<25 and b[1]>max(a[1],c[1]):r['limit'][b[0]:c[0]]=[a[1]]*(c[0]-b[0])
        near=[(LineString([xy(q) for q in w['geometry']]),w['tags']['name']) for w in W.values() if w['tags'].get('highway') in width and w['tags'].get('name')]
        tree=STRtree([g for g,_ in near]);r['name']=[v[1] if v[0] else near[int(tree.nearest(Point(x,y)))][1] for v,x,y in zip(o,r['x'],r['y'])]
        K['paths'][k]=pack(r,TA[k],junction[next(iter(junction))]);own=lambda t:t.get('highway')=='traffic_signals' or t.get('crossing')=='traffic_signals'
        K['paths'][k]['signals']=sorted(round(float(TA[k].project(Point(xy(e)))),1) for e in N.values() if own(e.get('tags',{})) and TA[k].distance(Point(xy(e)))<.7)
        K['paths'][k]['crossings']=[]
    K['streets']={NO+'v':NO+'a',NO+'t':NO+'b'}
trees=[];taken=prep(unary_union([asphalt.buffer(.7),solid.buffer(1.2)]))
for e in N.values():
    if e.get('tags',{}).get('natural')=='tree':
        p=Point(xy(e))
        if PC.contains(p) and not taken.contains(p):trees.append([round(p.x,1),round(p.y,1)])
# ---- pinnad ruutude kaupa
CELL=400.
def rings(g,tol=.1):
    out=[]
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<.4:continue
        p=p.simplify(tol)
        if p.is_empty or p.geom_type!='Polygon':continue
        out.append([[round(v,2) for q in list(ring.coords)[:-1] for v in q] for ring in [p.exterior,*[h for h in p.interiors if Polygon(h).area>.3]]])
    return out
asphalt=asphalt.simplify(.1).buffer(0);walk=walk.simplify(.15).buffer(0).difference(asphalt);land=around(330).union(KESK.buffer(200));cells=[]
x0,y0,x1,y1=land.bounds
if NO=='73':x0,y0,x1,y1=x0-800,y0,x1+800,y1+400 # kuival päeval on merd näha umbes kilomeetri kaugusele
for i in range(math.floor(x0/CELL),math.ceil(x1/CELL)):
    for j in range(math.floor(y0/CELL),math.ceil(y1/CELL)):
        b=box(i*CELL,j*CELL,(i+1)*CELL,(j+1)*CELL)
        # Liinidel 5, 63, 73 ja 40 ja 34 on merd näha kaugele: sinna tulevad ruudud, kus on ainult vesi.
        if not land.intersects(b) and not(NO in('5','63','73','40','34','T2','T1','T5','T6','44') and OPEN.intersection(b).area>5e3):continue
        a=asphalt.intersection(b);w=water.intersection(b).difference(asphalt)
        cells.append(dict(i=i,j=j,asphalt=rings(a,.0),walk=rings(walk.intersection(b),.0),grass=rings(b.difference(asphalt).difference(w),.0),water=rings(w,.3)))
C=dict(**({} if KESK.is_empty else dict(centre=[KESK.bounds[0],KESK.bounds[1]])),cell=CELL,cells=cells,kerbs=rings(asphalt,.0),houses=houses,distant=distant,trees=trees,omad=len(trees))
if TUNNEL:rails=[(k,q,br) for k,g,br in rails for q in([g] if k=='tram' else getattr(g.difference(LID),'geoms',[g.difference(LID)]))]
C['rails']=[[k,[round(v,2) for p in g.intersection(corridor.buffer(60)).simplify(.05).coords for v in p]] for k,g,br in rails if not br and g.intersection(corridor.buffer(60)).geom_type=='LineString' and not g.intersection(corridor.buffer(60)).is_empty]
C['bridges']=[[round(v,2) for p in g.coords for v in p] for k,g,br in rails if br]
if NO=='73':
    # Pärnu maantee viadukt Tehnika tänava ja raudtee kohal: 73t viimane peatus on selle all. Teljeks on kahe sõidusuuna keskjoon.
    C['viaducts']=[[17,[1277,-1290,19.2,0],[1270.4,-1325,20.8,0],[1259.5,-1373.5,23.1,1],[1248.3,-1422,25.2,1],[1234,-1485,26.4,1],[1217,-1559,26.8,1],[1201.5,-1627,26.2,1],[1189,-1681.5,25.1,0],[1175,-1743,23.6,0]]]
if NO=='2':
    # Ülemiste ristmikul sõidab liin viaduktide alt läbi. Iga sild on joon [x, y, tee kõrgus merepinnast, kas alt on lahti]; pool laiust on ees.
    # Kohad on kaardilt, kõrgused maapinna mudelist (kaldteede ülemine ots) ja raudteesildade järgi.
    C['viaducts']=[[4.9,[3410,-1043,38.7,0],[3480,-1040,40.4,0],[3560,-1030.6,42.7,0],[3657,-1018,45,1],[3694,-1008,45.1,1],[3731,-997,45.1,1],[3802,-975,45,0],[3880,-953.5,43.8,0],[3960,-931,42.1,0],[4042,-909,40.5,0]],
        [4.9,[3409,-1053,38.7,0],[3480,-1048.5,40.4,0],[3560,-1039.5,42.7,0],[3659,-1026,45,1],[3698,-1017,45.1,1],[3735,-1006,45.1,1],[3805,-985,45,0],[3883,-965.5,43.8,0],[3963,-945.5,42.1,0],[4043,-926,40.5,0]],
        [4.2,[3699,-1096,40.2,0],[3768,-1097,43.6,1],[3853,-1098,43.6,0],[3915,-1099,42,0],[3978,-1100,39.8,0]]]
if NO=='42':
    # Laagna tee süvendist läheb üle kaksteist silda. Iga rida: pool laiust, sild kaardilt otsast otsani ja maapind kummaski otsas (kõrgusmudelist);
    # laiused on mõõdetud ortofotolt. Kõige kitsamad on jalakäijatele.
    C['viaducts']=[]
    for w,ax_,ay_,bx_,by_,za,zb in((2.6,3735.5,-141.3,3689.6,-74.7,22.5,21.6),(8.6,4444.7,190.1,4453.7,262.5,42.9,42.9),(5.6,5163.3,379.2,5132.7,434.2,43.3,43.3),(3.2,5582.8,602.3,5551.8,677.9,42.3,41.8),
        (6,5970.6,744.9,6006.6,672.6,41.2,41.4),(8.6,6025.7,676.3,5990.7,748.8,41.5,41.1),(3,6336.4,715.8,6311.8,774.3,41,40.2),(6.4,6617.1,736.6,6591.9,798.7,41.8,41.6),(3.2,7032.7,834.2,7057,774.4,42.5,42.5),
        (6.2,7414.8,859.7,7441.4,795.1,41.9,42.2),(6.6,8312.3,1052.2,8329.4,1008,41.9,41.9),(7.6,8345.9,1011.6,8328.3,1056.6,41.9,41.9)):
        l=math.dist((ax_,ay_),(bx_,by_));u,v=(bx_-ax_)/l,(by_-ay_)/l;q=lambda d,z,o:[round(ax_+u*d,1),round(ay_+v*d,1),z,o]
        C['viaducts'].append([w,q(-5,za,0),q(0,za,1),q(l,zb,0),q(l+5,zb,0)])
# Kitsas vasakkurvis (x 2050, y 106) ja enne vasakpööret Kanali teele jääb üks rida: autod reastuvad varem kui alles kurvis,
# kus liigendbussi saba nende rea üle käib (src/cars.js). Viimane arv: kes ümber ei mahtunud, ootab seal, mitte kurvis bussi kõrval.
if NO=='40': # Rävala puiesteelt ja Narva maanteelt Pronksi tänavale pöörab üks rida: pika bussi kõrvale teine auto ei mahu.
    for k,p,q,g,l in(('40t',(2442,-31),75,14,30),('40v',(2529,496),90,14,40)):s=round(float(A[k].project(Point(*p))));K['paths'][k]['early']=[[s-q,s+g,1,s-l]]
if NO=='2':s,t=(float(A['2v'].project(Point(*p))) for p in ((2050,106),(4895,-2777)));K['paths']['2v']['early']=[[round(s)-96,round(s)+16,1,round(s)-56],[round(t)-80,round(t)+8,1]]
json.dump(K,open(os.path.join(ROOT,'public','kaart%s.json'%LAST),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));json.dump(C,open(os.path.join(ROOT,'public','linn%s.json'%LAST),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
for k in K['paths']:print(k,'peatused',stopsAt[k],'foorid',len(K['paths'][k]['signals']),'piirangud',K['paths'][k]['limit'])
print('majad',len(houses),'kauged',len(distant),'puud',len(trees),'ruute',len(cells))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
f,ax=plt.subplots(figsize=(30,24))
for c in cells:
    for k,col in(('walk','#ccc'),('asphalt','#555'),('water','#8bd')):
        for p in c[k]:
            ax.fill(p[0][::2],p[0][1::2],col)
            for h in p[1:]:ax.fill(h[::2],h[1::2],'#cfe3c0')
for h in houses:ax.fill(h['p'][::2],h['p'][1::2],'#b86')
for k,col in zip(P,('y','c','m','w')):ax.plot(P[k]['x'],P[k]['y'],col,lw=1)
if RAIL:
    for a in TA.values():ax.plot(*a.xy,'r',lw=1)
for n,s,*_ in stopsAt[ALUS]:i=int(s);ax.text(main['x'][i],main['y'][i],n,color='red',size=13)
ax.set_aspect('equal');f.tight_layout();f.savefig(os.path.join(ROOT,'andmed','kaart%s.png'%LAST),dpi=60)
