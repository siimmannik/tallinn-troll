# Kerge tramm liikluse jaoks: võtab trammimängu mudelist (../tallinn-tram) välimised osad, jätab
# sisustuse välja ja paneb värvid tippudesse. python tools/tramm.py → public/street/tramm.glb
import json,struct,os
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d=open(os.path.join(ROOT,'..','tallinn-tram','public','tram','urbos.glb'),'rb').read()
n=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+n]);blob=d[28+n:]
def read(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
    assert not v.get('byteStride') or v['byteStride']==np.dtype(t).itemsize*k
    r=np.frombuffer(blob,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0));return r.reshape(-1,k) if k>1 else r
KIND={'Kere_valge_v4':'kere','Kere_punane_v4':'kere','Must_laige':'kere','Kere_tumehall':'kere','Katus_hall':'kere','Ratas_teras':'kere','Sein_valge':'kere','Klaas_toonitud_v4':'klaas','Klaas_esi_v4':'klaas','Esituli':'esituli','Tagatuli':'tagatuli','Suunatuli':'kere','Sihtsilt':'silt'}
def parts(node,move=(0,0,0)):
    move=np.add(move,node.get('translation',(0,0,0)))
    if 'mesh' in node:
        for p in g['meshes'][node['mesh']]['primitives']:
            m=g['materials'][p['material']];k=KIND.get(m['name'])
            if not k and m['name'] not in('Teras_harjatud','Kroom','Kere_tumehall','Kapp_hall'):continue
            P=read(p['attributes']['POSITION'])+move;I=read(p['indices']).astype(np.uint32).reshape(-1,3)
            # Roostevabast osast ja voolupüüdja varrest (Kapp_hall) jääb ainult see, mis on katusel: voolupüüdja.
            if not k:I=I[(P[I][:,:,1]>2.82).all(1)];k='kere'
            if not len(I):continue
            c=m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])[:3]
            yield k,P,read(p['attributes']['NORMAL']),read(p['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in p['attributes'] else np.zeros((len(P),2)),np.tile(c,(len(P),1)),I
    for c in node.get('children',[]):yield from parts(g['nodes'][c],move)
out=b'';views=[];acc=[];meshes=[];nodes=[];mats=['kere','klaas','esituli','tagatuli','silt']
def put(a,typ,comp,target,box=False):
    global out
    out+=b'\0'*(-len(out)%4);views.append(dict(buffer=0,byteOffset=len(out),byteLength=a.nbytes,target=target));out+=a.tobytes()
    e=dict(bufferView=len(views)-1,componentType=comp,count=len(a),type=typ)
    if box:e.update(min=[float(v) for v in a.min(0)],max=[float(v) for v in a.max(0)])
    if comp==5121:e['normalized']=True
    acc.append(e);return len(acc)-1
for s in range(3):
    by={};node=next(x for x in g['nodes'] if x['name']=='Sektsioon_%d'%s)
    for k,*q in parts(node):by.setdefault(k,[]).append(q)
    prims=[]
    for k,l in by.items():
        o=np.cumsum([0]+[len(q[0]) for q in l]);P,N,U,C=[np.concatenate([q[j] for q in l]).astype('<f4') for j in range(4)];I=np.concatenate([q[4]+o[i] for i,q in enumerate(l)]).ravel()
        C=np.concatenate([C,np.ones((len(C),1))],1);C=np.round(np.clip(C,0,1)*255).astype('u1');print(s,k,len(P),len(I)//3)
        a=dict(POSITION=put(P,'VEC3',5126,34962,True),NORMAL=put(N,'VEC3',5126,34962),COLOR_0=put(C,'VEC4',5121,34962))
        if k=='silt':a['TEXCOORD_0']=put(U,'VEC2',5126,34962)
        prims.append(dict(attributes=a,indices=put(I.astype('<u4'),'SCALAR',5125,34963),material=mats.index(k)))
    meshes.append(dict(primitives=prims));nodes.append(dict(name='Osa_%d'%s,mesh=s))
M=dict(kere=dict(pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.34)),klaas=dict(pbrMetallicRoughness=dict(metallicFactor=.1,roughnessFactor=.08)),esituli=dict(emissiveFactor=[1,.95,.85]),tagatuli=dict(emissiveFactor=[.8,.03,.02]),silt=dict(emissiveFactor=[1,1,1]))
out+=b'\0'*(-len(out)%4)
j=json.dumps(dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0,1,2])],nodes=nodes,meshes=meshes,materials=[dict(name='tramm_'+k,doubleSided=True,**M[k]) for k in mats],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(out))]),separators=(',',':')).encode();j+=b' '*(-len(j)%4)
open(os.path.join(ROOT,'public','street','tramm.glb'),'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(out))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(out),b'BIN\0')+out);print(len(out)//1024,'KB')
