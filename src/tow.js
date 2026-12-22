// When the old trolley has rolled out from under its wire, a battery is flat or a bus is stuck fast: the
// passengers get off, a tow truck backs up to one end and pulls the trolley back onto its
// lane under the wire. The truck's path is worked out once and driven backwards first; of
// several ways it takes the one that goes through the fewest walls and trees.
import {main,guide,wireAt,wired,poled,clamp,city} from './road.js'
import {size,hitch,LENGTH} from './trolley.js'
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
// Metres from the truck's rear axle back to its hook, and over the whole truck ahead and behind.
export const truck={hook:3.15,front:5.55,rear:3.35},price=10
// Poles that have come off may still point at the sky: they are taken down on the way.
export const stranded=g=>{const b=g.bus;return g.phase==='drive'&&!g.tow&&b.v<.1&&b.poles!=='raising'&&b.poles!=='lowering'&&b.poles!=='up'&&(b.jammed||poled&&(wired||b.charge<=0)&&(!b.underWire||Math.abs(b.reach)>2))}
export function call(g){
 if(!stranded(g))return g.say(g.bus.poles==='off'?'tow-lower':'tow-no')
 if(g.bus.poles==='off')g.bus.poles='lowering'
 g.tow={stage:'ask',t:0,began:g.time,off:0,lift:0};g.score=Math.max(0,g.score-price);g.faults.tow=(g.faults.tow||0)+1;g.mood=Math.max(0,g.mood-12)
 g.micUntil=g.time+6.2;g.say('announce',{id:6})
}
// What stands around a place: houses as rings, trees as points.
function around(x,y,r){
 const houses=[];for(const h of [...(city.houses||[]).map(h=>h.p),...(city.distant||[]).map(h=>h.slice(0,-1))]){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<h.length;i+=2){a=Math.min(a,h[i]);c=Math.max(c,h[i]);b=Math.min(b,h[i+1]);d=Math.max(d,h[i+1])}if(a<x+r&&c>x-r&&b<y+r&&d>y-r)houses.push({p:h,a,b,c,d})}
 return {houses,trees:(city.trees||[]).filter(([u,v])=>Math.abs(u-x)<r&&Math.abs(v-y)<r)}
}
const indoors=(h,x,y)=>{if(x<h.a||x>h.c||y<h.b||y>h.d)return false;let on=false;const p=h.p;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])on=!on;return on}
// One way back: a smooth curve from an end of the trolley to its lane, then along the lane.
// Pulled by the tail the trolley goes backwards, down the closed street.
function way(g,{tail,wide,more}){
 const b=g.bus,dir=tail?-1:1,nose=b.point(tail?LENGTH:0),h0=tail?wrap(b.h+Math.PI):b.h,q=main.project(...nose),s0=Math.abs(q.s-b.s)<600?q.s:b.s,last=g.stops[g.last].s,face=s=>tail?wrap(main.heading(s)+Math.PI):main.heading(s)
 const turn=Math.abs(wrap(h0-face(s0))),aside=Math.hypot(nose[0]-main.at(s0,guide(s0))[0],nose[1]-main.at(s0,guide(s0))[1])
 let end=clamp(s0+dir*(22+aside*.9+turn*14+LENGTH+14+more),LENGTH+24,last-4),k=0
 // `end` is where the pulled end comes to rest; the nose has to be under the wire and off a junction.
 const fine=()=>{const n=tail?end+LENGTH:end;return n<last-3&&!main.cross[Math.round(n)]&&(!wired||!!wireAt(n-8))};for(;k<60&&!fine();k++)end-=1;if(!fine())return null
 const s1=clamp(end-dir*(LENGTH+14),4,main.length-4),A=[nose[0]+Math.cos(h0)*truck.hook,nose[1]+Math.sin(h0)*truck.hook],B=main.at(s1,guide(s1)),d=Math.hypot(B[0]-A[0],B[1]-A[1]),m=d*(1+turn*.35)*wide,h1=face(s1)
 const raw=[];for(let i=0;i<=80;i++){const t=i/80,a=2*t**3-3*t*t+1,c=t**3-2*t*t+t,e=-2*t**3+3*t*t,f=t**3-t*t;raw.push([0,1].map(k=>a*A[k]+c*m*[Math.cos(h0),Math.sin(h0)][k]+e*B[k]+f*m*[Math.cos(h1),Math.sin(h1)][k]))}
 const bend=raw.length;for(let i=1;i<LENGTH+14+truck.hook+130;i++){const s=s1+dir*i;raw.push(main.at(s,guide(clamp(s,2,main.length-2))))}
 const pts=[raw[0]];let rest=0,curve=0;for(let i=1;i<raw.length;i++){const [x,y]=raw[i-1],[u,v]=raw[i],l=Math.hypot(u-x,v-y);if(!l)continue;for(let k=.5-rest;k<=l;k+=.5)pts.push([x+(u-x)*k/l,y+(v-y)*k/l]);rest=(rest+l)%.5;if(i===bend)curve=pts.length}
 // How far the axle goes until that end has reached its place.
 const goal=main.at(end+dir*truck.hook,guide(end));let stop=0,best=1e9;pts.forEach(([x,y],i)=>{const e=Math.hypot(x-goal[0],y-goal[1]);if(e<best){best=e;stop=i*.5}})
 return {pts,stop,s0,end,tail,curve}
}
function route(g){
 const [x,y]=g.bus.point(0),near=around(x,y,150);let best=null,least=1e9
 for(const tail of LENGTH>13?[false]:[false,true])for(const wide of [1,.6,1.5,2.1])for(const more of [0,18,45]){
  const r=way(g,{tail,wide,more});if(!r)continue;let cost=r.curve*.04+(tail?5:0)+(more?1:0)
  for(let i=0;i<r.curve+6;i+=3){const [u,v]=r.pts[i],[p,q]=r.pts[i+1],l=Math.hypot(p-u,q-v)||1,nx=(q-v)/l,ny=-(p-u)/l;for(const o of [-1.6,0,1.6])if(near.houses.some(h=>indoors(h,u+nx*o,v+ny*o)))cost+=8;for(const [a,b] of near.trees)if((a-u)**2+(b-v)**2<3)cost+=1.5}
  if(cost<least){least=cost;best=r}
 }
 return best
}
export const on=(t,d)=>{const i=clamp(d*2,0,t.pts.length-2),k=Math.floor(i),f=i-k,a=t.pts[k],b=t.pts[k+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
// Where the truck stands: its rear axle and the way it faces.
export function pose(t){const [x,y]=on(t,t.off),a=on(t,Math.max(0,t.off-1.2)),b=on(t,t.off+1.6);return {at:[x,y],h:Math.atan2(b[1]-a[1],b[0]-a[0])}}
// Moves things on by one step. True while the trolley itself is not being driven.
export function step(g,dt){
 const t=g.tow,b=g.bus;t.t+=dt
 const next=s=>{t.stage=s;t.t=0}
 if(t.stage==='ask'){if(t.t>3.6){next('out');g.empty()}return false}
 if(t.stage==='out'){
  if(g.doors!=='closed'||poled&&g.bus.poles!=='down'||t.t<1)return false
  const plan=g.away?null:route(g);if(!plan){g.recover();b.charge=Math.max(b.charge,25);return true}
  Object.assign(t,plan);t.off=Math.min(t.stop+80,t.pts.length/2-2);g.traffic.close(t);g.say('tow-come');next('come');return true
 }
 if(t.stage==='leave'){t.v=Math.min(9,(t.v||0)+dt*1.3);t.off+=t.v*dt;if(t.off>t.pts.length/2-4||t.t>16)g.tow=null;return false}
 g.traffic.step(dt,g.time,b);b.v=0;b.a=0
 if(t.stage==='come'){t.v=clamp(t.off*.34+.5,.5,8.5);t.off=Math.max(0,t.off-t.v*dt);if(!t.off){t.v=0;next('hook');g.say('tow-hook')}}
 else if(t.stage==='hook'){t.lift=Math.min(1,t.t/2.6);if(t.t>3.2)next('pull')}
 else if(t.stage==='pull'){
  const left=t.stop-t.off;t.v=Math.min(6.5,(t.v||0)+dt*.9,Math.sqrt(2*.8*Math.max(0,left))+.15);const d=Math.min(left,t.v*dt);t.off+=d;b.v=t.v
  const p=pose(t),H=[p.at[0]-Math.cos(p.h)*truck.hook,p.at[1]-Math.sin(p.h)*truck.hook],L=size.base+(t.tail?size.rear:size.front),was=b.bend!==undefined?b.point(hitch.at+hitch.base):null
  // The rear axle follows the hook as on a trailer.
  if(t.tail){
   // Held by the tail it rolls on its front wheels.
   const f=b.point(size.front),h=Math.atan2(H[1]-f[1],H[0]-f[0]),u=H[0]-Math.cos(h)*L,v=H[1]-Math.sin(h)*L;b.h=wrap(h+Math.PI);b.x=u-Math.cos(b.h)*size.base;b.y=v-Math.sin(b.h)*size.base;b.odo-=d
  }else{b.h=Math.atan2(H[1]-b.y,H[0]-b.x);b.x=H[0]-Math.cos(b.h)*L;b.y=H[1]-Math.sin(b.h)*L;b.odo+=d}
  if(LENGTH>13&&was){const j=b.point(hitch.at);b.h2=b.hd=Math.atan2(j[1]-was[1],j[0]-was[0])}
  const q=main.project(...b.point(0));if(Math.abs(q.s-b.s)<40||Math.abs(q.off)<12)b.s=q.s
  b.locate();b.steer*=Math.exp(-dt*2)
  if(left<.02){b.v=0;next('free')}
 }else if(t.stage==='free'){
  t.lift=Math.max(0,1-t.t/2)
  if(t.t>2.4){
   Object.assign(b,{v:0,a:0,steer:0,aim:0,way:1,curb:false,held:false});b.locate();b.aim=b.off-guide(b.s);t.v=0;g.traffic.close(null)
   // A flat battery gets enough to go on with.
   if(!wired)b.charge=Math.max(b.charge,25)
   // Stops that were passed on the hook don't count, nor does the time it took.
   while(g.i<g.last&&g.left<-9)g.i++
   g.plan(g.i);g.excuse=(g.excuse||0)+Math.max(0,g.behind);g.asked=-1;g.say(wired?'tow-done':'tow-charged');next('leave')
  }
 }
 return true
}
