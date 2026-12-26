# Škoda 14Tr (Tallinn 1983–2015) mängu jaoks, avalike fotode ja tehnilise kirjelduse järgi.
# blender --background --python tools/troll14.py -- troll3d [--pildid]
# Teljed nagu failis troll3d.py: X = pikkus (nina x=0), +Y = parem külg (uksed), Z üles teepinnast.
import bpy,sys,os,math,bmesh
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vork,nimeta,alusraam as alus
from vork import MB,Vector,Euler,Matrix,PI
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);TEX=os.path.join(OUT,'tekstuurid')
bpy.ops.wm.read_factory_settings(use_empty=True);scene=vork.scene=bpy.context.scene
def mat(n,rgb,rough=.5,metal=0,emit=0,alpha=1,tex=None,temit=False,relief=False):
    if n in bpy.data.materials:return bpy.data.materials[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    def im(s,raw=False):
        i=nt.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(TEX,tex+s+'.png'),check_existing=True)
        if raw:i.image.colorspace_settings.name='Non-Color'
        return i
    if tex:
        i=im('');nt.links.new(i.outputs[0],b.inputs['Base Color'])
        if temit:nt.links.new(i.outputs[0],b.inputs['Emission Color'])
        if relief:
            k=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(im('_n',1).outputs[0],k.inputs['Color']);nt.links.new(k.outputs[0],b.inputs['Normal'])
            s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(im('_r',1).outputs[0],s.inputs[0]);nt.links.new(s.outputs['Green'],b.inputs['Roughness'])
    if emit:
        if not temit:b.inputs['Emission Color'].default_value=(*rgb,1)
        b.inputs['Emission Strength'].default_value=emit
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    return m
valge=mat('Valge',(.76,.77,.75),.36);sinine=mat('Sinine',(.042,.352,.672),.36);kulgP=mat('Kulg_parem',(1,1,1),.3,tex='k14_p',relief=True);kulgV=mat('Kulg_vasak',(1,1,1),.3,tex='k14_v',relief=True)
hallk=mat('Alus_katus',(.36,.41,.45),.55);klaas=mat('Klaas_esi',(.5,.6,.6),.04,alpha=.06);kklaas=mat('Klaas_kulg',(.28,.33,.33),.05,alpha=.16)
kumm=mat('Kumm',(.014,.014,.015),.9);tihend=mat('Tihend',(.013,.013,.014),.75);plast=mat('Plast_must',(.02,.021,.023),.6);hall=mat('Hall',(.22,.23,.24),.6)
teras=mat('Teras',(.66,.67,.68),.28,1);velg=mat('Velg',(.36,.33,.27),.6,.4);valget=mat('Toru_valge',(.74,.74,.71),.4);oranz=mat('Toru_oranz',(.86,.20,.028),.42)
nahk=mat('Istmenahk',(1,1,1),.42,tex='nahk14');porand=mat('Porand',(1,1,1),.85,tex='porand14');lam=mat('Laminaat',(1,1,1),.55,tex='laminaat14');lagi=mat('Lagi',(.70,.69,.63),.5);paneel=mat('Paneel',(1,1,1),.5,tex='paneel14')
tuli=mat('Esituli',(1,.93,.78),.2,0,4);puna=mat('Tagatuli',(.72,.012,.012),.25,0,.8);pidur=mat('Pidurituli',(.72,.012,.012),.25,0,.8);suundV=mat('Suund_vasak',(1,.36,.01),.3,0,.2);suundP=mat('Suund_parem',(1,.36,.01),.3,0,.2);tagurd=mat('Tagurdustuli',(.9,.92,.95),.3,0,.1)
valgus=mat('Laevalgus',(1,.94,.80),.3,0,1.3);silt=mat('Silt',(1,1,1),.4,0,1.5,tex='silt',temit=True);ekr2=mat('Ekraan_info',(.02,.02,.03),.3)
must=mat('Must_laik',(.010,.011,.012),.35);liist=mat('Liistpruun',(.16,.034,.026),.55)
def obj(mb,name,loc=(0,0,0),bevel=0,parent=None,smooth=False):
    me=mb.mesh(name,bevel)
    o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);o.location=loc;o.parent=parent;return o
L=11.34;HW=1.25;FL=.86;TOP=2.97;EAVE=2.66
DOORS=[(.80,1.80),(4.52,5.82),(8.72,9.98)];AX=(2.64,8.06)
WR=[(1.98,3.12),(3.22,4.36),(5.98,7.12),(7.22,8.36),(10.12,10.98)];WL=[(.78,1.80)]+[(1.98+i*1.24,3.12+i*1.24) for i in range(7)]
W0,W1=1.50,2.50
root=bpy.data.objects.new('Troll',None);scene.collection.objects.link(root)
def wall(z):return HW-.012*max(0,(z-1.4))**1.5-(.006 if z<.5 else 0)
def bottom(x):
    z=.33
    for a in AX:
        d=abs(x-a)
        if d<.58:z=max(z,.44+math.sqrt(.3364-d*d))
    return z
X0,X1=.60,11.06
inside=lambda x,l:any(a-1e-6<=x<=b+1e-6 for a,b in l)
shell=MB();glass=MB();fr=MB()
xs=sorted({round(v,3) for v in [X0+i*(X1-X0)/90 for i in range(91)]+[c for l in(DOORS,WR,WL) for d in l for c in d]+[a+.58*math.sin(t*PI/18) for a in AX for t in range(-9,10)]})
def sq(mb,x0,x1,z0a,z0b,z1,sg,m):
    U=lambda x,z:((1-x/L if sg>0 else x/L),z/3.2);pts=[(x0,z0a),(x1,z0b),(x1,z1),(x0,z1)]
    if sg>0:pts=pts[::-1]
    mb.face([(x,sg*wall(z),z) for x,z in pts],m,[U(*p) for p in pts],True)
for sg,m,win in((1,kulgP,WR),(-1,kulgV,WL)):
    for a,b in zip(xs,xs[1:]):
        mid=(a+b)/2;op=sg>0 and inside(mid,DOORS)
        if not op:
            za,zb=bottom(a),bottom(b);lo=max(za,zb,.95)
            sq(shell,a,b,za,zb,lo,sg,m);sq(shell,a,b,lo,lo,W0,sg,m)
            if not inside(mid,win):
                for q,r in((W0,2.0),(2.0,W1)):sq(shell,a,b,q,q,r,sg,m)
        for q,r in((W1 if not op else 2.54,2.58),(2.58,EAVE)):sq(shell,a,b,q,q,r,sg,m)
    # aknad ümarate nurkadega kummitihendis, ülaosas lükandklaas
    for a,b in win:
        y=lambda z:sg*wall(z);r=.085;n=7;pts=[]
        for cx,cz,s0 in((b-r,W1-r,0),(a+r,W1-r,1),(a+r,W0+r,2),(b-r,W0+r,3)):
            for k in range(n+1):t=(s0+k/n)*PI/2;pts.append((cx+r*math.cos(t),cz+r*math.sin(t)))
        def grow(p,e):
            x,z=p;cx,cz=(a+b)/2,(W0+W1)/2;return (x+math.copysign(min(e,abs(x-cx)),x-cx),z+math.copysign(min(e,abs(z-cz)),z-cz))
        def corner(p):
            # Nurkade täide: kaare punktile vastav ristkülikukujulise ava nurk
            x,z=p;return (b if x>b-r+1e-6 else a if x<a+r-1e-6 else x,W1 if z>W1-r-1e-6 else W0 if z<W0+r+1e-6 else z)
        N_=len(pts)
        for k in range(N_):
            p,q=pts[k],pts[(k+1)%N_];o=.012*sg
            P=lambda v,d=0:(v[0],y(v[1])+d,v[1])
            if k%(n+1)!=n:
                cx,cz=(b if (p[0]+q[0])/2>(a+b)/2 else a),(W1 if (p[1]+q[1])/2>(W0+W1)/2 else W0)
                T=[p,q,(cx,cz)];T=T if sg>0 else T[::-1]
                shell.face([P(v) for v in T],m,[((1-v[0]/L if sg>0 else v[0]/L),v[1]/3.2) for v in T],True)
            i0,i1=grow(p,-.026),grow(q,-.026);o0,o1=grow(p,.018),grow(q,.018)
            for g in([P(o0,o),P(o1,o),P(i1,o),P(i0,o)],[P(i0,o),P(i1,o),P(i1,-.030*sg),P(i0,-.030*sg)],[P(o0),P(o1),P(o1,o),P(o0,o)]):
                fr.face(g if sg<0 else g[::-1],tihend,[(0,0)]*4,True)
        w=b-a
        def gl(x0,x1,z0,z1,d):glass.quad([(x0,y(z0)-d*sg,z0),(x1,y(z0)-d*sg,z0),(x1,y(z1)-d*sg,z1),(x0,y(z1)-d*sg,z1)][::-sg],kklaas)
        if w<.9:gl(a,b,W0,W1,.012)
        else:
            gl(a,b,W0,2.13,.012);gl(a,(a+b)/2+.02,2.13,W1,.012);gl((a+b)/2-.02,b,2.13,W1,.026)
            fr.box((w-.02,.026,.034),((a+b)/2,y(2.13)-.010*sg,2.13),tihend);fr.box((.030,.030,.36),((a+b)/2,y(2.3)-.016*sg,2.31),tihend);fr.box((.018,.02,.09),((a+b)/2+.05,y(2.3)-.040*sg,2.30),teras)
obj(fr,'Aknaraamid',parent=root)
# ---- katus: ümar serv ja kergelt kumer lagi
def rib():
    out=[];c=.24
    for k in range(7):t=k/6*PI/2;out.append((wall(EAVE)-c*(1-math.cos(t)),EAVE+.225*math.sin(t)))
    y0,z0=out[-1]
    for k in range(1,9):y=y0*(1-k/8);out.append((y,z0+(TOP-z0)*(1-(y/y0)**2)))
    return out+[(-y,z) for y,z in out[-2::-1]]
R=rib();rx=[X0+i*(X1-X0)/16 for i in range(17)]
for a,b in zip(rx,rx[1:]):
    for (p,z0),(q,z1) in zip(R,R[1:]):shell.face([(a,p,z0),(b,p,z0),(b,q,z1),(a,q,z1)],valge if max(z0,z1)<EAVE+.12 else hallk,[(0,0)]*4,True)
# ---- esiosa: peaaegu lame, ümarate nurkadega; tuuleklaas kaldub tahapoole
N=26
def outline(i,n,e):
    t=-PI/2+PI*i/n;s,c=math.sin(t),math.cos(t);return math.copysign(abs(s)**(2/e),s),1-abs(c)**(2/e)
def edge(z):
    # Poollaius ja nina kaugus kõrgusel z
    if z<=EAVE:w=wall(z)
    else:w=next((y0+(y1-y0)*(z-z0)/(z1-z0+1e-9) for (y0,z0),(y1,z1) in zip(R[:8],R[1:8]) if z0<=z<=z1),R[7][0])
    x=.075-.055*min(1,max(0,(z-.33)/1.0)) if z<1.36 else .020+.150*((z-1.36)/1.2) if z<2.56 else .170+.42*((z-2.56)/.38)**2.2
    return w,x
def nose(i,z):
    f,dep=outline(i,N,4.6);w,x=edge(z);return Vector((x+(X0-x)*dep,f*w,z))
lv=[.33,.50,.72,.95,1.06,1.22,1.36,1.46,1.50,1.75,2.0,2.25,2.46,2.52,2.60,EAVE,2.74,2.80,2.85]
fg=MB()
def fmat(z,c):
    if z<.95:return sinine
    if 1.50<z<2.46:return klaas if c<.985 else valge
    return hallk if z>EAVE+.12 else valge
for k in range(len(lv)-1):
    for i in range(N):
        z=(lv[k]+lv[k+1])/2;c=abs(i+.5-N/2)/(N/2);m=fmat(z,c);(fg if m==klaas else shell).face([nose(i,lv[k]),nose(i+1,lv[k]),nose(i+1,lv[k+1]),nose(i,lv[k+1])],m,[(0,0)]*4,True)
def roofz(y):
    y=abs(y)
    for (y0,z0),(y1,z1) in zip(R[:15],R[1:15]):
        if y1-1e-6<=y<=y0+1e-6:return z0+(z1-z0)*(y0-y)/(y0-y1+1e-9)
    return EAVE if y>1 else TOP
def lid(ring,X,sgn):
    # Otsa ülemisest servast katuse kaareni
    def mid(p,t):
        z=max(roofz(p.y),p.z);return Vector((p.x+(X-p.x)*t,p.y,p.z+(z-p.z)*math.sin(t*PI/2)))
    for a,b in zip(ring,ring[1:]):
        for t0,t1 in((0,.35),(.35,.7),(.7,1)):
            f=[mid(a,t0),mid(b,t0),mid(b,t1),mid(a,t1)];shell.face(f if sgn>0 else f[::-1],hallk,[(0,0)]*4,True)
lid([nose(i,2.85) for i in range(N+1)],X0,1)
# ---- tagaosa
def tail(i,z):
    f,dep=outline(i,N,5.2);w,_=edge(z);x=L-.02-.05*max(0,(z-1.0)/1.6)-(.30*((z-2.60)/.25)**2 if z>2.6 else 0);return Vector((x-(x-X1)*dep,f*w,z))
tl=[.33,.55,.75,.95,1.2,1.46,1.56,1.9,2.2,2.46,2.56,2.6,EAVE,2.72,2.78,2.85]
tg=MB()
for k in range(len(tl)-1):
    z=(tl[k]+tl[k+1])/2
    for i in range(N):
        c=abs((tail(i,1.9).y+tail(i+1,1.9).y)/2);m=sinine if z<.95 else klaas if 1.56<z<2.46 and c<.84 else valge if z<EAVE+.1 else hallk
        (tg if m==klaas else shell).face([tail(i,tl[k]),tail(i,tl[k+1]),tail(i+1,tl[k+1]),tail(i+1,tl[k])],kklaas if m==klaas else m,[(0,0)]*4,True)
TG=max(abs(tail(i,1.9).y) for i in range(N+1) if abs((tail(i,1.9).y+tail(min(N,i+1),1.9).y)/2)<.84 or abs((tail(i,1.9).y+tail(max(0,i-1),1.9).y)/2)<.84)
lid([tail(i,2.85) for i in range(N+1)],X1,-1)
body=obj(shell,'Kere',parent=root);bm=bmesh.new();bm.from_mesh(body.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0015);bm.to_mesh(body.data);bm.free()
obj(glass,'Aknad',parent=root);obj(fg,'Esiklaas',parent=root);obj(tg,'Tagaklaas',parent=root)
def skin(y,z,f=nose,n=N):
    P=[f(i,z) for i in range(n+1)]
    for p,q in zip(P,P[1:]):
        if min(p.y,q.y)-1e-9<=y<=max(p.y,q.y)+1e-9:return p.x+(q.x-p.x)*(y-p.y)/((q.y-p.y) or 1)
    return P[0].x
# ---- nina detailid
d=MB();v=MB()
def joon(pts,r=.0032,m=tihend,seg=6):
    for a,b in zip(pts,pts[1:]):v.tube(a,b,r,m,seg)
F_=lambda y,z,o=0:Vector((skin(y,z)-o,y,z));T_=lambda y,z,o=0:Vector((skin(y,z,tail)+o,y,z))
ys=[-1.16+2.32*i/24 for i in range(25)]
for z in(1.485,2.475):joon([F_(y,z,-.002) for y in ys],.017)
for y in(-1.165,1.165):joon([F_(y,z,-.002) for z in(1.485,1.7,2.0,2.3,2.475)],.017)
d.box((.05,.052,1.0),(.105,0,1.98),tihend,(0,.125,0))
joon([F_(y,.955,.001) for y in ys],.007,liist);joon([F_(y,1.40,.001) for y in ys],.006,liist);joon([F_(y,2.60,.001) for y in ys],.006,liist)
# suur luuk esiklaasi all ja selle hinged
joon([F_(y,1.335,.0005) for y in ys if abs(y)<1.0]);joon([F_(y,.975,.0005) for y in ys if abs(y)<1.0])
for s in(-1,1):
    joon([F_(s*.98,z,.0005) for z in(.975,1.1,1.2,1.335)]);d.box((.02,.10,.035),(skin(s*.6,1.335)-.004,s*.6,1.335),hall)
for s in(-1,1):
    # kandilised tuled kroomraamis, suunatuli nurgas
    y=s*.86;x=skin(y,.80);d.box((.05,.235,.150),(x+.005,y,.80),teras);d.box((.05,.205,.122),(x-.003,y,.80),tuli);d.box((.052,.006,.122),(x-.0045,y+.03*s,.80),plast)
    y=s*1.06;x=skin(y,.80);d.box((.05,.115,.150),(x+.010,y,.80),suundP if s>0 else suundV,(0,0,s*.42))
    d.cyl(.034,.03,(skin(s*1.08,2.56),s*1.08,2.565),suundP if s>0 else suundV,'X',14)
# must kaitseraud ees ja taga
def raud(f,g):
    for i in range(0,N):
        a,b=f(i,.5),f(i+1,.5);q=[[(p.x-g*o,p.y*k,z) for o,k,z in((.055,1.012,.56),(.068,1.016,.50),(.068,1.016,.40),(.045,1.010,.345),(-.02,1,.335),(-.02,1,.57))] for p in(a,b)]
        for k in range(6):h=[q[0][k],q[0][(k+1)%6],q[1][(k+1)%6],q[1][k]];d.face(h if g>0 else h[::-1],plast,[(0,0)]*4,k<4)
raud(nose,1);raud(tail,-1)
d.box((.03,.34,.10),(-.045,0,.45),must);d.ball(.035,(-.055,0,.455),hall,(1,1,1),12,8)
# Numbrimärki Tallinna 14Tr-il ees ei ole (trollide üle peab arvet omanik); selle asemel on vasakul pardanumber
def alfa(n,tex):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.join(TEX,tex+'.png'),check_existing=True)
    nt.links.new(t.outputs[0],b.inputs['Base Color']);nt.links.new(t.outputs[1],b.inputs['Alpha']);b.inputs['Roughness'].default_value=.4;m.surface_render_method='BLENDED';return m
nr=MB();nm=alfa('Number','number14');Q=[.98-.40*k/6 for k in range(7)]
for k in range(6):nr.quad([(skin(Q[k],1.03)-.005,Q[k],1.03),(skin(Q[k+1],1.03)-.005,Q[k+1],1.03),(skin(Q[k+1],1.19)-.005,Q[k+1],1.19),(skin(Q[k],1.19)-.005,Q[k],1.19)],nm,((k/6,0),((k+1)/6,0),((k+1)/6,1),(k/6,1)))
obj(nr,'Number_ees',parent=root)
# liinisilt klaasi kohal
d.box((.06,1.30,.135),(skin(0,2.535)-.004,0,2.538),tihend)
s=MB();xk=skin(0,2.535)-.0375
s.quad([(xk,-.60,2.485),(xk,.60,2.485),(xk+.004,.60,2.592),(xk+.004,-.60,2.592)][::-1],silt,((1,1),(0,1),(0,0),(1,0)));obj(s,'Sihtsilt',parent=root)
# kojamehed (mäng joonistab liikuvad ise)
w=MB()
for y0 in(-.62,.62):w.tube((.02,y0,1.50),(.10,y0-.42,2.05),.010,plast)
obj(w,'Kojamehed',parent=root)
# välispeeglid torude otsas
for sg,nm,C in((-1,'V',Vector((.02,-1.43,2.00))),(1,'P',Vector((-.04,1.40,2.08)))):
    E_=Euler((0,.04,.36 if sg<0 else -.62));Rm=E_.to_matrix();P=lambda x,y,z:C+Rm@Vector((x,y,z))
    d.box((.07,.215,.375),C,plast,E_);e=MB();e.quad([P(.0365,-.092,-.170),P(.0365,.092,-.170),P(.0365,.092,.170),P(.0365,-.092,.170)],mat('Ekraan_peegel_'+nm,(.02,.02,.03),.3),((0,0),(1,0),(1,1),(0,1)));obj(e,'Ekr_peegel_'+nm,parent=root)
    for z in(-.12,.14):d.tube(P(-.02,-sg*.02,z),(skin(sg*1.16,2.03+z)+.06,sg*1.19,2.03+z),.011,plast,10)
# ---- saba: luuk, redel, tuled, köied ja püüdurid
for z in(1.545,2.475):joon([T_(-TG+2*TG*i/12,z,-.002) for i in range(13)],.016)
for y in(-TG,TG):joon([T_(y,z,-.002) for z in(1.545,1.8,2.2,2.475)],.016)
joon([T_(y,.955,.001) for y in ys],.007,liist);joon([T_(y,1.42,.001) for y in ys],.006,liist)
joon([T_(-.74,1.00),T_(.74,1.00),T_(.74,1.37),T_(-.74,1.37),T_(-.74,1.00)],.004);d.box((.02,.14,.03),(skin(0,1.05,tail)+.008,0,1.05),teras)
for k in range(8):d.box((.014,.50,.014),(skin(.35,1.2,tail)+.004,.38,1.10+k*.032),plast,(0,.6,0))
for sg in(-1,1):
    for z,m in((1.30,suundP if sg>0 else suundV),(1.17,pidur),(1.04,puna)):d.box((.05,.16,.115),(skin(sg*.98,z,tail)+.008,sg*.98,z),hall);d.box((.05,.140,.098),(skin(sg*.98,z,tail)+.014,sg*.98,z),m)
    d.cyl(.045,.03,(skin(sg*.80,.80,tail)+.01,sg*.80,.80),tagurd,'X',18);d.cyl(.032,.03,(skin(sg*1.08,2.56,tail)+.006,sg*1.08,2.56),puna,'X',14)
    # köied varrastest püüduriteni
    y=sg*.46;d.cyl(.085,.07,(L+.045,y,1.42),hall,'X',20);d.cyl(.065,.09,(L+.05,y,1.42),plast,'X',20);d.tube((L+.06,y,1.48),(L-.30,sg*.30,3.02),.006,plast,6)
for y in(-1.04,-.80):d.tube((L+.035,y,1.55),(L-.12,y,2.80),.013,hall,8)
for k in range(5):z=1.62+k*.27;x=L+.035-.155*(z-1.55)/1.25;d.tube((x,-1.04,z),(x,-.80,z),.010,hall,8)
for sg in(1,-1):
    for x in((3.7,6.3,10.35) if sg>0 else (3.3,6.2,9.9)):d.box((.085,.018,.04),(x,sg*(HW+.004),1.02),suundP if sg>0 else suundV)
    d.box((.03,.03,.09),(1.90,sg*(HW+.012),1.20),suundP if sg>0 else suundV)
# ---- katus: kastid, käigurajad, sarvealused
for (x,y,w_,l,h) in((2.6,0,1.35,1.5,.17),(8.6,0,1.45,2.0,.20),(10.2,.35,.6,.5,.14)):
    z=TOP+h/2-.03;d.box((l,w_,h),(x,y,z),hallk)
    for k in range(int(l/.16)):d.box((.02,w_*.96,.02),(x-l/2+.1+k*.16,y,z+h/2+.006),hall)
for y in(-.62,.62):
    d.box((7.6,.22,.025),(6.0,y,TOP-.005),hall)
    for k in range(26):d.box((.012,.22,.012),(2.35+k*.29,y,TOP+.012),hallk)
PB=5.75
d.box((.95,1.15,.10),(PB,0,TOP+.04),hall)
for y in(-.3,.3):d.cyl(.13,.14,(PB,y,TOP+.13),hall,seg=20);d.cyl(.09,.20,(PB,y,TOP+.16),plast,seg=18);d.box((.16,.10,.08),(PB,y,TOP+.22),teras)
for k in range(7):x=1.2+k*1.5;joon([(x,y,z+.002) for y,z in R[1:-1]],.0035)
for sg in(-1,1):joon([(x,sg*(R[0][0]-.005),EAVE+.02) for x in(.7,11.0)],.009,hall)
obj(d,'Detailid',bevel=.004,parent=root);obj(v,'Vahed',parent=root)
# ---- rattad: kaheksa poldiga terasvelg
def wheel(name,x,y,dual):
    m=MB();sg=1 if y>0 else -1;t=.54 if dual else .27;r=.49
    m.cyl(r,t-.05,(0,-sg*(t/2-.135),0),kumm,'Y',44)
    for s_ in(-1,1):m.cyl(r-.03,.026,(0,-sg*(t/2-.135)+s_*(t/2-.013),0),kumm,'Y',44)
    for k in range(44):a=2*PI*k/44;m.box((.030,t-.07,.014),(math.cos(a)*(r+.001),-sg*(t/2-.135),math.sin(a)*(r+.001)),kumm,(0,-a+PI/2,0))
    y0=sg*.128;m.cyl(.300,.02,(0,y0,0),velg,'Y',40);m.cyl(.262,.022,(0,y0+sg*.001,0),plast,'Y',40);m.cyl(.245,.030,(0,y0+sg*(.004 if not dual else -.004),0),velg,'Y',36)
    hub=.05 if not dual else .085;m.cyl(.105,hub,(0,y0+sg*(.015+hub/2),0),velg,'Y',26);m.cyl(.080,.02,(0,y0+sg*(.015+hub),0),plast,'Y',22)
    for k in range(10):a=2*PI*k/10;m.cyl(.015,.034,(.160*math.cos(a),y0+sg*.022,.160*math.sin(a)),teras,'Y',6)
    for k in range(8):a=2*PI*(k+.5)/8;m.cyl(.026,.012,(.213*math.cos(a),y0+sg*.017,.213*math.sin(a)),plast,'Y',12)
    return obj(m,name,(x,y,.49),parent=root)
for i,x in enumerate(AX):
    for sg,n in((1,'P'),(-1,'V')):wheel('Ratas_%d_%s'%(i,n),x,sg*(HW-.155),i==1)
arch=MB()
for a in AX:
    for sg in(1,-1):
        pr=[(a+.58*math.cos(PI*i/14),.44+.58*math.sin(PI*i/14)) for i in range(15)]
        for p,q in zip(pr,pr[1:]):arch.face([(p[0],sg*(HW-.01),p[1]),(q[0],sg*(HW-.01),q[1]),(q[0],sg*.60,q[1]),(p[0],sg*.60,p[1])],plast,[(0,0)]*4)
        arch.face([(p[0],sg*.60,p[1]) for p in pr],plast,[(0,0)]*15)
        arch.box((.012,.34,.30),(a+.60,sg*1.06,.36),kumm)
# ---- põhja all nagu 9Tr-il: must põhi, raam, jäik LIAZ esisild ja vedav Rába sild (nii on andmetes), üks veomootor kardaaniga.
# Õhkvedrud ning kastide, pudelite ja torude koht on tavapärane, mitte teada.
M_=alus.ained(lambda n,c,r=.5,k=0:kumm if n=='Kumm' else mat(n,c,r,k));po=M_['pohi'];XA,XB=.62,10.92;KOOP=[(a-.585,a+.585) for a in AX]
arch.box((XB-XA,1.18,.03),((XA+XB)/2,0,.795),po)
for q in(-1,1):
    e=[XA]+[c for p in sorted(KOOP+([(a-.03,b+.03) for a,b in DOORS] if q>0 else [])) for c in p]+[XB]
    for u,v in zip(e[::2],e[1::2]):
        if v-u<.05:continue
        arch.box((v-u,.65,.03),((u+v)/2,q*.905,.60),po);arch.box((v-u,.02,.22),((u+v)/2,q*.585,.70),po)
        for x in(u+.012,v-.012):arch.box((.02,.62,.24),(x,q*.905,.49),po)
for a,b in DOORS:arch.box((b-a+.04,.60,.012),((a+b)/2,.94,.362),po);arch.box((b-a+.06,.02,.45),((a+b)/2,.625,.585),po) # astme tagasein: alt ei paista salongi
alus.raam(arch,M_,XA,XB,.50,.71,1.02,[(a-.75,a+.75) for a in AX]+[(5.0,6.2)],.56)
for f,xi,s_,off in((nose,XA+.02,1,.035),(tail,XB-.02,-1,-.035)):
    Y=[-1.17+2.34*k/12 for k in range(13)];X=[skin(y,.45,f)+off for y in Y]
    for (y0,x0),(y1,x1) in zip(zip(Y,X),zip(Y[1:],X[1:])):arch.face([(x0,y0,.40),(x1,y1,.40),(xi,y1,.40),(xi,y0,.40)],po,[(0,0)]*4);arch.face([(x0,y0,.40),(x1,y1,.40),(x1,y1,.60),(x0,y0,.60)],po,[(0,0)]*4)
    arch.box((.02,2.34,.42),(xi,0,.60),po)
alus.esisild(arch,M_,AX[0],.49,HW-.155,True);alus.veosild(arch,M_,AX[1],.49,HW-.155,0,True,.69)
alus.veomootor(arch,M_,5.02,6.08,0,.525,.205);alus.kardaan(arch,M_,(6.15,0,.525),(AX[1]-.31,0,.49))
for x,l in((3.90,1.10),(5.20,1.15),(6.55,1.05)):alus.kast(arch,M_,(x,-.88,.435),(l,.50,.29),-1)
alus.kast(arch,M_,(9.35,-.88,.45),(1.0,.50,.26),-1);alus.kast(arch,M_,(3.85,.88,.45),(.95,.46,.26),1);alus.kast(arch,M_,(6.50,.90,.45),(.95,.44,.26),1)
arch.box((.26,.24,.22),(9.30,.12,.60),M_['raud']);arch.cyl(.10,.34,(9.62,.12,.60),M_['raud'],'X',14)
for y in(-.13,.13):alus.pudel(arch,M_,(4.05,y,.56),.105,.80)
for y in(-.36,.36):alus.voolik(arch,[(3.35,y,.76),(5.0,y,.74),(7.3,y,.74)],.014,M_['tolm'],5)
alus.konks(arch,M_,XB+.18,.45,1)
obj(arch,'Koopad',parent=root)
# ---- uksed: kaks lehte, kaks klaasi kummaski
uks=mat('Uks_varv',(.76,.77,.75),.36);uks2=mat('Uks_varv_sinine',(.042,.352,.672),.36);HU=2.12
for n,(a,b) in enumerate(DOORS):
    for side,x0,dr in(('a',a,1),('b',b,-1)):
        wd=(b-a)/2-.006;m=MB();c=dr*wd/2;w_=wd-.15;g0,g1,g2,g3=.62,1.00,1.07,1.98
        m.box((wd,.034,.53),(c,0,.265),uks2);m.box((wd,.034,g0-.53),(c,0,(.53+g0)/2),uks)
        for dx in(.0375,wd-.0375):m.box((.075,.034,HU-g0),(dr*dx,0,(HU+g0)/2),uks)
        for z0,z1 in((g1,g2),(g3,HU)):m.box((wd-.15,.034,z1-z0),(c,0,(z0+z1)/2),uks)
        for z0,z1 in((g0,g1),(g2,g3)):
            m.box((w_,.010,z1-z0),(c,0,(z0+z1)/2),kklaas)
            for q in(z0+.012,z1-.012):m.box((w_+.02,.044,.026),(c,0,q),tihend)
            for q in(-1,1):m.box((.026,.044,z1-z0),(c+q*(w_/2-.003),0,(z0+z1)/2),tihend)
        m.box((.034,.040,HU),(dr*(wd-.004),0,HU/2),tihend);m.box((.014,.044,HU),(dr*.006,0,HU/2),tihend);m.box((wd,.044,.03),(c,0,.015),tihend)
        m.tube((dr*(wd-.10),-.055,.75),(dr*(wd-.10),-.055,1.55),.014,oranz)
        obj(m,'Uks_%d%s'%(n,side),(x0,HW-.03,.40),parent=root)
# ---- kontaktvardad
for n,y in(('V',-.3),('P',.3)):
    m=MB();Lv=6.2
    m.tube((0,0,0),(1.1,0,0),.042,hallk,12);m.tube((1.0,0,0),(3.4,0,0),.034,hallk,12);m.tube((3.3,0,0),(Lv,0,0),.025,hallk,12);m.box((.2,.05,.10),(Lv+.02,0,.03),plast);m.box((.16,.035,.05),(Lv+.02,0,.095),teras)
    for q in(-1,1):m.tube((-.25,q*.07,-.01),(.65,q*.035,.02),.022,teras,10)
    obj(m,'Varras_'+n,(PB,y,TOP+.29),parent=root)
# ---- salong
i=MB();XB=2.02
i.box((8.95,1.86,.02),(6.52,-.27,FL-.01),porand,uv=.8);i.box((1.35,.68,.02),(1.35,.32,FL-.01),porand,uv=.8)
for a,b in((1.80,4.52),(5.82,8.72),(9.98,11.0)):i.box((b-a,.54,.02),((a+b)/2,.93,FL-.01),porand,uv=.8)
for x in(3.8,5.3,6.7):
    i.box((.72,.62,.004),(x,0,FL+.002),porand,uv=.7)
    for e in(-1,1):i.box((.016,.64,.007),(x+e*.365,0,FL+.003),teras);i.box((.74,.016,.007),(x,e*.315,FL+.003),teras)
i.box((10.3,1.80,.03),(5.9,0,2.80),lagi)
for sg in(-1,1):
    i.box((10.3,.40,.03),(5.9,sg*1.04,2.70),lagi,(-sg*.52,0,0));i.box((10.2,.05,.05),(5.9,sg*1.195,2.565),lam,uv=1)
    for k in range(6):i.box((.62,.15,.05),(2.75+k*1.45,sg*.62,2.775),valget);i.box((.58,.12,.02),(2.75+k*1.45,sg*.62,2.745),valgus)
for x in(4.1,7.0,9.4):i.box((.75,.62,.035),(x,0,2.775),hall);i.box((.66,.53,.02),(x,0,2.755),lagi);i.box((.16,.03,.03),(x,0,2.735),plast)
for x in(2.9,5.6,8.3):i.box((.016,1.80,.012),(x,0,2.782),teras)
for sg,win in((-1,WL),(1,WR)):
    for a,b in([(XB,11.0)] if sg<0 else [(1.82,4.50),(5.84,8.70),(10.0,11.0)]):
        i.box((b-a,.02,W0-FL-.03),((a+b)/2,sg*(HW-.045),(W0+FL)/2-.01),lam,uv=1);i.box((b-a,.05,.02),((a+b)/2,sg*(HW-.05),W0-.015),teras)
        ws=[q for q in win if q[0]>a-.05 and q[1]<b+.1];cuts=[a]+[c for q in ws for c in q]+[b]
        for c,e in zip(cuts[::2],cuts[1::2]):
            if e-c>.02:i.box((e-c,.02,1.03),((c+e)/2,sg*(HW-.045),2.0),lam,uv=1)
    for a in AX:i.box((1.24,.60,.17),(a,sg*.93,FL+.085),porand,uv=.8);i.box((1.26,.015,.18),(a,sg*.625,FL+.09),teras)
# astmed ustes, servad kollased
kol=mat('Kollane',(.86,.52,.03),.6)
for a,b in DOORS:
    w=b-a;c=(a+b)/2
    for z,y0,y1 in((.40,.96,1.24),(.63,.68,.96)):i.box((w,y1-y0,.03),(c,(y0+y1)/2,z-.015),porand,uv=.8);i.box((w,.035,.008),(c,y1-.02,z+.003),kol)
    i.box((w,.015,.23),(c,.955,.515),lam,uv=1);i.box((w,.015,.23),(c,.675,.745),lam,uv=1);i.box((w,.035,.008),(c,.655,FL+.004),kol)
    for x in(a-.008,b+.008):i.box((.016,.58,.50),(x,.94,.61),lam,uv=1);i.box((.03,.05,2.1),(x,HW-.06,1.48),tihend)
    i.box((w+.1,.22,.16),(c,1.10,2.62),lam,uv=1)
i.box((.03,2.36,.70),(11.0,0,1.20),lam,uv=1);i.box((.10,1.9,.06),(10.95,0,1.53),teras)
obj(i,'Salong',bevel=.003,parent=root)
# istmed: vormitud põhi ja seljatugi nahkkattega, valge torukaar
SEATS=[];s=MB()
def seat(x,y,z=FL,face=1):
    n=6;W=.205
    def pad(prof,th):
        for (x0,z0),(x1,z1) in zip(prof,prof[1:]):
            D=Vector((-(z1-z0),0,x1-x0)).normalized()
            for k in range(n):
                y0,y1=-W+2*W*k/n,-W+2*W*(k+1)/n;b=lambda q:.018*(1-(abs(q)/W)**4)
                def P(X,Z,q,o):h=b(q)+o if o==0 else o;return (x+face*(X+D.x*h),y+q,z+Z+D.z*h)
                uv=[(y0*2,x0+z0),(y1*2,x0+z0),(y1*2,x1+z1),(y0*2,x1+z1)]
                f=[P(x0,z0,y0,0),P(x0,z0,y1,0),P(x1,z1,y1,0),P(x1,z1,y0,0)];s.face(f[::-1] if face>0 else f,nahk,uv[::-1] if face>0 else uv,True)
                f=[P(x0,z0,y0,-th),P(x0,z0,y1,-th),P(x1,z1,y1,-th),P(x1,z1,y0,-th)];s.face(f if face>0 else f[::-1],nahk,uv if face>0 else uv[::-1],True)
            for e in(-1,1):
                q=e*W;g=[(x+face*X+face*D.x*o,y+q,z+Z+D.z*o) for X,Z,o in((x0,z0,0),(x1,z1,0),(x1,z1,-th),(x0,z0,-th))];s.face(g if e*face>0 else g[::-1],nahk,[(0,0)]*4,True)
    pad([(-.235,.415),(-.215,.440),(-.10,.445),(.05,.435),(.165,.430)],.05);pad([(.175,.50),(.205,.62),(.235,.78),(.262,.90),(.262,.94)],.045)
    X=lambda q:x+face*q
    for e in(-1,1):
        q=y+e*.212;p=[(X(-.20),q,z+.01),(X(-.17),q,z+.385),(X(.15),q,z+.385),(X(.22),q,z+.52),(X(.295),q,z+.93)]
        for a,b in zip(p,p[1:]):s.tube(a,b,.0125,valget,8)
        s.tube((X(.16),q,z+.385),(X(.20),q,z+.01),.0125,valget,8)
    s.tube((X(.295),y-.212,z+.93),(X(.302),y-.17,z+.985),.0125,valget,8);s.tube((X(.302),y-.17,z+.985),(X(.302),y+.17,z+.985),.0125,valget,8);s.tube((X(.302),y+.17,z+.985),(X(.295),y+.212,z+.93),.0125,valget,8)
    SEATS.append((x,y,z,face))
for x in(3.62,4.38,5.14,5.90,6.66,7.36):
    for y in(-.98,-.54):seat(x,y)
for x in(3.58,4.22):seat(x,.98)
for x in(6.35,7.08):
    for y in(.98,.54):seat(x,y)
for x,y in((2.70,-.98),(2.70,.98),(8.14,-.98),(8.14,.98)):seat(x,y,FL+.17)
for x in(9.15,9.88,10.60):
    for y in(-.98,-.54):seat(x,y)
for y in(.10,.54,.98):seat(10.62,y)
obj(s,'Istmed',parent=root)
p=MB()
for x,y in((2.10,.36),(3.30,.38),(4.46,.70),(5.88,.70),(5.88,-.30),(3.30,-.30),(8.66,.62),(8.45,-.30),(10.04,.62),(7.45,.32)):
    p.tube((x,y,FL),(x,y,2.79),.0165,oranz,12);p.cyl(.030,.02,(x,y,FL+.01),teras,seg=14);p.box((.05,.05,.05),(x,y,2.12),plast)
for y in(-.30,.34):
    p.tube((2.2,y,2.12),(9.9,y,2.12),.0155,oranz,10)
    for x in(3.3,4.9,6.6,8.2,9.6):p.tube((x,y,2.12),(x,y,2.79),.011,oranz,8)
for a,b in DOORS:
    for x in(a+.03,b-.03):p.tube((x,.70,1.72),(x,1.16,1.50),.015,oranz,10);p.tube((x,1.16,1.50),(x,1.16,.70),.015,oranz,10)
for x,y in((3.30,.38),(5.88,.70),(8.66,.62)):p.box((.10,.085,.19),(x,y-.06,1.72),kol);p.box((.06,.004,.05),(x,y-.104,1.75),plast)
obj(p,'Postid',parent=root)
import kabiin14
kabiin14.build(dict(obj=obj,mat=mat,root=root,FL=FL,skin=skin,lam=lam,lagi=lagi,porand=porand,paneel=paneel,plast=plast,tihend=tihend,hall=hall,teras=teras,nahk=nahk,kklaas=kklaas,valget=valget,oranz=oranz,ekr2=ekr2,valgus=valgus))
for k,(x,y,z,f) in enumerate(SEATS):
    o=bpy.data.objects.new('Koht_%d'%k,None);scene.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,0 if f>0 else PI);o.parent=root
nimeta.salvesta(os.path.join(OUT,'troll14.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'troll14.glb'),export_format='GLB',export_yup=True,export_image_format='WEBP',export_image_quality=86)
print('VALMIS',sum(len(o.data.polygons) for o in scene.objects if o.type=='MESH'),'istmeid',len(SEATS))
if '--pildid' in A:
    g=MB();g.box((80,80,.02),(0,0,-.01),hall);obj(g,'Maa')
    wl=bpy.data.worlds.new('W');scene.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1);wl.node_tree.nodes['Background'].inputs[1].default_value=.9
    su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3.2;su.rotation_euler=(.7,.35,.5);scene.collection.objects.link(su)
    for o in scene.objects:
        if o.name.startswith('Varras'):o.rotation_euler=(0,-.36,0)
        if o.name in('Uks_0a','Uks_0b'):o.rotation_euler=(0,0,-1.4 if o.name[-1]=='a' else 1.4)
    scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1100;scene.render.resolution_y=620;scene.view_settings.view_transform='AgX'
    def shot(n,a,b,f):
        cm=bpy.data.objects.new(n,bpy.data.cameras.new(n));scene.collection.objects.link(cm);cm.location=a;cm.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();cm.data.lens=f;cm.data.clip_start=.03;scene.camera=cm
        scene.render.filepath=os.path.join(OUT,n+'.png');bpy.ops.render.render(write_still=True)
    shot('v_esi',(-5.2,5.6,1.8),(3.2,0,1.4),35);shot('v_taga',(17,-6.5,3.4),(7.6,0,1.4),35);shot('v_kabiin',(1.66,-.60,2.16),(0,-.50,1.55),15);shot('v_salong',(10.3,.25,2.42),(3,0,1.7),18)
