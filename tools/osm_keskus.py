# Südalinna tänavad, haljasalad, parklad ja majad ühte faili: python tools/osm_keskus.py estonia-latest.osm.pbf andmed/osm_keskus.json (paar minutit)
import osmium,json,sys
X0,Y0,X1,Y1=24.7185,59.4135,24.7985,59.4520;o=[]
for w in osmium.FileProcessor(sys.argv[1]).with_locations():
    if w.type_str()!='w':continue
    t=dict(w.tags)
    if not any(k in t for k in('highway','building','amenity','railway','natural','leisure','landuse','barrier')):continue
    try:g=[dict(lat=n.location.lat,lon=n.location.lon) for n in w.nodes if n.location.valid()]
    except Exception:continue
    if any(X0<p['lon']<X1 and Y0<p['lat']<Y1 for p in g):o.append(dict(type='way',id=w.id,tags=t,geometry=g))
json.dump(dict(elements=o),open(sys.argv[2],'w',encoding='utf8'));print(len(o))
