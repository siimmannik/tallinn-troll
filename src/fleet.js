// How the other vehicles look: the same models in many colours, wheels that turn, brake
// lights and indicators that work, taxi signs, and city buses in the operator's livery.
import * as T from 'three'
import {canvas,mats} from './mesh.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// What colour each model was painted in its picture, so that it can be painted again.
const coat=[[.62,.63,.64],[.44,.12,.14],[.13,.13,.13],[.16,.24,.50],[.80,.77,.71],[.36,.69,.80]]
// Finds the four wheels of a model: their middle along the car and their radius.
function axles(geo){
 if(geo.userData.axles)return geo.userData.axles
 const p=geo.attributes.position;let a=[],b=[],w=geo.boundingBox.max.x
 for(let i=0;i<p.count;i++)if(p.getY(i)<.035&&Math.abs(p.getX(i))>w*.55)(p.getZ(i)>0?a:b).push(p.getZ(i))
 const mid=q=>q.length?(Math.min(...q)+Math.max(...q))/2:0;return geo.userData.axles=new T.Vector2(mid(a),mid(b))
}
export function dressCar(lod,info){
 const u={roll:{value:0},brake:{value:0},turn:{value:new T.Vector2()},paint:{value:new T.Color(info.paint||'#fff')},repaint:{value:info.paint?1:0},coat:{value:new T.Vector3(...coat[info.shade])},axles:{value:new T.Vector2()},size:{value:new T.Vector3()}}
 let skin
 lod.traverse(o=>{
  if(!o.isMesh||o.geometry.type==='PlaneGeometry')return
  u.axles.value.copy(axles(o.geometry));o.geometry.boundingBox.getSize(u.size.value)
  if(!skin){
   skin=o.material.clone();skin.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u)
    s.vertexShader='uniform float roll;uniform vec2 axles;uniform vec3 size;varying vec3 vCar;varying float vWheel;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 vCar=position;vWheel=0.;vec2 hub=vec2(.325,position.z>0.?axles.x:axles.y),arm=vec2(position.y,position.z)-hub;float rc=cos(roll),rs=sin(roll);
 if(abs(position.x)>size.x*.30&&dot(arm,arm)<.1085){vWheel=1.;objectNormal.yz=vec2(objectNormal.y*rc-objectNormal.z*rs,objectNormal.y*rs+objectNormal.z*rc);}`)
    .replace('#include <begin_vertex>','#include <begin_vertex>\n if(vWheel>.5){transformed.yz=hub+vec2(arm.x*rc-arm.y*rs,arm.x*rs+arm.y*rc);}')
    s.fragmentShader='uniform vec3 paint,coat,size;uniform float repaint,brake;uniform vec2 turn;varying vec3 vCar;varying float vWheel;vec3 lampGlow;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {vec3 c=diffuseColor.rgb,base=coat*coat;float l=dot(c,vec3(.3,.59,.11)),b=dot(base,vec3(.3,.59,.11));
  // Paint is whatever has the hue of the old coat and sits on the body, not on a wheel.
  vec3 hue=c/(l+.02),old=base/(b+.02);float like=1.-smoothstep(.16,.52,distance(hue,old)),lit=smoothstep(b*.16,b*.42,l),body=step(vWheel,.5)*smoothstep(.24,.34,vCar.y);
  float red=smoothstep(.12,.3,c.r-max(c.g,c.b)*1.7);
  diffuseColor.rgb=mix(c,paint*clamp(l/b,0.,1.9),repaint*like*lit*body*(1.-red*step(size.z*.36,abs(vCar.z))));
  // Windows and their frames stay dark whatever the colour of the car.
  float glassy=smoothstep(size.y*.645,size.y*.67,vCar.y)*(1.-smoothstep(size.y*.90,size.y*.93,vCar.y))*step(vWheel,.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.022,.027,.031)+c*.05,glassy*repaint);
  // Lamps: the red glass at the back, and the outer corners for the indicators.
  float back=smoothstep(size.z*.40,size.z*.46,-vCar.z),front=smoothstep(size.z*.40,size.z*.46,vCar.z),high=smoothstep(.45,.55,vCar.y)*(1.-smoothstep(1.02,1.12,vCar.y)),corner=smoothstep(.62,.74,abs(vCar.x)/(size.x*.5));
  lampGlow=vec3(1.,.05,.03)*back*high*(red*(.25+2.2*brake)+corner*brake*.35)+vec3(1.,.42,.02)*corner*high*(back*red+front*.45)*(vCar.x>0.?turn.y:turn.x)*1.8;}`)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=lampGlow;')
   };skin.customProgramCacheKey=()=>'auto'
  }
  o.material=skin
 })
 if(info.taxi){
  const face=canvas(256,72,c=>{c.fillStyle='#f5c518';c.fillRect(0,0,256,72);c.fillStyle='#111';c.font='800 52px Barlow, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('TAKSO',128,39)}),lit=new T.MeshBasicMaterial({map:face}),side=new T.MeshLambertMaterial({color:0xd9ab10})
  let top=0;lod.traverse(o=>{if(o.isMesh&&o.geometry.boundingBox&&o.geometry.type!=='PlaneGeometry')top=Math.max(top,o.geometry.boundingBox.max.y)})
  const box=new T.Mesh(new T.BoxGeometry(.62,.15,.17),[side,side,side,side,lit,lit]);box.position.set(0,top+.055,-.1);box.userData.keep=true;lod.add(box)
 }
 return (c,time)=>{u.roll.value=-(c.rolled||0)/.325;u.brake.value=c.slowing||0;const on=time%.8<.4?1:0;u.turn.value.set(c.turning<0?on:0,c.turning>0?on:0)}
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
 const root=model.getObjectByName(name),P=[],N=[],C=[],K=[],H=[],U=[],I=[],v=new T.Vector3(),n=new T.Vector3(),inv=new T.Matrix4();root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();let len=0
 root.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(m),at=P.length/3,kind=kinds.indexOf(o.material.name),col=look[o.material.name]||[1,1,1];let w=o;while(w&&w!==root&&!/Ratas/.test(w.name))w=w.parent
  const wheel=w&&w!==root?w.getWorldPosition(new T.Vector3()).applyMatrix4(inv):null
  for(let i=0;i<g.attributes.position.count;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(...col);K.push(kind);H.push(wheel?wheel.x:0,wheel?wheel.y:0,wheel?1:0);len=Math.max(len,v.x)
   if(kind===9&&Math.abs(n.x)>.8){const y=-v.z,z=g.attributes.uv?1-g.attributes.uv.getY(i):0;U.push((n.x<0?-y:y)/.52+.5,z/.112+.5)}else U.push(-9,-9)}
  for(let i=0;i<g.index.count;i++)I.push(at+g.index.getX(i))
 })
 const g=new T.BufferGeometry();g.setIndex(I);const a=(k,l,s)=>g.setAttribute(k,new T.Float32BufferAttribute(l,s));a('position',P,3);a('normal',N,3);a('color',C,3);a('part',K,1);a('hub',H,3);a('plate',U,2);g.computeBoundingSphere();g.computeBoundingBox();return built[name]={g,len}
}
export function ownCar(model,info){
 const name={7:'Kaubabuss',8:'Universaal',9:'Luukpara'}[info.shade],{g,len}=build(model,name),u={roll:{value:0},brake:{value:0},turn:{value:new T.Vector2()},paint:{value:new T.Color(info.paint||'#e9e9e6')},number:{value:info.id%16},sheet:{value:plateSheet()}}
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.12,side:T.DoubleSide});m.name='auto'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,u)
  s.vertexShader='uniform float roll;attribute float part;attribute vec3 hub;attribute vec2 plate;varying float vPart;varying vec2 vPlate;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
 vPart=part;vPlate=plate;float rc=cos(roll),rs=sin(roll);if(hub.z>.5)objectNormal.xy=vec2(objectNormal.x*rc-objectNormal.y*rs,objectNormal.x*rs+objectNormal.y*rc);`).replace('#include <begin_vertex>','#include <begin_vertex>\n if(hub.z>.5){vec2 arm=position.xy-hub.xy;transformed.xy=hub.xy+vec2(arm.x*rc-arm.y*rs,arm.x*rs+arm.y*rc);}')
  s.fragmentShader='uniform vec3 paint;uniform float brake,number;uniform vec2 turn;uniform sampler2D sheet;varying float vPart;varying vec2 vPlate;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float part=floor(vPart+.5);if(part<.5)diffuseColor.rgb=paint;
 if(part==9.&&vPlate.x>-1.){vec2 q=clamp(vPlate,.01,.99);diffuseColor.rgb=texture2D(sheet,vec2((mod(number,4.)+q.x)/4.,1.-(floor(number/4.)+1.-q.y)/4.)).rgb;}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if(part<.5)roughnessFactor=.27;else if(part==1.||part==3.)roughnessFactor=.08;else if(part==2.||part==7.||part==11.)roughnessFactor=.85;')
  .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(part==3.)totalEmissiveRadiance+=vec3(.55,.58,.62);if(part==4.)totalEmissiveRadiance+=vec3(1.,.03,.02)*(.18+2.4*brake);if(part==5.)totalEmissiveRadiance+=vec3(1.,.4,.02)*turn.x*2.;if(part==6.)totalEmissiveRadiance+=vec3(1.,.4,.02)*turn.y*2.;')
 };m.customProgramCacheKey=()=>'oma-auto'
 const mesh=new T.Mesh(g,m),root=new T.Group(),in2=new T.Group();mesh.position.x=-len/2;in2.add(mesh);in2.rotation.y=Math.PI/2;root.add(in2);mesh.castShadow=mesh.receiveShadow=true
 const blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.shadow.map,depthWrite:false,transparent:true,opacity:.92}));blob.scale.set(3.6,len*1.42,1);blob.rotation.x=-Math.PI/2;blob.position.y=.02;root.add(blob)
 return {root,update(c,time){u.roll.value=(c.rolled||0)/.325;u.brake.value=c.slowing||0;const on=time%.8<.4?1:0;u.turn.value.set(c.turning>0?on:0,c.turning<0?on:0)}}
}
// A city bus: the trolley's own body without the poles, in the same colours.
export function cityBus(model,line){
 const g=new T.Group(),skip=/^(Varras|Kojamehed|Juhikoht|Klahv|Vajuta|Roolisammas|Pedaalid|Naidikukoda|Ekr_|Suutevoti|Soiduplaan|Lohnakuusk|Roolinupud|Koht_|Kabiini|Uks_)/,lamps={},wheels=[]
 const src=model.clone(true),gone=[];src.traverse(o=>{if(skip.test(o.name))gone.push(o)});for(const o of gone)o.removeFromParent()
 src.traverse(o=>{
  if(/^Ratas_\d_[PV]$/.test(o.name)){wheels.push(o);o.rotation.set(0,0,0)}
  if(!o.isMesh)return;const n=o.material.name
  if(/^(Pidurituli|Suund_vasak|Suund_parem)$/.test(n))o.material=lamps[n]??=o.material.clone()
  // Nobody sits at this wheel, so the glass of other buses is darker.
  if(/^Klaas/.test(n)){const m=o.material=lamps[n]??=o.material.clone();m.opacity=n==='Klaas_esi'?.86:.80;m.color.setRGB(.012,.016,.019)}
  if(n==='Silt'){const m=o.material=o.material.clone();m.map=canvas(1024,128,c=>{c.fillStyle='#090a0c';c.fillRect(0,0,1024,128);c.fillStyle='#ffb43c';c.font='700 88px Arial';c.textBaseline='middle';c.fillText(line,34,68,950)});m.map.flipY=false;m.emissiveMap=m.map;m.emissive.set(0xffffff)}
  o.castShadow=!/Klaas/.test(n)
 })
 // The doors stay shut: the openings are closed with dark glass.
 const pane=new T.MeshStandardMaterial({color:0x0d1114,roughness:.16,metalness:.2});for(const [a,b] of [[1,2.02],[4.78,6.08],[9.72,10.98]]){const d=new T.Mesh(new T.BoxGeometry(b-a,2.05,.04),pane);d.position.set((a+b)/2,1.40,-1.245);src.add(d)}
 // One mesh for each material keeps the bus cheap to draw.
 src.updateMatrixWorld(true);const inv=src.matrixWorld.clone().invert(),by=new Map();src.traverse(o=>{let w=o;while(w&&!/^Ratas_\d_[PV]$/.test(w.name))w=w.parent;if(!o.isMesh||w)return;const q=o.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const k of Object.keys(q.attributes))if(!/^(position|normal|uv)$/.test(k))q.deleteAttribute(k);if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q)})
 const rest=wheels.slice();src.clear();for(const w of rest)src.add(w);for(const [m,l] of by){const q=mergeGeometries(l);if(!q)continue;const e=new T.Mesh(q,m);e.castShadow=!/Klaas/.test(m.name);e.receiveShadow=true;if(/Klaas/.test(m.name))e.renderOrder=2;src.add(e)}
 src.position.x=-6;src.rotation.set(0,0,0);const turn=new T.Group();turn.add(src);turn.rotation.y=Math.PI/2;g.add(turn)
 const blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.shadow.map,depthWrite:false,transparent:true,opacity:.9}));blob.scale.set(4.4,14.5,1);blob.rotation.x=-Math.PI/2;blob.position.y=.02;g.add(blob)
 return {root:g,update(c,time){for(const w of wheels)w.rotation.z=(c.rolled||0)/.478;if(lamps.Pidurituli)lamps.Pidurituli.emissiveIntensity=.4+3*(c.slowing||0);const on=time%.8<.4?1:0;if(lamps.Suund_vasak)lamps.Suund_vasak.emissiveIntensity=c.turning>0&&on?3:.15;if(lamps.Suund_parem)lamps.Suund_parem.emissiveIntensity=c.turning<0&&on?3:.15}}
}
