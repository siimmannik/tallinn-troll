# Raske puksiirauto, mis veab kinni jäänud trolli liini alla tagasi.
# blender --background --python tools/puksiir.py -- public/street/puksiir.glb [--pilt fail.png]
# Teljed: X tahapoole (nina x=0), +Y paremale, Z üles. Haak on x=8.6, z=0.55.
import bpy,sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vork
from vork import MB,Vector,PI
A=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);scene=vork.scene=bpy.context.scene
def mat(n,c,r=.5,m=0,e=0,tex=None):
    k=bpy.data.materials.new(n);k.use_nodes=True;nt=k.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if tex:i=nt.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(tex);nt.links.new(i.outputs[0],b.inputs['Base Color'])
    if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
    return k
# kiri ja ohutriibud
from tempfile import mkdtemp
def picture(name,w,h,draw):
    im=bpy.data.images.new(name,w,h);px=[0.0]*(w*h*4)
    for y in range(h):
        for x in range(w):r,g,b=draw(x/w,y/h);i=(y*w+x)*4;px[i:i+4]=(r,g,b,1)
    im.pixels=px;f=os.path.join(mkdtemp(),name+'.png');im.filepath_raw=f;im.file_format='PNG';im.save();return f
triip=mat('Triibud',(1,1,1),.5,tex=picture('triibud',128,32,lambda u,v:(.86,.50,.02) if (u*8+v*2)%1<.5 else (.02,.02,.02)))
kollane=mat('Kollane_auto',(.90,.40,.012),.32);must=mat('Plast_must',(.02,.021,.023),.65);klaas=mat('Aken',(.018,.024,.028),.07,.1);teras=mat('Teras',(.55,.57,.59),.35,.9);hall=mat('Raam',(.10,.105,.11),.6,.3);kumm=mat('Kumm',(.014,.014,.015),.9);velg=mat('Velg',(.62,.63,.65),.35,.7);tuli=mat('Laternad',(.95,.96,1),.2,0,1.5);puna=mat('Tagatuled',(.65,.01,.01),.25,0,1.2);vilkur=mat('Vilkur',(1,.42,.01),.2,0,3);valge=mat('Valge',(.85,.86,.87),.4)
root=bpy.data.objects.new('Puksiir',None);scene.collection.objects.link(root)
def obj(mb,name,loc=(0,0,0),bevel=0):
    o=bpy.data.objects.new(name,mb.mesh(name,bevel));scene.collection.objects.link(o);o.location=loc;o.parent=root;return o
# ---- kabiin: kaldus esiklaas, ümardatud servad
c=MB();W=1.22
prof=[(.10,.55),(.03,.95),(.02,1.55),(.10,1.75),(.34,2.72),(.62,2.98),(2.02,3.02),(2.10,2.90),(2.10,.55)]
for (x0,z0),(x1,z1) in zip(prof,prof[1:]):c.face([(x0,-W,z0),(x0,W,z0),(x1,W,z1),(x1,-W,z1)],klaas if z0==1.75 else kollane,[(0,0)]*4)
for s in(-1,1):f=[(x,s*W,z) for x,z in prof];c.face(f if s<0 else f[::-1],kollane,[(0,0)]*len(f))
obj(c,'Kabiin',bevel=.05)
d=MB()
for s in(-1,1):
    y=s*(W+.006);f=[(.42,y,1.72),(1.45,y,1.72),(1.45,y,2.62),(.62,y,2.62)];d.face(f if s<0 else f[::-1],klaas,[(0,0)]*4)
    d.box((.012,.01,1.95),(1.52,s*(W+.004),1.65),must);d.box((.012,.01,1.15),(.42,s*(W+.004),1.15),must);d.box((.16,.03,.035),(1.36,s*(W+.02),1.50),must)
    d.box((.10,.24,.42),(.30,s*(W+.26),2.12),must);d.tube((.40,s*W,2.45),(.32,s*(W+.22),2.36),.016,must);d.tube((.40,s*W,1.95),(.32,s*(W+.22),1.98),.016,must)
    d.box((.06,.36,.20),(.0,s*.88,.86),must);d.box((.06,.28,.14),(-.015,s*.88,.86),tuli);d.box((.07,.10,.14),(.0,s*1.12,.86),vilkur)
    d.box((.42,.10,.28),(.95,s*(W-.02),.48),must)
d.box((.10,2.42,.30),(.0,0,.60),must);d.box((.03,1.5,.36),(.015,0,1.18),must)
for k in range(5):d.box((.035,1.42,.018),(.0,0,1.05+k*.065),teras)
d.box((.02,.52,.112),(-.055,0,.58),valge);d.box((.20,2.3,.06),(.22,0,2.80),must)
d.box((.34,1.75,.10),(1.15,0,3.07),must)
for y in(-.66,.66):d.box((.26,.40,.14),(1.15,y,3.17),vilkur)
d.box((.26,.60,.12),(1.15,0,3.16),valge)
# ---- raam ja platvorm tööriistakappidega
d.box((6.3,.84,.24),(5.15,0,.82),hall);d.box((4.35,2.42,.10),(4.45,0,1.36),kollane)
for s in(-1,1):
    for a,b in((2.30,3.55),(3.60,4.15)):
        d.box((b-a,.06,.80),((a+b)/2,s*1.18,.93),kollane);d.box((b-a-.10,.012,.66),((a+b)/2,s*1.215,.95),hall);d.box((.16,.02,.03),((a+b)/2,s*1.226,1.22),teras)
    d.box((4.35,.02,.10),(4.45,s*1.222,1.36),triip,uv=1.2)
    d.box((.10,.16,.34),(6.70,s*1.12,1.02),hall);d.box((.05,.13,.14),(6.76,s*1.12,1.10),puna);d.box((.05,.13,.11),(6.76,s*1.12,.96),vilkur)
    d.cyl(.30,1.0,(3.05,s*.70,1.62),hall,'X',20)
# ---- nool, trummel ja haak
d.box((1.1,1.5,.55),(2.95,0,1.70),hall);d.cyl(.26,1.1,(3.65,0,1.72),teras,'Y',24)
d.box((3.4,.44,.46),(4.65,0,2.05),kollane,(0,-.16,0));d.box((2.2,.30,.32),(6.2,0,2.36),teras,(0,-.16,0));d.cyl(.14,.5,(7.22,0,2.53),hall,'Y',18)
d.tube((4.1,.0,1.45),(5.3,0,2.0),.085,teras);d.tube((7.25,0,2.45),(7.95,0,.95),.012,hall)
d.box((2.5,.36,.22),(7.3,0,.62),hall);d.box((.20,2.0,.16),(8.45,0,.50),triip,uv=1)
for s in(-1,1):d.box((.55,.12,.10),(8.65,s*.78,.46),hall);d.cyl(.05,.14,(8.88,s*.78,.52),teras,'Z',12);d.tube((8.45,s*.4,.55),(8.75,s*.5,.48),.02,teras)
obj(d,'Osad',bevel=.012)
# ---- rattad
def wheel(name,x,y,dual):
    m=MB();s=1 if y>0 else -1;t=.56 if dual else .30
    m.cyl(.50,t-.05,(0,-s*(t/2-.14),0),kumm,'Y',36)
    for q in(-1,1):m.cyl(.47,.028,(0,-s*(t/2-.14)+q*(t/2-.014),0),kumm,'Y',36)
    m.cyl(.30,.03,(0,s*.134,0),velg,'Y',32);m.cyl(.12,.10,(0,s*.16,0),velg,'Y',20)
    for k in range(10):a=2*PI*k/10;m.cyl(.034,.012,(.21*math.cos(a),s*.152,.21*math.sin(a)),must,'Y',10)
    obj(m,name,(x,y,.50))
for i,(x,w) in enumerate(((1.05,0),(4.95,1),(6.15,1))):
    for s in(-1,1):wheel('Ratas_%d_%s'%(i,'P' if s>0 else 'V'),x,s*1.06,w)
m=MB()
for x in(1.05,4.95,6.15):
    for s in(-1,1):
        pr=[(x+.60*math.cos(PI*i/12),.50+.60*math.sin(PI*i/12)) for i in range(13)]
        for p,q in zip(pr,pr[1:]):m.face([(p[0],s*1.235,p[1]),(q[0],s*1.235,q[1]),(q[0],s*.72,q[1]),(p[0],s*.72,p[1])],must,[(0,0)]*4)
obj(m,'Koopad')
bpy.ops.export_scene.gltf(filepath=os.path.abspath(A[0]),export_format='GLB',export_yup=True,export_image_format='WEBP',export_image_quality=85)
print('VALMIS',sum(len(o.data.polygons) for o in scene.objects if o.type=='MESH'))
if '--pilt' in A:
    g=MB();g.box((60,60,.02),(0,0,-.01),hall);obj(g,'Maa');w=bpy.data.worlds.new('W');scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1)
    su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3.2;su.rotation_euler=(.7,.35,.5);scene.collection.objects.link(su)
    cm=bpy.data.objects.new('K',bpy.data.cameras.new('K'));scene.collection.objects.link(cm);cm.location=(-5,6.5,3);cm.rotation_euler=(Vector((4.2,0,1.2))-cm.location).to_track_quat('-Z','Y').to_euler();cm.data.lens=32;scene.camera=cm
    scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1000;scene.render.resolution_y=560;scene.render.filepath=os.path.abspath(A[A.index('--pilt')+1]);bpy.ops.render.render(write_still=True)
