import {speech} from './assets.js'
// Mostly synthesised: traction whine, tyres, wind, compressed air, horn and the poles.
export class Sound{
 constructor(){this.mute=false;this.clips={}}
 start(){
  if(this.ac){this.ac.resume();return}
  const ac=this.ac=new (window.AudioContext||window.webkitAudioContext)()
  this.out=ac.createGain();this.out.gain.value=.6;this.out.connect(ac.destination)
  const b=this.noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  fetch('sfx/rain-wipers.mp3').then(r=>r.arrayBuffer()).then(r=>ac.decodeAudioData(r)).then(b=>{const o=ac.createBufferSource(),g=ac.createGain();o.buffer=b;o.loop=true;g.gain.value=0;o.connect(g);g.connect(this.out);o.start();this.wipers=g}).catch(()=>{})
  this.rain=this.voice('noise',5200);this.hiss=this.voice('noise',3000);this.crunch=this.voice('noise',900)
  for(const n of ['door-signal','stop-request'])fetch('sfx/'+n+'.mp3').then(r=>r.arrayBuffer()).then(r=>ac.decodeAudioData(r)).then(x=>{this.clips[n]=x}).catch(()=>{})
  this.whine=this.voice('triangle',200);this.whine2=this.voice('sine',600)
  this.tyres=this.voice('noise',420);this.wind=this.voice('noise',1500);this.scrape=this.voice('noise',2600)
 }
 voice(type,hz){
  const ac=this.ac,o=type==='noise'?ac.createBufferSource():ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain()
  if(type==='noise'){o.buffer=this.noise;o.loop=true;f.type='bandpass';f.Q.value=.6;f.frequency.value=hz}
  else{o.type=type;o.frequency.value=hz;f.frequency.value=4200}
  g.gain.value=0;o.connect(f);f.connect(g);g.connect(this.out);o.start()
  return {o,f,g}
 }
 tone(type,hz,len,gain,delay=0,attack=.01){
  if(!this.ac||this.mute)return
  const v=this.voice(type,hz),t=this.ac.currentTime+delay
  v.g.gain.setValueAtTime(0,t);v.g.gain.linearRampToValueAtTime(gain,t+attack);v.g.gain.exponentialRampToValueAtTime(.0001,t+len)
  v.o.stop(t+len+.05)
 }
 clip(n,gain){
  const b=this.clips[n];if(!b||this.mute)return
  const s=this.ac.createBufferSource(),g=this.ac.createGain();g.gain.value=gain;s.buffer=b;s.connect(g);g.connect(this.out);s.start()
 }
 async fetch(key){return this.clips[key]??=await speech(key).then(b=>this.ac.decodeAudioData(b)).catch(()=>null)}
 // Seconds a recorded line lasts, once it has been fetched.
 async length(kind,i){return this.ac&&(await this.fetch('et-'+kind+'-'+i))?.duration||0}
 // The recorded announcer: a two-note chime, then a small ceiling loudspeaker.
 async announce(kind,i){
  if(!this.ac||this.mute)return
  const b=await this.fetch('et-'+kind+'-'+i);if(!b||this.mute)return
  const chime=kind==='next'?.62:0;if(chime){this.tone('sine',660,.5,.16,0,.01);this.tone('sine',523,.6,.16,.26,.01)}
  const ac=this.ac,s=ac.createBufferSource(),hp=ac.createBiquadFilter(),mid=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),g=ac.createGain()
  hp.type='highpass';hp.frequency.value=330;mid.type='peaking';mid.frequency.value=1900;mid.gain.value=4;lp.type='lowpass';lp.frequency.value=5200;g.gain.value=1.35
  s.buffer=b;s.connect(hp);hp.connect(mid);mid.connect(lp);lp.connect(g);g.connect(this.out);s.start(ac.currentTime+chime)
 }
 // A passenger's line, and a soft rush of feet and bags when people lose their balance.
 async voice_line(kind,i){
  if(!this.ac||this.mute)return
  this.line?.stop();this.line=null
  const key='et-'+kind+'-'+i
  if(!await this.fetch(key)||this.mute)return
  const s=this.ac.createBufferSource(),g=this.ac.createGain();g.gain.value=1.4;s.buffer=this.clips[key];s.connect(g);g.connect(this.out);s.start();this.line=s
 }
 splash(f){this.tone('noise',1500,.55,.55*f,0,.02);this.tone('noise',3600,.7,.3*f,.04,.05)}
 bump(force){this.tone('triangle',62,.16,.5*Math.min(1,force),0,.003);this.tone('noise',240,.13,.45*Math.min(1,force),0,.003)}
 horn(){for(const h of [392,494])this.tone('sawtooth',h,.55,.12,0,.02)}
 play(e){
  if(!this.ac)return
  if(e==='open'||e==='close'){this.clip('door-signal',.55);this.tone('noise',2100,.9,.22,.25,.08);this.tone('triangle',110,.2,.2,1.3)}
  if(e==='request')this.clip('stop-request',.4)
  if(e==='raising'||e==='lowering')for(let i=0;i<9;i++)this.tone('square',70+i*3,.3,.03,i*.5,.05)
  if(e==='live'){this.tone('noise',3800,.18,.4,0,.003);this.tone('square',100,.5,.05,.05)}
  if(e==='dewired')for(const d of [0,.16,.4,.72]){this.tone('noise',900,.35,.55,d,.003);this.tone('triangle',140,.3,.35,d,.003)}
  if(e==='curb'){this.tone('triangle',58,.35,.8,0,.004);this.tone('noise',500,.3,.4)}
  if(e==='crash'){this.tone('noise',1400,1.1,.9,0,.003);this.tone('triangle',52,.8,.8,0,.003);this.tone('noise',4200,.8,.3,.1)}
  if(e==='jolt')for(const d of [0,.09,.21]){this.tone('noise',260+d*900,.22,.5,d,.004);this.tone('triangle',75,.16,.3,d,.004)}
  if(e==='skid'){this.tone('noise',1900,.7,.3,0,.05);this.tone('sawtooth',620,.45,.035,0,.05)}
  if(['red','speed','missed'].includes(e)){this.tone('sine',520,.18,.15);this.tone('sine',390,.3,.15,.17)}
 }
 drive(g,input,on){
  if(!this.ac)return
  const t=this.ac.currentTime,b=g.bus,k=b.v/14,set=(p,v)=>p.setTargetAtTime(v,t,.08)
  set(this.out.gain,on&&!this.mute?.6:0)
  const load=Math.max(input.gas,input.brake*.8)*(b.v>.1||input.gas?1:0)
  set(this.whine.o.frequency,90+b.v*62);set(this.whine.g.gain,(.012+.05*load)*Math.min(1,b.v/1.5))
  set(this.whine2.o.frequency,240+b.v*148);set(this.whine2.g.gain,.022*load*Math.min(1,b.v/2))
  set(this.tyres.g.gain,.23*Math.min(1.2,k));set(this.tyres.f.frequency,260+k*420)
  const w=g.weather,falls=g.kind==='vihm'?1:g.kind==='lorts'?.55:0;set(this.rain.g.gain,falls*.05);set(this.hiss.g.gain,w.wet*Math.min(1,k)*.12)
  // Snow creaks under slow wheels in uneven grains.
  this.crunch.g.gain.setTargetAtTime(w.snow*Math.min(1,b.v/3)*.2*(.3+.7*Math.abs(Math.sin(g.bus.odo*5.1)*Math.sin(g.bus.odo*8.7))),t,.02)
  if(b.way<0&&on&&t-(this.beeped||0)>1){this.beeped=t;this.tone('square',1180,.42,.045,0,.01)}
  if(this.wipers)set(this.wipers.gain,g.wiper?.12+.12*g.wiper:0)
  set(this.wind.g.gain,.05*k*k);set(this.scrape.g.gain,b.live?.018*Math.min(1,k*1.5):0)
 }
}
