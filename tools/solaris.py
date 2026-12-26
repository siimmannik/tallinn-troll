# Solaris Urbino IV 12 CNG (Tallinna Linnatransport), fotode järgi mõõdetud ja ise ehitatud.
# python tools/solaris_varvid.py
# blender --background --python tools/solaris.py -- troll3d [--pildid [kaust]] [--ainult esi,taga,…]
# Teljed: X = pikkus (nina x=0, saba x=12), +Y = parem külg (uksed), Z üles teepinnast.
# 18 m buss lõigatakse sellest failis src/joint.js: esiosa kuni x=9.55, tagaosa alates x=4.66.
import bpy,sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vork,nimeta
from vork import MB,Vector,Euler,Matrix,PI
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);TEX=os.path.join(OUT,'tekstuurid');SOL=os.path.join(TEX,'solaris')
bpy.ops.wm.read_factory_settings(use_empty=True);scene=vork.scene=bpy.context.scene
def mat(n,rgb,rough=.5,metal=0,emit=0,alpha=1,tex=None,temit=False,relief=False,cull=False):
    m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;m.use_backface_culling=cull
    def im(s):
        f=os.path.join(SOL,s+'.png');i=nt.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f if os.path.exists(f) else os.path.join(TEX,s+'.png'),check_existing=True);return i
    if tex:
        i=im(tex);nt.links.new(i.outputs[0],b.inputs['Base Color'])
        if temit:nt.links.new(i.outputs[0],b.inputs['Emission Color'])
        if relief:
            k=nt.nodes.new('ShaderNodeNormalMap');j=im(tex+'_n');j.image.colorspace_settings.name='Non-Color';nt.links.new(j.outputs[0],k.inputs['Color']);nt.links.new(k.outputs[0],b.inputs['Normal'])
            s=nt.nodes.new('ShaderNodeSeparateColor');j=im(tex+'_r');j.image.colorspace_settings.name='Non-Color';nt.links.new(j.outputs[0],s.inputs[0]);nt.links.new(s.outputs['Green'],b.inputs['Roughness'])
    if emit:
        if not temit:b.inputs['Emission Color'].default_value=(*rgb,1)
        b.inputs['Emission Strength'].default_value=emit
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    return m
# Nimed algavad nii, nagu src/paint.js, src/vehicle.js ja src/fleet.js neid otsivad.
valge=mat('Valge',(.84,.86,.87),.28);must=mat('Must_laik',(.006,.007,.009),.12)
kulgP=mat('Kulg_parem',(1,1,1),.3,tex='skulg_p',relief=True);kulgV=mat('Kulg_vasak',(1,1,1),.3,tex='skulg_v',relief=True);esi=mat('Kulg_esi',(1,1,1),.3,tex='sesi',relief=True);taga=mat('Kulg_taga',(1,1,1),.3,tex='staga',relief=True)
klaas=mat('Klaas_esi',(.5,.6,.62),.04,alpha=.07);kklaas=mat('Klaas_kulg',(.04,.05,.06),.05,alpha=.40)
plast=mat('Plast_must',(.018,.019,.021),.62);hall=mat('Hall',(.17,.18,.19),.6);hele=mat('Hele',(.62,.63,.63),.65);paneel=mat('Paneel',(.36,.38,.40),.7)
porand=mat('Porand',(1,1,1),.8,tex='porand');kangas=mat('Kangas',(1,1,1),.95,tex='skangas');koorik=mat('Iste_koorik',(.035,.038,.042),.5);kollane=mat('Kollane',(.93,.60,.02),.45);teras=mat('Teras',(.62,.63,.64),.30,.9)
kumm=mat('Kumm',(.014,.014,.015),.9);velg=mat('Velg_hall',(.33,.34,.35),.45,.6);tuli=mat('Esituli',(1,.97,.92),.2,0,5);paev=mat('Paevatuli',(.9,.96,1),.2,0,7);laats=mat('Laatern_klaas',(.30,.32,.34),.12,.8)
puna=mat('Tagatuli',(.75,.01,.012),.25,0,.8);pidur=mat('Pidurituli',(.75,.01,.012),.25,0,.8);tagur=mat('Tagurdustuli',(.9,.92,.95),.3,0,.1);suundV=mat('Suund_vasak',(1,.36,.01),.3,0,.2);suundP=mat('Suund_parem',(1,.36,.01),.3,0,.2)
silt=mat('Silt',(1,1,1),.4,0,1.6,tex='silt',temit=True);ekr=mat('Ekraan_spido',(.02,.02,.03),.3);ekr2=mat('Ekraan_info',(.02,.02,.03),.3);valgus=mat('Laevalgus',(1,.98,.94),.3,0,1.6)
roheline=mat('Nupp_roheline',(.05,.7,.2),.4,0,.8);punane=mat('Nupp_punane',(.8,.04,.03),.4,0,.5);sinine=mat('Aktsent',(.015,.10,.42),.5);valgen=mat('Nupp_valge',(.8,.82,.85),.4,0,.3);vahe=mat('Vahe',(.012,.013,.014),.8)
def obj(mb,name,loc=(0,0,0),bevel=0,parent=None,smooth=False,sharp=None):
    me=mb.mesh(name,bevel)
    if sharp:
        import bmesh
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0015);bm.to_mesh(me);bm.free()
        for p in me.polygons:p.use_smooth=True
        me.set_sharp_from_angle(angle=math.radians(sharp))
    o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);o.location=loc;o.parent=parent;return o
root=bpy.data.objects.new('Troll',None);scene.collection.objects.link(root)
HW=1.275;L=12.0;KATUS=3.25;SKIRT=.27;VOO=2.58;SERV=2.86;SY=1.105
DOORS=[(.60,1.84),(4.82,6.13),(9.68,10.94)];AX=(2.70,8.60);FL=.36;RR=.585
LOIGE=(9.55,4.66)   # 18 m: hitch.cut ja hitch.from-hitch.shift
D=.52;X0,X1=D,11.72
smooth=lambda t:(lambda t:t*t*(3-2*t))(max(0,min(1,t)))
def bottom(x):
    z=SKIRT
    for a in AX:
        d=abs(x-a)
        if d<RR:z=max(z,.475+math.sqrt(RR*RR-d*d))
    return z
door=lambda x:any(a-1e-6<=x<=b+1e-6 for a,b in DOORS)
def wall(z):
    if z<1.1:return HW
    if z<VOO:return HW-.045*((z-1.1)/1.48)**1.5
    return HW-.045-(HW-.045-SY)*(z-VOO)/(SERV-VOO)
# ---- küljed. Aken algab 1,20 m kõrgusel; postide kohal jookseb must klaasiäär, mille peal on kleebised.
AK0,AK1=1.20,2.36
POST={1:[(1.84,1.98),(3.26,3.38),(4.60,4.82),(6.13,6.26),(7.62,7.72),(9.50,9.68),(10.94,11.05),(11.62,X1)],-1:[(X0,.58),(2.05,2.15),(3.13,3.23),(4.56,4.74),(6.18,6.28),(7.63,7.73),(9.44,9.62),(9.98,X1)]}
xs={X0+i*(X1-X0)/60 for i in range(61)}|{c for d in DOORS for c in d}|{c for s in(1,-1) for q in POST[s] for c in q}|{a+RR*math.sin(t*PI/20) for a in AX for t in range(-10,11)}|set(LOIGE)
xs=sorted(round(v,4) for v in xs);xs=[v for i,v in enumerate(xs) if i==0 or v-xs[i-1]>.004]
shell=MB();glass=MB()
def sq(mb,x0,x1,z0a,z0b,z1,sg,m):
    P=lambda x,z:(x,sg*wall(z),z);U=lambda x,z:((1-x/12 if sg>0 else x/12),z/3.4)
    pts=[(x0,z0a),(x1,z0b),(x1,z1),(x0,z1)]
    if sg>0:pts=pts[::-1]
    mb.face([P(*p) for p in pts],m,[U(*p) for p in pts],True)
zu=[AK1,2.47,VOO,2.72,SERV];za=[AK0,1.5,1.8,2.1,AK1]
for sg,m in((1,kulgP),(-1,kulgV)):
    for a,b in zip(xs,xs[1:]):
        mid=(a+b)/2;op=sg>0 and door(mid)
        if op:sq(shell,a,b,SKIRT,SKIRT,FL-.01,sg,plast)
        else:
            u,v=bottom(a),bottom(b);t=1.10
            if max(u,v)<t-.02:sq(shell,a,b,u,v,t,sg,m);sq(shell,a,b,t,t,AK0,sg,m)
            else:sq(shell,a,b,u,v,AK0,sg,m)
            if any(p-1e-3<=mid<=q+1e-3 for p,q in POST[sg]):
                for q,r in zip(za,za[1:]):sq(shell,a,b,q,q,r,sg,m)
        for q,r in zip(zu,zu[1:]):sq(shell,a,b,q,q,r,sg,m)
    ed=[c for q in POST[sg] for c in q]
    if sg>0:ed=ed[1:-1]
    else:ed=ed[1:-1]
    for a,b in zip(ed[::2],ed[1::2]):
        if sg>0 and door((a+b)/2):continue
        for q,r in zip(za,za[1:]):sq(glass,a,b,q,q,r,sg,kklaas)
# ---- katus: ääred madalad, keskel gaasiballoonide kate
def hump(x):return smooth((x-2.0)/.85)*smooth((8.85-x)/.95)
def roofz(y,x):
    t=min(abs(y),SY)
    lo=SERV+.095*(1-(t/SY)**2.6);hi=3.12-(t-.93)/(SY-.93)*(3.12-SERV) if t>.93 else 3.12+(KATUS-3.12)*(1-(t/.93)**3)
    h=hump(x);return lo+(hi-lo)*h
ysr=[SY,1.02,.93,.86,.74,.55,.30,0];ys=ysr+[-y for y in ysr[-2::-1]]
rx=[X0,.9,1.4,1.9]+[2.0+.85*i/8 for i in range(1,9)]+[3.6,LOIGE[1]-.02,LOIGE[1],LOIGE[1]+.02,5.6,6.6,7.3,7.9]+[7.9+.95*i/8 for i in range(1,9)]+[LOIGE[0],10.3,11.0,X1]
for a,b in zip(rx,rx[1:]):
    for p,q in zip(ys,ys[1:]):shell.face([(a,p,roofz(p,a)),(b,p,roofz(p,b)),(b,q,roofz(q,b)),(a,q,roofz(q,a))],valge,[(0,0)]*4,True)
# ---- nina: lame esikülg ümarate nurkadega; klaasialune joon laskub ukse poole
N=36
def outline(i,n,e):
    t=-PI/2+PI*i/n;s,c=math.sin(t),math.cos(t);return math.copysign(abs(s)**(2/e),s),1-abs(c)**(2/e)
def rake(z):
    r=.055*(max(0,.5-z)/.23)**1.6
    if z>1:r+=.075*((z-1)/1.8)**1.2
    if z>2.79:r+=.16*((z-2.79)/.07)**2
    return r
def kalle(z):return smooth((z-.60)/.34)*(1-smooth((z-1.22)/.70))
def nose(i,z):
    f,dep=outline(i,N,3.4);w=wall(z);y=f*w;r=rake(z);zz=z-.115*(y/1.2)*kalle(z)
    ko=-.016 if z<=1.0 else 0     # plekk on klaasist veidi eespool
    return Vector((r+ko*(1-dep)+(D-r-ko*(1-dep))*dep,y,zz))
lv=[SKIRT,.34,.42,.52,.62,.72,.82,.92,1.0,1.004,1.08,1.16,1.24,1.5,1.8,2.1,2.32,2.42,2.52,2.66,2.79,2.825,SERV]
fg=MB();UE=lambda p:(.5-p.y/2.55,p.z/3.0)
for k in range(len(lv)-1):
    zm=(lv[k]+lv[k+1])/2
    for i in range(N):
        q=[nose(i,lv[k]),nose(i,lv[k+1]),nose(i+1,lv[k+1]),nose(i+1,lv[k])];ym=abs(q[0].y+q[3].y)/2
        m=valge if zm>2.79 and ym<1.0 else must if ym>1.165 else klaas if 1.16<zm<2.42 else esi
        (fg if m==klaas else shell).face([tuple(p) for p in q],m,[UE(p) for p in q],True)
top=[nose(i,SERV) for i in range(N+1)]
for j in range(4):
    u,v=j/4,(j+1)/4
    def dome(p,t):
        x=p.x+(D-p.x)*t;y=max(-SY,min(SY,p.y));return (x,y,SERV+(roofz(y,X0)-SERV)*math.sin(t*PI/2))
    for i in range(N):shell.face([dome(top[i],u),dome(top[i],v),dome(top[i+1],v),dome(top[i+1],u)],valge,[(0,0)]*4,True)
# ---- saba
def tail(i,z):
    f,dep=outline(i,N,4.2);kask=.55*max(0,z-VOO)**1.25;return Vector((12-.28*dep-.045*max(0,(z-1.1)/1.5)-kask*(1-dep)-(0 if z>.605 else -.0),f*wall(z),z))
tl=[SKIRT,.36,.45,.605,.72,.80,1.0,1.2,1.35,1.55,1.8,2.1,2.35,VOO,2.68,2.78,SERV];UT=lambda p:(.5+p.y/2.55,p.z/3.0)
for k in range(len(tl)-1):
    zm=(tl[k]+tl[k+1])/2
    for i in range(N):
        q=[tail(i,tl[k]),tail(i+1,tl[k]),tail(i+1,tl[k+1]),tail(i,tl[k+1])];ym=abs(q[0].y+q[1].y)/2
        shell.face([tuple(p) for p in q],valge if zm>VOO and ym>1.04 else must if ym>1.165 else taga,[UT(p) for p in q],True)
cap=[tail(i,SERV) for i in range(N+1)]
for i in range(N):
    l=lambda p:(X1,max(-SY,min(SY,p.y)),roofz(max(-SY,min(SY,p.y)),X1))
    shell.face([tuple(cap[i]),tuple(cap[i+1]),l(cap[i+1]),l(cap[i])],valge,[(0,0)]*4,True)
body=obj(shell,'Kere',parent=root,sharp=24);obj(glass,'Aknad',parent=root);obj(fg,'Esiklaas',parent=root)
# ---- vaheseinad katusekatte all: need katavad 18 m bussi lõikekohad lõõtsa kohal
s=MB()
for x,face in((LOIGE[0]-.004,1),(LOIGE[1]+.004,-1)):
    pts=[(x,y,roofz(y,x)-.004) for y in ys]+[(x,-1.20,2.62),(x,-1.20,2.50),(x,1.20,2.50),(x,1.20,2.62)]
    s.face(pts if face>0 else pts[::-1],valge,[(0,0)]*len(pts))
obj(s,'Vaheseinad',parent=root)
# ---- punkt nina pinnal ja selle normaal
def skin(y,z):
    col=[]
    for k in range(131):
        P=[nose(i,SKIRT+.02*k) for i in range(N+1)]
        for p,q in zip(P,P[1:]):
            if min(p.y,q.y)-1e-9<=y<=max(p.y,q.y)+1e-9:f=(y-p.y)/((q.y-p.y) or 1);col.append((p.z+(q.z-p.z)*f,p.x+(q.x-p.x)*f));break
    col.sort()
    for (z0,x0),(z1,x1) in zip(col,col[1:]):
        if z0<=z<=z1:return x0+(x1-x0)*(z-z0)/((z1-z0) or 1)
    return min(col,key=lambda c:abs(c[0]-z))[1]
def front(y,z):
    h=.03;n=Vector((-1,(skin(y+h,z)-skin(y-h,z))/(2*h),(skin(y,z+h)-skin(y,z-h))/(2*h))).normalized();return Vector((skin(y,z),y,z)),n
def lathe(mb,C,n,prof,m,seg=28):
    # pöördkeha: prof = [(raadius, kõrgus piki normaali)]
    R=n.to_track_quat('Z','Y').to_matrix()
    for (r0,h0),(r1,h1) in zip(prof,prof[1:]):
        for i in range(seg):
            a,b=2*PI*i/seg,2*PI*(i+1)/seg;P=lambda r,h,t:tuple(C+R@Vector((r*math.cos(t),r*math.sin(t),h)));mb.face([P(r0,h0,a),P(r0,h0,b),P(r1,h1,b),P(r1,h1,a)],m,[(0,0)]*4,True)
def tailx(y,z):
    P=[tail(i,z) for i in range(N+1)]
    for p,q in zip(P,P[1:]):
        if p.y<=y<=q.y:return p.x+(q.x-p.x)*(y-p.y)/((q.y-p.y) or 1)
d=MB()
for sg in(-1,1):
    # kaks ümarat LED-laternat: sisemine lähituli, välimine päevatule rõngaga; all udutuli
    for y,z,r,kind in((.865,.735,.060,0),(1.035,.745,.056,1)):
        C,n=front(sg*y,z);C=C+n*.002
        lathe(d,C,n,((r+.012,0),(r+.010,.012),(r,.016),(r-.004,.006)),plast);lathe(d,C,n,((r-.004,.006),(r*.55,-.004),(r*.42,.006),(.0004,.010)),laats)
        if kind==0:lathe(d,C,n,((r*.60,.004),(r*.50,.014),(.0004,.018)),tuli,24)
        else:lathe(d,C,n,((r*.94,.008),(r*.90,.013),(r*.72,.013),(r*.68,.004)),paev,32);lathe(d,C,n,((r*.40,.004),(.0004,.012)),laats,20)
    C,n=front(sg*1.135,.735);lathe(d,C,n,((.026,0),(.022,.010),(.0004,.014)),suundP if sg>0 else suundV,18)
    C,n=front(sg*.93,.49);lathe(d,C,n,((.040,-.004),(.038,.008),(.030,.004),(.0004,.010)),laats,22)
    C,n=front(sg*1.0,2.805);R=n.to_track_quat('X','Z').to_euler();d.box((.03,.085,.022),C+Vector((.02,0,.012)),plast);d.box((.02,.060,.014),C+Vector((.005,0,.012)),paev)
    # tagatuled: neli ümarat kummalgi pool, ülal kitsas lisapidurituli
    for y,m in((1.085,suundP if sg>0 else suundV),(.945,puna),(.805,tagur if sg<0 else pidur),(.665,pidur if sg<0 else puna)):
        x=tailx(y,.665);C=Vector((x-.004,sg*y,.665));n=Vector((1,sg*(tailx(y-.03,.665)-tailx(y+.03,.665))/.06,0)).normalized();lathe(d,C,n,((.066,0),(.063,.016),(.055,.012)),plast,22);lathe(d,C,n,((.056,.010),(.048,.020),(.0004,.026)),m,22)
    x=tail(4,2.50).x;d.box((.03,.20,.035),(tail(5,2.50).x-.005,sg*.98,2.50),pidur if sg>0 else suundV)
    # küljetuled, uksekaamerad
    for x in(2.02 if sg>0 else 1.92,):d.box((.075,.018,.055),(x,sg*(HW+.004),1.03),suundP if sg>0 else suundV)
    for x in((1.93,4.0,6.9,11.4) if sg>0 else (4.0,6.6,9.9,11.4)):d.box((.085,.014,.032),(x,sg*(HW+.005),.34),suundP if sg>0 else suundV)
    d.cyl(.034,.05,(.72,sg*(wall(2.50)+.01),2.50),valge,'Y',18);d.ball(.030,(.72,sg*(wall(2.50)+.035),2.495),plast,(1,1,1),14,8)
S=[(-2.4,3),(0,0)]
# väljalase, tagurduskaamera, antennid, katuseluugid
x=tail(9,2.73).x;d.cyl(.062,.16,(x-.03,-.56,2.735),plast,rot=(0,1.35,0),seg=22);d.cyl(.054,.165,(x-.029,-.56,2.735),vahe,rot=(0,1.35,0),seg=20);d.box((.07,.13,.06),(tail(N//2,2.64).x+.01,0,2.635),plast)
d.cyl(.05,.03,(1.25,.35,2.965),plast,seg=20);d.tube((1.25,.35,2.97),(1.45,.35,3.16),.006,plast,6);d.box((.34,.30,.05),(1.55,-.30,2.968),valge);d.box((.62,.60,.05),(10.2,0,2.965),valge);d.box((.5,.9,.06),(11.1,0,2.96),hall)
for x in(4.3,6.1):d.box((.012,1.5,.01),(x,0,3.248),hall)
obj(d,'Detailid',parent=root,sharp=35)
# numbrimärgid ja kleebised klaasil võtavad pildi esikülje kasutamata nurgast
s=MB();u0,u1,v0,v1=.5-.65/2.55,.5-.13/2.55,2.875/3,2.985/3
for x,y0,z,sg in((skin(0,.47)-.014,.26,.47,-1),(max(tail(i,.6).x for i in range(N+1))+.012,-.26,.595,1)):
    s.quad([(x,y0,z-.056),(x,-y0,z-.056),(x,-y0,z+.056),(x,y0,z+.056)],esi,((u0,v0),(u1,v0),(u1,v1),(u0,v1)));s.box((.012,.55,.13),(x-sg*.008,0,z),plast)
for k in range(3):
    y=1.045-.125*k;x=skin(y,1.11)-.004;c=(.5-(1.10-.13*k)/2.55,2.93/3);r=.052;pts=[(math.cos(2*PI*t/20),math.sin(2*PI*t/20)) for t in range(20)]
    s.face([(x-.006*0+(-a*r)*0+(skin(y-a*r,1.12)-.005-x),y-a*r,1.12+b*r) if False else (skin(y-a*r,1.12)-.005,y-a*r,1.12+b*r) for a,b in pts],esi,[(c[0]+a*.056/2.55,c[1]+b*.056/3) for a,b in pts])
obj(s,'Margid',parent=root)
v=MB()
def joon(pts,r=.0028,m=vahe):
    for a,b in zip(pts,pts[1:]):v.tube(a,b,r,m,5)
# must kummiliist klaasi all ja püstised liistud nurkades
joon([nose(i,1.16)+Vector((-.002,0,0)) for i in range(2,N-1)],.007,plast)
for sg in(-1,1):
    joon([Vector((x,sg*(SY+.002),SERV+.004)) for x in(.62,2.0)]+[Vector((x,sg*(SY+.002),SERV+.004)) for x in(4,6,8.8,11.7)],.006,hall)
    for x in(2.0,3.02,8.0,9.0):joon([Vector((x,y*sg,roofz(y,x)+.002)) for y in(.02,.3,.6,.85,.93,1.02,1.10)])
    pr=[(a+(RR-.005)*math.cos(PI*i/18),.475+(RR-.005)*math.sin(PI*i/18)) for a in AX for i in range(19)]
    for k in(0,19):
        for p,q in zip(pr[k:k+19],pr[k+1:k+19]):v.tube((p[0],sg*(HW+.002),p[1]),(q[0],sg*(HW+.002),q[1]),.014,plast,6)
joon([Vector((x,y,2.957 if abs(y)<.5 else 2.94)) for x,y in((9.4,-.75),(11.6,-.75))],.018,plast);joon([Vector((x,y,2.94)) for x,y in((9.4,.78),(11.6,.78))],.012,plast)
# lükandakende raamid klaasi peal
for sg,L_ in((1,((1.98,3.26),(6.26,7.62),(7.72,9.50))),(-1,((2.15,3.13),(3.23,4.56),(4.74,6.18),(6.28,7.63)))):
    for a,b in L_:
        y=lambda z:sg*(wall(z)+.003);z0,z1=1.98,2.33
        for p,q in(((a+.02,z0),(b-.02,z0)),((a+.02,z1),(b-.02,z1)),((a+.02,z0),(a+.02,z1)),((b-.02,z0),(b-.02,z1)),(((a+b)/2,z0),((a+b)/2,z1))):v.tube((p[0],y(p[1]),p[1]),(q[0],y(q[1]),q[1]),.011,plast,4)
obj(v,'Vahed',parent=root)
# ---- sihtsildid: ees, paremal ukse taga ja taga (ainult number)
s=MB();SY0=.98;n=10;z0,z1=2.505,2.755;o=Vector((-.006,0,0));P=lambda y,z:tuple(Vector((skin(y,z),y,z))+o)
for i in range(n):
    a,b=SY0-2*SY0*i/n,SY0-2*SY0*(i+1)/n;s.face([P(a,z0),P(b,z0),P(b,z1),P(a,z1)],silt,[(i/n,0),((i+1)/n,0),((i+1)/n,1),(i/n,1)],True)
y=lambda z:wall(z)+.005;s.quad([(4.72,y(2.38),2.38),(3.26,y(2.38),2.38),(3.26,y(2.562),2.562),(4.72,y(2.562),2.562)],silt)
x=max(tail(i,2.38).x for i in range(N+1))+.006;s.quad([(x+.004,-.20,2.29),(x+.004,.20,2.29),(x-.002,.20,2.47),(x-.002,-.20,2.47)],silt,((.005,0),(.165,0),(.165,1),(.005,1)))
obj(s,'Sihtsilt',parent=root)
w=MB()
def hari(y0,y1,z0,z1):
    n=8;pts=[(y0+(y1-y0)*i/n,z0+(z1-z0)*i/n) for i in range(n+1)]
    for p,q in zip(pts,pts[1:]):w.tube((skin(*p)-.022,*p),(skin(*q)-.022,*q),.010,plast,6)
for y0,z0,y1,z1,k in((-.72,1.13,.02,1.265,.55),(.88,.985,.06,1.165,.55)):
    w.cyl(.034,.05,(skin(y0,z0)-.02,y0,z0),plast,'X',18);ym,zm=y0+(y1-y0)*k,z0+(z1-z0)*k+.02;w.tube((skin(y0,z0)-.045,y0,z0),(skin(ym,zm)-.04,ym,zm),.013,plast,8);hari(y0+(y1-y0)*.18,y1+(y1-y0)*.35,z0+.06,z1+.075)
obj(w,'Kojamehed',parent=root)
# ---- peeglid: parem ripub kaarega nurga ees, vasak istub piilaril. Klaasil on mängu peeglipilt.
kest=mat('Peegli_kest',(.022,.023,.026),.55,cull=True);g=MB();PEEGEL={}
def korpus(C,w,h,dp,yaw,name):
    R=Euler((0,0,yaw)).to_matrix();n=7
    def ring(s,x):
        out=[]
        for cx,cz,a0 in((1,1,0),(-1,1,1),(-1,-1,2),(1,-1,3)):
            for t in range(4):a=(a0+t/3)*PI/2;r=.045;out.append(tuple(C+R@Vector((x,cx*(w/2*s-r)+math.cos(a)*r,cz*(h/2*s-r)+math.sin(a)*r))))
        return out
    rr=[ring(1,0),ring(1.02,-.03),ring(.98,-.55*dp),ring(.80,-dp)]
    for a,b in zip(rr,rr[1:]):
        for i in range(16):j=(i+1)%16;g.face([a[i],b[i],b[j],a[j]],kest,[(0,0)]*4,True)
    g.face(rr[-1][::-1],kest,[(0,0)]*16)
    a,b=ring(1,0),[tuple(C+R@Vector((-.006,*(R.inverted()@(Vector(p)-C)).yz*.93))) for p in ring(1,0)]
    for i in range(16):j=(i+1)%16;g.face([a[i],a[j],b[j],b[i]],kest,[(0,0)]*4,True)
    m=mat('Ekraan_peegel_'+name,(.02,.02,.03),.3);e=MB();f=lambda y,z:tuple(C+R@Vector((-.005,y,z)));W,H=w*.93/2,h*.93/2
    e.quad([f(-W,-H),f(W,-H),f(W,H),f(-W,H)],m);obj(e,'Ekr_peegel_'+name,parent=root)
korpus(Vector((.42,-1.485,2.14)),.285,.50,.16,.42,'V');korpus(Vector((-.28,1.335,2.14)),.285,.50,.16,-.72,'P')
def kaar(pts,rs,m):
    out=[];P=[Vector(p) for p in pts]
    for k in range(len(P)-1):
        p0,p1,p2,p3=(P[max(0,min(len(P)-1,k+j))] for j in(-1,0,1,2))
        for q in range(6):h=q/6;out.append((.5*((2*p1)+(p2-p0)*h+(2*p0-5*p1+4*p2-p3)*h*h+(3*p1-p0-3*p2+p3)*h**3),rs[k]+(rs[k+1]-rs[k])*h))
    out.append((P[-1],rs[-1]))
    for (a,r),(b,t) in zip(out,out[1:]):q=(b-a);g.cyl(r,q.length*1.04,(a+b)/2,m,seg=12,rot=q.to_track_quat('Z','Y').to_euler(),r2=t)
kaar([(.42,1.08,2.70),(.16,1.19,2.755),(-.12,1.27,2.75),(-.32,1.32,2.64),(-.37,1.345,2.44),(-.36,1.345,2.32)],(.045,.052,.062,.068,.070,.060),kest)
for z in(1.98,2.30):kaar([(.46,-1.21,z),(.36,-1.33,z),(.30,-1.44,z)],(.022,.026,.030),kest)
obj(g,'Peeglid',parent=root)
# ---- rattad: teraspöiad augurea ja mutritega; ees kumer, taga topeltratas sügava pöiaga
def wheel(name,x,y,dual):
    m=MB();sg=1 if y>0 else -1;N_=Vector((0,sg,0));O=Vector((0,0,0));e=.145
    prof=[(.0004,-.13),(.30,-.13),(.44,-.125),(.468,-.10),(.478,-.05),(.478,.09),(.466,e-.012),(.44,e),(.33,e-.004),(.298,e-.012)]
    lathe(m,O,N_,prof,kumm,40)
    if dual:lathe(m,Vector((0,-sg*.32,0)),N_,[(.30,-.14),(.44,-.14),(.478,-.09),(.478,.09),(.44,.14),(.30,.14)],kumm,28)
    lathe(m,O,N_,[(.406,e+.0005),(.400,e+.004),(.394,e+.0005)],plast,36)
    if dual:lathe(m,O,N_,[(.298,e-.012),(.292,e+.004),(.280,e-.01),(.262,.02),(.235,-.02),(.150,-.03),(.135,.03),(.125,.045),(.0004,.05)],velg,36);bz,br=-.028,.185
    else:lathe(m,O,N_,[(.298,e-.012),(.292,e+.004),(.280,e-.006),(.268,.06),(.245,.075),(.215,.115),(.150,.125),(.135,.145),(.120,.165),(.100,.172),(.0004,.174)],velg,36);bz,br=.120,.178
    for i in range(10):
        a=2*PI*i/10;m.cyl(.0145,.034,(br*math.cos(a),sg*(bz+.014),br*math.sin(a)),teras,'Y',6);a+=PI/10;r=.243 if not dual else .225;z=.080 if not dual else -.014
        m.cyl(.026,.012,(r*math.cos(a),sg*(z+.004),r*math.sin(a)),vahe,rot=(PI/2,0,0),seg=10)
    m.cyl(.07,.012,(0,sg*((.176) if not dual else .056),0),plast,'Y',20);m.cyl(.007,.05,(.262,sg*(e-.03),0),teras,'Y',8)
    return obj(m,name,(x,y,.478),parent=root)
for i,x in enumerate(AX):
    for sg,n in((1,'P'),(-1,'V')):wheel('Ratas_%d_%s'%(i,n),x,sg*(HW-.17),i==1)
arch=MB()
for a in AX:
    for sg in(1,-1):
        pr=[(a+RR*math.cos(PI*i/14),.475+RR*math.sin(PI*i/14)) for i in range(15)]
        for p,q in zip(pr,pr[1:]):arch.face([(p[0],sg*(HW-.012),p[1]),(q[0],sg*(HW-.012),q[1]),(q[0],sg*.57,q[1]),(p[0],sg*.57,p[1])],plast,[(0,0)]*4)
        arch.face([(p[0],sg*.57,p[1]) for p in pr]+[(a-RR,sg*.57,.2),(a+RR,sg*.57,.2)],plast,[(0,0)]*17)
        for q in(-1,1):arch.box((.012,.40,.16),(a+q*(RR+.02),sg*1.0,.33),plast)
arch.box((10.9,1.12,.05),(6.1,0,.30),plast)
for sg in(-1,1):
    for a,b in((.65,AX[0]-RR),(AX[0]+RR,AX[1]-RR),(AX[1]+RR,11.6)):arch.box((b-a-.05,.60,.05),((a+b)/2,sg*.85,.30),plast);arch.box((1.9,1.9,.24),(10.9,0,.36),plast)
obj(arch,'Koopad',parent=root)
# 18 m bussi numbri, märgi ja tüübi tükid (margid.py): nähtamatult väike leht, mille pildi mäng maha võtab
m=MB();m.quad([(6,0,.31),(6.001,0,.31),(6.001,.001,.31),(6,.001,.31)],mat('Margileht',(1,1,1),.5,tex='margid'),((0,0),(1,0),(1,1),(0,1)));obj(m,'Margileht',parent=root)
# ---- uksed: klaaspaarisuksed kollase kaldus käsipuuga
for n,(a,b) in enumerate(DOORS):
    for side_,x0,dr in(('a',a,1),('b',b,-1)):
        wd=(b-a)/2-.008;m=MB();h=2.035;c=dr*wd/2
        for dx in(.024,wd-.024):m.box((.048,.042,h),(dr*dx,0,h/2),plast)
        for z,t in((.045,.09),(h-.035,.07)):m.box((wd-.09,.042,t),(c,0,z),plast)
        m.quad([(dr*.046,.012,.085),(dr*(wd-.046),.012,.085),(dr*(wd-.046),.012,h-.065),(dr*.046,.012,h-.065)][::dr],kklaas)
        m.box((.012,.052,h-.02),(dr*(wd-.002),0,h/2),kumm)
        m.tube((dr*.07,-.055,1.22),(dr*(wd-.07),-.055,.86),.0155,kollane,10)
        for q in(.07,wd-.07):z=1.22-.36*(q-.07)/(wd-.14);m.tube((dr*q,-.055,z),(dr*q,-.012,z),.011,plast,8)
        obj(m,'Uks_%d%s'%(n,side_),(x0,HW-.045,FL),parent=root)
import solaris_salong,solaris_kabiin
M=dict(plast=plast,hall=hall,hele=hele,paneel=paneel,porand=porand,kangas=kangas,koorik=koorik,kollane=kollane,teras=teras,kklaas=kklaas,ekr=ekr,ekr2=ekr2,punane=punane,valgen=valgen,valgus=valgus,roheline=roheline,sinine=sinine,must=must,vahe=vahe,kumm=kumm,silt=silt)
G=dict(HW=HW,FL=FL,DOORS=DOORS,AX=AX,POST=POST,wall=wall,LOIGE=LOIGE,AK0=AK0,AK1=AK1,RR=RR)
SEATS=solaris_salong.build(obj,mat,M,root,G)
solaris_kabiin.build(obj,mat,M,root,G)
for k,(x,y,z,f) in enumerate(SEATS):
    o=bpy.data.objects.new('Koht_%d'%k,None);scene.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,0 if f>0 else PI);o.parent=root
nimeta.salvesta(os.path.join(OUT,'solaris.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'solaris.glb'),export_format='GLB',export_yup=True,export_image_format='WEBP',export_image_quality=86)
print('VALMIS kohti',len(SEATS),'kolmnurki',sum(len(p.vertices)-2 for o in scene.objects if o.type=='MESH' for p in o.data.polygons),{o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in scene.objects if o.type=='MESH' and len(o.data.polygons)>1500})
if '--pildid' in A:
    i=A.index('--pildid');P=os.path.abspath(A[i+1]) if len(A)>i+1 and not A[i+1].startswith('--') else OUT;os.makedirs(P,exist_ok=True)
    only=A[A.index('--ainult')+1].split(',') if '--ainult' in A else None
    g=MB();g.box((80,80,.02),(0,0,-.01),hall);obj(g,'Maa')
    wl=bpy.data.worlds.new('W');scene.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1);wl.node_tree.nodes['Background'].inputs[1].default_value=.9
    su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3.2;su.rotation_euler=(.7,-.35,.5);scene.collection.objects.link(su)
    scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1100;scene.render.resolution_y=620;scene.eevee.taa_render_samples=24;scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
    def shot(n,a,b,f,ortho=0):
        if only and n not in only:return
        cm=bpy.data.objects.new(n,bpy.data.cameras.new(n));scene.collection.objects.link(cm);cm.location=a;cm.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();cm.data.lens=f;cm.data.clip_start=.03;scene.camera=cm
        if ortho:cm.data.type='ORTHO';cm.data.ortho_scale=ortho
        scene.render.filepath=os.path.join(P,n+'.png');bpy.ops.render.render(write_still=True)
    shot('esi',(-5.2,6.0,1.9),(3.6,-.2,1.55),35);shot('esi2',(-5.6,-5.4,1.7),(3.4,.3,1.55),35);shot('taga',(17.6,6.6,2.4),(8.4,0,1.5),35);shot('otse',(-7,0,1.5),(0,0,1.55),50)
    shot('parem',(6,20,1.7),(6,0,1.7),35,13);shot('vasak',(6,-20,1.7),(6,0,1.7),35,13);shot('kabiin',(1.74,-.61,1.86),(-6,-.54,-.04),17);shot('kabiin2',(1.95,-.25,2.0),(.8,-.65,1.15),20);shot('salong',(9.2,.1,1.95),(0,.15,1.55),17);shot('salong2',(3.0,.05,1.9),(11,0,1.2),17)
