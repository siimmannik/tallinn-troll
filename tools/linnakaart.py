# Avalehe liinikaardi taust: meri, järved, pargid ja metsad ning suuremad tänavad.
# python tools/linnakaart.py estonia-latest.osm.pbf   (sama väljavõte mis tools/osm_lae.py)
# Tulemus public/linnakaart.json, täismeetrites samas teljestikus kui kaart*.json.
import osmium,json,os,sys
from shapely.geometry import LineString,Polygon,MultiPolygon,box,Point
from shapely.ops import unary_union,polygonize,linemerge
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));xy=lambda lon,lat:((lon-24.72)*56750,(lat-59.433)*111400)
AREA=box(*xy(24.33,59.25),*xy(25.13,59.585));ROAD={'motorway':0,'trunk':0,'primary':0,'secondary':1,'tertiary':2}
coast,roads,water,green,places=[],{0:[],1:[],2:[]},[],[],[]
def kind(t):
    if t.get('natural')=='water' and t.get('water') not in('basin','wastewater','pool'):return water,3e4
    if t.get('leisure')=='park' or t.get('landuse') in('forest','cemetery') or t.get('natural')=='wood':return green,4e4
for o in osmium.FileProcessor(sys.argv[1]).with_locations().with_areas():
    if o.is_node():
        if o.tags.get('place')=='suburb':
            p=xy(o.location.lon,o.location.lat)
            if AREA.contains(Point(p)):places.append([o.tags['name'],*map(round,p)])
    elif o.is_way():
        h=ROAD.get(o.tags.get('highway'));sea=o.tags.get('natural')=='coastline'
        if h is None and not sea:continue
        try:l=LineString([xy(n.lon,n.lat) for n in o.nodes])
        except Exception:continue
        if l.intersects(AREA):(coast if sea else roads[h]).append(l)
    elif o.is_area():
        k=kind(o.tags)
        if not k:continue
        try:g=unary_union([Polygon([xy(n.lon,n.lat) for n in r],[[xy(n.lon,n.lat) for n in i] for i in o.inner_rings(r)]).buffer(0) for r in o.outer_rings()])
        except Exception:continue
        if g.area>k[1] and g.intersects(AREA):k[0].append(g)
# Rannajoonest paremal on vesi: iga tüki juures vaadatakse, kummal pool ta on.
shore=[l.intersection(AREA) for l in coast];cells=list(polygonize(unary_union([AREA.boundary,*shore])))
def wet(c):
    v=0
    for l in coast:
        if l.distance(c)>1:continue
        a=list(l.coords)
        for p,q in zip(a,a[1:]):
            m=((p[0]+q[0])/2,(p[1]+q[1])/2);d=max(1e-6,((q[0]-p[0])**2+(q[1]-p[1])**2)**.5);n=((q[1]-p[1])/d,-(q[0]-p[0])/d)
            v+=d*(c.contains(Point(m[0]+n[0],m[1]+n[1]))-c.contains(Point(m[0]-n[0],m[1]-n[1])))
    return v>0
sea=[c for c in cells if wet(c)];print('meri',[round(c.area/1e6,1) for c in sea],'km2')
def rings(g,tol,least):
    g=unary_union(g).buffer(tol).buffer(-tol).intersection(AREA).simplify(tol);out=[]
    for p in getattr(g,'geoms',[g]):
        if p.geom_type=='Polygon' and p.area>least:out.append([[round(v) for q in r.coords[:-1] for v in q] for r in [p.exterior,*[i for i in p.interiors if Polygon(i).area>least]]])
    return out
def lines(l,tol):
    m=linemerge(unary_union(l)).intersection(AREA).simplify(tol);return [[round(v) for q in x.coords for v in q] for x in getattr(m,'geoms',[m]) if x.length>60]
W=rings(sea+water,12,4e4);d=dict(source='OpenStreetMap contributors, ODbL',water=W,green=rings([unary_union(green).difference(unary_union(sea+water))],22,1.5e5),roads=[lines(roads[k],9) for k in(0,1,2)],places=places)
f=os.path.join(ROOT,'public','linnakaart.json');json.dump(d,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print(os.path.getsize(f)//1024,'KB',{k:len(v) for k,v in d.items()},[p[0] for p in places])
