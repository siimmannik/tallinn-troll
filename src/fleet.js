// How the other vehicles look: the same models in many colours, wheels that turn, brake
// lights and indicators that work, taxi signs, and city buses in the operator's livery.
import * as T from 'three'
import {canvas,mats} from './mesh.js'
import {coat as gloss} from './paint.js'
import {lite} from './lite.js'
import {coarse,shade,dyed} from './merge.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// What colour each model was painted in its picture, so that it can be painted again.
const coat=[[.62,.63,.64],[.44,.12,.14],[.13,.13,.13],[.16,.24,.50],[.80,.77,.71],[.36,.69,.80]]
// Where the wheels of each model are: front and rear axle along the car, tyre radius.
const axle=[[1.385,-1.262,.337],[1.115,-1.290,.322],[1.402,-1.300,.347],[1.265,-1.312,.387],[1.400,-1.287,.352],[1.456,-1.369,.35]]
// An alloy wheel with its tyre about the X axis, the outer face towards +X.
const cast={}
function alloy(R,W=.21){
 const key=R.toFixed(3);if(cast[key])return cast[key]
 const l=[],put=(g,c,rough)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,k=new T.Color(c),C=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(C,i*3);g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('kind',new T.BufferAttribute(new Float32Array(n).fill(rough),1));g.deleteAttribute('uv');l.push(g)}
 const turned=(pts,seg)=>new T.LatheGeometry(pts.map(([r,x])=>new T.Vector2(r,x)),seg).rotateZ(-Math.PI/2),q=R*.665,h=W/2
 put(turned([[q,-h*.9],[R-.045,-h],[R-.014,-h*.88],[R,-h*.62],[R,h*.62],[R-.014,h*.88],[R-.045,h],[q+.012,h*.93],[q,h*.82]],40),0x141415,7)
 put(turned([[q,h*.70],[q+.004,h*.86],[q-.004,h*.90],[q-.016,h*.84],[q-.024,h*.45],[q-.026,-h*.6]],40),0x8f9498,8)
 put(new T.CircleGeometry(q,32).rotateY(Math.PI/2).translate(-h*.35,0,0),0x0a0b0c,7)
 put(new T.RingGeometry(R*.20,R*.46,30).rotateY(Math.PI/2).translate(-h*.02,0,0),0x55595c,8)
 // Five pairs of spokes, narrow at the hub and dished a little.
 for(let k=0;k<5;k++)for(const s of [-1,1]){
  const a=k/5*Math.PI*2+s*.155,b=k/5*Math.PI*2+s*.235,P=(r,g,off,x)=>[x,Math.cos(g)*r-Math.sin(g)*off,Math.sin(g)*r+Math.cos(g)*off],w0=R*.052,w1=R*.062,r0=R*.13,r1=q-.008
  const v=[P(r0,a,-w0,h*.66),P(r0,a,w0,h*.66),P(r1,b,w1,h*.80),P(r1,b,-w1,h*.80),P(r0,a,-w0*1.3,h*.30),P(r0,a,w0*1.3,h*.30),P(r1,b,w1*1.2,h*.42),P(r1,b,-w1*1.2,h*.42)],g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([[0,1,2,3],[4,0,3,7],[1,5,6,2],[3,2,6,7]].flatMap(([a,b,c,d])=>[a,b,c,a,c,d].flatMap(i=>v[i])),3));g.computeVertexNormals();put(g,0x9ea3a7,8)
 }
 put(turned([[R*.185,h*.30],[R*.18,h*.66],[R*.15,h*.72],[R*.085,h*.73],[R*.08,h*.77],[0,h*.78]],26),0x979ca0,8)
 for(let k=0;k<5;k++){const a=k/5*Math.PI*2+.6;put(new T.CylinderGeometry(R*.018,R*.018,.012,6).rotateZ(-Math.PI/2).translate(h*.73,Math.cos(a)*R*.118,Math.sin(a)*R*.118),0x2b2e30,8)}
 return cast[key]=mergeGeometries(l)
}
// The four wheels of one car as a single mesh; `hub` lets each turn about its own middle.
const sets={}
function wheels(shade,w){
 return sets[shade]??=(()=>{const [f,r,R]=axle[shade],l=[];for(const z of [f,r])for(const s of [1,-1]){const g=alloy(R).clone();if(s<0)g.rotateY(Math.PI);g.translate(s*(w-.135),R,z);const n=g.attributes.position.count,H=new Float32Array(n*2);for(let i=0;i<n;i++){H[i*2]=R;H[i*2+1]=z}g.setAttribute('hub',new T.BufferAttribute(H,2));l.push(g)}return mergeGeometries(l)})()
}
const rolling=p=>v=>'uniform float roll;attribute vec2 hub;\n'+v.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n float rc=cos(roll),rs=sin(roll);objectNormal.'+p+'=vec2(objectNormal.'+p[0]+'*rc-objectNormal.'+p[1]+'*rs,objectNormal.'+p[0]+'*rs+objectNormal.'+p[1]+'*rc);').replace('#include <begin_vertex>','#include <begin_vertex>\n {vec2 arm=position.'+p+'-hub;transformed.'+p+'=hub+vec2(arm.x*rc-arm.y*rs,arm.x*rs+arm.y*rc);}')
export function dressCar(lod,info){
 const u={roll:{value:0},whole:{value:0},brake:{value:0},turn:{value:new T.Vector2()},paint:{value:new T.Color(info.paint||'#fff')},repaint:{value:info.paint?1:0},coat:{value:new T.Vector3(...coat[info.shade])},axles:{value:new T.Vector3(...axle[info.shade])},size:{value:new T.Vector3()}}
 let skin
 lod.traverse(o=>{
  if(!o.isMesh||o.geometry.type==='PlaneGeometry')return
  o.geometry.boundingBox.getSize(u.size.value)
  if(!skin){
   skin=o.material.clone();skin.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u)
    s.vertexShader='varying vec3 vCar;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vCar=position;')
    s.fragmentShader='uniform vec3 paint,coat,size;uniform float repaint,brake,whole;uniform vec2 turn;uniform vec3 axles;varying vec3 vCar;vec3 lampGlow;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 // The wheels of the model are cut out: proper ones take their place. From far off the
 // model's own are good enough.
 {vec2 arm=vec2(vCar.y-axles.z,vCar.z-(vCar.z>0.?axles.x:axles.y));if(whole<.5&&abs(vCar.x)>size.x*.5-.36&&dot(arm,arm)<axles.z*axles.z*1.03)discard;}
 {vec3 c=diffuseColor.rgb,base=coat*coat;float l=dot(c,vec3(.3,.59,.11)),b=dot(base,vec3(.3,.59,.11));
  // Paint is whatever has the hue of the old coat and sits on the body, not on a wheel.
  vec3 hue=c/(l+.02),old=base/(b+.02);float like=1.-smoothstep(.16,.52,distance(hue,old)),lit=smoothstep(b*.16,b*.42,l),body=smoothstep(.24,.34,vCar.y);
  float red=smoothstep(.12,.3,c.r-max(c.g,c.b)*1.7);
  diffuseColor.rgb=mix(c,paint*clamp(l/b,0.,1.9),repaint*like*lit*body*(1.-red*step(size.z*.36,abs(vCar.z))));
  // Windows and their frames stay dark whatever the colour of the car.
  float glassy=smoothstep(size.y*.645,size.y*.67,vCar.y)*(1.-smoothstep(size.y*.90,size.y*.93,vCar.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.027,.031)+c*.05,glassy*repaint);
  // Lamps: the red glass at the back, and the outer corners for the indicators.
  float back=smoothstep(size.z*.40,size.z*.46,-vCar.z),front=smoothstep(size.z*.40,size.z*.46,vCar.z),high=smoothstep(.45,.55,vCar.y)*(1.-smoothstep(1.02,1.12,vCar.y)),corner=smoothstep(.62,.74,abs(vCar.x)/(size.x*.5));
  lampGlow=vec3(1.,.05,.03)*back*high*(red*(.25+2.2*brake)+corner*brake*.35)+vec3(1.,.42,.02)*corner*high*(back*red+front*.45)*(vCar.x>0.?turn.y:turn.x)*1.8;}`)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=lampGlow;')
   };skin.customProgramCacheKey=()=>'auto'
  }
  o.material=skin
 })
 const tyre=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.25,side:T.DoubleSide});tyre.onBeforeCompile=s=>{s.uniforms.roll=u.roll;s.vertexShader=rolling('yz')(s.vertexShader);s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if(vColor.r<.05)roughnessFactor=.9;')};tyre.customProgramCacheKey=()=>'ratas'
 const round=new T.Mesh(wheels(info.shade,u.size.value.x/2),tyre);round.castShadow=!lite;round.receiveShadow=true;lod.add(round)
 if(info.taxi){
  const face=canvas(256,72,c=>{c.fillStyle='#f5c518';c.fillRect(0,0,256,72);c.fillStyle='#111';c.font='800 52px Barlow, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('TAKSO',128,39)}),lit=new T.MeshBasicMaterial({map:face}),side=new T.MeshLambertMaterial({color:0xd9ab10})
  let top=0;lod.traverse(o=>{if(o.isMesh&&o.geometry.boundingBox&&o.geometry.type!=='PlaneGeometry')top=Math.max(top,o.geometry.boundingBox.max.y)})
  const box=new T.Mesh(new T.BoxGeometry(.62,.15,.17),[side,side,side,side,lit,lit]);box.position.set(0,top+.055,-.1);box.userData.keep=true;lod.add(box)
 }
 return (c,time,away=0)=>{const far=away>70;round.visible=!far;u.whole.value=far?1:0;u.roll.value=(c.rolled||0)/u.axles.value.z;u.brake.value=c.slowing||0;const on=time%.8<.4?1:0;u.turn.value.set(c.turning<0?on:0,c.turning>0?on:0)}
}
// ---- The vehicles modelled for this game (tools/autod.py), each turned into one mesh.
const kinds=['Varv','Aken','Plast','Laternad','Tagatuled','Suund_V','Suund_P','Rehv','Velg2','Numbrimark','Liist2','Pohi'],look={Varv:[1,1,1],Aken:[.018,.024,.028],Plast:[.024,.025,.027],Laternad:[.80,.83,.88],Tagatuled:[.50,.012,.012],Suund_V:[.75,.26,.02],Suund_P:[.75,.26,.02],Rehv:[.013,.013,.014],Velg2:[.46,.47,.49],Numbrimark:[.9,.9,.9],Liist2:[.5,.52,.54],Pohi:[.008,.008,.008]}
let plates
// Estonian plates: three digits, three letters and the blue band.
function plateSheet(){
 return plates??=canvas(1024,512,c=>{let v=5;const r=()=>(v=(v*48271)%2147483647)/2147483647,L='ABDGHJKLMNPRSTVXYZ';for(let i=0;i<16;i++){const x=i%4*256,y=(i>>2)*128;c.fillStyle='#f4f5f3';c.fillRect(x,y,256,128);c.strokeStyle='#111';c.lineWidth=5;c.strokeRect(x+3,y+3,250,122);c.fillStyle='#123c9c';c.fillRect(x+6,y+6,30,116);c.fillStyle='#fff';c.font='700 22px Arial';c.textAlign='center';c.fillText('EST',x+21,y+108,26);c.fillStyle='#111';c.font='700 82px Arial Narrow, Arial';c.textBaseline='alphabetic';const n=()=>r()*10|0,q=()=>L[r()*L.length|0];c.fillText(''+n()+n()+n()+' '+q()+q()+q(),x+144,y+94,202)}})
}
const built={}
function build(model,name){
 if(built[name])return built[name]
 const root=model.getObjectByName(name),P=[],N=[],C=[],K=[],H=[],U=[],I=[],v=new T.Vector3(),n=new T.Vector3(),inv=new T.Matrix4(),seen=new Set(),well=[];root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();let len=0
 root.traverse(o=>{
  if(!o.isMesh)return
  {let w=null;for(let q=o;q&&q!==root;q=q.parent)if(/Ratas/.test(q.name))w=q
  if(w){if(seen.has(w))return;seen.add(w);const c=w.getWorldPosition(new T.Vector3()).applyMatrix4(inv),g=alloy(c.y).clone().rotateY(c.z>0?-Math.PI/2:Math.PI/2),p=g.attributes.position,q=g.attributes.normal,at=P.length/3,z=c.z
   for(let i=0;i<p.count;i++){P.push(p.getX(i)+c.x,p.getY(i)+c.y,p.getZ(i)+z);N.push(q.getX(i),q.getY(i),q.getZ(i));C.push(g.attributes.color.getX(i),g.attributes.color.getY(i),g.attributes.color.getZ(i));K.push(g.attributes.kind.getX(i));H.push(c.x,c.y,1);U.push(-9,-9);I.push(at+i)}
   // The dark back of the wheel arch, behind the wheel.
   const n0=P.length/3,zb=c.z-Math.sign(c.z)*.125,rb=c.y+.075;for(let i=0;i<=24;i++){const a=(i-1)/23*Math.PI*2;P.push(c.x+(i?Math.cos(a)*rb:0),Math.max(.17,c.y+(i?Math.sin(a)*rb:0)),zb);N.push(0,0,Math.sign(c.z));C.push(.006,.006,.007);K.push(11);H.push(0,0,0);U.push(-9,-9);if(i>1)I.push(n0,n0+i-1,n0+i)}
   well.push(c);return}}
  const g=o.geometry,m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(m),at=P.length/3,kind=kinds.indexOf(o.material.name),col=look[o.material.name]||[1,1,1];let w=o;while(w&&w!==root&&!/Ratas/.test(w.name))w=w.parent
  const wheel=w&&w!==root?w.getWorldPosition(new T.Vector3()).applyMatrix4(inv):null
  for(let i=0;i<g.attributes.position.count;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(...col);K.push(kind);H.push(wheel?wheel.x:0,wheel?wheel.y:0,wheel?1:0);len=Math.max(len,v.x)
   if(kind===9&&Math.abs(n.x)>.8){const y=-v.z,z=g.attributes.uv?1-g.attributes.uv.getY(i):0;U.push((n.x<0?-y:y)/.52+.5,z/.112+.5)}else U.push(-9,-9)}
  for(let i=0;i<g.index.count;i++)I.push(at+g.index.getX(i))
 })
 const g=new T.BufferGeometry();g.setIndex(I);const a=(k,l,s)=>g.setAttribute(k,new T.Float32BufferAttribute(l,s));a('position',P,3);a('normal',N,3);a('color',C,3);a('part',K,1);a('hub',H,3);a('plate',U,2);g.computeBoundingSphere();g.computeBoundingBox();const X=well.map(c=>c.x);return built[name]={g,len,well:new T.Vector4(Math.min(...X),Math.max(...X),well[0].y,Math.min(...well.map(c=>Math.abs(c.z)))-.118)}
}
export function ownCar(model,info){
 const name={7:'Kaubabuss',8:'Universaal',9:'Luukpara',10:'Avant'}[info.shade],{g,len,well}=build(model,name),u={well:{value:well},roll:{value:0},brake:{value:0},turn:{value:new T.Vector2()},paint:{value:new T.Color(info.paint||'#e9e9e6')},number:{value:info.id%16},sheet:{value:plateSheet()}}
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.12,side:T.DoubleSide});m.name='auto'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u)
  s.vertexShader='uniform float roll;attribute float part;attribute vec3 hub;attribute vec2 plate;varying float vPart;varying vec2 vPlate;varying vec4 vOwn;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 vPart=part;vPlate=plate;vOwn=vec4(position,hub.z);float rc=cos(roll),rs=sin(roll);if(hub.z>.5)objectNormal.xy=vec2(objectNormal.x*rc-objectNormal.y*rs,objectNormal.x*rs+objectNormal.y*rc);`).replace('#include <begin_vertex>','#include <begin_vertex>\n if(hub.z>.5){vec2 arm=position.xy-hub.xy;transformed.xy=hub.xy+vec2(arm.x*rc-arm.y*rs,arm.x*rs+arm.y*rc);}')
  s.fragmentShader='uniform vec3 paint;uniform float brake,number;uniform vec2 turn;uniform sampler2D sheet;uniform vec4 well;varying float vPart;varying vec2 vPlate;varying vec4 vOwn;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(vOwn.w<.5&&abs(vOwn.z)>well.w){vec2 arm=vOwn.xy-vec2(abs(vOwn.x-well.x)<abs(vOwn.x-well.y)?well.x:well.y,well.z);float rim=well.z+(abs(vPart-2.)<.5?.13:.045);if(dot(arm,arm)<rim*rim)discard;}
 float part=floor(vPart+.5);if(part<.5)diffuseColor.rgb=paint;
 if(part==9.&&vPlate.x>-1.){vec2 q=clamp(vPlate,.01,.99);diffuseColor.rgb=texture2D(sheet,vec2((mod(number,4.)+q.x)/4.,1.-(floor(number/4.)+1.-q.y)/4.)).rgb;}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if(part<.5)roughnessFactor=.27;else if(part==1.||part==3.)roughnessFactor=.08;else if(part==2.||part==7.||part==11.)roughnessFactor=.85;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(part==3.)totalEmissiveRadiance+=vec3(.55,.58,.62);if(part==4.)totalEmissiveRadiance+=vec3(1.,.03,.02)*(.18+2.4*brake);if(part==5.)totalEmissiveRadiance+=vec3(1.,.4,.02)*turn.x*2.;if(part==6.)totalEmissiveRadiance+=vec3(1.,.4,.02)*turn.y*2.;')
 };m.customProgramCacheKey=()=>'oma-auto'
 const mesh=new T.Mesh(g,m),root=new T.Group(),in2=new T.Group();mesh.position.x=-len/2;in2.add(mesh);in2.rotation.y=Math.PI/2;root.add(in2);mesh.castShadow=mesh.receiveShadow=true
 if(lite){mesh.castShadow=false;mesh.add(shade(built[name].dark??=coarse(g),T.DoubleSide))}
 const blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.shadow.map,depthWrite:false,transparent:true,opacity:.92}));blob.scale.set(3.6,len*1.42,1);blob.rotation.x=-Math.PI/2;blob.position.y=.02;root.add(blob)
 return {root,update(c,time){u.roll.value=(c.rolled||0)/well.z;u.brake.value=c.slowing||0;const on=time%.8<.4?1:0;u.turn.value.set(c.turning>0?on:0,c.turning<0?on:0)}}
}
// The lit sign above the windscreen with another text.
export function destination(old,text,ink='#ffb43c',board='#090a0c'){const m=old.clone();m.map=canvas(1024,128,c=>{c.fillStyle=board;c.fillRect(0,0,1024,128);c.fillStyle=ink;c.font='700 88px Arial';c.textBaseline='middle';c.fillText(text,34,68,904)});m.map.flipY=false;m.emissiveMap=m.map;m.emissive.set(0xffffff);return m}
const fresh=m=>{const c=m.clone();delete c.userData.coat;return gloss(c)}
// A city bus: the trolley's own body without the poles, in the same colours.
// Buses at rest at a terminus: one city bus, drawn many times over. `places` as in the map: x, y, heading; and, for one on a
// slope that the ground does not know, how far below the ground it stands and its pitch, nose down.
export function restingBuses(model,line,places){
 const {root}=cityBus(model,line),o=new T.Object3D(),out=[];root.updateMatrixWorld(true)
 // Nobody looks inside a bus that rests: the seats and the wheel stay out, and the body alone casts the shadow.
 root.traverse(q=>{const n=q.material?.name||'';if(!q.isMesh||/^(Kangas|Omblus|Puit|Rooli|Kabiin|Vahe$|Hall$)/.test(n))return;let paint=q.material;if(/^Klaas/.test(n)){paint=paint.clone();paint.opacity=.985}const m=new T.InstancedMesh(q.geometry,paint,places.length);places.forEach(([x,y,h,low=0,pitch=0],i)=>{o.position.set(x,-low,-y);o.rotation.set(pitch,Math.atan2(Math.cos(h),-Math.sin(h)),0,'YXZ');o.updateMatrix();m.setMatrixAt(i,o.matrix.clone().multiply(q.matrixWorld))});m.castShadow=/^(Valge|Kulg|Velg)/.test(n);m.receiveShadow=q.receiveShadow;m.renderOrder=q.renderOrder;m.computeBoundingSphere();m.userData.reach=300;out.push(m)})
 return out
}
export function cityBus(model,line){
 const g=new T.Group(),skip=/^(Margileht|Varras|Kojamehed|Juhikoht|Klahv|Vajuta|Roolisammas|Pedaalid|Naidikukoda|Ekr_|Suutevoti|Soiduplaan|Lohnakuusk|Roolinupud|Koht_|Kabiini|Uks_)/,lamps={},wheels=[]
 const src=model.clone(true),gone=[];src.traverse(o=>{if(skip.test(o.name))gone.push(o)});for(const o of gone)o.removeFromParent()
 src.traverse(o=>{
  if(/^Ratas_\d_[PV]$/.test(o.name)){wheels.push(o);o.rotation.set(0,0,0)}
  if(!o.isMesh)return;const n=o.material.name
  if(/^(Pidurituli|Suund_vasak|Suund_parem)$/.test(n))o.material=lamps[n]??=o.material.clone()
  // Nobody sits at this wheel, so the glass of other buses is darker.
  if(/^Klaas/.test(n)){const m=o.material=lamps[n]??=fresh(o.material);m.opacity=n==='Klaas_esi'?.86:.80;m.color.setRGB(.012,.016,.019)}
  if(n==='Silt')o.material=destination(o.material,line)
  o.castShadow=!/Klaas/.test(n)
 })
 // The doors stay shut: the openings are closed with dark glass.
 const pane=new T.MeshStandardMaterial({color:0x0d1114,roughness:.16,metalness:.2});for(const [a,b] of [[1,2.02],[4.78,6.08],[9.72,10.98]]){const d=new T.Mesh(new T.BoxGeometry(b-a,2.05,.04),pane);d.position.set((a+b)/2,1.40,-1.245);src.add(d)}
 // One mesh for each material keeps the bus cheap to draw.
 src.updateMatrixWorld(true);const inv=src.matrixWorld.clone().invert(),by=new Map();src.traverse(o=>{let w=o;while(w&&!/^Ratas_\d_[PV]$/.test(w.name))w=w.parent;if(!o.isMesh||w)return;const q=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const k of Object.keys(q.attributes))if(!/^(position|normal|uv)$/.test(k))q.deleteAttribute(k);if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q)})
 const rest=wheels.slice();src.clear();for(const w of rest)src.add(w);for(const [m,l] of by){const q=mergeGeometries(l);if(!q)continue;const e=new T.Mesh(q,m);e.castShadow=lite?/^(Valge|Kulg|Velg)/.test(m.name):!/Klaas/.test(m.name);e.receiveShadow=true;if(/Klaas/.test(m.name))e.renderOrder=2;src.add(e)}
 if(lite){for(const w of wheels)dyed(w,w.getObjectsByProperty('isMesh',true));dyed(src,src.children.filter(o=>o.isMesh))}
 src.position.x=-6;src.rotation.set(0,0,0);const turn=new T.Group();turn.add(src);turn.rotation.y=Math.PI/2;g.add(turn)
 const blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.shadow.map,depthWrite:false,transparent:true,opacity:.9}));blob.scale.set(4.4,14.5,1);blob.rotation.x=-Math.PI/2;blob.position.y=.02;g.add(blob)
 return {root:g,update(c,time){for(const w of wheels)w.rotation.z=(c.rolled||0)/.478;if(lamps.Pidurituli)lamps.Pidurituli.emissiveIntensity=.4+3*(c.slowing||0);const on=time%.8<.4?1:0;if(lamps.Suund_vasak)lamps.Suund_vasak.emissiveIntensity=c.turning>0&&on?3:.15;if(lamps.Suund_parem)lamps.Suund_parem.emissiveIntensity=c.turning<0&&on?3:.15}}
}
