# Eesti tänavate tavalised sõidukid ilma tootjamärkideta: kaubabuss, universaal ja väike luukpära.
# blender --background --python tools/autod.py -- <väljund.glb>   Teljed nagu troll3d.py: X tahapoole, Y paremale, Z üles.
import bpy,sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vork
from vork import MB,Vector,PI
OUT=sys.argv[sys.argv.index('--')+1];bpy.ops.wm.read_factory_settings(use_empty=True);scene=vork.scene=bpy.context.scene
def mat(n,c,r=.5,m=0,e=0,tex=None):
    k=bpy.data.materials.new(n);k.use_nodes=True;b=k.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if e:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=e
    return k
varv=mat('Varv',(.8,.8,.8),.26,.25);klaas=mat('Aken',(.018,.024,.028),.07,.1);must=mat('Plast',(.022,.023,.025),.65);tuli=mat('Laternad',(.93,.95,1),.15,0,.8);puna=mat('Tagatuled',(.62,.012,.012),.22,0,.5);sv=mat('Suund_V',(.95,.36,.02),.3,0,.15);sp=mat('Suund_P',(.95,.36,.02),.3,0,.15);kumm=mat('Rehv',(.013,.013,.014),.92);velg=mat('Velg2',(.52,.53,.55),.34,.8);mark=mat('Numbrimark',(.9,.9,.9),.5);kroom=mat('Liist2',(.50,.52,.54),.25,.9);pohi=mat('Pohi',(.01,.01,.01),.95)
def lerp(T,x):
    # Sujuv kõver läbi punktide (monotoonne kuupinterpolatsioon)
    if x<=T[0][0]:return T[0][1]
    for i in range(len(T)-1):
        (a,p),(b,q)=T[i],T[i+1]
        if x<=b:
            d=(q-p)/(b-a);s0=0 if i==0 else (T[i][1]-T[i-1][1])/(T[i][0]-T[i-1][0]);s1=0 if i==len(T)-2 else (T[i+2][1]-T[i+1][1])/(T[i+2][0]-T[i+1][0])
            m0=0 if s0*d<=0 else 2*s0*d/(s0+d);m1=0 if s1*d<=0 else 2*s1*d/(s1+d);t=(x-a)/(b-a);h=b-a
            return p*(1+2*t)*(1-t)**2+m0*h*t*(1-t)**2+q*t*t*(3-2*t)+m1*h*t*t*(t-1)
    return T[-1][1]
ONLY=sys.argv[sys.argv.index('--ainult')+1] if '--ainult' in sys.argv else None
def car(name,S):
    if ONLY and name!=ONLY or not ONLY and S.get('eraldi'):return
    root=bpy.data.objects.new(name,None);scene.collection.objects.link(root)
    def obj(mb,n,loc=(0,0,0),bevel=0):
        o=bpy.data.objects.new(name+'_'+n,mb.mesh(n,bevel));scene.collection.objects.link(o);o.location=loc;o.parent=root;return o
    L,W=S['L'],S['W'];NX=76;xs=[L*i/NX for i in range(NX+1)];body=MB();R=S['r'];AX=S['ax']
    def sec(x):
        top=lerp(S['top'],x);belt=min(lerp(S['belt'],x),top-.02);w=lerp(S['plan'],x)*W/2;low=lerp(S['low'],x);rw=w*lerp(S['roofw'],x);cab=max(0,min(1,(top-belt-.02)/.18))
        # Ristlõige: põhi, karp, uksejoon, vöö, akna ülaserv, katuse äär, katuse kesk
        mid=low+(belt-low)*.55;e=.5*cab+.12*(1-cab)
        P=[(0,low),(w*.86,low),(w*.955,low+.055),(w*.992,low+.17),(w,mid),(w*.988,belt-.07),(w*.968,belt)]
        gl=belt+(top-belt)*.80;Q=[(w*.955,belt+.012),(w+(rw-w)*.62,belt+(gl-belt)*.60),(rw+.012,gl),(rw*.955,top-(top-gl)*.42),(rw*.80,top-(top-gl)*.10),(rw*.40,top),(0,top+.004)]
        return P+Q
    win=S['win'];front,rear=S['shield'],S['tail'];sections=[sec(x) for x in xs]
    for (a,A),(b,B) in zip(zip(xs,sections),zip(xs[1:],sections[1:])):
        x=(a+b)/2
        for k in range(len(A)-1):
            m=pohi if k==0 else must if k==1 else varv
            if k in(7,8) and any(u<x<v for u,v in win):m=klaas
            if k in(10,11,12) and (front[0]<x<front[1] or rear and rear[0]<x<rear[1]):m=klaas
            if k in(7,8,9) and (front[0]+.10<x<front[1]-.02):m=must if k==9 else m
            for sg in(1,-1):
                f=[(a,sg*A[k][0],A[k][1]),(b,sg*B[k][0],B[k][1]),(b,sg*B[k+1][0],B[k+1][1]),(a,sg*A[k+1][0],A[k+1][1])];body.face(f if sg>0 else f[::-1],m,[(0,0)]*4,True)
    for x,A,flip in((xs[0],sections[0],1),(xs[-1],sections[-1],-1)):
        ring=[(x,p[0],p[1]) for p in A]+[(x,-p[0],p[1]) for p in A[::-1]]
        for k in range(len(A)-1):
            f=[(x,-A[k][0],A[k][1]),(x,A[k][0],A[k][1]),(x,A[k+1][0],A[k+1][1]),(x,-A[k+1][0],A[k+1][1])];m=must if k<2 else varv
            if flip<0 and rear is None and k in(7,8):m=klaas if S.get('backglass') else varv
            body.face(f[::-1] if flip>0 else f,m,[(0,0)]*4)
    o=obj(body,'Kere')
    import bmesh
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0015);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free()
    d=MB();hw=lambda x:lerp(S['plan'],x)*W/2
    for ax in AX:
        for sg in(1,-1):
            w=hw(ax);d.cyl(R+.055,.02,(ax,sg*(w-.004),R+.01),must,'Y',40);d.cyl(R+.035,.10,(ax,sg*(w-.045),R+.01),pohi,'Y',40)
    for sg,s in((1,sp),(-1,sv)):
        # laternad, suunatuled, peeglid, käepidemed, uksejooned
        for (x,y,z,sx,sy,sz) in S['lamp']:d.box((sx,sy,sz),(x,sg*y,z),tuli,(0,0,sg*S.get('lampturn',.35)))
        for (x,y,z,sx,sy,sz) in S['rearlamp']:d.box((sx,sy,sz),(x,sg*y,z),puna,(0,0,-sg*.12));d.box((sx*.9,sy*.96,.05),(x+.004,sg*y,z-sz/2-.03),s,(0,0,-sg*.12))
        x,y,z=S['lamp'][0][:3];d.box((.05,.05,.05),(x+.12,sg*(y+.10),z-.005),s)
        mx,mz=S['mirror'];d.box((.10,.17,S.get('mirrorh',.13)),(mx,sg*(hw(mx)+.10),mz),must if S.get('van') else varv);d.box((.012,.145,S.get('mirrorh',.13)-.025),(mx+.052,sg*(hw(mx)+.10),mz),klaas);d.box((.05,.07,.03),(mx,sg*(hw(mx)+.01),mz-.04),must)
        for x in S['doors']:
            lo=lerp(S['low'],x)+.10;be=lerp(S['belt'],x)-.02 if not S.get('van') or x<2.2 else lerp(S['top'],x)-.30
            d.box((.007,.006,be-lo),(x,sg*(hw(x)*.997),(be+lo)/2),must)
        for x in S['handles']:d.box((.16,.022,.026),(x,sg*(hw(x)+.004),lerp(S['belt'],x)-.13),varv if not S.get('van') else must)
        for x in S.get('pillars',()):
            be,to=lerp(S['belt'],x),lerp(S['top'],x);rw=hw(x)*lerp(S['roofw'],x);a=(x,sg*hw(x)*.962,be+.01);b=(x-.02,sg*(rw+.010),be+(to-be)*.80);d.tube(a,b,.030,must,8)
        if S.get('rails'):d.tube((S['rails'][0],sg*hw(2)*.66,lerp(S['top'],S['rails'][0])+.035),(S['rails'][1],sg*hw(2)*.66,lerp(S['top'],S['rails'][1])+.035),.014,kroom,10)
        if S.get('van'):
            d.box((.012,.62,.52),(L+.003,sg*.40,1.80),klaas);d.box((.02,.10,.03),(L+.01,sg*.09,1.16),must)
            if sg>0:d.box((.010,.012,1.95),(L+.003,0,1.45),must)
        if S.get('van'):d.box((2.2,.012,.022),(3.4,sg*(hw(3)+.002),1.02),must)
    for x0,x1,z,h in S.get('strips',()):
        # Must liist piki külge, järgib kere laiust.
        n=max(1,round((x1-x0)/.16))
        for sg in(1,-1):
            for i in range(n):
                a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;ya,yb=hw(a),hw(b);d.box((math.dist((a,ya),(b,yb))+.004,.028,h),((a+b)/2,sg*(ya+yb)/2,z),must,(0,0,sg*math.atan2(yb-ya,b-a)))
    for x,y,z,sx,sy,sz in S.get('corner',()):
        for sg,m in((1,sp),(-1,sv)):d.box((sx,sy,sz),(x,sg*y,z),m,(0,0,sg*.55))
    for x,z,sx,sy,sz in S.get('panels',()):d.box((sx,sy,sz),(x,0,z),must)
    f,b=S['plate'];zf=S['grille']
    d.box((.03,W*.50,.12),(S['nose']+.012,0,zf),must);d.box((.03,W*.62,.10),(S['nose']+.004,0,zf-.24),must);d.box((.018,.52,.112),(S['nose']-.012,0,f),mark);d.box((.018,.52,.112),(S.get('platex',L+.012),0,b),mark)
    for y in(-.16,.16):d.tube((S['shield'][0]+.02,y*2.2,lerp(S['top'],S['shield'][0])+.03),(S['shield'][0]+.10,y*2.2+.46,lerp(S['top'],S['shield'][0]+.10)+.03),.009,must,6)
    obj(d,'Osad',bevel=.006)
    for i,ax in enumerate(AX):
        for sg,n in((1,'P'),(-1,'V')):
            w=MB();t=.215;w.cyl(R,t,(0,0,0),kumm,'Y',36);w.cyl(R*.70,.012,(0,sg*(t/2+.002),0),must,'Y',32);w.cyl(R*.68,.014,(0,sg*(t/2+.003),0),velg if not S.get('van') else must,'Y',32)
            for k in range(S.get('spokes',5)):
                a=2*PI*k/S.get('spokes',5);w.box((R*.50,.020,R*.15),(math.cos(a)*R*.36,sg*(t/2+.012),math.sin(a)*R*.36),velg,(0,-a,0));aa=a+PI/S.get('spokes',5);w.box((R*.20,.006,R*.16),(math.cos(aa)*R*.50,sg*(t/2+.011),math.sin(aa)*R*.50),pohi,(0,-aa,0))
            w.cyl(R*.16,.03,(0,sg*(t/2+.012),0),velg,'Y',18);obj(w,'Ratas_%d%s'%(i,n),(ax,sg*(hw(ax)-.118),R))
    return root
# Kaubabuss: 5,9 m pikk, kõrge katus
car('Kaubabuss',dict(L=5.9,W=2.02,r=.345,ax=(1.02,4.62),van=1,nose=0,
 top=[(0,.98),(.12,1.10),(.80,1.26),(1.02,1.33),(1.80,2.36),(2.25,2.58),(2.8,2.64),(5.6,2.63),(5.9,2.58)],belt=[(0,.80),(.8,1.12),(1.2,1.28),(5.9,1.30)],plan=[(0,.80),(.16,.90),(.6,.975),(1.2,1.0),(5.6,1.0),(5.9,.972)],low=[(0,.34),(.4,.28),(5.4,.28),(5.9,.36)],roofw=[(0,.92),(1.0,.90),(1.9,.86),(2.6,.885),(5.9,.885)],
 win=[(1.32,2.18)],shield=(1.06,1.96),tail=None,lamp=[(.20,.80,.93,.26,.20,.17)],lampturn=.42,rearlamp=[(5.875,.93,1.22,.07,.10,.34)],mirror=(1.36,1.42),mirrorh=.34,doors=(1.28,2.24,3.62),handles=(2.06,3.42),plate=(.46,.62),grille=.78,spokes=6))
# Universaal: 4,7 m
car('Universaal',dict(L=4.69,W=1.83,r=.325,ax=(.92,3.62),nose=0,
 top=[(0,.66),(.10,.80),(.70,.945),(1.18,1.0),(1.95,1.385),(2.35,1.455),(3.4,1.45),(4.15,1.385),(4.46,1.18),(4.60,1.0),(4.69,.88)],belt=[(0,.60),(.7,.86),(1.2,.92),(3.6,.965),(4.3,.975),(4.69,.84)],plan=[(0,.72),(.14,.86),(.5,.96),(1.2,1.0),(3.8,1.0),(4.4,.955),(4.69,.86)],low=[(0,.26),(.5,.20),(4.2,.20),(4.69,.32)],roofw=[(0,.9),(1.2,.86),(2.1,.74),(3.4,.73),(4.3,.72),(4.69,.86)],
 win=[(1.42,4.16)],shield=(1.20,2.02),tail=(4.17,4.52),lamp=[(.25,.66,.70,.30,.20,.095)],rearlamp=[(4.575,.69,.86,.12,.22,.14)],mirror=(1.56,1.02),doors=(1.36,2.42,3.36),handles=(2.24,3.18),pillars=(2.42,3.36),rails=(2.05,4.05),plate=(.40,.72),grille=.60))
# Audi 100 Avanti (C4, 1991–94) mõõtude ja kujuga universaal, ilma tootjamärgita: politseiauto.
# blender --background --python tools/autod.py -- public/street/politsei.glb --ainult Avant
car('Avant',dict(eraldi=1,L=4.79,W=1.777,r=.317,ax=(.90,3.587),nose=0,
 top=[(0,.55),(.05,.64),(.14,.70),(.35,.80),(.60,.885),(1.0,.96),(1.24,.995),(1.60,1.185),(1.94,1.34),(2.26,1.395),(2.7,1.412),(3.1,1.408),(3.6,1.392),(3.95,1.368),(4.06,1.345),(4.32,1.155),(4.57,.965),(4.66,.90),(4.71,.80),(4.75,.60),(4.79,.54)],
 belt=[(0,.50),(.14,.64),(.6,.82),(1.24,.885),(2.5,.905),(3.6,.925),(4.3,.935),(4.6,.86),(4.72,.72),(4.79,.50)],
 plan=[(0,.74),(.06,.83),(.20,.915),(.5,.97),(1.0,.995),(1.5,1.0),(3.4,1.0),(4.0,.985),(4.5,.95),(4.70,.915),(4.79,.87)],
 low=[(0,.24),(.4,.19),(4.3,.20),(4.79,.31)],roofw=[(0,.90),(1.24,.87),(1.95,.75),(2.6,.73),(3.6,.72),(4.05,.715),(4.6,.80),(4.79,.88)],
 win=[(1.44,4.25)],shield=(1.26,1.97),tail=(4.07,4.56),lamp=[(.085,.555,.640,.13,.36,.125)],lampturn=.16,rearlamp=[(4.70,.60,.745,.07,.40,.185)],corner=[(.235,.790,.640,.17,.07,.115)],
 panels=[(4.722,.745,.04,.82,.175),(4.79,.47,.035,1.50,.10),(.004,.47,.035,1.28,.10),(.048,.645,.06,.66,.115),(4.07,1.352,.10,1.10,.018)],strips=[(.03,.56,.47,.10),(1.26,3.22,.475,.055),(3.95,4.78,.47,.10)],
 mirror=(1.66,.97),doors=(1.36,2.49,3.23),handles=(2.30,3.10),pillars=(2.50,3.30),rails=(2.15,3.92),plate=(.40,.745),platex=4.748,grille=.655,spokes=10))
# Väike luukpära: 4,0 m
car('Luukpara',dict(L=4.02,W=1.74,r=.305,ax=(.80,3.34),nose=0,
 top=[(0,.68),(.10,.82),(.55,.95),(.95,1.02),(1.62,1.40),(2.05,1.475),(2.9,1.455),(3.45,1.36),(3.80,1.10),(3.92,.96),(4.02,.82)],belt=[(0,.62),(.6,.88),(1.0,.94),(2.9,1.0),(3.6,1.02),(4.02,.80)],plan=[(0,.72),(.14,.87),(.5,.97),(1.1,1.0),(3.3,1.0),(3.8,.95),(4.02,.85)],low=[(0,.27),(.5,.21),(3.6,.21),(4.02,.33)],roofw=[(0,.9),(1.0,.86),(1.8,.75),(2.9,.74),(3.7,.74),(4.02,.86)],
 win=[(1.18,3.36)],shield=(.98,1.70),tail=(3.46,3.86),lamp=[(.25,.62,.74,.30,.18,.12)],rearlamp=[(3.865,.675,.92,.12,.17,.22)],mirror=(1.32,1.05),doors=(1.14,2.28),handles=(2.10,),pillars=(2.28,3.0),plate=(.42,.62),grille=.60))
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_yup=True);print('VALMIS',sum(len(o.data.polygons) for o in scene.objects if o.type=='MESH'),os.path.getsize(OUT))
if '--pilt' in sys.argv:
    S=scene;S.render.engine='BLENDER_EEVEE';S.render.resolution_x=1300;S.render.resolution_y=620;wl=bpy.data.worlds.new('W');S.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.6,.72,.88,1);su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3;su.rotation_euler=(.7,.3,.4);S.collection.objects.link(su)
    g=MB();g.box((60,60,.02),(0,0,-.01),mat('maa',(.2,.2,.2),.9));me=bpy.data.objects.new('maa',g.mesh('maa'));S.collection.objects.link(me)
    for i,n in enumerate(('Kaubabuss','Universaal','Luukpara') if not ONLY else (ONLY,)):bpy.data.objects[n].location=(0,(i-1)*3.4 if not ONLY else 0,0)
    for k,(a,b) in enumerate((((-7,-6.5,2.6),(2.4,0,.8)),((12,-7.5,3),(2.4,0,.8))) if not ONLY else (((2.4,10,1.0),(2.4,0,.75)),((8.2,-4.6,1.9),(2.6,0,.7)),((-3.6,4.4,1.5),(2.0,0,.7)))):
        c=bpy.data.objects.new('C%d'%k,bpy.data.cameras.new('C%d'%k));S.collection.objects.link(c);c.location=a;c.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();c.data.lens=34 if not ONLY else (60,40,40)[k];S.camera=c;S.render.filepath=OUT.replace('.glb','_%d.png'%k);bpy.ops.render.render(write_still=True)
