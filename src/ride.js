// How high the ground is under each wheel, so that a vehicle driven onto the pavement
// stands on it and not in it.
import {paved,lawn} from './road.js'
import {deck} from './tekk.js'
export const ground=(x,y)=>paved(x,y)?deck(x,y):lawn(x,y)?.11:.145
// `wheels` are [x,z] on the vehicle: x back from its origin, z to the left; `at` gives the
// east and north of such a spot. Returns the tilt of the body and what is left for each wheel.
export function rests(wheels){
 const high=wheels.map(()=>null),mid=wheels.reduce((a,[x])=>a+x,0)/wheels.length,out={y:0,pitch:0,roll:0,rest:wheels.map(()=>0)}
 const mean=(f,g)=>{let a=0,n=0;wheels.forEach((w,i)=>{if(f(w)){a+=g(w,i);n++}});return n?a/n:0}
 return (at,dt)=>{
  wheels.forEach(([x,z],i)=>{const t=ground(...at(x,z));high[i]=high[i]===null?t:high[i]+(t-high[i])*Math.min(1,dt*16)})
  const level=mean(()=>true,(w,i)=>high[i]),back=w=>w[0]>=mid,front=w=>w[0]<mid,left=w=>w[1]>0,right=w=>w[1]<0
  const span=mean(back,w=>w[0])-mean(front,w=>w[0]),wide=mean(left,w=>w[1])-mean(right,w=>w[1])
  out.pitch=span>.5?(mean(back,(w,i)=>high[i])-mean(front,(w,i)=>high[i]))/span:0
  out.roll=-(mean(left,(w,i)=>high[i])-mean(right,(w,i)=>high[i]))/wide
  out.y=level-mid*out.pitch
  wheels.forEach(([x,z],i)=>out.rest[i]=high[i]-out.y-x*out.pitch+z*out.roll)
  return out
 }
}
