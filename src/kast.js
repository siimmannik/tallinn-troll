// A gas engine with an automatic gearbox that works like a Voith DIWA: a long first range
// without a shift, driven through a converter, then three gears with soft changes; a retarder
// that does most of the braking until about 10 km/h; and a slow roll when the brake is let go.
import {clamp} from './road.js'
export const idling=700
// Engine turns per minute for each km/h in the gears above the first, and the speeds of the
// upshifts with a light foot and a heavy one.
// These, the idling and the climb in the first range come from a ride in the articulated one:
// 1880 turns at 23 km/h, then 1130, up to 1330 at 30 km/h, then 1150, 1370 at 40 km/h.
const ratio=[0,60,46,34,23],up=[null,[16,25],[29,41],[43,57]],change=.45
export class Gearbox{
 constructor(kit){this.kit=kit;this.reset()}
 reset(){Object.assign(this,{gear:1,rpm:idling,pedal:0,wait:0,load:0,shift:0,rest:0,retard:0,friction:0,asked:0,roll:0,held:true})}
 get shifting(){return this.shift>0}
 // How far the engine really follows the foot: nothing for a moment, then all within a third of a second.
 foot(dt,input){
  this.wait=input.gas>.01?Math.min(1,this.wait+dt):Math.max(0,this.wait-dt*4)
  const want=this.wait>.2||this.pedal>.02?input.gas:0;this.pedal+=(want-this.pedal)*(1-Math.exp(-dt*(want>this.pedal?9:12)));if(!want&&this.pedal<.01)this.pedal=0
  // The stop brake: set with the doors open, at a stop and to begin with. Only the pedal lets it go.
  if(input.hold)this.held=true;else if(input.gas>.05)this.held=false
  return this.pedal
 }
 // Whether a standing bus stays where it is, whatever the slope.
 still(input){return this.held||input.brake>.04||!!input.emergency}
 pull(dt,b,input){
  const gas=this.pedal,k=b.v*3.6,{launch,punch}=this.kit
  this.load+=(gas-this.load)*Math.min(1,dt*1.4);this.rest-=dt;this.shift=Math.max(0,this.shift-dt)
  if(b.way<0||b.v<.3)this.gear=1
  else if(this.rest<=0){
   const g=this.gear,at=n=>up[n][0]+(up[n][1]-up[n][0])*this.load
   if(g<4&&(k>at(g)&&gas>.02||k>up[g][1]+3))this.turn(g+1);else if(g>1&&k<Math.min(at(g-1)-6,up[g-1][0]-3+(gas>.9?10:0)))this.turn(g-1)
  }
  // In the first range the converter slips: the engine runs ahead of the wheels.
  const turns=this.gear===1?Math.max(idling+gas**.6*(480+k*48),k*38):Math.max(idling,k*ratio[this.gear]),to=Math.min(2150,Math.max(turns,this.retard>.1?950:0))
  this.rpm+=(to-this.rpm)*Math.min(1,dt*(this.shift?9:to>this.rpm?5:4))
  // Little power low down, all of it from about 1500 turns.
  let a=Math.min(launch*gas**1.2,punch*clamp(.66+.34*(this.rpm-800)/700,.5,1)/Math.max(2.5,b.v)*gas)
  if(this.shift)a*=1-.55*Math.sin(Math.PI*this.shift/change)
  // Let go of both pedals and it rolls off by itself, about as fast as one walks.
  this.roll=!gas&&!this.still(input)?Math.min(1,this.roll+dt/1.1):0;if(this.roll)a=clamp((1.55-b.v)*1.2,0,.55)*this.roll
  return a
 }
 turn(g){this.gear=g;this.shift=change;this.rest=1.3}
 // The whole of the braking asked for. The retarder takes the first part of it while the
 // wheels turn fast enough; the brakes on the wheels make up the rest.
 stop(dt,b,input){
  const want=this.kit.brakes*input.brake**1.4;this.asked=input.emergency?6:this.asked+(want-this.asked)*(1-Math.exp(-dt*14))
  const share=b.way>0?clamp((b.v*3.6-7)/7,0,1):0;this.retard+=(Math.min(1.4,this.asked)*share-this.retard)*Math.min(1,dt*5);this.friction=Math.max(0,this.asked-this.retard)
  return this.asked
 }
}
// The old diesel with five gears changed by hand and a dry clutch. The driver of the game changes
// them by himself: lets go, moves the lever, lets the clutch in again, a second in all. In
// between nothing pulls. It does not creep, and a flap in the exhaust helps the air brakes.
export const slow=550
// Turns per minute for each km/h. The real ratios were not found: these are chosen so that the
// top gear reaches 70 km/h at the 2100 turns where the engine gives its 141 kW.
const wheel=[0,186,105,64.5,42,30],most=2150
// Rába-MAN D2156: 696 Nm at 1300 turns, 141 kW at 2100.
const torque=n=>n>1300?696-55*((n-1300)/800)**2:696-210*((1300-n)/750)**2
export class HandBox extends Gearbox{
 reset(){super.reset();Object.assign(this,{rpm:slow,gear:0,from:0,air:7.4,warm:60,pump:false})}
 // `break` is the whole of a change; the lever moves in the middle of it.
 get lever(){return this.shift>.55?this.from:this.gear}
 turn(g){if(g===this.gear)return;this.from=this.gear;this.gear=g;this.shift=1;this.rest=1.9}
 // The highest gear in which the engine still pulls well at this speed.
 fit(k,rpm){let g=1;while(g<5&&k*wheel[g+1]>rpm)g++;return g}
 pull(dt,b,input){
  const gas=this.pedal,k=b.v*3.6,{launch,mass}=this.kit;let a=0
  this.load+=(gas-this.load)*Math.min(1,dt*1.4);this.rest-=dt;this.shift=Math.max(0,this.shift-dt)
  // Standing still the driver takes it out of gear and pulls the hand brake.
  if(b.v<.02&&!input.gas){this.gear=this.from=0;this.shift=0;this.held=true}
  const back=b.way<0
  if(gas>.02&&!this.gear){this.from=0;this.gear=back?1:this.fit(k,1000);this.shift=k<2?0:.45;this.rest=1.2}
  else if(this.gear&&!this.shift&&!back){
   const n=k*wheel[this.gear]
   if(gas>.02&&this.rest<=0){
    if(this.gear<5&&n>1450+600*this.load)this.turn(this.gear+1)
    else if(this.gear>1&&n<(this.load>.75?1050:850))this.turn(Math.min(this.gear-1,this.fit(k,1150)))
   }else if(gas<=.02&&n<620&&this.gear>1){this.gear=this.from=0}
  }
  const g=this.gear,n=k*wheel[g],joined=g&&this.shift<.3?1-this.shift/.3:0
  // The clutch slips until the wheels have caught up with the engine.
  const slip=g===1&&n<950+gas*450,turns=!g?slow+gas*900:this.shift>.3?Math.max(slow,n*.9):slip?Math.max(n,slow+gas*(400+k*70)):Math.max(slow,n)
  this.rpm+=(Math.min(most,turns)-this.rpm)*Math.min(1,dt*(this.shift?6:slip?5:14))
  if(g&&gas){
   // Force at the wheels in kN, through a train that keeps 88 % of it. No more than the foot asks for.
   const N=Math.max(slip?1000:slow,n),force=N>most?0:torque(N)*wheel[g]*.000332*Math.min(1,(most-N)/60)
   a=Math.min(launch*gas**1.2,force*gas/mass)*joined
  }
  this.roll=0
  // The compressor fills the tank up to 7.8 bar and then blows off; every braking takes some out.
  if(this.air<6.9)this.pump=true;if(this.air>7.8)this.pump=false
  this.air+=dt*((this.pump?.010+.02*(this.rpm/most):0)-(input.brake>.05?.012:0));this.air=clamp(this.air,5,8)
  this.warm+=(82-this.warm)*dt/260
  return a
 }
 stop(dt,b,input){
  const want=this.kit.brakes*input.brake**1.4;this.asked=input.emergency?6:this.asked+(want-this.asked)*(1-Math.exp(-dt*9))
  // The flap holds the engine back with some 70 kW while a gear is in and it turns fast enough.
  const most=this.gear&&!this.shift&&b.way>0?Math.min(.7,70/this.kit.mass/Math.max(3,b.v))*clamp((this.rpm-900)/300,0,1):0
  this.retard+=(Math.min(most,this.asked)-this.retard)*Math.min(1,dt*6);this.friction=Math.max(0,this.asked-this.retard)
  return this.asked
 }
}
