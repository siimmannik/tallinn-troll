// Trams that share the street with a bus line (tools/liiklus.py, key `along`): two tracks, one each way,
// partly in a lane of the carriageway. They keep to our lights, their own stops and the real timetable of
// lines 3 and 4. Everything here is told by metres along the two carriageways, so any line with such data can use it.
import {street as main,across as opp,outward,streetSignals as signals,acrossSignals as oppSignals,aspect,clamp,guide} from './road.js'
import {along,branches} from './branches.js'
import {departures} from './timetable.js'
import {joints,inside,LONG} from './trams.js'
export const CAR=2.45,BUS=2.8
const EACH=2,PACE=5.2,REACH=14
// For each carriageway: how far to the side the middle of the track lies at each metre, and which metre of the track that is.
const beside=(way,path)=>{
 const off=new Float32Array(path.length+2).fill(NaN),at=new Float32Array(path.length+2),over=[];let q=null,now=null
 for(let s=0;s<=way.length;s++){
  const [x,y]=way.at(s);if(!q||Math.abs(q.off)>25){if(s%20&&q)continue;q=path.project(x,y)}else q=path.project(x,y,q.s)
  if(Math.abs(q.off)>REACH||q.s<1||q.s>path.length-1){now=null;continue}
  if(Math.cos(way.heading(s)-path.heading(q.s))>.7){const i=Math.round(q.s);for(const k of [i-1,i,i+1])if(k>=0&&(k===i||isNaN(off[k]))){off[k]=q.off;at[k]=s}now=null}
  // The other way round it can only cut across: from `a` to `b` along the track, `lo` to `hi` along the street.
  else if(Math.abs(q.off)<path.halfAt(q.s)+.3){if(!now){now={a:s,b:s,lo:q.s,hi:q.s};over.push(now)}now.b=s;now.lo=Math.min(now.lo,q.s);now.hi=Math.max(now.hi,q.s)}else now=null
 }
 for(const m of over){m.lo-=2.5;m.hi+=2.5;m.a-=5;m.b+=5}
 return {off,at,over}
}
export const lines=along?Object.entries(along).map(([name,l])=>{
 const own=!!l.same===!outward?main:opp,sides=new Map([main,opp].map(p=>[p,beside(l.way,p)])),{off,at}=sides.get(own)
 const lights=(own===main?signals:oppSignals).filter(g=>!isNaN(off[Math.round(g.s)])).map(g=>({at:at[Math.round(g.s)],g}))
 // Side streets that go over the track belong to the half of the street next to it.
 for(let i=branches.length;i--;){
  const b=branches[i];let now=null;const found=[];for(let s=0;s<=b.way.length;s++){const [x,y]=b.way.at(s),q=nearest(l.way,x,y);if(q.d<2.2){if(now){now.to=s;now.lo=Math.min(now.lo,q.s);now.hi=Math.max(now.hi,q.s)}else found.push(now={from:s,to:s,lo:q.s,hi:q.s,line:name})}else now=null}
  // A way that runs along the rails is no street for cars.
  if(found.some(r=>r.to-r.from>30)){branches.splice(i,1);continue}
  for(const r of found){
   // It turns off from the lane that it shares with the tram: the tram simply follows it.
   if(b.kind!=='on'&&r.from<=1&&b.path===own)continue
   const m=b.meets.filter(m=>r.to>m.from-13&&r.from<m.to+13).sort((p,q)=>Math.abs(p.from-r.from)-Math.abs(q.from-r.from))[0]
   if(m){(m.rails??=[]).push(r);if(b.kind!=='on'||r.from<m.from){m.from=Math.min(m.from,r.from);m.to=Math.max(m.to,r.to)}}else if(r.to-r.from<20)b.meets.push({path:null,from:r.from,to:r.to,lo:-1e6,hi:-1e6,s:-1e6,rails:[r]})
  }
  b.meets.sort((p,q)=>p.from-q.from)
 }
 const stops=l.stops.map(([s,cross])=>{const q=own.project(...l.way.at(s));return [s,cross&&Math.abs(q.off)<own.halfAt(q.s)+1.2?1:0]})
 return {name,...l,own,sides,lights,stops}
}):[]
function nearest(way,x,y){let d=1e9,s=0;for(let i=0;i<way.x.length;i++){const e=(way.x[i]-x)**2+(way.y[i]-y)**2;if(e<d){d=e;s=i}}return {s:s*way.step,d:Math.sqrt(d)}}
const step=1.35 // how fast people walk
export class StreetTrams{
 // `when` is the second of the day at which the ride begins, `day` which timetable runs.
 constructor(rnd,when=12*3600,day='T'){
  this.rnd=rnd;this.when=when;this.over=[];this.clock=0;this.folk=[]
  this.list=lines.flatMap(line=>Object.entries(line.runs).flatMap(([no,[run,stop]])=>Array.from({length:EACH},()=>({line,no,way:line.way,s:0,v:0,length:LONG,tram:true,street:true,away:true,slowing:0,claims:[],going:[],wait:0,rest:0,m:0,r:0}))))
  // When each of them passes Vabaduse väljak; nobody is exactly on time.
  this.due=lines.map(line=>({line,list:Object.entries(line.runs).flatMap(([no,[run,stop]])=>departures(day,run).map(d=>({no,t:(d.at+d.stops[stop])*60-20+rnd()*70,used:false})).filter(d=>d.t>when-900&&d.t<when+5400)).sort((a,b)=>a.t-b.t)}))
 }
 parts(t){return [0,1,2].map(i=>{const a=t.way.at(t.s-joints[i]),b=t.way.at(t.s-joints[i+1]);return {at:[(a[0]+b[0])/2,(a[1]+b[1])/2],h:Math.atan2(a[1]-b[1],a[0]-b[0]),half:(joints[i+1]-joints[i])/2,wide:1.2}})}
 // Where its front and its back are along a carriageway, or null when it is not beside it.
 span(t,path){
  const c=t.spans??=new Map(),k=c.get(path);if(k&&k.s===t.s)return k.v
  const {off,at}=t.line.sides.get(path);let v=null;const [x,y]=t.way.at(t.s),q=path.project(x,y,k?.near??null),i=Math.round(q.s)
  if(path===t.line.own&&Math.abs(q.off)<REACH+4)v={head:q.s,tail:path.project(...t.way.at(t.s-LONG),q.s-20).s}
  c.set(path,{s:t.s,v,near:Math.abs(q.off)<REACH+4?q.s:null});return v
 }
 // The first metre from `a` to `b` where the track lies in the way of something at `side(s)`.
 meet(line,path,a,b,side,room){const {off}=line.sides.get(path);for(let s=Math.max(0,Math.floor(a));s<=b&&s<path.length;s++)if(Math.abs(off[s]-side(s))<room)return s;return null}
 // How far anything on a carriageway may go on account of the trams: [place, speed of what is there], the nearest of them.
 // `side` tells where it will be from side to side, `length` how long it is and `room` how far apart the middles have to stay.
 bar(path,s,v,length,side,room,grip=5){
  let best=null;const see=(at,lead,t)=>{if(!best||at<best[0])best=[at,lead,t]}
  for(const t of this.list){
   if(t.away)continue
   for(const m of t.line.sides.get(path).over){
    // It cuts across the street: whoever can still stop lets it over.
    if(s<m.lo-1&&m.lo-s<70&&t.s>m.a-9-t.v*5&&t.s-LONG<m.b+1&&m.lo-2.5-s>v*v/Math.min(9,grip*1.6)-1)see(m.lo-2.5,0,t)
   }
   const p=this.span(t,path);if(!p||p.tail-s>90||s-length-p.head>40)continue
   if(t.gate&&s<p.tail+1)see(p.tail-1.5,0,t)
   if(s<p.tail+1){const at=this.meet(t.line,path,Math.max(s,p.tail-1),p.head,side,room);if(at!=null)see(at,at<p.tail+3?t.v:0,t);continue}
   // Beside it or before it: where the lane leads onto the rails, the tram goes first if it is there first.
   if(this.meet(t.line,path,s-1,s+1,side,room)!=null&&s>p.head)continue
   const at=this.meet(t.line,path,s+.5,s+60,side,room);if(at==null)continue
   const mine=Math.max(0,at-s),its=at-p.head
   if(its>0&&(t.dwell>mine/Math.max(3,v)+4||its>t.v*(mine/Math.max(3,v)+2.5)+9))continue
   if(mine>v*v/Math.min(8,grip*1.4)-1)see(at-1,0,t)
  }
  return best
 }
 // Whether a tram is, or soon will be, where a car would come if it changed to another lane.
 taken(path,s,length,side){
  return this.list.some(t=>{if(t.away)return false;const p=this.span(t,path);return !!p&&s>p.tail-7&&s-length<p.head+8+t.v*3.5&&this.meet(t.line,path,Math.max(0,s-length-2),s+12,side,CAR)!=null})
 }
 // Nobody appears in front of one either.
 near(path,s){return this.list.some(t=>{if(t.away)return false;const p=this.span(t,path);return !!p&&s>p.tail-25&&s<p.head+55||t.line.sides.get(path).over.some(m=>s>m.lo-60&&s<m.hi+8&&t.s>m.a-75&&t.s-LONG<m.b+2)})}
 // After a crash our bus is put back on the street: none of them stands there.
 clear(path,s){for(const t of this.list)if(!t.away&&(this.near(path,s)||t.gate))Object.assign(t,{away:true,v:0,dwell:0,gate:false,crew:null,rest:this.clock+30})}
 // Whether the rails that a side street goes over stay free for so many seconds.
 open(m,secs,g){
  return m.rails.every(r=>this.list.every(t=>{
   if(t.away||t.line.name!==r.line||t.s-LONG-1.5>r.hi)return true
   const d=r.lo-t.s;if(d<=1)return false;if(d>150)return true
   for(const {at,g:l} of t.line.lights)if(at>t.s-.5&&at<r.lo){const c=aspect(l,g.time);if((c==='red'||c==='redamber')&&l.cycle-(g.time+l.shift)%l.cycle>secs+1.5)return true}
   if(t.dwell>secs)return true
   return d>6+Math.min(10.5*secs,t.v*secs+.45*secs*secs)
  }))
 }
 // For the driver of our bus: metres to where it has to stop because of a tram. `held` tells that one keeps it waiting.
 room(b){
  if(b.free)return null
  const lane=s=>guide(s)+(b.off-guide(b.s))*Math.max(0,1-(s-b.s)/30),r=this.bar(main,b.s,b.v,b.length,lane,BUS)
  return r&&r[0]-b.s<90?{d:r[0]-3-b.s,v:r[1],t:r[2]}:null
 }
 // One that stands right behind us, waiting for the stop that we share with it.
 queued(b){return this.list.some(t=>{const p=!t.away&&t.line.own===main&&t.wait>3&&this.span(t,main);return !!p&&p.head<b.s-b.length+2&&p.head>b.s-b.length-22&&this.meet(t.line,main,b.s-b.length,b.s,()=>b.off,BUS)!=null})}
 held(b){const r=this.room(b);return !!r&&r.d<14&&b.v<Math.max(3,r.v+1)}
 // The place behind which everybody waits while people get on and off across our lane.
 gates(path){return this.list.filter(t=>!t.away&&t.gate&&t.line.own===path).map(t=>({t,at:this.span(t,path)?.tail??-1e6}))}
 step(dt,g){
  this.clock+=dt;const b=g.bus,now=this.when+this.clock
  // Those that are due come in where they would be by now, out of sight.
  for(const {line,list} of this.due)for(const d of list){
   if(d.used)continue
   const s=line.clock+(now-d.t)*PACE;if(s<LONG+2)break;if(s>line.way.length-40){d.used=true;continue}
   const t=this.list.find(t=>t.away&&t.line===line&&t.no===d.no&&!(t.rest>this.clock));if(!t)continue
   const far=Math.min(this.far(line.way,s,b),this.far(line.way,s-LONG,b));if(far>430||far<(this.clock<1?45:175))continue
   if(this.list.some(o=>!o.away&&o.line===line&&Math.abs(o.s-s)<LONG+25)||!this.empty(line.way,s,g)||this.crossed(line,s,g))continue
   d.used=true;Object.assign(t,{s,v:5,away:false,wait:0,dwell:0,gate:false,next:line.stops.findIndex(p=>p[0]>s+30),spans:null,crew:null})
  }
  for(const t of this.list)if(!t.away)this.drive(t,dt,g)
  this.walk(dt,g)
 }
 far(way,s,b){const [x,y]=way.at(s);return Math.hypot(x-b.x,y-b.y)}
 empty(way,s,g){for(let d=-LONG-6;d<24;d+=3){const [x,y]=way.at(s+d);if(g.boxes(x,y,20).some(q=>inside({wide:1.2,...q},x,y,1.8)))return false}return true}
 // A car that is already on its way over the rails there, from a side street or along the street that the track cuts across.
 crossed(line,s,g){return g.cars.some(c=>!c.away&&line.sides.get(c.path)?.over.some(m=>c.s>m.lo-60&&c.s-c.length<m.hi+2&&s>m.a-75&&s-LONG<m.b+2))||g.cars.some(c=>!c.away&&c.branch?.meets.some((m,i)=>m.rails&&c.go>=i&&m.rails.some(r=>r.line===line.name&&c.s<r.to+c.length+2&&r.hi>s-LONG-12&&r.lo<s+70)))}
 drive(t,dt,g){
  const {way,line}=t,b=g.bus,stop=line.stops[t.next],hold=1.25*Math.min(1,.55+g.grip/14);let room=1e3,hard=0
  t.gate=false
  if(t.dwell>0){
   t.dwell-=dt;room=0;t.gate=!!stop?.[1]&&t.open>.2;t.open=(t.open||0)+dt
   // It does not leave anybody in the middle of the street, but it does not wait for ever for someone who never gets across.
   if(t.dwell<=1.5&&t.open<45&&t.crew?.some(p=>p.state==='cross'))t.dwell=1.5
   if(t.dwell<=0){t.next=t.next+1<line.stops.length?t.next+1:-1;t.crew=null;t.gate=false}
  }else if(stop){
   const d=stop[0]-t.s;room=Math.min(room,Math.max(0,d))
   if(stop[1]&&d<110&&!t.crew)this.gather(t,stop)
   if(d<.8&&t.v<.15){t.dwell=stop[1]?16+this.rnd()*6:13+this.rnd()*8;t.open=0}
  }
  for(const {at,g:l} of line.lights){const d=at-1-t.s;if(d>-.5&&d<90){const c=aspect(l,g.time);if(c!=='green'&&(c!=='amber'||d>t.v*t.v/2.2))room=Math.min(room,Math.max(0,d-.5))}}
  for(const o of this.list)if(o!==t&&!o.away&&o.line===line&&o.s>t.s)room=Math.min(room,Math.max(0,o.s-LONG-10-t.s))
  // Whoever is on the rails ahead, how fast that one goes, and people on a crossing.
  const reach=Math.min(66,10+t.v*5.6),list=g.boxes(...way.at(t.s),reach+18).filter(q=>q.of!==t&&!(q.of.tram&&q.of.line===line))
  if(list.length)for(let d=.5;d<reach;d+=1.2){const [x,y]=way.at(t.s+d),q=list.find(q=>inside({wide:1.2,...q},x,y,1.5));if(q){const same=Math.cos(q.h-way.heading(t.s+d))>.8?q.of.v||0:0;room=Math.min(room,Math.max(0,d-3.6)+same*same/6);break}}
  // A car that has been let onto the crossing gets over it first.
  for(const c of g.cars)if(c.branch&&!c.away)c.branch.meets.forEach((m,i)=>{if(m.rails&&c.go>=i)for(const r of m.rails)if(r.line===line.name&&c.s<r.to+c.length+1.5&&c.s>r.from-26){const d=r.lo-3-t.s;if(d>-1&&d>t.v*t.v/5.6)room=Math.min(room,Math.max(0,d))}})
  const p=this.span(t,line.own),folk=p&&g.walkers?.hold({path:line.own,s:p.head,v:t.v});if(folk!=null)room=Math.min(room,Math.max(0,folk-.5))
  if(t.s+.5>way.length-6)room=0
  let want=Math.min(10.5*g.pace,Math.sqrt(2*hold*.85*room));for(let d=0;d<44;d+=6){const k=Math.abs(Math.sin(way.heading(Math.min(way.length,t.s+d+6))-way.heading(t.s+d)))/6;if(k>.004)want=Math.min(want,Math.hypot(Math.max(2.8,Math.sqrt(.7/k)),Math.sqrt(1.7*Math.max(0,d-3))))}
  hard=t.v*t.v/2/Math.max(.4,room);const was=t.v;t.v=Math.max(0,t.v+clamp((want-t.v)*1.6,-Math.min(2.8,Math.max(1.5,hard*1.15)),.9)*dt);if(room<.25&&t.v<.5)t.v=0
  t.slowing+=((was-t.v>dt*.4||t.v<.2?1:0)-t.slowing)*Math.min(1,dt*6);t.s+=t.v*dt;t.wait=t.v<.2?t.wait+dt:0
  const d=Math.min(this.far(way,t.s,b),this.far(way,t.s-LONG,b));if(d>480||t.s>way.length-14&&d>190)Object.assign(t,{away:true,v:0,dwell:0,gate:false,crew:null,rest:this.clock+20})
 }
 // Who gets on and off where there is no platform: they cross the lane between the rails and the pavement.
 gather(t,stop){
  const path=t.line.own,{off}=t.line.sides.get(path),out=2+Math.floor(this.rnd()*3),into=2+Math.floor(this.rnd()*3),doors=[4.2,14,18.5,27.5];t.crew=[]
  for(let k=0;k<out+into;k++){
   const back=doors[k%4]+(k>3?.8:0),q=path.project(...t.way.at(stop[0]-back)),s=q.s,rail=off[Math.round(s)],kerb=path.halfAt(s)
   const p={path,s,off:0,rail:rail+1.35,kerb,dir:k<out?1:-1,state:k<out?'aboard':'wait',after:.9+Math.floor(k/4)*.9+k%4*.25+(k<out?0:2.2),look:Math.floor(this.rnd()*97),speed:step*(.92+.2*this.rnd()),stroll:0,tram:t,id:k,turn:0}
   p.off=p.dir>0?p.rail:kerb+1+k%3*.35;t.crew.push(p);this.folk.push(p)
  }
 }
 // Whether nothing on wheels comes through the lane that they have to cross.
 safe(p,g){
  const b=g.bus,free=(d,v,long)=>d<-long-.4||v<.35&&d>.6||d>6+v*3.4
  if(p.path===main&&!b.free&&!free(p.s-b.s,b.way<0?0:b.v,b.length+.5))return false
  return !g.cars.some(c=>!c.away&&c.path===p.path&&!free(p.s-c.s,c.v,c.length+.5))
 }
 walk(dt,g){
  for(const p of this.folk){
   const t=p.tram,open=t.crew?.includes(p)&&t.dwell>0?t.open:-1;p.stroll=p.state==='cross'||p.state==='gone'?p.stroll+p.speed*dt:p.stroll
   if(p.state==='aboard'||p.state==='wait'){if(open>p.after&&(p.state==='aboard'||t.dwell>1.5+(p.off-p.rail)/p.speed)&&this.safe(p,g))p.state='cross';else if(open<0&&!t.crew)p.state=p.state==='aboard'?'in':'left'}
   else if(p.state==='cross'){p.off+=p.dir*p.speed*dt;if(p.dir>0?p.off>p.kerb+1.2:p.off<=p.rail)p.state=p.dir>0?'gone':'in'}
   // On the pavement they go their own way along the street.
   else if(p.state==='gone'){const way=p.id%2?-1:1;p.turn=Math.min(1,p.turn+dt*2.5);p.s+=way*p.speed*dt*p.turn;p.off+=p.speed*dt*(1-p.turn)*.6;p.face=way;p.t=(p.t||0)+dt}
  }
  if(this.folk.length)this.folk=this.folk.filter(p=>p.state!=='in'&&!(p.t>16)&&this.farOf(p,g.bus)<170)
 }
 farOf(p,b){const [x,y]=p.path.at(p.s,p.off);return Math.hypot(x-b.x,y-b.y)}
 // Whether our bus drove past open doors, or through people on their way over: `before` and `now` along the street, `off` from its middle.
 passed(before,b){
  if(b.free||b.way<0)return false
  let cut=false
  for(const t of this.list){
   if(t.away||t.line.own!==main)continue
   const p=this.span(t,main);if(!p)continue
   // Only who could still stop when the doors opened is to blame.
   if(t.gate&&!t.told){t.told=true;t.fair=p.tail-b.s>b.v*b.v/2.6+5;t.tell=t.fair&&p.tail-b.s<70&&b.v>1}else if(!t.gate)t.told=false
   if(t.gate&&t.fair&&!t.cut&&before<=p.tail+1&&b.s>p.tail+1){t.cut=true;cut=true}
   if(!t.gate)t.cut=false
  }
  for(const q of this.folk)if(q.path===main&&q.state==='cross'&&!q.cut&&q.s>before&&q.s<=b.s&&Math.abs(q.off-b.off)<1.9){q.cut=true;cut=!q.tram.cut||cut;q.tram.cut=true}
  return cut
 }
}
