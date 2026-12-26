// Ways off and onto the trolley's street, and the tram lines that cross it. A branch is a
// path of its own: from our lane round the corner, out of a side street, or straight over.
import {street as main,across as opp,own as run,other as back,town,streetSignals as signals,acrossSignals as oppSignals,aspect,clamp,railed,main as rail,opp as oppRail,crossed,oppCrossed} from './road.js'
import {lanes} from './byways.js'
import {towns} from './linnad.js'
const map=towns[town].flow
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const pairs=xy=>{const r=[];for(let i=0;i<xy.length;i+=2)r.push([xy[i],xy[i+1]]);return r}
export class Way{
 constructor(points,step=1){
  const d=[0];for(let i=1;i<points.length;i++)d.push(d[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
  this.x=[];this.y=[];this.step=step
  for(let s=0,i=1;s<=d.at(-1);s+=step){while(i<d.length-1&&d[i]<s)i++;const k=(s-d[i-1])/Math.max(1e-6,d[i]-d[i-1]);this.x.push(points[i-1][0]+(points[i][0]-points[i-1][0])*k);this.y.push(points[i-1][1]+(points[i][1]-points[i-1][1])*k)}
  this.length=(this.x.length-1)*step
 }
 at(s,off=0){
  const q=s/this.step,i=clamp(Math.floor(q),0,this.x.length-2),k=q-i,dx=this.x[i+1]-this.x[i],dy=this.y[i+1]-this.y[i],l=Math.hypot(dx,dy)||1
  return [this.x[i]+dx*k+dy/l*off,this.y[i]+dy*k-dx/l*off]
 }
 heading(s){const [a,b]=this.at(s-1.2),[c,d]=this.at(s+1.2);return Math.atan2(d-b,c-a)}
 drive(){return 0}
 laneCount(){return 1}
 open(){return 1}
 // Moves every point to the right by so much, in tenths of a metre.
 shift(list){
  const p=this.x.map((_,i)=>this.at(i*this.step,(list[i]||0)/10));this.x=p.map(q=>q[0]);this.y=p.map(q=>q[1]);return this
 }
}
// Which way this is, whatever else the list holds. Corners are kept on the asphalt by the
// shifts that tools/nurgad.mjs has worked out for them.
export const sign=(kind,path,s,k)=>kind+(path===main?run:back)+Math.round(s)+'-'+k
const fitted=(points,kind,path,s,k)=>{const way=new Way(points),f=map.fix?.[sign(kind,path,s,k)];return f?way.shift(f):way}
// Where a way lies on either half of our street: `from`–`to` along the way, `lo`–`hi` along the street.
function meets(way,skip=null){
 const out=[]
 for(const path of [main,opp]){
  let now=null,near=null
  for(let s=0;s<=way.length;s+=1){
   const [x,y]=way.at(s);if(near==null||s%12===0)near=null
   const q=path.project(x,y,near);near=q.s
   const on=Math.abs(q.off)<path.halfAt(clamp(q.s,0,path.length))+1.1&&q.s>2&&q.s<path.length-2
   if(on){if(now)now.to=s,now.lo=Math.min(now.lo,q.s),now.hi=Math.max(now.hi,q.s);else{now={path,from:s,to:s,lo:q.s,hi:q.s};out.push(now)}}else now=null
  }
 }
 for(const m of out){m.lo-=1.6;m.hi+=1.6;m.s=(m.lo+m.hi)/2}
 return out.filter(m=>!skip?.(m)).sort((a,b)=>a.from-b.from)
}
const bend=(a,ha,b,hb)=>{
 const l=Math.hypot(b[0]-a[0],b[1]-a[1])*.40,p=[a[0]+Math.cos(ha)*l,a[1]+Math.sin(ha)*l],q=[b[0]-Math.cos(hb)*l,b[1]-Math.sin(hb)*l],r=[]
 for(let i=0;i<=16;i++){const t=i/16,u=1-t;r.push([0,1].map(k=>u*u*u*a[k]+3*u*u*t*p[k]+3*u*t*t*q[k]+t*t*t*b[k]))}
 return r
}
const sharpest=r=>{let m=1e9;for(let i=2;i<r.length;i+=2){const a=Math.atan2(r[i-1][1]-r[i-2][1],r[i-1][0]-r[i-2][0]),b=Math.atan2(r[i][1]-r[i-1][1],r[i][0]-r[i-1][0]);m=Math.min(m,Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1])/Math.max(1e-4,Math.abs(turn(a,b))))}return m}
// The gentlest corner between a lane and a side street.
function corner(path,e,pts,k,out){
 let best=null,worth=4.6
 for(let d=6;d<=24;d+=3)for(const i of [0,1,2,3,4,6]){
  const s=e.s+(out?-d:d);if(s<20||s>path.length-20||!out&&k>0)continue
  const q=out?pts.slice(i):pts.slice(0,pts.length-i),lane=path.at(s,path.drive(s,k)),h=path.heading(s)
  const end=out?q[0]:q.at(-1),he=out?Math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]):Math.atan2(end[1]-q.at(-2)[1],end[0]-q.at(-2)[0])
  const r=out?bend(lane,h,end,he):bend(end,he,lane,h),w=Math.min(11,sharpest(r))-d*.10-i*.25
  if(w>worth){worth=w;best={s,points:out?[...r,...q.slice(1)]:[...q.slice(0,-1),...r]}}
 }
 return best
}
export const branches=[]
for(const [path,list] of [[main,map.side[run]],[opp,map.side[back]]]){
 const own=path===main?signals:oppSignals
 for(const e of list){
  const pts=pairs(e.xy),right=e.off>0
  if(e.out&&(right&&e.turn<-.6&&e.turn>-2.3||!right&&e.turn>.6&&e.turn<2.3)){
   const k=right?0:path.laneCount(e.s-14)-1;if(!right&&path.laneCount(e.s-2)-1!==k)continue
   const c=corner(path,e,pts,k,true);if(!c||branches.some(b=>b.path===path&&b.kind==='off'&&Math.abs(b.s-c.s)<9&&b.k===k))continue
   const way=fitted(c.points,'off',path,c.s,k);branches.push({kind:'off',path,s:c.s,k,way,side:right?1:-1,meets:meets(way,m=>m.path===path&&m.from<3)})
  }
  if(!e.out&&right&&e.turn>.6&&e.turn<2.3){
   const c=corner(path,e,pts,0,false);if(!c||branches.some(b=>b.path===path&&b.kind==='on'&&Math.abs(b.s-c.s)<9))continue
   const way=fitted(c.points,'on',path,c.s,0),all=meets(way),m=all.filter(m=>m.path===path&&m.to>way.length-3);if(!m.length)continue
   // One that first runs along the other half of our street is no side street (line 84).
   if(all.some(m=>m.path!==path&&m.to-m.from>30&&m.to<way.length-6))continue
   branches.push({kind:'on',path,s:c.s,k:0,way,side:1,meets:m})
  }
  if(path===main&&!e.out&&Math.abs(Math.sin(e.turn))>.6&&own.some(l=>e.s>l.s-12&&e.s<l.end+34)){
   // Straight over: the far side has to carry on in nearly the same direction.
   const a=pts.at(-1),ha=Math.atan2(a[1]-pts.at(-3)[1],a[0]-pts.at(-3)[0]);let best=null,miss=.5
   for(const o of list){if(!o.out||o.off*e.off>0||Math.abs(o.s-e.s)>32)continue;const q=pairs(o.xy),hb=Math.atan2(q[3][1]-q[0][1],q[3][0]-q[0][0]),line=Math.atan2(q[0][1]-a[1],q[0][0]-a[0]),w=Math.abs(turn(ha,hb))+Math.abs(turn(ha,line));if(w<miss){miss=w;best={q,hb}}}
   if(best&&!branches.some(b=>b.kind==='over'&&Math.hypot(b.way.x[0]-pts[0][0],b.way.y[0]-pts[0][1])<9)){
    const way=fitted([...pts.slice(0,-1),...bend(a,ha,best.q[0],best.hb),...best.q.slice(1)],'over',main,e.s,0),m=meets(way);if(m.length)branches.push({kind:'over',path:main,s:e.s,k:0,way,side:0,meets:m})
   }
  }
 }
}
// A drive of some hundred metres along the side streets that begins out of sight of the trolley.
export function outing(bus,rnd){
 const fit=lanes.filter(l=>{if(!l.name||l.length<25)return false;const d=Math.hypot(l.x[0]-bus.x,l.y[0]-bus.y);return d>85&&d<230});if(!fit.length)return null
 let l=fit[Math.floor(rnd()*fit.length)];const pts=[],used=new Set()
 for(let sum=0;l&&sum<420&&!used.has(l);){
  used.add(l);for(let s=pts.length?Math.min(5,l.length/3):0;s<l.length-Math.min(5,l.length/3);s+=2)pts.push(l.at(s,l.keep))
  sum+=l.length;const h=l.heading(l.length),go=l.next.filter(n=>n.name&&Math.abs(turn(h,n.heading(0)))<2);l=go.length?go[Math.floor(rnd()*go.length)]:null
 }
 if(pts.length<30)return null
 // Corners become curves.
 const own=new Way(pts);for(let k=0;k<5;k++){const x=own.x.slice(),y=own.y.slice();for(let i=1;i<x.length-1;i++){own.x[i]=(x[i-1]+2*x[i]+x[i+1])/4;own.y[i]=(y[i-1]+2*y[i]+y[i+1])/4}}
 return {kind:'outing',path:main,s:0,k:0,way:own,side:0,meets:meets(own),id:-1,at:bus.s}
}
// Never across our street more than once, nor along it for long.
for(let i=branches.length;i--;){const b=branches[i];if(b.meets.some(m=>m.to-m.from>(b.kind==='over'?34:30))||b.meets.length>2||b.way.length<40)branches.splice(i,1)}
// Line 36 has one stretch of Õismäe tee on both paths, line 44 Neemiku tänav to the ring at Paekalda and back, and line 24 the 300 m at the Estonia end. Side streets count once, on ours: somebody coming out onto the other path would not look for us.
if(town==='36'||town==='24'||town==='44')for(let i=branches.length;i--;){const b=branches[i];if(b.path!==opp||town==='24'&&b.kind!=='on')continue;const q=main.project(...opp.at(b.s));if(Math.abs(q.off)<2.2&&Math.cos(main.heading(q.s)-opp.heading(b.s))>.9)branches.splice(i,1)}
// Where line 73 comes in to its last stop the first metres of the way out cross our lane: nobody turns into them from the side.
// Line 40 comes to its last stop in the lane where the way back begins.
if(run==='73t'||run==='40v')for(let i=branches.length;i--;){const b=branches[i];if(b.kind==='on'&&b.path===opp&&b.s<(run==='40v'?190:170))branches.splice(i,1)}
// Rails beside the street or in it: whoever crosses them sees to it that no tram comes, and never stops on them. They count
// together with the half of the street next to them, and the place to wait lies before both.
if(railed)for(const b of branches)for(const path of [rail,oppRail]){
 const w=b.way;let now=null;const found=[]
 for(let s=0;s<=w.length;s++){const q=path.project(...w.at(s)),on=Math.abs(q.off)<2.1&&q.s>2&&q.s<path.length-2;if(on){if(now)now.to=s,now.lo=Math.min(now.lo,q.s),now.hi=Math.max(now.hi,q.s);else found.push(now={path,from:s,to:s,lo:q.s,hi:q.s})}else now=null}
 for(const r of found){
  // Only along the rails in its own lane: that is following, not crossing.
  if(r.to-r.from>26)continue
  // A side street that ends on the rails or just past them: its cars stay clear, they would wait there with the nose on the rail.
  if(b.kind!=='on'&&r.to>w.length-9&&r.from>40){w.x.length=w.y.length=Math.floor(r.from-4)+1;w.length=r.from-4;break}
  const m=b.meets.filter(m=>r.to>m.from-13&&r.from<m.to+13).sort((x,y)=>Math.abs(x.from-r.from)-Math.abs(y.from-r.from))[0]
  if(m){(m.rails??=[]).push(r);if(b.kind!=='on'||r.from<m.from){m.from=Math.min(m.from,r.from);m.to=Math.max(m.to,r.to)}}
  else b.meets.push({path:null,from:r.from,to:r.to,lo:-1e6,hi:-1e6,s:-1e6,rails:[r]})
 }
 b.meets.sort((x,y)=>x.from-y.from)
 // Coming onto the street where the rails cut across it: so much farther it still has to go to be over them.
 if(b.kind==='on')b.over=Math.max(0,...[...crossed,...oppCrossed].filter(z=>z.path===b.path&&b.s>z.lo&&b.s<z.hi).map(z=>z.hi-b.s))
 // Turning off where the rails come into the lane just before the corner: so many metres before it a car waits, out of the tram's reach.
 if(b.kind==='off'&&b.meets[0]?.rails){const off=d=>Math.min(...[rail,oppRail].map(r=>{const q=r.project(...b.path.at(b.s-d,b.path.drive(b.s-d,b.k)));return q.s>1&&q.s<r.length-1?Math.abs(q.off):99}));let d=0;while(d<24&&b.s-d>9&&off(d)<2.8)d++;b.near=d<24&&off(d)>=2.8?d:0}
}
branches.forEach((b,i)=>{b.id=i;b.at=main.project(...b.path.at(b.s)).s})
// Tracks that share the street with the line (tanavatramm.js).
export const along=map.along?Object.fromEntries(Object.entries(map.along).map(([k,l])=>[k,{...l,way:new Way(pairs(l.way),1)}])):null
export const tracks=(map.trams||[]).map(xy=>{const way=new Way(pairs(xy),2);return {way,meets:meets(way)}})
// Line 2: the trams run right beside Tartu mnt. Whoever waits there to get onto the street or over it does so before the rails, not on them.
if(town==='2')for(const b of branches)for(const m of b.meets){
 const on=s=>{const [x,y]=b.way.at(s);return tracks.some(t=>t.way.x.some((q,i)=>Math.abs(q-x)<2&&Math.hypot(q-x,t.way.y[i]-y)<1.9))}
 let s=m.from-2,last=s;for(let d=0;d<20&&s-d>0;d+=.5)if(on(s-d)){if(last-(s-d)>8)break;last=s-d}
 if(last<s&&last>9)m.wait=last-1.5
}
// How long the traffic of a path still has to wait at a light before the given place.
function held(path,from,to,time){
 for(const l of path===main?signals:oppSignals)if(l.s>=from-.6&&l.s<to+1.5){
  const c=aspect(l,time);if(c==='red'||c==='redamber')return l.cycle-(time+l.shift)%l.cycle
 }
 return 0
}
// Whether the street is free where a way crosses it, for as long as crossing takes.
export function clear(m,secs,g,self=null,patient=false){
 if(m.rails&&!g.trams.open(m,secs,g,self))return false
 if(!m.path)return true
 if(m.path===main&&!g.bus.free){
  // Someone who has waited long may go in front of a trolley that stands, unless it has
  // waited for others long enough itself.
  const b=g.bus,d=m.lo-b.s,T=secs+1,reach=8+Math.min(13*T,b.v*T+.5*T*T)
  // At Maleva on line 73 it may stand in the queue that waits for the tram: then it cannot come, however long it has waited.
  const queued=town==='73'&&b.v<.3&&g.cars.some(c=>!c.away&&c.path===main&&c.k===0&&c.v<.5&&c.s-c.length>b.s&&c.s<m.lo)
  if(!queued&&b.s-b.length-1<m.hi&&d<reach&&!(patient&&b.v<.3&&d>1.5&&!(g.waited>10))&&!(d>1&&b.v<3&&held(main,b.s,m.lo,g.time)>secs+1))return false
 }
 for(const c of g.cars){
  if(c===self||c.away||c.path!==m.path)continue
  const d=m.lo-c.s;if(c.s-c.length-1>m.hi||d>130)continue
  if(d>1&&held(m.path,c.s,m.lo,g.time)>secs&&d>c.v*c.v/6)continue
  if(d<1.2+c.v*(secs+1.5)+(c.v<.4?0:3))return false
 }
 return true
}
