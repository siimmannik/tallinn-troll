# Ikarus 260 (11 m) ja 280 (16,5 m liigend) Tallinna Autobussikoondise värvides, fotode järgi mõõdetud ja ise ehitatud.
# python tools/ikarus_varvid.py
# blender --background --python tools/ikarus.py -- troll3d [--pildid [kaust]] [--ainult esi,taga,…]
# Teljed: X = pikkus (nina x=0), +Y = parem külg (uksed), Z üles teepinnast.
# Üks fail, kaks bussi: juurika all on ühine esiosa (x 0–9,20) ning
#   Ainult_260  saba (9,20–11,0) tagumise uksega, 260 märgid          -> 280 puhul eemaldada
#   Ainult_280  esiosa otsa portaal ja 280 märgid (käib esiosa küljes) -> 260 puhul eemaldada
#   Saba_280    järelosa oma mõõdus x' = x - 6,20 (kolmas telg x'=7,86); failis nihutatud 6,20 m taha.
import bpy,sys,os,math,bmesh
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vork,nimeta
import alusraam as alus
from vork import MB,Vector,Euler,Matrix,PI
A=sys.argv[sys.argv.index('--')+1:];OUT=os.path.abspath(A[0]);TEX=os.path.join(OUT,'tekstuurid');IK=os.path.join(TEX,'ikarus')
bpy.ops.wm.read_factory_settings(use_empty=True);scene=vork.scene=bpy.context.scene
def mat(n,rgb,rough=.5,metal=0,emit=0,alpha=1,tex=None,temit=False,relief=False):
    m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    def im(s,raw=False):
        f=os.path.join(IK,s+'.png');i=nt.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f if os.path.exists(f) else os.path.join(TEX,s+'.png'),check_existing=True)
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
    if alpha=='tex':nt.links.new(i.outputs[1],b.inputs['Alpha']);m.surface_render_method='BLENDED'
    elif alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    return m
# Nimed algavad nii, nagu src/paint.js, src/vehicle.js ja src/fleet.js neid otsivad.
YEL=(.871,.381,.008)
kere=mat('Kulg_kere',(1,1,1),.3,tex='ikkere',relief=True);koll=mat('Alus_kollane',YEL,.32);uksv=mat('Uks_varv',YEL,.36);must=mat('Must_laik',(.012,.012,.013),.45)
klaas=mat('Klaas_esi',(.5,.6,.6),.04,alpha=.06);kklaas=mat('Klaas_kulg',(.26,.31,.31),.05,alpha=.16)
kumm=mat('Kumm',(.014,.014,.015),.9);tihend=mat('Tihend',(.013,.013,.014),.75);plast=mat('Plast_must',(.034,.035,.038),.6);hall=mat('Hall',(.22,.23,.24),.6)
teras=mat('Teras',(.62,.63,.64),.32,.55);alu=mat('Alumiinium',(.52,.53,.54),.45,.25);velg=mat('Velg',(.50,.50,.48),.55,.2)
nahk=mat('Istmenahk',(1,1,1),.42,tex='iknahk');porand=mat('Porand',(1,1,1),.85,tex='ikporand');sein=mat('Sein',(.60,.60,.63),.5);lagi=mat('Lagi',(.74,.69,.60),.55);beez=mat('Beez',(.56,.50,.40),.6)
tuli=mat('Esituli',(1,.93,.78),.2,0,4);laas=mat('Lambiklaas',(.50,.53,.55),.10,.55,.30);puna=mat('Tagatuli',(.72,.012,.012),.25,0,.8);pidur=mat('Pidurituli',(.72,.012,.012),.25,0,.8);suundV=mat('Suund_vasak',(1,.22,.01),.3,0,.2);suundP=mat('Suund_parem',(1,.22,.01),.3,0,.2);tagurd=mat('Tagurdustuli',(.85,.87,.88),.3,0,.1)
valgus=mat('Laevalgus',(1,.94,.80),.3,0,1.3);silt=mat('Silt',(1,1,1),.6,0,.25,tex='silt',temit=True);silid=mat('Alus_kleebis',(1,1,1),.5,tex='ikkere');nrk=mat('Alus_number',(1,1,1),.5,tex='numbrid',alpha='tex');NU=lambda nr:[(0,1-.5*nr-.5),(1,1-.5*nr-.5),(1,1-.5*nr),(0,1-.5*nr)];AL=alus.ained(mat)
def obj(mb,name,loc=(0,0,0),bevel=0,parent=None,weld=False,sharp=None):
    me=mb.mesh(name,bevel)
    if weld or sharp:
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0012);bm.to_mesh(me);bm.free()
        if sharp:
            for p in me.polygons:p.use_smooth=True
            me.set_sharp_from_angle(angle=math.radians(sharp))
    o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);o.location=loc;o.parent=parent;return o
def tyhi(name,parent=None,loc=(0,0,0)):o=bpy.data.objects.new(name,None);scene.collection.objects.link(o);o.parent=parent;o.location=loc;return o
root=tyhi('Troll');A260=tyhi('Ainult_260',root);A280=tyhi('Ainult_280',root);S280=tyhi('Saba_280',root,(6.20,0,0))
HW=1.25;FL=.94;EAVE=2.90;TOP=3.06;SK=.36;AX=(2.46,7.86);RR=.56;KP=4096/11;ZA,ZY=.33,1.705
W0,W1=1.82,2.84;X0=.42;LOIK=9.20;TR=4.04      # TR = 280 järelosa algus oma mõõdus
D0,D1,D2=(.47,1.77),(4.76,6.06),(9.23,10.53);E2,E3=(4.13,5.49),(8.51,9.83)
AK=dict(P=[(1.92,3.28),(3.36,4.68),(6.16,7.60),(7.69,9.12)],V=[(.50,1.50),(1.62,3.22),(3.30,4.69),(4.78,6.16),(6.25,7.64),(7.73,9.12)],V260=[(9.28,10.72)],P280=[(5.58,6.98),(7.06,8.44)],V280=[(4.22,5.66),(5.74,7.18),(7.26,8.70),(8.78,10.04)])
def wall(z):return HW-.05*max(0,z-1.76)**1.3-(.05*((.60-z)/.24)**1.6 if z<.60 else 0)
def uvk(x,z,row,right):
    # Koht kere lehel: rida 0–1 algab ninast, 2–3 järelosa x'=4.0-st.
    a=x if row<2 else x-4.0;L=11 if row<2 else 6.3;u=((L-a) if right else a)*KP/4096;return (u,1-(row*512+(ZY-z)*KP)/2048)
def uvn(y,z,row):return ((2400+y/2.5*931)/4096,1-(row*512+(ZY-z)*KP)/2048)
def bottom(x,axles):
    z=SK
    for a in axles:
        d=abs(x-a)
        if d<RR:z=max(z,.47+math.sqrt(RR*RR-d*d))
    return z
# ---- aken pinnal S(u,z): ümarate nurkadega kummitihend, nurkade plekk, klaasi serv
def raam(S,ua,ub,za,zb,r,ru,sh,fr,m,sg,wide=.022,out=.012,deep=.035,n=6,m2=None,Sn=None):
    pts=[]
    for cu,cz,s0 in((ub-ru,zb-r,0),(ua+ru,zb-r,1),(ua+ru,za+r,2),(ub-ru,za+r,3)):
        for k in range(n+1):t=(s0+k/n)*PI/2;pts.append((cu+ru*math.cos(t),cz+r*math.sin(t),math.cos(t)*ru/r,math.sin(t)))
    # pikad sirged servad tükeldatakse, et tihend järgiks kumerat pinda
    ring=[]
    for k,p in enumerate(pts):
        q=pts[(k+1)%len(pts)];ring.append((p,k%(n+1)!=n))
        if k%(n+1)==n:
            c=max(1,round(abs(q[0]-p[0])/max(1e-9,(ub-ua))*(18 if Sn else 1)))
            for j in range(1,c):t=j/c;ring.append(((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2],p[3]),False))
    def N(u,z):
        if not Sn:return Vector((0,sg,0))
        e=.01;a=Vector(S(u+e,z))-Vector(S(u-e,z));b=Vector(S(u,z+e))-Vector(S(u,z-e));v=a.cross(b).normalized();return v*Sn
    NN=len(ring);cm=((ua+ub)/2,(za+zb)/2)
    for k in range(NN):
        (p,arc),(q,_)=ring[k],ring[(k+1)%NN]
        if arc:
            cu,cz=(ub if (p[0]+q[0])/2>cm[0] else ua),(zb if (p[1]+q[1])/2>cm[1] else za);T=[Vector(S(p[0],p[1])),Vector(S(q[0],q[1])),Vector(S(cu,cz))]
            nn=(T[1]-T[0]).cross(T[2]-T[0]);T=T if nn.dot(N(p[0],p[1]))>0 else T[::-1];sh.face(T,m,[(0,0)]*3,True)
        P=lambda v,g,o:Vector(S(v[0]+v[2]*g,v[1]+v[3]*g))+N(v[0],v[1])*o
        for (g0,o0),(g1,o1) in (((wide,0),(wide*.8,out)),((wide*.8,out),(-wide*.7,out)),((-wide*.7,out),(-wide,.0)),((-wide,.0),(-wide,-deep))):
            f=[P(p,g0,o0),P(q,g0,o0),P(q,g1,o1),P(p,g1,o1)]
            nn=(f[1]-f[0]).cross(f[2]-f[0]);mid=(f[0]+f[2])/2-Vector(S(*cm));ref=N(p[0],p[1]) if (g0,g1)!=(-wide,-wide) else -mid
            fr.face(f if nn.dot(ref)>0 else f[::-1],m2 or tihend,[(0,0)]*4,True)
# ---- katus: ümar serv, kergelt kumer lagi
def rib():
    out=[];c=.17
    for k in range(6):t=k/5*PI/2;out.append((wall(EAVE)-c*(1-math.cos(t)),EAVE+.105*math.sin(t)))
    y0,z0=out[-1]
    for k in range(1,7):y=y0*(1-k/6);out.append((y,z0+(TOP-z0)*(1-(y/y0)**2)))
    return out+[(-y,z) for y,z in out[-2::-1]]
R=rib()
def roofz(y):
    y=abs(y)
    for (y0,z0),(y1,z1) in zip(R[:11],R[1:12]):
        if y1-1e-6<=y<=y0+1e-6:return z0+(z1-z0)*(y0-y)/(y0-y1+1e-9)
    return EAVE if y>1 else TOP
def jupp(xa,xb,parts,axles,parent,tag):
    # Üks sirge kerejupp: seinad, aknad, katus. parts: külg -> (aknad, uksed, tekstuuririda)
    sh,gl,fr=MB(),MB(),MB();ins=lambda x,l:any(a-1e-6<=x<=b+1e-6 for a,b in l)
    xs=sorted({round(v,3) for v in [xa+i*(xb-xa)/max(2,round((xb-xa)/.5)) for i in range(max(2,round((xb-xa)/.5))+1)]+[c for w,d,_ in parts.values() for q in list(w)+list(d) for c in q if xa<=c<=xb]+[a+RR*math.sin(t*PI/18) for a in axles for t in range(-9,10) if xa<a+RR*math.sin(t*PI/18)<xb]})
    xs=[v for i,v in enumerate(xs) if i==0 or v-xs[i-1]>.003]
    for sg,(win,doors,row) in parts.items():
        def sq(x0,x1,z0a,z0b,z1,m):
            pts=[(x0,z0a),(x1,z0b),(x1,z1),(x0,z1)];pts=pts[::-1] if sg>0 else pts
            sh.face([(x,sg*wall(z),z) for x,z in pts],m,[uvk(x,z,row,sg>0) if m==kere else (0,0) for x,z in pts],True)
        for a,b in zip(xs,xs[1:]):
            mid=(a+b)/2;op=ins(mid,doors)
            if not op:
                za,zb=bottom(a,axles),bottom(b,axles);lo=max(za,zb,.60)
                sq(a,b,za,zb,lo,kere);sq(a,b,lo,lo,ZY,kere);sq(a,b,ZY,ZY,W0,koll)
                if not ins(mid,win):
                    for q,r in((W0,2.3),(2.3,W1)):sq(a,b,q,q,r,koll)
            sq(a,b,W1 if not op else 2.70,W1 if not op else 2.70,EAVE,koll)
        S=lambda x,z:Vector((x,sg*wall(z),z))
        for a,b in win:
            raam(S,a,b,W0,W1,.10,.10,sh,fr,koll,sg,.024);w=b-a;zm=2.27;y=lambda z:sg*wall(z)
            def g(x0,x1,z0,z1,d):gl.quad([(x0,y(z0)-d*sg,z0),(x1,y(z0)-d*sg,z0),(x1,y(z1)-d*sg,z1),(x0,y(z1)-d*sg,z1)][::-sg],kklaas)
            g(a+.02,b-.02,W0+.02,zm,.014);c=(a+b)/2+(.12 if a>1 else 0)
            g(a+.02,c+.02,zm,W1-.02,.014);g(c-.02,b-.02,zm,W1-.02,.030)
            fr.box((w-.03,.030,.040),((a+b)/2,y(zm)-.012*sg,zm),alu);fr.box((.026,.030,W1-zm-.03),(c,y(2.55)-.020*sg,(W1+zm)/2),alu);fr.box((w-.05,.022,.016),((a+b)/2,y(W1)-.024*sg,W1-.032),alu)
            for q in(a+.035,b-.035):fr.box((.016,.022,W1-zm-.05),(q,y(2.55)-.022*sg,(W1+zm)/2),alu)
            fr.box((.03,.02,.10),(c+.05,y(2.5)-.046*sg,2.45),plast)
        # topeltliist akende all, vihmarenn serval
        l=[xa]+[c for d in doors for c in d]+[xb]
        for u,v in zip(l[::2],l[1::2]):
            if v-u>.04:
                for z,h in((1.768,.016),(1.742,.014)):fr.box((v-u,.012,h),((u+v)/2,sg*(wall(1.755)+.004),z),alu if z>1.75 else must)
        fr.box((xb-xa,.020,.018),((xa+xb)/2,sg*(wall(EAVE)+.006),EAVE+.006),koll)
    n=max(1,round((xb-xa)/1.5));rx=[xa+i*(xb-xa)/n for i in range(n+1)]
    for a,b in zip(rx,rx[1:]):
        for (p,z0),(q,z1) in zip(R,R[1:]):sh.face([(a,p,z0),(b,p,z0),(b,q,z1),(a,q,z1)],koll,[(0,0)]*4,True)
    # katusepleki liited: madal liist iga kahe tahvli vahel
    for x in rx[1:-1]:
        for (p,z0),(q,z1) in zip(R,R[1:]):n_=Vector((0,z0-z1,q-p)).normalized()*(-1 if q<p else 1);n_=n_ if n_.z>=0 else -n_;a_=[Vector((x+e,y,z))+n_*o for e,o,y,z in((-.022,.0005,p,z0),(-.012,.007,p,z0),(.012,.007,p,z0),(.022,.0005,p,z0))];b_=[Vector((x+e,y,z))+n_*o for e,o,y,z in((-.022,.0005,q,z1),(-.012,.007,q,z1),(.012,.007,q,z1),(.022,.0005,q,z1))];[sh.face([a_[k],a_[k+1],b_[k+1],b_[k]],koll,[(0,0)]*4) for k in range(3)]
    obj(sh,'Kere'+tag,parent=parent,sharp=32);obj(gl,'Aknad'+tag,parent=parent);obj(fr,'Aknaraamid'+tag,parent=parent)
jupp(X0,LOIK,{1:(AK['P'],[D0,D1],0),-1:(AK['V'],[],1)},AX,root,'')
jupp(LOIK,10.86,{1:([],[D2],0),-1:(AK['V260'],[],1)},(),A260,'_260')
jupp(TR,10.16,{1:(AK['P280'],[E2,E3],2),-1:(AK['V280'],[],3)},(7.86,),S280,'_280')
# ---- otsad: põhiplaani kaar kaarepikkuse järgi (u −1..1), kõrguse järgi muutuv kaugus ninast
def kaar(d,e):
    P=[]
    for i in range(801):
        t=-PI/2+PI*i/800;s,c=math.sin(t),abs(math.cos(t));P.append((math.copysign(abs(s)**(2/e),s),1-c**(2/e)))
    L=[0]
    for a,b in zip(P,P[1:]):L.append(L[-1]+math.hypot((b[0]-a[0])*HW,(b[1]-a[1])*d))
    def f(u):
        s=(max(-1,min(1,u))+1)/2*L[-1];lo,hi=0,800
        while hi-lo>1:
            m=(lo+hi)//2
            if L[m]<=s:lo=m
            else:hi=m
        k=(s-L[lo])/(L[hi]-L[lo] or 1);return P[lo][0]+(P[hi][0]-P[lo][0])*k,P[lo][1]+(P[hi][1]-P[lo][1])*k
    return f,L[-1]/2
def leia(f,dep):
    a,b=0,1
    for _ in range(30):
        m=(a+b)/2
        if f(m)[1]<dep:a=m
        else:b=m
    return a
KN,LN=kaar(.37,5.0);KT,LT=kaar(.14,5.5)
arc=lambda f,z,k:z-k*f*f*max(0,min(1,(z-1.70)/1.25))**1.5
def S_n(u,z):
    f,dep=KN(u);x=.050+.030*max(0,(.74-z)/.34)**2 if z<.74 else .050 if z<1.62 else .050+.145*((z-1.62)/1.35);return Vector((x+(X0-x)*dep,f*wall(z),arc(f,z,.09)))
def tagapind(X):
    X1=X-.14
    def S(u,z):f,dep=KT(u);x=X-.045*max(0,(z-1.1)/1.9)-(.05*max(0,z-2.99)/.02 if z>2.99 else 0);return Vector((x-(x-X1)*dep,f*wall(z),arc(f,z,.10)))
    return S
def ots(S,sgn,ug,win,lv,m_at,sh,gl,row,XC,n=40):
    us=sorted({round(-1+2*i/n,5) for i in range(n+1)}|{-ug,ug});us=[u for i,u in enumerate(us) if i==0 or u-us[i-1]>.004 or abs(u)==ug]
    for z0,z1 in zip(lv,lv[1:]):
        for u0,u1 in zip(us,us[1:]):
            zm=(z0+z1)/2;um=(u0+u1)/2;w=abs(um)<ug and win[0]<zm<win[1];m=win[2] if w else m_at(um,zm);q=[S(u0,z0),S(u0,z1),S(u1,z1),S(u1,z0)]
            if w:q=[p+Vector((sgn*.010,0,0)) for p in q]
            uv=[uvn(1.25-p.y if sgn>0 else 1.25+p.y,p.z,row) if m==kere else (0,0) for p in q]
            if sgn>0:q=q[::-1];uv=uv[::-1]
            (gl if w else sh).face([tuple(p) for p in q],m,uv,True)
    # kaas katuse kaareni
    top=[S(u,lv[-1]) for u in us]
    def mid(p,t):z=max(roofz(p.y),p.z);return (p.x+(XC-p.x)*t,p.y,p.z+(z-p.z)*math.sin(t*PI/2))
    for a,b in zip(top,top[1:]):
        for t0,t1 in((0,.3),(.3,.65),(.65,1)):
            f=[mid(a,t0),mid(a,t1),mid(b,t1),mid(b,t0)];sh.face(f[::-1] if sgn>0 else f,koll,[(0,0)]*4,True)
UN=leia(KN,.62);UT=leia(KT,.30);WN=(1.665,2.955);WT=(1.85,2.945)
sh,gl,fr=MB(),MB(),MB()
def mn(u,z):
    if .74<z<1.165 and abs(u)<leia(KN,.80):return must
    return kere if SK<z<ZY else koll
ots(S_n,1,UN,(*WN,klaas),[SK,.50,.62,.74,.95,1.165,1.40,1.62,WN[0],ZY,1.9,2.2,2.5,2.75,WN[1],2.99],mn,sh,gl,2,X0)
raam(S_n,-UN,UN,*WN,.20,.20/LN,sh,fr,koll,1,.034,.014,.03,8,None,-1)
body=obj(sh,'Nina',parent=root,sharp=35);obj(gl,'Esiklaas',parent=root);obj(fr,'Esiraam',parent=root)
def skin(y,z,S=S_n):
    a,b=-1,1
    for _ in range(26):
        m=(a+b)/2
        if S(m,z).y<y:a=m
        else:b=m
    return S((a+b)/2,z).x
def raud(d,S,sgn,rows,m,ua=1,n=40):
    # põrkeraud: läbilõige (kaugus pinnast, laiuse kordaja, kõrgus)
    us=[-ua+2*ua*i/n for i in range(n+1)]
    P=[[(lambda p:Vector((p.x-sgn*o*(1 if abs(u)<.9 else 1-(abs(u)-.9)*3),p.y*k,z)))(S(u,z)) for o,k,z in rows] for u in us];N=len(rows)
    for a,b in zip(P,P[1:]):
        for k in range(N):
            j=(k+1)%N;f=[a[k],a[j],b[j],b[k]];f=f[::-1] if sgn>0 else f;d.face(f,m,[(0,0)]*4,True)
    for e,q in((P[0],1),(P[-1],-1)):d.face(e[::q*sgn],m,[(0,0)]*N)
d=MB();vr=MB();F_=lambda y,z,o=0:Vector((skin(y,z)-o,y,z))
def seitse(mb,s,y,z,x,h,m,sgn=1,F=None):
    # Kandilised numbrid 2, 6, 8, 0 üheksast ribast nagu tehase märgil
    seg={'2':'abged','6':'afgedc','8':'abcdefg','0':'abcdef'};w=h*.80;t=h*.17
    for i,c in enumerate(s):
        o=-sgn*(i-(len(s)-1)/2)*w*1.28
        for k in seg[c]:
            sy,sz,py,pz=dict(a=(w,t,0,h/2),d=(w,t,0,-h/2),g=(w,t,0,0),f=(t,h/2+t,w/2,h/4),b=(t,h/2+t,-w/2,h/4),e=(t,h/2+t,w/2,-h/4),c=(t,h/2+t,-w/2,-h/4))[k];mb.box((.008,sy,sz),(x,y+o+sgn*py,z+pz),m)
# võre: tihe võrk (ribid), kaks kroomliistu, tuled
for k in range(9):z=.79+k*.041;vr.box((.006,1.80,.010),(skin(.4,.95)-.003,0,z),plast)
for k in range(37):y=-.90+k*.05;vr.box((.004,.006,.36),(skin(y,.95)-.002,y,.955),plast)
for z in(.915,1.025):
    for i in range(14):a,b=-.86+1.72*i/14,-.86+1.72*(i+1)/14;d.tube(F_(a,z,.012),F_(b,z,.012),.0075,alu,8)
for s in(-1,1):
    y=s*1.055;x=skin(y,.955);d.cyl(.128,.05,(x-.006,y,.955),alu,'X',30);d.cyl(.117,.05,(x-.011,y,.955),plast,'X',30);d.ball(.112,(x-.028,y,.955),laas,(.28,1,1),24,12);d.ball(.062,(x-.0490,y,.955),tuli,(.20,1,1),18,10)
    for k in range(-4,5):vr.box((.003,.002,.20*math.sqrt(1-(k/5)**2)),(x-.0605,y+k*.022,.955),alu)
    y=s*1.02;x=skin(y,1.262);d.box((.045,.225,.092),(x+.004,y,1.262),suundP if s>0 else suundV,(0,0,-s*.20));d.box((.030,.242,.108),(x+.009,y,1.262),plast,(0,0,-s*.20))
raud(d,S_n,1,[(.060,1.012,.780),(.075,1.016,.745),(.075,1.016,.565),(.060,1.012,.535),(-.01,1,.525),(-.01,1,.79)],koll,.93)
for s in(-1,1):
    y=s*.565;x=skin(y,.65)-.080;d.box((.035,.225,.285),(x,y,.655),must);d.box((.030,.19,.22),(x-.012,y,.648),plast);d.cyl(.022,.02,(x-.030,y,.62),must,'X',14)
d.box((.012,.60,.135),(skin(0,.655)-.082,0,.652),plast);d.cyl(.024,.012,(skin(.40,.70)-.078,.40,.70),must,'X',14)   # veoaasa auk
# keskpost: lai alumiiniumliist kahe klaasipoole vahel
for a,b in zip([1.66,2.1,2.5],[2.1,2.5,2.96]):
    p,q=S_n(0,a),S_n(0,b);D=(q-p);c=(p+q)/2;d.box((.030,.062,D.length+.004),(c.x-.012,0,c.z),alu,(0,math.atan2(D.x,D.z),0))
d.tube((skin(0,1.95)-.05,-.05,1.90),(skin(0,2.1)-.05,-.05,2.08),.008,plast,8)
# kojamehed (mäng joonistab liikuvad ise)
w=MB()
for y0 in(-.80,.78):q=1 if y0>0 else -1;w.tube(F_(y0,1.60,.04),F_(y0-q*.52,1.98,.05),.011,plast);w.tube(F_(y0-q*.50,1.72,.03),F_(y0-q*.56,2.32,.03),.012,plast);w.cyl(.024,.05,F_(y0,1.60,.02),plast,'X',14)
obj(w,'Kojamehed',parent=root)
# linnasilt ülal ukse pool, tellitud-silt all: valged tahvlid klaasi taga
def tahvel(mb,y0,y1,z0,z1,m,uv,back=.055,S=S_n,sgn=1):
    x0,x1=S(0,z0).x+sgn*back,S(0,z1).x+sgn*back;l,q=(y1,y0) if sgn>0 else (y0,y1);mb.quad([(x0,l,z0),(x0,q,z0),(x1,q,z1),(x1,l,z1)],m,uv)
s=MB();tahvel(s,.10,1.00,2.63,2.815,silt,((0,0),(1,0),(1,1),(0,1)),.075);obj(s,'Sihtsilt',parent=root)
d.box((.012,.94,.225),(S_n(0,2.72).x+.088,.55,2.722),hall,(0,.107,0))
KU=lambda x,y,w,h:((x/4096,1-(y+h)/2048),((x+w)/4096,1-(y+h)/2048),((x+w)/4096,1-y/2048),(x/4096,1-y/2048))
SX=3340;TELL=KU(SX+1,1537,378,118)
# ---- välispeeglid: vasak lühikesel, parem pikal torul ukse nurga ees
def peegel(name,C,w,h,yaw,arms):
    E=Euler((0,.03,yaw));Rm=E.to_matrix();P=lambda x,y,z:C+Rm@Vector((x,y,z));q=MB();n=20
    def ring(x,k):return [P(x,math.copysign(abs(math.cos(t))**.45,math.cos(t))*w/2*k,math.copysign(abs(math.sin(t))**.45,math.sin(t))*h/2*k) for t in(2*PI*i/n+.01 for i in range(n))]
    prof=[(.030,.97),(.030,1.0),(.0,1.0),(-.030,.90),(-.048,.60)];rr=[ring(*p) for p in prof]
    for a,b in zip(rr,rr[1:]):
        for i in range(n):j=(i+1)%n;d.face([a[j],b[j],b[i],a[i]],plast,[(0,0)]*4,True)
    d.face(rr[-1][::-1],plast,[(0,0)]*n);d.face(rr[0],plast,[(0,0)]*n)
    W,H=w*.44,h*.455;e=MB();e.quad([P(.0312,-W,-H),P(.0312,W,-H),P(.0312,W,H),P(.0312,-W,H)],mat('Ekraan_peegel_'+name,(.02,.02,.03),.3));obj(e,'Ekr_peegel_'+name,parent=root)
    for pts in arms:
        pts=[Vector(p) for p in pts]
        for a,b in zip(pts,pts[1:]):d.tube(a,b,.011,plast,10);d.ball(.011,b,plast,(1,1,1),8,6)
Cv,Cp=Vector((.33,-1.455,2.27)),Vector((-.10,1.475,2.40))
peegel('V',Cv,.205,.36,.36,[[(.40,-1.235,2.50),(.34,-1.40,2.50),Cv+Vector((-.03,0,.04))],[(.40,-1.235,2.10),(.34,-1.38,2.12),Cv+Vector((-.03,0,-.06))]])
peegel('P',Cp,.205,.36,-.62,[[(.36,1.235,2.60),(.06,1.42,2.66),(-.09,1.49,2.62),Cp+Vector((-.03,0,.03))],[(.36,1.235,2.36),(.06,1.42,2.64)]])
# katus: luugid, õhuvõtukast, markertuled
def luuk(m,x,y=0,l=.78,w=.66):m.box((l,w,.045),(x,y,TOP+.028),koll);m.box((l+.05,w+.05,.016),(x,y,TOP+.004),hall)
def ventkast(m,x):m.box((.62,1.0,.07),(x,0,TOP+.03),koll);[m.box((.02,.9,.02),(x-.32,0,TOP+.012+k*.02),hall) for k in range(2)]
for x in(3.1,5.4,7.7):luuk(d,x)
ventkast(d,.92)
for s in(-1,1):
    d.ball(.034,(.46,s*.98,2.995),suundP if s>0 else suundV,(1.5,.8,.8),12,8)
    for x in((3.02,) if s>0 else (2.05,)):d.box((.055,.026,.115),(x,s*(HW+.008),1.50),suundP if s>0 else suundV)
for a,b in(D0,D1):d.box((b-a+.04,.030,.035),((a+b)/2,wall(2.70)+.004,2.705),koll)
obj(d,'Detailid',bevel=.004,parent=root);obj(vr,'Vore',parent=root)
# ---- rattad: valgeks värvitud teraspöiad kümne mutriga
def lathe(m,O,N,prof,mt,seg):
    N=Vector(N);sg=1 if N.y>0 else -1;P=[[O+Vector((r*math.cos(2*PI*i/seg),sg*h,r*math.sin(2*PI*i/seg))) for i in range(seg)] for r,h in prof]
    for a,b in zip(P,P[1:]):
        for i in range(seg):j=(i+1)%seg;f=[a[i],b[i],b[j],a[j]];m.face(f if sg>0 else f[::-1],mt,[(0,0)]*4,True)
def ratas(name,x,y,dual,parent):
    m=MB();sg=1 if y>0 else -1;N=(0,sg,0);O=Vector((0,0,0));e=.140
    lathe(m,O,N,[(.0004,-.13),(.30,-.13),(.45,-.125),(.482,-.10),(.492,-.05),(.492,.08),(.482,e-.014),(.45,e),(.335,e-.004),(.298,e-.014)],kumm,40)
    for k in range(3):lathe(m,O,N,[(.4935,-.055+k*.045),(.4935,-.047+k*.045)],plast,40)
    if dual:lathe(m,Vector((0,-sg*.32,0)),N,[(.30,-.14),(.45,-.14),(.492,-.09),(.492,.08),(.45,.14),(.30,.14)],kumm,28)
    if dual:lathe(m,O,N,[(.298,e-.014),(.292,e+.006),(.280,e-.008),(.262,.02),(.238,-.02),(.160,-.03),(.140,.045),(.125,.065),(.0004,.070)],velg,36);bz,br=-.026,.190
    else:lathe(m,O,N,[(.298,e-.014),(.292,e+.006),(.280,e-.006),(.266,.055),(.244,.070),(.214,.105),(.150,.112),(.132,.150),(.112,.172),(.0004,.176)],velg,36);bz,br=.108,.180
    for i in range(10):
        a=2*PI*i/10;m.cyl(.0145,.034,(br*math.cos(a),sg*(bz+.014),br*math.sin(a)),hall,'Y',6);a+=PI/10;r=.242 if not dual else .224;z=.074 if not dual else -.012
        m.cyl(.026,.010,(r*math.cos(a),sg*(z+.004),r*math.sin(a)),plast,rot=(PI/2,0,0),seg=10)
    m.cyl(.055,.012,(0,sg*(.178 if not dual else .072),0),plast,'Y',18);return obj(m,name,(x,y,.492),parent=parent)
for i,x in enumerate(AX):
    for sg,n in((1,'P'),(-1,'V')):ratas('Ratas_%d_%s'%(i,n),x,sg*(HW-.17),i==1,root)
for sg,n in((1,'P'),(-1,'V')):ratas('Ratas_2_'+n,7.86,sg*(HW-.17),False,S280)      # x' 7,86 = tegelik 14,06
def koobas(axles,xa,xb,parent,tag,doors=()):
    # Rattakoopad on seest kinni ja põhi on üleni must: läbi auto ei paista kusagilt valgust.
    ar=MB();po=AL['pohi']
    for a in axles:
        for sg in(1,-1):
            pr=[(a+RR*math.cos(PI*i/14),.47+RR*math.sin(PI*i/14)) for i in range(15)];pr=[p for p in pr if p[1]>=.60];pr=[(pr[0][0],.36)]+pr+[(pr[-1][0],.36)]
            for p,q in zip(pr,pr[1:]):f=[(p[0],sg*(HW-.012),p[1]),(q[0],sg*(HW-.012),q[1]),(q[0],sg*.57,q[1]),(p[0],sg*.57,p[1])];ar.face(f if sg<0 else f[::-1],po,[(0,0)]*4,True)
            # äär kere ava taga: ava on kaarest veidi laiem ja salongi hele sein paistis praost
            o=lambda p:(a+(p[0]-a)*1.16,p[1] if p[1]<.6 else .47+(p[1]-.47)*1.16)
            for p,q in zip(pr,pr[1:]):f=[(k[0],sg*(HW-.016),k[1]) for k in(p,q,o(q),o(p))];ar.face(f if sg>0 else f[::-1],po,[(0,0)]*4)
            fan=[(p[0],sg*.57,p[1]) for p in pr[1:-1]]+[(pr[-1][0],sg*.57,.62),(pr[0][0],sg*.57,.62)];ar.face(fan if sg<0 else fan[::-1],po,[(0,0)]*len(fan))
            # vahekäigu põranda serv (y .61, z .92) ulatub kaare ülaossa: must laud ette
            ar.box((1.04,.012,.16),(a,sg*.632,.975),po)
            ar.box((.012,.38,.34),(a+RR+.03,sg*1.03,.36),kumm);ar.box((.03,.40,.035),(a+RR+.025,sg*1.03,.525),AL['raud'])
    # põhi: keskelt madalam, külgedel seina ja uste vahel
    ar.box((xb-xa-.1,1.16,.03),((xa+xb)/2,0,.735),po);cut=sorted([(a-RR-.02,a+RR+.02) for a in axles]+[(p-.03,q+.03) for p,q in doors])
    for sg in(-1,1):
        l=[xa+.03]+[c for p,q in (cut if sg>0 else [(a-RR-.02,a+RR+.02) for a in axles]) for c in(p,q)]+[xb-.03]
        for u,w_ in zip(l[::2],l[1::2]):
            if w_-u>.05:
                ar.box((w_-u,.66,.03),((u+w_)/2,sg*.90,.60),po);ar.box((w_-u,.02,.15),((u+w_)/2,sg*.58,.67),po);ar.box((w_-u,.03,.05),((u+w_)/2,sg*1.17,.40),AL['raud'])
                for x in(u+.012,w_-.012):ar.box((.02,.60,.24),(x,sg*.90,.49),po)
    for p,q in doors:ar.box((q-p+.06,.66,.02),((p+q)/2,.91,.372),po)
    alus.raam(ar,AL,xa+.05,xb-.05,.40,.655,1.05,[(a-.80,a+.80) for a in axles],.62)
    obj(ar,'Koopad'+tag,parent=parent)
koobas(AX,.40,LOIK,root,'',[D0,D1]);koobas((),LOIK,10.9,A260,'_260',[D2]);koobas((7.86,),TR,10.2,S280,'_280',[E2,E3])
# ---- mis põhja all on: sillad, mootor ja käigukast, kardaan, summuti, õhk ja kütus
d=MB();RW=.492;TR_=HW-.17
alus.esisild(d,AL,AX[0],RW,TR_,True);alus.veosild(d,AL,AX[1],RW,TR_,0,True,.62)
alus.diisel(d,AL,3.70,5.20,.02,.555);alus.kardaan(d,AL,(5.96,.12,.53),(7.56,0,.50))
# väljalase: kollektorist mööda vasakut poolt üle tagasilla summutini
V_=lambda P,r,m=AL['rooste'],n=10:alus.voolik(d,P,r,m,n)
V_([(5.20,-.26,.35),(5.75,-.27,.42),(6.75,-.27,.44),(7.30,-.27,.66),(8.35,-.27,.68),(8.60,-.34,.46)],.044);alus.summuti(d,AL,(9.02-.02,-.36,.44),.125,.62)
# suruõhk: pudelid esisilla taga ja tagasilla taga, torud mööda pikitala
for y in(.27,-.27):alus.pudel(d,AL,(8.72,y+.45 if y>0 else -.80,.45),.115,.62)
for y in(-.80,):alus.pudel(d,AL,(3.42,y,.44),.105,.50)
alus.pudel(d,AL,(1.55,.0,.50),.115,.70,'Y');alus.pudel(d,AL,(1.83,.0,.50),.115,.70,'Y')
for y,m,r in((.46,AL['tolm'],.011),(.485,AL['rooste'],.011),(-.46,AL['kumm'],.016)):d.tube((.7,y,.60),(9.1,y,.60),r,m,5)
# kütusepaak vasakul, akukast nina taga, kütusefilter ja kliirensit mõõtev alumine serv
d.box((1.02,.50,.24),(4.72,-.86,.47),AL['pohi']);[d.box((.035,.52,.26),(x,-.86,.47),AL['tolm']) for x in(4.35,5.09)];d.box((.80,.46,.22),(1.05,-.76,.47),AL['pohi']);d.box((.70,.42,.02),(1.05,-.76,.355),AL['raud'])
for sg in(-1,1):d.box((.05,.06,.20),(.52,sg*.40,.56),AL['raud'])
alus.konks(d,AL,.42,.50,-1);obj(d,'Alus',parent=root)
def tagaosa(X,parent,tag,toru):
    d=MB();alus.konks(d,AL,X-.12,.46,1);d.box((.10,1.50,.10),(X-.30,0,.55),AL['raud'])
    if toru:V_=alus.voolik;V_(d,[(9.36,-.36,.44),(9.70,-.33,.42),(X-.45,-.32,.38)],.042,AL['rooste'],10);alus.kast(d,AL,(9.75,.25,.52),(.80,.46,.22),1);d.box((.62,.40,.20),(9.75,-.82,.48),AL['pohi'])
    else:
        alus.pudel(d,AL,(9.25,.34,.50),.115,.70);alus.pudel(d,AL,(9.25,-.34,.50),.115,.70);d.box((.70,.42,.22),(9.3,-.84,.48),AL['pohi'])
    obj(d,'Alus'+tag,parent=parent)
tagaosa(11.0,A260,'_260',True);tagaosa(10.30,S280,'_280',False)
# 280 kolmas sild on pööratav: tala, õhkvedrud ja roolivardad, mis tulevad liigendist
d=MB();alus.esisild(d,AL,7.86,RW,TR_,True);alus.voolik(d,[(4.2,.12,.50),(6.0,.16,.50),(7.62,.30,.46)],.022,AL['tolm'],8);alus.pudel(d,AL,(6.70,-.10,.52),.115,.70);alus.kast(d,AL,(6.65,-.82,.48),(.70,.40,.20),-1)
for y,m in((.46,AL['tolm']),(-.46,AL['kumm'])):d.tube((4.2,y,.60),(10.0,y,.60),.012,m,5)
# liigend altpoolt: järelosa tiisel, pöördpärg ja selle kaks amortisaatorit (telg x' = 3,52)
alus.tala(d,[(4.30,-.46,.52),(4.02,-.44,.40),(3.60,-.12,.375)],.11,.09,AL['raud']);alus.tala(d,[(4.30,.46,.52),(4.02,.44,.40),(3.60,.12,.375)],.11,.09,AL['raud']);alus.treitud(d,(3.52,0,.335),(0,0,1),[(.001,0),(.15,0),(.15,.03),(.36,.035),(.36,.075),(.001,.08)],AL['raud'],22);d.box((.10,1.10,.10),(4.28,0,.52),AL['raud']);obj(d,'Alus_280',parent=S280)
d=MB();alus.treitud(d,(9.72,0,.42),(0,0,1),[(.40,0),(.44,.005),(.44,.05),(.001,.05)],AL['tolm'],24)
for q in(-1,1):alus.tala(d,[(8.95,q*.46,.55),(9.22,q*.46,.44),(9.60,q*.26,.445)],.11,.09,AL['raud']);alus.amort(d,AL,(9.05,q*.72,.47),(9.70,q*.40,.40),.034)
d.box((.10,1.60,.10),(8.98,0,.55),AL['raud']);d.tube((9.0,-.42,.42),(9.0,-.9,.40),.042,AL['rooste'],12);obj(d,'Alus_liigend',parent=A280)
# ---- uksed: neli kitsast paneeli; iga poole välimine pool on eraldi laps (Uks_0a_volt), et saaks kokku käia
UZ,HU=.40,2.29
def paneel_(name,loc,w,dr,low,parent,edge):
    m=MB();t=.017;S=lambda s:(lambda x,z:Vector((x,s*t,z)));xa,xb=(0,w) if dr>0 else (-w,0);r=.085;c=(xa+xb)/2;holes=([(.17,.86)] if low else [])+[(1.12,2.13)]
    for s in(1,-1):
        zz=0
        for h0,h1 in holes+[(HU,HU)]:
            if h0-zz>.001:
                f=[(xa,s*t,zz),(xb,s*t,zz),(xb,s*t,h0),(xa,s*t,h0)];m.face(f if s<0 else f[::-1],uksv,[(0,0)]*4)
            if h1>h0:
                for q0,q1 in((xa,c-r),(c+r,xb)):f=[(q0,s*t,h0),(q1,s*t,h0),(q1,s*t,h1),(q0,s*t,h1)];m.face(f if s<0 else f[::-1],uksv,[(0,0)]*4)
                raam(S(s),c-r,c+r,h0,h1,r*.999,r*.999,m,m,uksv,s,.013,.006,t,6)
                if s>0:m.quad([(c-r,0,h0),(c+r,0,h0),(c+r,0,h1),(c-r,0,h1)][::-1],kklaas)
            zz=h1
    for x in(xa,xb):f=[(x,-t,0),(x,t,0),(x,t,HU),(x,-t,HU)];m.face(f if x==xb else f[::-1],uksv,[(0,0)]*4)
    m.box((w,2*t,.004),(c,0,.001),tihend)
    m.box((.026,.052 if edge else .040,HU-.01),(dr*(w-.004) if edge else dr*(w-.002),0,HU/2),tihend)
    if edge:m.tube((dr*(w-.05),-.045,.95),(dr*(w-.05),-.045,1.75),.012,tihend,8)
    else:
        for z in(.98,2.21):m.box((.05,.012,.075),(dr*w,t+.004,z),uksv,(0,0,0));m.cyl(.008,.09,(dr*w,t+.012,z),uksv,seg=8)
    return obj(m,name,loc,parent=parent)
def uks(n,a,b,parent,low):
    for s,x0,dr in(('a',a,1),('b',b,-1)):
        w=(b-a)/4-.003;o=paneel_('Uks_%d%s'%(n,s),(x0,HW-.045,UZ),w,dr,low,parent,False);paneel_('Uks_%d%s_volt'%(n,s),(dr*w,0,0),w,dr,low,o,True)
uks(0,*D0,root,True);uks(1,*D1,root,False);uks(2,*D2,A260,False);uks(3,*E2,S280,False);uks(4,*E3,S280,False)
# ---- sabad
def saba(X,parent,tag,nr):
    S=tagapind(X);sh,gl,fr,d=MB(),MB(),MB(),MB();T=lambda y,z,o=0:Vector((skin(y,z,S)+o,y,z))
    ots(S,-1,UT,(*WT,kklaas),[SK,.50,.62,.80,1.0,1.2,1.45,ZY,WT[0],2.1,2.4,2.7,WT[1],2.99],lambda u,z:kere if z<ZY else koll,sh,gl,3,X-.14,34)
    raam(S,-UT,UT,*WT,.17,.17/LT,sh,fr,koll,1,.034,.014,.03,8,None,1)
    obj(sh,'Tagasein'+tag,parent=parent,sharp=35);obj(gl,'Tagaklaas'+tag,parent=parent);obj(fr,'Tagaraam'+tag,parent=parent)
    raud(d,S,-1,[(.050,1.012,.815),(.062,1.016,.785),(.062,1.016,.605),(.050,1.012,.575),(-.01,1,.565),(-.01,1,.825)],koll,1.0,30)
    ys=[-1.12+2.24*i/10 for i in range(11)]
    for z,m,r in((1.768,alu,.009),(1.742,must,.007)):
        for a,b in zip(ys,ys[1:]):d.tube(T(a,z,.004),T(b,z,.004),r,m,6)
    for s in(-1,1):
        for y,m in((1.065,suundP if s>0 else suundV),(.900,pidur),(.735,tagurd)):x=skin(s*y,.925,S);d.box((.040,.152,.196),(x+.004,s*y,.925),plast);d.box((.045,.140,.184),(x+.008,s*y,.925),m)
        d.box((.046,.044,.12),(skin(s*.900,.925,S)+.009,s*.875,.925),puna)
        d.box((.03,.21,.115),(skin(s*.5,.70,S)+.062,s*.50,.70),plast);d.cyl(.042,.02,(skin(s*.86,.47,S)+.004,s*.86,.47),puna,'X',16);d.ball(.036,(X-.32,s*.98,2.985),puna,(1.4,.8,.8),12,8)
        d.box((.03,.05,.11),(skin(s*.32,.93,S)+.010,s*.315,.93),plast)
    d.box((.03,.48,.045),(skin(0,1.07,S)+.012,0,1.075),alu)
    d.quad([(X+.012,-.26,.872),(X+.012,.26,.872),(X+.012,.26,.988),(X+.012,-.26,.988)],silid,KU(SX+270,1028+nr*100,391,85))
    x=X+.006;d.quad([(x-.002,.58,1.095),(x-.010,1.03,1.095),(x-.010,1.03,1.265),(x-.002,.58,1.265)],nrk,NU(nr))
    if nr==0:d.tube((X-.50,-.32,.38),(X+.01,-.32,.36),.042,hall,14);d.cyl(.036,.012,(X+.012,-.32,.36),must,'X',14)
    luuk(d,X-1.35 if nr else X-1.2)
    obj(d,'Sabadetailid'+tag,bevel=.004,parent=parent);t=MB();tahvel(t,.12,1.02,1.90,2.085,silt,((0,0),(1,0),(1,1),(0,1)),.075,S,-1)
    obj(t,'Tagasilt'+tag,parent=parent);return S
saba(11.0,A260,'_260',0);saba(10.30,S280,'_280',1)
def margid(parent,tag,nr,s):
    m=MB();x=skin(-.30,.97)-.020;m.box((.004,.40,.128),(x+.006,-.30,.97),must);seitse(m,s,-.30,.97,x,.078,alu)
    xp=skin(0,.655)-.0895;m.quad([(xp,.26,.597),(xp,-.26,.597),(xp,-.26,.711),(xp,.26,.711)],silid,KU(SX+270,1028+nr*100,391,85))
    for sg,c in((1,2.78),(-1,2.62)):
        y=sg*(HW+.0025);q=[(c+sg*.215,y,1.155),(c-sg*.215,y,1.155),(c-sg*.215,y,1.32),(c+sg*.215,y,1.32)];m.quad(q,nrk,NU(nr))
    obj(m,'Margid'+tag,parent=parent)
margid(A260,'_260',0,'260');margid(A280,'_280',1,'280')
t=MB();t.tube((9.0,-.9,.40),(9.0,-1.18,.36),.042,hall,14)
# ---- 280 liigendi portaalid: must raam, mille külge lõõts kinnitub
def portaal(x,face,mb):
    o=[(x,y,z) for y,z in [(wall(EAVE),EAVE)]+R[1:-1]+[(-wall(EAVE),EAVE),(-HW,1.76),(-HW,.60),(-1.15,.40),(1.15,.40),(HW,.60),(HW,1.76)]];n=len(o);i=[(x,max(-.98,min(.98,y)),max(FL,min(2.62,z))) for _,y,z in o]
    for k in range(n):
        j=(k+1)%n;f=[o[k],o[j],i[j],i[k]];mb.face(f if face>0 else f[::-1],must,[(0,0)]*4);mb.face(f[::-1] if face>0 else f,must,[(0,0)]*4)
    for a,b in zip(o,o[1:]+o[:1]):mb.tube(Vector(a)+Vector((face*.02,0,0)),Vector(b)+Vector((face*.02,0,0)),.024,kumm,8)
portaal(LOIK-.005,1,t);obj(t,'Liigend_ees',parent=A280);t=MB();portaal(TR+.005,-1,t);obj(t,'Liigend_taga',parent=S280)
G=dict(HW=HW,FL=FL,wall=wall,W0=W0,W1=W1,D0=D0,D1=D1,D2=D2,E2=E2,E3=E3,LOIK=LOIK,TR=TR,skin=skin,S_n=S_n,tahvel=tahvel,KU=KU,SX=SX,TELL=TELL,AK=AK,UZ=UZ)
M=dict(koll=koll,uksv=uksv,must=must,kklaas=kklaas,klaas=klaas,kumm=kumm,tihend=tihend,plast=plast,hall=hall,teras=teras,alu=alu,nahk=nahk,porand=porand,sein=sein,lagi=lagi,beez=beez,valgus=valgus,silid=silid,puna=puna)
import ikarus_salong,ikarus_kabiin
SEATS=ikarus_salong.build(obj,mat,M,root,A260,A280,S280,G);ikarus_kabiin.build(obj,mat,M,root,G)
for k,(x,y,z,f,par) in enumerate(SEATS):o=tyhi('Koht_%d'%k,par,(x,y,z));o.rotation_euler=(0,0,0 if f>0 else PI)
nimeta.salvesta(os.path.join(OUT,'ikarus.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'ikarus.glb'),export_format='GLB',export_yup=True,export_image_format='WEBP',export_image_quality=84)
def kolm(o):return sum(len(p.vertices)-2 for p in o.data.polygons) if o.type=='MESH' else 0
def all_(o):return kolm(o)+sum(all_(c) for c in o.children)
T,a,b,c=(all_(o) for o in(root,A260,A280,S280));print('VALMIS kolmnurki: 260',T-b-c,'280',T-a,'istmeid 260',sum(s[4] in(root,A260) for s in SEATS),'280',sum(s[4]!=A260 for s in SEATS))
if '--pildid' in A:
    K=A.index('--pildid');P_=A[K+1] if K+1<len(A) and not A[K+1].startswith('--') else OUT;only=A[A.index('--ainult')+1].split(',') if '--ainult' in A else None
    g=MB();g.box((90,90,.02),(0,0,-.01),mat('Maa',(.16,.16,.165),.9));obj(g,'Maa')
    wl=bpy.data.worlds.new('W');scene.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1);wl.node_tree.nodes['Background'].inputs[1].default_value=.9
    su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3.2;su.rotation_euler=(.7,.35,.5);scene.collection.objects.link(su)
    scene.render.engine='BLENDER_EEVEE';scene.render.resolution_x=1200;scene.render.resolution_y=675;scene.view_settings.view_transform='AgX'
    def lahti(e):
        for o in scene.objects:
            if o.name.startswith('Uks_'):
                s=1 if o.name[5]=='a' else -1;o.rotation_euler=(0,0,(2*s*1.38 if 'volt' in o.name else -s*1.38)*e)
    # lõõts ainult pildi jaoks (mängus joonistab selle src/joint.js)
    lo=MB();pr=[(y*.985,z-.03) for y,z in R]+[(-1.21,1.7),(-1.18,.48),(1.18,.48),(1.21,1.7)]
    for k in range(22):
        for (y0,z0),(y1,z1) in zip(pr,pr[1:]+pr[:1]):
            x0,x1=9.2+k*1.04/22,9.2+(k+1)*1.04/22;s0,s1=(1,.95) if k%2 else (.95,1);q=lambda x,y,z,s:(x,y*s,1.7+(z-1.7)*s);f=[q(x0,y0,z0,s0),q(x1,y0,z0,s1),q(x1,y1,z1,s1),q(x0,y1,z1,s0)];lo.face(f,kumm,[(0,0)]*4);lo.face(f[::-1],kumm,[(0,0)]*4)
    LO=obj(lo,'Loots');ALL=lambda o:[o]+[q for c in o.children for q in ALL(c)]
    def shot(n,buss,a,b,f,e=0):
        if only and n not in only:return
        for o in ALL(A260):o.hide_render=buss==280
        for o in ALL(A280)+ALL(S280)+[LO]:o.hide_render=buss==260
        lahti(e);cm=bpy.data.objects.new(n,bpy.data.cameras.new(n));scene.collection.objects.link(cm);cm.location=a;cm.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();cm.data.lens=f;cm.data.clip_start=.03;scene.camera=cm
        scene.render.filepath=os.path.join(P_,n+'.png');bpy.ops.render.render(write_still=True)
    shot('esi',260,(-5.4,3.6,1.8),(2.6,0,1.45),38,.0);shot('ette',260,(-6.0,0,1.7),(0,0,1.6),62);shot('esi280',280,(-6.4,-5.6,1.9),(5.0,0,1.4),34)
    shot('taga',260,(16.6,4.6,2.1),(8.2,0,1.45),40);shot('taga280',280,(21.5,6.4,2.3),(9.5,0,1.4),34,1);shot('parem',280,(8.2,17.5,1.9),(8.2,0,1.6),33);shot('vasak',260,(5.5,-14,1.8),(5.5,0,1.6),36);shot('parem260',260,(5.5,14,1.8),(5.5,0,1.6),36,1)
    shot('kabiin',260,(1.62,-.61,2.17),(-.2,-.44,1.50),15);shot('kabiin2',260,(1.75,.42,2.15),(.6,-.62,1.35),20,1);shot('salong',260,(10.3,.12,2.42),(3,0,1.75),18);shot('salong2',260,(2.25,.05,2.45),(9,.05,1.65),18);shot('salong280',280,(15.6,.12,2.42),(8,0,1.75),18)
