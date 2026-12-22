// The voice of a gas bus, made here from scratch. The engine is a row of loops, each at its
// own steady turns per minute; two neighbours blend at the pitch that fits the present ones.
// A recording takes the place of a made loop by itself: put the file in public/sfx, looped as
// tools/heli does it, and write its name and the length of the loop in seconds here, e.g.
// [650,'gaas-1',3.4].
export const layers=[[650],[950],[1300],[1700],[2150]]
// The answer of the exhaust, the block and the floor to one firing: [Hz, seconds, strength].
const gasRing=[[47,.060,1],[88,.042,.9],[164,.026,.6],[310,.016,.34],[620,.009,.16],[1250,.005,.07]]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
// Six cylinders that fire in turn, none quite like the next, over a whole number of cycles, so
// that the end runs on into the beginning.
export function revolve(rate,rpm,seconds=3.2,ring=gasRing,rough=[.22,.03,.22]){
 let z=rpm*7+1;const rnd=()=>{z=z*16807%2147483647;return z/2147483647-.5}
 const cycle=120/rpm,cycles=Math.round(seconds/cycle),n=Math.round(cycles*cycle*rate),out=new Float32Array(n),long=Math.round(.16*rate),beat=new Float32Array(long),puff=new Float32Array(long);let soft=0
 for(let i=0;i<long;i++){const t=i/rate,on=Math.min(1,t/.0012),off=Math.min(1,(long-i)/(rate*.02));for(const [hz,s,a] of ring)beat[i]+=a*Math.sin(2*Math.PI*hz*t)*Math.exp(-t/s)*on*off;soft+=(rnd()*2-soft)*.35;puff[i]=soft*Math.exp(-t/.018)*on*off}
 const own=Array.from({length:6},()=>1+rnd()*rough[0]),late=Array.from({length:6},()=>rnd()*rough[1])
 for(let c=0;c<cycles;c++)for(let k=0;k<6;k++){
  const at=Math.round((c+(k+late[k]+rnd()*.012)/6)/cycles*n),a=own[k]*(1+rnd()*.14),b=rough[2]*(1+rnd()*.6)
  for(let i=0;i<long;i++)out[(at+i+n)%n]+=a*beat[i]+b*puff[i]
 }
 let sum=0,mean=0;for(const v of out)mean+=v/n;for(let i=0;i<n;i++){out[i]-=mean;sum+=out[i]**2}const k=.16/Math.sqrt(sum/n);for(let i=0;i<n;i++)out[i]*=k
 return out
}
export class BusEngine{
 constructor(ac,to,noise,rows=layers,...make){
  Object.assign(this,{ac,to,noise,make,rows:[],spool:0,was:null})
  this.tone=ac.createBiquadFilter();this.tone.type='lowpass';this.tone.frequency.value=700;this.tone.connect(to)
  for(const [rpm,file,period] of rows)this.row(rpm,file,period).catch(()=>this.row(rpm)).catch(()=>{})
  this.fan=this.wind(420,.7);this.turbo=this.wind(1900,2.2);this.road=this.wind(150,.6)
  // The retarder howls lower and lower as the bus slows down; the converter sings on the way up.
  this.howl=[1,2.02,3.01].map((k,i)=>({k,...this.sing(i?'triangle':'sawtooth')}));this.hum=this.sing('triangle')
 }
 async row(rpm,file,period){
  const ac=this.ac,o=ac.createBufferSource(),g=ac.createGain();let start=0
  if(file){o.buffer=await ac.decodeAudioData(await (await fetch('sfx/'+file+'.mp3')).arrayBuffer());o.loopStart=start=.15;o.loopEnd=.15+period}
  else{const d=revolve(ac.sampleRate,rpm,3.2,...this.make),b=ac.createBuffer(1,d.length,ac.sampleRate);b.copyToChannel(d,0);o.buffer=b}
  o.loop=true;g.gain.value=0;o.connect(g);g.connect(this.tone);o.start(0,start);this.rows.push({rpm,o,g});this.rows.sort((a,b)=>a.rpm-b.rpm)
 }
 wind(hz,q){const ac=this.ac,o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=this.noise;o.loop=true;f.type='bandpass';f.frequency.value=hz;f.Q.value=q;g.gain.value=0;o.connect(f);f.connect(g);g.connect(this.to);o.start(0,hz%1.7);return {f,g}}
 sing(type){const ac=this.ac,o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type=type;f.type='lowpass';f.frequency.value=900;g.gain.value=0;o.connect(f);f.connect(g);g.connect(this.to);o.start();return {o,f,g}}
 // `where`: 0 at the wheel, far from the engine; 3 in the saloon, close to it.
 drive(b,on,outside,where){
  const t=this.ac.currentTime,set=(p,v,s=.06)=>p.setTargetAtTime(v,t,s),{rpm,pedal,retard,friction,held}=b.box,v=b.v,rev=clamp((rpm-650)/1500,0,1),dt=clamp(t-(this.at??t),0,.2);this.at=t
  const near=outside?1:where===3?.95:.6
  this.spool+=(pedal*(.3+.7*rev)-this.spool)*Math.min(1,dt*1.6)
  // An engine that idles hunts a little.
  const turns=rpm*(1+(1-rev)*(.006*Math.sin(t*2.3)+.004*Math.sin(t*5.9+1)))
  set(this.tone.frequency,(outside?1500:where===3?950:480)*(1+1.1*pedal+.5*rev))
  this.rows.forEach((l,i,all)=>{
   const lo=all[i-1]?.rpm,hi=all[i+1]?.rpm,w=turns<=l.rpm?(lo==null?1:clamp((turns-lo)/(l.rpm-lo),0,1)):(hi==null?1:clamp((hi-turns)/(hi-l.rpm),0,1))
   set(l.o.playbackRate,clamp(turns/l.rpm,.5,1.8),.04);set(l.g.gain,Math.sqrt(w)*near*(.62+.35*rev+.75*pedal))
  })
  set(this.fan.g.gain,near*(.02+.07*rev*rev));set(this.fan.f.frequency,300+rev*500)
  set(this.turbo.g.gain,near*.06*this.spool);set(this.turbo.f.frequency,1300+this.spool*2200)
  set(this.road.g.gain,(outside?.10:.17)*Math.min(1.1,v/13));set(this.road.f.frequency,110+v*9)
  const hz=70+v*31,r=Math.min(1,retard/1.4)*Math.min(1,v/5);this.howl.forEach((h,i)=>{set(h.o.frequency,hz*h.k*(1+.004*Math.sin(t*31)),.03);set(h.f.frequency,500+v*60);set(h.g.gain,[.05,.035,.014][i]*r*(outside?.7:1),.09)})
  set(this.hum.o.frequency,120+v*62);set(this.hum.g.gain,b.box.gear===1?.016*pedal*Math.min(1,v/2):0,.12)
  // Air: the stop brake goes on, the brakes let go, and the dryer blows off now and then.
  if(on&&this.was){
   if(held&&!this.was.held)this.air(.4,3200,1700,.10);else if(this.was.friction>.35&&friction<.12&&v<2.5)this.air(.22,4200,2600,.07)
   if(t>(this.purge??=t+40)){this.purge=t+55+t%23;this.air(.5,2600,1300,.10*near)}
  }
  this.was={held,friction:friction>.35?friction:friction<.12?0:this.was?.friction||0}
 }
 // A puff of air that falls, or rises, from one pitch to another.
 air(len,from,to,gain,delay=0){
  const ac=this.ac,t=ac.currentTime+delay,o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=this.noise;o.loop=true;f.type='bandpass';f.Q.value=.7
  f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+Math.min(.03,len*.15));g.gain.setTargetAtTime(gain*.55,t+len*.15,len*.2);g.gain.setTargetAtTime(.0001,t+len*.75,len*.08)
  o.connect(f);f.connect(g);g.connect(this.to);o.start(t,len%1);o.stop(t+len*1.3)
 }
 // A short note: the beep before the doors close, or a panel that knocks home.
 note(type,from,to,len,gain,delay=0){
  const ac=this.ac,t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.006);g.gain.setValueAtTime(gain,t+len*.6);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(this.to);o.start(t);o.stop(t+len+.02)
 }
 play(e){
  if(e==='open'){this.air(.35,4600,2600,.22,.05);this.air(1.1,1500,900,.05,.2);this.note('sine',96,54,.14,.30,1.45);this.air(.18,2600,1800,.10,1.5);return true}
  if(e==='close'){for(let i=0;i<4;i++)this.note('triangle',1180,1180,.13,.085,i*.24);this.air(.3,3800,2400,.16,.35);this.air(1,1000,1500,.05,.5);this.note('sine',110,52,.17,.38,1.5);this.air(.25,3000,1700,.12,1.55);return true}
  if(e==='kneel'){this.air(1.25,5200,1700,.15,.1);return true}
  if(e==='rise'){this.air(1.6,700,1500,.09,.1);this.air(1.5,2400,3300,.035,.15);return true}
 }
}
// The Ikarus: a big slow diesel without a turbo. Each firing is a hard knock that rings in the
// block, uneven when it idles; the gearbox whines in the lower gears; the doors fold with a hiss
// and a clap. A recording can take the place of any layer here as well.
export const dieselLayers=[[550],[900],[1300],[1700],[2100]]
const dieselRing=[[41,.075,1.1],[73,.050,1],[138,.034,.75],[265,.020,.5],[540,.011,.36],[1050,.007,.27],[1900,.004,.18],[3100,.0025,.09]]
export class DieselEngine extends BusEngine{
 constructor(ac,to,noise){
  super(ac,to,noise,dieselLayers,dieselRing,[.5,.07,.34])
  // The teeth of the gearbox and of the rear axle, and the breath of the flap in the exhaust.
  this.teeth=this.sing('triangle');this.axle=this.sing('triangle');this.flap=this.wind(520,1.1)
 }
 drive(b,on,outside,where){
  const box=b.box,t=this.ac.currentTime,set=(p,v,s=.06)=>p.setTargetAtTime(v,t,s),{rpm,pedal,retard,friction,held}=box,v=b.v,rev=clamp((rpm-550)/1550,0,1)
  const near=outside?1:where===3?.95:.62,pull=box.shift?0:pedal
  const turns=rpm*(1+(1-rev)*(.012*Math.sin(t*2.9)+.008*Math.sin(t*7.3+1)))
  set(this.tone.frequency,(outside?2600:where===3?1300:760)*(1+.9*pull+.4*rev))
  this.rows.forEach((l,i,all)=>{
   const lo=all[i-1]?.rpm,hi=all[i+1]?.rpm,w=turns<=l.rpm?(lo==null?1:clamp((turns-lo)/(l.rpm-lo),0,1)):(hi==null?1:clamp((hi-turns)/(hi-l.rpm),0,1))
   set(l.o.playbackRate,clamp(turns/l.rpm,.5,1.8),.04);set(l.g.gain,Math.sqrt(w)*near*(.66+.35*rev+.75*pull))
  })
  set(this.fan.g.gain,near*(.025+.09*rev*rev));set(this.fan.f.frequency,260+rev*430)
  set(this.road.g.gain,(outside?.10:.19)*Math.min(1.1,v/13));set(this.road.f.frequency,105+v*9)
  // In the top gear the shaft goes straight through and the box falls quiet.
  const g=box.gear,meshed=g&&!box.shift?1:.35
  set(this.teeth.o.frequency,Math.max(60,rpm/60*21),.03);set(this.teeth.f.frequency,1500);set(this.teeth.g.gain,g&&g<5&&v>.4?.030*meshed*(.35+.65*Math.max(pull,retard))*(outside?.6:1):0,.05)
  set(this.axle.o.frequency,60+v*37);set(this.axle.g.gain,.012*Math.min(1,v/7)*(outside?.6:1),.12)
  set(this.flap.g.gain,near*.16*Math.min(1,retard/.35),.05);set(this.flap.f.frequency,300+rev*600)
  if(on&&this.was){
   const w=this.was
   // The clutch bites and the lever goes home; the hand brake, the brakes that let go, the compressor.
   if(box.lever!==w.lever&&(box.shift||g)){this.note('sine',150,70,.07,.16);this.air(.05,2600,1500,.05)}
   if(held&&!w.held)this.air(.55,3600,1500,.15);else if(w.friction>.35&&friction<.12&&v<2.5)this.air(.35,4600,2200,.11)
   if(w.pump&&!box.pump)this.air(.7,3000,1100,.15*near)
  }
  this.was={held,lever:box.lever,pump:box.pump,friction:friction>.35?friction:friction<.12?0:this.was?.friction||0}
 }
 play(e){
  // Panels that fold: they hiss, rattle on the way and clap at the end. A buzzer warns first.
  if(e==='open'){this.air(.45,5200,2400,.24,.05);for(const d of [.3,.5,.74])this.note('triangle',210,120,.05,.10,d);this.note('sine',120,58,.13,.34,1.2);this.air(.22,2400,1500,.13,1.22);return true}
  if(e==='close'){for(const d of [0,.02])this.note('square',148+d*150,146+d*150,.85,.030,d);this.air(.4,4300,2200,.19,.45);for(const d of [.8,1.05])this.note('triangle',190,110,.05,.10,d);this.note('sine',130,52,.16,.42,1.5);this.air(.3,3000,1500,.15,1.55);return true}
 }
}
