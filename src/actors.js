import {lite,shrink} from './lite.js'
import held from './telefonid.json'
import {retryDownload} from './reconnect.js'
import {bytes} from './assets.js'
import * as T from 'three'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {mats} from './mesh.js'

// Each atlas has two levels of detail per model. Positions are in 0.1 mm,
// normals are signed unit bytes and UVs are normalised unsigned shorts.
export function readModels(bytes){
 const data=bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes
 const view=new DataView(data.buffer,data.byteOffset,data.byteLength)
 const models=[]
 let k=0
 while(k<data.length){
  const n=view.getUint32(k,true),l=view.getUint32(k+4,true);k+=8
  if(!n||k+13*n+2*l>data.length)throw Error('Invalid street model')
  const pos=new Float32Array(n*3),normal=new Int8Array(n*3),uv=new Uint16Array(n*2),idx=new Uint16Array(l)
  for(let i=0;i<pos.length;i++,k+=2)pos[i]=view.getInt16(k,true)/10000
  normal.set(data.subarray(k,k+normal.length));k+=normal.length
  for(let i=0;i<uv.length;i++,k+=2)uv[i]=view.getUint16(k,true)
  for(let i=0;i<l;i++,k+=2)idx[i]=view.getUint16(k,true)
  const geo=new T.BufferGeometry()
  geo.setIndex(new T.BufferAttribute(idx,1))
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  geo.computeBoundingBox();geo.computeBoundingSphere()
  models.push(geo)
 }
 return models
}
const library={}
async function load(name,dir='street/'){
 const path=dir+name
 const [list,map]=await Promise.all([
   retryDownload(()=>bytes(path+'.bin')).then(b=>readModels(new Uint8Array(b))),
   retryDownload(()=>new T.TextureLoader().loadAsync(path+'.webp'))
 ])
 map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=4
 await shrink(map)
 if(name==='people')list.forEach((geo,i)=>skin(geo,i>>1))
 const material=new T.MeshStandardMaterial({map,roughness:name==='cars'?.34:.86,metalness:name==='cars'?.10:0})
 library[name]={list,material}
}
export const loadActors=()=>Promise.all([load('people'),load('cars')])
// Those who sit come later, when the rest is there.
export const loadSeated=()=>load('istujad','cast/').then(()=>{const m=library.istujad.material;m.alphaTest=.45;m.side=T.DoubleSide})
// Passengers as one light mesh each. Those who sit come in three poses, two of them with a
// phone; those who stand have one. telefonid.json tells where the phone is in each.
export const passengers=()=>(library.istujad?.list||[]).map((g,i)=>{
 const [who,pose,at]=held[i],p=new T.Group();g.deleteAttribute('normal');p.add(new T.Mesh(g,library.istujad.material))
 const stands=held.filter(h=>h[0]===who).length===1
 return {p,who,pose,stands,phone:!!at,give(){if(at)p.add(phone(at,i))}}
})
let glass
const screens=[[0xf3f5f8,0x2f6fd6,0xc9d2dd],[0x14181f,0xe8eaee,0x3fa66a],[0xfafafa,0xd8583f,0xe7c35a],[0x101a33,0x7fb2ff,0x2b4f9c]].map(l=>l.map(c=>new T.Color(c)))
function phone(at,k){
 const P=[],C=[],I=[],quad=(x0,y0,x1,y1,z,c)=>{const n=P.length/3;P.push(x0,y0,z,x1,y0,z,x1,y1,z,x0,y1,z);for(let i=0;i<4;i++)C.push(c.r,c.g,c.b);I.push(n,n+1,n+2,n,n+2,n+3)}
 const dark=new T.Color(0x08090b),[page,top,card]=screens[k%screens.length],a=.036,b=.075,d=.0045
 quad(-a,-b,a,b,d,dark);quad(-a+.003,-b+.004,a-.003,b-.004,d+.0006,page);quad(-a+.003,b-.026,a-.003,b-.004,d+.001,top)
 for(let i=0;i<3;i++)quad(-a+.009,b-.062-i*.033,a-.009-(i+k)%3*.012,b-.036-i*.033,d+.001,card)
 for(const [x0,y0,x1,y1] of [[-a,-b,a,-b],[a,-b,a,b],[a,b,-a,b],[-a,b,-a,-b]]){const n=P.length/3;P.push(x0,y0,d,x1,y1,d,x1,y1,-d,x0,y0,-d);for(let i=0;i<4;i++)C.push(.02,.02,.025);I.push(n,n+2,n+1,n,n+3,n+2)}
 quad(a,-b,-a,b,-d,dark)
 const g=new T.BufferGeometry();g.setIndex(I);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 glass??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const m=new T.Mesh(g,glass),z=new T.Vector3(...at[1]).normalize(),y=new T.Vector3(...at[2]).normalize();m.matrixAutoUpdate=false
 m.matrix.makeBasis(new T.Vector3().crossVectors(y,z),y,z).setPosition(...at[0]);return m
}
const plane=new T.PlaneGeometry(1,1)
let sm
function shadow(w,length,y){
 sm??=new T.MeshBasicMaterial({map:mats.shadow.map,depthWrite:false,transparent:true,opacity:.92})
 const blob=new T.Mesh(plane,sm)
 blob.scale.set(w,length,1);blob.rotation.x=-Math.PI/2;blob.position.y=y
 return blob
}
export function vehicle(i){
 if(!library.cars)return new T.Group() // headless simulation
 const {list,material}=library.cars
 const g=new T.LOD()
 for(let j of [1,0]){
  const car=new T.Mesh(list[(i%6)*2+j],material)
  car.receiveShadow=true
  g.addLevel(car,j?0:33,.08)
 }
 g.add(shadow(3.69,6.6,.02))
 return g
}
export function rider(id){
 if(!library.people)return null
 const {list,material}=library.people
 const person=new T.Mesh(list[id*2],material)
 person.receiveShadow=true
 return person
}
const toSpine=new T.Matrix4(),aim=new T.Vector3(),hand=new T.Vector3(),reach=new T.Vector3(),across=new T.Vector3(1,0,0)
const ramp=(v,a,b)=>T.MathUtils.smoothstep(v,a,b)
const pockets=new Set([2,7,9])
const coats=new Set([0,3,8,12])
// Loose sleeves need to rotate away from the hips.
// Follow mesh connectivity below the armpits, including coincident UV seams.
function sleeves(geo,id){
 const p=geo.attributes.position,h=geo.boundingBox.max.y
 const parent=Array.from({length:p.count},(_,i)=>i)
 const root=i=>parent[i]===i?i:(parent[i]=root(parent[i]))
 const same=new Map(),seeds=[]
 for(let i=0;i<p.count;i++){
  const key=[p.getX(i),p.getY(i),p.getZ(i)].join('/')
  if(same.has(key))parent[i]=same.get(key)
  else same.set(key,i)
  if(Math.abs(p.getX(i))>.144*h&&p.getY(i)<.58*h&&p.getY(i)>.45*h)seeds.push(i)
 }
 const idx=geo.index.array
 for(let k=0;k<idx.length;k+=3){
  const a=idx[k],b=idx[k+1],c=idx[k+2]
  if(Math.max(p.getY(a),p.getY(b),p.getY(c))>(id===4?.625:.68)*h)continue
  parent[root(b)]=root(a);parent[root(c)]=root(a)
 }
 const arms=new Set(seeds.map(root))
 return i=>arms.has(root(i))
}
// Bone weights in standing pose, shared by everyone wearing the same outfit.
function skin(geo,id){
 const p=geo.attributes.position,H=geo.boundingBox.max.y
 const separate=(id===13||id===4)&&sleeves(geo,id)
 const w=new Float32Array(p.count*4),idx=new Uint16Array(p.count*4)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)/H,y=p.getY(i)/H,a=Math.abs(x),side=x>0?1:0,k=i*4
  if(separate&&y>.385&&y<.842){
   const shoulder=ramp(a,.078,.132)*(1-ramp(y,.747,.84))
   const mix=id===4?ramp(y,.55,.625):ramp(y,.59,.68)
   const arm=(separate(i)?1-mix:0)+mix*shoulder
   const upper=ramp(y,.554,.648),spine=ramp(y,.57,.68),head=ramp(y,.806,.864)
   idx.set([9+side,11+side,y>.8?2:0,1],k)
   const rest=y>.8?head:1-spine
   w.set([arm*upper,arm*(1-upper),(1-arm)*rest,(1-arm)*(1-rest)],k)
   continue
  }
  const arm=pockets.has(id)?0:ramp(a,id===5?.098:.106,id===5?.126:.139)*ramp(y,id===5?.145:.371,id===5?.216:.48)*(1-ramp(y,.723,.837))
  const head=ramp(y,.806,.864)
  const leg=(1-ramp(y,coats.has(id)?.272:.404,coats.has(id)?.49:.529))*(1-arm)
  const ankle=1-ramp(y,.048,.102),knee=1-ramp(y,.227,.309)
  const hip=3+3*side
  if(y<.57){
   idx.set([hip,hip+1,hip+2,0],k)
   w.set([leg*(1-knee),leg*(knee-ankle),leg*ankle,1-leg],k)
   if(arm>0&&y>.11){
    idx[k+2]=9+side;w[k+2]=arm;w[k+3]=Math.max(0,1-leg-arm)
   }
  }else{
   const torso=ramp(y,.57,.68)
   idx.set([0,1,2,9+side],k)
   w.set([(1-torso)*(1-arm),torso*(1-arm)*(1-head),head,arm],k)
  }
 }
 geo.setAttribute('skinIndex',new T.BufferAttribute(idx,4))
 geo.setAttribute('skinWeight',new T.BufferAttribute(w,4))
 // Where the palms are while standing, for whoever has to hold on to something.
 geo.userData.palms=[0,1].map(side=>{
  const l=[];let low=9;for(let i=0;i<p.count;i++){let s=0;for(let k=0;k<4;k++)if(idx[i*4+k]===9+side||idx[i*4+k]===11+side)s+=w[i*4+k];if(s>.9){l.push(i);low=Math.min(low,p.getY(i))}}
  const c=new T.Vector3(),q=l.filter(i=>p.getY(i)>low+.035*H&&p.getY(i)<low+.075*H);for(const i of q)c.add(new T.Vector3().fromBufferAttribute(p,i));return q.length?c.divideScalar(q.length):null
 })
}
function bone(parent,x,y,z){
 const b=new T.Bone();b.position.set(x,y,z);parent.add(b);return b
}
// The body of a child: chest flat, hips narrow. A grown-up made smaller does not look like one.
function childish(geo){
 const g=geo.clone(),p=g.attributes.position,H=geo.boundingBox.max.y,front=[[.56,.066],[.64,.066],[.70,.061],[.76,.050],[.82,.034],[.86,.034]]
 for(let i=0;i<p.count;i++){
  const y=p.getY(i)/H,x=p.getX(i)/H,a=Math.abs(x);let z=p.getZ(i)/H;if(a>.115||y<.40||y>.835)continue
  if(y>.56){const k=Math.max(1,front.findIndex(q=>q[0]>=y)),[y0,z0]=front[k-1],[y1,z1]=front[k],most=(z0+(z1-z0)*(y-y0)/(y1-y0))*(1-.35*(a/.1)**2);if(z>most)z=most+.08*(z-most)}
  const hip=ramp(y,.40,.50)*(1-ramp(y,.56,.66));if(z<-.062)z+=(-.062-z)*.75*hip
  p.setX(i,x*(1-.10*hip)*H);p.setZ(i,z*H)
 }
 // The light must fall on the new shape: normals afresh, the same on both sides of a seam.
 const made=g.clone();made.deleteAttribute('normal');made.computeVertexNormals();const n=made.attributes.normal,sum=new Map(),key=i=>p.getX(i).toFixed(4)+'/'+p.getY(i).toFixed(4)+'/'+p.getZ(i).toFixed(4),N=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++){const k=key(i),v=sum.get(k)||new T.Vector3();sum.set(k,v.add(aim.fromBufferAttribute(n,i)))}
 for(let i=0;i<p.count;i++){const y=p.getY(i)/H,k=ramp(y,.40,.44)*(1-ramp(y,.80,.84))*(Math.abs(p.getX(i)/H)<.115?1:0);aim.fromBufferAttribute(geo.attributes.normal,i).lerp(hand.copy(sum.get(key(i))).normalize(),k).normalize().toArray(N,i*3)}
 g.setAttribute('normal',new T.BufferAttribute(N,3));return g
}
const small=new Map()
export function human(id,variant=0,child=false){
 const {list:all,material}=library.people
 id%=all.length/2
 if(child&&!small.has(id))small.set(id,[childish(all[id*2]),childish(all[id*2+1])])
 const shapes=child?small.get(id):[all[id*2],all[id*2+1]],base=shapes[0],h=base.boundingBox.max.y
 const body=new T.Group(),mesh=new T.SkinnedMesh(base,material)
 body.add(mesh);mesh.receiveShadow=true
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.88,0),1.38)
 const pelvis=bone(mesh,0,h*.483,0),spine=bone(pelvis,0,h*.103,0),neck=bone(spine,0,h*.242,0)
 const bones=[pelvis,spine,neck]
 for(const d of [-1,1]){
  const thigh=bone(pelvis,d*h*.055,0,-.02)
  const shin=bone(thigh,0,-.216*h,.019)
  const foot=bone(shin,0,-.22*h,-.028)
  bones.push(thigh,shin,foot)
 }
 for(const d of [-1,1])bones.push(bone(spine,d*h*.115,h*.181,0))
 if(id===13||id===4)for(let k=0;k<2;k++)bones.push(bone(bones[9+k],(k?1:-1)*h*.033,-h*.16,-.019))
 mesh.bind(new T.Skeleton(bones))
 // The bones go to the graphics card only when they have moved, not once more for each rear-view camera.
 const send=mesh.skeleton.update.bind(mesh.skeleton),at=mesh.matrixWorld.elements,was=new Float64Array(16);let moved=true,held=false
 mesh.skeleton.update=()=>{if(held)return;for(let i=0;i<16;i++)if(at[i]!==was[i]){was[i]=at[i];moved=true}if(moved){moved=false;send()}}
 const scale=.976+.048*(variant%1)
 body.scale.set(scale*(.96+.10*((variant*3.3)%1)),scale,scale)
 const under=shadow(1.15,.87,.018);body.add(under)
 const swing=coats.has(id)?.88:1
 body.userData.neck=neck;body.userData.h=h
 // How far the legs carry in a full cycle: the feet must not slide on the ground.
 body.userData.rate=Math.PI*2/(4*Math.sin(.42*swing)*.485*h*scale)
 // On a phone's screen those further off take a new pose, and a new step, in every third picture.
 let turn=id,rode=false
 body.userData.pose=(now,phase,walk,distance,heading=0,reaction=-1)=>{
  if(lite&&distance>35&&reaction<0&&turn++%3){held=true;return}
  held=false;moved=true
  if(rode){rode=false;for(const b of bones.slice(9)){b.scale.set(1,1,1);b.rotation.set(0,0,0)}}
  mesh.geometry=shapes[distance<17?1:0];under.visible=distance<45
  const breath=Math.sin(now*1.91+variant*12),shift=Math.sin(now*.77+variant*17)
  const stride=Math.cos(phase)*walk
  // Lowest when the legs are apart, highest when one passes the other.
  pelvis.position.y=h*.483+.004*breath-walk*h*(.006+.026*Math.cos(phase)**2)
  pelvis.position.x=.015*shift+.018*Math.sin(phase)*walk
  pelvis.rotation.set(.007,.10*stride,.018*shift+.035*walk*Math.sin(phase))
  spine.rotation.set(.023+walk*(.022+.012*Math.cos(2*phase)),-.21*stride+.08*shift*(1-walk*.6),-.030*shift-.030*walk*Math.sin(phase))
  neck.rotation.set(.03+.055*breath,heading+(.24-.13*walk)*Math.sin((.89-.35*walk)*now+13*variant)+.10*stride,.027*shift)
  // Local time keeps each response independent of the global idle cycle.
  const t=reaction-.32*variant,style=Math.floor(variant*19)%4
  const amount=(1-.85*walk)*ramp(t,0,.42)*(1-ramp(t,1.45+variant*.65,2.58+variant*.5))
  const beat=Math.sin(t*(6+variant*2)),side=variant<.5?-1:1
  if(amount){
   const shrug=style===1
   spine.rotation.x+=amount*(shrug?-.08:.11+.035*beat)
   spine.rotation.y+=amount*side*(style===2?.29:.095)*beat
   neck.rotation.y=neck.rotation.y*(1-amount)+amount*(style===0?.36:.16)*beat
   neck.rotation.x+=amount*(style===3?.14*beat:-.075)
   neck.rotation.z+=side*amount*(shrug?.16:.06)
  }
  for(let k=0;k<2;k++){
   const q=phase+Math.PI*k
   // Standing leg nearly straight, giving a little as it takes the weight; the other one
   // bends early and swings through.
   const up=Math.max(0,-Math.sin(q)),flex=walk*swing*(.07+.95*up**1.5*(1-.32*Math.cos(q))+.13*Math.max(0,Math.sin(q)*Math.cos(q))*2)
   const hip=walk*swing*(-.42*Math.cos(q))-.40*flex
   bones[3+k*3].rotation.x=hip
   bones[4+k*3].rotation.x=flex
   // Toe off behind, toe up in front.
   bones[5+k*3].rotation.x=walk*(.34*Math.max(0,-Math.cos(q))**3*Math.max(0,Math.cos(q-3.6))-.16*Math.max(0,Math.cos(q))**2)+(1-walk)*(-hip-flex)-.9*(hip+flex)*walk*(1-up)
   const arm=bones[9+k]
   arm.rotation.x=-.041+(walk*(.33*Math.cos(q)-.05)+.033*breath)*(id===5?.35:1)
   const sign=k?1:-1
   arm.rotation.z=sign*(.019+.015*breath)
   // Keep pocketed hands and joined clothing in place. Free forearms
   // flex forward about the elbow, carrying the wrist and hand together.
   const elbow=bones[11+k]
   if(elbow){
    const lift=amount*(style===1?.72:sign===side?1:.18)
    arm.rotation.z+=sign*lift*(style===1?.36:.20)
    arm.rotation.x-=lift*(.38+.08*beat)
    elbow.rotation.x=-lift*(1.37+.18*beat)
    elbow.rotation.z=sign*lift*.25*beat
   }

  }
 }
 // On a bicycle: the hips rest on the saddle and the feet follow the pedals.
 // Each hand is led to its own grip of the handlebar, whatever the length of the arm.
 body.userData.ride=(turn,distance,now,{seat,crank,arm,grip})=>{
  held=false;moved=rode=true;mesh.geometry=shapes[distance<17?1:0]
  const a=.216*h,b=.225*h,k=1/scale,hip=[(seat[0]+.075)*k,(seat[1]+.02)*k]
  pelvis.position.set(0,hip[0],hip[1]);pelvis.rotation.set(.16,0,.03*Math.sin(turn));spine.rotation.set(.26,-.03*Math.sin(turn),-.03*Math.sin(turn));neck.rotation.set(-.30,.18*Math.sin(now*.7+variant*9),0)
  for(let i=0;i<2;i++){
   const q=turn+(i?0:Math.PI),py=(crank[0]-Math.cos(q)*arm+.10)*k,pz=(crank[1]-Math.sin(q)*arm-.05)*k,dy=py-hip[0],dz=pz-hip[1],d=Math.min(a+b-.004,Math.hypot(dy,dz))
   const way=Math.atan2(-dz,-dy),up=Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d)))),bend=Math.PI-Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-d*d)/(2*a*b))))
   bones[3+i*3].rotation.x=way-up-.16;bones[4+i*3].rotation.x=bend;bones[5+i*3].rotation.x=-(way-up+bend)+.12
  }
  pelvis.updateMatrix();spine.updateMatrix();toSpine.multiplyMatrices(pelvis.matrix,spine.matrix).invert()
  for(let i=0;i<2;i++){
   const palm=shapes[1].userData.palms[i],b=bones[9+i],e=bones[11+i],way=i?1:-1;if(!palm)continue
   aim.set(way*grip[0]/body.scale.x,grip[1]*k,grip[2]*k).applyMatrix4(toSpine).sub(b.position);const far=aim.length()
   b.scale.set(1,1,1);hand.set(palm.x,palm.y-h*.586,palm.z).sub(b.position)
   if(e){
    // The elbow gives until the hand is as far from the shoulder as the grip.
    hand.sub(e.position);let lo=0,hi=2.5;for(let n=0;n<14;n++){const m=(lo+hi)/2;if(reach.copy(hand).applyAxisAngle(across,-m).add(e.position).length()>far)lo=m;else hi=m}
    e.rotation.set(-lo,0,0);hand.applyAxisAngle(across,-lo).add(e.position)
   }else{const long=Math.sqrt(Math.max(.01,far*far-hand.x*hand.x-hand.z*hand.z))/Math.abs(hand.y);b.scale.y=long;hand.y*=long}
   b.quaternion.setFromUnitVectors(hand.normalize(),aim.normalize())
  }
 }
 return body
}
