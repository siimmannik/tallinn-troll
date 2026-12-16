import json,urllib.request,gzip
B='https://tiles.arcgis.com/tiles/ZYGCYltwz5ExeoGm/arcgis/rest/services/hooned_lod%d_tallinn_slpk/SceneServer'
def get(u):
    r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-research','Accept-Encoding':'gzip'}),timeout=60);b=r.read()
    return gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b
for l in(2,3):
    s=json.loads(get(B%l+'/layers/0?f=json'))
    print(l,{k:s.get(k) for k in('id','name','version','layerType','spatialReference','heightModelInfo','nodePages','attributeStorageInfo') if k!='attributeStorageInfo'})
    print(json.dumps(s.get('geometryDefinitions'))[:1500]);print(json.dumps(s.get('textureSetDefinitions'))[:600]);print(json.dumps(s.get('materialDefinitions'))[:500]);print(s['store'].get('extent'),s['store'].get('rootNode'),s['store'].get('normalReferenceFrame'))
    print([f['name'] for f in s.get('fields',[])])
    p=json.loads(get(B%l+'/layers/0/nodepages/0?f=json'));print(len(p['nodes']),json.dumps(p['nodes'][0])[:500],json.dumps(p['nodes'][-1])[:700])
