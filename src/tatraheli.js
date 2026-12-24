// The voice of the Tatra: the ride on the rails is the one of the other tram (trammiheli.js), all the rest is made
// here: straight-cut gears that howl with the speed, the motor-generator that never rests, contactors under the
// floor, a body in which everything rattles, a struck bell and doors that fold with a clatter.
import {TramRide} from './trammiheli.js'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
// Turns of a motor in a second at 1 m/s: gear 1 : 7.36 on wheels of 0.7 m.
const TURNS=7.36/(Math.PI*.7)
export class TatraRide extends TramRide{
 constructor(ac,to,sound){
  super(ac,to,sound)
  this.whine=['sawtooth','sawtooth','triangle'].map(k=>sound.voice(k,90));this.set=[['triangle',98],['sine',196],['sawtooth',294]].map(([k,hz])=>{const v=sound.voice(k,hz);v.f.frequency.value=520;return v})
  this.fan=sound.voice('noise',640);this.rattle=sound.voice('noise',1750);this.panes=sound.voice('noise',3600);this.boom=sound.voice('noise',88)
 }
 // A foot on the pedal, a clapper on a steel bowl: overtones that belong to no scale.
 ding(at=0,loud=1){
  const s=this.sound;for(const [k,g,l] of [[1,.20,.95],[2.02,.13,.7],[2.76,.15,.6],[5.4,.07,.34],[8.9,.035,.16]])s.tone('sine',742*k,l,g*loud,at,.002)
  s.tone('noise',3800,.03,.18*loud,at,.001)
 }
 horn(){[0,.19,.38].forEach((t,i)=>this.ding(t,1-.12*i))}
 clack(at,g=1){const s=this.sound;s.tone('noise',1900,.06,.30*g,at,.002);s.tone('square',68,.09,.13*g,at,.002)}
 play(e){
  const s=this.sound
  // Four leaves fold and bang against the posts, a motor over the door winds them.
  if(e==='open'){this.clack(0,.7);s.tone('sawtooth',118,.95,.035,.05,.1);s.tone('noise',900,.9,.10,.06,.2);for(const [t,g] of [[.34,.35],[.52,.3],[.86,.8],[.93,.5]])s.tone('noise',1300-t*500,.09,.4*g,t,.003);s.tone('triangle',96,.2,.30,.88,.003);return true}
  if(e==='close'){for(const t of [0,.32])s.tone('square',1040,.2,.035,t,.01);this.clack(.55,.7);s.tone('sawtooth',104,1.0,.035,.6,.1);s.tone('noise',820,.95,.10,.6,.2);for(const [t,g] of [[.95,.35],[1.2,.35],[1.52,.9],[1.6,.5]])s.tone('noise',1100,.1,.4*g,t,.003);s.tone('triangle',84,.24,.36,1.52,.003);return true}
  return super.play(e)
 }
 drive(b,on,outside){
  super.drive(b,on,outside)
  const t=this.ac.currentTime,v=b.v,near=outside?.75:1,work=clamp((b.amps||0)/380,0,1),set=(p,x,q=.07)=>p.setTargetAtTime(on?x:0,t,q),tone=(p,x)=>p.setTargetAtTime(x,t,.05),hz=TURNS*v
  set(this.motor.g.gain,0);set(this.gear.g.gain,0)
  // Eleven teeth on the motor's shaft, the second tone of the same gear, and the armature itself.
  ;[[11,.075,3.5],[22.1,.026,5],[3,.10,1.2]].forEach(([n,g,from],i)=>{const w=this.whine[i];tone(w.o.frequency,24+hz*n);w.f.frequency.value=420+v*95;set(w.g.gain,g*Math.min(1,v/from)*(.32+.68*work)*near)})
  // The set for the low voltage slows down a little when the motors draw.
  const beat=1-.035*work+.004*Math.sin(b.time*2.3);this.set.forEach((w,i)=>{tone(w.o.frequency,[98,196,294][i]*beat);set(w.g.gain,[.030,.016,.0045][i]*near,.3)});set(this.fan.g.gain,.018*near,.3)
  const shake=Math.abs(Math.sin(b.odo*3.7)*Math.sin(b.odo*8.3)),k=clamp(v/13,0,1);this.rattle.g.gain.setTargetAtTime(on?.13*k*(.15+.85*shake)*(outside?.35:1):0,t,.012);this.panes.g.gain.setTargetAtTime(on?.035*k*Math.abs(Math.sin(b.odo*13.1))*(outside?.2:1):0,t,.01);set(this.boom.g.gain,.30*k*k*near)
  if(b.clicks!==this.heard){if(this.heard!=null&&on)this.clack(0,outside?.35:.8);this.heard=b.clicks}
  // Below walking pace the motors no longer hold and the brakes on the shafts bite.
  const slow=v<.9&&v>.05&&b.a<-.3;if(slow&&!this.bit&&on)this.sound.tone('triangle',58,.2,.35*near,0,.004);this.bit=slow
  const mag=b.magnet>.4;if(mag&&!this.mag&&on){this.sound.tone('triangle',66,.3,.8*near,0,.003);this.sound.tone('noise',700,.25,.5*near,0,.003)}this.mag=mag
 }
}
