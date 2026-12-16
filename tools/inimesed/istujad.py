# Istuvad reisijad Microsoft Rocketboxi (MIT) tegelastest: staatilised kerged võrgud.
# blender --background --python istujad.py -- <rocketboxi kaust> <väljundkaust> Nimi1 Nimi2 ...
# Nimi kujul +Nimi tähendab seisvat inimest, telefon käes. Iga istuja saab kolm asendit, neist kaks telefoniga.
# Seejärel python pakkimine.py <rocketboxi kaust> <väljundkaust>.
import bpy, sys, os, math
import numpy as np
from mathutils import Vector, Quaternion
args = sys.argv[sys.argv.index("--") + 1:]
root, dest, names = args[0], args[1], args[2:]
OTHER = ("lap", "folded", "window")
for who, name in enumerate(names):
    stands = name.startswith('+'); name = name.lstrip('+')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=os.path.join(root, name, name + ".fbx"), automatic_bone_orientation=True)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    mesh = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.polygons))
    # poses by world directions
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='POSE')
    pb = arm.pose.bones
    pre = pb[0].name.split(" ")[0] + " "                  # laste luude eesliide on Bip02
    def B(n): return pb[pre + n]
    toe = (arm.matrix_world @ B("L Toe0").head) - (arm.matrix_world @ B("L Foot").head)
    F = Vector((toe.x, toe.y, 0)).normalized()            # forward
    U = Vector((0, 0, 1)); L = U.cross(F).normalized()     # character's left
    lx = (arm.matrix_world @ B("L UpperArm").head - arm.matrix_world @ B("R UpperArm").head)
    if lx.dot(L) < 0: L = -L
    def vec(f, l, u): return (F * f + L * l + U * u).normalized()
    def aim(bone, d):
        bpy.context.view_layer.update()
        b = B(bone); mw = arm.matrix_world @ b.matrix
        cur = (mw.to_3x3() @ Vector((0, 1, 0))).normalized()
        q = cur.rotation_difference(d)
        rot = (q.to_matrix().to_4x4() @ mw.to_3x3().to_4x4())
        rot.translation = mw.translation
        b.matrix = arm.matrix_world.inverted() @ rot
    def turn(bone, axis, angle):
        bpy.context.view_layer.update()
        b = B(bone); mw = arm.matrix_world @ b.matrix
        rot = Quaternion(axis, angle).to_matrix().to_4x4() @ mw.to_3x3().to_4x4(); rot.translation = mw.translation
        b.matrix = arm.matrix_world.inverted() @ rot
    def reset():
        for b in pb: b.rotation_mode = 'QUATERNION'; b.rotation_quaternion = (1, 0, 0, 0); b.location = (0, 0, 0)
    def arms(side, upper, fore):
        s = 1 if side == 'L' else -1
        aim(side + " UpperArm", vec(upper[0], s * upper[1], upper[2])); aim(side + " Forearm", vec(fore[0], s * fore[1], fore[2]))
        aim(side + " Hand", vec(fore[0], s * fore[1], fore[2]))
    def legs():
        aim("Spine", vec(-0.10, 0, 1))
        for s in "LR":
            k = 1 if s == 'L' else -1
            aim(s + " Thigh", vec(1, k * 0.16, -0.03)); aim(s + " Calf", vec(0.10, k * 0.02, -1)); aim(s + " Foot", vec(1, k * 0.16, -0.30))
    def lap():                                              # passenger, hands resting on the thighs
        legs(); arms('L', (0.34, 0.17, -0.92), (0.88, -0.22, -0.36)); arms('R', (0.30, 0.15, -0.94), (0.84, -0.34, -0.30))
    def phone():                                            # looking down at a phone held above the lap
        legs(); turn("Neck", L, 0.25); turn("Head", L, 0.33)
        arms('L', (0.36, 0.12, -0.92), (0.80, -0.52, 0.22)); arms('R', (0.36, 0.12, -0.92), (0.80, -0.50, 0.30))
    def onehand():                                          # the phone in the right hand, the left one resting
        legs(); turn("Neck", L, 0.20); turn("Head", L, 0.26)
        arms('L', (0.34, 0.17, -0.92), (0.88, -0.22, -0.36)); arms('R', (0.40, 0.14, -0.90), (0.74, -0.40, 0.46))
    def stand():                                            # on their feet, looking at the phone
        turn("Neck", L, 0.20); turn("Head", L, 0.26)
        arms('L', (0.03, 0.14, -1), (0.16, 0.04, -1)); arms('R', (0.20, 0.12, -0.96), (0.80, -0.36, 0.46))
    def folded():                                           # arms folded, gazing out
        legs(); turn("Head", U, 0.45); arms('L', (0.34, 0.24, -0.90), (0.52, -0.86, 0.02)); arms('R', (0.40, 0.24, -0.88), (0.60, -0.80, 0.16))
    def window():                                           # looking out of the window
        legs(); turn("Neck", U, -0.35); turn("Head", U, -0.45); arms('L', (0.34, 0.17, -0.92), (0.88, -0.22, -0.36)); arms('R', (0.42, 0.16, -0.88), (0.90, -0.20, -0.22))

    done = dict(stand=stand, onehand=onehand, lap=lap, phone=phone, folded=folded, window=window)
    for k, p in enumerate(("stand",) if stands else (OTHER[who % 3], "phone", "onehand")):
        reset(); done[p](); bpy.context.view_layer.update()
        bpy.ops.object.mode_set(mode='OBJECT')
        tel = np.zeros((3, 3))                              # place, screen direction, long side
        if p in ("phone", "onehand", "stand"):
            W = lambda n: arm.matrix_world @ B(n).matrix.translation
            spot = W("R Hand").lerp(W("R Finger2"), 1.0)
            if p == "phone": spot = (spot + W("L Finger2")) / 2
            eye = W("Head") + U * 0.09 + F * 0.08; n = (eye - spot).normalized(); far = (F + U * 0.35); far = (far - n * far.dot(n)).normalized()
            tel = np.array([spot + n * 0.022 + far * 0.03, n, far])
        hip = (arm.matrix_world @ B("Pelvis").head).z
        for m in [m for m in mesh.modifiers if m.type == 'DECIMATE']: mesh.modifiers.remove(m)
        dec = mesh.modifiers.new("Kergem", 'DECIMATE'); dec.ratio = min(1, 3400 / sum(len(q.vertices) - 2 for q in mesh.data.polygons))
        ev = mesh.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ev.to_mesh(); me.calc_loop_triangles(); M = np.array(ev.matrix_world); N = np.linalg.inv(M[:3, :3]).T
        V = np.array([v.co for v in me.vertices]) @ M[:3, :3].T + M[:3, 3]; uvl = me.uv_layers.active.data; P = []; U_ = []; Q = []; A = []
        for tri in me.loop_triangles:
            for l, v, n in zip(tri.loops, tri.vertices, tri.split_normals):
                P.append(V[v]); U_.append(uvl[l].uv[:]); n = N @ np.array(n); Q.append(n / (np.linalg.norm(n) + 1e-9)); A.append(tri.material_index)
        np.savez(os.path.join(dest, "%s_%d.npz" % (name, k)), p=np.array(P), uv=np.array(U_), n=np.array(Q), m=np.array(A), tel=tel, hip=hip, child='Child' in name, mats=[m.name.split('.')[0] for m in mesh.data.materials])
        print("VALMIS", name, p, len(P) // 3, round(hip, 2)); ev.to_mesh_clear()
        bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='POSE')
