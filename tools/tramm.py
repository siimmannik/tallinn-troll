# Kerge tramm liikluse jaoks samast mudelist, millega mängija sõidab (public/troll/urbos.glb, tools/tramm_glb.py): kere, klaasid, tuled ja
# katus on samad, sisustuse asemel on lihtsad istmed, käsipuud ja mõned reisijad. python tools/tramm.py → public/street/tramm.glb
import json,struct,os,random
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));LIFT=.385 # rails.js tõstab osa selle võrra
d=open(os.path.join(ROOT,'public','troll','urbos.glb'),'rb').read();n=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+n]);blob=d[28+n:]
CT={5126:'<f4',5123:'<u2',5125:'<u4',5120:'i1',5121:'u1'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def read(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t=np.dtype(CT[a['componentType']]);k=NC[a['type']];w=v.get('byteStride') or t.itemsize*k;o=v.get('byteOffset',0)+a.get('byteOffset',0)
    r=np.lib.stride_tricks.as_strided(np.frombuffer(blob,np.uint8,offset=o)[:],(a['count'],t.itemsize*k),(w,1)).copy().view(t);return r.astype(float)/{5120:127,5123:65535}.get(a['componentType'],1) if a.get('normalized') else r
OUT=[{},{},{}]
def add(k,kind,P,N,C,I,U=None):OUT[k].setdefault(kind,[]).append((P,N,C,I,U if U is not None else np.zeros((len(P),2))))
def take(k,node,move=(0,0,0)):
    move=np.add(move,node.get('translation',(0,0,0)))
    for p in g['meshes'][node['mesh']]['primitives']:
        a=p['attributes'];m=g['materials'][p['material']];name=m['name'];P=read(a['POSITION'])+move;I=read(p['indices']).reshape(-1,3).astype(int);T=P[I];leaf=node['name'].startswith('Leht')
        C=read(a['COLOR_0'])[:,:3] if 'COLOR_0' in a else np.tile(m['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1,1])[:3],(len(P),1));U=read(a['TEXCOORD_0']) if 'TEXCOORD_0' in a else None
        kind={'Valge_kere':'kere','Must_laik':'kere','Suunatuli':'kere','Klaas_toonitud_v4':'klaas','Klaas_esi_v4':'klaas','Esituli':'esituli','Tagatuli':'tagatuli','Sihtsilt':'silt','Sihtsilt_nr':'silt','Sisu':'kere','Metall':'kere'}.get(name)
        if not kind:continue
        # Sisustusest jääb see, mis paistab väljast: katuse seadmed, vooluvõtja, alusraam ja rattad.
        if name=='Sisu' and not leaf:I=I[(T[:,:,1]>2.6).all(1)|(T[:,:,1]<.42).all(1)]
        if name=='Metall':I=I[(T[:,:,1]<.70).all(1)&(np.abs(T[:,:,2])>.5).all(1)];C=np.full_like(C,.22)
        if name=='Tagatuli' and k==0:kind='kere';C=np.tile([.6,.01,.01],(len(P),1))
        # Tagumisel sildil on ainult number: joonise vasak serv.
        if name=='Sihtsilt_nr':U=U*[.16,1]
        if len(I):add(k,kind,P,read(a['NORMAL'])[:,:3],C,I,U)
    for c in node.get('children',[]):take(k,g['nodes'][c],move)
for i in g['scenes'][0]['nodes']:take(int(g['nodes'][i]['name'][-1]),g['nodes'][i])
# ---- Lihtne sisemus.
def box(k,a,b,col,kind='sisu'):
    P=[];N=[];I=[]
    for ax in range(3):
        for s in(0,1):
            q=[(ax+1)%3,(ax+2)%3];v=[]
            for u,w in((0,0),(1,0),(1,1),(0,1)):
                p=[0,0,0];p[ax]=(a,b)[s][ax];p[q[0]]=(a,b)[u][q[0]];p[q[1]]=(a,b)[w][q[1]];v.append(p)
            e=len(P);P+=v;nn=[0,0,0];nn[ax]=2*s-1;N+=[nn]*4;I+=[[e,e+1,e+2],[e,e+2,e+3]] if s else [[e,e+2,e+1],[e,e+3,e+2]]
    add(k,kind,np.array(P,float),np.array(N,float),np.tile(col,(len(P),1)),np.array(I))
def ball(k,c,r,col,rows=4,seg=7):
    P=[];I=[]
    for i in range(rows+1):
        for j in range(seg):t=np.pi*i/rows;f=2*np.pi*j/seg;P.append([np.sin(t)*np.cos(f),np.cos(t),np.sin(t)*np.sin(f)])
    for i in range(rows):
        for j in range(seg):a=i*seg+j;b=i*seg+(j+1)%seg;I+=[[a,b,a+seg],[b,b+seg,a+seg]]
    P=np.array(P);add(k,'sisu',P*r+c,P,np.tile(col,(len(P),1)),np.array(I))
J=[0,11.3,21.3,30.7];R=random.Random(4);FLOOR=.40
SEATS=[[3.4,.845,1],[7,-.845,0],[7.7,.845,0],[9.15,-.845,0],[4.85,-.845,0],[9.85,-.845,1],[4.85,.425,0],[8.4,.845,1],[3.4,-.425,1],[12.2,.845,1],[14.35,-.845,1],[17.6,.845,0],[13.65,-.845,0],[18.65,-.845,1],[18.3,.845,1],[12.2,-.425,1],[20.1,-.425,0],[19.75,.845,0],[25,.845,1],[22.2,-.845,1],[27.45,.845,1],[23.65,-.845,0],[24.3,.845,0],[25.8,-.845,0],[24.35,-.425,1],[28.9,.425,0]]
part=lambda s:0 if s<J[1] else 1 if s<J[2] else 2
def person(k,x,y,z,way,sit):
    coat=R.choice([(.05,.06,.09),(.22,.05,.05),(.10,.13,.10),(.30,.25,.18),(.07,.12,.22),(.35,.33,.30)]);skin=(.62,.42,.33);hair=R.choice([(.05,.035,.025),(.20,.12,.06),(.35,.26,.15),(.25,.25,.25)]);h=.02*R.randint(-2,3)
    box(k,(x-.11,y,z-.20),(x+.11,y+.56+h,z+.20),coat);ball(k,(x-.02*way,y+.72+h,z),(.10,.13,.085),skin);ball(k,(x+.025*way,y+.76+h,z),(.105,.115,.095),hair)
    if sit:box(k,(min(x,x-.42*way),y,z-.17),(max(x,x-.42*way),y+.15,z+.17),(.05,.06,.09))
    else:box(k,(x-.09,FLOOR,z-.15),(x+.09,y,z+.15),(.05,.06,.09))
for i,(s,z,rear) in enumerate(SEATS):
    k=part(s);x=s-J[k];w=-1 if rear else 1;y=.86;box(k,(x-.22,y-.08,z-.21),(x+.22,y,z+.21),(.30,.24,.34));b=x+.22*w;box(k,(b-.035,y-.05,z-.21),(b+.035,y+.70,z+.21),(.42,.40,.43));box(k,(x-.10,FLOOR,z-.12),(x+.10,y-.08,z+.12),(.32,.33,.34))
    if i%5 in(0,2,3):person(k,x+.08*w,y,z,w,True)
for s,z in((8.0,.1),(13.4,-.2),(18.6,.15),(24.6,.0),(22.0,-.2)):person(part(s),s-J[part(s)],FLOOR+.82,z,R.choice((-1,1)),False)
for k,(a,b) in enumerate(((2.9,11.3),(0,10),(0,8.5))):
    # Põrand, lagi valgusribaga ja kollased käsipuud.
    box(k,(a,.36,-1.08),(b,FLOOR,1.08),(.13,.13,.14));box(k,(a,2.56,-1.05),(b,2.58,1.05),(.62,.62,.60));box(k,(a,2.53,-.62),(b,2.555,-.5),(1,.97,.9));box(k,(a,2.53,.5),(b,2.555,.62),(1,.97,.9))
    for x in np.arange(a+.9,b-.5,1.75):
        for z in(-.62,.62):box(k,(x-.017,FLOOR,z-.017),(x+.017,2.55,z+.017),(.85,.52,.06))
# Kabiin: pult, vahesein ja juht.
box(0,(.55,.40,-1.0),(1.15,1.28,1.0),(.03,.032,.036));box(0,(2.86,.40,-1.08),(2.92,2.55,1.08),(.05,.05,.052));box(0,(1.75,.85,-.24),(1.85,1.65,.24),(.05,.05,.06));person(0,1.62,.86,0,1,True)
out=b'';views=[];acc=[];meshes=[];nodes=[];mats=['kere','sisu','klaas','esituli','tagatuli','silt']
def put(a,typ,comp,target,norm=False,box_=False):
    global out
    out+=b'\0'*(-len(out)%4);views.append(dict(buffer=0,byteOffset=len(out),byteLength=a.nbytes,target=target,**({'byteStride':4} if comp in(5120,5121) and target==34962 else {})));out+=a.tobytes()
    e=dict(bufferView=len(views)-1,componentType=comp,count=len(a),type=typ,**({'normalized':True} if norm else {}))
    if box_:e.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    acc.append(e);return len(acc)-1
for k in range(3):
    prims=[];tri=0
    for kind in mats:
        l=OUT[k].get(kind)
        if not l:continue
        o=0;P=[];N=[];C=[];U=[];I=[]
        for p,nn,c,i,u in l:P.append(p);N.append(nn);C.append(c);U.append(u);I.append(i+o);o+=len(p)
        P,N,C,U,I=map(np.concatenate,(P,N,C,U,I));P=P-[0,LIFT,0]
        Q=np.concatenate([np.round(P*2000),np.round(N*127),np.round(np.clip(C,0,1)*255),np.round(U*4096)],1)[I.ravel()];Q,inv=np.unique(Q,axis=0,return_inverse=True);I=inv.reshape(-1,3);I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
        # Kolmnurkade järjekorras, et pakkimine leiaks naabrid.
        used,first=np.unique(I.ravel(),return_index=True);rank=np.empty(len(Q),int);order=used[np.argsort(first)];rank[order]=np.arange(len(order));Q=Q[order];I=rank[I];m=len(Q)
        one=np.ones((m,1));a={'POSITION':put((Q[:,:3]/2000).astype('<f4'),'VEC3',5126,34962,box_=True),'NORMAL':put(np.concatenate([Q[:,3:6],0*one],1).astype('i1'),'VEC3',5120,34962,True)}
        if kind in('kere','sisu'):a['COLOR_0']=put(np.concatenate([Q[:,6:9],255*one],1).astype('u1'),'VEC4',5121,34962,True)
        if kind=='silt':a['TEXCOORD_0']=put((Q[:,9:11]/4096).astype('<f4'),'VEC2',5126,34962)
        prims.append(dict(attributes=a,indices=put(I.ravel().astype('<u2' if m<65536 else '<u4'),'SCALAR',5123 if m<65536 else 5125,34963),material=mats.index(kind)));tri+=len(I)
    meshes.append(dict(primitives=prims));nodes.append(dict(name='Osa_%d'%k,mesh=k));print(k,'kolmnurki',tri)
flat=lambda c,r=.4,**e:dict(pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=r,baseColorFactor=[*c,1]),doubleSided=True,**e)
M=[flat((1,1,1),.25),flat((1,1,1),.6),flat((.009,.011,.013),.05),flat((1,.96,.85),.2,emissiveFactor=[1,.96,.85]),flat((.5,.004,.004),.3,emissiveFactor=[.8,0,0]),flat((1,1,1),.5)]
out+=b'\0'*(-len(out)%4);js=dict(asset=dict(version='2.0'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[0,1,2])],nodes=nodes,meshes=meshes,materials=[dict(name='tramm_'+n,**m) for n,m in zip(mats,M)],accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(out))])
t=json.dumps(js,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
open(os.path.join(ROOT,'public','street','tramm.glb'),'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(out))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(out),b'BIN\0')+out)
print('baite',28+len(t)+len(out))
