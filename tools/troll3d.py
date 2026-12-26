# Škoda 32Tr (Tallinn) mängu jaoks, TLT ja ERR-i fotode järgi.
# blender --background --python tools/troll3d.py -- troll3d [--pildid]
# Teljed: X = pikkus (nina x=0, saba x=12), +Y = parem külg (uksed), Z üles teepinnast.
import bpy,sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vork,nimeta,alusraam as alus
from vork import MB,Vector,Euler,Matrix,PI
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);TEX=os.path.join(OUT,'tekstuurid')
bpy.ops.wm.read_factory_settings(use_empty=True);scene=vork.scene=bpy.context.scene
def mat(n,rgb,rough=.5,metal=0,emit=0,alpha=1,tex=None,temit=False,relief=False):
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if tex:
        i=nt.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(TEX,tex+'.png'),check_existing=True);nt.links.new(i.outputs[0],b.inputs['Base Color'])
        if temit:nt.links.new(i.outputs[0],b.inputs['Emission Color'])
        if relief:
            def im(s):
                i=nt.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(TEX,tex+s+'.png'),check_existing=True);i.image.colorspace_settings.name='Non-Color';return i
            k=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(im('_n').outputs[0],k.inputs['Color']);nt.links.new(k.outputs[0],b.inputs['Normal'])
            s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(im('_r').outputs[0],s.inputs[0]);nt.links.new(s.outputs['Green'],b.inputs['Roughness'])
    if emit:
        if not temit:b.inputs['Emission Color'].default_value=(*rgb,1)
        b.inputs['Emission Strength'].default_value=emit
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    return m
valge=mat('Valge',(.86,.87,.88),.28);sinine=mat('Sinine',(.007,.215,.62),.3);must=mat('Must_laik',(.006,.007,.009),.12)
kulgP=mat('Kulg_parem',(1,1,1),.3,tex='kulg_p',relief=True);kulgV=mat('Kulg_vasak',(1,1,1),.3,tex='kulg_v',relief=True)
klaas=mat('Klaas_esi',(.5,.6,.62),.04,alpha=.07);kklaas=mat('Klaas_kulg',(.05,.07,.08),.05,alpha=.38)
plast=mat('Plast_must',(.018,.019,.021),.62);pult=mat('Pult',(.042,.045,.05),.7);hall=mat('Hall',(.17,.18,.19),.6);hele=mat('Hele',(.62,.63,.63),.65)
puit=mat('Puit',(1,1,1),.7,tex='puit');kangas=mat('Kangas',(1,1,1),.95,tex='kangas');kollane=mat('Kollane',(.93,.56,.02),.5);teras=mat('Teras',(.66,.67,.68),.28,1)
kumm=mat('Kumm',(.014,.014,.015),.9);velg=mat('Velg_hall',(.33,.34,.35),.45,.6);tuli=mat('Esituli',(1,.96,.88),.2,0,5);paev=mat('Paevatuli',(.9,.96,1),.2,0,7)
puna=mat('Tagatuli',(.75,.01,.012),.25,0,.8);pidur=mat('Pidurituli',(.75,.01,.012),.25,0,.8);suundV=mat('Suund_vasak',(1,.36,.01),.3,0,.2);suundP=mat('Suund_parem',(1,.36,.01),.3,0,.2)
silt=mat('Silt',(1,1,1),.4,0,1.6,tex='silt',temit=True);ekr=mat('Ekraan_spido',(.02,.02,.03),.3);ekr2=mat('Ekraan_info',(.02,.02,.03),.3);valgus=mat('Laevalgus',(1,.97,.9),.3,0,1.6)
roheline=mat('Nupp_roheline',(.05,.7,.2),.4,0,.8);punane=mat('Nupp_punane',(.8,.04,.03),.4,0,.5);merevaik=mat('Nupp_kollane',(1,.5,.03),.4,0,.7);valgen=mat('Nupp_valge',(.8,.82,.85),.4,0,.3)
def obj(mb,name,loc=(0,0,0),bevel=0,parent=None,smooth=False):
    me=mb.mesh(name,bevel)
    if smooth:
        for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);o.location=loc;o.parent=parent;return o
HW=1.275;TOP=3.26
root=bpy.data.objects.new('Troll',None);scene.collection.objects.link(root)
DOORS=[(1.0,2.02),(4.78,6.08),(9.72,10.98)];AX=(2.75,8.70);FL=.36
def bottom(x):
    z=.30
    for a in AX:
        d=abs(x-a)
        if d<.60:z=max(z,.49+math.sqrt(.36-d*d)*.98)
    return z
door=lambda x:any(a-1e-6<=x<=b-1e-6 for a,b in DOORS)
# ---- küljed
X0,X1=.9,11.72
xs=sorted({round(v,3) for v in [X0+i*(X1-X0)/110 for i in range(111)]+[c for d in DOORS for c in d]+[a+.6*math.sin(t*PI/18) for a in AX for t in range(-9,10)]})
shell=MB();glass=MB()
PILL=[2.12,3.42,4.68,6.18,7.42,8.66,9.62,11.08]
# seina läbilõige: kergelt sissepoole kaldu ülaosas ja ümar katuseserv
def wall(z):
    if z<1:return HW
    if z<2.45:return HW-.035*((z-1)/1.45)**1.5
    return HW-.035-.10*((z-2.45)/.65)**2
def sq(mb,x0,x1,z0a,z0b,z1,sg,m,uv=True):
    P=lambda x,z:(x,sg*wall(z),z)
    U=lambda x,z:((1-x/12 if sg>0 else x/12),z/3.4)
    pts=[(x0,z0a),(x1,z0b),(x1,z1),(x0,z1)]
    if sg<0:pts=pts[::1]
    else:pts=pts[::-1]
    mb.face([P(*p) for p in pts],m,[U(*p) for p in pts],True)
zu=[2.42,2.6,2.78,2.94,3.1]
for sg,m in((1,kulgP),(-1,kulgV)):
    for a,b in zip(xs,xs[1:]):
        mid=(a+b)/2;op=sg>0 and door(mid)
        if not op:
            za,zb=bottom(a),bottom(b)
            sq(shell,a,b,za,zb,max(za,zb,1.0) if max(za,zb)>1 else 1.0,sg,m)
            if mid>11.1:
                for q,r in((1.0,1.5),(1.5,2.0),(2.0,2.42)):sq(shell,a,b,q,q,r,sg,m)
        for q,r in zip(zu,zu[1:]):sq(shell,a,b,q,q,r,sg,m)
    edges=[.9,2.02]+[p for p in PILL if p>2.05]
    for a,b in zip(edges,edges[1:]):
        if sg>0 and door((a+b)/2):continue
        if sg<0 and a<2:pass
        for q,r in((1.0,1.35),(1.35,1.7),(1.7,2.05),(2.05,2.42)):sq(glass,a+.0,b,q,q,r,sg,kklaas)
    fr=MB()
    for p in PILL+[.95]:
        if sg>0 and any(a+.1<p<b-.1 for a,b in DOORS):continue
        fr.box((.09,.05,1.46),(p,sg*(HW-.045),1.71),plast)
    for z in(1.02,2.40):
        for a,b in((.9,11.12),):
            if sg<0 or z>2:fr.box((b-a,.05,.07),((a+b)/2,sg*(HW-.05),z),plast)
            else:
                cuts=[.9]+[c for d in DOORS for c in d]+[11.12]
                for c,d in zip(cuts[::2],cuts[1::2]):fr.box((d-c,.05,.07),((c+d)/2,sg*(HW-.05),z),plast)
    obj(fr,'Raam_%d'%sg,parent=root)
# ---- katus: kaar külgseinte vahel
def roofz(y,x):
    t=abs(y)/(HW-.135);return 3.1+(TOP-3.1)*(1-t**3.2)
ys=[-(HW-.135)*math.cos(PI*i/16) for i in range(17)]
rx=[.9+i*(X1-.9)/24 for i in range(25)]
for a,b in zip(rx,rx[1:]):
    for p,q in zip(ys,ys[1:]):shell.face([(a,p,roofz(p,a)),(b,p,roofz(p,b)),(b,q,roofz(q,b)),(a,q,roofz(q,a))][::-1],valge,[(0,0)]*4,True)
# ---- esiosa: ülevalt vaadates superellips, küljelt tahapoole kaldu
N=28
def outline(i,n,a,e):
    t=-PI/2+PI*i/n;s,c=math.sin(t),math.cos(t)
    return math.copysign(abs(s)**(2/e),s),1-abs(c)**(2/e)   # y osakaal, kaugus ninast
def nose(i,z):
    f,dep=outline(i,N,.9,3.1);w=wall(min(z,3.1))
    y=f*w;sweep=.26*abs(f)**2.2
    zz=z
    if z<1.2:zz=z+sweep*max(0,min(1,(z-.34)/.4))*(1 if z<1.0 else max(0,(1.2-z)/.2))
    rake=.02+.17*max(0,(zz-1)/1.9)**1.6+(.06*max(0,.6-zz))
    if zz>2.86:rake+=.62*((zz-2.86)/.4)**2.1
    rake=min(rake,.88)
    return Vector((rake+(.9-rake)*dep,y,zz))
lv=[.30,.42,.56,.70,.80,.90,1.0,1.12,1.22,1.5,1.8,2.1,2.35,2.52,2.66,2.8,2.9,3.0,3.1]
def fmat(k,i):
    z=(lv[k]+lv[k+1])/2;c=abs(i+.5-N/2)/(N/2)
    if z<.76:return plast if (c<.5 and z<.42) else must if c>.34 and .55<z<.72 else sinine
    if z<1.2:return must
    if z<2.5:return klaas if c<.97 else must
    return must
fg=MB()
for k in range(len(lv)-1):
    for i in range(N):
        m=fmat(k,i);q=[nose(i,lv[k]),nose(i+1,lv[k]),nose(i+1,lv[k+1]),nose(i,lv[k+1])]
        (fg if m==klaas else shell).face(q,m,[(0,0)]*4,True)
# kuppel esiklaasi kohalt katusele
top=[nose(i,3.1) for i in range(N+1)]
for j in range(6):
    u,v=j/6,(j+1)/6
    def dome(p,t):
        x=p.x+(.9-p.x)*t;y=p.y*(1-.0*t);r=roofz(p.y,0) if abs(p.y)<HW-.135 else 3.1
        return Vector((x,max(-HW+.135,min(HW-.135,y)) if t==1 else y,3.1+(r-3.1)*math.sin(t*PI/2)))
    for i in range(N):shell.face([dome(top[i],u),dome(top[i+1],u),dome(top[i+1],v),dome(top[i],v)],must if j<4 else valge,[(0,0)]*4,True)
# ---- tagaosa
def tail(i,z):
    f,dep=outline(i,N,.28,4.2);return Vector((12-.28*dep-.05*max(0,(z-1.1)/2)-(.16*((z-2.9)/.2)**2 if z>2.9 else 0),f*wall(min(z,3.1)),z))
tl=[.30,.5,.72,.95,1.15,1.35,1.6,1.9,2.2,2.5,2.7,2.9,3.0,3.1]
for k in range(len(tl)-1):
    z=(tl[k]+tl[k+1])/2
    for i in range(N):
        c=abs(i+.5-N/2)/(N/2);m=sinine if z<.72 else must if 1.35<z<2.7 and c<.80 else valge
        shell.face([tail(i,tl[k]),tail(i,tl[k+1]),tail(i+1,tl[k+1]),tail(i+1,tl[k])],m,[(0,0)]*4,True)
cap=[tail(i,3.1) for i in range(N+1)]
for i in range(N):
    a,b=cap[i],cap[i+1];l=lambda p:Vector((X1,max(-HW+.135,min(HW-.135,p.y)),roofz(max(-HW+.135,min(HW-.135,p.y)),0)))
    shell.face([a,l(a),l(b),b],valge,[(0,0)]*4,True)
body=obj(shell,'Kere',parent=root)
import bmesh
bm=bmesh.new();bm.from_mesh(body.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.002);bm.to_mesh(body.data);bm.free()
obj(glass,'Aknad',parent=root);obj(fg,'Esiklaas',parent=root)
# ---- välisdetailid
d=MB()
def skin(y,z):
    # Nina pinna x antud külgasendis ja kõrgusel, pinnavõrgu punktide vahel lineaarselt.
    col=[]
    for k in range(141):
        l=.3+.02*k;P=[nose(i,l) for i in range(N+1)]
        for p,q in zip(P,P[1:]):
            if min(p.y,q.y)-1e-9<=y<=max(p.y,q.y)+1e-9:
                f=(y-p.y)/((q.y-p.y) or 1);col.append((p.z+(q.z-p.z)*f,p.x+(q.x-p.x)*f));break
    col.sort()
    for (z0,x0),(z1,x1) in zip(col,col[1:]):
        if z0<=z<=z1:return x0+(x1-x0)*(z-z0)/((z1-z0) or 1)
    return min(col,key=lambda c:abs(c[0]-z))[1]
def front(y,z):
    # Punkt nina pinnal ja pinna väljapoole suunatud normaal
    h=.03;n=Vector((-1,(skin(y+h,z)-skin(y-h,z))/(2*h),(skin(y,z+h)-skin(y,z-h))/(2*h))).normalized();return Vector((skin(y,z),y,z)),n
for sg in(-1,1):
    # Laternad istuvad risti pinnaga: rõngas, klaas ja keskel läätse tuum
    for y,z,r in((.76,.735,.066),(.945,.80,.058)):
        C,n=front(sg*y,z);R=n.to_track_quat('Z','Y').to_euler();m=tuli if y<.9 else velg
        d.cyl(r+.016,.060,C+n*.004,plast,seg=28,rot=R);d.cyl(r,.016,C+n*.031,m,seg=28,rot=R);d.ball(r*.93,C+n*.026,m,(1,1,.34),20,10,rot=R)
    for j in range(7):
        y=.60+j*.066;z=.868+.034*j;C,n=front(sg*y,z);d.cyl(.0145,.010,C+n*.0075,paev,seg=14,rot=n.to_track_quat('Z','Y').to_euler())
    z=.55;d.box((.04,.13,.04),(skin(sg*1.0,z)+.008,sg*1.0,z),suundP if sg>0 else suundV,(0,0,sg*.5))
    for z,m in((1.22,puna),(.98,pidur),(.76,suundP if sg>0 else suundV)):
        d.cyl(.085,.05,(11.965,sg*1.07,z),plast,'X',20);d.cyl(.07,.06,(11.972,sg*1.07,z),m,'X',20)
    d.cyl(.06,.05,(11.86,sg*1.0,2.86),puna,'X',16)
    # kaamerad peeglite asemel
    d.box((.34,.07,.07),(.42,sg*1.30,2.78),plast);d.box((.17,.10,.13),(.28,sg*1.36,2.75),plast)
    for x in(3.6,6.5,10.9):d.box((.09,.02,.04),(x,sg*(HW+.004),.62),suundP if sg>0 else suundV)
d.box((.02,.54,.125),(.03,0,.47),plast);d.box((.02,.54,.125),(12.0,0,.56),plast)
mark=mat('Numbrimark',(1,1,1),.45,tex='numbrimark');TIPP=((0,0),(1,0),(1,1),(0,1))
for x,s,z in((.0185,-1,.47),(12.0115,1,.56)):d.quad([(x,s*a,z+b) for a,b in((-.26,-.0575),(.26,-.0575),(.26,.0575),(-.26,.0575))],mark,TIPP)
for sg in(-1,1):d.cyl(.055,.05,(11.958,sg*.86,.62),plast,'X',20);d.cyl(.044,.058,(11.966,sg*.86,.62),mat('Tagurdustuli',(.9,.92,.95),.3,0,.1) if sg<0 else bpy.data.materials['Tagurdustuli'],'X',20)
# seadmed katusel
d.box((2.1,1.75,.22),(2.35,0,3.34),valge);d.box((2.5,1.8,.26),(4.95,0,3.36),valge);d.box((1.2,1.7,.2),(10.3,0,3.33),valge)
for x in(4.0,4.5,5.0,5.5,6.0):d.box((.05,1.5,.02),(x,0,3.495),hall)
d.box((.8,1.1,.12),(7.4,0,3.31),hall);d.cyl(.2,.16,(7.4,.3,3.42),plast);d.cyl(.2,.16,(7.4,-.3,3.42),plast)
d.box((.12,1.3,.16),(11.5,0,3.31),hall)
for y in(-.3,.3):d.box((.06,.07,.24),(11.5,y,3.42),plast)
obj(d,'Detailid',bevel=.008,parent=root)
# Vahed ja liistud, mis annavad ninale, sabale ja katusele vormi: õhukesed tumedad ribad pinna peal.
vahe=mat('Vahe',(.012,.013,.014),.8);v=MB()
def joon(pts,r=.0028,m=vahe):
    for a,b in zip(pts,pts[1:]):v.tube(a,b,r,m,5)
for z in(.415,.665):joon([nose(i,z)+Vector((-.0005,0,0)) for i in range(3,N-2)])
for sg in(-1,1):
    joon([Vector((skin(sg*.52,z),sg*.52,z)) for z in(.42,.50,.58,.665)]);joon([Vector((skin(sg*1.12,z),sg*1.12,z)) for z in(.42,.5,.6,.7,.8,.9,1.0)])
for z in(.515,.735):joon([tail(i,z) for i in range(2,N-1)])
# tagumise masinaruumi luuk, selle võre, käepide ja hinged
R_=lambda y,z:Vector((tail(N//2,z).x+.003,y,z))
joon([R_(-.80,.80),R_(.80,.80),R_(.80,1.31),R_(-.80,1.31),R_(-.80,.80)],.0034)
for k in range(9):z=.86+k*.030;v.box((.014,.86,.012),(tail(N//2,z).x+.004,-.22,z),plast,(0,.6,0))
v.box((.02,.16,.035),(tail(N//2,.9).x+.006,.56,.92),plast)
for y in(-.6,.6):v.box((.02,.11,.03),(tail(N//2,1.31).x+.006,y,1.315),hall)
for sg in(-1,1):
    joon([Vector((x,sg*(HW-.128),3.103)) for x in(.95,3,5,7,9,11.65)],.006,hall)
    for x in(1.9,3.1,6.6,7.0,8.9,10.95):joon([Vector((x,y*sg,roofz(y,x)+.002)) for y in(.02,.3,.6,.85,1.0,1.1)])
    # katusekatete poltidega servad ja ribid
    for a,b,w,h in((1.30,3.40,.875,3.45),(3.70,6.20,.90,3.49),(9.70,10.90,.85,3.43)):
        v.tube((a,sg*w,h),(b,sg*w,h),.010,hall,6)
        for k in range(int((b-a)/.35)+1):v.cyl(.010,.008,(a+.12+k*.35,sg*(w+.002),h-.07),teras,'Y',8)
        for k in range(int((b-a)/.5)):v.box((.02,.012,.15),(a+.4+k*.5,sg*(w+.003),h-.11),valge)
v.tube((6.3,.55,3.32),(9.6,.55,3.30),.022,plast,8);v.tube((6.3,-.62,3.32),(9.6,-.62,3.30),.016,plast,8)
obj(v,'Vahed',parent=root)
# silt õigete pildikoordinaatidega
s=MB();M0,M1=5,N-5
for i in range(M0,M1):
    u,v=(i-M0)/(M1-M0),(i+1-M0)/(M1-M0);o=Vector((-.006,0,0))
    Y=lambda i:(nose(i,2.6).y+nose(N-M0,2.6).y)/(2*nose(N-M0,2.6).y)
    s.face([nose(i,2.53)+o,nose(i+1,2.53)+o,nose(i+1,2.77)+o,nose(i,2.77)+o],silt,[(1-Y(i),0),(1-Y(i+1),0),(1-Y(i+1),1),(1-Y(i),1)],True)
obj(s,'Sihtsilt',parent=root)
w=MB()
for y0,dy in((-.28,-.62),(.30,-.62)):
    w.tube((.10,y0,1.17),(.10+.02,y0+dy*.9,1.30),.011,plast);w.tube((.055,y0+dy*.15,1.235),(.085,y0+dy*1.12,1.36),.013,plast)
obj(w,'Kojamehed',parent=root)
# ---- rattad
mutter=mat('Mutter_roheline',(.04,.42,.14),.6)
def wheel(name,x,y,dual):
    # Ümara õlaga rehv ja sügav terasvelg: ees kumer, taga nõgus; iga teine mutter rohelise näidikuga
    m=MB();sg=1 if y>0 else -1;N=(0,sg,0);O=(0,0,0);e=.142
    alus.treitud(m,O,N,[(.0004,-.13),(.30,-.13),(.44,-.125),(.468,-.10),(.478,-.05),(.478,.09),(.466,e-.012),(.44,e),(.33,e-.004),(.298,e-.012)],kumm,40)
    if dual:alus.treitud(m,(0,-sg*.30,0),N,[(.30,-.12),(.44,-.12),(.478,-.08),(.478,.08),(.44,.12),(.30,.12)],kumm,28)
    if dual:prof,bz,br,hz=[(.298,e-.012),(.292,e+.004),(.280,e-.01),(.262,.02),(.235,-.02),(.150,-.03),(.135,.03),(.125,.045),(.0004,.05)],-.028,.185,-.018
    else:prof,bz,br,hz=[(.298,e-.012),(.292,e+.004),(.280,e-.006),(.268,.06),(.245,.075),(.215,.115),(.150,.125),(.135,.145),(.120,.165),(.0004,.172)],.120,.178,.080
    alus.treitud(m,O,N,prof,velg,36);m.cyl(.07,.012,(0,sg*(.052 if dual else .174),0),plast,'Y',20)
    for i in range(10):
        a=2*PI*i/10;m.cyl(.0155,.036,(br*math.cos(a),sg*(bz+.014),br*math.sin(a)),mutter if i%2 else teras,'Y',6)
        a+=PI/10;r=.225 if dual else .243;m.cyl(.026,.012,(r*math.cos(a),sg*(hz+.004),r*math.sin(a)),plast,'Y',10)
    return obj(m,name,(x,y,.478),parent=root)
for i,x in enumerate(AX):
    for sg,n in((1,'P'),(-1,'V')):wheel('Ratas_%d_%s'%(i,n),x,sg*(HW-.16),i==1)
arch=MB()
for a in AX:
    for sg in(1,-1):
        pr=[(a+.6*math.cos(PI*i/14),.45+.6*math.sin(PI*i/14)) for i in range(15)]
        for p,q in zip(pr,pr[1:]):arch.face([(p[0],sg*(HW-.01),p[1]),(q[0],sg*(HW-.01),q[1]),(q[0],sg*.57,q[1]),(p[0],sg*.57,p[1])],plast,[(0,0)]*4)
        arch.face([(p[0],sg*.57,p[1]) for p in pr]+[(a-.6,sg*.57,.28),(a+.6,sg*.57,.28)],plast,[(0,0)]*17)
alus.madal(arch,alus.ained(lambda n,c,r=.5,k=0:kumm if n=='Kumm' else mat(n,c,r,k)),.62,11.58,AX,.478,.60,HW-.03,HW-.16,.695)
obj(arch,'Koopad',parent=root)
# ---- uksed: kaks lehte, hing välisservas
for n,(a,b) in enumerate(DOORS):
    for side,x0,dr in(('a',a,1),('b',b,-1)):
        wd=(b-a)/2-.008;m=MB();h=2.04;c=dr*wd/2
        for dx,sx in((.035,.07),(wd-.035,.07)):m.box((sx,.045,h),(dr*dx,0,h/2),plast)
        for z in(.05,h-.05):m.box((wd,.045,.10),(c,0,z),plast)
        m.box((wd-.13,.012,h-.18),(c,0,h/2),kklaas)
        m.tube((dr*(wd-.13),-.06,.55),(dr*(wd-.13),-.06,1.35),.014,teras)
        if side=='b' and n:m.cyl(.035,.02,(dr*(wd-.04),.03,1.0),merevaik,'Y',16)
        obj(m,'Uks_%d%s'%(n,side),(x0,HW-.04,FL+.0),parent=root)
# ---- kontaktvardad
for n,y in(('V',-.3),('P',.3)):
    m=MB();L=6.0
    m.tube((0,0,0),(1.2,0,0),.045,hall,12);m.tube((1.1,0,0),(L,0,0),.028,hall,12);m.box((.2,.05,.10),(L+.02,0,.03),plast);m.box((.16,.035,.05),(L+.02,0,.095),teras)
    for z in(.07,):m.tube((.1,.09,z),(.95,.05,z*.4),.015,teras);m.tube((.1,-.09,z),(.95,-.05,z*.4),.015,teras)
    obj(m,'Varras_'+n,(7.4,y,3.52),parent=root)
# Pika trolli numbri ja märgi tükid (margid.py): nähtamatult väike leht, mille pildi mäng maha võtab
m=MB();m.quad([(6,0,.31),(6.001,0,.31),(6.001,.001,.31),(6,.001,.31)],mat('Margileht',(1,1,1),.5,tex='margid'),TIPP);obj(m,'Margileht',parent=root)
# ---- salong
i=MB()
i.box((9.75,2.46,.02),(6.2,0,FL),puit,uv=1.6);i.box((1.2,1.18,.02),(1.35,.62,FL),puit,uv=1.6)
i.box((11.0,2.2,.03),(6.2,0,2.52),hele)
for sg in(-1,1):
    i.box((10.6,.3,.03),(6.3,sg*1.05,2.47),hele,(sg*.35,0,0));i.box((9.8,.06,.02),(6.4,sg*.82,2.49),valgus)
    segs=[(3.36,8.09),(9.31,11.1)] if sg<0 else [(3.36,4.72),(6.12,8.09),(9.31,9.66),(11.02,11.6)]   # rattakoobaste kohal paneeli ei ole
    for a,b in segs:i.box((b-a,.03,.66),((a+b)/2,sg*(HW-.05),.68),puit,uv=1.2)
    # Rattakoopa kast salongis: seinad ja kaas ümber koopa, mitte täis plokk selle sees
    for a in AX:
        i.box((1.36,.025,.72),(a,sg*.545,.71),puit,uv=1.2);i.box((1.36,.70,.022),(a,sg*.895,1.066),puit,uv=1.2)
        for q in(-1,1):i.box((.025,.70,.72),(a+q*.668,sg*.895,.71),puit,uv=1.2)
i.box((.05,2.4,1.1),(11.3,0,.9),puit,uv=1.2)
i.box((.04,2.4,1.1),(11.33,0,1.95),must)
for a,b in DOORS:i.box((b-a,.10,.024),((a+b)/2,HW-.08,FL+.004),kollane);i.box((b-a,.014,.058),((a+b)/2,HW-.022,FL-.037),plast) # lävi katab põranda serva
obj(i,'Salong',bevel=.004,parent=root)
def seat(x,y,z,face=1):
    # face 1: vaatab sõidusuunas (-X)
    s.box((.44,.43,.09),(x,y,z+.43),kangas,uv=.5);s.box((.09,.43,.66),(x+face*.235,y,z+.80),kangas,(0,face*.14,0),.5);s.box((.03,.45,.70),(x+face*.29,y,z+.80),plast,(0,face*.14,0))
    s.tube((x+face*.31,y-.19,z+1.13),(x+face*.31,y+.19,z+1.13),.014,hall);s.box((.3,.1,.4),(x,y,z+.2),hall)
s=MB();SEATS=[]
def put(x,y,z=FL,face=1):seat(x,y,z,face);SEATS.append((x,y,z,face))
for x in(3.75,4.5,5.25,6.0,6.75,7.5):
    for y in(-1.0,-.54):put(x,y)
for x in(6.75,7.5):
    for y in(1.0,.54):put(x,y)
for x in(2.62,8.5):
    for y in(-.95,.95):
        if x>3 or y>0:put(x+.1,y,.99-.02-.35)
for x in(9.55,10.3,11.0):
    for y in(-1.0,-.54):put(x,y)
obj(s,'Istmed',bevel=.018,parent=root)
p=MB()
for x,y in((2.15,.35),(3.3,.35),(3.3,-.3),(4.7,.75),(6.18,.75),(6.18,-.28),(7.9,.28),(7.9,-.28),(9.6,.7),(11.05,.75),(9.2,-.28)):p.tube((x,y,FL),(x,y,2.5),.017,kollane,12)
for y in(-.3,.3):
    p.tube((3.2,y,2.16),(9.6,y,2.16),.016,kollane,10)
    for x in(3.9,5.1,6.6,7.3,8.6):p.box((.03,.02,.16),(x,y,2.06),plast)
p.box((.12,.08,.2),(3.3,.35,1.4),kollane);p.box((.12,.08,.2),(6.18,.75,1.4),kollane)
p.box((.05,.62,.20),(4.0,0,2.36),plast);sc=MB();sc.quad([(3.965,.29,2.28),(3.965,-.29,2.28),(3.965,-.29,2.44),(3.965,.29,2.44)][::-1],ekr2,((0,1),(1,1),(1,0),(0,0)))
obj(p,'Postid',parent=root)
# ---- juhikabiin (kabiin.py)
import kabiin
kabiin.build(obj,mat,dict(plast=plast,pult=pult,hall=hall,hele=hele,puit=puit,kangas=kangas,kollane=kollane,teras=teras,kklaas=kklaas,ekr=ekr,ekr2=ekr2,punane=punane,valgen=valgen,valgus=valgus),root,DOORS)
obj(sc,'Ekr_salong',parent=root)
for k,(x,y,z,f) in enumerate(SEATS):
    o=bpy.data.objects.new('Koht_%d'%k,None);scene.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(0,0,0 if f>0 else PI);o.parent=root
nimeta.salvesta(os.path.join(OUT,'troll.blend'))
for im in bpy.data.images:
    if im.size[0]>2048:pass
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'troll.glb'),export_format='GLB',export_yup=True,export_image_format='WEBP',export_image_quality=88)
print('VALMIS',sum(len(o.data.polygons) for o in scene.objects if o.type=='MESH'))
if '--pildid' in A:
    g=MB();g.box((80,80,.02),(0,0,-.01),hall);obj(g,'Maa')
    wl=bpy.data.worlds.new('W');scene.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1);wl.node_tree.nodes['Background'].inputs[1].default_value=.9
    su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3.2;su.rotation_euler=(.7,.35,.5);scene.collection.objects.link(su)
    for o in scene.objects:
        if o.name.startswith('Varras'):o.rotation_euler=(0,-.02,0)
    scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1100;scene.render.resolution_y=620;scene.view_settings.view_transform='AgX'
    def shot(n,a,b,f):
        cm=bpy.data.objects.new(n,bpy.data.cameras.new(n));scene.collection.objects.link(cm);cm.location=a;cm.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();cm.data.lens=f;cm.data.clip_start=.03;scene.camera=cm
        scene.render.filepath=os.path.join(OUT,n+'.png');bpy.ops.render.render(write_still=True)
    shot('esi',(-5.5,6.5,2.0),(3.5,0,1.6),35);shot('taga',(18,-7,3.6),(8,0,1.6),35);shot('kabiin',(1.74,-.62,1.85),(0,-.55,1.45),15);shot('kabiin2',(1.80,-.35,1.95),(.8,-.75,1.2),20);shot('salong',(10.6,.35,1.95),(3,0,1.4),18)
