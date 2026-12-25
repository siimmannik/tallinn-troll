// The other trams on the player's own tram line: they come towards it on the other track, keep to
// its lights and stops, and give the cars the same signs as the player's tram does.
import {main,opp,oppStops,oppSignals,signals,oppCrossed,crossed,stops,aspect,clamp,edgeAt,town,kopli,across,railed} from './road.js'
import {beside as lateral,along} from './roobas.js'
import {joints,inside,berth,LONG} from './trams.js'
const N=3
// Where both directions use one track (in the loops) nobody comes the other way.
const alone=s=>{const q=main.project(...opp.at(s));return Math.abs(q.off)<2.5},ends=(()=>{let a=LONG+4,b=opp.length-6;while(a<b/2&&(alone(a)||alone(a-LONG)))a+=2;while(b>a&&alone(b))b-=2;return [a,b-4]})()
const shift=railed&&town!=='T2'?{off:lateral(opp,across),at:along(opp,across)}:null
// How long until the light before a place lets a tram go, 0 when it does already or there is none.
// On the lines from Kopli a tram that is too near to stop on amber counts as coming.
const barred=(list,from,to,time,v=0)=>{for(const l of list)if(l.s>=from-.5&&l.s<to){const c=aspect(l,time);if(c!=='green'&&!(kopli&&c==='amber'&&v>1&&l.s-from<=v*v/2+3))return l.cycle-(time+l.shift)%l.cycle}return 0}
export class Fleet{
 constructor(rnd){
  this.rnd=rnd;this.list=Array.from({length:N},(_,i)=>({way:{at:s=>opp.at(s),length:opp.length},meets:[],s:0,v:0,length:LONG,tram:true,away:true,rest:i*25+rnd()*20,slowing:0,claims:[],going:[],wait:0}))
  // The player's tram asks for its way over the carriageways just as they do.
  this.own={away:false,v:0,s:0,claims:[]};this.over=[...this.list,this.own];this.gates=[]
 }
 parts(t){return [0,1,2].map(i=>{const a=opp.at(t.s-joints[i]),b=opp.at(t.s-joints[i+1]);return {at:[(a[0]+b[0])/2,(a[1]+b[1])/2],h:Math.atan2(a[1]-b[1],a[0]-b[0]),half:(joints[i+1]-joints[i])/2,wide:1.2}})}
 // The places where a tram is on, or about to go over, a carriageway.
 ask(list,lights,s,v,time){return list.filter(m=>{const d=m.from-2-s;return s<m.to+LONG+1&&d<18+v*3.2&&(d<=0||!barred(lights,s,m.from+1,time,v))})}
 step(dt,g){
  const b=g.bus.tram,here=opp.project(...main.at(b.s)).s;this.gates=[]
  Object.assign(this.own,{s:b.s,v:b.v,claims:this.ask(crossed,signals,b.s,b.v,g.time)})
  if(b.opened)this.gate(main,b.s,stops)
  for(const t of this.list){
   if(t.away){
    if((t.rest-=dt)>0)continue
    // Out of sight, some way before the place where they will meet.
    const s=clamp(here-430-this.rnd()*160,ends[0],ends[1]),[x,y]=opp.at(s)
    // The lines from Kopli go slantwise over long pieces of carriageway: there nobody is set down on top of somebody else.
    if(here-s<120||Math.hypot(x-b.x,y-b.y)<150&&g.time>2||this.list.some(o=>!o.away&&Math.abs(o.s-s)<190)||this.off(s,g)||kopli&&oppCrossed.some(m=>s>m.from-30&&s-LONG<m.to+2&&g.cars.some(c=>!c.away&&c.path===m.path&&c.s>m.lo-25&&c.s-c.length<m.hi+2))){t.rest=4+this.rnd()*8;continue}
    Object.assign(t,{s,v:7,away:false,wait:0,dwell:0,next:oppStops.findIndex(p=>p.s>s+45),door:0});continue
   }
   let room=1e3;const stop=t.next>=0?oppStops[t.next]:null
   if(t.dwell>0){t.dwell-=dt;room=0;t.door=1;if(t.dwell<=0){t.next=t.next+1<oppStops.length?t.next+1:-1;t.door=0}else this.gate(opp,t.s,oppStops)}
   else if(stop){const d=stop.s-t.s;room=Math.min(room,Math.max(0,d));if(d<.8&&t.v<.15)t.dwell=13+this.rnd()*9}
   for(const l of oppSignals){const d=l.s-t.s;if(d>-.5&&d<90){const c=aspect(l,g.time);if(c!=='green'&&(c!=='amber'||d>t.v*t.v/2))room=Math.min(room,Math.max(0,d-.6))}}
   for(const o of this.list)if(o!==t&&!o.away&&o.s>t.s)room=Math.min(room,Math.max(0,o.s-LONG-9-t.s))
   const reach=Math.min(46,8+t.v*4.2),near=g.boxes(...opp.at(t.s),reach+16).filter(q=>q.of!==t&&(!q.of.tram||q.of===g.bus))
   if(near.length)for(let d=1;d<reach;d+=1.5){const [x,y]=opp.at(t.s+d);if(near.some(q=>inside({wide:1.2,...q},x,y,q.of===g.bus?1.05:1.3))){room=Math.min(room,Math.max(0,d-3));break}}
   // On the lines from Kopli the rails go slantwise over long pieces of carriageway: cars that are still there are let off first.
   if(kopli)for(const m of oppCrossed){const d=m.from-2.5-t.s;if(d>-1&&d<reach&&g.cars.some(c=>!c.away&&c.path===m.path&&!(t.wait>20&&c.v<1.5)&&c.halt!==m&&c.s>m.lo-3-c.v*c.v/(6*Math.min(1,g.grip/5))&&c.s-c.length<m.hi+1))room=Math.min(room,Math.max(0,d))}
   let want=Math.min(opp.limitAt(t.s)/3.6*.9*g.pace,Math.sqrt(2*.85*Math.min(1,.5+g.grip/14)*room));for(const d of [0,8,18,30])want=Math.min(want,Math.hypot(opp.ease[Math.round(clamp(t.s+d,0,opp.length))],Math.sqrt(1.5*d)))
   const was=t.v;t.v=Math.max(0,t.v+clamp((want-t.v)*1.6,-1.9,.85)*dt);t.slowing+=((was-t.v>dt*.4||t.v<.2?1:0)-t.slowing)*Math.min(1,dt*6)
   t.s+=t.v*dt;t.wait=t.v<.2?t.wait+dt:0;t.claims=this.ask(oppCrossed,oppSignals,t.s,t.v,g.time)
   const [x,y]=opp.at(t.s-LONG);if(t.s>ends[1]||t.s-LONG>here+60&&Math.hypot(x-b.x,y-b.y)>330){t.away=true;t.claims=[];t.door=0;t.rest=5+this.rnd()*45}
  }
 }
 off(s,g){for(let d=-LONG;d<14;d+=3){const [x,y]=opp.at(s+d);if(g.boxes(x,y,20).some(q=>inside({wide:1.2,...q},x,y,1.6)))return true}return false}
 // Whether a car set down at `s` would stand on a tram, or on a crossing that one is about to use.
 busy(path,s,length,b){
  const [x,y]=path.at(s-length/2)
  return this.list.some(t=>!t.away&&this.parts(t).some(p=>Math.hypot(p.at[0]-x,p.at[1]-y)<12+length/2))||[[crossed,b.tram],...this.list.filter(t=>!t.away).map(t=>[oppCrossed,t])].some(([l,t])=>l.some(m=>m.path===path&&s>m.lo-25&&s-length<m.hi+2&&t.s>m.from-60&&t.s-LONG<m.to+2))
 }
 // Coming from Kadriorg line 1 leaves the kerb lane for the middle of the street, line 5 comes into the lanes at Viru, and lines 3 and 4 share a lane on their way back: a car in the next lane does not go along beside it there.
 // Where such a car has to stay behind and how fast that place moves.
 swerve(c){
  if(!shift||c.path!==across)return null
  const gap=d=>Math.abs(across.drive(c.s+d,c.k+c.drift)-shift.off(c.s+d));if(gap(0)<2.2||![6,12,18,24,30,36,42].some(d=>gap(d)<2.2))return null
  for(const t of this.list){if(t.away||t.v<1)continue;const u=shift.at(t.s)[0];if(c.s<u+3&&c.s>u-LONG-20)return c.s>u-LONG-1?[c.s+.3,Math.max(0,t.v-3.5)]:[u-LONG-1,t.v]}
  return null
 }
 // With the doors open where people step onto the carriageway, cars wait behind the last of them.
 gate(rail,s,list){const p=list.find(p=>Math.abs(p.s-s)<16);if(p&&p.from==null&&p.kerb>2.8)this.gates.push([rail,s-LONG+1,s+1])}
 // Whether a car stands so near the rails before a standing tram that it does not get past.
 // One that already `gives` way leaves it more room and lets it go by, not to stand in front of it again at once.
 // For a tram of the other direction it does so only when ours is not about to go past: it could back into our way.
 bars(c,g,gives=false){
  const [x,y]=c.path.at(c.s),q=g.boxes(x,y,20).find(q=>q.of===c);if(!q)return false
  const b=g.bus.tram,d=main.project(x,y).s-b.s,others=g.waited>6||d<-LONG-8||d>90?this.list.filter(t=>!t.away):[]
  return [[main,b,g.waited,berth],...others.map(t=>[opp,t,t.wait,()=>1.3])].some(([rail,t,since,by])=>{if(since>6||gives)for(let s=t.s+.5;s<t.s+(gives?11:7)&&s<rail.length;s+=.5)if(inside(q,...rail.at(s),by(s)+(gives?.5:0)))return true;return false})
 }
 // Whether the rails that a way crosses stay free for so many seconds.
 // A car `self` that waits on the rails before a tram has to be let off them, or both stand there for good.
 open(m,secs,g,self=null){
  const b=g.bus.tram,at=self?.path&&!self.away?self.path.at(self.s-self.length/2,self.path.drive(self.s,self.k+self.drift)):null;return m.rails.every(r=>[[main,b,signals],...this.list.map(t=>[opp,t,oppSignals])].every(([path,t,lights])=>{
   if(path!==r.path||t.away)return true
   const d=r.lo-t.s;if(t.s-LONG-1.5>r.hi)return true
   if(at&&d<70){const q=path.project(...at,r.lo-4);if(q.s>t.s&&q.s<r.lo+4&&Math.abs(q.off)<1.8)return true}
   if(d<=.5)return false
   if(barred(lights,t.s,r.lo+1,g.time,t.v)>secs)return true
   // Standing at a stop it will not start within a few seconds.
   if(t.v<.2&&(t===b?b.opened:t.dwell>secs))return true
   return d>4+t.v*secs+.35*secs*secs
  }))
 }
}
