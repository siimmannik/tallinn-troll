# Seisvate autode kerged mudelid: samad kolm sõidukit, mis failis public/street/autod.glb, igaüks üheks
# võrguks liidetuna ja kümnendikuni lihtsustatuna (P_...), ning kaugelt vaatamiseks veel neli korda lihtsam (K_...).
# blender --background --python tools/pargitud.py -- public/street/autod.glb public/street/pargitud.glb
import bpy,sys
src,out=sys.argv[sys.argv.index('--')+1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
keep=[]
for name,aim in(('Kaubabuss',1000),('Universaal',900),('Luukpara',800)):
    root=bpy.data.objects[name];parts=[o for o in root.children_recursive if o.type=='MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM');bpy.ops.object.join();o=bpy.context.view_layer.objects.active
    # Koht ja pööre jäävad samaks mis liikuval autol: algpunkt on sõiduki oma.
    o.matrix_world=root.matrix_world.inverted()@o.matrix_world;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    n=sum(len(p.vertices)-2 for p in o.data.polygons);m=o.modifiers.new('lihtsam','DECIMATE');m.ratio=min(1,aim/n);bpy.ops.object.modifier_apply(modifier=m.name)
    o.name=o.data.name='P_'+name;keep.append(o);print(name,n,'->',sum(len(p.vertices)-2 for p in o.data.polygons))
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.duplicate();k=bpy.context.view_layer.objects.active
    m=k.modifiers.new('kaugelt','DECIMATE');m.ratio=.26;bpy.ops.object.modifier_apply(modifier=m.name);k.name=k.data.name='K_'+name;keep.append(k)
for o in list(bpy.data.objects):
    if o not in keep:bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_apply=True,export_texcoords=False,export_animations=False,export_materials='EXPORT',export_image_format='NONE')
