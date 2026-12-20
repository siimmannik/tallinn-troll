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
let shapes,coarse,skin
function ready(model){
 if(shapes)return
 shapes=names.map(n=>shape(model,n));coarse=names.map(n=>shape(model,n.replace('P_','K_')));skin=new T.MeshStandardMaterial({name:'pargitud',vertexColors:true,roughness:.38,metalness:.1,side:T.DoubleSide})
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
