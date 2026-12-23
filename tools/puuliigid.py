# Lisab puudele liigi OpenStreetMapi järgi: python tools/puuliigid.py (pärast maapind.py)
# public/linn.json "liigid": üks täht puu kohta: l pärn, b kask, m vaher või kastan, p mänd, k kuusk.
import json,os,random,sys
NO=sys.argv[1] if len(sys.argv)>1 else '81';LAST='' if NO=='81' else NO # python tools/puuliigid.py 84
from scipy.spatial import cKDTree
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=os.path.join(ROOT,'public','linn%s.json'%LAST);C=json.load(open(F,encoding='utf8'));rng=random.Random(81)
at=[];kind=[]
for f in(('osm.json','osm2.json','osm85b.json','osm_kesk.json') if NO=='81' else ('osm%sb.json'%NO,)):
    for e in json.load(open(os.path.join(ROOT,'andmed',f),encoding='utf8'))['elements']:
        t=e.get('tags',{})
        if t.get('natural')!='tree':continue
        g=t.get('genus') or t.get('species','').split(' ')[0];k={'Betula':'b','Aesculus':'m','Acer':'m','Pinus':'p','Picea':'k'}.get(g) or ('p' if t.get('leaf_type')=='needleleaved' else 'l' if t.get('leaf_type') else '')
        at.append(((e['lon']-24.72)*56750,(e['lat']-59.433)*111400));kind.append(k)
tree=cKDTree(at);out='';dark={tuple(p) for p in json.load(open(os.path.join(ROOT,'andmed','osm_okas10.json')))} if NO=='10' else set()
for i,p in enumerate(C['trees']):
    d,j=tree.query(p,k=6);k=kind[j[0]] if i<C['omad'] and d[0]<1 else ''
    if not k:
        # Kaardistamata puu on enamasti samast liigist mis naabrid.
        near=[kind[b] for a,b in zip(d,j) if a<60 and kind[b]];k=rng.choice(near) if near and rng.random()<.7 else 'l'
    # Kloostrimetsa ja Laiaküla metsas kasvab enamasti mänd, seas kuuske ja kaske.
    # Tumeda võraga kaardistamata puu on Nõmmel mänd (tools/maapind.py); Nõmme metsaalal on neid muidugi ka lehtpuude seas.
    if NO=='10' and i>=C['omad'] and p[1]<-4000:k='p' if tuple(p) in dark and rng.random()<.92 or rng.random()<.35 else 'l' if k=='p' else k
    if NO=='34' and i>=C['omad'] and 6700<p[0]<11200:k=rng.choice('pppppkkbbl')
    elif k=='l' and rng.random()<.34:k='m' if rng.random()<.55 else 'b'
    if k=='p' and rng.random()<(.1 if NO=='10' else .3):k='k'
    out+=k
C['liigid']=out;json.dump(C,open(F,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'));print({k:out.count(k) for k in 'lbmpk'})
