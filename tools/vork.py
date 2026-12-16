# Võrguehitaja trammimängust.
import bpy,math
from mathutils import Vector,Euler,Matrix
PI=math.pi
scene=None
class MB:
    """Kogub mitu kujundit üheks võrguks (mitu materjali, UV-d)."""
    def __init__(self): self.v, self.f, self.fm, self.uv, self.mats, self.smooth = [], [], [], [], [], []
    def mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def face(self, pts, m, uvs, smooth=False):
        n = len(self.v); self.v += [tuple(p) for p in pts]; self.f.append(tuple(range(n, n + len(pts))))
        self.fm.append(self.mi(m)); self.uv += list(uvs); self.smooth.append(smooth)
    def box(self, size, loc, m, rot=(0, 0, 0), uv=1.0):
        sx, sy, sz = (s / 2 for s in size); R = Euler(rot).to_matrix(); L = Vector(loc)
        c = [(-sx, -sy, -sz), (sx, -sy, -sz), (sx, sy, -sz), (-sx, sy, -sz), (-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz)]
        for idx, (a, b) in (((0, 3, 2, 1), (0, 1)), ((4, 5, 6, 7), (0, 1)), ((0, 1, 5, 4), (0, 2)), ((1, 2, 6, 5), (1, 2)), ((2, 3, 7, 6), (0, 2)), ((3, 0, 4, 7), (1, 2))):
            self.face([R @ Vector(c[i]) + L for i in idx], m, [(c[i][a] / uv, c[i][b] / uv) for i in idx])
        return self
    def cyl(self, r, h, loc, m, axis='Z', seg=16, rot=None, r2=None):
        R = Euler(rot).to_matrix() if rot else {'Z': Matrix.Identity(3), 'X': Euler((0, PI / 2, 0)).to_matrix(), 'Y': Euler((PI / 2, 0, 0)).to_matrix()}[axis]
        L = Vector(loc); r2 = r if r2 is None else r2
        ring = lambda rr, z: [R @ Vector((rr * math.cos(2 * PI * i / seg), rr * math.sin(2 * PI * i / seg), z)) + L for i in range(seg)]
        a, b = ring(r, -h / 2), ring(r2, h / 2)
        for i in range(seg):
            j = (i + 1) % seg
            self.face([a[i], a[j], b[j], b[i]], m, [(i / seg, 0), ((i + 1) / seg, 0), ((i + 1) / seg, 1), (i / seg, 1)], True)
        cu = [(0.5 + 0.5 * math.cos(2 * PI * i / seg), 0.5 + 0.5 * math.sin(2 * PI * i / seg)) for i in range(seg)]
        self.face(list(reversed(a)), m, list(reversed(cu))); self.face(b, m, cu)
        return self
    def tube(self, p1, p2, r, m, seg=10):
        p1, p2 = Vector(p1), Vector(p2); d = p2 - p1
        return self.cyl(r, d.length, (p1 + p2) / 2, m, seg=seg, rot=d.to_track_quat('Z', 'Y').to_euler())
    def ball(self, r, loc, m, scale=(1, 1, 1), seg=14, rings=8, rot=(0, 0, 0)):
        R = Euler(rot).to_matrix(); L = Vector(loc)
        P = lambda i, j: R @ Vector((r * scale[0] * math.sin(PI * j / rings) * math.cos(2 * PI * i / seg), r * scale[1] * math.sin(PI * j / rings) * math.sin(2 * PI * i / seg), r * scale[2] * math.cos(PI * j / rings))) + L
        for j in range(rings):
            for i in range(seg):
                q = [P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j)]; u = [(i / seg, 1 - (j + 1) / rings), ((i + 1) / seg, 1 - (j + 1) / rings), ((i + 1) / seg, 1 - j / rings), (i / seg, 1 - j / rings)]
                if j == 0: q, u = q[:3], u[:3]
                elif j == rings - 1: q, u = [q[0], q[2], q[3]], [u[0], u[2], u[3]]
                self.face(q, m, u, True)
        return self
    def quad(self, pts, m, uvs=((0, 0), (1, 0), (1, 1), (0, 1))): self.face(pts, m, uvs); return self
    def mesh(self, name, bevel=0.0, seg=2):
        me = bpy.data.meshes.new(name); me.from_pydata(self.v, [], self.f)
        for m in self.mats: me.materials.append(m)
        for p, mi, sm in zip(me.polygons, self.fm, self.smooth): p.material_index = mi; p.use_smooth = sm
        me.uv_layers.new(name="UV").data.foreach_set("uv", [c for uv in self.uv for c in uv])
        me.update()
        if bevel:
            import bmesh
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bm.to_mesh(me); bm.free()
            o = bpy.data.objects.new("_tmp", me); scene.collection.objects.link(o)
            b = o.modifiers.new("Faas", 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(40)
            dg = bpy.context.evaluated_depsgraph_get(); dg.update()
            me2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me2.name = name
            for p in me2.polygons: p.use_smooth = True
            bpy.data.objects.remove(o); bpy.data.meshes.remove(me); me = me2
        return me
