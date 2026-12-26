import {lite} from './lite.js'
import {speech} from './assets.js'
import {wired,buss,kit,railed} from './road.js'
import {BusEngine,DieselEngine} from './bussiheli.js'
import {TramRide} from './trammiheli.js'
import {TatraRide} from './tatraheli.js'
const nine=kit.motor==='rheostat'
// The ride itself is a recording of a Škoda trolleybus, cut into loops at five steady
// speeds. Each plays at the pitch that fits the present speed, and neighbours blend.
const ride=[['soit-1',6.1,3.0],['soit-2',7.25,3.9],['soit-3',10,3.3],['soit-4',12.05,3.7],['soit-5',13.3,3.5]]
const short=['uksesignaal','uks-lahti','uks-kinni','nupp','auto-1','auto-2']
export class Sound{
 constructor(){this.mute=false;this.clips={}}
 start(){
  if(this.ac){this.wake();return}
  const ac=this.ac=new (window.AudioContext||window.webkitAudioContext)()
  // A call or an alarm takes the sound away without hiding the page; when it is over the phone leaves it standing.
  ac.onstatechange=()=>{if(ac.state==='suspended'&&!this.asleep)this.wake()}
  this.out=ac.createGain();this.out.gain.value=.6;
  // Keeps a crash, a shout and an announcement together from distorting.
  const cap=ac.createDynamicsCompressor();cap.threshold.value=-9;cap.knee.value=6;cap.ratio.value=14;cap.attack.value=.002;cap.release.value=.16;this.out.connect(cap);cap.connect(ac.destination);this.cap=cap
  const b=this.noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  fetch('sfx/rain-wipers.mp3').then(r=>r.arrayBuffer()).then(r=>ac.decodeAudioData(r)).then(b=>{const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=b;o.loop=true;f.frequency.value=1500;g.gain.value=0;o.connect(f);f.connect(g);g.connect(this.out);o.start();this.wipers=g}).catch(()=>{})
  this.rain=this.voice('noise',5200);this.hiss=this.voice('noise',3000);this.crunch=this.voice('noise',430)
  for(const n of short)fetch('sfx/'+n+'.mp3').then(r=>r.arrayBuffer()).then(r=>ac.decodeAudioData(r)).then(x=>{this.clips[n]=x}).catch(()=>{})
  this.inside=ac.createBiquadFilter();this.inside.type='lowpass';this.inside.frequency.value=6000;this.inside.connect(this.out)
  this.layers=[];if(buss||railed){this.engine=railed?new (kit.motor==='tatra'?TatraRide:TramRide)(ac,this.inside,this):new (kit.motor==='diesel'?DieselEngine:BusEngine)(ac,this.inside,this.noise);this.loop('linn',30.4,this.out).then(l=>{this.town=l}).catch(()=>{})}else{for(const [n,speed,period] of ride)this.loop(n,period,this.inside).then(l=>l&&this.layers.push({...l,speed})).catch(()=>{})
  this.loop('seisak',4.7,this.inside).then(l=>{this.idle=l}).catch(()=>{});this.loop('linn',30.4,this.out).then(l=>{this.town=l}).catch(()=>{})}
  // The inverter sings at two kilohertz; its side tones spread out as the motor turns faster.
  this.inverter=buss||railed?[]:[-.44,-.2,.2,.44].map(k=>({...this.voice('sine',2000),k}));for(const v of this.inverter)v.f.frequency.value=9000
  this.tyres=this.voice('noise',420);this.scrape=this.voice('noise',2600)
 }
 // Whether a short sound can be heard now. Those that cannot are left out: they would wait and all come at once.
 get silent(){return !this.ac||this.mute||this.ac.state!=='running'}
 // Behind another page or a locked screen nothing sounds; what was being said goes on from there afterwards.
 sleep(){
  const ac=this.ac;this.asleep=true;if(!ac)return
  this.out.gain.cancelScheduledValues(0);this.out.gain.setValueAtTime(0,ac.currentTime);ac.suspend()?.catch(()=>{})
 }
 // Called on every touch and key as well, for a browser may ask for one before it lets anything sound.
 wake(){
  const ac=this.ac;if(!ac||document.hidden)return
  this.asleep=false;if(ac.state!=='running')ac.resume()?.catch(()=>{})
  // After a call an iPhone can say that the sound is on while its clock stands still. Off and on again helps.
  if(this.checking)return
  this.checking=setTimeout(()=>{const at=ac.currentTime;this.checking=setTimeout(()=>{this.checking=0;if(ac.state==='running'&&ac.currentTime===at&&!this.asleep)ac.suspend().then(()=>{if(!this.asleep)return ac.resume()}).catch(()=>{})},300)},300)
 }
 // A seamless loop. The file holds the loop more than twice, so that the silence which
 // compression adds at its ends is never heard.
 async loop(n,period,to){
  const b=await this.ac.decodeAudioData(await (await fetch('sfx/'+n+'.mp3')).arrayBuffer()),o=this.ac.createBufferSource(),g=this.ac.createGain()
  o.buffer=b;o.loop=true;o.loopStart=.15;o.loopEnd=.15+period;g.gain.value=0;o.connect(g);g.connect(to);o.start(0,.15+Math.random()*period*.9);return {o,g}
 }
 voice(type,hz){
  const ac=this.ac,o=type==='noise'?ac.createBufferSource():ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain()
  if(type==='noise'){o.buffer=this.noise;o.loop=true;f.type='bandpass';f.Q.value=.6;f.frequency.value=hz}
  else{o.type=type;o.frequency.value=hz;f.frequency.value=4200}
  g.gain.value=0;o.connect(f);f.connect(g);g.connect(this.out);o.start()
  return {o,f,g}
 }
 tone(type,hz,len,gain,delay=0,attack=.01){
  if(this.silent)return
  const v=this.voice(type,hz),t=this.ac.currentTime+delay
  v.g.gain.setValueAtTime(0,t);v.g.gain.linearRampToValueAtTime(gain,t+attack);v.g.gain.exponentialRampToValueAtTime(.0001,t+len)
  v.o.stop(t+len+.05)
 }
 clip(n,gain,delay=0,pan=0,rate=1){
  const b=this.clips[n];if(!b||this.silent)return
  const s=this.ac.createBufferSource(),g=this.ac.createGain(),p=this.ac.createStereoPanner();g.gain.value=gain;s.buffer=b;s.playbackRate.value=rate;p.pan.value=pan;s.connect(g);g.connect(p);p.connect(this.out);s.start(this.ac.currentTime+delay)
 }
 async fetch(key){
  const c=this.clips[key]??=await speech(key).then(b=>this.ac.decodeAudioData(b)).catch(()=>null)
  // A phone keeps only the last few spoken lines: unpacked they take a lot of room.
  if(lite){const old=this.told=(this.told||[]).filter(k=>k!==key);old.push(key);while(old.length>8)delete this.clips[old.shift()]}
  return c
 }
 // Seconds a recorded line lasts, once it has been fetched.
 async length(kind,i){return this.ac&&(await this.fetch('et-'+kind+'-'+i))?.duration||0}
 // The recorded announcer: a two-note chime, then a small ceiling loudspeaker.
 async announce(kind,i){
  if(this.silent)return
  const b=await this.fetch('et-'+kind+'-'+i);if(!b||this.silent)return
  const chime=kind==='next'||kind==='driver'?.62:0;if(chime){this.tone('sine',660,.5,.16,0,.01);this.tone('sine',523,.6,.16,.26,.01)}
  const ac=this.ac,s=ac.createBufferSource(),hp=ac.createBiquadFilter(),mid=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),g=ac.createGain()
  hp.type='highpass';hp.frequency.value=330;mid.type='peaking';mid.frequency.value=1900;mid.gain.value=4;lp.type='lowpass';lp.frequency.value=5200;g.gain.value=1.35
  s.buffer=b;s.connect(hp);hp.connect(mid);mid.connect(lp);lp.connect(g);g.connect(this.out);s.start(ac.currentTime+chime)
 }
 // Before words that are only written, for want of a recording.
 chime(){if(!this.silent){this.tone('sine',660,.5,.16,0,.01);this.tone('sine',523,.6,.16,.26,.01)}}
 // A passenger's line, and a soft rush of feet and bags when people lose their balance.
 async voice_line(kind,i){
  if(this.silent)return
  this.line?.stop();this.line=null
  const key='et-'+kind+'-'+i
  if(!await this.fetch(key)||this.silent)return
  const s=this.ac.createBufferSource(),g=this.ac.createGain();g.gain.value=1.4;s.buffer=this.clips[key];s.connect(g);g.connect(this.out);s.start();this.line=s
 }
 splash(f){this.tone('noise',1500,.55,.55*f,0,.02);this.tone('noise',3600,.7,.3*f,.04,.05)}
 bump(force){this.tone('triangle',62,.16,.5*Math.min(1,force),0,.003);this.tone('noise',240,.13,.45*Math.min(1,force),0,.003)}
 horn(){if(this.engine?.horn)return this.engine.horn();for(const h of [392,494])this.tone('sawtooth',h,.55,.12,0,.02)}
 play(e){
  if(!this.ac||this.ac.state!=='running')return
  if(this.engine?.play(e))return
  if(e==='open'){this.clip('uks-lahti',.8,.1);this.tone('noise',2100,.8,.07,.15,.1)}
  if(e==='close'){this.clip('uksesignaal',.34);this.tone('noise',2100,.9,.06,.5,.1);this.clip('uks-kinni',.85,1.45)}
  if(e==='tow-hook')for(const d of [0,.5,1.1,2.4]){this.tone('noise',700,.25,.4,d,.003);this.tone('triangle',95,.3,.35,d,.003)}
  if(e==='request')this.clip('nupp',.5)
  if(e==='raising'||e==='lowering')for(let i=0;i<9;i++)this.tone('square',70+i*3,.3,.03,i*.5,.05)
  if(e==='live'){this.tone('noise',3800,.18,.4,0,.003);this.tone('square',100,.5,.05,.05)}
  if(e==='dewired')for(const d of [0,.16,.4,.72]){this.tone('noise',900,.35,.55,d,.003);this.tone('triangle',140,.3,.35,d,.003)}
  if(e==='curb'){this.tone('triangle',58,.35,.8,0,.004);this.tone('noise',500,.3,.4)}
  if(e==='crash'||e==='wall'||e==='tree'||e==='post'||e==='parked'){this.tone('noise',1400,1.1,.9,0,.003);this.tone('triangle',52,.8,.8,0,.003);this.tone('noise',4200,.8,.3,.1)}
  if(e==='jolt')for(const d of [0,.09,.21]){this.tone('noise',260+d*900,.22,.5,d,.004);this.tone('triangle',75,.16,.3,d,.004)}
  if(e==='skid'){this.tone('noise',1900,.7,.3,0,.05);this.tone('sawtooth',620,.45,.035,0,.05)}
  if(['red','speed','missed'].includes(e)){this.tone('sine',520,.18,.15);this.tone('sine',390,.3,.15,.17)}
 }
 // Cars that rush past: started so that the loudest moment comes as they draw level.
 passing(g,t,outside){
  if(t<(this.nextPass||0))return
  this.nextPass=t+.12;const b=g.bus,c=Math.cos(b.h),s=Math.sin(b.h),[mx,my]=b.point(outside?6:2)
  for(const car of g.traffic.cars){
   if(car.away||car.v<3||(car.heard||0)>t)continue
   const {at,h}=g.traffic.pose(car),dx=at[0]-mx,dy=at[1]-my,along=dx*c+dy*s,side=dx*s-dy*c,closing=b.pace-car.v*Math.cos(h-b.h);if(Math.abs(side)>16||Math.abs(closing)<3)continue
   const due=along/closing;if(due<.2||due>1.35)continue
   car.heard=t+12;this.clip(car.id%3?'auto-1':'auto-2',Math.min(1,5/Math.max(4,Math.abs(side)))*Math.min(1,car.v/11)*(outside?.5:.2),Math.max(0,due-(car.id%3?1.35:1.15)),Math.max(-.8,Math.min(.8,side/6)),.92+car.id%5*.05);break
  }
 }
 drive(g,input,on,outside=false,where=0){
  if(!this.ac||this.ac.state!=='running')return
  const t=this.ac.currentTime,b=g.bus,k=b.v/14,set=(p,v)=>p.setTargetAtTime(v,t,.08)
  set(this.out.gain,on&&!this.mute?.6:0)
  const load=Math.max(input.gas,input.brake*.8)*(b.v>.1||input.gas?1:0)
  // Which two recordings lie either side of this speed, and how much of each.
  const v=b.v,list=this.layers.sort((a,b)=>a.speed-b.speed);set(this.inside.frequency,outside?9000:5200)
  list.forEach((l,i)=>{
   const lo=list[i-1]?.speed,hi=list[i+1]?.speed;let w=v<=l.speed?(lo==null?1:Math.max(0,(v-lo)/(l.speed-lo))):(hi==null?1:Math.max(0,(hi-v)/(hi-l.speed)))
   l.o.playbackRate.setTargetAtTime(Math.max(.28,Math.min(1.5,v/l.speed)),t,.06);set(l.g.gain,Math.sqrt(w)*Math.min(1,(v/6.1)**.75)*(.62+.38*load)*(outside?1.05:1.5)*(v>.05?1:0))
  })
  if(this.idle)set(this.idle.g.gain,(outside?.35:.9)*(1-.55*Math.min(1,k)))
  if(this.town)set(this.town.g.gain,(outside?.85:g.doors==='closed'?.16:.16+.5*g.door)*(g.weather.snow>.5?.6:1))
  if(this.engine)this.engine.drive(b,on&&!this.mute,outside,where)
  else if(wired){
   // A thyristor drive hums under load, and the compressor fills the air tanks now and then.
   this.inverter.forEach((i,n)=>{set(i.o.frequency,[150,300,302,604][n]);set(i.g.gain,nine?0:[.020,.016,.012,.004][n]*load*Math.min(1,.35+v/4))})
   const loud=nine?1.7:1,on2=t%(nine?31:47)<(nine?9:7)?1:0;this.pump??=this.voice('noise',118);this.beat??=this.voice('square',46);set(this.pump.g.gain,on2*loud*(outside?.05:.11));set(this.beat.g.gain,on2*loud*(outside?.006:.014));this.beat.f.frequency.value=240
   // Straight-cut gears and a motor under the floor howl with the speed, louder under load;
   // the whole body drones and every loose panel and window rattles along.
   this.gear??=[this.voice('sawtooth',80),this.voice('sawtooth',160),this.voice('noise',95),this.voice('noise',1700)]
   const [whine,over,drone,rattle]=this.gear,hz=38+v*46,pull=.3+.7*load,near=outside?.7:1
   set(whine.o.frequency,hz);set(over.o.frequency,hz*2.03);whine.f.frequency.value=over.f.frequency.value=500+v*110
   set(whine.g.gain,(nine?.19:.07)*Math.min(1,v/2)*pull*near);set(over.g.gain,(nine?.10:.035)*Math.min(1,v/3)*pull*near)
   set(drone.g.gain,(nine?.48:.18)*Math.min(1,v/6)*near)
   rattle.g.gain.setTargetAtTime((nine?.20:.07)*Math.min(1,v/5)*(.2+.8*Math.abs(Math.sin(b.odo*4.3)*Math.sin(b.odo*9.1)))*(outside?.35:1),t,.012)
   // The rheostat is cut out notch by notch: a contactor bangs shut under the floor at each.
   if(nine){const notch=input.gas>.05&&b.live?Math.min(9,Math.floor(v/1.6)+1):0;if(notch!==this.notch){if(this.notch!=null&&on){this.tone('noise',2100,.07,outside?.16:.4,0,.002);this.tone('square',64,.10,outside?.08:.2,0,.002)}this.notch=notch}}
  }else for(const i of this.inverter){set(i.o.frequency,2000+i.k*v*42.5);set(i.g.gain,(Math.abs(i.k)<.3?.0055:.0035)*Math.min(1,v/.8)*(.25+.75*load))}
  set(this.tyres.g.gain,.05*Math.min(1.2,k)*(1+.4*g.weather.wet));set(this.tyres.f.frequency,300+k*500)
  if(on)this.passing(g,t,outside)
  // Rain and wet tyres stay under the engine: through the glass they are a dull rustle, not a hiss.
  const w=g.weather,falls=g.kind==='vihm'?1:g.kind==='lorts'?.55:0;set(this.rain.g.gain,falls*(outside?.018:.012));set(this.rain.f.frequency,outside?4200:1800);set(this.hiss.g.gain,w.wet*(1-.9*w.snow)*Math.min(1,k)*(outside?.030:.014));set(this.hiss.f.frequency,outside?2400:1100)
  // Snow creaks under slow wheels in uneven grains; at speed it only muffles the street.
  this.crunch.g.gain.setTargetAtTime(w.snow*Math.min(1,b.v/1.5)*(.016+.05*Math.max(0,1-b.v/6))*(.3+.7*Math.abs(Math.sin(g.bus.odo*5.1)*Math.sin(g.bus.odo*8.7))),t,.02)
  if((b.way<0||g.tow?.stage==='come')&&on&&t-(this.beeped||0)>1){this.beeped=t;this.tone('square',1180,.42,.045,0,.01)}
  // The siren rises and falls, and is quieter behind glass and further away.
  const cop=g.traffic.patrol
  if(cop.siren&&!cop.away||this.siren){
   this.siren??=this.voice('sawtooth',700);this.siren.f.frequency.value=outside?2600:1500
   const far=Math.hypot(...[0,1].map(i=>g.traffic.pose(cop).at[i]-[b.x,b.y][i]));this.siren.o.frequency.setTargetAtTime(640+460*Math.abs((t/1.6%2)-1),t,.03);set(this.siren.g.gain,cop.siren&&!cop.away?(outside?.075:.045)*Math.min(1,22/Math.max(12,far)):0)
  }
  if(this.wipers)set(this.wipers.gain,g.wiper?.09+.05*g.wiper:0)
  set(this.scrape.g.gain,b.live?.007*Math.min(1,k*1.5):0)
 }
}
