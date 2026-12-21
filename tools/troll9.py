# Škoda 9Tr (Tallinn 1966–2000) mängu jaoks. Mudel: "Skoda 9tr", autor Randonavt, CC Attribution 4.0,
# https://sketchfab.com/3d-models/skoda-9tr-91832c52b6214966a5c8385b4514d720 . See skript toob allalaaditud
# faili mängu teljestikku ja mõõtu, jagab liikuvad osad nii, nagu mäng neid ootab, ning teeb mudeli kergemaks.
# blender --background --python tools/troll9.py -- <skoda_9tr.glb> troll3d [--pildid]
# Teljed nagu failis troll14.py: X = pikkus (nina x=0), +Y = parem külg (uksed), Z üles teepinnast.
import bpy,sys,os,math
import numpy as np
from mathutils import Matrix,Vector
A=sys.argv[sys.argv.index('--')+1:];SRC=A[0];OUT=os.path.abspath(A[1]);TEX=os.path.join(OUT,'tekstuurid')
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC);sc=bpy.context.scene;VL=bpy.context.view_layer
# Mudeli ühik on pool sentimeetrit: laius 2,5 m ja pikkus 11 m tulevad siis õiged.
K=.005/.00456;M=Matrix(((0,-K,0,0),(K,0,0,0),(0,0,K,0),(0,0,0,1)))
tmp=bpy.data.objects.new('tmp',None);sc.collection.objects.link(tmp)
for o in [o for o in sc.objects if o.parent is None and o is not tmp]:o.parent=tmp
tmp.matrix_world=M;VL.update()
W=lambda o:[o.matrix_world@Vector(c) for c in o.bound_box]
body=[p for o in sc.objects if o.type=='MESH' and o.name.startswith('body_base') for p in W(o)];wheel=[p for o in sc.objects if o.type=='MESH' and 'wheel' in o.name for p in W(o)]
tmp.matrix_world=Matrix.Translation((-min(p.x for p in body),-(min(p.y for p in body)+max(p.y for p in body))/2,-min(p.z for p in wheel)))@M;VL.update()
at={o.name:o.matrix_world.translation.copy() for o in sc.objects if o.type=='EMPTY'}
# Iga võrk maailma teljestikku; meeles jääb, mille osa ta oli.
parts={}
for o in [o for o in sc.objects if o.type=='MESH']:
    part=o.parent.name;mw=o.matrix_world.copy();o.data=o.data.copy();o.parent=None;o.data.transform(mw);o.matrix_world=Matrix.Identity(4)
    if mw.determinant()<0:o.data.flip_normals()
    parts.setdefault(part,[]).append(o)
for o in [o for o in sc.objects if o.type=='EMPTY']:bpy.data.objects.remove(o,do_unlink=True)
root=bpy.data.objects.new('Troll',None);sc.collection.objects.link(root)
def thin(o,ratio):
    VL.objects.active=o;m=o.modifiers.new('k','DECIMATE');m.ratio=ratio;bpy.ops.object.modifier_apply(modifier=m.name)
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    VL.objects.active=objs[0]
    if len(objs)>1:bpy.ops.object.join()
    o=VL.objects.active;o.name=o.data.name=name;o.parent=root;return o
def pivot(o,p,R=None):
    m=Matrix.Translation(p)@(R.to_4x4() if R else Matrix.Identity(4));o.data.transform(m.inverted());o.matrix_world=m;return o
def pts(o):return np.array([o.matrix_world@v.co for v in o.data.vertices])
def mat(n,rgb,rough=.5,emit=0,alpha=1,tex=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough
    if tex:
        i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(TEX,tex+'.png'),check_existing=True);m.node_tree.links.new(i.outputs[0],b.inputs['Base Color']);m.node_tree.links.new(i.outputs[0],b.inputs['Emission Color'])
    elif emit:b.inputs['Emission Color'].default_value=(*rgb,1)
    if emit:b.inputs['Emission Strength'].default_value=emit
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    return m
# ---- Tallinna värv: kreemika asemel valge, erkpunase asemel tumedam punane
for i in bpy.data.images:
    if i.size[0]==4096 and i.channels>=3:
        px=np.empty(i.size[0]*i.size[1]*i.channels,np.float32);i.pixels.foreach_get(px);px=px.reshape(-1,i.channels)
        red=(px[:,0]>.6)&(px[:,1]<.25);cream=(px[:,0]>.7)&(px[:,1]>.7)&(px[:,2]<.85)&(px[:,2]>.5)
        px[red,:3]=(.66,.115,.10);px[cream,:3]=(.90,.90,.87);i.pixels.foreach_set(px.ravel());i.pack()
# ---- materjalid nimedega, mille järgi mäng tulesid ja klaase tunneb
esi=mat('Esituli',(1,.93,.78),.2,4);taga=mat('Tagatuli',(.72,.012,.012),.25,.8);pidur=mat('Pidurituli',(.72,.012,.012),.25,.8);sP=mat('Suund_parem',(1,.36,.01),.3,.2);sV=mat('Suund_vasak',(1,.36,.01),.3,.2);lae=mat('Laevalgus',(1,.94,.80),.3,1.3)
def repaint(o,pick):
    o.data.materials.clear();ms=[]
    for f in o.data.polygons:
        m=pick(f.center)
        if m not in ms:ms.append(m);o.data.materials.append(m)
        f.material_index=ms.index(m)
for o in parts['body']:
    if 'lamps' in o.name:
        glass=o.data.materials[0];repaint(o,lambda c:esi if c.x<.6 else taga if c.x>10.4 else glass)
    if 'blinkers' in o.name:repaint(o,lambda c:sP if c.y>0 else sV)
    if 'stoplights' in o.name:repaint(o,lambda c:pidur)
for o in parts['interior']:
    if 'interior_lights' in o.name:repaint(o,lambda c:lae)
for old,new,alpha,rgb in(('glass.002','Klaas_kulg',.16,(.28,.33,.33)),('glass_2','Klaas_esi',.07,(.5,.6,.6)),('glass_3','Klaas_vahe',.16,(.28,.33,.33))):
    m=bpy.data.materials.get(old)
    if m:m.name=new;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Alpha'].default_value=alpha;b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=.05;m.surface_render_method='BLENDED'
# ---- kergemaks: käsipuud, rattad ja muu peen metall
for part,l in parts.items():
    for o in l:
        n=len(o.data.polygons)
        if 'interior_metal' in o.name:thin(o,.16)
        elif 'wheel' in part and n>600:thin(o,.30)
        elif part in('right_trolley','left_trolley') and n>600:thin(o,.5)
        elif o.name.startswith(('body_metal_overlay','body_ladder','interior_Material_0','interior_biege','dashboard_Material.034','body_overhead')):thin(o,.32)
# ---- rattad: tagumised kaksikrattad ühe osana
join(parts['front_wheel_right'],'Ratas_0_P');join(parts['front_wheel_left'],'Ratas_0_V')
join(parts['rear_wheel_right_1']+parts['rear_wheel_right_2'],'Ratas_1_P');join(parts['rear_wheel_left_1']+parts['rear_wheel_left_2'],'Ratas_1_V')
AX=(at['front_wheel_right'].x,at['rear_wheel_right_1'].x);RW=at['front_wheel_right'].z
for n,x,y in(('Ratas_0_P',AX[0],at['front_wheel_right'].y),('Ratas_0_V',AX[0],at['front_wheel_left'].y),('Ratas_1_P',AX[1],(at['rear_wheel_right_1'].y+at['rear_wheel_right_2'].y)/2),('Ratas_1_V',AX[1],(at['rear_wheel_left_1'].y+at['rear_wheel_left_2'].y)/2)):pivot(bpy.data.objects[n],Vector((x,y,RW)))
# ---- uksed: neli kitsast lehte ukse kohta, mängus pöörduvad nad kahe paarina välimiste servade ümber
DOORS=[]
for i,names in enumerate((('frontdoor_2','frontdoor_4','frontdoor_3','frontdoor_1'),('middledoor_2','middledoor_4','middledoor_3','middledoor_1'),('reardoor_2','rear_door_4','reardoor_3','reardoor_1'))):
    a=join(parts[names[0]]+parts[names[1]],'Uks_%da'%i);b=join(parts[names[2]]+parts[names[3]],'Uks_%db'%i)
    pa,pb=pts(a),pts(b);x0,x1=float(pa[:,0].min()),float(pb[:,0].max());y=float(np.median(pa[:,1]))
    pivot(a,Vector((x0,y,.4)));pivot(b,Vector((x1,y,.4)));DOORS.append((round(x0,2),round(x1,2)))
# ---- sarved: alus pöördepunktis, varras tahapoole
join(parts['right_trolley'],'Varras_P');join(parts['left_trolley'],'Varras_V')
for n,k in(('Varras_P','right_trolley'),('Varras_V','left_trolley')):pivot(bpy.data.objects[n],at[k])
PB=at['right_trolley'];LV=float(pts(bpy.data.objects['Varras_P'])[:,0].max()-PB.x)
# ---- rool ja osutid: pöörlevad ümber oma tasandi normaali (kohalik Z), nagu 14Tr kabiinis
def frame(n):
    n=Vector(n).normalized()
    if n.x<0:n=-n
    y=(Vector((0,1,0))-n*n.y).normalized();x=y.cross(n);return Matrix((x,y,n)).transposed()
def normal(P):
    c=P-P.mean(0);w,v=np.linalg.eigh(c.T@c);return v[:,0]
rool=join(parts['steering_wheel'],'Rool');pivot(rool,at['steering_wheel'],frame(normal(pts(rool))));RR=float(np.abs(np.array([v.co for v in rool.data.vertices])[:,:2]).max())
for src,name in(('speedometer_arrow','Osuti_kiirus'),('amper-meter_arrow','Osuti_vool'),('barometer_arrow','Osuti_rohk'),('barometer_arrow_2','Osuti_pinge')):
    o=join(parts[src],name);P=pts(o);R=frame(normal(P));c=Vector(at[src]);d=Vector(P[np.argmax(((P-np.array(c))**2).sum(1))])-c;d=(d-R.col[2]*d.dot(R.col[2])).normalized()
    # Nullasendis näitab osuti mööda paneeli üles (kohalik −X).
    up=-R.col[0];ang=math.atan2(d.cross(up).dot(R.col[2]),d.dot(up));o.data.transform(Matrix.Translation(c)@Matrix.Rotation(ang,4,R.col[2])@Matrix.Translation(-c));pivot(o,c,R)
# ---- peeglid: klaasi asemel tasapind, millele mäng tahavaate joonistab
for part,nm in(('right_mirror','P'),('left mirror','V')):
    g=[o for o in parts[part] if 'mirror_mirror' in o.name][0];P=pts(g);x=float(P[:,0].max())+.004;y0,y1,z0,z1=float(P[:,1].min()),float(P[:,1].max()),float(P[:,2].min()),float(P[:,2].max())
    parts[part].remove(g);bpy.data.objects.remove(g,do_unlink=True)
    me=bpy.data.meshes.new('Ekr_peegel_'+nm);me.from_pydata([(x,y0,z0),(x,y1,z0),(x,y1,z1),(x,y0,z1)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))):l.uv=c
    me.materials.append(mat('Ekraan_peegel_'+nm,(.02,.02,.03),.3));e=bpy.data.objects.new('Ekr_peegel_'+nm,me);sc.collection.objects.link(e);e.parent=root
    print('PEEGEL',nm,round(x,3),round(y0,3),round(y1,3),round(z0,3),round(z1,3))
# ---- liinisilt katuse esiserval
silt=mat('Silt',(1,1,1),.4,1.5,tex='silt');must=mat('Sildikast',(.03,.03,.035),.5)
ZR=float(max(p[2] for o in parts['body'] if 'base_colour' in o.name for p in pts(o) if .30<p[0]<.50 and abs(p[1])<.3))
me=bpy.data.meshes.new('Sihtsilt');w,h,x=.42,.08,.34;z=ZR-.02
me.from_pydata([(x,-w,z),(x,w,z),(x,w,z+2*h),(x,-w,z+2*h),(x+.09,-w,z),(x+.09,w,z),(x+.09,w,z+2*h),(x+.09,-w,z+2*h)],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(2,3,7,6),(1,2,6,5),(3,0,4,7)]);uv=me.uv_layers.new()
for l,c in zip(uv.data,((1,1),(0,1),(0,0),(1,0))+((0,0),)*20):l.uv=c
me.materials.append(silt);me.materials.append(must)
for f in me.polygons[1:]:f.material_index=1
e=bpy.data.objects.new('Sihtsilt',me);sc.collection.objects.link(e);e.parent=root
# ---- pardanumber ees ja taga (Tallinnas punane number valgel)
num=bpy.data.materials.new('Number');num.use_nodes=True;nb=num.node_tree.nodes['Principled BSDF'];ni=num.node_tree.nodes.new('ShaderNodeTexImage');ni.image=bpy.data.images.load(os.path.join(TEX,'number9.png'),check_existing=True)
num.node_tree.links.new(ni.outputs[0],nb.inputs['Base Color']);num.node_tree.links.new(ni.outputs[1],nb.inputs['Alpha']);nb.inputs['Roughness'].default_value=.5;num.surface_render_method='BLENDED'
shell=[o for o in parts['body'] if 'base_colour' in o.name][0]
def plate(name,y,z,front,w=.19,h=.095):
    # Nina on kumer: plaadi kumbki serv pannakse eraldi kere pinnale.
    X=lambda q,r:shell.ray_cast(Vector((-2 if front else 14,q,r)),Vector((1 if front else -1,0,0)))[1].x+(-.008 if front else .008);s=1 if front else -1
    me=bpy.data.meshes.new(name);me.from_pydata([(X(y+s*w,z-h),y+s*w,z-h),(X(y-s*w,z-h),y-s*w,z-h),(X(y-s*w,z+h),y-s*w,z+h),(X(y+s*w,z+h),y+s*w,z+h)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))):l.uv=c
    me.materials.append(num);e=bpy.data.objects.new(name,me);sc.collection.objects.link(e);e.parent=root
plate('Number_ees',-.42,1.30,True);plate('Number_taga',.42,1.32,False)
# ---- ülejäänu kolme suurema osana
join(parts['left_whiper']+parts['right_whiper'],'Kojamehed')
used={'front_wheel_right','front_wheel_left','rear_wheel_right_1','rear_wheel_right_2','rear_wheel_left_1','rear_wheel_left_2','right_trolley','left_trolley','steering_wheel','speedometer_arrow','amper-meter_arrow','barometer_arrow','barometer_arrow_2','left_whiper','right_whiper','frontdoor_1','frontdoor_2','frontdoor_3','frontdoor_4','middledoor_1','middledoor_2','middledoor_3','middledoor_4','reardoor_1','reardoor_2','reardoor_3','rear_door_4'}
floor=[o for o in parts['interior'] if 'linoleum' in o.name][0];fz=np.array([f.center.z for f in floor.data.polygons if f.normal.z>.9 and f.area>.05]);FL=float(np.median(fz))
join(parts['body']+parts['windows']+parts['drivers_window']+parts['base_frame']+parts['right_mirror']+parts['left mirror'],'Kere');join(parts['interior'],'Salong')
join([o for p,l in parts.items() if p not in used|{'body','windows','drivers_window','base_frame','right_mirror','left mirror','interior'} for o in l],'Kabiin')
# ---- istekohad (pealtvaate järgi): paremal kahekohalised, vasakul ühekohalised, taga viiene pink
SEATS=[(x,y) for x in(3.36,4.11,5.94,6.70,7.46) for y in(.45,.78)]+[(8.05,.80)]+[(x,-.86) for x in(3.46,4.22,5.01,5.78,6.54,7.30,8.03)]+[(10.42,y) for y in(-.84,-.42,0,.42,.84)]
for k,(x,y) in enumerate(SEATS):
    o=bpy.data.objects.new('Koht_%d'%k,None);sc.collection.objects.link(o);o.location=(x,y,FL);o.parent=root
# Halltoonis pilt ei lähe eksportimisel läbi: tehakse värviliseks.
for m in bpy.data.materials:
    if not m.use_nodes:continue
    for nd in m.node_tree.nodes:
        if nd.type=='TEX_IMAGE' and nd.image and nd.image.depth<24 and not nd.image.name.endswith('_v'):
            i=nd.image;px=np.array(i.pixels[:]).reshape(i.size[0]*i.size[1],-1);g=px[:,0];new=bpy.data.images.new(i.name+'_v',i.size[0],i.size[1]);new.pixels=np.stack([g,g,g,np.ones_like(g)],1).ravel().tolist();new.pack();nd.image=new
tris=sum(len(p.vertices)-2 for o in sc.objects if o.type=='MESH' for p in o.data.polygons)
allp=np.concatenate([pts(o) for o in sc.objects if o.type=='MESH' and o.name=='Kere'])
print('VALMIS kolmnurki',tris,'pikkus',round(float(allp[:,0].max()),2),'teljed',[round(v,3) for v in AX],'ratas',round(RW,3),'uksed',DOORS,'sarvealus',[round(v,3) for v in PB],'varras',round(LV,2),'rool',[round(v,3) for v in at['steering_wheel']],round(RR,3),'porand',round(FL,3),'katus ees',round(ZR,3),'istmeid',len(SEATS))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'troll9.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'troll9.glb'),export_format='GLB',export_yup=True,export_image_format='WEBP',export_image_quality=76)
if '--pildid' in A:
    wl=bpy.data.worlds.new('W');sc.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1);wl.node_tree.nodes['Background'].inputs[1].default_value=.9
    su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3.2;su.rotation_euler=(.7,.35,.5);sc.collection.objects.link(su)
    for o in sc.objects:
        if o.name.startswith('Varras'):o.rotation_euler=(0,-.36,0)
        if o.name in('Uks_0a','Uks_0b'):o.rotation_euler=(0,0,-1.4 if o.name[-1]=='a' else 1.4)
    sc.render.engine='BLENDER_EEVEE';sc.render.resolution_x=1100;sc.render.resolution_y=620;sc.view_settings.view_transform='AgX'
    def shot(n,a,b,f):
        cm=bpy.data.objects.new(n,bpy.data.cameras.new(n));sc.collection.objects.link(cm);cm.location=a;cm.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();cm.data.lens=f;cm.data.clip_start=.03;sc.camera=cm
        sc.render.filepath=os.path.join(OUT,n+'.png');bpy.ops.render.render(write_still=True)
    shot('n_esi',(-5.2,5.6,1.8),(3.2,0,1.4),35);shot('n_taga',(17,-6.5,3.4),(7.6,0,1.4),35);shot('n_kabiin',(1.45,-.52,2.22),(0,-.45,1.80),15);shot('n_salong',(10.0,.1,2.3),(3,0,1.7),18)
