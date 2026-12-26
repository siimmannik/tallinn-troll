// People walking along the pavements, and those at the crossings (walkers.js decides when
// they go). They keep to the surroundings of the trolley.
import {street as main,across as opp,beside as stops,paved} from './road.js'
import {along} from './branches.js'
import {human} from './actors.js'
import {rand} from './mesh.js'
import {deck} from './tekk.js'
export function footway(scene){
 const r=rand(77),folk=Array.from({length:22},(_,i)=>{const p=human(i*7+3,(i*.37+.11)%1);p.visible=false;scene.add(p);return {p,s:-1e6,v:1.1+r()*.5,phase:r()*9,wait:0}}),pool=Array.from({length:7},(_,i)=>{const p=human(i*4+2,(i*.53+.3)%1);p.visible=false;scene.add(p);return p})
 // Who gets on and off a tram in the middle of the street (tanavatramm.js).
 const riders=along?Array.from({length:9},(_,i)=>{const p=human(i*5+1,(i*.29+.17)%1);p.visible=false;scene.add(p);return p}):[]
 const free=(path,s,o)=>{const [x,y]=path.at(s,o);return !paved(x,y)}
 // A place on either pavement that is clear of stops and side streets.
 const settle=(f,b,far)=>{
  const path=r()<.6?main:opp,at=path===main?b.s:opp.project(...main.at(b.s,0)).s,reach=far?70+r()*50:r()*110,s=at+(path===main?1:-1)*(r()<.82?reach:-reach*.6),o=path.halfAt(Math.max(0,Math.min(path.length,s)))+2.0+r()*1.5
  if(s<12||s>path.length-12||path===main&&stops.some(t=>s>t.s-18&&s<t.s+4)||!free(path,s,o)){f.p.visible=false;f.path=null;return}
  Object.assign(f,{path,s,side:o-path.halfAt(s),dir:r()<.5?1:-1,turn:0})
 }
 const go=(g,dt,cam)=>{
  const b=g.bus,[bx,by]=b.point(6)
  for(const f of folk){
   if(!f.path){if((f.wait-=dt)<0){f.wait=.4+r();settle(f,b,g.time>1)}continue}
   const ahead=f.s+f.dir*1.4;if(ahead<8||ahead>f.path.length-8){f.path=null;f.p.visible=false;continue}
   const half=f.path.halfAt(f.s);if(!free(f.path,ahead,f.path.halfAt(ahead)+f.side)||f.path===main&&stops.some(t=>ahead>t.s-17&&ahead<t.s+3&&!(f.s>t.s-17&&f.s<t.s+3))){f.dir=-f.dir;f.turn++;if(f.turn>3){f.path=null;f.p.visible=false}continue}
   f.s+=f.dir*f.v*dt;f.phase+=f.v*dt*f.p.userData.rate
   const [x,y]=f.path.at(f.s,half+f.side),h=f.path.heading(f.s),d=Math.hypot(x-bx,y-by);if(d>135){f.path=null;f.p.visible=false;continue}
   f.p.visible=true;f.p.position.set(x,.14,-y);f.p.rotation.y=Math.atan2(f.dir*Math.cos(h),-f.dir*Math.sin(h));f.p.userData.pose(g.time,f.phase,1,cam.position.distanceTo(f.p.position))
  }
  const people=g.walkers?.people||[]
  pool.forEach((p,i)=>{
   const w=people.find(w=>w.slot===i);p.visible=!!w;if(!w)return
   const [x,y]=main.at(w.s,w.off),h=main.heading(w.s),go=w.state!=='waiting',on=paved(x,y);p.position.set(x,on?.01+deck(x,y):.14,-y)
   const way=w.dir<0?1:-1;p.rotation.y=Math.atan2(-way*Math.sin(h),-way*Math.cos(h));if(go)w.phase=(w.phase||0)+dt*w.speed*p.userData.rate
   // Someone waiting looks towards the traffic.
   p.userData.pose(g.time,w.phase||0,go?1:0,cam.position.distanceTo(p.position),go?0:way*-.9)
  })
  for(const w of people)if(w.slot==null){const used=new Set(people.map(q=>q.slot)),k=pool.findIndex((_,i)=>!used.has(i));if(k>=0)w.slot=k}
  const crew=(g.traffic?.trams.folk||[]).filter(w=>w.state!=='aboard')
  riders.forEach((p,i)=>{
   const w=crew.find(w=>w.slot===i);p.visible=!!w;if(!w)return
   const [x,y]=w.path.at(w.s,w.off),h=w.path.heading(w.s),go=w.state==='cross'||w.state==='gone',way=w.dir<0?1:-1,k=w.turn||0;p.position.set(x,paved(x,y)?.01+deck(x,y):.14,-y)
   const X=-way*Math.sin(h)*(1-k)+(w.face||0)*Math.cos(h)*k,Z=-way*Math.cos(h)*(1-k)-(w.face||0)*Math.sin(h)*k;p.rotation.y=Math.atan2(X,Z)
   p.userData.pose(g.time,w.stroll*p.userData.rate,go?1:0,cam.position.distanceTo(p.position),go?0:way*-.6)
  })
  for(const w of crew)if(w.slot==null){const used=new Set(crew.map(q=>q.slot)),k=riders.findIndex((_,i)=>!used.has(i));if(k>=0)w.slot=k}
 }
 go.folk=[...folk.map(f=>f.p),...pool,...riders];return go
}
