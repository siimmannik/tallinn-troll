# Trammi mudel mängu jaoks väiksemaks. Projekti enda CAF Urbos (tramm3d/urbos_v5.glb) on 224 tuhat
# kolmnurka ja 68 materjali; siin saavad istmed ja nupud vähem tahke, ühevärvilised materjalid
# lähevad tippude värvidena kokku ja kleebised ning puldi pildid kahele lehele.
#  1) blender --background --python tools/tramm_glb.py -- urbos_v5.glb vahe.glb
#  2) python tools/tramm_glb.py urbos_v5.glb vahe.glb public/troll/urbos.glb
import sys,re
try:import bpy
except ImportError:bpy=None
if bpy:
    src,out=sys.argv[sys.argv.index('--')+1:][:2]
    LESS={'Iste_kest_hobehall':.26,'Oranz':.22,'Iste_kangas_v4':.45,'Iste_poodium_valge':.5,'Pult5_kumm':.55,'Pult5_kroom':.5,'Pult5_serv':.6,'Ratas_teras':.7}
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
    for o in [o for o in bpy.context.scene.objects if o.type=='MESH' and o.name.startswith('Sektsioon')]:
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        name=o.name;kids=[(k,k.matrix_world.copy()) for k in o.children]
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.separate(type='MATERIAL');bpy.ops.object.mode_set(mode='OBJECT')
        for p in [p for p in bpy.context.selected_objects if p.type=='MESH']:
            m=p.data.materials[0].name if p.data.materials else '';p.name=name+'|'+m
            if m in LESS:
                bpy.context.view_layer.objects.active=p
                w=p.modifiers.new('w','WELD');w.merge_threshold=.0004
                d=p.modifiers.new('d','DECIMATE');d.ratio=LESS[m]
                bpy.ops.object.modifier_apply(modifier='w');bpy.ops.object.modifier_apply(modifier='d')
                bpy.ops.object.select_all(action='DESELECT');p.select_set(True);bpy.ops.object.shade_smooth_by_angle(angle=.65)
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_apply=True,export_yup=True)
    sys.exit()
import io,json,struct,numpy as np
from PIL import Image
src,mid,out=sys.argv[1:4]
CT={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def read(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[28+n:]
def acc(g,i):
    j,b=g;a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];return np.frombuffer(b,CT[a['componentType']],a['count']*NC[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,NC[a['type']])
A=read(src);MAT={m['name']:m for m in A[0]['materials']}
def image(m,k='baseColorTexture'):
    t=A[0]['textures'][m['pbrMetallicRoughness'][k]['index']];v=A[0]['bufferViews'][A[0]['images'][t['source']]['bufferView']];return Image.open(io.BytesIO(A[1][v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')
LIVE={'Ekr_kabiin','Ekr_kaamera','Ekr_plaan','Ekr_spido','Ekr_lagi','Sihtsilt','Sihtsilt_nr'};OWN={'Tagatuli','Suunatuli','Esituli','Valgusriba_v4','Porand_v4','Iste_kangas_v4'}
CAB=['Pult5_parem','Pult5_nupud','Pult5_riba','Pult5_hoob','Pult5_leht','Pult5_raadio'];SIGNS=['Liinikaart','Validaator_esi','Stopp_silt','Kleebis_info','Kleebis_ratastool','Kleebis_keeld','Kleebis_vanker','Pikto_riba','Nr503','Nr503_punane','Tootjasilt','Plakat']
OUTER={'Kere_valge_v4','Kere_punane_v4','Kere_tumehall'};DARK={'Must_laige'};METAL={'Teras_harjatud','Kroom','Pult5_kroom','Pult5_peegel','Ratas_teras'};GLASS={'Klaas_toonitud_v4','Klaas_esi_v4','Klaas'}
def group(n):
    if n in LIVE or n in OWN:return n
    if n in CAB:return 'Pult_leht'
    if n in SIGNS:return 'Sildid'
    if n in OUTER:return 'Valge_kere'
    if n in DARK:return 'Must_laik'
    if n in METAL:return 'Metall'
    if n in GLASS:return n
    return 'Pult_matt' if n.startswith('Pult') else 'Sisu'
def mean(n):
    m=MAT[n];p=m['pbrMetallicRoughness']
    if 'baseColorTexture' in p:
        a=np.asarray(image(m),float)/255;return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4).reshape(-1,3).mean(0)
    return np.array(p.get('baseColorFactor',[1,1,1,1])[:3])
# Kaks lehte: pildid reas, igaüks oma kohal.
def sheet(names,W,cap):
    ims=[(n,image(MAT[n])) for n in names];ims=[(n,i if max(i.size)<=cap else i.resize([max(1,round(q*cap/max(i.size))) for q in i.size],Image.LANCZOS)) for n,i in ims];ims.sort(key=lambda q:-q[1].size[1])
    x=y=h=0;at={}
    for n,i in ims:
        if x+i.size[0]+8>W:x=0;y+=h+8;h=0
        at[n]=(x+4,y+4,*i.size);x+=i.size[0]+8;h=max(h,i.size[1])
    H=y+h+8;H=2**int(np.ceil(np.log2(H)));s=Image.new('RGB',(W,H),(20,20,20))
    for n,i in ims:
        X,Y,w,hh=at[n];s.paste(i.resize((w+8,hh+8)),(X-4,Y-4));s.paste(i,(X,Y))
    return s,{n:(X/W,Y/H,w/W,hh/H) for n,(X,Y,w,hh) in at.items()}
cab,cabAt=sheet(CAB,1024,900);signs,signAt=sheet(SIGNS,1024,512);PLACE={**cabAt,**signAt};print('lehed',cab.size,signs.size)
M=read(mid);nodes=M[0]['nodes'];parts={}
def world(i,up=None):
    n=nodes[i];t=np.array(n.get('translation',[0,0,0]),float)
    if 'rotation' in n or 'scale' in n:
        q=n.get('rotation',[0,0,0,1]);assert abs(q[3])>.999 and np.allclose(n.get('scale',[1,1,1]),1,atol=1e-3),n['name']
    return t+(up if up is not None else 0)
def walk(i,up):
    n=nodes[i];t=world(i,up);name=n.get('name','')
    leaf=re.match(r'Leht_\d_[LR]',name);sec=re.match(r'Sektsioon_\d',name)
    if 'mesh' in n:
        key=leaf.group(0) if leaf else sec.group(0)
        for p in M[0]['meshes'][n['mesh']]['primitives']:
            m=re.sub(r'\.\d+$','',M[0]['materials'][p['material']]['name'])
            if m.endswith('_kohataide'):continue # "Nimi" ja "tramm" olid ajutised sildid, puhas paneel on õigem
            at=p['attributes'];P=acc(M,at['POSITION'])+(0 if leaf else t);N=acc(M,at['NORMAL']);U=acc(M,at['TEXCOORD_0']) if 'TEXCOORD_0' in at else None;I=acc(M,p['indices']).ravel().astype(np.int64)
            parts.setdefault(key,{}).setdefault(group(m),[]).append((m,P,N,U,I))
        if leaf:leaves[key]=t
    for c in n.get('children',[]):walk(c,t)
leaves={}
for i in M[0]['scenes'][0]['nodes']:walk(i,np.zeros(3))
LIFT=.4 # mudeli põrand on nullis, mängus on nullis rööpa pealispind
buf=bytearray();views=[];accs=[];mats=[];index={};meshes=[];N2=[];texs=[];imgs=[]
def view(b,target=None):
    while len(buf)%4:buf.append(0)
    views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(b),**({'target':target} if target else {})});buf.extend(b);return len(views)-1
def texture(im,q=82):
    f=io.BytesIO();im.save(f,'WEBP',quality=q,method=6);imgs.append({'bufferView':view(f.getvalue()),'mimeType':'image/webp'});texs.append({'sampler':0,'extensions':{'EXT_texture_webp':{'source':len(imgs)-1}}});return {'index':len(texs)-1}
def material(g):
    if g in index:return index[g]
    p={'metallicFactor':0,'roughnessFactor':.5};m={'name':g,'pbrMetallicRoughness':p,'doubleSided':True}
    if g in('Valge_kere','Must_laik'):p['roughnessFactor']=.25
    elif g=='Metall':p.update(metallicFactor=1,roughnessFactor=.3)
    elif g=='Pult_matt':p['roughnessFactor']=.6
    elif g=='Sisu':p['roughnessFactor']=.45
    elif g=='Pult_leht':p.update(baseColorTexture=texture(cab,84),roughnessFactor=.5);m.update(emissiveTexture=p['baseColorTexture'],emissiveFactor=[.12]*3)
    elif g=='Sildid':p.update(baseColorTexture=texture(signs))
    else:
        o=MAT[g];q=o['pbrMetallicRoughness'];p.update(metallicFactor=q.get('metallicFactor',1),roughnessFactor=q.get('roughnessFactor',1))
        if 'baseColorTexture' in q:p['baseColorTexture']=texture(image(o).resize((8,8)) if g in LIVE else image(o).resize((512,512),Image.LANCZOS) if max(image(o).size)>512 else image(o))
        else:p['baseColorFactor']=q.get('baseColorFactor',[1,1,1,1])
        if g in LIVE:m.update(emissiveTexture=p['baseColorTexture'],emissiveFactor=[1,1,1])
        elif 'emissiveFactor' in o:m['emissiveFactor']=o['emissiveFactor']
        if o.get('alphaMode')=='BLEND':m['alphaMode']='BLEND'
    index[g]=len(mats);mats.append(m);return index[g]
def accessor(a,ct,ty,target,norm=False):
    c={'bufferView':view(a.tobytes(),target),'componentType':ct,'count':len(a),'type':ty}
    if norm:c['normalized']=True
    if ct==5126 and ty=='VEC3':c.update(min=a.min(0).tolist(),max=a.max(0).tolist())
    accs.append(c);return len(accs)-1
def mesh(name,by):
    prims=[];tri=0
    for g,l in sorted(by.items()):
        P=[];N=[];U=[];C=[];I=[];n=0;tex=g in LIVE or g in('Pult_leht','Sildid','Porand_v4','Iste_kangas_v4');plain=not tex and g not in OWN and g not in GLASS
        for m,p,no,u,i in l:
            if m in PLACE:
                X,Y,w,h=PLACE[m];u=np.clip(u,0,1)*[w,h]+[X,Y]
            P.append(p);N.append(no);U.append(u if u is not None else np.zeros((len(p),2)));C.append(np.tile(mean(m) if plain else [1,1,1],(len(p),1)));I.append(i+n);n+=len(p)
        P=np.concatenate(P).astype(np.float32).copy();N=np.concatenate(N);U=np.concatenate(U).astype(np.float32);C=np.concatenate(C);I=np.concatenate(I);tri+=len(I)//3
        if not name.startswith('Leht'):P[:,1]+=LIFT
        a={'POSITION':accessor(P,5126,'VEC3',34962),'NORMAL':accessor(np.concatenate([np.round(np.clip(N,-1,1)*127),np.zeros((n,1))],1).astype(np.int8),5120,'VEC3',34962,True)}
        views[accs[-1]['bufferView']]['byteStride']=4
        if tex:a['TEXCOORD_0']=accessor(U,5126,'VEC2',34962)
        if plain:a['COLOR_0']=accessor(np.concatenate([np.round(np.clip(C,0,1)*65535),np.full((n,1),65535)],1).astype(np.uint16),5123,'VEC4',34962,True)
        prims.append({'attributes':a,'indices':accessor(I.astype(np.uint16) if n<65536 else I.astype(np.uint32),5123 if n<65536 else 5125,'SCALAR',34963),'material':material(g)})
    meshes.append({'name':name,'primitives':prims});print(name,'tris',tri,'osi',len(prims));return len(meshes)-1
top=[]
for k in range(3):
    s='Sektsioon_%d'%k;kids=[]
    for l,t in leaves.items():
        if int(l[5])in[(1,2),(3,),(4,5)][k]:N2.append({'name':l,'mesh':mesh(l,parts[l]),'translation':[float(t[0]),float(t[1]+LIFT),float(t[2])]});kids.append(len(N2)-1)
    N2.append({'name':s,'mesh':mesh(s,parts[s]),'children':kids});top.append(len(N2)-1)
js={'asset':{'version':'2.0'},'extensionsUsed':['EXT_texture_webp','KHR_mesh_quantization'],'extensionsRequired':['EXT_texture_webp','KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':top}],'nodes':N2,'meshes':meshes,'materials':mats,'textures':texs,'images':imgs,'samplers':[{'wrapS':10497,'wrapT':10497,'magFilter':9729,'minFilter':9987}],'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
while len(buf)%4:buf.append(0)
js['buffers'][0]['byteLength']=len(buf);t=json.dumps(js,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(t)+len(buf))+struct.pack('<I4s',len(t),b'JSON')+t+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf))
print('valmis',28+len(t)+len(buf),'materjale',len(mats))
