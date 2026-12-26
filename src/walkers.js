// People on foot who want to cross where there are no lights. Anyone waiting at the kerb
// has the right of way: the trolley and the cars should stop for them.
import {street as main,across as opp,streetSignals as signals,town,doubled} from './road.js'
import {along} from './branches.js'
// Unsignalled crossings of our carriageway, each with how far the opposite kerb is.
// At Kose (line 5) the oncoming lane cuts across ours by a crossing: it has nothing to do with it.
const across=(s,o)=>town==='5'&&Math.abs(Math.sin(main.heading(s)-opp.heading(o)))>.5
export const crossings=main.crossings.filter(s=>s>150&&s<main.length-60&&!signals.some(l=>s-l.s<48&&s-l.s>-18)).map(s=>{
 const near=main.halfAt(s),q=opp.project(...main.at(s,-near-1)),both=Math.abs(q.off)<opp.halfAt(q.s)+9&&!across(s,q.s)
 // People wait beyond the cycle lane, not in it.
 return {s,twin:doubled?.(s)?.[1]??null,near:main.edge(s),opp:both?q.s:null,far:-near-(both?Math.max(0,opp.edge(q.s)+Math.abs(q.off)-.5):.6)}
})
const pace=1.35
export class Walkers{
 constructor(rnd){this.rnd=rnd;this.people=[];this.met=new Set()}
 // `off` is measured from the middle of our carriageway, right positive.
 step(dt,g){
  const b=g.bus
  for(const c of crossings){
   const d=c.s-b.s
   if(d<80||d>115||this.met.has(c.s))continue
   this.met.add(c.s);if(this.rnd()>.42)continue
   const n=1+(this.rnd()<.35?1:0),right=this.rnd()<.6
   for(let i=0;i<n;i++)this.people.push({c,s:c.s+(i?.9:-.3),look:Math.floor(this.rnd()*97),dir:right?-1:1,off:right?c.near+3.4+i*.8:c.far-3.4-i*.8,state:'coming',t:0,seen:d,speed:pace*(.9+.25*this.rnd())})
  }
  for(const p of this.people){
   p.t+=dt;const {c}=p,edge=p.dir<0?c.near+.7:c.far-.7
   if(p.state==='coming'){p.off+=p.dir*p.speed*dt;if((p.off-edge)*p.dir>=0){p.off=edge;p.state='waiting';p.t=0;const left=c.s-b.s;p.fair=left>b.v*b.v/2.6+7}}
   else if(p.state==='waiting'){if(p.t>.7&&this.safe(p,g)){p.state='crossing';p.t=0}}
   else if(p.state==='crossing'||p.state==='gone'){p.off+=p.dir*p.speed*dt;if(p.state==='crossing'&&(p.dir<0?p.off<c.far-.6:p.off>c.near+.6))p.state='gone'}
  }
  this.people=this.people.filter(p=>Math.abs(p.c.s-b.s)<130&&(p.state!=='gone'||p.off>p.c.far-9&&p.off<p.c.near+9))
 }
 // Whether everyone on wheels has stopped or is far enough off to stop in comfort.
 safe(p,g){
  const b=g.bus,d=p.c.s-b.s,clear=(d,v,long)=>d<-long||v<.4&&(d>.5||p.t>(town==='16'||town==='63'?30:10))||d>6+v*3.4
  if(!clear(d,b.way<0?0:b.v,b.length+.5))return false
  if(along)for(const [path,at] of [[main,p.c.s],[opp,p.c.opp]])if(at!=null)for(const t of g.traffic.trams.list){const q=!t.away&&t.line.own===path&&g.traffic.trams.span(t,path);if(q&&!clear(at-q.head,t.v,q.head-q.tail+.5))return false}
  for(const c of g.traffic.cars){if(c.away)continue
   if(p.c.twin!=null&&c.path===main&&!clear(p.c.twin-c.s,c.v,c.length+.5))return false
   // On lines 2, 5, 16, 36, 40, 42, 44, 63 and 83 a car about to turn in from a side street counts too.
   if((town==='2'||town==='5'||town==='16'||town==='36'||town==='40'||town==='42'||town==='44'||town==='63'||town==='83')&&c.branch?.kind==='on'&&c.branch.path===main&&!clear(c.path.length-c.s+p.c.s-c.branch.s,c.v,c.length+.5))return false
   if(c.path===main&&!clear(p.c.s-c.s,c.v,c.length+.5)||c.path===opp&&p.c.opp!=null&&!clear(p.c.opp-c.s,c.v,c.length+.5))return false}
  return true
 }
 // The stop line of the next crossing where somebody needs our half of the street.
 ahead(s,off=0){
  let best=null
  for(const p of this.people){
   if(p.state!=='waiting'&&p.state!=='crossing'||p.c.s-2.6<s-.4)continue
   if(p.state==='crossing'&&(p.dir<0?p.off<off-2.3:p.off>off+2.3))continue
   if(best==null||p.c.s-2.6<best)best=p.c.s-2.6
  }
  return best
 }
 // Where a car has to wait, along its own carriageway.
 hold(c){
  let best=null
  for(const p of this.people){
   // On line 44 a car on our own way may be on the far half of the street.
   const far=c.path!==main||p.c.twin!=null&&Math.abs(p.c.twin-c.s)<Math.abs(p.c.s-c.s),at=c.path!==main?p.c.opp:far?p.c.twin:p.c.s;if(at==null||at-1.8<c.s||at-c.s>60||p.state!=='waiting'&&p.state!=='crossing')continue
   const stop=at-1.8-c.s;if(p.state==='waiting'&&stop<c.v*c.v/5+1)continue
   if(p.state==='crossing'){const mid=!far?0:(p.c.far-p.c.near)/2,left=p.dir<0?p.off<mid-(!far?p.c.near+1:p.c.near+3):p.off>mid+(p.c.near+1);if(left)continue}
   if(best==null||stop<best)best=stop
  }
  return best
 }
 // Somebody was at the crossing when the trolley drove over it without letting them go.
 passed(before,now,off=0){
  let cut=false
  for(const p of this.people)if(p.c.s>before&&p.c.s<=now&&!p.cut&&(p.state==='waiting'&&p.t>1.2&&p.fair||p.state==='crossing'&&Math.abs(p.off)<p.c.near+.4&&(p.dir<0?p.off>off-2.3:p.off<off+2.3))){p.cut=true;cut=true;if(p.state==='crossing'){p.dir=-p.dir}}
  return cut
 }
}
