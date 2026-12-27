// Cars left by the kerb where people in Tallinn do leave them: the places come from the
// map's own parking bays (tools/parkimine.py). They are light copies of the traffic's
// models (tools/pargitud.py), and each hundred metres of them is drawn at one go.
import * as T from 'three'
import {city} from './road.js'
import {lite} from './lite.js'
const names=['P_Universaal','P_Luukpara','P_Kaubabuss'],SQUARE=100
export const lengths=[4.7,4.05,5.9]
const look={Varv:[1,1,1],Aken:[.018,.024,.028],Plast:[.024,.025,.027],Laternad:[.80,.83,.88],Tagatuled:[.50,.012,.012],Suund_V:[.75,.26,.02],Suund_P:[.75,.26,.02],Rehv:[.013,.013,.014],Velg2:[.46,.47,.49],Numbrimark:[.9,.9,.9],Liist2:[.5,.52,.54],Pohi:[.008,.008,.008]}
// Mostly greys, as on any street; vans are white.
const paints=['#c9ccd0','#1d2125','#8d9298','#e9e9e6','#3d4147','#b9bcc0','#24365c','#5b6a58','#6e2025','#101214','#a9a295'],vans=['#eceeee','#e7e9e8','#d9dcdd','#3b4a5c']
// One geometry for each model, coloured by what each part is made of. Paintwork is left
// pure white: that is where the colour of each car goes.
function shape(model,name){
 const root=model.getObjectByName(name),P=[],N=[],C=[],I=[],v=new T.Vector3(),inv=new T.Matrix4();root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();let len=0
 root.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(m),at=P.length/3,col=look[o.material.name]||[.3,.3,.3]
  for(let i=0;i<g.attributes.position.count;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m);P.push(v.x,v.y,v.z);len=Math.max(len,v.x);v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(...col)}
  for(let i=0;i<g.index.count;i++)I.push(at+g.index.getX(i))
 })
 const g=new T.BufferGeometry();g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 // The same turn as a car in traffic gets: length along the way it faces, middle at its place.
 g.translate(-len/2,0,0);g.rotateY(Math.PI/2);return g
}
// The same three from further off, a couple of hundred triangles each: cuts across the body from the nose back, each
// [how far back, height of the bonnet or the window sill, half the width, height of the roof, half its width].
const cuts=[
 [[0,.60,.76,.60,.76],[.18,.84,.90,.84,.90],[1.18,.95,.92,.95,.90],[1.92,.95,.92,1.42,.68],[3.6,.98,.92,1.43,.68],[4.12,1,.92,1.33,.68],[4.55,.98,.90,.98,.86],[4.69,.55,.82,.55,.82]],
 [[0,.62,.72,.62,.72],[.16,.86,.86,.86,.86],[1,.99,.88,.99,.86],[1.7,.97,.88,1.42,.66],[3,1,.88,1.44,.66],[3.55,1.02,.88,1.33,.66],[3.9,1.02,.84,1.02,.78],[4.02,.55,.78,.55,.78]],
 [[0,.62,.88,.62,.88],[.2,1.05,1,1.05,1],[1.08,1.26,1.02,1.32,.98],[1.95,1.28,1.02,2.42,.86],[2.55,1.28,1.02,2.6,.86],[5.8,1.28,1.02,2.6,.86],[5.9,1.2,.99,2.5,.84]]]
const axles=[[.93,3.6,.32],[.8,3.35,.31],[1.02,4.63,.35]]
function rough(kind){
 const P=[],C=[],tri=(m,...p)=>{for(const q of p){P.push(...q);C.push(...look[m])}},quad=(m,a,b,c,d)=>{tri(m,a,b,c);tri(m,a,c,d)},K=cuts[kind],van=kind===2,low=.26
 for(let i=0;i+1<K.length;i++){
  const [x,b,w,r,v]=K[i],[X,B,W,R,V]=K[i+1],cab=Math.max(r-b,R-B)>.2,slope=Math.abs(R-r)>.12
  for(const s of [-1,1]){
   quad('Varv',[x,low,s*w],[x,b,s*w],[X,B,s*W],[X,low,s*W]);if(cab)quad(van&&i>2?'Varv':'Aken',[x,b,s*w],[x,r,s*v],[X,R,s*V],[X,B,s*W])
  }
  quad(cab&&slope&&!(van&&i>2)?'Aken':'Varv',[x,r,-v],[x,r,v],[X,R,V],[X,R,-V]);quad('Pohi',[x,low,-w],[x,low,w],[X,low,W],[X,low,-W])
 }
 const [x,b,w]=K[0],[X,B,W,R,V]=K.at(-1),e=.02;quad('Varv',[x,low,-w],[x,b,-w],[x,b,w],[x,low,w]);quad('Varv',[X,low,-W],[X,B,-W],[X,B,W],[X,low,W]);if(van)quad('Varv',[X,B,-W],[X,R,-V],[X,R,V],[X,B,W])
 quad('Plast',[x-e,low,-w*.8],[x-e,b*.72,-w*.8],[x-e,b*.72,w*.8],[x-e,low,w*.8])
 const [n,h,u]=K[1],[t,k,o]=K.at(-2)
 for(const s of [-1,1]){
  quad('Laternad',[.05,b+.02,s*w*.98],[n-.02,h-.03,s*u*.98],[n-.02,h-.03,s*u*.55],[.05,b+.02,s*w*.55])
  if(van)quad('Tagatuled',[X+e,1,s*W],[X+e,1.5,s*W],[X+e,1.5,s*(W-.16)],[X+e,1,s*(W-.16)]);else{const at=(f,g)=>[t+(X-t)*f+e,k+(B-k)*f,s*g];quad('Tagatuled',at(.1,o),at(.45,o),at(.45,o*.62),at(.1,o*.62))}
  for(const a of [0,1]){const c=axles[kind][a],q=axles[kind][2],z=s*((van?1.02:.92-kind*.04)+.015),y=i=>[c+Math.cos(i*Math.PI/4)*q,q+Math.sin(i*Math.PI/4)*q,z],r=i=>[c+Math.cos(i*Math.PI/4)*q*.6,q+Math.sin(i*Math.PI/4)*q*.6,z+s*.012];for(let i=0;i<8;i++){tri('Rehv',[c,q,z],y(i),y(i+1));if(i%2===0)tri('Velg2',r(i),r(i+2),[c,q,z+s*.012])}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 // Every face looks away from the middle of the car, whichever way round it was put together.
 const q=g.attributes.position,a=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),mid=new T.Vector3(X/2,van?1.1:.75,0)
 for(let i=0;i<q.count;i+=3){a.fromBufferAttribute(q,i);c.fromBufferAttribute(q,i+1);d.fromBufferAttribute(q,i+2);const m=a.clone().add(c).add(d).divideScalar(3).sub(mid);if(c.clone().sub(a).cross(d.clone().sub(a)).dot(m)<0){q.setXYZ(i+1,d.x,d.y,d.z);q.setXYZ(i+2,c.x,c.y,c.z)}}
 g.computeVertexNormals();g.translate(-X/2,0,0);g.rotateY(Math.PI/2);return g
}
let shapes,coarse,skin
function ready(model){
 if(shapes)return
 shapes=names.map(n=>shape(model,n));coarse=names.map((n,i)=>rough(i));skin=new T.MeshStandardMaterial({name:'pargitud',vertexColors:true,roughness:.38,metalness:.1,side:T.DoubleSide})
 skin.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\n vColor=color.g>.99?instanceColor.rgb:color;\n#else\n vColor=color;\n#endif')};skin.customProgramCacheKey=()=>'pargitud'
}
// The same light model for a car in traffic once it is too far away for the difference to
// show: `kind` as in `lengths`, at the car's own place.
export function distant(model,kind,paint){
 ready(model);const m=new T.InstancedMesh(shapes[kind],skin,1);m.setMatrixAt(0,new T.Matrix4());m.setColorAt(0,new T.Color(paint));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m
}
export function parked(model){
 const list=city.parked||[],by=new Map(),out=[]
 for(let i=0;i<list.length;i+=4){const x=list[i]/10,y=list[i+1]/10,k=Math.floor(x/SQUARE)+','+Math.floor(y/SQUARE)+','+(list[i+3]&3);if(!by.has(k))by.set(k,[]);by.get(k).push([x,y,list[i+2]/100,list[i+3]>>2])}
 if(!by.size)return out
 ready(model);const o=new T.Object3D(),c=new T.Color()
 for(const [k,cars] of by){
  // Each square twice: as it is from close by, and four times lighter from further off.
  const kind=+k.split(',')[2],m=new T.InstancedMesh(shapes[kind],skin,cars.length),far=new T.InstancedMesh(coarse[kind],skin,cars.length)
  cars.forEach(([x,y,h,paint],i)=>{o.position.set(x,0,-y);o.rotation.y=Math.atan2(Math.cos(h),-Math.sin(h));o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(kind===2?vans[paint%vans.length]:paints[paint%paints.length]))})
  far.instanceMatrix=m.instanceMatrix;far.instanceColor=m.instanceColor;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();far.boundingSphere=m.boundingSphere.clone()
  m.castShadow=!lite;m.receiveShadow=far.receiveShadow=true;m.userData.reach=55;if(!lite)m.userData.shade=45;far.userData.from=55;far.userData.reach=lite?110:170;out.push(m,far)
 }
 return out
}
