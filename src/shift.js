// One run of the line, independent of the screen: stops, doors, signals,
// rules and the final mark.
import {wired,poled,buss,kit,axles,main,opp,stops,signals,outward,aspect,wireAt,endsEarly,clamp,guide,hugs,town,narrow,railed,run,beyond} from './road.js'
import {conditions} from './conditions.js'
import {served} from './tellimused.js'
import {caught,step as police,held,drop} from './police.js'
import {blows,unevenness,splash,hazard} from './surface.js'
import {Trolley} from './trolley.js'
import {Tram} from './tramm.js'
import {drive} from './trammijuht.js'
import {inside} from './trams.js'
import {along as shared} from './branches.js'
import {Traffic,busyAt,cuts,both,pinch} from './cars.js'
import {Walkers,crossings} from './walkers.js'
import {Riders} from './riders.js'
import {step as towing,call as callTow} from './tow.js'
export const roughness=unevenness
// Parts of the line that can be driven on their own, as first and last stop.
const L=stops.findIndex(s=>s.name==='Lille'),W=stops.findIndex(s=>s.name==='Löwenruh'),end=stops.length-1
// Line 5 is twice as long as the others and comes in quarters of 8 to 16 minutes, lines 16, 36 and 63 in thirds.
const quarters=(ends,names)=>{
 const at=ends.map(n=>stops.findIndex(s=>s.name===n));if(!outward){at.reverse();names.reverse()}
 return Object.fromEntries([['koik',[0,end]],...names.map((n,i)=>[n,[i?at[i-1]:0,i<at.length?at[i]:end]])])
}
export const parts=town==='5'?quarters(['Järve','Viru','Saare'],['manniku','jarve','pirita','kose']):town==='16'?quarters(['Estonia','Löwenruh'],['vaike','tehnika','oismae']):town==='36'?quarters(['Järve','Tehnikaülikool'],['linn','nomme','mustoismae']):town==='63'?quarters(['Oru','Katleri'],['kadriorg','lasnamae','priisle']):town==='73'?quarters(['Viru','Lennusadam'],['vanalouna','kalamaja','kopliliinid']):town==='T3'?quarters(['Vabaduse väljak'],['tondi','kadriorg']):town==='42'?quarters(['Kumu','Tõnismägi','Zoo'],['laagna','kesklinn42','paldiski','haabersti']):town==='44'?quarters(['Oru','Vana-Kuuli'],['viruoru','orukuuli','kuulipinna']):town==='40'?quarters(['Oru','Estonia'],['priisleoru','oruestonia','pelguranna']):town==='34'?quarters(['Lauluväljak','Pirita','Laiaküla'],['virulaulu','laulupirita','kloostrimets','muuga']):town==='T4'?quarters(['Vabaduse väljak','Bussijaam'],['tondi','bussijaam','lennujaam']):town==='T2'?quarters(['Balti jaam','Bussijaam'],['koplibalti','baltibussi','lennujaam']):town==='T1'?quarters(['Balti jaam'],['koplibalti','baltikadriorg']):town==='T6'?quarters(['Balti jaam','Bussijaam'],['koplibalti','baltibussi','suurpaala']):town==='T5'?quarters(['Balti jaam'],['koplibalti','baltilouna']):town==='10'?quarters(['E. Vilde tee','Nõmme'],['oismaevilde','vildenomme','paaskula']):L<0||W<0?{koik:[0,end],algus:[0,end>>1],lopp:[end>>1,end]}:outward?{koik:[0,end],kesklinn:[0,L],kristiine:[L,W],mustamae:[W,end]}:{koik:[0,end],mustamae:[0,W],kristiine:[W,L],kesklinn:[L,end]}
// Metres of wire left ahead of the collectors.
export const wireLeft=b=>(wireAt(b.poleAt)?.[1]??b.poleAt)-b.poleAt
// Anywhere along the waiting area will do: metres short of the marker and past it.
export const zone={before:15,after:10},reachable=3.8 // metres from the kerb that people will still step across
export const waiting=i=>5+i%3
// Passengers come out of all the doors first; then the people at the stop get in.
const DOORS=kit.doorway.length
class Flow{
 // `far` is how many metres the people waiting have to walk along to the doors.
 // `pause` is how long everybody stays out before the first gets in again.
 constructor(base,out,into,slow,far=0,pause=0){Object.assign(this,{t:0,base,out,into,beat:.85*slow,walk:1.6+Math.max(0,far-2)/2.3});this.turn=.2+Math.ceil(out/DOORS)*this.beat+(out?.5:0)+pause;this.end=this.turn+Math.ceil(into/DOORS)*this.beat+(into?this.walk+.1:.6)}
 outAt(j){return .2+Math.floor(j/DOORS)*this.beat+j%DOORS*.1}
 inAt(k){return this.turn+Math.floor(k/DOORS)*this.beat+k%DOORS*.1}
 get aboard(){let n=this.base;for(let j=0;j<this.out;j++)if(this.t>=this.outAt(j))n--;for(let k=0;k<this.into;k++)if(this.t>=this.inAt(k)+this.walk)n++;return n}
}
// The cyclists cost line 5 towards Metsakooli tee another minute or so, and line 34 as much both ways: one lane each way, full of traffic. Lines 63, 11 and 24 less.
const slow=kit.power==='diesel'&&kit.hitch,slack=town==='5'?(slow?.16:.12)+(run==='5v'?.025:0):town==='16'?outward?.08:slow?.15:.1:town==='36'?.08:town==='63'?(outward&&slow?.08:.03)+(run==='63v'?.015:0):town==='73'?outward?.045:slow?.1:.085:railed?kit.motor==='tatra'?.06:.035:town==='40'?outward?.01:slow?.045:.02:town==='34'?.04+(outward?slow?.11:.1:slow?.13:.095):town==='10'?outward?.06:slow?.15:.13:town==='42'?outward?.04:.06:run==='11t'?.02:run==='24v'?.01:0
// In the evening and at dawn the plan of these lines is up to a quarter shorter than by day, though the limits and the lights
// stay the same: minutes that the ride takes by day, and what a shorter plan is forgiven for.
const daily={'2v':27,'2t':25,'5v':46,'5t':52,'10v':39,'10t':40,'16v':44,'16t':44,'24v':25,'24t':25,'34v':35,'34t':34,'36v':39,'36t':44,'40v':53,'40t':51,'42v':52,'42t':51,'44v':23,'44t':25,'63v':29,'63t':25,'73v':31,'73t':31}[run],brisk=trip=>daily?Math.max(0,daily/(trip.stops.at(-1)-trip.stops[0])-1)*.6:0
// What the cars, the walkers and the police go by: the tram as it lies along the street beside its rails.
const onStreet=b=>b.shade||b
// Rail joints and points: a light knock as each axle goes over.
const seams=(from,to)=>Math.floor(from/24)!==Math.floor(to/24)?{hit:.16,kind:'joint'}:{}
// How many seconds late a group still waits, or still wants to go there.
export const patience=600
export class Shift{
 constructor({assist=true,seed=7,weather='kuiv',part='koik',trip=null,job=null}={}){
  // `job` is a charter ride (tellimused.js): it serves its own few stops and drives past the others.
  // Unless rails or the wire hold it, the way there is for the driver to choose: the clock runs on beside the line too,
  // and a stop that was driven past waits for whoever comes round again, up to a point.
  this.job=job;this.loose=!!job&&!railed&&!wired;if(job)trip=job.trip
  const [from,to]=job?[job.halts[0],job.halts.at(-1)]:parts[part];this.last=to
  // A real departure: the run begins a minute before it is due to leave its first stop.
  this.trip=trip;this.brisk=trip&&!job?brisk(trip):0;this.from=from;this.clock0=trip?(trip.at+trip.stops[from]-1)*60:12*3600
  this.kind=weather;this.weather=conditions[weather];this.wiper=0
  // At Supelranna (40t) 78 m is still in the bend: the ride begins after it.
  // Line 44 has only 44 m of street before its first stops.
  const at=Math.max(town==='44'?30:town==='40'&&!outward?90:78,stops[from].s-78);this.bus=new (railed?Tram:Trolley)(at);this.bus.charge=from||!outward?46:27;this.bus.heat=this.weather.heat;this.bus.assist=assist;this.bus.grip=this.weather.grip
  this.traffic=new Traffic(seed,30,this.weather,trip?busyAt(this.clock0/3600,trip.day):1,trip?{at:this.clock0,day:trip.day}:null);this.traffic.spread(onStreet(this.bus))
  this.time=0;this.i=this.first=from;this.door=0;this.doors='closed';this.phase='drive';this.log=[];this.score=100;this.board=0
  this.faults={red:0,speed:0,curb:0,dewired:0,rough:0,crash:0,missed:0,yield:0,wall:0,tree:0,oneway:0,post:0,parked:0,person:0,scare:0};this.marks=[];this.events=[];this.ride={y:0,v:0,pitch:0,pv:0};this.sway=0;this.calm=0;this.mood=100;this.over=0
  // Everyone on board knows where they are going: a list of stop numbers.
  let z=seed*7919+from*31+11;this.random=()=>{z=z+0x6D2B79F5|0;let t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
  this.walkers=new Walkers(this.random);this.traffic.walkers=this.walkers
  // Hardly anyone rides in snow, few in rain, and few late in the evening.
  const late=(this.clock0/3600%24+24)%24;this.riders=this.traffic.riders=new Riders(seed,this.weather,this.weather.snow>.5?1:this.weather.wet>.5?3:late>21.5||late<6?3:7)
  this.load=Array.from({length:job?0:from?15:4},()=>this.goal(from-1));this.carried=this.load.length;this.flow=null;this.runner=null;this.asked=-1;this.grumble=-9
  this.plan(from)
 }
 plan(i){
  const st=stops[i];if(!st)return
  if(this.trip){this.due=(this.trip.at+this.trip.stops[i])*60-this.clock0;return}
  // Street limits, bends and an average wait at the lights make up the timetable.
  let t=0;for(let s=this.bus.s;s<st.s;s+=10)t+=10/Math.min(main.limitAt(s)/3.6*.80,main.ease[Math.round(s)]);t+=signals.filter(l=>l.s>this.bus.s&&l.s<st.s).length*11;t+=crossings.filter(c=>c.s>this.bus.s&&c.s<st.s).length*4.5
  this.due=this.time+(t+(i===this.first?14:22))/this.weather.pace
 }
 // The stop that is served after stop `i`.
 after(i){return this.job?this.job.halts.find(h=>h>i)??this.last+1:i+1}
 goal(i){return Math.min(this.last,i+1+Math.floor(this.random()*9))}
 get aboard(){return this.flow?this.flow.aboard:this.load.length}
 say(type,data={}){this.events.push({type,...data})}
 lose(kind,n){this.faults[kind]++;this.score=Math.max(0,this.score-n);this.say(kind,{points:n})}
 get stop(){return this.i<=this.last?stops[this.i]:undefined}
 get limit(){return this.bus.free?this.bus.free.lane?.limit||30:main.limitAt(this.bus.s)}
 // Turned off the line, on the battery.
 get away(){return !!this.bus.free}
 get left(){return this.stop?this.stop.s-this.bus.s:Infinity}
 get stops(){return stops}
 get atStop(){return !!this.stop&&!this.away&&this.left<zone.before&&this.left>-zone.after&&this.bus.v<.05&&this.bus.gap<reachable}
 // Time of day in seconds, and when the trolley is to leave a stop, in minutes of the day.
 get clock(){return this.clock0+this.time}
 leaves(i=this.i){return this.trip&&i<=this.last&&(!this.job||this.job.halts.includes(i))?this.trip.at+this.trip.stops[i]:null}
 // Seconds behind the timetable that count: bad weather is an excuse.
 // The real timetable of line 5 is tighter than its lights and limits allow here, so more of the delay is forgiven the longer it lasts.
 // So is line 16's, towards Tallinn-Väike on Sunday evenings above all.
 get behind(){if(this.job)return this.time-this.due-30-(this.excuse||0);return this.time-this.due-(this.trip?30+this.time*(1/this.weather.pace-1+slack+this.brisk):0)-(this.excuse||0)}
 // Seconds too early to leave the stop the trolley stands at. A group that is on board may go at once.
 get ahead(){return this.trip&&!this.job&&this.i<this.last?this.due-this.time:0}
 get light(){return signals.find(l=>l.s>this.bus.s-.5)}
 toggleDoors(){
  if(this.phase==='over'||this.phase==='crash')return
  if(this.tow&&this.tow.stage!=='leave'&&!(this.tow.stage==='out'&&this.board<=0))return this.say('tow-wait')
  if(this.doors==='open'){
   if(this.board>0)return this.say('boarding')
   this.doors='closing';this.say('close')
   // Nobody may leave well before the time on the board at the stop.
   if(!this.elsewhere&&this.ahead>60){this.score=Math.max(0,this.score-1);this.faults.early=(this.faults.early||0)+1;this.say('early',{points:1})}
   if(this.runner?.state==='coming'){this.runner.state='left';this.score=Math.max(0,this.score-1);this.mood=Math.max(0,this.mood-5);this.say('left')}
   return
  }
  if(this.doors!=='closed')return
  if(this.bus.v>.05)return this.say('rolling')
  if(!this.atStop)return this.openElsewhere()
  this.doors='opening';this.say('open');if(this.bus.way<0)this.bus.toggleWay()
  const gap=Math.max(this.bus.gap,this.bus.tailGap),late=this.behind
  const mark={name:this.stop.name,gap,nose:this.bus.gap,off:this.left,late,points:0}
  if(gap>.6)mark.points+=Math.min(4,Math.round((gap-.6)*3)+1)
  if(this.left>9||this.left<-6)mark.points+=1
  if(late>30)mark.points+=2
  this.score=Math.max(0,this.score-mark.points);this.marks.push(mark);this.say('mark',mark)
  // Who gets off here, who gets on, and now and then somebody who is still running.
  const before=this.load.length,ends=this.i===this.last,h=this.job&&served(this.job,this.i),photo=h?.look?before:0,into=ends?0:h?photo||h.on||0:waiting(this.i)
  this.load=ends?[]:h?this.load.slice(photo||h.off||0):this.load.filter(d=>d>this.i);const out=before-this.load.length
  for(let k=0;k<into;k++)this.load.push(h?this.last:this.goal(this.i));if(!photo)this.carried+=into
  this.flow=new Flow(before,out,into,(gap>.6?1.35:1)*(this.job?.slow||1),Math.abs(this.left)+(railed?Math.max(0,this.stop.kerb-2):0),photo?h.look:0);this.photo=!!photo;this.board=this.flow.end
  this.runner=!ends&&(!h||h.on)&&this.random()<.4?{state:'coming',at:this.flow.end+1.5+this.random()*3.5}:null
  if(late>60&&this.i-this.grumble>2){this.grumble=this.i;this.mood=Math.max(0,this.mood-6);this.say('late')}
  this.say('flow',{stop:this.i,out,into})
 }
 toggleGear(){
  if(this.phase!=='drive')return
  if(railed)return this.say('gear-rail')
  if(this.doors!=='closed')return this.say('gear-doors')
  this.say(this.bus.toggleWay()?'gear-moving':this.bus.way<0?'reverse':'forward')
 }
 // Standing anywhere else the doors open too. Nobody gets on, but whoever wanted the
 // stop just ahead may hop off if the pavement is beside them.
 openElsewhere(){
  const near=this.stop&&this.left<90&&this.left>-60&&this.bus.gap<reachable,before=this.load.length
  if(near&&!this.job)this.load=this.load.filter(d=>d>this.i)
  const out=before-this.load.length;this.elsewhere=true;this.runner=null
  this.flow=new Flow(before,out,0,1);this.board=this.flow.end;this.doors='opening';this.say('open');if(this.bus.way<0)this.bus.toggleWay()
  this.say('flow',{stop:-1,out,into:0});this.say(this.stop&&this.left<zone.before&&this.left>-zone.after?'fargap':'elsewhere')
 }
 // People on the pavement had to jump out of the way, or only just got away.
 scare(hit){
  const b=this.bus;if(this.phase!=='drive'||this.time<(this.calmed??-1))return
  this.calmed=this.time+(hit?3:6);this.mood=Math.max(0,this.mood-(hit?25:8));this.foot=true;this.strikes=hit?4:(this.strikes||0)+1.2;if(hit){b.v=0;b.a=0}
  this.lose(hit?'person':'scare',hit?20:5)
 }
 // Off the line the timetable waits. One-way streets and the end of the mapped ones are pointed out.
 stray(dt){
  if(!this.job)this.due+=dt
  const a=this.astray??={i:this.i,lost:0,wrong:0,told:null},q=this.bus.free,moving=this.bus.v>1.2&&this.bus.way>0
  a.lost=q.lost?a.lost+dt:0;if(a.lost>1&&!(this.time<a.quiet)){a.quiet=this.time+14;this.say('edge')}
  a.wrong=q.wrong&&moving&&Math.abs(q.off)<q.lane.wide/2?a.wrong+dt:0;if(a.wrong>1.6&&a.told!==q.lane.name){a.told=q.lane.name;this.lose('oneway',3)}
  if(!q.wrong&&a.wrong===0&&moving&&q.lane&&q.lane.name!==a.told)a.told=null
 }
 // Back on the line: the plan goes on from the next stop that still lies ahead.
 rejoin(){
  if(this.job){this.astray=null;this.say('back',{skipped:0});return}
  const was=this.i;while(this.i<this.last&&this.left<-4)this.i=this.after(this.i)
  const n=this.i-was;if(n){this.mood=Math.max(0,this.mood-4*n);if(this.trip){const late=Math.max(0,this.behind);this.plan(this.i);this.excuse=(this.excuse||0)+Math.max(0,this.behind-late)}else this.plan(this.i);this.asked=-1}
  else if(!this.trip)this.due=Math.max(this.due,this.time+Math.max(0,this.left)/7)
  this.astray=null;this.say('back',{skipped:n})
 }
 // Help for a trolley that can't go on: see tow.js.
 callHelp(){if(this.phase==='drive'&&!this.tow)callTow(this)}
 // Everybody gets off, wherever the trolley stands.
 empty(){
  if(this.job)this.failed=true
  const n=this.load.length;this.load=[];this.runner=null;this.elsewhere=true;if(this.doors==='open')this.door=1
  this.flow=new Flow(n,n,0,1);this.board=this.flow.end;if(this.doors!=='open'){this.doors='opening';this.say('open')}
  this.say('flow',{stop:-1,out:n,into:0})
 }
 // The tram has sand where the trolley has poles.
 sand(){if(this.phase!=='drive'||!railed)return;const why=this.bus.sand();this.say(why?'sand-'+why:'sand')}
 togglePoles(){
  if(railed)return this.sand()
  if(this.phase!=='drive'||!poled)return
  if(this.tow&&this.tow.stage!=='leave')return this.say('tow-wait')
  const why=this.bus.togglePoles()
  this.say(why?'pole-'+why:this.bus.poles)
 }
 // After a collision the trolley is replaced on the road a little further back.
 recover(){
  if(railed)return this.rerail()
  const b=this.bus,s=clamp(b.s-25,40,main.length-40),astray=this.away
  for(const c of this.traffic.cars)if(c.path===main&&Math.abs(c.s-s)<45){c.s=s+50+c.id*9;c.v=0}else if(c===this.crash?.car)this.traffic.leave(c)
  if(this.crash?.car.tram)Object.assign(this.crash.car,{away:true,rest:30})
  if(shared)this.traffic.trams.clear(main,s)
  drop(this);this.tow=null;b.place(s);if(poled&&!wired){b.poles='down';b.lift=0}this.phase='drive';this.crash=null;if(astray)this.rejoin()
 }
 // The same for a tram: back a little, with the rails and the street beside them cleared.
 rerail(){
  const b=this.bus;b.place(clamp(b.s-22,78,main.length-10));const [x,y]=b.point(8)
  for(const c of this.traffic.cars)if(!c.away&&(c===this.crash?.car||c.path&&Math.hypot(c.path.at(c.s)[0]-x,c.path.at(c.s)[1]-y)<42))this.traffic.leave(c)
  if(this.crash?.car.tram)Object.assign(this.crash.car,{away:true,claims:[],rest:30})
  this.sway=0;this.calm=this.time+4;this.phase='drive';this.crash=null
 }
 step(dt,input){
  if(this.phase==='over')return
  this.time+=dt
  const b=this.bus
  if(this.phase==='crash'){this.traffic.step(dt,this.time,onStreet(b));return}
  if(this.tow){
   if(towing(this,dt))return
   if(this.tow?.stage==='out'&&this.doors==='open'&&this.board<=0&&this.flow.t>this.flow.end+.6){this.doors='closing';this.say('close')}
  }
  // A bus kneels to the kerb at a stop, and has to stand up again before it goes.
  if(kit.kneels){const down=this.doors!=='closed'&&this.doors!=='closing'&&!this.elsewhere?1:0,was=this.kneel||0;this.kneel=clamp(was+(down?dt/1.3:-dt/1.7),0,1);if(down&&!was)this.say('kneel');if(!down&&was===1)this.say('rise')}
  const locked=!!this.tow&&this.tow.stage!=='leave'||this.doors!=='closed'||b.poles==='raising'||b.poles==='lowering'||this.kneel>.15
  b.hold=!!this.stop&&!this.away&&this.left<zone.before&&this.left>-zone.after
  const start=b.s,stopped=held(this),use=locked||stopped===1?{...input,gas:0,brake:Math.max(input.brake,b.v>.01?1:0),hold:true}:stopped?{...input,gas:0,brake:Math.max(input.brake,stopped)}:input
  if(b.box&&this.atStop)b.box.held=true
  if(railed){b.opened=this.doors!=='closed';if(input.sand)this.sand()}
  let off=false
  for(const e of b.step(dt,use)){
   if(e==='derail'){off=true;continue}
   if(e==='curb')this.lose('curb',this.away?1:3)
   else if(e==='dewired')this.lose('dewired',8)
   else if(e==='wall'||e==='tree'||e==='post'||e==='parked'){this.mood=Math.max(0,this.mood-8);this.lose(e,e==='wall'||e==='parked'?8:5)}
   else if(e==='away'){this.astray={i:this.i,lost:0,wrong:0,told:null};this.say('away')}
   else if(e==='back')this.rejoin()
   else this.say(e)
  }
  if(this.away)this.stray(dt)
  // Joints, puddles and stop lines only matter on the way forward.
  const before=b.way<0?b.s:start
  // The springs answer each wheel that meets a joint, a cover or a hole.
  const R=this.ride
  for(const [back,sign] of [[axles[0],-1],[axles[1],1]]){
   const {hit,kind}=this.away?{}:railed?seams(before-back,b.s-back):blows(before-back,b.s-back,b.off)
   if(hit&&b.v>.6){
    const force=hit*Math.min(1,b.v/11);R.v-=force*.3;R.pv+=sign*force*.045;this.say('bump',{force})
    if(kind==='hole'&&sign<0&&b.v>7){this.mood=Math.max(0,this.mood-5);this.say('pothole')}
   }
  }
  // A pothole is pointed out early enough to steer around it without a jerk.
  if(b.way>0&&b.v>6&&!this.away&&!railed){
   const h=hazard(b.s+8,b.s+clamp(b.v*6.5,50,110),s=>guide(s)+b.off-guide(b.s))
   if(h&&!(h.s<=this.warnedAt)){this.warnedAt=h.s;this.say('hole-ahead',{side:h.side})}
  }
  // Water thrown up by the front wheels, and whoever is waiting beside it.
  if(this.weather.wet>.5&&b.v>1.5&&!railed){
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
  if(this.flow&&this.doors==='open'){
   // Asked to move down inside, people get on faster.
   const pace=this.flow.hurry&&this.board>0?1.45:1;this.flow.t+=dt*pace
   if(this.board>0){this.board-=dt*pace;if(this.board<=0&&!this.elsewhere)this.say(this.runner?.state==='coming'?'runner':'ready')}
   if(this.runner?.state==='coming'&&this.flow.t>=this.runner.at){this.runner.state='in';this.load.push(this.goal(this.i));this.carried++;this.flow.base++;this.board=.9;this.mood=Math.min(100,this.mood+6);this.say('saved')}
  }
  if(this.stop&&this.left<230&&this.asked!==this.i&&!this.job&&this.load.some(d=>d<=this.i)){this.asked=this.i;this.say('request')}
  if(this.doors==='closing'){
   this.door=Math.max(0,this.door-dt/1.6)
   if(!this.door){
    this.doors='closed';this.flow=null
    if(this.elsewhere)this.elsewhere=false
    else{
     this.i=this.after(this.i)
     if(!this.stop){this.phase='over';this.say('over');return}
     this.plan(this.i);this.say('depart',{to:this.i})
    }
   }
  }
  if(this.loose){
   if(this.stop&&this.left<-32&&!this.away&&this.by!==this.i){this.by=this.i;this.say('passed')}else if(this.left>0)this.by=-1
   if(this.stop&&this.doors==='closed'&&this.time-this.due>patience){this.failed=true;this.phase='over';this.say('over');return}
  }else if(this.stop&&this.left<-32&&!this.tow&&!this.away){this.lose('missed',6);if(this.job)this.failed=true;this.i=this.after(this.i);if(!this.stop||this.failed){this.phase='over';this.say('over');return}this.plan(this.i)}
  // Rules of the road.
  this.walkers.step(dt,railed?{bus:b.shade,traffic:this.traffic}:this);if(railed){const u=b.shade,was=this.along??u.s;if(Math.abs(u.off)<beyond&&this.walkers.passed(was,u.s,u.off))this.lose('yield',5);this.along=u.s}else if(!this.away&&this.walkers.passed(before,b.s,b.off))this.lose('yield',5)
  // The same goes for the open doors of a tram without a platform; the time that one keeps us waiting is not held against anybody.
  if(shared&&!this.away){
   if(this.traffic.trams.passed(before,b)){this.faults.yield++;this.score=Math.max(0,this.score-5);this.say('yield-tram',{points:5})}
   for(const t of this.traffic.trams.list)if(t.tell){t.tell=false;this.say('tram-doors')}
   if(this.doors==='closed'&&this.traffic.trams.held(b)){this.excuse=(this.excuse||0)+dt;this.behindTram=(this.behindTram||0)+dt}
  }
  if(!this.away)for(const l of signals)if(before<=l.s&&b.s>l.s&&aspect(l,this.time)==='red'&&aspect(l,this.time-.7)==='red')this.lose('red',15)
  if(b.v*3.6>(this.away?this.limit:Math.max(this.limit,main.limitAt(b.s-25)))+5){this.over+=dt;if(this.over>2){this.over=-6;caught(this,b.v*3.6-this.limit);this.lose('speed',3)}}else this.over=Math.max(0,this.over-dt)
  // What the passengers feel. Everyone can brace for a steady push below about 2.1 m/s², or 2.6 when braking;
  // above it, and on a sudden change, they are thrown about.
  this.still=b.v<.3&&this.doors==='closed'?(this.still||0)+dt:0
  const warned=this.time<(this.braced??-1)?.72:1,push=Math.hypot(b.a/(b.a>0?2.1:2.6),b.lateral/2.1)*warned
  this.sway+=(push-this.sway)*Math.min(1,dt*6);this.thrown=(this.thrown||0)+(b.a-(this.thrown||0))*Math.min(1,dt*6)
  if(this.sway>1&&this.time>this.calm){
   const kind=Math.abs(b.lateral)/2.1>Math.abs(this.thrown)/2.3?'bend':this.thrown>0?'launch':'brake',hard=this.sway>1.45
   this.calm=this.time+3.2;this.shook=this.time;this.faults.rough++;this.score=Math.max(0,this.score-(hard?3:1));this.mood=Math.max(0,this.mood-(hard?15:8));this.say('jolt',{kind,hard,points:hard?3:1})
  }
  // A stamp on either pedal takes the feet from under some of those who stand.
  const along=Math.abs(this.thrown)/2.3>Math.abs(b.lateral)/2.1
  if(along&&this.aboard>1&&this.sway>(this.thrown>0?1.04:1.4)&&this.time>(this.braced??-1)&&!(this.time-this.fall?.time<7)){this.fall={time:this.time,ahead:(this.thrown>0?-1:1)*b.way};this.mood=Math.max(0,this.mood-6)}
  this.mood=Math.min(100,this.mood+dt*.35)
  // Nobody chases a tram: a fast one only loses points.
  if(!railed)police(this,dt);this.traffic.step(dt,this.time,onStreet(b));this.riders.step(dt,this)
  if(!this.tow&&!this.away){const near=this.riders.struck(onStreet(b));if(near)this.scare(near>1)}
  const hit=this.tow?null:off?{car:{derail:true,v:0,length:0},along:0,side:Math.sign(b.lateral)}:this.traffic.hit(onStreet(b))
  if(hit){this.phase='crash';this.crash={...hit,speed:Math.max(b.v,hit.car.v),time:this.time};b.v=0;hit.car.v=0;this.lose('crash',25)}
 }
}
// Goes round a rider on the roadway: moves over by `aim` in good time, stays there until the tail is past and comes back.
// Returns the rider that still has to be followed, if any.
function overtake(g){
 const b=g.bus,R=g.riders,dt=clamp(g.time-(g.leant??g.time),0,.1);g.leant=g.time;if(!R||b.free||b.way<0)return null
 let r=R.ahead(b,0),want=0
 const past=g.passing;if(past&&(past.away||past.way||past.foot||past.path!==main||past.s<b.tail.s-2.4))g.passing=null
 const need=q=>Math.min(0,-(1.02-R.clearance(q,0)))
 if(!g.passing&&r&&r.s-b.s<34&&around(g,r,need(r)))g.passing=r
 // Somebody came into the lane beside before the nose was there: it stays behind after all.
 if(g.passing&&g.passing.s>b.s+1&&!around(g,g.passing,need(g.passing),true))g.passing=null
 // Beside them it stays as far out as it is: the tail cuts in behind the nose.
 if(g.passing)want=g.passing.s<b.s+1?Math.min(need(g.passing),b.aim):need(g.passing)
 // Several in a row: nobody who is still alongside gets the side of the bus, nor who is so near that it is still too fast to fall in behind. Whoever comes up from behind does not push it out, but it does not cut in on them either.
 g.abreast=false;for(const q of R.list)if(!q.away&&!q.way&&q.path===main&&!(q.foot&&q.side>.5)&&q.s>b.tail.s-1.4-Math.max(0,q.v-b.v+1)*2.5&&q.s<b.s+(b.v>q.v+1?4+(b.v-q.v)**2/3:1)){want=Math.min(want,Math.max(b.aim,need(q)));g.abreast=true}
 if(want||g.passing||g.leaning){g.leaning=true;b.held=false;b.aim+=clamp(want-b.aim,-.75*dt,.6*dt);if(!want&&!g.passing&&b.aim>-.04)g.leaning=false}
 return R.ahead(b,Math.max(want,b.aim,b.off-guide(b.s)))
}
function around(g,r,aim,going=false){
 // Somebody slowed down for a moment is soon back at their own pace.
 const b=g.bus,u=r.foot?r.v:Math.max(r.v,r.pace*.9),V=Math.min(g.limit/3.6*.9*g.weather.pace,Math.max(b.v,u+3.4)),rel=V-u;if(rel<1.2)return false
 let last=r;for(const q of [...g.riders.road].sort((p,q)=>p.s-q.s))if(q.path===main&&q.side<.5&&q.s>last.s&&q.s-last.s<16)last=q
 const T=(last.s-b.s+b.length+4)/rel,end=last.s+Math.max(last.v,u)*T+b.length+6
 if(!going&&(g.stop&&g.left>-2&&b.s+g.left<end+16||T>16))return false
 for(const l of signals)if(l.s>b.s-1&&l.s<end&&(!going||aspect(l,g.time)!=='green'))return false
 for(let s=b.s;s<Math.min(end+18,main.length-20);s+=7)if(main.open(s)<2||main.value(main.swing,s)>.14||guide(s)+aim-1.275<-main.halfAt(s)+.5)return false
 if(shared&&g.traffic.trams.taken(main,end,end-b.s+b.length,s=>guide(s)+aim-.35))return false
 const people=g.walkers?.ahead(b.s,b.off);if(people!=null&&people<end)return false
 // Whoever waits in the lane beside for a gap to turn, or comes out of a side street into it, is on a way of their own by then.
 if(g.traffic.cars.some(c=>{if(c.away||!c.branch)return false;const {at}=g.traffic.pose(c);if(Math.hypot(at[0]-b.x,at[1]-b.y)>end-b.s+22)return false;const q=main.project(...at);return q.s+c.length/2>b.s-1&&q.s-c.length/2<end+3&&q.off<guide(q.s)+1&&q.off+c.length/2>guide(q.s)+aim-2.6}))return false
 // The lane beside: nobody in it, nobody coming up in it faster.
 return !g.traffic.cars.some(c=>!c.away&&c.path===main&&c.k+c.drift>.35&&c.k+c.drift<1.9&&c.s>b.tail.s-(going?1:5)-Math.max(0,c.v-b.v)*(going?1.5:3.5)&&!(c.s-c.length>end-8&&c.v>r.v+1)&&!(c.s-c.length>r.s+3&&c.v>V-.5))
}
// Drives the section by itself: used by the tests and by the demonstration mode.
export function autopilot(g){
 if(railed)return drive(g)
 const b=g.bus,out={gas:0,brake:0,turn:0}
 if(g.doors==='open'&&g.board<=0){if(!g.elsewhere&&g.ahead>(shared&&g.traffic.trams.queued?.(b)?34:25))return out;if(g.runner?.state!=='coming')g.toggleDoors();return out}
 if(g.doors!=='closed')return {...out,brake:1}
 const pending=g.stop&&g.atStop
 if(pending&&Math.abs(g.left)<1.5){
  // The poles come down at the last stop before the wire ends.
  const next=stops[g.after(g.i)],over=wireAt(b.poleAt),gone=over&&endsEarly(over)&&(!next||next.s>over[1]-30)
  if(b.v<.05&&b.underWire&&(b.poles==='down'&&!gone||b.poles==='up'&&gone)){g.togglePoles();return {...out,brake:1}}
  if(b.poles==='raising'||b.poles==='lowering')return {...out,brake:1}
  g.toggleDoors();return {...out,brake:1}
 }
 let room=g.stop?g.left:200,hard=.55
 const l=g.light;if(l){const c=aspect(l,g.time),d=l.s-b.s;
  // On amber: stop if that is easy, or if the line can't be reached in time and the brakes allow it.
  // Downhill a long bus on line 2 needs more road for that (the lights below Sossimägi): if it can't stop, it still gets over in the 3 s of amber.
  const past=town==='2'&&kit.hitch&&c==='amber'&&b.grade<0&&g.halting!==l.s&&d<b.v*2.9&&d<b.v*b.v/(Math.min(5.4,g.weather.grip*1.54)+b.grade*20);
  const late=c==='amber'&&d>b.v*2.5&&d>b.v*b.v/(narrow?5.4:4.4);if(c!=='green'&&!past&&(c!=='amber'||d>b.v*b.v/3.4||late||g.halting===l.s)&&d>-.4){room=Math.min(room,d-1-(town==='10'&&b.grade<-.04?1.6:0));g.halting=l.s;const firm=town==='5'||town==='73'||town==='34'&&kit.hitch||town==='10'||narrow;if(d<b.v*b.v/2.5)hard=firm&&d<b.v*b.v/3||town==='16'&&d<b.v*b.v/4?.85:.68}else if(c==='green')g.halting=0}
 const people=g.walkers?.ahead(b.s,b.off);if(people!=null&&(b.v<.5||people-b.s>b.v*b.v/4.2))room=Math.min(room,people-b.s)
 for(const c of g.traffic.cars)if(!c.away&&c.path===main&&c.s>b.s+2.5&&c.s-b.s<90&&(main.value(main.swing,b.s+5)>.35&&c.s-c.length<b.s+3||Math.min(Math.abs(main.drive(c.s,c.k+c.drift)-b.off),Math.abs(main.drive(c.s+6,c.k+c.drift)-guide(c.s+6)-b.off+guide(b.s)))<2.45))room=Math.min(room,Math.max(0,c.s-c.length-b.s-3))
 // A car just ahead in a lane that is about to end comes over in front of a bus: cars reckon with the same 28 m.
 // On line 36 three lanes become two and ours is the right one: a car from the third goes into the second, not in front of us.
 // One that has stopped before a bend with its tail still beside us waits there until we are past (cars.js): it does not come over, and we would wait for each other.
 const lets=c=>c.v<.2&&c.s-c.length<=b.s+1&&main.early?.some(([from,,n,line])=>line&&c.k>=n&&c.s>from-15&&c.s<line+.5)
 for(const c of g.traffic.cars)if(!c.away&&c.path===main&&c.s>b.s+3&&c.s-b.s<24&&!(town==='16'&&c.turn)&&!lets(c)&&c.k>main.open(c.s+28)-1&&main.open(c.s+28)>0&&!(town==='36'&&Math.abs(main.drive(c.s+28,main.open(c.s+28)-1)-guide(c.s+28))>2.6))room=Math.min(room,Math.max(0,c.s-c.length-b.s-3))
 // Riders: behind them, or round them where the next lane is really free.
 const rider=overtake(g);if(rider)room=Math.min(room,Math.max(0,rider.s-3.6-b.s))
 // Where 70 is allowed a car can stop too near for the gentle brake (line 2: Järvevana tee, Tartu mnt past the airport).
 if(narrow&&g.traffic.cars.some(c=>!c.away&&c.v<2&&c.path===main&&c.s>b.s&&Math.abs(c.s-c.length-b.s-3-room)<.01)&&b.v>8&&room<b.v*b.v/3.6)hard=clamp(b.v*b.v/2/Math.max(1,room)/3,.55,.95)
 // On lines 16 and 40, and with a long bus on lines 2, 34, 73 and 10, it does not go alongside a car that has stopped or crawls in a tight bend: there is no room for both.
 // Nor does any other bus where the bend is so tight that its tail sweeps over the next lane.
 const near=town==='16'||town==='40'||town==='42'||(town==='73'||town==='2'||town==='34'||town==='10')&&kit.hitch,bent=c=>town==='16'?.4:town==='42'&&c.length>7?.055:near?.2:.35
 for(const c of g.traffic.cars)if(!c.away&&c.path===main&&c.v<(near?4:1.5)+(town==='42'&&c.length>7&&c.s-c.length<b.s+4?b.v:0)&&c.k+c.drift>.3&&(c.s-c.length>b.s+1||town==='42'&&c.length>7&&c.s>b.s+1)&&c.s-b.s<(near?45:30)&&(main.value(main.swing,c.s-c.length/2)>bent(c)||town==='42'&&c.length>7&&c.s-c.length<b.s+4&&[12,24,36].some(d=>main.value(main.swing,c.s-6+d)>.055||Math.abs(main.lane(c.s+d,0)-main.lane(c.s+d-8,0))>Math.min(.42,5/Math.max(1,b.v)))||town==='42'&&c.length>7&&Math.abs(main.lane(c.s,0)-main.lane(c.s-8,0))>.42))room=Math.min(room,Math.max(0,c.s-c.length-b.s-3))
 // Where the two do not fit side by side it stays behind a car in the next lane that has stopped there or goes no faster than itself.
 if(pinch.length)for(const c of g.traffic.cars)if(!c.away&&c.path===main&&c.v<Math.max(4,b.v+1)&&c.k+c.drift>.3&&c.s-c.length>b.s+1&&c.s-b.s<45&&pinch.some(p=>p>c.s-c.length-3&&p<c.s+(c.v<.3?2:12)))room=Math.min(room,Math.max(0,c.s-c.length-b.s-3))
 // One beside it with its nose in front goes first: it waits before the narrow place until that one is through.
 if(pinch.length)for(const c of g.traffic.cars)if(!c.away&&c.path===main&&c.k+c.drift>.3&&c.s>b.s&&c.s-c.length<=b.s+1){const p=pinch.find(p=>p>c.s-c.length-2&&p<c.s+(c.s>b.s+3?12:2));if(p)room=Math.min(room,Math.max(0,p-4-b.s))}
 // A tram in our lane, or the open doors of one whose passengers cross it.
 if(shared){const r=g.traffic.trams.room?.(b);if(r)room=Math.min(room,Math.max(0,r.d))}
 // Anything that turns across our half of the street, or a tram on its way over.
 // Also whoever is still where our turn goes through the oncoming lane.
 // And a car that is still over the line on its way round a rider, and a rider who turns off but is not out of our way yet.
 const before=room,turning=cuts.some(c=>c[1]-b.s>-6&&c[1]-b.s<40)
  // On line 36 also the queue to the lights in the lane that we leave for the bus park.
  ||both&&outward&&b.s>both.end-60
 const over=g.traffic.boxes(b.x,b.y,75).filter(q=>q.of.branch||q.of.tram||q.of.bike&&q.of.way||(turning||q.of.veer>.2)&&q.of.path===opp);for(const t of g.traffic.trams.list)if(!t.away)for(const m of t.going)if(m.path===main){const d=m.lo-3.5-b.s;if(d>-3)room=Math.min(room,Math.max(0,d))}
 // Nor does it set off in front of somebody who has been let go and is already on the way over.
 for(const q of over)if(q.of.branch)q.of.branch.meets.forEach((m,i)=>{const c=q.of,d=m.lo-2.5-b.s;if(m.path===main&&c.go>=i&&c.s>m.from-(c.v<.3?3:b.v<2.5?18:clamp(c.v*1.5+3,3,14))&&c.s<m.to+c.length&&d>-2)room=Math.min(room,Math.max(0,d))})
 const lean=g.passing?b.aim:0;if(over.length)for(let d=1;d<60;d+=2){const [x,y]=main.at(b.s+d,guide(b.s+d)+lean+(b.off-guide(b.s)-lean)*Math.max(0,1-d/25));if(over.some(q=>inside(q,x,y,q.of.v<.2&&town!=='10'||q.of.bike?q.of.tram?1.55:1.42:1.75))){room=Math.min(room,Math.max(0,d-3.5));break}}
 // In a bend it runs wider than its line: what stands right before its real corners counts too.
 if(over.length){const [x0,y0]=b.point(0),c=Math.cos(b.h),n=Math.sin(b.h);for(let f=.5;f<Math.min(3.5,.7+b.v*b.v/3);f+=.6)for(const w of [-1.3,-.65,0,.65,1.3])if(room&&over.some(q=>q.of.v<.5&&inside(q,x0+c*f-n*w,y0+n*f+c*w,.12))){room=0;if(f<1.2)hard=.85}}
 // What the gentle brake no longer manages: only for these, not for a car that moves over in front of us as everywhere.
 if(room<before&&b.v>1){const need=b.v*b.v/2/Math.max(.3,room);if(need>1.7)hard=Math.max(hard,clamp(need/3,.6,.85))}
 if(both&&turning&&b.v>4&&room<b.v*b.v/3.6)hard=clamp(b.v*b.v/2/Math.max(1,room)/3,.55,.95)
 const slow=g.weather.pace,firm=Math.min(1,.45+g.weather.grip/10);let top=Math.min(g.limit,main.limitAt(b.s+12))/3.6*.95*slow
 for(let d=0;d<48;d+=3){const e=main.ease[Math.min(main.length,Math.round(b.s+d-3))];if(e<top)top=Math.min(top,Math.hypot(e*Math.min(1,.4+g.weather.grip/8),Math.sqrt(2*.8*firm*Math.max(0,d-2))))}
 // Too near an amber light to stop: over it at the same speed, also where a lower limit begins.
 if(narrow&&l&&!g.halting&&aspect(l,g.time)==='amber'&&l.s-b.s<b.v*3.2)top=Math.max(top,b.v)
 // Downhill to the lights at Kadaka puiestee (line 10) the brakes also carry the slope.
 const down=town==='10'?Math.min(0,b.grade)*7:0,safe=Math.min(top,Math.sqrt(Math.max(0,2*(.95*Math.min(1,.45+g.weather.grip/10)+Math.max(-.5,down))*(room-.25))))
 // Kalasadama, and the slope below Kadaka puiestee on line 10, climb so steeply that a full bus does not set off there with a light foot.
 if(b.v<safe-.5)out.gas=b.v<6&&!((town==='73'||town==='10')&&b.grade>.05)?.6:.85;else if(b.v>safe)out.brake=clamp((b.v-safe)*.5+.35,0,hard)
 if(room<.4&&b.v<.6)out.brake=town==='10'&&b.grade<-.04?.8:.4
 // In to the kerb, but not while a rider is still alongside.
 if(g.stop&&!g.passing&&!g.abreast&&!hugs(g.stop.s)&&g.left<40&&g.left>-2&&b.v>.5&&Math.abs(main.curvature(b.s))<(g.left<12?.02:town==='36'?.017:.012)&&(!narrow||Math.abs(Math.sin(b.h-main.heading(b.s)))<.12)){const need=b.gap-(main.halfAt(b.s)<2?narrow?.36:.46:.24),slide=b.v*Math.sin(main.heading(b.s)-b.h);if(need-slide*.9>.05)out.turn=clamp((need-slide*.9)*.5,.03,.3)}
 return out
}
