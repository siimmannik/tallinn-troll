// The old trolley's poles are not worked from the cab. The driver gets out, walks round to
// the back and takes them off the wire, or puts them on it, by the ropes, one after the other.
import * as T from 'three'
import {size,poleTime} from './trolley.js'
import {ground} from './ride.js'
const path=[[1.5,-.6],[1.3,.2],[1.3,1.3],[1.6,2],[size.length+.2,2],[size.length+1.1,1.2],[size.length+1.35,.15]],far=[0];for(let i=1;i<path.length;i++)far.push(far[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
const out=.37,first=.50,second=.63,ramp=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
// 0–1 through the whole errand, or null.
export const errand=b=>b.poles==='raising'?b.lift:b.poles==='lowering'?1-b.lift:null
// How far up each pole is: the right one is taken first.
export function lifted(b,s){const k=errand(b);if(k===null)return b.lift;const p=s>0?ramp(k,out,first):ramp(k,first,second);return b.poles==='raising'?p:1-p}
// The front door opens for the driver on the way out and back.
export const ajar=b=>{const k=errand(b);return k===null?0:Math.max(ramp(k,.01,.05)*(1-ramp(k,.10,.14)),ramp(k,.87,.91)*(1-ramp(k,.96,1)))}
export function ropes(scene,model,pilot,booms,world,deck){
 const seat=pilot.root.position.clone(),line=new T.CylinderGeometry(.009,.009,1,5),skin=new T.MeshLambertMaterial({color:0x1c1c1a}),up=new T.Vector3(0,1,0),a=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),q=new T.Quaternion(),p=new T.Quaternion(),turn=new T.Quaternion(),side=new T.Vector3(),hand=new T.Vector3()
 const cords=booms.map(()=>{const m=new T.Mesh(line,skin);m.frustumCulled=false;scene.add(m);return m});let bones=null,outside=false
 const find=()=>{bones={};for(const [k,n] of Object.entries({tl:'L_Thigh',tr:'R_Thigh',cl:'L_Calf',cr:'R_Calf',al:'L_UpperArm',ar:'R_UpperArm',fl:'L_Forearm',fr:'R_Forearm',hl:'L_Hand',hr:'R_Hand'}))bones[k]={o:pilot.root.getObjectByName('Bip01_'+n),base:new T.Quaternion(),last:new T.Quaternion()};for(const k in bones)if(bones[k].o){bones[k].base.copy(bones[k].o.quaternion);bones[k].last.copy(bones[k].o.quaternion)}}
 // Swings a limb about the line through the hips, on top of the pose the figure is in.
 const bend=(k,angle)=>{const b=bones[k];if(!b.o)return;if(!b.o.quaternion.equals(b.last))b.base.copy(b.o.quaternion);b.o.parent.getWorldQuaternion(p);turn.setFromAxisAngle(side,angle);b.o.quaternion.copy(p).invert().multiply(turn).multiply(p).multiply(b.base);b.last.copy(b.o.quaternion);b.o.updateMatrixWorld(true)}
 return (g,mode)=>{
  const b=g.bus,k=errand(b),busy=k!==null&&pilot.ready
  if(busy){
   if(!outside){outside=true;bones||find();scene.add(pilot.root)}
   const goal=far.at(-1),w=k<out?k/out:k<second?1:1-(k-second)/(1-second),s=Math.min(goal,w*goal);let i=1;while(i<far.length-1&&far[i]<s)i++
   const f=(s-far[i-1])/(far[i]-far[i-1]),back=path[i-1][0]+(path[i][0]-path[i-1][0])*f,right=path[i-1][1]+(path[i][1]-path[i-1][1])*f,walk=w>0&&w<1?1:0
   world(back,right,deck,a);const low=ground(a.x,-a.z),o=1-ramp(Math.abs(right),1.1,1.7)*1;pilot.root.position.set(a.x,right>1.1||back>size.length?low+(a.y-low)*o*(back>size.length?0:1):a.y,a.z)
   const way=k<out?1:-1,n=walk?i:path.length-1;if(walk){world(path[n][0],path[n][1],0,c);world(path[n-1][0],path[n-1][1],0,d);c.sub(d).multiplyScalar(way)}else{world(0,0,0,c);world(size.length,0,0,d);c.sub(d)}
   const want=Math.atan2(c.x,c.z),e=pilot.root.rotation.y;pilot.root.rotation.y=e+Math.atan2(Math.sin(want-e),Math.cos(want-e))*.2
   pilot.root.visible=true;pilot.pose(g.time,{seis:1},0,0);pilot.root.updateMatrixWorld(true)
   side.set(1,0,0).applyQuaternion(pilot.root.quaternion)
   const step=s*4.1,pull=walk?0:1,t=g.time*5
   for(const [x,y] of [['l',0],['r',Math.PI]]){
    const m=Math.sin(step+y);bend('t'+x,walk*-.42*m);bend('c'+x,walk*(.12+.62*Math.max(0,Math.cos(step+y))))
    bend('a'+x,pull*(-1.75+.35*Math.sin(t+y))+walk*.38*m);bend('f'+x,pull*(-.55-.25*Math.sin(t+y))-walk*.25)
   }
  }else if(outside){outside=false;for(const x in bones)bones[x].o?.quaternion.copy(bones[x].base);model.add(pilot.root);pilot.root.position.copy(seat);pilot.root.rotation.set(0,-Math.PI/2,0)}
  // Each rope runs from the head of its pole to a hook on the back, or to the driver's hands.
  booms.forEach(([o,s],i)=>{
   const m=cords[i];if(!o){m.visible=false;return}
   o.updateWorldMatrix(true,false);a.set(6,0,0).applyMatrix4(o.matrixWorld);world(size.length+.06,s*.42,1.25,c)
   if(busy&&k>out&&k<second&&(s>0?k<first:k>=first)&&bones.hl.o){bones.hl.o.getWorldPosition(c);bones.hr.o.getWorldPosition(hand);c.lerp(hand,.5)}
   d.copy(a).sub(c);const l=d.length();m.visible=mode!==0;m.position.copy(c).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(up,d.divideScalar(l));m.scale.set(1,l,1)
  })
  return busy
 }
}
