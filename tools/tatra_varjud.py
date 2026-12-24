# Salongi ja kabiini varjud: iga tipp saab tumeduse selle järgi, kui palju lähedasi pindu tema kohal on (nurgad, istmete
# alused). Need lähevad mudelisse tippude värvina, nii et pinnapilte juurde ei tule. Suured tahud tükeldatakse enne.
import bpy,bmesh,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OSAD=('Salong_','Istmed_','Kabiin','Pult','Klahvistik','Juhiiste','Kabiinivarustus','Postid_','Vahesein')
def suunad(n=40):
    g=math.pi*(3-math.sqrt(5));return [(math.cos(i*g)*math.sqrt((i+.5)/n),math.sin(i*g)*math.sqrt((i+.5)/n),math.sqrt(1-(i+.5)/n)) for i in range(n)]
def kypseta(scene,kaugus=.85):
    bpy.context.view_layer.update();T=[]
    for o in scene.objects:
        if o.type!='MESH' or not o.name.startswith(('Salong_','Kabiin','Pult','Vahesein')):continue
        # serv pikem kui 0,45 m pooleks, kuni enam pole: suur tahk ilma tippudeta ei saaks varju
        bm=bmesh.new();bm.from_mesh(o.data)
        for _ in range(4):
            # Ainult põrand, seinad ja lagi: peened liistud ja kastid jäävad.
            l=[e for e in bm.edges if e.calc_length()>.62 and any(f.calc_area()>.16 and f.material_index<len(o.data.materials) and o.data.materials[f.material_index].name in('Porand','Sein','Lagi','Kabiin_hall') for f in e.link_faces)]
            if not l:break
            bmesh.ops.subdivide_edges(bm,edges=l,cuts=1,use_grid_fill=True)
        bm.to_mesh(o.data);bm.free()
    V,F=[],[]
    for o in scene.objects:
        if o.type!='MESH' or o.name.startswith(('Pantograaf','Vankriraam','Ratas','Klaasid','Ekr_','Sildid','Osuti','Maa','Loots')):continue
        n=len(V);V+=[o.matrix_world@v.co for v in o.data.vertices];F+=[tuple(n+i for i in p.vertices) for p in o.data.polygons]
    b=BVHTree.FromPolygons(V,F);D=suunad()
    for o in scene.objects:
        if o.type!='MESH' or not o.name.startswith(OSAD):continue
        me=o.data;m=me.color_attributes.new('Vari','BYTE_COLOR','CORNER');R=o.matrix_world.to_3x3();me.color_attributes.active_color=m;seen={}
        for p in me.polygons:
            for li in p.loop_indices:
                vi=me.loops[li].vertex_index;nn=(R@Vector(me.corner_normals[li].vector)).normalized();key=(vi,round(nn.x,1),round(nn.y,1),round(nn.z,1));k=seen.get(key)
                if k is None:
                    # veidi tahu keskme poole, et nurgas olev tipp ei istuks naabri sees
                    at=o.matrix_world@(me.vertices[vi].co.lerp(p.center,.04))+nn*.008;t=nn.orthogonal().normalized();u=nn.cross(t);s=0
                    for x,y,z in D:
                        h=b.ray_cast(at,t*x+u*y+nn*z,kaugus)
                        if h[0] is not None:s+=1-(h[3]/kaugus)**1.2
                    k=max(.22,1-.80*s/len(D));seen[key]=k
                m.data[li].color=(k,k,k,1)
