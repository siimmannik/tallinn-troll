# Tatra KT4SU, Tallinna vana liigendtramm (18,1 m), fotode järgi mõõdetud ja ise ehitatud.
# python tools/tatra_varvid.py
# blender --background --python tools/tatra.py -- troll3d [--pildid [kaust]] [--ainult esi,taga,…]
# Teljed: X = pikkus (nina x=0), +Y = parem külg (uksed), Z üles rööpa pealt.
# Sektsioon_0 on esiosa, Sektsioon_1 tagaosa, Vanker_0/1 pöördvankrid (null pöördtsentris). Mõlemad osad
# ehitatakse sama reegliga kauguse t järgi oma otsast; tagaosal x = 18,11 - t.
import bpy,sys,os,math,bmesh
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vork,nimeta
from vork import MB,Vector,Euler,Matrix,PI
from tatra_kuju import *
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);TEX=os.path.join(OUT,'tekstuurid','tatra')
bpy.ops.wm.read_factory_settings(use_empty=True);scene=vork.scene=bpy.context.scene
def mat(n,rgb,rough=.5,metal=0,emit=0,alpha=1,tex=None,temit=False,relief=False):
    m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    def im(s,raw=False):
        i=nt.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(TEX,s+'.png'),check_existing=True)
        if raw:i.image.colorspace_settings.name='Non-Color'
        return i
    if tex:
        i=im(tex);nt.links.new(i.outputs[0],b.inputs['Base Color'])
        if temit:nt.links.new(i.outputs[0],b.inputs['Emission Color'])
        if relief:
            k=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(im(tex+'_n',1).outputs[0],k.inputs['Color']);nt.links.new(k.outputs[0],b.inputs['Normal'])
            s=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(im(tex+'_r',1).outputs[0],s.inputs[0]);nt.links.new(s.outputs['Green'],b.inputs['Roughness'])
    if emit:
        if not temit:b.inputs['Emission Color'].default_value=(*rgb,1)
        b.inputs['Emission Strength'].default_value=emit
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    return m
PILT={'Kulg_kere','Istmenahk','Porand','Silt','Silt_tahvel','Silt_nr','Sein','Paber','Mootur','Soiduplaan','Ekraan_peegel_P','Ekraan_peegel_V','Ekraan_salongipeegel'}
lin=lambda *c:tuple(((v/255+.055)/1.055)**2.4 if v>10 else v/255/12.92 for v in c)
# Nimed algavad nii, nagu src/paint.js ja src/tatra.js neid otsivad.
kere=mat('Kulg_kere',(1,1,1),.3,tex='takere',relief=True);sinine=mat('Alus_sinine',lin(4,96,164),.32);uks_y=mat('Uks_varv_sinine',lin(4,96,164),.36);uks_a=mat('Uks_varv_valge',lin(232,234,234),.36);katus=mat('Alus_katus',(.30,.32,.34),.6)
klaas=mat('Klaas_esi',(.5,.6,.6),.04,alpha=.07);kklaas=mat('Klaas_kulg',(.22,.27,.27),.05,alpha=.18);must=mat('Must_laik',(.012,.012,.013),.45)
kumm=mat('Kumm',(.014,.014,.015),.9);tihend=mat('Tihend',(.013,.013,.014),.75);plast=mat('Plast_must',(.034,.035,.038),.6);hall=mat('Hall',(.22,.23,.24),.6)
teras=mat('Teras',(.62,.63,.64),.32,.55);alu=mat('Alumiinium',(.52,.53,.54),.45,.25);raud_=mat('Velg_raud',(.135,.108,.085),.85,.1);velg=mat('Velg',(.36,.34,.31),.55,.3);rooste=mat('Rooste',(.17,.070,.042),.8);tolm=mat('Tolmune',(.165,.150,.125),.8);pohi=mat('Pohi',(.045,.045,.047),.85);valge=mat('Kast_valge',(.80,.81,.80),.4)
nahk=mat('Istmenahk',(1,1,1),.42,tex='tanahk');porand=mat('Porand',(1,1,1),.85,tex='taporand');sein=mat('Sein',(1,1,1),.5,tex='talaminaat');kreem=mat('Kreem',(.72,.58,.27),.45);lagi=mat('Lagi',(.90,.89,.84),.55)
tuli=mat('Esituli',(1,.93,.78),.2,0,4);puna=mat('Tagatuli',(.72,.012,.012),.25,0,.8);pidur=mat('Pidurituli',(.72,.012,.012),.25,0,.8);suundV=mat('Suund_vasak',(1,.16,.01),.3,0,.2);suundP=mat('Suund_parem',(1,.16,.01),.3,0,.2)
valgus=mat('Laevalgus',(1,.94,.80),.3,0,1.3);silt=mat('Silt',(1,1,1),.6,0,.25,tex='silt',temit=True);tahvel_=mat('Silt_tahvel',(1,1,1),.6,tex='silt_tahvel');nrsilt=mat('Silt_nr',(1,1,1),.5,tex='silt_nr')
def obj(mb,name,loc=(0,0,0),bevel=0,parent=None,sharp=38):
    # Pinnapildita materjalidel pole UV-d vaja: ilma selleta sulavad tipud kokku ja fail on poole väiksem.
    k=0
    for f_,mi in zip(mb.f,mb.fm):
        if mb.mats[mi].name not in PILT:mb.uv[k:k+len(f_)]=[(0,0)]*len(f_)
        k+=len(f_)
    me=mb.mesh(name,bevel)
    if sharp:
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0012);bm.to_mesh(me);bm.free()
        for p in me.polygons:p.use_smooth=True
        me.set_sharp_from_angle(angle=math.radians(sharp))
    o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);o.location=loc;o.parent=parent;return o
def tyhi(name,parent=None,loc=(0,0,0)):o=bpy.data.objects.new(name,None);scene.collection.objects.link(o);o.parent=parent;o.location=loc;return o
root=tyhi('Tatra');OSA=[tyhi('Sektsioon_0',root),tyhi('Sektsioon_1',root)]
# Kaugusest t oma otsast vaguni mõõtu; tagaosa on esiosa peegelpilt.
def X(r,t):return L-t if r else t
class Osa(MB):
    """Võrk ühe osa mõõdus: punktid antakse kohas (t,y,z); peegeldatud osal pööratakse tahud ümber."""
    def __init__(s,r):super().__init__();s.r=r
    def face(s,pts,m,uvs,smooth=False):
        pts=[tuple(p) for p in pts];uvs=list(uvs)
        if s.r:pts=[(L-p[0],p[1],p[2]) for p in pts][::-1];uvs=uvs[::-1]
        super().face(pts,m,uvs,smooth)
def uvk(t,z,r,right):
    row=(2 if r else 0)+(0 if right else 1);a=t-OTS;w=LOIK-OTS;u=(w-a if right!=bool(r) else a)*K/4096;return (u,1-(row*SH+(ZY-z)*K)/2048)
def uvn(s,z,r):
    # Ees on vaataja paremal käel -Y, taga +Y.
    v=s if r else -s;return ((NX+(NS+v)*K)/4096,1-(r*SH+(ZY-z)*K)/2048)
# ---- aken pinnal S(u,z): ümarate nurkadega kummitihend, nurkade plekk, klaasi serv (nagu Ikarusel)
def raam(S,ua,ub,za,zb,r,ru,sh,fr,m,Nf,wide=.020,out=.012,deep=.030,n=5,cut=1):
    pts=[]
    for cu,cz,s0 in((ub-ru,zb-r,0),(ua+ru,zb-r,1),(ua+ru,za+r,2),(ub-ru,za+r,3)):
        for k in range(n+1):t=(s0+k/n)*PI/2;pts.append((cu+ru*math.cos(t),cz+r*math.sin(t),math.cos(t)*ru/r,math.sin(t)))
    ring=[]
    for k,p in enumerate(pts):
        q=pts[(k+1)%len(pts)];ring.append((p,k%(n+1)!=n))
        if k%(n+1)==n:
            c=max(1,round(abs(q[0]-p[0])/max(1e-9,(ub-ua))*cut))
            for j in range(1,c):t=j/c;ring.append(((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2],p[3]),False))
    NN=len(ring);cm=((ua+ub)/2,(za+zb)/2)
    for k in range(NN):
        (p,arc),(q,_)=ring[k],ring[(k+1)%NN]
        if arc:
            cu,cz=(ub if (p[0]+q[0])/2>cm[0] else ua),(zb if (p[1]+q[1])/2>cm[1] else za);T=[Vector(S(p[0],p[1])),Vector(S(q[0],q[1])),Vector(S(cu,cz))]
            nn=(T[1]-T[0]).cross(T[2]-T[0]);T=T if nn.dot(Nf(p[0],p[1]))>0 else T[::-1];sh.face(T,m,[(0,0)]*3,True)
        P=lambda v,g,o:Vector(S(v[0]+v[2]*g,v[1]+v[3]*g))+Nf(v[0],v[1])*o
        for (g0,o0),(g1,o1) in (((wide,0),(wide*.7,out)),((wide*.7,out),(-wide*.7,out)),((-wide*.7,out),(-wide,-deep))):
            f=[P(p,g0,o0),P(q,g0,o0),P(q,g1,o1),P(p,g1,o1)]
            nn=(f[1]-f[0]).cross(f[2]-f[0]);fr.face(f if nn.dot(Nf(p[0],p[1]))>(0 if o1!=-deep else -9) and nn.dot(Nf(p[0],p[1]))>=0 or o1==-deep and nn.dot(Vector(S(*cm))-f[0])>0 else f[::-1],tihend,[(0,0)]*4,True)
# ---- katuse ristlõige: kitsas ümar serv ja lame, veidi kumer lagi
RC=.09
def rib():
    out=[]
    for k in range(5):t=k/4*PI/2;out.append((wall(EAVE)-RC*(1-math.cos(t)),EAVE+.070*math.sin(t)))
    y0,z0=out[-1]
    for k in range(1,6):y=y0*(1-k/5);out.append((y,z0+(TOP-z0)*(1-(y/y0)**2)))
    return out+[(-y,z) for y,z in out[-2::-1]]
R=rib()
def sein_(r,sh,gl,fr):
    # Sirged küljed t 1,85–8,70 koos akende, ukseavade ja põllega.
    for right in(True,False):
        sg=1 if right else -1;win=AKP if right else AKV;doors=[D1,D2] if right else []
        ts=sorted({round(v,3) for v in [OTS+i*(LOIK-OTS)/14 for i in range(15)]+[c for q in win+doors for c in q]+[3.44,3.62,5.59,5.77]});ts=[v for i,v in enumerate(ts) if i==0 or v-ts[i-1]>.004]
        ins=lambda x,l:any(a<x<b for a,b in l);S=lambda t,z:Vector((t,sg*wall(z),z));N=lambda u,z:Vector((0,sg,0))
        def sq(a,b,z0a,z0b,z1,m):
            pts=[(a,z0a),(b,z0b),(b,z1),(a,z1)];pts=pts[::-1] if sg>0 else pts;sh.face([S(*p) for p in pts],m,[uvk(t,z,r,right) if m==kere else (0,0) for t,z in pts],True)
        for a,b in zip(ts,ts[1:]):
            mid=(a+b)/2;op=ins(mid,doors);WT=UZ+HU
            if op:sq(a,b,WT,WT,EAVE,sinine);continue
            sq(a,b,bottom(a+1e-4),bottom(b-1e-4),AL+.001,kere);sq(a,b,AL+.001,AL+.001,ZY,kere) if not ins(mid,win) else sq(a,b,AL+.001,AL+.001,W0,kere)
            if not ins(mid,win):sq(a,b,ZY,ZY,W1,sinine)
            sq(a,b,W1,W1,EAVE,sinine)
        for a,b in win:
            raam(S,a,b,W0,W1,.09,.09,sh,fr,sinine,N);w=b-a;zm=2.255;y=lambda z:sg*wall(z)
            def g(x0,x1,z0,z1,d):q=[(x0,y(z0)-d*sg,z0),(x1,y(z0)-d*sg,z0),(x1,y(z1)-d*sg,z1),(x0,y(z1)-d*sg,z1)];gl.quad(q[::-sg],kklaas)
            if w<.8:g(a+.01,b-.01,W0+.01,W1-.01,.012);continue
            # alumine pool kinni, ülemises kaks lükandklaasi
            c=(a+b)/2;g(a+.01,b-.01,W0+.01,zm,.012);g(a+.01,c+.02,zm,W1-.01,.012);g(c-.02,b-.01,zm,W1-.01,.026)
            fr.box((w-.03,.024,.034),(c,y(zm)-.008*sg,zm),alu);fr.box((.022,.026,W1-zm-.02),(c,y(2.55)-.018*sg,(W1+zm)/2),alu);fr.box((w-.05,.018,.012),(c,y(W1)-.020*sg,W1-.028),alu)
        # vihmarenn, liist akende all, ukseava ääred
        fr.box((LOIK-OTS,.018,.016),((LOIK+OTS)/2,sg*(wall(EAVE)+.005),EAVE+.004),sinine)
        for a,b in doors:
            for t in(a-.012,b+.012):fr.box((.024,.03,HU+.02),(t,sg*(HW-.008),UZ+HU/2),sinine),fr.box((.028,.05,HU+.02),(t,sg*(HW-.050),UZ+HU/2),kreem)
            fr.box((b-a+.06,.036,.05),((a+b)/2,sg*(HW-.008),UZ+HU+.025),sinine);fr.box((b-a+.05,.06,.045),((a+b)/2,sg*(HW-.022),UZ-.022),hall)
    n=6;rx=[OTS+i*(LOIK-OTS)/n for i in range(n+1)]
    for a,b in zip(rx,rx[1:]):
        for i,((p,z0),(q,z1)) in enumerate(zip(R,R[1:])):sh.face([(a,p,z0),(b,p,z0),(b,q,z1),(a,q,z1)],sinine if i in(0,1,2,len(R)-2,len(R)-3,len(R)-4) else katus,[(0,0)]*4,True)
def Nn(s,z):
    e=.01;a=Vector(nina(s+e,z))-Vector(nina(s-e,z));b=Vector(nina(s,z+e))-Vector(nina(s,z-e));return b.cross(a).normalized()
def otsa(r,sh,gl,fr):
    # Nina või saba: viis akent lahti laotatud pinnal (s = kaarepikkus keskelt).
    H=[(-SW,SW,.13,.125,NW)]+[(q*a if q>0 else -b,q*b if q>0 else -a,.09,.09,c) for q in(-1,1) for (a,b),c in((NURK,NW),(KITSAS,W1))]
    us=sorted({round(v,4) for v in [-SL+1e-6+2*(SL-1e-6)*i/52 for i in range(53)]+[c for h in H for c in h[:2]]+[q*v for q in(-1,1) for v in(s_x(.56),s_x(.66),.60,.66,.72,.77,.82)]});us=[u for i,u in enumerate(us) if i==0 or u-us[i-1]>.012 or any(abs(u-c)<1e-3 for h in H for c in h[:2])]
    lv=[None,AL+.001,.80,1.0,1.3,1.5,W0,1.70,2.0,2.3,2.6,W1,NW,EAVE];op=lambda u,z:any(a<u<b and W0<z<c for a,b,_,_,c in H)
    for i,(z0,z1) in enumerate(zip(lv,lv[1:])):
        for a,b in zip(us,us[1:]):
            za=zb=z0
            if z0 is None:
                za,zb=(bottom(plaan(u)[0]) for u in(a,b))
                if za>=AL and zb>=AL:continue
            if op((a+b)/2,(zb+z1)/2):continue
            m=kere if z1<=ZY+1e-6 else sinine;q=[(a,za),(a,z1),(b,z1),(b,zb)];sh.face([nina(*p) for p in q],m,[uvn(*p,r) if m==kere else (0,0) for p in q],True)
    for a,b,rz,ru,zt in H:
        S=nina;raam(S,a,b,W0,zt,rz,ru,sh,fr,sinine,Nn,.022 if ru<.1 else .032,.012,.03,6,14 if ru>.1 else 3)
        k=12 if ru>.1 else 4;m=klaas if ru>.1 else kklaas
        for i in range(k):
            u0,u1=a+.01+(b-a-.02)*i/k,a+.01+(b-a-.02)*(i+1)/k;q=[Vector(nina(u,z))-Nn(u,z)*.008 for u,z in((u0,W0+.01),(u0,zt-.01),(u1,zt-.01),(u1,W0+.01))];gl.face(q,m,[(0,0)]*4,True)
    # katuse serv ümber nurga ja kaas kuni sirge osani
    def ring(u,k):
        t=k/4*PI/2;p=Vector(nina(u,EAVE));n=Nn(u,2.2);n.z=0;n.normalize();p-=n*RC*(1-math.cos(t));p.z=EAVE+.070*math.sin(t);return p
    def kaas(u,k):
        p=ring(u,4);c=Vector((max(.62,p.x),0,TOP)) if p.x<.62 else Vector((p.x,0,TOP));t=k/5;return Vector((p.x+(c.x-p.x)*t,p.y*(1-t),p.z+(TOP-p.z)*(1-(1-t)**2)))
    # äärel väike visiir klaasi kohal
    for a,b in zip(us,us[1:]):
        for k in range(4):sh.face([ring(a,k),ring(a,k+1),ring(b,k+1),ring(b,k)],sinine,[(0,0)]*4,True)
        for k in range(5):sh.face([kaas(a,k),kaas(a,k+1),kaas(b,k+1),kaas(b,k)],katus,[(0,0)]*4,True)
        if max(abs(a),abs(b))<1.9:fr.tube(Vector(nina(a,EAVE-.005))+Nn(a,2.9)*.006,Vector(nina(b,EAVE-.005))+Nn(b,2.9)*.006,.012,sinine,6)
def pind(y,z,o=0):
    # Punkt otsa pinnal kohas y,z, o väljapoole
    a,b=0,SL
    for _ in range(30):
        m=(a+b)/2
        if nina(m,z)[1]<abs(y):a=m
        else:b=m
    s=math.copysign((a+b)/2,y);return Vector(nina(s,z))+Nn(s,z)*o,Nn(s,z)
def ninaalune(d):
    # Tallinna KT4 number 105 foto järgi: põrkeraud kahes pooles, selle all alusraam ja kaugele ette ulatuv haakeseade
    pr=[(.0,.800),(.085,.800),(.100,.785),(.100,.672),(.085,.655),(.0,.655)]
    for q in(-1,1):
        us=[q*(.045+.90*i/9) for i in range(10)];P=[[Vector((*(Vector(nina(u,.73))+Nn(u,1.0)*o)[:2],z)) for o,z in pr] for u in us]
        for a,b in zip(P,P[1:]):
            for k in range(len(pr)-1):f=[a[k+1],a[k],b[k],b[k+1]];d.face(f if q>0 else f[::-1],sinine,[(0,0)]*4)
        for e in(P[0],P[-1]):d.face(e,sinine,[(0,0)]*len(pr));d.face(e[::-1],sinine,[(0,0)]*len(pr))
        # kanduritalad, tõsteaas ja trepiraud
        d.box((3.05,.09,.15),(1.90,q*.44,.545),pohi);d.box((.30,.07,.12),(.22,q*.40,.60),pohi)
        d.tube((.10,q*.62,.64),(.13,q*.62,.50),.012,tolm,6);d.tube((.13,q*.62,.50),(.13,q*.40,.50),.012,tolm,6);d.tube((.13,q*.40,.50),(.10,q*.40,.64),.012,tolm,6)
    d.box((.10,1.45,.17),(.50,0,.545),pohi);d.box((.10,1.60,.15),(1.25,0,.545),pohi);d.box((1.50,1.60,.05),(1.15,0,.635),pohi)
    # kast nina all, kaks õhuvoolikut ja kaabel
    d.box((.34,.40,.24),(.86,.52,.42),pohi);d.box((.30,.30,.20),(.84,-.55,.44),hall)
    for y,z,sag in((.20,.60,.20),(-.17,.60,.24),(-.27,.62,.15)):
        P=[Vector((.02+.42*k/7,y+.05*math.sin(k),z-sag*math.sin(PI*k/7))) for k in range(8)]
        for a,b in zip(P,P[1:]):d.tube(a,b,.014,plast,6)
    # veolatt liigendiga, vedrupuks ja haakepea: raam, koonus ja lehter
    d.cyl(.075,.16,(.62,0,.44),raud_,seg=14);d.box((.60,.085,.10),(.32,0,.43),raud_);d.cyl(.070,.24,(.18,0,.43),tolm,'X',14);d.box((.42,.07,.085),(-.12,0,.425),raud_);d.tube((.40,.13,.50),(-.16,.09,.44),.014,tolm,6);d.tube((.40,-.13,.50),(-.16,-.09,.44),.014,tolm,6)
    hx=-.38
    d.box((.05,.44,.30),(hx+.10,0,.41),raud_)
    for z in(.265,.555):d.box((.18,.46,.030),(hx,0,z),tolm)
    for y in(-.215,.215):d.box((.18,.030,.29),(hx,y,.41),tolm)
    def pea(y,prof,m):
        O=Vector((hx,y,.41));n=18;R_=[[O+Vector((x,q*math.cos(2*PI*i/n),q*math.sin(2*PI*i/n))) for i in range(n)] for q,x in prof]
        for a,b in zip(R_,R_[1:]):
            for i in range(n):j=(i+1)%n;d.face([a[j],a[i],b[i],b[j]],m,[(0,0)]*4,True);d.face([b[j],b[i],a[i],a[j]],m,[(0,0)]*4,True)
    pea(.10,[(.098,.09),(.095,-.06),(.070,-.13),(.036,-.165),(.001,-.17)],rooste);pea(-.10,[(.100,.09),(.100,-.10),(.088,-.10),(.045,.06),(.001,.06)],tolm)
    d.box((.10,.06,.09),(hx+.02,.26,.40),raud_);d.tube((hx+.02,.26,.36),(hx+.02,.26,.20),.012,raud_,6);d.tube((hx-.05,-.15,.25),(hx-.05,-.06,.195),.011,tolm,6);d.tube((hx-.05,-.06,.195),(hx-.05,.10,.195),.011,tolm,6);d.tube((hx-.05,.10,.195),(hx-.05,.17,.25),.011,tolm,6)
def kerealune(d):
    # ratta ees kaitselaud ja selle küljed, mis ripuvad sinise põlle alt välja peaaegu maani
    d.box((.03,1.76,.22),(1.12,0,.235),pohi)
    for q in(-1,1):
        d.box((1.55,.025,.30),(1.90,q*.90,.265),pohi);d.box((.70,.05,.085),(3.05,q*1.045,.312),tolm)
        d.box((.012,.008,.27),(2.70,q*(HW+.001),.50),plast);d.box((.012,.008,.27),(7.05,q*(HW+.001),.50),plast) if q<0 else None
        # akukast raamis ja kontaktorikapp käikude taga, torud piki põhja
        d.box((.95,.34,.30),(6.42,q*.80,.40),hall)
        for t in(5.93,6.42,6.91):d.box((.035,.04,.36),(t,q*.985,.40),tolm)
        for z in(.235,.565):d.box((1.02,.04,.035),(6.42,q*.985,z),tolm)
        for k in range(5):d.box((.13,.02,.22),(6.04+k*.19,q*.975,.40),pohi)
        d.box((1.10,.36,.26),(7.72,q*.78,.42),pohi);d.box((.60,.10,.10),(8.36,q*.84,.36),hall)
        d.tube((3.3,q*.30,.74),(8.6,q*.30,.70),.022,tolm,6);d.tube((3.3,q*.38,.72),(8.6,q*.38,.68),.014,rooste,6)
        # jämedad kaablid põhjast mootoriteni
        for t,e in((3.72,4.05),(5.50,5.15)):
            P=[Vector((t+(e-t)*k/6,q*(.80-.25*k/6),.66-.26*math.sin(PI*k/8))) for k in range(7)]
            for a,b in zip(P,P[1:]):d.tube(a,b,.022,rooste if q>0 else plast,7)
    d.box((1.05,1.05,.26),(1.95,0,.43),pohi);d.box((.50,.80,.20),(3.0,0,.50),hall)
def detailid(r):
    d=Osa(r);nm='Sabadetailid' if r else 'Ninadetailid'
    # põrkeraud: sinine liist ümber nina alumise serva
    us=[-.92+1.84*i/20 for i in range(21)]
    pr=[(.0,.795),(.030,.785),(.040,.70),(.022,.655),(-.01,.655)]
    P=[[Vector(nina(u,.72))+Nn(u,1.0)*o for o,_ in pr] for u in us]
    for i,row in enumerate(P):
        for p,(o,z) in zip(row,pr):p.z=z
    for a,b in zip(P,P[1:]):
        for k in range(len(pr)-1):d.face([a[k+1],a[k],b[k],b[k+1]],sinine,[(0,0)]*4,True)
    for q in(-1,1):
        if not r:
            p,n=pind(q*.535,1.045);yaw=math.atan2(n.y,-n.x);d.cyl(.112,.05,p+n*.005,alu,'X',26);d.cyl(.102,.055,p+n*.007,plast,'X',26);d.ball(.098,p+n*.014,tuli,(.35,1,1),22,10)
        else:
            p,n=pind(q*.52,1.03);d.box((.05,.30,.11),p+n*.004,plast);d.box((.05,.135,.09),p+n*.010+Vector((0,-q*.075,0)),puna);d.box((.05,.135,.09),p+n*.010+Vector((0,q*.075,0)),pidur)
        # suunatuled nurga taga
        s=q*.95;p=Vector(nina(s,1.22));n=Nn(s,1.22);yaw=math.atan2(q*.076,.5);pp=(suundP if q>0 else suundV);d.box((.075,.045,.165),p+n*.006,plast,(0,0,yaw));d.box((.062,.050,.150),p+n*.012,pp,(0,0,yaw))
        # gabariidituled katuse all
        p=Vector(nina(q*.60,EAVE+.03));n=Nn(q*.60,2.8);d.box((.03,.07,.026),p-n*.012,puna if r else tuli)
    ninaalune(d)
    # püstised torukäepidemed ja luugi hing
    if not r:
        p,_=pind(-.30,1.56);d.box((.02,.05,.03),p,plast)
        # liini number valgel ruudul esiklaasi all paremas nurgas
        s=[Vector(nina(u,z))+Nn(u,z)*.012 for u,z in((.645,1.415),(.435,1.415),(.435,1.635),(.645,1.635))];d.quad(s,nrsilt)
    # raudteeäär: alusraam nina all
    d.box((1.10,1.30,.06),(.95,0,.62),plast);d.box((.04,1.25,.24),(.50,0,.56),plast)
    for q in(-1,1):d.tube((.45,q*.35,.55),(.05,q*.12,.56),.018,raud_,8)
    # raudteepuhastaja laud ratta ees
    d.box((.03,1.5,.20),(2.95,0,.22),raud_)
    kerealune(d)
    # katus: luugid, õhutid
    for t in(2.6,6.5):
        d.box((.74,.62,.045),(t,0,TOP+.018),katus);d.box((.80,.68,.014),(t,0,TOP-.002),hall)
    if r:
        # takistite kast: võrkseintega trapets
        a0,a1,b0,b1=3.35,5.55,.72,.55;z0,z1=TOP-.02,TOP+.30;q=[(a0,b0),(a1,b0),(a1,-b0),(a0,-b0)];u=[(a0+.16,b1),(a1-.16,b1),(a1-.16,-b1),(a0+.16,-b1)]
        for i in range(4):j=(i+1)%4;d.quad([(*q[j],z0),(*q[i],z0),(*u[i],z1),(*u[j],z1)],hall)
        d.quad([(*u[3],z1),(*u[2],z1),(*u[1],z1),(*u[0],z1)],katus)
        for k in range(12):
            t=a0+.22+k*(a1-a0-.44)/11
            for g in(-1,1):d.box((.05,.012,.20),(t,g*(b0+b1)/2+g*.004,(z0+z1)/2),plast,(g*.5,0,0))
        d.cyl(.055,.10,(6.9,.45,TOP+.04),hall,seg=14)
    else:
        # vooluvõtja alus ja kaabel, antennid, liigpingelahendi
        for q in(-1,1):d.box((2.1,.05,.05),(4.45,q*.42,TOP+.085),hall);[d.cyl(.035,.09,(t,q*.42,TOP+.02),plast,seg=10) for t in(3.55,5.35)]
        d.tube((5.5,.30,TOP+.06),(8.3,.34,TOP+.05),.018,plast,8);d.box((.30,.26,.16),(7.35,-.40,TOP+.08),hall);d.cyl(.05,.20,(2.35,-.45,TOP+.08),plast,seg=12);d.cyl(.010,.34,(1.15,.35,TOP+.15),plast,seg=6)
    for q in(-1,1):d.tube((2.0,q*.93,TOP-.018),(8.5,q*.93,TOP-.018),.014,hall,6)
    if not r:
        # peeglid: must kest torul, paremal ukse ees, vasakul akna ääres
        for q,C in((1,Vector((.98,1.315,2.18))),(-1,Vector((.98,-1.315,2.18)))):
            yaw=-q*.50;E=Euler((0,.03,yaw));Rm=E.to_matrix();PP=lambda x,y,z:C+Rm@Vector((x,y,z));n=18;w,h=.155,.30
            def ringi(x,k):return [PP(x,math.copysign(abs(math.cos(t))**.5,math.cos(t))*w/2*k,math.copysign(abs(math.sin(t))**.5,math.sin(t))*h/2*k) for t in(2*PI*i/n+.01 for i in range(n))]
            rr=[ringi(*p) for p in [(.028,.96),(.028,1.0),(.0,1.0),(-.030,.88),(-.046,.55)]]
            for a,b in zip(rr,rr[1:]):
                for i in range(n):j=(i+1)%n;d.face([a[j],b[j],b[i],a[i]],plast,[(0,0)]*4,True)
            d.face(rr[-1][::-1],plast,[(0,0)]*n);d.face(rr[0],plast,[(0,0)]*n);u,v=w*.43,h*.45;e=MB();nam='P' if q>0 else 'V';e.quad([PP(.0295,-u,-v),PP(.0295,u,-v),PP(.0295,u,v),PP(.0295,-u,v)],mat('Ekraan_peegel_'+nam,(.02,.02,.03),.3));obj(e,'Ekr_peegel_'+nam,parent=OSA[0])
            for z in(2.30,2.06):d.tube((1.13,q*(wall(z)*.93),z),C+Vector((-.02,0,z-2.18)),.010,plast,8)
        w=MB()
        for y0,q in((-.62,1),(.10,1)):
            p,_=pind(y0,1.60,.03);e,_=pind(y0+.10,2.25,.045);d.cyl(.022,.05,p,plast,'X',12);w.tube(p,e,.009,plast,6);a,_=pind(y0+.02,1.85,.03);b,_=pind(y0+.19,2.62,.03);w.tube(a,b,.010,plast,6)
        obj(w,'Kojamehed',parent=OSA[0])
    obj(d,nm,bevel=0,parent=OSA[r])
    # sildid klaaside taga
    s=Osa(r)
    def tahvel(mb,y0,y1,z0,z1,m,back):
        # y0 = vaataja vasak serv; ees vaataja paremal -Y
        q=[]
        for y,z in((y0,z0),(y1,z0),(y1,z1),(y0,z1)):p,n=pind(y,z);q.append((p.x+back,y,z))
        mb.quad(q,m,((0,0),(1,0),(1,1),(0,1)))
    if not r:tahvel(s,.60,-.60,2.70,2.85,silt,.06);tahvel(s,.70,.18,1.665,1.769,tahvel_,.05);tahvel(s,.18,.70,1.665,1.769,mat('Papp',(.42,.39,.33),.9),.055)
    else:tahvel(s,-.10,.10,1.72,1.92,nrsilt,.05)
    # külje tahvel teises aknas
    t0=3.60 if not r else 4.00;y=wall(1.85)-.045;q=[(t0,y,1.80),(t0+.80,y,1.80),(t0+.80,y,1.95),(t0,y,1.95)]
    s.face(q[::-1],tahvel_,[(0,1),(1,1),(1,0),(0,0)] if r else [(1,1),(0,1),(0,0),(1,0)]);obj(s,'Sildid_%d'%r,parent=OSA[r])
def paneel_(name,loc,w,dr,parent,edge):
    # Üks neljast kitsast uksetiivast: kaks püstist ümarate otstega akent, ülal sinine, all valge.
    m=MB();t=.016;xa,xb=(0,w) if dr>0 else (-w,0);r=.072;c=(xa+xb)/2;holes=[(.32,.97),(1.27,2.10)];jag=1.64-UZ;F=lambda x0,x1,z0,z1,s:m.face([(x0,s*t,z0),(x1,s*t,z0),(x1,s*t,z1),(x0,s*t,z1)][::-s],kreem if s<0 else uks_a if (z0+z1)/2<jag else uks_y,[(0,0)]*4)
    for s in(1,-1):
        zz=0
        for h0,h1 in holes+[(HU,HU)]:
            for a,b in ([(zz,h0)] if not zz<jag<h0 else [(zz,jag),(jag,h0)]):F(xa,xb,a,b,s)
            if h1>h0:
                F(xa,c-r,h0,h1,s);F(c+r,xb,h0,h1,s);raam(lambda x,z:Vector((x,s*t,z)),c-r,c+r,h0,h1,r*.999,r*.999,m,m,kreem if s<0 else uks_a if h0<1 else uks_y,lambda u,z:Vector((0,s,0)),.012,.005,t,4)
                if s>0:m.quad([(c-r,0,h0),(c+r,0,h0),(c+r,0,h1),(c-r,0,h1)][::-1],kklaas)
            zz=h1
    for x in(xa,xb):f=[(x,-t,0),(x,t,0),(x,t,HU),(x,-t,HU)];m.face(f if x==xb else f[::-1],uks_a,[(0,0)]*4)
    m.box((.022,.044 if edge else .034,HU-.01),(dr*(w-.003),0,HU/2),tihend)
    if edge:m.tube((dr*(w-.05),-.04,.55),(dr*(w-.05),-.04,1.30),.011,alu,6)
    return obj(m,name,loc,parent=parent)
def uks(n,r,D):
    a,b=sorted(X(r,t) for t in D)
    for s,x0,dr in(('a',a,1),('b',b,-1)):
        w=(b-a)/4-.003;o=paneel_('Uks_%d%s'%(n,s),(x0,HW-.030,UZ),w,dr,OSA[r],False);paneel_('Uks_%d%s_volt'%(n,s),(dr*w,0,0),w,dr,o,True)
# ---- alusraam ja liigendi portaal
def alus(r):
    d=Osa(r)
    d.box((LOIK-1.3,1.50,.10),((LOIK+1.3)/2,0,.80),plast)
    for t,s,y in((2.6,(1.0,.80,.30),-.35),(6.75,(1.5,.95,.34),-.35),(7.9,(.6,1.2,.26),.1)):d.box(s,(t,y,.58),plast)
    # põlle tagumine külg, et seestpoolt poleks tühi
    for q in(-1,1):
        for a,b in(((.75,3.40),(5.80,LOIK-.02)) if q<0 else ((.75,1.92),(3.30,3.42),(5.80,6.40),(7.77,LOIK-.02))):
            if b-a>.05:
                y=q*(HW-.03) if a>1.8 else q*.90;d.box((b-a,.012,.29),((a+b)/2,y,.50),plast,(0,0,0) if a>1.8 else (0,0,q*.10))
    o=[(LOIK,y,z) for y,z in R]+[(LOIK,-HW,1.6),(LOIK,-HW,.62),(LOIK,-1.0,SK),(LOIK,1.0,SK),(LOIK,HW,.62),(LOIK,HW,1.6)];n=len(o);i=[(LOIK,max(-.72,min(.72,y)),max(FL,min(2.48,z))) for _,y,z in o]
    for k in range(n):j=(k+1)%n;f=[o[k],o[j],i[j],i[k]];d.face(f,must,[(0,0)]*4);d.face(f[::-1],must,[(0,0)]*4)
    for a,b in zip(o,o[1:]+o[:1]):d.tube(Vector(a)+Vector((.01,0,0)),Vector(b)+Vector((.01,0,0)),.020,kumm,6)
    obj(d,'Alusraam_%d'%r,parent=OSA[r])
# ---- pöördvanker: T3 tüüpi sisemise raamiga, kaks mootorit piki, magnetpidurid rataste vahel
def lathe(m,O,sg,prof,mt,seg):
    P=[[O+Vector((r*math.cos(2*PI*i/seg),sg*h,r*math.sin(2*PI*i/seg))) for i in range(seg)] for r,h in prof]
    for a,b in zip(P,P[1:]):
        for i in range(seg):j=(i+1)%seg;f=[a[i],b[i],b[j],a[j]];m.face(f if sg>0 else f[::-1],mt,[(0,0)]*4,True)
def vanker(k):
    g=tyhi('Vanker_%d'%k,root,(PV if not k else L-PV,0,0));d=MB()
    for q in(-1,1):
        # külgraam vedrudega, magnetpidur, liivatoru, amortisaator
        d.box((2.25,.09,.13),(0,q*.40,.40),raud_);d.box((1.50,.075,.15),(0,q*.74,.40),raud_);d.box((.46,.05,.10),(0,q*.79,.36),tolm);d.box((.50,.22,.16),(0,q*.52,.52),raud_)
        for x in(-.16,.16):d.cyl(.050,.24,(x,q*.66,.58),raud_,seg=12);[d.cyl(.080,.020,(x,q*.66,.48+j*.042),tolm,seg=14) for j in range(6)]
        d.box((.92,.075,.09),(0,q*.535,.075),raud_);[d.box((.05,.05,.24),(x,q*.535,.22),velg) for x in(-.30,.30)];d.box((.95,.05,.05),(0,q*.62,.17),raud_)
        for x in(-1,1):
            d.box((.24,.16,.20),(x*RV,q*.66,RR),raud_);d.cyl(.085,.10,(x*RV,q*.735,RR),velg,'Y',16);d.cyl(.035,.12,(x*RV,q*.74,RR),raud_,'Y',10)
            d.tube((x*(RV+.36),q*.535,.44),(x*(RV+.30),q*.535,.08),.022,raud_,8);d.box((.16,.10,.14),(x*(RV+.36),q*.535,.52),raud_)
            d.tube((x*.44,q*.78,.26),(x*.34,q*.80,.50),.034,rooste,10);d.tube((x*.34,q*.80,.50),(x*.29,q*.81,.68),.022,tolm,8);d.box((.12,.16,.05),(x*.44,q*.72,.26),raud_);d.tube((x*.62,q*.74,.20),(x*1.22,q*.74,.30),.016,tolm,6)
        d.cyl(.15,.80,(q*.42,-.02,.42),raud_,'X',16);d.cyl(.13,.10,(q*.86,.20,.36),raud_,'Y',16)
        d.box((.09,.95,.12),(q*1.16,0,.42),raud_)
    d.box((.34,1.30,.14),(0,0,.66),raud_);d.cyl(.22,.10,(0,0,.74),raud_,seg=18);obj(d,'Vankriraam_%d'%k,parent=g)
    for i,x in enumerate((-RV,RV)):
        m=MB();O=Vector((0,0,0));m.cyl(.055,.95,(0,0,0),raud_,'Y',12)
        for q in(-1,1):
            c=Vector((0,q*.5335,0));lathe(m,c,q,[(.20,-.055),(.375,-.052),(.378,-.035),(.352,-.022),(.348,.045),(.335,.050),(.300,.050)],velg,28);lathe(m,c,q,[(.300,.050),(.285,.030),(.20,.018),(.115,.024),(.105,.060),(.0004,.062)],raud_,28)
            for j in range(8):a=2*PI*j/8;m.cyl(.018,.02,(.245*math.cos(a),q*.565,.245*math.sin(a)),velg,'Y',6)
        obj(m,'Ratas_%d_%d'%(k,i),(x,0,RR),parent=g)
# ---- vooluvõtja: rombikujuline, pandud kõrgusele, kus mängus on traat
def pantograaf(top=5.372):
    d=MB();c=4.45;z0=TOP+.17
    d.box((1.02,.05,.05),(c,-.62,z0),plast);d.box((1.02,.05,.05),(c,.62,z0),plast)
    for x in(-.48,.48):d.box((.05,1.30,.05),(c+x,0,z0),plast);d.cyl(.028,1.34,(c+x,0,z0+.05),hall,'Y',10)
    zk=z0+.95;xk=1.28
    for s in(-1,1):
        for y in(-1,1):
            d.tube((c+s*.40,y*.55,z0+.05),(c+s*xk,y*.62,zk),.021,hall,8);d.tube((c+s*xk,y*.62,zk),(c+s*.12,y*.42,top-.10),.014,hall,7)
        d.tube((c+s*xk,-.64,zk),(c+s*xk,.64,zk),.017,hall,8);d.tube((c+s*xk,-.62,zk),(c+s*.12,.42,top-.10),.007,hall,5);d.tube((c+s*.40,.55,z0+.05),(c+s*xk,-.62,zk),.008,hall,5)
        d.tube((c+s*.12,-.46,top-.10),(c+s*.12,.46,top-.10),.013,hall,7);d.box((.05,1.05,.022),(c+s*.12,0,top-.008),hall)
        for y in(-1,1):
            p=[(.525,top-.010),(.66,top-.035),(.78,top-.10),(.85,top-.20)]
            for a,b in zip(p,p[1:]):d.tube((c+s*.12,y*a[0],a[1]),(c+s*.12,y*b[0],b[1]),.013,hall,7)
    for y in(-1,1):d.box((.29,.03,.03),(c,y*.44,top-.055),hall)
    d.cyl(.035,.85,(c,.25,z0+.08),hall,'X',10);obj(d,'Pantograaf',parent=OSA[0])
G=dict(X=X,Osa=Osa,R=R,pind=pind,nina=nina,Nn=Nn)
M=dict(sinine=sinine,must=must,kklaas=kklaas,klaas=klaas,kumm=kumm,tihend=tihend,plast=plast,hall=hall,teras=teras,alu=alu,nahk=nahk,porand=porand,sein=sein,kreem=kreem,lagi=lagi,valgus=valgus,puna=puna,tahvel=tahvel_,valge=valge)
for r in(0,1):
    sh,gl,fr=Osa(r),Osa(r),Osa(r);sein_(r,sh,gl,fr);otsa(r,sh,gl,fr);obj(sh,'Kere_%d'%r,parent=OSA[r],sharp=30);obj(gl,'Klaasid_%d'%r,parent=OSA[r]);obj(fr,'Raamid_%d'%r,parent=OSA[r]);detailid(r);alus(r);vanker(r)
uks(0,0,D1);uks(1,0,D2);uks(2,1,D2);uks(3,1,D1);pantograaf()
import tatra_salong,tatra_varjud
SEATS=tatra_salong.build(obj,mat,M,OSA,G)
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tatra_kabiin.py')):import tatra_kabiin;tatra_kabiin.build(obj,mat,M,OSA[0],G)
for k,(x,y,z,f,r) in enumerate(SEATS):o=tyhi('Koht_%d'%k,OSA[r],(x,y,z));o.rotation_euler=(0,0,0 if f>0 else PI)
nimeta.salvesta(os.path.join(OUT,'tatra.blend'))
tatra_varjud.kypseta(scene)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'tatra.glb'),export_format='GLB',export_yup=True,export_image_format='WEBP',export_image_quality=84,export_vertex_color='ACTIVE',export_all_vertex_colors=False)
def kergemaks(f):
    # Pinnapildita osadelt UV-d maha: neljandik failist, mida keegi ei loe.
    import json,struct
    b=open(f,'rb').read();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);raw=b[28+n:]
    for m in j['meshes']:
        for p in m['primitives']:
            if j['materials'][p['material']]['name'] not in PILT:p['attributes'].pop('TEXCOORD_0',None)
    used=sorted({v for m in j['meshes'] for p in m['primitives'] for v in [*p['attributes'].values(),p['indices']]});new={v:i for i,v in enumerate(used)};out=b'';views=[]
    def view(k):
        nonlocal out
        v=dict(j['bufferViews'][k]);o=v.get('byteOffset',0);out+=b'\0'*(-len(out)%4);d=raw[o:o+v['byteLength']];v['byteOffset']=len(out);out+=d;views.append(v);return len(views)-1
    toon={p['attributes']['COLOR_0'] for m in j['meshes'] for p in m['primitives'] if 'COLOR_0' in p['attributes']}
    suund={p['attributes']['NORMAL'] for m in j['meshes'] for p in m['primitives']}
    acc=[]
    for v in used:
        a=dict(j['accessors'][v])
        if v in suund:
            # Pinnanormaal kolme baidina (KHR_mesh_quantization): kolmandik failist kokku hoitud, silm vahet ei näe
            w=j['bufferViews'][a['bufferView']];o=w.get('byteOffset',0);d=np.frombuffer(raw[o:o+w['byteLength']],'<f4').reshape(-1,3);q=np.zeros((len(d),4),'i1');q[:,:3]=np.round(d*127).clip(-127,127);d=q.tobytes()
            out+=b'\0'*(-len(out)%4);views.append({'buffer':0,'byteOffset':len(out),'byteLength':len(d),'byteStride':4,'target':34962});out+=d;a['componentType']=5120;a['normalized']=True;a['bufferView']=len(views)-1;a.pop('min',0);a.pop('max',0)
        elif v in toon and a['componentType']==5123:
            # varju jaoks piisab ühest baidist kanali kohta
            w=j['bufferViews'][a['bufferView']];o=w.get('byteOffset',0);d=raw[o:o+w['byteLength']][1::2];out+=b'\0'*(-len(out)%4);views.append({**{k:q for k,q in w.items() if k!='byteStride'},'byteOffset':len(out),'byteLength':len(d)});out+=d;a['componentType']=5121;a['bufferView']=len(views)-1
        else:a['bufferView']=view(a['bufferView'])
        acc.append(a)
    for i in j.get('images',[]):i['bufferView']=view(i['bufferView'])
    for m in j['meshes']:
        for p in m['primitives']:p['attributes']={k:new[v] for k,v in p['attributes'].items()};p['indices']=new[p['indices']]
    out+=b'\0'*(-len(out)%4);j['accessors']=acc;j['bufferViews']=views;j['buffers']=[{'byteLength':len(out)}];j['extensionsUsed']=sorted({*j.get('extensionsUsed',[]),'KHR_mesh_quantization'});j['extensionsRequired']=sorted({*j.get('extensionsRequired',[]),'KHR_mesh_quantization'});s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
    open(f,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(s)+len(out))+struct.pack('<I4s',len(s),b'JSON')+s+struct.pack('<I4s',len(out),b'BIN\0')+out)
kergemaks(os.path.join(OUT,'tatra.glb'))
kolm=lambda o:sum(len(p.vertices)-2 for p in o.data.polygons) if o.type=='MESH' else 0
print('VALMIS kolmnurki',sum(kolm(o) for o in scene.objects),'istmeid',len(SEATS),'fail',os.path.getsize(os.path.join(OUT,'tatra.glb')));print(sorted(((kolm(o),o.name) for o in scene.objects),reverse=True)[:14])
if '--pildid' in A:
    J=A.index('--pildid');P_=A[J+1] if J+1<len(A) and not A[J+1].startswith('--') else OUT;only=A[A.index('--ainult')+1].split(',') if '--ainult' in A else None
    g=MB();g.box((90,90,.02),(0,0,-.18),mat('Maa',(.16,.16,.165),.9))
    for y in(-.5335,.5335):g.box((60,.06,.16),(9,y,-.08),teras)
    obj(g,'Maa');wl=bpy.data.worlds.new('W');scene.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1);wl.node_tree.nodes['Background'].inputs[1].default_value=.9
    su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3.2;su.rotation_euler=(.7,.35,.5);scene.collection.objects.link(su)
    scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1200;scene.render.resolution_y=675;scene.view_settings.view_transform='AgX'
    lo=MB();pr=[(y*.985,z-.02) for y,z in R]+[(-1.07,1.6),(-1.05,.42),(1.05,.42),(1.07,1.6)]
    for k in range(18):
        for (y0,z0),(y1,z1) in zip(pr,pr[1:]+pr[:1]):
            w=(L-2*LOIK)/18;x0,x1=LOIK+k*w,LOIK+(k+1)*w;s0,s1=(1,.955) if k%2 else (.955,1);q=lambda x,y,z,s:(x,y*s,1.7+(z-1.7)*s);f=[q(x0,y0,z0,s0),q(x1,y0,z0,s1),q(x1,y1,z1,s1),q(x0,y1,z1,s0)];lo.face(f,hall,[(0,0)]*4);lo.face(f[::-1],hall,[(0,0)]*4)
    obj(lo,'Loots')
    def shot(n,a,b,f,e=0):
        if only and n not in only:return
        for o in scene.objects:
            if o.name.startswith('Uks_'):s=1 if o.name[5]=='a' else -1;o.rotation_euler=(0,0,(2*s*1.42 if 'volt' in o.name else -s*1.42)*e)
        cm=bpy.data.objects.new(n,bpy.data.cameras.new(n));scene.collection.objects.link(cm);cm.location=a;cm.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();cm.data.lens=f;cm.data.clip_start=.03;scene.camera=cm
        scene.render.filepath=os.path.join(P_,n+'.png');bpy.ops.render.render(write_still=True)
    shot('esi',(-6.2,4.6,1.9),(3.2,0,1.75),36);shot('ette',(-8.0,0,1.7),(0,0,1.9),62);shot('vasak3',(-7,-5.6,1.9),(5.5,0,1.6),34);shot('taga',(24.6,5.0,2.1),(14.5,0,1.7),36);shot('parem',(9.05,21,1.9),(9.05,0,2.0),36,1);shot('vasak',(9.05,-21,1.9),(9.05,0,2.0),36);shot('vankrid',(4.6,5.2,1.1),(4.6,0,.75),40);shot('ulalt',(-3,7,7.5),(6,0,2),34)
    shot('salong',(17.3,.12,2.35),(9,0,1.7),18);shot('salong2',(2.3,.35,2.4),(9,-.1,1.6),18);shot('kabiin',(1.62,-.25,2.05),(-.2,-.15,1.55),16);shot('kabiin2',(1.75,.55,2.2),(.5,-.35,1.35),20)
