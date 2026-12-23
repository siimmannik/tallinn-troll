// The voice of the tram: a recorded ride on rails, motors that sing with the speed, flanges that squeal
// in the bends, wheels that slip and sand that crunches under them. From the earlier game about tram 3
// (public/credits.txt), with the same interface as the engines in bussiheli.js.
import {main} from './road.js'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export class TramRide{
 constructor(ac,to,sound){
  Object.assign(this,{ac,to,sound,clips:{}})
  const fetched=n=>fetch('sfx/'+n+'.mp3').then(r=>r.arrayBuffer()).then(r=>ac.decodeAudioData(r))
  for(const n of ['trammikell','trammiuks'])fetched(n).then(b=>{sound.clips[n]=b}).catch(()=>{})
  fetched('trammisoit').then(b=>{const o=ac.createBufferSource(),g=ac.createGain();o.buffer=b;o.loop=true;g.gain.value=0;o.connect(g);g.connect(to);o.start();this.ride={o,g}}).catch(()=>{})
  const tuned=(type,hz,q)=>{const v=sound.voice(type,hz);v.f.type='bandpass';v.f.frequency.value=hz;v.f.Q.value=q;return v}
  this.squeal=[2380,3170,4760].map(hz=>({...tuned('sawtooth',hz,22),hz}))
  this.slip=tuned('noise',3400,2.2);this.whistle=tuned('sawtooth',1500,14);this.grit=tuned('noise',1300,1.1)
  this.rail=sound.voice('noise',290);this.motor=sound.voice('triangle',90);this.gear=sound.voice('sine',170)
 }
 horn(){const s=this.sound;s.clip('trammikell',.95);s.clip('trammikell',.8,.23,0,1.01)}
 play(e){
  const s=this.sound
  if(e==='open'){s.clip('trammiuks',.55,0,0,1.06);s.tone('noise',1350,.94,.11,.26,.26);s.tone('triangle',127,.24,.16,1.04);return true}
  if(e==='close'){s.clip('trammiuks',.55);s.tone('noise',1350,.94,.11,.5,.26);s.tone('triangle',127,.24,.18,1.5);return true}
  if(e==='sand'){s.tone('noise',1100,.9,.16,0,.12);return true}
  // The wheels are heard for as long as they slip: no single screech for it.
  if(e==='skid')return true
  return false
 }
 drive(b,on,outside){
  const t=this.ac.currentTime,k=clamp(b.v/17,0,1),near=outside?.8:1,set=(p,v,q=.075)=>p.setTargetAtTime(on?v:0,t,q),tone=(p,v)=>p.setTargetAtTime(v,t,.05),T=b.time
  if(this.ride){set(this.ride.g.gain,Math.min(1,k*1.6)*.62*near);tone(this.ride.o.playbackRate,.82+.3*k)}
  // The tighter the bend the louder; it takes some speed, and rain keeps the flanges quieter.
  const sing=clamp((Math.abs(main.curvature(b.s-3))-.014)/.026,0,1)*clamp((b.v-.8)/2.5,0,1)*(b.grip>7?1:.45)
  this.squeal.forEach((v,i)=>{const hz=v.hz*(1+.014*Math.sin(T*4.7+i*2)+.007*Math.sin(T*12.3+i));tone(v.o.frequency,hz);tone(v.f.frequency,hz);set(v.g.gain,sing*[.060,.042,.024][i]*(.7+.3*Math.sin(T*21+i*1.7))*near,.05)})
  const loose=clamp(b.slipping,0,1),hz=1250+900*loose+60*Math.sin(T*17);set(this.slip.g.gain,loose*.2*(.75+.25*Math.sin(T*29)),.06);tone(this.whistle.o.frequency,hz);tone(this.whistle.f.frequency,hz);set(this.whistle.g.gain,loose*.05)
  const grain=Math.abs(Math.sin(T*(31+b.v*9))*Math.sin(T*(47.3+b.v*13)));set(this.grit.g.gain,(b.sanded?clamp(b.v/2.5,0,1):0)*.22*(.25+.75*grain*grain),.012)
  set(this.rail.g.gain,(this.ride?.5:1)*(.012+.34*k)*near);tone(this.rail.f.frequency,172+560*k)
  const work=clamp(Math.abs(b.amps||0)/700,0,1);tone(this.motor.o.frequency,58+132*k);set(this.motor.g.gain,(.012+.07*k)*near)
  tone(this.gear.o.frequency,120+940*k);set(this.gear.g.gain,(.006+.028*work)*Math.min(1,b.v/1.2)*near)
  // Every bogie knocks at a rail joint, one after the other.
  if(on&&b.v>1&&b.s-(this.last??-99)>23||b.s<this.last){this.last=b.s;for(const d of [0,1.9/Math.max(2,b.v)]){this.sound.tone('noise',175,.145,.16*k,d,.004);this.sound.tone('triangle',72,.16,.08*k,d,.004)}}
 }
}
