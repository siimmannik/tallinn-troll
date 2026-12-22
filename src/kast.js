// A gas engine with an automatic gearbox that works like a Voith DIWA: a long first range
// without a shift, driven through a converter, then three gears with soft changes; a retarder
// that does most of the braking until about 10 km/h; and a slow roll when the brake is let go.
import {clamp} from './road.js'
export const idling=650
// Engine turns per minute for each km/h in the gears above the first, and the speeds of the
// upshifts with a light foot and a heavy one.
const ratio=[0,60,45,31,22],up=[null,[16,25],[29,41],[43,57]],change=.45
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
  const turns=this.gear===1?Math.max(idling+gas*(780+k*9),k*38):Math.max(idling,k*ratio[this.gear]),to=Math.min(2150,Math.max(turns,this.retard>.1?950:0))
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
