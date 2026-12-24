// The tram that the player drives. It has no wheel to turn: the rails take it round every bend, over
// the points and through the loops. What there is to do is to pull and to brake with steel wheels on
// steel rails, which hold far less than tyres. Grip, sand and the magnetic brake follow the earlier
// game about tram 3 (public/credits.txt).
import {main,kit,street,level,clamp,edgeAt} from './road.js'
import {height} from './relief.js'
import {contactors,amperes} from './tatramootor.js'
export const joints=kit.joints||[0,1]
const old=kit.motor==='tatra'
const LENGTH=joints.at(-1),HALF=kit.size.width/2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
// How much of the grip of a dry rail is left, by what tyres have in the same weather (conditions.js).
const hold=grip=>grip>7?1:grip>4.5?.87:grip>3?.70:.62
// m/s² on a dry rail: what the driven wheels can pull and all of them can brake with, and what the magnets add.
export const rail={pull:1.5,brake:1.9,magnet:1.4,sand:15,charges:8,off:5.6}
// How the cars, the walkers and the police see it: on the street it runs along or beside.
class Shade{
 constructor(t){this.t=t;this.tram=t}
 get s(){return this.t.at[0]}
 get off(){return this.t.at[1]}
 get tail(){return {s:this.t.end[0],off:this.t.end[1]}}
 get length(){return Math.max(LENGTH-6,Math.min(LENGTH+8,this.s-this.t.end[0]))}
 get v(){return this.t.v}
 get way(){return 1}
 get pace(){return this.t.v}
 get x(){return this.t.x}
 get y(){return this.t.y}
 get h(){return this.t.h}
 get hold(){return this.t.hold}
 get boxes(){return this.t.boxes}
 point(...a){return this.t.point(...a)}
 // Beside the carriageway cars mind it only where it goes across.
 get free(){return this.t.apart}
}
export class Tram{
 constructor(s=100){
  Object.assign(this,{assist:true,grip:7.8,spin:0,slide:0,slipping:0,calm:0,charge:100,heat:0,poles:'none',lift:1,box:null,free:null,length:LENGTH,sandUntil:-1,sands:rail.charges,time:0,magnet:0,odo:0,reach:0,curb:false,gap:.1,tailGap:.1,way:1,steer:0,aim:0,off:0})
  this.shade=new Shade(this);this.place(s)
 }
 place(s){Object.assign(this,{s,v:0,a:0,lateral:0,spin:0,slide:0,slipping:0,magnet:0});this.locate()}
 // A tram of two halves on one bogie each (`pivots`): the halves lie along the rails under their bogies and
 // meet at the joint, so that in a bend the nose, the tail and the joint swing out over the rails.
 stand(){
  const [p,q]=kit.pivots.map(d=>{const a=main.at(this.s-d+.95),b=main.at(this.s-d-.95);return {at:main.at(this.s-d),turn:Math.atan2(a[1]-b[1],a[0]-b[0])}}),far=(kit.pivots[1]-kit.pivots[0])/2
  const x=(p.at[0]-Math.cos(p.turn)*far+q.at[0]+Math.cos(q.turn)*far)/2,y=(p.at[1]-Math.sin(p.turn)*far+q.at[1]+Math.sin(q.turn)*far)/2
  p.h=Math.atan2(p.at[1]-y,p.at[0]-x);q.h=Math.atan2(y-q.at[1],x-q.at[0]);return [p,q]
 }
 // A point of the body, measured back from the nose and right of the middle.
 point(back,right=0){
  if(kit.pivots){const k=back>joints[1]?1:0,f=this.frames[k],d=kit.pivots[k]-back,c=Math.cos(f.h),s=Math.sin(f.h);return [f.at[0]+c*d+s*right,f.at[1]+s*d-c*right]}
  let i=0;while(i<joints.length-2&&back>joints[i+1])i++
  const a=main.at(this.s-joints[i]),b=main.at(this.s-joints[i+1]),l=joints[i+1]-joints[i],k=(back-joints[i])/l,c=(a[0]-b[0])/l,s=(a[1]-b[1])/l
  return [a[0]+(b[0]-a[0])*k+s*right,a[1]+(b[1]-a[1])*k-c*right]
 }
 locate(){
  if(kit.pivots){this.frames=this.stand();this.boxes=this.frames.map((f,i)=>({at:this.point((joints[i]+joints[i+1])/2+i*1e-6),h:f.h,half:(joints[i+1]-joints[i])/2}))}else this.boxes=joints.slice(1).map((e,i)=>{const a=main.at(this.s-joints[i]),b=main.at(this.s-e);return {at:[(a[0]+b[0])/2,(a[1]+b[1])/2],h:Math.atan2(a[1]-b[1],a[0]-b[0]),half:(e-joints[i])/2}})
  this.h=this.boxes[0].h;this.h2=this.hd=this.boxes.at(-1).h;[this.x,this.y]=this.point(kit.size.front+kit.size.base)
  this.at=level(this.s);this.end=level(this.s-LENGTH);this.poleAt=this.s-kit.mount;this.tail={s:this.s-LENGTH,off:0}
  this.apart=[0,-15,15,32,48].every(d=>{const [s,o]=level(this.s+d);return Math.abs(o)>street.halfAt(clamp(s,0,street.length))+.55})?{rails:true}:null
 }
 get bend(){return wrap(this.h-this.boxes[1].h)}
 get pace(){return this.v}
 get underWire(){return true}
 get jammed(){return false}
 get sanded(){return this.time<this.sandUntil}
 get hold2(){return Math.min(1,hold(this.grip)+(this.sanded?.3:0))}
 // How far from the rail the people at the next stop stand.
 get kerb(){return edgeAt(this.s)}
 // The most of the handle that the wheels stand without spinning.
 get lightly(){const f=this.hold2;return Math.min(1,(rail.pull*f*(f<.8?.62:.9)*.94/kit.launch)**(1/1.3))}
 strays(){return false}
 toggleWay(){return 'rail'}
 togglePoles(){return 'none'}
 // Sand under the wheels, a few times over a run. Says why not, or nothing.
 sand(){if(this.sanded)return 'on';if(!this.sands)return 'empty';this.sands--;this.sandUntil=this.time+rail.sand}
 // input: gas and brake 0–1, emergency
 step(dt,input){
  const events=[];this.time+=dt
  // An emergency stop drops sand by itself.
  if(input.emergency&&this.v>2&&!this.sanded&&this.sands){this.sand();events.push('sand')}
  // One handle: braking switches the traction off. The motors give their full pull up to 40 km/h.
  const gas=input.brake>.02||input.emergency?0:input.gas,f=this.hold2
  let pull=old?contactors(this,gas,dt):Math.max(.1,kit.launch-Math.max(0,this.v-11.2)*.055)*gas**1.3,least=rail.brake*f,stop=input.emergency?least*.97:kit.brakes*input.brake**1.2
  // Too much pull and the wheels spin, too much brake and they slide; either way they then do less.
  const most=rail.pull*f*(f<.8?.62:.9);this.spin=Math.max(0,pull-most);if(this.spin)pull=most*.7
  this.slide=this.v>.6?Math.max(0,stop-least):0;if(this.slide)stop=least*.86
  // The magnets press on the rail itself and mind the weather less.
  this.magnet+=((input.emergency&&this.v>.4?1:0)-this.magnet)*Math.min(1,dt*7);stop+=rail.magnet*(.55+.45*f)*this.magnet
  const drag=this.v>.02?.03+.00009*this.v*this.v:0,[u,w]=this.point(1),[p,q]=this.point(LENGTH-1);this.grade=(height(u,w)-height(p,q))/(LENGTH-2)
  let a=pull-stop-drag-9.81*this.grade
  if(this.v<.02&&(a>0&&!gas||a<0&&!gas)){a=0;this.v=0}
  if(this.v<=0&&a<0){a=0;this.v=0}
  this.a+=(a-this.a)*(1-Math.exp(-dt*(input.emergency||old?9:5)))
  if(this.v+this.a*dt<=0&&a<=0){this.v=0;this.a=Math.max(0,this.a)}else this.v=Math.min(18.2,Math.max(0,this.v+this.a*dt))
  const moved=this.v*dt;this.s=Math.min(main.length-1,this.s+moved);this.odo+=moved
  this.amps=(this.amps||0)+((old?amperes(this,pull,stop):(pull*42e3*this.v/.86-Math.min(1.1,stop)*20e3*this.v)/600)-(this.amps||0))*Math.min(1,dt*6)
  const loss=(this.spin>.05?.35+this.spin:0)+(this.slide>.05?.35+this.slide:0);this.slipping+=(Math.min(1.5,loss)-this.slipping)*Math.min(1,dt*7)
  this.calm-=dt;if(loss&&this.calm<0&&(this.v>1||this.spin)){this.calm=5;events.push('skid')}
  this.lateral=-main.curvature(this.s-3)*this.v*this.v
  // Far too fast in a bend the flanges climb over the rail.
  if(Math.abs(this.lateral)>rail.off&&this.v*3.6>main.limitAt(this.s)+6)events.push('derail')
  this.locate();return events
 }
}
