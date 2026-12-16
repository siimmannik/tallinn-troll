// Other traffic on both carriageways. Each car follows the one ahead in its lane,
// the signals and the trolley, using the intelligent driver model.
import {main,opp,signals,oppSignals,aspect,guide,LANE,clamp} from './road.js'
export class Traffic{
 constructor(seed=7,count=26,weather={grip:7.8,pace:1}){
  this.weather=weather
  let v=seed
  this.rnd=()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296}
  this.cars=[]
  for(let i=0;i<count;i++){
   const path=i%2?opp:main
   this.cars.push({id:i,path,s:30+(i>>1)*path.length/(count/2)+this.rnd()*40,k:i%4<2?1:0,v:9,want:(12.2+this.rnd()*2.4)*weather.pace,length:4.5,shade:i%6,drift:0})
  }
 }
 pose(c){
  const off=c.path.lane(c.s,0)-LANE*(c.k+c.drift)
  return {at:c.path.at(c.s-c.length/2,off),h:c.path.heading(c.s-c.length/2)}
 }
 step(dt,time,bus){
  const tail=bus.s-12
  for(const c of this.cars){
   const limit=Math.max(0,c.path.laneCount(c.s)-1)
   if(c.k>limit&&c.drift===0){c.k=limit;c.drift=1}
   c.drift*=Math.exp(-dt*1.1);if(Math.abs(c.drift)<.01)c.drift=0
   let gap=Infinity,lead=0
   const see=(s,v)=>{const d=s-c.s;if(d>-1.5&&d<gap){gap=d;lead=v}}
   for(const o of this.cars)if(o!==c&&o.path===c.path&&Math.abs(o.k+o.drift-c.k)<.75&&o.s>c.s)see(o.s-o.length,o.v)
   if(c.path===main){
    const mate=k=>this.cars.some(o=>o!==c&&o.path===main&&o.k===k&&Math.abs(o.s-c.s)<11),clear=c.s<tail-9||c.s-c.length>bus.s+9
    // Leave a lane that only turns right well before the junction.
    if(c.v>3&&c.k===0&&c.drift===0&&main.value(main.skip,c.s+45)>.25&&limit>0&&clear&&!mate(1)){c.k=1;c.drift=-1}
    // Beside the trolley: drop back or draw ahead when it moves over.
    if(!clear&&c.s>tail&&c.s-c.length<bus.s){
     const off=c.path.lane(c.s,0)-LANE*(c.k+c.drift),
      // Where its lane is about to lead it counts too.
      soon=guide(bus.s+45)-guide(bus.s)+bus.off,next=c.path.lane(c.s+45,0)-LANE*(c.k+c.drift),side=Math.min(Math.abs(bus.off-off),Math.abs(bus.tail.off-off),Math.abs(soon-next))
     if(side<2.75){if(c.s<bus.s+2.6)see(c.s+.3,Math.max(0,bus.v-3));else gap=Infinity}
    }
   }
   if(c.path===main&&bus.s>c.s-2&&tail>c.s-c.length){
    const off=c.path.lane(c.s,0)-LANE*c.k
    if(Math.min(Math.abs(bus.off-off),Math.abs(bus.tail.off-off))<2.3){
     see(tail,bus.v)
     // Pull out around a trolley standing at a stop when the next lane is free.
     if(bus.v<2&&tail-c.s<34&&tail-c.s>6&&c.k<limit&&!this.cars.some(o=>o!==c&&o.path===main&&o.k===c.k+1&&Math.abs(o.s-c.s)<14)){c.k++;c.drift=-1}
    }
   }
   for(const l of c.path===main?signals:oppSignals){
    const d=l.s-c.s
    if(d>-.5&&d<90&&aspect(l,time)!=='green'&&(aspect(l,time)!=='amber'||d>c.v*c.v/(5*Math.min(1,this.weather.grip/5))))see(l.s,0)
   }
   const f=this.weather,g=Math.max(.3,gap-2),star=2+Math.max(0,c.v*1.3/f.pace+c.v*(c.v-lead)/(5*Math.min(1,f.grip/5)))
   const a=1.6*(1-(c.v/c.want)**4-(gap<Infinity?(star/g)**2:0))
   c.v=Math.max(0,c.v+clamp(a,-Math.min(7,f.grip*.92),Math.min(1.6,f.grip*.5))*dt);c.s+=c.v*dt
   if(c.s>c.path.length-3){
    if(this.cars.every(o=>o===c||o.path!==c.path||o.s>14)&&(c.path!==main||bus.s>70)){c.s=1;c.v=9;c.k=this.rnd()<.4?0:1;c.drift=0}
    else{c.s=c.path.length-3;c.v=0}
   }
  }
 }
 // The car touching the trolley, if any.
 hit(bus){
  for(const c of this.cars){
   if(c.path!==main||Math.abs(c.s-bus.s+4)>14)continue
   const {at,h}=this.pose(c),cos=Math.cos(bus.h),sin=Math.sin(bus.h)
   const [mx,my]=bus.point(6),dx=at[0]-mx,dy=at[1]-my
   const along=dx*cos+dy*sin,side=dx*sin-dy*cos,t=Math.abs(Math.sin(h-bus.h)),u=Math.abs(Math.cos(h-bus.h))
   if(Math.abs(along)<6+2.15*u+.85*t&&Math.abs(side)<1.275+.85*u+2.15*t-.05)return {car:c,along,side}
  }
 }
}
