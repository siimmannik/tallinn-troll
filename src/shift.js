// One run of the trial section, independent of the screen: stops, doors, signals,
// rules and the final mark.
import {main,stops,signals,aspect,wire,clamp,guide} from './road.js'
import {conditions} from './conditions.js'
import {blows,unevenness,splash} from './surface.js'
import {Trolley} from './trolley.js'
import {Traffic} from './cars.js'
export const roughness=unevenness
export const speedLimit=50
export class Shift{
 constructor({assist=true,seed=7,weather='kuiv'}={}){
  this.kind=weather;this.weather=conditions[weather];this.wiper=0
  this.bus=new Trolley(96);this.bus.assist=assist;this.bus.grip=this.weather.grip
  this.traffic=new Traffic(seed,26,this.weather);for(const c of this.traffic.cars)if(c.path===main&&c.s>70&&c.s<125)c.s+=60
  this.time=0;this.i=0;this.door=0;this.doors='closed';this.phase='drive';this.log=[];this.score=100;this.board=0
  this.faults={red:0,speed:0,curb:0,dewired:0,rough:0,crash:0,missed:0};this.marks=[];this.events=[];this.ride={y:0,v:0,pitch:0,pv:0};this.sway=0;this.calm=0;this.mood=100;this.over=0
  this.plan(0)
 }
 plan(i){
  const st=stops[i];if(!st)return
  this.due=i?this.time+(st.s-this.bus.s)/(8.2*this.weather.pace)+24:24/this.weather.pace
 }
 say(type,data={}){this.events.push({type,...data})}
 lose(kind,n){this.faults[kind]++;this.score=Math.max(0,this.score-n);this.say(kind,{points:n})}
 get stop(){return stops[this.i]}
 get left(){return this.stop?this.stop.s-this.bus.s:Infinity}
 get atStop(){return !!this.stop&&Math.abs(this.left)<5&&this.bus.v<.05&&this.bus.gap<1.6}
 get light(){return signals.find(l=>l.s>this.bus.s-.5)}
 toggleDoors(){
  if(this.phase==='over'||this.phase==='crash')return
  if(this.doors==='open'){
   if(this.board>0)return this.say('boarding')
   this.doors='closing';this.say('close');return
  }
  if(this.doors!=='closed')return
  if(this.bus.v>.05)return this.say('rolling')
  if(!this.atStop)return this.say(this.stop&&Math.abs(this.left)<5?'fargap':'nostop')
  this.doors='opening';this.say('open')
  const gap=Math.max(this.bus.gap,this.bus.tailGap),late=this.time-this.due
  const mark={name:this.stop.name,gap,off:this.left,late,points:0}
  if(gap>.45)mark.points+=Math.min(6,Math.round((gap-.45)*8)+1)
  if(Math.abs(this.left)>2)mark.points+=2
  if(late>30)mark.points+=2
  this.score=Math.max(0,this.score-mark.points);this.marks.push(mark);this.say('mark',mark)
  this.board=5+((this.i*37)%5)+(gap>.45?3:0)
 }
 togglePoles(){
  if(this.phase!=='drive')return
  const why=this.bus.togglePoles()
  this.say(why?'pole-'+why:this.bus.poles)
 }
 // After a collision the trolley is replaced on the road a little further back.
 recover(){
  const b=this.bus,s=clamp(b.s-25,40,main.length-40)
  for(const c of this.traffic.cars)if(c.path===main&&Math.abs(c.s-s)<45){c.s=s+50+c.id*9;c.v=0}
  b.place(s);b.poles='down';b.lift=0;this.phase='drive';this.crash=null
 }
 step(dt,input){
  if(this.phase==='over')return
  this.time+=dt
  const b=this.bus
  if(this.phase==='crash'){this.traffic.step(dt,this.time,b);return}
  const locked=this.doors!=='closed'||b.poles==='raising'||b.poles==='lowering'
  b.hold=!!this.stop&&Math.abs(this.left)<9
  const before=b.s,use=locked?{...input,gas:0,brake:Math.max(input.brake,b.v>.01?1:0)}:input
  for(const e of b.step(dt,use)){
   if(e==='curb')this.lose('curb',3)
   else if(e==='dewired')this.lose('dewired',8)
   else this.say(e)
  }
  // The springs answer each wheel that meets a joint, a cover or a hole.
  const R=this.ride
  for(const [back,sign] of [[2.75,-1],[8.7,1]]){
   const {hit,kind}=blows(before-back,b.s-back,b.off)
   if(hit&&b.v>.6){
    const force=hit*Math.min(1,b.v/11);R.v-=force*.3;R.pv+=sign*force*.045;this.say('bump',{force})
    if(kind==='hole'&&sign<0&&b.v>7){this.mood=Math.max(0,this.mood-5);this.say('pothole')}
   }
  }
  // Water thrown up by the front wheels, and whoever is waiting beside it.
  if(this.weather.wet>.5&&b.v>1.5){
   const p=splash(before-2.75,b.s-2.75,b.off)
   if(p){
    const force=p.size*Math.min(1,b.v/10);this.say('splash',{side:p.side,force})
    const at=b.s-2.75,n=stops.findIndex((st,i)=>i>=this.i&&at>st.s-16&&at<st.s+3)
    // A careful arrival is slow enough by the first puddle to keep everyone dry.
    if(p.side>0&&b.v>6.4&&n>=0){
     if(this.wetStop!==n){this.wetStop=n;this.faults.soaked=(this.faults.soaked||0)+1;this.mood=Math.max(0,this.mood-12);this.score=Math.max(0,this.score-4)}
     this.say('soaked',{stop:n,at,force:Math.min(1,b.v/11),points:4})
    }
   }
  }
  R.v+=(-95*R.y-9*R.v)*dt;R.y+=R.v*dt;R.pv+=(-80*R.pitch-8*R.pv)*dt;R.pitch+=R.pv*dt
  // Doors and passengers.
  if(this.doors==='opening'){this.door=Math.min(1,this.door+dt/1.6);if(this.door===1)this.doors='open'}
  if(this.doors==='open'&&this.board>0){this.board-=dt;if(this.board<=0)this.say('ready')}
  if(this.doors==='closing'){
   this.door=Math.max(0,this.door-dt/1.6)
   if(!this.door){
    this.doors='closed';this.i++
    if(!this.stop){this.phase='over';this.say('over');return}
    this.plan(this.i)
   }
  }
  if(this.stop&&this.left<-16){this.lose('missed',10);this.i++;if(!this.stop){this.phase='over';this.say('over');return}this.plan(this.i)}
  // Rules of the road.
  for(const l of signals)if(before<=l.s&&b.s>l.s&&aspect(l,this.time)==='red')this.lose('red',15)
  if(b.v*3.6>speedLimit+4){this.over+=dt;if(this.over>2){this.over=-6;this.lose('speed',3)}}else this.over=Math.max(0,this.over-dt)
  // What the passengers feel. Everyone can brace for a steady push below about 1.9 m/s²;
  // above it, and on a sudden change, they are thrown about.
  const push=Math.hypot(b.a/(b.a>0?1.85:2.1),b.lateral/2.1)
  this.sway+=(push-this.sway)*Math.min(1,dt*6)
  if(this.sway>1&&this.time>this.calm){
   const kind=Math.abs(b.lateral)/2.1>Math.abs(b.a)/2?'bend':b.a>0?'launch':'brake',hard=this.sway>1.45
   this.calm=this.time+3.2;this.faults.rough++;this.score=Math.max(0,this.score-(hard?4:2));this.mood=Math.max(0,this.mood-(hard?22:12));this.say('jolt',{kind,hard,points:hard?4:2})
  }
  this.mood=Math.min(100,this.mood+dt*.35)
  this.traffic.step(dt,this.time,b)
  const hit=this.traffic.hit(b)
  if(hit){this.phase='crash';this.crash={...hit,speed:Math.max(b.v,hit.car.v),time:this.time};b.v=0;hit.car.v=0;this.lose('crash',25)}
 }
}
// Drives the section by itself: used by the tests and by the demonstration mode.
export function autopilot(g){
 const b=g.bus,out={gas:0,brake:0,turn:0}
 if(g.doors==='open'&&g.board<=0){g.toggleDoors();return out}
 if(g.doors!=='closed')return {...out,brake:1}
 const pending=g.stop&&g.atStop
 if(pending&&Math.abs(g.left)<1.5){
  if(b.poles==='down'&&b.underWire&&b.v<.05){g.togglePoles();return {...out,brake:1}}
  if(b.poles==='raising')return {...out,brake:1}
  g.toggleDoors();return {...out,brake:1}
 }
 let room=g.stop?g.left:200
 const l=g.light;if(l){const c=aspect(l,g.time),d=l.s-b.s;if(c!=='green'&&(c!=='amber'||d>b.v*b.v/3.4)&&d>-.4)room=Math.min(room,d-1)}
 for(const c of g.traffic.cars)if(c.path===main&&c.s>b.s+2.5&&Math.min(Math.abs(main.lane(c.s,0)-3.25*(c.k+c.drift)-b.off),Math.abs(main.lane(c.s+6,0)-3.25*(c.k+c.drift)-guide(c.s+6)-b.off+guide(b.s)))<2.45)room=Math.min(room,Math.max(0,c.s-c.length-b.s-3))
 const slow=g.weather.pace,safe=Math.min(13.2*slow,Math.sqrt(Math.max(0,2*.95*Math.min(1,.45+g.weather.grip/10)*(room-.25))))
 if(b.v<safe-.5)out.gas=b.v<6?.6:.85;else if(b.v>safe)out.brake=clamp((b.v-safe)*.5+.35,0,.55)
 if(room<.4&&b.v<.6)out.brake=.4
 if(g.stop&&g.left<42&&g.left>-2&&b.v>.5){const need=b.gap-.24,slide=b.v*Math.sin(main.heading(b.s)-b.h);if(need-slide*.9>.05)out.turn=clamp((need-slide*.9)*.5,.03,.3)}
 return out
}
