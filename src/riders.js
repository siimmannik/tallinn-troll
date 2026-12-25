// Grown-ups on bicycles. They ride on a cycle track where there is one, else in the painted lane, else on the
// roadway near its right edge with the traffic, never along the pavement (children do that: cyclists.js).
// Those on the roadway are traffic like any other: the cars and the trolley follow them or go round.
import {street as main,across as opp,streetSignals as signals,acrossSignals as oppSignals,aspect,beside as stops,guide,clamp,ways,railed,main as rail,opp as oppRail} from './road.js'
import {branches,tracks} from './branches.js'
import {cuts,both} from './cars.js'
import {lines} from './tanavatramm.js'
import {size} from './trolley.js'
import {inside} from './trams.js'
const ROAD=-.5,WIDE=.32,HALF=.9
export const BIKE=1.8
// Where the other direction of the line leads right through the place where one would ride (at some termini and turns, and in
// one-way streets that both directions take: Malmi on lines 1 and 2). On line 36 the cars change over there, so ours stays open.
function tangled(p,tee,lane){
 const q=p===main?opp:main,out=[];let near=null
 for(let s=2;s<p.length;s+=4){
  if(near==null||s%100<4)near=q.project(...p.at(s,0)).s
  const hit=[tee[s],lane[s],ROAD].some((o,i)=>{if(o!==o)return false;const f=q.project(...p.at(s,p.halfAt(s)+o),near);if(i===2)near=f.s;return f.s>0&&f.s<q.length&&Math.abs(f.off)<q.halfAt(f.s)+.6&&(!(both&&p===main)||Math.cos(p.heading(s)-q.heading(f.s))<.85)})
  if(hit){const l=out.at(-1);if(l&&s-l[1]<12)l[1]=s;else out.push([s,s])}
 }
 return out
}
// Where cars may do 70 (Laagna tee in its cutting) nobody rides on the roadway, nor on the slip roads to a stop that belong to such a street.
const racing=new Map([main,opp].map(p=>{const f=new Uint8Array(p.length+1);let last=-1e4;for(let s=0;s<p.length;s++)if(p.limitAt(s)>60){f.fill(1,s-last<800?last:s,s+1);last=s}return [p,f]}))
export const fast=(path,s)=>!!racing.get(path)[clamp(Math.round(s),0,path.length)]
// For each metre of a run: how far outside the kerb line one rides there, and where nobody rides on the roadway.
const plan=new Map([main,opp].map(p=>{
 const n=p.length+1,tee=new Float32Array(n).fill(NaN),lane=new Float32Array(n).fill(NaN),no=new Uint8Array(n),w=ways(p)
 for(const [a,step,...l] of w.tee)for(let i=0;i<l.length-1;i++)for(let k=0;k<step;k++)if(a+i*step+k<n)tee[a+i*step+k]=l[i]+(l[i+1]-l[i])*k/step
 // The last metres of a lane narrow down to nothing.
 for(const [a,b,wide,,opens,ends] of w.rada)for(let s=a+(opens?7:0);s<b-(ends?9:0);s++)lane[s]=wide/2
 for(const [a,b] of w.keeld)no.fill(1,Math.max(0,a-5),b+5)
 no.fill(1,0,140);no.fill(1,Math.max(0,n-200));for(const [o,ours] of cuts){const s=p===opp?o:ours;no.fill(1,Math.max(0,s-45),s+45)}
 if(p===opp&&both)no.fill(1,Math.max(0,Math.round(both.from)-60),Math.round(both.to)+60)
 const quick=racing.get(p);for(let s=0;s<n;s++)if(quick[s])no[s]=1
 // A track that only comes near such a street for a moment is a way to somewhere else.
 for(let s=0,a=null;s<=n;s++){const on=s<n&&tee[s]===tee[s];if(on)a??=s;else if(a!=null){if(s-a<300&&quick[a]&&quick[s-1])tee.fill(NaN,a,s);a=null}}
 for(const [a,b] of tangled(p,tee,lane)){no.fill(1,Math.max(0,a-25),b+6);tee.fill(NaN,Math.max(0,a-4),b+4);lane.fill(NaN,Math.max(0,a-4),b+4)}
 // Never along tram rails, a wheel stays in the groove: only where they cut across at a good angle. Nor where the rails
 // lie right behind the kerb: nobody could step aside there.
 if(railed)for(const l of [rail,oppRail]){let near=null;for(let s=4;s<p.length-4;s+=2){
  const q=l.project(...p.at(s,p.halfAt(s)+ROAD),near);near=Math.abs(q.off)<25?q.s:null;if(near==null||q.s<1||q.s>l.length-1||Math.abs(Math.sin(l.heading(q.s)-p.heading(s)))>.45)continue
  if(Math.abs(q.off)<1.6||[1,2.4,3.9].some(o=>Math.abs(l.project(...p.at(s,p.halfAt(s)+o),q.s).off)<1.8))no.fill(1,Math.max(0,s-12),s+12)}}
 // The same where a tram shares the street with a bus line (line 36): not in the lane that its rails lie in.
 for(const l of lines){const {off}=l.sides.get(p);for(let s=0;s<n;s++)if(Math.abs(off[s]-p.halfAt(s)-ROAD)<1.95)no.fill(1,Math.max(0,s-8),s+8)}
 return [p,{tee,lane,no}]
}))
// Rails of other tram lines that cross ours, metre by metre in cells of four metres.
const metal=new Map();for(const {way} of tracks)for(let d=0;d<=way.length;d++){const [x,y]=way.at(d),k=Math.floor(x/4)+','+Math.floor(y/4);metal.has(k)?metal.get(k).push([x,y]):metal.set(k,[[x,y]])}
const rails=(x,y,reach)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const [u,v] of metal.get((Math.floor(x/4)+i)+','+(Math.floor(y/4)+j))||[])if(Math.hypot(u-x,v-y)<reach)return true;return false}
// Where they lie at the kerb: nobody gets off or sets out there.
const metals=new Map([main,opp].map(p=>{const q=new Uint8Array(p.length+1);if(metal.size)for(let s=0;s<=p.length;s+=2)if([ROAD,1.15].some(o=>rails(...p.at(s,p.halfAt(s)+o),3)))q.fill(1,Math.max(0,s-4),s+5);return [p,q]}))
// Where such rails lie at the kerb for long right up to a forbidden stretch nobody could get off in time: it begins with them (line 72, Kopli, 300 m).
if(metal.size)for(const [p,q] of plan)for(let s=1;s<=p.length;s++)if(q.no[s]&&!q.no[s-1]){let a=s;while(a>1&&metals.get(p)[a-1]&&!q.no[a-1]&&kindAt(p,a-1)==null)a--;if(s-a>30)q.no.fill(1,a,s)}
// Where cars drive round the corners, in cells of four metres: whoever stands there on the pavement for good would shut that street for good.
const corners=new Map();for(const {way,kind} of branches)for(let d=0;d<=way.length;d++)if(kind==='over'||(kind==='on'?way.length-d:d)<45){const [x,y]=way.at(d),k=Math.floor(x/4)+','+Math.floor(y/4);corners.has(k)?corners.get(k).push([x,y]):corners.set(k,[[x,y]])}
const corner=(x,y)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const [u,v] of corners.get((Math.floor(x/4)+i)+','+(Math.floor(y/4)+j))||[])if(Math.hypot(u-x,v-y)<2.3)return true;return false}
const onrail=at=>rails(...at,2.5)||railed&&[rail,oppRail].some(l=>{const q=l.project(...at);return q.s>=1&&q.s<=l.length-1&&Math.abs(q.off)<=2.4})
// How far from there somebody who has got off may step aside: not in the way of a tram whose rails run behind the pavement,
// and off the rails by the shortest way, to the street or over to the other side, when it is too near already.
function berth(path,s,from){
 const free=o=>{const at=path.at(s,path.halfAt(s)+o);return !corner(...at)&&!onrail(at)}
 if(free(from)){for(let d=.3;d<=3;d+=.3)if(!free(from+d))return d-.3;return 3}
 for(let d=.3;d<=7;d+=.3){if(from-d>=.85&&free(from-d))return -d;if(free(from+d))return d}
 return 0
}
// How far along the street the nearest place is where one may stand on the pavement, without going over rails: 0 is here, null is nowhere near.
function refuge(path,s,from,way=0){
 // With room to step in from the kerb: right beside a painted lane they would stop those who still ride in it (line 2, s 1762).
 const shut={};let first=null;for(let d=0;d<=24;d++)for(const e of way?[way*d]:d?[d,-d]:[0]){
  const i=clamp(s+e,0,path.length),at=path.at(i,path.halfAt(i)+from);if(d&&(shut[Math.sign(e)]||=onrail(at)))continue
  if(!corner(...at)){if([.6,1.2].every(o=>!corner(...path.at(i,path.halfAt(i)+from+o))))return e;first??=e}}
 return first
}
// What there is to ride on at a place: 'tee' (a track), 'rada' (a painted lane) or nothing but the roadway.
export function kindAt(path,s){const q=plan.get(path),i=clamp(Math.round(s),0,path.length);return q.tee[i]===q.tee[i]?'tee':q.lane[i]===q.lane[i]?'rada':null}
const aimAt=(path,s,dir=1)=>{const q=plan.get(path),i=clamp(Math.round(s),0,path.length);return q.tee[i]===q.tee[i]?Math.max(.7,q.tee[i]+.35*dir):q.lane[i]===q.lane[i]?q.lane[i]:ROAD}
// The rails of a tram line that run beside a street: how far from its edge (NaN: not there), and where along themselves.
const beds=new Map([main,opp].map(p=>[p,!railed?[]:[rail,oppRail].map((l,i)=>{const off=new Float32Array(p.length+1).fill(NaN),at=new Float32Array(p.length+1);let near=null
 for(let s=0;s<=p.length;s++){const q=l.project(...p.at(s,p.halfAt(s)),near);near=Math.abs(q.off)<25?q.s:null;if(near==null||q.s<1||q.s>l.length-1||Math.abs(Math.sin(l.heading(q.s)-p.heading(s)))>.5)continue
  const m=Math.abs(q.off),u=Math.abs(l.project(...p.at(s,p.halfAt(s)+.5),near).off);off[s]=u<m?m:-m;at[s]=q.s}
 return {own:!i,off,at}})]))
// A short piece of track that begins beyond the rails (T6 on Peterburi tee, 79 m) is left alone: riders would drift over both of them aslant.
for(const [p,q] of plan)for(let s=1,a=1;s<=p.length+1;s++)if(kindAt(p,s)!=='tee'||s>p.length){
 if(s-a>1&&s-a<150&&a>1&&beds.get(p).some(e=>(ROAD-e.off[a+1])*(q.tee[a+1]-e.off[a+1])<0)&&kindAt(p,a)!=='tee')q.tee.fill(NaN,a,s+1)
 a=s}
// Where rails cross a cycle track: `lo`–`hi` along the street, `a`–`b` along the rails. On a tram line also its own (`own` is ours, 0 the other way's).
const level=new Map([main,opp].map(p=>{const out=[],on=s=>kindAt(p,s)==='tee'?p.at(s,p.halfAt(s)+aimAt(p,s,0)):null
 const walk=(e,find)=>{let now=null;for(let s=1;s<p.length;s++){const q=on(s),at=q&&find(...q,s);if(at==null)now=null;else if(now){now.hi=s;now.a=Math.min(now.a,at);now.b=Math.max(now.b,at)}else out.push(now={...e,lo:s,hi:s,a:at,b:at})}}
 if(metal.size)for(const {way} of tracks)walk({way},(x,y)=>{if(!rails(x,y,2))return null;let at=null,best=2;for(let d=0;d<=way.length;d++){const [u,v]=way.at(d),m=Math.hypot(u-x,v-y);if(m<best){best=m;at=d}}return at})
 if(railed)[rail,oppRail].forEach((l,i)=>{let near=null,last=0;walk({own:1-i},(x,y,s)=>{const q=l.project(x,y,s-last>1?null:near);last=s;near=Math.abs(q.off)<25?q.s:null;return Math.abs(q.off)<2&&q.s>1&&q.s<l.length-1?q.s:null})})
 // Two tracks side by side are one crossing: nobody waits between them.
 for(const e of out)for(const o of out)if(o.lo<e.hi+4&&o.hi>e.lo-4){e.lo=o.lo=Math.min(e.lo,o.lo);e.hi=o.hi=Math.max(e.hi,o.hi)}
 // Where one waits for the tram: before the rails, but not in the mouth of a side street right in front of them. A car that turned in there
 // stood on the rails behind the riders, the tram waited for the car and the riders for the tram (line 24, s 7627).
 const hold=(s,dir)=>{const x=s=>p.cross[clamp(Math.round(s),0,p.length)];let k=0;while(k<8&&!x(s-dir*k))k++;if(k===8)return s-dir*1.2;let d=k;while(d<26&&(x(s-dir*d)||x(s-dir*(d+1))))d++;return s-dir*(d<26?d+1:1.2)}
 for(const e of out){e.before=hold(e.lo,1);e.after=hold(e.hi,-1)}
 return [p,out]}))
export const banned=(path,s)=>!!plan.get(path).no[clamp(Math.round(s),0,path.length)]
const barred=(path,a,b)=>{for(let s=a;s<b;s+=8)if(banned(path,s))return true;return banned(path,b)}
// On the level crossing of line 10: the rails lie so aslant that they reach the kerb well past the lights. Nobody starts or gets off there, nor beside the barrier.
const trackbed=(path,s)=>(path===main?signals:oppSignals).some(l=>l.rail&&s>l.s-6&&s<l.end+36)
// Side streets to turn into, and how far (`till`) one gets there before the first rails.
const exits=new Map([main,opp].map(p=>[p,branches.filter(b=>b.kind==='off'&&b.path===p&&b.side>0&&b.k===0).map(b=>{let till=b.way.length;for(let d=0;d<till;d+=1.5)if([0,2].some(o=>rails(...b.way.at(d,o),2)))till=d-4;return {way:b.way,s:b.s,till}}).filter(b=>b.till>18).sort((a,b)=>a.s-b.s)]))
const halts=(path,s,before,after)=>path===main&&stops.some(t=>s>t.s-before&&s<t.s+after)
// A tram on rails of its own in the middle of the street is nobody's neighbour at the kerb.
const aside=(b,r)=>b.free||railed&&Math.abs(b.off-r.path.halfAt(r.s)-ROAD)>2.7
export class Riders{
 constructor(seed=7,weather={grip:7.8,pace:1},count=7){
  let v=seed*2654435761+99>>>0;this.rnd=()=>{v=(v*1664525+1013904223)>>>0;return v/4294967296}
  this.weather=weather;this.time=0
  this.list=Array.from({length:count},(_,i)=>({id:i,bike:true,path:null,s:0,side:0,v:0,dir:1,length:BIKE,pace:4.5+this.rnd()*1.7,away:true,rest:i*.05,turn:0}))
 }
 // Those who take part in the traffic of a carriageway: a car that wants to cross counts with them.
 get road(){return this.list.filter(r=>!r.away&&!r.way&&!r.foot&&r.dir>0)}
 // Whether somebody on a cycle track gives way to a tram on the rails `way`: waits before the place where they cross the
 // track, or could still stop there, or is over it. That place may lie well beside where the rails cross the roadway.
 yields(r,way){
  const over=r.side>=.35?level.get(r.path).filter(e=>e.way===way):[]
  return over.length>0&&over.every(e=>{const d=r.dir>0?e.lo-r.s:r.s-e.hi;return d>Math.max(.3,r.v*r.v/6)||d<e.lo-e.hi-BIKE-.5})
 }
 // Metres right of the axis.
 off(r){return r.path.halfAt(r.s)+r.side}
 pose(r){
  if(r.away)return {at:[1e5,1e5],h:0}
  if(r.way)return {at:r.way.at(r.ws,r.side),h:r.way.heading(r.ws)}
  return {at:r.path.at(r.s,this.off(r)),h:r.path.heading(r.s)+(r.dir<0?Math.PI:0)}
 }
 spawn(r,g){
  const b=this.bus,first=this.time<1;r.rest=.6+this.rnd()*1.6
  const path=this.rnd()<.6?main:opp,here=path===main?b.s:opp.project(...main.at(b.s)).s,back=!first&&this.rnd()<.25,D=first?60+this.rnd()*280:back?-(160+this.rnd()*70):230+this.rnd()*170,s=here+(path===main?D:-D)
  if(s<30||s>path.length-60||trackbed(path,s)||metals.get(path)[Math.round(s)])return
  let dir=1;const kind=kindAt(path,s);if(kind==='tee'&&this.rnd()<.3&&[60,120,180].every(d=>kindAt(path,s-d)==='tee'))dir=-1
  // Nor so near the end of a track before a forbidden stretch that there is no stopping any more.
  if(kind&&dir>0)for(let d=0;d<32;d+=4)if(kindAt(path,s+d)!==kind){if(barred(path,s+d,s+d+40))return;break}
  const [x,y]=path.at(s),near=o=>!o.away&&o.path===path&&!o.way&&Math.abs(o.s-s)<(kind?14:90)
  if(Math.hypot(x-b.x,y-b.y)<(first?45:150)||this.list.some(o=>o!==r&&near(o))||g.traffic.cars.some(c=>!c.away&&c.path===path&&s<c.s+9&&s>c.s-c.length-9))return
  // Nor beside somebody who is just turning off or driving across.
  const [u,v]=path.at(s,path.halfAt(s)+aimAt(path,s,dir));if(g.traffic.boxes(x,y,60).some(q=>(q.of.branch||q.of.tram)&&Math.hypot(q.at[0]-u,q.at[1]-v)<q.half+(q.of.tram?35:11+(q.of.v||0)*2)))return
  if(!kind){
   // On the roadway only where there is a good way to go before anything gets narrow, forbidden or crowded.
   for(let d=-20;d<200;d+=10)if(banned(path,s+d))return
   if(halts(path,s,45,30)||[-12,0,12,24].some(d=>path.value(path.swing,s+d)>.12))return
   const lanes=path.laneCount(s);if(this.list.some(o=>o!==r&&!o.away&&o.path===path&&!o.way&&!kindAt(path,o.s)&&Math.abs(o.s-s)<(lanes>1?420:900))||lanes<2&&this.rnd()>.4)return
  }
  Object.assign(r,{path,s,dir,side:aimAt(path,s,dir),v:r.pace*.8,away:false,way:null,exit:null,foot:null,done:false,base:null,room:null,walk:null,shut:0,round:null,held:0,behind:0,stay:0,wait:0,stuck:0,shun:null,near:null,life:kind?1e4:path.laneCount(s)>1?200+this.rnd()*260:110+this.rnd()*140,from:s})
 }
 // Room to move over in front of whoever comes along the kerb lane, and behind whoever is ahead far enough to stop in time.
 opening(r,g){
  const halt=v=>Math.max(0,r.v*r.v-v*v)/(1.1*Math.min(3.2,this.weather.grip*.62))
  for(const c of g.traffic.cars)if(!c.away&&c.path===r.path&&c.k+c.drift<.9){if(c.s-c.length>r.s+1.2+halt(c.v))continue;if(c.s-c.length>r.s+1.2)return false;if(c.s>r.s-1||c.v>.4&&r.s-c.s<(c.v-r.v)*3+4)return false}
  const b=this.bus;if(r.path===main&&!aside(b,r)){const tail=b.tail.s;if(tail>r.s+1.5&&tail<r.s+1.5+halt(b.v))return false;if(!(tail>r.s+1.5)&&(b.s>r.s-3||b.v>.4&&r.s-b.s<(Math.max(b.v,2)-r.v)*3.5+7))return false}
  return true
 }
 step(dt,g){
  this.time+=dt;const b=this.bus=g.bus.shade||g.bus
  // A street without any cars is a trial track: nobody rides there either.
  if(!g.traffic.cars.length){for(const r of this.list)r.away=true;return}
  this.odd=g.traffic.boxes(b.x,b.y,420).filter(q=>q.of.branch||q.of.tram||q.of===b)
  for(const r of this.list){
   if(r.away){if((r.rest-=dt)<=0)this.spawn(r,g);if(r.away)continue}
   this.ride(r,dt,g)
   const {at:[x,y]}=this.pose(r),far=Math.hypot(x-b.x,y-b.y),behind=(x-b.x)*Math.cos(b.h)+(y-b.y)*Math.sin(b.h)<0
   if(far>(behind?185:440)||r.done&&far>120&&(behind||far>200)){r.away=true;r.way=null;r.rest=1+this.rnd()*5}
  }
 }
 // How far one can go along `path` at `side`, up to `reach` metres: nobody there now, nor by the time one arrives.
 // With `to` the way leads over to that offset meanwhile.
 clear(g,r,path,s,off,reach,dir=1,some=this.odd,to=off){
  const [x0,y0]=path.at(s,off),own=!railed&&path===main&&off<path.halfAt(s)+.35,near=some.filter(q=>q.of!==r&&!(own&&q.of===this.bus)&&Math.abs(q.at[0]-x0)<34&&Math.abs(q.at[1]-y0)<34);if(!near.length)return null
  // Whoever has waited long goes by closely, and at last past whatever only stands there, as cars do. Not a tram: for that they wait.
  const by=r.wait>20?.05:r.wait>6?.12:.55,push=r.wait>90
  for(let d=.5;d<reach;d+=by<.5?.6:1.25){const [x,y]=path.at(s+dir*d,to.call?to(d):off+clamp(to-off,-.3*d,.3*d)),t=Math.min(3,d/Math.max(r.v,2));if(near.some(n=>{if(push&&!n.of.tram&&!((n.of.v||0)>.3))return false;if(inside(n,x,y,by))return true;
   // Half a second sooner or later than one thinks as well.
   const v=n.of.v||0;return [t-.5,t,t+.5,t+1.1].some(t=>v*t>.8&&inside(n,x-Math.cos(n.h)*v*t,y-Math.sin(n.h)*v*t,by))}))return Math.max(0,d-1.6)}
  return null
 }
 ride(r,dt,g){
  const b=this.bus,f=this.weather,brake=Math.min(3.2,f.grip*.62);let want=r.pace*Math.min(1,.35+f.pace*.65)
  // `stop` keeps a distance of so many metres to something that moves at `v`.
  const stop=(d,v=0)=>{want=Math.min(want,d<=0?Math.max(0,v-.8):Math.sqrt(Math.max(0,v)**2+2*brake*.55*d))}
  if(r.way){
   // Into a side street and out of sight.
   const left=r.till-r.ws;want=Math.min(want,r.ws<16?3.4:4.6);if(left<12)stop(left-1);if(left<1.5){r.done=true;r.foot='end'}
   // Round whatever stands in the mouth of the street, on the side that is free.
   // Whoever comes along behind follows, or goes by where there is room: not in front of them to the other side.
   const [x0,y0]=r.way.at(r.ws,r.side),h0=r.way.heading(r.ws),fwd=q=>(q.at[0]-x0)*Math.cos(h0)+(q.at[1]-y0)*Math.sin(h0),all=g.traffic.boxes(...r.way.at(r.ws),24).filter(q=>fwd(q)>0||Math.cos(q.h-h0)<.7),at=o=>this.clear(g,r,r.way,r.ws,o,10,1,all)??10
   if(at(r.lean??=.95)<9)r.lean=[.95,1.7,2.4,.2].reduce((p,o)=>at(o)>at(p)+.5?o:p,r.lean)
   const free=at(r.side);if(free<9)stop(free-.5)
   const move=clamp(r.lean-r.side,-.9*dt,.9*dt),beside=g.traffic.boxes(x0,y0,14).some(q=>q.of!==r&&[-3,-1.5,0,1.5].some(d=>inside(q,...r.way.at(r.ws+d,r.side+Math.sign(move)*.4),.5)))
   if(!beside)r.side+=move;this.roll(r,want,brake,dt);r.ws+=r.v*dt;return
  }
  const path=r.path,dir=r.dir,away=aside(b,r),kind=kindAt(path,r.s),half=path.halfAt(r.s),lanes=path.laneCount(r.s)
  if(!kind&&r.side<.2)r.life-=r.v*dt
  // ---- Where to: along what there is here, and in good time over to what comes next.
  let aim=aimAt(path,r.s,dir),end=null
  if(kind)for(let d=2;d<=44;d+=2)if(kindAt(path,r.s+dir*d)!==kind){end=d;break}
  // Against the traffic no further than the track goes, and never to a halt in the mouth of a street: there one gets off and steps aside.
  if(end!=null&&dir<0&&!r.foot){let e=end-3;for(let d=0;d<end+1;d+=2)if(path.cross[clamp(Math.round(r.s-d-2),0,path.length)]){e=Math.min(e,d-1);break}stop(e);if(e<2&&r.v<1||end<5){r.done=true;r.foot='end';r.stay=0}}
  else if(end!=null){const next=aimAt(path,r.s+end+1);if(end<Math.abs(next-r.side)*Math.max(3,r.v)+5&&!(next<0&&barred(path,r.s+end+3,r.s+end+40)))aim=next}
  // The lane or track leads to where nobody may ride: the ride ends with it, on the pavement.
  if(kind&&dir>0&&!r.foot&&end!=null&&aimAt(path,r.s+end+1)<0&&barred(path,r.s+end+3,r.s+end+40)){stop(end-3);if(end<6&&r.v<1){r.done=true;r.foot='end';r.stay=0}}
  // From beside the roadway onto it only when there is a gap.
  if(aim<0&&r.side>.25&&!r.foot){
   if(this.opening(r,g))r.held=Math.max(0,(r.held||0)-dt*3)
   else{aim=kind==='rada'?aimAt(path,r.s):Math.max(half<2.2||Math.abs(path.curvature(clamp(r.s+4,0,path.length)))>.015?1.7:.75,r.side);r.held=(r.held||0)+dt
    // They wait before the mouth of a side street, not in it, unless they are there already.
    let e=(end??3)-3;const mouth=d=>path.cross[clamp(Math.round(r.s+d),0,path.length)];if(!mouth(0)&&!mouth(1))for(let d=2;d<e+2;d++)if(mouth(d)){if(d>r.v*r.v/6)e=Math.min(e,d-1.4);break}
    stop(e)}
   // No gap for half a minute, or gaps that a queue in the kerb lane closes again each time for a whole one: they get off there and the ride is over.
   if((r.held>35||r.wait>60)&&r.v<.3&&!trackbed(path,r.s)){r.done=true;r.foot='end';r.stay=0}
  }else if(r.side<.1)r.held=0
  // ---- Leaving: into the next street on the right when the ride is over, when it holds others up or may not go on.
  const onroad=r.side<.25&&!r.foot
  if(dir>0&&!kind){
   let shut=null;for(let d=0;d<=120;d+=6)if(banned(path,r.s+d)){shut=d;break}
   const tail=path===main&&!away&&onroad&&r.s>b.s&&r.s-b.s<24&&!b.hold&&b.way>0,queue=path===main&&!away&&onroad&&!b.hold&&b.way>0&&r.s-b.s>=24&&r.s-b.s<75&&b.v<r.v+1.5,cars=onroad&&(lanes<2||queue)&&g.traffic.cars.some(c=>!c.away&&c.path===path&&c.s<r.s&&r.s-c.s<14&&c.v<r.v+1.2)
   r.behind=clamp((r.behind||0)+(r.v<2?0:tail||cars&&queue?dt:cars?dt*.2:-dt*.5),0,30)
   if(!r.exit&&onroad&&(r.life<0||r.behind>2.5||shut!=null))r.exit=exits.get(path).find(e=>e.s!==r.shun&&e.s>r.s+Math.max(7,r.v*r.v/3)&&e.s<r.s+(shut!=null?shut:r.life<0?260:150)&&!halts(path,e.s,3,1)&&!barred(path,r.s,e.s-7))||null
   if(r.exit){const d=r.exit.s-r.s;want=Math.min(want,Math.hypot(3.4,Math.sqrt(3*Math.max(0,d))));
    // Somebody stands in the mouth of it: straight on, and into the next one.
    if(d<4&&(this.clear(g,r,r.exit.way,Math.max(0,-d),.95,9)??9)<8&&(this.clear(g,r,r.exit.way,Math.max(0,-d),2,9)??9)<8){r.shun=r.exit.s;r.exit=null}
    else if(d<=0){Object.assign(r,{way:r.exit.way,till:r.exit.till,ws:-d,side:clamp(r.side+path.halfAt(r.exit.s)-path.drive(r.exit.s,0),.5,2.6),exit:null,lean:.95});return}}
   // No street to turn into: off the saddle, a step to the side, and the bus is let by.
   // Before a forbidden stretch at the first fitting place of the last forty metres: right in front of it there may be a side street or a stop.
   const roomy=s=>!trackbed(path,s)&&!metals.get(path)[clamp(Math.round(s),0,path.length)]&&!halts(path,s,26,12)&&![-4,0,4,8].some(d=>path.cross[clamp(Math.round(s+d),0,path.length)]),fit=roomy(r.s),long=lanes>1?7:4
   // Where a wide junction leads up to it that place lies further back.
   let last=shut!=null&&shut<40;if(shut!=null&&!last&&fit){last=true;for(let d=5;d<shut-2&&last;d+=5)if(roomy(r.s+d))last=false}
   if(!r.foot&&onroad&&fit&&(r.behind>long&&!(r.exit&&r.exit.s-r.s<45)||last&&!r.exit)){r.foot='down';r.why=last?'end':cars&&!tail?'car':'bus';r.stay=0;r.done=last}
  }
  // Whatever it is that both wait for: after a minute the bus is let by.
  if(!r.foot&&r.wait>60&&path===main&&!away&&b.v<.2&&r.s>b.s-1&&r.s-b.s<9&&r.side<.8){r.foot='down';r.why='bus';r.stay=0}
  // A car on its way round them has met somebody face to face and cannot get back in: they get off and let it.
  if(!r.foot&&dir>0&&r.wait>6&&r.side<.3&&g.traffic.cars.some(c=>!c.away&&c.path===path&&c.veer>.25&&c.jam>6&&c.s>r.s-3&&c.s-c.length<r.s+5)){r.foot='down';r.why='car';r.stay=0}
  if(r.foot){
   // On foot beside the bicycle: only then onto the pavement, and far enough in for the corner of a long vehicle in a bend.
   want=0;r.stay+=dt
   // Not for good in the mouth of a side street, where cars turn: they push the bicycle on or back to where the pavement is free.
   if(r.done&&r.v<.1&&r.foot!=='hit'){
    r.base??=Math.max(.85,r.side);r.walk??=refuge(path,r.s,r.base)??0
    const go=Math.sign(r.walk);if(go){
     if([1,1.7].some(d=>{const [x,y]=path.at(r.s+go*d,half+r.side);return this.odd.some(q=>q.of!==this.bus&&(inside(q,x,y,.3)||q.of.v>.5&&Math.hypot(q.at[0]-x,q.at[1]-y)<q.half+2+q.of.v*1.5))})){if((r.shut=(r.shut||0)+dt)>8){r.shut=0;r.walk=refuge(path,r.s,r.base,-go)??r.walk}}
     else{const d=Math.min(.8*dt,Math.abs(r.walk));r.shut=0;r.s+=go*d;r.turn+=d;r.walk-=go*d;if(!r.walk)r.stay=0}}}
   aim=r.foot==='down'&&r.v>1.3?ROAD+.2:r.done&&r.v<.1?(r.base??=Math.max(.85,r.side))+(r.walk?0:Math.min(r.room??=berth(path,r.s,r.base),r.stay*.6)):1.15
   const by=path!==main||away||b.tail.s>r.s+4||b.s<r.s-70
   // A car that wants out of a side street right there may keep the bus waiting, and they the car: they walk on.
   // The same after a whole minute without a gap to set out into.
   if(r.foot==='down'&&!r.done&&(r.stay>25&&!by&&b.v<.2||r.stay>60))r.done=true
   if(r.foot==='down'&&!r.done&&r.stay>3&&by){
    // Not back into the saddle for the last few metres before a forbidden stretch.
    if(dir>0&&barred(path,r.s,r.s+80)){r.done=true;r.why='end'}else if(this.opening(r,g))r.foot='up'}
   if(r.foot==='up'){aim=ROAD;if(r.side<-.2){r.foot=null;r.behind=0;r.life=Math.min(r.life,120)}}
  }
  // Somebody stands across the track and cannot go on: round behind or in front of them, on foot speed.
  if(kind&&!r.foot&&aim>.3&&this.odd.length){
   const at=o=>this.clear(g,r,path,r.s,half+o,9,dir)??10
   if((r.wait>3||r.round!=null)&&at(aim)<9){if(r.round==null||at(r.round)<5)r.round=[-1,1,-2,2,-3,3,4,5,6,7].map(d=>aim+d*.8).find(o=>o>.35&&at(o)>9)??null}
   else r.round=null
   if(r.round!=null)aim=r.round
  }else r.round=null
  // ---- Who is in front.
  // Moving over it is already the place it is going to that counts.
  const o=half+r.side,line=Math.min(r.side,aim)
  if(!r.foot){
   for(const q of this.list)if(q!==r&&!q.away&&!q.way&&q.path===path&&q.dir===dir&&Math.abs(q.side-r.side)<.75){const d=(q.s-r.s)*dir;if(d>0&&d<25)stop(d-BIKE-.8,q.v)}
   if(line<.35){
    for(const c of g.traffic.cars){if(c.away||c.path!==path||c.s<r.s||c.s-c.length>r.s+35)continue;const at=path.drive(c.s-c.length,c.k+c.drift);if(Math.abs(at-path.halfAt(c.s-c.length)-line)<(c.length>6?1.25:.95)+WIDE+.12&&c.s-c.length>r.s-1.2)stop(c.s-c.length-r.s-HALF-1.1,Math.max(0,c.v-(c.slowing>.4?1.5:0)))}
    // Nobody goes up on the inside of a moving bus, not even where there seems to be room.
    if(path===main&&!away){const d=b.tail.s-r.s;if(d>-1.5&&d<40&&Math.abs(b.tail.off-main.halfAt(b.tail.s)-line)<size.width/2+WIDE+(b.v>1?1.2:.35))stop(d-HALF-1.2,Math.max(0,b.pace))}
   }
   // A long body cuts the inside of a bend: nobody stays beside it there.
   if(path===main&&!away&&r.side<1.3&&b.s>r.s-2.5&&b.tail.s<r.s+1.5&&[-2,5,12].some(d=>main.value(main.swing,r.s+d)>.15)&&r.s<b.s-1)want=Math.min(want,Math.max(0,b.pace-2.5))
   // Lights, people at a crossing, and whatever stands or drives across.
   for(const l of path===main?signals:oppSignals){const d=dir>0?l.s-r.s:r.s-l.end-7;if(d>-.4&&d<45){const c=aspect(l,g.time);if(c!=='green'&&(c!=='amber'||d>r.v*r.v/3.5))stop(d-.4)}}
   // A tram is about to go over the street: it cannot swerve, so they wait before its rails.
   for(const t of g.traffic.trams.over)if(!t.away)for(const m of t.claims)if(m.path===path&&(railed||r.wait<34||t.v>.3||t.s>m.from-1)){const d=dir>0?m.lo-1-r.s:r.s-m.hi-1;if(d>-1&&d<40&&(d>r.v*r.v/4||t.s>m.from-2))stop(d-.5)}
   // On a track set back from the street rails that run slantwise cross it somewhere else than the roadway. Nor does anybody stop on them.
   // One of another line that only stands there itself, further back, they wait for no longer than the cars do.
   if(kind==='tee')for(const e of level.get(path)){const d=dir>0?e.lo-r.s:r.s-e.hi;if(d<-.3||d>40)continue
    if(d>r.v*r.v/6-.5&&((e.own===1?[g.bus]:g.traffic.trams.list).some(t=>!t.away&&(e.own!=null||t.way===e.way)&&!(e.own==null&&r.wait>34&&t.v<.3&&t.s<e.a-5)&&t.s>e.a-14-t.v*(d/3+4)&&t.s-t.length<e.b+1)||this.list.some(q=>{const u=dir>0?q.s-e.hi:e.lo-q.s;return q!==r&&!q.away&&!q.way&&q.path===path&&q.dir===dir&&q.v<1&&u>e.lo-e.hi-.5&&u<2.6&&Math.abs(q.side-r.side)<1.5}))){const w=dir>0?e.before-r.s:r.s-e.after;stop(w>r.v*r.v/6-1&&w>-1.2?w-.5:d-1.2)}}
   // Trams in the middle of the street: behind their open doors, and before rails that cut across.
   if(lines.length&&dir>0&&r.side<.95){const m=g.traffic.trams.bar(path,r.s,r.v,BIKE,s=>path.halfAt(s)+line,1.85,f.grip);if(m)stop(m[0]-r.s-1,m[1])}
   if(dir>0&&r.side<1.4){const d=g.walkers?.hold(r);if(d!=null)stop(d-.3)}
   // In a painted lane also whatever has stopped halfway across it.
   const stood=kind==='rada'?g.traffic.boxes(...path.at(r.s,o),24).filter(q=>q.of.path===path&&!q.of.bike&&!q.of.branch&&q.of.v<2):[],odd=stood.length?[...this.odd,...stood]:this.odd
   if(odd.length){let q=this.clear(g,r,path,r.s,o,13,dir,odd);
    // Where the track bends in or out it is that way that has to be free too.
    if(Math.abs(aim-r.side)>.4){const w=this.clear(g,r,path,r.s,o,13,dir,odd,half+aim);if(w!=null)q=Math.min(q??w,w)}
    else if(kind==='tee'&&r.round==null){const now=r.side-aim,w=this.clear(g,r,path,r.s,o,13,dir,this.odd,d=>{const s=r.s+dir*d;return path.halfAt(s)+now+(kindAt(path,s)==='tee'?aimAt(path,s,dir):aim)});if(w!=null)q=Math.min(q??w,w)}
    if(q!=null)stop(q-1);
    // Whoever cannot get over the mouth of a side street waits before it, not in the way of those who turn in.
    const mouth=d=>path.cross[clamp(Math.round(r.s+dir*d),0,path.length)];if(q!=null&&r.side>=.35&&!mouth(0)&&!mouth(1))for(let d=2;d<Math.min(14,q+4);d++)if(mouth(d)){if(d>r.v*r.v/6)stop(d-1.4);break}
    // Caught in the mouth by a car that has pulled up across: back out of it, if nobody is behind.
    if(q!=null&&q<3&&r.side>=.35&&(mouth(0)||mouth(1))&&r.v<.3&&r.wait>2&&!this.list.some(p=>p!==r&&!p.away&&!p.way&&p.path===path&&Math.abs(p.side-r.side)<1&&(r.s-p.s)*dir>0&&(r.s-p.s)*dir<2.4)&&this.clear(g,r,path,r.s,o,2.5,-dir)==null){want=0;r.s-=dir*.8*dt}
    // Nose to nose with a car that stands across the way: a step back, so that it can go on.
    if(q!=null&&q<.8&&r.v<.1&&(r.stuck=(r.stuck||0)+dt)>1.5){if(this.clear(g,r,path,r.s,o,2.5,-dir)==null)r.s-=dir*.6*dt}else if(r.v>.5)r.stuck=0}
   if(r.side>=.35&&path.cross[clamp(Math.round(r.s+4*dir),0,path.length)]){
    want=Math.min(want,4.2);const [x,y]=path.at(r.s+3.5*dir,o);if(this.odd.some(q=>(q.of.v||0)>.6&&Math.hypot(q.at[0]-x,q.at[1]-y)<4.2))want=0
   }
   if(halts(path,r.s+dir*6,20,5)&&r.side>.35)want=Math.min(want,2.6)
   want=Math.min(want,path.ease[clamp(Math.round(r.s+dir*5),0,path.length)]*.9)
   r.behind=r.behind||0
  }
  // A long vehicle swings its ends over the lane in a bend: they lean out of its way, up to a foot on the pavement.
  let swept=false
  if(dir>0&&!r.foot&&r.side>.2&&r.side<2)for(const c of g.traffic.cars){
   if(c.away||c.path!==path||c.length<7||c.k+c.drift>.6||c.s<r.s-16||c.s-c.length>r.s+1)continue
   const [x,y]=path.at(r.s,half),h=path.heading(r.s);let out=-9
   for(const a of [-.5,-.25,0,.25,.5]){const m=clamp(r.s-a*c.length,0,path.length),[u,v]=path.at(m,path.drive(Math.min(path.length,m+c.length/2),c.k+c.drift)-(c.veer||0)),q=path.heading(m);out=Math.max(out,(u+a*c.length*Math.cos(q)-x)*Math.sin(h)-(v+a*c.length*Math.sin(q)-y)*Math.cos(h))}
   const need=Math.min(1.9,out+1.2+WIDE+.15);if(need>aim){aim=need;swept=true}
  }
  // A track on the far side of a tram line: over the rails only when nobody comes on them, and not into the gap between the two.
  if(railed&&Math.abs(aim-r.side)>1){const i=clamp(Math.round(r.s),0,path.length),over=beds.get(path).filter(e=>(r.side-e.off[i])*(aim-e.off[i])<0),all=beds.get(path).map(e=>e.off[i]-r.side)
   if(over.length&&!all.some(d=>Math.abs(d)<1.75)&&!(all[0]*all[1]<0)&&over.some(e=>(e.own?[g.bus]:g.traffic.trams.list).some(t=>!t.away&&e.at[i]-t.s>-t.length-6&&e.at[i]-t.s<25+t.v*10))){
    const x=over.map(e=>e.off[i]).sort((p,q)=>Math.abs(p-r.side)-Math.abs(q-r.side))[0];aim=x+Math.sign(r.side-x)*2.3}}
  // ---- Moving. Sideways no faster than one can lean; out of the way of the traffic also from a standstill, one foot on the kerb.
  // A track that ends far from the roadway: slowly and straight over to it, not a long way along the pavement.
  const across=!kind&&!r.foot&&dir>0&&r.side>1.2&&aim<.35;if(across)want=Math.min(want,2.6)
  let pace=r.foot||r.round!=null?.8:Math.max(aim>r.side&&(r.side<.8||swept)?.4:0,across&&r.v<3.2?Math.min(1.8,r.v*.75):Math.min(1.1,r.v*.35)),move=clamp((aim-r.side)*1.6,-pace,pace)*dt
  // Not sideways into whatever stands right beside.
  if(move&&(kind||r.foot)&&this.odd.length){const to=half+r.side+Math.sign(move)*.35;if([-.7,0,.7].some(d=>{const [x,y]=path.at(r.s+d,to);return this.odd.some(q=>q.of!==this.bus&&inside(q,x,y,.1))}))move=0}
  r.side+=move;this.roll(r,want,r.foot?Math.min(brake,2.4):brake,dt);r.s+=dir*r.v*dt;r.sway=(r.sway||0)+((r.foot?0:move/dt)-(r.sway||0))*Math.min(1,dt*4)
 }
 roll(r,want,brake,dt){
  // Whoever has squeezed past a place stays in that mind for a few metres, or it would close on them again at once.
  const at=r.way?r.ws+1e5:r.s;if(r.v<.4){r.wait=(r.wait||0)+dt;r.hung=at}else r.wait=Math.max(0,(r.wait||0)-dt*(Math.abs(at-(r.hung??at-9))<5?.5:20));
  r.v=Math.max(0,r.v+clamp((want-r.v)*2.5,-brake,1.05)*dt);if(want<.05&&r.v<.12)r.v=0;r.turn+=r.v*dt}
 // Whether the trolley has reached somebody (2) or gone by so close that they had to jump (1).
 struck(b){
  let worst=0
  for(const r of this.list){
   if(r.away||r.done&&r.foot==='hit')continue
   const {at:[x,y]}=this.pose(r);if(Math.abs(x-b.x)>30||Math.abs(y-b.y)>30)continue
   for(const q of b.boxes){
    const c=Math.cos(q.h),s=Math.sin(q.h),dx=x-q.at[0],dy=y-q.at[1],along=Math.abs(dx*c+dy*s)-q.half,side=dx*s-dy*c,gap=Math.abs(side)-size.width/2-WIDE
    if(along<HALF-.15&&gap<-.05&&(b.v>.5||r.v>1)){
     // Off the bicycle and onto the kerb: nobody is run over.
     if(b.v>.5)worst=2;if(!r.way){r.foot='hit';r.done=true;r.v=0;r.side=Math.max(r.side,.85)}else r.done=true
    }else if(!r.warned&&along<HALF-.3&&gap<.22&&b.v>4){r.warned=true;worst=Math.max(worst,1)}
    if(along>6)r.warned=false
   }
  }
  return worst
 }
 // ---- For the careful driver (autopilot): who is in the way ahead, `aim` metres aside from the usual line.
 // In a bend the body reaches further in than the nose: whoever moves keeps out of its way there, but not somebody who stands (before a tram that crosses).
 clearance(r,aim){return this.off(r)-WIDE-(guide(r.s)+aim+size.width/2)-(r.v<1?1.3*Math.max(0,main.value(main.swing,r.s)):0)}
 ahead(b,aim){let best=null;for(const r of this.list){if(r.away||r.way||r.path!==main||r.dir<0||r.s<b.s-.5||r.s>b.s+70||r.foot&&r.side>.5||this.clearance(r,aim)>.68)continue;if(!best||r.s<best.s)best=r}return best}
}
