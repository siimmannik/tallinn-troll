# Aiad ja hekid liinile 10: python tools/aiad.py 10 (pärast maapind.py). public/linn10.json "aiad": [liik, kõrgus, x, y, x, y, ...]
# Liigid: l lippaed, p plankaed, v võrkaed, m müürjalaga metallaed, h hekk. Kaardil (OpenStreetMap) on Nõmme aedu ainult üksikuid: need tulevad
# sealt täpselt. Kus Nõmme ja Pääsküla tänava ääres on elamu, aga aeda pole kaardistatud, saab krunt aia kõnnitee taha; liik oleneb majast.
import json,os,sys,random,numpy as np
from shapely.geometry import LineString,Polygon,Point
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely.prepared import prep
NO=sys.argv[1];ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=os.path.join(ROOT,'public','linn%s.json'%NO)
C=json.load(open(F,encoding='utf8'));K=json.load(open(os.path.join(ROOT,'public','kaart%s.json'%NO),encoding='utf8'));xy=lambda p:((p['lon']-24.72)*56750,(p['lat']-59.433)*111400)
E=json.load(open(os.path.join(ROOT,'andmed','osm%sb.json'%NO),encoding='utf8'))['elements'];flat=lambda q:np.array(q).reshape(-1,2)
poly=lambda p:Polygon(flat(p[0]),[flat(h) for h in p[1:] if len(h)>5]).buffer(0)
road=unary_union([poly(p) for c in C['cells'] for p in c['asphalt']]);walk=unary_union([poly(p) for c in C['cells'] for p in c['walk']]);hard=road.union(walk);homes=[(Polygon(flat(h['p'])).buffer(0),h.get('k')) for h in C['houses']]
solid=unary_union([h for h,_ in homes]+[Polygon(flat(h[:-1])).buffer(0) for h in C['distant']]);axes=unary_union([LineString(list(zip(p['x'][::5],p['y'][::5]))) for p in K['paths'].values()]);near=prep(axes.buffer(75));firm=prep(hard);path=prep(walk);keep=prep(hard.buffer(.25).union(solid.buffer(.2)))
rails=unary_union([LineString(flat(l)) for k,l in C['rails'] if k=='rail']).buffer(7);out=[];mapped=[]
wide=hard.buffer(.25);bricks=solid.buffer(.2)
def cut(line,kind,high):
    # Teede ja majade kohal katkeb.
    g=line.difference(wide).difference(bricks).difference(rails).simplify(.12)
    for l in getattr(g,'geoms',[g]):
        if l.geom_type=='LineString' and l.length>2.5:out.append([kind,high,*[round(float(v),1) for q in l.coords for v in q]]);mapped.append(l)
for e in E:
    t=e.get('tags',{})
    if e['type']!='way' or t.get('barrier') not in('fence','hedge','wall'):continue
    l=LineString([xy(p) for p in e['geometry']])
    if not near.intersects(l) or t.get('fence_type')=='knee_rail':continue
    kind='h' if t['barrier']=='hedge' else 'm' if t['barrier']=='wall' or t.get('fence_type') in('railing','brick') else 'p' if t.get('fence_type')=='wood' else 'v'
    try:high=float(t.get('height','').split(' ')[0])
    except ValueError:high={'h':1.5,'m':1.4,'p':1.6,'v':1.5}[kind]
    cut(l,kind,min(2.2,high))
there=prep(unary_union(mapped).buffer(9));n0=len(out)
# Elamud (ka „yes“): väike hoone, mitte kauplus ega kortermaja.
small=[(h,Point(h.centroid)) for h,k in homes if 45<h.area<420 and k in('yes','house','detached','semidetached_house','residential','terrace')];T=STRtree([h for h,_ in small])
tracks=prep(rails)
for key,p in K['paths'].items():
    X=np.array(p['x']);Y=np.array(p['y']);H=np.array(p['half']);a=np.arctan2(np.gradient(Y),np.gradient(X));run=[];kind=None;who=None
    for s in range(6,len(X)-6,2):
        u=(np.sin(a[s]),-np.cos(a[s]));spot=None
        if Y[s]<-4960 and Y[s]>-8700:
            # Serv, kus kõnnitee (või tänav) lõpeb.
            d=H[s]+.6
            while d<H[s]+13 and firm.contains(Point(X[s]+u[0]*d,Y[s]+u[1]*d)):d+=.3
            q=Point(X[s]+u[0]*(d+.7),Y[s]+u[1]*(d+.7))
            if d-H[s]<12.5:
                # Haljasriba järel võib alles tulla kõnnitee: aed on selle taga.
                for e in np.arange(d+.9,d+9,.6):
                    z=Point(X[s]+u[0]*e,Y[s]+u[1]*e)
                    if path.contains(z):
                        while firm.contains(Point(X[s]+u[0]*e,Y[s]+u[1]*e)) and e<d+16:e+=.3
                        q=Point(X[s]+u[0]*(e+.7),Y[s]+u[1]*(e+.7));break
                back=Point(q.x+u[0]*14,q.y+u[1]*14);i=T.nearest(back);i=int(i) if np.ndim(i)==0 else int(i[0]);h,c=small[i]
                if h.distance(back)<17 and not keep.contains(q) and not there.contains(q) and not tracks.contains(q):spot=(q.x,q.y,i)
        if spot and run and np.hypot(spot[0]-run[-1][0],spot[1]-run[-1][1])<3.4 and spot[2]==who:run.append(spot[:2]);continue
        if len(run)>2:
            g=random.Random(int(small[who][1].x*7+small[who][1].y*13));k=g.choices('lphvm',[32,17,27,13,11])[0];cut(LineString(run),k,{'l':1.15,'p':1.65,'h':1.5,'v':1.45,'m':1.35}[k]+g.uniform(-.1,.25))
        # Naaberkrundi aed algab samast postist, värav jääb vahele ainult uue maja juures.
        run=[spot[:2]] if spot else [];who=spot[2] if spot else None
    if len(run)>2:cut(LineString(run),'l',1.2)
C['aiad']=out;json.dump(C,open(F,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print('aedu',n0,'kaardilt,',len(out)-n0,'lisaks, km',round(sum(l.length for l in mapped)/1e3,1),{k:sum(o[0]==k for o in out) for k in 'lpvmh'})
