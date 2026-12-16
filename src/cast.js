import * as T from 'three'
import {model as loadModel} from './assets.js'
import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js'

// Rigged people from the Microsoft Rocketbox library (MIT), converted by
// tools/cast/teisenda.py. Each file carries a handful of static poses as clips:
// seis, istu, raagi, lehvita, filmi, kontrolli, koputa. Poses are blended by
// weight, with breathing, head turns and jaw movement added on top.
const files={driver:'juht',granny:'memm',sing:'laulja',film:'filmija',argue:'vaidleja',inspect:'kontrolor'}
const loaded={}
export function actor(role){
 const root=new T.Group(),state={ready:false,root,pose(){}}
 if(typeof document==='undefined'||!files[role])return state
 loaded[role]??=loadModel('cast/'+files[role]+'.glb?v=2')
 loaded[role].then(gltf=>{
  const model=gltf.scene
  model.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;for(const m of [o.material].flat()){m.roughness=.8;m.metalness=0}}})
  root.add(model)
  const mixer=new T.AnimationMixer(model),actions={},weights={}
  for(const clip of gltf.animations){
   const action=mixer.clipAction(clip)
   action.play();action.setEffectiveWeight(0);actions[clip.name]=action;weights[clip.name]=0
  }
  // The mixer only rewrites a bone when its blended value changes, so the extra
  // motion is layered on a remembered base instead of accumulating frame by frame.
  const extra=['Spine1','Head','MJaw'].map(name=>({bone:model.getObjectByName('Bip01_'+name),base:new T.Quaternion(),out:new T.Quaternion(),turn:new T.Quaternion(),euler:new T.Euler()})).filter(e=>e.bone)
  for(const e of extra){e.base.copy(e.bone.quaternion);e.out.copy(e.bone.quaternion)}
  let last=0
  // target: pose name → weight. speak: 0–1 jaw opening. look: head turn in radians.
  state.pose=(now,target,speak=0,look=0)=>{
   const dt=Math.min(.1,Math.abs(now-last)||.016),ease=1-Math.exp(-dt*7);last=now
   let total=0
   for(const name in actions){
    weights[name]+=((target[name]||0)-weights[name])*ease
    total+=weights[name]
   }
   for(const name in actions)actions[name].setEffectiveWeight(weights[name]/(total||1))
   mixer.update(dt)
   const breath=Math.sin(now*1.7)
   for(const e of extra){
    if(!e.bone.quaternion.equals(e.out))e.base.copy(e.bone.quaternion)
    const n=e.bone.name
    if(n.endsWith('Spine1'))e.euler.set(.012*breath,0,0)
    else if(n.endsWith('Head'))e.euler.set(.03*Math.sin(now*.9)+.05*speak*Math.sin(now*11),look,0)
    else e.euler.set(0,0,-.16*speak*(.5+.5*Math.sin(now*13)))
    e.bone.quaternion.copy(e.base).multiply(e.turn.setFromEuler(e.euler));e.out.copy(e.bone.quaternion)
   }
  }
  state.ready=true
  if(gltf.animations.some(c=>c.name==='sylles'))seated(role).then(p=>{state.drop=p?.userData.drop||0})
 }).catch(error=>{state.failed=true;console.error('Cast',role,error)})
 return state
}

// Seated passengers: the sitting pose is baked into plain meshes once per person,
// so a saloon full of them costs no skinning.
const baked={}
export function seated(role,pose='sylles'){
 if(typeof document==='undefined'||!files[role])return Promise.resolve(null)
 loaded[role]??=loadModel('cast/'+files[role]+'.glb?v=2')
 return baked[role+pose]??=loaded[role].then(gltf=>{
  const model=cloneRig(gltf.scene),mixer=new T.AnimationMixer(model),clip=gltf.animations.find(c=>c.name===pose)||gltf.animations.find(c=>c.name==='istu')
  model.position.set(0,0,0);model.rotation.set(0,0,0)
  if(clip){mixer.clipAction(clip).play();mixer.update(0)}
  model.updateMatrixWorld(true)
  const out=new T.Group(),v=new T.Vector3()
  model.traverse(o=>{
   if(!o.isSkinnedMesh)return
   o.skeleton.update()
   const src=o.geometry,n=src.attributes.position.count,pos=new Float32Array(n*3)
   for(let i=0;i<n;i++){o.getVertexPosition(i,v);v.applyMatrix4(o.matrixWorld);v.toArray(pos,i*3)}
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(pos,3))
   for(const name of ['uv','color'])if(src.attributes[name])geo.setAttribute(name,src.attributes[name])
   geo.setIndex(src.index);geo.computeVertexNormals()
   for(const m of [o.material].flat()){m.roughness=.8;m.metalness=0}
   out.add(new T.Mesh(geo,o.material))
  })
  // The pose is made around standing hips: bring the soles down to the floor.
  let low=Infinity
  for(const m of out.children){m.geometry.computeBoundingBox();low=Math.min(low,m.geometry.boundingBox.min.y)}
  for(const m of out.children)m.geometry.translate(0,-low,0)
  out.userData.drop=low
  settle(out.children.map(m=>m.geometry));return out
 }).catch(error=>(console.error('Cast',role,error),null))
}
// Keeps a sitting figure within its seat.
export function settle(list){
  // The recorded pose has both knees turned to one side, which would put a foot through
  // the wall at a window seat: turn the legs straight ahead and keep the elbows in.
  const fade=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);let x0=9,x1=-9
  const each=f=>{for(const g of list){const p=g.attributes.position;for(let i=0;i<p.count;i++)f(p,i)}}
  each((p,i)=>{if(p.getY(i)<.3){x0=Math.min(x0,p.getX(i));x1=Math.max(x1,p.getX(i))}})
  const aside=(x0+x1)/2
  each((p,i)=>{
   const x=p.getX(i)-aside*fade(p.getZ(i),0,.34)*(1-fade(p.getY(i),.5,.68)),d=Math.abs(x)
   p.setX(i,d>.15?Math.sign(x)*(.15+(d-.15)*.42):x)
  })
  for(const g of list){g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()}
}
