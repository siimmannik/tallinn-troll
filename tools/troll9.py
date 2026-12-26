# Škoda 9Tr (Tallinn 1966–2000) mängu jaoks. Mudel: "Skoda 9tr", autor Randonavt, CC Attribution 4.0,
# https://sketchfab.com/3d-models/skoda-9tr-91832c52b6214966a5c8385b4514d720 . See skript toob allalaaditud
# faili mängu teljestikku ja mõõtu, jagab liikuvad osad nii, nagu mäng neid ootab, ning teeb mudeli kergemaks.
# blender --background --python tools/troll9.py -- <skoda_9tr.glb> troll3d [--pildid]
# Teljed nagu failis troll14.py: X = pikkus (nina x=0), +Y = parem külg (uksed), Z üles teepinnast.
# Mudelilt on kere, uksed, salong ja kabiin; rattad, põhjaalune, esilaternad ja liinisildid on siin tehtud. Eeskujuks oli
# Tallinna troll 206 (fotod, ainult vaatamiseks): valged põrkerauad, silt katusekumeruse aknas.
import bpy,sys,os,math
import numpy as np
from mathutils import Matrix,Vector
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import nimeta,vork,bmesh,alusraam as alus
from vork import MB,PI
A=sys.argv[sys.argv.index('--')+1:];SRC=A[0];OUT=os.path.abspath(A[1]);TEX=os.path.join(OUT,'tekstuurid')
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=SRC);sc=bpy.context.scene;VL=bpy.context.view_layer;vork.scene=sc
# Mudeli ühik on pool sentimeetrit: laius 2,5 m ja pikkus 11 m tulevad siis õiged.
K=.005/.00456;M=Matrix(((0,-K,0,0),(K,0,0,0),(0,0,K,0),(0,0,0,1)))
tmp=bpy.data.objects.new('tmp',None);sc.collection.objects.link(tmp)
for o in [o for o in sc.objects if o.parent is None and o is not tmp]:o.parent=tmp
tmp.matrix_world=M;VL.update()
W=lambda o:[o.matrix_world@Vector(c) for c in o.bound_box]
body=[p for o in sc.objects if o.type=='MESH' and o.name.startswith('body_base') for p in W(o)];wheel=[p for o in sc.objects if o.type=='MESH' and 'wheel' in o.name for p in W(o)]
tmp.matrix_world=Matrix.Translation((-min(p.x for p in body),-(min(p.y for p in body)+max(p.y for p in body))/2,-min(p.z for p in wheel)))@M;VL.update()
at={o.name:o.matrix_world.translation.copy() for o in sc.objects if o.type=='EMPTY'}
# Iga võrk maailma teljestikku; meeles jääb, mille osa ta oli.
parts={}
for o in [o for o in sc.objects if o.type=='MESH']:
    part=o.parent.name;mw=o.matrix_world.copy();o.data=o.data.copy();o.parent=None;o.data.transform(mw);o.matrix_world=Matrix.Identity(4)
    if mw.determinant()<0:o.data.flip_normals()
    parts.setdefault(part,[]).append(o)
for o in [o for o in sc.objects if o.type=='EMPTY']:bpy.data.objects.remove(o,do_unlink=True)
root=bpy.data.objects.new('Troll',None);sc.collection.objects.link(root)
def thin(o,ratio):
    VL.objects.active=o;m=o.modifiers.new('k','DECIMATE');m.ratio=ratio;bpy.ops.object.modifier_apply(modifier=m.name)
def join(objs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    VL.objects.active=objs[0]
    if len(objs)>1:bpy.ops.object.join()
    o=VL.objects.active;o.name=o.data.name=name;o.parent=root;return o
def pivot(o,p,R=None):
    m=Matrix.Translation(p)@(R.to_4x4() if R else Matrix.Identity(4));o.data.transform(m.inverted());o.matrix_world=m;return o
def pts(o):return np.array([o.matrix_world@v.co for v in o.data.vertices])
def mat(n,rgb,rough=.5,emit=0,alpha=1,tex=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough
    if tex:
        i=m.node_tree.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(TEX,tex+'.png'),check_existing=True);m.node_tree.links.new(i.outputs[0],b.inputs['Base Color']);m.node_tree.links.new(i.outputs[0],b.inputs['Emission Color'])
    elif emit:b.inputs['Emission Color'].default_value=(*rgb,1)
    if emit:b.inputs['Emission Strength'].default_value=emit
    if alpha<1:b.inputs['Alpha'].default_value=alpha;m.surface_render_method='BLENDED'
    return m
# ---- Tallinna värv: kreemika asemel valge, erkpunase asemel tumedam punane
for i in bpy.data.images:
    if i.size[0]==4096 and i.channels>=3:
        px=np.empty(i.size[0]*i.size[1]*i.channels,np.float32);i.pixels.foreach_get(px);px=px.reshape(-1,i.channels)
        red=(px[:,0]>.6)&(px[:,1]<.25);cream=(px[:,0]>.7)&(px[:,1]>.7)&(px[:,2]<.85)&(px[:,2]>.5)
        px[red,:3]=(.66,.115,.10);px[cream,:3]=(.90,.90,.87);i.pixels.foreach_set(px.ravel());i.pack()
# ---- plekk: vuugid, needid, roostejooned ja mustus kere pildile. Iga pildipunkti koht kerel leitakse
# kolmnurkade järgi, nii et jooned jooksevad seal, kus nad trollil päriselt oleksid.
shell0=[o for o in parts['body'] if 'base_colour' in o.name][0];N=4096
def places(o):
    me=o.data;me.calc_loop_triangles();uv=me.uv_layers.active.data;P=np.zeros((N,N,3),np.float32);Q=np.zeros((N,N,3),np.float32);M=np.zeros((N,N),bool)
    for t in me.loop_triangles:
        a=[np.array(uv[l].uv)*N for l in t.loops];p=[np.array(me.vertices[v].co,np.float32) for v in t.vertices]
        x0,x1=int(max(0,min(q[0] for q in a)-1)),int(min(N-1,max(q[0] for q in a)+1));y0,y1=int(max(0,min(q[1] for q in a)-1)),int(min(N-1,max(q[1] for q in a)+1))
        d=(a[1][1]-a[2][1])*(a[0][0]-a[2][0])+(a[2][0]-a[1][0])*(a[0][1]-a[2][1])
        if x1<=x0 or y1<=y0 or abs(d)<1e-9:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
        w0=((a[1][1]-a[2][1])*(gx-a[2][0])+(a[2][0]-a[1][0])*(gy-a[2][1]))/d;w1=((a[2][1]-a[0][1])*(gx-a[2][0])+(a[0][0]-a[2][0])*(gy-a[2][1]))/d;w2=1-w0-w1
        m=(w0>=-.03)&(w1>=-.03)&(w2>=-.03)
        P[y0:y1+1,x0:x1+1][m]=(w0[...,None]*p[0]+w1[...,None]*p[1]+w2[...,None]*p[2])[m];Q[y0:y1+1,x0:x1+1][m]=np.array(t.normal,np.float32);M[y0:y1+1,x0:x1+1][m]=True
    return P,Q,M
for i in bpy.data.images:
    if i.size[0]==N and i.channels>=3:
        P_,Q_,M_=places(shell0);X,Y,Z=P_[...,0],P_[...,1],P_[...,2];side=np.abs(Q_[...,1])>.6;end=np.abs(Q_[...,0])>.6;roof=Q_[...,2]>.6
        px=np.empty(N*N*i.channels,np.float32);i.pixels.foreach_get(px);px=px.reshape(N,N,i.channels);C=px[...,:3];H=np.zeros((N,N),np.float32)
        wave=lambda u,v:.5+.25*np.sin(u*3.1+1.7*np.sin(v*2.3))+.25*np.sin(u*7.7+v*5.1+2.0*np.sin(u*1.3))
        fine=lambda u:np.clip(np.sin(u*37.0)*np.sin(u*91.0+1.3)*np.sin(u*13.0+.7),0,1)
        wall=(side|end)&M_
        # kerge laigulisus, et ükski pind ei oleks ühtlane
        C*=(1-.05*(wave(X*1.3+Y,Z*1.9)-.5)*M_)[...,None]
        # vuugid: püstised iga paneeli vahel, rõhtsed akende all ja helme kohal
        gap=np.zeros((N,N),bool)
        for x0 in np.arange(.62,10.9,1.228):gap|=side&(np.abs(X-x0)<.0045)&(Z>.42)&(Z<1.52)
        for z0 in(.985,1.50):gap|=wall&(np.abs(Z-z0)<.004)
        for x0 in np.arange(1.2,10.5,1.84):gap|=roof&(np.abs(X-x0)<.005)
        gap&=M_;C[gap]*=.62;H[gap]=-1
        # needid vuukide kõrval ja akende all reas
        riv=np.zeros((N,N),bool)
        for x0 in np.arange(.62,10.9,1.228):
            for dx in(-.028,.028):riv|=side&((X-x0-dx)**2+((Z%.09)-.045)**2<.0075**2)&(Z>.45)&(Z<1.48)
        riv|=wall&(((X%.11)-.055)**2+(Z-1.455)**2<.007**2)|wall&(((Y%.11)-.055)**2+(Z-1.455)**2<.007**2)&end
        riv&=M_;C[riv]*=.86;H[riv]=1
        # roostejooned vuukide alt ja akende alt alla, mustus alläärel
        run=fine(X*1.0+Y*.7)*np.clip((1.50-Z)/.55,0,1)*(Z>.45)*wall;C*=(1-.20*run)[...,None];C[...,1]*=1-.05*run;C[...,2]*=1-.09*run
        low=np.clip((.98-Z)/.6,0,1)**1.4*wall*(.55+.45*wave(X*2.1+Y*2.1,Z*3));C[:]=C*(1-.42*low[...,None])+np.array((.30,.27,.23),np.float32)*(.42*low[...,None])
        px[...,:3]=np.clip(C,0,1);i.pixels.foreach_set(px.ravel());i.pack()
        # sama asi konarustena: vuuk on vagu, neet on muhk
        gy,gx=np.gradient(H);n=np.dstack([-gx*1.6,-gy*1.6,np.ones_like(H)]);n/=np.linalg.norm(n,axis=2,keepdims=True);n=n[::2,::2]
        bump=bpy.data.images.new('kere_n',N//2,N//2);bump.colorspace_settings.name='Non-Color';bump.pixels.foreach_set(np.dstack([n*.5+.5,np.ones((N//2,N//2,1))]).astype(np.float32).ravel());bump.pack()
        for m in bpy.data.materials:
            if m.use_nodes and any(nd.type=='TEX_IMAGE' and nd.image==i for nd in m.node_tree.nodes):
                t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bump;k=m.node_tree.nodes.new('ShaderNodeNormalMap');m.node_tree.links.new(t.outputs[0],k.inputs['Color']);m.node_tree.links.new(k.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Normal'])
# ---- materjalid nimedega, mille järgi mäng tulesid ja klaase tunneb
esi=mat('Esituli',(1,.93,.78),.2,4);taga=mat('Tagatuli',(.72,.012,.012),.25,.8);pidur=mat('Pidurituli',(.72,.012,.012),.25,.8);sP=mat('Suund_parem',(1,.36,.01),.3,.2);sV=mat('Suund_vasak',(1,.36,.01),.3,.2);lae=mat('Laevalgus',(1,.94,.80),.3,1.3)
def repaint(o,pick):
    o.data.materials.clear();ms=[]
    for f in o.data.polygons:
        m=pick(f.center)
        if m not in ms:ms.append(m);o.data.materials.append(m)
        f.material_index=ms.index(m)
for o in parts['body']:
    if 'lamps' in o.name:
        glass=o.data.materials[0];repaint(o,lambda c:esi if c.x<.6 else taga if c.x>10.4 else glass)
    if 'blinkers' in o.name:repaint(o,lambda c:sP if c.y>0 else sV)
    if 'stoplights' in o.name:repaint(o,lambda c:pidur)
for o in parts['interior']:
    if 'interior_lights' in o.name:repaint(o,lambda c:lae)
for old,new,alpha,rgb in(('glass.002','Klaas_kulg',.16,(.28,.33,.33)),('glass_2','Klaas_esi',.07,(.5,.6,.6)),('glass_3','Klaas_vahe',.16,(.28,.33,.33))):
    m=bpy.data.materials.get(old)
    if m:m.name=new;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Alpha'].default_value=alpha;b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=.05;m.surface_render_method='BLENDED'
# ---- värvitud pinnad nimedega, mille järgi mäng neile läike, peegelduse ja mustuse annab; mudelil on kõik matt
WHITE=(.787,.787,.730);RED=(.393,.0125,.010)
for old,new,rough,metal,rgb in(('base_colour','Kulg_kere',.34,0,None),('Material.064','Uks_varv_punane',.36,0,RED),('Material.013','Uks_varv',.36,0,WHITE),('Material.015','Alus_valge',.40,0,WHITE),('Material.020','Alus_punane',.40,0,RED),
        ('overhead_equipment','Alus_katus',.55,0,None),('dark_metal.001','Must_laik_metall',.50,.5,None),('metalll','Teras_liist',.38,.85,None),('metall','Teras_raam',.38,.85,None),('rubber_frame','Kumm_raam',.85,0,None),('Material.030','Kumm_rehv',.9,0,None),('Material.023_2','Kumm_muster',.9,0,None)):
    m=bpy.data.materials.get(old)
    if not m:print('PUUDUB',old);continue
    m.name=new;p=m.node_tree.nodes['Principled BSDF'];p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if rgb:p.inputs['Base Color'].default_value=(*rgb,1)
# ---- tükid, mis on mudelil valesti: laternad on mustad augud, taga helendab sildiaken punaselt, põrkerauad on mustad
def tykid(o):
    # Kokkupuutuvate tahkude rühmad koos mõõtudega
    bm=bmesh.new();bm.from_mesh(o.data);n=len(bm.faces);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);bm.faces.ensure_lookup_table();seen=set();out=[]
    for f in bm.faces:
        if f.index in seen:continue
        st=[f];seen.add(f.index);l=[]
        while st:
            g=st.pop();l.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h.index not in seen:seen.add(h.index);st.append(h)
        P=np.array([v.co for g in l for v in g.verts]);out.append((l,P.min(0),P.max(0)))
    return bm,out
B_={k:next(o for o in parts['body'] if k in o.name) for k in('lamps','dark_metal','metal_overlay')}
silt=mat('Silt',(1,1,1),.6,.35,tex='silt');siltnr=mat('Silt_nr',(1,1,1),.6,.35,tex='silt')
o=B_['lamps'];bm,T_=tykid(o);uv=bm.loops.layers.uv.active;i0=len(o.data.materials);o.data.materials.append(silt);o.data.materials.append(siltnr);gone=[]
for l,a,b in T_:
    if a[2]>2.5 and b[1]-a[1]>.8:
        front=b[0]<1
        for g in l:
            g.material_index=i0+(0 if front else 1)
            for q in g.loops:y=(q.vert.co.y-a[1])/(b[1]-a[1]);q[uv].uv=(1-y if front else y,(q.vert.co.z-a[2])/(b[2]-a[2]))
    elif b[0]<.05 and a[2]>.95 and b[2]<1.1:gone+=l
bmesh.ops.delete(bm,geom=gone,context='FACES');bm.to_mesh(o.data)
o=B_['metal_overlay'];bm,T_=tykid(o);bmesh.ops.delete(bm,geom=[g for l,a,b in T_ if b[0]<.05 and min(abs(a[1]),abs(b[1]))>.64 and max(abs(a[1]),abs(b[1]))<.90 and a[2]>.90 and b[2]<1.15 for g in l],context='FACES');bm.to_mesh(o.data)
o=B_['dark_metal'];bm,T_=tykid(o);i0=len(o.data.materials);o.data.materials.append(bpy.data.materials['Alus_valge'])
for l,a,b in T_:
    if b[1]-a[1]>.8 and a[2]>.5 and b[2]<.85:
        for g in l:g.material_index=i0
bm.to_mesh(o.data)
# Hele alumiinium: täismetallina peegeldas ta mängus ainult pimedat ja oli must
for n in('Teras_liist','Teras_raam'):
    p=bpy.data.materials[n].node_tree.nodes['Principled BSDF'];c=p.inputs['Base Color']
    for k in list(c.links):bpy.data.materials[n].node_tree.links.remove(k)
    c.default_value=(.52,.53,.54,1);p.inputs['Metallic'].default_value=.25
# ---- kergemaks: käsipuud, rattad ja muu peen metall
for part,l in parts.items():
    for o in l:
        n=len(o.data.polygons)
        if 'interior_metal' in o.name:thin(o,.16)
        elif part in('right_trolley','left_trolley') and n>600:thin(o,.5)
        elif o.name.startswith(('body_metal_overlay','body_ladder','interior_Material_0','interior_biege','dashboard_Material.034','body_overhead')):thin(o,.32)
# ---- rattad: rehv, pöia äär, kuus valatud kodarat klambrite ja mutritega, nende taga pidurit varjav ketas, rumm
AL=alus.ained(lambda n,c,r=.5,metal=0:mat(n,c,r));velg=mat('Velg',(.50,.50,.48),.55);must=mat('Plast_must',(.034,.035,.038),.6);hall=mat('Hall',(.22,.23,.24),.6);laas=mat('Lambiklaas',(.17,.19,.20),.10,.35)
AX=(at['front_wheel_right'].x,at['rear_wheel_right_1'].x);RW=at['front_wheel_right'].z
def vork_obj(m,name,loc=(0,0,0)):o=bpy.data.objects.new(name,m.mesh(name));sc.collection.objects.link(o);o.location=loc;o.parent=root;return o
def ratas(name,x,y,dual):
    m=MB();sg=1 if y>0 else -1;N=(0,sg,0);kumm=AL['kumm'];ys=(.165,-.165) if dual else (0,)
    for k,c in enumerate(ys):
        O=(0,sg*c,0);alus.treitud(m,O,N,[(.262,-.13),(.30,-.142),(.46,-.150),(.505,-.120),(RW,-.075),(RW,.075),(.505,.120),(.46,.150),(.30,.142),(.262,.128)],kumm,40 if not k else 26)
        if not k:
            for q in(-.05,0,.05):alus.treitud(m,O,N,[(RW+.0012,q-.006),(RW+.0012,q+.006)],must,40)
    O=Vector((0,sg*ys[0],0));e=-.045 if dual else 0
    alus.treitud(m,O,N,[(.268,.126),(.274,.146),(.262,.150),(.252,.132),(.244,.05),(.236,-.06)],velg,36)
    alus.treitud(m,O,N,[(.238,-.055),(.001,-.050)],AL['raud'],24)
    for i in range(6):
        t=2*PI*i/6+PI/6;c,w=math.cos(t),math.sin(t);P=lambda r_,h,q:(r_*c-q*w,sg*(ys[0]+h),r_*w+q*c)
        # kodar: rummu juures lai, pöia pool kitsam ja madalam
        a0,a1=.085,.240;L=[(a0,.095+e,.036),(a1,.070+e,.028)];D=[(a0,-.01+e,.036),(a1,.02+e,.028)];q=[P(r_,h,z_) for r_,h,z_ in L]+[P(r_,h,-z_) for r_,h,z_ in L];u=[P(r_,h,z_) for r_,h,z_ in D]+[P(r_,h,-z_) for r_,h,z_ in D]
        for f in([q[0],q[1],q[3],q[2]],[q[0],u[0],u[1],q[1]],[q[2],q[3],u[3],u[2]],[q[1],u[1],u[3],q[3]]):m.face(f if sg<0 else f[::-1],velg,[(0,0)]*4)
        m.box((.05,.030,.05),P(.236,.085+e,0),velg,(0,-t,0));m.cyl(.0155,.026,P(.222,.108+e,0),hall,'Y',6)
    alus.treitud(m,O,N,[(.112,-.02+e),(.112,.085+e),(.106,.108+e),(.098,.112+e),(.092,.165+e),(.074,.185+e),(.001,.188+e)] if not dual else [(.128,-.02+e),(.128,.090+e),(.124,.108+e),(.114,.112+e),(.112,.205+e),(.092,.222+e),(.001,.224+e)],velg,26)
    for i in range(8):t=2*PI*i/8;h=.110+e;r_=.099 if not dual else .116;m.cyl(.009,.016,(r_*math.cos(t),sg*(ys[0]+h),r_*math.sin(t)),hall,'Y',6)
    return vork_obj(m,name,(x,y,RW))
for q,n in((1,'P'),(-1,'V')):ratas('Ratas_0_'+n,AX[0],q*.94,False);ratas('Ratas_1_'+n,AX[1],q*.89,True)
for k in[k for k in parts if 'wheel' in k and k!='steering_wheel']:
    for o in parts.pop(k):bpy.data.objects.remove(o,do_unlink=True)
# ---- uksed: neli kitsast lehte ukse kohta, mängus pöörduvad nad kahe paarina välimiste servade ümber
DOORS=[]
for i,names in enumerate((('frontdoor_2','frontdoor_4','frontdoor_3','frontdoor_1'),('middledoor_2','middledoor_4','middledoor_3','middledoor_1'),('reardoor_2','rear_door_4','reardoor_3','reardoor_1'))):
    a=join(parts[names[0]]+parts[names[1]],'Uks_%da'%i);b=join(parts[names[2]]+parts[names[3]],'Uks_%db'%i)
    pa,pb=pts(a),pts(b);x0,x1=float(pa[:,0].min()),float(pb[:,0].max());y=float(np.median(pa[:,1]))
    pivot(a,Vector((x0,y,.4)));pivot(b,Vector((x1,y,.4)));DOORS.append((round(x0,2),round(x1,2)))
# ---- sarved: alus pöördepunktis, varras tahapoole
join(parts['right_trolley'],'Varras_P');join(parts['left_trolley'],'Varras_V')
for n,k in(('Varras_P','right_trolley'),('Varras_V','left_trolley')):pivot(bpy.data.objects[n],at[k])
PB=at['right_trolley'];LV=float(pts(bpy.data.objects['Varras_P'])[:,0].max()-PB.x)
# ---- rool ja osutid: pöörlevad ümber oma tasandi normaali (kohalik Z), nagu 14Tr kabiinis
def frame(n):
    n=Vector(n).normalized()
    if n.x<0:n=-n
    y=(Vector((0,1,0))-n*n.y).normalized();x=y.cross(n);return Matrix((x,y,n)).transposed()
def normal(P):
    c=P-P.mean(0);w,v=np.linalg.eigh(c.T@c);return v[:,0]
rool=join(parts['steering_wheel'],'Rool');pivot(rool,at['steering_wheel'],frame(normal(pts(rool))));RR=float(np.abs(np.array([v.co for v in rool.data.vertices])[:,:2]).max())
for src,name in(('speedometer_arrow','Osuti_kiirus'),('amper-meter_arrow','Osuti_vool'),('barometer_arrow','Osuti_rohk'),('barometer_arrow_2','Osuti_pinge')):
    o=join(parts[src],name);P=pts(o);R=frame(normal(P));c=Vector(at[src]);d=Vector(P[np.argmax(((P-np.array(c))**2).sum(1))])-c;d=(d-R.col[2]*d.dot(R.col[2])).normalized()
    # Nullasendis näitab osuti mööda paneeli üles (kohalik −X).
    up=-R.col[0];ang=math.atan2(d.cross(up).dot(R.col[2]),d.dot(up));o.data.transform(Matrix.Translation(c)@Matrix.Rotation(ang,4,R.col[2])@Matrix.Translation(-c));pivot(o,c,R)
# ---- peeglid: klaasi asemel tasapind, millele mäng tahavaate joonistab
for part,nm in(('right_mirror','P'),('left mirror','V')):
    g=[o for o in parts[part] if 'mirror_mirror' in o.name][0];P=pts(g);x=float(P[:,0].max())+.004;y0,y1,z0,z1=float(P[:,1].min()),float(P[:,1].max()),float(P[:,2].min()),float(P[:,2].max())
    parts[part].remove(g);bpy.data.objects.remove(g,do_unlink=True)
    me=bpy.data.meshes.new('Ekr_peegel_'+nm);me.from_pydata([(x,y0,z0),(x,y1,z0),(x,y1,z1),(x,y0,z1)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))):l.uv=c
    me.materials.append(mat('Ekraan_peegel_'+nm,(.02,.02,.03),.3));e=bpy.data.objects.new('Ekr_peegel_'+nm,me);sc.collection.objects.link(e);e.parent=root
    print('PEEGEL',nm,round(x,3),round(y0,3),round(y1,3),round(z0,3),round(z1,3))
ZR=float(max(p[2] for o in parts['body'] if 'base_colour' in o.name for p in pts(o) if .30<p[0]<.50 and abs(p[1])<.3))
# ---- pardanumber ees ja taga (Tallinnas punane number valgel)
num=bpy.data.materials.new('Number');num.use_nodes=True;nb=num.node_tree.nodes['Principled BSDF'];ni=num.node_tree.nodes.new('ShaderNodeTexImage');ni.image=bpy.data.images.load(os.path.join(TEX,'number9.png'),check_existing=True)
num.node_tree.links.new(ni.outputs[0],nb.inputs['Base Color']);num.node_tree.links.new(ni.outputs[1],nb.inputs['Alpha']);nb.inputs['Roughness'].default_value=.5;num.surface_render_method='BLENDED'
shell=[o for o in parts['body'] if 'base_colour' in o.name][0]
pind=lambda y,z,front:shell.ray_cast(Vector((-2 if front else 14,y,z)),Vector((1 if front else -1,0,0)))[1].x
def leht(name,y,z,front,w,h,m,nz=1,off=.006):
    # Nina ja saba on kumerad: leht järgib kere pinda
    s=1 if front else -1;N_=8;V=[];F=[]
    for j in range(nz+1):
        for i in range(N_+1):q=y+s*w*(1-2*i/N_);r_=z-h+2*h*j/nz;V.append((pind(q,r_,front)-s*off,q,r_))
    F=[(j*(N_+1)+i,j*(N_+1)+i+1,(j+1)*(N_+1)+i+1,(j+1)*(N_+1)+i) for j in range(nz) for i in range(N_)]
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);uv=me.uv_layers.new()
    for f in me.polygons:
        for l,v in zip(f.loop_indices,f.vertices):uv.data[l].uv=((v%(N_+1))/N_,(v//(N_+1))/nz)
    me.materials.append(m);e=bpy.data.objects.new(name,me);sc.collection.objects.link(e);e.parent=root
leht('Number_ees',-.42,1.24,True,.19,.095,num);leht('Number_taga',.76,1.30,False,.16,.08,num)
leht('Haakepaneel',0,.685,False,.245,.145,bpy.data.materials['Alus_punane'],3)
# ---- esilaternad: klaas kroomitud võru sees, taga väike hõõguv pirn
m=MB();kroom=mat('Kroom',(.40,.41,.42),.20,.75)
for q in(-.775,.775):
    x=min(pind(q-.05,1.025,True),pind(q+.05,1.025,True));O=(x,q,1.025)
    alus.treitud(m,O,(-1,0,0),[(.104,-.06),(.106,.012),(.100,.024),(.090,.022),(.086,.010)],kroom,26);alus.treitud(m,O,(-1,0,0),[(.118,-.06),(.118,.004),(.112,.010),(.104,.008)],must,26);alus.treitud(m,O,(-1,0,0),[(.088,.008),(.080,.026),(.055,.041),(.028,.048),(.001,.050)],laas,22)
    m.ball(.044,(x-.030,q,1.025),esi,(.62,1,1),12,8)
vork_obj(m,'Laternad')
# ---- põhja all: must põhi, sillad lehtvedrudel, mootor, kardaan, aparaadikastid, kompressor ja õhupudelid
# mudeli raam oli lame plaat, mis kattis kõik muu
for o in parts.pop('base_frame'):bpy.data.objects.remove(o,do_unlink=True)
d=MB();po=AL['pohi'];XA,XB=.60,10.30;ARCH=[(a-.565,a+.565) for a in AX]
d.box((XB-XA,1.16,.03),((XA+XB)/2,0,.705),po)
for q in(-1,1):
    cut=sorted(ARCH+([(a-.03,b+.03) for a,b in DOORS] if q>0 else []));l=[XA]+[c for p in cut for c in p]+[XB]
    if l[1]<l[0]:l=l[2:]
    for u,v in zip(l[::2],l[1::2]):
        if v-u>.05:
            d.box((v-u,.64,.03),((u+v)/2,q*.89,.60),po);d.box((v-u,.02,.13),((u+v)/2,q*.575,.655),po)
            for x in(u+.012,v-.012):d.box((.02,.60,.22),(x,q*.89,.49),po)
    for a in AX:d.box((.012,.36,.33),(a+.60,q*1.0,.35),AL['kumm']);d.box((.03,.38,.035),(a+.595,q*1.0,.50),AL['raud'])
for a,b in DOORS:d.box((b-a+.04,.62,.012),((a+b)/2,.83,.368),po)
alus.raam(d,AL,XA,XB,.52,.63,1.02,[(a-.75,a+.75) for a in AX]+[(5.0,6.2)],.56)
# otsad: hele plekk oli altpoolt lahti
for front in(True,False):
    s=1 if front else -1;xi=XA+.02 if front else XB-.02;Y=[-1.14+2.28*i/12 for i in range(13)];X=[s*max(s*x for x in (pind(y,.40+.03*k,front) for k in range(14)) if (x<.9 if front else x>10))+s*.03 for y in Y]
    for (y0,x0),(y1,x1) in zip(zip(Y,X),zip(Y[1:],X[1:])):
        f=[(x0,y0,.425),(x1,y1,.425),(xi,y1,.425),(xi,y0,.425)];d.face(f,po,[(0,0)]*4);f=[(x0,y0,.425),(x1,y1,.425),(x1,y1,.60),(x0,y0,.60)];d.face(f,po,[(0,0)]*4)
    d.box((.02,2.28,.30),(xi,0,.57),po)
alus.esisild(d,AL,AX[0],RW,.94,False);alus.veosild(d,AL,AX[1],RW,.89,0,False,.57)
for q in(-1,1):
    alus.lehtvedru(d,AL,AX[0],q*.41,RW+.075,1.25,7);alus.lehtvedru(d,AL,AX[1],q*.41,RW+.125,1.35,9)
    for a in AX:alus.amort(d,AL,(a+.16,q*.49,RW-.05),(a+.34,q*.50,.69))
alus.veomootor(d,AL,5.05,6.10,0,.485,.205);alus.kardaan(d,AL,(6.17,0,.485),(AX[1]-.31,0,RW))
alus.kast(d,AL,(3.62,-.86,.47),(1.10,.50,.24),-1);alus.kast(d,AL,(4.95,-.86,.47),(1.15,.50,.24),-1);alus.kast(d,AL,(6.28,-.86,.48),(.95,.50,.22),-1);alus.kast(d,AL,(9.25,-.84,.48),(.95,.52,.22),-1)
alus.kast(d,AL,(3.65,.84,.49),(.70,.42,.18),1)
# kompressor oma mootoriga, õhupudelid ja torud
d.box((.26,.24,.22),(3.35,.10,.55),AL['raud']);d.cyl(.075,.20,(3.35,.10,.48),AL['tolm'],'Y',12);d.cyl(.10,.34,(3.66,.10,.55),AL['raud'],'X',16)
for x,y in((6.45,.80),(6.45,.52)):alus.pudel(d,AL,(x,y,.47),.105,.78)
alus.pudel(d,AL,(8.80,.02,.50),.12,.80)
alus.voolik(d,[(3.35,.24,.62),(3.35,.36,.64),(6.05,.36,.64),(6.05,.52,.50)],.012,AL['tolm'],5);alus.voolik(d,[(6.84,.52,.50),(6.95,.30,.62),(8.35,.30,.62),(8.40,.02,.52)],.012,AL['tolm'],5)
for q in(-.33,-.29):alus.voolik(d,[(4.45,q,.65),(4.95,q,.65),(5.10,q*.6,.64)],.016,AL['kumm'],6)
vork_obj(d,'Alus')
# ---- ülejäänu kolme suurema osana
join(parts['left_whiper']+parts['right_whiper'],'Kojamehed')
used={'front_wheel_right','front_wheel_left','rear_wheel_right_1','rear_wheel_right_2','rear_wheel_left_1','rear_wheel_left_2','right_trolley','left_trolley','steering_wheel','speedometer_arrow','amper-meter_arrow','barometer_arrow','barometer_arrow_2','left_whiper','right_whiper','frontdoor_1','frontdoor_2','frontdoor_3','frontdoor_4','middledoor_1','middledoor_2','middledoor_3','middledoor_4','reardoor_1','reardoor_2','reardoor_3','rear_door_4'}
floor=[o for o in parts['interior'] if 'linoleum' in o.name][0];fz=np.array([f.center.z for f in floor.data.polygons if f.normal.z>.9 and f.area>.05]);FL=float(np.median(fz))
join(parts['body']+parts['windows']+parts['drivers_window']+parts['right_mirror']+parts['left mirror'],'Kere');join(parts['interior'],'Salong')
join([o for p,l in parts.items() if p not in used|{'body','windows','drivers_window','base_frame','right_mirror','left mirror','interior'} for o in l],'Kabiin')
# ---- istekohad (pealtvaate järgi): paremal kahekohalised, vasakul ühekohalised, taga viiene pink
SEATS=[(x,y) for x in(3.36,4.11,5.94,6.70,7.46) for y in(.45,.78)]+[(8.05,.80)]+[(x,-.86) for x in(3.46,4.22,5.01,5.78,6.54,7.30,8.03)]+[(10.42,y) for y in(-.84,-.42,0,.42,.84)]
for k,(x,y) in enumerate(SEATS):
    o=bpy.data.objects.new('Koht_%d'%k,None);sc.collection.objects.link(o);o.location=(x,y,FL);o.parent=root
# Halltoonis pilt ei lähe eksportimisel läbi: tehakse värviliseks.
for m in bpy.data.materials:
    if not m.use_nodes:continue
    for nd in m.node_tree.nodes:
        if nd.type=='TEX_IMAGE' and nd.image and nd.image.depth<24 and not nd.image.name.endswith('_v'):
            i=nd.image;px=np.array(i.pixels[:]).reshape(i.size[0]*i.size[1],-1);g=px[:,0];new=bpy.data.images.new(i.name+'_v',i.size[0],i.size[1]);new.pixels=np.stack([g,g,g,np.ones_like(g)],1).ravel().tolist();new.pack();nd.image=new
tris=sum(len(p.vertices)-2 for o in sc.objects if o.type=='MESH' for p in o.data.polygons)
allp=np.concatenate([pts(o) for o in sc.objects if o.type=='MESH' and o.name=='Kere'])
print('VALMIS kolmnurki',tris,'pikkus',round(float(allp[:,0].max()),2),'teljed',[round(v,3) for v in AX],'ratas',round(RW,3),'uksed',DOORS,'sarvealus',[round(v,3) for v in PB],'varras',round(LV,2),'rool',[round(v,3) for v in at['steering_wheel']],round(RR,3),'porand',round(FL,3),'katus ees',round(ZR,3),'istmeid',len(SEATS))
nimeta.salvesta(os.path.join(OUT,'troll9.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'troll9.glb'),export_format='GLB',export_yup=True,export_image_format='WEBP',export_image_quality=76)
if '--pildid' in A:
    wl=bpy.data.worlds.new('W');sc.world=wl;wl.use_nodes=True;wl.node_tree.nodes['Background'].inputs[0].default_value=(.62,.74,.9,1);wl.node_tree.nodes['Background'].inputs[1].default_value=.9
    su=bpy.data.objects.new('S',bpy.data.lights.new('S','SUN'));su.data.energy=3.2;su.rotation_euler=(.7,.35,.5);sc.collection.objects.link(su)
    for o in sc.objects:
        if o.name.startswith('Varras'):o.rotation_euler=(0,-.36,0)
        if o.name in('Uks_0a','Uks_0b'):o.rotation_euler=(0,0,-1.4 if o.name[-1]=='a' else 1.4)
    sc.render.engine='BLENDER_EEVEE';sc.render.resolution_x=1100;sc.render.resolution_y=620;sc.view_settings.view_transform='AgX'
    def shot(n,a,b,f):
        cm=bpy.data.objects.new(n,bpy.data.cameras.new(n));sc.collection.objects.link(cm);cm.location=a;cm.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();cm.data.lens=f;cm.data.clip_start=.03;sc.camera=cm
        sc.render.filepath=os.path.join(OUT,n+'.png');bpy.ops.render.render(write_still=True)
    shot('n_esi',(-5.2,5.6,1.8),(3.2,0,1.4),35);shot('n_taga',(17,-6.5,3.4),(7.6,0,1.4),35);shot('n_kabiin',(1.45,-.52,2.22),(0,-.45,1.80),15);shot('n_salong',(10.0,.1,2.3),(3,0,1.7),18)
