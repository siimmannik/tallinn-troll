# Lõikab liinide ümbruse OpenStreetMapi Eesti väljavõttest (https://download.geofabrik.de/europe/estonia.html):
# python tools/osm_lae.py estonia-latest.osm.pbf 84 83 72 24
# python tools/osm_lae.py estonia-latest.osm.pbf 5 2 16 36 63 11 73 T3 40 34 T4 10 42 T2 T1 T5 T6 44
# Tulemus andmed/osm<liin>a.json (teekond), b (tänavad, majad, puud), c (poed), d (mitmeosalised majad).
import osmium,json,os,sys
from shapely.geometry import LineString,Point
from shapely.ops import unary_union
from shapely.prepared import prep
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PBF=sys.argv[1]
REL={'T6':(17475114,17475113),'T5':(18386252,18386410),'T1':(1774093,1774092),'T2':(1774094,1774095),'T4':(1773626,1774074),'T3':(1773625,1773765),'42':(5684451,3233027),'44':(3131902,8768508),'40':(3132010,11771633),'34':(3170404,11783378),'10':(2370154,8710855),'73':(11774336,11774337),'11':(8760690,2370455),'36':(8706967,3146201),'63':(11776227,11776228),'16':(8678522,2104364),'2':(1774479,1781098),'5':(8775402,1773627),'24':(9868714,9868716),'84':(18964848,18964849),'83':(18964846,18964847),'72':(11771578,11771579)};want=sys.argv[2:] or list(REL)
ids={i for n in want for i in REL[n]}|set(REL['83'])|set(REL['T1'] if 'T6' in want else ());X0,Y0,X1,Y1=24.55,59.35,24.98 if '34' in want else 24.93 if want in(['63'],['40'],['42']) else 24.90,59.50
PLACE={'fuel','restaurant','cafe','fast_food','pharmacy','bank','bar','school','kindergarten','theatre','cinema','library'}
routes={};multi={}
for o in osmium.FileProcessor(PBF,osmium.osm.RELATION):
    t=dict(o.tags);mem=[dict(type={'n':'node','w':'way','r':'relation'}[m.type],ref=m.ref,role=m.role) for m in o.members] if o.id in ids or 'building' in t or t.get('natural')=='water' else None
    if o.id in ids:routes[o.id]=dict(type='relation',id=o.id,tags=t,members=mem)
    elif mem:multi[o.id]=dict(type='relation',id=o.id,tags=t,members=mem)
# Kaart jääb sõiduplaanist maha. Liin 72 sõidab Keskuse asemel Mustamäele: Ehitajate teelt edasi ja
# sinnani tagasi nagu 83. Liini 83 tagasisuunal puudub kaardil Estonia peatus, mille võtame liinilt 81.
ESTONIA=2428497977
def path(r):return [m for m in routes[r]['members'] if m['type']=='way' and not m['role'].startswith('platform')]
def halts_(r):return [m for m in routes[r]['members'] if m['type']=='node' and m['role'].startswith('stop')]
if '72' in want:
    for mine,other,out in((11771578,18964846,True),(11771579,18964847,False)):
        a,b,p,q=path(mine),path(other),halts_(mine),halts_(other);ra,rb=[m['ref'] for m in a],[m['ref'] for m in b];c=[w for w in ra if w in rb];sa,sb=[m['ref'] for m in p],[m['ref'] for m in q];s=[w for w in sa if w in sb]
        if out:way=a[:ra.index(c[-1])+1]+b[rb.index(c[-1])+1:];stop=p[:sa.index(s[-1])+1]+q[sb.index(s[-1])+1:]
        else:way=b[:rb.index(c[0])]+a[ra.index(c[0]):];stop=q[:sb.index(s[0])]+p[sa.index(s[0]):]
        routes[mine]['members']=stop+way
if '83' in want:
    m=routes[18964847]['members'];i=next(i for i in range(len(m)-1,-1,-1) if m[i]['type']=='node' and m[i]['role'].startswith('stop'))
    if not any(x['ref']==ESTONIA for x in m):m.insert(i,dict(type='node',ref=ESTONIA,role='stop'))
if '5' in want:
    # Kaardi liinil on kesklinna suunas peatus Leesika, sõiduplaanis on see Liiva 160 m edasi (peatus on kaardil olemas).
    for m in routes[8775402]['members']:
        if m['ref']==2431469768:m['ref']=5954187440
if '2' in want:
    # Kaardil algab liin 2 alles Toompuiesteel, sõiduplaanis samast Balti jaama peatusest kust 84 ja 85.
    routes[1774479]['members'].insert(0,dict(type='node',ref=2431512932,role='stop'))
if '16' in want:
    # Väike-Õismäe parklas lõpeb kaardi teekond kohe peatuse juures ja algab teise juurest: bussid keeravad platsil ringi.
    W=lambda *i:[dict(type='way',ref=k,role='') for k in i];routes[8678522]['members']+=W(1068062209,157320520);routes[2104364]['members'][:0]=W(231838602)
if '36' in want:
    # Mõlemas otsas jätkub tänav peatuse taga: Viru peatuste kõrval ja ringiga läbi Väike-Õismäe bussiparkla.
    W36=lambda *i:[dict(type='way',ref=k,role='') for k in i];v,t=routes[8706967]['members'],routes[3146201]['members'];i=next(i for i,m in enumerate(v) if m['type']=='way' and not m['role'].startswith('platform'));v[i:i]=W36(4852934);v+=W36(1068062209,157320520)
    i=next(i for i,m in enumerate(t) if m['type']=='way' and not m['role'].startswith('platform'));t[i:i]=W36(231838602,382078681);t+=W36(132105052)
if '63' in want:
    # Priislel keerab buss Kärberi tänavalt läbi kvartali tagasi: 63v sõidab peatusest edasi ja 63t tuleb esimesse peatusse sealt poolt.
    W=lambda *i:[dict(type='way',ref=k,role='') for k in i];routes[11776227]['members']+=W(859741798,227173848,227173847);routes[11776228]['members'][:0]=W(1346160415,37371344,1344430324)
if '11' in want:
    # Kadakal jätkub tänav peatuse taga ja esimesse peatusse tuleb buss sealt, kust liin 24.
    W=lambda *i:[dict(type='way',ref=k,role='') for k in i];routes[8760690]['members']+=W(226151473,629451328);routes[2370455]['members'][:0]=W(977589913,977589914,226151471,1052446160,226151475,226151467,977589918)
if '73' in want:
    # Kopli liinidel lõpeb ja algab sõit samas peatuses: 73t sõidab sealt ümber Sepa tänava ringi. Kaardil on 73v lõigud Kalaranna lõpus ja
    # Maleva tänaval vales järjekorras. Kitsekülas tuleb buss esimesse peatusse otse Vana-Lõunalt, viimasest peatusest läheb Tehnika edasi.
    W=lambda *i:[dict(type='way',ref=k,role='') for k in i];v,t=routes[11774336]['members'],routes[11774337]['members'];first=lambda l:next(i for i,m in enumerate(l) if m['type']=='way' and not m['role'].startswith('platform'))
    late=(860969613,860969612,4756480);v[:]=[m for m in v if m['ref'] not in late];i=next(i for i,m in enumerate(v) if m['ref']==501150633);v[i:i]=W(860969613,860969612);i=next(i for i,m in enumerate(v) if m['ref']==1570665279);v[i:i]=W(4756480)
    i=first(v);v[i:i]=W(797388467,797388468,1068191941);v+=W(902827889,873274480);i=first(t);t[i:i]=W(1570665279,1312068593);t+=W(236117229,794528547,1493641366,1068191942)
if '40' in want:
    # Kaardil puudub 40v peatus Reidi tee ja 40t peatus Tõnismägi, Vabaduse väljaku peatus on vana koha peal (nüüd Estonia puiestee alguses).
    # Priislel jätkub Kärberi tänav mõlemal pool peatusi, Pelgurannas alustab 40t samast peatusest, kus 40v lõpetab.
    W=lambda *i:[dict(type='way',ref=k,role='') for k in i];S=lambda *i:[dict(type='node',ref=k,role='stop') for k in i];v,t=routes[3132010]['members'],routes[11771633]['members'];first=lambda l:next(i for i,m in enumerate(l) if m['type']=='way' and not m['role'].startswith('platform'))
    i=next(i for i,m in enumerate(v) if m['ref']==5923205818);v[i:i]=S(8004667477);i=next(i for i,m in enumerate(t) if m['ref']==2428507059);t[i:i+1]=S(3693301689,3693301690)
    i=first(v);v[i:i]=W(227173848,859741798,227397957,1068062205);v+=W(4756519);i=first(t);t[i:i]=W(156068681,1257032014);t+=W(859741798,227173848,227173847)
if '10' in want:
    # Väike-Õismäe bussiparklas käib buss nagu liin 36. Vana-Pääskülas keerab ta viimase peatuse taga lõuna pool
    # ringi ja tuleb mööda Pärnu maanteed bussitasku kaudu esimesse peatusse.
    W=lambda *i:[dict(type='way',ref=k,role='') for k in i];v,t=routes[2370154]['members'],routes[8710855]['members'];first=lambda l:next(i for i,m in enumerate(l) if m['type']=='way' and not m['role'].startswith('platform'))
    i=first(v);v[i:i]=W(231838602,382078681);v+=W(1068062199,1372996039);i=first(t);t[i:i]=W(626419498,626419508);t+=W(1068062209,157320520)
if '42' in want:
    # Priislel jätkub Kärberi tänav mõlemal pool peatusi; Väike-Õismäe parklas käib buss platsil ringi nagu liin 36.
    W=lambda *i:[dict(type='way',ref=k,role='') for k in i];v,t=routes[5684451]['members'],routes[3233027]['members'];first=lambda l:next(i for i,m in enumerate(l) if m['type']=='way' and not m['role'].startswith('platform'))
    next(m for m in v if m['ref']==3851784032)['ref']=8012627424 # Estonia peatus on nüüd puiestee ääres nagu liinil 2
    i=first(v);v[i:i]=W(227173848,859741798,227397957,1068062205);v+=W(1068062209,157320520);i=first(t);t[i:i]=W(231838602,382078681);t+=W(859741798,227173848,227173847)
if '44' in want:
    # Sõiduplaani järgi ei peatu 44v enam Hobujaamas ega Pronksil. Viru keskuse all algab telg samast kohast kust liinil 34. P. Pinnal lõpeb 44v saare ühel
    # ja algab 44t teisel küljel (GTFS-i peatus 15604-1); peatuste taga jätkub tänav.
    W=lambda *i:[dict(type='way',ref=k,role='') for k in i];v,t=routes[3131902]['members'],routes[8768508]['members'];first=lambda l:next(i for i,m in enumerate(l) if m['type']=='way' and not m['role'].startswith('platform'))
    v[:]=[m for m in v if m['ref'] not in(2431553367,2430860788,1068062202,1068062203,1068062213)]+W(1374078144,727030659);t.insert(0,dict(type='node',ref=-44,role='stop'));i=first(t);t[i:i]=W(1483920709,229696939,229696940,627019120,1068062179)
if '24' in want:
    # Kaardil käib liin 24 veel Mäepealse kaudu nagu nüüd 24A. 1. augustist 2026 sõidab see Akadeemia teelt otse Kadakale
    # (GTFS-i kuju tallinna-lin_bus_24_*). Estonia ees keerab buss Teatri väljakul ringi: 24v algab sealt, kus 24t lõpeb.
    v,t=path(9868714),path(9868716);W=lambda *i:[dict(type='way',ref=k,role='') for k in i];S=lambda i:dict(type='node',ref=i,role='stop')
    VILDE=(468709494,);cut=lambda m:next(i for i,q in enumerate(m) if q['ref'] in VILDE)
    out=W(622727076,177486309,977589924,977589923,977589922,977589920,977589921,977589919,1196825139,192754753,977589918)
    hv,ht=halts_(9868714),halts_(9868716);i=next(i for i,q in enumerate(hv) if q['ref']==2421328683);j=next(i for i,q in enumerate(ht) if q['ref']==2421328684)
    routes[9868714]['members']=hv[:i+1]+[S(2421323494)]+W(1413124409,49923004,4846752,229715882,43734368)+v[:cut(v)+1]+out+W(226151472,226151474,1243574337,226151470,977589912,226151473,629451328)
    routes[9868716]['members']=[S(1262555922)]+ht[j:]+W(977589913,977589914,226151471,1052446160,226151475,226151467)+out[::-1]+t[cut(t):]+v[:4]
if 'T6' in want:
    # Kaardil käib liin 6 veel Tondilt. 14. detsembrist 2026 sõidab see Koplist: Hobujaamani samu rööpaid mis liin 1.
    for mine,kopli,out in((17475114,1774093,True),(17475113,1774092,False)):
        a,b=path(mine),path(kopli);ra,rb=[m['ref'] for m in a],[m['ref'] for m in b];c=[w for w in ra if w in rb]
        routes[mine]['members']=halts_(mine)+(b[:rb.index(c[0])]+a[ra.index(c[0]):] if out else a[:ra.index(c[-1])+1]+b[rb.index(c[-1])+1:])
need={m['ref'] for r in list(routes.values())+list(multi.values()) for m in r['members'] if m['type']=='way'};halts={m['ref'] for r in routes.values() for m in r['members'] if m['type']=='node'}
ways={};nodes={}
for o in osmium.FileProcessor(PBF,osmium.osm.NODE|osmium.osm.WAY).with_locations():
    if o.is_node():
        if o.id in halts or (len(o.tags) and X0<o.location.lon<X1 and Y0<o.location.lat<Y1):nodes[o.id]=dict(type='node',id=o.id,lat=round(o.location.lat,7),lon=round(o.location.lon,7),tags=dict(o.tags))
        if o.id in(2435827928,2396680360):nodes[o.id]['tags']['name']='Viru keskus' # platvormi number (5 ja 2) nime juurde ei käi
    elif o.is_way():
        g=[(n.location.lon,n.location.lat) for n in o.nodes if n.location.valid()]
        if len(g)<2 or not(X0<g[0][0]<X1 and Y0<g[0][1]<Y1):continue
        t=dict(o.tags)
        if o.id in need or t:ways[o.id]=dict(type='way',id=o.id,tags=t,geometry=[dict(lat=round(b,7),lon=round(a,7)) for a,b in g])
if '44' in want:
    nodes[-44]=dict(type='node',id=-44,lat=round(280/111400+59.433,7),lon=round(6624/56750+24.72,7),tags=dict(name='P. Pinna'))
    # Kaardil on saare taga tänavale sõitmine joonistatud terava nurgaga; sõidetakse kahe saare vahelt sujuvalt (ortofotolt).
    for i,p in((229696939,[(6619.5,311.1),(6631.2,278),(6632,268),(6632,257)]),(229696940,[(6632,257),(6636,249),(6642.8,242),(6646.9,235.9),(6653.5,217.3)])):ways[i]['geometry']=[dict(lat=round(b/111400+59.433,7),lon=round(a/56750+24.72,7)) for a,b in p]
print('teid',len(ways),'punkte',len(nodes),'relatsioone',len(multi))
xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
line=lambda w:LineString([xy(p) for p in w['geometry']])
# Mäng tunneb ainult ühte tasandit. Kus liin sõidab sillal üle teiste teede või raudtee, katkevad need silla all: muidu tekiks
# sinna ristmik, fooriga ülekäik või rööpad sõiduteel. Sild ise on maastikus tamm (tools/korgus.py, `sirged`).
UNDER=('5','36','63','73','T3','40','34','T4','10','42','T2','T1','T5','T6','44') # ja kus paistab meri
def below(mine):
    decks=[]
    for i in mine:
        w=ways.get(i)
        if w and w['tags'].get('bridge')=='yes':
            g=line(w);k=g.length;wide=float(w['tags'].get('lanes','2'))*1.625+7
            decks.append(LineString([g.interpolate(d) for d in (min(2,k/9),*[k*j/12 for j in range(1,12)],k-min(2,k/9))]).buffer(wide,cap_style=2))
    return unary_union(decks)
def cut(w,deck):
    g=line(w).difference(deck);out=[]
    for j,q in enumerate(q for q in getattr(g,'geoms',[g]) if q.length>2):out.append(dict(w,id=w['id']+j*10**11,geometry=[dict(lat=round(b/111400+59.433,7),lon=round(a/56750+24.72,7)) for a,b in q.coords]))
    return out
shop=lambda t:'shop' in t or t.get('amenity') in PLACE or 'office' in t or 'advertising' in t
for n in want:
    R=[routes[i] for i in REL[n]];mine={m['ref'] for r in R for m in r['members'] if m['type']=='way' and not m['role'].startswith('platform')};axis=[line(ways[i]).simplify(1) for i in mine if i in ways]
    if n=='2':
        # Peterburi tee ja Järvevana tee viaduktide pealesõidud Ülemistel: tee ei ole seal maapinnal ja mäng joonistab need koos sillaga (kaart.py).
        for i in(118873815,194583514,194583516,316067405,39978157,85704806):ways[i]['tags']['bridge']='yes'
    near={d:prep(unary_union([a.buffer(d) for a in axis])) for d in(30,80,100,120,160,200,420,900)}
    save=lambda k,e:(json.dump(dict(elements=e),open(os.path.join(ROOT,'andmed','osm%s%s.json'%(n,k)),'w',encoding='utf8'),ensure_ascii=False),print(n,k,len(e)))
    save('a',R+[ways[i] for i in mine if i in ways]+[nodes[m['ref']] for r in R for m in r['members'] if m['type']=='node' and m['ref'] in nodes])
    B=[];C=[];deck=below(mine) if n in UNDER else None;own={(p['lon'],p['lat']) for i in mine if i in ways for p in ways[i]['geometry']}
    for w in ways.values():
        t=w['tags']
        if not t:continue
        d=900 if n in('63','73','40','34','42','T2','T1','T5','T6','44') and t.get('natural')=='coastline' else 420 if 'building' in t or n in UNDER and t.get('natural')=='coastline' else 200 if 'highway' in t or t.get('amenity')=='parking' else(160 if n=='10' else 80) if 'railway' in t else 80 if n=='10' and t.get('barrier') in('fence','hedge','wall') or n[0]=='T' and t.get('public_transport')=='platform' else (420 if n in('16','63','73','40','34','42','T2','T1','T5','T6','44') else 160) if t.get('natural')=='water' else 0
        if not d and not shop(t):continue
        g=line(w)
        if d and near[d].intersects(g):
            if deck is not None and w['id'] not in mine and ('highway' in t or 'railway' in t) and not(n in('T2','T1','T5','T6') and t.get('bridge')=='yes') and deck.intersects(g):B+=cut(w,deck)
            else:B.append(w)
        if shop(t) and near[100].intersects(g):c=g.centroid;C.append(dict(type='way',id=w['id'],tags=t,center=dict(lon=c.x/56750+24.72,lat=c.y/111400+59.433)))
    for e in nodes.values():
        t=e['tags'];p=Point(xy(e))
        if t.get('natural')=='tree' and near[120].contains(p) or (t.get('highway') in('traffic_signals','crossing')) and near[30].contains(p) and not(deck is not None and deck.contains(p) and (e['lon'],e['lat']) not in own) or n[0]=='T' and ('railway' in t or t.get('public_transport')) and near[30].contains(p):B.append(e)
        if shop(t) and near[100].contains(p):C.append(e)
    if n=='42':
        # Laagna tee sildade ülekäigud ei ole meie sõiduteel.
        up={(p['lon'],p['lat']) for i,w in ways.items() if i not in mine and w['tags'].get('bridge') for p in w['geometry']}-own
        B=[e for e in B if not(e['type']=='node' and (e['lon'],e['lat']) in up)]
    save('b',B);save('c',C);D=[]
    for r in multi.values():
        m=[dict(q,geometry=ways[q['ref']]['geometry']) for q in r['members'] if q['type']=='way' and q['ref'] in ways]
        if m and any(near[420].intersects(LineString([xy(p) for p in q['geometry']])) for q in m):D.append(dict(r,members=m))
    save('d',D)
