// The trolleybus itself, or the bus: a single-track model driven from the rear axle, with the
// current collectors, the battery and the driver's steering aid. What a bus has instead of
// the first two is in kast.js.
import {main,guide,wireAt,wireOffset,shared,clamp,long,wired,poled,kit,pair,paved,city} from './road.js'
import {Gearbox,HandBox} from './kast.js'
import {locate as street,ahead} from './byways.js'
import {bump} from './solid.js'
import {height} from './relief.js'
export const size=kit.size
// Where on the roof the poles stand, metres back from the nose.
export const mount=kit.mount
// The articulated trolley: where the front part ends, the joint is and the trailer begins,
// all measured back from the nose. The trailer is the rear of the same body, `shift` further back.
// `steer`: how far the wheels of the last axle turn against the bend, as a share of it.
export const hitch=kit.hitch||{cut:9.65,at:10.25,from:10.85,shift:6.65,base:5.10}
// In the train the joint is the coupling behind the first trolley. The bar from there ends at
// the front axle of the second one, which steers with it; `base` is still the straight
// distance from the coupling to the axle that the second trolley trails on.
export const LENGTH=long?size.length+hitch.shift:size.length
// In the train it is the second trolley that has its poles on the wire.
const collect=pair?mount+hitch.shift:mount
// Whether a point of the street is inside the trolley. People there are not drawn, so that
// nobody walks through the saloon when it is driven over the pavement or a crossing.
export function within(b,x,y,room=.3){
 return b.boxes.some(q=>{const c=Math.cos(q.h),s=Math.sin(q.h),dx=x-q.at[0],dy=y-q.at[1];return Math.abs(dx*c+dy*s)<q.half+room&&Math.abs(dx*s-dy*c)<size.width/2+room})
}
const lock=.82,reach=4.4
// On the old trolley the driver walks round to the ropes at the back.
export const poleTime=kit.poleTime
// Strongest pull and service braking, m/s².
export const {launch,brakes}=kit
// Power over weight, W/kg. The 14Tr has a 100 kW motor, which can give more for a while.
const {punch,bite}=kit
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export class Trolley{
 constructor(s=100){
  this.assist=true;this.grip=7.8;this.spin=0;this.slide=0;this.slipping=0;this.calm=0;this.charge=46;this.heat=0;this.poles=poled?'down':'none';this.lift=0;this.box=poled?null:kit.power==='diesel'?new HandBox(kit):new Gearbox(kit)
  this.place(s)
 }
 place(s){
  const h=main.heading(s-size.front-size.base),[x,y]=main.at(s-size.front-size.base,guide(s))
  this.free=null;this.jam=null;this.wish=0;this.length=LENGTH;this.h2=long?main.heading(Math.max(3,s-hitch.at-hitch.base)):h;this.hd=this.h2
  Object.assign(this,{x,y,h,v:0,way:1,a:0,steer:0,lateral:0,aim:0,curb:false,s,off:guide(s),odo:this.odo||0})
  this.box?.reset()
  if(wired){this.poles='up';this.lift=1;this.loose=false;this.charge=100}
  this.locate()
 }
 // A point of the body, measured back from the front bumper and right of the middle.
 point(back,right=0){
  if(pair&&back>hitch.at){const [x,y]=this.point(hitch.at),d=size.front+hitch.shift-back,c=Math.cos(this.h2),s=Math.sin(this.h2);return [x-Math.cos(this.hd)*hitch.bar+c*d+s*right,y-Math.sin(this.hd)*hitch.bar+s*d-c*right]}
  if(long&&back>hitch.at){const [x,y]=this.point(hitch.at),d=hitch.at-back;return [x+Math.cos(this.h2)*d+Math.sin(this.h2)*right,y+Math.sin(this.h2)*d-Math.cos(this.h2)*right]}
  const d=size.base+size.front-back
  return [this.x+Math.cos(this.h)*d+Math.sin(this.h)*right,this.y+Math.sin(this.h)*d-Math.cos(this.h)*right]
 }
 // What the body covers, as boxes along each part.
 get boxes(){
  if(!long)return [{at:this.point(size.length/2),h:this.h,half:size.length/2}]
  return [{at:this.point(hitch.at/2),h:this.h,half:hitch.at/2},{at:this.point((hitch.at+LENGTH)/2),h:this.h2,half:(LENGTH-hitch.at)/2}]
 }
 // How far the joint is bent, left positive.
 get bend(){return wrap(this.h-this.h2)}
 // The angle of the wheels under the tail: they lead it out of the bend, so that it cuts in less.
 get rudder(){return hitch.steer?clamp(this.bend*hitch.steer,-.35,.35):0}
 locate(){
  if(this.free)return this.roam()
  const f=main.project(...this.point(0),this.s),r=main.project(...this.point(LENGTH),this.s-LENGTH)
  this.s=f.s;this.off=f.off;this.tail=r
  this.gap=main.halfAt(f.s)-f.off-size.width/2
  this.tailGap=main.halfAt(r.s)-r.off-size.width/2
  const p=main.project(...this.point(collect),this.s-collect)
  this.poleAt=p.s;this.reach=p.off-wireOffset(p.s)
 }
 // Away from the line: which street this is, and where the line would be.
 roam(){
  const [x,y]=this.point(size.front),q=street(x,y,this.h,this.free.lane);this.free=q||{lane:null,lost:true}
  // Looking for the nearest place on the whole line is slow, so that is done now and then.
  const global=(this.looked=(this.looked||0)+1)%20===1,f=main.project(...this.point(0),global?null:this.s);this.s=f.s;this.off=f.off
  this.tail=main.project(...this.point(LENGTH),this.s);this.gap=this.tailGap=99
  const p=main.project(...this.point(collect),this.s);this.poleAt=p.s;this.reach=p.off-wireOffset(p.s)
 }
 // Whether the trolley has turned off the line, or is back on it.
 wander(events){
  if(wired||!city.at)return
  const lean=wrap(this.h-main.heading(this.s-size.front))
  if(!this.free){
   if(this.way<0||this.v<.2)return
   const half=main.halfAt(this.s),out=this.off>half+.4||this.off<-half-(shared(this.s)?1.6:.4)
   if(!(out&&Math.abs(lean)>.38||Math.abs(lean)>.75))return
   const [x,y]=this.point(size.front),q=street(x,y,this.h);if(!q||!paved(...this.point(0)))return
   this.free=q;this.curb=false;this.looked=0;events.push('away')
  }else{
   const f=this.s,half=main.halfAt(f),r=main.project(...this.point(LENGTH-1),f-LENGTH)
   if(this.way>0&&Math.abs(lean)<.30&&this.off<half-.6&&this.off>-half+.9&&Math.abs(r.off)<main.halfAt(r.s)+.8&&r.s<f&&f>20&&f<main.length-12){this.free=null;this.held=true;this.wish=0;this.locate();this.aim=this.off-guide(this.s);events.push('back')}
  }
 }
 get underWire(){return !!wireAt(this.poleAt)}
 // Forward speed, negative when backing up.
 get pace(){return this.v*this.way}
 // Returns why the direction can't change, or nothing when it has.
 toggleWay(){
  if(this.v>.05)return 'moving'
  this.way=-this.way;const at=this.axle();this.aim=this.way<0?at.off-guide(at.s):this.off-guide(this.s);this.held=false
 }
 // Held fast: it has run into something both ways without getting anywhere in between.
 wedged(dt){const j=this.jam&&Math.hypot(this.jam.x-this.x,this.jam.y-this.y)<3.5?this.jam:this.jam={x:this.x,y:this.y,on:0,back:0};j[this.way>0?'on':'back']+=dt}
 get jammed(){const j=this.jam;return !!j&&this.v<.1&&Math.hypot(j.x-this.x,j.y-this.y)<3.5&&(j.on>.4&&j.back>.4||j.on+j.back>9)}
 // Whether a wheel is off the asphalt.
 strays(){return [size.front,size.front+size.base].some(d=>[-1.1,1.1].some(r=>!paved(...this.point(d,r))))}
 axle(){return main.project(this.x,this.y,this.s-size.front-size.base)}
 get live(){return this.poles==='up'}
 // Returns why the poles can't move, or nothing when they have started to.
 togglePoles(){
  if(!poled)return 'none'
  if(this.poles==='raising'||this.poles==='lowering')return 'busy'
  if(Math.abs(this.v)>.3)return 'moving'
  if(this.poles==='down'){
   if(!this.underWire)return 'nowire'
   if(Math.abs(this.reach)>2)return 'far'
   this.poles='raising'
  }else this.poles='lowering'
 }
 // input: gas and brake 0–1, turn −1 (left) to 1 (right), pull 0–1 for the kerb
 step(dt,input){
  const events=[]
  // Traction. Constant power above about 20 km/h, and regeneration on the brake.
  const box=this.box,gas=box?box.foot(dt,input):this.live||this.charge>0&&!wired?input.gas:0
  // An electric drive gives all its pull from a standstill: a floored pedal throws
  // people backwards. The pedals are progressive, so the first half is gentle.
  let pull=box?box.pull(dt,this,input):Math.min(launch*gas**1.5,punch/Math.max(3,this.v)*gas)*(this.live||this.charge>5?1:.45)
  // Backing up is gentle and no faster than a brisk walk.
  if(this.way<0)pull=this.v>2.1||!this.free&&this.s<32?0:pull*.4
  let stop=box?box.stop(dt,this,input):input.emergency?6:brakes*input.brake**1.4
  // Only the rear axle pulls, so it spins first. Spinning or sliding wheels do less
  // than wheels kept just inside their grip.
  const drive=this.grip*bite,hold=this.grip*.92
  this.spin=Math.max(0,pull-drive);if(this.spin)pull=drive*.72
  this.slide=this.v>.6?Math.max(0,stop-hold):0;if(this.slide)stop=hold*.8
  const drag=this.v>.02?.055+.00042*this.v*this.v+(gas||input.brake?0:.13):0
  // Uphill the trolley is pulled back and downhill it runs on by itself. Standing still it is
  // held by its own brake until the driver asks for power; a bus, while the brake is on.
  const [fx,fy]=this.point(size.front);this.grade=(height(fx,fy)-height(this.x,this.y))/size.base
  let a=pull-stop-drag-9.81*this.grade*this.way
  if(this.v<.02&&a>0&&(box?box.still(input):!gas))a=0
  if(this.v<=0&&a<0){a=0;this.v=0}
  this.a+=(a-this.a)*(1-Math.exp(-dt*(input.emergency?16:9)))
  if(this.v+this.a*dt<=0&&a<=0){this.v=0;this.a=Math.max(0,this.a)}
  else this.v=Math.max(0,this.v+this.a*dt)
  if(this.v>18.2)this.v=18.2
  if(this.way<0&&!this.free&&this.s<30)this.v=0
  const moved=this.v*dt*this.way;this.odo+=moved
  // Percent of the battery. A full one lasts some 25 km, as on the real vehicle.
  if(!box){const used=(pull*(long?21e3:15e3)*this.v/.86*dt/3.6e6+(3.2+this.heat)*dt/3600)-(Math.min(1.1,stop)*15e3*this.v*.55*dt/3.6e6)
  // What the motor draws, or gives back, in amperes at 600 V.
  this.amps=(this.amps||0)+((pull*13e3*this.v/.86-Math.min(1.1,stop)*(wired?5e3:8e3)*this.v)/600-(this.amps||0))*Math.min(1,dt*6)
  if(wired)this.charge=this.live?100:0
  else if(this.live)this.charge=Math.min(100,this.charge+dt*.11)
  else this.charge=clamp(this.charge-used*2.1,0,100)}
  // Steering.
  const limit=Math.min(lock,Math.atan(4.6*size.base/Math.max(1,this.v*this.v)))
  // A driver's hands are unhurried: the faster it goes, the less and the slower they turn
  // the wheel, so that the push sideways builds up gently.
  const calm=k=>Math.min(lock,Math.atan(k*size.base/Math.max(1,this.v*this.v))),hands=k=>clamp(k*size.base/Math.max(1,this.v*this.v),.03,.7)
  // Held over at a crossing, at low speed, the wheel goes further: that is how one turns off.
  const keen=Math.abs(input.turn)>.55&&this.way>0&&this.v<7.5&&!wired&&!this.free&&[0,6,12].some(d=>main.cross[clamp(Math.round(this.s+d),0,main.length)]||main.cross[clamp(Math.round(this.s-d),0,main.length)])
  this.wish=clamp((this.wish||0)+(keen?dt:-dt*2),0,1.3);const sharp=clamp((this.wish-.45)/.7,0,1)
  let want
  if(this.free){
   if(Math.abs(input.turn)>.02||!this.assist||this.way<0){want=input.turn*(this.assist&&this.way>0?Math.min(calm(3.4),.80):Math.min(limit,lock));this.aim=null}
   else{
    // Let go, it comes round to the way the street runs and stays to the right on it.
    const q=this.free;want=0
    if(q.lane){
     const l=q.lane,to=ahead(l,q.s,2+this.v*.55),way=to.lane.heading(to.s),lean=wrap(way-this.h)
     if(Math.abs(lean)<1.25){const room=Math.max(.2,l.wide/2-1.45);this.aim=clamp(this.aim??q.off,-room,room);this.aim+=clamp((q.wrong?-1:1)*l.keep-this.aim,-dt*.5,dt*.5);want=-lean+Math.atan(1.1*(this.aim-q.off)/(2.2+this.v))}
    }
   }
  }else if(this.way<0){
   // Going backwards the rear axle leads. The aid keeps it at the same distance from
   // the lane; turning the wheel right takes the tail to the right.
   if(long&&!pair){
    // The trailer leads now. It is pushed at an angle that takes its axle back to the lane.
    const at=this.point(hitch.at+hitch.base),r=main.project(...at,this.s-hitch.at-hitch.base),lean=wrap(this.h2-main.heading(r.s)),here=guide(r.s),free=!this.assist||Math.abs(input.turn)>.02
    if(free)this.aim=r.off-here
    const to=clamp(free?-input.turn*.30:lean*1.1+.14*(r.off-here-this.aim),-.42,.42),bend=this.bend,k=1+(hitch.at-size.front-size.base)*Math.cos(bend)/hitch.base
    // Turn rate of the front part, per metre backed, that brings the joint to that angle.
    const rate=(-.55*(bend-to)-(Math.sin(bend)+(hitch.steer?Math.cos(bend)*Math.tan(this.rudder):0))/hitch.base)/k
    want=Math.atan(rate*size.base)
   }else{
   const r=this.axle(),lean=wrap(this.h-main.heading(r.s)),here=guide(r.s)
   if(!this.assist||Math.abs(input.turn)>.02){want=input.turn*Math.min(limit,this.assist?.5:lock);this.aim=r.off-here}
   else want=Math.atan(-size.base*.35*(lean+.15*(r.off-here-this.aim)))
   }
  }else if(this.assist){
   // `aim` is the sideways distance from the lane the trolley should be in, so
   // the aid follows the lane by itself where the street widens or narrows.
   const here=guide(this.s),lo=Math.min(0,-main.halfAt(this.s)+1.9-here),hi=Math.max(0,main.halfAt(this.s)-size.width/2-.10-here)
   // Turning the wheel steers the trolley directly. Let go, and the aid straightens
   // it out along the street wherever it is, without looking for a lane.
   const off=this.off-here,drift=this.v*Math.sin(wrap(main.heading(this.s)-this.h))
   if(Math.abs(input.turn)>.02){this.aim=clamp(off+drift*.45,lo,hi);this.held=true}
   else if(this.held){this.aim=clamp(off+drift*.45,lo,hi);this.held=false}
   else{if(!this.hold&&Math.abs(this.aim)<.9)this.aim*=Math.exp(-dt*.16*Math.min(1,this.v/5));this.aim=clamp(this.aim,lo,hi)}
   // The front axle is led along the lane; the rear one cuts the corner behind it.
   const f=main.project(...this.point(size.front),this.s-size.front),e=guide(f.s)+this.aim-f.off,look=f.s+this.v*.22
   const way=main.heading(look)-Math.atan((guide(look+1.5)-guide(look-1.5))/3)
   want=-wrap(way-this.h)+Math.atan(1.25*e/(1.6+this.v))
   if(Math.abs(input.turn)>.02)want=want*(1-Math.abs(input.turn)*(.7+.3*sharp))+input.turn*Math.min(calm(3.2),.34+.44*sharp)
  }else{want=input.turn*calm(2.7);this.aim=this.off-guide(this.s)}
  want=clamp(want,-limit,limit)
  const rate=(this.free||sharp?Math.max(.3,hands(Math.abs(input.turn)>.02?5:4)):!this.assist?hands(input.turn?2.2:3.2):Math.abs(input.turn)>.02?Math.max(.25,hands(5)):1.5)*dt
  this.steer+=clamp(want-this.steer,-rate,rate)
  let turn=-this.v*this.way*Math.tan(this.steer)/size.base
  // Grip left over from braking or pulling is what can turn the trolley.
  const side=Math.sqrt(Math.max(.1,(this.grip*.92)**2-Math.min(this.grip*.9,Math.abs(this.a))**2))*(this.slide?.45:1),asked=Math.abs(turn*this.v),over2=Math.max(0,asked-side)
  if(over2)turn*=side/asked
  const loss=over2+(this.slide>.15?this.slide*.6:0)+(this.spin>.1?this.spin*.5:0)
  this.slipping+=(Math.min(1.5,loss)-this.slipping)*Math.min(1,dt*7)
  // The tail steps out a little while the wheels have lost the road.
  if(this.v>2)this.h=wrap(this.h+Math.sin(this.odo*.35)*this.slipping*.045*dt*Math.min(1,this.v/6))
  this.calm-=dt;if(loss>.35&&this.calm<0&&(this.v>1||this.spin)){this.calm=4;events.push('skid')}
  this.lateral=-turn*this.v
  if(pair){
   // The bar swings behind the first trolley; the second follows the end of the bar with its own front axle.
   const out=hitch.at-size.front-size.base,b1=wrap(this.h-this.hd),side=moved*Math.sin(b1)-out*turn*dt*Math.cos(b1),on=moved*Math.cos(b1)+out*turn*dt*Math.sin(b1)
   this.hd=wrap(this.hd+side/hitch.bar);this.h2=wrap(this.h2+on*Math.sin(wrap(this.hd-this.h2))/size.base)
   let over=wrap(this.h+turn*dt-this.hd);if(Math.abs(over)>1)this.hd=wrap(this.h+turn*dt-Math.sign(over));over=wrap(this.hd-this.h2);if(Math.abs(over)>1)this.h2=wrap(this.hd-Math.sign(over))
   // Pushed backwards a train on two joints folds up at once. Nobody could back one far: here
   // it is held straight behind the first trolley, as if somebody steered the second.
   if(this.way<0&&moved){const k=Math.min(1,dt*3);this.hd=wrap(this.hd+wrap(this.h-this.hd)*k);this.h2=wrap(this.h2+wrap(this.hd-this.h2)*k)}
  }else if(long){
   // The trailer follows the joint, which sits behind the rear axle of the front part.
   const bend=this.bend,out=hitch.at-size.front-size.base;this.h2=wrap(this.h2+(moved*Math.sin(bend)-out*turn*dt*Math.cos(bend)+(hitch.steer?(moved*Math.cos(bend)+out*turn*dt*Math.sin(bend))*Math.tan(this.rudder):0))/hitch.base)
   const most=.95,over=wrap(this.h+turn*dt-this.h2);if(Math.abs(over)>most)this.h2=wrap(this.h+turn*dt-Math.sign(over)*most)
  }
  const was=[this.x,this.y,this.h,this.h2]
  this.x+=Math.cos(this.h)*moved;this.y+=Math.sin(this.h)*moved;this.h=wrap(this.h+turn*dt)
  // Houses and trees beside the road are solid.
  if(moved){
   const off=this.strays(),hit=bump(this.boxes,size.width/2,off);if(hit){
    // Scraping along, it may still go straight on where it can't turn.
    const hard=this.v>.6;[,,this.h,this.h2]=was
    if(bump(this.boxes,size.width/2,off)){[this.x,this.y]=was;this.v=0;this.a=Math.min(0,this.a);this.wedged(dt)}else this.v*=1-Math.min(1,dt*3)
    if(hard&&!(this.hurt>0)){events.push(hit);this.hurt=1.5}
   }
   this.hurt=Math.max(0,(this.hurt||0)-dt)
  }
  this.locate();this.wander(events)
  // Over the kerb, outside junctions where there is none.
  const open=main.cross[clamp(Math.round(this.s-3),0,main.length)]
  const over=this.free?this.strays():!open&&(this.gap<-.06-main.value(main.extra,this.s)||this.off-size.width/2<-main.halfAt(this.s)-(shared(this.s)?1.6:.06))
  const back=!this.free&&this.way<0&&!main.cross[clamp(Math.round(this.s-LENGTH+2),0,main.length)]&&this.tailGap<-.06-main.value(main.extra,Math.max(0,this.s-LENGTH))
  if((over||back)&&!this.curb&&this.v>.5){events.push('curb');this.v*=this.free?.93:.82}
  this.curb=over||back
  // Current collectors.
  if(this.poles==='raising'){this.lift=Math.min(1,this.lift+dt/poleTime);if(this.lift===1){this.poles='up';this.loose=false;events.push('live')}}
  if(this.poles==='lowering'){this.lift=Math.max(0,this.lift-dt/poleTime);if(!this.lift){this.poles='down';this.loose=false;events.push('stowed')}}
  if(this.poles==='raising'&&this.v>.6||this.live&&(Math.abs(this.reach)>reach||!this.underWire)){this.poles='off';this.lift=1;this.loose=true;events.push('dewired')}
  return events
 }
}
